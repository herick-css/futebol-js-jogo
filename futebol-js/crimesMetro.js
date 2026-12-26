/* =====================================================================
   FUTEBOL JS · crimesMetro.js · (8.1.15, pedido do Herick) AS ESCOLHAS RUINS, A BLITZ E AS PRISÕES COM PENAS DIFERENTES
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'crimesMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem cria é o metropole.js
     (M.cri = criar({...})), que chama evento() no mapa; o cidade.js chama tickRua(); o barMetro.js e o cassinoMetro.js chamam blitz() na volta de quem bebeu.
     Os textos são do crimesFalas.js.
   - O PEDIDO: "ser preso em outras situações e a pena variar dependendo do crime, como ser pego dirigindo bêbado, policial pedindo teste de bafômetro (não pode
     acontecer junto com o acidente, ou um ou outro). Situações em que o jogador tem que fazer propositalmente uma escolha ruim. Falas reativas, reportagem,
     comentários, considerando se estamos com um NPC ou não. Pagar um imposto certinho ou sonegar, um jogador sugerir um esquema, propaganda para uma casa de
     apostas suspeita... uma chance de ser preso em cenários e com penas diferentes."
   - AS PROPOSTAS: a cada 9 a 16 dias, uma pessoa oferece alguma coisa errada (o imposto, a cada 90 dias). O jogador ESCOLHE: aceitar, recusar, denunciar
     ou, se namora, ligar antes para a pessoa (o conselho dela; quem não ouve escuta depois).
   - O CAMINHO de quem aceitou: 25 a 80 dias depois, um sorteio (a chance de cada crime, mais os antecedentes): esquecido, ou A INVESTIGAÇÃO (a delegacia: confessar,
     negar, entregar os nomes ou pagar advogado); 10 dias depois, O JULGAMENTO (a última palavra dele e a pena). Racha, briga, blitz e suborno são flagrante.
   - A BLITZ: quem dirige bêbado bate (25%, como já era) OU, se não bateu, pode cair na blitz (30%). Nunca os dois. A carteira suspensa tira o veículo (metropole.js: meuVeic).
   - A PENA: de uma noite a 5 anos (pena()). Menos de 10 meses: o clube suspende o contrato e joga sem ele (metro.licencasHist com prisao: true; o serieb.js não paga
     o salário). A partir de 10 meses: perde o clube e volta num da Série B (serieb.js: metroApi.prisao). A cela, o portão e a calçada são os do pensaoMetro.js.
   - QUEM ESTÁ COM ELE: as falas mudam se namora, mora junto ou é casado, e se avisou antes. Pena de 10 meses ou mais para quem não ouviu o aviso (ou com menos de 45
     corações): ele volta e só tem um bilhete. As outras pessoas esperam.
   - SALVA em dados.crimes = { c: [{ id, k, dia, val, dz, st, op, jul, av, col }], us, prox, imp, ant, alc, lic, esc: { k, cr, dia }, entr, casa, den, saindo, vistos }.
     Save antigo abre: nasce vazio.
   - DESEMPENHO: nada roda por quadro fora das cenas (as luzes da viatura piscam por um temporizador que acaba com a cena). Cada cenário é uma malha só, mais a dos veículos.
   ===================================================================== */
