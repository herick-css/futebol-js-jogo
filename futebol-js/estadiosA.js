/* =====================================================================================================================
   estadiosA.js — OS 20 ESTÁDIOS DA SÉRIE A, (7.5.2) os 13 da Espanha e da Inglaterra, os 10 da América do Sul e os 5 da Série B (o jogo baixa na abertura, como o cosmeticos.js).
   - O campo da partida é o CAMPOS.serieA do jogo.js (estadio: 'arenaA', 105 x 68) com campo.modelo = uma das chaves de MODELOS.
     Sem modelo (ou com um que não existe), o modelo sai do nome do mandante (o mesmo time cai sempre no mesmo estádio).
     Sem este arquivo, a partida usa o estádio oficial de sempre.
   - (8.1.14) as casas dos times do ligasB.js (prepararCasasB): cada clube tem o seu estádio ('b_' + chave), montado a partir de um molde com as
     cores e o nome dele. Moldes novos: olimpico, verde, apertado, caixa e ladeira. temCasa(k) diz se o clube tem estádio próprio.
   - Cada modelo é inspirado num estádio de verdade, mas é outro (nome próprio e desenho próprio):
       anel ....... Estádio do Anel: o bowl oval de dois anéis com a cobertura em anel por cima (lembra o Maracanã)
       caldeirao .. Arena Caldeirão: retangular, colada no campo, camarotes entre os anéis e o teto escuro de treliça (Nubank Parque)
       fachada .... Arena da Fachada: quatro arquibancadas soltas, a oeste alta com o prédio de vidro, as cabeceiras sem cobertura (Neo Química)
       listras .... Arena das Listras: cadeiras listradas nas duas cores do time, cabeceira gigante e teto translúcido (Arena MRV)
       floresta ... Arena da Floresta: bowl redondo com a treliça branca de cesto por fora e as cadeiras em degradê (Arena da Amazônia)
       petalas .... Estádio das Pétalas: a cobertura em pétalas brancas soltas e o rio do lado de fora (Beira-Rio)
       ferradura .. Arena da Ferradura: o bowl aberto numa cabeceira, com o lago e a cidade aparecendo no vão (Fonte Nova)
       concha ..... Estádio da Concha: a concha de concreto gigante de dois anéis, sem teto, com as torres de luz (Morumbis)
     (7.4.0) e mais doze:
       lagoa ...... Estádio da Lagoa: o oval com os pórticos de concreto por fora e a lagoa do lado (Mineirão)
       humaita .... Arena do Humaitá: a avalanche atrás do gol e a fachada em faixas (Arena do Grêmio)
       vila ....... Estádio da Vila: pequeno, colado no gramado, a social de arcos e as casas atrás (Vila Belmiro)
       arcos ...... Estádio dos Arcos: os quatro arcos amarelos por cima da cobertura (Nilton Santos)
       caipira, taboao, oeste ... os estádios do interior (tribuna coberta, geral pintada, torres de luz de treliça)
       colinaE .... Estádio da Colina: a ferradura antiga, a fachada histórica e o morro no vão (São Januário)
       toca ....... Estádio da Toca: o caldeirão enterrado no barranco, no meio da mata (Barradão)
       alto ....... Estádio do Alto: a marquise pesada de concreto e as cabeceiras altas (Couto Pereira)
       baixada .... Arena do Furacão: a caixa fechada com o teto retrátil aberto (Arena da Baixada)
       mangueiral . Estádio do Mangueiral: o oval de concreto, as rampas em espiral e as mangueiras (Mangueirão)
   - (7.4.0) O ENTORNO: em volta de todos, a cidade (esplanada, avenida, calçadas, postes, carros, quarteirões, praças) até onde a
     névoa deixa ver. OS FOGOS e A CENA DE FORA (EstadiosA.fogos / EstadiosA.cena) para os jogos grandes (cfg.fogos).
   - O ESCUDO DO MANDANTE aparece em vários lugares: na faixa da frente dos anéis, nos telões, nas bandeiras e, em alguns modelos,
     montado nas próprias cadeiras (mosaico). As cores das cadeiras saem do uniforme do mandante.
   - DESEMPENHO: tudo em poucos lotes (cores, faixas com textura, telões, luzes) e a torcida numa malha só (a do jogo.js).
   ===================================================================================================================== */
(() => {
  'use strict';
  const GRAU = 180 / Math.PI;

  // ============================================================================================ CORES
  const num = (h) => (typeof h === 'number' ? h : parseInt(String(h || '#888888').slice(1), 16));
  const rgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
  const deRgb = (r, g, b) => (Math.round(Math.max(0, Math.min(255, r))) << 16) | (Math.round(Math.max(0, Math.min(255, g))) << 8) | Math.round(Math.max(0, Math.min(255, b)));
  const mistura = (a, b, t) => { const A = rgb(num(a)), B = rgb(num(b)); return deRgb(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
  const tom = (c, k) => (k >= 1 ? mistura(c, 0xffffff, k - 1) : mistura(c, 0x000000, 1 - k));   // k < 1 escurece, k > 1 clareia
  const css = (c) => '#' + num(c).toString(16).padStart(6, '0');
  const luma = (c) => { const [r, g, b] = rgb(num(c)); return 0.299 * r + 0.587 * g + 0.114 * b; };
  const dist = (a, b) => { const A = rgb(num(a)), B = rgb(num(b)); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };

  // número "aleatório" fixo por posição (o mesmo estádio sai sempre igual)
  const hash = (a, b, c) => { let h = Math.imul((a | 0) ^ 0x9e3779b1, 0x85ebca6b) ^ Math.imul((b | 0) + 0x7f4a7c15, 0xc2b2ae35) ^ Math.imul((c | 0) + 0x165667b1, 0x27d4eb2f); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return (h >>> 0) / 4294967296; };
  let semente = 1;
  const rnd = () => { semente = (Math.imul(semente, 1664525) + 1013904223) >>> 0; return semente / 4294967296; };

  // ============================================================================================ GEOMETRIA
  // Os lotes do jogo.js (Lote) com faces livres: quad(a, b, c, d) com os 4 cantos em volta da face (qualquer sentido) e um ponto
  // "de dentro" (o lado de onde a face NÃO aparece), para a frente da face sair sempre para fora.
  function face(L, a, b, c, d, dentro, cor, uv) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const cx = (a[0] + b[0] + c[0] + d[0]) / 4, cy = (a[1] + b[1] + c[1] + d[1]) / 4, cz = (a[2] + b[2] + c[2] + d[2]) / 4;
    if (dentro && nx * (cx - dentro[0]) + ny * (cy - dentro[1]) + nz * (cz - dentro[2]) < 0) { const t = b; b = d; d = t; nx = -nx; ny = -ny; nz = -nz; if (uv) uv = [uv[0], uv[3], uv[2], uv[1]]; }
    const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return;
    nx /= l; ny /= l; nz /= l;
    const base = L.pos.length / 3, [r, g, bb] = cor == null ? [255, 255, 255] : rgb(cor);
    const P = [a, b, c, d], U = uv || [[0, 0], [1, 0], [1, 1], [0, 1]];
    const gt = L.gt || (l > 9 && ny > 0.8 ? 7 : 0); if (gt) { nx *= 1 + gt; ny *= 1 + gt; nz *= 1 + gt; }   // (8.1.11) de que é feita a face (ver a classe Geo do cidade.js)
    for (let i = 0; i < 4; i++) { L.pos.push(P[i][0], P[i][1], P[i][2]); L.nor.push(nx, ny, nz); L.uv.push(U[i][0], U[i][1]); L.cor.push(r / 255, g / 255, bb / 255); }
    L.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  // Hexaedro de 8 cantos P[k], k = x + 2y + 4z (x: começo/fim, y: baixo/cima, z: dentro/fora). sem: faces que não precisa desenhar
  //   ('x0' 'x1' 'y0' 'y1' 'z0' 'z1'). cores: uma cor ou { y1: cor, z0: cor, ... } por face.
  const FACES_H = { x0: [0, 2, 6, 4], x1: [1, 3, 7, 5], y0: [0, 1, 5, 4], y1: [2, 3, 7, 6], z0: [0, 1, 3, 2], z1: [4, 5, 7, 6] };
  function hexa(L, P, cor, sem) {
    let cx = 0, cy = 0, cz = 0; for (const p of P) { cx += p[0]; cy += p[1]; cz += p[2]; }
    const c = [cx / 8, cy / 8, cz / 8];
    for (const f in FACES_H) {
      if (sem && sem.includes(f)) continue;
      const q = FACES_H[f], k = typeof cor === 'object' ? (cor[f] != null ? cor[f] : cor.todo) : cor;
      face(L, P[q[0]], P[q[1]], P[q[2]], P[q[3]], c, k);
    }
  }
  // caixa comum alinhada (centro, tamanho) e caixa girada no eixo Y (ang em radianos)
  function caixa(L, x, y, z, w, h, d, cor, ang, sem) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), P = [];
    for (let k = 0; k < 8; k++) {
      const lx = (k & 1 ? 0.5 : -0.5) * w, ly = (k & 2 ? 0.5 : -0.5) * h, lz = (k & 4 ? 0.5 : -0.5) * d;
      P.push([x + lx * ca - lz * sa, y + ly, z + lx * sa + lz * ca]);
    }
    hexa(L, P, cor, sem);
  }

  // ============================================================================================ O CAMINHO (retângulo arredondado)
  //   O contorno de um anel: lados retos e cantos em arco. Cada nó tem o centro do arco (cx, cz) e a normal (nx, nz) para fora;
  //   o ponto a uma distância o do contorno-base é centro + normal x (raio + o). Assim todas as fileiras usam os mesmos nós
  //   (os degraus encaixam sem buraco nos cantos). Sentido: lado z+ indo para x+, depois x+ indo para z-, e assim por diante.
  // (7.6.0) o campo do estádio que está sendo montado: a curva do canto da arquibancada nunca chega a menos de FOLGA_CANTO m da
  //   bandeirinha (nos ovais de canto muito redondo — Floresta, Concha, Lagoa, Toca — o primeiro degrau passava por dentro do canto do
  //   campo, e a torcida em pé e a mureta tapavam a cobrança de escanteio). Vale para todos os anéis do mesmo contorno.
  let CAMPO = null, DZ_BANCO = 0; const FOLGA_CANTO = 4.5;   // (9.6.8) DZ_BANCO: o quanto o estádio que está sendo montado anda para o lado dos bancos (ver ESPAÇO PARA O BANCO)
  function caminho(ax, az, rb, op) {
    op = op || {};
    const nArc = op.nArc || 8, passo = op.passo || 4, N = [];
    rb = Math.max(0.01, Math.min(rb, ax - 0.01, az - 0.01));
    if (CAMPO) {
      const dx = ax - CAMPO.HL, dz = az - CAMPO.HW, folga = (r) => r - Math.hypot(r - dx, r - dz);
      if (dx > FOLGA_CANTO && dz > FOLGA_CANTO && dx < 30 && dz < 30 && rb > Math.max(dx, dz) && folga(rb) < FOLGA_CANTO) {
        let lo = Math.max(dx, dz), hi = rb; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (folga(m) < FOLGA_CANTO) hi = m; else lo = m; }
        rb = lo;
      }
    }
    const cantos = [[1, 1, 90, 0], [1, -1, 0, -90], [-1, -1, -90, -180], [-1, 1, 180, 90]];
    const lados = ['x+', 'z-', 'x-', 'z+'];
    for (let c = 0; c < 4; c++) {
      const [sx, sz, a0, a1] = cantos[c], cx = sx * (ax - rb), cz = sz * (az - rb);
      for (let i = 0; i <= nArc; i++) { const a = (a0 + (a1 - a0) * i / nArc) / GRAU; N.push({ cx, cz, nx: Math.cos(a), nz: Math.sin(a), canto: c, lado: i === nArc ? lados[c] : 'c' }); }
      // o lado reto depois deste canto, dividido em pedaços (para as cores das cadeiras e a torcida)
      const prox = cantos[(c + 1) % 4], qx = prox[0] * (ax - rb), qz = prox[1] * (az - rb), L0 = Math.hypot(qx - cx, qz - cz);
      const n = Math.max(1, Math.round(L0 / ((op.passoLado && op.passoLado[lados[c]]) || passo)));
      const a = a1 / GRAU, nx = Math.cos(a), nz = Math.sin(a);
      for (let i = 1; i < n; i++) N.push({ cx: cx + (qx - cx) * i / n, cz: cz + (qz - cz) * i / n, nx, nz, canto: -1, lado: lados[c] });
    }
    N.push(Object.assign({}, N[0]));
    // comprimento acumulado (no contorno-base) para os desenhos que correm ao longo do anel
    let s = 0; N[0].s = 0;
    for (let i = 1; i < N.length; i++) { const p = ponto(N[i - 1], rb, 0), q = ponto(N[i], rb, 0); s += Math.hypot(q[0] - p[0], q[1] - p[1]); N[i].s = s; }
    return { N, rb, ax, az, total: s };
  }
  const ponto = (n, rb, o) => [n.cx + n.nx * (rb + o), n.cz + n.nz * (rb + o)];
  // o lado de cada pedaço (para os filtros: 'x+' cabeceira da direita, 'x-' da esquerda, 'z+' lateral de frente, 'z-' a dos bancos)
  function ladoDo(C, i) {
    const a = C.N[i], b = C.N[i + 1], mx = (a.nx + b.nx) / 2, mz = (a.nz + b.nz) / 2;
    if (Math.abs(mx) > 0.92) return mx > 0 ? 'x+' : 'x-';
    if (Math.abs(mz) > 0.92) return mz > 0 ? 'z+' : 'z-';
    return 'c' + (mx > 0 ? (mz > 0 ? '++' : '+-') : (mz > 0 ? '-+' : '--'));
  }

  // ============================================================================================ ARQUIBANCADA (um anel de degraus)
  //   A = { C (caminho), o0 (distância da frente da 1ª fileira ao contorno-base), n (fileiras), y0 (altura da 1ª fileira), dy, dz,
  //         chao (true: os degraus descem até o chão), concreto(r) cor do degrau, assento(r, i, info) cor da cadeira (null = sem cadeira),
  //         filtro(i, lado) se o pedaço i entra, torcida: { ocup, emPe(r, lado), time(r, i, x, z, lado) }, escadas: a cada quantos pedaços,
  //         espaco (entre torcedores), faixa: { h, cor } a mureta/fáscia da frente (textura na faixa do escudo se fx.tex) }
  function arquibancada(E, A) {
    const C = A.C, rb = C.rb, L = E.L, n = A.n, inc = (i) => !A.filtro || A.filtro(i, ladoDo(C, i));
    const yTopo = (r) => A.y0 + r * A.dy, oF = (r) => A.o0 + r * A.dz;
    const esp = A.espessura || 0.45, NS = C.N.length - 1;
    // os degraus vão em "trechos": um lado reto inteiro vira um degrau só (as cadeiras e a torcida continuam por pedaço)
    const reto = (j) => { const a = C.N[j], b = C.N[j + 1]; return a.nx === b.nx && a.nz === b.nz; };
    const trechoDe = new Array(NS).fill(-1), trechos = [];
    for (let i = 0; i < NS; i++) {
      if (!inc(i)) continue;
      if (i > 0 && trechoDe[i - 1] >= 0 && reto(i) && reto(i - 1) && C.N[i].nx === C.N[i - 1].nx && C.N[i].nz === C.N[i - 1].nz) { trechoDe[i] = trechoDe[i - 1]; trechos[trechoDe[i]].j1 = i; }
      else { trechoDe[i] = trechos.length; trechos.push({ j0: i, j1: i }); }
    }
    for (const t of trechos) {
      const a = C.N[t.j0], b = C.N[t.j1 + 1], lado = ladoDo(C, t.j0);
      const ini = !inc(t.j0 - 1 < 0 ? NS - 1 : t.j0 - 1), fim = !inc(t.j1 + 1 >= NS ? 0 : t.j1 + 1);
      for (let r = 0; r < n; r++) {
        const o = oF(r), o2 = o + A.dz, y = yTopo(r), yb = A.chao ? 0 : y - A.dy - esp;
        const p0 = ponto(a, rb, o), p1 = ponto(b, rb, o), q0 = ponto(a, rb, o2), q1 = ponto(b, rb, o2);
        const P = [[p0[0], yb, p0[1]], [p1[0], yb, p1[1]], [p0[0], y, p0[1]], [p1[0], y, p1[1]], [q0[0], yb, q0[1]], [q1[0], yb, q1[1]], [q0[0], y, q0[1]], [q1[0], y, q1[1]]];
        const sem = ['y0']; if (r < n - 1) sem.push('z1'); if (!ini) sem.push('x0'); if (!fim) sem.push('x1');
        if (!A.chao && r > 0) sem.push('z0');                                 // anel de cima: a frente de cada degrau aparece pelo de baixo
        const k = A.concreto(r, t.j0, lado);
        hexa(L, P, A.chao || r === 0 ? k : { todo: k, y1: k }, sem);
        if (!A.chao && r > 0) {                                               // o espelho do degrau (só a parte acima do degrau de baixo)
          const yp = yTopo(r - 1);
          face(L, [p0[0], yp, p0[1]], [p1[0], yp, p1[1]], [p1[0], y, p1[1]], [p0[0], y, p0[1]], [(p0[0] + q0[0]) / 2 + (q0[0] - p0[0]), y - 0.1, (p0[1] + q0[1]) / 2 + (q0[1] - p0[1])], tom(k, 0.86));
        }
      }
    }
    // as cadeiras (faixa fina na frente do degrau): nos lados retos, os pedaços seguidos da mesma cor viram uma faixa só; sem a face
    //   de trás (virada para fora do campo: não aparece). Corta mais da metade dos triângulos das cadeiras.
    const cadeira = (a, b, r, ca) => {
      const o = oF(r), y = yTopo(r), f0 = o + 0.12, f1 = o + 0.58, s0 = ponto(a, rb, f0), s1 = ponto(b, rb, f0), t0 = ponto(a, rb, f1), t1 = ponto(b, rb, f1), h = 0.16;
      const Q = [[s0[0], y, s0[1]], [s1[0], y, s1[1]], [s0[0], y + h, s0[1]], [s1[0], y + h, s1[1]], [t0[0], y, t0[1]], [t1[0], y, t1[1]], [t0[0], y + h + 0.22, t0[1]], [t1[0], y + h + 0.22, t1[1]]];
      hexa(L, Q, { todo: tom(ca, 0.8), y1: ca, z0: tom(ca, 0.9) }, ['y0', 'x0', 'x1', 'z1']);
    };
    if (A.assento) for (let r = 0; r < n; r++) {
      let run = null;
      const fecha = () => { if (run) cadeira(C.N[run.i0], C.N[run.i1 + 1], r, run.ca); run = null; };
      for (let i = 0; i < NS; i++) {
        if (!inc(i)) { fecha(); continue; }
        const a = C.N[i], b = C.N[i + 1], o = oF(r), p0 = ponto(a, rb, o), p1 = ponto(b, rb, o);
        const ca = A.assento(r, i, { lado: ladoDo(C, i), a, b, s: (a.s + b.s) / 2, x: (p0[0] + p1[0]) / 2, z: (p0[1] + p1[1]) / 2 });
        if (ca == null) { fecha(); continue; }
        if (run && reto(i) && run.reto && trechoDe[i] === run.t && ca === run.ca && i === run.i1 + 1) { run.i1 = i; continue; }
        fecha(); run = { i0: i, i1: i, ca, reto: reto(i), t: trechoDe[i] };
      }
      fecha();
    }
    for (let i = 0; i < NS; i++) {
      if (!inc(i)) continue;
      const a = C.N[i], b = C.N[i + 1], lado = ladoDo(C, i);
      for (let r = 0; r < n; r++) {
        const o = oF(r), y = yTopo(r), p0 = ponto(a, rb, o), p1 = ponto(b, rb, o);
        // a torcida
        if (A.torcida && E.torcida !== false) torcidaNoPedaco(E, A, p0, p1, a, b, o, y, r, i, lado);
      }
      // escadinhas (corredor de subida) no começo de alguns pedaços
      if (A.escadas && i % A.escadas === 0) for (let r = 0; r < n; r++) {
        const o = oF(r), y = yTopo(r), e0 = ponto(a, rb, o), e1 = ponto(a, rb, o + A.dz), tx = b.cx + b.nx * rb - (a.cx + a.nx * rb), tz = b.cz + b.nz * rb - (a.cz + a.nz * rb), tl = Math.hypot(tx, tz) || 1;
        const w = 0.55, ux = tx / tl * w, uz = tz / tl * w;
        const P = [[e0[0], y, e0[1]], [e0[0] + ux, y, e0[1] + uz], [e0[0], y + 0.03, e0[1]], [e0[0] + ux, y + 0.03, e0[1] + uz], [e1[0], y, e1[1]], [e1[0] + ux, y, e1[1] + uz], [e1[0], y + 0.03, e1[1]], [e1[0] + ux, y + 0.03, e1[1] + uz]];
        hexa(L, P, A.corEscada || 0xd8d2c0, ['y0', 'x0', 'x1', 'z0', 'z1']);
      }
    }
    return { yTopo: yTopo(n - 1), oFim: oF(n), yBase: A.y0 - A.dy };
  }
  // torcedores num pedaço de fileira (o jogo.js decide a cor pela camisa dos dois times: 0 e 1)
  function torcidaNoPedaco(E, A, p0, p1, a, b, o, y, r, i, lado) {
    const T = A.torcida, rb = A.C.rb, len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), esp = A.espaco || E.espaco || 0.82;
    const nPos = Math.max(0, Math.floor(len / esp));
    for (let k = 0; k < nPos; k++) {
      const t = (k + 0.5) / nPos;
      const ocup = typeof T.ocup === 'function' ? T.ocup(r, i, lado) : T.ocup;
      if (rnd() > ocup) continue;
      const nx = a.nx + (b.nx - a.nx) * t, nz = a.nz + (b.nz - a.nz) * t, nl = Math.hypot(nx, nz) || 1;
      const oo = o + 0.62, q0 = ponto(a, rb, oo), q1 = ponto(b, rb, oo);
      const x = q0[0] + (q1[0] - q0[0]) * t + (rnd() - 0.5) * 0.18, z = q0[1] + (q1[1] - q0[1]) * t;   // (9.6.8) em cima do degrau, que é reto entre dois pontos da curva: pela curva, no canto de poucos pedaços, a torcida afundava no degrau de trás
      const emPe = T.emPe ? T.emPe(r, lado) : rnd() < 0.3;
      const time = PARTIDA && PARTIDA.neutro ? ((rnd() < 0.94) === (x > 0) ? 1 : 0) : T.time ? T.time(r, i, x, z, lado) : E.casa;   // (9.4.0) campo neutro: metade do estádio para cada torcida, atrás do gol do seu time
      if (E.porta && z < 0 && Math.abs(x) < 2 && -z < E.porta.z + E.porta.fundo) continue;   // (9.6.9) ninguém sentado em cima da porta do vestiário
      crowd.torcedor(x, y + (emPe ? 0.04 : 0.15), z - DZ_BANCO, -nx / nl, -nz / nl, time, emPe, (Math.atan2(z, x) / (Math.PI * 2) + 1) % 1);
      E.nTorcida++;
    }
  }
  // a face de baixo de um anel suspenso (do 1º degrau até o fundo), a fáscia da frente (com a faixa do escudo) e a parede do fundo
  function anelSuspenso(E, A, R, op) {
    op = op || {};
    const C = A.C, rb = C.rb, inc = (i) => !A.filtro || A.filtro(i, ladoDo(C, i));
    const yF = A.y0 - A.dy - (A.espessura || 0.45), hF = op.fascia != null ? op.fascia : 1.4, oT = R.oFim, yT = R.yTopo - (A.espessura || 0.45) - 0.3;
    for (let i = 0; i < C.N.length - 1; i++) {
      if (!inc(i)) continue;
      const a = C.N[i], b = C.N[i + 1];
      const p0 = ponto(a, rb, A.o0), p1 = ponto(b, rb, A.o0), q0 = ponto(a, rb, oT), q1 = ponto(b, rb, oT);
      const f0 = ponto(a, rb, A.o0 - 0.04), f1 = ponto(b, rb, A.o0 - 0.04);   // a fáscia 4 cm para a frente (não divide o plano com o degrau)
      // o forro de baixo (inclinado)
      face(E.Lr, [p0[0], yF - hF + 0.3, p0[1]], [p1[0], yF - hF + 0.3, p1[1]], [q1[0], yT, q1[1]], [q0[0], yT, q0[1]], [(p0[0] + q0[0]) / 2, yF + 10, (p0[1] + q0[1]) / 2], op.forro || 0x5a5e66);
      // a fáscia (a faixa da frente do anel): textura do escudo ou cor lisa
      const yA = yF - hF + 0.3, yB = yF + 0.3 + (op.parapeito || 0.9);
      const lado = [(p0[0] + p1[0]) / 2 - a.nx * 5, yA, (p0[1] + p1[1]) / 2 - a.nz * 5];
      if (op.tex && E.Lf) {
        const u0 = -a.s / op.periodo, u1 = -b.s / op.periodo;
        face(E.Lf, [f0[0], yA, f0[1]], [f1[0], yA, f1[1]], [f1[0], yB, f1[1]], [f0[0], yB, f0[1]], [lado[0] + a.nx * 10, yA, lado[2] + a.nz * 10], null, [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]);
      } else face(E.L, [f0[0], yA, f0[1]], [f1[0], yA, f1[1]], [f1[0], yB, f1[1]], [f0[0], yB, f0[1]], [lado[0] + a.nx * 10, yA, lado[2] + a.nz * 10], op.corFascia || 0x30343c);
      // a parede do fundo, até o alto (fecha o anel)
      if (op.fundo !== false) {
        const yTop = R.yTopo + (op.muro || 1.6);
        const r0 = ponto(a, rb, oT + 0.3), r1 = ponto(b, rb, oT + 0.3);
        hexa(E.L, [[q0[0], yT, q0[1]], [q1[0], yT, q1[1]], [q0[0], yTop, q0[1]], [q1[0], yTop, q1[1]], [r0[0], yT, r0[1]], [r1[0], yT, r1[1]], [r0[0], yTop, r0[1]], [r1[0], yTop, r1[1]]], op.corFundo || 0x4a4e56, ['y0', 'x0', 'x1']);
      }
    }
  }
  // um anel achatado qualquer (laje, cobertura, marquise): de oIn (altura yIn) até oOut (altura yOut), com espessura
  function laje(E, C, oIn, oOut, yIn, yOut, esp, cor, filtro, L) {
    const rb = C.rb; L = L || E.L;
    for (let i = 0; i < C.N.length - 1; i++) {
      if (filtro && !filtro(i, ladoDo(C, i))) continue;
      const a = C.N[i], b = C.N[i + 1], p0 = ponto(a, rb, oIn), p1 = ponto(b, rb, oIn), q0 = ponto(a, rb, oOut), q1 = ponto(b, rb, oOut);
      hexa(L, [[p0[0], yIn - esp, p0[1]], [p1[0], yIn - esp, p1[1]], [p0[0], yIn, p0[1]], [p1[0], yIn, p1[1]], [q0[0], yOut - esp, q0[1]], [q1[0], yOut - esp, q1[1]], [q0[0], yOut, q0[1]], [q1[0], yOut, q1[1]]], typeof cor === 'function' ? cor(i) : cor, ['x0', 'x1']);
    }
  }
  // cobertura: igual à laje, mas a face de baixo vai para o lote do forro (E.Lr, sem luz: não pega o verde do chão) com a cor baixo
  function teto(E, C, oIn, oOut, yIn, yOut, esp, cor, filtro, baixo) {
    const rb = C.rb;
    for (let i = 0; i < C.N.length - 1; i++) {
      if (filtro && !filtro(i, ladoDo(C, i))) continue;
      const a = C.N[i], b = C.N[i + 1], p0 = ponto(a, rb, oIn), p1 = ponto(b, rb, oIn), q0 = ponto(a, rb, oOut), q1 = ponto(b, rb, oOut);
      const P = [[p0[0], yIn - esp, p0[1]], [p1[0], yIn - esp, p1[1]], [p0[0], yIn, p0[1]], [p1[0], yIn, p1[1]], [q0[0], yOut - esp, q0[1]], [q1[0], yOut - esp, q1[1]], [q0[0], yOut, q0[1]], [q1[0], yOut, q1[1]]];
      hexa(E.L, P, typeof cor === 'function' ? cor(i) : cor, ['x0', 'x1', 'y0']);
      face(E.Lr, P[0], P[1], P[5], P[4], [P[0][0], yIn + 10, P[0][2]], typeof baixo === 'function' ? baixo(i) : baixo);
    }
  }
  // uma peça "radial" (costela, viga, coluna inclinada) no nó i: do (o0, y0) ao (o1, y1), largura w e altura h
  function radial(E, C, i, o0, y0, o1, y1, w, h, cor, L) {
    const n = C.N[i], rb = C.rb, p = ponto(n, rb, o0), q = ponto(n, rb, o1), tx = -n.nz * w / 2, tz = n.nx * w / 2;
    hexa(L || E.L, [[p[0] - tx, y0 - h, p[1] - tz], [p[0] + tx, y0 - h, p[1] + tz], [p[0] - tx, y0, p[1] - tz], [p[0] + tx, y0, p[1] + tz], [q[0] - tx, y1 - h, q[1] - tz], [q[0] + tx, y1 - h, q[1] + tz], [q[0] - tx, y1, q[1] - tz], [q[0] + tx, y1, q[1] + tz]], cor);
  }
  // uma viga reta entre dois pontos quaisquer (seção quadrada w), para as treliças e as diagonais
  function viga(L, p, q, w, cor) {
    const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz) || 1;
    // dois vetores perpendiculares à viga
    let ax = -dz, ay = 0, az = dx; let al = Math.hypot(ax, ay, az); if (al < 1e-6) { ax = 1; az = 0; al = 1; }
    ax = ax / al * w / 2; az = az / al * w / 2;
    const bx = (dy * az - dz * ay) / l, by = (dz * ax - dx * az) / l, bz = (dx * ay - dy * ax) / l;
    const P = [];
    for (let k = 0; k < 8; k++) {
      const e = k & 1 ? q : p, sa = k & 2 ? 1 : -1, sb = k & 4 ? 1 : -1;
      P.push([e[0] + ax * sa + bx * sb, e[1] + ay * sa + by * sb, e[2] + az * sa + bz * sb]);
    }
    hexa(L, P, cor);
  }
  const ponto3 = (n, rb, o, y) => { const p = ponto(n, rb, o); return [p[0], y, p[1]]; };
  // um ponto entre dois nós (t de 0 a 1) à distância o
  function pontoT(a, b, t, rb, o) {
    const nx = a.nx + (b.nx - a.nx) * t, nz = a.nz + (b.nz - a.nz) * t, nl = Math.hypot(nx, nz) || 1;
    return [a.cx + (b.cx - a.cx) * t + nx / nl * (rb + o), a.cz + (b.cz - a.cz) * t + nz / nl * (rb + o)];
  }
  // uma placa (pétala, painel) entre os nós a e b, de t0 a t1 na largura, de (o0, y0) a (o1, y1), com espessura
  function placa(L, C, a, b, t0, t1, o0, y0, o1, y1, esp, cor, w1, Lb, baixo) {
    const rb = C.rb, m = (t0 + t1) / 2, k = w1 == null ? 1 : w1, u0 = m + (t0 - m) * k, u1 = m + (t1 - m) * k;
    const p0 = pontoT(a, b, t0, rb, o0), p1 = pontoT(a, b, t1, rb, o0), q0 = pontoT(a, b, u0, rb, o1), q1 = pontoT(a, b, u1, rb, o1);
    const P = [[p0[0], y0 - esp, p0[1]], [p1[0], y0 - esp, p1[1]], [p0[0], y0, p0[1]], [p1[0], y0, p1[1]], [q0[0], y1 - esp, q0[1]], [q1[0], y1 - esp, q1[1]], [q0[0], y1, q0[1]], [q1[0], y1, q1[1]]];
    hexa(L, P, cor, Lb ? ['y0'] : null);
    if (Lb) face(Lb, P[0], P[1], P[5], P[4], [(P[2][0] + P[7][0]) / 2, (P[2][1] + P[7][1]) / 2 + 5, (P[2][2] + P[7][2]) / 2], baixo);
  }
  // luzes ao longo de um anel (a borda de dentro da cobertura), a cada passo metros
  function luzesNoAnel(E, C, o, y, passo, filtro, tam) {
    const rb = C.rb; let ac = passo / 2; tam = tam || [1.6, 0.35, 0.6];
    for (let i = 0; i < C.N.length - 1; i++) {
      const a = C.N[i], b = C.N[i + 1], len = b.s - a.s;
      if (filtro && !filtro(i, ladoDo(C, i))) { ac = passo / 2; continue; }
      while (ac < len) {
        const t = ac / len, nx = a.nx + (b.nx - a.nx) * t, nz = a.nz + (b.nz - a.nz) * t, nl = Math.hypot(nx, nz) || 1;
        const x = a.cx + (b.cx - a.cx) * t + nx / nl * (rb + o), z = a.cz + (b.cz - a.cz) * t + nz / nl * (rb + o);
        caixa(E.Lp, x, y, z, tam[0], tam[1], tam[2], 0xffffff, Math.atan2(nx / nl, nz / nl) + Math.PI / 2);
        ac += passo;
      }
      ac -= len;
    }
  }

  // ============================================================================================ TEXTURAS DO MANDANTE
  //   faixa: o escudo + o nome, repetido ao longo das fáscias · telão: o escudo grande com o nome e "BRASILEIRÃO A" · bandeira: listras + escudo
  const cabe = (g, txt, x, y, w, px) => { if (typeof textoQueCabe === 'function') return textoQueCabe(g, txt, x, y, w, px); g.font = 'bold ' + px + 'px Arial'; g.fillText(txt, x, y, w); return px; };   // (7.4.19)
  function canvas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; f(g, w, h); return c; }
  // as faixas de janela dos prédios da cidade: 16 andares de 16 px (a faixa embaixo de cada andar, o resto transparente), cada um
  //   com uma cor (vidro, luz acesa, apagada); cada prédio começa num andar sorteado da textura
  function texJanelas() {
    const t = pixelTexture(canvas(4, 256, (g) => {
      g.clearRect(0, 0, 4, 256);
      for (let k = 0; k < 16; k++) { const r = rnd(); g.fillStyle = r < 0.45 ? '#c6d2de' : r < 0.83 ? '#eed9a0' : '#6d7884'; g.fillRect(0, 256 - k * 16 - 5, 4, 5); }
    }));
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  function texFaixa(E) {
    const M = E.M, c1 = css(E.c1), c2 = css(E.c2), fundo = luma(E.c1) > 200 ? '#1c1c22' : c1;
    const cnv = canvas(256, 32, (g) => {
      g.fillStyle = fundo; g.fillRect(0, 0, 256, 32);
      g.fillStyle = c2; g.fillRect(0, 0, 256, 2); g.fillRect(0, 30, 256, 2);
      desenharEmblema(g, 6, 3, 26, 26, M.emblema);
      g.fillStyle = luma(fundo) > 150 ? '#14161c' : '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      cabe(g, String(M.nome || '').toUpperCase(), 144, 17, 200, 15);   // (7.4.19) nome grande: fonte menor (não espreme)
    });
    const t = pixelTexture(cnv); t.wrapS = THREE.RepeatWrapping; return t;
  }
  function texTelao(E, txt) {
    const M = E.M, c1 = css(E.c1), c2 = css(E.c2); if (typeof MundoGenero !== 'undefined' && MundoGenero.fem() && /^(BRASILEIRÃO|SÉRIE)/.test(txt || 'BRASILEIRÃO')) txt = 'BRASILEIRÃO FEMININO';   // (8.23.0)
    return pixelTexture(canvas(256, 128, (g) => {
      g.fillStyle = '#05070c'; g.fillRect(0, 0, 256, 128);
      const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, c1); gr.addColorStop(1, '#05070c'); g.fillStyle = gr; g.fillRect(4, 4, 248, 120);
      for (let y = 4; y < 124; y += 2) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(4, y, 248, 1); }   // as linhas do LED
      desenharEmblema(g, 14, 18, 88, 92, M.emblema);
      g.fillStyle = luma(E.c1) * 0.64 > 110 ? '#14161c' : '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';   // camisa branca ou clara: a sigla em preto (o fundo ali é a cor do time indo para o preto)
      cabe(g, String(M.sigla || M.nome || '').toUpperCase(), 180, 46, 140, 22);
      g.fillStyle = c2; g.fillRect(118, 62, 124, 3);
      g.fillStyle = '#ffffff'; g.font = 'bold 14px Arial'; g.fillText(txt || 'BRASILEIRÃO A', 180, 84, 140);
    }));
  }
  function texBandeira(E) {
    const M = E.M, c1 = css(E.c1), c2 = css(E.c2);
    return pixelTexture(canvas(96, 64, (g) => {
      for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? c2 : c1; g.fillRect(0, i * 64 / 6, 96, 64 / 6 + 1); }
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(28, 12, 40, 40);
      desenharEmblema(g, 30, 12, 36, 40, M.emblema);
    }));
  }
  // o escudo em pixels (para montar nas cadeiras): devolve f(u, v) -> cor ou null (transparente), u e v de 0 a 1
  function mapaEscudo(E, n) {
    const cnv = canvas(n, n, (g) => desenharEmblema(g, 0, 0, n, n, E.M.emblema));
    const d = cnv.getContext('2d').getImageData(0, 0, n, n).data;
    return (u, v) => {
      if (u < 0 || v < 0 || u >= 1 || v >= 1) return null;
      const x = Math.floor(u * n), y = Math.floor(v * n), k = (y * n + x) * 4;
      return d[k + 3] < 128 ? null : deRgb(d[k], d[k + 1], d[k + 2]);
    };
  }
  // letras em pixels (a sigla nas cadeiras)
  function mapaTexto(txt, w, h) {
    const cnv = canvas(w, h, (g) => { g.fillStyle = '#fff'; g.font = 'bold ' + Math.round(h * 0.95) + 'px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 1, w - 2); });
    const d = cnv.getContext('2d').getImageData(0, 0, w, h).data;
    return (u, v) => { if (u < 0 || v < 0 || u >= 1 || v >= 1) return false; const x = Math.floor(u * w), y = Math.floor(v * h); return d[(y * w + x) * 4 + 3] > 110; };
  }
  // telão: uma caixa escura com a tela na frente (virada para dir), sustentada ou pendurada
  function telao(E, x, y, z, w, h, ang, op) {
    op = op || {};
    caixa(E.L, x, y, z, w + 0.6, h + 0.6, 0.9, op.moldura || 0x1a1c22, ang);
    const ca = Math.cos(ang), sa = Math.sin(ang), fx = -sa * 0.46, fz = ca * 0.46;   // a frente (o +z local girado)
    const ex = ca * w / 2, ez = sa * w / 2;
    face(E.Lt, [x - ex + fx, y - h / 2, z - ez + fz], [x + ex + fx, y - h / 2, z + ez + fz], [x + ex + fx, y + h / 2, z + ez + fz], [x - ex + fx, y + h / 2, z - ez + fz], [x, y, z], null, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    if (op.pernas) for (const s of [-1, 1]) caixa(E.L, x + ca * s * w * 0.32, (y - h / 2) / 2, z + sa * s * w * 0.32, 0.5, y - h / 2, 0.5, 0x55595f);
    if (op.cabos) for (const s of [-1, 1]) caixa(E.L, x + ca * s * w * 0.4, y + h / 2 + op.cabos / 2, z + sa * s * w * 0.4, 0.08, op.cabos, 0.08, 0x2a2c30);
  }
  // bandeira pendurada (a frente virada para o campo): retângulo com a textura da bandeira
  function bandeirao(E, x, y, z, w, h, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang), ex = ca * w / 2, ez = sa * w / 2, fx = -sa * 0.05, fz = ca * 0.05;
    face(E.Lb, [x - ex + fx, y - h, z - ez + fz], [x + ex + fx, y - h, z + ez + fz], [x + ex + fx, y, z + ez + fz], [x - ex + fx, y, z - ez + fz], [x - sa * 0.05 - fx * 10, y, z - fz * 10], null, [[0, 0], [1, 0], [1, 1], [0, 1]]);
  }
  // árvore de bloco e palmeira (os arredores)
  function arvore(L, x, z, h, s, cor) {
    L.gt = 1;                                                          // (8.1.11) árvore
    caixa(L, x, h / 2, z, 0.5 * s, h, 0.5 * s, 0x6b4a2a);
    caixa(L, x, h + 1.1 * s, z, 3 * s, 2.4 * s, 3 * s, cor || 0x3f7a35);
    caixa(L, x + 0.4 * s, h + 2.4 * s, z - 0.3 * s, 2 * s, 1.4 * s, 2 * s, tom(cor || 0x3f7a35, 1.12));
    L.gt = 0;
  }
  function palmeira(L, x, z, h) {
    L.gt = 1;
    for (let i = 0; i < 6; i++) { const w = i % 2 ? 0.42 : 0.47; caixa(L, x + Math.sin(i * 0.7) * 0.15, (i + 0.5) * h / 6, z, w, h / 6 + 0.05, w, i % 2 ? 0x7a5a36 : 0x6b4e2e); }   // gomos alternando a grossura (as faces não se encontram no mesmo plano)
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; caixa(L, x + Math.cos(a) * 1.4, h + 0.1 - 0.35 + k * 0.03, z + Math.sin(a) * 1.4, 3.2, 0.25, 0.9, k % 2 ? 0x2f7a35 : 0x3a8a3c, -a); }
    L.gt = 0;
  }

  // ============================================================================================ CONTEXTO DA PARTIDA
  function contexto(P) {
    const casa = P.mandante, M = P.timesObj[casa], V = P.timesObj[1 - casa];
    const U = M.uniforme || P.uniformes[casa] || {}, emb = M.emblema || {};
    const c1 = num(U.camisa || emb.cor1 || '#2a4a8a');
    let c2 = [U.listra, U.calcao, emb.cor2, U.gola, '#f2f2ee', '#1c1c1f'].map(num).find((c) => dist(c, c1) > 90);
    if (c2 == null) c2 = luma(c1) > 128 ? 0x1c1c1f : 0xf2f2ee;
    const popM = typeof M.popularidade === 'number' ? M.popularidade : 0.6, popV = typeof V.popularidade === 'number' ? V.popularidade : 0.5;
    const ocup = Math.max(0.15, Math.min(0.97, typeof M.torcidaA === 'number' ? M.torcidaA : 0.32 + 0.6 * popM + 0.08 * popV));
    semente = (typeof sementeDe === 'function' ? sementeDe(String(M.nome || 'casa') + '|' + (P.campo.modelo || '')) : 12345) || 1;
    return { P, casa, M, V, c1, c2, popM, popV, ocup, nTorcida: 0, HL: HALF_L, HW: HALF_W };
  }
  // quem torce para quem: a casa em quase tudo; a visitante num setor só (o "canto" dela) e um pouco espalhada
  function timePadrao(E, setorFora) {
    return (r, i, x, z, lado) => {
      if (setorFora && setorFora(r, i, x, z, lado)) return rnd() < 0.92 ? 1 - E.casa : E.casa;
      return rnd() < 0.96 ? E.casa : 1 - E.casa;
    };
  }

  // a pegada do estádio: a metade do retângulo que tudo o que já foi montado ocupa (+ folga). Os modelos com paisagem própria
  // (lago, rio, mata) chamam antes de montá-la; os outros, o construir chama no fim.
  function medir(E, folga) {
    let ax = E.HL + 20, az = E.HW + 20; const p = E.L.pos;
    for (let i = 0; i < p.length; i += 3) { const x = Math.abs(p[i]), z = Math.abs(p[i + 2]); if (x > ax) ax = x; if (z > az) az = z; }
    return [Math.ceil(ax + (folga == null ? 4 : folga)), Math.ceil(az + (folga == null ? 4 : folga))];
  }

  // ============================================================================================ OS MODELOS
  const MODELOS = {};
  const NOMES = {};

  // ------------------------------------------------------------------------------------------ 1. ANEL (Maracanã)
  //   O bowl oval de dois anéis colados (o de baixo baixinho, o de cima alto), a cobertura branca em anel por cima de tudo com
  //   as costelas por baixo e a fileira de luzes na borda, os dois telões pendurados nas cabeceiras e o fosso cinza-azulado.
  NOMES.anel = 'Estádio do Anel';
  MODELOS.anel = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 12, HW + 11, 34, { nArc: 12, passo: 4 });
    // as cadeiras "confete": as cores do time em manchas, com um pouco de branco
    const cor3 = mistura(E.c1, 0xffffff, 0.55);
    const confete = (r, i, info) => {
      const v = hash(Math.floor(info.s / 9), Math.floor(r / 4), 7) * 0.6 + hash(i, r, 3) * 0.4;
      return v < 0.5 ? E.c1 : v < 0.72 ? E.c2 : v < 0.86 ? cor3 : tom(E.c1, 0.78);
    };
    const fora = (r, i, x, z) => x > HL + 8 && z < -10 && r > 4;           // a visitante: o canto da cabeceira da direita
    const tc = { ocup: E.ocup, emPe: (r, lado) => (lado === 'x-' ? rnd() < 0.75 : rnd() < 0.22), time: timePadrao(E, fora) };
    // anel de baixo (16 fileiras, pouco inclinado)
    const A1 = { C, o0: 0, n: 16, y0: 1.3, dy: 0.46, dz: 0.95, chao: true, concreto: (r) => (r % 2 ? 0xa7aaae : 0x9ea1a6), assento: confete, torcida: tc, escadas: 6, corEscada: 0xe2ddcc };
    const R1 = arquibancada(E, A1);
    // a mureta da frente com a faixa do escudo
    muretaFaixa(E, C, -0.15, 1.25, 26);
    // a "praça" entre os anéis (o corredor com as bocas de saída)
    const oP = R1.oFim, yP = R1.yTopo + 0.2;
    laje(E, C, oP, oP + 3, yP, yP, 0.3, 0x8b8e93);
    // anel de cima (24 fileiras, mais inclinado), suspenso, com a fáscia branca e o escudo
    const A2 = { C, o0: oP + 3, n: 24, y0: yP + 4.6, dy: 0.64, dz: 0.92, concreto: (r) => (r % 2 ? 0xb3b6ba : 0xaaadb2), assento: confete, torcida: tc, escadas: 6, corEscada: 0xe2ddcc };
    const R2 = arquibancada(E, A2);
    anelSuspenso(E, A2, R2, { tex: true, periodo: 30, fascia: 1.5, parapeito: 0.6, forro: 0x6c7076, corFundo: 0x55585e, muro: 6.6 });
    // o vão entre os anéis: a parede de trás da praça (inteira) com as bocas escuras de saída
    for (let i = 0; i < C.N.length - 1; i++) {
      const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, oP + 2.95), q = ponto(b, C.rb, oP + 2.95);
      face(E.L, [p[0], yP, p[1]], [q[0], yP, q[1]], [q[0], A2.y0 - A2.dy - 0.45 - 1.2, q[1]], [p[0], A2.y0 - A2.dy - 0.45 - 1.2, p[1]], [p[0] * 2, yP + 2, p[1] * 2], 0x6e7176);
      if (i % 3) continue;
      const m = ponto({ cx: (a.cx + b.cx) / 2, cz: (a.cz + b.cz) / 2, nx: (a.nx + b.nx) / 2, nz: (a.nz + b.nz) / 2 }, C.rb, oP + 2.9);
      caixa(E.L, m[0], yP + 1.2, m[1], 2.2, 2.2, 0.2, 0x1e2024, Math.atan2(a.nx, a.nz) + Math.PI / 2);
    }
    // os bandeirões da torcida organizada pendurados na fáscia, atrás do gol da esquerda
    for (const z of [-16, -5, 6, 17]) bandeirao(E, -(HL + 12 + oP + 3 + 0.4), A2.y0 - A2.dy - 0.6, z, 7, 4.6, -Math.PI / 2);
    // a cobertura em anel: membrana branca do fundo do anel de cima até em cima do anel de baixo, com as costelas por baixo
    const oT0 = 6, oT1 = R2.oFim + 3, yT0 = R2.yTopo + 9.5, yT1 = R2.yTopo + 6.5;
    teto(E, C, oT0, oT1, yT0, yT1, 0.4, (i) => (i % 2 ? 0xeef0f2 : 0xe2e5e8), null, (i) => (i % 2 ? 0x9a9fa6 : 0x8f949b));
    laje(E, C, oT0 - 0.4, oT0 + 0.8, yT0 + 0.15, yT0 + 0.15, 0.9, 0xc7cbd0);           // o anel de compressão da borda de dentro
    for (let i = 0; i < C.N.length - 1; i += 2) {
      radial(E, C, i, oT0, yT0 - 0.4, oT1, yT1 - 0.4, 0.35, 1.0, 0x8a8f96);              // costela por baixo
      if (i % 4 === 0) radial(E, C, i, R2.oFim + 0.3, R2.yTopo + 2.2, R2.oFim + 0.6, yT1 - 0.8, 0.6, R2.yTopo + 2.2 - (yT1 - 0.8) + 0.4, 0x9a9ea4);   // coluna do fundo
    }
    luzesNoAnel(E, C, oT0 + 0.6, yT0 - 1.15, 4.5);
    // os telões pendurados embaixo da cobertura, nas cabeceiras
    for (const s of [-1, 1]) telao(E, s * (HL + 23), yT0 - 5.2, 0, 15, 7.5, s > 0 ? Math.PI / 2 : -Math.PI / 2, { cabos: 3.5 });
    // o fosso cinza-azulado entre o campo e o anel de baixo
    E.chaoCor = 0x5d6a74;
    // por fora: o anel de colunas de concreto (aparece de cima)
    for (let i = 0; i < C.N.length - 1; i += 2) radial(E, C, i, R2.oFim + 3.2, 0.2, R2.oFim + 6, yT1 - 2, 0.9, 1.2, 0xb8bbc0);
  };
  // a "pele" de fora do estádio: uma parede em volta do anel inteiro, do chão até a altura h (cor por pedaço)
  function pele(E, C, o, y0, y1, cor, filtro) {
    for (let i = 0; i < C.N.length - 1; i++) {
      if (filtro && !filtro(i, ladoDo(C, i))) continue;
      const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, o), q = ponto(b, C.rb, o);
      face(E.L, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], [p[0] - a.nx * 5, y0 + 1, p[1] - a.nz * 5], typeof cor === 'function' ? cor(i) : cor);
    }
  }
  // mureta da frente de um anel no chão: concreto + a faixa do escudo
  function muretaFaixa(E, C, o, h, periodo, filtro) {
    for (let i = 0; i < C.N.length - 1; i++) {
      if (filtro && !filtro(i, ladoDo(C, i))) continue;
      const a = C.N[i], b = C.N[i + 1], p0 = ponto(a, C.rb, o), p1 = ponto(b, C.rb, o), q0 = ponto(a, C.rb, o + 0.3), q1 = ponto(b, C.rb, o + 0.3);
      const hm = h + 0.03;                                                  // 3 cm acima do 1º degrau (o topo não divide o plano com ele)
      hexa(E.L, [[p0[0], 0, p0[1]], [p1[0], 0, p1[1]], [p0[0], hm, p0[1]], [p1[0], hm, p1[1]], [q0[0], 0, q0[1]], [q1[0], 0, q1[1]], [q0[0], hm, q0[1]], [q1[0], hm, q1[1]]], 0x2a2d33, ['y0', 'x0', 'x1', 'z0']);
      const u0 = -a.s / periodo, u1 = -b.s / periodo;
      const f0 = ponto(a, C.rb, o - 0.02), f1 = ponto(b, C.rb, o - 0.02);
      face(E.Lf, [f0[0], 0.05, f0[1]], [f1[0], 0.05, f1[1]], [f1[0], h - 0.05, f1[1]], [f0[0], h - 0.05, f0[1]], [f0[0] + a.nx * 3, 0.5, f0[1] + a.nz * 3], null, [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]);
    }
  }

  // ------------------------------------------------------------------------------------------ 2. CALDEIRÃO (Nubank Parque)
  //   Retangular e colado no campo, os cantos quase em quina, dois anéis bem em pé com a faixa de camarotes de vidro entre eles,
  //   o teto escuro chegando quase na linha do campo com a treliça branca por baixo, o escudo montado nas cadeiras da cabeceira
  //   da direita e os telões nas cabeceiras.
  NOMES.caldeirao = 'Arena Caldeirão';
  MODELOS.caldeirao = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 8.6, HW + 9.2, 5, { nArc: 5, passo: 4, passoLado: { 'x+': 1.0 } });
    const esc = mapaEscudo(E, 28), escuro = tom(E.c1, 0.72), claro = tom(E.c1, 1.12);
    const liso = (r) => (r % 2 ? E.c1 : escuro);
    const fora = (r, i, x, z) => x < -(HL + 6) && z > 12;                  // a visitante: o canto de cima da cabeceira da esquerda
    const fundoMosaico = luma(E.c2) > 170 ? E.c2 : mistura(E.c2, 0xffffff, 0.55);
    const tc = { ocup: (r, i, lado) => (lado === 'x+' ? E.ocup * 0.45 : E.ocup), emPe: (r, lado) => (lado === 'x-' ? rnd() < 0.85 : rnd() < 0.2), time: timePadrao(E, fora) };
    const A1 = { C, o0: 0, n: 14, y0: 1.25, dy: 0.62, dz: 0.86, chao: true, concreto: (r) => (r % 2 ? 0x5b5f66 : 0x555960), assento: (r) => liso(r), torcida: tc, escadas: 7, corEscada: 0xd9d4c4 };
    const R1 = arquibancada(E, A1);
    muretaFaixa(E, C, -0.15, 1.3, 24);
    // a faixa dos camarotes (vidro escuro, montantes brancos) nas laterais; nas cabeceiras, a parede com as bocas
    const oC = R1.oFim, yC0 = R1.yTopo + 0.4, yC1 = yC0 + 3.6;
    laje(E, C, oC, oC + 2.2, yC0, yC0, 0.35, 0x7d8188);
    for (let i = 0; i < C.N.length - 1; i++) {
      const lado = ladoDo(C, i), a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, oC + 2.2), q = ponto(b, C.rb, oC + 2.2);
      if (lado === 'z+' || lado === 'z-') {
        face(E.L, [p[0], yC0, p[1]], [q[0], yC0, q[1]], [q[0], yC1, q[1]], [p[0], yC1, p[1]], [p[0] * 1.2, yC0 + 2, p[1] * 1.2], 0x1d3550);
        caixa(E.L, p[0], (yC0 + yC1) / 2, p[1] - Math.sign(p[1]) * 0.05, 0.18, yC1 - yC0, 0.12, 0xe8eaec);
        caixa(E.L, (p[0] + q[0]) / 2, yC0 + 1.05, (p[1] + q[1]) / 2 - Math.sign(p[1]) * 0.05, Math.abs(q[0] - p[0]) + 0.1, 0.1, 0.12, 0xc9ccd0);
      } else face(E.L, [p[0], yC0, p[1]], [q[0], yC0, q[1]], [q[0], yC1, q[1]], [p[0], yC1, p[1]], [p[0] * 1.2, yC0 + 2, p[1] * 1.2], 0x3d4148);
    }
    // o anel de cima, bem em pé; na cabeceira da direita o escudo montado nas cadeiras
    const n2 = 18;
    const A2 = { C, o0: oC + 2.2, n: n2, y0: yC1 + 1.3, dy: 0.8, dz: 0.86, concreto: (r) => (r % 2 ? 0x62666d : 0x5b5f66), espessura: 0.5,
      assento: (r, i, info) => {
        if (info.lado === 'x+') {
          const lq = 18, u = (-info.z + lq / 2) / lq, v = 1 - (r + 0.5) / n2;   // um quadrado de 18 m no meio da cabeceira
          if (u < -0.06 || u > 1.06) return liso(r);
          const k = esc(u, v);
          return k != null ? k : fundoMosaico;
        }
        return r === 0 || r === n2 - 1 ? claro : liso(r);
      }, torcida: tc, escadas: 7, corEscada: 0xd9d4c4 };
    const R2 = arquibancada(E, A2);
    anelSuspenso(E, A2, R2, { tex: true, periodo: 26, fascia: 1.3, parapeito: 0.7, forro: 0x4d5158, corFundo: 0x3a3e45, muro: 7.2 });
    // o teto escuro, chegando quase na linha do campo, com a treliça branca embaixo (vigas radiais + dois anéis)
    const oT0 = 1.5, oT1 = R2.oFim + 1.2, yT = R2.yTopo + 7.4;
    teto(E, C, oT0, oT1, yT + 0.8, yT, 0.35, 0x26282d, null, 0x2c2f35);
    laje(E, C, oT0 - 0.3, oT0 + 0.5, yT + 0.6, yT + 0.6, 1.1, 0x32353b);               // a borda (com as luzes)
    for (let i = 0; i < C.N.length - 1; i += 1) {
      const lado = ladoDo(C, i); if (lado === 'x+' && i % 3) continue;
      radial(E, C, i, oT0 + 0.4, yT + 0.4, oT1, yT - 0.35, 0.22, 1.6, 0xeceef0);
    }
    for (const o of [oT0 + 6, oT0 + 13, oT0 + 20]) laje(E, C, o, o + 0.3, yT + 0.8 - 0.8 * (o - oT0) / (oT1 - oT0) - 0.35, yT + 0.8 - 0.8 * (o + 0.3 - oT0) / (oT1 - oT0) - 0.35, 0.5, 0xdfe2e5);
    luzesNoAnel(E, C, oT0 + 0.2, yT - 0.15, 3.2);
    // os telões das cabeceiras pendurados no teto
    for (const s of [-1, 1]) telao(E, s * (HL + 15), yT - 4.6, 0, 13, 6.5, s > 0 ? Math.PI / 2 : -Math.PI / 2, { cabos: 3 });
    // por fora: a fachada de lâminas brancas (aparece de cima)
    pele(E, C, oT1 + 0.2, 0, yT + 0.5, (i) => (i % 2 ? 0xe9ebed : 0xdcdfe2));
    for (let i = 0; i < C.N.length - 1; i++) radial(E, C, i, oT1 + 0.5, yT + 0.6, oT1 + 1.1, 0.6, 0.25, 0.6, 0xf6f7f8);
    E.chaoCor = 0x24502a;
  };

  // ------------------------------------------------------------------------------------------ 3. FACHADA (Neo Química Arena)
  //   Quatro arquibancadas soltas, com os cantos abertos. A oeste (a dos bancos) é a mais alta, com o prédio de vidro atrás e a
  //   cobertura grande de treliça; a leste tem o telão gigante na fachada de fora (aparece de cima); as cabeceiras são um anel só,
  //   bem em pé e sem cobertura — a da esquerda é a da organizada (em pé, com os bandeirões) e a da direita tem o telão em cima.
  NOMES.fachada = 'Arena da Fachada';
  MODELOS.fachada = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 9.5, HW + 9.5, 1, { nArc: 2, passo: 4 });
    const so = (...l) => (i, lado) => l.includes(lado);
    const grafite = 0x2b2e34, branco = 0xe9eaec;
    const fora = (r, i, x, z, lado) => lado === 'x+' && z > 8;           // visitante: o canto da cabeceira da direita
    const tc = (emPe) => ({ ocup: E.ocup, emPe: () => rnd() < emPe, time: timePadrao(E, fora) });
    // as laterais: anel de baixo (cor do time) e anel de cima (grafite com pontos brancos)
    const lat = so('z+', 'z-');
    const A1 = { C, o0: 0, n: 15, y0: 1.3, dy: 0.58, dz: 0.88, chao: true, filtro: lat, concreto: (r) => (r % 2 ? 0x6a6d73 : 0x63666c), assento: (r) => (r % 2 ? E.c1 : tom(E.c1, 0.85)), torcida: tc(0.2), escadas: 6, corEscada: 0xd0ccbe };
    const R1 = arquibancada(E, A1);
    muretaFaixa(E, C, -0.15, 1.25, 24, lat);
    // oeste (z-) mais alta que a leste (z+)
    const anelCima = (lado, n, y0) => {
      const A2 = { C, o0: R1.oFim + 1.8, n, y0, dy: 0.74, dz: 0.88, filtro: so(lado), concreto: (r) => (r % 2 ? 0x6d7076 : 0x66696f), espessura: 0.5,
        assento: (r, i, info) => (hash(Math.floor(info.s / 2.5), r, 11) < 0.12 ? branco : grafite), torcida: tc(0.15), escadas: 6, corEscada: 0xd0ccbe };
      const R2 = arquibancada(E, A2);
      laje(E, C, R1.oFim, R1.oFim + 1.8, R1.yTopo + 0.3, R1.yTopo + 0.3, 0.3, 0x7b7e84, so(lado));
      anelSuspenso(E, A2, R2, { tex: true, periodo: 24, fascia: 1.6, parapeito: 0.7, forro: 0x50545b, corFundo: 0x3b3f46, muro: lado === 'z-' ? 11 : 7.5 });
      return R2;
    };
    const RO = anelCima('z-', 22, R1.yTopo + 8.4), RL = anelCima('z+', 15, R1.yTopo + 4.6);
    // na oeste, entre os anéis: os dois andares de camarotes de vidro
    for (let i = 0; i < C.N.length - 1; i++) {
      if (ladoDo(C, i) !== 'z-') continue;
      const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, R1.oFim + 1.8), q = ponto(b, C.rb, R1.oFim + 1.8), y0 = R1.yTopo + 0.3;
      face(E.L, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y0 + 6.2, q[1]], [p[0], y0 + 6.2, p[1]], [p[0], y0 + 2, p[1] - 5], 0x1f3a56);
      caixa(E.L, (p[0] + q[0]) / 2, y0 + 3.1, p[1] + 0.06, Math.abs(q[0] - p[0]) + 0.05, 0.25, 0.15, 0xd8dbdf);
      caixa(E.L, p[0], y0 + 3.1, p[1] + 0.06, 0.18, 6.2, 0.14, 0xd8dbdf);
    }
    // as coberturas das laterais (a oeste maior, com a treliça branca grande)
    const yO = RO.yTopo + 10.5, yL = RL.yTopo + 7;
    teto(E, C, 4, RO.oFim + 9, yO + 1.2, yO, 0.45, 0x30333a, so('z-'), 0x3a3e45);
    teto(E, C, 6, RL.oFim + 1, yL + 0.8, yL, 0.4, 0x30333a, so('z+'), 0x3a3e45);
    for (let i = 0; i < C.N.length - 1; i++) {
      const lado = ladoDo(C, i); if (lado !== 'z-' && lado !== 'z+') continue;
      if (lado === 'z-') { radial(E, C, i, 4.2, yO + 0.9, RO.oFim + 9, yO - 0.4, 0.3, 2.6, 0xeceef0); radial(E, C, i, RO.oFim + 0.5, yO - 2.2, RO.oFim + 0.9, RO.yTopo - 3, 0.7, 2, 0x9ca0a6); }
      else radial(E, C, i, 6.2, yL + 0.5, RL.oFim + 1, yL - 0.4, 0.25, 1.6, 0xe2e5e8);
    }
    luzesNoAnel(E, C, 4.4, yO + 0.4, 3.4, so('z-')); luzesNoAnel(E, C, 6.4, yL + 0.1, 3.4, so('z+'));
    // o prédio de vidro atrás da oeste (andares marcados) e o telão gigante na fachada de fora da leste
    const zO = -(HW + 9.5 + RO.oFim + 9), lw = 2 * HL + 6;
    caixa(E.L, 0, (yO + 1.5) / 2, zO + 2.185, lw, yO + 1.5, 4.43, { todo: 0x2f4a62, y1: 0x30333a }, 0, ['y0']);   // 3 cm atrás da borda da cobertura
    for (let y = 4; y < yO; y += 4) caixa(E.Lp, 0, y, zO - 0.05, lw + 0.1, 0.25, 0.2, 0x9fb2c2);
    for (let x = -lw / 2; x <= lw / 2; x += 6) caixa(E.L, x, (yO + 1.5) / 2, zO - 0.08, 0.25, yO + 1.5, 0.2, 0x8597a8);
    const zL = HW + 9.5 + RL.oFim + 0.6;
    caixa(E.L, 0, (yL + 0.5) / 2, zL + 0.8, lw, yL + 0.5, 1.6, 0x2a2c31, 0, ['y0']);
    face(E.Lt, [-lw * 0.42, 3, zL + 1.62], [lw * 0.42, 3, zL + 1.62], [lw * 0.42, yL - 1.5, zL + 1.62], [-lw * 0.42, yL - 1.5, zL + 1.62], [0, 10, 0], null, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    // as cabeceiras: um anel só, bem em pé, sem cobertura
    const cab = so('x+', 'x-');
    const A3 = { C, o0: 0, n: 26, y0: 1.3, dy: 0.66, dz: 0.82, chao: true, filtro: cab, concreto: (r) => (r % 2 ? 0x6a6d73 : 0x62656b),
      assento: (r, i, info) => (info.lado === 'x-' ? (r % 4 < 2 ? E.c1 : E.c2) : (r % 2 ? E.c1 : tom(E.c1, 0.85))),
      torcida: { ocup: (r, i, lado) => (lado === 'x-' ? Math.min(0.98, E.ocup * 1.1) : E.ocup), emPe: (r, lado) => (lado === 'x-' ? rnd() < 0.9 : rnd() < 0.25), time: timePadrao(E, fora) }, escadas: 5, corEscada: 0xd0ccbe };
    const R3 = arquibancada(E, A3);
    muretaFaixa(E, C, -0.15, 1.25, 24, cab);
    for (let i = 0; i < C.N.length - 1; i++) {                          // o muro de trás das cabeceiras (com a faixa)
      const lado = ladoDo(C, i); if (lado !== 'x+' && lado !== 'x-') continue;
      const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, R3.oFim), q = ponto(b, C.rb, R3.oFim), r0 = ponto(a, C.rb, R3.oFim + 0.4), r1 = ponto(b, C.rb, R3.oFim + 0.4), yt = R3.yTopo + 1.4;
      hexa(E.L, [[p[0], 0, p[1]], [q[0], 0, q[1]], [p[0], yt, p[1]], [q[0], yt, q[1]], [r0[0], 0, r0[1]], [r1[0], 0, r1[1]], [r0[0], yt, r0[1]], [r1[0], yt, r1[1]]], 0x4a4e55, ['y0']);
    }
    const xC = HL + 9.5 + R3.oFim;
    telao(E, xC + 1.5, R3.yTopo + 7.5, 0, 16, 7, Math.PI / 2, { pernas: true });
    for (const z of [-20, -9, 2, 13]) bandeirao(E, -(HL + 9.5 - 0.35), 1.2 + 4.2, z + 3.5, 7, 4, -Math.PI / 2);
    // os cantos abertos: refletores em torre (pelos cantos aparece a cidade do entorno)
    const B = E.L;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * (HL + 16), z = sz * (HW + 16), H = 34;
      caixa(B, x, H / 2, z, 0.8, H, 0.8, 0x595e66);
      caixa(B, x, H + 1, z, 4.5, 2.2, 0.8, 0x3a3f46, Math.atan2(-z, -x) + Math.PI / 2);
      caixa(E.Lp, x - sx * 0.3, H + 1, z - sz * 0.3, 4, 1.8, 0.5, 0xffffff, Math.atan2(-z, -x) + Math.PI / 2);
    }
    E.chaoCor = 0x26532c;
  };

  // ------------------------------------------------------------------------------------------ 4. LISTRAS (Arena MRV)
  //   Os quatro lados fechados com os cantos redondos e as cadeiras LISTRADAS nas duas cores do time (a "zebra"). A cabeceira da
  //   esquerda é um paredão de um anel só, altíssimo (a da massa); nas laterais e na outra cabeceira, dois anéis. A cobertura é
  //   translúcida (clara), com a viga grossa escura na borda, as tesouras aparentes e os dois telões nos cantos, de esguelha.
  NOMES.listras = 'Arena das Listras';
  MODELOS.listras = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 9.5, HW + 9.5, 13, { nArc: 8, passo: 2.4 });
    const zebra = (r, i, info) => (Math.floor(info.s / 2.4) % 2 ? E.c1 : E.c2);
    const fora = (r, i, x, z) => x > HL + 4 && z > 14;
    const massa = (i, lado) => lado === 'x-';
    const resto = (i, lado) => lado !== 'x-';
    const tc = { ocup: (r, i, lado) => (lado === 'x-' ? Math.min(0.98, E.ocup * 1.12) : E.ocup), emPe: (r, lado) => (lado === 'x-' ? rnd() < 0.92 : rnd() < 0.22), time: timePadrao(E, fora) };
    const concreto = (r) => (r % 2 ? 0x707379 : 0x696c72);
    // a altura da cobertura (sai das contas dos anéis: 16 + 19 fileiras nas laterais; 36 na massa)
    const yT = Math.max(1.3 + 15 * 0.6 + 4.4 + 18 * 0.76, 1.3 + 35 * 0.7) + 6.5;
    // o paredão da massa (36 fileiras, um anel só)
    const RM = arquibancada(E, { C, o0: 0, n: 36, y0: 1.3, dy: 0.7, dz: 0.82, chao: true, filtro: massa, concreto, assento: zebra, torcida: tc, escadas: 5, corEscada: 0xdedad0 });
    // o resto: dois anéis
    const R1 = arquibancada(E, { C, o0: 0, n: 16, y0: 1.3, dy: 0.6, dz: 0.86, chao: true, filtro: resto, concreto, assento: zebra, torcida: tc, escadas: 5, corEscada: 0xdedad0 });
    muretaFaixa(E, C, -0.15, 1.25, 24);
    laje(E, C, R1.oFim, R1.oFim + 2, R1.yTopo + 0.3, R1.yTopo + 0.3, 0.3, 0x7e8187, resto);
    const A2 = { C, o0: R1.oFim + 2, n: 19, y0: R1.yTopo + 4.4, dy: 0.76, dz: 0.86, filtro: resto, concreto, espessura: 0.5, assento: zebra, torcida: tc, escadas: 5, corEscada: 0xdedad0 };
    const R2 = arquibancada(E, A2);
    anelSuspenso(E, A2, R2, { tex: true, periodo: 24, fascia: 1.4, parapeito: 0.7, forro: 0x54585f, corFundo: 0x3f434a, muro: 7.5 });
    // a cobertura translúcida: placas claras alternadas, a viga escura na borda e as tesouras por cima
    const oT1 = Math.max(R2.oFim, RM.oFim) + 1;
    // a parede de trás do vão entre os anéis
    for (let i = 0; i < C.N.length - 1; i++) {
      if (!resto(i, ladoDo(C, i))) continue;
      const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, R1.oFim + 1.95), q = ponto(b, C.rb, R1.oFim + 1.95);
      face(E.L, [p[0], R1.yTopo + 0.3, p[1]], [q[0], R1.yTopo + 0.3, q[1]], [q[0], A2.y0 - A2.dy - 1.8, q[1]], [p[0], A2.y0 - A2.dy - 1.8, p[1]], [p[0] * 2, R1.yTopo + 2, p[1] * 2], 0x2c2f35);
    }
    // o muro de trás da massa
    for (let i = 0; i < C.N.length - 1; i++) {
      if (!massa(i, ladoDo(C, i))) continue;
      const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, RM.oFim), q = ponto(b, C.rb, RM.oFim);
      face(E.L, [p[0], RM.yTopo, p[1]], [q[0], RM.yTopo, q[1]], [q[0], yT + 0.7, q[1]], [p[0], yT + 0.7, p[1]], [p[0] * 2, RM.yTopo, p[1] * 2], 0x3f434a);
    }
    teto(E, C, 5, oT1, yT + 0.6, yT, 0.25, (i) => (i % 2 ? 0xd9e1e4 : 0xcbd4d8), null, (i) => (i % 2 ? 0xaab5ba : 0x9eaab0));
    laje(E, C, 4.4, 5.8, yT + 0.8, yT + 0.8, 2.4, 0x23262b);
    for (let i = 0; i < C.N.length - 1; i += 2) {
      radial(E, C, i, 5, yT + 2.4, oT1 - 0.03, yT + 1.4, 0.3, 0.4, 0x2a2d32);      // a tesoura (banzo de cima)
      radial(E, C, i, 5, yT + 0.55, oT1 - 0.03, yT - 0.05, 0.3, 0.3, 0x2a2d32);          // o banzo de baixo, encostado por baixo das placas
      for (let k = 1; k < 5; k++) { const o = 5 + (oT1 - 5) * k / 5, yy = yT + 0.6 - 0.6 * k / 5; radial(E, C, i, o, yy + 1.7 - 1 * k / 5, o + 0.2, yy + 0.1, 0.18, 0.18, 0x2a2d32); }
    }
    luzesNoAnel(E, C, 4.5, yT - 0.65, 3);
    // os telões nos cantos, de esguelha
    for (const [sx, sz] of [[1, 1], [-1, -1]]) { const x = sx * (HL + 9.5 - 13 + Math.cos(Math.PI / 4) * 27), z = sz * (HW + 9.5 - 13 + Math.sin(Math.PI / 4) * 27); telao(E, x, yT - 4.6, z, 12, 6, Math.atan2(sz, sx) + Math.PI / 2 * (sx > 0 ? 1 : 1), { cabos: 3 }); }
    // por fora: listras pretas e brancas na pele do estádio
    pele(E, C, oT1 + 0.3, 0, yT + 0.4, (i) => (Math.floor(C.N[i].s / 6) % 2 ? 0x1f2125 : 0xe6e7e9));
    E.chaoCor = 0x25502b;
  };

  // ------------------------------------------------------------------------------------------ 5. FLORESTA (Arena da Amazônia)
  //   O bowl quase redondo de dois anéis, com as cadeiras em degradê (as cores do time indo de uma para a outra, como o pôr do sol),
  //   a cobertura branca com as diagonais cruzadas por baixo (a trama do cesto) e, por fora, a treliça branca de diagonais que desce
  //   da cobertura até o chão. Em volta, palmeiras e a mata.
  NOMES.floresta = 'Arena da Floresta';
  MODELOS.floresta = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 11, HW + 11, 40, { nArc: 14, passo: 4 });
    const quente = mistura(E.c1, 0xf2a83a, 0.35);
    const degrade = (n0, n) => (r, i, info) => {
      const t = (n0 + r) / n + (hash(Math.floor(info.s / 3), r, 5) - 0.5) * 0.18;
      return t < 0.33 ? E.c1 : t < 0.5 ? mistura(E.c1, quente, 0.6) : t < 0.66 ? quente : t < 0.82 ? mistura(quente, E.c2, 0.5) : E.c2;
    };
    const fora = (r, i, x, z) => x < -(HL + 6) && z < -14;
    const tc = { ocup: E.ocup, emPe: (r, lado) => (lado === 'x+' ? rnd() < 0.8 : rnd() < 0.22), time: timePadrao(E, fora) };
    const concreto = (r) => (r % 2 ? 0xb9bcbf : 0xb1b4b8);
    const N1 = 17, N2 = 21, NT = N1 + N2;
    const R1 = arquibancada(E, { C, o0: 0, n: N1, y0: 1.3, dy: 0.55, dz: 0.9, chao: true, concreto, assento: degrade(0, NT), torcida: tc, escadas: 6, corEscada: 0xf0ede4 });
    muretaFaixa(E, C, -0.15, 1.25, 26);
    laje(E, C, R1.oFim, R1.oFim + 2.4, R1.yTopo + 0.3, R1.yTopo + 0.3, 0.3, 0xa9acb0);
    const A2 = { C, o0: R1.oFim + 2.4, n: N2, y0: R1.yTopo + 4.6, dy: 0.7, dz: 0.88, concreto, espessura: 0.5, assento: degrade(N1, NT), torcida: tc, escadas: 6, corEscada: 0xf0ede4 };
    const R2 = arquibancada(E, A2);
    anelSuspenso(E, A2, R2, { tex: true, periodo: 28, fascia: 1.5, parapeito: 0.7, forro: 0xc4c7ca, corFundo: 0x8e9196, muro: 6.8 });
    for (let i = 0; i < C.N.length - 1; i++) {                           // o fundo do vão entre os anéis
      const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, R1.oFim + 2.35), q = ponto(b, C.rb, R1.oFim + 2.35);
      face(E.L, [p[0], R1.yTopo + 0.3, p[1]], [q[0], R1.yTopo + 0.3, q[1]], [q[0], A2.y0 - A2.dy - 1.9, q[1]], [p[0], A2.y0 - A2.dy - 1.9, p[1]], [p[0] * 2, R1.yTopo + 2, p[1] * 2], 0x6c7075);
    }
    // a cobertura branca: membrana clara e, por baixo, as diagonais cruzadas da trama
    const oT0 = 7, oT1 = R2.oFim + 3, yT0 = R2.yTopo + 9, yT1 = R2.yTopo + 6.2;
    // (7.4.0) o forro numa cor só (as duas cores alternadas faziam "raios" de triângulos) e a trama por baixo sem luz
    teto(E, C, oT0, oT1, yT0, yT1, 0.35, (i) => (i % 2 ? 0xf3f3ef : 0xeeeee8), null, 0xb4b6b1);
    laje(E, C, oT0 - 0.5, oT0 + 0.7, yT0 + 0.2, yT0 + 0.2, 1.0, 0xe2e3df, null, E.Lr);   // a borda de dentro (sem luz: não fica verde)
    const NN = C.N.length - 1, yAt = (o) => yT0 + (yT1 - yT0) * (o - oT0) / (oT1 - oT0) - 0.42;
    for (let i = 0; i < NN; i += 3) {
      const j = (i + 3) % NN;
      viga(E.Lr, ponto3(C.N[i], C.rb, oT0, yAt(oT0)), ponto3(C.N[j], C.rb, oT1, yAt(oT1)), 0.45, 0xe9eae6);
      viga(E.Lr, ponto3(C.N[j], C.rb, oT0, yAt(oT0)), ponto3(C.N[i], C.rb, oT1, yAt(oT1)), 0.45, 0xe9eae6);
    }
    laje(E, C, oT1 - 0.8, oT1 + 0.3, yT1 + 0.1, yT1 + 0.1, 1.2, 0xe4e5e0);              // o anel de fora da cobertura (onde a treliça encosta)
    luzesNoAnel(E, C, oT0 + 0.5, yT0 - 0.9, 4);
    for (const s of [-1, 1]) telao(E, s * (HL + 20), yT0 - 5.3, 0, 14, 7, s > 0 ? Math.PI / 2 : -Math.PI / 2, { cabos: 3.6 });
    // por fora: a treliça do cesto (diagonais brancas cruzadas do chão até a borda da cobertura) e a pele escura atrás
    const oF = oT1 + 1.2;
    pele(E, C, oF - 0.6, 0, yT1, 0x4c5056);
    for (let i = 0; i < NN; i += 2) {
      const j = (i + 4) % NN;
      viga(E.L, ponto3(C.N[i], C.rb, oF + 2.5, 0), ponto3(C.N[j], C.rb, oF, yT1 - 0.2), 0.7, 0xf4f4f0);
      viga(E.L, ponto3(C.N[j], C.rb, oF + 2.5, 0), ponto3(C.N[i], C.rb, oF, yT1 - 0.2), 0.7, 0xeaeae4);
    }
    // a mata em volta: palmeiras e árvores (a esplanada e a cidade começam depois dela)
    E.pegada = medir(E, 30); E.bairro = 'mata'; E.semEstac = true;
    for (let k = 0; k < 46; k++) {
      const n = C.N[(k * 7) % NN], o = oF + 9 + (k % 4) * 5 + hash(k, 3, 1) * 4, p = ponto(n, C.rb, o);
      if (k % 3) arvore(E.L, p[0], p[1], 3 + hash(k, 1, 1) * 3, 1.2 + hash(k, 2, 2) * 0.8, [0x2f6a2c, 0x3a7a34, 0x2a5e2a][k % 3]); else palmeira(E.L, p[0], p[1], 7 + hash(k, 5, 5) * 4);
    }
    E.chaoCor = 0x2a5c2e;
  };

  // ------------------------------------------------------------------------------------------ 6. PÉTALAS (Beira-Rio)
  //   O bowl oval de dois anéis coberto por PÉTALAS brancas soltas (com frestas de céu entre elas) que dão a volta no estádio e,
  //   por fora, descem até o chão como folhas. As cadeiras na cor do time com a SIGLA escrita na lateral de baixo, e o rio
  //   passando do lado de fora.
  NOMES.petalas = 'Estádio das Pétalas';
  MODELOS.petalas = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 11, HW + 11, 30, { nArc: 10, passo: 1.6, passoLado: { 'x+': 5, 'x-': 5, 'z-': 5 } });
    const N1 = 18, N2 = 18, sig = String(E.M.sigla || E.M.nome || 'FC').toUpperCase().slice(0, 4);
    const letras = mapaTexto(sig, 9 * sig.length, 10), comp = 9 * sig.length * 1.6, escuro = tom(E.c1, 0.8);
    const assento = (r, i, info) => {
      if (info.lado === 'z+' && r >= 3 && r < 15) { const u = (info.x + comp / 2) / comp, v = (14.5 - r) / 12; if (letras(u, v)) return E.c2; }
      return r % 3 === 0 ? escuro : E.c1;
    };
    const fora = (r, i, x, z) => x > HL + 6 && z < -12;
    const tc = { ocup: (r, i, lado) => (lado === 'z+' && r < 16 ? E.ocup * 0.7 : E.ocup), emPe: (r, lado) => (lado === 'x-' ? rnd() < 0.82 : rnd() < 0.2), time: timePadrao(E, fora) };
    const concreto = (r) => (r % 2 ? 0x8f9296 : 0x878a8f);
    const R1 = arquibancada(E, { C, o0: 0, n: N1, y0: 1.3, dy: 0.52, dz: 0.9, chao: true, concreto, assento, torcida: tc, escadas: 6, corEscada: 0xe6e2d8 });
    muretaFaixa(E, C, -0.15, 1.25, 26);
    laje(E, C, R1.oFim, R1.oFim + 2.2, R1.yTopo + 0.3, R1.yTopo + 0.3, 0.3, 0x8a8d92);
    const A2 = { C, o0: R1.oFim + 2.2, n: N2, y0: R1.yTopo + 4.4, dy: 0.72, dz: 0.9, concreto, espessura: 0.5, assento: (r) => (r % 3 === 0 ? escuro : E.c1), torcida: tc, escadas: 6, corEscada: 0xe6e2d8 };
    const R2 = arquibancada(E, A2);
    anelSuspenso(E, A2, R2, { tex: true, periodo: 28, fascia: 1.4, parapeito: 0.7, forro: 0x6e7277, corFundo: 0x5a5e64, muro: 3 });
    for (let i = 0; i < C.N.length - 1; i++) {
      const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, R1.oFim + 2.15), q = ponto(b, C.rb, R1.oFim + 2.15);
      face(E.L, [p[0], R1.yTopo + 0.3, p[1]], [q[0], R1.yTopo + 0.3, q[1]], [q[0], A2.y0 - A2.dy - 1.8, q[1]], [p[0], A2.y0 - A2.dy - 1.8, p[1]], [p[0] * 2, R1.yTopo + 2, p[1] * 2], 0x63676d);
    }
    // as pétalas: uma por pedaço do caminho-base (de 6 em 6 m), com fresta; cada uma sobe de fora para dentro e desce por fora até o chão
    const P = caminho(HL + 11, HW + 11, 30, { nArc: 6, passo: 6.5 });
    const oIn = 5, oTopo = R2.oFim + 4, oPe = R2.oFim + 16, yIn = R2.yTopo + 8.2, yTopo = R2.yTopo + 9.6;
    for (let i = 0; i < P.N.length - 1; i++) {
      const a = P.N[i], b = P.N[i + 1], cor = i % 2 ? 0xf4f5f6 : 0xe9ebed;
      placa(E.L, P, a, b, 0.05, 0.95, oIn, yIn, oTopo, yTopo, 0.35, cor, null, E.Lr, i % 2 ? 0x9da1a6 : 0x93979c);   // a pétala por cima da arquibancada
      placa(E.L, P, a, b, 0.05, 0.95, oTopo, yTopo, oTopo + 5, yTopo - 3, 0.35, cor, 0.86);       // a curva de fora
      placa(E.L, P, a, b, 0.25, 0.75, oTopo + 5, yTopo - 3, oPe, 0.2, 0.45, cor, 0.6);            // a perna até o chão
      const m = pontoT(a, b, 0.5, P.rb, oIn + 0.8); caixa(E.Lp, m[0], yIn - 0.75, m[1], 1.4, 0.3, 0.5, 0xffffff, Math.atan2(a.nx, a.nz) + Math.PI / 2);
      radial(E, P, i, oIn + 2, yIn - 0.3, R2.oFim + 1, yIn + (yTopo - yIn) * 0.8 - 0.3, 0.3, 0.6, 0xa9adb2);   // a viga de baixo
    }
    for (const s of [-1, 1]) telao(E, s * (HL + 19), yIn - 5, 0, 13, 6.5, s > 0 ? Math.PI / 2 : -Math.PI / 2, { cabos: 4 });
    pele(E, C, R2.oFim + 0.6, 0, R2.yTopo + 3, (i) => (i % 2 ? 0x7c8086 : 0x74787e));      // a parede de fora, atrás das pernas das pétalas
    // o rio do lado de fora (lateral de frente) e o calçadão com as árvores
    E.pegada = medir(E);
    const zR = E.pegada[1] + 34;                                          // depois da esplanada e da avenida
    const ag = new THREE.Mesh(new THREE.PlaneGeometry(1800, 150), new THREE.MeshLambertMaterial({ color: 0x3f6f8f }));
    ag.rotation.x = -Math.PI / 2; ag.position.set(0, -0.005, zR + 81); ag.userData.agua = { tipo: 'rio' }; (E.extras = E.extras || []).push(ag);
    caixa(E.L, 0, 0.1, zR + 3, 900, 0.2, 6, 0xa7a191, 0, ['y0']);         // o calçadão da beira-rio
    caixa(E.L, 0, 0.45, zR + 6.1, 900, 0.5, 0.25, 0x8d8a82, 0, ['y0']);   // a mureta
    for (let x = -440; x <= 440; x += 14) arvore(E.L, x, zR + 1, 3.4, 1.1, 0x3d7a36);
    E.livre = [[-999, zR - 1, 999, zR + 157]];
    E.chaoCor = 0x2c5a2f;
  };

  // ------------------------------------------------------------------------------------------ 7. FERRADURA (Fonte Nova)
  //   O bowl de dois anéis em ferradura, aberto na cabeceira da direita: pelo vão aparecem o lago, os morros e os prédios da cidade.
  //   A cobertura de membrana branca acompanha a ferradura, presa num anel de compressão com os cabos aparentes; no vão, a praça
  //   com o telão grande em cima das pernas. As cadeiras em ondas das duas cores do time.
  NOMES.ferradura = 'Arena da Ferradura';
  MODELOS.ferradura = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 10.5, HW + 10.5, 28, { nArc: 10, passo: 4 });
    const NN = C.N.length - 1;
    const meio = (i) => (C.N[i].nx + C.N[i + 1].nx) / 2;
    const ferr = (i) => meio(i) < 0.62;                                   // tudo menos a cabeceira da direita (e o fim dos cantos dela)
    const onda = (base, outra) => (r, i, info) => (r + 3 * Math.sin(info.s / 14) > 9 + 2 * Math.sin(info.s / 31) ? outra : base);
    const fora = (r, i, x, z) => x > 20 && z < -10;                       // a visitante: perto da ponta de baixo da ferradura
    const tc = { ocup: E.ocup, emPe: (r, lado) => (lado === 'x-' ? rnd() < 0.85 : rnd() < 0.2), time: timePadrao(E, fora) };
    const concreto = (r) => (r % 2 ? 0x9a9da1 : 0x929599);
    const R1 = arquibancada(E, { C, o0: 0, n: 17, y0: 1.3, dy: 0.55, dz: 0.9, chao: true, filtro: ferr, concreto, assento: onda(E.c1, tom(E.c1, 0.78)), torcida: tc, escadas: 6, corEscada: 0xe8e4da });
    muretaFaixa(E, C, -0.15, 1.25, 26, ferr);
    laje(E, C, R1.oFim, R1.oFim + 2.2, R1.yTopo + 0.3, R1.yTopo + 0.3, 0.3, 0x8e9196, ferr);
    const A2 = { C, o0: R1.oFim + 2.2, n: 20, y0: R1.yTopo + 4.4, dy: 0.72, dz: 0.88, filtro: ferr, concreto, espessura: 0.5, assento: onda(E.c2, E.c1), torcida: tc, escadas: 6, corEscada: 0xe8e4da };
    const R2 = arquibancada(E, A2);
    anelSuspenso(E, A2, R2, { tex: true, periodo: 28, fascia: 1.4, parapeito: 0.7, forro: 0x707479, corFundo: 0x60646a, muro: 6.6 });
    for (let i = 0; i < NN; i++) {
      if (!ferr(i)) continue;
      const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, R1.oFim + 2.15), q = ponto(b, C.rb, R1.oFim + 2.15);
      face(E.L, [p[0], R1.yTopo + 0.3, p[1]], [q[0], R1.yTopo + 0.3, q[1]], [q[0], A2.y0 - A2.dy - 1.8, q[1]], [p[0], A2.y0 - A2.dy - 1.8, p[1]], [p[0] * 2, R1.yTopo + 2, p[1] * 2], 0x666a70);
    }
    // as pontas da ferradura: (7.4.0) uma parede de concreto que fecha o perfil inteiro (os dois anéis, o vão e a fachada), em vez
    //   do corte aberto das arquibancadas; e a viga da cobertura em cima dela
    const pontas = []; for (let i = 0; i < NN; i++) if (ferr(i) && !ferr((i + 1) % NN)) pontas.push([i + 1, i]); else if (ferr(i) && !ferr((i - 1 + NN) % NN)) pontas.push([i, i + 1]);
    const yT0 = R2.yTopo + 9, yT1 = R2.yTopo + 6.4, oT0 = 6, oT1 = R2.oFim + 2.5, oF = oT1 - 0.6;
    const perfil = (o) => {                                               // a altura do perfil das arquibancadas a uma distância o
      if (o < R1.oFim) return 1.3 + Math.floor(o / 0.9) * 0.55;
      if (o < A2.o0) return A2.y0 - 0.6;
      if (o < R2.oFim) return A2.y0 + Math.floor((o - A2.o0) / A2.dz) * A2.dy;
      return yT1;
    };
    for (const [j, jd] of pontas) {
      const n = C.N[j], nd = C.N[jd];
      for (let o = -0.3; o < oF - 0.01; o += 0.9) {
        const o2 = Math.min(oF, o + 0.9), h = perfil(Math.max(0, o + 0.45)) + 0.25, d = ponto(nd, C.rb, (o + o2) / 2), m = ponto(n, C.rb, (o + o2) / 2);
        const tl = Math.hypot(m[0] - d[0], m[1] - d[1]) || 1, ex = (m[0] - d[0]) / tl * 0.03, ez = (m[1] - d[1]) / tl * 0.03;   // 3 cm para fora do corte dos degraus
        const p0 = ponto(n, C.rb, o), q0 = ponto(n, C.rb, o2), p = [p0[0] + ex, p0[1] + ez], q = [q0[0] + ex, q0[1] + ez];
        face(E.L, [p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], h, q[1]], [p[0], h, p[1]], [d[0], h / 2, d[1]], o2 > R2.oFim ? 0xd7dadc : 0x8c8f94);
      }
      radial(E, C, j, oT0, yT0 + 0.6, oT1, yT1 + 0.6, 0.6, 1.4, 0xd9dcdf);   // a viga da ponta da cobertura
      radial(E, C, j, -0.3, 1.6, R1.oFim, R1.yTopo + 0.5, 0.5, 0.5, 0x6a6e74);   // a mureta inclinada da ponta (acompanha os degraus)
    }
    // a fachada de fora: lâminas claras do chão até a cobertura (a cobertura apoia nela), com os portões escuros embaixo
    for (let i = 0; i < NN; i++) {
      if (!ferr(i)) continue;
      const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, oF), q = ponto(b, C.rb, oF);
      face(E.L, [p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], yT1 + 0.3, q[1]], [p[0], yT1 + 0.3, p[1]], [p[0] - a.nx * 5, 3, p[1] - a.nz * 5], i % 2 ? 0xdfe2e4 : 0xd2d5d8);
      radial(E, C, i, oF - 0.1, yT1 + 0.4, oF + 0.7, 0.2, 0.35, yT1 + 0.2, 0xeef0f1);   // a lâmina vertical
      if (i % 5 === 2) { const m = pontoT(a, b, 0.5, C.rb, oF + 0.05); caixa(E.L, m[0], 1.6, m[1], 3, 3.2, 0.12, 0x2a2d33, Math.atan2(a.nx, a.nz) + Math.PI / 2); }
    }
    luzesNoAnel(E, C, oF + 0.25, yT1 - 1.2, 6, ferr, [1.2, 0.18, 0.2]);   // a faixa de luz da fachada (acende de noite)
    // a cobertura de membrana e o anel de compressão com os cabos
    teto(E, C, oT0, oT1, yT0, yT1, 0.3, (i) => (i % 2 ? 0xf1f2f0 : 0xeaece9), ferr, 0xa2a5a3);
    laje(E, C, oT0 - 0.5, oT0 + 0.6, yT0 + 0.3, yT0 + 0.3, 1.1, 0xd0d3d6, ferr, E.Lr);              // o anel de tração (dentro)
    laje(E, C, oT1 - 1.2, oT1 + 0.2, yT1 + 0.7, yT1 + 0.7, 1.0, 0xc9cdd1, ferr);                    // o anel de compressão (em cima da fachada)
    for (let i = 0; i < NN; i += 2) { if (!ferr(i)) continue; radial(E, C, i, oT0 + 0.4, yT0 + 0.32, oT1 - 1, yT1 + 0.32, 0.22, 0.3, 0xc4c8cc); }   // os cabos por cima da membrana
    luzesNoAnel(E, C, oT0 + 0.4, yT0 - 1.1, 4, ferr);
    // o vão: a praça, a mureta do mirante e o telão grande em cima das pernas
    const xV = HL + 16;
    caixa(E.L, xV + 8, 0.6, 0, 16, 1.2, 2 * HW + 30, { todo: 0x8f8a7f, y1: 0xa29d91 }, 0, ['y0']);
    caixa(E.L, xV + 0.2, 1.6, 0, 0.5, 0.9, 2 * HW + 30, 0x7c8086, 0, ['y0']);
    telao(E, xV + 6, 13, 0, 22, 9, Math.PI / 2, { pernas: true });
    telao(E, -(HL + 21), yT0 - 5.3, 0, 13, 6.5, -Math.PI / 2, { cabos: 3.6 });
    // o lago (o dique) e os morros com mata lá atrás; a cidade em volta vem do entorno
    E.pegada = medir(E);
    const xL0 = xV + 18, xL1 = xV + 66, xM = xV + 92;
    const lago = new THREE.Mesh(new THREE.PlaneGeometry(xL1 - xL0, 900), new THREE.MeshLambertMaterial({ color: 0x3c7393 }));
    lago.rotation.x = -Math.PI / 2; lago.position.set((xL0 + xL1) / 2, -0.005, 0); lago.userData.agua = { tipo: 'rio' }; (E.extras = E.extras || []).push(lago);
    caixa(E.L, xL0 - 2, 0.15, 0, 4, 0.3, 900, 0xa9a394, 0, ['y0']);       // a orla do lado do estádio
    for (let z = -440; z <= 440; z += 12) if (Math.abs(z) > E.pegada[1] + 30) arvore(E.L, xL0 - 2, z, 3, 1, 0x3d7a36);
    for (let k = 0; k < 17; k++) {   // (7.6.11) os morros arredondados (eram caixas de 30 m) com a mata no alto
      const z = -220 + k * 27.5, h = 12 + hash(k, 9, 9) * 12, x = xM - 4 + hash(k, 4, 4) * 3;   // entre o lago e a cidade (E.livre)
      const alt = morro(E, x, z, 16 + hash(k, 5, 5) * 3, 17 + hash(k, 6, 6) * 4, h, k % 2 ? 0x4f7a3c : 0x5a8744);
      for (let t = 0; t < 4; t++) { const tx = x + (hash(k, t, 21) - 0.5) * 16, tz = z + (hash(k, t, 22) - 0.5) * 16; arvore(E.L, tx, tz, alt(tx, tz) + 1.2 + hash(k, t, 23) * 1.5, 1.2, 0x3d6f33); }
    }
    E.livre = [[xL0 - 4, -999, xM + 18, 999]];
    E.chaoCor = 0x2b5a2e;
  };

  // ------------------------------------------------------------------------------------------ 8. CONCHA (Morumbis)
  //   A concha de concreto quase redonda e gigante: o anel de baixo com cadeiras e o anel de cima enorme, de cimento pintado em
  //   setores (as cores do time e branco) e o escudo pintado na cabeceira da direita. Sem cobertura (só a marquise da tribuna),
  //   a borda grossa de concreto com os contrafortes, as torres de luz saindo da borda e o bandeirão pendurado.
  NOMES.concha = 'Estádio da Concha';
  MODELOS.concha = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 13, HW + 13, 46, { nArc: 16, passo: 4, passoLado: { 'x+': 1.3 } });
    const NN = C.N.length - 1, N2 = 30, esc = mapaEscudo(E, 30), branco = 0xe4e2dc;
    const fora = (r, i, x, z) => z > 30 && x < -10;
    const tc = (ocupK) => ({ ocup: (r, i, lado) => E.ocup * ocupK * (lado === 'x+' ? 0.55 : 1), emPe: (r, lado) => (lado === 'x-' ? rnd() < 0.85 : rnd() < 0.3), time: timePadrao(E, fora) });
    const R1 = arquibancada(E, { C, o0: 0, n: 16, y0: 1.6, dy: 0.5, dz: 0.92, chao: true, concreto: (r) => (r % 2 ? 0x9b9a95 : 0x93928d), assento: (r) => (r % 2 ? E.c1 : tom(E.c1, 0.84)), torcida: tc(1), escadas: 7, corEscada: 0xe8e4d8 });
    muretaFaixa(E, C, -0.15, 1.5, 26);
    laje(E, C, R1.oFim, R1.oFim + 2.6, R1.yTopo + 0.3, R1.yTopo + 0.3, 0.3, 0x8d8c87);
    // o anel de cima: cimento pintado (a "cadeira" é a pintura do degrau) em setores grandes; na cabeceira da direita, o escudo
    const setor = (info) => { const k = Math.floor(info.s / 34) % 3; return k === 0 ? E.c1 : k === 1 ? branco : E.c2; };
    const A2 = { C, o0: R1.oFim + 2.6, n: N2, y0: R1.yTopo + 4.6, dy: 0.66, dz: 0.88, concreto: (r) => (r % 2 ? 0xa3a29c : 0x9c9b95), espessura: 0.55,
      assento: (r, i, info) => {
        if (info.lado === 'x+' && r >= 4 && r < 28) { const lq = 22, u = (-info.z + lq / 2) / lq, v = (27.5 - r) / 24; if (u >= -0.05 && u <= 1.05) { const k = esc(u, v); return k != null ? k : branco; } }
        return tom(setor(info), 0.92);
      }, torcida: tc(0.85), escadas: 7, corEscada: 0xe8e4d8 };
    const R2 = arquibancada(E, A2);
    anelSuspenso(E, A2, R2, { tex: true, periodo: 30, fascia: 1.8, parapeito: 0.8, forro: 0x7c7b76, corFundo: 0x8a8984, muro: 2.4 });
    for (let i = 0; i < NN; i++) {
      const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, R1.oFim + 2.55), q = ponto(b, C.rb, R1.oFim + 2.55);
      face(E.L, [p[0], R1.yTopo + 0.3, p[1]], [q[0], R1.yTopo + 0.3, q[1]], [q[0], A2.y0 - A2.dy - 2.3, q[1]], [p[0], A2.y0 - A2.dy - 2.3, p[1]], [p[0] * 2, R1.yTopo + 2, p[1] * 2], 0x6f6e69);
    }
    // a borda grossa (a "aba" de concreto) e, por fora, os contrafortes que descem até o chão
    const oB = R2.oFim, yB = R2.yTopo + 2.4;
    laje(E, C, oB - 0.2, oB + 3.2, yB + 0.4, yB, 1.2, 0xb5b3ac);
    for (let i = 0; i < NN; i += 2) radial(E, C, i, oB + 0.5, yB - 0.4, oB + 9, 0.6, 1.0, 1.4, i % 4 ? 0xa9a7a0 : 0xb2b0a9);
    pele(E, C, oB + 0.34, 0, yB - 1, (i) => (i % 2 ? 0x8f8e88 : 0x878680));
    // a marquise da tribuna (só na lateral dos bancos)
    teto(E, C, A2.o0 + 6, oB + 2, yB + 5.5, yB + 4.5, 0.4, 0xc4c2bb, (i, lado) => lado === 'z-', 0x8a8984);
    for (let i = 0; i < NN; i++) if (ladoDo(C, i) === 'z-' && i % 3 === 0) radial(E, C, i, oB + 1.6, yB + 4.6, oB + 2, yB, 0.5, 4.6, 0xa9a7a0);
    // as torres de luz saindo da borda (8, viradas para o campo) e as cabeças com as lâmpadas
    for (let k = 0; k < 8; k++) {
      const i = Math.round((k + 0.5) * NN / 8) % NN, n = C.N[i], p = ponto(n, C.rb, oB + 1.6), H = yB + 24;
      caixa(E.L, p[0], H / 2, p[1], 1.2, H, 1.2, 0x8d9096);
      const ang = Math.atan2(n.nx, n.nz) + Math.PI / 2;
      caixa(E.L, p[0] - n.nx * 1.2, H + 1.6, p[1] - n.nz * 1.2, 7, 4, 0.9, 0x4a4e55, ang);
      for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) {
        const lx = (a - 1) * 2.1, ly = H + 0.7 + b * 1.8;
        caixa(E.Lp, p[0] - n.nx * 1.7 + Math.cos(ang) * lx, ly, p[1] - n.nz * 1.7 + Math.sin(ang) * lx, 1.7, 1.4, 0.4, 0xffffff, ang);
      }
    }
    // o bandeirão pendurado na borda, na lateral de frente, e o telão em cima da borda na cabeceira da esquerda
    bandeirao(E, 0, yB - 0.6, HW + 13 + A2.o0 - 0.2, 24, 9, 0);
    telao(E, -(HL + 13 + oB + 1), yB + 6, 0, 16, 7.5, -Math.PI / 2, { pernas: true });
    E.chaoCor = 0x5b5d5f;
  };

  // ============================================================================================ (7.4.0) PEÇAS DOS ESTÁDIOS NOVOS
  // uma "aleta" no plano radial do nó i: um quadrilátero (o, y) com espessura esp ao longo do anel (pilar, contraforte, parede)
  //   ib/it = a borda de dentro (baixo/cima), ob/ot = a borda de fora (baixo/cima)
  function aleta(E, C, i, ib, it, ob, ot, esp, cor, L) {
    const n = C.N[i], tx = -n.nz * esp / 2, tz = n.nx * esp / 2, P = [];
    for (const q of [ib, it, ob, ot]) { const p = ponto(n, C.rb, q[0]); P.push([p[0] - tx, q[1], p[1] - tz], [p[0] + tx, q[1], p[1] + tz]); }
    hexa(L || E.L, P, cor);
  }
  // o muro de trás de um anel (do chão até h), com espessura
  function muro(E, C, o, y0, y1, cor, filtro, esp) {
    esp = esp || 0.4;
    for (let i = 0; i < C.N.length - 1; i++) {
      if (filtro && !filtro(i, ladoDo(C, i))) continue;
      const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, o), q = ponto(b, C.rb, o), r0 = ponto(a, C.rb, o + esp), r1 = ponto(b, C.rb, o + esp), k = typeof cor === 'function' ? cor(i) : cor;
      hexa(E.L, [[p[0], y0, p[1]], [q[0], y0, q[1]], [p[0], y1, p[1]], [q[0], y1, q[1]], [r0[0], y0, r0[1]], [r1[0], y0, r1[1]], [r0[0], y1, r0[1]], [r1[0], y1, r1[1]]], k, ['y0']);
    }
  }
  // a parede do vão entre dois anéis (a mesma conta dos modelos antigos)
  function vao(E, C, o, y0, y1, cor, filtro) {
    for (let i = 0; i < C.N.length - 1; i++) {
      if (filtro && !filtro(i, ladoDo(C, i))) continue;
      const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, o + 0.03), q = ponto(b, C.rb, o + 0.03);   // 3 cm atrás (o espelho dos degraus fica na frente)
      face(E.L, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], [p[0] * 2, y0 + 2, p[1] * 2], cor);
    }
  }
  // torre de luz: de treliça (4 pernas afinando, travessas) ou de concreto; a cabeça com as lâmpadas virada para o centro do campo
  function torreLuz(E, x, z, H, op) {
    op = op || {};
    const d = Math.hypot(x, z) || 1, dx = -x / d, dz = -z / d, a = Math.atan2(-dx, dz), ca = Math.cos(a), sa = Math.sin(a), cor = op.cor || 0x7d838b;
    if (op.concreto) { caixa(E.L, x, H / 2, z, 1.4, H, 1.4, cor); caixa(E.L, x, H * 0.2, z, 2.2, H * 0.4, 2.2, cor); }
    else {
      const w = op.base || 2.6, t = 0.4;
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) viga(E.L, [x + sx * w / 2, 0, z + sz * w / 2], [x + sx * t, H, z + sz * t], 0.2, cor);
      for (let y = 3; y < H - 1; y += 3.2) {
        const k = w / 2 + (t - w / 2) * y / H;
        caixa(E.L, x, y, z + k, 2 * k, 0.14, 0.14, cor); caixa(E.L, x, y, z - k, 2 * k, 0.14, 0.14, cor);
        caixa(E.L, x + k, y, z, 0.14, 0.14, 2 * k, cor); caixa(E.L, x - k, y, z, 0.14, 0.14, 2 * k, cor);
      }
    }
    const hx = x + dx * 0.7, hz = z + dz * 0.7, cw = op.cabeca || 8;
    caixa(E.L, hx, H + 2, hz, cw + 0.6, 4.6, 0.7, 0x353a41, a);
    const nc = Math.round(cw / 2.1);
    for (let i = 0; i < nc; i++) for (let j = 0; j < 3; j++) {
      const lx = (i - (nc - 1) / 2) * 2.05, px = hx + ca * lx + dx * 0.4, pz = hz + sa * lx + dz * 0.4;
      caixa(E.Lp, px, H + 0.5 + j * 1.45, pz, 1.6, 1.1, 0.25, 0xffffff, a);
    }
  }
  // um prédio de verdade (tribuna, sede, fachada): caixa com as janelas (acendem de noite), alinhado aos eixos
  function predioA(E, x, z, w, h, d, cor, op) {
    op = op || {};
    caixa(E.L, x, h / 2, z, w, h, d, { todo: cor, y1: op.teto || tom(cor, 0.8) }, 0, ['y0']);
    const passo = op.andar || 3.4;
    for (let y = op.terreo || 2.2; y < h - 0.8; y += passo) caixa(E.Lp, x, y, z, w + 0.1, op.janela || 1.1, d + 0.1, op.corJanela || 0xc6d2de, 0, ['y0', 'y1']);
  }
  // as cores das cadeiras em blocos alternados ao longo do anel (os setores)
  const setores = (E, m, cores) => (r, i, info) => cores[Math.floor(info.s / m) % cores.length];

  // ------------------------------------------------------------------------------------------ 9. LAGOA (Mineirão)
  //   O oval gigante de dois anéis com a cobertura branca fininha em anel, apoiada nos PÓRTICOS de concreto que dão a volta por
  //   fora (o desenho mais famoso do estádio: os pilares largos embaixo e finos em cima). Em volta, a esplanada e a LAGOA do lado
  //   de frente, com o calçadão, os barquinhos e a igrejinha de abóbadas.
  NOMES.lagoa = 'Estádio da Lagoa';
  MODELOS.lagoa = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 12, HW + 13, 44, { nArc: 14, passo: 4 });
    const NN = C.N.length - 1;
    const fora = (r, i, x, z) => x < -(HL + 6) && z > 10;
    const tc = { ocup: E.ocup, emPe: (r, lado) => (lado === 'x+' ? rnd() < 0.8 : rnd() < 0.22), time: timePadrao(E, fora) };
    const cad = (r, i, info) => (hash(Math.floor(info.s / 5), r >> 1, 13) < 0.07 ? 0xf2f2ee : r % 2 ? E.c1 : tom(E.c1, 0.86));
    const concreto = (r) => (r % 2 ? 0xa9a9a3 : 0xa2a29c);
    const R1 = arquibancada(E, { C, o0: 0, n: 18, y0: 1.3, dy: 0.5, dz: 0.92, chao: true, concreto, assento: cad, torcida: tc, escadas: 7, corEscada: 0xe6e2d6 });
    muretaFaixa(E, C, -0.15, 1.25, 28);
    laje(E, C, R1.oFim, R1.oFim + 2.6, R1.yTopo + 0.3, R1.yTopo + 0.3, 0.3, 0x96968f);
    const A2 = { C, o0: R1.oFim + 2.6, n: 24, y0: R1.yTopo + 4.8, dy: 0.66, dz: 0.88, concreto, espessura: 0.5, assento: cad, torcida: tc, escadas: 7, corEscada: 0xe6e2d6 };
    const R2 = arquibancada(E, A2);
    anelSuspenso(E, A2, R2, { tex: true, periodo: 30, fascia: 1.5, parapeito: 0.7, forro: 0x7a7a74, corFundo: 0x8a8a84, muro: 2.6 });
    vao(E, C, R1.oFim + 2.55, R1.yTopo + 0.3, A2.y0 - A2.dy - 1.9, 0x6f6f69);
    // a cobertura: um anel branco fino por cima do anel de cima, com a borda de dentro e as luzes
    const oT0 = A2.o0 + 5, oT1 = R2.oFim + 5.5, yT = R2.yTopo + 6.5;
    teto(E, C, oT0, oT1, yT + 0.5, yT, 0.4, (i) => (i % 2 ? 0xf2f3f1 : 0xebece9), null, 0xb8bab6);
    laje(E, C, oT0 - 0.3, oT0 + 0.7, yT + 0.6, yT + 0.6, 0.9, 0xe3e4e0, null, E.Lr);
    luzesNoAnel(E, C, oT0 + 0.4, yT - 0.15, 4);
    for (const s of [-1, 1]) telao(E, s * (HL + 25), yT - 5, 0, 15, 7.5, s > 0 ? Math.PI / 2 : -Math.PI / 2, { cabos: 4.2 });
    // por fora: a pele escura com as faixas das rampas (acendem de noite) e os PÓRTICOS de concreto
    const oP = R2.oFim + 1.2;
    pele(E, C, oP - 0.3, 0, yT - 0.2, 0x6d6d68);
    for (let y = 4.5; y < yT - 2; y += 6.2) laje(E, C, oP - 0.35, oP + 0.6, y, y, 0.35, 0x8a8a84);
    luzesNoAnel(E, C, oP + 0.1, 3.2, 7, null, [2.6, 0.5, 0.2]);
    for (let i = 0; i < NN; i += 2) aleta(E, C, i, [oP, 0], [oP, yT + 0.4], [oP + 6.5, 0], [oP + 1.3, yT + 0.4], 1.1, i % 4 ? 0xdbdad3 : 0xd2d1ca);
    E.chaoCor = 0x2c5a30; E.corPatio = 0x9a958a;
    // a lagoa do lado de frente (z+), depois da avenida: o calçadão, os barquinhos e a igrejinha
    E.pegada = medir(E);
    const zL = E.pegada[1] + 34;
    const ag = new THREE.Mesh(new THREE.PlaneGeometry(1800, 260), new THREE.MeshLambertMaterial({ color: 0x3b6e8c }));
    ag.rotation.x = -Math.PI / 2; ag.position.set(0, -0.005, zL + 131); (E.extras = E.extras || []).push(ag);
    caixa(E.L, 0, 0.1, zL + 3, 900, 0.2, 6, 0xa7a191, 0, ['y0']);
    caixa(E.L, 0, 0.45, zL + 6.1, 900, 0.5, 0.25, 0x8d8a82, 0, ['y0']);
    for (let x = -440; x <= 440; x += 12) if (hash(x, 3, 3) < 0.8) (hash(x, 1, 9) < 0.3 ? palmeira(E.L, x, zL + 1, 6 + hash(x, 2, 2) * 3) : arvore(E.L, x, zL + 1, 3.2, 1.1, 0x3d7a36));
    for (let k = 0; k < 5; k++) {                                         // os barquinhos à vela
      const x = -120 + k * 62 + hash(k, 7, 7) * 20, z = zL + 30 + hash(k, 8, 8) * 70;
      caixa(E.L, x, 0.35, z, 4.2, 0.7, 1.6, 0xf2f2ee); caixa(E.L, x, 3, z, 0.15, 4.6, 0.15, 0x8a8f96); caixa(E.L, x + 0.9, 2.6, z, 1.7, 3.2, 0.08, k % 2 ? 0xf6f2e6 : E.c1);
    }
    const xi = -70, zi = zL + 18;                                         // a igrejinha: quatro abóbadas brancas e o painel azul
    caixa(E.L, xi, 0.25, zi, 26, 0.5, 12, 0xbdb6a6, 0, ['y0']);
    for (let k = 0; k < 4; k++) {
      const w = k ? 5 : 9, cx = xi - 9 + k * 6 + (k ? 3 : 0), h = k ? 4.5 : 7;
      for (let j = 0; j <= 6; j++) { const a = j / 6 * Math.PI, y = Math.sin(a) * h, x = cx + Math.cos(a) * w / 2; caixa(E.L, x, 0.5 + y / 2, zi, 1.1, y + 0.4, 9, 0xf4f4f0, 0, ['y0']); }
    }
    caixa(E.L, xi + 8, 2.4, zi - 4.6, 7, 3.6, 0.3, 0x2f5fa8);
    E.livre = [[-999, zL - 1, 999, zL + 262]];
  };

  // ------------------------------------------------------------------------------------------ 10. HUMAITÁ (Arena do Grêmio)
  //   A arena moderna de cantos redondos: o anel de baixo inteiro e, atrás do gol da esquerda, a AVALANCHE (a geral sem cadeira,
  //   todo mundo em pé e apertado); a faixa de camarotes de vidro, o anel de cima, a cobertura clara com a treliça escura na borda
  //   e, por fora, a fachada em faixas horizontais prateadas e na cor do time.
  NOMES.humaita = 'Arena do Humaitá';
  MODELOS.humaita = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 9, HW + 9, 16, { nArc: 6, passo: 4 });
    const NN = C.N.length - 1;
    const fora = (r, i, x, z) => x > HL + 5 && z < -10;
    const aval = (lado) => lado === 'x-';
    const tc = { ocup: (r, i, lado) => (aval(lado) && r < 20 ? 0.99 : E.ocup), emPe: (r, lado) => (aval(lado) ? true : rnd() < 0.2), time: timePadrao(E, fora) };
    const azulEsc = tom(E.c1, 0.78), concreto = (r) => (r % 2 ? 0x7d8086 : 0x767980);
    const cad = (r, i, info) => (aval(info.lado) ? null : r % 2 ? E.c1 : azulEsc);
    const R1 = arquibancada(E, { C, o0: 0, n: 20, y0: 1.3, dy: 0.56, dz: 0.86, chao: true, concreto: (r, j, lado) => (aval(lado) ? (r % 2 ? 0x9a9da2 : 0x8f9297) : concreto(r)), assento: cad, torcida: tc, escadas: 7, corEscada: 0xdedbd0, espaco: 0.62 });
    muretaFaixa(E, C, -0.15, 1.3, 26);
    for (const z of [-22, -11, 0, 11, 22]) bandeirao(E, -(HL + 9 - 0.3), 1.25 + 4.4, z + 3.6, 6.4, 4.2, -Math.PI / 2);   // os bandeirões da avalanche
    // os camarotes (vidro escuro e montantes)
    const oC = R1.oFim, yC0 = R1.yTopo + 0.4, yC1 = yC0 + 3.4;
    laje(E, C, oC, oC + 2.4, yC0, yC0, 0.35, 0x80848b);
    vao(E, C, oC + 2.4, yC0, yC1, 0x1d3550);
    for (let i = 0; i < NN; i += 2) radial(E, C, i, oC + 2.3, yC1, oC + 2.5, yC1, 0.18, yC1 - yC0, 0xe2e5e8);
    const A2 = { C, o0: oC + 2.4, n: 22, y0: yC1 + 1.4, dy: 0.74, dz: 0.86, concreto, espessura: 0.5, assento: (r) => (r % 2 ? E.c1 : azulEsc), torcida: tc, escadas: 7, corEscada: 0xdedbd0 };
    const R2 = arquibancada(E, A2);
    anelSuspenso(E, A2, R2, { tex: true, periodo: 26, fascia: 1.3, parapeito: 0.7, forro: 0x54585f, corFundo: 0x43474e, muro: 7 });
    // a cobertura clara, a borda (treliça escura) e as luzes
    const oT0 = 2.5, oT1 = R2.oFim + 1.5, yT = R2.yTopo + 7.2;
    teto(E, C, oT0, oT1, yT + 1.1, yT, 0.3, (i) => (i % 2 ? 0xe6eaec : 0xdde2e5), null, 0xaeb5ba);
    laje(E, C, oT0 - 0.4, oT0 + 1.6, yT + 1.4, yT + 1.4, 1.8, 0x2b2e34);
    for (let i = 0; i < NN; i += 2) { radial(E, C, i, oT0 + 1, yT + 2.6, oT1, yT + 1.6, 0.25, 0.3, 0x2b2e34); radial(E, C, i, oT0 + 1, yT + 1.2, oT1, yT + 0.1, 0.25, 0.3, 0x2b2e34, E.Lr); }
    luzesNoAnel(E, C, oT0 + 0.3, yT - 0.5, 3);
    for (const s of [-1, 1]) telao(E, s * (HL + 18), yT - 4.4, 0, 14, 7, s > 0 ? Math.PI / 2 : -Math.PI / 2, { cabos: 3.4 });
    // a fachada: faixas horizontais prateadas e na cor do time, com a fresta escura do saguão embaixo
    const oF = oT1 + 0.6, hF = yT + 1.2, prata = 0xc8ccd0;
    for (let i = 0; i < NN; i++) {
      const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, oF), q = ponto(b, C.rb, oF), den = [p[0] - a.nx * 5, 3, p[1] - a.nz * 5];
      face(E.L, [p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], 4.2, q[1]], [p[0], 4.2, p[1]], den, 0x22262c);
      let y = 4.2, k = 0;
      while (y < hF) { const y2 = Math.min(hF, y + (k % 2 ? 2.2 : 3.4)); face(E.L, [p[0], y, p[1]], [q[0], y, q[1]], [q[0], y2, q[1]], [p[0], y2, p[1]], den, k % 2 ? E.c1 : (i % 2 ? prata : 0xd2d6d9)); y = y2; k++; }
    }
    luzesNoAnel(E, C, oF + 0.15, 2.4, 5, null, [2.2, 0.3, 0.2]);
    E.chaoCor = 0x284f2c;
  };

  // ------------------------------------------------------------------------------------------ 11. VILA (Vila Belmiro)
  //   O estádio pequeno e apertado no meio do bairro: as quatro arquibancadas coladas no gramado (os cantos abertos), a social com
  //   a marquise e o prédio branco de janelas em arco, o placar antigo em cima da cabeceira e as casas logo atrás dos muros.
  NOMES.vila = 'Estádio da Vila';
  MODELOS.vila = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 6, HW + 6, 1, { nArc: 2, passo: 3 });
    const so = (...l) => (i, lado) => l.includes(lado);
    const fora = (r, i, x, z, lado) => lado === 'x+';
    const tc = (emPe) => ({ ocup: E.ocup, emPe: () => rnd() < emPe, time: timePadrao(E, fora) });
    const branco = 0xf1f1ec, pinta = (r) => (Math.floor(r / 2) % 2 ? E.c1 : branco);   // a geral pintada em faixas
    // a social (z-): 12 fileiras com cadeiras e a marquise
    const RS = arquibancada(E, { C, o0: 0, n: 12, y0: 1.2, dy: 0.5, dz: 0.85, chao: true, filtro: so('z-'), concreto: (r) => (r % 2 ? 0xcfcfc8 : 0xc6c6bf), assento: (r) => (r % 2 ? E.c1 : branco), torcida: tc(0.15), escadas: 8, corEscada: 0xe0dccf });
    // a lateral de frente (z+): 15 fileiras, geral pintada
    const RL = arquibancada(E, { C, o0: 0, n: 15, y0: 1.2, dy: 0.55, dz: 0.85, chao: true, filtro: so('z+'), concreto: pinta, assento: null, torcida: tc(0.7), escadas: 8, corEscada: 0xe0dccf });
    // as cabeceiras: a da esquerda maior; a da direita (visitante) baixinha, com o placar antigo em cima
    const RE = arquibancada(E, { C, o0: 0, n: 13, y0: 1.2, dy: 0.55, dz: 0.85, chao: true, filtro: so('x-'), concreto: pinta, assento: null, torcida: tc(0.85), escadas: 6, corEscada: 0xe0dccf });
    const RD = arquibancada(E, { C, o0: 0, n: 9, y0: 1.2, dy: 0.55, dz: 0.85, chao: true, filtro: so('x+'), concreto: (r) => (r % 2 ? 0xbdbdb6 : 0xb4b4ad), assento: null, torcida: tc(0.5), escadas: 6, corEscada: 0xe0dccf });
    muretaFaixa(E, C, -0.15, 1.15, 22);
    // os muros de trás (brancos com a barra na cor do time)
    for (const [R, l] of [[RS, 'z-'], [RL, 'z+'], [RE, 'x-'], [RD, 'x+']]) { muro(E, C, R.oFim, 0, R.yTopo + 1.3, branco, so(l), 0.35); muro(E, C, R.oFim + 0.36, 0.8, 2.2, E.c1, so(l), 0.05); }
    // a marquise da social (concreto, com as colunas na frente) e o prédio branco de janelas em arco atrás
    const yM = RS.yTopo + 4.2;
    teto(E, C, 2.5, RS.oFim + 0.4, yM + 0.5, yM, 0.35, 0xdedcd5, so('z-'), 0x9c9a94);
    for (let i = 0; i < C.N.length - 1; i++) if (ladoDo(C, i) === 'z-' && i % 3 === 0) radial(E, C, i, RS.oFim - 0.2, yM, RS.oFim + 0.2, yM, 0.35, yM, 0xe6e4de);
    luzesNoAnel(E, C, 2.8, yM - 0.3, 4, so('z-'));
    const zP = -(HW + 6 + RS.oFim + 5.5), wP = 2 * HL - 10, hP = yM + 2;
    caixa(E.L, 0, hP / 2, zP, wP, hP, 10, { todo: branco, y1: 0xb9b5aa }, 0, ['y0']);
    for (let x = -wP / 2 + 3; x < wP / 2 - 2; x += 4.2) {
      caixa(E.L, x, 1.5, zP - 5.03, 2.4, 3, 0.1, 0x2a2d33);                                       // as portas em arco do térreo
      caixa(E.L, x, 3.1, zP - 5.03, 1.6, 0.4, 0.1, 0x2a2d33);
      for (let y = 6; y < hP - 1.5; y += 3.6) caixa(E.Lp, x, y, zP - 5.03, 1.5, 1.8, 0.1, 0xeed9a0);   // as janelas
    }
    caixa(E.L, 0, hP - 0.6, zP - 5.08, wP, 0.6, 0.12, E.c1);                                      // a faixa do alto
    bandeirao(E, 0, hP - 1.4, zP - 5.15, 6, 5, Math.PI);
    // o placar antigo em cima da cabeceira da direita
    const xPl = HL + 6 + RD.oFim + 1;
    telao(E, xPl, RD.yTopo + 7, 0, 12, 5, Math.PI / 2, { pernas: true, moldura: 0x2a3138 });
    // as quatro torres de luz nos cantos abertos
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) torreLuz(E, sx * (HL + 12), sz * (HW + 12), 32, { concreto: true, cor: 0xb9bbbd, cabeca: 7 });
    E.chaoCor = 0x2a582e; E.corPatio = 0x8c877c;
    E.esplanada = 3; E.bairro = 'bairro'; E.semEstac = true; E.chaoAte = [HL + 9, HW + 9];
  };

  // ------------------------------------------------------------------------------------------ 12. ARCOS (Nilton Santos)
  //   O retângulo fechado de dois anéis com a cobertura reta em volta e os QUATRO ARCOS amarelos por cima, um em cada lado, com
  //   os tirantes segurando a cobertura. Cadeiras na cor do time com cinza e a fachada de concreto com os rasgos verticais.
  NOMES.arcos = 'Estádio dos Arcos';
  MODELOS.arcos = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 9, HW + 9, 6, { nArc: 3, passo: 4 });
    const NN = C.N.length - 1;
    const fora = (r, i, x, z) => x < -(HL + 6) && z < -8;
    const tc = { ocup: E.ocup, emPe: (r, lado) => (lado === 'x+' ? rnd() < 0.8 : rnd() < 0.2), time: timePadrao(E, fora) };
    const cinza = 0x8f939a, cad = (r, i, info) => (Math.floor(info.s / 7) % 3 === 2 ? cinza : r % 2 ? E.c1 : tom(E.c1, 0.85));
    const concreto = (r) => (r % 2 ? 0x8a8c90 : 0x83858a);
    const R1 = arquibancada(E, { C, o0: 0, n: 17, y0: 1.3, dy: 0.55, dz: 0.88, chao: true, concreto, assento: cad, torcida: tc, escadas: 7, corEscada: 0xdcd8cc });
    muretaFaixa(E, C, -0.15, 1.25, 24);
    laje(E, C, R1.oFim, R1.oFim + 2.2, R1.yTopo + 0.3, R1.yTopo + 0.3, 0.3, 0x7d8085);
    const A2 = { C, o0: R1.oFim + 2.2, n: 20, y0: R1.yTopo + 4.4, dy: 0.7, dz: 0.88, concreto, espessura: 0.5, assento: cad, torcida: tc, escadas: 7, corEscada: 0xdcd8cc };
    const R2 = arquibancada(E, A2);
    anelSuspenso(E, A2, R2, { tex: true, periodo: 26, fascia: 1.4, parapeito: 0.7, forro: 0x5e6268, corFundo: 0x4f5359, muro: 6.5 });
    vao(E, C, R1.oFim + 2.15, R1.yTopo + 0.3, A2.y0 - A2.dy - 1.8, 0x5f6368);
    // a cobertura reta e clara
    const oT0 = 4, oT1 = R2.oFim + 2, yT = R2.yTopo + 7;
    teto(E, C, oT0, oT1, yT + 0.6, yT, 0.35, (i) => (i % 2 ? 0xe9ebec : 0xe1e4e6), null, 0xa9aeb3);
    laje(E, C, oT0 - 0.4, oT0 + 0.8, yT + 0.7, yT + 0.7, 1.2, 0xd5d8db, null, E.Lr);
    luzesNoAnel(E, C, oT0 + 0.4, yT - 0.7, 3.4);                                        // as luzes penduradas logo abaixo da borda (não entram nela)
    for (const s of [-1, 1]) telao(E, s * (HL + 16), yT - 4.5, 0, 14, 7, s > 0 ? Math.PI / 2 : -Math.PI / 2, { cabos: 3.6 });
    // a fachada: concreto com os rasgos verticais escuros
    const oF = oT1 + 0.3;
    pele(E, C, oF, 0, yT + 0.4, (i) => (i % 2 ? 0x9c9fa3 : 0x95989c));
    for (let i = 0; i < NN; i += 2) radial(E, C, i, oF + 0.05, yT - 2, oF + 0.1, yT - 2, 0.6, yT - 4, 0x30343a);
    // OS QUATRO ARCOS: cada um sobe dos dois cantos do lado, por fora da cobertura, e segura a borda com os tirantes
    const amarelo = 0xf2c230, ex = HL + 9 + oF + 3, ez = HW + 9 + oF + 3, yA = yT + 24;
    const arco = (pA, pB, fora2) => {                                     // pA/pB: as bases [x, z]; fora2: para onde o arco "olha"
      const N = 18, P = [];
      for (let k = 0; k <= N; k++) { const t = k / N, y = 4 * t * (1 - t) * yA; P.push([pA[0] + (pB[0] - pA[0]) * t, y, pA[1] + (pB[1] - pA[1]) * t]); }
      for (let k = 0; k < N; k++) viga(E.L, P[k], P[k + 1], 2.1, amarelo);
      for (let k = 3; k <= N - 3; k += 2) { const p = P[k]; if (p[1] > yT + 2) viga(E.L, [p[0], p[1] - 1, p[2]], [p[0] - fora2[0] * 3.5, yT + 0.7, p[2] - fora2[1] * 3.5], 0.18, 0xdfe2e5); }
    };
    arco([-ex, ez], [ex, ez], [0, 1]); arco([ex, -ez], [-ex, -ez], [0, -1]); arco([ex, ez], [ex, -ez], [1, 0]); arco([-ex, -ez], [-ex, ez], [-1, 0]);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) caixa(E.L, sx * ex, 2, sz * ez, 5, 4, 5, 0xb9bbbd);   // os pés dos arcos
    E.chaoCor = 0x2a5530;
  };

  // ------------------------------------------------------------------------------------------ 13-15. OS ESTÁDIOS DO INTERIOR
  //   Pequenos e do jeito do interior: a tribuna coberta (com as cabines de imprensa em cima), a lateral de frente, as cabeceiras de
  //   geral pintadas nas cores do time e as torres de luz de treliça (ou as luzes na cobertura). Três variações:
  //     caipira .. Estádio Caipira (Leão Caipira): telhado de zinco na tribuna, o resto descoberto, cantos abertos, torres de treliça
  //     taboao ... Estádio do Taboão (Touro): reformado, as duas laterais cobertas com o telhado na cor do time, cabeceiras baixas
  //     oeste .... Arena do Oeste (Verdão do Oeste): fechada nos quatro lados, cobertura em volta toda com a treliça branca
  function interior(E, v) {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + v.recuo, HW + v.recuo, v.rb, { nArc: v.rb > 3 ? 5 : 2, passo: 3.5 });
    const NN = C.N.length - 1, so = (...l) => (i, lado) => l.includes(lado);
    const fora = (r, i, x, z, lado) => lado === 'x+' && z < 6;
    const tc = (emPe, oc) => ({ ocup: E.ocup * (oc || 1), emPe: () => rnd() < emPe, time: timePadrao(E, fora) });
    const branco = 0xf0f0ea, geral = (r) => (Math.floor(r / 3) % 2 ? E.c1 : E.c2);
    const fecha = (lado) => (v.cantos ? true : !lado.startsWith('c'));
    const trib = (i, lado) => lado === 'z-' || (v.cantos && (lado === 'c+-' || lado === 'c--'));
    // a tribuna (z-), a lateral de frente (z+) e as cabeceiras
    const RT = arquibancada(E, { C, o0: 0, n: v.nTrib, y0: 1.3, dy: 0.55, dz: 0.86, chao: true, filtro: trib, concreto: (r) => (r % 2 ? 0xb1b1aa : 0xa9a9a2), assento: (r) => (r % 2 ? E.c1 : branco), torcida: tc(0.15), escadas: 7, corEscada: 0xe2ded2 });
    const lat = (i, lado) => lado === 'z+' || (v.cantos && (lado === 'c++' || lado === 'c-+'));
    const RL = arquibancada(E, { C, o0: 0, n: v.nLat, y0: 1.3, dy: 0.55, dz: 0.86, chao: true, filtro: lat, concreto: v.cadLat ? (r) => (r % 2 ? 0xb1b1aa : 0xa9a9a2) : geral, assento: v.cadLat ? (r) => (r % 2 ? E.c1 : tom(E.c1, 0.85)) : null, torcida: tc(0.6), escadas: 7, corEscada: 0xe2ded2 });
    const RC = arquibancada(E, { C, o0: 0, n: v.nCab, y0: 1.3, dy: 0.55, dz: 0.86, chao: true, filtro: so('x-', 'x+'), concreto: geral, assento: null, torcida: tc(0.8, 0.9), escadas: 6, corEscada: 0xe2ded2 });
    muretaFaixa(E, C, -0.15, 1.2, 22, (i, lado) => fecha(lado));
    for (const [R, f] of [[RT, trib], [RL, lat], [RC, so('x-', 'x+')]]) muro(E, C, R.oFim, 0, R.yTopo + 1.2, (i) => (i % 2 ? branco : 0xe6e6df), f, 0.35);
    // as coberturas
    const cobre = (R, f, cor, baixo) => {
      const y = R.yTopo + 4.2;
      teto(E, C, v.balanco, R.oFim + 0.6, y + 0.8, y, 0.3, cor, f, baixo);
      for (let i = 0; i < NN; i++) if (f(i, ladoDo(C, i)) && i % 3 === 0) radial(E, C, i, R.oFim - 0.15, y, R.oFim + 0.25, y, 0.3, y, 0x7d838b);   // as colunas de trás
      if (v.trelica) for (let i = 0; i < NN; i += 2) if (f(i, ladoDo(C, i))) radial(E, C, i, v.balanco + 0.3, y + 2.2, R.oFim + 0.4, y + 1.2, 0.2, 0.25, 0xeceeef);
      if (v.luzNoTeto) luzesNoAnel(E, C, v.balanco + 0.4, y + 0.4, 3.2, f);
      return y;
    };
    const yTr = cobre(RT, trib, v.corTeto, 0x8a8f95);
    if (v.cobreLat) cobre(RL, lat, v.corTeto, 0x8a8f95);
    if (v.cobreCab) cobre(RC, so('x-', 'x+'), v.corTeto, 0x8a8f95);
    // as cabines de imprensa em cima da tribuna
    const zc = -(HW + v.recuo + RT.oFim - 1.5);
    caixa(E.L, 0, yTr + 2.4, zc, 26, 3.2, 3, { todo: 0xdedbd2, z1: 0x26364a }, 0, ['y0']);
    caixa(E.Lp, 0, yTr + 2.6, zc + 1.53, 24, 1.4, 0.08, 0xeed9a0);
    // as torres de luz (cantos) ou nada (a luz está na cobertura)
    if (!v.luzNoTeto) for (const sx of [-1, 1]) for (const sz of [-1, 1]) torreLuz(E, sx * (HL + v.recuo + 6), sz * (HW + v.recuo + 6), v.torre, { cor: v.corTorre || 0x8a9097, cabeca: 7 });
    // o placar e a sede do clube atrás da tribuna (com a faixa na cor do time)
    telao(E, HL + v.recuo + RC.oFim + 1, RC.yTopo + 6, 0, 10, 5, Math.PI / 2, { pernas: true });
    const zs = -(HW + v.recuo + RT.oFim + 9);
    predioA(E, -HL * 0.5, zs, 30, 9, 10, 0xe8e4da, { corJanela: 0xeed9a0 });
    caixa(E.L, -HL * 0.5, 8.4, zs - 5.06, 30, 1.2, 0.12, E.c1);
    bandeirao(E, -HL * 0.5, 7.6, zs - 5.15, 5, 4, Math.PI);
    E.chaoCor = 0x2c5a30; E.corPatio = 0x8e897e;
    E.esplanada = v.esplanada; E.bairro = 'bairro';
  }
  NOMES.caipira = 'Estádio Caipira';
  MODELOS.caipira = (E) => interior(E, { recuo: 7, rb: 1, nTrib: 16, nLat: 12, nCab: 9, balanco: 3, corTeto: (i) => (i % 2 ? 0xb9c0c6 : 0xb0b7bd), torre: 34, esplanada: 10 });
  NOMES.taboao = 'Estádio do Taboão';
  MODELOS.taboao = (E) => interior(E, { recuo: 7.5, rb: 2, nTrib: 18, nLat: 16, nCab: 8, cadLat: true, cobreLat: true, balanco: 2.5, corTeto: (i) => (i % 2 ? tom(E.c1, 0.9) : tom(E.c1, 0.8)), trelica: true, torre: 36, corTorre: 0xb5b9bd, esplanada: 12 });
  NOMES.oeste = 'Arena do Oeste';
  MODELOS.oeste = (E) => interior(E, { recuo: 8, rb: 10, cantos: true, nTrib: 20, nLat: 18, nCab: 14, cadLat: true, cobreLat: true, cobreCab: true, balanco: 2, corTeto: (i) => (i % 2 ? 0xe4e7e9 : 0xdadee1), trelica: true, luzNoTeto: true, esplanada: 14 });

  // ------------------------------------------------------------------------------------------ 16. COLINA (São Januário)
  //   O estádio antigo em ferradura, aberto na cabeceira da direita, de um anel só de concreto: a social coberta pela marquise, a
  //   geral pintada nas cores do time e, atrás da social, a FACHADA histórica (o prédio claro de arcos, janelas e a torre do meio
  //   com o escudo). No vão aparece o morro com as casinhas coloridas umas por cima das outras.
  NOMES.colinaE = 'Estádio da Colina';
  MODELOS.colinaE = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 8, HW + 8, 22, { nArc: 8, passo: 4 });
    const NN = C.N.length - 1;
    const ferr = (i) => (C.N[i].nx + C.N[i + 1].nx) / 2 < 0.62;
    const soc = (i, lado) => ferr(i) && lado === 'z-';
    const fora = (r, i, x, z) => x > 20 && z > 8;
    const tc = { ocup: E.ocup, emPe: (r, lado) => (lado === 'x-' ? rnd() < 0.9 : lado === 'z-' ? rnd() < 0.12 : rnd() < 0.5), time: timePadrao(E, fora) };
    const branco = 0xf0efe8, geral = (r) => (Math.floor(r / 4) % 2 ? E.c1 : branco);
    const R = arquibancada(E, { C, o0: 0, n: 24, y0: 1.3, dy: 0.6, dz: 0.88, chao: true, filtro: (i) => ferr(i), concreto: (r, j, lado) => (lado === 'z-' ? (r % 2 ? 0xbdbbb2 : 0xb5b3aa) : geral(r)), assento: (r, i, info) => (info.lado === 'z-' ? (r % 2 ? E.c1 : tom(E.c1, 0.82)) : null), torcida: tc, escadas: 7, corEscada: 0xe3dfd2 });
    muretaFaixa(E, C, -0.15, 1.25, 24, (i) => ferr(i));
    muro(E, C, R.oFim, 0, R.yTopo + 1.4, (i) => (i % 2 ? 0xe9e6dc : 0xe1ded4), (i) => ferr(i), 0.4);
    // as pontas da ferradura fechadas (parede inclinada acompanhando os degraus)
    for (let i = 0; i < NN; i++) {
      const fim = ferr(i) && !ferr((i + 1) % NN), ini = ferr(i) && !ferr((i - 1 + NN) % NN);
      if (!fim && !ini) continue;
      const j = fim ? i + 1 : i;
      aleta(E, C, j, [-0.2, 0], [-0.2, 1.4], [R.oFim + 0.4, 0], [R.oFim + 0.4, R.yTopo + 1.4], 0.5, 0xd8d5ca);
    }
    // a marquise da social (concreto com as costelas por cima)
    const yM = R.yTopo + 5;
    teto(E, C, 4, R.oFim + 0.5, yM + 0.9, yM, 0.4, 0xd2cfc6, soc, 0x96938b);
    for (let i = 0; i < NN; i++) if (soc(i, ladoDo(C, i))) { if (i % 2 === 0) radial(E, C, i, 4.2, yM + 1.9, R.oFim + 0.5, yM + 1.2, 0.35, 1.2, 0xc4c1b8); if (i % 4 === 0) radial(E, C, i, R.oFim + 0.02, yM, R.oFim + 0.45, yM, 0.45, yM, 0xd6d3ca); }
    luzesNoAnel(E, C, 4.4, yM - 0.3, 3.5, soc);
    // A FACHADA HISTÓRICA atrás da social: dois andares de arcos e janelas, a cornija, a torre do meio com o escudo
    const zF = -(HW + 8 + R.oFim + 7), wF = 2 * HL + 12, hF = 13, creme = 0xeadfc4, friso = 0xf6f2e6;
    caixa(E.L, 0, hF / 2, zF, wF, hF, 12, { todo: creme, y1: 0xb98a5a }, 0, ['y0']);
    const zFr = zF - 6.03;
    for (let x = -wF / 2 + 3.5; x < wF / 2 - 3; x += 5) {
      for (let k = 0; k <= 4; k++) { const a = k / 4 * Math.PI, w = 0.9; caixa(E.L, x + Math.cos(a) * 1.3, 3.2 + Math.sin(a) * 1.0, zFr, w, 0.9, 0.12, 0x2b2620); }   // o arco do térreo
      caixa(E.L, x, 1.6, zFr, 2.6, 3.2, 0.1, 0x2b2620);
      caixa(E.Lp, x, 8.2, zFr, 1.5, 2.4, 0.1, 0xeed9a0); caixa(E.L, x, 9.6, zFr - 0.05, 2, 0.35, 0.18, friso);   // a janela de cima com o frontão
      caixa(E.L, x + 2.5, hF / 2, zFr - 0.05, 0.5, hF, 0.25, friso);                                         // as pilastras
    }
    caixa(E.L, 0, hF - 0.28, zFr - 0.1, wF + 0.4, 0.64, 0.4, friso); caixa(E.L, 0, 5.4, zFr - 0.08, wF + 0.2, 0.35, 0.3, friso);   // a cornija passa 4 cm do telhado; o friso, 10 cm das pontas
    const hT = hF + 9;                                                    // a torre do meio
    caixa(E.L, 0, hT / 2, zF - 1.5, 14, hT, 10, { todo: creme, y1: 0xb98a5a }, 0, ['y0']);
    caixa(E.L, 0, hT + 1.2, zF - 1.5, 9, 2.4, 6, friso);
    bandeirao(E, 0, hT - 1.5, zF - 6.58, 7, 7, Math.PI);
    caixa(E.L, 0, 2.2, zF - 6.6, 4.5, 4.4, 0.12, 0x2b2620);
    // o morro no vão (atrás da cabeceira aberta): os patamares de terra e as casinhas coloridas
    E.pegada = medir(E);
    const xM = E.pegada[0] + 30;
    for (let k = 0; k < 7; k++) {
      const x0 = xM + k * 9, h = 3 + k * 3.2;
      caixa(E.L, x0 + 4.5, h / 2, 0, 9.5, h, 220 - k * 0.2, k % 2 ? 0x6f7f4a : 0x667645, 0, ['y0']);   // cada patamar 10 cm mais curto nas pontas (as frentes não se sobrepõem)
      for (let z = -104; z <= 104; z += 6.5) {
        if (hash(k, z, 4) < 0.18) { arvore(E.L, x0 + 4.5, z, h + 0.2, 1, 0x3f7a35); continue; }
        const hc = 3 + (hash(k, z, 5) < 0.4 ? 3 : 0), c = CASAS[Math.floor(hash(k, z, 6) * CASAS.length)];
        caixa(E.L, x0 + 4 + hash(k, z, 7), h + hc / 2, z, 6, hc, 5.4, { todo: c, y1: 0x9a6b4a }, 0, ['y0']);
        caixa(E.Lp, x0 + 4 + hash(k, z, 7) - 3.02, h + 1.5, z, 0.08, 0.9, 1.2, 0xeed9a0);
      }
    }
    E.livre = [[xM - 6, -116, xM + 70, 116]];
    E.chaoCor = 0x2b5a2f; E.corPatio = 0x8f8a7f;
  };

  // ------------------------------------------------------------------------------------------ 17. TOCA (Barradão)
  //   O "caldeirão" cavado no morro: um anel só de concreto, alto e inteiro, pintado em faixas nas cores do time (cadeira só na
  //   tribuna, com a marquise), e por fora o barranco de terra e grama subindo até quase a borda — o estádio parece enterrado na
  //   mata. As torres de luz em cima do barranco.
  NOMES.toca = 'Estádio da Toca';
  MODELOS.toca = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 8, HW + 8, 30, { nArc: 10, passo: 4 });
    const NN = C.N.length - 1;
    const trib = (i, lado) => lado === 'z-';
    const fora = (r, i, x, z) => x > HL && z > 10;
    const tc = { ocup: E.ocup, emPe: (r, lado) => (lado === 'z-' ? rnd() < 0.15 : rnd() < 0.75), time: timePadrao(E, fora) };
    const faixa = (r) => (Math.floor(r / 3) % 3 === 0 ? E.c2 : Math.floor(r / 3) % 3 === 1 ? E.c1 : tom(E.c1, 0.8));
    const R = arquibancada(E, { C, o0: 0, n: 30, y0: 1.3, dy: 0.58, dz: 0.86, chao: true, concreto: (r, j, lado) => (lado === 'z-' ? (r % 2 ? 0xb3b1aa : 0xaba9a2) : faixa(r)), assento: (r, i, info) => (info.lado === 'z-' ? (r % 2 ? E.c1 : E.c2) : null), torcida: tc, escadas: 6, corEscada: 0xe6e2d6 });
    muretaFaixa(E, C, -0.15, 1.25, 24);
    muro(E, C, R.oFim, 0, R.yTopo + 1.1, 0xa29f96, null, 0.4);
    // a marquise da tribuna
    const yM = R.yTopo + 4.6;
    teto(E, C, 6, R.oFim + 0.6, yM + 0.7, yM, 0.35, 0xc7c9cc, trib, 0x8f9398);
    for (let i = 0; i < NN; i++) if (trib(i, ladoDo(C, i)) && i % 3 === 0) radial(E, C, i, R.oFim + 0.02, yM, R.oFim + 0.38, yM, 0.4, yM - R.yTopo + 1, 0x8c9198);
    luzesNoAnel(E, C, 6.4, yM - 0.3, 3.5, trib);
    telao(E, 0, R.yTopo + 5.5, HW + 8 + R.oFim + 1, 14, 6, Math.PI, { pernas: true });
    // o barranco: patamares de grama descendo da borda até o chão (e a terra vermelha nos degraus)
    const oB = R.oFim + 0.4;
    for (let k = 0; k < 9; k++) {
      const o0 = oB + k * 3.2, y = (R.yTopo + 0.6) * (1 - k / 9);
      laje(E, C, o0, o0 + 3.2, y, y, y, (i) => ((i + k) % 5 ? 0x5a8a3e : 0x6c5a3a), null);
    }
    const morro = (d) => (R.yTopo + 0.6) * (1 - Math.min(9, Math.floor(d / 3.2)) / 9);   // a altura do barranco a d metros da borda
    for (let i = 0; i < NN; i += 3) { const d = 4 + hash(i, 1, 1) * 22, p = ponto(C.N[i], C.rb, oB + d); arvore(E.L, p[0], p[1], morro(d) + 2.5 + hash(i, 2, 2) * 2, 1 + hash(i, 3, 3) * 0.5, 0x3a7232); }
    for (let k = 0; k < 4; k++) { const n = C.N[Math.round((k + 0.5) * NN / 4) % NN], p = ponto(n, C.rb, oB + 6); torreLuz(E, p[0], p[1], morro(6) + 22, { cor: 0x8a9097 }); }
    E.chaoCor = 0x2b5a2f; E.corPatio = 0x5a8a3e; E.bairro = 'mata'; E.semEstac = true;
    E.pegada = medir(E, 6);
  };

  // ------------------------------------------------------------------------------------------ 18. ALTO (Couto Pereira)
  //   O clássico de concreto: a social de dois anéis com a MARQUISE pesada de concreto (as vigas aparentes por cima), a lateral de
  //   frente e a cabeceira da esquerda de um anel só, altas e descobertas, e a cabeceira da direita de dois anéis. As cadeiras em
  //   blocos na cor do time e branco; por fora, o muro branco com as faixas na cor do time e as torres de luz de concreto.
  NOMES.alto = 'Estádio do Alto';
  MODELOS.alto = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 8, HW + 8, 10, { nArc: 4, passo: 4 });
    const NN = C.N.length - 1, so = (...l) => (i, lado) => l.includes(lado);
    const fora = (r, i, x, z) => x > HL + 4 && z > 8;
    const tc = { ocup: E.ocup, emPe: (r, lado) => (lado === 'x-' ? rnd() < 0.85 : rnd() < 0.25), time: timePadrao(E, fora) };
    const branco = 0xf1f1ec, blocos = setores(E, 10, [E.c1, E.c1, branco]);
    const concreto = (r) => (r % 2 ? 0xa6a6a0 : 0x9f9f99);
    const dois = (i, lado) => lado === 'z-' || lado === 'x+' || lado === 'c+-';
    const um = (i, lado) => !dois(i, lado);
    // um anel só (a lateral de frente, a cabeceira da esquerda e os cantos dela): alto e descoberto
    const RU = arquibancada(E, { C, o0: 0, n: 30, y0: 1.3, dy: 0.6, dz: 0.86, chao: true, filtro: um, concreto, assento: blocos, torcida: tc, escadas: 6, corEscada: 0xe4e0d4 });
    // dois anéis (a social e a cabeceira da direita)
    const R1 = arquibancada(E, { C, o0: 0, n: 16, y0: 1.3, dy: 0.55, dz: 0.86, chao: true, filtro: dois, concreto, assento: blocos, torcida: tc, escadas: 6, corEscada: 0xe4e0d4 });
    muretaFaixa(E, C, -0.15, 1.25, 24);
    laje(E, C, R1.oFim, R1.oFim + 2, R1.yTopo + 0.3, R1.yTopo + 0.3, 0.3, 0x8f8f89, dois);
    const A2 = { C, o0: R1.oFim + 2, n: 18, y0: R1.yTopo + 4.4, dy: 0.72, dz: 0.86, filtro: dois, concreto, espessura: 0.5, assento: blocos, torcida: tc, escadas: 6, corEscada: 0xe4e0d4 };
    const R2 = arquibancada(E, A2);
    anelSuspenso(E, A2, R2, { tex: true, periodo: 24, fascia: 1.4, parapeito: 0.7, forro: 0x7a7a74, corFundo: 0x8c8c86, muro: 2 });
    vao(E, C, R1.oFim + 1.95, R1.yTopo + 0.3, A2.y0 - A2.dy - 1.8, 0x6e6e68, dois);
    muro(E, C, RU.oFim, 0, RU.yTopo + 1.3, (i) => (i % 2 ? branco : 0xe8e8e2), um, 0.4);
    muro(E, C, R2.oFim + 0.3, 0, R2.yTopo + 2.2, (i) => (i % 2 ? branco : 0xe8e8e2), dois, 0.4);
    for (const [o, f] of [[RU.oFim + 0.41, um], [R2.oFim + 0.71, dois]]) { muro(E, C, o, 3, 4.4, E.c1, f, 0.06); muro(E, C, o, 5.2, 5.8, E.c1, f, 0.06); }   // as faixas na cor do time
    // A MARQUISE da social: a laje de concreto em balanço e as vigas grossas por cima
    const soc = so('z-'), yM = R2.yTopo + 5.5;
    teto(E, C, 6, R2.oFim + 0.6, yM + 0.6, yM, 0.5, 0xc9c8c2, soc, 0x8e8d88);
    for (let i = 0; i < NN; i++) if (soc(i, ladoDo(C, i)) && i % 2 === 0) { aleta(E, C, i, [6, yM + 0.5], [6, yM + 0.8], [R2.oFim + 0.6, yM + 0.6], [R2.oFim + 0.6, yM + 3.6], 0.6, 0xbdbcb6); radial(E, C, i, R2.oFim + 0.32, yM, R2.oFim + 0.68, yM, 0.6, yM - R2.yTopo, 0xbdbcb6); }
    luzesNoAnel(E, C, 6.4, yM - 0.4, 3.5, soc);
    telao(E, -(HL + 8 + RU.oFim + 1.5), RU.yTopo + 6, 0, 13, 6, -Math.PI / 2, { pernas: true });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) torreLuz(E, sx * (HL + 21), sz * (HW + 21), 40, { concreto: true, cor: 0xc4c4be, cabeca: 8 });
    E.chaoCor = 0x2b5a2f; E.corPatio = 0x8f8a7f;
  };

  // ------------------------------------------------------------------------------------------ 19. FURACÃO (Arena da Baixada)
  //   A caixa fechada e em pé: quatro lados retos colados no campo, dois anéis bem inclinados com os camarotes entre eles e a
  //   cobertura que fecha quase tudo — com o TETO RETRÁTIL aberto (os trilhos atravessando o campo e as placas recolhidas em
  //   cima das cabeceiras). Grama sintética e, por fora, o vidro escuro com as lâminas na cor do time.
  NOMES.baixada = 'Arena do Furacão';
  MODELOS.baixada = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 7.5, HW + 7.5, 3, { nArc: 2, passo: 4 });
    const NN = C.N.length - 1;
    const fora = (r, i, x, z) => x < -(HL + 4) && z > 10;
    const tc = { ocup: E.ocup, emPe: (r, lado) => (lado === 'x+' ? rnd() < 0.85 : rnd() < 0.25), time: timePadrao(E, fora) };
    const esc = tom(E.c1, 0.75), concreto = (r) => (r % 2 ? 0x5e6168 : 0x575a61);
    const cad = (r) => (r % 3 === 0 ? 0x1f2125 : r % 2 ? E.c1 : esc);
    const R1 = arquibancada(E, { C, o0: 0, n: 16, y0: 1.3, dy: 0.62, dz: 0.84, chao: true, concreto, assento: cad, torcida: tc, escadas: 7, corEscada: 0xd6d2c6 });
    muretaFaixa(E, C, -0.15, 1.3, 24);
    const oC = R1.oFim, yC0 = R1.yTopo + 0.4, yC1 = yC0 + 3.4;
    laje(E, C, oC, oC + 2.2, yC0, yC0, 0.35, 0x6c7078);
    vao(E, C, oC + 2.2, yC0, yC1, 0x1b2a3c);
    for (let i = 0; i < NN; i += 2) radial(E, C, i, oC + 2.1, yC1, oC + 2.3, yC1, 0.16, yC1 - yC0, 0xdfe2e5);
    const A2 = { C, o0: oC + 2.2, n: 22, y0: yC1 + 1.3, dy: 0.84, dz: 0.84, concreto, espessura: 0.5, assento: cad, torcida: tc, escadas: 7, corEscada: 0xd6d2c6 };
    const R2 = arquibancada(E, A2);
    anelSuspenso(E, A2, R2, { tex: true, periodo: 24, fascia: 1.3, parapeito: 0.7, forro: 0x464a51, corFundo: 0x35383e, muro: 6.5 });
    // a cobertura (quase até a linha do campo) e o teto retrátil aberto
    const oT0 = -1.5, oT1 = R2.oFim + 1, yT = R2.yTopo + 6.5;
    teto(E, C, oT0, oT1, yT + 0.6, yT, 0.4, 0x3a3e45, null, 0x2f3238);
    laje(E, C, oT0 - 0.3, oT0 + 0.6, yT + 0.65, yT + 0.65, 1.0, 0x8f949b);
    luzesNoAnel(E, C, oT0 + 0.3, yT - 0.4, 3);
    const xR = HL + 7.5 + oT0, zR = HW + 7.5 + oT0;
    for (const s of [-1, 1]) {
      caixa(E.L, 0, yT + 3.2, s * (zR + 1.5), 2 * xR + 30, 3.2, 1.6, 0x9aa0a8);                       // o trilho (a viga que atravessa)
      for (let x = -xR; x <= xR; x += 7) viga(E.L, [x, yT + 1.7, s * (zR + 1.5)], [x + 3.5, yT + 4.7, s * (zR + 1.5)], 0.25, 0x9aa0a8);
      caixa(E.L, s * (xR + 1), yT + 2.6, 0, 18, 2.2, 2 * zR + 2, { todo: 0x4a5f73, y1: 0x8fa3b5 });   // as placas recolhidas em cima da cabeceira
      for (let z = -zR + 3; z < zR; z += 6) caixa(E.L, s * (xR + 1), yT + 3.75, z, 18.2, 0.2, 0.25, 0xd5d9dd);
    }
    for (const s of [-1, 1]) telao(E, s * (HL + 10), yT - 4, 0, 12, 6, s > 0 ? Math.PI / 2 : -Math.PI / 2, { cabos: 3 });
    // a fachada: vidro escuro e as lâminas na cor do time
    const oF = oT1 + 0.4;
    pele(E, C, oF, 0, yT + 1, 0x1f2a36);
    for (let i = 0; i < NN; i++) radial(E, C, i, oF + 0.1, yT + 1.2, oF + 1.1, yT + 1.2, 0.35, yT + 1.2, i % 2 ? E.c1 : esc);
    for (let y = 5; y < yT; y += 4.4) luzesNoAnel(E, C, oF + 0.05, y, 4.5, null, [3, 0.2, 0.1]);
    E.chaoCor = 0x255229; E.corPatio = 0x7f7a70;
  };

  // ------------------------------------------------------------------------------------------ 20. MANGUEIRAL (Mangueirão)
  //   O oval grande de concreto de dois anéis, descoberto, com a cobertura de lona branca só sobre as laterais (presa nos mastros),
  //   as RAMPAS EM ESPIRAL nos quatro cantos de fora e as mangueiras enormes fazendo túnel nas avenidas em volta.
  NOMES.mangueiral = 'Estádio do Mangueiral';
  MODELOS.mangueiral = (E) => {
    const HL = E.HL, HW = E.HW;
    const C = caminho(HL + 13, HW + 15, 44, { nArc: 14, passo: 4 });
    const NN = C.N.length - 1;
    const fora = (r, i, x, z) => x > HL + 8 && z < -6;
    const tc = { ocup: E.ocup, emPe: (r, lado) => (lado === 'x-' ? rnd() < 0.85 : rnd() < 0.25), time: timePadrao(E, fora) };
    const branco = 0xf0f0ea, cad = (r, i, info) => (Math.floor(info.s / 14) % 4 === 3 ? branco : r % 2 ? E.c1 : tom(E.c1, 0.86));
    const concreto = (r) => (r % 2 ? 0xa5a49d : 0x9e9d96);
    const R1 = arquibancada(E, { C, o0: 0, n: 17, y0: 1.4, dy: 0.5, dz: 0.92, chao: true, concreto, assento: cad, torcida: tc, escadas: 7, corEscada: 0xe6e2d6 });
    muretaFaixa(E, C, -0.15, 1.3, 28);
    laje(E, C, R1.oFim, R1.oFim + 2.6, R1.yTopo + 0.3, R1.yTopo + 0.3, 0.3, 0x93928b);
    const A2 = { C, o0: R1.oFim + 2.6, n: 26, y0: R1.yTopo + 4.6, dy: 0.64, dz: 0.9, concreto, espessura: 0.55, assento: (r, i, info) => tom(cad(r, i, info), 0.95), torcida: tc, escadas: 7, corEscada: 0xe6e2d6 };
    const R2 = arquibancada(E, A2);
    anelSuspenso(E, A2, R2, { tex: true, periodo: 30, fascia: 1.6, parapeito: 0.8, forro: 0x7d7c76, corFundo: 0x8d8c86, muro: 2.4 });
    vao(E, C, R1.oFim + 2.55, R1.yTopo + 0.3, A2.y0 - A2.dy - 2.2, 0x6f6e69);
    // a borda de concreto e a pele de fora com as faixas
    const oB = R2.oFim + 0.3, yB = R2.yTopo + 2.4;
    laje(E, C, oB - 0.2, oB + 1.8, yB + 0.3, yB, 0.9, 0xb3b2ab);
    pele(E, C, oB + 1.5, 0, yB - 0.6, (i) => (i % 2 ? 0x8d8c86 : 0x86857f));
    for (let y = 5; y < yB - 2; y += 6) laje(E, C, oB + 1.4, oB + 2.4, y, y, 0.4, 0xa9a8a1);
    // a lona branca sobre as laterais, presa em mastros inclinados
    const lat = (i, lado) => lado === 'z+' || lado === 'z-';
    const yL = yB + 9;
    teto(E, C, A2.o0 + 4, oB + 2, yL, yL - 3.5, 0.3, (i) => (i % 2 ? 0xf6f6f3 : 0xecece8), lat, 0xb7b9b6);
    for (let i = 0; i < NN; i++) if (lat(i, ladoDo(C, i)) && i % 3 === 0) { radial(E, C, i, oB + 1.43, yL + 5, oB + 2.2, yL + 5, 0.4, yL + 5, 0xd9dcdf); viga(E.L, ponto3(C.N[i], C.rb, oB + 1.8, yL + 5), ponto3(C.N[i], C.rb, A2.o0 + 4.2, yL + 0.2), 0.12, 0x50555c); }
    luzesNoAnel(E, C, A2.o0 + 4.4, yL - 0.4, 3.4, lat);
    // nas cabeceiras: as luzes em postes em cima da borda
    for (let i = 0; i < NN; i += 4) { if (lat(i, ladoDo(C, i))) continue; const n = C.N[i], p = ponto(n, C.rb, oB + 0.8), a = Math.atan2(n.nx, n.nz) + Math.PI / 2; caixa(E.L, p[0], yB + 4, p[1], 0.5, 8, 0.5, 0x8d9096); caixa(E.L, p[0], yB + 8.4, p[1], 4.4, 1.6, 0.6, 0x3a3f46, a); caixa(E.Lp, p[0] - n.nx * 0.35, yB + 8.4, p[1] - n.nz * 0.35, 4, 1.2, 0.3, 0xffffff, a); }
    for (const s of [-1, 1]) telao(E, s * (HL + 13 + oB - 2), yB + 5.5, 0, 15, 7, s > 0 ? Math.PI / 2 : -Math.PI / 2, { pernas: true });
    // AS RAMPAS EM ESPIRAL nos quatro cantos: o cilindro do miolo e a rampa dando voltas até a borda
    for (let k = 0; k < 4; k++) {
      const idx = []; C.N.forEach((m, j) => { if (m.canto === k && j < NN) idx.push(j); });
      const n = C.N[idx[idx.length >> 1]], c = ponto(n, C.rb, oB + 13), rr = 8, H = yB - 1;
      caixa(E.L, c[0], H / 2, c[1], 4.5, H, 4.5, 0xbab9b2);
      for (let t = 0; t < H; t += 0.5) {
        const a = t * 0.42, x = c[0] + Math.cos(a) * rr, z = c[1] + Math.sin(a) * rr;
        caixa(E.L, x, t + 0.25, z, 3.2, 0.5, 2.6, (t * 2) % 4 < 2 ? 0xc9c8c1 : 0xc1c0b9, a + Math.PI / 2);
        if ((t * 2) % 3 === 0) caixa(E.L, c[0] + Math.cos(a) * (rr + 1.4), t + 1.1, c[1] + Math.sin(a) * (rr + 1.4), 2.6, 1.2, 0.15, 0x9a9993, a + Math.PI / 2);   // o guarda-corpo
      }
      viga(E.L, [c[0] - n.nx * rr, H, c[1] - n.nz * rr], ponto3(n, C.rb, oB + 1.6, H), 2.4, 0xbab9b2);   // a passarela até a borda
    }
    E.chaoCor = 0x2b5a2f; E.corPatio = 0x8c877c; E.mangueiras = true;
  };

  // ============================================================================================ (7.5.2) OS ESTÁDIOS DA ESPANHA E DA INGLATERRA
  //   Os da Europa são outra escola: colados no campo (sem fosso nem pista), em pé, com dois ou três anéis e a cobertura chegando
  //   quase na linha. Cada um é inspirado num estádio de verdade, com nome e desenho próprios:
  //     castellana . Estadio de la Castellana: a caixa de três anéis toda fechada, o teto em anel, o telão de 360° embaixo dele e a
  //                  pele de lâminas prateadas por fora (Santiago Bernabéu)
  //     tresAneis .. Estadio de los Tres Anillos: o bowl oval gigante de três anéis, o de cima altíssimo, e as cadeiras em blocos
  //                  das duas cores com a sigla montada (Camp Nou)
  //     olas ....... Estadio de las Olas: o bowl com a cobertura em ondas e a lateral principal mais alta (Metropolitano)
  //     arco ....... Estadio del Arco: a caixa de dois anéis com o arco branco gigante por cima da lateral e a pele branca (San Mamés)
  //     vertical ... Estadio Vertical: o mais em pé de todos, a lateral de frente altíssima e só a tribuna coberta (Mestalla)
  //     municipal .. Estadio Municipal: o estádio espanhol de cidade média (dois anéis nas laterais, cabeceiras mais baixas)
  //     theatre .... The Theatre: as quatro arquibancadas com os cantos fechados e as treliças por cima do teto (Old Trafford)
  //     kop ........ Kop Park: a cabeceira de um anel só, enorme, a tribuna de três anéis e os cantos abertos (Anfield)
  //     bowl ....... The Bowl: o bowl de dois anéis com o anel de camarotes, o teto fino e a pele de vidro (Emirates)
  //     masts ...... Masts Arena: o bowl com o teto pendurado por cabos em mastros por fora (Etihad)
  //     wall ....... Southwall Stadium: a cabeceira de um anel só gigante (a "parede") e o resto em três anéis (Tottenham)
  //     towns ...... Town Ground: o estádio inglês clássico, quatro arquibancadas soltas e as torres de luz nos cantos
  //     brick ...... Old Brick Ground: o estádio antigo de bairro, baixinho, com a fachada de tijolo e o telhado de duas águas
  const MODELOS_BR = Object.keys(MODELOS);   // o "sem modelo" (modeloDoTime) continua sorteando só entre os de cá
  const ehBranco = (c) => rgb(num(c)).every((v) => v > 200);
  const corCadeira = (E) => (ehBranco(E.c1) ? (luma(E.c2) < 150 ? E.c2 : 0xd2d6dc) : E.c1);   // time de branco: a 2ª cor (se for forte) ou prata
  // as torres de luz nos cantos abertos
  function torresDeLuz(E, ax, az, H) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * ax, z = sz * az;
      caixa(E.L, x, H / 2, z, 0.9, H, 0.9, 0x595e66);
      caixa(E.L, x, H + 1, z, 5, 2.4, 0.8, 0x3a3f46, Math.atan2(-z, -x) + Math.PI / 2);
      caixa(E.Lp, x - sx * 0.3, H + 1, z - sz * 0.3, 4.4, 2, 0.5, 0xffffff, Math.atan2(-z, -x) + Math.PI / 2);
    }
  }
  // (8.4.0, pedido do Herick: "alguns estádios têm uns bugs bem leves") a parede entre duas alturas num anel, dos dois lados: fecha os vãos por onde,
  //   na cena de fora, dava para ver a grama e as cadeiras do outro lado (entre um anel e outro e entre o último degrau e a cobertura).
  //   porta: 1 vidro escuro em faixa (o fundo do último anel) · 0 a parede do corredor de circulação, com as saídas
  function vedar(E, C, o, y0, y1, vidro, filtro) {
    const alto = typeof y1 === 'function' ? y1 : () => y1;
    for (let i = 0; i < C.N.length - 1; i++) {
      if (filtro && !filtro(i, ladoDo(C, i))) continue;
      const a = C.N[i], b = C.N[i + 1], ya = alto(a.s), yb = alto(b.s); if (Math.min(ya, yb) - y0 < 0.3) continue;
      const p = ponto(a, C.rb, o), q = ponto(b, C.rb, o), r0 = ponto(a, C.rb, o + 0.16), r1 = ponto(b, C.rb, o + 0.16);
      hexa(E.L, [[p[0], y0, p[1]], [q[0], y0, q[1]], [p[0], ya, p[1]], [q[0], yb, q[1]], [r0[0], y0, r0[1]], [r1[0], y0, r1[1]], [r0[0], ya, r0[1]], [r1[0], yb, r1[1]]], vidro ? (i % 2 ? 0x2c3a47 : 0x33434f) : (i % 4 === 1 ? 0x24282e : 0x585d65), ['y0', 'y1', 'x0', 'x1']);
      if (vidro && i % 2 === 0) radial(E, C, i, o - 0.05, ya, o + 0.25, ya, 0.22, ya - y0, 0x9aa0a8);
    }
  }
  // O CONSTRUTOR COMUM: cada lado com os seus anéis (op.lados['z-'] = [fileiras do 1º, do 2º, do 3º]; 0 ou nada = não tem),
  //   os cantos (op.cantos, ou null = abertos), as coberturas e as luzes. Devolve, por lado, o anel de cima (R) e a cobertura.
  //   op = { recuo, rb, nArc, lados, cantos, dy: [por anel], dz, vao: [por anel], assento(r, i, info, anel), concreto, camarotes,
  //          teto: { lados ('todos' ou lista), cor, baixo, folga, frente, desce }, fora, organizada, forro, corFundo }
  function tribunas(E, op) {
    if (E.pista) {   // com pista de atletismo em volta: a arquibancada fica do lado de fora da borda da pista, também nos cantos
      const P = E.pista, rec0 = Math.max(P.ox - E.HL, P.oz - E.HW) + 1;
      if (op.recuo < rec0) op = Object.assign({}, op, { recuo: rec0 });
      // as duas curvas são concêntricas na diagonal: com d metros de folga no lado reto, o raio do canto cabe até ro + (√2·d − m)/(√2 − 1)
      const d = Math.min(E.HL + op.recuo - P.ox, E.HW + op.recuo - P.oz), m = Math.min(0.9, d), lim = P.ro + (Math.SQRT2 * d - m) / (Math.SQRT2 - 1);
      if (op.rb > lim) op = Object.assign({}, op, { rb: Math.max(1, lim) });
      const dy0 = (op.dyLado && op.dyLado['z-']) || (op.dy || [0.55])[0], fil = Math.ceil((2.7 - 1.3) / dy0);   // quantas fileiras a porta do vestiário ocupa (até o degrau passar por cima dela)
      E.porta = { z: E.HW + op.recuo, fundo: fil * (op.dz || 0.88) };
    }
    if (!E.chaoAte) E.chaoLim = [E.HL + op.recuo + 1.2, E.HW + op.recuo + 1.2];      // (8.4.0) a grama em volta do campo para embaixo do 1º degrau (antes saía por fora do estádio, no meio da calçada)
    const HL = E.HL, HW = E.HW, C = caminho(HL + op.recuo, HW + op.recuo, op.rb, { nArc: op.nArc || 6, passo: op.passo || 4 });
    const fora = op.fora || ((r, i, x, z, lado) => lado === 'x+' && z > 6);
    const org = op.organizada || 'x-';
    const tc = { ocup: E.ocup, emPe: (r, lado) => rnd() < (lado === org ? 0.82 : 0.16), time: timePadrao(E, fora) };
    const conf = (l) => (l[0] === 'c' ? op.cantos : op.lados[l]);
    const grupos = {};
    for (const l of ['z-', 'z+', 'x-', 'x+', 'c++', 'c+-', 'c-+', 'c--']) { const v = conf(l); if (!v || !v[0]) continue; const k = v.join(','); (grupos[k] = grupos[k] || []).push(l); }
    const dy = op.dy || [0.55, 0.72, 0.82], vao = op.vao || [0, 4.6, 4.0], res = {};
    for (const k in grupos) {
      const ls = grupos[k], filtro = (i, lado) => ls.includes(lado), ns = k.split(',').map(Number).filter((n) => n > 0);
      let R = null; const Rs = [];
      ns.forEach((n, a) => {
        const base = { C, n, dz: op.dz || 0.88, filtro, concreto: op.concreto || ((r) => (r % 2 ? 0x6a6d73 : 0x63666c)),
          assento: (r, i, info) => op.assento(r, i, info, a, n), torcida: tc, escadas: 6, corEscada: 0xd0ccbe };
        if (a === 0) {
          R = arquibancada(E, Object.assign(base, { o0: 0, y0: 1.3, dy: (op.dyLado && op.dyLado[ls[0]]) || dy[0], chao: true }));
          muretaFaixa(E, C, -0.15, 1.25, 24, filtro);
        } else {
          const oC = R.oFim, yC = R.yTopo + 0.3;
          laje(E, C, oC, oC + 1.8, yC, yC, 0.3, 0x7b7e84, filtro);
          if (op.camarotes && a === 1) for (let i = 0; i < C.N.length - 1; i++) {   // o vidro dos camarotes entre o 1º e o 2º anel
            if (!filtro(i, ladoDo(C, i))) continue;
            const p = ponto(C.N[i], C.rb, oC + 1.8), q = ponto(C.N[i + 1], C.rb, oC + 1.8), y1 = yC + vao[a] - 1.6;
            face(E.L, [p[0], yC, p[1]], [q[0], yC, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], [p[0] * 1.3, yC + 1, p[1] * 1.3], 0x1f3a56);
            if (i % 2 === 0) caixa(E.L, p[0], (yC + y1) / 2, p[1], 0.2, y1 - yC, 0.2, 0xd8dbdf);
          }
          vedar(E, C, oC + 1.82, yC, yC + vao[a] - 1.3, 0, filtro);                 // (8.4.0) o corredor entre os anéis fechado por trás
          const A = Object.assign(base, { o0: oC + 1.8, y0: yC + vao[a], dy: dy[a], espessura: 0.5 });
          R = arquibancada(E, A);
          anelSuspenso(E, A, R, { tex: true, periodo: 24, fascia: 1.4, parapeito: 0.7, forro: op.forro || 0x50545b, corFundo: op.corFundo || 0x3b3f46, muro: 2.4 });
        }
        Rs.push(R);
      });
      if (Rs.length === 1) for (let i = 0; i < C.N.length - 1; i++) {   // um anel só: o muro de trás
        if (!filtro(i, ladoDo(C, i))) continue;
        const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, R.oFim), q = ponto(b, C.rb, R.oFim), r0 = ponto(a, C.rb, R.oFim + 0.4), r1 = ponto(b, C.rb, R.oFim + 0.4), yt = R.yTopo + 1.6;
        hexa(E.L, [[p[0], 0, p[1]], [q[0], 0, q[1]], [p[0], yt, p[1]], [q[0], yt, q[1]], [r0[0], 0, r0[1]], [r1[0], 0, r1[1]], [r0[0], yt, r0[1]], [r1[0], yt, r1[1]]], op.corFundo || 0x4a4e55, ['y0']);
      }
      // a cobertura do grupo
      const T = op.teto, cobre = T && (T.lados === 'todos' || ls.some((l) => T.lados.includes(l) || (l[0] === 'c' && T.lados.includes('c'))));
      let yT = null, oT1 = R.oFim + 1;
      if (cobre && !T.propria) {
        const fT = (i, lado) => filtro(i, lado) && (T.lados === 'todos' || T.lados.includes(lado) || (lado[0] === 'c' && T.lados.includes('c')));
        yT = R.yTopo + (T.folga || 6.5);
        const oT0 = T.frente != null ? T.frente : 3, des = T.desce != null ? T.desce : 1.6;
        teto(E, C, oT0, oT1, yT, yT - des, 0.4, T.cor || 0xd9dce0, fT, T.baixo || 0x8f949b);
        laje(E, C, oT0 - 0.3, oT0 + 0.5, yT + 0.2, yT + 0.2, 0.9, T.borda || 0x50545b, fT);
        for (let i = 0; i < C.N.length - 1; i += 2) if (fT(i, ladoDo(C, i))) {
          radial(E, C, i, oT0, yT - 0.4, oT1, yT - des - 0.4, 0.3, 0.9, T.costela || 0x7d828a);
          if (i % 4 === 0) radial(E, C, i, R.oFim + 0.3, R.yTopo + 2, R.oFim + 0.7, yT - des - 0.8, 0.6, R.yTopo + 2 - (yT - des - 0.8) + 0.4, 0x8d9197);
        }
        luzesNoAnel(E, C, oT0 + 0.5, yT - 0.75, 3.6, fT);
        vedar(E, C, R.oFim + 0.34, R.yTopo + 1.5, yT - des - 0.35, 1, fT);           // (8.4.0) do último degrau até a cobertura
      }
      for (const l of ls) res[l] = { R, Rs, ns, yT, oT1 };
    }
    return { C, res };
  }
  // (8.4.0) para quem monta a própria cobertura: o fundo de cada lado fechado até ela (y: a altura, ou uma função do comprimento)
  function fecharAteOTeto(E, T, y) { const feitos = new Set(); for (const l in T.res) { const q = T.res[l]; if (feitos.has(q.R)) continue; feitos.add(q.R); vedar(E, T.C, q.R.oFim + 0.34, q.R.yTopo + 1.5, y, 1, (i, lado) => T.res[lado] && T.res[lado].R === q.R); } }
  // a sigla do mandante montada nas cadeiras de um lado (z+ / z- / x+ / x-): devolve f(r, info, n) -> true onde vai a letra
  function siglaNasCadeiras(E, lado, larg) {
    const txt = String(E.M.sigla || E.M.nome || '').toUpperCase().slice(0, 4), m = mapaTexto(txt, txt.length * 9, 11);
    return (r, info, n) => {
      if (info.lado !== lado) return false;
      const t = lado === 'z+' ? -info.x : lado === 'z-' ? info.x : lado === 'x+' ? -info.z : info.z;
      return m((t + larg / 2) / larg, 0.08 + 0.84 * (1 - (r + 0.5) / n));
    };
  }
  // a pele de fora em lâminas horizontais (do chão até y1), uma a cada passo
  function laminas(E, C, o, y1, passo, cor, cor2, filtro) {
    for (let y = 2; y < y1; y += passo) laje(E, C, o, o + 0.7, y, y, 0.45, (Math.round(y / passo) % 2 ? cor : cor2), filtro);
    for (let i = 0; i < C.N.length - 1; i += 3) if (!filtro || filtro(i, ladoDo(C, i))) radial(E, C, i, o + 0.1, y1, o + 0.5, 0.2, 0.3, y1 - 0.2, tom(cor, 0.8));
  }

  // ------------------------------------------------------------------------------------------ CASTELLANA (Santiago Bernabéu)
  NOMES.castellana = 'Estadio de la Castellana';
  MODELOS.castellana = (E) => {
    const cc = corCadeira(E), claro = mistura(cc, 0xffffff, 0.3);
    const T = tribunas(E, { recuo: 7, rb: 6, nArc: 4, lados: { 'z-': [15, 13, 15], 'z+': [15, 13, 15], 'x-': [15, 12, 13], 'x+': [15, 12, 13] }, cantos: [15, 12, 13],
      dy: [0.56, 0.74, 0.86], vao: [0, 5.2, 4.2], camarotes: true, organizada: 'x+',
      assento: (r, i, info, a) => (a === 1 ? (r % 2 ? claro : cc) : hash(Math.floor(info.s / 4), r, 3 + a) < 0.1 ? E.c2 : r % 2 ? cc : tom(cc, 0.9)),
      teto: { lados: [], propria: true } });
    // o teto em anel por cima de tudo (fechado nos lados, a abertura em cima do campo) e o telão de 360° pendurado na borda
    const C = T.C; let yMax = 0, oMax = 0;
    for (const l in T.res) { yMax = Math.max(yMax, T.res[l].R.yTopo); oMax = Math.max(oMax, T.res[l].R.oFim); }
    const yT = yMax + 7, oT0 = 2.5, oT1 = oMax + 2;
    teto(E, C, oT0, oT1, yT, yT - 1, 0.5, (i) => (i % 2 ? 0xd2d5da : 0xc8cbd0), null, 0x9aa0a8);
    laje(E, C, oT0 - 0.4, oT0 + 0.6, yT + 0.3, yT + 0.3, 1.2, 0x8a8f96);
    for (let i = 0; i < C.N.length - 1; i += 2) radial(E, C, i, oT0, yT - 0.5, oT1, yT - 1.4, 0.3, 1.1, 0x7d828a);
    luzesNoAnel(E, C, oT0 + 0.7, yT - 0.9, 3.2);
    fecharAteOTeto(E, T, yT - 1.5);
    for (let i = 0; i < C.N.length - 1; i++) {                          // o telão em anel (a textura do telão repetida em volta)
      const a = C.N[i], b = C.N[i + 1], p = ponto(a, C.rb, oT0 + 0.2), q = ponto(b, C.rb, oT0 + 0.2), u0 = -a.s / 22, u1 = -b.s / 22;
      face(E.Lt, [p[0], yT - 4.6, p[1]], [q[0], yT - 4.6, q[1]], [q[0], yT - 1.2, q[1]], [p[0], yT - 1.2, p[1]], [p[0] + a.nx * 6, yT - 3, p[1] + a.nz * 6], null, [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]);
    }
    // por fora: a pele de lâminas prateadas, do chão até o teto
    laminas(E, C, oT1 + 0.2, yT, 2.2, 0xd6d9de, 0xb8bcc2);
    E.txtTelao = 'LIGA'; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ TRES ANILLOS (Camp Nou)
  NOMES.tresAneis = 'Estadio de los Tres Anillos';
  MODELOS.tresAneis = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? tom(cc, 0.75) : E.c2, sig = siglaNasCadeiras(E, 'z+', 40);
    const T = tribunas(E, { recuo: 11, rb: 34, nArc: 12, lados: { 'z-': [16, 14, 22], 'z+': [16, 14, 22], 'x-': [16, 14, 22], 'x+': [16, 14, 22] }, cantos: [16, 14, 22],
      dy: [0.48, 0.64, 0.78], vao: [0, 4.4, 4.0], organizada: 'x-',
      assento: (r, i, info, a, n) => {
        if (a === 2 && sig(r, info, n)) return 0xf2f2ee;                // a sigla montada no anel de cima, de frente para a tribuna
        const blocos = Math.floor(info.s / 14) % 2;
        return a === 0 ? (blocos ? cc : c2) : a === 1 ? (blocos ? c2 : cc) : (blocos ? cc : c2);
      },
      teto: { lados: 'todos', frente: 0, folga: 5, desce: 0.8, cor: 0xe8eaec, baixo: 0xa3a8ae } });
    // o teto só cobre o anel de cima: a borda dele recua (o teto de verdade é um anel fino lá em cima)
    const R = T.res['z-'].R;
    for (const s of [-1, 1]) telao(E, s * (E.HL + 11 + R.oFim - 4), R.yTopo + 2.4, 0, 16, 7, s > 0 ? Math.PI / 2 : -Math.PI / 2, { pernas: false });
    pele(E, T.C, R.oFim + 1.4, 0, R.yTopo + 2, (i) => (i % 2 ? 0xc8c4bb : 0xbdb9b0));
    for (let i = 0; i < T.C.N.length - 1; i += 2) radial(E, T.C, i, R.oFim + 1.5, R.yTopo + 1.8, R.oFim + 2.2, 0.3, 0.8, R.yTopo + 1.6, 0xa8a49b);
    E.txtTelao = 'LIGA'; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ OLAS (Metropolitano)
  NOMES.olas = 'Estadio de las Olas';
  MODELOS.olas = (E) => {
    const cc = corCadeira(E), sig = siglaNasCadeiras(E, 'z+', 46);
    const T = tribunas(E, { recuo: 8, rb: 20, nArc: 8, lados: { 'z-': [16, 22], 'z+': [16, 15], 'x-': [17, 13], 'x+': [17, 13] }, cantos: [16, 13],
      dy: [0.55, 0.76], vao: [0, 4.8], camarotes: true, organizada: 'x-',
      assento: (r, i, info, a, n) => (a === 0 && sig(r, info, n) ? 0xf2f2ee : hash(Math.floor(info.s / 3), r, 9) < 0.08 ? tom(cc, 0.75) : cc),
      teto: { lados: [], propria: true } });
    // a cobertura em ondas: a altura sobe e desce em volta do estádio (cada pedaço é uma placa com as duas pontas na sua altura)
    const C = T.C; let yMax = 0, oMax = 0;
    for (const l in T.res) { yMax = Math.max(yMax, T.res[l].R.yTopo); oMax = Math.max(oMax, T.res[l].R.oFim); }
    const onda = (s) => yMax + 7 + 3.2 * Math.sin(s / C.total * Math.PI * 6), oT0 = 2.5, oT1 = oMax + 3;
    fecharAteOTeto(E, T, (sq) => onda(sq) - 2.2);
    for (let i = 0; i < C.N.length - 1; i++) {
      const a = C.N[i], b = C.N[i + 1], ya = onda(a.s), yb = onda(b.s);
      const p0 = ponto(a, C.rb, oT0), p1 = ponto(b, C.rb, oT0), q0 = ponto(a, C.rb, oT1), q1 = ponto(b, C.rb, oT1);
      const P = [[p0[0], ya - 0.4, p0[1]], [p1[0], yb - 0.4, p1[1]], [p0[0], ya, p0[1]], [p1[0], yb, p1[1]], [q0[0], ya - 2.4, q0[1]], [q1[0], yb - 2.4, q1[1]], [q0[0], ya - 2, q0[1]], [q1[0], yb - 2, q1[1]]];
      hexa(E.L, P, i % 2 ? 0xeef0f2 : 0xe4e7ea, ['x0', 'x1', 'y0']);
      face(E.Lr, P[0], P[1], P[5], P[4], [P[0][0], ya + 10, P[0][2]], tom(E.c1, 0.55));      // por baixo, a cor do time escurecida
      caixa(E.L, (p0[0] + p1[0]) / 2, (ya + yb) / 2 + 0.2, (p0[1] + p1[1]) / 2, 0.6, 1, 0.6, 0x50545b);
      if (i % 3 === 0) radial(E, C, i, oT1 - 0.6, ya - 2.4, oT1 - 0.2, 0.2, 0.7, ya - 2.6, 0x9ca0a6);
    }
    luzesNoAnel(E, C, oT0 + 0.5, yMax + 6, 3.4);
    for (const s of [-1, 1]) telao(E, s * (E.HL + 18), yMax + 1.5, 0, 14, 6.5, s > 0 ? Math.PI / 2 : -Math.PI / 2, { cabos: 4 });
    pele(E, C, oMax + 0.6, 0, yMax + 2, (i) => (i % 2 ? 0x9aa3ad : 0x8e97a1));
    E.txtTelao = 'LIGA'; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ ARCO (San Mamés)
  NOMES.arco = 'Estadio del Arco';
  MODELOS.arco = (E) => {
    const cc = corCadeira(E);
    const T = tribunas(E, { recuo: 7, rb: 4, nArc: 3, lados: { 'z-': [15, 16], 'z+': [15, 16], 'x-': [16, 14], 'x+': [16, 14] }, cantos: [15, 14],
      dy: [0.58, 0.78], vao: [0, 5], camarotes: true, organizada: 'x-',
      assento: (r, i, info, a) => (a === 1 && r % 5 === 4 ? 0xeeeeea : r % 2 ? cc : tom(cc, 0.9)),
      teto: { lados: 'todos', cor: 0xf4f4f2, baixo: 0xb8bcc2, borda: 0xe8e8e6, costela: 0xd8dade, folga: 6 } });
    // a pele branca de painéis por fora e o ARCO branco por cima da lateral dos bancos (z-)
    const C = T.C, Rz = T.res['z-'];
    pele(E, C, Rz.oT1 + 0.4, 0, Rz.yT, (i) => (i % 2 ? 0xf2f2f0 : 0xe2e5e8));
    const zA = -(E.HW + 7 + Rz.R.oFim * 0.55), x0 = E.HL + 16, yb = Rz.yT + 0.5, alt = 22, N = 18;
    let prev = null;
    for (let k = 0; k <= N; k++) {
      const t = k / N, x = -x0 + 2 * x0 * t, y = yb + alt * Math.sin(Math.PI * t), p = [x, y, zA];
      if (prev) viga(E.L, prev, p, 2.6, 0xf6f6f4);
      if (k > 0 && k < N && k % 3 === 0) viga(E.L, p, [x, yb, zA + (k % 6 ? 6 : -6)], 0.25, 0xbfc3c8);   // os tirantes que seguram o teto
      prev = p;
    }
    for (const s of [-1, 1]) caixa(E.L, s * x0, yb / 2, zA, 3, yb, 3, 0xe6e6e2);   // os pés do arco
    E.txtTelao = 'LIGA'; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ VERTICAL (Mestalla)
  NOMES.vertical = 'Estadio Vertical';
  MODELOS.vertical = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xe8e8e4 : E.c2;
    const T = tribunas(E, { recuo: 6, rb: 3, nArc: 2, lados: { 'z-': [14, 16], 'z+': [14, 26], 'x-': [20, 12], 'x+': [20] }, cantos: [14, 10],
      dy: [0.7, 0.92], dz: 0.8, vao: [0, 4.2], organizada: 'x-',
      assento: (r, i, info, a) => (info.lado === 'x-' ? (r % 3 === 0 ? c2 : cc) : a === 1 && Math.floor(info.s / 10) % 3 === 0 ? c2 : cc),
      teto: { lados: ['z-'], folga: 5.5, cor: 0x55595f, baixo: 0x6a6e75 } });
    const R = T.res['x+'].R;
    telao(E, E.HL + 6 + R.oFim + 1.5, R.yTopo + 6.5, 0, 15, 7, Math.PI / 2, { pernas: true });
    torresNoCanto(E, T, 40);   // (9.6.8) atrás da arquibancada do canto (furava o anel de cima)
    E.txtTelao = 'LIGA'; E.bairro = 'cidade'; E.esplanada = 8; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ MUNICIPAL (o espanhol de cidade média)
  //   Três jeitos (o mesmo clube cai sempre no mesmo): com a tribuna coberta, com as duas laterais cobertas ou todo coberto.
  NOMES.municipal = 'Estadio Municipal';
  MODELOS.municipal = (E) => {
    const v = (typeof sementeDe === 'function' ? sementeDe('mun|' + (E.M.nome || '')) : 0) % 3, cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xe6e6e2 : E.c2;
    tribunas(E, { recuo: 7.5, rb: v === 2 ? 16 : 8, nArc: 5, lados: { 'z-': [15, 12], 'z+': [15, v === 1 ? 12 : 8], 'x-': [17, v === 2 ? 8 : 0], 'x+': [17] }, cantos: v === 2 ? [15, 8] : [12],
      dy: [0.56, 0.74], vao: [0, 4.4], organizada: 'x-',
      assento: (r, i, info) => ((Math.floor(info.s / 9) + (r >> 2)) % 4 === 0 ? c2 : cc),
      teto: { lados: v === 0 ? ['z-'] : v === 1 ? ['z-', 'z+'] : 'todos', folga: 5.5, cor: 0xdfe2e6, baixo: 0x9aa0a8 } });
    telao(E, -(E.HL + 7.5 + 19), 15, 0, 13, 6, -Math.PI / 2, { pernas: true });
    if (v !== 2) torresDeLuz(E, E.HL + 15, E.HW + 15, 34);
    E.txtTelao = 'LIGA'; E.bairro = 'bairro'; E.esplanada = 10; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ THEATRE (Old Trafford)
  NOMES.theatre = 'The Theatre';
  MODELOS.theatre = (E) => {
    const cc = corCadeira(E), sig = siglaNasCadeiras(E, 'x-', 40);
    const T = tribunas(E, { recuo: 6, rb: 9, nArc: 5, lados: { 'z-': [14, 12], 'z+': [14, 14, 11], 'x-': [14, 14], 'x+': [14, 14] }, cantos: [14, 12],
      dy: [0.56, 0.74, 0.84], vao: [0, 4.8, 4.2], camarotes: true, organizada: 'x+',
      assento: (r, i, info, a, n) => (a === 1 && sig(r, info, n) ? 0xf2f2ee : cc),
      teto: { lados: 'todos', cor: 0x9ba0a7, baixo: 0x6c7178, borda: 0x3d4148, costela: 0x5a5f66, folga: 6.2, desce: 2.2 } });
    // as treliças por cima do teto (a marca de fora): uma viga alta em cada lado, com os montantes
    const C = T.C;
    for (let i = 0; i < C.N.length - 1; i += 3) {
      const l = ladoDo(C, i), r = T.res[l]; if (!r || !r.yT) continue;
      const n = C.N[i], o0 = 4, o1 = r.oT1 - 1, y0 = r.yT + 0.2, y1 = r.yT - 2;
      viga(E.L, ponto3(n, C.rb, o0, y0 + 0.2), ponto3(n, C.rb, o1, y1 + 4.5), 0.35, 0x2f3238);
      viga(E.L, ponto3(n, C.rb, (o0 + o1) / 2, (y0 + y1) / 2), ponto3(n, C.rb, (o0 + o1) / 2, (y0 + y1 + 4.5) / 2 + 2.3), 0.25, 0x2f3238);
    }
    for (const l in T.res) { const r = T.res[l]; if (!r.yT) continue; pele(E, C, r.oT1 + 0.3, 0, r.yT - 1.5, (i) => (i % 2 ? 0x8a3a2e : 0x7e342a), (i, lado) => lado === l); }   // a fachada de tijolo
    for (let i = 1; i < C.N.length - 1; i++) {                                                 // (8.4.0) a coluna de tijolo onde duas fachadas de alturas diferentes se encontram (sobrava uma fresta)
      const a = T.res[ladoDo(C, i - 1)], b = T.res[ladoDo(C, i)]; if (!a || !b || a === b || a.R === b.R) continue;
      const o0 = Math.min(a.oT1, b.oT1) - 0.4, o1 = Math.max(a.oT1, b.oT1) + 0.9, y = Math.max(a.yT, b.yT) - 1.2; radial(E, C, i, o0, y, o1, y, 1.3, y, 0x6e2c23);
    }
    for (const s of [-1, 1]) telao(E, s * (E.HL + 6 + 3), T.res['x+'].yT - 6, 0, 12, 5.5, s > 0 ? Math.PI / 2 : -Math.PI / 2, { cabos: 4 });
    E.txtTelao = 'LEAGUE'; E.bairro = 'cidade'; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ KOP (Anfield)
  NOMES.kop = 'Kop Park';
  MODELOS.kop = (E) => {
    const cc = corCadeira(E), esc = mapaEscudo(E, 28), n0 = 38;
    const T = tribunas(E, { recuo: 6, rb: 1, nArc: 2, lados: { 'z-': [14, 13, 12], 'z+': [13, 10], 'x-': [n0], 'x+': [13, 10] }, cantos: null,
      dy: [0.56, 0.74, 0.86], dyLado: { 'x-': 0.6 }, vao: [0, 4.6, 4.2], camarotes: true, organizada: 'x-',
      assento: (r, i, info, a, n) => {
        if (info.lado === 'x-') { const lq = 26, u = (info.z + lq / 2) / lq, v = 1 - (r + 0.5) / n; const k = u >= 0 && u <= 1 && v > 0.2 ? esc(u, (v - 0.2) / 0.8) : null; return k != null ? k : cc; }
        return r % 6 === 5 ? tom(cc, 0.82) : cc;
      },
      teto: { lados: 'todos', cor: 0xd8dbdf, baixo: 0x8f949b, folga: 6, desce: 2 } });
    torresDeLuz(E, E.HL + 12, E.HW + 12, 30);
    E.txtTelao = 'LEAGUE'; E.bairro = 'bairro'; E.esplanada = 6; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ BOWL (Emirates)
  NOMES.bowl = 'The Bowl';
  MODELOS.bowl = (E) => {
    const cc = corCadeira(E);
    const T = tribunas(E, { recuo: 9, rb: 30, nArc: 12, lados: { 'z-': [17, 19], 'z+': [17, 19], 'x-': [17, 19], 'x+': [17, 19] }, cantos: [17, 19],
      dy: [0.54, 0.74], vao: [0, 6.2], camarotes: true, organizada: 'x-',
      assento: (r, i, info, a) => (hash(Math.floor(info.s / 6), r, 4) < 0.06 ? 0xf2f2ee : a === 1 && r % 4 === 0 ? tom(cc, 0.85) : cc),
      teto: { lados: 'todos', cor: 0xf0f2f4, baixo: 0xc9d2da, borda: 0xf6f6f4, costela: 0xe0e3e6, folga: 6.5, frente: 4, desce: 1.2 } });
    const C = T.C, r = T.res['z-'];
    laminas(E, C, r.oT1 + 0.3, r.yT - 1, 4, 0x3a5a72, 0x46667e);              // a pele de vidro
    for (const s of [-1, 1]) telao(E, s * (E.HL + 9 + r.R.oFim - 6), r.yT - 4.5, s * 14, 11, 5, s > 0 ? Math.PI / 2 : -Math.PI / 2, { cabos: 3 });
    E.txtTelao = 'LEAGUE'; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ MASTS (Etihad)
  NOMES.masts = 'Masts Arena';
  MODELOS.masts = (E) => {
    const cc = corCadeira(E);
    const T = tribunas(E, { recuo: 9, rb: 22, nArc: 8, lados: { 'z-': [16, 14, 10], 'z+': [16, 14], 'x-': [16, 14, 10], 'x+': [16, 14, 10] }, cantos: [16, 14],
      dy: [0.55, 0.74, 0.84], vao: [0, 5, 4.2], camarotes: true, organizada: 'x+',
      assento: (r, i, info, a) => (a === 2 ? tom(cc, 0.85) : r % 7 === 6 ? 0xe8e8e4 : cc),
      teto: { lados: 'todos', cor: 0xc9ced4, baixo: 0x8c939b, folga: 6.5, desce: 1.8 } });
    // os mastros por fora, com os cabos até a borda do teto
    const C = T.C, H = Math.max(...Object.values(T.res).map((r) => r.yT || 0)) + 22;
    for (let i = 0; i < C.N.length - 1; i += Math.max(4, Math.floor((C.N.length - 1) / 12))) {
      const l = ladoDo(C, i), r = T.res[l] || T.res['z+']; if (!r.yT) continue;
      const n = C.N[i], m = ponto(n, C.rb, r.oT1 + 9);
      viga(E.L, [m[0], 0, m[1]], [m[0], H, m[1]], 1.1, 0xb8bdc4);
      viga(E.L, [m[0], H, m[1]], ponto3(n, C.rb, 5, r.yT), 0.12, 0x3a3e45);
      viga(E.L, [m[0], H, m[1]], ponto3(n, C.rb, r.oT1, r.yT - 1.8), 0.12, 0x3a3e45);
    }
    E.txtTelao = 'LEAGUE'; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ WALL (Tottenham Hotspur Stadium)
  NOMES.wall = 'Southwall Stadium';
  MODELOS.wall = (E) => {
    const cc = corCadeira(E);
    const T = tribunas(E, { recuo: 7, rb: 10, nArc: 5, lados: { 'z-': [15, 15, 11], 'z+': [15, 14], 'x-': [15, 14], 'x+': [46] }, cantos: [15, 12],
      dy: [0.56, 0.74, 0.86], dyLado: { 'x+': 0.68 }, vao: [0, 5, 4.2], camarotes: true, organizada: 'x+',
      assento: (r, i, info) => (info.lado === 'x+' ? (r % 9 === 8 ? 0xe8e8e4 : cc) : cc),
      teto: { lados: 'todos', cor: 0xe6e8eb, baixo: 0xb5bcc4, folga: 6.5, desce: 1.6 } });
    const r = T.res['x+'];
    telao(E, E.HL + 7 + r.R.oFim - 8, r.yT - 5, 0, 18, 8, Math.PI / 2, { cabos: 3 });
    laminas(E, T.C, r.oT1 + 0.3, r.yT - 1, 3, 0xc0c5cc, 0x9aa6b2, (i, lado) => lado === 'x+');
    E.txtTelao = 'LEAGUE'; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ TOWN GROUND (o inglês clássico)
  //   Quatro arquibancadas soltas, cada uma da sua altura (três jeitos, o mesmo clube cai sempre no mesmo) e as torres de luz.
  NOMES.towns = 'Town Ground';
  MODELOS.towns = (E) => {
    const v = (typeof sementeDe === 'function' ? sementeDe('town|' + (E.M.nome || '')) : 0) % 3, cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xe8e8e4 : E.c2, sig = siglaNasCadeiras(E, 'z+', 34);
    const L = [{ 'z-': [14, 12], 'z+': [14], 'x-': [16], 'x+': [13, 9] }, { 'z-': [14, 14, 10], 'z+': [14, 10], 'x-': [15, 10], 'x+': [15] }, { 'z-': [15, 13], 'z+': [15, 13], 'x-': [18], 'x+': [18] }][v];
    tribunas(E, { recuo: 5.5, rb: 1, nArc: 2, lados: L, cantos: null, dy: [0.56, 0.74, 0.84], vao: [0, 4.6, 4.2], camarotes: v === 1, organizada: 'x-',
      assento: (r, i, info, a, n) => (a === 0 && sig(r, info, n) ? c2 : cc),
      teto: { lados: 'todos', cor: v === 1 ? 0xdfe2e6 : 0x8c9198, baixo: 0x6c7178, folga: 5.2, desce: 2 } });
    torresDeLuz(E, E.HL + 11, E.HW + 11, 32);
    E.txtTelao = 'LEAGUE'; E.bairro = 'bairro'; E.esplanada = 8; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ OLD BRICK GROUND (o antigo de bairro)
  NOMES.brick = 'Old Brick Ground';
  MODELOS.brick = (E) => {
    const cc = corCadeira(E);
    const T = tribunas(E, { recuo: 5, rb: 1, nArc: 2, lados: { 'z-': [12, 8], 'z+': [12], 'x-': [13], 'x+': [11] }, cantos: null, dy: [0.5, 0.66], vao: [0, 3.8], organizada: 'x-',
      assento: (r) => (r % 2 ? cc : tom(cc, 0.9)), concreto: (r) => (r % 2 ? 0x7a7a74 : 0x72726c), teto: { lados: 'todos', cor: 0x6a5048, baixo: 0x5a4a44, folga: 4, desce: 2.6 } });
    // a tribuna antiga: a fachada de tijolo atrás, com o frontão branco no meio
    const r = T.res['z-'], C = T.C, zF = -(E.HW + 5 + r.oT1 + 0.6), lw = 2 * E.HL - 4;
    caixa(E.L, 0, r.yT / 2, zF, lw, r.yT, 1.2, { todo: 0x9a4a32, y1: 0x6a5048 }, 0, ['y0']);
    for (let x = -lw / 2 + 4; x < lw / 2; x += 8) caixa(E.L, x, r.yT * 0.55, zF - 0.62, 2.2, 2.6, 0.1, 0xe8e2d0);   // as janelas
    caixa(E.L, 0, r.yT + 2, zF, 14, 4, 1.2, 0xf2efe6);                       // o frontão
    caixa(E.L, 0, r.yT + 4.4, zF, 9, 1, 1.25, 0xf2efe6);
    torresDeLuz(E, E.HL + 9, E.HW + 9, 24);
    E.txtTelao = 'LEAGUE'; E.bairro = 'bairro'; E.esplanada = 4; E.semEstac = true; E.chaoCor = 0x2a5a2e;
  };

  // ============================================================================================ A AMÉRICA DO SUL
  //   Argentina, Chile, Bolívia e Colômbia: os gigantes com a casa parecida com a de verdade (cada uma com nome e desenho próprios) e
  //   os outros na "cancha" de bairro (concreto pintado nas cores do time, a platea coberta e as populares sem teto).
  //   bombonera .. La Caja de los Bombos: três lados de anéis empilhados quase em pé e o quarto lado reto, a torre dos palcos
  //   pista ...... Monumental del Bajo: o oval enorme com a pista de atletismo e os dois anéis
  //   cilindro ... El Cilindro: o redondo de concreto, alto e fechado, sem teto
  //   macul ...... Monumental de Macul: o oval aberto, a tribuna de dois anéis e as torres de luz
  //   cordillera . Estadio Nacional de la Cordillera: o oval da pista com a marquise nova e os Andes atrás
  //   altiplano .. Estadio del Altiplano: o oval nas alturas, com a montanha nevada e a cidade subindo os morros
  //   cerros ..... El Coliseo de los Cerros: o oval de dois anéis com os morros verdes atrás
  //   valle ...... Estadio del Valle: as duas tribunas laterais altas com a cobertura em arco e as montanhas do vale
  //   caribe ..... Estadio del Caribe: o oval aberto, as palmeiras em volta e o céu de praia
  //   cancha ..... a cancha de bairro (três jeitos: o mesmo clube cai sempre no mesmo)
  // as montanhas longe (a cordilheira atrás de um lado): picos em pirâmide com o pico nevado; op: { ang (direção do meio), abre (graus
  //   para cada lado), dist, alt, neve (0..1: quanto da altura fica branca), cor, n }
  function cordilheira(E, op) {
    if (!E.pegada) E.pegada = medir(E);                                  // as montanhas não entram na pegada (o pátio e a cidade não vão até elas)
    const n = op.n || 12, salva = semente; semente = (semente ^ 0x2545f491) >>> 0 || 3;
    // (7.6.11) a base de cada montanha fica do lado de fora do caminho da câmera da apresentação (que voa até ~1,1·(1,75·pegada + 70)):
    //   antes elas nasciam a 200 m e entravam na cidade, nas casas e na frente da câmera. Os quarteirões que a base cobre não são
    //   construídos (E.montes, lido pelo entorno)
    const rCam = (Math.max(E.pegada[0], E.pegada[1]) * 1.75 + 70) * 1.1 + 18, montes = E.montes || (E.montes = []);
    // a montanha: anéis irregulares (base, encosta, ombro) com o cume fora do centro, em facetas; a neve desce em línguas pelas facetas
    const pico = (a, dMin, h, r, cor, neve) => {
      const d = Math.max(dMin, rCam + r * 1.1), x = Math.cos(a) * d, z = Math.sin(a) * d, m = 9, g0 = rnd() * Math.PI * 2;
      montes.push({ x, z, r: r * 1.12 });
      const ox = (rnd() - 0.5) * r * 0.3, oz = (rnd() - 0.5) * r * 0.3, fr = [0, 0.4, 0.72], esc = [1, 0.58, 0.27];
      const aneis = fr.map((f, j) => {
        const pts = [];
        for (let k = 0; k < m; k++) {
          const g = g0 + (k + (rnd() - 0.5) * 0.55) / m * Math.PI * 2, rr = r * esc[j] * (0.78 + rnd() * 0.32);
          pts.push([x + ox * f + Math.cos(g) * rr, j === 0 ? -0.3 : h * (f + (rnd() - 0.5) * 0.1), z + oz * f + Math.sin(g) * rr]);
        }
        return pts;
      });
      const cume = [x + ox, h, z + oz], dentro = [x + ox * 0.4, h * 0.25, z + oz * 0.4], yNeve = neve > 0 ? h * (1 - neve) : Infinity;
      const corDe = (y, j) => (y > yNeve * (0.9 + rnd() * 0.2) ? (rnd() < 0.5 ? 0xe4eaf1 : 0xf6f8fb) : tom(cor, (j === 0 ? 0.9 : j === 1 ? 0.97 : 1.04) + (rnd() - 0.5) * 0.12));
      for (let j = 0; j < 3; j++) for (let k = 0; k < m; k++) {
        const A = aneis[j], p = A[k], q = A[(k + 1) % m];
        if (j < 2) {
          const B = aneis[j + 1], s2 = B[(k + 1) % m], t = B[k];
          face(E.L, p, q, s2, s2, dentro, corDe((p[1] + q[1] + s2[1]) / 3, j));
          face(E.L, p, s2, t, t, dentro, corDe((p[1] + s2[1] + t[1]) / 3, j));
        } else face(E.L, p, q, cume, cume, dentro, corDe((p[1] + q[1] + h) / 3, j));
      }
    };
    const a0 = op.ang, ab = (op.abre || 50) / GRAU;
    for (let i = 0; i < n; i++) {
      const a = a0 - ab + 2 * ab * (i + rnd() * 0.6) / n, d = op.dist + rnd() * 40, h = op.alt * (0.55 + rnd() * 0.5), r = h * (1.05 + rnd() * 0.4);
      pico(a, d, h, r, mistura(op.cor || 0x6f7a62, 0x8a8f96, rnd() * 0.4), (op.neve || 0) * (h > op.alt * 0.8 ? 1 : 0.45));
      if (rnd() < 0.6) { const a2 = a + (rnd() - 0.5) * 0.08, h2 = h * 0.45; pico(a2, 0, h2, h2 * 1.5, tom(op.cor || 0x6f7a62, 0.9), 0); }   // o morro da frente
    }
    if (op.grande) pico(a0, op.dist + 120, op.grande, op.grande * 1.05, 0x7a7f86, 0.42);   // o pico maior (nevado)
    semente = salva;
  }
  // (7.6.11) um morro arredondado em facetas (para as matas e os morros verdes): anéis irregulares cada vez mais estreitos e o topo
  //   chato. Devolve alt(x, z): a altura do chão do morro naquele ponto (para pôr as árvores em cima, e não enterradas nem voando)
  function morro(E, x, z, rx, rz, h, cor) {
    const m = 10, g0 = rnd() * Math.PI * 2, fr = [0, 0.5, 0.84, 1], esc = [1, 0.74, 0.44, 0.16], aneis = [];
    for (let j = 0; j < fr.length; j++) {
      const pts = [];
      for (let k = 0; k < m; k++) {
        const g = g0 + (k + (rnd() - 0.5) * 0.4) / m * Math.PI * 2, e = esc[j] * (0.88 + rnd() * 0.2);
        pts.push([x + Math.cos(g) * rx * e, j === 0 ? -0.2 : h * fr[j] * (0.95 + rnd() * 0.1), z + Math.sin(g) * rz * e]);
      }
      aneis.push(pts);
    }
    const dentro = [x, h * 0.3, z];
    for (let j = 0; j < fr.length - 1; j++) for (let k = 0; k < m; k++) {
      const A = aneis[j], B = aneis[j + 1], p = A[k], q = A[(k + 1) % m], s2 = B[(k + 1) % m], t = B[k];
      face(E.L, p, q, s2, s2, dentro, tom(cor, 0.94 + rnd() * 0.12));
      face(E.L, p, s2, t, t, dentro, tom(cor, 0.94 + rnd() * 0.12));
    }
    const topo = aneis[fr.length - 1], cy = topo.reduce((a, p) => a + p[1], 0) / m;
    for (let k = 0; k < m; k++) face(E.L, topo[k], topo[(k + 1) % m], [x, cy, z], [x, cy, z], [x, -10, z], tom(cor, 1.05));
    return (px, pz) => {   // o perfil médio dos anéis (uma elipse), um pouco para baixo (a árvore entra no chão, não flutua)
      const r = Math.hypot((px - x) / rx, (pz - z) / rz);
      for (let j = 0; j < fr.length - 1; j++) if (r >= esc[j + 1]) { const u = (esc[j] - r) / (esc[j] - esc[j + 1]); return Math.max(0, h * (fr[j] + (fr[j + 1] - fr[j]) * Math.max(0, u)) * 0.88 - 0.3); }
      return h * 0.95;
    };
  }
  // a pista de atletismo (vermelha, com as raias brancas) entre o campo e as arquibancadas
  function pistaAtletismo(E, ax, az, rb, larg, cor) {
    // (7.6.11) a pista fica inteira do lado de fora das placas de publicidade (com 2 m de grama entre elas): não passa por baixo das
    //   placas nem entra no campo. Do lado dos bancos a placa é mais recuada, então a pista anda um pouco para lá (dz) e fica com a
    //   mesma distância das placas nos quatro lados. A curva do canto tem o raio que cabe sem chegar perto do canto das placas.
    const HL = E.HL, HW = E.HW, M = 2;
    const gx = (typeof BOARD_X === 'number' ? BOARD_X : HL + 4) - HL, gz = (typeof BOARD_Z === 'number' ? BOARD_Z : HW + 4) - HW;
    const gzn = Math.max(gz, (typeof BOARD_ZN === 'number' ? BOARD_ZN : HW + gz) - HW);
    ax = Math.max(ax, gx + M);
    const z0 = Math.max(az, gz + M), z1 = Math.max(az, gzn + M);    // da linha até a borda de dentro da pista, do lado z+ e do lado z-
    az = (z0 + z1) / 2; const dz = (z0 - z1) / 2;
    const dx = ax - gx, dzP = Math.min(z0 - gz, z1 - gzn), folga = (r) => r - Math.hypot(Math.max(0, r - dx), Math.max(0, r - dzP));
    let lo = 0.5, hi = Math.max(0.5, rb);
    if (folga(hi) < 0.5) { for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (folga(m) >= 0.5) lo = m; else hi = m; } rb = lo; }
    const n0 = E.L.pos.length;
    const C = caminho(HL + ax, HW + az, rb, { nArc: 10, passo: 6 });
    laje(E, C, 0, larg, 0.03, 0.03, 0.04, cor || 0xb04a32);
    for (let k = 1; k < 6; k++) laje(E, C, k * larg / 6 - 0.03, k * larg / 6 + 0.03, 0.035, 0.035, 0.01, 0xe9e2d6);
    for (let k = n0 + 2; k < E.L.pos.length; k += 3) E.L.pos[k] += dz;   // o deslocamento para o lado dos bancos
    E.pista = { ox: HL + ax + larg, oz: HW + az + Math.abs(dz) + larg, ro: C.rb + larg };   // a borda de fora (as arquibancadas não podem passar por cima)
    return C;
  }
  // as torres de luz nos quatro cantos, por fora das arquibancadas (a curva do canto da arquibancada decide quanto)
  function torresNoCanto(E, T, H, folga) {
    let o = 0; for (const l in T.res) o = Math.max(o, T.res[l].R.oFim);
    const rb = T.C.rb, t = Math.max(4, (rb + o + (folga || 3)) / Math.SQRT2 - rb);
    torresDeLuz(E, T.C.ax + t, T.C.az + t, H);
  }
  // (9.6.9, pedido do Herick: "pista sempre livre") A PORTA DO VESTIÁRIO: nos estádios com pista de atletismo o túnel inflável acabava na grama, antes da pista, e os
  //   times saíam de lugar nenhum. Agora a mureta tem uma abertura no meio do lado dos bancos (as primeiras fileiras são cortadas), com paredes, laje e o corredor
  //   escuro lá dentro. As folhas da porta, a placa e o tapete por cima da pista são do jogo.js (montarTunel). E.porta = { z: a frente, da linha do meio; fundo }.
  const PORTA_L = 1.35, PORTA_H = 2.35, PORTA_P = 0.25;    // a meia largura e a altura do vão, e a grossura da parede
  // tira de um lote tudo o que está em |x| < W, entre z1 e z0 (z1 < z0) e abaixo de Y: cada triângulo é partido nos planos, e a sobra fica
  function recortar(L, W, z0, z1, Y) {
    const I = [], P = L.pos, corta = (pol, e, lim, s) => { const R = []; for (let i = 0; i < pol.length; i++) { const a = pol[i], b = pol[(i + 1) % pol.length], fa = s * (a[e] - lim), fb = s * (b[e] - lim); if (fa >= 0) R.push(a); if (fa * fb < 0) { const u = fa / (fa - fb); R.push(a.map((v, k) => v + (b[k] - v) * u)); } } return R; };
    const vert = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2], L.nor[i * 3], L.nor[i * 3 + 1], L.nor[i * 3 + 2], L.uv[i * 2], L.uv[i * 2 + 1], L.cor[i * 3], L.cor[i * 3 + 1], L.cor[i * 3 + 2]];
    const poe = (pol) => { if (pol.length < 3) return; const b = L.pos.length / 3; for (const v of pol) { L.pos.push(v[0], v[1], v[2]); L.nor.push(v[3], v[4], v[5]); L.uv.push(v[6], v[7]); L.cor.push(v[8], v[9], v[10]); } for (let i = 1; i + 1 < pol.length; i++) I.push(b, b + i, b + i + 1); };
    for (let t = 0; t < L.idx.length; t += 3) {
      const a = L.idx[t], b = L.idx[t + 1], c = L.idx[t + 2], xs = [P[a * 3], P[b * 3], P[c * 3]], ys = [P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1]], zs = [P[a * 3 + 2], P[b * 3 + 2], P[c * 3 + 2]];
      if (Math.min(...xs) >= W || Math.max(...xs) <= -W || Math.min(...zs) >= z0 || Math.max(...zs) <= z1 || Math.min(...ys) >= Y) { I.push(a, b, c); continue; }
      let pol = [vert(a), vert(b), vert(c)]; poe(corta(pol, 0, -W, -1)); poe(corta(pol, 0, W, 1)); pol = corta(corta(pol, 0, -W, 1), 0, W, -1);
      if (pol.length < 3) continue; poe(corta(pol, 2, z1, -1)); poe(corta(pol, 2, z0, 1));
    }
    L.idx = I;
  }
  function portaVestiario(E) {
    const W = PORTA_L + PORTA_P, zf = -(E.porta.z - 0.17), zt = -(E.porta.z + E.porta.fundo), H = PORTA_H, c1 = ehBranco(E.c1) ? 0xd2d6dc : E.c1, frente = zf + 0.22, prof = frente - zt, zm = (frente + zt) / 2;   // zf: a frente da mureta
    for (const n of ['L', 'Lf']) recortar(E[n], W, frente, zt + 0.001, 4);
    for (const s of [-1, 1]) caixa(E.L, s * (PORTA_L + PORTA_P / 2), (H + 0.3) / 2, zm, PORTA_P, H + 0.3, prof, { todo: 0xb9b6ac, x0: s > 0 ? 0x6d6f74 : 0xb9b6ac, x1: s > 0 ? 0xb9b6ac : 0x6d6f74, z1: c1 }, 0, ['y0', 'z0']);   // as paredes (a frente na cor do mandante)
    caixa(E.L, 0, H + 0.15, zm, 2 * PORTA_L, 0.3, prof, { todo: 0xb9b6ac, y0: 0x3a3c41, z1: c1 }, 0, ['x0', 'x1', 'z0']);                         // a laje
    caixa(E.L, 0, 0.012, zm, 2 * PORTA_L, 0.024, prof, 0x4a4c51, 0, ['y0', 'x0', 'x1', 'z0']);                                          // o piso do corredor
    face(E.L, [-PORTA_L, 0.02, zt + 0.03], [PORTA_L, 0.02, zt + 0.03], [PORTA_L, H, zt + 0.03], [-PORTA_L, H, zt + 0.03], [0, 1, zt - 2], 0x0c0d10);   // o fundo escuro
    for (const s of [-1, 1]) caixa(E.Lp, s * 0.75, H - 0.03, frente - 0.9, 0.7, 0.05, 0.16, 0xfff2cf);                                    // as duas lâmpadas do corredor
    return { z: -frente - E.HW, zf, fundo: zt + 0.03, frente, larg: PORTA_L, alt: H };
  }
  // as faixas de concreto pintadas das populares (a cada 3 degraus muda a cor)
  const pintada = (E, cA, cB) => (r) => (Math.floor(r / 3) % 2 ? cA : cB);

  // ------------------------------------------------------------------------------------------ BOMBONERA (La Bombonera)
  NOMES.bombonera = 'La Caja de los Bombos';
  MODELOS.bombonera = (E) => {
    const az = 0x103f91, am = 0xf2c230, c1 = ehBranco(E.c1) ? 0xd2d6dc : E.c1, c2 = ehBranco(E.c2) || dist(E.c2, c1) < 60 ? 0xf2f2ee : E.c2;
    const fileira = (r, i, info, a) => (a === 1 ? (Math.floor(info.s / 12) % 2 ? c2 : c1) : r % 2 ? c1 : tom(c1, 0.9));
    const T = tribunas(E, { recuo: 5.4, rb: 6, nArc: 5, lados: { 'z+': [12, 11, 12], 'x-': [12, 11, 12], 'x+': [12, 11, 12], 'z-': [7] }, cantos: [12, 11, 12],
      dy: [0.78, 0.98, 1.08], dz: 0.8, vao: [0, 3.2, 3.0], organizada: 'z+',
      concreto: (r, j, lado) => (lado === 'z+' || lado === 'x-' || lado === 'x+' || lado[0] === 'c' ? (Math.floor(r / 2) % 2 ? tom(az, 0.9) : tom(am, 0.85)) : (r % 2 ? 0x6a6d73 : 0x63666c)),
      assento: (r, i, info, a) => (info.lado === 'z-' ? (r % 2 ? c1 : tom(c1, 0.88)) : a === 0 ? null : fileira(r, i, info, a)),
      fora: (r, i, x, z, lado) => lado === 'x+' && r > 6,
      teto: { lados: [], propria: true } });
    // o lado reto: a parede dos palcos (os camarotes de vidro em 6 andares), quase em pé, colada no campo
    const Rz = T.res['z-'].R, zP = -(E.HW + 5.4 + Rz.oFim + 0.4), yTop = T.res['z+'].R.yTopo + 1.5, larg = 2 * E.HL + 6;
    caixa(E.L, 0, yTop / 2, zP - 3.2, larg, yTop, 6, { todo: 0xe8e4d8, y1: 0x5a5e66 }, 0, ['y0']);
    const nA = 6, h0 = Rz.yTopo + 1.8, hA = (yTop - h0 - 0.5) / nA;
    for (let k = 0; k < nA; k++) {
      const y = h0 + k * hA;
      caixa(E.L, 0, y + hA - 0.2, zP + 0.1, larg, 0.4, 0.6, k % 2 ? am : az);                        // a laje de cada andar, nas duas cores
      for (let x = -larg / 2 + 2; x < larg / 2 - 1; x += 3.4) caixa(E.Lp, x + 1.4, y + hA * 0.45, zP - 0.15, 2.8, hA * 0.6, 0.06, 0xbcd7ee);   // o vidro
    }
    bandeirao(E, 0, yTop - 3, zP + 0.5, 12, 4.5, 0);
    // (8.4.0) o prédio visto de fora: as faixas verticais nas duas cores, as janelas de cada andar e a portaria (antes era uma parede lisa)
    { const zF = zP - 6.22, nC = 9, lc = larg / nC;
      for (let i = 0; i < nC; i += 2) caixa(E.L, -larg / 2 + (i + 0.5) * lc, yTop / 2, zF, lc * 0.34, yTop, 0.12, i % 4 ? am : az);
      for (let k = 0; k < 7; k++) { const y = 4.6 + k * (yTop - 6.4) / 6.4; for (let x = -larg / 2 + 2.6; x < larg / 2 - 2; x += 4.4) caixa(E.L, x, y, zF - 0.1, 2.3, 1.5, 0.1, (x * 3 + k * 7 | 0) % 5 ? 0x33485a : 0xf2dc9a); }
      caixa(E.L, 0, 2.2, zF - 0.4, 16, 4.4, 0.8, 0x2b2f36); caixa(E.L, 0, 4.7, zF - 1.4, 18, 0.5, 3, am); for (const x of [-5.4, -1.8, 1.8, 5.4]) caixa(E.L, x, 1.8, zF - 0.85, 2.6, 3.4, 0.1, 0x7fa6c0); }
    // o paredão de fora dos três lados: concreto pintado em faixas
    for (const l of ['z+', 'x-', 'x+']) { const r = T.res[l].R; pele(E, T.C, r.oFim + 0.4, 0, r.yTopo + 1.8, (i) => (i % 3 ? 0xd9d3c3 : tom(am, 0.9)), (i, lado) => lado === l || lado[0] === 'c'); }
    for (const s of [-1, 1]) caixa(E.L, s * (E.HL + 12), T.res['x+'].R.yTopo + 4, s > 0 ? 12 : -12, 0.8, 8, 0.8, 0x595e66);
    { const R = T.res['z+'].R; torresDeLuz(E, E.HL + 5.4 + R.oFim + 1.5, E.HW + 5.4 + R.oFim + 1.5, R.yTopo + 10); }   // atrás dos anéis (no meio deles furavam a arquibancada)
    E.txtTelao = 'LIGA'; E.bairro = 'bairro'; E.esplanada = 4; E.semEstac = true; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ PISTA (Monumental de Núñez)
  NOMES.pista = 'Monumental del Bajo';
  MODELOS.pista = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xeeeeea : E.c2;
    pistaAtletismo(E, 3, 3, 24, 8);
    const T = tribunas(E, { recuo: 12, rb: 32, nArc: 12, lados: { 'z-': [20, 20], 'z+': [20, 20], 'x-': [20, 20], 'x+': [20, 20] }, cantos: [20, 20],
      dy: [0.5, 0.66], vao: [0, 5.2], camarotes: true, organizada: 'x-',
      assento: (r, i, info, a) => (a === 1 && Math.floor(info.s / 20) % 2 ? c2 : hash(Math.floor(info.s / 5), r, 11) < 0.05 ? c2 : cc),
      teto: { lados: 'todos', cor: 0xe4e7ea, baixo: 0xb2b8bf, folga: 7, frente: 6, desce: 1.2 } });
    const r = T.res['z-'];
    laminas(E, T.C, r.oT1 + 0.3, r.yT - 1, 3.2, 0xd8d8d2, 0xc4c6c4);
    for (const s of [-1, 1]) telao(E, s * (T.C.ax + 6 + 1.2), r.yT - 4.6, 0, 15, 6.5, s > 0 ? Math.PI / 2 : -Math.PI / 2, { cabos: 0.9 });   // pendurados logo atrás da beira da cobertura (lá no fundo ela os escondia)
    E.txtTelao = 'LIGA'; E.chaoAte = [E.HL + 3, E.HW + 3]; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ CILINDRO (El Cilindro de Avellaneda)
  NOMES.cilindro = 'El Cilindro';
  MODELOS.cilindro = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xeeeeea : E.c2, cel = pintada(E, cc, c2);
    const T = tribunas(E, { recuo: 7, rb: 40, nArc: 14, lados: { 'z-': [16, 18], 'z+': [16, 18], 'x-': [16, 18], 'x+': [16, 18] }, cantos: [16, 18],
      dy: [0.66, 0.86], vao: [0, 3.8], organizada: 'x-',
      concreto: (r, j, lado) => (lado === 'z-' ? (r % 2 ? 0x6a6d73 : 0x63666c) : cel(r)),
      assento: (r, i, info) => (info.lado === 'z-' ? (r % 2 ? cc : tom(cc, 0.9)) : null),
      corFundo: 0x8d8a82, teto: { lados: [], propria: true } });
    const R = T.res['z-'].R;
    pele(E, T.C, R.oFim + 0.5, 0, R.yTopo + 2.2, (i) => (i % 2 ? 0xc9c3b4 : 0xbdb7a8));            // o cilindro de concreto por fora
    for (let i = 0; i < T.C.N.length - 1; i += 2) radial(E, T.C, i, R.oFim + 0.6, R.yTopo + 2, R.oFim + 1.6, 0.2, 0.9, R.yTopo + 1.8, 0xaea898);
    torresDeLuz(E, E.HL + 22, E.HW + 22, R.yTopo + 10);
    E.txtTelao = 'LIGA'; E.bairro = 'bairro'; E.esplanada = 6; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ MACUL (Monumental de Colo-Colo)
  NOMES.macul = 'Monumental de Macul';
  MODELOS.macul = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xe6e6e2 : E.c2;
    pistaAtletismo(E, 3, 3, 22, 6, 0x9a5a3a);
    const T = tribunas(E, { recuo: 10, rb: 30, nArc: 12, lados: { 'z-': [22, 14], 'z+': [24], 'x-': [24], 'x+': [24] }, cantos: [22],
      dy: [0.52, 0.7], vao: [0, 4.6], camarotes: true, organizada: 'x-',
      concreto: (r, j, lado) => (lado === 'z-' ? (r % 2 ? 0x6a6d73 : 0x63666c) : r % 2 ? 0x8a8a84 : 0x82827c),
      assento: (r, i, info, a) => (info.lado === 'z-' ? (a === 1 ? c2 : cc) : hash(Math.floor(info.s / 8), r, 2) < 0.5 ? cc : c2),
      teto: { lados: ['z-'], folga: 6, cor: 0xdfe2e6, baixo: 0x9aa0a8 } });
    torresNoCanto(E, T, 42);
    telao(E, T.C.ax + T.res['x+'].R.oFim + 2, T.res['x+'].R.yTopo + 5, 0, 14, 6, Math.PI / 2, { pernas: true });
    cordilheira(E, { ang: Math.PI * 0.5, abre: 70, dist: 230, alt: 70, neve: 0.3, cor: 0x7a7660, n: 14 });
    E.txtTelao = 'LIGA'; E.chaoAte = [E.HL + 3, E.HW + 3]; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ CORDILLERA (Estadio Nacional de Chile)
  NOMES.cordillera = 'Estadio Nacional de la Cordillera';
  MODELOS.cordillera = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xeeeeea : E.c2;
    pistaAtletismo(E, 3, 3, 26, 8);
    const T = tribunas(E, { recuo: 12, rb: 34, nArc: 14, lados: { 'z-': [26], 'z+': [26], 'x-': [26], 'x+': [26] }, cantos: [26],
      dy: [0.56], organizada: 'x-',
      assento: (r, i, info) => ((Math.floor(info.s / 16) + (r > 13 ? 1 : 0)) % 4 === 0 ? c2 : r % 2 ? cc : tom(cc, 0.92)),
      teto: { lados: 'todos', cor: 0xf0f2f4, baixo: 0xc4ccd4, folga: 6, frente: 10, desce: 0.8 } });
    const r = T.res['z-'];
    pele(E, T.C, r.R.oFim + 0.6, 0, r.R.yTopo + 1.6, (i) => (i % 2 ? 0xd8d0be : 0xcdc4b0));
    for (let i = 0; i < T.C.N.length - 1; i += 3) radial(E, T.C, i, r.R.oFim + 0.8, r.yT - 0.6, r.R.oFim + 2, 0.2, 0.7, r.yT - 0.8, 0xc2c6cc);
    cordilheira(E, { ang: Math.PI * 0.62, abre: 80, dist: 220, alt: 85, neve: 0.38, cor: 0x76705e, n: 16, grande: 120 });
    E.txtTelao = 'LIGA'; E.chaoAte = [E.HL + 3, E.HW + 3]; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ ALTIPLANO (Hernando Siles)
  NOMES.altiplano = 'Estadio del Altiplano';
  MODELOS.altiplano = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xeeeeea : E.c2;
    pistaAtletismo(E, 3, 3, 24, 7, 0x8a5a44);
    const T = tribunas(E, { recuo: 11, rb: 30, nArc: 12, lados: { 'z-': [20, 12], 'z+': [20, 12], 'x-': [22], 'x+': [22] }, cantos: [20],
      dy: [0.54, 0.72], vao: [0, 4.4], organizada: 'x+',
      concreto: (r, j, lado) => (lado === 'x-' || lado === 'x+' ? pintada(E, tom(cc, 0.95), 0x8a8a84)(r) : r % 2 ? 0x6a6d73 : 0x63666c),
      assento: (r, i, info, a) => (info.lado === 'x-' || info.lado === 'x+' ? null : a === 1 ? (r % 2 ? c2 : tom(c2, 0.9)) : cc),
      teto: { lados: ['z-'], folga: 6, cor: 0xd6d9de, baixo: 0x8f949b } });
    torresNoCanto(E, T, 40);
    // a cidade subindo os morros dos dois lados (casas de tijolo em patamares) e a montanha nevada atrás da cabeceira
    E.pegada = medir(E);
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) {
      const z0 = s * (E.pegada[1] + 26 + k * 10), h = 2 + k * 4.5;
      caixa(E.L, 0, h / 2, z0, 260, h, 10.5, k % 2 ? 0x8a7a62 : 0x80705a, 0, ['y0']);
      for (let x = -124; x <= 124; x += 6) {
        if (hash(k, x, s + 4) < 0.12) continue;
        const hc = 3 + (hash(k, x, 9) < 0.35 ? 3 : 0), c = hash(k, x, 8) < 0.7 ? 0xa45a3c : CASAS[Math.floor(hash(k, x, 6) * CASAS.length)];
        caixa(E.L, x + hash(x, k, 3) * 1.2, h + hc / 2, z0, 5.2, hc, 6, { todo: c, y1: 0x6a5a4a }, 0, ['y0']);
        caixa(E.Lp, x + hash(x, k, 3) * 1.2, h + 1.5, z0 - s * 3.02, 1.1, 0.9, 0.08, 0xeed9a0);
      }
    }
    E.livre = [[-130, E.pegada[1] + 20, 130, E.pegada[1] + 90], [-130, -E.pegada[1] - 90, 130, -E.pegada[1] - 20]];
    cordilheira(E, { ang: 0, abre: 55, dist: 230, alt: 70, neve: 0.3, cor: 0x7a6a56, n: 12, grande: 140 });
    E.txtTelao = 'LIGA'; E.bairro = 'bairro'; E.chaoAte = [E.HL + 3, E.HW + 3]; E.chaoCor = 0x2a5a2e; E.corLonge = 0x7a7a52;
  };

  // ------------------------------------------------------------------------------------------ CERROS (El Campín)
  NOMES.cerros = 'El Coliseo de los Cerros';
  MODELOS.cerros = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xeeeeea : E.c2;
    const T = tribunas(E, { recuo: 8, rb: 26, nArc: 10, lados: { 'z-': [18, 12], 'z+': [18, 12], 'x-': [18, 10], 'x+': [18, 10] }, cantos: [18, 10],
      dy: [0.56, 0.74], vao: [0, 4.6], camarotes: true, organizada: 'x-',
      assento: (r, i, info, a) => (a === 1 ? (Math.floor(info.s / 14) % 2 ? cc : c2) : r % 2 ? cc : tom(cc, 0.9)),
      teto: { lados: ['z-', 'z+'], folga: 6, cor: 0xe2e5e8, baixo: 0x9aa0a8 } });
    const r = T.res['z-'];
    pele(E, T.C, r.R.oFim + 0.5, 0, r.R.yTopo + 1.6, (i) => (i % 2 ? 0xd2c8b4 : 0xc8bea8));
    torresNoCanto(E, T, 38);   // (9.6.8) furava o anel de cima
    cordilheira(E, { ang: Math.PI * 0.5, abre: 75, dist: 210, alt: 60, neve: 0, cor: 0x4f7a42, n: 16 });
    E.txtTelao = 'LIGA'; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ VALLE (Atanasio Girardot)
  NOMES.valle = 'Estadio del Valle';
  MODELOS.valle = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xeeeeea : E.c2;
    pistaAtletismo(E, 3, 3, 22, 7);
    const T = tribunas(E, { recuo: 11, rb: 22, nArc: 8, lados: { 'z-': [20, 16], 'z+': [20, 16], 'x-': [20], 'x+': [20] }, cantos: [20],
      dy: [0.54, 0.74], vao: [0, 4.6], camarotes: true, organizada: 'x+',
      concreto: (r, j, lado) => (lado === 'x-' || lado === 'x+' ? pintada(E, tom(cc, 0.95), tom(c2, 0.9))(r) : r % 2 ? 0x6a6d73 : 0x63666c),
      assento: (r, i, info, a) => (info.lado === 'x-' || info.lado === 'x+' ? null : a === 1 ? c2 : cc),
      teto: { lados: [], propria: true } });
    // a cobertura em arco por cima das duas laterais (a casca curva de concreto)
    for (const l of ['z-', 'z+']) {
      const r = T.res[l].R, s = l === 'z-' ? -1 : 1, z0 = s * (T.C.az + 2), z1 = s * (T.C.az + r.oFim + 1), yb = r.yTopo + 6;
      for (let k = 0; k < 10; k++) {
        const x0 = -E.HL - 6 + k * (2 * E.HL + 12) / 10, x1 = x0 + (2 * E.HL + 12) / 10;
        const yA = yb + 3 * Math.sin(Math.PI * k / 10), yB = yb + 3 * Math.sin(Math.PI * (k + 1) / 10);
        hexa(E.L, [[x0, yA - 0.4, z0], [x1, yB - 0.4, z0], [x0, yA, z0], [x1, yB, z0], [x0, yA - 1.4, z1], [x1, yB - 1.4, z1], [x0, yA - 1, z1], [x1, yB - 1, z1]], k % 2 ? 0xe4e2dc : 0xdad8d2, ['y0']);
        face(E.Lr, [x0, yA - 0.4, z0], [x1, yB - 0.4, z0], [x1, yB - 1.4, z1], [x0, yA - 1.4, z1], [x0, yA + 10, z0], 0x9a9890);
        caixa(E.Lp, (x0 + x1) / 2, (yA + yB) / 2 - 0.7, z0 + s * 0.6, 1.6, 0.35, 0.6, 0xffffff);
        if (k % 2 === 0) caixa(E.L, x0, (yA - 1) / 2, z1 + s * 0.4, 0.7, yA - 1, 0.7, 0xc8c6c0);
      }
    }
    torresNoCanto(E, T, 38);
    cordilheira(E, { ang: -Math.PI * 0.5, abre: 90, dist: 200, alt: 70, neve: 0, cor: 0x4a7440, n: 18 });
    cordilheira(E, { ang: Math.PI * 0.5, abre: 60, dist: 230, alt: 55, neve: 0, cor: 0x527a46, n: 10 });
    E.txtTelao = 'LIGA'; E.chaoAte = [E.HL + 3, E.HW + 3]; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ CARIBE (Metropolitano de Barranquilla)
  NOMES.caribe = 'Estadio del Caribe';
  MODELOS.caribe = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xeeeeea : E.c2;
    pistaAtletismo(E, 3, 3, 24, 6, 0xa85a3a);
    const T = tribunas(E, { recuo: 10, rb: 30, nArc: 12, lados: { 'z-': [24, 10], 'z+': [24], 'x-': [24], 'x+': [24] }, cantos: [24],
      dy: [0.54, 0.72], vao: [0, 4.4], organizada: 'x-',
      assento: (r, i, info, a) => (a === 1 ? c2 : (Math.floor(info.s / 10) + r) % 7 === 0 ? c2 : cc),
      teto: { lados: ['z-'], folga: 5.5, cor: 0xf0f0ea, baixo: 0xb8bcc2 } });
    const R = T.res['z+'].R;
    pele(E, T.C, R.oFim + 0.4, 0, R.yTopo + 1.6, (i) => (i % 2 ? 0xf0ece0 : 0xe6e0d0), (i, lado) => lado !== 'z-');
    torresNoCanto(E, T, 40);
    E.pegada = medir(E);
    for (let k = 0; k < 44; k++) { const a = k / 44 * Math.PI * 2, d = 1.1; palmeira(E.L, Math.cos(a) * (E.pegada[0] + 4) * d, Math.sin(a) * (E.pegada[1] + 4) * d, 9 + (k % 3) * 2); }
    E.txtTelao = 'LIGA'; E.bairro = 'bairro'; E.chaoAte = [E.HL + 3, E.HW + 3]; E.chaoCor = 0x2a5a2e;
  };

  // ------------------------------------------------------------------------------------------ CANCHA (a de bairro sul-americana)
  //   Três jeitos (o mesmo clube cai sempre no mesmo): as populares retas, as populares em ferradura ou as quatro com os cantos.
  //   A platea (lado dos bancos) tem cadeira e cobertura; as populares são de concreto pintado nas cores do time, sem teto.
  NOMES.cancha = 'Estadio del Barrio';
  MODELOS.cancha = (E) => {
    const v = (typeof sementeDe === 'function' ? sementeDe('cancha|' + (E.M.nome || '')) : 0) % 3, cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xe8e8e4 : E.c2;
    const pop = pintada(E, tom(cc, 0.95), tom(c2, 0.92));
    const L = [{ 'z-': [14, 8], 'z+': [16], 'x-': [18], 'x+': [14] }, { 'z-': [14, 9], 'z+': [18], 'x-': [20], 'x+': [20] }, { 'z-': [15, 10], 'z+': [16, 10], 'x-': [16], 'x+': [16] }][v];
    const T = tribunas(E, { recuo: v === 0 ? 5.5 : 7, rb: v === 1 ? 16 : v === 2 ? 10 : 1, nArc: v === 0 ? 2 : 6, lados: L, cantos: v === 1 ? [18] : v === 2 ? [16] : null,
      dy: [0.56, 0.74], vao: [0, 4.2], organizada: 'x-',
      concreto: (r, j, lado) => (lado === 'z-' ? (r % 2 ? 0x6a6d73 : 0x63666c) : pop(r)),
      assento: (r, i, info, a) => (info.lado === 'z-' || (v === 2 && info.lado === 'z+' && a === 1) ? (r % 2 ? cc : tom(cc, 0.9)) : null),
      teto: { lados: v === 2 ? ['z-', 'z+'] : ['z-'], folga: 5, cor: 0xcfd3d8, baixo: 0x8f949b, desce: 1.8 } });
    const r = T.res['x+'].R;
    telao(E, E.HL + (v === 0 ? 5.5 : 7) + r.oFim + 1.5, r.yTopo + 5, 0, 12, 5.5, Math.PI / 2, { pernas: true });
    if (v === 0) torresDeLuz(E, E.HL + 14, E.HW + 14, 32); else torresNoCanto(E, T, 32);   // (9.6.8) com o canto fechado, atrás dele (furava a arquibancada)
    E.txtTelao = 'LIGA'; E.bairro = 'bairro'; E.esplanada = 6; E.chaoCor = 0x2a5a2e;
  };

  // ============================================================================================ O BRASILEIRÃO B
  //   Os principais da Série B com casa própria (antes todos caíam nos três estádios do interior):
  //   castelao ... Arena do Sertão: o oval moderno de dois anéis, a cobertura branca em volta toda e os dois telões
  //   ilha ....... Estádio da Ilha: o antigo, apertado, as arquibancadas coladas no campo; a social coberta e o resto de concreto
  //                pintado nas cores do time
  //   jaconi ..... Estádio da Serra: pequeno e íngreme, a social coberta e, atrás de um gol, o barranco de grama com as árvores
  //   pantanal ... Arena do Pantanal: moderna, quatro tribunas cobertas separadas (os cantos abertos) e a fachada de lâminas brancas
  //   ressacada .. Estádio da Ressaca: o oval aberto de um anel só, a cobertura só na social e os morros verdes em volta
  NOMES.castelao = 'Arena do Sertão';
  MODELOS.castelao = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xeeeeea : E.c2;
    const T = tribunas(E, { recuo: 9, rb: 30, nArc: 12, lados: { 'z-': [18, 14], 'z+': [18, 14], 'x-': [18, 14], 'x+': [18, 14] }, cantos: [18, 14],
      dy: [0.54, 0.72], vao: [0, 4.8], camarotes: true, organizada: 'x-',
      assento: (r, i, info, a) => (a === 1 ? (Math.floor(info.s / 18) % 2 ? cc : c2) : r % 2 ? cc : tom(cc, 0.9)),
      teto: { lados: 'todos', cor: 0xf4f4f0, baixo: 0xc8ccd2, folga: 6, frente: 7, desce: 1 } });
    const r = T.res['z-'];
    laminas(E, T.C, r.R.oFim + 0.4, r.yT - 1, 3, 0xe8e6e0, 0xd2d0ca);
    for (const s of [-1, 1]) telao(E, s * (E.HL + 9 + 7 + 1.2), r.yT - 4.2, 0, 14, 6, s > 0 ? Math.PI / 2 : -Math.PI / 2, { cabos: 0.8 });   // logo atrás da beira da cobertura
    E.txtTelao = 'SÉRIE B'; E.chaoCor = 0x2a5a2e;
  };
  NOMES.ilha = 'Estádio da Ilha';
  MODELOS.ilha = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xe8e8e4 : E.c2, pop = (r) => (Math.floor(r / 2) % 2 ? tom(cc, 0.95) : tom(c2, 0.92));
    const T = tribunas(E, { recuo: 5.4, rb: 1, nArc: 2, lados: { 'z-': [12, 8], 'z+': [14], 'x-': [13], 'x+': [13] }, cantos: null,
      dy: [0.6, 0.76], vao: [0, 3.8], organizada: 'z+',
      concreto: (r, j, lado) => (lado === 'z-' ? (r % 2 ? 0x6a6d73 : 0x63666c) : pop(r)),
      assento: (r, i, info) => (info.lado === 'z-' ? (r % 2 ? cc : tom(cc, 0.9)) : null),
      teto: { lados: ['z-'], folga: 4.6, cor: 0xcfd3d8, baixo: 0x8f949b, desce: 1.6 } });
    const r = T.res['x+'].R;
    telao(E, E.HL + 5.4 + r.oFim + 1.2, r.yTopo + 4.6, 0, 11, 5, Math.PI / 2, { pernas: true });
    torresDeLuz(E, E.HL + 12, E.HW + 11, 30);
    E.txtTelao = 'SÉRIE B'; E.bairro = 'bairro'; E.esplanada = 4; E.chaoCor = 0x2a5a2e;
  };
  NOMES.jaconi = 'Estádio da Serra';
  MODELOS.jaconi = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xe8e8e4 : E.c2, pop = (r) => (Math.floor(r / 3) % 2 ? tom(cc, 0.95) : 0x8a8a84);
    const T = tribunas(E, { recuo: 5.4, rb: 1, nArc: 2, lados: { 'z-': [14, 8], 'z+': [14], 'x-': [12] }, cantos: null,
      dy: [0.66, 0.8], vao: [0, 3.8], organizada: 'x-',
      concreto: (r, j, lado) => (lado === 'z-' ? (r % 2 ? 0x6a6d73 : 0x63666c) : pop(r)),
      assento: (r, i, info, a) => (info.lado === 'z-' ? (a === 1 ? c2 : r % 2 ? cc : tom(cc, 0.9)) : null),
      teto: { lados: ['z-', 'z+'], folga: 4.8, cor: 0xd6d9de, baixo: 0x8f949b, desce: 1.4 } });
    // atrás do gol do lado x+: o barranco de grama subindo (sem arquibancada e sem torcida) com as árvores no alto
    const x0 = E.HL + 6, x1 = E.HL + 26, w = E.HW + 14;
    face(E.L, [x0, 0, -w], [x0, 0, w], [x1, 12, w], [x1, 12, -w], [x0 + 30, -10, 0], 0x4f8a3e);
    face(E.L, [x1, 12, -w], [x1, 12, w], [x1 + 30, 12, w], [x1 + 30, 12, -w], [x1 + 10, 0, 0], 0x4a8238);
    for (const s of [-1, 1]) face(E.L, [x0, 0, s * w], [x1, 12, s * w], [x1 + 30, 12, s * w], [x1 + 30, 0, s * w], [x1, 6, 0], 0x6a5a40);
    for (let k = 0; k < 16; k++) arvore(E.L, x1 + 3 + (k % 3) * 5 + hash(k, 1, 7) * 2, -w + 3 + k * (2 * w - 6) / 15, 12 + 0, 0.9 + hash(k, 2, 7) * 0.5, k % 3 ? 0x3f7a35 : 0x356b2e);
    for (let k = 0; k < 6; k++) arvore(E.L, x0 + 6 + k * 2.6, (k % 2 ? 1 : -1) * (w - 4 - k), 3.6 + k * 1.5, 0.8, 0x3f7a35);
    // a mureta no pé do barranco (o fim do campo) e o placar velho em cima
    caixa(E.L, x0 - 0.3, 0.6, 0, 0.5, 1.2, 2 * w, 0xd6d0c0);
    telao(E, x1 - 2, 12 + 4.2, 0, 10, 4.4, Math.PI / 2, { pernas: true });
    torresDeLuz(E, E.HL + 11, E.HW + 10, 30);
    E.txtTelao = 'SÉRIE B'; E.bairro = 'mata'; E.esplanada = 4; E.chaoCor = 0x2a5a2e;
    E.livre = [[x0 - 2, -w - 4, x1 + 34, w + 4]];
  };
  NOMES.pantanal = 'Arena do Pantanal';
  MODELOS.pantanal = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xeeeeea : E.c2;
    const T = tribunas(E, { recuo: 7, rb: 1, nArc: 2, lados: { 'z-': [16, 12], 'z+': [16, 12], 'x-': [20], 'x+': [20] }, cantos: null,
      dy: [0.56, 0.74], vao: [0, 4.6], camarotes: true, organizada: 'x-',
      assento: (r, i, info, a) => (hash(Math.floor(info.s / 6), r, 5 + a) < 0.08 ? c2 : r % 2 ? cc : tom(cc, 0.92)),
      teto: { lados: 'todos', cor: 0xf0f0ec, baixo: 0xb8bcc2, folga: 6, frente: 5, desce: 1 } });
    const r = T.res['z-'];
    laminas(E, T.C, r.R.oFim + 0.5, r.yT - 0.5, 1.4, 0xf2f2ee, 0xe2e2dc, (i, lado) => lado[0] !== 'c');   // só nas tribunas (nos cantos abertos ficavam soltas)
    telao(E, E.HL + 7 + T.res['x+'].R.oFim - 2, T.res['x+'].yT - 3.6, 0, 12, 5, Math.PI / 2, { cabos: 2.2 });
    E.txtTelao = 'SÉRIE B'; E.chaoCor = 0x2a5a2e;
  };
  NOMES.ressacada = 'Estádio da Ressaca';
  MODELOS.ressacada = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xe8e8e4 : E.c2;
    const T = tribunas(E, { recuo: 8, rb: 22, nArc: 10, lados: { 'z-': [20, 8], 'z+': [20], 'x-': [20], 'x+': [20] }, cantos: [20],
      dy: [0.54, 0.7], vao: [0, 4.2], organizada: 'x+',
      concreto: (r, j, lado) => (lado === 'z-' ? (r % 2 ? 0x6a6d73 : 0x63666c) : r % 2 ? 0x8a8a84 : 0x82827c),
      assento: (r, i, info, a) => (info.lado === 'z-' ? (a === 1 ? c2 : r % 2 ? cc : tom(cc, 0.9)) : (Math.floor(info.s / 10) + r) % 9 === 0 ? c2 : cc),
      teto: { lados: ['z-'], folga: 5.2, cor: 0xdfe2e6, baixo: 0x9aa0a8, desce: 1.4 } });
    const R = T.res['z+'].R;
    pele(E, T.C, R.oFim + 0.4, 0, R.yTopo + 1.4, (i) => (i % 2 ? 0xe0dccf : 0xd6d2c4), (i, lado) => lado !== 'z-');
    torresDeLuz(E, E.HL + 20, E.HW + 18, 34);
    E.pegada = medir(E);
    for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2; arvore(E.L, Math.cos(a) * (E.pegada[0] + 5), Math.sin(a) * (E.pegada[1] + 5), 3.2, 1, k % 2 ? 0x3f7a35 : 0x2f6a2c); }
    cordilheira(E, { ang: Math.PI * 0.5, abre: 80, dist: 200, alt: 40, neve: 0, cor: 0x3f7036, n: 14 });
    E.txtTelao = 'SÉRIE B'; E.chaoCor = 0x2a5a2e;
  };

  // ============================================================================================ (8.1.14, pedido do Herick) OS DAS SEGUNDAS DIVISÕES
  //   Cinco desenhos novos; cada clube da 2ª divisão usa um deles (ou um dos de cima) com o nome e as cores dele (ligasB.js, CASAS):
  //   olimpico ... Estádio Olímpico: o oval enorme com a pista de atletismo, dois anéis, a cobertura em volta e as colunas de pedra por fora
  //   verde ...... Estádio da Pista Velha: o oval baixo de um anel, com a pista, a tribuna coberta e as árvores em volta
  //   apertado ... Estádio Colado no Campo: as quatro arquibancadas de dois anéis curtos, quase em cima do gramado, todas cobertas
  //   caixa ...... Arena Caixa: a moderna de um anel só, fechada em volta, com o teto reto e as placas na cor do time por fora
  //   ladeira .... Estádio da Ladeira: o pequeno, com uma tribuna coberta, degraus baixos de concreto e a ladeira de grama com árvores atrás de um gol
  NOMES.olimpico = 'Estádio Olímpico';
  MODELOS.olimpico = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xe8e8e4 : E.c2;
    pistaAtletismo(E, 3, 3, 24, 6, ehBranco(E.c1) ? 0x3a62a8 : 0xa8503a);
    const T = tribunas(E, { recuo: 10, rb: 30, nArc: 12, lados: { 'z-': [18, 14], 'z+': [18, 14], 'x-': [18, 14], 'x+': [18, 14] }, cantos: [18, 14],
      dy: [0.52, 0.68], vao: [0, 4.6], organizada: 'x-',
      assento: (r, i, info, a) => (a === 1 ? (r % 6 === 5 ? c2 : tom(cc, 0.92)) : r % 6 === 5 ? c2 : cc),
      teto: { lados: 'todos', cor: 0xd8dbdf, baixo: 0xa4aab1, folga: 6, frente: 9, desce: 0.8 } });
    const r = T.res['z-'], o = r.oT1 + 1.4;                                // as colunas de pedra em volta, com a viga em cima
    for (let i = 0; i < T.C.N.length - 1; i += 2) radial(E, T.C, i, o, r.yT - 1.2, o + 1.6, r.yT - 1.2, 1.1, r.yT - 1.2, i % 4 ? 0xcfc7b4 : 0xc6bda8);
    laje(E, T.C, o - 0.6, o + 2, r.yT - 0.4, r.yT - 0.4, 1.1, 0xd6cebb);
    E.txtTelao = 'LIGA'; E.chaoAte = [E.HL + 3, E.HW + 3]; E.chaoCor = 0x2a5a2e; E.esplanada = 16;
  };
  NOMES.verde = 'Estádio da Pista Velha';
  MODELOS.verde = (E) => {
    const v = (typeof sementeDe === 'function' ? sementeDe('verde|' + (E.M.nome || '')) : 0) % 2, cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xe8e8e4 : E.c2, pop = pintada(E, tom(cc, 0.95), 0x9a9a92);
    pistaAtletismo(E, 3, 3, 24, 6, 0xa85a3a);
    const T = tribunas(E, { recuo: 10, rb: 30, nArc: 12, lados: { 'z-': [16, 8], 'z+': [16], 'x-': [12], 'x+': [12] }, cantos: [12],
      dy: [0.52, 0.7], vao: [0, 4], organizada: 'x-',
      concreto: (r, j, lado) => (lado === 'z-' ? (r % 2 ? 0x6a6d73 : 0x63666c) : pop(r)),
      assento: (r, i, info, a) => (info.lado === 'z-' || (v && info.lado === 'z+') ? (a === 1 ? c2 : r % 2 ? cc : tom(cc, 0.9)) : null),
      teto: { lados: ['z-'], folga: 5, cor: 0xcfd3d8, baixo: 0x8f949b, desce: 1.6 } });
    torresDeLuz(E, E.HL + 32, E.HW + 28, 36);
    E.pegada = medir(E);
    for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2 + hash(k, 3, 9) * 0.1; if (Math.abs(Math.sin(a) + 1) < 0.12) continue; arvore(E.L, Math.cos(a) * (E.pegada[0] + 7 + hash(k, 1, 9) * 4), Math.sin(a) * (E.pegada[1] + 7 + hash(k, 2, 9) * 4), 3, 1.1 + hash(k, 4, 9) * 0.6, k % 3 ? 0x3f7a35 : 0x356b2e); }
    E.txtTelao = 'LIGA'; E.bairro = 'bairro'; E.chaoAte = [E.HL + 3, E.HW + 3]; E.chaoCor = 0x2a5a2e; E.esplanada = 10;
  };
  NOMES.apertado = 'Estádio Colado no Campo';
  MODELOS.apertado = (E) => {
    const v = (typeof sementeDe === 'function' ? sementeDe('apertado|' + (E.M.nome || '')) : 0) % 3, cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xe8e8e4 : E.c2, sig = siglaNasCadeiras(E, 'x-', 26);
    const L = [{ 'z-': [11, 9], 'z+': [11, 9], 'x-': [12, 9], 'x+': [12] }, { 'z-': [12, 9], 'z+': [14], 'x-': [18], 'x+': [18] }, { 'z-': [11, 9], 'z+': [11, 9], 'x-': [11, 9], 'x+': [11, 9] }][v];
    const T = tribunas(E, { recuo: 4.6, rb: v === 2 ? 5 : 1, nArc: v === 2 ? 4 : 2, lados: L, cantos: v === 2 ? [11, 9] : null, dy: [0.6, 0.78], vao: [0, 3.6], organizada: 'x-',
      assento: (r, i, info, a, n) => (a === 0 && sig(r, info, n) ? c2 : a === 1 ? tom(cc, 0.88) : cc),
      teto: { lados: 'todos', cor: v === 0 ? 0x5a6068 : 0xc9ced4, baixo: 0x7d848c, folga: 4.2, desce: 1.6 } });
    const r = T.res['z-'];                                                 // a fachada da rua: a faixa na cor do time e as janelas da sede
    const zF = -(E.HW + 4.6 + r.oT1 + 0.7), lw = 2 * E.HL - 10; caixa(E.L, 0, r.yT * 0.42, zF, lw, r.yT * 0.84, 1.1, 0xd8d2c4, 0, ['y0']); caixa(E.L, 0, r.yT * 0.88, zF, lw, 1.5, 1.3, cc);
    for (let x = -lw / 2 + 4; x < lw / 2 - 2; x += 6) caixa(E.L, x, r.yT * 0.45, zF - 0.58, 2.6, 2.2, 0.1, 0x33475a);
    telao(E, E.HL + 4.6 + T.res['x+'].R.oFim - 2, T.res['x+'].yT - 3, 0, 9, 4, Math.PI / 2, { cabos: 1.6 });
    E.txtTelao = 'LIGA'; E.bairro = 'bairro'; E.esplanada = 4; E.semEstac = true; E.chaoCor = 0x2a5a2e;
  };
  NOMES.caixa = 'Arena Caixa';
  MODELOS.caixa = (E) => {
    const cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xe8e8e4 : E.c2, v = (typeof sementeDe === 'function' ? sementeDe('caixa|' + (E.M.nome || '')) : 0) % 2;
    const T = tribunas(E, { recuo: 7, rb: v ? 14 : 7, nArc: 6, lados: { 'z-': [22], 'z+': [22], 'x-': [22], 'x+': [22] }, cantos: [22], dy: [0.58], organizada: 'x-',
      assento: (r, i, info) => ((Math.floor(info.s / 14) + Math.floor(r / 8)) % 5 === 0 ? c2 : r % 2 ? cc : tom(cc, 0.93)),
      teto: { lados: 'todos', cor: 0xe2e5e8, baixo: 0xaab0b7, folga: 5.6, frente: 4, desce: 0.6, borda: E.c1 } });
    const r = T.res['z-'], y1 = r.yT - 0.6;                                // as placas de fora, alternando a cor do time e o cinza claro
    pele(E, T.C, r.R.oFim + 1.1, 2.6, y1, (i) => (i % 5 === 0 ? E.c1 : i % 2 ? 0xd4d8dc : 0xc6cbd0));
    for (const s of [-1, 1]) telao(E, s * (E.HL + 7 + 4), r.yT - 3.4, 0, 11, 4.6, s > 0 ? Math.PI / 2 : -Math.PI / 2, { cabos: 1.2 });
    E.txtTelao = 'LIGA'; E.chaoCor = 0x2a5a2e; E.esplanada = 14;
  };
  NOMES.ladeira = 'Estádio da Ladeira';
  MODELOS.ladeira = (E) => {
    const v = (typeof sementeDe === 'function' ? sementeDe('ladeira|' + (E.M.nome || '')) : 0) % 2, cc = corCadeira(E), c2 = ehBranco(E.c2) ? 0xe8e8e4 : E.c2, pop = (r) => (Math.floor(r / 2) % 2 ? 0x8f8f88 : 0x868680);
    const T = tribunas(E, { recuo: 5, rb: 1, nArc: 2, lados: v ? { 'z-': [14], 'z+': [9], 'x-': [8] } : { 'z-': [16], 'z+': [8], 'x-': [10] }, cantos: null, dy: [0.58], organizada: 'x-',
      concreto: (r, j, lado) => (lado === 'z-' ? (r % 2 ? 0x6a6d73 : 0x63666c) : pop(r)),
      assento: (r, i, info) => (info.lado === 'z-' ? (r % 5 === 4 ? c2 : r % 2 ? cc : tom(cc, 0.9)) : v && info.lado === 'z+' ? tom(cc, 0.95) : null),
      teto: { lados: v ? ['z-', 'z+'] : ['z-'], folga: 4.2, cor: v ? 0xb9c0c6 : tom(cc, 0.8), baixo: 0x8f949b, desce: 1.2 } });
    void T;
    const x0 = E.HL + 6, x1 = E.HL + 20, w = E.HW + 12;                    // a ladeira de grama atrás do gol do lado x+
    face(E.L, [x0, 0, -w], [x0, 0, w], [x1, 7, w], [x1, 7, -w], [x0 + 30, -10, 0], 0x558f42);
    face(E.L, [x1, 7, -w], [x1, 7, w], [x1 + 24, 7, w], [x1 + 24, 7, -w], [x1 + 10, 0, 0], 0x4a8238);
    for (const s of [-1, 1]) face(E.L, [x0, 0, s * w], [x1, 7, s * w], [x1 + 24, 7, s * w], [x1 + 24, 0, s * w], [x1, 3, 0], 0x6a5a40);
    for (let k = 0; k < 18; k++) arvore(E.L, x1 + 4 + (k % 3) * 6 + hash(k, 1, 5) * 2, -w + 3 + k * (2 * w - 6) / 17, 9, 1 + hash(k, 2, 5) * 0.6, k % 3 ? 0x3f7a35 : 0x356b2e);
    caixa(E.L, x0 - 0.3, 0.6, 0, 0.5, 1.2, 2 * w, 0xd6d0c0);
    telao(E, x1 - 1, 7 + 3.6, 0, 8, 3.6, Math.PI / 2, { pernas: true });
    torresDeLuz(E, E.HL + 9, E.HW + 9, 24);
    E.txtTelao = 'LIGA'; E.bairro = 'mata'; E.esplanada = 4; E.semEstac = true; E.chaoCor = 0x2a5a2e; E.livre = [[x0 - 2, -w - 4, x1 + 28, w + 4]];
  };

  // ============================================================================================ (7.4.0) O ENTORNO: A CIDADE EM VOLTA
  //   Depois do modelo, em volta do estádio: a ESPLANADA de concreto (com as árvores e o estacionamento atrás da tribuna), a
  //   AVENIDA que dá a volta (asfalto, faixa amarela, calçadas com meio-fio, postes acesos e carros estacionados) e a CIDADE em
  //   quarteirões até onde a névoa deixa ver: perto, casas e comércio (2 e 3 andares, toldos, caixas d'água); no meio, prédios;
  //   longe, as torres. Uns quarteirões viram praça (grama e árvores). As janelas são do lote das lâmpadas: acendem de noite.
  //   O modelo diz: E.pegada = [ax, az] (a metade do retângulo que o estádio ocupa), E.livre = [[x0, z0, x1, z1], ...] (o que já
  //   usou: lago, rio, morros — ali não entra nada) e E.bairro: 'cidade' (padrão), 'bairro' (casas baixas) ou 'mata' (árvores).
  const CASAS = [0xd4c6a8, 0xdccfb2, 0xc4b08a, 0xd2b087, 0xd9be72, 0xb4c7cf, 0xd2a08e, 0xb9cbab, 0xd8d5cc, 0xb09cc0, 0x9fbad0, 0xc98f62];
  const PREDIOS = [0xc2bdb1, 0xadb1b5, 0x9fa4ab, 0xcbc4b6, 0xb6aa95, 0x92a0ad, 0xc4bcab, 0x8893a0];
  const TORRES = [0x7f93a8, 0x8ea2b5, 0xa8b3bd, 0x6d8197, 0xc0c6cc, 0x94a0ad];
  const CARROS = [0xc8202e, 0xf4f4f0, 0x1c1c1f, 0x8c9199, 0x1f5bc4, 0xf2c230, 0x2f7a3a, 0xbfc3c8, 0x7a1f2b, 0x3a4a5a];
  const TOLDOS = [0xc8202e, 0x1f5bc4, 0x2f7a3a, 0xf29a1e, 0x7a1f2b, 0x14234a];
  function entorno(E) {
    if (E.semEntorno) return;
    const L = E.L, Lp = E.Lp, [ax, az] = E.pegada || [E.HL + 44, E.HW + 44], livre = E.livre || [], bairro = E.bairro || 'cidade';
    const salva = semente; semente = (semente ^ 0x5bd1e995) >>> 0 || 7;    // o entorno tem a sua própria sequência (não mexe no estádio)
    const bate = (x0, z0, x1, z1) => livre.some(([a, b, c, d]) => x0 < c && x1 > a && z0 < d && z1 > b);
    const montes = E.montes || [], noMonte = (x0, z0, x1, z1) => montes.some((M) => Math.hypot(Math.max(x0 - M.x, 0, M.x - x1), Math.max(z0 - M.z, 0, M.z - z1)) < M.r);
    // piso em ladrilhos (pula o que bate nas áreas livres)
    const piso = (x0, z0, x1, z1, y, cor, passo) => {
      passo = passo || 24;
      for (let x = x0; x < x1 - 0.01; x += passo) for (let z = z0; z < z1 - 0.01; z += passo) {
        const xa = x, xb = Math.min(x1, x + passo), za = z, zb = Math.min(z1, z + passo);
        if (bate(xa, za, xb, zb)) continue;
        caixa(L, (xa + xb) / 2, y / 2, (za + zb) / 2, xb - xa, y, zb - za, typeof cor === 'function' ? cor(xa, za) : cor, 0, ['y0']);
      }
    };
    const anel = (o0, o1, y, cor, passo) => {                                      // um anel retangular em volta da pegada
      piso(-(ax + o1), az + o0, ax + o1, az + o1, y, cor, passo); piso(-(ax + o1), -(az + o1), ax + o1, -(az + o0), y, cor, passo);
      piso(ax + o0, -(az + o0), ax + o1, az + o0, y, cor, passo); piso(-(ax + o1), -(az + o0), -(ax + o0), az + o0, y, cor, passo);
    };
    const P = E.esplanada != null ? E.esplanada : 16, AV = 12, CAL = 4;           // esplanada (o modelo pode apertar: E.esplanada), avenida e calçada (metros)
    anel(-3, P - 0.6, 0.1, (x, z) => ((Math.floor(x / 12) + Math.floor(z / 12)) & 1 ? 0xa39e93 : 0x9c978c), 12);   // até o meio-fio (sem dividir a parede com ele)
    anel(P, P + AV, 0.06, 0x3b3e43, 24);
    anel(P + AV, P + AV + CAL, 0.2, 0xa8a294, 12);
    anel(P - 0.6, P, 0.22, 0x9b968c, 24);                                         // o meio-fio do lado da esplanada
    // a faixa amarela no meio da avenida (tracejada) e as faixas de pedestre nos quatro meios
    const m = P + AV / 2;
    for (let x = -(ax + m); x < ax + m; x += 7) for (const s of [-1, 1]) if (!bate(x, s * (az + m) - 1, x + 3.5, s * (az + m) + 1)) caixa(L, x + 1.75, 0.075, s * (az + m), 3.5, 0.02, 0.25, 0xe8c23a);
    for (let z = -(az + m); z < az + m; z += 7) for (const s of [-1, 1]) if (!bate(s * (ax + m) - 1, z, s * (ax + m) + 1, z + 3.5)) caixa(L, s * (ax + m), 0.075, z + 1.75, 0.25, 0.02, 3.5, 0xe8c23a);
    for (const s of [-1, 1]) for (let k = -4; k <= 4; k++) {
      if (!bate(k * 1.2 - 0.4, s * (az + P) - 1, k * 1.2 + 0.4, s * (az + P + AV) + 1)) caixa(L, k * 1.2, 0.08, s * (az + m), 0.6, 0.02, AV - 1, 0xf2f2ee);
      if (!bate(s * (ax + P) - 1, k * 1.2 - 0.4, s * (ax + P + AV) + 1, k * 1.2 + 0.4)) caixa(L, s * (ax + m), 0.08, k * 1.2, AV - 1, 0.02, 0.6, 0xf2f2ee);
    }
    // as árvores da esplanada e os postes da calçada
    const ao = (x, z, h, s, cor) => { if (!bate(x - 2, z - 2, x + 2, z + 2)) arvore(L, x, z, h, s, cor); };
    const poste = (x, z) => {
      if (bate(x - 1, z - 1, x + 1, z + 1)) return;
      caixa(L, x, 4.3, z, 0.25, 8.6, 0.25, 0x55595f);
      caixa(L, x, 8.6, z, 1.6, 0.25, 0.4, 0x3d4046); caixa(Lp, x, 8.4, z, 1.2, 0.18, 0.3, 0xfff3c4);
    };
    // as árvores da esplanada (E.mangueiras: as mangueiras grandes e escuras, mais juntas)
    const mg = !!E.mangueiras, passoA = mg ? 9 : 13, arv = () => (mg ? [4 + rnd() * 1.5, 1.6 + rnd() * 0.5, [0x2d5a26, 0x27502a, 0x335f2b][Math.floor(rnd() * 3)]] : [2.6 + rnd() * 1.6, 0.9 + rnd() * 0.4, [0x3f7a35, 0x4a8a3c, 0x356c2e][Math.floor(rnd() * 3)]]);
    if (P >= 8) {
      for (let x = -(ax + P - 3); x <= ax + P - 3; x += passoA) for (const s of [-1, 1]) ao(x, s * (az + P - 3), ...arv());
      for (let z = -(az + P - 3); z <= az + P - 3; z += passoA) for (const s of [-1, 1]) ao(s * (ax + P - 3), z, ...arv());
    }
    if (mg) for (let x = -(ax + P + AV + 2); x <= ax + P + AV + 2; x += passoA) for (const s of [-1, 1]) ao(x, s * (az + P + AV + 2), ...arv());   // o túnel de mangueiras da avenida
    const pc = P + AV + CAL / 2;
    for (let x = -(ax + pc); x <= ax + pc; x += 18) for (const s of [-1, 1]) poste(x, s * (az + pc));
    for (let z = -(az + pc) + 9; z <= az + pc; z += 18) for (const s of [-1, 1]) poste(s * (ax + pc), z);
    // os carros estacionados na beira da avenida (do lado da cidade)
    const carro = (x, z, ang) => {
      const c = CARROS[Math.floor(rnd() * CARROS.length)];
      L.gt = 11; caixa(L, x, 0.65, z, 4.2, 0.9, 1.85, c, ang); L.gt = 8; caixa(L, x - Math.cos(ang) * 0.2, 1.4, z - Math.sin(ang) * 0.2, 2.2, 0.65, 1.7, tom(c, 0.7), ang); L.gt = 0;   // (8.1.15) lataria e vidro
    };
    const pk = P + AV - 1.4;
    for (let x = -(ax + P); x < ax + P; x += 6) for (const s of [-1, 1]) if (rnd() < 0.42 && !bate(x - 3, s * (az + pk) - 2, x + 3, s * (az + pk) + 2)) carro(x, s * (az + pk), 0);
    for (let z = -(az + P); z < az + P; z += 6) for (const s of [-1, 1]) if (rnd() < 0.42 && !bate(s * (ax + pk) - 2, z - 3, s * (ax + pk) + 2, z + 3)) carro(s * (ax + pk), z, Math.PI / 2);
    // o estacionamento: atrás da tribuna (lado z-), na esplanada — vagas pintadas e carros
    if (!E.semEstac && P >= 14) for (let x = -(ax - 10); x <= ax - 10; x += 3.2) for (const f of [0, 1]) {
      const z = -(az + 4 + f * 7.5); if (bate(x - 2, z - 3, x + 2, z + 3)) continue;
      caixa(L, x - 1.6, 0.11, z, 0.12, 0.02, 5, 0xf2f2ee);
      if (rnd() < 0.7) carro(x, z, Math.PI / 2);
    }
    // A CIDADE: quarteirões de 34 m com ruas de 10 m, de fora da calçada até a névoa
    const R0 = P + AV + CAL, CEL = 44, X1 = Math.max(ax + R0 + 4 * CEL, 300), Z1 = Math.max(az + R0 + 4 * CEL, 270);
    // o asfalto das ruas (um anel grande; os quarteirões sobem por cima)
    piso(-X1, az + R0, X1, Z1, 0.04, 0x44474c, 44); piso(-X1, -Z1, X1, -(az + R0), 0.04, 0x44474c, 44);
    piso(ax + R0, -(az + R0), X1, az + R0, 0.04, 0x44474c, 44); piso(-X1, -(az + R0), -(ax + R0), az + R0, 0.04, 0x44474c, 44);
    const predio = (x, z, w, d, h, cor, op) => {
      op = op || {};
      caixa(L, x, h / 2 + 0.2, z, w, h, d, { todo: cor, y1: op.teto || tom(cor, 0.82) }, 0, ['y0']);
      const passo = op.andar || 3.1;
      // as janelas: uma placa por lado do prédio com a textura das faixas de janela (cada andar com a sua cor: vidro, luz acesa ou
      //   apagada), em vez de uma caixa por andar: de ~20 mil triângulos na cidade para ~2 mil
      let nA = 0; for (let y = 2.3; y < h - 0.6; y += passo) nA++;
      if (nA > 0) {
        const j = op.janela || 1.0, y0 = 2.5 - j / 2, y1 = y0 + nA * passo, v0 = Math.floor(rnd() * 16) / 16, v1 = v0 + nA / 16, hx = w / 2 + 0.04, hz = d / 2 + 0.04, c = [x, y0, z];
        const uv = [[0, v0], [1, v0], [1, v1], [0, v1]];
        face(E.Lj, [x - hx, y0, z + hz], [x + hx, y0, z + hz], [x + hx, y1, z + hz], [x - hx, y1, z + hz], c, null, uv);
        face(E.Lj, [x - hx, y0, z - hz], [x + hx, y0, z - hz], [x + hx, y1, z - hz], [x - hx, y1, z - hz], c, null, uv);
        face(E.Lj, [x + hx, y0, z - hz], [x + hx, y0, z + hz], [x + hx, y1, z + hz], [x + hx, y1, z - hz], c, null, uv);
        face(E.Lj, [x - hx, y0, z - hz], [x - hx, y0, z + hz], [x - hx, y1, z + hz], [x - hx, y1, z - hz], c, null, uv);
      }
      if (op.toldo) caixa(L, x, 2.9, z + d / 2 + 0.55, w * 0.85, 0.18, 1.1, op.toldo);
      if (op.caixa) caixa(L, x + w * 0.2, h + 1.0, z - d * 0.15, 2.2, 1.6, 2.2, 0x6b7a8a);
      if (op.antena) caixa(L, x, h + 3.2, z, 0.25, 6, 0.25, 0x8a8f96);
    };
    for (let gx = -X1; gx < X1; gx += CEL) for (let gz = -Z1; gz < Z1; gz += CEL) {
      const x0 = gx + 5, z0 = gz + 5, x1 = gx + CEL - 5, z1 = gz + CEL - 5, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      if (x1 > -(ax + R0) && x0 < ax + R0 && z1 > -(az + R0) && z0 < az + R0) continue;     // dentro da avenida
      if (bate(x0, z0, x1, z1) || noMonte(x0, z0, x1, z1)) continue;   // (7.6.11) nem no pé das montanhas
      const d = Math.max(Math.abs(cx) - ax, Math.abs(cz) - az);                  // distância até o estádio
      const sorte = rnd();
      caixa(L, cx, 0.12, cz, x1 - x0, 0.24, z1 - z0, 0xa29c8f, 0, ['y0']);       // a calçada do quarteirão
      const mato = bairro === 'mata' ? 0.62 : bairro === 'bairro' ? 0.14 : 0.1;
      if (sorte < mato) {                                                         // praça ou mata
        caixa(L, cx, 0.27, cz, x1 - x0 - 2, 0.08, z1 - z0 - 2, 0x4f8a3e, 0, ['y0']);
        const n = bairro === 'mata' ? 9 : 5;
        for (let k = 0; k < n; k++) arvore(L, x0 + 3 + rnd() * (x1 - x0 - 6), z0 + 3 + rnd() * (z1 - z0 - 6), 2.5 + rnd() * 3, 1 + rnd() * 0.7, [0x3f7a35, 0x2f6a2c, 0x4a8a3c][k % 3]);
        continue;
      }
      const casas = bairro === 'bairro' ? d < 150 : d < 75;
      if (casas || (bairro === 'mata')) {                                         // casas e comércio: 3 x 3 lotes de ~11 m
        const n = 3, w = (x1 - x0 - 1) / n, dd = (z1 - z0 - 1) / n;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          if (i === 1 && j === 1) { if (rnd() < 0.6) arvore(L, x0 + 0.5 + w * 1.5, z0 + 0.5 + dd * 1.5, 3, 1.1, 0x3f7a35); continue; }   // o quintal do meio
          const h = (rnd() < 0.55 ? 3.2 : rnd() < 0.7 ? 6.2 : 9.2) * (bairro === 'mata' ? 0.8 : 1), cor = CASAS[Math.floor(rnd() * CASAS.length)];
          predio(x0 + 0.5 + w * (i + 0.5), z0 + 0.5 + dd * (j + 0.5), w - 1.4, dd - 1.4, h, cor, { teto: rnd() < 0.5 ? 0xb5543a : tom(cor, 0.8), toldo: d < 40 && rnd() < 0.45 ? TOLDOS[Math.floor(rnd() * TOLDOS.length)] : null, caixa: rnd() < 0.5, janela: 0.9 });
        }
        continue;
      }
      if (d < 160 || sorte < 0.55 || bairro === 'bairro') {                       // prédios médios: 2 x 2 (cidade do interior: sem as torres)
        const n = 2, w = (x1 - x0 - 1) / n, dd = (z1 - z0 - 1) / n;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          if (rnd() < 0.15) continue;
          const h = bairro === 'bairro' ? 6.2 + Math.floor(rnd() * 4) * 3.1 : 12 + Math.floor(rnd() * 8) * 3.1;
          predio(x0 + 0.5 + w * (i + 0.5), z0 + 0.5 + dd * (j + 0.5), w - 2.4, dd - 2.4, h, PREDIOS[Math.floor(rnd() * PREDIOS.length)], { caixa: true });
        }
        continue;
      }
      // as torres (longe)
      const h = 34 + Math.floor(rnd() * 14) * 3.1, w = 15 + rnd() * 8;
      predio(cx, cz, w, w * (0.8 + rnd() * 0.4), h, TORRES[Math.floor(rnd() * TORRES.length)], { antena: rnd() < 0.5, janela: 1.3 });
      if (rnd() < 0.5) predio(cx + (x1 - x0) * 0.3, cz - (z1 - z0) * 0.3, 9, 9, 12 + rnd() * 10, PREDIOS[Math.floor(rnd() * PREDIOS.length)]);
    }
    semente = salva;
  }

  // ============================================================================================ MONTAGEM
  function construir(P) {
    prepararCasasB();   // (8.1.14) os estádios das segundas divisões (o modelo pode vir de um jogo salvo)
    const E = contexto(P);
    E.L = new Lote(); E.Lf = new Lote(); E.Lt = new Lote(); E.Lp = new Lote(); E.Lb = new Lote(); E.Lr = new Lote(); E.Lj = new Lote();
    const k = MODELOS[P.campo.modelo] ? P.campo.modelo : modeloDoTime(E.M);
    E.modelo = k;
    CAMPO = { HL: E.HL, HW: E.HW };
    try { MODELOS[k](E); } finally { CAMPO = null; }
    if (P.campo.telao) E.txtTelao = P.campo.telao;                     // o texto do telão pedido pela partida (a copa europeia)
    if (!E.pegada) E.pegada = medir(E);
    let yMax = 20; for (let i = 1; i < E.L.pos.length; i += 3) if (E.L.pos[i] > yMax && Math.abs(E.L.pos[i - 1]) < E.pegada[0] && Math.abs(E.L.pos[i + 1]) < E.pegada[1]) yMax = E.L.pos[i];
    // a frente da arquibancada no meio do lado dos bancos (z-): até onde o túnel da entrada pode ir sem entrar nela
    let frenteZ = null; for (let i = 0; i < E.L.pos.length; i += 3) { const x = E.L.pos[i], y = E.L.pos[i + 1], z = E.L.pos[i + 2]; if (Math.abs(x) < 2.4 && z < -E.HW && y > 0.2 && y < 3.2 && (frenteZ == null || -z < frenteZ)) frenteZ = -z; }
    ULT = { modelo: k, nome: NOMES[k], pegada: E.pegada.slice(), yMax, c1: E.c1, c2: E.c2, frenteZ, porta: E.porta ? portaVestiario(E) : null, esp: E.esplanada != null ? E.esplanada : 16, livre: (E.livre || []).slice(), HL: E.HL, HW: E.HW };
    entorno(E);                                                          // (7.4.0) a cidade em volta
    const add = (m) => { ESTADIO.add(m); freeze(m); };
    // o chão em volta do campo (fosso / pista / grama sintética) e, por fora, o gramado até o horizonte
    const ch = E.chaoAte || E.chaoLim || [E.HL + 24, E.HW + 24], chao = new THREE.Mesh(new THREE.PlaneGeometry(2 * Math.min(E.pegada[0], ch[0]), 2 * Math.min(E.pegada[1], ch[1])), new THREE.MeshLambertMaterial({ color: E.chaoCor || 0x2c5a30 }));
    chao.rotation.x = -Math.PI / 2; chao.position.y = -0.012; chao.position.z = -(E.dzChao || 0); add(chao);   // (9.6.8) o chão anda junto com o estádio que abriu espaço para o banco
    const patio = new THREE.Mesh(new THREE.PlaneGeometry(2 * E.pegada[0], 2 * E.pegada[1]), new THREE.MeshLambertMaterial({ color: E.corPatio || 0x8a857b }));   // em volta, por baixo das arquibancadas
    patio.rotation.x = -Math.PI / 2; patio.position.y = -0.05; add(patio);
    const longe = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshLambertMaterial({ color: E.corLonge || 0x5a8a45 }));
    longe.rotation.x = -Math.PI / 2; longe.position.y = -0.1; add(longe);
    // os três chãos se sobrepõem (de longe e de raspão, a diferença de poucos cm não basta): cada um mais "para trás" na profundidade
    for (const [m, k] of [[chao, 1], [patio, 3], [longe, 6]]) { m.material.userData.gfxChao = 1; m.material.polygonOffset = true; m.material.polygonOffsetFactor = k; m.material.polygonOffsetUnits = k * 2; }
    if (E.L.pos.length) add(E.L.malha(MAT_CORES));
    if (E.Lf.pos.length) add(E.Lf.malha(new THREE.MeshLambertMaterial({ map: texFaixa(E), vertexColors: true })));
    if (E.Lt.pos.length) add(E.Lt.malha(new THREE.MeshBasicMaterial({ map: texTelao(E, E.txtTelao), vertexColors: true })));
    if (E.Lr.pos.length) add(E.Lr.malha(new THREE.MeshBasicMaterial({ vertexColors: true, color: ({ dia: 0xffffff, tarde: 0xf0d8c4, noite: 0xaeb6c2 })[P.horario] || 0xffffff })));   // forros: sem luz
    if (E.Lb.pos.length) add(E.Lb.malha(new THREE.MeshLambertMaterial({ map: texBandeira(E), vertexColors: true, side: THREE.DoubleSide })));
    if (E.extras) for (const m of E.extras) add(m);
    lampadasMat = new THREE.MeshBasicMaterial({ vertexColors: true });
    if (E.Lp.pos.length) add(E.Lp.malha(lampadasMat));
    if (E.Lj.pos.length) { const mj = new THREE.MeshBasicMaterial({ map: texJanelas(), alphaTest: 0.5 }); mj.color = lampadasMat.color; add(E.Lj.malha(mj)); }   // as janelas da cidade (acendem junto com as lâmpadas)
    // (8.12.0) a malha da torcida é montada no fim do montarEstadio (jogo.js), junto com quem trabalha na beira do campo
    return { modelo: k, nome: NOMES[k], torcedores: E.nTorcida };
  }
  // ============================================================================================ (7.4.0) OS FOGOS E A CENA DO ESTÁDIO
  //   fogos(op): rojões subindo da borda da cobertura (e da esplanada) e estourando em cima do estádio nas cores do mandante, com
  //     branco e dourado (crisântemo, anel e "chorão" dourado). Funciona com qualquer câmera (dentro, no gol, na cena de fora).
  //     op: { dur (s), ritmo (rojões por s), longe (0..1: o som abafado de quem está fora) }. Devolve uma Promise (quando acabam).
  //   cena(op): o estádio visto de fora, a câmera girando devagar em volta (com a cidade), faixas de cinema e o nome do estádio;
  //     com op.fogos, a queima de fogos junto. Um toque na tela pula. op: { dur (s), fogos, texto, angulo, variante }. Devolve uma Promise.
  //     (7.5.4) variante (o jeito da câmera, sorteado na tela do confronto): 0 a volta em torno, do alto (o de sempre) · 1 o mergulho
  //     (de longe, voando reto até passar por cima da cobertura e ver o campo) · 2 o helicóptero (de cima do campo, descendo e girando)
  //     · 3 a grua (passando de lado, na altura da cobertura) · (8.4.0) 4 a pé, no meio de quem vai para o jogo · 5 os refletores
  //     acendendo · 6 do círculo central para fora · 7 a avenida (o voo baixo que sobe até ver o campo)
  //   Os dois só funcionam com um estádio do Brasileirão A montado (o último construir).
  let ULT = null, FX = null;
  const NFX = 4200;
  function fxMontar() {
    if (FX) return FX;
    const pos = new Float32Array(NFX * 3), cor = new Float32Array(NFX * 3), g = new THREE.BufferGeometry();
    for (let i = 0; i < NFX; i++) pos[i * 3 + 1] = -999;
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    const mat = new THREE.PointsMaterial({ size: 3.2, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.renderOrder = 5;
    FX = { pts, g, pos, cor, vel: new Float32Array(NFX * 3), vida: new Float32Array(NFX), max: new Float32Array(NFX), base: new Float32Array(NFX * 3), arrasto: new Float32Array(NFX), pisca: new Uint8Array(NFX),
      livre: 0, rojoes: [], ativos: 0, fimEm: 0, rodando: false, esperas: [], op: {} };
    return FX;
  }
  const corFx = (c) => { let k = num(c); if (luma(k) < 70) k = tom(k, 1.7); const [r, g, b] = rgb(k); return [r / 255, g / 255, b / 255]; };
  function fxFaisca(F, x, y, z, vx, vy, vz, vida, c, arrasto, pisca) {
    for (let t = 0; t < 64; t++) {                                       // procura uma vaga (anel circular)
      const i = F.livre; F.livre = (F.livre + 1) % NFX;
      if (F.vida[i] > 0 && t < 63) continue;
      F.pos[i * 3] = x; F.pos[i * 3 + 1] = y; F.pos[i * 3 + 2] = z; F.vel[i * 3] = vx; F.vel[i * 3 + 1] = vy; F.vel[i * 3 + 2] = vz;
      F.vida[i] = F.max[i] = vida; F.base[i * 3] = c[0]; F.base[i * 3 + 1] = c[1]; F.base[i * 3 + 2] = c[2]; F.arrasto[i] = arrasto; F.pisca[i] = pisca ? 1 : 0;
      return;
    }
  }
  function fxEstouro(F, x, y, z) {
    const op = F.op, pal = [corFx(ULT.c1), corFx(ULT.c2), [1, 0.97, 0.88], [1, 0.8, 0.33]];
    const tipo = Math.random(), c1 = pal[Math.floor(Math.random() * 4)], c2 = Math.random() < 0.4 ? pal[Math.floor(Math.random() * 4)] : c1;
    const n = 110 + Math.floor(Math.random() * 80), v = 20 + Math.random() * 10;
    if (tipo < 0.18) {                                                    // o chorão dourado: cai devagar, piscando
      for (let k = 0; k < n; k++) { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u), s = v * 0.8 * (0.7 + Math.random() * 0.3); fxFaisca(F, x, y, z, r * Math.cos(a) * s, u * s + 2, r * Math.sin(a) * s, 3 + Math.random(), pal[3], 1.6, true); }
    } else if (tipo < 0.36) {                                             // o anel (deitado, meio inclinado)
      const inc = (Math.random() - 0.5) * 1.2;
      for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, s = v * (0.95 + Math.random() * 0.1); fxFaisca(F, x, y, z, Math.cos(a) * s, Math.sin(a) * s * inc, Math.sin(a) * s, 1.7 + Math.random() * 0.4, k % 2 ? c1 : c2, 1.1, false); }
    } else {                                                              // o crisântemo (a bola de faíscas)
      for (let k = 0; k < n; k++) { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u), s = v * (0.75 + Math.random() * 0.25); fxFaisca(F, x, y, z, r * Math.cos(a) * s, u * s, r * Math.sin(a) * s, 1.6 + Math.random() * 0.8, Math.random() < 0.5 ? c1 : c2, 1.2, Math.random() < 0.3); }
    }
    for (let k = 0; k < 10; k++) fxFaisca(F, x, y, z, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, 0.25, [1, 1, 0.95], 2, false);   // o clarão do miolo
    try { Som.fogo('estouro', op.longe); } catch (e) { /* sem som */ }
  }
  function fxLancar(F) {
    const [ax, az] = ULT.pegada, borda = Math.random() < 0.7, a = Math.random() * Math.PI * 2;
    const kx = borda ? ax - 14 : ax + 8, kz = borda ? az - 14 : az + 8;
    const x = Math.cos(a) * kx, z = Math.sin(a) * kz, y = borda ? ULT.yMax + 1 : 0.5;
    F.rojoes.push({ x, y, z, vx: -x * 0.04 + (Math.random() - 0.5) * 3, vz: -z * 0.04 + (Math.random() - 0.5) * 3, vy: 34 + Math.random() * 10, alvo: ULT.yMax + 26 + Math.random() * 34 });
    if (Math.random() < 0.6) try { Som.fogo('sobe', F.op.longe); } catch (e) { /* sem som */ }
  }
  function fxPasso(F, dt) {
    if (performance.now() < F.fimEm) { F.acc += dt * (F.op.ritmo || 1.6); while (F.acc >= 1) { F.acc -= 1; fxLancar(F); } }
    for (let j = F.rojoes.length - 1; j >= 0; j--) {
      const R = F.rojoes[j];
      R.x += R.vx * dt; R.z += R.vz * dt; R.y += R.vy * dt; R.vy -= 9 * dt;
      fxFaisca(F, R.x, R.y, R.z, (Math.random() - 0.5) * 1.5, -2, (Math.random() - 0.5) * 1.5, 0.45, [1, 0.62, 0.25], 2, false);   // o rastro
      if (R.y >= R.alvo || R.vy < 6) { fxEstouro(F, R.x, R.y, R.z); F.rojoes.splice(j, 1); }
    }
    let vivos = 0;
    for (let i = 0; i < NFX; i++) {
      if (F.vida[i] <= 0) continue;
      F.vida[i] -= dt;
      const i3 = i * 3;
      if (F.vida[i] <= 0) { F.pos[i3 + 1] = -999; F.cor[i3] = F.cor[i3 + 1] = F.cor[i3 + 2] = 0; continue; }
      vivos++;
      const k = Math.exp(-F.arrasto[i] * dt);
      F.vel[i3] *= k; F.vel[i3 + 1] = F.vel[i3 + 1] * k - 7.5 * dt; F.vel[i3 + 2] *= k;
      F.pos[i3] += F.vel[i3] * dt; F.pos[i3 + 1] += F.vel[i3 + 1] * dt; F.pos[i3 + 2] += F.vel[i3 + 2] * dt;
      let b = Math.pow(F.vida[i] / F.max[i], 1.2); if (F.pisca[i] && Math.random() < 0.35) b *= 0.25;
      F.cor[i3] = F.base[i3] * b; F.cor[i3 + 1] = F.base[i3 + 1] * b; F.cor[i3 + 2] = F.base[i3 + 2] * b;
    }
    F.g.attributes.position.needsUpdate = true; F.g.attributes.color.needsUpdate = true;
    return vivos + F.rojoes.length;
  }
  const parado = () => (typeof PausaGlobal !== 'undefined' && PausaGlobal.ativa) || G.state === 'paused';
  function fogos(op) {
    op = op || {};
    if (!ULT || typeof ESTADIO_A === 'undefined' || !ESTADIO_A) return Promise.resolve();
    const F = fxMontar();
    F.op = op; F.acc = 0.8; F.fimEm = Math.max(F.fimEm || 0, performance.now() + (op.dur || 8) * 1000);
    F.pts.material.size = op.tam || 3.2;
    if (F.pts.parent !== scene) scene.add(F.pts);
    const p = new Promise((res) => F.esperas.push(res));
    if (!F.rodando) {
      F.rodando = true; let t0 = performance.now();
      const passo = (agora) => {
        const dt = Math.min(0.05, (agora - t0) / 1000); t0 = agora;
        const vivos = parado() ? 1 : fxPasso(F, dt);
        if (vivos > 0 || performance.now() < F.fimEm) { requestAnimationFrame(passo); return; }
        F.rodando = false; scene.remove(F.pts);
        const es = F.esperas; F.esperas = []; for (const r of es) r();
      };
      requestAnimationFrame(passo);
    }
    return p;
  }
  function pararFogos() { if (FX) { FX.fimEm = 0; FX.rojoes.length = 0; } }
  async function cena(op) {
    op = op || {};
    if (!ULT || typeof ESTADIO_A === 'undefined' || !ESTADIO_A) return;
    const dur = (op.dur || 7) * 1000, [ax, az] = ULT.pegada, R = Math.max(ax, az) * 1.75 + 70;
    const est0 = G.state, cam0 = G.camOvo, near0 = camera.near, far0 = camera.far;
    const a0 = op.angulo != null ? op.angulo : -2.3 + Math.random() * 0.6, h = R * (op.fogos ? 0.3 : 0.38), ty = ULT.yMax * (op.fogos ? 1.1 : 0.45);
    const vr = (op.variante | 0) % 8, rP = Math.max(ax, az);           // (7.5.4) o jeito da câmera; rP: a metade da pegada do estádio
    // (8.4.0) o lado livre (sem lago, mata ou morro) para os planos da rua, e as peças de cada jeito novo
    const ocupa = (s) => ULT.livre.some(([x0, z0, x1, z1]) => x0 < 60 && x1 > -60 && (s > 0 ? z1 > az && z0 < az + ULT.esp + 12 : z0 < -az && z1 > -(az + ULT.esp + 12))), lz = ocupa(1) && !ocupa(-1) ? -1 : 1, pecas = [];
    let veu = null, acesos = 0;
    if (vr === 4 && window.Multidao) {                                  // 4: a pé, no meio de quem vai para o jogo
      const MU = window.Multidao, L = [], rn = (k) => ((Math.sin(k * 91.17) * 43758.5453) % 1 + 1) % 1, cor = [ULT.c1, ULT.c2];
      for (let i = 0; i < 150; i++) L.push({ x: -34 + rn(i) * 96, y: 0.1, z: lz * (az + 1.2 + rn(i + 500) * Math.max(3, ULT.esp + 7)), ang: (rn(i + 77) - 0.5) * 0.3, modo: 'anda', vel: 0.95 + rn(i + 31) * 0.5, cam: MU.camisaDe(cor, rn(i + 9)), acc: rn(i + 3) < 0.25 ? 1 : rn(i + 3) < 0.45 ? 2 : 0 });
      for (let i = 0; i < 14; i++) L.push({ x: -16 + i * 6.2, y: 0.1, z: lz * (az + 0.9), ang: lz > 0 ? Math.PI / 2 : -Math.PI / 2, modo: ['canta', 'acena', 'cachecol', 'filma'][i % 4], cam: MU.camisaDe(cor, rn(i + 90)) });
      pecas.push(MU.criar({ lista: L, semente: 5 })); pecas.push(MU.bandeiras([0, 1, 2, 3, 4, 5].map((i) => ({ x: -10 + i * 13, y: 0.1, z: lz * (az + 3 + (i % 3) * 3.4), ang: 0, w: 2.2, h: 1.5, alto: 4.2, cel: i % 3 })), MU.texBandeira(cor, op.emblema), 3));
      for (const q of pecas) { scene.add(q.malha); q.quadro(0); }
    } else if (vr === 5) {                                              // 5: os refletores acendendo (o escuro é um véu por cima da tela: vale em qualquer modo de gráficos)
      veu = document.createElement('div'); veu.style.cssText = 'position:absolute;inset:0;z-index:6;pointer-events:none;background:#030812;opacity:.86;transition:opacity .16s'; (document.getElementById('raizJogo') || document.body).appendChild(veu);
    }
    G.state = 'menu';                                                   // o jogo parado (sem relógio nem bonecos andando) durante a cena
    try { setLetterbox(true); $('cineLabel').textContent = op.texto != null ? op.texto : ULT.nome; } catch (e) { /* sem faixas */ }
    camera.near = 1.5; camera.far = 1400; camera.updateProjectionMatrix();
    const nevoa = [scene.fog.near, scene.fog.far]; scene.fog.near = 380; scene.fog.far = 1000;
    let pulou = false;
    const tapa = document.createElement('div'); tapa.style.cssText = 'position:fixed;inset:0;z-index:7;';
    tapa.addEventListener('pointerdown', (e) => { e.preventDefault(); pulou = true; });
    (document.getElementById('raizJogo') || document.body).appendChild(tapa);
    const fx = op.fogos ? fogos({ dur: Math.max(2, dur / 1000 - 1.2), ritmo: op.ritmo || 3.4, longe: 1, tam: 6 }) : null;
    const t0 = performance.now();
    await new Promise((res) => {
      const passo = () => {
        const t = Math.min(1, (performance.now() - t0) / dur), e = t * t * (3 - 2 * t);
        let pose;
        if (vr === 1) {                                                 // o mergulho: de longe, voando reto até passar por cima da cobertura
          const a = a0 + 0.1 * e, r = R * 1.1 - (R * 1.1 - rP * 0.46) * e;       // (8.4.0) termina por cima da abertura, com o campo inteiro no quadro (antes parava em cima da cobertura e metade da tela era telhado)
          pose = { px: Math.cos(a) * r, py: R * 0.42 * (1 - e) + (ULT.yMax + 24) * e, pz: Math.sin(a) * r, tx: 0, ty: ULT.yMax * 0.5 * (1 - e), tz: 0 };
        } else if (vr === 2) {                                          // o helicóptero: de cima do campo, descendo e girando
          const a = a0 + 0.9 * e, r = rP * (0.25 + 0.7 * e), y = R * (0.95 - 0.45 * e);
          pose = { px: Math.cos(a) * r, py: y, pz: Math.sin(a) * r, tx: 0, ty: 0, tz: 0 };
        } else if (vr === 3) {                                          // a grua: passando de lado, na altura da cobertura
          const ca = Math.cos(a0), sa = Math.sin(a0), d = rP + 26, lat = (e - 0.5) * 2 * (rP + 30);
          pose = { px: ca * d - sa * lat, py: ULT.yMax + 6 + 10 * e, pz: sa * d + ca * lat, tx: -sa * lat * 0.3, ty: ULT.yMax * 0.5, tz: ca * lat * 0.3 };
        } else if (vr === 4) {                                          // a pé: na calçada, olhando para cima, com a torcida em volta
          const x = -30 + 13 * t, z = az + ULT.esp * 0.5 + 4.2;
          pose = { px: x, py: 1.95 + Math.abs(Math.sin(t * dur / 1000 * 5)) * 0.035, pz: lz * z, tx: x + 24, ty: 3.2 + Math.min(ULT.yMax * 0.26, 8) * e, tz: lz * (az - 2 - 6 * e) };
        } else if (vr === 5) {                                          // os refletores: do gramado, a arquibancada no escuro e as luzes acendendo, um setor de cada vez
          const q = t < 0.24 ? 0 : t < 0.4 ? 1 : t < 0.56 ? 2 : 3; if (q !== acesos) { acesos = q; veu.style.opacity = [0.86, 0.6, 0.3, 0][q]; try { Som.fogo('estouro', 0.9); } catch (err) { /* sem som */ } if (q === 3) try { crowd.comemorar(0); } catch (err) { /* nada */ } }
          pose = { px: -ULT.HL * 0.62 + 9 * e, py: 1.3 + 1.6 * e, pz: -ULT.HW * 0.5 + 5 * e, tx: ULT.HL * 0.7, ty: ULT.yMax * (0.62 - 0.2 * e), tz: ULT.HW * (0.7 + 0.5 * e) };
        } else if (vr === 6) {                                          // do círculo central para fora: gira no gramado, sobe pela abertura e mostra o estádio e a cidade
          const s = Math.pow(e, 1.7), a = a0 + 1.5 * t, r = 3 + (rP * 1.05 - 3) * s, y = 1.5 + (ULT.yMax + R * 0.5) * s;
          pose = { px: Math.cos(a) * r, py: y, pz: Math.sin(a) * r, tx: -Math.cos(a) * 40 * (1 - s), ty: ULT.yMax * 0.55 * (1 - s) * (1 - s * 0.6), tz: -Math.sin(a) * 40 * (1 - s) };
        } else if (vr === 7) {                                          // a avenida: o voo baixo por cima da rua, a subida e o campo aparecendo por cima da cobertura
          const zr = lz * (az + ULT.esp + 6), P = [[-(ax + 78), 7, zr], [-(ax * 0.45), 8, zr], [ax * 0.15, ULT.yMax * 0.75 + 6, lz * (az + ULT.esp * 0.4 + 4)], [ax * 0.3, ULT.yMax + 20, lz * az * 0.62]], A = [[-ax * 0.2, 12, lz * az * 0.8], [ax * 0.4, ULT.yMax * 0.55, lz * az * 0.5], [0, ULT.yMax * 0.45, 0], [0, 0, -lz * 6]];
          const bz = (K, u) => { const v = 1 - u; return [0, 1, 2].map((i) => v * v * v * K[0][i] + 3 * v * v * u * K[1][i] + 3 * v * u * u * K[2][i] + u * u * u * K[3][i]); }, c = bz(P, e), d = bz(A, e);
          pose = { px: c[0], py: c[1], pz: c[2], tx: d[0], ty: d[1], tz: d[2] };
        } else {
          const a = a0 + 0.75 * e, r = R * (1 - 0.12 * e), y = h * (1 - 0.25 * e);
          pose = { px: Math.cos(a) * r, py: y, pz: Math.sin(a) * r, tx: 0, ty, tz: 0 };
        }
        for (const q of pecas) q.quadro(t * dur / 1000);
        G.camOvo = pose; Object.assign(cam, pose);
        if (op.parar && op.parar()) pulou = true;                       // (7.4.1) quem chamou pode cortar a cena (o "Pular" da abertura)
        if (pulou || t >= 1) return res();
        requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
    if (op.fechar) try { await op.fechar(); } catch (e) { /* nada */ }     // (8.2.0) quem chamou escurece a tela com a câmera ainda lá fora (antes o gramado da saída de bola aparecia no corte)
    tapa.remove(); if (veu) veu.remove(); for (const q of pecas) q.fechar();
    if (pulou) pararFogos();
    G.camOvo = cam0; camera.near = near0; camera.far = far0; camera.updateProjectionMatrix();
    scene.fog.near = nevoa[0]; scene.fog.far = nevoa[1];
    try { setLetterbox(false); $('cineLabel').textContent = ''; } catch (e) { /* nada */ }
    if (G.state === 'menu') G.state = est0;
    snapCamera();
    if (fx && !pulou && op.esperarFogos) await fx;
  }
  // sem modelo na partida: o mesmo time cai sempre no mesmo estádio
  function modeloDoTime(M) {
    const ks = MODELOS_BR, h = typeof sementeDe === 'function' ? sementeDe(String((M && (M.id || M.nome)) || 'x')) : 0;
    return ks[h % ks.length];
  }

  // ------------------------------------------------------------------------------------------ FRANÇA, ALEMANHA E ITÁLIA
  //   Os mesmos desenhos da Espanha e da Inglaterra com o nome e o telão de cada país (a casa mais parecida com a de verdade)
  const DE_OUTRO = (k, base, nome, txt) => { NOMES[k] = nome; MODELOS[k] = (E) => { MODELOS[base](E); E.txtTelao = txt; }; };
  DE_OUTRO('parcCapitale', 'bowl', 'Parc de la Capitale', 'LIGUE'); DE_OUTRO('velodrome', 'olas', 'Vélodrome du Vieux-Port', 'LIGUE');
  DE_OUTRO('grandStade', 'masts', 'Grand Stade des Gones', 'LIGUE'); DE_OUTRO('stadeMunicipal', 'municipal', 'Stade Municipal', 'LIGUE');
  DE_OUTRO('stadeVille', 'towns', 'Stade de la Ville', 'LIGUE');
  DE_OUTRO('arenaIsar', 'bowl', 'Isar-Arena', 'LIGA'); DE_OUTRO('suedwand', 'wall', 'Westfalen-Südwand', 'LIGA');
  DE_OUTRO('arenaRhein', 'masts', 'Rhein-Arena', 'LIGA'); DE_OUTRO('knappenArena', 'theatre', 'Knappen-Arena', 'LIGA');
  DE_OUTRO('stadtStadion', 'towns', 'Stadtstadion', 'LIGA'); DE_OUTRO('altesStadion', 'brick', 'Altes Stadion', 'LIGA');
  DE_OUTRO('scala', 'masts', 'Stadio della Scala', 'LEGA'); DE_OUTRO('olimpicoRoma', 'castellana', 'Stadio dei Sette Colli', 'LEGA');
  DE_OUTRO('vulcano', 'tresAneis', 'Stadio del Vulcano', 'LEGA'); DE_OUTRO('torinoArena', 'wall', 'Arena Bianconera', 'LEGA');
  DE_OUTRO('comunale', 'municipal', 'Stadio Comunale', 'LEGA'); DE_OUTRO('stadioCitta', 'towns', 'Stadio di Città', 'LEGA');
  DE_OUTRO('vecchioStadio', 'brick', 'Vecchio Stadio', 'LEGA');
  // América do Sul: os grandes de cada país com casa própria (acima) e os outros nas variações da cancha e do estádio municipal
  DE_OUTRO('diablo', 'bowl', 'Estadio del Diablo', 'LIGA'); DE_OUTRO('nuevoGasometro', 'municipal', 'Nuevo Gasómetro', 'LIGA');
  DE_OUTRO('bosquePlatense', 'cancha', 'Estadio del Bosque', 'LIGA'); DE_OUTRO('coloso', 'cancha', 'El Coloso del Parque', 'LIGA');
  DE_OUTRO('gigante', 'municipal', 'El Gigante del Arroyito', 'LIGA'); DE_OUTRO('kempes', 'cordillera', 'Estadio de las Sierras', 'LIGA');
  DE_OUTRO('canchaAR', 'cancha', 'Estadio del Club', 'LIGA'); DE_OUTRO('arenaCruzada', 'municipal', 'Arena de los Cruzados', 'LIGA');
  DE_OUTRO('canchaCL', 'cancha', 'Estadio Municipal', 'LIGA'); DE_OUTRO('canchaBO', 'cancha', 'Estadio Departamental', 'LIGA');
  DE_OUTRO('tahuichi', 'caribe', 'Estadio de los Llanos Orientales', 'LIGA'); DE_OUTRO('potosino', 'altiplano', 'Estadio de la Villa Imperial', 'LIGA');
  DE_OUTRO('canchaCO', 'cancha', 'Estadio Municipal', 'LIGA'); DE_OUTRO('pascual', 'municipal', 'Estadio del Pascual', 'LIGA');
  DE_OUTRO('palmaseca', 'caribe', 'Estadio de Palmaseca', 'LIGA'); DE_OUTRO('galeras', 'cerros', 'Estadio del Volcán', 'LIGA');
  // o Brasileirão B: os outros grandes da Série B nas variações das casas novas (acima)
  DE_OUTRO('aflitos', 'ilha', 'Estádio dos Aflitos', 'SÉRIE B'); DE_OUTRO('serrinha', 'ilha', 'Estádio da Serrinha', 'SÉRIE B');
  DE_OUTRO('carvao', 'ilha', 'Estádio do Carvão', 'SÉRIE B'); DE_OUTRO('trilhos', 'jaconi', 'Estádio dos Trilhos', 'SÉRIE B');
  DE_OUTRO('gerais', 'pantanal', 'Arena das Gerais', 'SÉRIE B'); DE_OUTRO('pajucara', 'ressacada', 'Estádio da Pajuçara', 'SÉRIE B');
  DE_OUTRO('cafe', 'ressacada', 'Estádio do Café', 'SÉRIE B');
  // (8.1.14) os clubes do Brasil que ainda caíam nos três do interior (dois deles agora na Série A) e os que estão fora das ligas
  DE_OUTRO('alvorada', 'taboao', 'Estádio da Alvorada', 'BRASILEIRÃO'); DE_OUTRO('tijolinho', 'ilha', 'Estádio do Tijolinho', 'BRASILEIRÃO');
  DE_OUTRO('tocaDragao', 'verde', 'Estádio Toca do Dragão', 'SÉRIE B'); DE_OUTRO('sinos', 'ladeira', 'Estádio dos Sinos', 'SÉRIE B');
  DE_OUTRO('montadoras', 'verde', 'Estádio das Montadoras', 'SÉRIE B'); DE_OUTRO('santaBrasa', 'ressacada', 'Estádio Santa Brasa', 'SÉRIE B');
  DE_OUTRO('fonteGrena', 'caixa', 'Arena da Fonte Grená', 'SÉRIE B'); DE_OUTRO('majestoso', 'apertado', 'Estádio Majestoso da Ponte', 'SÉRIE C');
  DE_OUTRO('curuzinha', 'apertado', 'Estádio da Curuzinha', 'SÉRIE C'); DE_OUTRO('rioNegro', 'caixa', 'Arena do Rio Negro', 'SÉRIE C'); DE_OUTRO('valeTear', 'ladeira', 'Estádio do Vale do Tear', 'SÉRIE C');

  // a casa de cada clube do Brasileirão A (serieb.js, TIMES_A): o modelo mais parecido com o estádio de verdade de cada um
  //   (7.4.0) cada clube na sua casa; quem não tem estádio próprio joga onde já joga (as Laranjeiras dividem o Anel com o Urubu).
  //   A Arena da Floresta não é de ninguém: é o campo neutro da final da Copa do Brasil (serieb.js).
  const CASA_DO_CLUBE = { urubu: 'anel', laranjeiras: 'anel', raposa: 'lagoa', periquito: 'caldeirao', imortal: 'humaita', peixe: 'vila',
    timao: 'fachada', glorioso: 'arcos', leaocaipira: 'caipira', touro: 'taboao', verdaooeste: 'oeste', galo: 'listras', furacao: 'baixada',
    leaoazul: 'mangueiral', saci: 'petalas', esquadrao: 'ferradura', colina: 'colinaE', morumbi: 'concha', leaodabarra: 'toca', coxa: 'alto',
    // (7.5.2) Espanha e Inglaterra: os grandes na casa parecida com a de verdade; os outros no estádio comum de cada país
    merengue: 'castellana', blaugrana: 'tresAneis', colchonero: 'olas', leones: 'arco', murcielago: 'vertical', nervion: 'vertical',
    submarino: 'municipal', verdiblanco: 'municipal', txuriurdin: 'municipal', celeste: 'municipal', azulon: 'municipal', franjirrojo: 'municipal',
    perico: 'municipal', babazorro: 'municipal', franjiverde: 'municipal', granota: 'municipal', rojillo: 'municipal', racinguista: 'municipal',
    branquiazul: 'municipal', boquerones: 'municipal',
    reddevils: 'theatre', merseyreds: 'kop', gunners: 'bowl', citizens: 'masts', lilywhites: 'wall', kingsroad: 'towns', magpies: 'towns',
    villans: 'towns', toffees: 'towns', eagles: 'towns', sherwood: 'towns', peacocks: 'towns', seagulls: 'towns', blackcats: 'towns',
    skyblues: 'towns', tractors: 'towns', tigers: 'towns', cottagers: 'brick', cherries: 'brick', bees: 'brick',
    capitale: 'parcCapitale', vieuxport: 'velodrome', gones: 'grandStade', rocher: 'stadeMunicipal', dogues: 'stadeVille', sangetor: 'stadeVille',
    breton: 'stadeVille', aiglons: 'stadeVille', alsacien: 'stadeMunicipal', violets: 'stadeMunicipal', merlus: 'stadeMunicipal', lumiere: 'stadeMunicipal',
    finistere: 'stadeMunicipal', scoistes: 'stadeMunicipal', cielmarine: 'stadeVille', abbaye: 'stadeMunicipal', champenois: 'stadeMunicipal', vingtquatre: 'stadeVille',
    isar: 'arenaIsar', ruhrgelb: 'suedwand', messebullen: 'arenaRhein', werkself: 'arenaRhein', knappen: 'knappenArena', brustring: 'stadtStadion',
    adlermain: 'stadtStadion', fohlen: 'stadtStadion', rothosen: 'stadtStadion', geissbock: 'stadtStadion', weser: 'stadtStadion', kraichgau: 'stadtStadion',
    breisgau: 'stadtStadion', fugger: 'stadtStadion', karneval: 'stadtStadion', eiserne: 'altesStadion', saarwunder: 'altesStadion', paderquell: 'altesStadion',
    biscione: 'scala', diavolo: 'scala', lupa: 'olimpicoRoma', aquile: 'olimpicoRoma', vesuvio: 'vulcano', signora: 'torinoArena',
    dea: 'stadioCitta', felsina: 'stadioCitta', giglio: 'stadioCitta', granata: 'stadioCitta', grifone: 'stadioCitta', zebrette: 'stadioCitta',
    lariani: 'vecchioStadio', neroverdi: 'comunale', crociati: 'comunale', isolani: 'comunale', salento: 'comunale', laguna: 'vecchioStadio',
    ciociari: 'comunale', brianza: 'comunale',
    // América do Sul
    xeneize: 'bombonera', bandaroja: 'pista', academia: 'cilindro', rojo: 'diablo', cuervo: 'nuevoGasometro', pincha: 'canchaAR',
    lobotripero: 'bosquePlatense', fortin: 'canchaAR', globo: 'canchaAR', canalla: 'gigante', leproso: 'coloso', bicho: 'canchaAR',
    granate: 'canchaAR', albiazul: 'kempes', pirata: 'canchaAR', gloria: 'canchaAR', halcon: 'canchaAR', taladro: 'canchaAR', matador: 'canchaAR',
    calamar: 'canchaAR', tatengue: 'canchaAR', verdejunin: 'canchaAR', ferroviario: 'canchaAR', decano: 'canchaAR', guapo: 'canchaAR',
    lepra: 'canchaAR', malevo: 'canchaAR', marplatense: 'canchaAR', blanquinegro: 'canchaAR', imperio: 'canchaAR',
    albomacul: 'macul', bulla: 'cordillera', cruzado: 'arenaCruzada', ruletero: 'canchaCL', baisano: 'canchaCL', acerero: 'canchaCL',
    tomatero: 'canchaCL', bucanero: 'canchaCL', lila: 'canchaCL', chillanejo: 'canchaCL', papayero: 'canchaCL', italico: 'canchaCL',
    rancagua: 'canchaCL', minero: 'canchaCL', campanil: 'canchaCL', cementero: 'canchaCL',
    siemprelisto: 'altiplano', celestepaz: 'altiplano', atigrado: 'altiplano', cerrorico: 'potosino', refinero: 'tahuichi', amanecer: 'canchaBO',
    canero: 'canchaBO', florecido: 'tahuichi', banense: 'potosino', petrolero: 'canchaBO', carnavalero: 'canchaBO', balompie: 'canchaBO',
    chapare: 'canchaBO', vinteno: 'canchaBO', chapaco: 'canchaBO', coronel: 'canchaBO',
    verdolaga: 'valle', poderoso: 'valle', currambero: 'caribe', escarlata: 'pascual', azucarero: 'palmaseca', embajador: 'cerros', cardenal: 'cerros',
    interbog: 'cerros', sabana: 'cerros', volcanico: 'galeras', blancoblanco: 'canchaCO', musical: 'canchaCO', aguiladorada: 'canchaCO',
    leopardo: 'canchaCO', llanero: 'canchaCO', felino: 'canchaCO', vallenato: 'canchaCO', ajedrezado: 'canchaCO', motilon: 'canchaCO', matecana: 'canchaCO',
    // Brasileirão B (os outros continuam nos três estádios do interior)
    fortalecer: 'castelao', vovo: 'castelao', rubronegro: 'ilha', timbu: 'aflitos', esmeraldino: 'serrinha', carvoeiro: 'carvao', juventa: 'jaconi',
    fantasma: 'trilhos', dourado: 'pantanal', coelhao: 'gerais', avante: 'ressacada', regatas: 'pajucara', tubarao: 'cafe',
    aurora: 'alvorada', vilarubra: 'tijolinho', dragao: 'tocaDragao', delrei: 'sinos', bernao: 'montadoras', fogareu: 'santaBrasa', locomotiva: 'fonteGrena', pinguela: 'majestoso', papao: 'curuzinha', onca: 'rioNegro', quadricolor: 'valeTear' };   // (8.1.14)
  // quem subiu do Brasileirão B (sem casa na lista) joga num dos estádios do interior, sempre o mesmo
  const DO_INTERIOR = ['caipira', 'taboao', 'oeste'];
  // (8.1.14, pedido do Herick) OS ESTÁDIOS DAS SEGUNDAS DIVISÕES, DOS RESERVAS E DOS CONVIDADOS (ligasB.js, CASAS): cada clube com o nome do dele, montado em
  //   cima do modelo mais parecido com o de verdade. O id é 'b_' + a chave do clube. Não entram em modelos() (a lista do Editar e do amistoso seria enorme).
  let casasProntas = false;
  function prepararCasasB() {
    const L = window.LigasB; if (casasProntas || !L) return; casasProntas = true;
    const TX = { ES: 'LIGA', EN: 'LEAGUE', IT: 'LEGA', DE: 'LIGA', FR: 'LIGUE', BR: 'SÉRIE B' };
    for (const k in L.CASAS) { const [base, nome] = L.CASAS[k], p = Object.keys(L.LISTAS).find((q) => ['A', 'B', 'C'].some((d) => (L.LISTAS[q][d] || []).some((t) => t.k === k))); if (MODELOS[base] && !MODELOS['b_' + k]) DE_OUTRO('b_' + k, base, nome, TX[p] || 'LIGA'); }
  }
  // (9.9.0) O ESTÁDIO NACIONAL das seleções sem clube no jogo (antes todas caíam na casa de um clube brasileiro): um molde de estádio sem dono, com o nome "Estádio Nacional · País".
  //   nacionais(bk, pais, grande, n): os n estádios daquele país. bk = a chave da bandeira; pais = o nome do país (a chave da tradução)
  const XN = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NAC_NOME = [XN('Estádio Nacional', 'National Stadium', 'Estadio Nacional', 'Stadio Nazionale', 'Stade national'), XN('Estádio Olímpico', 'Olympic Stadium', 'Estadio Olímpico', 'Stadio Olimpico', 'Stade olympique'), XN('Arena da Capital', 'Capital Arena', 'Arena de la Capital', 'Arena della Capitale', 'Arena de la Capitale')], NAC = {};
  function nacionais(bk, pais, grande, n) {
    const G = ['caixa', 'olimpico', 'bowl', 'stadeVille', 'stadtStadion'], P0 = ['verde', 'apertado', 'comunale', 'towns'], L = [], h = [...String(bk)].reduce((x, c) => (x * 31 + c.charCodeAt(0)) >>> 0, 7);
    for (let i = 0; i < (n || 1); i++) { const id = 'b_nac' + i + '_' + bk, B = grande ? G : P0, base = B[(h + i) % B.length]; if (!MODELOS[id] && MODELOS[base]) { MODELOS[id] = (E) => { MODELOS[base](E); E.txtTelao = 'GOL'; }; NAC[id] = [i, pais, base]; } if (MODELOS[id]) L.push(id); }
    return L;
  }
  const casaB = (k) => { prepararCasasB(); return MODELOS['b_' + k] ? 'b_' + k : ''; };
  const temCasa = (k) => !!(CASA_DO_CLUBE[k] || casaB(k));
  const modeloDoClube = (k) => (typeof Edicoes !== 'undefined' && MODELOS[Edicoes.estadio(k)] ? Edicoes.estadio(k) : '') || CASA_DO_CLUBE[k] || casaB(k) || (k ? DO_INTERIOR[(typeof sementeDe === 'function' ? sementeDe('casa|' + k) : String(k).length) % DO_INTERIOR.length] : '');
  // (9.6.0) a foto de um estádio de clube da 2ª divisão ('b_...') é a do modelo em cima do qual ele foi feito (livre.js, a escolha do lugar)
  const fotoDe = (m) => { const k = String(m || ''); if (NAC[k]) return NAC[k][2]; if (k.slice(0, 2) !== 'b_') return k; const c = window.LigasB && window.LigasB.CASAS[k.slice(2)]; return c ? c[0] : k; };
  // ============================================================================================ (9.6.8) ESPAÇO PARA O BANCO
  //   Pedido do Herick: "o novo banco ocupa mais espaço, por conta disso, em alguns estádios ele está atravessando a placa de publicidade, a própria
  //   arquibancada". O banco (cenario.js) vai de 4,3 a 5,7 m da linha e a cadeira da mesa do quarto árbitro até 5,9; atrás dele ainda passam as placas. Nos
  //   estádios colados no campo a mureta vinha a 4,4 m: o banco ficava dentro da arquibancada e a placa abria um buraco em volta dele.
  //   APERTADOS diz a quantos metros da linha começa a arquibancada de cada um (o recuo do modelo). O lado dos bancos (z-) vai para RECUO_BANCO; os outros
  //   três lados e o campo ficam onde sempre estiveram. Como: o estádio é montado com o campo d metros mais largo de cada lado e depois anda d metros
  //   para o lado dos bancos (tudo junto: degraus, cobertura, telão, torcida, chão). Modelo novo com recuo menor que RECUO_BANCO entra aqui.
  const RECUO_BANCO = 7, APERTADOS = { vila: 6, vertical: 6, theatre: 6, kop: 6, towns: 5.5, cancha: (E) => (sementeDe('cancha|' + (E.M.nome || '')) % 3 ? 7 : 5.5), bombonera: 5.4, ilha: 5.4, jaconi: 5.4, brick: 5, ladeira: 5, apertado: 4.6 };
  for (const k in APERTADOS) {
    const montar = MODELOS[k], rec = APERTADOS[k]; if (!montar) continue;
    MODELOS[k] = (E) => {
      const d = (RECUO_BANCO - (typeof rec === 'function' ? rec(E) : rec)) / 2; if (d <= 0) return montar(E);   // (a cancha tem três jeitos: só um é colado no campo)
      const campo = CAMPO; E.HW += d; CAMPO = campo && { HL: campo.HL, HW: campo.HW + d }; DZ_BANCO = d;
      try { montar(E); } finally { E.HW -= d; CAMPO = campo; DZ_BANCO = 0; }
      for (const n of ['L', 'Lf', 'Lt', 'Lp', 'Lb', 'Lr', 'Lj']) { const p = E[n].pos; for (let i = 2; i < p.length; i += 3) p[i] -= d; }
      for (const m of E.extras || []) m.position.z -= d;
      if (E.livre) E.livre = E.livre.map(([x0, z0, x1, z1]) => [x0, z0 - d, x1, z1 - d]);
      if (E.pegada) E.pegada = [E.pegada[0], Math.ceil(E.pegada[1] + d)];
      E.dzChao = d;
    };
  }

  window.EstadiosA = { nacionais, fotoDe, construir, modelos: () => Object.keys(MODELOS).filter((m) => m.slice(0, 2) !== 'b_'), temModelo: (m) => { prepararCasasB(); return !!MODELOS[m]; }, nome: (k) => { if (NAC[k]) return T(NAC_NOME[NAC[k][0]]) + ' · ' + T(NAC[k][1]); prepararCasasB(); return NOMES[k] || ''; }, modeloDoTime, modeloDoClube, temCasa, fogos, pararFogos, cena, atual: () => ULT && Object.assign({}, ULT) };
  if (window.FutebolJS && window.FutebolJS.registrarFase) window.FutebolJS.registrarFase({ id: 'estadiosA', nome: 'Estádios do Brasileirão A', nucleoMinimo: '7.2', iniciar: async () => {}, EstadiosA: window.EstadiosA });
})();
