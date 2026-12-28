// futebol-js/cemiterio.js
// (7.6.14) O CEMITÉRIO DA SAUDADE: no canto nordeste da cidadezinha, no gramado vazio atrás da várzea (entre o alambrado norte do
//   campo e a borda da cidade). Nenhuma casa saiu do lugar. A entrada é pelo oeste, pela rua de terra que desce para a várzea.
//   - O MURO caiado (1,6 m) em volta, o PORTÃO de ferro aberto entre duas colunas, com o arco e a placa "CEMITÉRIO DA SAUDADE",
//     e DOIS POSTES do lado de fora (acendem com os outros postes da cidade).
//   - Lá dentro: a aleia do meio (do portão até a CAPELINHA no fundo), duas aleias de través e os corredores entre as fileiras.
//     68 túmulos em quatro quadras (lápide, cruz, jazigo de família e covas simples com cruz de madeira), vasos de flores de
//     plástico em alguns e ciprestes nos cantos. Tudo tem colisão (o jogador e as pessoas andam só pelas aleias e corredores).
//   - As VELAS: em 12 túmulos. Iluminam o lugar de noite (a chama, o brilho no chão e um halo). Se CHOVER, apagam e só acendem
//     de novo no dia seguinte (S.dados.cemiterio.apagou = o dia em que apagaram).
//   - As VISITAS: de 7h30 às 17h30 algumas pessoas (de casa ou de fora da cidade) vêm ao cemitério, no máximo três de cada vez,
//     cada uma num túmulo: deixam uma FLOR (se abaixam e ela fica no túmulo por três dias), REZAM (mãos juntas) ou CHORAM
//     (as mãos no rosto, os ombros soluçando). Com chuva, quem está lá vai embora correndo e ninguém mais vem.
//   - Ninguém aparece nem some na frente do jogador (como na feira): com o jogador longe (ou o relógio pulando) a pessoa já aparece
//     no túmulo, ou some direto.
//   - No MAPA: o nome do cemitério aparece desde o começo (cidade.js, marcos) e o contorno com a capela é desenhado.
//   O cidade.js chama: criar(api) uma vez por cidade aberta; tick(dt) todo quadro; tickAtor(A, dt) para quem tem
//   A.tipo === 'cemiterio'; limpar() quando a cidade fecha.
(function () {
  'use strict';

  const TRAD = {
    'Cemitério da Saudade': ['Saudade Cemetery', 'Cementerio de la Saudade', 'Cimitero della Saudade', 'Cimetière de la Saudade'],
  };
  if (typeof I18N !== 'undefined') for (const k of Object.keys(TRAD)) if (!I18N[k]) I18N[k] = TRAD[k];

  const H_ABRE = 7.5, H_ULTIMA = 17.5, MAX_JUNTOS = 3, LONGE = 60, DIAS_FLOR = 3;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pk = (l) => l[Math.floor(Math.random() * l.length)];
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  function semente(s) { return () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function criar(api) {
    const S = () => api.S();
    const C = api.CEMITERIO, X0 = C.x0, X1 = C.x1, Z0 = C.z0, Z1 = C.z1, ZM = (Z0 + Z1) / 2;
    const P = { velas: [], flamas: null, pools: null, halos: [], postes: null, flores: new Map(), plano: null, diaPlano: -1, absAnt: null, primeiro: true, estavaDentro: false, tex: [], col: [], ocl: null, grupo: null };
    const tAbs = () => { const d = S().dados; return ((d.dia || 1) - 1) * 24 + d.hora; };
    const gc = () => S().grupoCidade || S().grupo;
    const distJog = (x, z) => { const J = S().jog; return Math.hypot(J.x - x, J.z - z); };
    const guardar = (o) => (api.guardar ? api.guardar(o) : o);
    const dadosC = () => { const d = S().dados; if (!d.cemiterio) d.cemiterio = { flores: [], apagou: 0 }; if (!d.cemiterio.flores) d.cemiterio.flores = []; return d.cemiterio; };

    // ---------------------------------------------------------------- A PLANTA (metros, no mundo da cidade)
    const ALEIA = { z0: ZM - 1.2, z1: ZM + 1.2 };                        // a aleia do meio (portão → capela)
    const TRAVES = [X0 + 11, X0 + 26];                                    // as duas aleias de través (1,8 m)
    const CAPELA = { x0: X0 + 38, x1: X0 + 43, z0: ZM - 3, z1: ZM + 3 };
    const PORTAO = { x: X0, z0: ZM - 1.5, z1: ZM + 1.5 };
    const DENTRO = { x: X0 + 0.9, z: ZM }, FORA = { x: X0 - 3.2, z: ZM }, RUA = { x: X0 - 8.2, z: ZM };   // o ponto da rua de terra (a rede de calçadas chega nele)
    const QUADRAS = [{ x: X0 + 2.0, n: 5, trav: TRAVES[0] }, { x: X0 + 12.7, n: 7, trav: null }, { x: X0 + 27.7, n: 5, trav: TRAVES[1] }];
    const FILEIRAS = [{ gz: ZM - 3.0, cab: -1, f: 1 }, { gz: ZM - 6.6, cab: -1, f: 2 }, { gz: ZM + 3.0, cab: 1, f: 1 }, { gz: ZM + 6.6, cab: 1, f: 2 }];
    const CIPRESTES = [[X0 + 0.9, Z0 + 1.1], [X0 + 0.9, Z1 - 1.1], [X0 + 36.4, Z0 + 1.1], [X0 + 36.4, Z1 - 1.1], [X0 + 40.5, Z0 + 2.4], [X0 + 40.5, Z1 - 2.4]];
    const TUMULOS = [];
    {
      const r = semente(1907);
      for (const F of FILEIRAS) for (const Q of QUADRAS) for (let i = 0; i < Q.n; i++) {
        const x = Q.x + i * 1.7, u = r();
        const tipo = u < 0.55 ? 'lapide' : u < 0.78 ? 'cruz' : u < 0.9 ? 'jazigo' : 'cova';
        const pe = F.gz - F.cab * 1.05, fica = { x, z: pe - F.cab * 0.6 };
        TUMULOS.push({ i: TUMULOS.length, x, z: F.gz, cab: F.cab, f: F.f, Q, tipo, fica, yaw: yawPara(0, F.cab), cor: pk(['#b9b4a8', '#d8d3c6', '#a6a196', '#c9c3b4']), pedra: pk(['#e6e2d8', '#8d8a84', '#5c5b5f', '#c4bdb0']), r: r() });
      }
    }
    // o caminho de dentro (do portão até onde a pessoa fica, na frente do túmulo); 2ª fileira: pela aleia de través e o corredor
    function caminhoDentro(T) {
      if (T.f === 1) return [{ x: DENTRO.x, z: ZM }, { x: T.x, z: ZM }, T.fica];
      const tx = T.Q.trav != null ? T.Q.trav : (Math.abs(T.x - TRAVES[0]) < Math.abs(T.x - TRAVES[1]) ? TRAVES[0] : TRAVES[1]);
      return [{ x: DENTRO.x, z: ZM }, { x: tx, z: ZM }, { x: tx, z: T.fica.z }, T.fica];
    }

    // ---------------------------------------------------------------- A GEOMETRIA (uma vez por cidade)
    function texCascalho() {
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), r = semente(77);
      g.fillStyle = '#b8b0a0'; g.fillRect(0, 0, 64, 64);
      for (let i = 0; i < 520; i++) { const v = 150 + Math.floor(r() * 70); g.fillStyle = 'rgb(' + v + ',' + (v - 6) + ',' + (v - 16) + ')'; g.fillRect(Math.floor(r() * 64), Math.floor(r() * 64), 1 + Math.floor(r() * 2), 1); }
      const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; P.tex.push(t); return t;
    }
    function texBrilho() {
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,214,140,1)'); gr.addColorStop(0.35, 'rgba(255,170,80,0.55)'); gr.addColorStop(1, 'rgba(255,140,40,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(cv); P.tex.push(t); return t;
    }
    function caixaCol(x0, x1, z0, z1) { const b = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1) }; P.col.push(b); return b; }
    function tumulo(G, T) {
      const cz = T.z, c = T.cab, x = T.x, cab = cz + c * 0.98;               // cab = o z da cabeceira
      if (T.tipo === 'jazigo') {                                             // o jazigo de família: um caixão de alvenaria alto com a laje em cima
        G.box(1.12, 1.0, 2.2, T.cor, x, 0, cz); G.box(1.26, 0.12, 2.36, '#8f8a80', x, 1.0, cz);
        G.box(0.5, 0.36, 0.02, '#4a4a4e', x, 0.45, cz - c * 1.105);         // a placa na frente (do lado de quem chega)
        for (const k of [0, 1]) G.box(0.36, 0.025, 0.025, '#d8d0b8', x, 0.68 - k * 0.1, cz - c * 1.118);
        G.box(0.08, 0.5, 0.08, '#5c5b5f', x, 1.12, cab - c * 0.3); G.box(0.32, 0.08, 0.08, '#5c5b5f', x, 1.43, cab - c * 0.3);   // a cruz em cima
        caixaCol(x - 0.63, x + 0.63, cz - 1.18, cz + 1.18); return;
      }
      if (T.tipo === 'cova') {                                               // a cova simples: o monte de terra com grama e a cruz de madeira
        G.box(0.84, 0.14, 1.8, '#6b5a3a', x, 0, cz, '#6f8f45'); G.box(0.92, 0.06, 1.9, '#5a4a30', x, 0, cz);
        G.box(0.07, 0.75, 0.06, '#6a4a2a', x, 0.0, cab - c * 0.05); G.box(0.42, 0.07, 0.06, '#6a4a2a', x, 0.5, cab - c * 0.05);
        caixaCol(x - 0.46, x + 0.46, cz - 0.95, cz + 0.95); return;
      }
      G.box(1.0, 0.22, 2.1, T.cor, x, 0, cz);                               // a base (a borda) e a tampa
      G.box(0.86, 0.08, 1.92, escurece(T.cor, 0.92), x, 0.22, cz);
      if (T.tipo === 'lapide') {
        const ez = cab - c * 0.07;                                           // a lápide na cabeceira, a frente olhando para o pé
        G.box(0.86, 0.72, 0.14, T.pedra, x, 0.22, ez); G.box(0.7, 0.1, 0.14, T.pedra, x, 0.94, ez); G.box(0.46, 0.06, 0.14, T.pedra, x, 1.04, ez);
        const fz = ez - c * 0.075;                                           // os nomes gravados (riscos escuros na frente)
        const tinta = T.pedra === '#5c5b5f' || T.pedra === '#8d8a84' ? '#e8e2cc' : '#4a4740';
        G.box(0.5, 0.035, 0.008, tinta, x, 0.78, fz); G.box(0.36, 0.03, 0.008, tinta, x, 0.68, fz); G.box(0.42, 0.025, 0.008, tinta, x, 0.6, fz);
        G.box(0.12, 0.12, 0.008, tinta, x, 0.4, fz);                         // a fotinho oval (um quadradinho)
      } else {                                                               // a cruz de pedra
        const ez = cab - c * 0.1;
        G.box(0.26, 0.12, 0.2, T.pedra, x, 0.3, ez); G.box(0.12, 1.0, 0.1, T.pedra, x, 0.42, ez); G.box(0.56, 0.12, 0.1, T.pedra, x, 1.04, ez);
      }
      if (T.r > 0.62) {                                                       // o vaso com flores de plástico no pé
        const vz = cz - c * 0.72, vx = x + (T.r > 0.81 ? 0.26 : -0.26), cor = pk(['#d0383a', '#f2c230', '#f4f4ec', '#c85aa0']);
        G.box(0.12, 0.16, 0.12, '#7a7a74', vx, 0.3, vz);
        for (const [dx, dz] of [[-0.03, -0.02], [0.03, 0.01], [0, 0.035]]) { G.box(0.012, 0.12, 0.012, '#3f8a3a', vx + dx, 0.46, vz + dz); G.box(0.055, 0.045, 0.055, cor, vx + dx, 0.58, vz + dz); }
      }
      caixaCol(x - 0.5, x + 0.5, cz - 1.05, cz + 1.05);
    }
    function escurece(c, f) { const n = parseInt(String(c).slice(1), 16), q = (k) => Math.max(0, Math.min(255, Math.round(k * f))); return '#' + ((1 << 24) | (q((n >> 16) & 255) << 16) | (q((n >> 8) & 255) << 8) | q(n & 255)).toString(16).slice(1); }
    function muro(G, x0, x1, z0, z1) {                                       // um trecho do muro caiado (com a barra cinza embaixo e o chapéu)
      const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      G.box(w, 0.3, d, '#9c978c', cx, 0, cz); G.box(w, 1.3, d, '#ece7da', cx, 0.3, cz); G.box(w + 0.08, 0.1, d + 0.08, '#b9b3a6', cx, 1.6, cz);
      caixaCol(x0, x1, z0, z1);
    }
    function cipreste(G, x, z, k) {
      G.box(0.2, 0.55, 0.2, '#5a3d24', x, 0, z);
      const cores = ['#2e5a33', '#28502e', '#335f37'];
      [[1.0, 0.5, 1.1], [0.84, 1.6, 1.1], [0.64, 2.7, 0.95], [0.4, 3.65, 0.6]].forEach(([s, y, h], i) => G.box(s * k, h, s * k, cores[i % 3], x, y, z));
      caixaCol(x - 0.16, x + 0.16, z - 0.16, z + 0.16);
    }
    function montar() {
      const g0 = gc(), G = new api.Geo(), Gc = new api.Geo(), grupo = new THREE.Group(); P.grupo = grupo; g0.add(grupo);
      // o chão: as aleias de cascalho (o portão até a capela, as duas de través, os corredores entre as fileiras e o caminho da rua)
      const tc = texCascalho(), matC = guardar(new THREE.MeshLambertMaterial({ map: tc, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      const faixa = (x0, x1, z0, z1, y) => {
        const geo = guardar(new THREE.PlaneGeometry(x1 - x0, z1 - z0)), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 2.5, uv.getY(i) * (z1 - z0) / 2.5);
        const m = new THREE.Mesh(geo, matC); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y || 0.008, (z0 + z1) / 2); grupo.add(m);   // (9.1.0) cada caminho 4 mm acima do outro (com 1 mm o cruzamento piscava) e todos abaixo da sombra das pessoas (0,02)
      };
      faixa(RUA.x + 1.8, X0 + 0.2, ALEIA.z0, ALEIA.z1, 0.004);
      faixa(X0 + 0.15, CAPELA.x0 - 0.6, ALEIA.z0, ALEIA.z1);
      for (const tx of TRAVES) faixa(tx - 0.9, tx + 0.9, Z0 + 0.15, Z1 - 0.15, 0.016);
      for (const F of FILEIRAS) if (F.f === 2) { const zc = F.gz - F.cab * 1.65; faixa(X0 + 0.15, CAPELA.x0 - 1.6, zc - 0.62, zc + 0.62, 0.012); }
      // o muro (o portão no oeste)
      const e = 0.15;
      muro(G, X0 - e, X1 + e, Z0 - e, Z0 + e); muro(G, X0 - e, X1 + e, Z1 - e, Z1 + e); muro(G, X1 - e, X1 + e, Z0 + e, Z1 - e);
      muro(G, X0 - e, X0 + e, Z0 + e, PORTAO.z0 - 0.3); muro(G, X0 - e, X0 + e, PORTAO.z1 + 0.3, Z1 - e);
      for (const z of [PORTAO.z0 - 0.3, PORTAO.z1 + 0.3]) {                  // as colunas do portão
        G.box(0.62, 2.45, 0.62, '#e4dfd2', X0, 0, z); G.box(0.72, 0.14, 0.72, '#b9b3a6', X0, 2.45, z); G.box(0.32, 0.22, 0.32, '#b9b3a6', X0, 2.59, z);
        caixaCol(X0 - 0.31, X0 + 0.31, z - 0.31, z + 0.31);
      }
      // o arco de ferro em cima do portão e as duas folhas abertas para dentro (encostadas, perpendiculares ao muro)
      const FE = '#2c2e33';
      G.box(0.07, 0.07, PORTAO.z1 - PORTAO.z0 + 0.3, FE, X0, 2.32, ZM); G.box(0.07, 0.07, PORTAO.z1 - PORTAO.z0 + 0.3, FE, X0, 3.12, ZM);
      for (const dz of [-1.0, -0.4, 0.4, 1.0]) G.box(0.05, 0.75, 0.05, FE, X0, 2.38, ZM + dz);
      for (const [z, s] of [[PORTAO.z0, -1], [PORTAO.z1, 1]]) {
        const zf = z + s * 0.05;
        G.box(1.42, 0.05, 0.05, FE, X0 + 0.78, 0.12, zf); G.box(1.42, 0.05, 0.05, FE, X0 + 0.78, 1.55, zf); G.box(1.42, 0.05, 0.05, FE, X0 + 0.78, 0.85, zf);
        for (let k = 0; k <= 9; k++) G.box(0.035, 1.6, 0.035, FE, X0 + 0.1 + k * 0.15, 0.06, zf);
        caixaCol(X0 + 0.05, X0 + 1.5, zf - 0.05, zf + 0.05);
      }
      // a placa no arco (dos dois lados)
      const tx = api.texLetreiro('CEMITÉRIO DA SAUDADE', '#2c2e33', '#e9e2c8', 3.0, 0.5); P.tex.push(tx);
      const matPl = guardar(new THREE.MeshLambertMaterial({ map: tx }));
      for (const s of [-1, 1]) { const pl = new THREE.Mesh(guardar(new THREE.PlaneGeometry(3.0, 0.5)), matPl); pl.position.set(X0 + s * 0.045, 2.72, ZM); pl.rotation.y = s < 0 ? -Math.PI / 2 : Math.PI / 2; grupo.add(pl); }
      G.box(0.06, 0.6, 3.1, FE, X0, 2.42, ZM);
      // os dois postes do lado de fora (a cabeça acende com os postes da cidade: S.lampMat)
      const Gl = new api.Geo(), postes = [[X0 - 0.5, ZM - 2.45], [X0 - 0.5, ZM + 2.45]];   // (colados no muro, do lado de fora das colunas: a copa da árvore de fora, ao sul, vai só até x = 65,2)
      for (const [x, z] of postes) { G.box(0.16, 0.25, 0.16, '#3f4348', x, 0, z); G.box(0.12, 3.9, 0.12, '#3f4348', x, 0.25, z); G.box(0.5, 0.08, 0.5, '#2c2e33', x, 4.15, z); Gl.box(0.42, 0.36, 0.42, '#f4efc8', x, 4.23, z); G.box(0.52, 0.08, 0.52, '#2c2e33', x, 4.59, z); caixaCol(x - 0.12, x + 0.12, z - 0.12, z + 0.12); }
      const lamp = Gl.malha(S().lampMat || api.MAT); guardar(lamp.geometry); grupo.add(lamp);
      // os túmulos e os ciprestes
      for (const T of TUMULOS) tumulo(G, T);
      for (const [x, z] of CIPRESTES) cipreste(G, x, z, 0.9 + Math.random() * 0.2);
      // a capelinha (fachada para o oeste, para a aleia): parede caiada, a barra, a porta, as janelas, o telhado de duas águas e a cruz
      const K = CAPELA, kw = K.x1 - K.x0, kd = K.z1 - K.z0, kx = (K.x0 + K.x1) / 2, H = 3.4;
      Gc.box(kw, 0.4, kd, '#9c978c', kx, 0, ZM); Gc.box(kw, H - 0.4, kd, '#f0ebde', kx, 0.4, ZM);
      Gc.box(0.04, 2.2, 1.2, '#6a4326', K.x0 - 0.02, 0.12, ZM); Gc.box(0.05, 0.08, 1.4, '#4a2e1a', K.x0 - 0.03, 2.32, ZM); Gc.box(0.05, 2.3, 0.1, '#4a2e1a', K.x0 - 0.03, 0.1, ZM - 0.64); Gc.box(0.05, 2.3, 0.1, '#4a2e1a', K.x0 - 0.03, 0.1, ZM + 0.64);
      Gc.box(0.05, 0.05, 0.05, '#c9a24a', K.x0 - 0.05, 1.1, ZM + 0.38);       // a maçaneta
      for (const s of [-1, 1]) for (const u of [-1.2, 1.2]) { Gc.box(0.5, 1.2, 0.04, '#4f78b0', kx + u, 1.3, ZM + s * (kd / 2 + 0.02)); Gc.box(0.5, 0.06, 0.05, '#f2c230', kx + u, 1.9, ZM + s * (kd / 2 + 0.025)); Gc.box(0.06, 1.2, 0.05, '#f2c230', kx + u, 1.3, ZM + s * (kd / 2 + 0.025)); }
      Gc.box(0.04, 0.6, 0.6, '#4f78b0', K.x0 - 0.02, 2.65, ZM);                // a janelinha redonda (quadrada) em cima da porta
      { const y0 = H, y1 = H + 1.5, a = K.x0 - 0.3, b = K.x1 + 0.3, za = K.z0 - 0.35, zb = K.z1 + 0.35;
        Gc.quad([a, y0, za], [b, y0, za], [b, y1, ZM], [a, y1, ZM], '#9c4a2a', [0, 1, -1]); Gc.quad([a, y0, zb], [b, y0, zb], [b, y1, ZM], [a, y1, ZM], '#a8532f', [0, 1, 1]);
        Gc.quad([a, y0 - 0.12, za], [b, y0 - 0.12, za], [b, y0, za], [a, y0, za], '#7a3a20', [0, 0, -1]); Gc.quad([a, y0 - 0.12, zb], [b, y0 - 0.12, zb], [b, y0, zb], [a, y0, zb], '#7a3a20', [0, 0, 1]);
        Gc.quad([a, y0 - 0.12, za], [b, y0 - 0.12, za], [b, y1 - 0.12, ZM], [a, y1 - 0.12, ZM], '#5e2c18', [0, -1, 1]);   // o forro por baixo das duas águas (o beiral visto de baixo)
        Gc.quad([a, y0 - 0.12, zb], [b, y0 - 0.12, zb], [b, y1 - 0.12, ZM], [a, y1 - 0.12, ZM], '#5e2c18', [0, -1, -1]);
        for (const [x, sx] of [[a, -1], [b, 1]]) for (const zz of [za, zb]) Gc.quad([x, y0 - 0.12, zz], [x, y0, zz], [x, y1, ZM], [x, y1 - 0.12, ZM], '#7a3a20', [sx, 0, 0]);   // a testeira na beirada das empenas
        for (const x of [K.x0, K.x1]) Gc.tri([x, y0, K.z0], [x, y0, K.z1], [x, y1 - 0.08, ZM], '#ece6d8', [x === K.x0 ? -1 : 1, 0, 0]);   // as empenas
        Gc.box(0.1, 0.85, 0.1, '#e8e2cc', K.x0 - 0.15, y1 - 0.02, ZM); Gc.box(0.1, 0.1, 0.48, '#e8e2cc', K.x0 - 0.15, y1 + 0.5, ZM); }   // a cruz em pé na cumeeira, na frente
      Gc.box(0.8, 0.12, 1.8, '#a9a49a', K.x0 - 0.4, 0, ZM);                    // o degrau
      caixaCol(K.x0, K.x1, K.z0, K.z1);
      // as malhas
      const m = G.malha(api.MAT); guardar(m.geometry); grupo.add(m);
      const mc = Gc.malha(api.MAT); guardar(mc.geometry); grupo.add(mc);
      P.ocl = { b: { x0: K.x0 - 0.3, x1: K.x1 + 0.3, y0: 0, y1: H + 1.6, z0: K.z0 - 0.35, z1: K.z1 + 0.35 }, mesh: mc, mats: [], a: 1, fade: false, matF: null, pre: null };
      const s = S(); for (const b of P.col) s.col.push(b); if (s.oclusores) s.oclusores.push(P.ocl);
      P.colRef = s.col;
      // as luzes de noite: o brilho no chão (aditivo) e o halo, dos postes e das velas
      montarVelas(grupo);
      const tb = texBrilho(), geoP = guardar(new THREE.PlaneGeometry(1, 1)); geoP.rotateX(-Math.PI / 2);
      const matP = guardar(new THREE.MeshBasicMaterial({ map: tb, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
      const matPV = matP.clone(); guardar(matPV); matPV.color.setRGB(1, 0.75, 0.45);
      const matH = guardar(new THREE.SpriteMaterial({ map: tb, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      const matHV = matH.clone(); guardar(matHV);
      const poolsL = postes.map(([x, z]) => { const p = new THREE.Mesh(geoP, matP); p.position.set(x - 0.4, 0.06, z); p.scale.set(9.5, 1, 9.5); p.renderOrder = 2; grupo.add(p); return p; });
      const halosL = postes.map(([x, z]) => { const h = new THREE.Sprite(matH); h.position.set(x, 4.4, z); h.scale.set(2.6, 2.6, 1); h.renderOrder = 3; grupo.add(h); return h; });
      const poolsV = P.velas.map((V) => { const p = new THREE.Mesh(geoP, matPV); p.position.set(V.x, 0.06, V.z); p.scale.set(4.2, 1, 4.2); p.renderOrder = 2; grupo.add(p); return p; });
      const halosV = P.velas.map((V) => { const h = new THREE.Sprite(matHV); h.position.set(V.x, 0.62, V.z); h.scale.set(0.9, 0.9, 1); h.renderOrder = 3; grupo.add(h); return h; });
      P.luz = { matP, matPV, matH, matHV, poolsL, halosL, poolsV, halosV };
      // o mapa: o contorno do cemitério e a capela
      if (s.planta) s.planta.push({ r: { x0: X0, x1: X1, z0: Z0, z1: Z1 }, cor: '#6d8f4c', chao: true }, { r: { x0: X0 + 0.2, x1: CAPELA.x0, z0: ALEIA.z0, z1: ALEIA.z1 }, cor: '#bdb5a5', chao: true },
        { r: { x0: CAPELA.x0, x1: CAPELA.x1, z0: CAPELA.z0, z1: CAPELA.z1 }, cor: '#f0ebde' });
      if (s.planta) s.planta.push({ r: { x0: RUA.x + 1.8, x1: X0 + 0.2, z0: ALEIA.z0, z1: ALEIA.z1 }, cor: '#bdb5a5', chao: true });   // o caminho da rua até o portão
      if (s.planta) for (const tx2 of TRAVES) s.planta.push({ r: { x0: tx2 - 0.9, x1: tx2 + 0.9, z0: Z0 + 0.2, z1: Z1 - 0.2 }, cor: '#bdb5a5', chao: true });
    }
    // as velas: 12 túmulos (lápide ou cruz), 1 a 3 velas na cabeceira; a chama é uma malha só (some quando apagam)
    function montarVelas(grupo) {
      const r = semente(2211), Gv = new api.Geo(), Gf = new api.Geo();
      const cand = TUMULOS.filter((T) => T.tipo === 'lapide' || T.tipo === 'cruz');
      const escolhidos = []; while (escolhidos.length < 12 && cand.length) escolhidos.push(cand.splice(Math.floor(r() * cand.length), 1)[0]);
      for (const T of escolhidos) {
        const zc = T.z + T.cab * (T.tipo === 'cruz' ? 0.5 : 0.62), n = 1 + Math.floor(r() * 3), xs = n === 1 ? [0.22] : n === 2 ? [-0.24, 0.24] : [-0.26, 0, 0.26];
        for (const dx of xs) {
          const x = T.x + dx, h = 0.1 + r() * 0.08;
          Gv.box(0.06, h, 0.06, '#f4efe0', x, 0.3, zc); Gv.box(0.012, 0.025, 0.012, '#2a2a2a', x, 0.3 + h, zc);
          Gf.box(0.032, 0.055, 0.032, '#ffb43a', x, 0.3 + h + 0.018, zc); Gf.box(0.018, 0.03, 0.018, '#fff2b0', x, 0.3 + h + 0.03, zc);
        }
        T.vela = true; P.velas.push({ x: T.x, z: zc, T });
      }
      const mv = Gv.malha(api.MAT); guardar(mv.geometry); grupo.add(mv);
      const matF = guardar(new THREE.MeshBasicMaterial({ vertexColors: true }));
      const mf = Gf.malha(matF); guardar(mf.geometry); grupo.add(mf); P.flamas = mf; P.matF = matF;
    }

    // ---------------------------------------------------------------- AS FLORES deixadas nos túmulos (ficam DIAS_FLOR dias)
    function malhaFlor(cor) {                                               // um buquezinho: os cabos verdes amarrados e as flores
      const G = new api.Geo();
      for (const [dx, dz] of [[0, 0], [0.035, 0.02], [-0.03, 0.025], [0.01, -0.035]]) { G.box(0.012, 0.3, 0.012, '#3f8a3a', dx, 0.1, dz); G.box(0.06, 0.05, 0.06, cor, dx, 0.4, dz); G.box(0.025, 0.02, 0.025, '#f2d040', dx, 0.45, dz); }
      G.box(0.05, 0.03, 0.05, '#f4f4ec', 0, 0.2, 0);                         // a fitinha
      const m = G.malha(api.MAT); guardar(m.geometry); m.position.y = -0.1; const g = new THREE.Group(); g.add(m); return g;
    }
    // deitada no pé da tampa (ou do monte da cova), as flores para a cabeceira: perto de quem agacha (os cabos a 0,58 m do meio,
    //   as flores a 0,21 m), longe das velas (na cabeceira) e ao lado do vaso (que fica a 0,26 m do meio, para um lado). No jazigo ninguém deixa flor.
    function lugarFlor(T) {
      if (T.tipo === 'cova') return { x: T.x - 0.1, y: 0.14, z: T.z - T.cab * 0.55 };
      return { x: T.x - 0.08, y: 0.3, z: T.z - T.cab * 0.58 };
    }
    function mostrarFlor(F) {
      const T = TUMULOS[F.g]; if (!T || P.flores.has(F)) return;
      const g = malhaFlor(F.cor), L = lugarFlor(T);
      g.position.set(L.x, L.y + 0.068, L.z); g.rotation.order = 'YXZ'; g.rotation.y = (F.giro || 0) + (T.cab > 0 ? Math.PI : 0); g.rotation.x = -Math.PI / 2;   // deitada: as flores para a cabeceira (o buquê tem 6,5 cm de cada lado do eixo)
      P.grupo.add(g); P.flores.set(F, g);
    }
    function atualizarFlores() {
      const d = S().dados, C = dadosC(), dia = d.dia || 1;
      C.flores = C.flores.filter((F) => dia - F.dia < DIAS_FLOR);
      for (const [F, g] of P.flores) if (!C.flores.includes(F)) { if (g.parent) g.parent.remove(g); P.flores.delete(F); }
      for (const F of C.flores) mostrarFlor(F);
    }

    // ---------------------------------------------------------------- AS VISITAS
    function casasPerto() { return (S().casas || []).filter((c) => !c.especial && !c.marca); }
    function planejar(dia) {
      const L = [], casas = casasPerto(), base = (dia - 1) * 24, n = 6 + Math.floor(Math.random() * 4) + (api.diaSemana && api.diaSemana() === 6 ? 3 : 0);
      for (let i = 0; i < n; i++) {
        const u = Math.random(), acao = u < 0.4 ? 'flor' : u < 0.62 ? 'florChora' : u < 0.82 ? 'chora' : 'reza';
        L.push({ tChega: base + rnd(H_ABRE, H_ULTIMA), dur: rnd(0.22, 0.42), acao, fem: Math.random() < 0.6, casa: casas.length && Math.random() < 0.7 ? pk(casas) : null, cor: pk(['#d0383a', '#f4f4ec', '#f2c230', '#c85aa0', '#e8742a']), estado: 'plano', A: null, T: null, tV: null });
      }
      L.sort((a, b) => a.tChega - b.tChega);
      const fim = []; for (const V of L) { const juntos = fim.filter((W) => W.tChega + W.dur + 0.3 > V.tChega).length; if (juntos < MAX_JUNTOS) fim.push(V); }
      return fim;
    }
    // (7.6.15) RESERVADO: o túmulo da Cida, a esposa do seu Valdemar (valdemar.js): as visitas não usam ele nem os vizinhos de fileira
    // (7.6.16) e o 46: o Seu Ângelo, o pai da Carla (carla.js)
    const RESERVADOS = new Set([7, 46]);
    function tumuloLivre(flor) {
      const usados = new Set((P.plano || []).filter((V) => V.T && V.estado !== 'foi' && V.estado !== 'plano').map((V) => V.T.i));
      for (const i of RESERVADOS) usados.add(i);
      const L = TUMULOS.filter((T) => !usados.has(T.i) && !(flor && T.tipo === 'jazigo') && ![...usados].some((i) => Math.abs(TUMULOS[i].x - T.x) < 2.5 && TUMULOS[i].f === T.f && TUMULOS[i].cab === T.cab));
      return L.length ? pk(L) : null;
    }
    const rede = (x0, z0, x1, z1) => { let r = null; try { r = api.rotaGente(x0, z0, x1, z1); } catch (e) { r = null; } return (r || []).map((p) => ({ x: p.x, z: p.z })); };
    function origemDe(casa) {
      if (casa) { const dx = casa.sx - casa.x, dz = casa.sz - casa.z, d = Math.hypot(dx, dz) || 1; return { x: casa.x + dx / d * 0.35, z: casa.z + dz / d * 0.35, sx: casa.sx, sz: casa.sz, casa }; }
      let E = null; try { E = api.pontaPara(RUA.x, RUA.z); } catch (e) { E = null; } return E ? { x: E.x, z: E.z, sx: E.x, sz: E.z } : null;
    }
    function horasDeViagem(pts, x0, z0) {
      if (!pts.length) return 0; let L = Math.hypot(pts[0].x - x0, pts[0].z - z0);
      for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
      return L / 1.2 * (api.H_POR_S || 0.02) * 1.25;
    }
    function rotaIda(V) { const o = V.o; return (o ? [{ x: o.sx, z: o.sz }].concat(rede(o.sx, o.sz, RUA.x, RUA.z)) : []).concat([RUA, FORA], caminhoDentro(V.T).map((p) => ({ x: p.x, z: p.z }))); }
    function rotaVolta(V) {
      const dentro = caminhoDentro(V.T).map((p) => ({ x: p.x, z: p.z })).reverse(); dentro.shift();
      const o = V.o, r = dentro.concat([FORA, RUA]);
      if (o) { r.push(...rede(RUA.x, RUA.z, o.sx, o.sz), { x: o.sx, z: o.sz }); if (o.casa) r.push({ x: o.x, z: o.z }); }
      return r;
    }
    function descartar(A) { const s = S(); if (s && (s.npcs.includes(A) || (s.fora && s.fora.npcs && s.fora.npcs.includes(A)))) api.descartarPessoa(A); }
    function criarVisita(V, noLugar) {
      const s = S(); V.T = tumuloLivre(V.acao === 'flor' || V.acao === 'florChora'); if (!V.T) { V.estado = 'foi'; return; }
      const A = api.criarPessoa(s.f2, Math.random, V.fem, false); s.npcs.push(A); A.tipo = 'cemiterio'; A.vel = rnd(1.0, 1.25);
      A.cm = { V, rota: null, vel: A.vel, fase: null, t: 0 }; V.A = A; V.o = origemDe(V.casa);
      if (V.acao === 'flor' || V.acao === 'florChora') darFlor(A, V);
      if (noLugar || !V.o) { chegou(V); return; }
      A.x = V.o.x; A.z = V.o.z; A.y = api.altura(A.x, A.z);
      A.cm.rota = rotaIda(V); V.ida = A.cm.rota.slice(); A.cm.chegou = () => chegou(V); V.estado = 'vindo';
      if (V.o.casa) { A.cm.porta = V.o.casa; try { api.portaCasa(V.o.casa, 1.6); } catch (e) { /* sem porta */ } }
      if (A.cm.rota.length) A.yaw = A.yawAlvo = yawPara(A.cm.rota[0].x - A.x, A.cm.rota[0].z - A.z);
    }
    function chegou(V) {
      const A = V.A, T = V.T; if (!A) return;
      A.x = T.fica.x; A.z = T.fica.z; A.y = api.altura(A.x, A.z); A.yaw = A.yawAlvo = T.yaw; A.andando = false; A.correndo = false; A.cm.rota = null;
      V.estado = 'la'; V.tFim = Math.max(tAbs(), V.tChega) + V.dur;
      A.cm.fase = V.acao === 'flor' || V.acao === 'florChora' ? 'abaixa' : V.acao; A.cm.t = 0;
      A.poseFn = poseVisita;
    }
    // quem estava no túmulo volta pelo caminho de dentro; quem ainda vinha volta pelos pontos por onde já passou (nada de cortar
    //   por cima dos túmulos)
    function irEmbora(V, correndo) {
      const A = V.A; if (!A) { V.estado = 'foi'; return; }
      const estava = V.estado; soltarPose(A); tirarFlorMao(A); V.estado = 'indo';
      if (distJog(A.x, A.z) > LONGE) { descartar(A); V.A = null; V.estado = 'foi'; return; }
      A.cm.vel = correndo ? 2.6 : A.vel;
      if (estava === 'vindo' && V.ida && A.cm.rota) { const passou = V.ida.slice(0, V.ida.length - A.cm.rota.length).reverse(); if (V.o) passou.push({ x: V.o.x, z: V.o.z }); A.cm.rota = passou.length ? passou : [{ x: A.x + 0.01, z: A.z }]; }
      else A.cm.rota = rotaVolta(V);
      if (V.o && V.o.casa) A.cm.porta = V.o.casa;
      A.cm.chegou = () => { descartar(A); V.A = null; V.estado = 'foi'; };
    }
    // a flor na mão (a direita, o cotovelo um pouco dobrado para ela aparecer; os cabos no punho, as flores para fora dos dedos)
    function darFlor(A, V) {
      const b = A.m.bracoD; usarCotovelo(b, 0, 1.25);
      const g = malhaFlor(V.cor); g.rotation.z = -Math.PI / 2; g.position.set(-0.06, -0.27, 0); b.cotovelo.add(g); A.cm.florMao = g;   // os cabos no punho, as flores para cima
      A.poseFn = poseCarrega;
    }
    function tirarFlorMao(A) { const g = A.cm && A.cm.florMao; if (g && g.parent) g.parent.remove(g); if (A.cm) A.cm.florMao = null; }
    function deixarFlor(V) {
      const A = V.A; tirarFlorMao(A);
      const F = { g: V.T.i, dia: S().dados.dia || 1, cor: V.cor, giro: rnd(-0.25, 0.25) }; dadosC().flores.push(F); mostrarFlor(F);
    }
    // ---- as poses (por cima do poseAtor da cidade)
    function poseCarrega(A, m) { m.bracoD.rotation.z = 0.12; m.bracoD.rotation.x = 0.08; usarCotovelo(m.bracoD, 0, 1.25); }   // o braço da flor não balança: o antebraço para a frente
    function soltarPose(A) {
      A.poseFn = null; const m = A.m; if (!m) return;
      if (m.corpo) { m.corpo.rotation.x = 0; m.corpo.rotation.z = 0; if (A.cm && A.cm.y0 != null) m.corpo.position.y = A.cm.y0; }
      usarCotovelo(m.bracoE, 0, 0); usarCotovelo(m.bracoD, 0, 0); usarCabeca(m, 0); usarJoelhos(m, 0, 0);
      m.bracoE.rotation.x = 0; m.bracoD.rotation.x = 0;
    }
    // (a pose só desenha: quem troca de fase e deixa a flor é o fasesVisita, no tick, porque a cidade não chama a pose de quem
    //   está fora da câmera)
    function fasesVisita(V, dt) {
      const R = V.A.cm; R.t = (R.t || 0) + dt;
      if (R.fase !== 'abaixa') return;
      if (R.t > 1.0 && R.florMao) deixarFlor(V);
      if (R.t > 1.8) { R.fase = V.acao === 'florChora' ? 'chora' : 'reza'; R.t = 0; const m = V.A.m; if (m && m.corpo) { m.corpo.rotation.z = 0; if (R.y0 != null) m.corpo.position.y = R.y0; } if (m) { usarJoelhos(m, 0, 0); m.pernaE.rotation.z = m.pernaD.rotation.z = 0; usarCotovelo(m.bracoE, 0, 0); } }
    }
    function poseVisita(A, m) {
      const R = A.cm, t = (R.t || 0);
      if (R.fase === 'abaixa') {                                           // agacha e deixa a flor na tampa (1,8 s)
        // a conta do agachamento: coxa (0,28 m) a th rad para a frente, canela+pé (0,435 m) a ph para trás, o pé embaixo do quadril
        const k = Math.min(1, t / 0.7) * (t < 1.4 ? 1 : Math.max(0, 1 - (t - 1.4) / 0.4)), th = 1.0 * k, ph = Math.asin(Math.min(0.95, 0.28 * Math.sin(th) / 0.435));
        const desce = 0.715 - (0.28 * Math.cos(th) + 0.435 * Math.cos(ph));
        if (R.y0 == null) R.y0 = m.corpo.position.y;
        m.corpo.position.y = R.y0 - desce;
        m.pernaE.rotation.z = m.pernaD.rotation.z = th; usarJoelhos(m, -(th + ph), -(th + ph));
        usarCabeca(m, -0.3 * k);
        m.bracoD.rotation.z = 0.2 + 0.85 * k; m.bracoD.rotation.x = 0.1 * k; usarCotovelo(m.bracoD, 0, 0.25 * k);
        m.bracoE.rotation.z = 0.35 * k; usarCotovelo(m.bracoE, 0, 0.6 * k);   // a outra mão no joelho
        return;
      }
      if (R.fase === 'reza') {                                             // as mãos juntas na frente do peito, a cabeça baixa
        for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.42; b.rotation.x = s * 0.42; usarCotovelo(b, 0, 1.45); }
        usarCabeca(m, -0.38); return;
      }
      if (R.fase === 'chora') {                                            // as mãos no rosto e os ombros soluçando
        const sol = Math.max(0, Math.sin(t * 7.5)) * (0.6 + 0.4 * Math.sin(t * 1.3));
        for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.95 + sol * 0.04; b.rotation.x = s * 0.2; usarCotovelo(b, 0, 1.65); }
        usarCabeca(m, -0.42 - sol * 0.05); m.corpo.rotation.z = -0.05 - sol * 0.03;
      }
    }

    // ---------------------------------------------------------------- todo quadro
    function velasAcesas() { const d = S().dados; return dadosC().apagou !== (d.dia || 1); }
    function tickLuz(dt) {
      const s = S(), L = P.luz; if (!L) return;
      const on = s.luzes ? s.luzes.matP.opacity / 0.95 : 0;
      L.matP.opacity = on * 0.85; L.matH.opacity = on * 0.85; for (const p of L.poolsL) p.visible = on > 0.01; for (const h of L.halosL) h.visible = on > 0.01;
      // as velas: apagam com a chuva (e só acendem no dia seguinte)
      const C = s.clima, d = s.dados, cc = dadosC();
      if (C && C.chuva > 0.15 && cc.apagou !== (d.dia || 1)) cc.apagou = d.dia || 1;
      const acesa = velasAcesas(); P.flamas.visible = acesa;
      if (acesa) { const f = 0.85 + 0.15 * Math.sin(performance.now() / 90) * Math.sin(performance.now() / 53); P.matF.color.setRGB(f, f, f); }
      const noite = Math.max(0, Math.min(1, (on - 0.05) / 0.6)), v = acesa ? noite : 0, fl = 0.9 + 0.1 * Math.sin(performance.now() / 70);
      L.matPV.opacity = v * 0.9 * fl; L.matHV.opacity = v * 0.95 * fl;
      for (const p of L.poolsV) p.visible = v > 0.01; for (const h of L.halosV) h.visible = v > 0.01;
    }
    function tick(dt) {
      const s = S(); if (!s || !s.dados || !s.jog) return;
      const dentro = !!s.dentro;
      if (!P.grupo) { if (dentro) return; montar(); atualizarFlores(); }   // monta com a cidade à vista (as listas de colisão são as da rua)
      tickLuz(dt);
      const abs = tAbs(), pulo = P.absAnt != null && Math.abs(abs - P.absAnt) > 0.3; P.absAnt = abs;
      const voltou = P.estavaDentro && !dentro; P.estavaDentro = dentro;
      if (dentro) return;
      const dia = s.dados.dia || 1;
      if (P.diaPlano !== dia) { P.diaPlano = dia; atualizarFlores(); const velho = P.plano || []; for (const V of velho) if (V.A && V.estado !== 'indo') irEmbora(V); P.velhos = velho.filter((V) => V.A); P.plano = planejar(dia); }
      const snap = P.primeiro || pulo || voltou; P.primeiro = false;
      const chove = s.clima && s.clima.chuva > 0.3, cx = (X0 + X1) / 2, longe = distJog(cx, ZM) > LONGE;
      for (const V of P.plano) {
        if (V.estado === 'plano') {
          if (chove || abs > V.tChega + V.dur) { if (abs > V.tChega - 3) V.estado = 'foi'; continue; }
          if (V.tV == null && abs >= V.tChega - 2) { const o = origemDe(V.casa); V.tV = o ? horasDeViagem(rede(o.sx, o.sz, RUA.x, RUA.z), o.x, o.z) + 0.02 : 0; }
          if (V.tV != null && abs >= V.tChega - V.tV) criarVisita(V, abs >= V.tChega && (snap || longe));
          continue;
        }
        if (!V.A) continue;
        const A = V.A;
        if (V.estado === 'la') {
          fasesVisita(V, dt);
          if (chove) irEmbora(V, true);
          else if (abs >= V.tFim && A.cm.fase !== 'abaixa') irEmbora(V, false);
          else if (snap && abs >= V.tFim) irEmbora(V, false);
        } else if (V.estado === 'vindo') {
          if (chove) irEmbora(V, true);
          else if (snap && abs >= V.tChega && distJog(A.x, A.z) > 25) chegou(V);
        } else if (V.estado === 'indo' && snap && distJog(A.x, A.z) > 25) { descartar(A); V.A = null; V.estado = 'foi'; }
      }
      if (P.velhos) P.velhos = P.velhos.filter((V) => V.A);
    }
    // quem tem A.tipo === 'cemiterio' (chamado pelo tickPessoas)
    function tickAtor(A, dt) {
      const R = A.cm; if (!R) { A.andando = false; return; }
      if (R.rota) {
        if (R.porta && Math.hypot(A.x - R.porta.x, A.z - R.porta.z) < 2.2) { try { api.portaCasa(R.porta, 1.4); } catch (e) { /* sem porta */ } }
        if (api.seguir(A, R.rota, R.vel, dt)) { R.rota = null; A.andando = false; A.correndo = false; const f = R.chegou; R.chegou = null; if (f) f(); }
        return;
      }
      A.andando = false; A.correndo = false;
      const V = R.V; if (V && V.estado === 'la' && V.T) { A.x = V.T.fica.x; A.z = V.T.fica.z; A.yawAlvo = V.T.yaw; }
    }
    function limpar() {
      for (const V of (P.plano || []).concat(P.velhos || [])) if (V.A) { try { descartar(V.A); } catch (e) { /* nada */ } V.A = null; }
      const s = S(); if (s && P.colRef) for (const b of P.col) { const i = P.colRef.indexOf(b); if (i >= 0) P.colRef.splice(i, 1); }
      for (const t of P.tex) try { t.dispose(); } catch (e) { /* nada */ }
      P.tex = []; P.flores.clear(); P.grupo = null; P.plano = null;
    }
    if (typeof window !== 'undefined') window.__cemiterio = { P, TUMULOS, CAPELA, TRAVES, ALEIA, caminhoDentro, criarVisita, planejar, irEmbora };
    return { tick, tickAtor, limpar, _P: P, TUMULOS, caminhoDentro, DENTRO, FORA, RUA, RESERVADOS };   // (7.6.15) o valdemar.js anda até o túmulo da Cida pelos caminhos de dentro
  }

  window.FutebolJS.registrarFase({ id: 'cemiterio', nome: 'Cemitério da Saudade', nucleoMinimo: '7.6', iniciar: async () => {}, criar, dados: { TRAD } });
})();