(function () {
  'use strict';
  const pick = (l) => l[Math.floor(Math.random() * l.length)], ent = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const CH_BLITZ = 0.3, LONGA = 10, MES_REINC = { alcool: 6, briga: 4, racha: 8 }, FIANCA = { alcool: 2000, briga: 1500, racha: 3000 }, NAO_PAGA = { alcool: 1, briga: 0.5, racha: 2 };

  function criar(C) {
    // C = { api, M, t, dd, mt, info, SB, card, gravar, passar, sala, pronto, pxl, PISO, K, fechar, abrirMapa, sentarEm, emPe, legenda, meuVeic, modeloVeiculo, voltaBebado, diaCerto, dormirAgora, F (crimesFalas.js) }
    const { api, M, t, dd, mt, info, SB, card, gravar } = C, { CR, PROP, CONS, BIL, TX, MANCH, SITS, AMIGOS } = C.F, S = () => api.S(), L = { V: '', N: null, ev: false, t: 0, livre: 0, pr: null, vz: null };
    const D = () => { const d = dd(), c = (d.crimes = d.crimes || {}); c.c = c.c || []; c.us = c.us || []; if (c.prox == null) c.prox = (d.dia | 0) + ent(4, 8); if (c.imp == null) c.imp = (d.dia | 0) + ent(12, 24); return c; };
    const hoje = () => dd().dia | 0, RL = () => S() && S().rel, eu = () => (typeof PERSONAGEM !== 'undefined' && (PERSONAGEM.apelido || PERSONAGEM.nome)) || '', PEN = () => M.pen, NS = () => PEN()._fns, grande = () => !!(mt().ativa && !mt().vila);
    const num = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'), data = (dia) => { try { return Calendario.comAno(dd(), dia); } catch (e) { return String(dia); } }, clube = () => { const I = info(); return (I && I.time && I.time.nome) || ''; };
    const esperar = (ms) => (typeof Cena !== 'undefined' && Cena.esperar ? Cena.esperar(ms) : api.esperar(ms)), calar = () => { try { Dialogo.esconder(); } catch (e) { /* nada */ } }, esp = (e, n, m) => { try { Espectros.mover(e, n, m); } catch (er) { /* sem espectros */ } };
    const T_ = (k) => t(k), PZ = () => (RL() && RL()._t.POSE) || {}, P0 = () => PEN()._pose, ator = (id) => { const F = S().falantesExtra; return F && F[id] && F[id].A; }, par = () => { const R = RL(); return R ? R.oficial() : null; }, vinc = (o) => (o.casado ? 2 : o.mora ? 1 : 0);
    const amar = (o, n) => { try { api.Amizade.somar(o.id, n); } catch (e) { /* nada */ } }, coracoes = (o) => { try { return api.Amizade.pontos ? api.Amizade.pontos(o.id) : (dd().amizade || {})[o.id] | 0; } catch (e) { return 60; } }, conf = (n, m) => { try { const sb = SB(); if (sb && sb.lesaoApi) sb.lesaoApi.conf(n, m); } catch (e) { /* sem clube */ } };
    const pagar = (v) => { const d = dd(); v = Math.max(0, Math.min(Math.round(v), d.fakes | 0)); if (!d.devInfinito) d.fakes = (d.fakes | 0) - v; if (v) try { api.gastoNaTela(v); } catch (e) { /* sem hud */ } return v; }, ganhar = (v) => { dd().fakes = (dd().fakes | 0) + v; try { api.somDinheiro(); } catch (e) { /* sem som */ } };
    // a pena por extenso: uma noite, N dias, N meses, anos e meses (m em meses; 0 = uma noite)
    function dur(m) { if (m <= 0) return T_(TX.durN); if (m < 1) return t(TX.durD, Math.round(m * 30)); m = Math.round(m); if (m === 1) return T_(TX.dur1); if (m < 12) return t(TX.durM, m); const a = Math.floor(m / 12), r = m % 12, ta = a === 1 ? T_(TX.durA1) : t(TX.durA, a); return r ? t(TX.durE, ta, r === 1 ? T_(TX.dur1) : t(TX.durM, r)) : ta; }
    const pena = (m) => { const v = m * (1 + 0.5 * (D().ant | 0)); return Math.min(60, v >= 1 ? Math.round(v) : v); }, nomeCr = (k) => T_(CR[k].n), mai = (x) => x.charAt(0).toUpperCase() + x.slice(1);
    try { Fases.carregar('imprensa').then((m) => { if (m && m.addSits) m.addSits(SITS); }, () => {}); } catch (e) { /* sem a imprensa */ }

    // ================================================================== O JORNAL, AS REDES E A PERGUNTA NA ENTREVISTA
    function imgJornal(k) {
      const cv = document.createElement('canvas'); cv.width = 48; cv.height = 32; const g = cv.getContext('2d'), p = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, b = (x, y, cor) => { p(cor, x, y + 5, 7, 9); p('#946042', x + 1, y, 5, 5); p('#1c140f', x + 1, y - 1, 5, 2); };
      p('#e8e2d2', 0, 0, 48, 32); p('#2a2a2e', 2, 1, 44, 4); for (let i = 0; i < 5; i++) p('#a8a294', 31, 14 + i * 3, 14, 1); p('#6a6458', 31, 7, 14, 4); p('#6a6458', 2, 7, 27, 3); p({ blitz: '#141c30', preso: '#3a4458', abs: '#8ec5ea', solto: '#8a8e94' }[k] || '#4a3a3a', 2, 12, 27, 18);
      if (k === 'blitz') { p('#e8eaee', 4, 21, 14, 5); p('#e8eaee', 7, 18, 8, 3); p('#c8202e', 9, 16, 2, 2); p('#3a64e8', 11, 16, 2, 2); p('#1c1c1f', 6, 26, 3, 2); p('#1c1c1f', 13, 26, 3, 2); for (const x of [20, 24]) { p('#e8842a', x, 24, 3, 5); p('#f4f4f0', x, 26, 3, 1); } }
      else if (k === 'preso') { b(11, 16, '#c8352b'); p('#c9ced4', 11, 26, 7, 1); for (let i = 0; i < 6; i++) p('#22262e', 3 + i * 5, 12, 1, 18); } else if (k === 'solto' || k === 'abs') { b(12, 16, '#c8352b'); p('#5b5f66', 22, 13, 5, 17); p('#c9a043', 23, 21, 1, 2); }
      else { b(5, 16, '#c8352b'); p('#f4f2ea', 15, 15, 11, 13); for (let i = 0; i < 4; i++) p('#8a8478', 17, 17 + i * 2, 7, 1); p('#c8202e', 19, 24, 5, 2); } return cv;
    }
    async function manchete(k, txt, x) {                                    // k: inv, blitz, preso, multa, abs, solto · x: { cr, m, pop, tom }
      const sb = SB(); try { api.somCelular && api.somCelular(); } catch (e) { /* sem som */ }
      await card({ tit: T_(TX.jor), tela: imgJornal(k), txt: t(txt, eu().toUpperCase(), nomeCr(x.cr).toUpperCase(), dur(x.m || 0).toUpperCase()) });
      try { if (sb && sb.fama && x.pop) sb.fama.evento(x.pop, 'crime: ' + k); } catch (e) { /* sem clube */ }
      try { if (sb && sb.redes) sb.redes({ g: 'ev', s: 'cri_' + (k === 'multa' ? 'abs' : k), tom: x.tom || -1, extra: nomeCr(x.cr), grande: true }); } catch (e) { /* sem redes */ }
    }
    const pergunta = (id, k) => { try { const sb = SB(); if (sb && sb.evSit) sb.evSit(id, nomeCr(k)); } catch (e) { /* sem clube */ } D().entr = { dia: hoje(), id, k }; };
    const escandalo = (k, cr) => { const c = D(); c.esc = { k, cr, dia: hoje() }; c.vistos = {}; }, tecnico = (x) => { try { const sb = SB(), tc = sb && sb.tecnicoClube ? sb.tecnicoClube() : null; if (tc) api.mensagemCelular(tc.nome, t(x, eu())); } catch (e) { /* sem clube */ } };

    // ================================================================== OS CENÁRIOS ('mtCrime'): sala, garagem, blitz, delegacia, tribunal e beco
    const tem = (n) => n === 'mtCrime';
    function construir(A) {
      const V = L.V, k = C.K(), pxl = C.pxl, noite = dd().hora >= 18.2 || dd().hora < 5.8, P = L.pr || {}; let B = null, N = null;
      const SOC = (f) => (f ? 68 : 6), gente = (id, sem, f, x, z, yaw, roupa, cores, nome, o) => B.R.mtNpcs.push(Object.assign({ id, seed: sem, fem: !!f, x, z, yaw, roupa: roupa === 1 ? SOC(f) : roupa, cores, nome: nome || '', voz: f ? 0 : 3 }, o || {})), FARDA = ['#2a3f66', '#1c2436', '#c9a043', '#1c1c1f'];
      const quem = (x, z, yaw, senta) => { const q = CR[P.id] || {}; if (P.col) { const j = P.col.j, ap = {}; for (const kk of ['pele', 'cabelo', 'estilo', 'rosto', 'labio', 'barba', 'corBarba', 'enfeites']) if (j[kk] != null) ap[kk] = j[kk]; gente('crQ', 1, false, x, z, yaw, 5, q.cores, j.nome, { ap, senta }); } else gente('crQ', q.sem || 8101, q.fem, x, z, yaw, P.id === 'racha' || P.id === 'briga' ? 5 : 1, q.cores, q.quem, { senta }); };
      const carro = (Vv, cor, x, z, yaw, tx) => { const m = C.modeloVeiculo(A, Vv, cor, !!tx, noite); m.malha.position.set(x, 0, z); m.malha.rotation.y = yaw || 0; B.grupo.add(m.malha); return m; }, HATCH = { tipo: 'carro', min: 60, forma: { L: 3.5, est: 'hatch' } };
      const viatura = (cx, cz, yaw) => { carro(HATCH, '#e8eaee', cx, cz, yaw); if (Math.abs(Math.sin(yaw || 0)) > 0.5) B.box(1.94, 0.16, 1.36, '#2a4a8a', cx, 0.56, cz); else B.box(1.36, 0.16, 1.94, '#2a4a8a', cx, 0.56, cz);   /* (8.10.0) a faixa por fora das portas do modelo novo */ const s = Math.abs(Math.sin(yaw || 0)) > 0.5, az = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.34), new THREE.MeshBasicMaterial({ color: 0x3a6cff })), vm = new THREE.Mesh(az.geometry, new THREE.MeshBasicMaterial({ color: 0xff3a3a })); az.position.set(cx + (s ? 0.24 : -0.1), 1.93, cz + (s ? 0 : 0.24)); vm.position.set(cx + (s ? -0.24 : -0.1), 1.93, cz + (s ? 0 : -0.24)); B.grupo.add(az, vm); const lz = k.luz(B, 0x4a78ff, 0.7, 7, cx, 2.0, cz + 0.8); B.R.crSir = { az, vm, lz }; };
      const cadeira = (bx, x, z, lado, cor) => { bx(0.46, 0.08, 0.46, cor || '#3a3a44', x, 0.4, z); bx(0.08, 0.6, 0.46, cor || '#3a3a44', x + lado * 0.24, 0.46, z); bx(0.08, 0.4, 0.08, '#8a8e94', x, 0, z); bx(0.4, 0.04, 0.4, '#5b5f66', x, 0, z); };
      if (V === 'sala' || V === 'delegacia') {
        const del = V === 'delegacia', dec = CR[P.id] && CR[P.id].dec, q = CR[P.id] || {}, mc = q.mc || ['#c9a043', '#1c1c1f'], cor = del ? ['#5a6a7a', '#c8ccd0', '#3a4450'] : { conta: ['#6a4a30', '#d8ccb0', '#4a3220'], publi: ['#2a2a32', '#4a4a56', '#1c1c22'], pira: ['#1c1c22', '#2a2a34', '#c9a043'], doc: ['#4a4038', '#8a7c68', '#2a2420'] }[dec] || ['#6a4a30', '#d8ccb0', '#4a3220'];
        B = C.sala(A, { W: 8.4, D: 5.6, H: 2.9, fundo: 0x0c0e12, dist: 5.4, baixo: cor[0], alto: cor[1], friso: cor[2], porta: cor[2], capacho: '#5b5f66', piso: del ? C.PISO.lajota('#9aa0a6', '#868c92') : C.PISO.madeira(dec === 'conta' ? '#8a5a34' : '#5a4a42', dec === 'conta' ? '#784a28' : '#4a3a34') }); const bx = (w, h, d, c, x, y, z) => B.box(w, h, d, c, x, y, z), { z0, x0, x1 } = B;
        // a mesa no meio, os dois sentados de frente um para o outro, a luminária e os papéis
        const mz = -0.55, md = del ? '#6a7078' : dec === 'pira' ? '#1c1c22' : '#5a3820'; bx(1.1, 0.07, 1.5, md, 0, 0.7, mz); for (const [a, b] of [[-0.46, -0.66], [0.46, -0.66], [-0.46, 0.66], [0.46, 0.66]]) bx(0.08, 0.7, 0.08, del ? '#4a4e56' : '#3a2414', a, 0, mz + b); B.bloq(0, mz, 1.12, 1.52); cadeira(bx, -1.05, mz, -1); cadeira(bx, 1.05, mz, 1, del ? '#2a3f66' : dec === 'pira' ? '#c9a043' : '#6a2a2a');
        bx(0.34, 0.015, 0.24, '#f4f2ea', -0.12, 0.775, mz + 0.1); bx(0.3, 0.02, 0.22, '#e8e2d2', 0.05, 0.775, mz - 0.2); bx(0.12, 0.03, 0.12, '#2a2a2e', 0.36, 0.77, mz - 0.5); bx(0.03, 0.34, 0.03, '#8a8e94', 0.36, 0.8, mz - 0.5); bx(0.2, 0.1, 0.18, '#3a7a5a', 0.28, 1.12, mz - 0.5);
        if (del) {                                                           // a delegacia: o mural dos casos, o arquivo, a máquina do escrivão, a grade da carceragem, o ventilador e o bolo de alguém
          B.decal({ x: -1.6, y: 1.75, z: z0 + 0.04, w: 2.0, h: 1.1, ry: 0, ppm: 36, d: (g, w, h) => { pxl(g, '#8a6a44', 0, 0, w, h); for (let i = 0; i < 8; i++) { const x = 4 + (i % 4) * 17, y = 4 + Math.floor(i / 4) * 18; pxl(g, i % 3 ? '#f4f2ea' : '#f2e2a0', x, y, 12, 13); if (i % 2) { pxl(g, '#6a4a34', x + 3, y + 3, 6, 6); } else for (let l = 0; l < 3; l++) pxl(g, '#8a8478', x + 2, y + 3 + l * 3, 8, 1); pxl(g, '#c8202e', x + 5, y, 2, 2); } for (let i = 0; i < 40; i++) pxl(g, '#c8202e', 12 + i, 12 + Math.floor(i * 0.45), 1, 1); } });
          for (let i = 0; i < 3; i++) { bx(0.62, 1.5, 0.5, '#7a828a', 0.55 + i * 0.66, 0, z0 + 0.28); for (let g = 0; g < 4; g++) { bx(0.54, 0.02, 0.02, '#4a5058', 0.55 + i * 0.66, 0.34 + g * 0.36, z0 + 0.54); bx(0.14, 0.03, 0.03, '#c9ced4', 0.55 + i * 0.66, 0.2 + g * 0.36, z0 + 0.55); } } B.bloq(1.21, z0 + 0.28, 2.0, 0.52); k.planta(B, 0.55, z0 + 0.3, 0.01);
          bx(0.36, 0.1, 0.28, '#f4f4f0', 0.6, 1.5, z0 + 0.3); bx(0.3, 0.12, 0.22, '#8a4a6a', 0.6, 1.6, z0 + 0.3); bx(0.4, 0.3, 0.3, '#5a4a3a', 1.86, 1.5, z0 + 0.28);
          bx(1.2, 0.06, 0.6, '#6a7078', -3.0, 0.7, 1.1); for (const s of [-0.5, 0.5]) bx(0.06, 0.7, 0.5, '#4a4e56', -3.0 + s, 0, 1.1); bx(0.5, 0.18, 0.36, '#2a3a34', -3.0, 0.76, 1.1); bx(0.36, 0.2, 0.02, '#f4f2ea', -3.0, 0.92, 1.0); B.bloq(-3.0, 1.1, 1.24, 0.64); cadeira(bx, -3.0, 0.35, 0); gente('crEsc', 8211, false, -3.0, 0.35, SUL, 1, ['#8a9098', '#2a2a30', '#f2f2ee', '#1c1c1f'], '', { senta: 0.48 });
          for (let i = 0; i < 8; i++) bx(0.045, 2.5, 0.045, '#3a3e46', x1 - 0.25, 0, -1.0 + i * 0.28); for (const y of [0.06, 1.25, 2.44]) bx(0.05, 0.05, 2.1, '#3a3e46', x1 - 0.25, y, 0); gente('crDel', 8222, true, 1.05, mz, OESTE, 1, ['#3a4458', '#1c1c1f', '#c9a043', '#1c1c1f'], T_(TX.delN), { senta: 0.48 }); gente('crPol', 8233, false, 3.0, 1.0, OESTE, 1, FARDA, '');
          B.decal({ x: 2.7, y: 2.05, z: z0 + 0.04, w: 0.6, h: 0.6, ry: 0, ppm: 40, d: (g, w, h) => { pxl(g, '#f4f4f0', 1, 1, w - 2, h - 2); pxl(g, '#2a2a2e', 0, 0, w, 1); pxl(g, '#2a2a2e', 0, h - 1, w, 1); pxl(g, '#2a2a2e', 0, 0, 1, h); pxl(g, '#2a2a2e', w - 1, 0, 1, h); pxl(g, '#1c1c1f', w / 2, 5, 1, 8); pxl(g, '#1c1c1f', w / 2, h / 2, 6, 1); } });
          k.luz(B, 0xf0f4ff, 0.7, 10, 0, 2.6, 0.8);
        } else {
          quem(1.05, mz, OESTE, 0.48); k.luz(B, dec === 'publi' ? 0xffffff : 0xffe0b0, 0.7, 9, 0, 2.5, 0.9);
          const estante = (x, cs) => { bx(1.3, 2.2, 0.34, md, x, 0, z0 + 0.19); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) bx(0.1, 0.32 - ((i * 7 + r) % 3) * 0.04, 0.06, cs[(i * 3 + r) % cs.length], x - 0.52 + i * 0.13, 0.16 + r * 0.52, z0 + 0.38); B.bloq(x, z0 + 0.2, 1.32, 0.42); };
          if (dec === 'conta') { estante(-3.2, ['#6a2a2a', '#2a4a6a', '#3a5a3a', '#8a7a4a']); estante(-1.75, ['#c8b890', '#b8a880', '#8a7a4a']); for (let i = 0; i < 5; i++) bx(0.4, 0.09, 0.3, i % 2 ? '#f4f2ea' : '#e2dac4', 3.4, i * 0.09, -1.6); bx(0.2, 0.05, 0.26, '#2a2a2e', 0.3, 0.77, mz + 0.4); bx(0.14, 0.01, 0.05, '#9ac8a0', 0.3, 0.82, mz + 0.32); k.planta(B, 3.5, 0.9, 1.1); B.decal({ x: 0.55, y: 1.75, z: z0 + 0.04, w: 1.5, h: 1.0, ry: 0, ppm: 36, d: (g, w, h) => { pxl(g, '#3a2414', 0, 0, w, h); pxl(g, '#f4f2ea', 2, 2, w - 4, h - 4); pxl(g, '#2a3a5a', 14, 6, 26, 2); for (let i = 0; i < 4; i++) pxl(g, '#8a8478', 8, 12 + i * 4, 38, 1); pxl(g, '#c9a043', w - 14, h - 11, 7, 7); } }); B.decal({ x: 2.6, y: 1.7, z: z0 + 0.04, w: 1.3, h: 1.2, ry: 0, ppm: 30, d: (g, w, h) => { pxl(g, '#e8e4dc', 0, 0, w, h); for (let i = 0; i < 11; i++) pxl(g, i % 2 ? '#c8b890' : '#b8a478', 2, 2 + i * 3, w - 4, 2); } }); }
          else if (dec === 'doc') { estante(-3.2, ['#5a4a3a', '#8a6a44', '#3a3a30']); bx(0.7, 0.6, 0.5, '#d8d4cc', 2.9, 0.55, z0 + 0.4); bx(0.5, 0.08, 0.3, '#f4f2ea', 2.9, 1.0, z0 + 0.55); bx(0.9, 0.55, 0.6, '#4a3a2a', 2.9, 0, z0 + 0.4); B.bloq(2.9, z0 + 0.4, 0.92, 0.62); for (const [a, c] of [[-0.2, '#8a1f2d'], [-0.02, '#2a4a7a'], [0.14, '#2a5a3a']]) bx(0.12, 0.02, 0.17, c, a, 0.78, mz + 0.45); B.decal({ x: 0.3, y: 1.5, z: z0 + 0.04, w: 1.7, h: 1.7, ry: 0, ppm: 30, d: (g, w, h) => { pxl(g, '#e8e8e4', 0, 0, w, h); pxl(g, '#c8ccd0', 0, h - 6, w, 6); } }); bx(0.05, 1.4, 0.05, '#1c1c1f', -1.6, 0, -1.5); bx(0.26, 0.18, 0.2, '#1c1c1f', -1.6, 1.4, -1.5); B.decal({ x: -1.75, y: 1.9, z: z0 + 0.04, w: 1.3, h: 0.8, ry: 0, ppm: 36, d: (g, w, h) => { pxl(g, '#9ac0d8', 0, 0, w, h); pxl(g, '#8aa05a', 6, 6, 14, 9); pxl(g, '#8aa05a', 22, 4, 18, 14); pxl(g, '#8aa05a', 14, 16, 7, 10); pxl(g, '#c8202e', 27, 9, 2, 2); } }); k.planta(B, 3.6, 0.9, 0.9); }
          else {                                                             // o estúdio (o painel da marca, a câmera, a luz) ou o palco da pirâmide (o quadro com o triângulo, as moedas, o café)
            const nm = t(q.marca || ''); B.decal({ x: 0.2, y: 1.6, z: z0 + 0.04, w: 4.2, h: 1.9, ry: 0, ppm: 30, d: (g, w, h) => { pxl(g, mc[0], 0, 0, w, h); pxl(g, mc[1], 0, 0, w, 3); pxl(g, mc[1], 0, h - 3, w, 3); if (dec === 'pira') { pxl(g, '#1c1c22', 0, 0, w, h); for (let i = 0; i < 26; i++) pxl(g, i % 7 === 6 ? '#8a6a1a' : '#c9a043', w / 2 - i, 6 + i, i * 2 + 1, 1); } else if (P.id === 'aposta') { pxl(g, '#2f9a5f', 20, 14, 34, 9); pxl(g, '#2f9a5f', 48, 10, 10, 6); pxl(g, '#f4f4f0', 51, 11, 3, 3); pxl(g, '#1c1c1f', 52, 12, 2, 2); for (let i = 0; i < 7; i++) pxl(g, '#f4f4f0', 22 + i * 4, 22, 2, 2); } else { pxl(g, '#f2c230', 26, 8, 9, 5); pxl(g, '#c8a0e8', 23, 13, 15, 16); pxl(g, '#f4f4f0', 23, 18, 15, 6); } k.texto(g, nm, dec === 'pira' ? w / 2 : w * 0.6, dec === 'pira' ? h - 12 : h * 0.72, Math.floor(Math.min(12, (w * 0.62) / Math.max(6, nm.length) * 1.6)), dec === 'pira' ? '#f2d890' : mc[1]); } });
            if (dec === 'publi') { bx(0.06, 1.3, 0.06, '#1c1c1f', -2.6, 0, 0.7); for (const s of [-0.22, 0.22]) bx(0.04, 0.7, 0.04, '#1c1c1f', -2.6 + s, 0, 0.7); bx(0.42, 0.26, 0.24, '#1c1c1f', -2.6, 1.3, 0.7); bx(0.16, 0.16, 0.16, '#5a8ab8', -2.36, 1.35, 0.7); B.bloq(-2.6, 0.7, 0.6, 0.4); bx(0.05, 2.0, 0.05, '#1c1c1f', -3.4, 0, -1.4); bx(0.7, 0.7, 0.14, '#ffffff', -3.3, 1.75, -1.35); bx(0.05, 2.0, 0.05, '#1c1c1f', 3.4, 0, -1.2); bx(0.7, 0.7, 0.14, '#ffffff', 3.3, 1.75, -1.15); for (let i = 0; i < 6; i++) bx(0.12, 0.3, 0.12, mc[0], 2.5 + (i % 3) * 0.2, 0.45 + Math.floor(i / 3) * 0.32, z0 + 0.5); bx(0.8, 0.45, 0.4, '#3a3a44', 2.7, 0, z0 + 0.5); gente('crFot', 8244, true, -2.95, 0.95, LESTE, 6, ['#1c1c1f', '#3a3a44', '#f2f2ee', '#f2f2ee']); }
            else { for (const [x, n] of [[-2.7, 6], [-2.35, 9], [2.7, 11], [3.05, 5]]) k.prisma(B, x, z0 + 0.45, 0.16, 0, n * 0.09, '#c9a043', 10); for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { bx(0.4, 0.42, 0.4, '#6a2a2a', -3.3 + i * 0.6, 0, 0.6 + r * 0.8); bx(0.4, 0.44, 0.06, '#5a2020', -3.3 + i * 0.6, 0.42, 0.78 + r * 0.8); } bx(0.9, 0.75, 0.4, '#3a2a20', 3.4, 0, 0.8); bx(0.2, 0.3, 0.2, '#8a8e94', 3.2, 0.75, 0.8); for (let i = 0; i < 3; i++) bx(0.08, 0.1, 0.08, '#f4f4f0', 3.45 + i * 0.12, 0.75, 0.8); B.bloq(3.4, 0.8, 0.92, 0.42); gente('crF1', 8255, false, -2.7, 0.6, LESTE, 5, ['#6cae3e', '#1c1c1f', '#f2f2ee', '#f2f2ee'], '', { senta: 0.46 }); gente('crF2', 8266, true, -2.1, 1.4, LESTE, 6, ['#e86a9a', '#2a3f66', '#f2f2ee', '#f2f2ee'], '', { senta: 0.46 }); }
          }
        }
        N = { j: [-1.05, mz, LESTE], senta: 0.48, cam: [-0.1, 1.55, 2.55, 0, 1.08, mz], geral: [-1.2, 2.3, 3.9, 0.15, 0.95, -0.9], ele: [-0.1, 1.55, 1.75, 0.75, 1.1, mz], ele2: [0.1, 1.55, 1.75, -0.75, 1.1, mz] };
      } else if (V === 'tribunal') {
        B = C.sala(A, { W: 11, D: 8, H: 3.6, fundo: 0x0c0a08, dist: 6.4, baixo: '#5a3820', alto: '#d8ccb0', friso: '#3a2414', porta: '#3a2414', capacho: '#6a2a2a', piso: C.PISO.madeira('#8a5a34', '#784a28') }); const bx = (w, h, d, c, x, y, z) => B.box(w, h, d, c, x, y, z), { z0, x1 } = B, MD = '#6a4428', ME = '#4a2e18';
        bx(5.0, 0.3, 1.9, ME, 0, 0, z0 + 0.95); bx(3.2, 0.95, 0.36, MD, 0, 0.3, z0 + 1.6); bx(3.4, 0.08, 0.5, ME, 0, 1.25, z0 + 1.6); for (const x of [-1.2, 0, 1.2]) bx(0.9, 0.6, 0.04, '#7a5030', x, 0.46, z0 + 1.8); B.bloq(0, z0 + 1.0, 5.0, 1.9); bx(0.26, 0.05, 0.1, '#8a5a34', 0.8, 1.33, z0 + 1.6); bx(0.16, 0.1, 0.12, '#5a3820', 0.95, 1.33, z0 + 1.6); bx(0.8, 1.6, 0.1, '#6a2a2a', 0, 0.8, z0 + 0.5);
        B.decal({ x: 0, y: 2.75, z: z0 + 0.04, w: 1.5, h: 1.0, ry: 0, ppm: 36, d: (g, w, h) => { const o = '#c9a043'; pxl(g, '#c8bc9c', 0, 0, w, h); pxl(g, o, w / 2 - 1, 5, 3, 24); pxl(g, o, w / 2 - 17, 8, 35, 2); for (const x of [w / 2 - 17, w / 2 + 16]) { for (let i = 0; i < 9; i++) { pxl(g, o, x - Math.floor(i / 2), 10 + i, 1, 1); pxl(g, o, x + Math.floor(i / 2), 10 + i, 1, 1); } pxl(g, o, x - 5, 19, 11, 3); } pxl(g, o, w / 2 - 8, 29, 17, 3); } });
        for (const x of [-4.4, 4.4]) { bx(0.4, 3.2, 0.3, '#c8bc9c', x, 0, z0 + 0.2); B.decal({ x: x * 0.68, y: 1.95, z: z0 + 0.04, w: 1.1, h: 2.0, ry: 0, ppm: 26, d: (g, w, h) => { pxl(g, '#4a2e18', 0, 0, w, h); pxl(g, '#a8d0e8', 2, 2, w - 4, h - 4); pxl(g, '#4a2e18', w / 2, 2, 1, h - 4); pxl(g, '#4a2e18', 2, h / 2, w - 4, 1); } }); }
        for (const [x, y] of [[-2.0, 0.9], [2.0, 0.9]]) { bx(1.7, 0.07, 0.65, MD, x, 0.72, y); bx(1.6, 0.6, 0.06, ME, x, 0.1, y - 0.28); for (const s of [-0.78, 0.78]) bx(0.07, 0.72, 0.6, ME, x + s, 0, y); bx(0.3, 0.02, 0.22, '#f4f2ea', x - 0.3, 0.79, y); B.bloq(x, y, 1.72, 0.68); }
        for (let i = 0; i < 9; i++) if (i !== 4) bx(0.07, 0.8, 0.07, MD, -4.4 + i * 1.1, 0, 2.2); for (const s of [-1, 1]) { bx(4.4, 0.08, 0.12, MD, s * 2.95, 0.8, 2.2); bx(4.2, 0.08, 0.42, MD, s * 2.95, 0.42, 3.0); bx(4.2, 0.55, 0.06, MD, s * 2.95, 0.46, 3.24); }
        gente('crJu', 8311, true, 0, z0 + 1.05, SUL, 1, ['#1c1c1f', '#1c1c1f', '#f2f2ee', '#1c1c1f'], T_(TX.juN), { senta: 1.0 }); gente('crPm', 8322, false, 2.0, 1.55, NORTE, 1, ['#3a3a44', '#2a2a30', '#f2f2ee', '#1c1c1f'], T_(TX.prN)); gente('crPol', 8333, false, -4.3, 0.4, LESTE, 1, FARDA, '');
        [[-4.4, 8341, 1], [-3.4, 8342, 0], [2.2, 8344, 1], [3.6, 8345, 0]].forEach(([x, sm, f], i) => gente('crA' + i, sm, !!f, x, 3.0, NORTE, f ? 6 : 5, [['#f2c230', '#2a3f66', '#f2f2ee', '#f2f2ee'], ['#6cae3e', '#1c1c1f', '#f2f2ee', '#f2f2ee'], ['#c8352b', '#3a3a44', '#f2f2ee', '#f2f2ee'], ['#5a8ab8', '#2a2a30', '#f2f2ee', '#f2f2ee']][i], '', { senta: 0.5 }));
        k.luz(B, 0xffe8c0, 0.75, 13, 0, 3.0, 0.6); N = { j: [-2.0, 1.55, NORTE], cam: [-2.95, 1.62, -0.25, -1.95, 1.14, 1.55], geral: [1.6, 2.7, 5.3, -0.4, 1.1, -0.6], juiz: [0.9, 1.75, 1.4, 0, 1.75, z0 + 1.1], prom: [2.95, 1.62, -0.25, 1.95, 1.14, 1.55] };
      } else {
        const gar = V === 'garagem', bec = V === 'beco', CIM = (a, b) => Object.assign(C.PISO.borracha(a, b), { gt: 21 });   // (8.1.16) nos gráficos com materiais: cimento e asfalto
         B = C.sala(A, { W: gar ? 13 : 17, D: gar ? 7.4 : 9.4, H: gar ? 3.0 : 3.8, fundo: gar ? 0x0a0c10 : noite ? 0x0a0e1c : 0x7ab0d4, dist: 6.6, baixo: gar ? '#7a7e84' : bec ? '#5a2a2a' : '#2a3040', alto: gar ? '#8e9298' : bec ? '#7a4038' : '#2a3040', friso: '#4a4e56', porta: '#4a4e56', capacho: '#4a4e56', piso: gar ? CIM('#6a6e74', '#5c6066') : bec ? C.PISO.lajota('#8a8a88', '#7a7a78') : CIM('#3a3e46', '#343840') }); const bx = (w, h, d, c, x, y, z) => B.box(w, h, d, c, x, y, z), { z0, x0, x1 } = B;
        if (gar) {                                                           // a garagem do estádio (ou do viaduto): as vagas, os pilares numerados, os canos, dois carros, a poça de óleo
          for (let i = 0; i < 5; i++) bx(0.08, 0.012, 2.6, '#e8e4c0', -5 + i * 2.5, 0, z0 + 1.4); for (const x of [-5.3, 5.3]) { B.com(21, () => bx(0.5, 3.0, 0.5, '#9a9ea4', x, 0, -0.75)); for (let i = 0; i < 4; i++) bx(0.52, 0.12, 0.52, i % 2 ? '#1c1c1f' : '#f2c230', x, 0.1 + i * 0.12, -0.75); B.bloq(x, -0.75, 0.54, 0.54); }   /* (8.20.0, defeito que o Herick mostrou) os pilares ficavam no meio das duas vagas, dentro da traseira dos carros: agora ficam na linha entre as vagas, com folga para o retrovisor e a porta */
          for (const y of [2.55, 2.75]) bx(12.6, 0.09, 0.09, y > 2.6 ? '#c8202e' : '#8a8e94', 0, y, z0 + 0.3); bx(1.1, 0.01, 0.7, '#4a4e54', 1.9, 0, 1.6); bx(0.5, 0.7, 0.2, '#c8202e', -1.4, 0.9, z0 + 0.12); bx(0.16, 0.4, 0.14, '#e8e4dc', -1.4, 1.0, z0 + 0.24);
          B.decal({ x: 0.1, y: 1.75, z: z0 + 0.04, w: 1.5, h: 0.8, ry: 0, ppm: 36, d: (g, w, h) => { pxl(g, '#2a8a4a', 0, 0, w, h); pxl(g, '#f4f4f0', 2, 2, w - 4, 1); pxl(g, '#f4f4f0', 2, h - 3, w - 4, 1); k.texto(g, 'P1', w * 0.3, h / 2 + 1, 15, '#f4f4f0'); for (let i = 0; i < 8; i++) pxl(g, '#f4f4f0', 38 - Math.abs(3.5 - i), 10 + i, 3, 1); pxl(g, '#f4f4f0', 28, 13, 9, 2); } });
          carro(HATCH, '#8a2f3a', -3.75 + 0.0, z0 + 1.9, NORTE); B.bloq(-3.75, z0 + 1.9, 1.7, 3.4); const rv = P.id === 'racha' ? { tipo: 'carro', min: 24, forma: { L: 3.9, est: 'esportivo' } } : HATCH; try { carro(rv, P.id === 'racha' ? '#f2c230' : '#3a5a7a', 3.75, z0 + 1.9, NORTE); } catch (e) { carro(HATCH, '#f2c230', 3.75, z0 + 1.9, NORTE); } B.bloq(3.75, z0 + 1.9, 1.7, 3.6);
          if (P.id === 'mala') { bx(0.5, 0.66, 0.26, '#3a2a4a', 0.02, 0.06, 0.75); bx(0.52, 0.05, 0.28, '#c9a043', 0.02, 0.3, 0.75); bx(0.2, 0.2, 0.04, '#5a4a6a', 0.02, 0.72, 0.75); bx(0.08, 0.1, 0.03, '#c9a043', 0.02, 0.44, 0.9); }
          quem(0.8, 0.3, OESTE); k.luz(B, 0xe0ecff, 0.75, 9, 0, 2.7, 1.0); for (const x of [-2, 2]) bx(1.2, 0.05, 0.14, '#f4f8ff', x, 2.9, 0.4); N = { j: [-0.8, 0.3, LESTE], cam: [0, 1.6, 3.35, 0, 1.12, 0.3], geral: [-2.2, 2.4, 5.0, 0.2, 0.9, -0.4], ele: [0.05, 1.6, 2.5, 0.65, 1.12, 0.3] };
        } else {
          const M1 = bec ? '#6a3a30' : '#3a4256'; B.decal({ x: 0, y: 1.9, z: z0 + 0.04, w: 16.6, h: 3.6, ry: 0, ppm: 20, d: (g, w, h) => {
            pxl(g, noite ? '#101830' : '#8ec5ea', 0, 0, w, h); if (bec) { pxl(g, M1, 0, 0, w, h); for (let y = 0; y < h; y += 5) pxl(g, '#5c3028', 0, y, w, 1); for (const x of [w * 0.2, w * 0.66]) { pxl(g, '#2a1a14', x, 22, 74, 38); pxl(g, noite ? '#ffd890' : '#a8c8d8', x + 3, 25, 68, 32); for (let i = 0; i < 3; i++) { pxl(g, '#4a2a1a', x + 10 + i * 22, 46, 10, 11); pxl(g, '#2a1a14', x + 12 + i * 22, 40, 6, 7); } } pxl(g, '#3a1a14', w * 0.46, 18, 40, h - 18); pxl(g, noite ? '#ffe2a0' : '#c8d8d8', w * 0.46 + 5, 23, 30, 30); pxl(g, '#c9a043', w * 0.46 + 31, 50, 3, 8); return; }
            for (let i = 0; i < 9; i++) { const x = i * 38 - 6, al = 26 + ((i * 17) % 34); pxl(g, ['#283046', '#323a50', '#222a3e'][i % 3], x, h - al - 8, 34, al + 8); for (let r = 0; r < al - 8; r += 7) for (let q = 0; q < 4; q++) if (!noite || (i * 5 + r * 3 + q * 7) % 5 < 2) pxl(g, noite ? '#f2d890' : '#a8c8e0', x + 4 + q * 8, h - al - 3 + r, 3, 4); } pxl(g, '#5a5e66', 0, h - 5, w, 5); } });
          if (bec) {                                                         // a saída do restaurante: o toldo, os vasos, a fila de quem filma; o carro que espera
            bx(3.0, 0.1, 1.3, '#8a2020', 0, 2.75, z0 + 0.7); for (let i = 0; i < 5; i++) bx(0.3, 0.24, 0.05, i % 2 ? '#f4f4f0' : '#c8352b', -1.2 + i * 0.6, 2.52, z0 + 1.34); k.planta(B, -2.0, z0 + 0.5, 1.1); k.planta(B, 2.0, z0 + 0.5, 1.1); bx(0.6, 0.9, 0.06, '#1c1c1f', 2.9, 0.1, z0 + 1.0); bx(0.5, 0.6, 0.02, '#f4f2ea', 2.9, 0.3, z0 + 1.04); quem(1.0, 0.1, OESTE);
            gente('crG1', 8411, false, 2.7, -0.75, OESTE, 5, ['#c8352b', '#2a2a30', '#f2f2ee', '#f2f2ee']); gente('crG2', 8422, true, 3.7, -0.35, OESTE, 6, ['#1c1c1f', '#5a8ab8', '#f2f2ee', '#f2f2ee']); gente('crG3', 8433, false, -3.6, -1.3, LESTE, 5, ['#3a7a5a', '#1c1c1f', '#f2f2ee', '#3a3a40']);
            N = { j: [-0.65, 0.1, LESTE], par: [-1.85, -0.35, LESTE], cam: [0.1, 1.65, 3.3, 0.15, 1.12, 0.05], geral: [-2.0, 2.4, 5.4, 0.8, 0.9, -0.3], ele: [0.15, 1.62, 2.3, 0.85, 1.12, 0.1], gen: [2.3, 1.7, 2.4, 3.15, 1.1, -0.6] };
          } else {                                                           // a blitz: os cones, a viatura, o veículo dele parado, o sargento e o soldado com o colete
            for (let i = 0; i < 6; i++) bx(1.4, 0.012, 0.12, '#e8e4c0', -7 + i * 2.8, 0, 2.3); bx(16.6, 0.14, 1.3, '#7a7e84', 0, 0, z0 + 0.65); for (const [x, z] of [[-3.1, 1.5], [-1.9, 1.75], [2.6, 1.7], [3.8, 1.45], [5.0, 1.2]]) { k.prisma(B, x, z, 0.16, 0, 0.05, '#e8842a', 6); k.prisma(B, x, z, 0.1, 0.05, 0.3, '#e8842a', 6); k.prisma(B, x, z, 0.075, 0.3, 0.42, '#f4f4f0', 6); k.prisma(B, x, z, 0.05, 0.42, 0.56, '#e8842a', 6); }
            viatura(5.0, -1.4, OESTE); const Vj = P.V || HATCH, cj = P.V ? mt().veic[P.V.id] || P.V.cor : '#3a5a7a', mo = carro(Vj, typeof cj === 'string' ? cj : P.V.cor, -3.6, -0.9, LESTE); void mo; B.bloq(-3.6, -0.9, 3.8, 1.6); bx(1.5, 0.9, 0.08, '#f2c230', 1.9, 0.1, z0 + 1.7); for (let i = 0; i < 4; i++) bx(0.2, 0.2, 0.02, '#1c1c1f', 1.4 + i * 0.35, 0.45, z0 + 1.75); bx(0.08, 2.9, 0.08, '#5a5e66', -6.4, 0, z0 + 1.0); bx(0.7, 0.08, 0.16, '#fff2b0', -6.1, 2.85, z0 + 1.0);
            gente('crSgt', 8511, false, 0.95, 0.35, OESTE, 1, FARDA, T_(TX.bN)); gente('crSd', 8522, true, 2.6, -0.65, OESTE, 1, ['#e8e23a', '#1c2436', '#c9a043', '#1c1c1f'], ''); N = { j: [-0.7, 0.35, LESTE], par: [-1.9, -0.05, LESTE], cam: [0.1, 1.62, 3.4, 0.1, 1.12, 0.3], geral: [-2.6, 2.6, 6.0, 0.9, 0.7, -0.5], ele: [0.1, 1.6, 2.6, 0.8, 1.12, 0.35], eu: [0.0, 1.6, 2.6, -0.65, 1.1, 0.35], par2: [-1.0, 1.6, 2.5, -1.6, 1.08, 0.0] };
          }
          k.luz(B, noite ? 0xffe0b0 : 0xffffff, 0.75, 14, 0.2, 2.9, 2.0);
        }
      }
      B.semDecor = true; L.N = N; return C.pronto(B);
    }
    // entra num cenário daqui com o noSet do pensaoMetro.js (pulável; um erro devolve o controle). pr: { id (o crime), col (o colega), V (o veículo), ac (quem está junto: { nome, fem, criar }) }
    async function noSet(v, pr, fn) {
      L.V = v; L.pr = pr || {}; let tm = null, ac = null; const s = S();
      try {
        return await NS().noSet('mtCrime', v, async (st) => {
          const { J, N } = st, R = s.dentro && (s.dentro.R || s.dentro), sir = R && (R.crSir || (R.R && R.R.crSir)); if (sir) { let k = 0; tm = setInterval(() => { k ^= 1; sir.az.visible = !!k; sir.vm.visible = !k; sir.lz.color.setHex(k ? 0x4a78ff : 0xff4a4a); }, 380); }
          for (const id of ['crQ', 'crDel', 'crPol', 'crSgt', 'crSd', 'crPm', 'crFot', 'crG1', 'crG2', 'crG3']) { const a = ator(id); if (a && !a.sentado) a.poseFn = /^crG/.test(id) ? P0().filma : P0().nada; }
          if (N.senta) { C.sentarEm(J, N.j[0], N.j[1], N.senta, N.j[2]); } else st.por(J, N.j);
          if (L.pr.ac && N.par) { ac = L.pr.ac.criar(); ac.tipo = 'cena'; s.falantesExtra.crPar = { A: ac, nome: L.pr.ac.nome, voz: L.pr.ac.fem ? 0 : 3 }; st.por(ac, N.par, PZ().cruzados || P0().nada); if (ac.m.raiz.parent == null && s.dentro && s.dentro.grupo) s.dentro.grupo.add(ac.m.raiz); st.ac = ac; }
          st.sit = (id, ps) => { const a = ator(id); if (a) a.poseFn = ps || null; }; await fn(st);
        }, L);
      } finally { if (tm) clearInterval(tm); if (s.falantesExtra) { delete s.falantesExtra.crPar; delete s.falantesExtra.crTel; } if (ac) { try { api.descartarPessoa(ac); } catch (e) { /* nada */ } try { if (ac.m.raiz.parent) ac.m.raiz.parent.remove(ac.m.raiz); } catch (e) { /* nada */ } } }
    }
    const POSE = {
      sopra: (A, m) => { const k = Math.sin(performance.now() / 160) * 0.02; m.bracoD.rotation.set(-0.35, 0, 1.55 + k); if (typeof usarCotovelo === 'function') usarCotovelo(m.bracoD, 0, 1.15); m.bracoE.rotation.set(0, 0, 0.1); if (m.cabeca) m.cabeca.rotation.z = -0.1; if (m.corpo) m.corpo.rotation.z = -0.05; },
      entrega: (A, m) => { m.bracoD.rotation.set(0, 0, 1.25); if (typeof usarCotovelo === 'function') usarCotovelo(m.bracoD, 0, 0.25); m.bracoE.rotation.set(0, 0, 0.12); },
      soco: (A, m) => { const k = Math.min(1, (performance.now() - L.t0) / 160); m.bracoD.rotation.set(0, 0, 1.5 * k); if (typeof usarCotovelo === 'function') usarCotovelo(m.bracoD, 0, 0.1); m.bracoE.rotation.set(0, 0, 0.7); if (typeof usarCotovelo === 'function') usarCotovelo(m.bracoE, 0, 1.4); if (m.corpo) m.corpo.rotation.z = -0.16 * k; },
      nariz: (A, m) => { for (const [b, s] of [[m.bracoD, -1], [m.bracoE, 1]]) { b.rotation.set(0.4 * s, 0, 1.75); if (typeof usarCotovelo === 'function') usarCotovelo(b, 0, 1.5); } if (m.cabeca) m.cabeca.rotation.z = 0.25; if (m.corpo) m.corpo.rotation.z = 0.12; },
    };

    // ================================================================== A PROPOSTA: a escolha é dele
    const colega = () => { try { return M.lazer && M.lazer._fns.colegaParaCena ? M.lazer._fns.colegaParaCena() : null; } catch (e) { return null; } };
    function sortear() {                                                    // o que cabe hoje: o colega precisa de um clube; o racha, de um veículo e da noite; a briga, da noite
      const c = D(), h = dd().hora, noite = h >= 18.5, B = info() || {}; const l = PROP.filter((k) => !c.us.includes(k) && !c.c.some((q) => q.k === k) && (CR[k].col ? !!B.time && !!colega() : k === 'racha' ? noite && !!C.meuVeic() : k === 'briga' ? noite : k === 'mala' ? !!B.time : true)); return l.length ? pick(l) : null;
    }
    function conselho(id) { const c = D(), l = CONS[id], i = (c.con = ((c.con == null ? -1 : c.con | 0) + 1) % 3); return l[i]; }   // (três por pessoa, sem repetir a última)
    async function proposta(k) {
      const c = D(), q = CR[k], d = dd(), o = par(), col = q.col ? colega() : null; if (q.col && !col) return false; const nq = col ? col.j.nome : q.quem, imp = k === 'imposto', certo = imp ? Math.max(1500, Math.round(((d.fakes | 0) * 0.12 + 1200) / 100) * 100) : 0, meio = Math.round(certo * 0.25 / 10) * 10, v1 = imp ? certo : q.v;
      if (imp) c.imp = hoje() + 90; else { c.us.push(k); c.us = c.us.slice(-5); c.prox = hoje() + ent(9, 16); } gravar();
      const e = await card({ tit: k === 'briga' ? T_(TX.saida) : t(TX.noCel, nq), txt: t(q.conv), ops: imp || k === 'briga' ? [{ t: T_(TX.ir), pri: true }] : [{ t: T_(TX.ir), pri: true }, { t: T_(TX.ign) }] }); if (e !== 0) { esp('disciplinado', 1, 'não respondeu uma proposta estranha'); gravar(); return true; }
      let op = 'nao', av = 0; const V = k === 'racha' ? C.meuVeic() : null, acp = k === 'briga' && o ? { nome: o.nome, fem: o.fem, criar: () => C.criarPar({ id: o.id, nome: o.nome }) } : null, x1 = num(v1), x2 = num(meio);
      await noSet(q.cen, { id: k, col, ac: acp }, async (st) => {
        const { N } = st, diz = (x, ps) => st.diz('crQ', t(x, eu(), x1, x2), ps), sen = !!N.senta, fl = sen ? undefined : P0().fala; st.cam(N.geral); await api.preto(false, 500); await esperar(1500); st.cam(N.cam); await diz(q.a[0], fl); if (N.ele) st.cam(N.ele); await diz(q.a[1], fl); calar(); st.cam(N.cam);
        for (let volta = 0; volta < 2; volta++) {
          const ops = [['sim', t(q.sim)], ['nao', t(q.nao)]]; if (o && !av && k !== 'briga' && CONS[o.id]) ops.push(['par', t(TX.pPar, o.nome)]); if (!imp && k !== 'briga' && k !== 'racha') ops.push(['den', t(TX.den)]);
          const r = await Escolha.mostrar('', ops.map((z) => z[1])); calar(); op = (ops[r] || ops[1])[0]; if (op !== 'par') break;
          av = 1; await st.eu(t(TX.jPar)); calar(); S().falantesExtra.crTel = { A: st.J, nome: t(TX.tel, o.nome), voz: o.fem ? 0 : 3 }; await api.fala('crTel', t(conselho(o.id), eu(), nomeCr(k))); calar(); op = 'nao';
        }
        if (k === 'briga' && op === 'sim') { const A = ator('crQ'); L.t0 = performance.now(); st.J.poseFn = POSE.soco; await esperar(190); if (A) { A.poseFn = POSE.nariz; A.x += 0.35; } await esperar(900); st.J.poseFn = P0().nada; if (N.gen) st.cam(N.gen); await esperar(900); st.cam(N.cam); await diz(q.rs, POSE.nariz); }
        else { await st.eu(t(op === 'den' ? TX.den : q[op])); await diz(op === 'sim' ? q.rs : op === 'den' ? (col ? TX.rDenC : TX.rDen) : q.rn, fl); } calar(); await esperar(500);
      });
      C.passar(1);
      if (op === 'sim') { esp('disciplinado', -5, 'aceitou: ' + k); esp('humilde', -3, 'aceitou: ' + k); if (o && av) amar(o, -2); }
      else { esp('disciplinado', 4, 'recusou: ' + k); esp('tranquilo', 3, 'recusou: ' + k); if (o) amar(o, 3); }
      if (imp) { const v = pagar(op === 'sim' ? meio : certo); await card({ tit: q.quem, txt: op === 'sim' ? t(TX.impS, num(v), num(certo)) : v < certo && !d.devInfinito ? t(TX.impSem, num(certo), num(v)) : t(TX.impP, num(certo)) }); }
      else if (op === 'sim' && k !== 'briga' && k !== 'racha') { ganhar(q.v); await card({ tit: nq, txt: t(TX.caiu, num(q.v)) }); }
      if (op === 'sim' && !q.fl) c.c.push({ id: (c.nid = (c.nid | 0) + 1), k, dia: hoje(), val: imp ? certo - meio : q.v, dz: hoje() + ent(25, 80), st: 'oculto', av, col: col ? nq : '' });
      if ((op === 'sim' && !q.fl) || op === 'den') try { api.mariposa('volta'); } catch (e) { /* sem o aviso */ }   // (8.16.0) a investigação (ou a resposta da denúncia) vem semanas depois
      if (op === 'den') { c.den = { k, dia: hoje() + ent(6, 12), f: 1 }; if (col && M.lazer) try { const V2 = (mt().vest = mt().vest || { dia: -1, grossos: [] }); V2.grossos = (V2.grossos || []).concat([col.tm.id + '|' + col.j.nome]); } catch (er) { /* nada */ } } else if (op === 'nao' && !imp && !q.fl && Math.random() < 0.6) c.den = { k, dia: hoje() + ent(15, 40), f: 0 };
      gravar(); if (op !== 'sim' && o && (k !== 'imposto')) await card({ tit: o.nome, txt: t(TX.orgP, o.nome) });
      if (op === 'sim' && k === 'racha') await racha(V, av); else if (op === 'sim' && k === 'briga') await briga(o); gravar(); return true;
    }
    async function racha(V, av) {                                           // a avenida; 40% de a polícia chegar antes
      const pego = L.forca != null ? L.forca : Math.random() < 0.4; await C.voltaBebado({ V, udder: false, bate: false, legenda: t(TX.rcL) });
      if (pego) { await card({ tit: CR.racha.quem, txt: T_(TX.rcB) }); await flagrante('racha', av); return; }
      if (Math.random() < 0.5) { ganhar(5000); await card({ tit: CR.racha.quem, txt: t(TX.rcG, num(5000)) }); } else await card({ tit: CR.racha.quem, txt: t(TX.rcP, num(pagar(5000))) });
    }
    async function briga(o) {                                               // 45% de a polícia estar perto; senão, o vídeo: a manchete e, às vezes, o processo
      if (L.forca != null ? L.forca : Math.random() < 0.45) { await flagrante('briga', 0); return; } const c = D(); await card({ tit: T_(TX.saida), txt: T_(TX.vid) }); escandalo('inv', 'briga'); await manchete('inv', CR.briga.man, { cr: 'briga', pop: -5 }); conf(-5, 'agrediu um torcedor'); tecnico(pick(TX.tecInv)); pergunta('ev_criInv', 'briga'); if (o) c.casa = { k: 'briga', av: 0 }; c.c.push({ id: (c.nid = (c.nid | 0) + 1), k: 'briga', dia: hoje(), val: 0, dz: hoje() + ent(8, 20), st: 'oculto', av: 0, p: 0.6 });
    }

    // ================================================================== A BLITZ (barMetro.js e cassinoMetro.js, só quando ele dirigiu bêbado e NÃO bateu). Devolve true quando a noite terminou aqui
    //   o: { V, ac: { nome, fem, criar, id } (quem está no carro), n: quantas doses }
    async function blitz(o) {
      const forca = M.casBlitz; if (!PEN() || !(forca != null ? Math.random() < forca : Math.random() < CH_BLITZ)) return false;
      const c = D(), p = par(), n = Math.max(2, o.n | 0), g = Math.min(98, 20 + n * 4 + ent(0, 14)), crime = g >= 34 && (g >= 44 || (c.alc | 0) > 0), MULTA = 2900, DIAS = 60, ofe = Math.min(3000, Math.max(300, Math.round((dd().fakes | 0) * 0.1 / 50) * 50)), ehPar = !!(o.ac && p && p.id === o.ac.id); let op = 0, fim = '', nv = 0;
      c.alc = (c.alc | 0) + 1; try { const f = M.cas && M.cas._fns && M.cas._fns.dc && M.cas._fns.dc(); if (f && f.esc) f.esc.feito = true; } catch (e) { /* sem o cassino */ }   // (a manchete é a da blitz, não a do cassino)
      await noSet('blitz', { V: o.V, ac: o.ac }, async (st) => {
        const { N } = st; st.cam(N.geral); C.legenda(t(TX.bL)); await api.preto(false, 600); await esperar(2300); C.legenda(''); st.cam(N.cam); await st.diz('crSgt', t(TX.b1, eu()), P0().fala); st.cam(N.ele); await st.diz('crSgt', t(TX.b2), POSE.entrega); calar(); st.cam(N.cam);
        const pode = (dd().fakes | 0) >= ofe, ops = [t(TX.bo[0]), t(TX.bo[1])]; if (pode) ops.push(t(TX.bo[2], num(ofe))); op = await Escolha.mostrar('', ops); if (!(op >= 0 && op < ops.length)) op = 0; calar();
        if (op === 0) { st.cam(N.eu); st.J.poseFn = POSE.sopra; await esperar(2400); st.J.poseFn = P0().nada; st.cam(N.cam); fim = crime ? 'preso' : 'multa'; await st.diz('crSgt', t(crime ? TX.bC : TX.bA, g, num(MULTA), DIAS), P0().fala); }
        else if (op === 1) { await st.eu(t(TX.bo[1])); fim = Math.random() < (g >= 44 ? 0.6 : 0.2) ? 'preso' : 'multa'; await st.diz('crSgt', t(fim === 'preso' ? TX.bRc : TX.bR, g, num(MULTA), DIAS), P0().fala); }
        else { st.J.poseFn = POSE.entrega; await st.eu(t(TX.bj2)); st.J.poseFn = P0().nada; fim = Math.random() < 0.45 ? 'solto' : 'suborno'; await st.diz('crSgt', t(fim === 'solto' ? TX.bS : TX.bSn), P0().fala); }
        if (o.ac && ator('crPar')) { calar(); st.cam(N.par2); await st.diz('crPar', t(ehPar ? TX.bP[vinc(p)] : TX.bPb, eu())); } calar(); if (fim === 'preso' || fim === 'suborno') { st.cam(N.geral); st.J.poseFn = P0().algema; const a = ator('crSgt'); if (a) a.poseFn = null; await Promise.race([Promise.all([api.andar(st.J, [[3.0, -0.2]], 1.0).catch(() => {}), a ? api.andar(a, [[2.8, 0.6], [3.4, 0.2]], 1.0).catch(() => {}) : 0]), esperar(3600)]); } await esperar(400);
      });
      if (!fim) fim = op === 2 ? 'suborno' : crime ? 'preso' : 'multa';   // (a cena foi pulada: vale o que o bafômetro diria)
      nv = ehPar ? -8 : p ? -4 : 0; const magoa = () => { if (nv) amar(p, nv); nv = 0; }; if (fim !== 'multa') magoa(); mt().onde = 'casa'; if (o.V) c.lic = fim === 'solto' ? c.lic | 0 : Math.max(c.lic | 0, hoje() + DIAS);
      if (fim === 'solto') { pagar(ofe); esp('disciplinado', -6, 'subornou um policial'); c.c.push({ id: (c.nid = (c.nid | 0) + 1), k: 'suborno', dia: hoje(), val: ofe, dz: hoje() + ent(15, 50), st: 'oculto', av: 0 }); try { api.mariposa('volta'); } catch (e) { /* sem o aviso */ } gravar(); await dormir(); await fimMapa(); return true; }
      if (fim === 'multa') { pagar(MULTA); esp('disciplinado', -4, 'caiu na blitz'); escandalo('inv', 'alcool'); await manchete('blitz', pick(MANCH.blitz), { cr: 'alcool', pop: -3 }); magoa(); conf(-5, 'dirigiu bêbado'); tecnico(TX.tecBlz); pergunta('ev_criBlitz', 'alcool'); gravar(); await dormir(); await fimMapa(); await card({ tit: T_(TX.licT), txt: t(TX.lic, data(c.lic)) }); return true; }
      await flagrante(fim === 'suborno' ? 'suborno' : 'alcool', 0); return true;
    }
    async function dormir() { const h = dd().hora; if (h >= 22 || h < 5) { try { await api.preto(true, 200); C.dormirAgora(); } catch (e) { /* nada */ } } }

    // ================================================================== A DELEGACIA: o flagrante (a fiança ou a pena) e o depoimento de quem é investigado
    async function flagrante(k, av) {
      const c = D(), re = k === 'alcool' ? (c.alc | 0) > 1 : (c.re = c.re || {})[k], fi = FIANCA[k] && !re ? FIANCA[k] : 0, mP = fi ? NAO_PAGA[k] : pena(re && MES_REINC[k] ? MES_REINC[k] : CR[k].m), tem2 = fi && (dd().fakes | 0) >= fi; let r = tem2 ? 0 : 1; (c.re = c.re || {})[k] = 1;
      await noSet('delegacia', {}, async (st) => {
        const { N } = st; st.cam(N.geral); await api.preto(false, 500); await esperar(1300); st.cam(N.cam); await st.diz('crDel', t(TX.f1, eu(), mai(nomeCr(k)))); st.cam(N.ele); await st.diz('crDel', t(fi ? TX.f2 : re ? TX.f3 : TX.f4, num(fi), dur(mP))); calar(); st.cam(N.cam);
        if (fi) { const ops = tem2 ? [t(TX.fp, num(fi)), t(TX.fn, 0, dur(mP))] : [t(TX.fn, 0, dur(mP))]; const e = await Escolha.mostrar('', ops); calar(); r = tem2 && e !== 1 ? 0 : 1; } await st.diz('crDel', t(TX.fr)); calar(); st.J.poseFn = P0().algema; await esperar(600);
      });
      const m = fi && r === 0 ? 0 : mP; if (fi && r === 0) pagar(fi); escandalo('inv', k); await manchete(k === 'alcool' ? 'blitz' : 'inv', CR[k].man, { cr: k, m, pop: m >= LONGA ? 0 : -6 }); await cumprir(k, m, av);
    }
    async function investigar(q) {                                          // o crime apareceu: a intimação (ou a polícia na porta, nos mais graves) e o depoimento
      const c = D(), k = q.k, d = dd(), o = par(), grave = CR[k].m >= 18 || (c.ant | 0) > 0; q.st = 'inv'; q.jul = hoje() + 10; if (d.hora >= 21) d.hora = 20; gravar();
      if (grave) await NS().noSet('mtCela', 'calcada', async (st) => {
        const { N } = st, V = ['pcV1', 'pcV2'], F = S().falantesExtra; for (const id of V) if (F && F[id] && F[id].A) F[id].A.poseFn = P0().filma; st.por(st.J, N.j); st.cam(N.geral); await api.preto(false, 500); await esperar(1400); st.cam(N.cam); await st.diz('pcP1', t(TX.pol1, eu(), mai(nomeCr(k))), P0().fala); const e = await Escolha.mostrar('', TX.polJ.map((x) => t(x))), i = e >= 0 && e < 3 ? e : 0; calar(); await st.eu(t(TX.polJ[i])); await st.diz('pcP1', t(TX.polR[i]), P0().fala); calar(); esp('humilde', [2, -3, 0][i], 'a polícia na porta'); st.J.poseFn = P0().algema; st.cam(N.viz); await st.diz('pcV1', t(TX.pV)); calar(); st.J.x += 240; const a = F && F.pcP1 && F.pcP1.A; if (a) a.x += 240; await api.preto(true, 300); st.cam(N.carro); await api.preto(false, 300); C.legenda(t(TX.lCar)); await esperar(2800); C.legenda('');
      }); else await card({ tit: T_(TX.intT), txt: t(TX.int, nomeCr(k)), ops: [{ t: T_(TX.irDel), pri: true }] });
      const adv = 6000, pode = (d.fakes | 0) >= adv; q.op = 1;
      await noSet('delegacia', {}, async (st) => {
        const { N } = st; st.cam(N.geral); await api.preto(false, 500); await esperar(1300); st.cam(N.cam); await st.diz('crDel', t(TX.d1, eu())); st.cam(N.ele); await st.diz('crDel', t(TX.d2, eu(), mai(nomeCr(k)))); calar(); st.cam(N.cam);
        const ops = [[0, t(TX.do[0])], [1, t(TX.do[1])]]; if (k !== 'imposto' && k !== 'briga' && k !== 'suborno') ops.push([2, t(TX.do[2])]); if (pode) ops.push([3, t(TX.do[3], num(adv))]); const e = await Escolha.mostrar('', ops.map((x) => x[1])); q.op = (ops[e] || ops[1])[0]; calar(); try { api.mariposa('juiz'); } catch (er) { /* sem o aviso */ } st.cam(N.ele2); await st.eu(t(q.op === 3 ? TX.dj3 : TX.do[q.op])); st.cam(N.ele); await st.diz('crDel', t(TX.dr[q.op])); await st.diz('crDel', t(TX.dFim)); calar(); await esperar(400);
      });
      if (q.op === 3) pagar(adv); esp('humilde', [4, -4, 1, 0][q.op], 'o depoimento'); if (q.op === 2 && q.col) esp('tranquilo', -2, 'entregou um colega'); C.passar(2); escandalo('inv', k); await manchete('inv', CR[k].man, { cr: k, pop: -6 }); conf(-8, 'investigado: ' + k); tecnico(pick(TX.tecInv)); pergunta('ev_criInv', k); if (o) c.casa = { k, av: q.av | 0 };
      if (['aposta', 'tonico', 'piramide', 'cartao', 'mala'].includes(k) || (c.ant | 0) > 0) mt().patro = null;   // (o patrocinador sai antes do juiz falar)
      gravar();
    }
    // ================================================================== O JULGAMENTO (10 dias depois): o que ele disse na delegacia, a última palavra e os antecedentes decidem
    async function julgar(q) {
      const c = D(), k = q.k; await card({ tit: T_(TX.juT), txt: t(TX.ju, nomeCr(k)), ops: [{ t: T_(TX.juI), pri: true }] }); const abs = Math.random() < [0, 0.3, 0.08, 0.42][q.op | 0] - 0.1 * (c.ant | 0), f1 = [0.6, 1.15, 0.5, 0.85][q.op | 0]; let w = 1, res = null;
      const decidir = () => { const m = pena(CR[k].m * f1 * [0.85, 1, 1.25][w]), mul = Math.max(3000, (q.val | 0) * 2); res = abs && w !== 2 ? { k: 'abs' } : (q.op === 0 || q.op === 2) && !(c.ant | 0) && m <= 8 && w !== 2 ? { k: 'multa', mul } : { k: 'preso', m: Math.max(1, m) }; };
      await noSet('tribunal', {}, async (st) => {
        const { N } = st; st.cam(N.geral); C.legenda(t(TX.jl)); await api.preto(false, 600); await esperar(3000); C.legenda(''); st.cam(N.prom); await st.diz('crPm', t(TX.j1), P0().fala); st.cam(N.juiz); await st.diz('crJu', t(TX.j2, eu())); calar(); st.cam(N.cam);
        const e = await Escolha.mostrar('', TX.jo.map((x) => t(x))); w = e >= 0 && e < 3 ? e : 1; calar(); await st.eu(t(TX.jo[w])); st.cam(N.juiz); await st.diz('crJu', t(TX.jr[w])); decidir(); await esperar(700); await st.diz('crJu', res.k === 'abs' ? t(TX.vAbs, eu()) : res.k === 'multa' ? t(TX.vMul, num(res.mul)) : t(TX.vPri, eu(), mai(nomeCr(k)), dur(res.m))); calar(); st.cam(N.cam); st.J.poseFn = res.k === 'preso' ? P0().triste : P0().nada; await esperar(1500);
        if (res.k === 'preso') { const a = ator('crPol'); if (a) { a.poseFn = null; await Promise.race([api.andar(a, [[-3.2, 1.45]], 1.2).catch(() => {}), esperar(2200)]); } st.J.poseFn = P0().algema; await esperar(1300); }
      });
      if (!res) decidir(); esp('humilde', [4, 0, -6][w], 'a última palavra no tribunal'); c.c = c.c.filter((x) => x !== q); C.passar(3); gravar();
      if (res.k === 'abs') { escandalo('inv', k); await manchete('abs', pick(MANCH.abs), { cr: k, pop: 2, tom: 1 }); await card({ tit: T_(TX.absT), txt: T_(TX.abs) }); pergunta('ev_criAbs', k); conf(4, 'absolvido'); }
      else if (res.k === 'multa') { c.ant = (c.ant | 0) + 1; pagar(res.mul); await manchete('multa', pick(MANCH.multa), { cr: k, pop: 1, tom: 1 }); await card({ tit: T_(TX.juT), txt: T_(TX.sab) }); esp('humilde', 6, 'doze sábados pintando'); pergunta('ev_criVolta', k); }
      else { await manchete('preso', pick(MANCH.preso), { cr: k, m: res.m, pop: res.m >= LONGA ? 0 : -8 }); await cumprir(k, res.m, q.av); }
      gravar();
    }

    // ================================================================== A PENA: a cela do tamanho dela, os dias que passam e a saída
    async function cumprir(k, m, av) {
      const c = D(), d = dd(), o = par(), n = eu(), clu = clube(), noiteSo = m <= 0, longa = m >= LONGA, dias = noiteSo ? 1 : Math.max(2, Math.round(m * 30)), meses = m >= 2, uni = meses ? Math.round(m) : dias, leg = (f) => (noiteSo ? T_(TX.lN) : t(meses ? TX.lM : TX.lD, Math.max(1, Math.min(uni, Math.round(uni * f))), uni)); let ct = 0; const veterano = (c.preso | 0) > 0 || !!(d.pensao && d.pensao.preso);
      await NS().noSet('mtCela', 'cela', async (st) => {
        const { N, J } = st, O = ator('pcOsv'), P = P0(), nMom = noiteSo ? 0 : m < 2 ? 1 : longa ? 3 : 2; st.por(J, N.j, P.triste); st.cam(N.geral); C.legenda(leg(0.02)); await api.preto(false, 600); await esperar(1900); C.legenda(''); st.cam(N.cam); if (veterano) await st.diz('pcOsv', t(TX.osV), P.fala); await st.diz('pcOsv', t(CR[k].osv, n), P.fala); if (O) O.poseFn = P.nada; calar();
        if (nMom) { ct = await Escolha.mostrar(t(TX.cQ), TX.co.map((x) => t(x))); if (!(ct >= 0 && ct < 3)) ct = 0; calar(); }
        const us = c.mom || (c.mom = []), lv = TX.mom.map((_, i) => i).filter((i) => !us.includes(i) && (i !== 0 || clu)), lug = [[N.jan, N.camJan, P.triste], [N.cama, N.camCama, P.lendo], [N.j, N.cam, P.ginga]], ord = ct === 0 ? [2, 1, 0] : ct === 1 ? [2, 0, 1] : [1, 0, 2];
        for (let i = 0; i < nMom; i++) {
          const z = lv.length ? lv.splice(Math.floor(Math.random() * lv.length), 1)[0] : 2 + i; us.push(z); while (us.length > 3) us.shift(); await api.preto(true, 380); const [q, cm, ps] = lug[ord[i]]; if (q === N.cama) C.sentarEm(J, q[0], q[1], 0.56, q[2]); else st.por(J, q); J.poseFn = ps; st.cam(cm); C.legenda(leg((i + 1) / (nMom + 1))); await api.preto(false, 420); await esperar(1300); C.legenda(t(TX.mom[z], n, clu)); await esperar(4000); C.legenda('');
          if (i === 0) { await api.preto(true, 300); st.por(J, N.j, P.nada); st.cam(N.cam); await api.preto(false, 300); await st.diz('pcOsv', t(TX.cr[ct]), P.fala); if (O) O.poseFn = P.nada; calar(); }
        }
        await api.preto(true, 380); st.por(J, N.grade); st.cam(N.camGrade); C.legenda(leg(1)); await api.preto(false, 420); await esperar(1200); C.legenda(''); await st.diz('pcCar', t(TX.ceF, n), P.fala); st.por(J, N.j); st.cam(N.cam); await st.diz('pcOsv', t(TX.ceO), P.fala); calar();
      });
      // ---- o tempo passa aqui, com ou sem a cena (ela pode ser pulada; a pena não)
      await api.preto(true, 200); const sb = SB(); let r = null, jogos = 0, ind = false; if (longa) { try { r = sb && sb.prisao ? sb.prisao(m / 12) : null; } catch (e) { console.error('[Crimes] o salto:', e); } if (r) { NS().depoisDoSalto(r, ct); if (d.pensao) d.pensao.esc = null; } }
      if (!r) {
        const ini = hoje(), H = (mt().licencasHist = mt().licencasHist || []), jan = { ini: ini + 1, fim: ini + dias + 1, licenca: false, prisao: true, nomeTxt: '', jogosLog: [] }; H.push(jan); if (H.length > 10) H.shift(); const e0 = HistoriaSave.ler('espectros'), sv = e0 && e0.v ? Object.assign({}, e0.v) : null, et0 = d.pro && d.pro.etapa;
        for (let i = 0; i < dias; i++) { C.diaCerto(true); if (d.pro && d.pro.etapa !== et0) { ind = i < dias - 1; break; } if (i % 12 === 11) await new Promise((ok) => setTimeout(ok, 0)); }   // (a temporada acabou no meio da pena: o indulto, para o fim de ano acontecer com ele fora)
        jan.fim = Math.min(jan.fim, hoje()); jogos = (jan.jogosLog || []).length; if (sv) { const e1 = HistoriaSave.ler('espectros'); e1.v = Object.assign(e1.v || {}, sv); HistoriaSave.gravar('espectros', e1); } d.hora = 9;
        if (!noiteSo) { conf(-Math.min(40, 8 + Math.round(m * 4)), 'preso: ' + k); mt().patro = null; try { if (sb && sb.fama && m >= 1) sb.fama.evento(-Math.min(20, Math.round(4 + m * 2)), 'preso: ' + k); } catch (e) { /* nada */ } }
      }
      esp(ct === 0 ? 'ativo' : ct === 1 ? 'tranquilo' : 'humilde', noiteSo ? 2 : 8, 'o que fez com o tempo'); if (!noiteSo) c.ant = (c.ant | 0) + 1; c.preso = (c.preso | 0) + 1; for (const q of c.c) { if (q.dz <= hoje() + 5) q.dz = hoje() + ent(10, 30); if (q.jul && q.jul <= hoje()) q.jul = hoje() + 5; } c.prox = hoje() + ent(12, 20); c.imp = Math.max(c.imp, hoje() + 6); c.casa = c.entr = null;
      c.saindo = { k, m, dias: hoje(), o: o ? o.id : null, av: av | 0, jogos, ind, r: r ? { de: r.de, clube: r.clube, base: r.base } : null, clu }; if (o && longa) c.saindo.vai = !!(av || coracoes(o) < 45); gravar(); await sair();
    }
    // ---- a saída (guardada em c.saindo até o fim: fechou o jogo no meio, continua daqui): o portão, o jornal, a casa e o clube
    async function sair() {
      const c = D(), q = c.saindo, R = RL(), P = P0(); if (!q) return; q.n = (q.n | 0) + 1; let o = par(); if (o && o.id !== q.o) o = null; gravar(); const m = q.m, noiteSo = m <= 0;
      if (q.n < 3 && !noiteSo) {
        await NS().noSet('mtCela', 'portao', async (st) => {
          const { N, J } = st; st.por(J, N.ini); const cm = ator('pcCam'); if (cm) cm.poseFn = P.filma; st.cam(N.geral); C.legenda(t(TX.lPor)); await api.preto(false, 700); J.poseFn = null; await Promise.race([api.andar(J, [[N.j[0], N.j[1]]], 1.0).catch(() => {}), esperar(4200)]); C.legenda(''); st.por(J, N.j); st.cam(N.cam);
          await st.diz('pcRp', t(TX.rp, eu(), dur(m)), P.microfone); const e = await Escolha.mostrar('', TX.ro.map((x) => t(x))), i = e >= 0 && e < 3 ? e : 1; calar(); await st.eu(t(TX.ro[i])); await st.diz('pcRp', t(TX.rr[i]), P.microfone); calar(); esp('humilde', [5, 0, -5][i], 'a saída da prisão');
        });
        if (q.ind) await card({ tit: T_(TX.juT), txt: T_(TX.indu) }); await manchete('solto', pick(MANCH.solto), { cr: q.k, m });
      }
      if (o && q.vai) {                                                     // quem avisou e não foi ouvido (ou já não gostava tanto): o bilhete. O fim vale antes de a casa ser montada
        const nm = o.nome, id = o.id, res = R._t.aplicarFim(o, false); gravar(); await NS().vazia(TX.vz.concat(id === 'lucia' && o.mora ? [TX.vzG] : []), o.mora); await card({ tit: T_(TX.bilT), txt: t(BIL[id] || BIL.joao, eu()) }); try { await R._t.avisosFim(o, res, false); } catch (e) { console.warn('[Crimes] fim:', nm, e); }
      } else if (o) {
        const v = vinc(o), fn = async (st) => { const Z = PZ(); st.dupla(); await esperar(600); if (Z.rosto) st.A.poseFn = Z.rosto; st.rosto(); await api.fala(st.voz, t((noiteSo ? TX.hN : TX.hV)[v], eu())); st.dupla(); calar(); await api.fala('jog', t(TX.hJ)); st.A.poseFn = Z.nada || null; st.rosto(); await api.fala(st.voz, t(noiteSo ? TX.hNf : TX.hF)); calar(); await esperar(900); };
        await (grande() ? R.emCasa(o, fn, true) : R._t.naRua(o, fn)); amar(o, noiteSo ? -6 : -12); esp('tranquilo', 4, 'alguém esperou');
      }
      const cl = q.clu || clube(); if (q.r) await card({ tit: T_(TX.cluT), txt: t(TX.clu, q.r.de, q.r.clube, num(q.r.base)), ops: [{ t: T_(TX.ace), pri: true }] }); else if (cl) await card({ tit: T_(TX.susT), txt: noiteSo || !q.jogos ? t(TX.sus0, cl) : t(TX.sus, cl, q.jogos) });
      if (noiteSo) { conf(-6, 'uma noite na delegacia'); if (q.k === 'alcool') tecnico(TX.tecBlz); } if (c.lic > hoje() && (q.k === 'alcool' || q.k === 'suborno')) await card({ tit: T_(TX.licT), txt: t(TX.lic, data(c.lic)) }); if (q.k === 'racha' && !(c.lic > hoje())) { c.lic = hoje() + 90; await card({ tit: T_(TX.licT), txt: t(TX.lic, data(c.lic)) }); }
      c.saindo = null; escandalo(noiteSo ? 'inv' : 'cad', q.k); pergunta(q.k === 'alcool' && noiteSo ? 'ev_criBlitz' : 'ev_criVolta', q.k); gravar(); await fimMapa();
    }
    async function fimMapa() { const s = S(); M.infoCache = null; if (!s) return; if (grande()) { await C.fechar(); M.junto = null; M.ocupado = false; await C.abrirMapa(); M.ocupado = true; } else { await api.preto(false, 500); try { api.liberar(); } catch (e) { /* nada */ } } }

    // ================================================================== EM CASA: a pessoa leu o jornal (namora, mora junto ou é casado; avisou ou não soube)
    async function emCasa(q) {
      const c = D(), R = RL(), o = par(); c.casa = null; if (!o) { gravar(); return false; } let i = 0; const v = vinc(o), n = eu(); await card({ tit: t(TX.noCel, o.nome), txt: T_(TX.msgI), ops: [{ t: T_(TX.irC), pri: true }] });
      const fn = async (st) => {
        const P = PZ(), dz = async (x, ps) => { if (ps) st.A.poseFn = ps; await api.fala(st.voz, x); }; st.dupla(); await esperar(400); await dz(t(TX.hI[v], n), P.cruzados); st.rosto(); await dz(t(q.av ? TX.hA : TX.hS, n), P.triste); st.dupla(); calar(); const e = await Escolha.mostrar('', TX.ho.map((x) => t(x))); i = e >= 0 && e < 3 ? e : 0; calar(); await api.fala('jog', t(TX.ho[i])); st.rosto(); await dz(t(TX.hr[i]), i === 0 ? P.nada : P.cruzados); calar(); await esperar(700);
      };
      await (grande() ? R.emCasa(o, fn, true) : R._t.naRua(o, fn)); amar(o, [-3, -8, -15][i] - (q.av ? 6 : 0)); esp('tranquilo', i ? -4 : 1, 'a conversa em casa'); gravar(); return true;
    }

    // ================================================================== QUANDO ACONTECE (uma coisa de cada vez). rua: na cidadezinha, sem propostas novas
    const jogoPerto = () => { const I = info(), g = I && I.jogo, d = dd(); return !!(g && g.dia === d.dia && d.hora < g.h + 2.5); };
    async function evento1(rua) {
      if (!PEN() || !NS() || PEN()._L.cena || !RL()) return false; const c = D(), h = hoje(), d = dd(); if (c.saindo) { await sair(); return true; } if (d.hora < 7.5 || d.hora >= 22 || jogoPerto() || (M.les && M.les.ativa && M.les.ativa()) || mt().licenca) return false;
      if (c.casa && par()) { await emCasa(c.casa); return true; } c.casa = null;
      for (const q of c.c.slice()) {
        if (q.st === 'inv' && h >= q.jul) { await julgar(q); return true; }
        if (q.st === 'oculto' && h >= q.dz) { if (c.c.some((x) => x.st === 'inv')) { q.dz = h + ent(12, 25); continue; } if ((L.forca != null ? L.forca : Math.random() < Math.min(0.9, (q.p || CR[q.k].p) + 0.1 * (c.ant | 0)))) { await investigar(q); return true; } c.c = c.c.filter((x) => x !== q); gravar(); await card({ tit: T_(TX.escT), txt: t(TX.esc, nomeCr(q.k)) }); return true; }
      }
      if (c.den && h >= c.den.dia) { const q = c.den; c.den = null; gravar(); if (q.f) { conf(5, 'denunciou um esquema'); esp('humilde', 4, 'denunciou um esquema'); } await card({ tit: T_(TX.denT), txt: t(q.f ? TX.denX : TX.denR, nomeCr(q.k)) }); return true; }
      if (c.lic && h >= c.lic) { c.lic = 0; gravar(); await card({ tit: T_(TX.licT), txt: T_(TX.licF) }); return true; }
      if (await coletiva()) return true; if (rua || !grande() || c.c.some((x) => x.st === 'inv')) return false;
      if (h >= c.imp && d.hora >= 9 && d.hora < 18) return proposta('imposto');
      if (h >= c.prox && Math.random() < 0.4) { const k = sortear(); if (k) return proposta(k); } return false;
    }
    async function evento(rua) { if (L.ev) return false; L.ev = true; try { return await evento1(rua === true); } catch (e) { console.error('[Crimes] evento:', e); return false; } finally { L.ev = false; } }
    async function coletiva() {                                             // a imprensa na porta, no dia seguinte (só na cidade grande; os textos do convite são do relacoes.js)
      const c = D(), q = c.entr, sb = SB(), TR = RL() && RL().tx; if (!q || hoje() <= q.dia || dd().hora < 8 || dd().hora > 20) return false; c.entr = null; gravar(); if (hoje() - q.dia > 5 || !grande() || !TR || !sb || !sb.entrevistaExtra) return false;
      const e = await card({ tit: T_(TR.iTit), txt: T_(TR.iTxt), ops: [{ t: T_(TR.iAtender), pri: true }, { t: T_(TR.iFugir) }] }); if (e !== 0) { esp('tranquilo', -2, 'fugiu da imprensa'); await card({ tit: T_(TR.iTit), txt: t(TR.iFugiu) }); return true; }
      try { await api.preto(true, 400); await C.fechar(); await sb.entrevistaExtra(SITS.slice(), [q.id], 'zonaMista', { evSit: { id: q.id, x: nomeCr(q.k) }, forcarVars: { 3: nomeCr(q.k) } }); } catch (er) { console.warn('[Crimes] entrevista:', er); }
      try { dd().pro.evSit = null; } catch (er) { /* nada */ } C.passar(0.5); gravar(); M.ocupado = false; await C.abrirMapa(); M.ocupado = true; return true;
    }
    function tickRua(dt) {                                                  // na cidadezinha, com ele livre na rua (cidade.js): as mesmas travas do pensaoMetro.js
      if ((L.t -= dt) > 0) return; L.t = 2.5; const s = S(); if (!s || !s.dados || L.ev || grande() || !s.dados.crimes || !PEN() || PEN()._L.cena || PEN()._L.ev) return; const c = s.dados.crimes; if (!c.saindo && !(c.c || []).length && !c.casa && !c.den && !c.lic) return;
      if (s.modo !== 'livre' || s.dentro || s.turno || s.turnoPizza || s.turnoMercado || s.trabalhando || s.encontroRodando || s.ligando || M.ocupado || document.querySelector('#cvCard, #rsFeed, #f2Celular, #mtCard') || (s.serieb && s.serieb._M && (s.serieb._M.cena || s.serieb._M.lendo)) || (s.vidaB && s.vidaB._M && s.vidaB._M.cena)) { L.livre = 0; return; }
      if ((L.livre = (L.livre || 0) + 1) < 3) return; L.livre = 0; const antes = s.modo; s.modo = 'cena'; evento(true).then((v) => { const q = S(); if (!q) return; if (!v) { if (q.modo === 'cena' && !q.dentro) q.modo = antes; return; } if (q.modo === 'cena' && !q.dentro) { q.modo = 'livre'; try { api.liberar(); } catch (e) { /* nada */ } } });
    }
    function comentario(id) { const c = dd().crimes, q = c && c.esc; if (!q || hoje() - q.dia > 14 || !AMIGOS[id] || (c.vistos = c.vistos || {})[id]) return null; const o = par(); if ((o && o.id === id) || (dd().rel && dd().rel.ex && dd().rel.ex[id])) return null; c.vistos[id] = 1; return t(AMIGOS[id][q.k === 'cad' ? 'cad' : 'inv'], eu()); }
    const naBoca = () => { const c = dd().crimes, q = c && c.esc; return !!(q && hoje() - q.dia <= (q.k === 'cad' ? 40 : 14)); }, suspenso = () => { const c = dd().crimes; return !!(c && c.lic && hoje() < c.lic); };
    return { tem, construir, evento, blitz, tickRua, comentario, naBoca, suspenso, _L: L, _criarPar: C.criarPar, _veic: C.meuVeic, _preto: api.preto, _fns: { D, proposta, sortear, investigar, julgar, flagrante, cumprir, sair, emCasa, noSet, dur, pena, coletiva, manchete } };
  }

  window.FutebolJS.registrarFase({ id: 'crimesMetro', nome: 'As escolhas ruins e a prisão', nucleoMinimo: '8.1.8', iniciar: async () => {}, criar });
})();
