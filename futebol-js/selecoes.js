/* =====================================================================
   FUTEBOL JS · selecoes.js · (8.0.33, pedido do Herick) AS SELEÇÕES, O MOTOR DAS COPAS E O CALENDÁRIO DA SELEÇÃO
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'selecoes' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa: o livre.js (a partida livre: Seleções no amistoso e a COPA DO MUNDO) e o selecao.js (o modo história: a convocação,
     os amistosos, as eliminatórias, a Copa América e a Copa do Mundo). Os dois chamam registrar(SBD) uma vez: as 48 seleções entram
     no TIME_DE do serieb.js (com o emblema e os nomes dos jogadores de cada país) e passam a funcionar em tudo que já existe
     (o motor da partida, o elenco, a força, o confronto, a festa).
   - AS 48 SELEÇÕES (a base é a Copa do Mundo de 2026, a primeira com 48): ficaram as 41 mais bem colocadas na classificação final da
     FIFA; saíram as 7 últimas (Iraque, Tunísia, Uzbequistão, Haiti, Jordânia, Panamá e Curaçao: campanhas sem peso). Entraram a
     ITÁLIA (fora da Copa, mas uma das maiores da história), PAÍS DE GALES e IRLANDA DO NORTE (o Reino Unido que fala inglês, junto
     com Inglaterra e Escócia) e CHILE, PERU, VENEZUELA e BOLÍVIA (as 10 da América do Sul, para as eliminatórias e a Copa América).
     Cabo Verde (a sensação de 2026) está. A força (ov de 0 a 1) sai da classificação final de 2026 com o peso da história
     (a Itália sobe, quem estreou e caiu cedo desce); os setores ficam entre 7,1 (Nova Zelândia: um time forte do Brasileirão A) e
     9,7 (Espanha, a campeã de 2026). titulos = as Copas do Mundo ganhas (as estrelas no emblema): Brasil 5, Alemanha 4, Itália 4,
     Argentina 3, França 2, Uruguai 2, Espanha 2 (2010 e 2026) e Inglaterra 1.
   - O EMBLEMA (32 x 32, no formato do EMB_B do serieb.js): o escudo com a bandeira pintada por código (BANDEIRA: listras, cruzes,
     discos, estrelas...), a faixa com a sigla da FIFA e as estrelas dos títulos em cima.
   - O MOTOR DAS COPAS (copa): grupos de 4 (os potes pela força, a sede na cabeça do grupo A, no máximo uma seleção por
     confederação em cada grupo, a Europa até duas), turno único (3 rodadas), os melhores terceiros e o mata-mata em jogo único
     (empate = pênaltis), com a disputa do 3º lugar. Copa do Mundo: 48 seleções, 12 grupos, os 2 primeiros e os 8 melhores terceiros
     vão aos 16 avos (32), depois oitavas, quartas, semi, 3º lugar e final. Copa América: 16 seleções, 4 grupos, os 2 primeiros às
     quartas. Quem simula o placar é quem chama (o serieb.js: simularPlacar e penaltis), passado em o.sim e o.pen.
   - O CALENDÁRIO DA SELEÇÃO (janelas): o ciclo de 4 anos, com a Copa do Mundo nos anos como 2026 e 2030 (junho, o mês sem clube) e
     a Copa América nos anos como 2028. As datas FIFA: março, junho, setembro, outubro e novembro (2 jogos cada). As eliminatórias
     sul-americanas: as 10 seleções em turno e returno (18 rodadas, de setembro do ano depois da Copa até junho do ano antes da
     próxima); as 6 primeiras vão direto e a 7ª disputa a repescagem.
   - SEDES: a Copa do Mundo é sorteada entre os países que têm campeonato no jogo (Brasil, Espanha, Inglaterra, Itália, Alemanha,
     França, Argentina, Colômbia, Chile e Bolívia), sem repetir a anterior: os estádios são os dos clubes de lá (estadiosA.js).
   - (9.9.0, pedido do Herick) AS SELEÇÕES QUE FALTAVAM E AS ELIMINATÓRIAS DE CADA CONTINENTE: o selecoesMais.js junta mais 44 (92 no total: dá para a Eurocopa de 24, a Copa Ouro
     de 12 e as eliminatórias de todo mundo). A Copa de 2026 continua com as 48 de antes; da de 2030 em diante, quem vai é quem se classificou (o selecao.js guarda). janelas(ano, conf):
     o calendário depende da confederação. A Eurocopa (24, 6 grupos, os 4 melhores terceiros) é nos anos da Copa América; a Copa Ouro (12, 3 grupos, os 2 melhores terceiros),
     nos anos ímpares do ciclo. As duas não têm disputa do 3º lugar, como na vida real. A Copa América passou a ter as 6 convidadas de verdade (todas da CONCACAF).
   - Nada é salvo aqui: quem salva é quem chama (o livre.js no futebolJs.livre.v1, o selecao.js no historia.cidade.pro.selecao).
   DESEMPENHO: os emblemas são desenhados uma vez (32 x 32); o motor é só conta, sem nada por quadro.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const r1 = (v) => Math.round(v * 10) / 10;
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

  // ------------------------------------------------------------------ O JEITO DE JOGAR (os estilos: um texto por tática, nos 5 idiomas)
  const ESTILO = {
    tikitaka: X('Toque de bola paciente e muita gente chegando na área.', 'Patient passing and lots of players arriving in the box.', 'Toque paciente y mucha gente llegando al área.', 'Fraseggio paziente e tanti uomini in area.', 'Jeu de passes patient et beaucoup de monde dans la surface.'),
    contra: X('Defende bem e mata o jogo no contra-ataque.', 'Defends well and kills the game on the counter.', 'Defiende bien y mata el partido al contragolpe.', 'Difende bene e chiude la partita in contropiede.', 'Défend bien et tue le match en contre-attaque.'),
    retranca: X('Fecha a casinha e espera o erro do adversário.', 'Parks the bus and waits for the opponent’s mistake.', 'Cierra el arco y espera el error del rival.', 'Chiude tutto e aspetta l’errore dell’avversario.', 'Ferme la boutique et attend l’erreur de l’adversaire.'),
    aerea: X('Cruzamento, bola parada e força pelo alto.', 'Crosses, set pieces and strength in the air.', 'Centros, pelota parada y fuerza por arriba.', 'Cross, palle inattive e forza nel gioco aereo.', 'Centres, coups de pied arrêtés et puissance dans les airs.'),
    falso9: X('O centroavante volta para armar e os pontas atacam o espaço.', 'The striker drops deep to create and the wingers attack the space.', 'El centrodelantero baja a armar y los extremos atacan el espacio.', 'Il centravanti arretra a costruire e le ali attaccano lo spazio.', 'L’avant-centre décroche pour construire et les ailiers attaquent l’espace.'),
  };

  // ------------------------------------------------------------------ AS BANDEIRAS (u, v de 0 a 1: u da esquerda para a direita, v de cima para baixo)
  const V3 = (a, b, c) => (u) => (u < 1 / 3 ? a : u < 2 / 3 ? b : c);
  const H3 = (a, b, c, r1_, r2_) => (u, v) => (v < (r1_ || 1 / 3) ? a : v < (r2_ || 2 / 3) ? b : c);
  const H2 = (a, b) => (u, v) => (v < 0.5 ? a : b);
  const NORD = (bg, cr, bd) => (u, v) => { const x = Math.abs(u - 0.36), y = Math.abs(v - 0.5); if (x < 0.06 || y < 0.1) return cr; if (bd && (x < 0.11 || y < 0.18)) return bd; return bg; };
  const CRUZ = (bg, cr) => (u, v) => (Math.abs(u - 0.5) < 0.09 || Math.abs(v - 0.5) < 0.11 ? cr : bg);
  const ASPA = (bg, c) => (u, v) => (Math.abs((u - 0.5) - (v - 0.5)) < 0.09 || Math.abs((u - 0.5) + (v - 0.5)) < 0.09 ? c : bg);
  const disco = (u, v, cx, cy, r) => ((u - cx) * 1.2) ** 2 + (v - cy) ** 2 < r * r;
  const COM = (base, extra) => (u, v) => extra(u, v) || base(u, v);   // um desenho por cima do fundo (extra devolve a cor ou nada)
  const estrela = (u, v, cx, cy, r) => { const x = (u - cx) * 1.2, y = v - cy; return (Math.abs(x) < r * 0.35 && Math.abs(y) < r) || (Math.abs(y + r * 0.15) < r * 0.3 && Math.abs(x) < r); };
  const BANDEIRA = {
    bra: (u, v) => (disco(u, v, 0.5, 0.5, 0.2) ? (Math.abs(v - 0.5 + (u - 0.5) * 0.3) < 0.03 ? '#f4f4f0' : '#1d3f9a') : Math.abs(u - 0.5) / 0.44 + Math.abs(v - 0.5) / 0.42 < 1 ? '#f2d02a' : '#1f8a3a'),
    arg: COM(H3('#74b4e4', '#f4f4f0', '#74b4e4'), (u, v) => (disco(u, v, 0.5, 0.5, 0.09) ? '#f2b81a' : null)),
    uru: (u, v) => (u < 0.42 && v < 0.55 ? (disco(u, v, 0.2, 0.26, 0.13) ? '#f2b81a' : '#f4f4f0') : Math.floor(v * 9) % 2 ? '#2a72c8' : '#f4f4f0'),
    col: H3('#f2d02a', '#1d3f9a', '#c8202e', 0.5, 0.75),
    ecu: COM(H3('#f2d02a', '#1d3f9a', '#c8202e', 0.5, 0.75), (u, v) => (disco(u, v, 0.5, 0.5, 0.12) ? '#6a8a3a' : null)),
    par: COM(H3('#c8202e', '#f4f4f0', '#1d3f9a'), (u, v) => (disco(u, v, 0.5, 0.5, 0.09) ? '#e8b020' : null)),
    chi: (u, v) => (v >= 0.5 ? '#d01c2a' : u < 1 / 3 ? (estrela(u, v, 0.17, 0.25, 0.12) ? '#f4f4f0' : '#1d3f9a') : '#f4f4f0'),
    bol: H3('#d01c2a', '#f2d02a', '#1f8a3a'),
    per: V3('#d01c2a', '#f4f4f0', '#d01c2a'),
    ven: COM(H3('#f2d02a', '#1d3f9a', '#c8202e'), (u, v) => { if (v < 1 / 3 || v > 2 / 3) return null; const a = Math.atan2(v - 0.62, (u - 0.5) * 1.2), d = Math.hypot((u - 0.5) * 1.2, v - 0.62); return d > 0.16 && d < 0.21 && a < -0.4 && a > -2.7 && Math.floor(a * 6) % 2 ? '#f4f4f0' : null; }),
    esp: COM(H3('#c8202e', '#f2c230', '#c8202e', 0.25, 0.75), (u, v) => (u > 0.26 && u < 0.38 && v > 0.36 && v < 0.64 ? '#a8201a' : null)),
    eng: CRUZ('#f4f4f0', '#d01c2a'),
    fra: V3('#1d3f9a', '#f4f4f0', '#d01c2a'),
    nor: NORD('#ba0c2f', '#00205b', '#f4f4f0'),
    bel: V3('#1c1c1f', '#f2d02a', '#d01c2a'),
    sui: (u, v) => ((Math.abs(u - 0.5) < 0.07 && Math.abs(v - 0.5) < 0.3) || (Math.abs(v - 0.5) < 0.08 && Math.abs(u - 0.5) < 0.25) ? '#f4f4f0' : '#d01c2a'),
    por: (u, v) => (disco(u, v, 0.4, 0.5, 0.17) ? (disco(u, v, 0.4, 0.5, 0.1) ? '#f4f4f0' : '#f2d02a') : u < 0.4 ? '#1f7a3a' : '#d01c2a'),
    ned: H3('#c8202e', '#f4f4f0', '#1d3f9a'),
    ger: H3('#1c1c1f', '#d01c2a', '#f2c230'),
    cro: COM(H3('#d01c2a', '#f4f4f0', '#1d3f9a'), (u, v) => (Math.abs(u - 0.5) < 0.13 && v > 0.3 && v < 0.68 ? ((Math.floor(u * 22) + Math.floor(v * 16)) % 2 ? '#d01c2a' : '#f4f4f0') : null)),
    swe: NORD('#006aa7', '#fecc00'),
    aut: H3('#d01c2a', '#f4f4f0', '#d01c2a'),
    bih: (u, v) => (u > 0.3 && u < 0.78 && v < (u - 0.3) * 2.1 ? '#f2c230' : Math.abs(v - (u - 0.18) * 2.1) < 0.07 && Math.floor(u * 12) % 2 ? '#f4f4f0' : '#1d3f9a'),
    tur: (u, v) => (disco(u, v, 0.4, 0.5, 0.25) && !disco(u, v, 0.45, 0.5, 0.2) ? '#f4f4f0' : estrela(u, v, 0.62, 0.5, 0.08) ? '#f4f4f0' : '#d01c2a'),
    sco: ASPA('#1d5fb8', '#f4f4f0'),
    cze: (u, v) => (u < 0.45 * (1 - Math.abs(v - 0.5) * 2) ? '#1d3f9a' : v < 0.5 ? '#f4f4f0' : '#d01c2a'),
    ita: V3('#1f8a3a', '#f4f4f0', '#d01c2a'),
    wal: (u, v) => (disco(u, v, 0.5, 0.52, 0.2) && !(v > 0.65 && Math.abs(u - 0.5) < 0.06) ? '#d01c2a' : v < 0.5 ? '#f4f4f0' : '#1f8a3a'),
    nir: COM(CRUZ('#f4f4f0', '#d01c2a'), (u, v) => (disco(u, v, 0.5, 0.5, 0.1) ? (disco(u, v, 0.5, 0.52, 0.05) ? '#d01c2a' : '#f4f4f0') : null)),
    mar: (u, v) => { const d = Math.hypot((u - 0.5) * 1.2, v - 0.5); return d < 0.2 && d > 0.13 && estrela(u, v, 0.5, 0.5, 0.2) ? '#1f7a3a' : d < 0.09 && estrela(u, v, 0.5, 0.5, 0.2) ? '#1f7a3a' : '#c8202e'; },
    egy: COM(H3('#d01c2a', '#f4f4f0', '#1c1c1f'), (u, v) => (disco(u, v, 0.5, 0.5, 0.09) ? '#c9a227' : null)),
    civ: V3('#f28a1a', '#f4f4f0', '#1f8a3a'),
    cod: (u, v) => { const d = (u - v * 0.9) - 0.05; return Math.abs(d) < 0.08 ? '#d01c2a' : Math.abs(d) < 0.12 ? '#f2d02a' : estrela(u, v, 0.16, 0.2, 0.11) ? '#f2d02a' : '#3a9ad8'; },
    gha: COM(H3('#d01c2a', '#f2d02a', '#1f8a3a'), (u, v) => (estrela(u, v, 0.5, 0.5, 0.12) ? '#1c1c1f' : null)),
    rsa: (u, v) => { const y = Math.abs(v - 0.5), tri = u < 0.3 * (1 - y * 2); if (tri) return u < 0.22 * (1 - y * 2) ? '#1c1c1f' : '#f2b81a'; const yb = u < 0.45 ? Math.abs(y - (0.45 - u) * 0.9) : y; return yb < 0.08 ? '#1f7a3a' : yb < 0.13 ? '#f4f4f0' : v < 0.5 ? '#d01c2a' : '#1d3f9a'; },
    alg: (u, v) => (disco(u, v, 0.5, 0.5, 0.2) && !disco(u, v, 0.55, 0.5, 0.16) ? '#d01c2a' : estrela(u, v, 0.58, 0.5, 0.07) ? '#d01c2a' : u < 0.5 ? '#1f7a3a' : '#f4f4f0'),
    sen: COM(V3('#1f8a3a', '#f2d02a', '#d01c2a'), (u, v) => (estrela(u, v, 0.5, 0.5, 0.11) ? '#1f8a3a' : null)),
    cpv: (u, v) => { if (v > 0.52 && v < 0.7) return v > 0.58 && v < 0.64 ? '#d01c2a' : '#f4f4f0'; const d = Math.hypot((u - 0.38) * 1.2, v - 0.61); return d > 0.2 && d < 0.27 && Math.floor(Math.atan2(v - 0.61, u - 0.38) * 1.6 + 8) % 2 ? '#f2d02a' : '#1d3f9a'; },
    jpn: (u, v) => (disco(u, v, 0.5, 0.5, 0.24) ? '#d01c2a' : '#f4f4f0'),
    kor: (u, v) => { if (disco(u, v, 0.5, 0.5, 0.2)) return v + (u - 0.5) * 0.4 < 0.5 ? '#d01c2a' : '#1d3f9a'; const cx = Math.abs(u - 0.5), cy = Math.abs(v - 0.5); return cx > 0.28 && cx < 0.4 && cy > 0.2 && cy < 0.34 ? '#1c1c1f' : '#f4f4f0'; },
    irn: COM(H3('#1f8a3a', '#f4f4f0', '#d01c2a'), (u, v) => (disco(u, v, 0.5, 0.5, 0.08) ? '#d01c2a' : null)),
    aus: (u, v) => (u < 0.5 && v < 0.5 ? (Math.abs(u - 0.25) < 0.04 || Math.abs(v - 0.25) < 0.05 ? '#d01c2a' : Math.abs(u - 0.25) < 0.07 || Math.abs(v - 0.25) < 0.08 ? '#f4f4f0' : '#1d2f7a') : estrela(u, v, 0.75, 0.35, 0.06) || estrela(u, v, 0.68, 0.7, 0.06) || estrela(u, v, 0.86, 0.6, 0.06) || estrela(u, v, 0.25, 0.75, 0.08) ? '#f4f4f0' : '#1d2f7a'),
    ksa: (u, v) => (v > 0.62 && v < 0.68 && u > 0.25 && u < 0.75 ? '#f4f4f0' : v > 0.3 && v < 0.5 && u > 0.22 && u < 0.78 && Math.floor(u * 30) % 3 ? '#f4f4f0' : '#1f7a3a'),
    qat: (u, v) => (u < 0.3 + Math.abs(((v * 9) % 1) - 0.5) * 0.12 ? '#f4f4f0' : '#8a1538'),
    mex: COM(V3('#1f7a3a', '#f4f4f0', '#c8202e'), (u, v) => (disco(u, v, 0.5, 0.5, 0.11) ? (disco(u, v, 0.5, 0.47, 0.06) ? '#8a5a2b' : '#5a8a3a') : null)),
    usa: (u, v) => (u < 0.42 && v < 0.54 ? ((Math.floor(u * 22) + Math.floor(v * 18)) % 3 === 0 ? '#f4f4f0' : '#1d2f6a') : Math.floor(v * 13) % 2 ? '#f4f4f0' : '#c8202e'),
    can: (u, v) => (u < 0.25 || u > 0.75 ? '#d01c2a' : Math.abs(u - 0.5) / 0.15 + Math.abs(v - 0.48) / 0.3 < 1 || (Math.abs(u - 0.5) < 0.02 && v > 0.6 && v < 0.75) ? '#d01c2a' : '#f4f4f0'),
    nzl: (u, v) => (u < 0.5 && v < 0.5 ? (Math.abs(u - 0.25) < 0.04 || Math.abs(v - 0.25) < 0.05 ? '#d01c2a' : Math.abs(u - 0.25) < 0.07 || Math.abs(v - 0.25) < 0.08 ? '#f4f4f0' : '#1d2f7a') : estrela(u, v, 0.75, 0.3, 0.06) || estrela(u, v, 0.66, 0.55, 0.06) || estrela(u, v, 0.84, 0.52, 0.06) || estrela(u, v, 0.75, 0.8, 0.07) ? '#d01c2a' : '#1d2f7a'),
  };

  // ------------------------------------------------------------------ AS 48 SELEÇÕES
  //   [chave da bandeira, sigla FIFA, nomes (pt, en, es, it, fr), confederação, força 0–1, Copas ganhas, nomes dos jogadores (país do
  //    serieb.js ou um grupo daqui), clube cujo estádio é a casa (ou null: um estádio grande neutro), uniforme 1 [camisa, listra, gola,
  //    calção, meia, sola, goleiro], uniforme 2, formação, tática]
  const W = '#f4f4f0', K = '#1c1c1f';
  const DADOS = [
    ['bra', 'BRA', ['Brasil', 'Brazil', 'Brasil', 'Brasile', 'Brésil'], 'CONMEBOL', 0.92, 5, 'BR', 'urubu', ['#f2d02a', '#1f8a3a', '#1f8a3a', '#1d4fa0', W, K, '#3a3a40'], ['#1d4fa0', '#f2d02a', '#f2d02a', W, '#1d4fa0', K, '#f2d02a'], '4-3-3', 'tikitaka'],
    ['arg', 'ARG', ['Argentina', 'Argentina', 'Argentina', 'Argentina', 'Argentine'], 'CONMEBOL', 0.97, 3, 'AR', 'xeneize', ['#8ac4ea', W, K, K, W, K, '#f2c230'], ['#1d2f6a', '#8ac4ea', '#8ac4ea', '#1d2f6a', '#1d2f6a', W, '#c8202e'], '4-4-2', 'contra'],
    ['uru', 'URU', ['Uruguai', 'Uruguay', 'Uruguay', 'Uruguay', 'Uruguay'], 'CONMEBOL', 0.74, 2, 'LAT', null, ['#5aa8e0', '#5aa8e0', K, K, K, W, '#f2c230'], [W, '#5aa8e0', '#5aa8e0', W, W, '#5aa8e0', K], '4-4-2', 'contra'],
    ['col', 'COL', ['Colômbia', 'Colombia', 'Colombia', 'Colombia', 'Colombie'], 'CONMEBOL', 0.78, 0, 'CO', null, ['#f2d02a', '#1d3f9a', '#1d3f9a', '#1d3f9a', '#c8202e', K, '#1f8a3a'], ['#1d3f9a', '#f2d02a', '#f2d02a', '#1d3f9a', '#1d3f9a', W, '#f28a1a'], '4-2-3-1', 'tikitaka'],
    ['ecu', 'ECU', ['Equador', 'Ecuador', 'Ecuador', 'Ecuador', 'Équateur'], 'CONMEBOL', 0.68, 0, 'LAT', null, ['#f2d02a', '#1d3f9a', '#1d3f9a', '#1d3f9a', '#c8202e', K, '#1f8a3a'], ['#1d3f9a', '#f2d02a', '#f2d02a', W, '#1d3f9a', W, '#f28a1a'], '4-4-2', 'contra'],
    ['par', 'PAR', ['Paraguai', 'Paraguay', 'Paraguay', 'Paraguay', 'Paraguay'], 'CONMEBOL', 0.62, 0, 'LAT', null, [W, '#c8202e', '#1d3f9a', '#1d3f9a', '#1d3f9a', K, '#1f8a3a'], ['#1d3f9a', '#c8202e', W, '#1d3f9a', '#1d3f9a', W, '#f2c230'], '4-4-2', 'retranca'],
    ['chi', 'CHI', ['Chile', 'Chile', 'Chile', 'Cile', 'Chili'], 'CONMEBOL', 0.5, 0, 'CL', null, ['#d01c2a', '#1d3f9a', W, '#1d3f9a', W, K, '#f2c230'], [W, '#d01c2a', '#1d3f9a', W, '#d01c2a', '#1d3f9a', K], '4-3-3', 'tikitaka'],
    ['per', 'PER', ['Peru', 'Peru', 'Perú', 'Perù', 'Pérou'], 'CONMEBOL', 0.45, 0, 'LAT', null, [W, '#d01c2a', '#d01c2a', W, W, '#d01c2a', K], ['#d01c2a', W, W, '#d01c2a', '#d01c2a', W, '#1f8a3a'], '4-2-3-1', 'tikitaka'],
    ['ven', 'VEN', ['Venezuela', 'Venezuela', 'Venezuela', 'Venezuela', 'Venezuela'], 'CONMEBOL', 0.47, 0, 'LAT', null, ['#7a1f2b', '#7a1f2b', W, W, '#7a1f2b', K, '#f2c230'], [W, '#7a1f2b', '#7a1f2b', '#7a1f2b', W, '#7a1f2b', K], '4-4-2', 'contra'],
    ['bol', 'BOL', ['Bolívia', 'Bolivia', 'Bolivia', 'Bolivia', 'Bolivie'], 'CONMEBOL', 0.36, 0, 'BO', null, ['#1f8a3a', W, W, W, '#1f8a3a', K, '#f2c230'], [W, '#1f8a3a', '#1f8a3a', '#1f8a3a', W, '#1f8a3a', K], '4-4-2', 'retranca'],
    ['esp', 'ESP', ['Espanha', 'Spain', 'España', 'Spagna', 'Espagne'], 'UEFA', 0.98, 2, 'ES', 'merengue', ['#c8202e', '#f2c230', '#f2c230', '#1d2f6a', '#1d2f6a', K, '#1f8a3a'], ['#f2e6c8', '#c8202e', '#c8202e', '#f2e6c8', '#f2e6c8', '#c8202e', K], '4-3-3', 'tikitaka'],
    ['eng', 'ENG', ['Inglaterra', 'England', 'Inglaterra', 'Inghilterra', 'Angleterre'], 'UEFA', 0.94, 1, 'EN', 'gunners', [W, '#1d2f6a', '#1d2f6a', '#1d2f6a', W, K, '#f2c230'], ['#c8202e', W, W, '#c8202e', '#c8202e', W, K], '4-2-3-1', 'contra'],
    ['fra', 'FRA', ['França', 'France', 'Francia', 'Francia', 'France'], 'UEFA', 0.96, 2, 'FR', 'capitale', ['#1d2f6a', W, '#c8202e', W, '#c8202e', K, '#f2c230'], [W, '#1d2f6a', '#1d2f6a', '#1d2f6a', W, '#c8202e', K], '4-3-3', 'contra'],
    ['nor', 'NOR', ['Noruega', 'Norway', 'Noruega', 'Norvegia', 'Norvège'], 'UEFA', 0.8, 0, 'NORD', null, ['#c8202e', '#1d2f6a', W, W, '#1d2f6a', K, '#f2c230'], [W, '#c8202e', '#1d2f6a', '#1d2f6a', W, '#c8202e', K], '4-3-3', 'aerea'],
    ['bel', 'BEL', ['Bélgica', 'Belgium', 'Bélgica', 'Belgio', 'Belgique'], 'UEFA', 0.83, 0, 'NL', null, ['#c8202e', '#f2c230', K, '#c8202e', '#c8202e', K, '#1f8a3a'], [W, '#c8202e', '#f2c230', W, W, '#c8202e', K], '4-2-3-1', 'contra'],
    ['sui', 'SUI', ['Suíça', 'Switzerland', 'Suiza', 'Svizzera', 'Suisse'], 'UEFA', 0.77, 0, 'DE', null, ['#d01c2a', W, W, W, '#d01c2a', K, '#f2c230'], [W, '#d01c2a', '#d01c2a', '#d01c2a', W, '#d01c2a', K], '4-2-3-1', 'contra'],
    ['mar', 'MAR', ['Marrocos', 'Morocco', 'Marruecos', 'Marocco', 'Maroc'], 'CAF', 0.8, 0, 'ARAB', null, ['#c8202e', '#1f7a3a', '#1f7a3a', '#1f7a3a', '#c8202e', K, '#f2c230'], [W, '#c8202e', '#1f7a3a', W, W, '#c8202e', K], '4-3-3', 'contra'],
    ['mex', 'MEX', ['México', 'Mexico', 'México', 'Messico', 'Mexique'], 'CONCACAF', 0.7, 0, 'LAT', null, ['#1f7a3a', W, '#c8202e', W, '#c8202e', K, '#f2c230'], [W, '#1f7a3a', '#c8202e', W, W, '#1f7a3a', K], '4-3-3', 'tikitaka'],
    ['usa', 'USA', ['Estados Unidos', 'United States', 'Estados Unidos', 'Stati Uniti', 'États-Unis'], 'CONCACAF', 0.7, 0, 'ANG', null, [W, '#1d2f6a', '#c8202e', '#1d2f6a', W, K, '#f2c230'], ['#1d2f6a', '#c8202e', W, '#1d2f6a', '#1d2f6a', W, '#1f8a3a'], '4-3-3', 'contra'],
    ['por', 'POR', ['Portugal', 'Portugal', 'Portugal', 'Portogallo', 'Portugal'], 'UEFA', 0.88, 0, 'PT', null, ['#c8202e', '#1f7a3a', '#1f7a3a', '#1f7a3a', '#c8202e', K, '#f2c230'], [W, '#c8202e', '#1f7a3a', W, W, '#c8202e', K], '4-3-3', 'tikitaka'],
    ['can', 'CAN', ['Canadá', 'Canada', 'Canadá', 'Canada', 'Canada'], 'CONCACAF', 0.62, 0, 'ANG', null, ['#d01c2a', W, W, '#d01c2a', '#d01c2a', K, '#1c1c1f'], [W, '#d01c2a', '#d01c2a', W, W, '#d01c2a', K], '4-4-2', 'contra'],
    ['egy', 'EGY', ['Egito', 'Egypt', 'Egipto', 'Egitto', 'Égypte'], 'CAF', 0.64, 0, 'ARAB', null, ['#c8202e', K, W, W, '#c8202e', K, '#f2c230'], [W, '#c8202e', K, K, W, '#c8202e', '#1f8a3a'], '4-2-3-1', 'contra'],
    ['ned', 'NED', ['Holanda', 'Netherlands', 'Países Bajos', 'Paesi Bassi', 'Pays-Bas'], 'UEFA', 0.84, 0, 'NL', null, ['#f28a1a', K, K, '#f28a1a', '#f28a1a', K, '#1f8a3a'], ['#1d2f6a', '#f28a1a', '#f28a1a', '#1d2f6a', '#1d2f6a', W, K], '4-3-3', 'tikitaka'],
    ['ger', 'GER', ['Alemanha', 'Germany', 'Alemania', 'Germania', 'Allemagne'], 'UEFA', 0.86, 4, 'DE', 'isar', [W, K, K, K, W, K, '#1f8a3a'], [K, '#d01c2a', '#d01c2a', K, K, '#f2c230', '#f2c230'], '4-2-3-1', 'tikitaka'],
    ['civ', 'CIV', ['Costa do Marfim', 'Ivory Coast', 'Costa de Marfil', 'Costa d’Avorio', 'Côte d’Ivoire'], 'CAF', 0.66, 0, 'AFRF', null, ['#f28a1a', '#1f8a3a', '#1f8a3a', W, '#1f8a3a', K, '#f2c230'], [W, '#f28a1a', '#f28a1a', '#1f8a3a', W, '#f28a1a', K], '4-3-3', 'contra'],
    ['cro', 'CRO', ['Croácia', 'Croatia', 'Croacia', 'Croazia', 'Croatie'], 'UEFA', 0.8, 0, 'BALC', null, [W, '#d01c2a', '#d01c2a', W, '#1d3f9a', K, '#1f8a3a'], ['#1d2f6a', '#d01c2a', '#d01c2a', '#1d2f6a', '#1d2f6a', W, '#f2c230'], '4-3-3', 'tikitaka'],
    ['jpn', 'JPN', ['Japão', 'Japan', 'Japón', 'Giappone', 'Japon'], 'AFC', 0.72, 0, 'JP', null, ['#1d2f8a', W, W, '#1d2f8a', '#1d2f8a', K, '#f2c230'], [W, '#1d2f8a', '#d01c2a', W, W, '#1d2f8a', K], '4-2-3-1', 'tikitaka'],
    ['aus', 'AUS', ['Austrália', 'Australia', 'Australia', 'Australia', 'Australie'], 'AFC', 0.58, 0, 'ANG', null, ['#f2c230', '#1f7a3a', '#1f7a3a', '#1f7a3a', '#f2c230', K, '#1d2f6a'], ['#1d2f6a', '#f2c230', '#f2c230', W, '#1d2f6a', W, '#c8202e'], '4-4-2', 'aerea'],
    ['cod', 'COD', ['RD Congo', 'DR Congo', 'RD Congo', 'RD Congo', 'RD Congo'], 'CAF', 0.58, 0, 'AFRF', null, ['#3a9ad8', '#d01c2a', '#f2d02a', '#3a9ad8', '#3a9ad8', K, '#f2c230'], ['#d01c2a', '#3a9ad8', '#f2d02a', '#d01c2a', '#d01c2a', W, K], '4-3-3', 'contra'],
    ['gha', 'GHA', ['Gana', 'Ghana', 'Ghana', 'Ghana', 'Ghana'], 'CAF', 0.58, 0, 'AFRA', null, [W, K, K, W, W, K, '#1f8a3a'], ['#d01c2a', '#f2d02a', '#1f8a3a', '#d01c2a', '#d01c2a', K, '#f2c230'], '4-4-2', 'contra'],
    ['rsa', 'RSA', ['África do Sul', 'South Africa', 'Sudáfrica', 'Sudafrica', 'Afrique du Sud'], 'CAF', 0.55, 0, 'AFRA', null, ['#f2c230', '#1f7a3a', '#1f7a3a', '#1f7a3a', '#f2c230', K, '#1d2f6a'], [W, '#1f7a3a', '#f2c230', W, W, '#1f7a3a', K], '4-2-3-1', 'contra'],
    ['swe', 'SWE', ['Suécia', 'Sweden', 'Suecia', 'Svezia', 'Suède'], 'UEFA', 0.66, 0, 'NORD', null, ['#f2d02a', '#1d4fa0', '#1d4fa0', '#1d4fa0', '#f2d02a', K, K], ['#1d4fa0', '#f2d02a', '#f2d02a', '#1d4fa0', '#1d4fa0', W, '#1f8a3a'], '4-4-2', 'aerea'],
    ['aut', 'AUT', ['Áustria', 'Austria', 'Austria', 'Austria', 'Autriche'], 'UEFA', 0.7, 0, 'DE', null, ['#d01c2a', W, W, W, '#d01c2a', K, '#f2c230'], [W, '#d01c2a', '#d01c2a', K, W, '#d01c2a', K], '4-2-3-1', 'contra'],
    ['bih', 'BIH', ['Bósnia e Herzegovina', 'Bosnia and Herzegovina', 'Bosnia y Herzegovina', 'Bosnia ed Erzegovina', 'Bosnie-Herzégovine'], 'UEFA', 0.56, 0, 'BALC', null, ['#1d3f9a', '#f2c230', W, '#1d3f9a', '#1d3f9a', K, '#f2c230'], [W, '#1d3f9a', '#f2c230', W, W, '#1d3f9a', K], '4-4-2', 'contra'],
    ['alg', 'ALG', ['Argélia', 'Algeria', 'Argelia', 'Algeria', 'Algérie'], 'CAF', 0.6, 0, 'ARAB', null, [W, '#1f7a3a', '#1f7a3a', W, W, '#1f7a3a', '#f2c230'], ['#1f7a3a', W, W, '#1f7a3a', '#1f7a3a', W, K], '4-3-3', 'contra'],
    ['sen', 'SEN', ['Senegal', 'Senegal', 'Senegal', 'Senegal', 'Sénégal'], 'CAF', 0.68, 0, 'AFRF', null, [W, '#1f8a3a', '#1f8a3a', W, W, '#1f8a3a', '#f2c230'], ['#1f8a3a', '#f2d02a', '#d01c2a', '#1f8a3a', '#1f8a3a', W, K], '4-3-3', 'contra'],
    ['cpv', 'CPV', ['Cabo Verde', 'Cape Verde', 'Cabo Verde', 'Capo Verde', 'Cap-Vert'], 'CAF', 0.56, 0, 'CV', null, ['#1d3f9a', '#d01c2a', W, '#1d3f9a', '#1d3f9a', K, '#f2c230'], [W, '#1d3f9a', '#d01c2a', W, W, '#1d3f9a', K], '5-3-2', 'retranca'],
    ['irn', 'IRN', ['Irã', 'Iran', 'Irán', 'Iran', 'Iran'], 'AFC', 0.56, 0, 'IR', null, [W, '#d01c2a', '#1f8a3a', W, W, '#1f8a3a', '#f2c230'], ['#d01c2a', W, W, '#d01c2a', '#d01c2a', W, K], '4-4-2', 'retranca'],
    ['kor', 'KOR', ['Coreia do Sul', 'South Korea', 'Corea del Sur', 'Corea del Sud', 'Corée du Sud'], 'AFC', 0.62, 0, 'KR', null, ['#d01c2a', K, K, K, '#d01c2a', K, '#f2c230'], [W, K, '#d01c2a', W, W, K, '#1f8a3a'], '4-2-3-1', 'contra'],
    ['tur', 'TUR', ['Turquia', 'Türkiye', 'Turquía', 'Turchia', 'Turquie'], 'UEFA', 0.66, 0, 'TR', null, [W, '#d01c2a', '#d01c2a', W, '#d01c2a', K, '#f2c230'], ['#d01c2a', W, W, '#d01c2a', '#d01c2a', W, K], '4-2-3-1', 'tikitaka'],
    ['sco', 'SCO', ['Escócia', 'Scotland', 'Escocia', 'Scozia', 'Écosse'], 'UEFA', 0.56, 0, 'UK', null, ['#1d2f6a', W, W, W, '#1d2f6a', K, '#f2c230'], [W, '#1d2f6a', '#c8202e', '#1d2f6a', W, '#1d2f6a', K], '4-4-2', 'aerea'],
    ['ksa', 'KSA', ['Arábia Saudita', 'Saudi Arabia', 'Arabia Saudita', 'Arabia Saudita', 'Arabie saoudite'], 'AFC', 0.5, 0, 'ARAB', null, [W, '#1f7a3a', '#1f7a3a', W, W, '#1f7a3a', '#f2c230'], ['#1f7a3a', W, W, '#1f7a3a', '#1f7a3a', W, K], '4-4-2', 'retranca'],
    ['cze', 'CZE', ['Tchéquia', 'Czechia', 'Chequia', 'Cechia', 'Tchéquie'], 'UEFA', 0.56, 0, 'CZ', null, ['#d01c2a', W, '#1d3f9a', W, '#1d3f9a', K, '#f2c230'], [W, '#d01c2a', '#1d3f9a', W, W, '#d01c2a', K], '4-2-3-1', 'aerea'],
    ['ita', 'ITA', ['Itália', 'Italy', 'Italia', 'Italia', 'Italie'], 'UEFA', 0.86, 4, 'IT', 'biscione', ['#1f5fc4', W, W, W, '#1f5fc4', K, '#f2c230'], [W, '#1f5fc4', '#1f5fc4', '#1f5fc4', W, '#1f5fc4', K], '3-5-2', 'contra'],
    ['wal', 'WAL', ['País de Gales', 'Wales', 'Gales', 'Galles', 'Pays de Galles'], 'UEFA', 0.5, 0, 'UK', null, ['#d01c2a', W, '#1f8a3a', '#d01c2a', '#d01c2a', K, '#f2c230'], [W, '#1f8a3a', '#d01c2a', '#1f8a3a', W, '#d01c2a', K], '3-5-2', 'contra'],
    ['nir', 'NIR', ['Irlanda do Norte', 'Northern Ireland', 'Irlanda del Norte', 'Irlanda del Nord', 'Irlande du Nord'], 'UEFA', 0.4, 0, 'UK', null, ['#1f8a3a', W, W, W, '#1f8a3a', K, '#f2c230'], [W, '#1f8a3a', '#1f8a3a', '#1f8a3a', W, '#1f8a3a', K], '5-3-2', 'retranca'],
    ['qat', 'QAT', ['Catar', 'Qatar', 'Catar', 'Qatar', 'Qatar'], 'AFC', 0.4, 0, 'ARAB', null, ['#8a1538', W, W, W, '#8a1538', K, '#f2c230'], [W, '#8a1538', '#8a1538', '#8a1538', W, '#8a1538', K], '4-4-2', 'retranca'],
    ['nzl', 'NZL', ['Nova Zelândia', 'New Zealand', 'Nueva Zelanda', 'Nuova Zelanda', 'Nouvelle-Zélande'], 'OFC', 0.34, 0, 'ANG', null, [W, K, K, K, W, K, '#f2c230'], [K, W, W, K, K, W, '#1f8a3a'], '4-4-2', 'aerea'],
  ];
  const N48 = DADOS.length, MAIS = window.SelecoesMais || null; if (MAIS) { DADOS.push(...MAIS.DADOS); Object.assign(BANDEIRA, MAIS.BANDEIRA); }   // (9.9.0)
  const NOMES_PT = {}; DADOS.forEach((d) => { NOMES_PT[d[0]] = X(d[2][0], d[2][1], d[2][2], d[2][3], d[2][4]); });

  // ------------------------------------------------------------------ OS NOMES DOS JOGADORES dos países sem liga no jogo (o serieb.js usa NOMES_PAIS)
  const sp = (s) => s.split(',');
  const NOMES = Object.assign({}, (window.LigasB && window.LigasB.NOMES_J) || {}, {   // (9.4.0) os da África, da Ásia e das Américas foram para o ligasB.js, que chega antes: os clubes de lá também usam (as listas são as mesmas)
    PT: { p: sp('João,Rúben,Bernardo,Bruno,Diogo,Rafael,Gonçalo,Vitinha,Nuno,Pedro,Francisco,Tiago,André,Ricardo,Otávio,Renato,Danilo,Rui,Nélson,Fábio'),
      s: sp('Silva,Dias,Fernandes,Neves,Leão,Ramos,Cancelo,Mendes,Costa,Patrício,Moutinho,Carvalho,Pereira,Semedo,Conceição,Inácio,Palhinha,Félix,Trincão,Sá,Guerreiro,Pepe'), a: [], pa: 0 },
    NL: { p: sp('Virgil,Frenkie,Matthijs,Denzel,Cody,Memphis,Xavi,Ryan,Tijjani,Jurriën,Kevin,Romelu,Youri,Jérémy,Amadou,Leandro,Thibaut,Arthur,Lois,Timothy'),
      s: sp('de Jong,de Ligt,Dumfries,Gakpo,Depay,Simons,Gravenberch,Reijnders,Timber,Malen,Weghorst,van de Ven,De Bruyne,Lukaku,Tielemans,Doku,Onana,Trossard,Openda,Castagne,Theate,Vermeeren,Bakayoko'), a: [], pa: 0 },
    NORD: { p: sp('Erling,Martin,Alexander,Sander,Oscar,Jørgen,Kristian,Viktor,Dejan,Emil,Isak,Lucas,Anton,Jesper,Ola,Fredrik,Mats,Joakim'),
      s: sp('Haaland,Ødegaard,Sørloth,Berge,Bobb,Strand Larsen,Thorsby,Ryerson,Nyland,Gyökeres,Forsberg,Isak,Lindelöf,Kulusevski,Elanga,Svensson,Larsson,Andersson,Johansson,Karlsson,Nilsson,Hansen'), a: [], pa: 0 },
    BALC: { p: sp('Luka,Ivan,Mateo,Joško,Josip,Andrej,Marcelo,Edin,Ermedin,Sead,Amar,Haris,Dario,Nikola,Marko,Mario,Ante,Lovro,Petar,Dejan'),
      s: sp('Modrić,Perišić,Kovačić,Gvardiol,Stanišić,Kramarić,Brozović,Pašalić,Majer,Sučić,Baturina,Džeko,Demirović,Kolašinac,Hadžikadunić,Tahirović,Ahmedhodžić,Gigović,Bajraktarević,Livaković'), a: [], pa: 0 },
    TR: { p: sp('Hakan,Arda,Kenan,Ferdi,Orkun,Barış,Kerem,Merih,Abdülkerim,Uğurcan,Mert,Cengiz,İsmail,Yusuf,Salih,Zeki,Emre,Burak'),
      s: sp('Çalhanoğlu,Güler,Yıldız,Kadıoğlu,Kökçü,Yılmaz,Aktürkoğlu,Demiral,Bardakcı,Çakır,Müldür,Ünder,Yüksek,Akaydın,Özcan,Çelik,Kahveci,Aydın'), a: [], pa: 0 },
    CZ: { p: sp('Patrik,Tomáš,Adam,Vladimír,Ladislav,Lukáš,Pavel,Jan,Ondřej,David,Matěj,Václav,Jakub,Martin,Antonín,Michal'),
      s: sp('Schick,Souček,Hložek,Coufal,Krejčí,Provod,Kuchta,Šulc,Chorý,Holeš,Zima,Staněk,Černý,Barák,Doudera,Jurásek,Hranáč,Vitík'), a: [], pa: 0 },
    CV: { p: sp('Ryan,Jovane,Garry,Kevin,Logan,Bebé,Stopira,Dylan,Deroy,Willy,Jamiro,Kenny,Roberto,Nuno,Vozinha,Sidny,Telmo,Lisandro'),
      s: sp('Mendes,Cabral,Rodrigues,Pina,Costa,Tavares,Duarte,Semedo,Lopes,Monteiro,Fortes,Varela,Borges,Moreira,Semedo,Andrade,Gomes,Brito'), a: sp('Vozinha,Bebé,Stopira,Kuca,Patrick,Djaniny,Gilson'), pa: 0.15 },
    UK: { p: sp('Scott,John,Andy,Kieran,Billy,Callum,Che,Lewis,Aaron,Brennan,Harry,Neco,Kieffer,Daniel,Dion,Conor,Shea,Isaac,Ali,Jamal,Ethan,Paddy'),
      s: sp('McTominay,McGinn,Robertson,Tierney,Gilmour,McGregor,Adams,Ferguson,Ramsey,Johnson,Wilson,Williams,Moore,James,Davies,Bradshaw,Ampadu,Charles,Price,McNair,Evans,Lavery,Lewis,Ballard,Divas,McCann,Saville'), a: [], pa: 0 },
  });

  if (MAIS) for (const p in MAIS.NOMES) if (!NOMES[p]) NOMES[p] = MAIS.NOMES[p];   // (9.9.0)

  // ------------------------------------------------------------------ O EMBLEMA: o escudo com a bandeira, a sigla e as estrelas
  const FONTE = {
    A: '.#.|#.#|###|#.#|#.#', B: '##.|#.#|##.|#.#|##.', C: '.##|#..|#..|#..|.##', D: '##.|#.#|#.#|#.#|##.', E: '###|#..|##.|#..|###', F: '###|#..|##.|#..|#..', G: '.##|#..|#.#|#.#|.##',
    H: '#.#|#.#|###|#.#|#.#', I: '###|.#.|.#.|.#.|###', J: '..#|..#|..#|#.#|.#.', K: '#.#|#.#|##.|#.#|#.#', L: '#..|#..|#..|#..|###', M: '#.#|###|###|#.#|#.#', N: '##.|#.#|#.#|#.#|#.#',
    O: '.#.|#.#|#.#|#.#|.#.', P: '##.|#.#|##.|#..|#..', Q: '.#.|#.#|#.#|##.|.##', R: '##.|#.#|##.|#.#|#.#', S: '.##|#..|.#.|..#|##.', T: '###|.#.|.#.|.#.|.#.', U: '#.#|#.#|#.#|#.#|###',
    V: '#.#|#.#|#.#|#.#|.#.', W: '#.#|#.#|###|###|#.#', X: '#.#|#.#|.#.|#.#|#.#', Y: '#.#|#.#|.#.|.#.|.#.', Z: '###|..#|.#.|#..|###' };
  const letra = (ch, x, y) => { const s = FONTE[ch]; return !!s && s.split('|')[y][x] === '#'; };
  function emblema(bk, sigla, titulos) {
    const N = 32, F = BANDEIRA[bk] || (() => '#888888');
    const dentro = (x, y) => { const px = x + 0.5, py = y + 0.5, dx = Math.abs(px - 16); if (py < 4 || py > 31) return false; if (py < 18) return dx <= 13; const t = (py - 18) / 13.2; return dx <= 13 * Math.sqrt(Math.max(0, 1 - t * t)); };
    const M = []; for (let y = 0; y < N; y++) { M.push([]); for (let x = 0; x < N; x++) M[y].push(dentro(x, y)); }
    const borda = (x, y) => M[y][x] && !(y > 0 && y < N - 1 && x > 0 && x < N - 1 && M[y - 1][x] && M[y + 1][x] && M[y][x - 1] && M[y][x + 1]);
    const G = [];
    for (let y = 0; y < N; y++) { G.push([]); for (let x = 0; x < N; x++) {
      let c = null;
      if (M[y][x]) c = borda(x, y) ? '#1a1208' : y < 11 ? '#14182a' : y === 11 ? '#c9a227' : F((x - 3) / 26, (y - 12) / 19);
      G[y].push(c);
    } }
    const L = String(sigla).toUpperCase().slice(0, 3), x0 = 16 - Math.round((L.length * 4 - 1) / 2);   // a sigla na faixa escura
    for (let i = 0; i < L.length; i++) for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 3; xx++) if (letra(L[i], xx, yy)) G[5 + yy][x0 + i * 4 + xx] = '#f4f4f0';
    const n = Math.min(5, titulos | 0); if (n) { const w = n * 4 - 1, s0 = 16 - Math.round(w / 2);   // as estrelas dos títulos em cima do escudo
      for (let i = 0; i < n; i++) { const cx = s0 + i * 4 + 1; G[1][cx] = '#f2c230'; G[2][cx - 1] = '#f2c230'; G[2][cx] = '#ffe48a'; G[2][cx + 1] = '#f2c230'; G[3][cx] = '#f2c230'; } }
    const pal = [], ABC = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const px = G.map((ln) => ln.map((c) => { if (!c) return '.'; let i = pal.indexOf(c); if (i < 0) { if (pal.length >= ABC.length) i = 0; else { i = pal.length; pal.push(c); } } return ABC[i]; }).join('')).join('|');
    return { pal, px };
  }

  // ------------------------------------------------------------------ AS SELEÇÕES NO FORMATO DOS TIMES DO serieb.js
  const TECNICOS = { BR: 'Seu Adenor', AR: 'Profe Lionel', ES: 'Míster Luis', EN: 'Mister Thomas', FR: 'Monsieur Didier', IT: 'Mister Luciano', DE: 'Herr Julian', PT: 'Mister Roberto', NL: 'Mister Ronald' };
  const LISTA = DADOS.map((d) => {
    const [bk, sigla, , conf, ov, titulos, pais, casa, uni, uni2, formacao, tatica, nv] = d;
    const base = nv || 7.1 + Math.pow(ov, 1.15) * 2.6, fx = (v) => r1(clampN(v, nv ? 4 : 6.8, 10));   // (9.9.0) nv: as ilhas da Oceania
    const atk = tatica === 'retranca' ? -0.25 : tatica === 'tikitaka' || tatica === 'falso9' ? 0.15 : 0, df = tatica === 'retranca' ? 0.25 : tatica === 'contra' ? 0.1 : -0.05;
    const nomeTec = TECNICOS[pais] || ((NOMES[pais] && NOMES[pais].s) ? 'Mister ' + NOMES[pais].s[(sigla.charCodeAt(0) + sigla.charCodeAt(2)) % NOMES[pais].s.length] : 'Mister Ramos');
    return { k: 'sel_' + bk, bandeira: bk, nome: NOMES_PT[bk], sigla, conf, ov, titulos, pais: pais === 'BR' ? undefined : pais, paisNomes: pais, casaClube: casa, selecao: true, div0: 'SEL',
      tecnico: nomeTec, formacao, tatica, estilo: ESTILO[tatica] || ESTILO.contra, uni, uni2,
      setores: { gk: fx(base + df * 0.6), def: fx(base + df), mid: fx(base), fwd: fx(base + atk) }, estrelas: ov >= 0.9 ? 5 : ov >= 0.76 ? 4 : ov >= 0.6 ? 3 : ov >= 0.46 ? 2 : 1 };
  });
  const DE = {}; LISTA.forEach((t) => { DE[t.k] = t; });
  // o estádio da casa (o modelo do estadiosA.js): o do clube da casa ou, sem clube, um dos estádios grandes neutros (sempre o mesmo para cada seleção)
  function estadioDe(k) { const t = DE[k], E = window.EstadiosA; if (!E) return ''; if (t && t.casaClube) return E.modeloDoClube(t.casaClube); return estadiosNac(k, 1)[0] || ''; }
  const estadiosNac = (k, n) => { const t = DE[k], E = window.EstadiosA; return t && E && E.nacionais ? E.nacionais(t.bandeira, t.nome, t.ov >= 0.3, n) : []; };   // (9.9.0) os estádios de um país sem clube no jogo
  const chave = (bk) => 'sel_' + bk;
  const CONF = (k) => (DE[k] ? DE[k].conf : '');

  // registrar no serieb.js (uma vez): TIME_DE, os emblemas e os nomes dos jogadores
  let registrado = null;
  function registrar(SBD) {
    if (!SBD || registrado === SBD) return; registrado = SBD;
    const emb = {}; for (const t of LISTA) { emb[t.k] = emblema(t.bandeira, t.sigla, t.titulos); t.emblemaDe = (n) => emblema(t.bandeira, t.sigla, n); }   // (8.23.0) emblemaDe: com as estrelas das Copas femininas
    if (SBD.registrarExtras) SBD.registrarExtras({ times: LISTA, emb, nomes: NOMES });
  }

  // ------------------------------------------------------------------ O MOTOR DAS COPAS
  //   o = { formato: 'mundial' | 'america', times: [k...], sede (a chave da seleção da casa, ou null), forca(k), rnd(), sim(kc, kf, neutro) → [gc, gf], pen(kc, kf) → [pc, pf] }
  //   S = { formato, grupos: [[k x4]...], jogos: [{ c, f, gc, gf, d, g }], r (a rodada dos grupos: 0..2), fase ('grupos' | 'ko' | 'fim'),
  //         ko: [{ id, jogos: [{ a, b, gc, gf, pen, venc }] }], pos: { k: 1..4 }, campeao, vice, terceiro, quarto }
  const FASES = { r32: X('16 avos de final', 'Round of 32', 'Dieciseisavos de final', 'Sedicesimi di finale', 'Seizièmes de finale'), r16: X('Oitavas de final', 'Round of 16', 'Octavos de final', 'Ottavi di finale', 'Huitièmes de finale'),
    qf: X('Quartas de final', 'Quarter-finals', 'Cuartos de final', 'Quarti di finale', 'Quarts de finale'), sf: X('Semifinal', 'Semi-final', 'Semifinal', 'Semifinale', 'Demi-finale'),
    t3: X('Disputa do 3º lugar', 'Third-place play-off', 'Tercer puesto', 'Finale per il 3º posto', 'Match pour la 3e place'), f: X('Final', 'Final', 'Final', 'Finale', 'Finale') };
  const LETRAS = 'ABCDEFGHIJKL';
  const embaralhar = (L, rnd) => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  function novaCopa(o) {
    const rnd = o.rnd || Math.random, nG = o.formato === 'america' ? 4 : o.formato === 'euro' ? 6 : o.formato === 'ouro' ? 3 : o.times.length === 32 ? 8 : 12,   /* (8.23.0) a Copa do Mundo Feminina de 2027: 32 seleções, 8 grupos */ forca = o.forca || ((k) => (DE[k] ? DE[k].ov : 0.5));
    const ord = o.times.slice().sort((a, b) => forca(b) - forca(a));
    if (o.sede && ord.includes(o.sede)) { ord.splice(ord.indexOf(o.sede), 1); ord.unshift(o.sede); }   // a sede é a cabeça do grupo A
    const potes = [0, 1, 2, 3].map((i) => ord.slice(i * nG, (i + 1) * nG));
    const limite = (c) => (c === 'UEFA' && o.formato !== 'america' || o.formato === 'america' && c !== 'CONMEBOL' ? 2 : 1);   // (9.9.0) na Copa América são 6 da CONCACAF em 4 grupos
    const cabe = (G, k) => o.formato === 'euro' || o.formato === 'ouro' || G.filter((x) => CONF(x) === CONF(k)).length < limite(CONF(k)) || o.formato === 'america' && CONF(k) === 'CONMEBOL' && G.filter((x) => CONF(x) === 'CONMEBOL').length < 3;
    let grupos = null;
    for (let tent = 0; tent < 400 && !grupos; tent++) {
      const G = [...Array(nG)].map(() => []); let ok = true;
      potes.forEach((P, pi) => {
        if (!ok) return;
        const ordem = embaralhar(P.slice(), rnd), livres = embaralhar([...Array(nG).keys()], rnd);
        if (pi === 0 && o.sede && ordem.includes(o.sede)) { ordem.splice(ordem.indexOf(o.sede), 1); G[0].push(o.sede); livres.splice(livres.indexOf(0), 1); }
        ordem.sort((a, b) => livres.filter((g) => cabe(G[g], a)).length - livres.filter((g) => cabe(G[g], b)).length);
        for (const k of ordem) { const i = livres.findIndex((g) => cabe(G[g], k)); if (i < 0) { ok = false; break; } G[livres[i]].push(k); livres.splice(i, 1); }
      });
      if (ok) grupos = G;
    }
    if (!grupos) { grupos = [...Array(nG)].map(() => []); potes.forEach((P) => P.forEach((k, i) => grupos[i % nG].push(k))); }
    const S = { formato: o.formato, nG, grupos, jogos: [], r: 0, fase: 'grupos', ko: [], pos: {}, campeao: null, vice: null, terceiro: null, quarto: null, sede: o.sede || null };
    const RODADAS = [[[0, 1], [2, 3]], [[0, 2], [3, 1]], [[3, 0], [1, 2]]];
    grupos.forEach((G, gi) => RODADAS.forEach((rod, d) => rod.forEach(([a, b]) => S.jogos.push({ c: G[a], f: G[b], gc: -1, gf: -1, d, g: gi }))));
    return S;
  }
  function tabelaGrupo(S, gi) {
    const L = {}; for (const k of S.grupos[gi]) L[k] = { k, j: 0, p: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 };
    for (const g of S.jogos) { if (g.g !== gi || g.gc < 0) continue; const A = L[g.c], B = L[g.f]; A.j++; B.j++; A.gp += g.gc; A.gc += g.gf; B.gp += g.gf; B.gc += g.gc;
      if (g.gc > g.gf) { A.v++; A.p += 3; B.d++; } else if (g.gc < g.gf) { B.v++; B.p += 3; A.d++; } else { A.e++; B.e++; A.p++; B.p++; } }
    return Object.values(L).sort((x, y) => y.p - x.p || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp || S.grupos[gi].indexOf(x.k) - S.grupos[gi].indexOf(y.k));
  }
  const camp = (x) => x.p * 10000 + (x.gp - x.gc + 50) * 100 + x.gp;
  // os melhores terceiros (Copa do Mundo: 8 de 12; (9.9.0) Eurocopa: 4 de 6; Copa Ouro: 2 de 3)
  const nTerc = (S) => (S.formato === 'euro' ? 4 : S.formato === 'ouro' ? 2 : S.formato !== 'america' && S.nG !== 8 ? 8 : 0);
  function terceiros(S) { return S.grupos.map((G, gi) => Object.assign({ g: gi }, tabelaGrupo(S, gi)[2])).sort((a, b) => camp(b) - camp(a)); }
  // a chave do mata-mata: 1 x último, 2 x penúltimo... na ordem em que o 1 e o 2 só se encontram na final
  function ordemChave(n) { let L = [1, 2]; while (L.length < n) { const m = L.length * 2 + 1; L = L.reduce((o, x) => o.concat([x, m - x]), []); } return L; }
  function fecharGrupos(S, rnd) {
    rnd = rnd || Math.random;
    const prim = [], seg = [];
    S.grupos.forEach((G, gi) => { const cl = tabelaGrupo(S, gi); cl.forEach((x, i) => { S.pos[x.k] = i + 1; }); prim.push(Object.assign({ g: gi }, cl[0])); seg.push(Object.assign({ g: gi }, cl[1])); });
    prim.sort((a, b) => camp(b) - camp(a)); seg.sort((a, b) => camp(b) - camp(a));
    let seeds = prim.concat(seg);
    if (nTerc(S)) { const T3 = terceiros(S).slice(0, nTerc(S)); T3.forEach((x) => { S.pos[x.k] = 3; S.terc = (S.terc || []).concat(x.k); }); seeds = seeds.concat(T3); }
    const n = seeds.length, ordem = ordemChave(n), jogos = [];
    for (let i = 0; i < n; i += 2) jogos.push({ a: seeds[ordem[i] - 1].k, b: seeds[ordem[i + 1] - 1].k, ga: seeds[ordem[i] - 1].g, gb: seeds[ordem[i + 1] - 1].g, gc: -1, gf: -1, pen: null, venc: null });
    for (let t = 0; t < 60; t++) {                                   // ninguém do mesmo grupo logo de cara (troca com o vizinho)
      let ok = true;
      for (let i = 0; i < jogos.length; i++) { const J = jogos[i]; if (J.ga !== J.gb) continue; ok = false; const j2 = jogos[(i + 1 + Math.floor(rnd() * (jogos.length - 1))) % jogos.length]; [J.b, j2.b] = [j2.b, J.b]; [J.gb, j2.gb] = [j2.gb, J.gb]; }
      if (ok) break;
    }
    S.ko.push({ id: n === 32 ? 'r32' : n === 16 ? 'r16' : 'qf', jogos });
    S.fase = 'ko';
  }
  const venceu = (J) => (J.pen ? (J.pen[0] > J.pen[1] ? J.a : J.b) : J.gc > J.gf ? J.a : J.b);
  const perdeu = (J) => (venceu(J) === J.a ? J.b : J.a);
  function proximaFase(S) {
    const R = S.ko[S.ko.length - 1], w = R.jogos.map(venceu);
    if (R.id === 'f') { S.campeao = w[0]; S.vice = perdeu(R.jogos[0]); const t3 = S.ko.find((x) => x.id === 't3'); if (t3) { S.terceiro = venceu(t3.jogos[0]); S.quarto = perdeu(t3.jogos[0]); } S.fase = 'fim'; return; }
    if (R.id === 'sf') {
      if (S.formato === 'euro' || S.formato === 'ouro') { S.ko.push({ id: 'f', jogos: [{ a: w[0], b: w[1], gc: -1, gf: -1, pen: null, venc: null }] }); return; }   // (9.9.0) sem a disputa do 3º lugar
      S.ko.push({ id: 't3', jogos: [{ a: perdeu(R.jogos[0]), b: perdeu(R.jogos[1]), gc: -1, gf: -1, pen: null, venc: null }] });
      S.ko.push({ id: 'f', jogos: [{ a: w[0], b: w[1], gc: -1, gf: -1, pen: null, venc: null }] }); return;
    }
    const prox = { r32: 'r16', r16: 'qf', qf: 'sf' }[R.id], jogos = [];
    for (let i = 0; i < w.length; i += 2) jogos.push({ a: w[i], b: w[i + 1], gc: -1, gf: -1, pen: null, venc: null });
    S.ko.push({ id: prox, jogos });
  }
  // o jogo de um time na fase atual (grupos: o da rodada S.r; mata-mata: o da fase que falta; 3º lugar e final andam juntos)
  function jogoDe(S, k) {
    if (S.fase === 'grupos') return S.jogos.find((g) => g.d === S.r && g.gc < 0 && (g.c === k || g.f === k)) || null;
    if (S.fase !== 'ko') return null;
    for (const R of S.ko) for (const J of R.jogos) if (J.gc < 0 && (J.a === k || J.b === k)) return Object.assign(J, { _fase: R.id });
    return null;
  }
  const temPr = (S, id) => typeof window !== 'undefined' && !!window.Prorroga && window.Prorroga.tem(S.formato || 'mundial', { fase: id === 'f' ? 'f' : '' });   // (9.10.0) esta fase tem prorrogação?
  // fecha a rodada (ou a fase) com os jogos que faltam simulados; o jogo do jogador (já registrado) é respeitado
  function fecharRodada(S, o) {
    if (S.fase === 'grupos') {
      for (const g of S.jogos) if (g.d === S.r && g.gc < 0) { const p = o.sim(g.c, g.f, g.c !== S.sede); g.gc = p[0]; g.gf = p[1]; }
      S.r++; if (S.r >= 3) fecharGrupos(S, o.rnd);
      return;
    }
    if (S.fase !== 'ko') return;
    const R = S.ko[S.ko.length - 1], lista = R.id === 'f' ? S.ko.filter((x) => x.id === 't3' || x.id === 'f') : [R];
    for (const RR of lista) for (const J of RR.jogos) if (J.gc < 0) { const p = o.sim(J.a, J.b, true); J.gc = p[0]; J.gf = p[1]; if (J.gc === J.gf && temPr(S, RR.id)) window.Prorroga.jogo(J, o.rnd); if (J.gc === J.gf) J.pen = o.pen(J.a, J.b); }
    proximaFase(S);
  }
  // registra o placar de um jogo (do ponto de vista de J.a/J.b ou g.c/g.f) e os pênaltis
  function registrar_(J, gc, gf, pen) { J.gc = gc; J.gf = gf; if (pen) J.pen = pen; }
  const nomeFase = (S) => (S.fase === 'grupos' ? X('Fase de grupos', 'Group stage', 'Fase de grupos', 'Fase a gironi', 'Phase de groupes') : S.fase === 'ko' ? FASES[S.ko[S.ko.length - 1].id] : '');
  const eliminado = (S, k) => (S.fase === 'ko' || S.fase === 'fim') && !S.ko[S.ko.length - 1].jogos.some((J) => J.a === k || J.b === k) && !(S.ko.find((x) => x.id === 't3') || { jogos: [] }).jogos.some((J) => J.a === k || J.b === k);

  // ------------------------------------------------------------------ AS ELIMINATÓRIAS SUL-AMERICANAS (10, turno e returno, 18 rodadas)
  function novaEliminatoria(rnd) {
    const T0 = LISTA.filter((t) => t.conf === 'CONMEBOL').map((t) => t.k), L = embaralhar(T0.slice(), rnd || Math.random), n = L.length, rods = [];
    const arr = L.slice(1);                                           // o método do círculo: L[0] fica, os outros giram
    for (let r = 0; r < n - 1; r++) { const rod = [], A = [L[0]].concat(arr); for (let i = 0; i < n / 2; i++) { const a = A[i], b = A[n - 1 - i]; rod.push(r % 2 ? [b, a] : [a, b]); } rods.push(rod); arr.unshift(arr.pop()); }
    const volta = rods.map((rod) => rod.map(([a, b]) => [b, a]));
    return { times: T0, rod: rods.concat(volta).map((rod) => rod.map(([c, f]) => ({ c, f, gc: -1, gf: -1 }))), r: 0 };
  }
  function tabelaElim(E) {
    const L = {}; for (const k of E.times) L[k] = { k, j: 0, p: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 };
    for (const rod of E.rod) for (const g of rod) { if (g.gc < 0) continue; const A = L[g.c], B = L[g.f]; A.j++; B.j++; A.gp += g.gc; A.gc += g.gf; B.gp += g.gf; B.gc += g.gc;
      if (g.gc > g.gf) { A.v++; A.p += 3; B.d++; } else if (g.gc < g.gf) { B.v++; B.p += 3; A.d++; } else { A.e++; B.e++; A.p++; B.p++; } }
    return Object.values(L).sort((x, y) => y.p - x.p || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp);
  }

  // ------------------------------------------------------------------ O CALENDÁRIO DA SELEÇÃO (o ciclo de 4 anos) e AS SEDES
  //   k = (ano - 2026) mod 4: 0 = ano de Copa do Mundo, 1 = o ano seguinte, 2 = ano de Copa América, 3 = o ano antes da Copa.
  //   Cada janela: { mes, tipo: 'amistoso' | 'elim' | 'america' | 'mundial', rod: [as rodadas das eliminatórias] }
  const anoCopa = (ano) => { const b = FEM() ? 2027 : 2026; return ano - (((ano - b) % 4) + 4) % 4 + (((ano - b) % 4 + 4) % 4 === 0 ? 0 : 4); };   // a Copa do ciclo (2026, 2030...)
  // (9.9.0) os tipos novos: 'elimEuro' (as eliminatórias da Eurocopa), 'euro', 'ouro' e 'repesca' (a repescagem da Copa, em março do ano dela: só para quem está nela, o selecao.js confere)
  const AMI = (mes) => ({ mes, tipo: 'amistoso' }), ELI = (mes, a) => ({ mes, tipo: 'elim', rod: [a, a + 1] });
  function janelas(ano, conf) {
    if (!conf || conf === 'CONMEBOL') return janelasSul(ano);
    if (FEM() && ano <= 2026) return [3, 6, 9, 10, 11].map(AMI);
    const k = (((anoM(ano) - 2026) % 4) + 4) % 4, n = conf === 'CONCACAF';
    if (k === 0) return [{ mes: 3, tipo: 'repesca' }, { mes: 6, tipo: 'mundial' }, AMI(9), AMI(10), AMI(11)];
    if (conf === 'UEFA') {
      if (k === 1) return [{ mes: 3, tipo: 'elimEuro', rod: [0, 1] }, AMI(6), { mes: 9, tipo: 'elimEuro', rod: [2, 3] }, { mes: 10, tipo: 'elimEuro', rod: [4, 5] }, AMI(11)];
      if (k === 2) return [AMI(3), { mes: 6, tipo: 'euro' }, AMI(9), AMI(10), AMI(11)];
      return [ELI(3, 0), AMI(6), ELI(9, 2), ELI(10, 4), AMI(11)];
    }
    if (conf === 'OFC') return k === 3 ? [ELI(3, 0), AMI(6), ELI(9, 2), ELI(10, 4), AMI(11)] : [AMI(3), AMI(6), AMI(9), AMI(10), AMI(11)];
    if (k === 1) return [AMI(3), { mes: 6, tipo: n ? 'ouro' : 'amistoso' }, AMI(9), AMI(10), AMI(11)];
    if (k === 2) return [AMI(3), { mes: 6, tipo: n ? 'america' : 'amistoso' }, ELI(9, 0), ELI(10, 2), ELI(11, 4)];
    return [ELI(3, 6), { mes: 6, tipo: n ? 'ouro' : 'amistoso' }, ELI(9, 8), AMI(10), AMI(11)];
  }
  function janelasSul(ano) {
    if (FEM() && ano <= 2026) return [3, 6, 9, 10, 11].map((mes) => ({ mes, tipo: 'amistoso' }));   // (8.23.0) as 32 da Copa de 2027 já estão definidas e o Brasil é a sede: antes dela, só amistosos
    const k = (((anoM(ano) - 2026) % 4) + 4) % 4;                          // (8.23.0) no feminino o ciclo anda um ano depois
    if (k === 0) return [{ mes: 3, tipo: 'repesca' }, { mes: 6, tipo: 'mundial' }, { mes: 9, tipo: 'amistoso' }, { mes: 10, tipo: 'amistoso' }, { mes: 11, tipo: 'amistoso' }];
    if (k === 1) return [{ mes: 3, tipo: 'amistoso' }, { mes: 6, tipo: 'amistoso' }, { mes: 9, tipo: 'elim', rod: [0, 1] }, { mes: 10, tipo: 'elim', rod: [2, 3] }, { mes: 11, tipo: 'elim', rod: [4, 5] }];
    if (k === 2) return [{ mes: 3, tipo: 'elim', rod: [6, 7] }, { mes: 6, tipo: 'america' }, { mes: 9, tipo: 'elim', rod: [8, 9] }, { mes: 10, tipo: 'elim', rod: [10, 11] }, { mes: 11, tipo: 'elim', rod: [12, 13] }];
    return [{ mes: 3, tipo: 'elim', rod: [14, 15] }, { mes: 6, tipo: 'elim', rod: [16, 17] }, { mes: 9, tipo: 'amistoso' }, { mes: 10, tipo: 'amistoso' }, { mes: 11, tipo: 'amistoso' }];
  }
  // os países que podem receber a Copa (têm campeonato no jogo e estádios): [chave da seleção, o código da liga no serieb.js]
  const SEDES = [['sel_bra', 'BR'], ['sel_esp', 'ES'], ['sel_eng', 'EN'], ['sel_ita', 'IT'], ['sel_ger', 'DE'], ['sel_fra', 'FR'], ['sel_arg', 'AR'], ['sel_col', 'CO'], ['sel_chi', 'CL'], ['sel_bol', 'BO']];
  function sortearSede(rnd, evitar) { const L = SEDES.filter((s) => !(evitar || []).includes(s[0])); return L[Math.floor((rnd || Math.random)() * L.length)][0]; }
  const ligaDaSede = (k) => (SEDES.find((s) => s[0] === k) || [null, null])[1];
  // as 16 da Copa América: as 10 da América do Sul e 6 convidadas (as mais fortes da CONCACAF e da Ásia)
  const convidadasAmerica = () => FEM() ? ['sel_usa', 'sel_can', 'sel_mex', 'sel_jam', 'sel_crc', 'sel_hai'] : ['sel_mex', 'sel_usa', 'sel_can', 'sel_pan', 'sel_crc', 'sel_jam'];   // (9.9.0) as seis da América do Norte, como na vida real (antes o jogo só tinha três, e a Ásia completava)
  const timesAmerica = () => LISTA.filter((t) => t.conf === 'CONMEBOL').map((t) => t.k).concat(convidadasAmerica());

  // (8.23.0) o futebol feminino: a Copa do Mundo nos anos como 2027 e 2031 (a de 2027 é no Brasil, com 32; depois, 48) e a Copa América nos anos como 2029
  const FEM = () => typeof MundoGenero !== 'undefined' && MundoGenero.fem(), anoM = (ano) => (FEM() ? ano - 1 : ano);
  // (9.9.0) classif: as 48 que se classificaram (o selecao.js, da Copa de 2030 em diante). Sem elas (a de 2026 e a partida livre): as 48 de sempre; na partida livre, a escolhida (nosso) sempre entra
  function timesMundial(ano, nosso, classif) {
    if (classif && classif.length === 48) return classif.slice();
    if (!FEM() || ano > 2027) { const L = LISTA.slice(0, N48).map((t) => t.k); if (nosso && DE[nosso] && !L.includes(nosso)) { const pior = L.filter((k) => CONF(k) === CONF(nosso)).sort((a, b) => DE[a].ov - DE[b].ov)[0]; L[L.indexOf(pior)] = nosso; } return L; }
    const L = window.FemininoFJS.COPA_27.map((bk) => 'sel_' + bk).filter((k) => DE[k]);
    for (const t of LISTA.slice().sort((a, b) => b.ov - a.ov)) if (L.length < 32 && !L.includes(t.k)) L.push(t.k);   // (uma das 32 que o jogo não tem: entra a melhor que ficou de fora)
    if (nosso && DE[nosso] && !L.includes(nosso)) { const mesma = L.filter((k) => CONF(k) === CONF(nosso)), pior = (mesma.length ? mesma : L).slice().sort((a, b) => DE[a].ov - DE[b].ov)[0]; L[L.indexOf(pior)] = nosso; }   // a seleção da jogadora sempre se classifica
    return L;
  }
  // (9.9.0) A EUROCOPA e a COPA OURO: quem joga (sem classif: a partida livre, as mais fortes com a escolhida dentro) e quem recebe
  const fortes = (conf, n, nosso) => { const L = LISTA.filter((t) => t.conf === conf).sort((a, b) => b.ov - a.ov).map((t) => t.k), Q = L.slice(0, n); if (nosso && L.includes(nosso) && !Q.includes(nosso)) Q[n - 1] = nosso; return Q; };
  const timesEuro = (nosso, classif) => (classif && classif.length === 24 ? classif.slice() : fortes('UEFA', 24, nosso)), timesOuro = () => fortes('CONCACAF', 12);
  const SEDES_DE = { euro: ['sel_eng', 'sel_esp', 'sel_ita', 'sel_ger', 'sel_fra'], ouro: ['sel_usa', 'sel_mex', 'sel_can'], america: ['sel_bra', 'sel_arg', 'sel_col', 'sel_chi', 'sel_bol'] };
  const sedeDoTorneio = (tipo, ano, n) => { const L = SEDES_DE[tipo]; if (tipo === 'euro') return ano === 2028 || ano === 2029 && FEM() ? (FEM() ? 'sel_ger' : 'sel_eng') : L[(n >>> 0) % L.length]; return tipo === 'ouro' ? L[(n >>> 0) % 4 < 2 ? 0 : (n >>> 0) % 4 - 1] : L[(n >>> 0) % L.length]; };   // a Euro de 2028 é na Grã-Bretanha e a feminina de 2029, na Alemanha; a Copa Ouro é quase sempre nos Estados Unidos
  // o país dos clubes cujos estádios recebem o torneio quando a sede não tem liga no jogo
  const PAIS_FORA = { sel_usa: 'US', sel_mex: 'MX', sel_can: 'CA' };
  const sedeFixa = (ano) => (FEM() && ano === 2027 ? 'sel_bra' : null);
  const NOME_COPA = { mundial: X('Copa do Mundo', 'World Cup', 'Copa del Mundo', 'Coppa del Mondo', 'Coupe du monde'), america: X('Copa América', 'Copa América', 'Copa América', 'Copa América', 'Copa América'),
    euro: X('Eurocopa', 'European Championship', 'Eurocopa', 'Campionato Europeo', 'Championnat d’Europe'), ouro: X('Copa Ouro', 'Gold Cup', 'Copa Oro', 'Gold Cup', 'Gold Cup'),   // (9.9.0)
    elimEuro: X('Eliminatórias da Eurocopa', 'European qualifiers', 'Clasificatorias a la Eurocopa', 'Qualificazioni europee', 'Éliminatoires de l’Euro'), repesca: X('Repescagem da Copa', 'World Cup play-off', 'Repechaje mundialista', 'Spareggio mondiale', 'Barrages du Mondial'),
    elim: X('Eliminatórias', 'Qualifiers', 'Eliminatorias', 'Qualificazioni', 'Éliminatoires'), amistoso: X('Amistoso', 'Friendly', 'Amistoso', 'Amichevole', 'Match amical') };

  window.FutebolJS.registrarFase({ id: 'selecoes', nome: 'As seleções', nucleoMinimo: '8.0.33', iniciar: async () => {},
    LISTA, LISTA48: LISTA.slice(0, N48), DE, chave, EL: MAIS ? MAIS.EL : null, timesEuro, timesOuro, SEDES_DE, estadiosNac, sedeDoTorneio, PAIS_FORA, /* (9.9.0) */ registrar, emblema, BANDEIRA, NOMES, estadioDe,
    copa: { novaCopa, tabelaGrupo, terceiros, fecharGrupos, proximaFase, jogoDe, fecharRodada, registrar: registrar_, nomeFase, eliminado, venceu, perdeu, FASES, LETRAS },
    elim: { nova: novaEliminatoria, tabela: tabelaElim },
    janelas, anoCopa, timesMundial, sedeFixa, SEDES, sortearSede, ligaDaSede, timesAmerica, NOME_COPA, CONF });
})();
