/* =====================================================================
   FUTEBOL JS · bolasMetro.js · (8.0.49, pedido do Herick) AS BOLAS COM TEXTURA DESENHADA PARA A ESFERA: as 20 da Sagitário's e, desde a 8.1.4,
   as da cidadezinha (a padrão, a do João e as 15 do Juca)
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'bolasMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem carrega é o jogo.js, junto com o cosmeticos.js (8.1.4; antes, só o metropole.js); quem vende é o esporteMetro.js; quem põe em campo é o cosmeticos.js
     (FutebolCosmeticos.usarBola pergunta primeiro a BolasMetro.usar(nome)).
   - POR QUE EXISTE: as bolas da cidadezinha pintavam (até a 8.1.3) uma cor por triângulo do icosaedro, então o desenho nunca acompanha a esfera
     ("mais uma imagem que é textura, ao invés de algo pixelado"). Aqui cada bola é uma FUNÇÃO da direção (x, y, z) na esfera:
     a textura (512 x 256, equirretangular) é pintada ponto a ponto perguntando "que cor tem a bola nesta direção?". Como a conta é
     feita na esfera, e não no retângulo, os gomos fecham certinho nos polos e na emenda, sem esticar.
       · gomos(d): o icosaedro truncado de verdade (12 pentágonos + 20 hexágonos, a bola clássica), com a distância até a costura;
       · tríades (os arcos pontudos em volta de cada pentágono), estrelas, hélices, anéis, vitral... tudo em cima da mesma geometria.
     As inspirações são bolas reais de Copa e de final de campeonato e as dos jogos de futebol antigos; os nomes são paródia.
   - EM CAMPO: usar(nome) troca os atributos da malha da bola do jogo (BALL_GEO) por uma esfera com UV e põe a textura no material
     (BALL_MAT e os das bolas reservas, que usam a mesma malha). usar(outra coisa) desfaz tudo e devolve false (aí o cosmeticos.js
     segue com as bolas de triângulo dele ou com a original).
   - Desempenho: uma textura por vez (a anterior é descartada); pintar leva algumas dezenas de milissegundos e só acontece ao trocar
     de bola. A esfera tem 1.008 triângulos (a "bola alta" da cidadezinha tem 2.880). Nada roda por quadro.
   - Não salva nada: o que o jogador tem fica em dados.bolas (o mesmo da Golaço Esportes): { tem: [nomes], usando: nome }.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  // ---------------------------------------------------------------- a geometria da bola
  const PHI = (1 + Math.sqrt(5)) / 2;
  const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const V12 = [[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]].map(nrm);   // os 12 pentágonos
  const F20 = (() => { const F = []; for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) for (let c = b + 1; c < 12; c++) { if (dot(V12[a], V12[b]) > 0.4 && dot(V12[b], V12[c]) > 0.4 && dot(V12[a], V12[c]) > 0.4) F.push(nrm([V12[a][0] + V12[b][0] + V12[c][0], V12[a][1] + V12[b][1] + V12[c][1], V12[a][2] + V12[b][2] + V12[c][2]])); } return F; })();   // os 20 hexágonos
  const AP_P = 0.2875, AP_H = 0.3648;                                    // o "raio até a costura" do pentágono e do hexágono (radianos): somados dão a distância entre os dois centros
  const eixo = (v) => { let m = null, best = -2; for (const f of F20) { const q = dot(v, f); if (q > best) { best = q; m = f; } } const a = nrm([m[0] - v[0] * best, m[1] - v[1] * best, m[2] - v[2] * best]); return [a, cruz(v, a)]; };   // um eixo por pentágono, apontando para um hexágono vizinho
  const EIXO_V = V12.map(eixo);
  const T4 = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(nrm), C6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const base2 = (v) => { const a = nrm(cruz(v, Math.abs(v[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); return [a, cruz(v, a)]; };
  const EIXO_T = T4.map(base2), EIXO_C = C6.map(base2);
  // o gomo desta direção: tipo (0 = pentágono, 1 = hexágono), o número, a distância até a costura e a distância até o centro
  function gomos(d) {
    let m1 = 9, m2 = 9, i1 = 0, a1 = 0;
    for (let i = 0; i < 12; i++) { const a = Math.acos(Math.min(1, dot(d, V12[i]))), m = a - AP_P; if (m < m1) { m2 = m1; m1 = m; i1 = i; a1 = a; } else if (m < m2) m2 = m; }
    for (let i = 0; i < 20; i++) { const a = Math.acos(Math.min(1, dot(d, F20[i]))), m = a - AP_H; if (m < m1) { m2 = m1; m1 = m; i1 = 12 + i; a1 = a; } else if (m < m2) m2 = m; }
    return { tipo: i1 < 12 ? 0 : 1, i: i1, borda: (m2 - m1) / 2, ang: a1 };
  }
  // o mais perto de uma lista de centros: [índice, ângulo até ele, ângulo em volta dele, folga até o segundo mais perto]
  function perto(d, L, EX) {
    let b1 = -2, b2 = -2, i1 = 0; for (let i = 0; i < L.length; i++) { const q = dot(d, L[i]); if (q > b1) { b2 = b1; b1 = q; i1 = i; } else if (q > b2) b2 = q; }
    const r = Math.acos(Math.min(1, b1)), E = EX[i1];
    return [i1, r, Math.atan2(dot(d, E[1]), dot(d, E[0])), (Math.acos(Math.max(-1, Math.min(1, b2))) - r) / 2];
  }
  // ---------------------------------------------------------------- cores e ruído
  const hex = (h) => { const v = parseInt(h.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
  const mix = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  const AA = 0.011;                                                      // a largura de um ponto da textura, em radianos: as bordas são suavizadas nessa faixa
  const dentro = (x, lim) => { const t = (lim - x) / AA + 0.5; return t < 0 ? 0 : t > 1 ? 1 : t; };   // 1 quando x < lim, com a borda suave
  const sm = (a, b, x) => { let t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  const h3 = (x, y, z) => { let n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };
  function ruido(d, f) {                                                 // ruído suave no espaço (não tem emenda: a conta é na esfera)
    const x = d[0] * f, y = d[1] * f, z = d[2] * f, xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), fx = x - xi, fy = y - yi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
    const L = (a, b, t) => a + (b - a) * t;
    return L(L(L(h3(xi, yi, zi), h3(xi + 1, yi, zi), u), L(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), u), v), L(L(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), u), L(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), u), v), w);
  }
  const BR = [246, 246, 240], PR = [22, 22, 26];
  // a costura dos 32 gomos por cima de uma cor (o sulco escuro e o gomo levemente abaulado)
  function costura(c, g, cor, larg, forca) { const k = dentro(g.borda, larg || 0.012); c = mix(c, [c[0] * 0.9, c[1] * 0.9, c[2] * 0.9], 1 - sm(0, 0.06, g.borda)); return mix(c, cor || [60, 60, 66], k * (forca == null ? 1 : forca)); }

  // ---------------------------------------------------------------- os 20 desenhos (cada um: direção na esfera -> cor)
  // a tríade: o arco pontudo em volta de cada pentágono (grosso de frente para o hexágono, fino onde dois hexágonos se encontram)
  function triade(d, fundo, corArco, miolo) {
    const g = gomos(d), p = perto(d, V12, EIXO_V), k = Math.pow(Math.abs(Math.cos(2.5 * p[2])), 0.75), w = 0.012 + 0.07 * k, q = Math.abs(p[1] - 0.425) / w;
    let c = costura(fundo(d, g), g, [150, 150, 150], 0.007, 0.55);
    const a = dentro(Math.abs(p[1] - 0.425), w); if (a > 0) c = mix(c, miolo ? miolo(q, p, k) : corArco, a);
    return c;
  }
  function estrelas(d, fundo, corEstrela, corAro) {
    const g = gomos(d), p = perto(d, V12, EIXO_V), S36 = 0.5878, th = Math.abs(((p[2] % 1.2566) + 1.2566) % 1.2566 - 0.6283), te = 0.6283 - th, raio = 0.43 * 0.17 * S36 / (0.43 * Math.sin(te) + 0.17 * Math.sin(0.6283 - te));   // a estrela de cinco pontas de verdade: a reta da ponta (0,43) até o vale (0,17)
    let c = costura(fundo, g, corAro, 0.006, 0.5);
    c = mix(c, corAro, dentro(Math.abs(p[1] - 0.47), 0.008));
    return mix(c, corEstrela, dentro(p[1], raio));
  }
  // (8.1.4) o raio da estrela de cinco pontas na direção ang: a reta da ponta (R) até o vale (r)
  function pontaEstrela(ang, R, r) { const S36 = 0.5878, th = Math.abs(((ang % 1.2566) + 1.2566) % 1.2566 - 0.6283), te = 0.6283 - th; return R * r * S36 / (R * Math.sin(te) + r * Math.sin(0.6283 - te)); }
  // (8.1.4) n pontos espalhados por igual na esfera (espiral de Fibonacci), para confete, rosetas e estrelas: [número, x, y] do mais perto, no plano dele, ou null se passar do limite.
  //   Eles ficam em faixas de altura, então só os vizinhos são olhados (a textura sai rápido no celular)
  const _fib = {};
  function pertoN(d, n, lim) { const P = _fib[n] || (_fib[n] = Array.from({ length: n }, (_, i) => { const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.399963; const v = [Math.cos(a) * r, y, Math.sin(a) * r]; return { v, E: base2(v) }; }));
    const h = Math.ceil(lim * n / 2) + 1, m = Math.round((1 - d[1]) / 2 * n - 0.5), c = Math.cos(lim); let b = c, k = -1; for (let i = Math.max(0, m - h); i <= Math.min(n - 1, m + h); i++) { const q = dot(d, P[i].v); if (q > b) { b = q; k = i; } } return k < 0 ? null : [k, dot(d, P[k].E[0]), dot(d, P[k].E[1])]; }
  const DES = {
    classica: (d) => { const g = gomos(d); return costura(g.tipo ? BR : PR, g, [70, 70, 76]); },
    ouroNegro: (d) => { const g = gomos(d), o = mix([214, 168, 60], [250, 220, 120], ruido(d, 9)); return costura(g.tipo ? [26, 26, 30] : o, g, [214, 168, 60], 0.01); },
    tango: (d) => triade(d, () => BR, PR),
    asteca: (d) => triade(d, () => BR, PR, (q, p) => { const f = Math.sin(p[2] * 30) * Math.sin(p[1] * 90) > 0.15; return q > 0.62 ? PR : f ? [196, 92, 42] : [240, 200, 96]; }),
    tricolor: (d) => triade(d, () => BR, [24, 44, 120], (q, p, k) => (q > 0.6 ? [24, 44, 120] : Math.sin(p[2] * 15 + p[1] * 40) > 0.2 ? [200, 32, 44] : BR)),
    inverno: (d) => triade(d, (dd) => mix([250, 226, 40], [255, 244, 110], ruido(dd, 5)), [92, 40, 150]),
    campeoes: (d) => estrelas(d, BR, [24, 34, 96], [150, 156, 176]),
    finalCont: (d) => estrelas(d, mix([18, 24, 66], [40, 30, 100], ruido(d, 3)), [224, 228, 236], [236, 190, 80]),
    febre: (d) => { const g = gomos(d), p = perto(d, T4, EIXO_T), a = p[2] + p[1] * 1.3, R = 0.2 + 0.62 * Math.pow(Math.abs(Math.cos(1.5 * a)), 2.6);
      let c = costura(BR, g, [170, 170, 170], 0.006, 0.5); const k = p[1] / R;
      if (k < 1.08) c = mix(c, [40, 44, 40], dentro(p[1], R * 1.08)); if (k < 1) c = mix(c, mix([232, 180, 50], [200, 150, 30], ruido(d, 12)), dentro(p[1], R)); if (k < 0.5) c = mix(c, [196, 40, 36], dentro(p[1], R * 0.5));
      return c; },
    espirito: (d) => { const p = perto(d, C6, EIXO_C), giro = (p[0] >> 1) % 2 ? Math.PI / 2 : 0, R = 0.34 + 0.38 * Math.pow(Math.cos(p[2] + giro), 2);
      let c = mix(BR, [226, 226, 220], 1 - sm(0, 0.05, Math.abs(p[1] - R * 1.16)));
      c = mix(c, [206, 166, 70], dentro(p[1], R * 1.1)); c = mix(c, PR, dentro(p[1], R)); c = mix(c, [206, 166, 70], dentro(Math.abs(p[1] - R * 0.55), 0.012));
      return c; },
    jabuti: (d) => { const p = perto(d, T4, EIXO_T), R = 0.56 * (1 + 0.2 * Math.cos(3 * p[2])), k = p[1] / R; let c = BR;
      c = mix(c, [205, 205, 200], dentro(Math.abs(Math.sin(d[1] * 22 + d[0] * 9)), 0.06) * 0.6);
      if (k < 1) { const f = Math.floor(k * 5.999); c = mix(c, [PR, [232, 196, 40], [200, 40, 44], [36, 132, 70], [30, 70, 170], BR][f], dentro(p[1], R)); c = mix(c, PR, dentro(Math.abs(k * 6 - Math.round(k * 6)) / 6 * R, 0.006)); }
      return c; },
    brazuquinha: (d) => { const p = perto(d, C6, EIXO_C), s = p[2] * 2 + p[1] * 5.5 + (p[0] % 2 ? 1 : 0), f = Math.sin(s), R = 0.72 - 0.1 * Math.cos(4 * p[2]);
      let c = BR; if (p[1] < R + 0.03) { const cor = f > 0.55 ? [30, 80, 190] : f > 0 ? [240, 130, 30] : f > -0.5 ? [40, 160, 80] : [20, 30, 70]; c = mix(c, cor, dentro(p[1], R)); c = mix(c, [20, 30, 70], dentro(Math.abs(p[1] - R), 0.014)); }
      return c; },
    ordem: (d) => { const g = gomos(d), t = (d[1] + 1) / 2, cor = t < 0.5 ? mix([20, 190, 220], [120, 60, 220], t * 2) : mix([120, 60, 220], [240, 50, 130], t * 2 - 1);
      let c = mix(BR, [232, 236, 240], ruido(d, 14)); c = mix(c, cor, dentro(g.borda, 0.045)); return mix(c, [16, 20, 40], dentro(g.borda, 0.01)); },
    pulso: (d) => { const m = Math.min(Math.abs(d[0]), Math.abs(d[1]), Math.abs(d[2])); let c = BR;
      c = mix(c, [210, 214, 220], dentro(Math.hypot((d[0] * 9) % 1 - 0.5, (d[2] * 9) % 1 - 0.5), 0.12) * 0.5);
      c = mix(c, PR, dentro(m, 0.115)); return mix(c, mix([255, 110, 20], [255, 180, 40], (d[1] + 1) / 2), dentro(m, 0.09)); },
    asfalto: (d) => { const g = gomos(d), n = ruido(d, 40); let c = mix([30, 30, 34], [58, 58, 64], n); c = mix(c, [16, 16, 18], dentro(n, 0.3) * 0.6);
      c = mix(c, [244, 208, 30], dentro(g.borda, 0.02)); if (!g.tipo) c = mix(c, [244, 208, 30], dentro(Math.abs(g.ang - 0.12), 0.012)); return c; },
    capotao: (d) => { const p = perto(d, C6, EIXO_C), ax = p[0] >> 1, u = ax === 0 ? d[1] : ax === 1 ? d[2] : d[0], fx = (u * 0.5 / Math.max(Math.abs(d[0]), Math.abs(d[1]), Math.abs(d[2])) + 0.5) * 3, tira = Math.abs(fx - Math.round(fx)) / 3;
      const n = ruido(d, 22), n2 = ruido(d, 70); let c = mix([150, 86, 40], [186, 116, 58], n); c = mix(c, [120, 66, 30], n2 * 0.35);
      const s = Math.min(tira * 1.4, p[3]); c = mix(c, [70, 38, 18], dentro(s, 0.014)); if (s > 0.02 && s < 0.034 && Math.sin((d[0] + d[1] * 1.3 + d[2] * 0.7) * 120) > 0.2) c = mix(c, [228, 206, 160], 0.8);
      return c; },
    ouro: (d) => { const g = gomos(d), l = d[1] * 0.6 + d[0] * 0.3 + 0.5; let c = mix([176, 124, 28], [255, 226, 120], sm(0, 1, l + (ruido(d, 6) - 0.5) * 0.5));
      if (h3(Math.floor(d[0] * 40), Math.floor(d[1] * 40), Math.floor(d[2] * 40)) > 0.985) c = [255, 252, 230]; return costura(c, g, [110, 72, 14], 0.011); },
    aurora: (d) => { const g = gomos(d), t = (d[1] + 1) / 2 + (ruido(d, 3) - 0.5) * 0.5 + Math.sin(Math.atan2(d[2], d[0]) * 3 + d[1] * 4) * 0.08, P = [[14, 20, 60], [20, 150, 150], [90, 230, 150], [130, 80, 220], [240, 90, 170], [14, 20, 60]], x = Math.max(0, Math.min(0.999, t)) * 5, i = Math.floor(x);
      return costura(mix(P[i], P[i + 1], x - i), g, [236, 240, 250], 0.006, 0.8); },
    constelacao: (d) => { const pv = perto(d, V12, EIXO_V), pf = perto(d, F20, F20.map(base2)); let c = mix([8, 12, 40], [26, 22, 80], ruido(d, 2.5));
      c = mix(c, [120, 140, 220], dentro(pf[3], 0.005) * 0.75);
      const q = h3(Math.floor(d[0] * 34), Math.floor(d[1] * 34), Math.floor(d[2] * 34)); if (q > 0.975) c = mix(c, [255, 255, 255], (q - 0.975) * 40);
      const r4 = 0.03 + 0.1 * Math.pow(Math.abs(Math.cos(2.5 * pv[2])), 6); c = mix(c, [255, 244, 200], dentro(pv[1], r4)); return mix(c, [220, 230, 255], dentro(pf[1], 0.028)); },
    vitral: (d) => { const pf = perto(d, F20, F20.map(base2)); const w = V12.map((v) => dot(d, v)).sort((a, b) => b - a), s = w[0] + w[1] + w[2], a = w[0] / s * 9, b = w[1] / s * 9, ia = Math.floor(a), ib = Math.floor(b);
      const P = [[200, 40, 50], [30, 90, 190], [240, 190, 40], [40, 150, 90], [130, 60, 170], [230, 120, 40], [60, 170, 200]], cor = P[Math.floor(h3(pf[0] * 7.1 + ia, ib * 3.3, pf[0]) * 7) % 7];
      let c = mix(cor, [cor[0] * 0.7, cor[1] * 0.7, cor[2] * 0.7], ruido(d, 16)); const l = Math.min(a - ia, 1 - (a - ia), b - ib, 1 - (b - ib)) / 9;
      c = mix(c, [18, 16, 20], dentro(l, 0.006)); return mix(c, [18, 16, 20], dentro(pf[3], 0.012)); },
    // ---- (8.1.4, pedido do Herick) AS BOLAS DA CIDADEZINHA no mesmo padrão: a de estrelas de sempre, a do João e as 15 do Juca (Golaço Esportes)
    padrao: (d) => { const g = gomos(d), p = perto(d, V12, EIXO_V); let c = costura(BR, g, [168, 168, 170], 0.006, 0.6); return mix(c, PR, dentro(p[1], pontaEstrela(p[2], 0.45, 0.19))); },
    joao: (d) => { const g = gomos(d); let c = costura(g.tipo ? BR : [29, 63, 143], g, [150, 156, 176], 0.007, 0.7); if (!g.tipo) c = mix(c, BR, dentro(Math.abs(g.ang - 0.16), 0.012)); c = mix(c, [29, 63, 143], dentro(Math.abs(d[1]), 0.105)); return mix(c, [224, 118, 42], dentro(Math.abs(d[1]), 0.078)); },
    cOuro: (d) => { const g = gomos(d), o = mix([190, 138, 30], [255, 226, 120], ruido(d, 9)); let c = g.tipo ? BR : PR; c = mix(c, o, dentro(g.borda, 0.022)); if (!g.tipo) c = mix(c, o, dentro(Math.abs(g.borda - 0.06), 0.008)); return mix(c, [96, 66, 10], dentro(Math.abs(g.borda - 0.024), 0.004)); },
    cHelice: (d) => { const lat = Math.asin(d[1]), x = (Math.atan2(d[2], d[0]) * 4 + lat * 3.4) / (Math.PI * 2), f = x - Math.floor(x), k = Math.max(0.06, Math.cos(lat)) * Math.PI / 2, faixa = (m, l) => dentro((Math.abs(f - m) - l) * k, 0);
      let c = mix(BR, [226, 226, 222], 1 - sm(0, 0.05, Math.min(f, 1 - f) * k)); c = mix(c, [224, 177, 42], faixa(0.27, 0.165)); c = mix(c, [200, 32, 46], faixa(0.27, 0.14)); c = mix(c, [224, 177, 42], faixa(0.77, 0.165)); c = mix(c, [29, 63, 158], faixa(0.77, 0.14));
      const pl = Math.acos(Math.min(1, Math.abs(d[1]))); c = mix(c, [224, 177, 42], dentro(pl, 0.24)); return mix(c, d[1] > 0 ? [200, 32, 46] : [29, 63, 158], dentro(pl, 0.215)); },
    cOceano: (d) => { const a = Math.atan2(d[2], d[0]), ct = Math.sqrt(1 - d[1] * d[1]), h = d[1] * 3.1 + (Math.sin(a * 3 + d[1] * 4) * 0.34 + Math.sin(a * 7 - d[1] * 9) * 0.12) * ct + (ruido(d, 3) - 0.5) * 0.5, i = Math.floor(h), f = h - i, P = [[11, 42, 92], [16, 78, 142], [31, 138, 184], [92, 200, 216], [31, 138, 184], [16, 78, 142]];
      let c = mix(P[((i % 6) + 6) % 6], P[(((i + 1) % 6) + 6) % 6], f * 0.55); c = mix(c, [255, 255, 255], sm(0.86, 0.99, f) * 0.9); c = mix(c, [232, 246, 248], dentro(Math.abs(f - 0.72), 0.018) * 0.6); return mix(c, [255, 255, 255], (f > 0.7 && ruido(d, 34) > 0.72 ? 0.7 : 0)); },
    cRaio: (d) => { const z = (q) => Math.abs(((q % 1) + 1) % 1 - 0.5) * 2 - 0.5, e = nrm([d[0] + z(d[1] * 5.3 + d[2] * 2.1) * 0.12, d[1] + z(d[2] * 5.9 + d[0] * 1.7) * 0.12, d[2] + z(d[0] * 5.1 + d[1] * 2.7) * 0.12]), r = perto(e, V12, EIXO_V)[3];
      let c = mix([14, 15, 18], [34, 36, 42], ruido(d, 5)); c = mix(c, [40, 150, 20], (1 - sm(0, 0.12, r)) * 0.75); c = mix(c, [125, 255, 58], dentro(r, 0.024)); return mix(c, [236, 255, 220], dentro(r, 0.009)); },
    cChamas: (d) => { const a = Math.atan2(d[2], d[0]), ct = Math.sqrt(1 - d[1] * d[1]), n = ruido([d[0] * 1.6, d[1] * 0.7, d[2] * 1.6], 4), lg = Math.abs(Math.sin(a * 4 + Math.sin(d[1] * 5) * 0.5)), h = (d[1] + 1) / 2 + (0.5 - n) * 0.34 - (Math.pow(1 - lg, 1.6) * 0.42 - 0.1) * ct;
      let c = mix([14, 14, 16], [40, 22, 20], ruido(d, 8)); c = mix(c, [122, 20, 8], dentro(h, 0.74)); c = mix(c, [210, 52, 15], dentro(h, 0.64)); c = mix(c, [242, 134, 26], dentro(h, 0.48)); c = mix(c, [255, 211, 74], dentro(h, 0.32)); return mix(c, [255, 246, 200], (1 - sm(0.02, 0.26, h)) * 0.85); },
    cCarnaval: (d) => { const a = Math.atan2(d[2], d[0]), lat = Math.asin(d[1]); let c = mix([62, 22, 110], [106, 40, 160], ruido(d, 3)); const p = pertoN(d, 190, 0.085); if (p) { const C = [[242, 194, 48], [255, 79, 139], [63, 208, 224], [125, 212, 74], [255, 138, 31], [255, 255, 255]], g = p[0] * 2.4, u = p[1] * Math.cos(g) + p[2] * Math.sin(g), v = -p[1] * Math.sin(g) + p[2] * Math.cos(g); c = mix(c, C[p[0] % 6], dentro(Math.max(Math.abs(u) - 0.05, Math.abs(v) - 0.026), 0)); }
      for (const [f, n, o, cor, esc] of [[0.42, 3, 0, [242, 194, 48], [170, 120, 16]], [-0.4, 4, 1.4, [255, 79, 139], [170, 30, 86]]]) { const y = Math.abs(lat - f - Math.sin(a * n + o) * 0.2); c = mix(c, Math.sin(a * n * 6 + o) > 0.1 ? cor : esc, dentro(y, 0.055)); c = mix(c, [40, 12, 70], dentro(Math.abs(y - 0.058), 0.006)); } return c; },
    cMarmore: (d) => { const w = [(ruido(d, 2.1) - 0.5) * 0.9, (ruido([d[1], d[2], d[0]], 2.4) - 0.5) * 0.9, (ruido([d[2], d[0], d[1]], 2.2) - 0.5) * 0.9], e = [d[0] + w[0], d[1] + w[1], d[2] + w[2]], v = Math.abs(ruido(e, 2.6) - 0.5), u = Math.abs(ruido([e[1] + 3, e[2], e[0]], 3.4) - 0.5), o = Math.abs(ruido([e[2] + 7, e[0], e[1]], 1.9) - 0.5), g = gomos(d);
      let c = mix([240, 237, 231], [214, 210, 204], ruido(e, 1.6)); c = mix(c, [150, 146, 142], (1 - sm(0, 0.05, v)) * 0.75); c = mix(c, [111, 108, 104], (1 - sm(0, 0.014, v)) * 0.8); c = mix(c, [170, 166, 160], (1 - sm(0, 0.02, u)) * 0.6); c = mix(c, [201, 154, 42], 1 - sm(0.006, 0.018, o)); return mix(c, [201, 154, 42], dentro(g.borda, 0.009)); },
    cGalaxia: (d) => { const e = nrm([d[0] * 0.8 + d[1] * 0.6, d[1] * 0.8 - d[0] * 0.6, d[2]]), a = Math.atan2(e[2], e[0]), r = Math.acos(Math.min(1, Math.abs(e[1]))), b = Math.pow(0.5 + 0.5 * Math.cos(a * 2 - r * 5.2), 2.2), n = ruido(d, 5);
      let c = mix([7, 10, 28], [34, 21, 90], ruido(d, 2.2)); c = mix(c, [90, 42, 143], b * (0.4 + n * 0.8)); c = mix(c, [196, 90, 176], Math.pow(b, 3) * n * 1.1); c = mix(c, [255, 236, 214], (1 - sm(0, 0.42, r)) * 0.95); const p = pertoN(d, 240, 0.05); if (p) { const R = Math.hypot(p[1], p[2]), q = h3(p[0], 3.3, 1.7), t = 0.007 + q * 0.012; c = mix(c, [255, 255, 255], Math.max(dentro(R, t), q > 0.72 ? Math.max(dentro(Math.abs(p[1]) + Math.abs(p[2]) * 9, 0.04), dentro(Math.abs(p[2]) + Math.abs(p[1]) * 9, 0.04)) : 0)); } return c; },
    cOnca: (d) => { let c = mix([228, 168, 60], [198, 126, 34], ruido(d, 3)); c = mix(c, [244, 206, 120], sm(0.35, 0.95, -d[1]) * 0.6); const p = pertoN(d, 92, 0.24); if (p) { const an = Math.atan2(p[2], p[1]), R = Math.hypot(p[1], p[2]), q = h3(p[0], 1.1, 7.7), m = 0.098 + q * 0.022 + Math.sin(an * 3 + q * 9) * 0.012; c = mix(c, [158, 88, 22], dentro(R, m) * 0.85); if (Math.sin(an * (q > 0.5 ? 3 : 4) + q * 20) > -0.62) c = mix(c, [26, 18, 12], dentro(Math.abs(R - m), 0.021 + Math.sin(an * 2 + q * 5) * 0.006)); if (q > 0.45) c = mix(c, [26, 18, 12], dentro(Math.hypot(p[1] - 0.02, p[2]), 0.018)); }
      return mix(c, [255, 224, 150], (ruido([d[0] * 6, d[1] * 40, d[2] * 6], 1) > 0.78 ? 0.18 : 0)); },
    cDiamante: (d) => { const w = V12.map((v, i) => [dot(d, v), i]).sort((a, b) => b[0] - a[0]).slice(0, 3), s = w[0][0] + w[1][0] + w[2][0], n = 3, q = w.sort((a, b) => a[1] - b[1]).map((v) => v[0] / s * n - 0), i = q.map(Math.floor), f = q.map((v, k) => v - i[k]), sobe = f[0] + f[1] + f[2] < 1.5, h = h3(w[0][1] * 3.1 + i[0] * 1.7, w[1][1] * 5.3 + i[1] * 2.9, w[2][1] * 7.7 + i[2] * 4.1 + (sobe ? 0.5 : 0)), P = [[10, 30, 90], [26, 63, 154], [58, 116, 208], [127, 182, 242], [204, 230, 255]], x = Math.min(3.999, h * 4), k = Math.floor(x);
      let c = mix(P[k], P[k + 1], x - k); const m = sobe ? Math.min(f[0], f[1], f[2]) : 1 - Math.max(f[0], f[1], f[2]); c = mix(c, [255, 255, 255], sm(0.1, 0.33, m) * 0.22); return mix(c, [226, 242, 255], dentro(m / 5, 0.006) * 0.9); },
    cJabulana: (d) => { const p = perto(d, T4, EIXO_T), a = p[2] + (p[0] % 2 ? 0.5 : 0), R = 0.55 * (1 + 0.26 * Math.cos(3 * a)), dl = Math.abs(p[1] - R), P = [[216, 38, 46], [242, 134, 26], [244, 207, 31], [140, 198, 63], [31, 154, 77], [20, 165, 156], [63, 183, 224], [29, 79, 176], [106, 61, 154]], x = ((a / (Math.PI * 2)) % 1 + 1) % 1 * 9, k = Math.floor(x) % 9;
      let c = mix(BR, [212, 212, 206], dentro(Math.abs(Math.sin(p[1] * 26)) * 0.04, 0.008) * (p[1] > R ? 0.8 : 0)); c = mix(c, [21, 21, 21], dentro(dl, 0.088)); c = mix(c, mix(P[k], P[(k + 1) % 9], x - Math.floor(x)), dentro(dl, 0.068)); c = mix(c, BR, dentro(dl, 0.01) * 0.85); return mix(c, [190, 190, 186], dentro(Math.abs(p[1] - R * 0.42), 0.008)); },
    cBrasuca: (d) => { const p = perto(d, C6, EIXO_C), q = p[2] + p[1] * 0.9, R = 0.6 + 0.2 * Math.cos(4 * q), dl = p[1] - R, P = [[240, 122, 26], [31, 154, 77], [31, 79, 176], [42, 138, 208]]; const s = Math.floor(((q / (Math.PI * 2)) % 1 + 1) % 1 * 4) % 4; let c = BR;
      c = mix(c, [21, 21, 21], dentro(Math.abs(dl), 0.105)); c = mix(c, P[(s + (p[0] >> 1)) % 4], dentro(Math.abs(dl + 0.018), 0.07)); c = mix(c, BR, dentro(Math.abs(dl + 0.018), 0.012)); c = mix(c, P[(s + 1 + (p[0] >> 1)) % 4], dentro(Math.abs(dl - 0.078), 0.012)); return mix(c, [200, 200, 196], dentro(Math.abs(p[1] - 0.14 - 0.04 * Math.cos(4 * q)), 0.008)); },
    cTriunda: (d) => { const p = perto(d, T4, EIXO_T), a = p[2] + p[1] * 1.5, R = 0.62 + 0.26 * Math.cos(3 * a), P = [[212, 32, 46], [31, 154, 77], [29, 79, 176], [212, 32, 46]], s = Math.floor(((a + Math.PI / 3) / (Math.PI * 2 / 3) % 3 + 3) % 3), cor = P[(s + p[0]) % 3]; let c = mix(BR, [222, 222, 218], dentro(p[3], 0.008));
      c = mix(c, [216, 172, 52], dentro(p[1], R + 0.03)); c = mix(c, mix(cor, [cor[0] * 0.5, cor[1] * 0.5, cor[2] * 0.5], sm(0.1, 0.8, p[1])), dentro(p[1], R)); c = mix(c, BR, dentro(Math.abs(p[1] - R * 0.74), 0.016)); const e = pontaEstrela(p[2], 0.2, 0.08); c = mix(c, [216, 172, 52], dentro(p[1], e + 0.025)); return mix(c, BR, dentro(p[1], e)); },
    cRubi: (d) => { const g = gomos(d), v = g.tipo ? F20[g.i - 12] : V12[g.i], E = g.tipo ? base2(v) : EIXO_V[g.i], an = Math.atan2(dot(d, E[1]), dot(d, E[0])), n = g.tipo ? 6 : 5, f = Math.floor(((an / (Math.PI * 2)) % 1 + 1) % 1 * n), luz = h3(g.i * 1.7, f * 3.1, 2.2);
      let c = g.tipo ? mix([112, 8, 28], [214, 34, 62], luz) : mix([164, 116, 28], [250, 220, 120], luz); if (g.borda > (g.tipo ? 0.12 : 0.09)) c = g.tipo ? mix([168, 14, 40], [226, 44, 76], h3(g.i, 5, 5)) : [250, 236, 176]; c = mix(c, g.tipo ? [250, 120, 136] : [255, 246, 210], dentro(Math.abs(g.borda - (g.tipo ? 0.12 : 0.09)), 0.005) * 0.8); c = mix(c, [246, 214, 110], dentro(g.borda, 0.024)); return mix(c, [120, 80, 16], dentro(g.borda, 0.006)); },
    cLenda: (d) => { const g = gomos(d), p = perto(d, V12, EIXO_V), o = mix([168, 122, 28], [252, 222, 120], ruido(d, 8)), e = pontaEstrela(p[2], 0.225, 0.095); let c = mix([12, 12, 14], [32, 32, 37], ruido(d, 30)); if (!g.tipo) c = mix(c, [4, 4, 6], 0.6); c = mix(c, o, dentro(g.borda, 0.013)); c = mix(c, o, dentro(Math.abs(g.borda - 0.045), 0.005) * (g.tipo ? 0.8 : 0)); c = mix(c, o, dentro(p[1], e)); return mix(c, [255, 246, 214], dentro(p[1], e * 0.42)); },
  };
  // nome, desenho, preço e a frase do vendedor
  const BOLAS = [
    ['Telestrela 70', 'classica', 1200, X('A de gomos pretos e brancos, do jeito que nasceu para a televisão.', 'Black and white panels, the way it was born for television.', 'La de gajos blancos y negros, tal como nació para la televisión.', 'Quella a spicchi bianchi e neri, nata per la televisione.', 'Celle aux panneaux noirs et blancs, née pour la télévision.')],
    ['Tangará 78', 'tango', 1500, X('Vinte tríades que formam doze círculos quando ela gira.', 'Twenty triads that form twelve circles as it spins.', 'Veinte tríadas que forman doce círculos cuando gira.', 'Venti triadi che formano dodici cerchi quando gira.', 'Vingt triades qui dessinent douze cercles quand il tourne.')],
    ['Asteca 86', 'asteca', 1800, X('As tríades com desenho de mural antigo.', 'The triads with an ancient mural pattern.', 'Las tríadas con dibujo de mural antiguo.', 'Le triadi con il disegno di un antico murale.', 'Les triades au motif de fresque ancienne.')],
    ['Tricolor 98', 'tricolor', 2100, X('Azul, vermelho e branco em chamas nas tríades.', 'Blue, red and white flames on the triads.', 'Azul, rojo y blanco en llamas sobre las tríadas.', 'Blu, rosso e bianco in fiamme sulle triadi.', 'Bleu, rouge et blanc en flammes sur les triades.')],
    ['Febre Nova 02', 'febre', 2400, X('Quatro hélices douradas com o miolo vermelho.', 'Four golden blades with a red core.', 'Cuatro hélices doradas con el centro rojo.', 'Quattro eliche dorate con il cuore rosso.', 'Quatre hélices dorées au cœur rouge.')],
    ['Espírito 06', 'espirito', 2700, X('Catorze gomos e as formas arredondadas em preto e ouro.', 'Fourteen panels and rounded shapes in black and gold.', 'Catorce gajos y las formas redondeadas en negro y oro.', 'Quattordici spicchi e forme arrotondate in nero e oro.', 'Quatorze panneaux et des formes arrondies en noir et or.')],
    ['Jabuti 10', 'jabuti', 3000, X('Os triângulos de faixas coloridas e as ranhuras na casca.', 'The triangles of colored bands and the grooves on the shell.', 'Los triángulos de franjas de colores y las ranuras en la cáscara.', 'I triangoli a fasce colorate e le scanalature sul guscio.', 'Les triangles aux bandes colorées et les rainures sur la coque.')],
    ['Brazuquinha 14', 'brazuquinha', 3300, X('Seis hélices coloridas como fitinha de pulso.', 'Six colorful blades like a wish ribbon.', 'Seis hélices de colores como cinta de la suerte.', 'Sei eliche colorate come un nastrino portafortuna.', 'Six hélices colorées comme un ruban porte-bonheur.')],
    ['Inverno Flúor', 'inverno', 2200, X('Amarela para aparecer na neblina e na neve.', 'Yellow, to show up in fog and snow.', 'Amarilla para verse en la niebla y la nieve.', 'Gialla, per vedersi nella nebbia e nella neve.', 'Jaune, pour se voir dans le brouillard et la neige.')],
    ['Noite dos Campeões', 'campeoes', 3800, X('As estrelas das noites de mata-mata.', 'The stars of knockout nights.', 'Las estrellas de las noches de eliminatoria.', 'Le stelle delle notti a eliminazione diretta.', 'Les étoiles des soirs de match couperet.')],
    ['Final Continental', 'finalCont', 4400, X('Azul-noite com as estrelas de prata e o aro dourado.', 'Midnight blue with silver stars and a golden ring.', 'Azul noche con estrellas de plata y aro dorado.', 'Blu notte con stelle d’argento e anello dorato.', 'Bleu nuit, étoiles d’argent et cercle doré.')],
    ['Ordem Geométrica', 'ordem', 2900, X('As costuras largas que mudam de cor de um polo ao outro.', 'Wide seams that change color from pole to pole.', 'Las costuras anchas que cambian de color de un polo al otro.', 'Cuciture larghe che cambiano colore da un polo all’altro.', 'De larges coutures qui changent de couleur d’un pôle à l’autre.')],
    ['Pulso', 'pulso', 2600, X('Três anéis laranja se cruzando.', 'Three orange rings crossing each other.', 'Tres anillos naranjas que se cruzan.', 'Tre anelli arancioni che si incrociano.', 'Trois anneaux orange qui se croisent.')],
    ['Asfalto', 'asfalto', 1900, X('Borracha preta e costura amarela, para quem cresceu na rua.', 'Black rubber and yellow seams, for those raised on the street.', 'Goma negra y costura amarilla, para quien creció en la calle.', 'Gomma nera e cuciture gialle, per chi è cresciuto in strada.', 'Caoutchouc noir et coutures jaunes, pour ceux qui ont grandi dans la rue.')],
    ['Capotão 50', 'capotao', 3500, X('Couro marrom de dezoito gomos, costurado à mão.', 'Brown leather with eighteen panels, hand-stitched.', 'Cuero marrón de dieciocho gajos, cosido a mano.', 'Cuoio marrone a diciotto spicchi, cucito a mano.', 'Cuir marron à dix-huit panneaux, cousu main.')],
    ['Ouro Negro', 'ouroNegro', 5200, X('Hexágonos pretos e pentágonos de ouro.', 'Black hexagons and golden pentagons.', 'Hexágonos negros y pentágonos de oro.', 'Esagoni neri e pentagoni d’oro.', 'Hexagones noirs et pentagones d’or.')],
    ['Aurora Boreal', 'aurora', 4800, X('As cores do céu do norte de um polo ao outro.', 'The colors of the northern sky from pole to pole.', 'Los colores del cielo del norte de un polo al otro.', 'I colori del cielo del nord da un polo all’altro.', 'Les couleurs du ciel du nord d’un pôle à l’autre.')],
    ['Constelação', 'constelacao', 5600, X('Um céu estrelado com as linhas ligando as estrelas.', 'A starry sky with lines linking the stars.', 'Un cielo estrellado con líneas que unen las estrellas.', 'Un cielo stellato con le linee che uniscono le stelle.', 'Un ciel étoilé avec des lignes reliant les étoiles.')],
    ['Vitral', 'vitral', 6400, X('Vidro colorido e chumbo, como janela de catedral.', 'Colored glass and lead, like a cathedral window.', 'Vidrio de colores y plomo, como ventana de catedral.', 'Vetro colorato e piombo, come la finestra di una cattedrale.', 'Verre coloré et plomb, comme un vitrail de cathédrale.')],
    ['Bola de Ouro', 'ouro', 9000, X('Dourada inteira. Para quem já ganhou tudo.', 'All gold. For those who have won it all.', 'Toda dorada. Para quien ya lo ganó todo.', 'Tutta d’oro. Per chi ha già vinto tutto.', 'Tout en or. Pour qui a déjà tout gagné.')],
  ].map(([nome, des, preco, txt]) => ({ nome, des, preco, txt, metro: true }));
  const POR_NOME = {}; for (const b of BOLAS) POR_NOME[b.nome] = b;
  // (8.1.4) as da cidadezinha (o nome e o preço ficam no esportiva.js; os nomes são os mesmos do cosmeticos.js e dos saves). Não entram na lista da Sagitário's
  const PADRAO = 'Bola padrão', CIDADE = [[PADRAO, 'padrao'], ['Bola do João', 'joao'], ['Clássica Ouro', 'cOuro'], ['Hélice Tricolor', 'cHelice'], ['Oceano Profundo', 'cOceano'], ['Raio Neon', 'cRaio'], ['Chamas', 'cChamas'], ['Carnaval', 'cCarnaval'], ['Mármore Real', 'cMarmore'], ['Galáxia', 'cGalaxia'],
    ['Onça Pintada', 'cOnca'], ['Diamante Azul', 'cDiamante'], ['Jabulana', 'cJabulana'], ['Brasuca', 'cBrasuca'], ['Triunda', 'cTriunda'], ['Rubi Imperial', 'cRubi'], ['Lenda Negra', 'cLenda']];
  for (const [nome, des] of CIDADE) POR_NOME[nome] = { nome, des };

  // ---------------------------------------------------------------- a textura e o ícone
  function pintar(des, W, H) {                                           // a textura equirretangular: u = volta em torno do eixo y, v = do polo norte ao sul
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(W, H), px = im.data, f = DES[des]; let o = 0;
    for (let y = 0; y < H; y++) { const th = (y + 0.5) / H * Math.PI, st = Math.sin(th), ct = Math.cos(th);
      for (let x = 0; x < W; x++) { const ph = (x + 0.5) / W * Math.PI * 2, c = f([-Math.cos(ph) * st, ct, Math.sin(ph) * st]); px[o++] = c[0]; px[o++] = c[1]; px[o++] = c[2]; px[o++] = 255; } }   // a mesma conta do SphereGeometry do three.js
    g.putImageData(im, 0, 0); return cv;
  }
  const ICONES = {};
  function icone(nome, lado) {                                           // a bola vista de frente (uma esfera sombreada), para o catálogo
    const b = POR_NOME[nome]; if (!b) return null; const N = lado || 56, ch = nome + '|' + N; if (ICONES[ch]) return ICONES[ch];
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N), px = im.data, f = DES[b.des], R = N / 2 - 1, ca = Math.cos(0.5), sa = Math.sin(0.5), cb = Math.cos(-0.35), sb = Math.sin(-0.35);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x + 0.5 - N / 2) / R, v = -(y + 0.5 - N / 2) / R, r2 = u * u + v * v, o = (y * N + x) * 4; if (r2 > 1) continue;
      const w = Math.sqrt(1 - r2), y1 = v * cb - w * sb, z1 = v * sb + w * cb, c = f([u * ca + z1 * sa, y1, -u * sa + z1 * ca]), luz = 0.62 + 0.38 * Math.max(0, u * -0.4 + v * 0.55 + w * 0.73), bd = r2 > 0.9 ? (1 - r2) * 10 : 1;
      px[o] = c[0] * luz; px[o + 1] = c[1] * luz; px[o + 2] = c[2] * luz; px[o + 3] = 255 * Math.min(1, bd + 0.15); }
    g.putImageData(im, 0, 0); ICONES[ch] = cv; return cv;
  }
  function textura(nome) { const b = POR_NOME[nome]; if (!b) return null; const t = new THREE.CanvasTexture(pintar(b.des, 512, 256)); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t; }
  // uma bola solta (a do mostruário da loja): quem pede cuida de descartar a geometria, o material e a textura (userData.descartar)
  function malha(nome, raio) {
    const t = textura(nome); if (!t) return null; const geo = new THREE.SphereGeometry(raio || 0.22, 28, 18), mat = new THREE.MeshLambertMaterial({ map: t }), m = new THREE.Mesh(geo, mat);
    m.userData.descartar = () => { geo.dispose(); mat.dispose(); t.dispose(); }; return m;
  }
  // ---------------------------------------------------------------- em campo: a bola do jogo com a textura
  const E = { nome: null, tex: null, attrs: null };
  function esfera() {                                                    // a esfera com UV no tamanho da bola do jogo (feita uma vez)
    if (E.attrs) return E.attrs; const g0 = new THREE.SphereGeometry(CONFIG.BALL_R, 28, 18), g = g0.index ? g0.toNonIndexed() : g0, n = g.attributes.position.count, cor = new Float32Array(n * 3).fill(1);
    E.attrs = { position: g.attributes.position, normal: g.attributes.normal, uv: g.attributes.uv, color: new THREE.BufferAttribute(cor, 3) }; return E.attrs;
  }
  function materiais() { const L = [BALL_MAT]; try { scene.traverse((o) => { if (o.isMesh && o.geometry === BALL_GEO && o.material && !L.includes(o.material)) L.push(o.material); }); } catch (e) { /* sem cena */ } return L; }   // o da bola e os das reservas, dos cones e da bola perdida (todas usam a mesma malha)
  function usar(nome) {
    if (typeof BALL_GEO === 'undefined' || typeof BALL_MAT === 'undefined') return false;
    nome = nome || PADRAO; const b = POR_NOME[nome];                     // (8.1.4) sem nome = a bola padrão, que agora também é de textura
    if (!b) {                                                            // outra bola (ou nenhuma): tira a textura e o UV; o cosmeticos.js devolve a malha de triângulos
      if (E.nome) { for (const m of materiais()) { m.map = null; m.flatShading = true; m.needsUpdate = true; } if (BALL_GEO.attributes.uv) BALL_GEO.deleteAttribute('uv'); if (E.tex) E.tex.dispose(); E.tex = null; E.nome = null; }
      return false;
    }
    const A = esfera();
    if (E.nome !== nome) { const velha = E.tex; E.tex = textura(nome); E.nome = nome; if (velha) velha.dispose(); }
    for (const m of materiais()) { if (m.map !== E.tex) { m.map = E.tex; m.flatShading = false; m.needsUpdate = true; } }
    for (const k of ['position', 'normal', 'uv', 'color']) if (BALL_GEO.attributes[k] !== A[k]) BALL_GEO.setAttribute(k, A[k]);
    BALL_GEO.computeBoundingSphere();
    return true;
  }
  window.BolasMetro = { lista: BOLAS, porNome: POR_NOME, tem: (nome) => !!POR_NOME[nome], usar, icone, malha, textura, PADRAO, pintar, _pintar: pintar, _DES: DES };
  window.FutebolJS.registrarFase({ id: 'bolasMetro', nome: 'Bolas de textura', nucleoMinimo: '8.0.49', iniciar: async () => {}, criar: () => window.BolasMetro });
})();
