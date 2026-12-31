/* =====================================================================
   FUTEBOL JS · selecoesMais.js · (9.9.0, pedido do Herick) MAIS 44 SELEÇÕES E AS ELIMINATÓRIAS DE CADA CONTINENTE
   ---------------------------------------------------------------------
   - Carregado junto com o selecoes.js (PRECISA, no jogo.js), que junta as seleções daqui na lista dele. Nada roda sozinho e nada é salvo aqui.
   - AS SELEÇÕES (DADOS, no mesmo formato do selecoes.js): 17 da Europa, 9 da África, 6 da Ásia, 9 da América do Norte e 3 da Oceania. Com as 48 de antes:
     36 da UEFA, 18 da CAF, 12 da AFC, 12 da CONCACAF, 10 da CONMEBOL e 4 da OFC. O último campo (nv), quando existe, é o nível dos setores (as ilhas da Oceania
     são bem mais fracas do que a régua das 48 deixa).
   - AS ELIMINATÓRIAS (EL): todas em grupos, turno e returno. As vagas são as de verdade da Copa de 48:
       UEFA 16 (9 grupos de 4: os 9 primeiros e os 7 melhores segundos) · CAF 9 (3 grupos de 6: os 3 primeiros) · AFC 8 (2 de 6: os 4 primeiros) · CONCACAF 6 (2 de 6: os 3
       primeiros) · OFC 1 (1 de 4) · CONMEBOL 6 (a tabela única de sempre, no selecoes.js). As 2 últimas vagas saem da REPESCAGEM entre continentes, com 6 seleções: a 7ª da
       América do Sul, o melhor 4º da África, o melhor 5º da Ásia, os dois 4ºs da América do Norte e o 2º da Oceania. As duas mais fortes esperam na decisão.
       EUROCOPA: 9 grupos de 4, os 2 primeiros e os melhores terceiros até completar 24 (a sede sempre está dentro).
     O estado é pequeno, para caber no save: { c: a eliminatória, g: [[chaves]...], s: [gols, gols, ...] na ordem de jogos(), -1 = ainda não aconteceu }.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const sp = (s) => s.split(','), W = '#f4f4f0', K = '#1c1c1f', R = '#c8202e', V = '#1f8a3a', A = '#1d3f9a', Y = '#f2d02a';
  // [bandeira, sigla, nomes (pt, en, es, it, fr), confederação, força, Copas, nomes dos jogadores, estádio, uniforme 1, uniforme 2, formação, tática, nv]
  const DADOS = [
    ['den', 'DEN', ['Dinamarca', 'Denmark', 'Dinamarca', 'Danimarca', 'Danemark'], 'UEFA', 0.72, 0, 'DK', null, [R, W, W, W, R, K, '#f2c230'], [W, R, R, R, W, R, K], '4-3-3', 'tikitaka'],
    ['pol', 'POL', ['Polônia', 'Poland', 'Polonia', 'Polonia', 'Pologne'], 'UEFA', 0.6, 0, 'PL', null, [W, R, R, R, W, K, '#f2c230'], [R, W, W, R, R, W, K], '3-5-2', 'contra'],
    ['ukr', 'UKR', ['Ucrânia', 'Ukraine', 'Ucrania', 'Ucraina', 'Ukraine'], 'UEFA', 0.64, 0, 'UA', null, [Y, '#1d5fc4', '#1d5fc4', Y, Y, K, V], ['#1d5fc4', Y, Y, '#1d5fc4', '#1d5fc4', W, K], '4-2-3-1', 'contra'],
    ['srb', 'SRB', ['Sérvia', 'Serbia', 'Serbia', 'Serbia', 'Serbie'], 'UEFA', 0.62, 0, 'RS', null, [R, W, A, R, R, K, '#f2c230'], [W, R, A, W, W, R, K], '3-5-2', 'aerea'],
    ['gre', 'GRE', ['Grécia', 'Greece', 'Grecia', 'Grecia', 'Grèce'], 'UEFA', 0.6, 0, 'GR', null, ['#1d5fc4', W, W, '#1d5fc4', '#1d5fc4', K, '#f2c230'], [W, '#1d5fc4', '#1d5fc4', W, W, '#1d5fc4', K], '4-2-3-1', 'retranca'],
    ['hun', 'HUN', ['Hungria', 'Hungary', 'Hungría', 'Ungheria', 'Hongrie'], 'UEFA', 0.58, 0, 'HU', null, [R, W, V, W, V, K, '#f2c230'], [W, R, V, W, W, R, K], '4-2-3-1', 'contra'],
    ['rou', 'ROU', ['Romênia', 'Romania', 'Rumania', 'Romania', 'Roumanie'], 'UEFA', 0.55, 0, 'RO', null, [Y, '#1d4fa0', R, Y, Y, K, V], [R, Y, '#1d4fa0', R, R, W, K], '4-3-3', 'contra'],
    ['svk', 'SVK', ['Eslováquia', 'Slovakia', 'Eslovaquia', 'Slovacchia', 'Slovaquie'], 'UEFA', 0.54, 0, 'SK', null, ['#1d4fa0', W, W, '#1d4fa0', '#1d4fa0', K, '#f2c230'], [W, '#1d4fa0', R, W, W, '#1d4fa0', K], '4-3-3', 'contra'],
    ['irl', 'IRL', ['Irlanda', 'Ireland', 'Irlanda', 'Irlanda', 'Irlande'], 'UEFA', 0.53, 0, 'IE', null, [V, W, '#f28a1a', W, V, K, '#f2c230'], [W, V, V, V, W, V, K], '3-5-2', 'aerea'],
    ['svn', 'SVN', ['Eslovênia', 'Slovenia', 'Eslovenia', 'Slovenia', 'Slovénie'], 'UEFA', 0.52, 0, 'SI', null, [W, '#1d5fc4', '#1d5fc4', W, W, '#1d5fc4', '#f2c230'], ['#1d5fc4', W, W, '#1d5fc4', '#1d5fc4', W, K], '4-4-2', 'retranca'],
    ['alb', 'ALB', ['Albânia', 'Albania', 'Albania', 'Albania', 'Albanie'], 'UEFA', 0.5, 0, 'ALB', null, [R, K, K, K, R, K, '#f2c230'], [W, R, K, W, W, R, V], '4-3-3', 'retranca'],
    ['geo', 'GEO', ['Geórgia', 'Georgia', 'Georgia', 'Georgia', 'Géorgie'], 'UEFA', 0.5, 0, 'GEO', null, [W, R, R, W, W, R, '#f2c230'], [R, W, W, R, R, W, K], '3-5-2', 'contra'],
    ['isl', 'ISL', ['Islândia', 'Iceland', 'Islandia', 'Islanda', 'Islande'], 'UEFA', 0.46, 0, 'ISL', null, ['#1d4fa0', R, W, '#1d4fa0', '#1d4fa0', K, '#f2c230'], [W, '#1d4fa0', R, W, W, '#1d4fa0', K], '4-4-2', 'aerea'],
    ['fin', 'FIN', ['Finlândia', 'Finland', 'Finlandia', 'Finlandia', 'Finlande'], 'UEFA', 0.46, 0, 'FI', null, [W, '#1d4fa0', '#1d4fa0', '#1d4fa0', W, '#1d4fa0', '#f2c230'], ['#1d4fa0', W, W, W, '#1d4fa0', W, K], '4-4-2', 'retranca'],
    ['mkd', 'MKD', ['Macedônia do Norte', 'North Macedonia', 'Macedonia del Norte', 'Macedonia del Nord', 'Macédoine du Nord'], 'UEFA', 0.44, 0, 'MK', null, [R, Y, Y, R, R, K, V], [W, R, Y, W, W, R, K], '4-3-3', 'contra'],
    ['bul', 'BUL', ['Bulgária', 'Bulgaria', 'Bulgaria', 'Bulgaria', 'Bulgarie'], 'UEFA', 0.42, 0, 'BG', null, [W, V, R, V, R, K, '#f2c230'], [R, W, V, W, R, K, '#f2c230'], '4-4-2', 'retranca'],
    ['mne', 'MNE', ['Montenegro', 'Montenegro', 'Montenegro', 'Montenegro', 'Monténégro'], 'UEFA', 0.42, 0, 'RS', null, [R, '#c9a227', '#c9a227', R, R, K, V], [W, R, '#c9a227', W, W, R, K], '4-4-2', 'aerea'],
    ['nga', 'NGA', ['Nigéria', 'Nigeria', 'Nigeria', 'Nigeria', 'Nigeria'], 'CAF', 0.67, 0, 'NG', null, [V, W, W, V, V, K, '#f2c230'], [W, V, V, W, W, V, K], '4-3-3', 'contra'],
    ['cmr', 'CMR', ['Camarões', 'Cameroon', 'Camerún', 'Camerun', 'Cameroun'], 'CAF', 0.6, 0, 'AFW', null, ['#1f7a3a', R, Y, R, Y, K, '#1d2f6a'], [W, '#1f7a3a', R, W, W, '#1f7a3a', K], '4-3-3', 'contra'],
    ['tun', 'TUN', ['Tunísia', 'Tunisia', 'Túnez', 'Tunisia', 'Tunisie'], 'CAF', 0.56, 0, 'TN', null, [R, W, W, R, R, K, '#f2c230'], [W, R, R, W, W, R, K], '4-3-3', 'retranca'],
    ['mli', 'MLI', ['Mali', 'Mali', 'Malí', 'Mali', 'Mali'], 'CAF', 0.56, 0, 'AFW', null, [Y, V, V, V, R, K, '#1d2f6a'], [W, V, Y, W, W, V, K], '4-3-3', 'tikitaka'],
    ['bfa', 'BFA', ['Burkina Faso', 'Burkina Faso', 'Burkina Faso', 'Burkina Faso', 'Burkina Faso'], 'CAF', 0.5, 0, 'AFW', null, [V, R, Y, V, V, K, '#f2c230'], [W, R, V, R, W, K, '#1d2f6a'], '4-2-3-1', 'contra'],
    ['ang', 'ANG', ['Angola', 'Angola', 'Angola', 'Angola', 'Angola'], 'CAF', 0.49, 0, 'AO', null, [R, K, Y, K, R, K, '#f2c230'], [W, R, K, W, W, R, V], '4-4-2', 'contra'],
    ['gui', 'GUI', ['Guiné', 'Guinea', 'Guinea', 'Guinea', 'Guinée'], 'CAF', 0.47, 0, 'AFW', null, [R, Y, V, Y, V, K, '#1d2f6a'], [W, R, Y, W, W, R, K], '4-3-3', 'contra'],
    ['zam', 'ZAM', ['Zâmbia', 'Zambia', 'Zambia', 'Zambia', 'Zambie'], 'CAF', 0.44, 0, 'ZM', null, ['#f28a1a', V, V, V, '#f28a1a', K, '#1d2f6a'], [V, '#f28a1a', '#f28a1a', V, V, W, K], '4-4-2', 'contra'],
    ['gab', 'GAB', ['Gabão', 'Gabon', 'Gabón', 'Gabon', 'Gabon'], 'CAF', 0.46, 0, 'AFW', null, [Y, '#1d5fc4', V, '#1d5fc4', Y, K, V], ['#1d5fc4', Y, V, '#1d5fc4', '#1d5fc4', W, K], '4-3-3', 'contra'],
    ['uzb', 'UZB', ['Uzbequistão', 'Uzbekistan', 'Uzbekistán', 'Uzbekistan', 'Ouzbékistan'], 'AFC', 0.52, 0, 'UZ', null, [W, '#1d7ac4', '#1d7ac4', W, W, '#1d7ac4', '#f2c230'], ['#1d7ac4', W, W, '#1d7ac4', '#1d7ac4', W, K], '3-5-2', 'contra'],
    ['irq', 'IRQ', ['Iraque', 'Iraq', 'Irak', 'Iraq', 'Irak'], 'AFC', 0.49, 0, 'GOLFO', null, ['#1f7a3a', W, W, '#1f7a3a', '#1f7a3a', K, '#f2c230'], [W, '#1f7a3a', K, W, W, '#1f7a3a', K], '4-2-3-1', 'aerea'],
    ['jor', 'JOR', ['Jordânia', 'Jordan', 'Jordania', 'Giordania', 'Jordanie'], 'AFC', 0.49, 0, 'GOLFO', null, [W, R, R, W, W, R, V], [R, W, K, R, R, K, '#f2c230'], '3-5-2', 'contra'],
    ['uae', 'UAE', ['Emirados Árabes', 'United Arab Emirates', 'Emiratos Árabes', 'Emirati Arabi', 'Émirats arabes unis'], 'AFC', 0.44, 0, 'GOLFO', null, [W, R, V, W, W, R, '#f2c230'], [R, W, W, R, R, W, K], '4-4-2', 'tikitaka'],
    ['oma', 'OMA', ['Omã', 'Oman', 'Omán', 'Oman', 'Oman'], 'AFC', 0.38, 0, 'GOLFO', null, [R, W, V, R, R, K, '#f2c230'], [W, R, V, W, W, R, K], '4-4-2', 'retranca'],
    ['chn', 'CHN', ['China', 'China', 'China', 'Cina', 'Chine'], 'AFC', 0.36, 0, 'CN', null, [R, Y, Y, R, R, K, V], [W, R, Y, W, W, R, K], '4-4-2', 'retranca'],
    ['pan', 'PAN', ['Panamá', 'Panama', 'Panamá', 'Panama', 'Panama'], 'CONCACAF', 0.56, 0, 'CAM', null, [R, W, A, R, R, K, '#f2c230'], [W, A, R, W, W, A, K], '3-5-2', 'tikitaka'],
    ['crc', 'CRC', ['Costa Rica', 'Costa Rica', 'Costa Rica', 'Costa Rica', 'Costa Rica'], 'CONCACAF', 0.5, 0, 'CAM', null, [R, A, W, A, W, K, '#f2c230'], [W, R, A, W, W, R, K], '5-4-1', 'retranca'],
    ['jam', 'JAM', ['Jamaica', 'Jamaica', 'Jamaica', 'Giamaica', 'Jamaïque'], 'CONCACAF', 0.47, 0, 'CARI', null, [Y, K, V, K, Y, K, '#1d2f6a'], [K, Y, V, K, K, W, V], '4-3-3', 'contra'],
    ['hon', 'HON', ['Honduras', 'Honduras', 'Honduras', 'Honduras', 'Honduras'], 'CONCACAF', 0.45, 0, 'CAM', null, [W, '#1d7ac4', '#1d7ac4', W, W, '#1d7ac4', '#f2c230'], ['#1d7ac4', W, W, '#1d7ac4', '#1d7ac4', W, K], '4-4-2', 'contra'],
    ['hai', 'HAI', ['Haiti', 'Haiti', 'Haití', 'Haiti', 'Haïti'], 'CONCACAF', 0.44, 0, 'HT', null, [A, R, W, R, A, K, '#f2c230'], [W, A, R, W, W, A, K], '4-3-3', 'contra'],
    ['cuw', 'CUW', ['Curaçao', 'Curaçao', 'Curazao', 'Curaçao', 'Curaçao'], 'CONCACAF', 0.42, 0, 'CW', null, ['#1d2f8a', Y, Y, '#1d2f8a', '#1d2f8a', K, '#f2c230'], [W, '#1d2f8a', Y, W, W, '#1d2f8a', K], '4-3-3', 'tikitaka'],
    ['gua', 'GUA', ['Guatemala', 'Guatemala', 'Guatemala', 'Guatemala', 'Guatemala'], 'CONCACAF', 0.37, 0, 'CAM', null, [W, '#5aa8e0', '#5aa8e0', '#5aa8e0', W, K, '#f2c230'], ['#5aa8e0', W, W, '#5aa8e0', '#5aa8e0', W, K], '4-4-2', 'contra'],
    ['slv', 'SLV', ['El Salvador', 'El Salvador', 'El Salvador', 'El Salvador', 'Salvador'], 'CONCACAF', 0.35, 0, 'CAM', null, ['#1d4fa0', W, W, '#1d4fa0', '#1d4fa0', K, '#f2c230'], [W, '#1d4fa0', '#1d4fa0', W, W, '#1d4fa0', K], '4-4-2', 'retranca'],
    ['tri', 'TRI', ['Trinidad e Tobago', 'Trinidad and Tobago', 'Trinidad y Tobago', 'Trinidad e Tobago', 'Trinité-et-Tobago'], 'CONCACAF', 0.35, 0, 'CARI', null, [R, K, W, K, R, K, '#f2c230'], [W, R, K, W, W, R, V], '4-4-2', 'contra'],
    ['ncl', 'NCL', ['Nova Caledônia', 'New Caledonia', 'Nueva Caledonia', 'Nuova Caledonia', 'Nouvelle-Calédonie'], 'OFC', 0.1, 0, 'OCE', null, ['#8a8a90', R, R, '#8a8a90', '#8a8a90', K, '#f2c230'], [W, R, K, W, W, R, K], '4-4-2', 'contra', 5.8],
    ['fij', 'FIJ', ['Fiji', 'Fiji', 'Fiyi', 'Figi', 'Fidji'], 'OFC', 0.08, 0, 'OCE', null, [W, K, K, K, W, K, '#f2c230'], ['#5aa8e0', W, W, '#5aa8e0', '#5aa8e0', W, K], '4-4-2', 'contra', 5.6],
    ['tah', 'TAH', ['Taiti', 'Tahiti', 'Tahití', 'Tahiti', 'Tahiti'], 'OFC', 0.06, 0, 'OCE', null, [R, W, W, W, R, K, '#f2c230'], [W, R, R, W, W, R, K], '4-4-2', 'tikitaka', 5.4],
  ];

  // ------------------------------------------------------------------ AS BANDEIRAS (u, v de 0 a 1, como no selecoes.js)
  const V3 = (a, b, c) => (u) => (u < 1 / 3 ? a : u < 2 / 3 ? b : c), H3 = (a, b, c) => (u, v) => (v < 1 / 3 ? a : v < 2 / 3 ? b : c), COM = (base, extra) => (u, v) => extra(u, v) || base(u, v);
  const NORD = (bg, cr, bd) => (u, v) => { const x = Math.abs(u - 0.36), y = Math.abs(v - 0.5); return x < 0.06 || y < 0.1 ? cr : bd && (x < 0.11 || y < 0.18) ? bd : bg; };
  const disco = (u, v, cx, cy, r) => ((u - cx) * 1.2) ** 2 + (v - cy) ** 2 < r * r, est = (u, v, cx, cy, r) => { const x = (u - cx) * 1.2, y = v - cy; return (Math.abs(x) < r * 0.35 && Math.abs(y) < r) || (Math.abs(y + r * 0.15) < r * 0.3 && Math.abs(x) < r); };
  const caixa = (u, v, a, b, c, d) => u > a && u < b && v > c && v < d;
  const BANDEIRA = {
    den: NORD(R, W), pol: (u, v) => (v < 0.5 ? W : R), ukr: (u, v) => (v < 0.5 ? '#2a72c8' : Y), hun: H3(R, W, '#1f7a3a'), rou: V3(A, Y, R), irl: V3(V, W, '#f28a1a'), fin: NORD(W, A), isl: NORD('#1d4fa0', R, W), bul: H3(W, V, R),
    srb: COM(H3(R, A, W), (u, v) => (caixa(u, v, 0.26, 0.44, 0.26, 0.7) ? (Math.abs(u - 0.35) < 0.03 || Math.abs(v - 0.46) < 0.05 ? W : R) : null)),
    gre: (u, v) => (u < 0.4 && v < 0.55 ? (Math.abs(u - 0.2) < 0.05 || Math.abs(v - 0.27) < 0.06 ? W : '#1d5fc4') : Math.floor(v * 9) % 2 ? W : '#1d5fc4'),
    svk: COM(H3(W, A, R), (u, v) => (caixa(u, v, 0.18, 0.46, 0.24, 0.78) ? (Math.abs(u - 0.32) < 0.025 && v < 0.62 ? W : Math.abs(v - 0.4) < 0.035 || Math.abs(v - 0.52) < 0.035 && Math.abs(u - 0.32) < 0.09 ? W : v > 0.64 ? A : R) : null)),
    svn: COM(H3(W, A, R), (u, v) => (caixa(u, v, 0.18, 0.36, 0.14, 0.48) ? (v > 0.34 && v > 0.48 - (0.09 - Math.abs(u - 0.27)) * 2 ? W : '#1d5fc4') : null)),
    alb: (u, v) => { const x = Math.abs(u - 0.5), y = v - 0.5; return x < 0.05 && Math.abs(y) < 0.3 || x < 0.28 && y > -0.18 + x * 0.3 && y < 0.02 + x * 0.35 && Math.floor(x * 24) % 2 === 0 || x < 0.12 && y > -0.34 && y < -0.24 ? K : R; },
    geo: (u, v) => (Math.abs(u - 0.5) < 0.07 || Math.abs(v - 0.5) < 0.09 ? R : (Math.abs(Math.abs(u - 0.5) - 0.28) < 0.03 && Math.abs(Math.abs(v - 0.5) - 0.28) < 0.09) || (Math.abs(Math.abs(v - 0.5) - 0.28) < 0.035 && Math.abs(Math.abs(u - 0.5) - 0.28) < 0.08) ? R : W),
    mkd: (u, v) => { const d = Math.hypot((u - 0.5) * 1.2, v - 0.5); return d < 0.15 ? Y : d < 0.19 ? R : Math.floor((Math.atan2(v - 0.5, u - 0.5) / Math.PI + 1) * 8 + 0.5) % 2 === 0 ? Y : R; },
    mne: (u, v) => (u < 0.06 || u > 0.94 || v < 0.08 || v > 0.92 ? '#c9a227' : (Math.abs(u - 0.5) < 0.05 && v > 0.2 && v < 0.78) || (Math.abs(u - 0.5) < 0.22 && v > 0.3 && v < 0.55 && Math.floor(Math.abs(u - 0.5) * 22) % 2) ? '#c9a227' : R),
    nga: V3(V, W, V), cmr: COM(V3('#1f7a3a', R, Y), (u, v) => (est(u, v, 0.5, 0.5, 0.13) ? Y : null)), mli: V3(V, Y, R), gui: V3(R, Y, V), gab: H3(V, Y, '#1d5fc4'),
    tun: (u, v) => (disco(u, v, 0.5, 0.5, 0.26) ? (disco(u, v, 0.5, 0.5, 0.17) && !disco(u, v, 0.55, 0.5, 0.14) ? R : est(u, v, 0.56, 0.5, 0.07) ? R : W) : R),
    bfa: (u, v) => (est(u, v, 0.5, 0.5, 0.17) ? Y : v < 0.5 ? R : V), ang: (u, v) => (est(u, v, 0.55, 0.42, 0.08) || (Math.hypot((u - 0.5) * 1.2, v - 0.5) < 0.24 && Math.hypot((u - 0.5) * 1.2, v - 0.5) > 0.17 && u > 0.47) ? Y : v < 0.5 ? R : K),
    zam: (u, v) => (u > 0.62 && v > 0.38 ? (u < 0.75 ? R : u < 0.87 ? K : '#f28a1a') : u > 0.68 && u < 0.94 && v > 0.16 && v < 0.27 ? '#f28a1a' : '#1f7a3a'),
    uzb: (u, v) => (Math.abs(v - 1 / 3) < 0.03 || Math.abs(v - 2 / 3) < 0.03 ? R : v < 1 / 3 ? (disco(u, v, 0.17, 0.16, 0.12) && !disco(u, v, 0.22, 0.16, 0.1) ? W : u > 0.34 && u < 0.56 && Math.floor(u * 28) % 2 && Math.floor(v * 22) % 2 ? W : '#1d8ac4') : v < 2 / 3 ? W : V),
    irq: COM(H3(R, W, K), (u, v) => (v > 0.42 && v < 0.58 && u > 0.24 && u < 0.76 && Math.floor(u * 24) % 4 ? V : null)), jor: (u, v) => (u < 0.5 * (1 - Math.abs(v - 0.5) * 2) ? (est(u, v, 0.17, 0.5, 0.08) ? W : R) : v < 1 / 3 ? K : v < 2 / 3 ? W : '#1f7a3a'),
    uae: (u, v) => (u < 0.27 ? R : v < 1 / 3 ? '#1f7a3a' : v < 2 / 3 ? W : K), oma: (u, v) => (u < 0.28 ? (caixa(u, v, 0.08, 0.2, 0.08, 0.26) ? W : R) : v < 1 / 3 ? W : v < 2 / 3 ? R : V),
    chn: (u, v) => (est(u, v, 0.2, 0.3, 0.16) || est(u, v, 0.4, 0.13, 0.055) || est(u, v, 0.47, 0.25, 0.055) || est(u, v, 0.47, 0.4, 0.055) || est(u, v, 0.4, 0.52, 0.055) ? Y : R),
    pan: (u, v) => (u < 0.5 && v < 0.5 ? (est(u, v, 0.25, 0.25, 0.14) ? A : W) : u >= 0.5 && v >= 0.5 ? (est(u, v, 0.75, 0.75, 0.14) ? R : W) : u >= 0.5 ? R : A), crc: (u, v) => { const y = Math.abs(v - 0.5); return y < 0.17 ? R : y < 0.33 ? W : A; },
    jam: (u, v) => (Math.abs((u - 0.5) - (v - 0.5)) < 0.09 || Math.abs((u - 0.5) + (v - 0.5)) < 0.09 ? Y : Math.abs(v - 0.5) > Math.abs(u - 0.5) ? V : K),
    hon: COM(H3('#1d7ac4', W, '#1d7ac4'), (u, v) => (est(u, v, 0.5, 0.5, 0.06) || est(u, v, 0.34, 0.42, 0.05) || est(u, v, 0.34, 0.59, 0.05) || est(u, v, 0.66, 0.42, 0.05) || est(u, v, 0.66, 0.59, 0.05) ? '#1d7ac4' : null)),
    hai: (u, v) => (caixa(u, v, 0.34, 0.66, 0.34, 0.66) ? (Math.abs(u - 0.5) < 0.03 || (v > 0.56 && Math.abs(u - 0.5) < 0.11) || (v < 0.46 && Math.abs(u - 0.5) < 0.08) ? V : W) : v < 0.5 ? A : R),
    slv: COM(H3('#1d4fa0', W, '#1d4fa0'), (u, v) => (disco(u, v, 0.5, 0.5, 0.11) ? (disco(u, v, 0.5, 0.5, 0.06) ? '#c9a227' : V) : null)), gua: COM(V3('#5aa8e0', W, '#5aa8e0'), (u, v) => (disco(u, v, 0.5, 0.5, 0.13) ? (disco(u, v, 0.5, 0.5, 0.07) ? '#e8dcb0' : V) : null)),
    cuw: (u, v) => (v > 0.62 && v < 0.76 ? Y : est(u, v, 0.17, 0.2, 0.07) || est(u, v, 0.31, 0.36, 0.1) ? W : '#1d2f8a'), tri: (u, v) => { const d = Math.abs((u - 0.5) - (v - 0.5) * 0.7); return d < 0.12 ? K : d < 0.17 ? W : R; },
    ncl: COM(H3('#1d5fc4', '#d01c2a', V), (u, v) => (disco(u, v, 0.36, 0.5, 0.27) ? (disco(u, v, 0.36, 0.5, 0.24) ? (Math.abs(u - 0.36) < 0.025 && v > 0.32 && v < 0.7 ? K : Y) : K) : null)),
    fij: (u, v) => (u < 0.5 && v < 0.5 ? (Math.abs(u - 0.25) < 0.04 || Math.abs(v - 0.25) < 0.05 ? R : Math.abs(u - 0.25) < 0.07 || Math.abs(v - 0.25) < 0.08 ? W : '#1d2f7a') : caixa(u, v, 0.64, 0.86, 0.32, 0.76) ? (v < 0.42 ? R : Math.abs(u - 0.75) < 0.02 || Math.abs(v - 0.58) < 0.03 ? R : W) : '#6ab8e4'),
    tah: (u, v) => (v < 0.25 || v > 0.75 ? '#d01c2a' : disco(u, v, 0.5, 0.5, 0.16) ? (v > 0.52 ? '#1d5fc4' : '#f2b81a') : W),
  };

  // ------------------------------------------------------------------ OS NOMES (homens: p e s; mulheres: NOMES_F, só o primeiro nome, o sobrenome é o mesmo)
  const N = (p, s) => ({ p: sp(p), s: sp(s), a: [], pa: 0 });
  // (nenhum nome e sobrenome daqui forma o de um jogador de verdade: por isso os países que dividiam a lista com um vizinho ganharam a sua)
  const NOMES = {
    DK: N('Christian,Mikkel,Rasmus,Kasper,Simon,Mads,Emil,Jonas,Magnus,Frederik,Mathias,Lasse,Gustav,Jesper,Anders,Morten,Søren', 'Hansen,Larsen,Madsen,Thomsen,Møller,Lund,Holm,Schmidt,Dahl,Bak,Mortensen,Bech,Krogh,Frandsen,Vestergård,Skov,Toft,Friis,Damgaard,Overgaard'),
    PL: N('Piotr,Jakub,Kamil,Karol,Mateusz,Bartosz,Krzysztof,Michał,Przemysław,Tomasz,Paweł,Adam,Łukasz,Marcin,Dawid,Filip', 'Kowalski,Woźniak,Kozłowski,Jankowski,Mazurek,Kwiatkowski,Krawczyk,Grabowski,Pawłowski,Michalski,Zając,Sadowski,Baran,Zalewka,Ostrowski,Malinowski,Górecki,Sikora,Walczak,Wrona'),
    UA: N('Andriy,Oleksandr,Mykola,Viktor,Artem,Serhiy,Vitaliy,Roman,Taras,Bohdan,Illia,Yehor,Denys,Maksym,Ruslan,Yukhym,Dmytro', 'Tkachuk,Koval,Polishchuk,Marchenko,Lysenko,Savchenko,Moroz,Klymenko,Pavlenko,Melnyk,Hrytsenko,Zinchuk,Hnatenko,Panchenko,Vovk,Kuzmenko,Romaniuk,Hnatiuk,Didenko'),
    GR: N('Giorgos,Dimitris,Kostas,Nikos,Vangelis,Tasos,Christos,Panagiotis,Petros,Giannis,Lazaros,Fotis,Sotiris,Manolis,Stefanos,Alexandros', 'Papadopoulos,Pappas,Vlachos,Angelopoulos,Karagiannis,Makris,Christodoulou,Dimitriou,Oikonomou,Alexiou,Tsiolis,Mavros,Galanis,Kalogeras,Raptis,Lambrakis,Xenakis,Stamatiou'),
    HU: N('Ádám,Roland,Péter,Attila,László,Zsolt,Gergő,Balázs,Dániel,Márton,Bence,Tamás,Krisztián,András,Barnabás,Zoltán', 'Kovács,Szabó,Horváth,Molnár,Farkas,Balogh,Papp,Takács,Lakatos,Mészáros,Oláh,Rácz,Fekete,Bíró,Somogyi,Fodor,Hegedűs,Vadász'),
    RO: N('Ionuț,Denis,Andrei,Răzvan,Florin,Nicolae,Marius,Valentin,Alexandru,Darius,Cristian,Bogdan,Mihai,Ștefan,George,Adrian,Sorin', 'Dumitru,Gheorghe,Ciobanu,Rusu,Tudor,Barbu,Florea,Moldovan,Oprea,Lungu,Neagu,Voicu,Enache,Dinu,Preda,Toma,Cojocaru,Munteanu'),
    ALB: N('Armando,Kristjan,Berat,Ylber,Rey,Taulant,Nedim,Jasir,Arbër,Mario,Klaus,Endri,Ernest,Marash,Sokol,Ilir,Besnik', 'Shehu,Hysa,Gjoka,Leka,Marku,Kola,Prifti,Dervishi,Çela,Hasani,Krasniqi,Gashi,Osmani,Kelmendi,Rama,Basha,Lleshi'),
    GEO: N('Giorgi,Otar,Guram,Levan,Luka,Saba,Irakli,Lasha,Nika,Davit,Jaba,Anzor,Solomon,Tornike,Zurab,Vakhtang', 'Kapanadze,Gelashvili,Maisuradze,Giorgadze,Lomidze,Tsiklauri,Bolkvadze,Abashidze,Nozadze,Gogoladze,Kiknadze,Tabidze,Chikovani,Japaridze,Gvelesiani,Kobalia'),
    ISL: N('Aron,Gylfi,Kolbeinn,Hákon,Albert,Orri,Ísak,Andri,Birkir,Hörður,Sverrir,Mikael,Stefán,Rúnar,Baldur,Þór', 'Jónsson,Einarsson,Ólafsson,Þórðarson,Björnsson,Hallgrímsson,Stefánsson,Helgason,Sveinsson,Eiríksson,Halldórsson,Tryggvason,Jakobsson,Pétursson'),
    FI: N('Teemu,Joel,Lukas,Robin,Oliver,Daniel,Jere,Rasmus,Benjamin,Topi,Juhani,Marcus,Paulus,Niko,Eetu,Ville', 'Korhonen,Virtanen,Mäkinen,Nieminen,Mäkelä,Laine,Heikkinen,Koskinen,Järvinen,Lehtonen,Saarinen,Salminen,Heinonen,Niemi,Rantanen,Toivonen,Kallio'),
    BG: N('Kiril,Spas,Ivelin,Georgi,Dimitar,Radoslav,Todor,Martin,Ilia,Valentin,Hristo,Aleksandar,Petko,Marin,Stefan,Emil', 'Ivanov,Nikolov,Stoyanov,Angelov,Yordanov,Marinov,Atanasov,Kostov,Mihaylov,Raykov,Genchev,Draganov,Boychev,Zhelev,Simeonov,Tonchev'),
    RS: N('Aleksandar,Dušan,Nikola,Marko,Stefan,Filip,Miloš,Nemanja,Lazar,Vuk,Uroš,Đorđe,Bojan,Igor,Darko,Goran,Vladan', 'Petrović,Đorđević,Stojanović,Simić,Lukić,Popović,Todorović,Živanović,Vasić,Ristić,Tomić,Bogdanović,Obradović,Arsić,Đukić,Zorić,Vučković,Perić,Radić,Krstić'),
    SI: N('Matic,Blaž,Žan,Gregor,Rok,Primož,Aljaž,Tilen,Klemen,Domen,Miha,Urban,Anže,Tadej,Gašper,Jure', 'Novak,Horvat,Krajnc,Zupančič,Kovač,Potočnik,Mlakar,Vidmar,Golob,Turk,Božič,Hribar,Kos,Bizjak,Rozman,Kolar,Kobal'),
    MK: N('Goran,Aleksandar,Darko,Stefan,Bojan,Filip,Kire,Boban,Vlatko,Igor,Dejan,Zoran,Risto,Blagoja,Toni,Hristijan', 'Petkovski,Jovanovski,Stojanovski,Nikolovski,Dimovski,Georgievski,Angelovski,Mitrevski,Ilievski,Bogdanovski,Kostovski,Naumovski,Spasovski,Todorovski,Cvetkovski'),
    SK: N('Marek,Tomáš,Peter,Juraj,Michal,Róbert,Matúš,Samuel,Dávid,Ľubomír,Ondrej,Patrik,Milan,Norbert,Denis,Erik', 'Horváth,Kováč,Varga,Tóth,Baláž,Molnár,Lukáč,Hudák,Novotný,Polák,Gajdoš,Kollár,Urban,Sedlák,Mihálik,Ondruš,Bartoš'),
    IE: N('Conor,Sean,Cian,Darragh,Eoin,Liam,Declan,Oisín,Ronan,Niall,Fionn,Cormac,Padraig,Killian,Rory,Dara', 'Murphy,Kelly,Byrne,Walsh,Doyle,Nolan,Brennan,Fitzgerald,Kavanagh,Moran,Sheehan,Dempsey,Lynch,Cassidy,Flanagan,Hennessy,Tierney'),
    NG: N('Victor,Samuel,Alex,Wilfred,Moses,Kelechi,Joe,Calvin,Bright,Frank,Terem,Raphael,Stanley,Chidera,Emeka,Tunde', 'Okafor,Okonkwo,Balogun,Obi,Nwosu,Chukwu,Bello,Adebayo,Ogunleye,Nnamdi,Okeke,Uche,Abiodun,Olawale,Igwe,Onuoha,Afolabi'),
    AFW: N('Boubacar,Moussa,Issa,Abdoulaye,Cheick,Souleymane,Adama,Lassana,Bakary,Oumar,Mamadou,Drissa,Christian,Martin,Bertrand,Yacouba,Alassane', 'Coulibaly,Diarra,Keïta,Ouédraogo,Sawadogo,Barry,Bah,Condé,Camara,Mbarga,Ngono,Essomba,Obiang,Ndong,Mouélé,Zongo,Kouyaté,Ouattara,Nguema,Kaboré'),
    TN: N('Ali,Mehdi,Skander,Yassine,Aymen,Wajdi,Hamza,Seif,Bilel,Anis,Nader,Oussama,Ghaith,Marwen,Firas,Slim', 'Ben Salah,Trabelsi,Gharbi,Mejri,Chebbi,Hamdi,Bouazizi,Ayari,Zouari,Khelifi,Dridi,Ben Amor,Mahjoub,Toumi,Ferchichi,Karoui'),
    GOLFO: N('Ahmed,Omar,Hassan,Khalid,Yousef,Saif,Faisal,Tariq,Hamad,Rashid,Salem,Majid,Ibrahim,Zaid,Nasser,Bader', 'Al-Harbi,Al-Balushi,Al-Mansoori,Al-Khatib,Haddad,Nasser,Al-Farsi,Al-Zaabi,Al-Rawahi,Khalaf,Jassim,Kareem,Al-Ketbi,Odeh,Sabbagh,Al-Hinai'),
    ZM: N('Chanda,Mwila,Kelvin,Emmanuel,Lameck,Joseph,Mutale,Bwalya,Brian,Given,Clifford,Kabwe,Davies,Peter,Gift,Gideon', 'Phiri,Zulu,Tembo,Lungu,Ngoma,Mwansa,Sakala,Kapembwa,Chileshe,Simukonda,Mumba,Nyirenda,Kaunda,Siame,Moonga,Mwape'),
    AO: N('Gelson,Fredy,Zito,Kialonda,Buatu,Jonathan,Beni,Hélder,Manuel,Paulo,Felício,Randy,Domingos,Quinito,Kito', 'dos Santos,Domingos,Afonso,Miguel,Francisco,António,João,Neto,Pedro,Carneiro,Mendes,Cardoso,Quissanga,Sebastião,Kiala,Cassule'),
    UZ: N('Eldor,Otabek,Jaloliddin,Azizbek,Rustam,Odiljon,Sherzod,Farrukh,Umar,Dostonbek,Bobur,Akmal,Jamshid,Timur,Sardor', 'Karimov,Rakhimov,Ismoilov,Yusupov,Tursunov,Abdullayev,Khamidov,Nazarov,Ergashev,Saidov,Umarov,Mirzaev,Sobirov,Kholmatov,Djuraev'),
    CARI: N('Andre,Damion,Shamar,Kasey,Levi,Kevin,Joevin,Khaleem,Dwayne,Tyrone,Jamal,Omari,Marvin,Kemar,Rohan,Akeem', 'Campbell,Morgan,Thompson,Clarke,Joseph,Charles,Alexander,Baptiste,Francis,Mitchell,Gordon,Bennett,Pierre,Samuels,Whyte,Persad'),
    CW: N('Jeremy,Jurien,Gervane,Rayvien,Shermar,Quincy,Ruben,Elson,Gino,Rangelo,Sherwin,Jairo,Nathan,Tyrick', 'Maduro,Rosalia,Isenia,Koeiman,Winklaar,Bernadina,Pieters,Felida,Schoop,Mercelina,Balentien,Kwidama,Girigorie,Sambo'),
    HT: N('Frantz,Wilguens,Steeven,Carlens,Ricardo,Woodensky,Jems,Hervé,Johny,Stanley,Réginald,Olivier,Fritz,Marc', 'Joseph,Pierre-Louis,Jean-Baptiste,Charles,Désir,Toussaint,Étienne,Augustin,Célestin,Dorival,Lafleur,Saint-Fleur,Exantus,Belizaire'),
    CAM: N('Kevin,Alberth,Rolando,Óscar,Jerry,Edwin,Marvin,Elías,Rubio,Esteban,Wilber,Danny,Ismael,Rigoberto,Aarón,Selvin', 'Castillo,Pineda,Zelaya,Quesada,Batista,Reyes,Umaña,Orellana,Barrios,Chacón,Escobar,Villalobos,Arriola,Portillo,Bonilla,Cárcamo,Mejía'),
    OCE: N('Tito,Heimano,Georges,Joseph,Manuarii,Tauhiti,Epeli,Patrick,Ravinesh,Jean,Teva,Apisai,Moana,Ratu,Yann', 'Naidu,Tuivuna,Teriitau,Wajoka,Verevou,Tamatoa,Faatau,Rokotuivuna,Qalo,Boewa,Trupit,Temauri,Raveino,Vakatawa,Tetuanui,Sope'),
  };
  const NOMES_F = {
    DK: 'Pernille,Sofie,Katrine,Signe,Simone,Nicoline,Karen,Emma,Freja,Mille,Amalie,Josefine,Astrid', PL: 'Natalia,Katarzyna,Weronika,Dominika,Małgorzata,Klaudia,Emilia,Paulina,Oliwia,Martyna,Zofia,Agata', UA: 'Daryna,Nadiia,Olha,Yana,Kateryna,Oksana,Iryna,Veronika,Nataliia,Tetiana,Anna,Lyubov',
    GR: 'Eleni,Maria,Katerina,Sofia,Despina,Anastasia,Georgia,Christina,Ioanna,Veroniki,Danai,Vasiliki', HU: 'Zsanett,Henrietta,Bernadett,Lilla,Dóra,Anna,Viktória,Boglárka,Petra,Sára,Luca,Réka', RO: 'Ștefania,Ana,Cristina,Andreea,Ioana,Maria,Florentina,Laura,Mihaela,Teodora,Adina,Olivia',
    ALB: 'Megi,Kristina,Arbiona,Ezmiralda,Sara,Luçije,Esi,Valentina,Geldona,Armela,Qendresa,Dafina', GEO: 'Nino,Ana,Khatia,Teona,Mariam,Irina,Tatia,Nia,Gvantsa,Salome,Tamar,Lela', ISL: 'Sveindís,Glódís,Karólína,Alexandra,Ingibjörg,Guðrún,Sandra,Hildur,Selma,Dagný,Agla,Hlín', FI: 'Linda,Emmi,Sanni,Eveliina,Natalia,Oona,Tinja,Ria,Olga,Elli,Heidi,Jutta',
    BG: 'Teodora,Simona,Polina,Veselina,Kristina,Gergana,Yoana,Nikoleta,Dimitra,Ralitsa,Mihaela,Desislava', RS: 'Jovana,Milica,Ana,Tijana,Sara,Dejana,Katarina,Ivana,Marija,Teodora,Nevena,Jelena', SI: 'Lara,Zala,Špela,Kaja,Mateja,Nika,Eva,Maja,Tjaša,Neža,Urška,Sara', MK: 'Nataša,Elena,Simona,Marija,Ivana,Aleksandra,Sara,Tea,Kristina,Biljana,Vesna,Dragana',
    SK: 'Patrícia,Martina,Jana,Lucia,Kristína,Andrea,Dominika,Mária,Diana,Zuzana,Veronika,Petra', IE: 'Aoife,Niamh,Ciara,Saoirse,Orla,Sinéad,Róisín,Caoimhe,Áine,Clodagh,Gráinne,Maeve',
    NG: 'Rasheedat,Chiamaka,Osinachi,Toni,Michelle,Deborah,Esther,Halimatu,Christy,Jennifer,Blessing,Ifeoma', AFW: 'Fatoumata,Aminata,Aïssata,Mariam,Kadidia,Awa,Djeneba,Salimata,Rokia,Juliette,Bintou,Marlène', TN: 'Mariem,Yasmine,Sabrine,Chirine,Salma,Rania,Amira,Ghada,Imen,Leïla,Nour,Samia', GOLFO: 'Maysa,Noor,Shahnaz,Luna,Hala,Rana,Dina,Lina,Amal,Reem,Layla,Zainab', ZM: 'Bridget,Hellen,Avell,Ochumba,Mary,Esther,Lushomo,Precious,Natasha,Agness,Judith',
    AO: 'Cristina,Irene,Zandra,Marisa,Teresa,Luzia,Ana,Rosa,Joaquina,Isabel,Marta,Sónia', UZ: 'Diyorakhon,Lyudmila,Nilufar,Umida,Aziza,Solikha,Maftuna,Feruza,Kamila,Shakhnoza,Zarina,Laylo', CARI: 'Trudi,Jody,Havana,Cheyna,Kiki,Paige,Rebecca,Kennya,Asha,Lauryn,Tiana,Shanice',
    CW: 'Shurandy,Chantal,Naomi,Rachelle,Zoë,Jaila,Danique,Kiara,Ludmila,Tamara,Nathalie,Sharon', HT: 'Roselie,Nadège,Kerly,Sherly,Danielle,Betina,Claudia,Mikerline,Judeline,Fabiola,Esther,Régine', CAM: 'Karla,Yenith,Gloriana,Katherine,Lineth,Marta,Rosario,Brenda,Danya,Elena,Damaris,Vilma', OCE: 'Cema,Trina,Luisa,Koleta,Naomi,Ami,Kamene,Heia,Vaihei,Mereani,Losalini,Moea',
  };
  for (const k in NOMES_F) NOMES_F[k] = { p: sp(NOMES_F[k]) };
  // o sobrenome no feminino, nos países em que ele muda (Kowalski: Kowalska; Jónsson: Jónsdóttir; Karimov: Karimova; Papadopoulos: Papadopoulou; Novotný: Novotná; Kováč: Kováčová)
  const SOBR_F = {
    PL: (s) => s.replace(/ski$/, 'ska').replace(/cki$/, 'cka'), MK: (s) => s.replace(/ski$/, 'ska'), ISL: (s) => s.replace(/son$/, 'dóttir'), BG: (s) => s + 'a', UZ: (s) => s + 'a',
    GR: (s) => s.replace(/(opoulos|chos|ros)$/, (x) => x.slice(0, -2) + 'ou').replace(/(is|as)$/, (x) => x[0]), SK: (s) => (/ý$/.test(s) ? s.replace(/ý$/, 'á') : s + 'ová'),
  };
  // as listas são só das seleções daqui ('s_' na frente): os clubes convidados desses países, que já estavam no jogo, continuam com os nomes que tinham
  for (const O of [NOMES, NOMES_F, SOBR_F]) for (const k of Object.keys(O)) { O['s_' + k] = O[k]; delete O[k]; }
  for (const d of DADOS) if (NOMES['s_' + d[6]]) d[6] = 's_' + d[6];
  // os pontos do ranking feminino (a mesma régua do feminino.js)
  const RANK_F = { den: 1880, pol: 1700, ukr: 1540, srb: 1550, gre: 1420, hun: 1500, rou: 1440, svk: 1480, irl: 1750, svn: 1490, alb: 1350, geo: 1200, isl: 1840, fin: 1720, mkd: 1160, bul: 1240, mne: 1230, nga: 1630, cmr: 1430, tun: 1330, mli: 1290, bfa: 1240, ang: 1170, gui: 1110, zam: 1420, gab: 1110,
    uzb: 1470, irq: 1050, jor: 1310, uae: 1170, oma: 1010, chn: 1790, pan: 1470, crc: 1500, jam: 1540, hon: 1260, hai: 1480, cuw: 1020, gua: 1400, slv: 1380, tri: 1290, ncl: 1090, fij: 1240, tah: 1080 };

  // ================================================================== AS ELIMINATÓRIAS EM GRUPOS
  //   ng: quantos grupos · prim: quantos passam direto em cada grupo · mais: os melhores da posição seguinte até completar · rep: quantos da posição seguinte vão à repescagem
  const REGRA = {
    UEFA: { ng: 9, prim: 1, mais: 7, rep: 0 }, CAF: { ng: 3, prim: 3, mais: 0, rep: 1 }, AFC: { ng: 2, prim: 4, mais: 0, rep: 1 }, CONCACAF: { ng: 2, prim: 3, mais: 0, rep: 2 }, OFC: { ng: 1, prim: 1, mais: 0, rep: 1 },
    CONMEBOL: { ng: 1, prim: 6, mais: 0, rep: 1 },                          // (só na partida livre: o modo história usa a tabela do selecoes.js)
    EURO: { ng: 9, prim: 2, mais: 6, rep: 0, conf: 'UEFA' },
  };
  const CHAVES = {};                                                         // o calendário de um grupo de n: [[casa, fora] por rodada], ida e volta (método do círculo)
  function rodadas(n) {
    if (CHAVES[n]) return CHAVES[n]; const L = [], ar = []; for (let i = 1; i < n; i++) ar.push(i);
    for (let r = 0; r < n - 1; r++) { const q = [0].concat(ar), rod = []; for (let i = 0; i < n / 2; i++) rod.push(r % 2 ? [q[n - 1 - i], q[i]] : [q[i], q[n - 1 - i]]); L.push(rod); ar.unshift(ar.pop()); }
    return (CHAVES[n] = L.concat(L.map((rod) => rod.map(([a, b]) => [b, a]))));
  }
  // o sorteio: potes pela força, um de cada pote em cada grupo
  function nova(c, times, forca, rnd) {
    const RG = REGRA[c], ord = times.slice().sort((a, b) => forca(b) - forca(a) || (a < b ? -1 : 1)), g = [...Array(RG.ng)].map(() => []);
    for (let i = 0; i < ord.length; i += RG.ng) { const P = ord.slice(i, i + RG.ng); for (let k = P.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [P[k], P[j]] = [P[j], P[k]]; } P.forEach((k, j) => g[j].push(k)); }
    const s = []; for (const G of g) for (let i = 0; i < G.length * (G.length - 1); i++) s.push(-1, -1);
    return { c, g, s };
  }
  // todos os jogos: { i (o lugar no s), r, gi, c, f, gc, gf }
  function jogos(E) { const out = []; let i = 0; E.g.forEach((G, gi) => rodadas(G.length).forEach((rod, r) => rod.forEach(([a, b]) => { out.push({ i, r, gi, c: G[a], f: G[b], gc: E.s[i], gf: E.s[i + 1] }); i += 2; }))); return out; }
  const nRod = (E) => rodadas(E.g[0].length).length, jogoDe = (E, k, r) => jogos(E).find((g) => g.r === r && (g.c === k || g.f === k)) || null;
  const marcar = (E, i, gc, gf) => { E.s[i] = gc; E.s[i + 1] = gf; };
  // simula o que falta até a rodada r (menos, nela, o jogo de fora: o do jogador)
  function simular(E, r, sim, menos) { for (const g of jogos(E)) if (g.r <= r && g.gc < 0 && !(menos && (g.c === menos || g.f === menos) && g.r === r)) { const p = sim(g.c, g.f); marcar(E, g.i, p[0], p[1]); } }
  function tabela(E, gi) {
    const L = {}; for (const k of E.g[gi]) L[k] = { k, j: 0, p: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 };
    for (const g of jogos(E)) { if (g.gi !== gi || g.gc < 0) continue; const a = L[g.c], b = L[g.f]; a.j++; b.j++; a.gp += g.gc; a.gc += g.gf; b.gp += g.gf; b.gc += g.gc; if (g.gc > g.gf) { a.v++; a.p += 3; b.d++; } else if (g.gc < g.gf) { b.v++; b.p += 3; a.d++; } else { a.e++; b.e++; a.p++; b.p++; } }
    return Object.values(L).sort(ordem);
  }
  const ordem = (x, y) => y.p - x.p || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp || (x.k < y.k ? -1 : 1);
  // quem passou: { dir: [chaves], rep: [chaves] }. mais: troca o número de melhores da posição seguinte (a Eurocopa com a sede já dentro)
  function classificados(E, o) {
    const RG = REGRA[E.c], T = E.g.map((G, gi) => tabela(E, gi)), dir = []; for (let p = 0; p < RG.prim; p++) dir.push(...T.map((t) => t[p]).sort(ordem).map((x) => x.k));
    const prox = T.map((t) => t[RG.prim]).filter(Boolean).sort(ordem).map((x) => x.k); if (o && o.sede && !dir.includes(o.sede)) { dir.unshift(o.sede); }
    const alvo = o && o.total ? o.total : dir.length + RG.mais; for (const k of prox) { if (dir.length >= alvo) break; if (!dir.includes(k)) dir.push(k); }
    return { dir: dir.slice(0, alvo), rep: prox.filter((k) => !dir.includes(k)).slice(0, RG.rep) };
  }
  // a situação de uma seleção no grupo: 1 = passando direto, 2 = na repescagem (ou na briga dos melhores), 0 = fora
  function zona(E, gi, pos) { const RG = REGRA[E.c]; return pos < RG.prim ? 1 : pos === RG.prim && (RG.mais || RG.rep) ? 2 : 0; }

  // ------------------------------------------------------------------ A REPESCAGEM ENTRE CONTINENTES: 6 seleções, 2 vagas. As 2 mais fortes esperam a decisão; as outras 4 fazem a semifinal
  function novaRep(ks, forca) { const L = ks.slice().sort((a, b) => forca(b) - forca(a) || (a < b ? -1 : 1)); return { b: L.slice(0, 2), s: [[L[2], L[5], -1, -1, null], [L[3], L[4], -1, -1, null]], f: null }; }
  const venceRep = (g) => (g[4] ? (g[4][0] > g[4][1] ? g[0] : g[1]) : g[2] > g[3] ? g[0] : g[1]);
  function andarRep(P) { if (!P.f && P.s.every((g) => g[2] >= 0)) P.f = [[P.b[0], venceRep(P.s[1]), -1, -1, null], [P.b[1], venceRep(P.s[0]), -1, -1, null]]; return P; }
  function simularRep(P, fase, sim, pen, menos) { for (const g of (fase === 's' ? P.s : P.f) || []) if (g[2] < 0 && !(menos && (g[0] === menos || g[1] === menos))) { const p = sim(g[0], g[1]); if (p[0] === p[1] && window.Prorroga) { const e = window.Prorroga.gols(); p[0] += e[0]; p[1] += e[1]; } g[2] = p[0]; g[3] = p[1]; if (p[0] === p[1]) g[4] = pen(g[0], g[1]); } andarRep(P); }   // (9.10.0) com prorrogação
  const jogoRep = (P, k) => { for (const f of ['s', 'f']) { const g = (P[f] || []).find((x) => x[2] < 0 && (x[0] === k || x[1] === k)); if (g) return { fase: f, g }; } return null; };
  const passouRep = (P) => (P.f && P.f.every((g) => g[2] >= 0) ? P.f.map(venceRep) : null);

  window.SelecoesMais = { DADOS, BANDEIRA, NOMES, NOMES_F, SOBR_F, RANK_F, EL: { REGRA, rodadas, nova, jogos, nRod, jogoDe, marcar, simular, tabela, classificados, zona, novaRep, andarRep, simularRep, jogoRep, passouRep, venceRep } };
  window.FutebolJS.registrarFase({ id: 'selecoesMais', nome: 'Mais seleções e as eliminatórias', nucleoMinimo: '9.9.0', iniciar: async () => {} });
})();
