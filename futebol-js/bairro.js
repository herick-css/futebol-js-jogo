/* =====================================================================
   FUTEBOL JS · bairro.js · (8.5.2) O BAIRRO DA CIDADEZINHA (arquivo SEPARADO, como entorno.js)
   ---------------------------------------------------------------------
   Pedido do Herick: "tem muita casa repetida, igualzinha" e "os espaços novos estão sem muita informação". Aqui fica o lado de FORA:
     · OITO MODELOS DE CASA (casa): varanda com rede, sobrado com escada por fora, garagem em L, casa de tábua, geminada, vendinha na janela,
       casa em obra (vai ficando pronta com os meses do save) e casa antiga de platibanda. O lote e a porta são os mesmos de antes, então
       ninguém perde a casa nem o caminho. A casa de quem tem nome ganha uma marca da pessoa (ENFEITES).
     · DUAS RUAS DE TERRA (RUAS): a de cima (norte), para onde a fileira de trás passou a olhar, e a de baixo (sul). Entre as casas
       entraram quintais: varal, horta, galinheiro, churrasqueira, tanque, lenha, muro baixo.
     · CINCO LUGARES, montados pelo bairroLugares.js (a escola com a escolinha, a chácara dos bichos, a oficina com a pista e a mata do lago)
       e pelo bairroFestas.js (o terreiro, que muda com o mês). Por dentro, cada um é do bairroInt.js.
   Quem mora e trabalha neles (a rotina, as falas, a amizade) ainda não está aqui: é a próxima etapa.
   DESEMPENHO: cada casa e cada prédio é uma malha (some inteiro na frente da câmera); o resto parado vai numa peça só, que a cidade.js
     reparte em setores. As árvores novas são instâncias (poucos desenhos para a mata toda) e a copa que tapa o jogador fica transparente.
   O cidade.js usa: RUAS, PORTAS, PORTAS_ANIM, NOMES, HORAS e rede() antes de montar · criar(api) · casa(o) · montar(g) · altura(x, z) ·
     semGrama(x, z) · alvos(v) · tick(dt, hora) · depois(dt) · tudo(v) · marcos() · aberto(nome) · desenharFaixas(g, X, Z) · limpar(). Não salva nada.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, XO = -58.4, XL = 57, ZN = -58.4, ZS = 65.2, BORDA_Z = 93.2;
  const Rt = (x0, x1, z0, z1) => ({ x0, x1, z0, z1 });
  const RUAS = [Rt(-118, 54.6, -60.2, -56.6), Rt(-34.4, 54.6, 63.4, 67.0)];

  // ================================================================ ONDE FICA CADA COISA (em metros; o norte é −z)
  const ESC = { r: Rt(-34, -6, -82, -71), patio: Rt(-36, -4, -71, -61.8), parque: Rt(-52, -37.2, -84, -63.4), horta: Rt(-34, -6, -90.6, -84), campo: Rt(10, 46, -88, -66), cerca: Rt(3.4, 50, -90.4, -63.6), deposito: Rt(4.4, 8.4, -70.6, -66.4) };
  const CHA = { r: Rt(-83, -69, -76, -67), estabulo: Rt(-104, -93, -89.6, -82), pasto: Rt(-118.6, -90, -82, -64), galinha: Rt(-83.5, -69, -90.4, -79.4), canil: Rt(-89.4, -85.4, -89.6, -84) };
  const FES = { r: Rt(27, 45, 80, 90), chao: Rt(-27, 24.6, 68.6, 91), cx: -1, cz: 80 };
  const OFI = { r: Rt(64, 78, 79.5, 89.5), patio: Rt(62.6, 79.6, 70, 79.5), pista: Rt(82.5, 119.4, 69.6, 91) };
  const MATA = { cabana: Rt(-76, -67, 79, 86), mirante: { x0: -119.6, x1: -115, z0: 83.6, z1: 88.4, y: 2.2, ex: -110.6, ez0: 85.2, ez1: 86.8 }, campinho: Rt(-104, -90, 76.4, 84.6) };
  const TRILHA = [[-112.4, 40.4], [-114, 50], [-110.4, 60], [-114, 70], [-110.4, 79], [-109, 86], [-98, 88.6], [-86, 88.4], [-78, 88.6], [-63, 88.8], [-53.5, 84.6], [-43, 82.2], [-34, 79], [-27, 78.4]];
  const PLANTA = { ESC, CHA, FES, OFI, MATA, TRILHA };

  const NOMES = {
    escola: X('Escola', 'School', 'Escuela', 'Scuola', 'École'), veterinaria: X('Veterinária', 'Vet clinic', 'Veterinaria', 'Veterinario', 'Vétérinaire'),
    barracao: X('Barracão da festa', 'Party hall', 'Galpón de fiestas', 'Capannone delle feste', 'Salle des fêtes'), oficina: X('Oficina do Firmino', 'Firmino’s garage', 'Taller de Firmino', 'Officina di Firmino', 'Garage de Firmino'),
    cabana: X('Cabana do barqueiro', 'Boatman’s cabin', 'Cabaña del barquero', 'Capanna del barcaiolo', 'Cabane du batelier'),
  };
  // os dias da semana (0 = segunda), a hora que abre, a que fecha e o aviso da porta fechada
  const HORAS = {
    escola: { dias: [0, 1, 2, 3, 4], abre: 7, fecha: 18, txt: X('Escola fechada. Abre de segunda a sexta, das 7h às 18h.', 'School closed. Open Monday to Friday, 7 AM to 6 PM.', 'Escuela cerrada. Abre de lunes a viernes, de 7 a 18 h.', 'Scuola chiusa. Apre dal lunedì al venerdì, dalle 7 alle 18.', 'École fermée. Ouverte du lundi au vendredi, de 7 h à 18 h.') },
    veterinaria: { dias: [0, 1, 2, 3, 4, 5], abre: 8, fecha: 18, txt: X('Veterinária fechada. Abre de segunda a sábado, das 8h às 18h.', 'Vet clinic closed. Open Monday to Saturday, 8 AM to 6 PM.', 'Veterinaria cerrada. Abre de lunes a sábado, de 8 a 18 h.', 'Veterinario chiuso. Apre dal lunedì al sabato, dalle 8 alle 18.', 'Vétérinaire fermé. Ouvert du lundi au samedi, de 8 h à 18 h.') },
    barracao: { dias: [0, 1, 2, 3, 4, 5, 6], abre: 9, fecha: 23, txt: X('Barracão fechado. Abre todo dia, das 9h às 23h.', 'Party hall closed. Open every day, 9 AM to 11 PM.', 'Galpón cerrado. Abre todos los días, de 9 a 23 h.', 'Capannone chiuso. Apre ogni giorno, dalle 9 alle 23.', 'Salle fermée. Ouverte tous les jours, de 9 h à 23 h.') },
    oficina: { dias: [0, 1, 2, 3, 4, 5], abre: 8, fecha: 18, txt: X('Oficina fechada. Abre de segunda a sábado, das 8h às 18h.', 'Garage closed. Open Monday to Saturday, 8 AM to 6 PM.', 'Taller cerrado. Abre de lunes a sábado, de 8 a 18 h.', 'Officina chiusa. Apre dal lunedì al sabato, dalle 8 alle 18.', 'Garage fermé. Ouvert du lundi au samedi, de 8 h à 18 h.') },
    cabana: { dias: [0, 1, 2, 3, 4, 5, 6], abre: 6, fecha: 20, txt: X('Cabana fechada. O barqueiro recebe das 6h às 20h.', 'Cabin closed. The boatman receives visitors from 6 AM to 8 PM.', 'Cabaña cerrada. El barquero recibe de 6 a 20 h.', 'Capanna chiusa. Il barcaiolo riceve dalle 6 alle 20.', 'Cabane fermée. Le batelier reçoit de 6 h à 20 h.') },
  };
  const PORTAS = [
    { nome: 'escola', x: -20, z: ESC.r.z1 + 0.6, sai: SUL }, { nome: 'veterinaria', x: -76, z: CHA.r.z1 + 0.6, sai: SUL }, { nome: 'barracao', x: 36, z: FES.r.z0 - 0.6, sai: NORTE },
    { nome: 'oficina', x: 67.6, z: OFI.r.z0 - 0.6, sai: NORTE }, { nome: 'cabana', x: -71.5, z: MATA.cabana.z0 - 0.6, sai: NORTE },
  ];
  const PORTAS_ANIM = {
    escola: { w: 2.4, h: 2.5, cor: '#5d9fc4', tipo: 'dupla', zf: ESC.r.z1, s: 1 }, veterinaria: { w: 1.5, h: 2.3, cor: '#3f8a6a', tipo: 'gira', zf: CHA.r.z1, s: 1 }, barracao: { w: 2.6, h: 2.6, cor: '#8a4a2a', tipo: 'dupla', zf: FES.r.z0, s: -1 },
    oficina: { w: 1.4, h: 2.3, cor: '#2f4f7a', tipo: 'gira', zf: OFI.r.z0, s: -1 }, cabana: { w: 1.1, h: 2.1, cor: '#5b3a22', tipo: 'gira', zf: MATA.cabana.z0, s: -1 },
  };
  // os caminhos de quem anda a pé (linha: cidade.js, montarRede). perto(x, z): o ponto da trilha do lago mais perto
  function rede(linha, perto) {
    linha([[-116, ZN], [-76, ZN], [XO, ZN], [-20, ZN], [28, ZN], [XL, ZN]]); linha([[-20, ZN], [-20, ESC.r.z1 + 1.4]]); linha([[-76, ZN], [-76, CHA.r.z1 + 1.4]]);
    linha([[XL, ZS], [36, ZS], [2, ZS], [-33, ZS], perto(-34, 62)]); linha([[2, ZS], [2, 69.75]]); linha([[36, ZS], [36, FES.r.z0 - 1.4]]); linha([[XL, 72], [67.6, 74], [67.6, OFI.r.z0 - 1.4]]);
    /* pela beirada do terreiro: a festa muda e o meio fica com ela */ linha([[-112.4, 38.2]].concat(TRILHA).concat([[-26, 78], [-26, 69.75], [2, 69.75]])); linha([[-53.5, 84.6], perto(-56, 74)]); linha([[-71.5, 77.4], perto(-71.5, 73)]);
  }

  // o modelo de cada casa, na ordem em que a cidade.js monta (V varanda, S sobrado, G garagem, T tábua, D geminada, M vendinha, O obra, A antiga)
  const MODELOS = 'SAGT TDMVS GA VODA ATSG MVT GVT DO GVSDSGA AOVTMV DST V A'.replace(/ /g, '');
  const DE_QUEM = { joao: 'V', alves: 'A', cadu: 'T', toninho: 'G', avoJulia: 'V', fernanda: 'S', diego: 'G', valdemar: 'A', carla: 'A', rosa: 'V', irmaos: 'V', breno: 'G', quiteria: 'V', odete: 'A', ziza: 'T', firmino: 'G' };

  function criar(api, Lugares, Festas) {
    const { S, Geo, MAT, guardar, texCanvas, granular, semente, texLetreiro, janela, porta, naFace, telhado, toldo, caixaDagua, escurece, addMalha, bloquear, oclusor, assento, TONS_GRAMA, TONS_TERRA, OX } = api;
    const rnd = semente(8500), pk = (l) => l[Math.floor(rnd() * l.length)], clampB = (v, a, b) => (v < a ? a : v > b ? b : v);
    const M = { lotes: [], placas: [], arv: [], E: new Geo(), LG: new Geo(), semGrama: [], mata: null, faixaImg: null, grupoPlaca: null, casasEsp: {} };
    const col = (x0, x1, z0, z1) => { const b = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1) }; S.col.push(b); return b; };
    function juntar(D, G, x, z, giro, y) {                                 // copia uma peça montada na origem para o lugar dela, girada
      const c = Math.cos(giro || 0), sn = Math.sin(giro || 0), h = y || 0;
      for (let k = 0; k < G.p.length; k += 3) { const px = G.p[k], pz = G.p[k + 2], nx = G.n[k], nz = G.n[k + 2]; D.p.push(x + px * c + pz * sn, G.p[k + 1] + h, z - px * sn + pz * c); D.n.push(nx * c + nz * sn, G.n[k + 1], -nx * sn + nz * c); }
      for (const v of G.c) D.c.push(v);
    }
    function sub(G, x, z, giro, fn, y) { const q = new Geo(); q.vid = G.vid ? new Geo() : null; fn(q); juntar(G, q, x, z, giro, y); if (G.vid) juntar(G.vid, q.vid, x, z, giro, y); }
    const com = (G, gt, fn) => { const a = G.gt; G.gt = gt; fn(); G.gt = a; };
    // cilindro em pé (n lados) de y0 a y1, com raio diferente em cima se pedir
    function cil(G, x, z, r, y0, y1, cor, n, r2, topo) {
      n = n || 8; if (r2 == null) r2 = r; const p = (i, q) => { const a = (i + 0.5) / n * 6.28318; return [x + Math.cos(a) * q, z + Math.sin(a) * q]; };
      for (let i = 0; i < n; i++) { const a = p(i, r), b = p(i + 1, r), c = p(i + 1, r2), d = p(i, r2), f = [(a[0] + b[0]) / 2 - x, (r - r2) * 0.5, (a[1] + b[1]) / 2 - z]; if (r2 > 0.001) { G.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], cor, f); G.tri([x, y1, z], [d[0], y1, d[1]], [c[0], y1, c[1]], topo || cor, [0, 1, 0]); } else G.tri([a[0], y0, a[1]], [b[0], y0, b[1]], [x, y1, z], cor, f); }
    }
    // uma barra fina entre dois pontos quaisquer (corda, cabo, corrimão, escora): duas faces de cada lado
    function fio(G, a, b, e, cor) {
      const lado = (dx, dz) => { for (const s of [1, -1]) G.quad([a[0] + dx * s, a[1], a[2] + dz * s], [b[0] + dx * s, b[1], b[2] + dz * s], [b[0] + dx * s, b[1] + e, b[2] + dz * s], [a[0] + dx * s, a[1] + e, a[2] + dz * s], cor, [dx * s, 0, dz * s]); }, h = e > 0.07 ? e / 2 : 0.004;
      const dx = Math.abs(a[0] - b[0]), dz = Math.abs(a[2] - b[2]), dy = Math.abs(a[1] - b[1]); if (dy > (dx + dz) * 1.2) { const w = e / 2; for (const [ux, uz] of [[1, 0], [0, 1]]) for (const s of [1, -1]) G.quad([a[0] + ux * w * s - uz * w, a[1], a[2] + uz * w * s - ux * w], [a[0] + ux * w * s + uz * w, a[1], a[2] + uz * w * s + ux * w], [b[0] + ux * w * s + uz * w, b[1], b[2] + uz * w * s + ux * w], [b[0] + ux * w * s - uz * w, b[1], b[2] + uz * w * s - ux * w], cor, [ux * s, 0, uz * s]); return; }   // quase em pé: uma vareta de quatro lados
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = -(b[2] - a[2]) / l * h, nz = (b[0] - a[0]) / l * h; lado(nx, nz); if (e > 0.05) for (const s of [1, 0]) G.quad([a[0] - nx, a[1] + e * s, a[2] - nz], [a[0] + nx, a[1] + e * s, a[2] + nz], [b[0] + nx, b[1] + e * s, b[2] + nz], [b[0] - nx, b[1] + e * s, b[2] - nz], cor, [0, s ? 1 : -1, 0]);
    }

    // ================================================================ UM PRÉDIO (como o edificio da cidade.js, mas cada um desenha o próprio corpo)
    //   o = { r, frente (1 olha para o sul, −1 para o norte), topo, cor, fn(G, w, d), placas: [{ txt, fundo, cor, w, h, u, y, z }], ext: [[u0, u1, z0, z1]] (colisões a mais, no desenho do prédio), vao: true (sem o bloqueio do corpo) }
    function predio(o) {
      const r = o.r, w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2, s = o.frente < 0 ? -1 : 1, G = new Geo(); G.vid = new Geo(); o.fn(G, w, d);
      const mesh = addMalha(G, cx, cz, s < 0 ? Math.PI : 0), mats = [];
      if (G.vid.p.length) juntar(S.vidros || (S.vidros = new Geo()), G.vid, cx, cz, s < 0 ? Math.PI : 0);
      for (const L of o.placas || []) {
        const mf = matPlaca(L.txt, L.fundo, L.cor, L.w, L.h), p = new THREE.Mesh(guardar(caixaPlaca(L.w, L.h, 0.1, false)), mf); p.position.set(L.u || 0, L.y, L.z); mesh.add(p); mats.push(mf); M.placas.push({ m: p, x: cx, z: cz });
      }
      const ext = (o.ext || []).map((e) => col(cx + s * e[0], cx + s * e[1], cz + s * e[2], cz + s * e[3]));
      if (o.vao) oclusor({ x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1, y0: 0, y1: o.topo }, mesh, mats); else oclusor(bloquear(r.x0, r.x1, r.z0, r.z1, o.topo), mesh, mats);
      S.planta.push({ r, cor: o.cor }); return { mesh, ext, cx, cz, s };
    }
    // a placa é UM desenho só: as laterais (e o verso de quem só tem frente) usam a cor da moldura, um ponto da própria textura
    function matPlaca(txt, fundo, cor, w, h) { const tex = guardar(texLetreiro(txt, fundo, cor, w, h)), m = guardar(new THREE.MeshLambertMaterial({ map: tex, emissive: 0x000000, emissiveMap: tex })); (S.letreiros || (S.letreiros = [])).push(m); return m; }
    function caixaPlaca(w, h, e, dupla) { const g = new THREE.BoxGeometry(w, h, e), uv = g.attributes.uv; for (let i = 0; i < 24; i++) { const f = i >> 2; if (f === 4 || (dupla && f === 5)) continue; uv.setXY(i, 0.012, 0.03); } g.clearGroups(); return g; }
    // a placa solta num poste (rua, trilha, festa): lida dos dois lados
    function placaSolta(txt, fundo, cor, w, h, x, y, z, ry, esp) {   // (8.18.0) esp: a espessura (uma placa mais grossa que o poste esconde o poste, que antes cortava o nome no meio)
      const mf = matPlaca(txt, fundo, cor, w, h), p = new THREE.Mesh(caixaPlaca(w, h, esp || 0.08, true), mf); p.position.set(x, y, z); p.rotation.y = ry || 0; (M.grupoPlaca || S.grupo).add(p); if (M.grupoPlaca) M.placasFesta.push(p); else M.placas.push({ m: p, x, z }); return p;
    }

    // ================================================================ OS OITO MODELOS DE CASA
    //   c: cor, m(u) espelha (a porta fica sempre em m(1,84)), L = o lado da porta (−1 | 1), uP, telha (null = laje), corP (a porta), pin (o detalhe), abre (porta que anima), ext
    const BRANCO = '#f4f2ea';
    function corpo(G, u, z, w, d, h, cor, barrado, gt, base) { com(G, gt || 4, () => G.box(w, h, d, cor, u, 0, z, '#9a968c')); if (barrado) com(G, base || 4, () => G.box(w + 0.08, 0.7, d + 0.08, barrado, u, 0, z)); }
    function venezianas(G, w, d, f, u, y, jw, jh, cor) { com(G, 15, () => { for (const s of [-1, 1]) { naFace(G, w, d, f, u + s * (jw / 2 + 0.25), y - 0.04, 0.03, 0.34, jh + 0.08, 0.07, cor); for (let k = 0; k < 3; k++) naFace(G, w, d, f, u + s * (jw / 2 + 0.25), y + 0.12 + k * jh / 3, 0.07, 0.26, 0.05, 0.03, escurece(cor, 0.78)); } }); }
    function vaso(G, x, z, k, folha, flor) { G.box(0.34 * k, 0.3 * k, 0.34 * k, '#b0562e', x, 0, z); G.box(0.4 * k, 0.06 * k, 0.4 * k, '#c26a3c', x, 0.28 * k, z); com(G, 9, () => { G.box(0.42 * k, 0.34 * k, 0.42 * k, folha || '#4f8a3a', x, 0.32 * k, z); G.box(0.26 * k, 0.2 * k, 0.26 * k, '#6aa544', x + 0.05, 0.62 * k, z); }); if (flor) for (const [a, b] of [[-0.14, 0.1], [0.12, 0.14], [0.02, -0.12]]) G.box(0.11 * k, 0.1 * k, 0.11 * k, flor, x + a * k, 0.66 * k, z + b * k); }
    const portaFundos = (G, w, d, u) => com(G, 15, () => naFace(G, w, d, 'b', u, 0, 0.02, 0.9, 2.05, 0.08, '#6a4a30'));
    function fundosBase(G, w, d, c) { janela(G, w, d, 'r', 0, 1.0, 1.0, 1.0, c.pin); janela(G, w, d, 'l', 0, 1.0, 1.0, 1.0, c.pin); janela(G, w, d, 'b', 1.4, 1.0, 0.9, 0.9, c.pin); portaFundos(G, w, d, -1.5); }
    // um telheiro na frente (duas faces): de y1 na parede a y0 na ponta
    function telheiro(G, w, zf, y1, y0, fora, cor, por) { com(G, 3, () => G.quad([-w / 2, y0, zf + fora], [w / 2, y0, zf + fora], [w / 2, y1, zf], [-w / 2, y1, zf], cor, [0, 1, 0.3])); G.quad([-w / 2, y0 - 0.02, zf + fora], [w / 2, y0 - 0.02, zf + fora], [w / 2, y1 - 0.02, zf], [-w / 2, y1 - 0.02, zf], por || '#5b3a22', [0, -1, -0.3]); }
    const CASA = {
      V(G, w, d, c) {                                                      // VARANDA: telheiro na frente, mureta e a rede
        const { m } = c, zf = d / 2; corpo(G, 0, 0, w, d, 2.9, c.cor, escurece(c.cor, 0.7), 4, 26); porta(G, w, d, 'f', c.uP, 0.9, 2.1, c.corP, c.pin, c.abre); janela(G, w, d, 'f', m(-1.7), 1.0, 1.4, 1.05, c.pin); fundosBase(G, w, d, c); telhado(G, w, d, 2.9, 1.35, 0.4, c.telha || '#b5552e', 'x', c.cor);
        com(G, 21, () => G.box(w, 0.05, 1.45, '#b8ad98', 0, 0, zf + 0.73)); com(G, 15, () => { for (const u of [-w / 2 + 0.1, w / 2 - 0.1, m(-0.75)]) G.box(0.13, 2.36, 0.13, '#6b4a2b', u, 0, zf + 1.3); G.box(w + 0.1, 0.12, 0.12, '#5b3a22', 0, 2.3, zf + 1.3); }); telheiro(G, w + 0.3, zf, 2.84, 2.32, 1.6, c.telha || '#b5552e');
        com(G, 4, () => G.box(w / 2 - 0.85, 0.55, 0.12, escurece(c.cor, 0.9), m(-(w / 2 + 0.85) / 2), 0, zf + 1.3)); G.box(w / 2 - 0.8, 0.07, 0.2, c.pin, m(-(w / 2 + 0.85) / 2), 0.55, zf + 1.3); c.ext.push([m(-w / 2), m(-0.85), zf + 1.22, zf + 1.38]);
        com(G, 18, () => { const N = 7, u0 = m(-w / 2 + 0.25), u1 = m(-0.95), P = [], cz = zf + 0.68; for (let i = 0; i <= N; i++) { const k = i / N; P.push([u0 + (u1 - u0) * k, 1.62 - Math.sin(k * 3.14159) * 0.95, 0.08 + Math.sin(k * 3.14159) * 0.36]); }   // a rede: um pano curvo entre a parede e a coluna
          for (let i = 0; i < N; i++) { const a = P[i], b = P[i + 1]; for (const f of [1, -1]) { const y = f < 0 ? -0.012 : 0; G.quad([a[0], a[1] + y, cz - a[2]], [b[0], b[1] + y, cz - b[2]], [b[0], b[1] + y, cz + b[2]], [a[0], a[1] + y, cz + a[2]], i % 2 ? c.rede : '#f4efe2', [0, f, 0]); } } });
        vaso(G, m(w / 2 - 0.35), zf + 1.0, 0.8, null, c.flor);
      },
      S(G, w, d, c) {                                                      // SOBRADO: dois andares, sacada e a escada por fora
        const { m, L } = c, zf = d / 2, face = L > 0 ? 'l' : 'r', n = 11; corpo(G, 0, 0, w, d, 5.6, c.cor, escurece(c.cor, 0.68), 30, 26); G.box(w + 0.06, 0.2, d + 0.06, c.pin, 0, 2.72, 0);
        porta(G, w, d, 'f', c.uP, 0.9, 2.1, c.corP, c.pin, c.abre); janela(G, w, d, 'f', m(-1.6), 1.0, 1.5, 1.1, c.pin); janela(G, w, d, 'f', m(-1.6), 3.75, 1.3, 1.1, c.pin); naFace(G, w, d, 'f', m(1.5), 2.92, 0, 1.4, 2.05, 0.1, c.pin); com(G, 8, () => naFace(G, w, d, 'f', m(1.5), 2.92, 0, 1.2, 1.95, 0.14, '#4f6f86'));
        com(G, 21, () => G.box(2.5, 0.14, 1.0, '#c9c4b4', m(1.5), 2.76, zf + 0.5)); com(G, 10, () => { for (let i = 0; i <= 8; i++) G.box(0.04, 0.85, 0.04, '#3a3f46', m(1.5) - 1.2 + i * 0.3, 2.9, zf + 0.96); G.box(2.5, 0.06, 0.07, '#3a3f46', m(1.5), 3.74, zf + 0.96); for (const s of [-1, 1]) G.box(0.05, 0.06, 0.95, '#3a3f46', m(1.5) + s * 1.22, 3.74, zf + 0.5); });
        janela(G, w, d, L > 0 ? 'r' : 'l', 0, 1.0, 1.0, 1.0, c.pin); for (const f of ['r', 'l']) janela(G, w, d, f, 1.2, 3.8, 0.9, 1.0, c.pin); janela(G, w, d, 'b', 1.4, 1.0, 0.9, 0.9, c.pin); janela(G, w, d, 'b', -1.5, 3.8, 1.0, 1.0, c.pin); portaFundos(G, w, d, -1.5);
        const ux = m(-w / 2 - 0.46); com(G, 21, () => { for (let i = 0; i < n; i++) G.box(0.88, 0.2 + i * 0.252, 0.35, i % 2 ? '#b8b2a2' : '#aea898', ux, 0, zf - 0.35 - i * 0.34); G.box(0.88, 2.98, 0.98, '#b3ad9d', ux, 0, zf - 0.65 - n * 0.34); }); com(G, 15, () => naFace(G, w, d, face, zf - 0.65 - n * 0.34, 2.98, 0.02, 0.78, 1.95, 0.08, '#6a4a30'));
        com(G, 10, () => { fio(G, [ux + m(-0.42), 1.0, zf - 0.2], [ux + m(-0.42), 3.85, zf - 0.35 - n * 0.34], 0.06, '#3a3f46'); for (let i = 0; i < 5; i++) G.box(0.05, 0.86, 0.05, '#3a3f46', ux + m(-0.42), 0.2 + i * 0.62, zf - 0.35 - i * 0.84); }); c.ext.push([m(-w / 2 - 0.9), m(-w / 2), -zf, zf - 0.1]);
        if (c.telha) telhado(G, w, d, 5.6, 1.3, 0.4, c.telha, 'x', c.cor); else { com(G, 4, () => G.box(w + 0.14, 0.7, d + 0.14, escurece(c.cor, 0.93), 0, 5.56, 0, '#8d8a82')); caixaDagua(G, m(-1.4), 6.1, -0.6); com(G, 10, () => { G.box(0.05, 1.8, 0.05, '#7d8288', m(2.6), 6.2, 1.6); G.box(0.7, 0.05, 0.05, '#7d8288', m(2.6), 7.7, 1.6); }); }
      },
      G(G, w, d, c) {                                                      // GARAGEM EM L: a casa estreita, com a empena, e a garagem recuada
        const { m, L } = c, zf = d / 2, gd = d - 1.1; sub(G, m(1.3), 0, 0, (g) => { corpo(g, 0, 0, 4.2, d, 2.9, c.cor, escurece(c.cor, 0.7)); porta(g, 4.2, d, 'f', c.uP - m(1.3), 0.9, 2.1, c.corP, c.pin, c.abre); janela(g, 4.2, d, 'f', L * -1.0, 1.0, 1.1, 1.1, c.pin); janela(g, 4.2, d, L > 0 ? 'r' : 'l', 0, 1.0, 1.0, 1.0, c.pin); janela(g, 4.2, d, 'b', 0.6, 1.0, 1.0, 0.9, c.pin); telhado(g, 4.2, d, 2.9, 1.5, 0.4, c.telha || '#9c4a2a', 'z', c.cor); com(g, 8, () => g.box(0.6, 0.6, 0.06, '#4f6f86', 0, 3.15, zf)); g.box(0.76, 0.08, 0.1, c.pin, 0, 3.08, zf); });
        sub(G, m(-2.1), -0.55, 0, (g) => { corpo(g, 0, 0, 2.6, gd, 2.55, escurece(c.cor, 0.94), escurece(c.cor, 0.66)); com(g, 4, () => g.box(2.72, 0.24, gd + 0.3, '#c9c4b4', 0, 2.5, 0.08)); com(g, 10, () => { naFace(g, 2.6, gd, 'f', 0, 0.02, 0.02, 2.2, 2.15, 0.06, c.portao); for (let k = 0; k < 6; k++) naFace(g, 2.6, gd, 'f', 0, 0.2 + k * 0.36, 0.06, 2.2, 0.05, 0.03, escurece(c.portao, 0.72)); }); janela(g, 2.6, gd, 'b', 0, 1.2, 0.8, 0.7, c.pin); });
        com(G, 21, () => G.box(2.5, 0.03, 1.0, '#b3ad9d', m(-2.1), 0, zf - 0.5)); vaso(G, m(-0.95), zf - 0.35, 0.7, null, c.flor);
      },
      T(G, w, d, c) {                                                      // TÁBUA: madeira pintada em cima de pedras, telhado de zinco e venezianas
        const { m } = c, zf = d / 2, cw = c.tabua, ce = escurece(cw, 0.8); com(G, 15, () => { G.box(w, 2.85, d, cw, 0, 0, 0, '#9a968c'); for (let y = 0.34; y < 2.8; y += 0.31) { for (const f of ['f', 'b']) naFace(G, w, d, f, 0, y, 0.005, w, 0.035, 0.02, ce); for (const f of ['l', 'r']) naFace(G, w, d, f, 0, y, 0.005, d, 0.035, 0.02, ce); } for (const a of [-1, 1]) for (const b of [-1, 1]) G.box(0.2, 2.85, 0.2, c.pin, a * (w / 2 - 0.06), 0, b * (d / 2 - 0.06)); });
        com(G, 26, () => { G.box(w + 0.06, 0.2, d + 0.06, '#4a4238', 0, 0, 0); for (const a of [-1, 0, 1]) for (const b of [-1, 1]) G.box(0.5, 0.3, 0.36, '#9a958a', a * (w / 2 - 0.3), 0, b * (d / 2 + 0.02)); });
        porta(G, w, d, 'f', c.uP, 0.9, 2.1, c.corP, c.pin, c.abre); janela(G, w, d, 'f', m(-1.5), 1.05, 1.1, 1.0, c.pin); venezianas(G, w, d, 'f', m(-1.5), 1.05, 1.1, 1.0, c.corP); for (const f of ['l', 'r']) { janela(G, w, d, f, 0, 1.05, 0.95, 0.95, c.pin); venezianas(G, w, d, f, 0, 1.05, 0.95, 0.95, c.corP); } janela(G, w, d, 'b', 1.4, 1.05, 0.9, 0.9, c.pin); portaFundos(G, w, d, -1.5);
        telhado(G, w, d, 2.85, 1.75, 0.5, c.zinco, 'x', cw); com(G, 15, () => { G.box(1.3, 0.06, 0.6, '#8a6a48', c.uP, 0, zf + 0.32); G.box(1.5, 0.08, 0.7, '#7a5230', c.uP, 2.32, zf + 0.34); for (const s of [-0.65, 0.65]) fio(G, [c.uP + s, 1.95, zf + 0.04], [c.uP + s, 2.32, zf + 0.6], 0.06, '#6b4a2b'); });
        com(G, 26, () => { G.box(0.6, 1.5, 0.6, '#9a5a40', m(-2.4), 3.5, -0.9); G.box(0.72, 0.12, 0.72, '#8a4a34', m(-2.4), 5.0, -0.9); });
      },
      D(G, w, d, c) {                                                      // GEMINADA: duas casas coladas, cada uma da sua cor
        const { m } = c, zf = d / 2; for (const [s, cr] of [[1, c.cor], [-1, c.cor2]]) { corpo(G, m(s * w / 4), 0, w / 2, d, 2.9, cr, escurece(cr, 0.68), 4, s > 0 ? 26 : 4); porta(G, w, d, 'f', s > 0 ? c.uP : -c.uP, 0.9, 2.1, s > 0 ? c.corP : c.corP2, c.pin, s > 0 && c.abre); janela(G, w, d, 'f', m(s * 0.78), 1.0, 0.85, 1.05, c.pin); com(G, 21, () => G.box(1.3, 0.1, 0.7, '#c9c4b4', m(s * 1.84), 2.3, zf + 0.3)); G.box(0.26, 0.34, 0.14, s > 0 ? '#c8352b' : '#2f5f8a', m(s * 2.75), 1.1, zf + 0.08); }
        for (const f of ['l', 'r']) janela(G, w, d, f, 0, 1.0, 1.0, 1.0, c.pin); for (const s of [-1, 1]) { janela(G, w, d, 'b', s * 0.9, 1.0, 0.8, 0.9, c.pin); portaFundos(G, w, d, s * 2.3); }
        telhado(G, w, d, 2.9, 1.35, 0.4, c.telha || '#9c4a2a', 'x', c.cor); com(G, 4, () => { for (const s of [-1, 1]) G.box(0.14, 2.88, 0.05, BRANCO, 0, 0, s * (d / 2 + 0.02)); });   // (8.18.0, defeito do Herick: "casas com uma coisa atravessando elas no meio") era uma mureta que subia pelo telhado: ficou só o friso entre as duas paredes
        vaso(G, m(0.32), zf + 0.5, 0.6, null, c.flor); vaso(G, m(-0.32), zf + 0.5, 0.6, '#5a9a44');
      },
      M(G, w, d, c) {                                                      // VENDINHA: uma janela que virou balcão, com toldo e engradados
        const { m } = c, zf = d / 2, u = m(-1.5); corpo(G, 0, 0, w, d, 3.0, c.cor, escurece(c.cor, 0.66), 4, 27); porta(G, w, d, 'f', c.uP, 0.9, 2.1, c.corP, c.pin, c.abre); fundosBase(G, w, d, c); com(G, 4, () => G.box(w + 0.14, 0.75, d + 0.14, c.pin, 0, 2.96, 0, '#8d8a82')); caixaDagua(G, m(2), 3.62, -1.0);
        naFace(G, w, d, 'f', u, 0.98, 0, 2.7, 1.35, 0.1, c.pin); naFace(G, w, d, 'f', u, 1.05, 0, 2.5, 1.2, 0.12, '#20160f'); com(G, 15, () => { for (const y of [1.42, 1.82]) naFace(G, w, d, 'f', u, y, 0.05, 2.4, 0.04, 0.06, '#8a6a48'); G.box(2.9, 0.09, 0.62, '#a87844', u, 0.94, zf + 0.26); for (const s of [-1.2, 1.2]) G.box(0.08, 0.94, 0.08, '#6b4a2b', u + s, 0, zf + 0.46); });
        const it = ['#c8352b', '#f2c230', '#2f7a4d', '#e8742a', '#3a64b8', '#f4efe2', '#d95fa0', '#7a4a2a']; for (let i = 0; i < 18; i++) naFace(G, w, d, 'f', u - 1.0 + (i % 6) * 0.4, [1.06, 1.46, 1.86][Math.floor(i / 6)], 0.07, 0.2 + (i % 3) * 0.04, 0.2 + (i * 7 % 3) * 0.04, 0.06, it[(i * 5) % 8]);
        G.box(0.28, 0.3, 0.24, '#dfe8ea', u - 0.9, 1.03, zf + 0.3); G.box(0.3, 0.05, 0.26, '#c8352b', u - 0.9, 1.33, zf + 0.3); for (let i = 0; i < 4; i++) G.box(0.13, 0.12, 0.13, i % 2 ? '#e8b020' : '#d85a2a', u + 0.5 + (i % 2) * 0.16, 1.03, zf + 0.22 + Math.floor(i / 2) * 0.16); toldo(G, w, d, u, 3.0, 2.9, 1.1, c.lona);
        com(G, 11, () => { G.box(0.62, 0.95, 0.6, '#c8352b', m(-3.06), 0, zf + 0.92); G.box(0.64, 0.06, 0.62, BRANCO, m(-3.06), 0.95, zf + 0.92); }); com(G, 15, () => { for (const [a, y] of [[0, 0], [0.02, 0.32]]) G.box(0.55, 0.28, 0.42, y ? '#b8864e' : '#a87844', m(0.35) + a, y, zf + 0.36); }); c.ext.push([m(-2.95), m(-0.05), zf, zf + 0.58], [m(-3.4), m(-2.74), zf, zf + 1.24], [m(0.05), m(0.66), zf, zf + 0.6]);
      },
      O(G, w, d, c) {                                                      // OBRA: tijolo, depois o andar de cima, depois o reboco; no 4º mês vira sobrado
        const { m } = c, zf = d / 2, e = c.estagio, tj = '#b5623c', cc = '#a9a79f', h = e ? 5.6 : 2.9; com(G, 4, () => G.box(w, h, d, e === 2 ? '#b9b2a4' : tj, 0, 0, 0, cc)); com(G, 21, () => { for (let y = 2.68; y <= h; y += 2.8) G.box(w + 0.05, 0.22, d + 0.05, cc, 0, y, 0); if (e < 2) for (const a of [-1, 1]) for (const b of [-1, 1]) G.box(0.26, h, 0.26, cc, a * (w / 2 - 0.1), 0, b * (d / 2 - 0.1)); });
        porta(G, w, d, 'f', c.uP, 0.9, 2.1, c.corP, cc, c.abre); const buraco = (f, u, y, jw, jh) => { com(G, 21, () => naFace(G, w, d, f, u, y - 0.1, 0, jw + 0.24, jh + 0.22, 0.08, cc)); naFace(G, w, d, f, u, y, 0, jw, jh, 0.1, '#241c18'); };
        for (const f of ['f', 'b', 'l', 'r']) for (let a = 0; a < (e ? 2 : 1); a++) { const y = 1.0 + a * 2.8; if (f === 'f' && !a) { buraco(f, m(-1.6), y, 1.4, 1.1); continue; } if (f === 'f' || f === 'b') { buraco(f, -1.6, y, 1.2, 1.1); buraco(f, 1.6, y, 1.2, 1.1); } else buraco(f, 0, y, 1.1, 1.1); }
        com(G, 21, () => { for (const a of [-1, 0, 1]) for (const b of [-1, 1]) { G.box(0.24, e === 2 ? 0.4 : 1.1, 0.24, cc, a * (w / 2 - 0.12), h, b * (d / 2 - 0.12)); if (e < 2) for (const s of [-0.06, 0.06]) G.box(0.025, 0.6, 0.025, '#7a4a34', a * (w / 2 - 0.12) + s, h + 1.1, b * (d / 2 - 0.12)); } });
        const ax = m(-2.0); com(G, 15, () => { for (const a of [-1.25, 1.25]) for (const b of [0.25, 1.05]) G.box(0.09, e ? 5.2 : 2.6, 0.09, '#a87844', ax + a, 0, zf + b); for (const y of e ? [2.1, 4.4] : [2.1]) { G.box(2.7, 0.07, 0.95, '#b8864e', ax, y, zf + 0.65); G.box(2.7, 0.07, 0.05, '#a87844', ax, y + 0.85, zf + 1.08); } for (const s of [-0.2, 0.2]) fio(G, [ax + s + m(0.6), 0, zf + 1.7], [ax + s + m(0.6), 2.3, zf + 1.12], 0.07, '#8a6a48'); for (let i = 0; i < 6; i++) G.box(0.4, 0.05, 0.05, '#8a6a48', ax + m(0.6), 0.3 + i * 0.34, zf + 1.63 - i * 0.086); }); c.ext.push([ax - 1.35, ax + 1.35, zf, zf + 1.75]);
      },
      A(G, w, d, c) {                                                      // ANTIGA: pé-direito alto, platibanda em degraus, janelas compridas com veneziana
        const { m } = c, zf = d / 2, h = 3.6, t = BRANCO; corpo(G, 0, 0, w, d, h, c.cor, escurece(c.cor, 0.62), 30, 26); com(G, 4, () => { for (const a of [-1, 1]) for (const b of [-1, 1]) G.box(0.34, h, 0.34, t, a * (w / 2 - 0.12), 0, b * (d / 2 - 0.12)); G.box(w + 0.3, 0.16, d + 0.3, t, 0, h - 0.08, 0); G.box(w + 0.1, 0.72, d + 0.1, escurece(c.cor, 0.95), 0, h + 0.06, 0, '#8d8a82'); G.box(w + 0.22, 0.12, d + 0.22, t, 0, h + 0.78, 0, '#8d8a82');
          G.box(w * 0.52, 0.42, 0.3, c.cor, 0, h + 0.88, zf - 0.08); G.box(w * 0.56, 0.1, 0.4, t, 0, h + 1.28, zf - 0.08); G.box(w * 0.24, 0.34, 0.3, c.cor, 0, h + 1.36, zf - 0.08); G.box(w * 0.28, 0.1, 0.4, t, 0, h + 1.68, zf - 0.08); for (const a of [-1, 1]) G.box(0.3, 0.42, 0.34, t, a * (w / 2 - 0.12), h + 0.88, zf - 0.1); G.box(0.6, 0.6, 0.06, t, 0, h + 0.98, zf + 0.1); G.box(0.4, 0.4, 0.06, c.corP, 0, h + 1.08, zf + 0.12); });
        porta(G, w, d, 'f', c.uP, 0.9, 2.1, c.corP, t, c.abre); if (!c.placa) { com(G, 8, () => naFace(G, w, d, 'f', c.uP, 2.3, 0, 0.84, 0.4, 0.13, '#5a8fa8')); naFace(G, w, d, 'f', c.uP, 2.72, 0.02, 0.8, 0.14, 0.12, t); naFace(G, w, d, 'f', c.uP, 2.86, 0.02, 0.44, 0.1, 0.12, t); }
        for (const u of [m(-0.35), m(-2.1)]) { janela(G, w, d, 'f', u, 0.95, 0.8, 1.75, t); venezianas(G, w, d, 'f', u, 0.95, 0.8, 1.75, c.corP); naFace(G, w, d, 'f', u, 2.84, 0.03, 1.3, 0.12, 0.12, t); }
        for (const f of ['l', 'r']) { janela(G, w, d, f, 0, 1.0, 0.9, 1.6, t); venezianas(G, w, d, f, 0, 1.0, 0.9, 1.6, c.corP); } janela(G, w, d, 'b', 1.4, 1.0, 0.9, 1.4, t); portaFundos(G, w, d, -1.5); com(G, 21, () => G.box(1.4, 0.06, 0.5, '#c9c4b4', c.uP, 0, zf + 0.26));
      },
    };
    const TOPO = { V: 4.3, S: 6.9, G: 4.4, T: 4.6, D: 4.4, M: 3.8, O: 6.0, A: 5.4 };
    function bicicleta(G, cor, x, z, y) {                                   // de lado (ao longo de x), rodas de 0,6 m
      x = x || 0; z = z || 0; y = y || 0; com(G, 22, () => { for (const s of [-0.5, 0.5]) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28318, b = (i + 1) / 8 * 6.28318; fio(G, [x + s + Math.cos(a) * 0.3, y + 0.31 + Math.sin(a) * 0.3, z], [x + s + Math.cos(b) * 0.3, y + 0.31 + Math.sin(b) * 0.3, z], 0.05, '#1c1c1f'); } });
      com(G, 11, () => { for (const [a, b] of [[[-0.5, 0.31], [-0.12, 0.34]], [[-0.5, 0.31], [-0.18, 0.72]], [[-0.12, 0.34], [-0.2, 0.8]], [[-0.18, 0.72], [0.34, 0.74]], [[-0.12, 0.34], [0.36, 0.7]], [[0.5, 0.31], [0.33, 0.86]]]) fio(G, [x + a[0], y + a[1], z], [x + b[0], y + b[1], z], 0.06, cor); }); G.box(0.24, 0.06, 0.13, '#2a2a2e', x - 0.21, y + 0.82, z); G.box(0.06, 0.05, 0.46, '#c9ced4', x + 0.32, y + 0.9, z);
    }
    // a marca de quem mora ali (as peças ficam no desenho da casa, no lado contrário ao da porta)
    const ENFEITES = {
      joao(G, w, d, c) { com(G, 10, () => { G.box(0.06, 2.6, 0.06, '#9aa0a6', c.m(-2.6), 3.4, -0.6); for (let i = 0; i < 4; i++) G.box(1.3 - i * 0.24, 0.04, 0.04, '#c9ced4', c.m(-2.6), 4.7 + i * 0.36, -0.6); }); G.box(0.42, 0.42, 0.42, '#f4f4ec', c.m(0.3), 0.05, d / 2 + 0.4); G.box(0.2, 0.2, 0.44, '#1c1c1f', c.m(0.3), 0.16, d / 2 + 0.4); },   // a antena do rádio e a bola
      cadu(G, w, d, c) { for (let i = 0; i < 4; i++) fio(G, [c.m(-2.9 + i * 0.2), 0, d / 2 + 0.55], [c.m(-2.75 + i * 0.2), 2.3, d / 2 + 0.08], 0.045, ['#c9a45c', '#2a2a2e', '#d8b030', '#8a96a0'][i]); com(G, 10, () => cil(G, c.m(-2.0), d / 2 + 0.5, 0.2, 0, 0.36, '#9aa0a6', 8, 0.24, '#5a9ab8')); G.box(0.55, 0.4, 0.4, '#2f6f9a', c.m(-1.35), 0, d / 2 + 0.45); G.box(0.57, 0.06, 0.42, '#f4f2ea', c.m(-1.35), 0.4, d / 2 + 0.45); c.ext.push([c.m(-3.1), c.m(-1.0), d / 2, d / 2 + 0.72]); },   // as varas, o balde e o isopor
      avoJulia(G, w, d, c) { com(G, 9, () => { for (let i = 0; i < 6; i++) G.box(0.5, 0.42 + (i % 2) * 0.1, 0.34, i % 2 ? '#3f7a33' : '#4f8a3a', c.m(-3.1 + i * 0.44), 0, d / 2 + 1.62); }); for (let i = 0; i < 12; i++) G.box(0.13, 0.12, 0.13, ['#d8354a', '#f2a0b8', '#f4f2ea'][i % 3], c.m(-3.2 + i * 0.22), 0.44 + (i * 5 % 3) * 0.05, d / 2 + 1.72); c.ext.push([c.m(-3.4), c.m(-0.85), d / 2 + 1.44, d / 2 + 1.84]); },   // o canteiro de rosas da Dona Nazaré
      alves(G, w, d, c) { for (const u of [-0.35, -2.1]) { com(G, 15, () => G.box(0.95, 0.2, 0.26, '#8a5a34', c.m(u), 0.66, d / 2 + 0.2)); com(G, 9, () => G.box(0.86, 0.16, 0.2, '#4f8a3a', c.m(u), 0.84, d / 2 + 0.2)); for (let i = 0; i < 5; i++) G.box(0.12, 0.12, 0.12, ['#f2c230', '#f29ac0', '#f4f2ea'][i % 3], c.m(u) - 0.34 + i * 0.17, 0.98, d / 2 + 0.24); } },   // as floreiras da Lúcia
      rosa(G, w, d, c) { vaso(G, c.m(-3.1), d / 2 + 0.95, 0.9, '#5a9a44', '#e8354a'); vaso(G, c.m(-0.5), d / 2 + 0.3, 0.6, null, '#f2a0b8'); G.box(0.5, 0.5, 0.05, '#f4f4ec', c.m(0.6), 1.35, d / 2 + 0.03); G.box(0.34, 0.1, 0.05, '#2f9a5a', c.m(0.6), 1.55, d / 2 + 0.05); G.box(0.1, 0.34, 0.05, '#2f9a5a', c.m(0.6), 1.43, d / 2 + 0.05); },   // a plaquinha da enfermagem
      toninho(G, w, d, c) { const z = d / 2 - 1.0; for (const [a, y, l, h, k] of [[-0.55, 1.5, 0.26, 0.4, '#f2c230'], [-0.36, 1.25, 0.34, 0.3, '#f2c230'], [-0.5, 0.85, 0.24, 0.42, '#f2c230'], [0.42, 1.1, 0.5, 0.5, '#f4f4ec'], [0.42, 0.92, 0.3, 0.2, '#f4f4ec']]) G.box(l, h, 0.03, k, c.m(-2.1) + a, y, z); for (const a of [0.31, 0.53]) G.box(0.13, 0.13, 0.04, '#1c1c1f', c.m(-2.1) + a, 1.3, z + 0.01); },   // o raio e a caveira pichados no portão
      fernanda(G, w, d, c) { com(G, 10, () => { for (let i = 0; i < 3; i++) { const u = c.m(-0.3 - i * 0.42); G.box(0.24, 0.24, 0.24, ['#c8352b', '#2f6f9a', '#2a2a2e'][i], u, 0, d / 2 + 0.35); G.box(0.2, 0.05, 0.05, '#3a3f46', u, 0.34, d / 2 + 0.35); for (const s of [-0.08, 0.08]) G.box(0.04, 0.12, 0.04, '#3a3f46', u + s, 0.24, d / 2 + 0.35); } }); },   // os pesos dela na calçada
      diego(G, w, d, c) { bicicleta(G, '#2f7a4d', c.m(-2.1), d / 2 - 0.55); },
      carla(G, w, d, c) { for (let i = 0; i < 3; i++) { vaso(G, c.m(-3.1 + i * 0.5), d / 2 + 0.35, 0.62, '#3f8a3a'); for (const [a, b] of [[-0.1, 0.12], [0.12, 0.1]]) G.box(0.1, 0.1, 0.1, '#d83a2a', c.m(-3.1 + i * 0.5) + a, 0.34, d / 2 + 0.35 + b); } },   // os tomateiros
      irmaos(G, w, d, c) {                                                  // a casa dos dois: de um lado as flores e os respingos da Violeta, do outro o manequim e o varal de panos do Índigo
        for (let i = 0; i < 3; i++) vaso(G, c.m(-1.35 - i * 0.55), d / 2 + 0.4, 0.62, null, i % 2 ? '#c8a0e8' : '#7a4fb0'); const u = c.m(-w / 2 + 1.3); janela(G, w, d, 'f', u, 1.0, 1.4, 1.05, c.pin); com(G, 18, () => { G.box(0.34, 0.5, 0.24, '#2c3a5c', c.m(-w / 2 + 0.55), 0.8, d / 2 + 0.75); G.box(0.42, 0.34, 0.3, '#2c3a5c', c.m(-w / 2 + 0.55), 0.46, d / 2 + 0.75); }); com(G, 15, () => { G.box(0.05, 0.46, 0.05, '#5b3a22', c.m(-w / 2 + 0.55), 0, d / 2 + 0.75); G.box(0.12, 0.14, 0.12, '#e8d6c0', c.m(-w / 2 + 0.55), 1.3, d / 2 + 0.75); });
        for (const [a, y, k] of [[0.55, 1.5, '#7a4fb0'], [0.8, 1.15, '#c8a0e8'], [0.38, 0.95, '#2f7a9a'], [0.7, 1.85, '#e8ae1c']]) G.box(0.2, 0.16, 0.03, k, c.m(a), y, d / 2 + 0.01);
      },
      breno(G, w, d, c) { for (const [a, b, l, h] of [[-0.28, 1.5, 0.12, 0.46], [0.28, 1.5, 0.12, 0.46], [0, 1.9, 0.6, 0.12]]) com(G, 10, () => G.box(l, h, 0.05, '#c9a43a', c.m(0.55) + a, b, d / 2 + 0.03)); vaso(G, c.m(0.55), d / 2 + 0.4, 0.8, '#3f8a4a'); com(G, 9, () => { G.box(0.16, 0.7, 0.16, '#3f8a4a', c.m(0.55), 0.5, d / 2 + 0.4); G.box(0.34, 0.1, 0.1, '#3f8a4a', c.m(0.55) + 0.14, 0.78, d / 2 + 0.4); G.box(0.1, 0.26, 0.1, '#4f9a5a', c.m(0.55) + 0.28, 0.8, d / 2 + 0.4); }); },   // a ferradura e o cacto (os filmes de cowboy)
      valdemar(G, w, d, c) { com(G, 15, () => { G.box(0.5, 0.06, 0.46, '#8a5a2b', c.m(0.55), 0.44, d / 2 + 0.5); G.box(0.5, 0.6, 0.06, '#8a5a2b', c.m(0.55), 0.5, d / 2 + 0.28); for (const a of [-0.2, 0.2]) for (const b of [0.32, 0.68]) G.box(0.05, 0.44, 0.05, '#6b4a2b', c.m(0.55) + a, 0, d / 2 + b); }); },   // a cadeira de sentar na porta
    };
    // a cidade.js chama no lugar do corpo antigo. o = { r, frente, cor, lado, telha, corP, esp, n }
    function casa(o) {
      const L = o.lado, w = o.r.x1 - o.r.x0, zf = (o.r.z1 - o.r.z0) / 2, q = semente(3300 + o.n * 17), p = (l) => l[Math.floor(q() * l.length)], esp = o.esp;
      let k = (esp && (M.casasEsp[esp] || DE_QUEM[esp])) || MODELOS[o.n] || 'V'; const est = clampB(Math.floor(((S.dados.dia || 1) - 1) / 30) - (o.n % 3), 0, 3); if (k === 'O' && est === 3) k = 'S';
      const c = { cor: o.cor, m: (u) => L * u, L, uP: L * w * 0.27, telha: o.telha, corP: o.corP, pin: p([BRANCO, BRANCO, '#efe2c4', '#dfe8ea']), abre: !!esp, ext: [], rede: p(['#c8352b', '#2f7a9a', '#e8a020', '#7a4fa0', '#2f8a5a']), flor: p(['#e8354a', '#f2c230', '#f29ac0', '#f4f4ec', '#8a5ac0']), portao: p(['#8c9199', '#2f5f8a', '#7a4a34', '#3f6a4a']), tabua: p(['#a8c0b0', '#c9a878', '#b0c4d4', '#d8c08a', '#c89a82', '#9ab08a']), zinco: p(['#8d9499', '#9a6a5a', '#6f8a7a']), cor2: p(['#f2b8b0', '#a9d3e8', '#f2d27a', '#b9dca0', '#e9d1f0', '#f4efe2'].filter((v) => v !== o.cor)), corP2: p(['#2f6a4a', '#8a2f2a', '#3a5f8a', '#5b3a22']), lona: p([['#c8352b', '#f4efe2'], ['#2f7a4d', '#f4efe2'], ['#e8a020', '#f4efe2']]), estagio: est, placa: esp === 'valdemar' };
      const placas = []; if (esp === 'valdemar') placas.push({ txt: 'VALDEMAR', fundo: '#5b3a22', cor: '#f6e2b8', w: 1.9, h: 0.42, y: 2.62, u: c.uP, z: zf + 0.12 });
      if (k === 'M') placas.push({ txt: ['VENDINHA', 'GELADINHO', 'DOCES'][o.n % 3], fundo: '#f2c230', cor: '#5a1f14', w: 2.3, h: 0.46, y: 3.35, u: L * -1.5, z: zf + 0.12 });
      const R = predio({ r: o.r, frente: o.frente, topo: TOPO[k], cor: k === 'T' ? c.tabua : o.cor, placas, ext: c.ext, fn: (G, w2, d2) => { CASA[k](G, w2, d2, c); if (esp && ENFEITES[esp]) ENFEITES[esp](G, w2, d2, c); } });
      M.lotes.push({ r: o.r, k, L, frente: o.frente, esp, est, n: o.n }); return R;
    }

    // ================================================================ OS QUINTAIS (entre as casas e atrás delas)
    function varal(G, x, z, len, eixo) {
      const Ex = eixo === 'x', a = Ex ? [x - len / 2, z] : [x, z - len / 2], b = Ex ? [x + len / 2, z] : [x, z + len / 2]; for (const p of [a, b]) { com(G, 15, () => { G.box(0.1, 1.95, 0.1, '#7a5a3a', p[0], 0, p[1]); G.box(Ex ? 0.1 : 0.7, 0.08, Ex ? 0.7 : 0.1, '#7a5a3a', p[0], 1.85, p[1]); }); col(p[0] - 0.08, p[0] + 0.08, p[1] - 0.08, p[1] + 0.08); }
      for (const o of [-0.26, 0.26]) { fio(G, Ex ? [a[0], 1.9, z + o] : [x + o, 1.9, a[1]], Ex ? [b[0], 1.9, z + o] : [x + o, 1.9, b[1]], 0.025, '#e8e4d8'); com(G, 18, () => { let t = 0.35; while (t < len - 0.5) { const lw = 0.4 + rnd() * 0.45, h = 0.45 + rnd() * 0.55, c = pk(['#f4f2ea', '#c8352b', '#3a64b8', '#f2c230', '#6cae3e', '#e8a0b8', '#8c9199', '#2f7a9a']); if (rnd() < 0.8) G.box(Ex ? lw : 0.03, h, Ex ? 0.03 : lw, c, Ex ? a[0] + t + lw / 2 : x + o, 1.9 - h, Ex ? z + o : a[1] + t + lw / 2); t += lw + 0.12 + rnd() * 0.25; } }); }
    }
    function canteiro(G, x, z, w, d, fil) {
      G.box(w, 0.16, d, '#7a5534', x, 0, z, '#6a4526'); com(G, 15, () => { for (const s of [-1, 1]) { G.box(w + 0.12, 0.22, 0.07, '#9a7448', x, 0, z + s * d / 2); G.box(0.07, 0.22, d, '#9a7448', x + s * w / 2, 0, z); } });
      const P = [['#6cae3e', 0.24, null], ['#4f8a34', 0.42, '#d83a2a'], ['#8fc25a', 0.2, null], ['#3f7a33', 0.36, '#e8a020'], ['#5a9a3a', 0.3, '#7a4fa0']], n = fil || Math.max(1, Math.round(d / 0.55)); for (let i = 0; i < n; i++) { const t = pk(P), zz = z - d / 2 + (i + 0.5) * d / n; for (let a = -w / 2 + 0.25; a < w / 2 - 0.1; a += 0.42) { com(G, 9, () => G.box(0.26, t[1] * (0.8 + rnd() * 0.4), 0.26, t[0], x + a, 0.16, zz)); if (t[2] && rnd() < 0.7) G.box(0.1, 0.1, 0.1, t[2], x + a + 0.1, 0.2 + t[1] * 0.5, zz + 0.1); } } col(x - w / 2 - 0.05, x + w / 2 + 0.05, z - d / 2 - 0.05, z + d / 2 + 0.05);
    }
    function lenha(G, x, z) { com(G, 16, () => { for (let l = 0; l < 4; l++) for (let i = 0; i < 6 - (l > 2 ? 1 : 0); i++) { const px = x - 0.55 + i * 0.22 + (l % 2) * 0.06; G.box(0.2, 0.18, 0.8, i % 2 ? '#8a6238' : '#7a5230', px, l * 0.19, z); G.box(0.12, 0.1, 0.82, '#d8b480', px, l * 0.19 + 0.04, z); } }); col(x - 0.72, x + 0.75, z - 0.42, z + 0.42); }
    function churrasqueira(G, x, z, giro) { sub(G, x, z, giro || 0, (g) => { com(g, 4, () => { g.box(1.0, 0.8, 0.7, '#b0562e', 0, 0, 0); g.box(1.1, 0.08, 0.8, '#a9a79f', 0, 0.8, 0); for (const s of [-0.46, 0.46]) g.box(0.12, 0.7, 0.7, '#a84a26', s, 0.88, 0); g.box(1.0, 0.7, 0.12, '#a84a26', 0, 0.88, -0.3); g.box(0.98, 0.3, 0.68, '#a84a26', 0, 1.58, 0); g.box(0.4, 1.0, 0.4, '#9a4220', 0, 1.88, -0.1); }); g.box(0.8, 0.05, 0.5, '#2a2420', 0, 0.9, 0.02); com(g, 10, () => { for (let i = 0; i < 6; i++) g.box(0.03, 0.03, 0.55, '#9aa0a6', -0.36 + i * 0.145, 1.08, 0.03); }); }); col(x - 0.58, x + 0.58, z - 0.45, z + 0.45); }
    function tanque(G, x, z) { com(G, 21, () => { G.box(1.1, 0.8, 0.55, '#a9a79f', x, 0, z); G.box(0.5, 0.02, 0.4, '#8c8a83', x - 0.25, 0.8, z); G.box(0.5, 0.06, 0.45, '#b8b2a2', x + 0.25, 0.8, z); }); com(G, 10, () => { G.box(0.05, 0.4, 0.05, '#8a9096', x - 0.25, 0.8, z - 0.24); G.box(0.05, 0.05, 0.2, '#8a9096', x - 0.25, 1.18, z - 0.16); }); G.box(0.4, 0.3, 0.4, '#3a64b8', x + 0.85, 0, z); G.box(0.34, 0.12, 0.34, '#f4f2ea', x + 0.85, 0.26, z); col(x - 0.56, x + 1.06, z - 0.3, z + 0.3); }
    function galinheiro(G, x, z) { com(G, 15, () => { G.box(1.4, 0.9, 1.0, '#a87844', x, 0.4, z); for (const a of [-0.6, 0.6]) for (const b of [-0.4, 0.4]) G.box(0.1, 0.4, 0.1, '#6b4a2b', x + a, 0, z + b); for (let i = 0; i < 4; i++) G.box(1.42, 0.03, 0.02, '#7a5230', x, 0.55 + i * 0.2, z + 0.5); }); G.box(0.4, 0.45, 0.03, '#1c1410', x - 0.3, 0.45, z + 0.51); com(G, 3, () => { for (const s of [1, -1]) G.quad([x - 0.85, 1.25, z + s * 0.7], [x + 0.85, 1.25, z + s * 0.7], [x + 0.85, 1.65, z], [x - 0.85, 1.65, z], '#9c4a2a', [0, 1, s]); }); fio(G, [x - 0.3, 0.02, z + 1.2], [x - 0.3, 0.44, z + 0.52], 0.12, '#8a6238'); col(x - 0.75, x + 0.75, z - 0.55, z + 0.62); }
    function piscininha(G, x, z) { cil(G, x, z, 1.05, 0, 0.32, '#3f9ad0', 12, 1.05, '#8fd4ec'); for (let i = 0; i < 12; i++) { const a = (i + 1) / 12 * 6.28318; G.box(0.32, 0.12, 0.32, i % 2 ? '#f4f4ec' : '#f2c230', x + Math.cos(a) * 1.05, 0.28, z + Math.sin(a) * 1.05); } G.box(0.22, 0.16, 0.16, '#f2c230', x + 0.3, 0.3, z - 0.2); G.box(0.1, 0.1, 0.1, '#e8742a', x + 0.42, 0.36, z - 0.2); col(x - 1.0, x + 1.0, z - 1.0, z + 1.0); }
    function muroBaixo(G, x0, x1, z, h, cor) { com(G, 4, () => G.box(x1 - x0, h, 0.16, cor, (x0 + x1) / 2, 0, z)); com(G, 21, () => G.box(x1 - x0 + 0.06, 0.07, 0.26, '#c9c4b4', (x0 + x1) / 2, h, z)); col(x0, x1, z - 0.1, z + 0.1); }
    function casinhaCao(G, x, z, giro) { sub(G, x, z, giro || 0, (g) => { com(g, 15, () => g.box(0.9, 0.62, 1.0, '#b8864e', 0, 0, 0)); g.box(0.42, 0.46, 0.04, '#1c1410', 0, 0, 0.5); com(g, 3, () => { for (const s of [-1, 1]) g.quad([s * 0.6, 0.55, 0.62], [s * 0.6, 0.55, -0.62], [0, 1.0, -0.62], [0, 1.0, 0.62], '#c8352b', [s, 1, 0]); }); for (const s of [-1, 1]) g.tri([-0.45, 0.62, s * 0.5], [0.45, 0.62, s * 0.5], [0, 0.95, s * 0.5], '#b8864e', [0, 0, s]); g.box(0.3, 0.1, 0.3, '#3a64b8', 0.75, 0, 0.7); }); col(x - 0.55, x + 0.55, z - 0.6, z + 0.6); }
    function carro(G, x, z, giro, cor, velho) {                             // parado (o mesmo jeito dos da avenida)
      sub(G, x, z, giro, (g) => { com(g, 11, () => { g.box(4.0, 0.66, 1.7, cor, 0, 0.32, 0); g.box(2.0, 0.1, 1.5, cor, -0.2, 1.54, 0); g.box(0.14, 0.55, 1.52, cor, 0.72, 0.98, 0); if (velho) g.box(0.9, 0.67, 0.5, '#9a5a3a', 1.3, 0.325, 0.62); }); com(g, 8, () => g.box(2.12, 0.58, 1.48, '#2b3a48', -0.2, 0.97, 0)); com(g, 22, () => { for (const a of [-1.25, 1.25]) for (const b of [-0.76, 0.76]) g.box(0.64, 0.62, 0.26, '#1c1c1f', a, 0, b); }); com(g, 10, () => { for (const a of [-1.25, 1.25]) for (const b of [-0.76, 0.76]) g.box(0.28, 0.28, 0.28, '#9a9a9a', a, 0.17, b); for (const s of [-2.02, 2.02]) g.box(0.1, 0.22, 1.72, '#6a7078', s, 0.32, 0); }); for (const b of [-0.56, 0.56]) { g.box(0.06, 0.17, 0.3, '#f4f0d8', 2.01, 0.7, b); g.box(0.06, 0.17, 0.3, '#a82a22', -2.01, 0.7, b); } });
      const gx = Math.abs(Math.cos(giro)) > 0.5; col(x - (gx ? 2.05 : 0.9), x + (gx ? 2.05 : 0.9), z - (gx ? 0.9 : 2.05), z + (gx ? 0.9 : 2.05));
    }
    const plantar = (x, z, v, livre) => { M.arv.push({ x, z, mata: !!M.naMata, v: v == null ? Math.floor(rnd() * 3) : v, giro: Math.floor(rnd() * 4) * Math.PI / 2 }); if (!livre) col(x - 0.32, x + 0.32, z - 0.32, z + 0.32); };
    const ocupado = (x0, x1, z0, z1) => S.col.some((b) => b.x1 > x0 && b.x0 < x1 && b.z1 > z0 && b.z0 < z1);   // já existe alguma coisa ali (outro arquivo montou primeiro)
    function quintais() {
      const G = M.E, L = M.lotes, linhas = new Map(); for (const l of L) { const k = Math.round(l.r.z0); let q = null; for (const [z, v] of linhas) if (Math.abs(z - k) < 2) q = v; if (!q) linhas.set(k, q = []); q.push(l); }
      let g = 0; const tipos = ['horta', 'varal', 'arvore', 'galinha', 'churras', 'lenha', 'piscina', 'tanque', 'cao'];
      for (const F of linhas.values()) {                                    // o vão entre uma casa e a vizinha (3,6 m)
        F.sort((a, b) => a.r.x0 - b.r.x0); for (let i = 0; i + 1 < F.length; i++) {
          const a = F[i], b = F[i + 1], x0 = a.r.x1, x1 = b.r.x0, vao = x1 - x0; if (vao < 2.6 || vao > 5) continue;
          const sa = a.frente > 0 ? a.L : -a.L, sb = b.frente > 0 ? b.L : -b.L, ea = a.k === 'S' && sa < 0 ? 0.9 : 0, eb = b.k === 'S' && sb > 0 ? 0.9 : 0, cx = (x0 + ea + x1 - eb) / 2, livre = vao - ea - eb, cz = (a.r.z0 + a.r.z1) / 2, fr = a.frente, zz = cz - fr * 0.6;   // a escada do sobrado ocupa um lado
          if (livre < 2.4) { for (const s of [-1, 1]) vaso(G, cx, cz + s * 1.2, 0.8, null, pk(['#e8354a', '#f2c230', '#f29ac0'])); continue; }
          const t = tipos[g++ % tipos.length]; if (ocupado(cx - 0.9, cx + 0.9, zz - 1.2, zz + 1.2)) continue;
          if (t === 'horta') canteiro(G, cx, zz, 1.5, 2.8); else if (t === 'varal') varal(G, cx, zz, 3.4, 'z'); else if (t === 'arvore') { plantar(cx, zz, 3); for (let k = 0; k < 4; k++) G.box(0.14, 0.12, 0.14, '#f08a24', cx - 0.8 + rnd() * 1.6, 0, zz - 0.8 + rnd() * 1.6); } else if (t === 'galinha') galinheiro(G, cx, zz); else if (t === 'churras') { churrasqueira(G, cx, zz - fr * 0.9, fr > 0 ? 0 : Math.PI); com(G, 15, () => { G.box(1.4, 0.07, 0.4, '#a87844', cx, 0.42, zz + fr * 0.9); for (const s of [-0.55, 0.55]) G.box(0.1, 0.42, 0.34, '#7a5230', cx + s, 0, zz + fr * 0.9); }); col(cx - 0.7, cx + 0.7, zz + fr * 0.9 - 0.22, zz + fr * 0.9 + 0.22); } else if (t === 'lenha') { lenha(G, cx, zz); vaso(G, cx, zz + fr * 1.4, 0.7); } else if (t === 'piscina') piscininha(G, cx, zz); else if (t === 'tanque') tanque(G, cx - 0.2, zz); else casinhaCao(G, cx, zz, fr > 0 ? 0 : Math.PI);
        }
      }
      for (const l of L) {                                                  // os fundos: um muro baixo no meio do quarteirão e o que cabe na frente dele
        const zb = l.frente > 0 ? l.r.z0 : l.r.z1, para = l.frente > 0 ? -1 : 1, vao = (q) => (l.frente > 0 ? l.r.z0 - q.r.z1 : q.r.z0 - l.r.z1), viz = L.find((q) => q !== l && Math.abs(q.r.x0 - l.r.x0) < 2 && vao(q) > 0.5 && vao(q) < 7); if (l.k === 'O' && l.est < 2) obraNoChao(G, l); if (!viz) continue;
        const dist = vao(viz), meio = zb + para * dist / 2, xc = (l.r.x0 + l.r.x1) / 2; if (l.frente > 0 && !ocupado(l.r.x0, l.r.x1, meio - 0.2, meio + 0.2)) muroBaixo(G, l.r.x0, l.r.x1, meio, 1.05, pk(['#d8cdb0', '#c9b89a', '#cfd6cf', '#d8b8a0']));
        if (dist > 5) { const zq = zb + para * 1.55, q = l.n % 4; if (ocupado(l.r.x0, l.r.x1, Math.min(zb + para * 0.2, meio - para * 0.3), Math.max(zb + para * 0.2, meio - para * 0.3))) continue; if (q === 0) { varal(G, xc + 0.6, zq, 3.6, 'x'); casinhaCao(G, xc - 2.5, zq, l.frente > 0 ? Math.PI : 0); } else if (q === 1) { canteiro(G, xc - 1.4, zq, 3.0, 1.2); tanque(G, xc + 2.0, zb + para * 0.5); } else if (q === 2) { plantar(xc - 1.6, zq, 3); lenha(G, xc + 1.9, zq); } else { churrasqueira(G, xc + 2.2, zq, l.frente > 0 ? 0 : Math.PI); canteiro(G, xc - 1.6, zq, 2.4, 1.2); } }
        else { const z1 = zb + para * 0.34; vaso(G, xc + 2.4, z1, 0.7, null, pk(['#e8354a', '#f2c230', '#8a5ac0'])); com(G, 10, () => cil(G, xc - 2.7, z1, 0.24, 0, 0.66, pk(['#7a8088', '#3a64b8', '#2f7a4d']), 8, 0.26)); if (l.n % 2) com(G, 15, () => { G.box(1.2, 0.05, 0.3, '#a87844', xc + 0.6, 0.9, zb + para * 0.18); for (const s of [-0.4, 0, 0.4]) G.box(0.16, 0.2, 0.16, '#b0562e', xc + 0.6 + s, 0.95, zb + para * 0.18); }); }
      }
      if (!ocupado(41, 47.8, 55, 60.6)) { const x = 44.4, z = 57.8; for (const s of [-1, 1]) for (const a of [-0.9, 0.9]) G.box(0.3, 0.1, 0.14, s > 0 ? '#c8352b' : '#3a64b8', x + a, 0, z + s * 2.3); G.box(0.24, 0.24, 0.24, '#f4f4ec', x + 0.4, 0, z - 0.6); G.box(0.12, 0.12, 0.26, '#1c1c1f', x + 0.4, 0.06, z - 0.6); }   // o lote vago: o golzinho de chinelo
      carro(G, -88, -61.6, 0, '#c9a24a', true); carro(G, 51.2, 57.4, Math.PI / 2, '#7a9ab0', false);
    }
    function obraNoChao(G, l) { const s = l.frente, xc = (l.r.x0 + l.r.x1) / 2, zf = s > 0 ? l.r.z1 : l.r.z0, e = (s > 0 ? l.L : -l.L), u = xc + e * 0.35; cil(G, u, zf + s * 1.3, 0.8, 0, 0.5, '#d9bd84', 7, 0.12); com(G, 4, () => { for (let i = 0; i < 12; i++) G.box(0.4, 0.18, 0.2, i % 3 ? '#b5623c' : '#a5562f', xc - e * 3.0 + ((i % 3) - 1) * 0.42, Math.floor(i / 6) * 0.19, zf + s * (2.2 + (Math.floor(i / 3) % 2) * 0.22)); }); col(u - 0.6, u + 0.6, zf + s * 0.7, zf + s * 1.9); }   // a areia e os tijolos

    // ================================================================ PEÇAS QUE SE REPETEM NOS LUGARES NOVOS
    function cercaMad(G, x0, z0, x1, z1, h, cor, vaos) {                    // cerca de madeira reta (ao longo de x ou de z); vaos: [a, b] em metros do eixo
      const Ex = Math.abs(x1 - x0) > Math.abs(z1 - z0), a = Ex ? Math.min(x0, x1) : Math.min(z0, z1), b = Ex ? Math.max(x0, x1) : Math.max(z0, z1), cortes = [a]; for (const v of (vaos || []).slice().sort((p, q) => p[0] - q[0])) cortes.push(v[0], v[1]); cortes.push(b);
      com(G, 15, () => { for (let i = 0; i + 1 < cortes.length; i += 2) { const p = cortes[i], q = cortes[i + 1], L = q - p; if (L < 0.2) continue; const n = Math.max(1, Math.round(L / 2.1)), mx = Ex ? (p + q) / 2 : x0, mz = Ex ? z0 : (p + q) / 2; for (let k = 0; k <= n; k++) G.box(0.13, h, 0.13, escurece(cor, 0.85), Ex ? p + L * k / n : x0, 0, Ex ? z0 : p + L * k / n); for (const y of h > 1.1 ? [0.35, 0.75, h - 0.2] : [h * 0.42, h * 0.84]) G.box(Ex ? L : 0.06, 0.12, Ex ? 0.06 : L, cor, mx, y, mz); if (Ex) col(p, q, z0 - 0.08, z0 + 0.08); else col(x0 - 0.08, x0 + 0.08, p, q); } });
    }
    function banco(G, x, z, fx, fz, cor) { const ao = fx !== 0, lx = ao ? 0.5 : 1.8, lz = ao ? 1.8 : 0.5; com(G, 15, () => { G.box(lx, 0.1, lz, cor || '#8a5a2b', x, 0.42, z); G.box(ao ? 0.08 : 1.8, 0.4, ao ? 1.8 : 0.08, cor || '#8a5a2b', x - fx * 0.22, 0.6, z - fz * 0.22); for (const s of [-0.7, 0.7]) G.box(ao ? 0.06 : 0.08, 0.2, ao ? 0.08 : 0.06, '#5b3a22', x - fx * 0.22 + (ao ? 0 : s), 0.46, z - fz * 0.22 + (ao ? s : 0)); }); com(G, 21, () => { for (const s of [-0.7, 0.7]) G.box(ao ? 0.4 : 0.12, 0.42, ao ? 0.12 : 0.4, '#9a968c', x + (ao ? 0 : s), 0, z + (ao ? s : 0)); }); col(x - lx / 2, x + lx / 2, z - lz / 2, z + lz / 2); for (const t of [-0.45, 0.45]) assento(x + (ao ? 0 : t), z + (ao ? t : 0), fx, fz, 0.52, 'banco'); }
    function poste(x, z, h, r) { const G = M.E; h = h || 4; com(G, 10, () => { G.box(0.14, h, 0.14, '#3f4348', x, 0, z); G.box(0.34, 0.1, 0.34, '#3f4348', x, h + 0.4, z); }); M.LG.box(0.42, 0.4, 0.42, '#f4efc8', x, h, z); S.lampadas.push({ x, y: h + 0.15, z, px: x, pz: z, r: r || 4.8 }); col(x - 0.14, x + 0.14, z - 0.14, z + 0.14); }
    const cone = (G, x, z, c) => { G.box(0.3, 0.04, 0.3, c || '#e8742a', x, 0, z); cil(G, x, z, 0.12, 0.04, 0.36, c || '#e8742a', 6, 0.03); };
    // (8.18.0, defeito do Herick: "tipo pneus (...) não estão formando círculos completos") um aro fechado: a borda de fora, a de dentro e as duas faces.
    //   em pé (o letreiro da oficina): anel(G, x, y, z, raio de fora, raio de dentro, largura, cor, n) · deitado no chão: pneu
    function anel(G, x, y, z, R, r, e, cor, n, deitado) {
      const p = (a, q, u) => (deitado ? [x + Math.cos(a) * q, y + u, z + Math.sin(a) * q] : [x + Math.cos(a) * q, y + Math.sin(a) * q, z + u]), nr = (a, s) => (deitado ? [Math.cos(a) * s, 0, Math.sin(a) * s] : [Math.cos(a) * s, Math.sin(a) * s, 0]), h = e / 2, esc = escurece(cor, 0.8);
      for (let i = 0; i < n; i++) { const a = i / n * 6.283186, b = (i + 1) / n * 6.283186, m = (a + b) / 2; G.quad(p(a, R, -h), p(b, R, -h), p(b, R, h), p(a, R, h), cor, nr(m, 1)); G.quad(p(a, r, -h), p(b, r, -h), p(b, r, h), p(a, r, h), esc, nr(m, -1)); for (const s of deitado ? [1] : [1, -1]) G.quad(p(a, r, s * h), p(b, r, s * h), p(b, R, s * h), p(a, R, s * h), cor, deitado ? [0, 1, 0] : [0, 0, s]); }
    }
    function pneu(G, x, z, y, r, cor) { r = r || 0.36; y = y || 0; com(G, 22, () => anel(G, x, y + 0.11, z, r, r * 0.52, 0.22, cor || '#1f1f22', 12, true)); }
    function bola(G, x, z, y) { G.box(0.24, 0.24, 0.24, '#f4f4ec', x, y || 0, z); G.box(0.12, 0.12, 0.26, '#1c1c1f', x, (y || 0) + 0.06, z); G.box(0.26, 0.12, 0.12, '#1c1c1f', x, (y || 0) + 0.06, z); }

    // ---- as ÁRVORES novas: 5 formas (0 a 2 copas da mata, 3 a frutífera do quintal, 4 a palmeira). A copa é instância; a que fica entre a câmera e o jogador some e no lugar dela entra uma igual, transparente
    function geoArvore(v) {
      const Tr = new Geo(), Co = new Geo(); Tr.gt = 1; Co.gt = 1; const r = semente(77 + v * 13), V = [['#2f6a2c', '#3f7a33', '#4f8a3a'], ['#3a7030', '#4a8238', '#5a9a44'], ['#356b2c', '#447c36', '#6aa544'], ['#4f8a3a', '#5a9a44', '#6cae4a'], ['#4a8a3a', '#5fa048', '#3f7a33']][v];
      if (v === 4) { const h = 5.4; for (let i = 0; i < 6; i++) Tr.box(0.3 - i * 0.02, h / 6 + 0.02, 0.3 - i * 0.02, i % 2 ? '#8a6a48' : '#7a5a3a', Math.sin(i * 0.25) * 0.12, i * h / 6, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28318, c = Math.cos(a), s = Math.sin(a), p = (d, y, l) => [c * d - s * l, h + y, s * d + c * l]; for (const [d0, y0, d1, y1, l0, l1] of [[0, 0.1, 1.1, 0.35, 0.1, 0.34], [1.1, 0.35, 2.2, -0.55, 0.34, 0.08]]) for (const f of [1, -1]) Co.quad(p(d0, y0, -l0), p(d1, y1, -l1), p(d1, y1, l1), p(d0, y0, l0), V[i % 3], [0, f, 0]); } Tr.box(0.26, 0.24, 0.26, '#7a4a20', 0.16, h - 0.24, 0.14); Tr.box(0.24, 0.22, 0.24, '#8a5a2a', -0.15, h - 0.22, -0.1); return { Tr, Co, topo: h + 0.6, base: h - 0.6, raio: 2.3 }; }
      const alto = v === 3 ? 1.5 : [3.1, 2.7, 3.6][v], n = v === 3 ? 2 : 3; Tr.box(0.42, alto + 0.5, 0.42, '#5f4226', 0, 0, 0); Tr.box(0.6, 0.3, 0.6, '#54391f', 0, 0, 0); if (v !== 3) { Tr.box(0.9, 0.16, 0.16, '#5f4226', 0.4, alto - 0.5, 0); Tr.box(0.16, 0.16, 0.8, '#5f4226', 0, alto - 0.9, -0.35); }
      let y = alto; for (let i = 0; i < n; i++) { const s = (v === 3 ? 2.3 : 2.9) - i * 0.65; Co.box(s, 1.2, s * 0.92, V[i % 3], (r() - 0.5) * 0.4, y, (r() - 0.5) * 0.4); Co.box(s * 0.55, 0.9, s * 1.16, V[(i + 1) % 3], (r() - 0.5) * 0.3, y + 0.14, (r() - 0.5) * 0.3); y += 0.98; } if (v === 3) for (let i = 0; i < 8; i++) { const a = r() * 6.28; Co.box(0.22, 0.22, 0.22, '#f08a24', Math.cos(a) * 1.22, alto + 0.2 + r() * 1.2, Math.sin(a) * 1.16); } return { Tr, Co, topo: y + 0.3, base: alto, raio: v === 3 ? 1.3 : 1.6 };
    }
    // a esfera que envolve todas as cópias de uma instância: sem ela o three só olha a forma na origem (sumia, ou precisava desenhar sempre)
    function esfera(g, L, folga) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const a of L) { x0 = Math.min(x0, a.x); x1 = Math.max(x1, a.x); z0 = Math.min(z0, a.z); z1 = Math.max(z1, a.z); } g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, 3, (z0 + z1) / 2), Math.hypot(x1 - x0, z1 - z0) / 2 + (folga || 6)); }
    const buffer = (G) => { const b = guardar(new THREE.BufferGeometry()); b.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(G.n, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(G.c, 3)); return b; };
    function plantarTudo() {
      const g = S.grupo, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), cima = new THREE.Vector3(0, 1, 0), Tr = new Geo(), tom = new THREE.Color(); let base = null;
      for (let v = 0; v < 5; v++) for (const reg of [0, 1]) { const L = M.arv.filter((a) => a.v === v && (a.mata ? 1 : 0) === reg); if (!L.length) continue; const A = geoArvore(v); for (const a of L) juntar(Tr, A.Tr, a.x, a.z, a.giro); const co = new THREE.InstancedMesh(buffer(A.Co), MAT, L.length); esfera(co.geometry, L); base = base || co.geometry; L.forEach((a, i) => { a.i = i; a.co = co; a.y0 = A.base; a.y1 = A.topo; a.raio = A.raio; a.m = m4.compose(p.set(a.x, 0, a.z), q.setFromAxisAngle(cima, a.giro), e).clone(); co.setMatrixAt(i, a.m); co.setColorAt(i, tom.setScalar(0.86 + rnd() * 0.2)); });   // (toda instância tem cor: no three r128, uma com e outra sem no mesmo material param o desenho)
        co.instanceMatrix.needsUpdate = true; g.add(co); }
      if (!base) return; const t = Tr.malha(MAT); guardar(t.geometry); g.add(t);
      const matF = guardar(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.28, depthWrite: false })), fant = []; for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(base, matF); f.visible = false; f.renderOrder = 11; f.matrixAutoUpdate = false; f.userData.fixo = true; g.add(f); fant.push({ m: f, a: null }); } M.mata = { fant, zero: new THREE.Matrix4().makeScale(0, 0, 0), t: 0 };
    }
    function cruzaCopa(a, cx, cy, cz, tx, ty, tz) { let t0 = 0, t1 = 1; const eixo = (o, d, lo, hi) => { if (Math.abs(d) < 1e-6) return o >= lo && o <= hi; let p = (lo - o) / d, q = (hi - o) / d; if (p > q) { const k = p; p = q; q = k; } if (p > t0) t0 = p; if (q < t1) t1 = q; return t0 <= t1; }; return eixo(cx, tx - cx, a.x - a.raio, a.x + a.raio) && eixo(cy, ty - cy, a.y0, a.y1) && eixo(cz, tz - cz, a.z - a.raio, a.z + a.raio); }
    const TAPA = [];
    function tickMata(dt) {
      const Q = M.mata; if (!Q || (Q.t -= dt) > 0) return; Q.t = 0.09; const J = S.jog, cam = api.camera(); if (!J || !cam) return; const cx = cam.position.x - OX, cy = cam.position.y, cz = cam.position.z; TAPA.length = 0;
      if (!S.camCena) for (const a of M.arv) { if (Math.abs(a.x - J.x) > 14 || Math.abs(a.z - J.z) > 14) continue; if (cruzaCopa(a, cx, cy, cz, J.x, J.y + 1.2, J.z) || cruzaCopa(a, cx, cy, cz, J.x, J.y + 0.2, J.z) || (Math.hypot(a.x - cx, a.z - cz) < a.raio + 1.7 && cy > a.y0 - 1 && cy < a.y1 + 1)) TAPA.push(a); }   // a que tapa o jogador ou a que está em cima da câmera
      for (const f of Q.fant) if (f.a && !TAPA.includes(f.a)) { f.a.co.setMatrixAt(f.a.i, f.a.m); f.a.co.instanceMatrix.needsUpdate = true; f.a.fant = null; f.a = null; f.m.visible = false; }
      for (const a of TAPA) { if (a.fant) continue; let f = null; for (const k of Q.fant) if (!k.a) { f = k; break; } if (!f) break; f.a = a; a.fant = f; f.m.geometry = a.co.geometry; f.m.matrix.copy(a.m); f.m.matrixWorldNeedsUpdate = true; f.m.visible = true; a.co.setMatrixAt(a.i, Q.zero); a.co.instanceMatrix.needsUpdate = true; }
    }

    // ================================================================ O CHÃO: pintado na textura da cidade (|z| até 76) e nas duas faixas de fora (76 a 93)
    //   P = { gx, gz (do mundo para o desenho), sx, sz (pixels por metro), z0, z1 (o trecho que este desenho tem) }
    function celulas(g, P, x0, x1, z0, z1, tons, dentro, seed) { const r = semente(seed || 1), c = 0.6; z0 = Math.max(z0, P.z0); z1 = Math.min(z1, P.z1); if (z1 <= z0) return; for (let x = Math.floor(x0 / c) * c; x < x1; x += c) for (let z = Math.floor(z0 / c) * c; z < z1; z += c) { const t = r(); if (!dentro(x + c / 2, z + c / 2, r)) continue; g.fillStyle = tons[Math.floor(t * tons.length)]; g.fillRect(Math.floor(P.gx(x)), Math.floor(P.gz(z)), Math.ceil(c * P.sx), Math.ceil(c * P.sz)); } }
    const ret = (g, P, r, cor) => { const z0 = Math.max(r.z0, P.z0), z1 = Math.min(r.z1, P.z1); if (z1 <= z0) return; g.fillStyle = cor; g.fillRect(P.gx(r.x0), P.gz(z0), (r.x1 - r.x0) * P.sx, (z1 - z0) * P.sz); };
    function lajotas(g, P, r, cor, cor2, m) { m = m || 1.2; ret(g, P, r, cor); for (let i = 0, x = r.x0; x < r.x1 - 0.01; x += m, i++) for (let j = 0, z = r.z0; z < r.z1 - 0.01; z += m, j++) if ((i + j) % 2) ret(g, P, Rt(x, Math.min(x + m, r.x1), z, Math.min(z + m, r.z1)), cor2); }
    const elipse = (cx, cz, rx, rz, j) => (x, z, r) => Math.hypot((x - cx) / rx, (z - cz) / rz) < 1 - r() * (j == null ? 0.09 : j), caixa = (r, j) => (x, z, q) => x > r.x0 + q() * (j || 0) && x < r.x1 - q() * (j || 0) && z > r.z0 + q() * (j || 0) && z < r.z1 - q() * (j || 0);
    function distLinha(x, z, T_) { let bd = 1e9; for (let i = 0; i + 1 < T_.length; i++) { const a = T_[i], b = T_[i + 1], vx = b[0] - a[0], vz = b[1] - a[1], u = clampB(((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz || 1), 0, 1); bd = Math.min(bd, Math.hypot(a[0] + vx * u - x, a[1] + vz * u - z)); } return bd; }
    const CIM = ['#b8b2a2', '#b2ac9c', '#beb8a8', '#aea898'], tinta = { celulas, ret, lajotas, elipse, caixa, CIM, TT: TONS_TERRA, distLinha };
    function pintarTudo(g, P) {
      if (LU) LU.pintar(g, P, tinta); if (FE) FE.pintar(g, P, tinta);
      for (const l of M.lotes) {                                            // os quintais, a entrada da porta e a da garagem
        const xc = (l.r.x0 + l.r.x1) / 2, zf = l.frente > 0 ? l.r.z1 : l.r.z0, zb = l.frente > 0 ? l.r.z0 : l.r.z1, s = l.frente > 0 ? 1 : -1, px = xc + s * l.L * 1.84, gx = xc - s * l.L * 2.1, faixa = (a, b) => [Math.min(a, b), Math.max(a, b)];
        celulas(g, P, px - 0.9, px + 0.9, ...faixa(zf, zf + s * 4.2), TONS_TERRA, (x, z, r) => Math.abs(x - px) < 0.62 + r() * 0.3, 80 + l.n); if (l.k === 'G') celulas(g, P, gx - 1.4, gx + 1.4, ...faixa(zf - s * 1.1, zf + s * 4.2), CIM, (x) => Math.abs(x - gx) < 1.2, 140 + l.n); celulas(g, P, l.r.x0, l.r.x1, ...faixa(zb, zb - s * 1.7), TONS_TERRA, (x, z, r) => r() < 0.5, 200 + l.n);
      }
      celulas(g, P, 40.6, 48.2, 54, 61.4, TONS_TERRA, elipse(44.4, 57.8, 3.6, 3.6, 0.15), 299);
    }
    function faixas(g3) {                                                    // as duas faixas de fora numa textura só (metade de cima: o norte; metade de baixo: o sul)
      const W = 2048, H = 256, L = BORDA_Z - 76, sx = W / 240, sz = (H / 2) / L, tex = guardar(texCanvas(W, H, (g) => { const r = semente(8877); for (const [z0, z1, y0] of [[-BORDA_Z, -76, 0], [76, BORDA_Z, H / 2]]) { const P = { gx: (x) => (x + 120) * sx, gz: (z) => (z - z0) * sz + y0, sx, sz, z0, z1 }; g.save(); g.beginPath(); g.rect(0, y0, W, H / 2); g.clip(); g.fillStyle = '#78a54c'; g.fillRect(0, y0, W, H / 2); api.quadradinhosGrama(g, r, -120, z0, 240, L, P.gx, P.gz, sx, sz, false); pintarTudo(g, P); g.restore(); } granular(g, W, H, 0.12, r); }, true)); M.faixaImg = tex.image;
      const D = { p: [], n: [], u: [], i: [] }; [[-BORDA_Z, -76, 1, 0.5], [76, BORDA_Z, 0.5, 0]].forEach(([z0, z1, v0, v1], k) => { D.p.push(-120, 0, z0, 120, 0, z0, 120, 0, z1, -120, 0, z1); for (let i = 0; i < 4; i++) D.n.push(0, 1, 0); D.u.push(0, v0, 1, v0, 1, v1, 0, v1); D.i.push(k * 4, k * 4 + 2, k * 4 + 1, k * 4, k * 4 + 3, k * 4 + 2); }); const q = guardar(new THREE.BufferGeometry()); q.setAttribute('position', new THREE.Float32BufferAttribute(D.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(D.n, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(D.u, 2)); q.setIndex(D.i);
      const m = guardar(new THREE.MeshLambertMaterial({ map: tex })); m.userData.gfxChao = [1 / 240, sz / H]; m.userData.gfxBorda = 2; const ms = new THREE.Mesh(q, m); ms.userData.fixo = true; g3.add(ms);
    }
    function pintarChao() { const c = S.chaoImg, g = c.getContext('2d'), sx = c.width / 240, sz = c.height / 152; pintarTudo(g, { gx: (x) => (x + 120) * sx, gz: (z) => (z + 76) * sz, sx, sz, z0: -76, z1: 76 }); }   // depois das casas prontas (o quintal de cada uma), antes do primeiro desenho
    // o mapa 2D: as faixas de fora (fx, fz: do mundo para a tela)
    function desenharFaixas(g, fx, fz) { const I = M.faixaImg; if (!I) return; const w = fx(120) - fx(-120); g.drawImage(I, 0, 0, I.width, I.height / 2, fx(-120), fz(-BORDA_Z), w, fz(-76) - fz(-BORDA_Z)); g.drawImage(I, 0, I.height / 2, I.width, I.height / 2, fx(-120), fz(76), w, fz(BORDA_Z) - fz(76)); }

    // ================================================================ O QUE O cidade.js CHAMA
    let tDito = 0; function dizer(k) { api.aviso(T(k)); const n = ++tDito; setTimeout(() => { if (n === tDito && S.ativo) try { api.aviso(''); } catch (e) { /* saiu da cidade */ } }, 3600); }
    const K = { M, P: PLANTA, X, Rt, rnd, pk, clampB, col, juntar, sub, com, cil, fio, predio, placaSolta, corpo, venezianas, vaso, telheiro, bicicleta, varal, canteiro, lenha, galinheiro, muroBaixo, casinhaCao, carro, plantar, cercaMad, banco, poste, cone, pneu, anel, bola, buffer, esfera, distLinha, dizer, BRANCO };
    const LU = Lugares ? Lugares.criar(api, K) : null, FE = Festas ? Festas.criar(api, K) : null;
    function montar(g) {
      if (LU) LU.montar(g); if (FE) FE.montarTerreiro(); quintais(); if (LU) LU.mata();
      for (const [x, z] of [[-108, -61.2], [-92.6, -61.2], [-40, -61.2], [6, -61.2], [40, -61.2], [-24, 67.3], [9.0, 62.6], [46, 67.3], [-114.8, 43]]) poste(x, z, 4.4, 5); plantarTudo();
      emPedacos(M.E, g); const l = M.LG.malha(S.lampMat); guardar(l.geometry); g.add(l); M.E = new Geo(); M.LG = new Geo(); if (FE) FE.montar(); pintarChao(); faixas(g);
    }
    // OS DETALHES (cercas, quintais, brinquedos, canteiros) em quadrados de 34 m, desenhados só até ALCANCE metros da câmera: ao longe eles somem no
    //   horizonte e não valem o desenho. As casas, os prédios, as árvores, as luzes e os brinquedos do parque continuam até o fim da vista.
    const ALCANCE = 78;
    function emPedacos(G, g) {
      const T_ = 34, C = new Map(), P = G.p; for (let k = 0; k < P.length; k += 9) { const cx = (P[k] + P[k + 3] + P[k + 6]) / 3, cz = (P[k + 2] + P[k + 5] + P[k + 8]) / 3, id = Math.floor(cx / T_) + ',' + Math.floor(cz / T_); let L = C.get(id); if (!L) C.set(id, L = { p: [], n: [], c: [], x: (Math.floor(cx / T_) + 0.5) * T_, z: (Math.floor(cz / T_) + 0.5) * T_ }); for (let i = k; i < k + 9; i++) { L.p.push(P[i]); L.n.push(G.n[i]); L.c.push(G.c[i]); } }
      M.pedacos = M.placas; for (const L of C.values()) { const m = new THREE.Mesh(buffer(L), MAT); m.userData.fixo = true; m.matrixAutoUpdate = false; g.add(m); M.pedacos.push({ m, x: L.x, z: L.z }); }
    }
    let tPed = 0; function tickPedacos(dt) { if ((tPed -= dt) > 0 || !M.pedacos) return; tPed = 0.25; const cam = api.camera(); if (!cam) return; const cx = cam.position.x - OX, cz = cam.position.z; for (const q of M.pedacos) { const v = M.tudo || Math.hypot(Math.max(0, Math.abs(q.x - cx) - 17), Math.max(0, Math.abs(q.z - cz) - 17)) < ALCANCE; if (q.m.visible !== v) { q.m.visible = v; q.m.matrixWorldNeedsUpdate = true; } } }
    function tudo(v) { M.tudo = v; tPed = 0; if (v && FE) FE.tick(0, S.dados.hora); if (v && M.pedacos) for (const q of M.pedacos) { q.m.visible = true; q.m.matrixWorldNeedsUpdate = true; } }   // a foto do mapa (carreira.js) mostra tudo
    const altura = (x, z) => (LU ? LU.altura(x, z) : null);
    const semGrama = (x, z) => { for (const r of M.semGrama) if (x > r.x0 - 0.8 && x < r.x1 + 0.8 && z > r.z0 - 0.8 && z < r.z1 + 0.8) return true; return distLinha(x, z, TRILHA) < 1.4; };
    const aberto = (nome) => { const H = HORAS[nome]; return !H || (H.dias.includes(api.diaSemana()) && S.dados.hora >= H.abre && S.dados.hora < H.fecha); };
    function alvos(v) { if (LU) LU.alvos(v); if (FE) FE.alvos(v); }
    function tick(dt, hora) { if (!S.jog) return; if (LU) LU.tick(dt, hora); if (FE) FE.tick(dt, hora); }
    function depois(dt) { tickPedacos(dt); tickMata(dt); if (LU && LU.depois) LU.depois(); }                  // chamado depois da câmera da cidade (antes dela, a posição ainda é a do quadro do jogo)
    const marcos = () => [{ id: 'escolinha', nome: T(X('Escolinha de futebol', 'Football school', 'Escuelita de fútbol', 'Scuola calcio', 'École de foot')), x: 28, z: -77, raio: 18 }, { id: 'chacara', nome: T(X('Chácara dos bichos', 'Animal farm', 'Granja de los animales', 'Fattoria degli animali', 'Ferme des animaux')), x: -101, z: -76, raio: 16 }, { id: 'terreiro', nome: T(X('Terreiro de festa', 'Party ground', 'Terreno de fiestas', 'Spiazzo delle feste', 'Terrain de fête')), x: -1, z: 80, raio: 18 }, { id: 'pista', nome: T(X('Pista de manobra', 'Stunt track', 'Pista de trucos', 'Pista acrobatica', 'Piste de figures')), x: 101, z: 80, raio: 16 }, { id: 'mirante', nome: T(X('Mirante', 'Lookout', 'Mirador', 'Belvedere', 'Belvédère')), x: -116, z: 86, raio: 9 }, { id: 'campinho', nome: T(X('Campinho esquecido', 'Forgotten pitch', 'Canchita olvidada', 'Campetto dimenticato', 'Petit terrain oublié')), x: -99, z: 77, raio: 9 }];
    function limpar() { if (FE) FE.limpar(); if (LU) LU.limpar(); M.mata = null; }
    return { casa, montar, altura, semGrama, alvos, tick, depois, marcos, desenharFaixas, aberto, tudo, limpar, modelo: (esp, k) => { M.casasEsp[esp] = k; }, _M: M, _festa: (q) => FE && FE.forcar(q), LU, FE };
  }

  window.FutebolJS.registrarFase({ id: 'bairro', nome: 'O bairro da cidadezinha', nucleoMinimo: '8.4.2', iniciar: async () => {}, criar, RUAS, PORTAS, PORTAS_ANIM, NOMES, HORAS, rede, BORDA_Z });
})();
