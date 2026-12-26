/* =====================================================================
   FUTEBOL JS · parquinho.js · (8.6.2) OS BRINQUEDOS DO PARQUINHO DA ESCOLA
   ---------------------------------------------------------------------
   O pedido do Herick: "faça a gente poder interagir com alguns dos brinquedos. Tipo sentar na gangorra, que faz um lado subir e o outro descer (o que a
   gente sentou) e vice-versa".

     · GANGORRA (as duas, dos dois lados): quem senta desce o lado dele e o outro sobe. O botão empurra o chão com os pés: o lado dele sobe e o outro desce.
       De dia uma criança vem sentar do outro lado e empurra de volta; se ninguém vier, dá para brincar sozinho (o lado cai mais depressa).
     · BALANÇO: o botão na hora em que ele vai para a frente dá impulso (fora da hora quase não ajuda). Sair no alto é PULAR do balanço.
     · ESCORREGADOR: sobe a escada, senta e desce com o peso dele (a gravidade do morro, menos o atrito).
     · TREPA-TREPA: sobe e senta lá em cima; sair é pular no chão.
   SAIR: o botão X, ou empurrar o direcional. Sempre volta a pé, num lugar livre, com o direcional na tela.
   FÍSICA: a gangorra é uma alavanca (peso dos dois lados, atrito, batida no chão), o balanço é um pêndulo, o pulo é uma queda de verdade.
   DESEMPENHO: as duas tábuas e os dois assentos são UMA chamada de desenho. A conta só roda com alguém brincando, ou com a criança por perto
     (menos de 32 m); parado, não faz nada. A criança (um boneco só) existe das 7h30 às 18h, sem chuva, e só com o jogador perto.
   (8.11.0) com alguém no passeio (passeio.js), a pessoa senta do outro lado da gangorra ou no outro balanço (chamarPar) e cada volta vale +1 coração.
   QUEM CHAMA: bairroLugares.js (criar, montar, tick, alvos, limpar). O cidade.js fala com S.brinquedo enquanto o jogador está em cima de um:
     { txt, acao() o botão, joy(m) o direcional, fim() outra cena começou: desce na hora }. Não salva nada.
   ===================================================================== */
(function () {
  'use strict';
  const GR = 9.8, TAU = 6.283185;
  const GG = [{ x: -41, z: -68.45, cor: '#6cae3e' }, { x: -41, z: -65.65, cor: '#e8742a' }], PIV = 0.76, BR = 1.72, TMAX = 0.30;   // as gangorras: o eixo, a altura dele, o braço até o assento e o quanto inclina
  const BA = { x: [-45.7, -43.5], z: -79.6, y: 2.95, L: 2.38 };                                                              // os balanços
  const ES = { x: -49.4, zEsc: -74.42, z0: -72.9, y0: 1.62, z1: -70.4, y1: 0.22 }, TR = { x: -40.6, z: -73.86, y: 1.94 };   // o escorregador e o trepa-trepa

  function criar(api, K, SN, AN) {
    const { S, Geo, guardar } = api, { P: PL, X, clampB } = K, Q = PL.ESC.parque, rnd = Math.random, mix = (a, b, t) => a + (b - a) * t;
    const som = (n, x, z, v, r) => (SN ? SN.tocar(n, x, z, v, r) : false);
    const M = { m: null, ossos: null, sujo: true, g: GG.map((q) => Object.assign({ t: 0.0001, w: 0, quem: [null, null], bateu: 0 }, q)), b: BA.x.map((x) => ({ x, t: 0, w: 0, quem: null, som: 0 })), E: null, C: null };
    const TX = {
      gangorra: X('Sentar na gangorra', 'Sit on the seesaw', 'Sentarse en el sube y baja', 'Siediti sull’altalena a bilico', 'Monter sur la bascule'), balanco: X('Sentar no balanço', 'Sit on the swing', 'Sentarse en el columpio', 'Siediti sull’altalena', 'S’asseoir sur la balançoire'),
      escorrega: X('Subir no escorregador', 'Climb the slide', 'Subir al tobogán', 'Sali sullo scivolo', 'Monter sur le toboggan'), trepa: X('Subir no trepa-trepa', 'Climb the jungle gym', 'Subir al trepador', 'Sali sulla struttura', 'Grimper à la cage'),
      empurra: X('Empurrar o chão', 'Push off the ground', 'Empujar el suelo', 'Spingi a terra', 'Pousser le sol'), impulso: X('Dar impulso', 'Swing harder', 'Tomar impulso', 'Dai la spinta', 'Prendre de l’élan'), pular: X('Pular', 'Jump off', 'Saltar', 'Salta giù', 'Sauter'), vista: X('Pular no chão', 'Jump down', 'Saltar al suelo', 'Salta a terra', 'Sauter à terre'),
    };

    // ================================================================ MONTAR
    function montar(g) {
      const D = { p: [], n: [], c: [], i: [], w: [] }, junta = (o, G) => { for (const v of G.p) D.p.push(v); for (const v of G.n) D.n.push(v); for (const v of G.c) D.c.push(v); for (let k = 0; k < G.p.length / 3; k++) { D.i.push(o, 0, 0, 0); D.w.push(1, 0, 0, 0); } };
      M.g.forEach((q, i) => { const G = new Geo(); G.gt = 11; G.box(3.9, 0.08, 0.32, q.cor, 0, -0.03, 0); G.box(0.34, 0.12, 0.34, '#5c6670', 0, -0.06, 0); for (const s of [-1, 1]) { G.box(0.48, 0.05, 0.46, '#f2ede0', s * BR, 0.05, 0); G.box(0.05, 0.42, 0.05, '#3a3f46', s * 1.24, 0.04, 0); G.box(0.05, 0.05, 0.56, '#3a3f46', s * 1.24, 0.44, 0); G.gt = 22; G.box(0.24, 0.12, 0.32, '#24262a', s * 1.8, -0.14, 0); G.gt = 11; } junta(i, G); });
      M.b.forEach((q, i) => { const G = new Geo(); G.gt = 10; for (const s of [-0.5, 0.5]) G.box(0.04, BA.L - 0.02, 0.04, '#9aa0a6', s, -BA.L + 0.02, 0); G.gt = 11; G.box(1.06, 0.06, 0.34, '#f2c230', 0, -BA.L - 0.04, 0); junta(2 + i, G); });
      const ossos = []; for (let i = 0; i < 4; i++) { const o = new THREE.Bone(); o.matrixAutoUpdate = false; ossos.push(o); }
      const q = guardar(new THREE.BufferGeometry()); for (const [k, a] of [['position', D.p], ['normal', D.n], ['color', D.c]]) q.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); q.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(D.i, 4)); q.setAttribute('skinWeight', new THREE.Float32BufferAttribute(D.w, 4)); q.boundingSphere = new THREE.Sphere(new THREE.Vector3(-43, 1, -73), 10);
      const m = new THREE.SkinnedMesh(q, guardar(new THREE.MeshLambertMaterial({ vertexColors: true, skinning: true }))); m.userData.fixo = true; m.userData.semRamo = true; const esq = new THREE.Skeleton(ossos, ossos.map(() => new THREE.Matrix4())); guardar({ dispose() { esq.dispose(); } }); m.bindMode = 'detached'; m.bind(esq, new THREE.Matrix4()); const up = esq.update.bind(esq); esq.update = () => { if (M.sujo) { M.sujo = false; up(); } };
      g.add(m); M.m = m; M.ossos = ossos; D.p = D.n = D.c = D.i = D.w = null; M.g[0].t = TMAX; M.g[1].t = -TMAX; posar();
    }
    const eu = new THREE.Euler();
    function posar() { M.g.forEach((q, i) => { eu.set(0, 0, q.t); M.ossos[i].matrixWorld.makeRotationFromEuler(eu).setPosition(q.x, PIV, q.z); }); M.b.forEach((q, i) => { eu.set(-q.t, 0, 0); M.ossos[2 + i].matrixWorld.makeRotationFromEuler(eu).setPosition(q.x, BA.y, BA.z); }); M.sujo = true; }

    // ================================================================ QUEM ESTÁ EM CIMA: o corpo acompanha o brinquedo (serve para o jogador e para a criança)
    // R = { A, tipo, k (qual), lado, hop, vh, incl, pose }. O corpo gira em volta do quadril, que fica preso no assento
    const quadril = (A) => 0.67 * ((A.opt && A.opt.escala) || 1);
    function assentar(R, x, y, z, yaw, incl) { const A = R.A, h = quadril(A), s = Math.sin(incl); A.sentado = true; A.semBorda = true; A.andando = A.correndo = false; A.rota = null; A.x = x + Math.cos(yaw) * h * s; A.z = z - Math.sin(yaw) * h * s; A.y = 0; A.ySenta = 0; A.assento = y; A.yaw = A.yawAlvo = yaw; R.incl = incl; R.sobe = h * (1 - Math.cos(incl)); if (A.poseFn !== R.fn) { R.antes = A.poseFn && !A.poseFn.bicho ? A.poseFn : null; A.poseFn = R.fn; } }
    function soltarCorpo(R) { const A = R.A; if (A.poseFn === R.fn) A.poseFn = R.antes || null; A.sentado = false; A.semBorda = false; A.ySenta = 0; A.y = 0; A.m.raiz.rotation.z = 0; A.m.corpo.rotation.x = 0; }
    function bracosFrente(m, z, dob, x) { m.bracoE.rotation.z = m.bracoD.rotation.z = z; m.bracoE.rotation.x = -(x || 0.06); m.bracoD.rotation.x = x || 0.06; usarCotovelo(m.bracoE, 0, dob); usarCotovelo(m.bracoD, 0, dob); }
    const POSES = {
      gangorra(R, m) { bracosFrente(m, 0.92, 0.35, 0.02); const alto = R.A.assento > 0.62; if (alto) { const q = Math.sin(R.t * 6) * 0.14; m.pernaE.rotation.z = 1.25 + q; m.pernaD.rotation.z = 1.25 - q; usarJoelhos(m, -1.25, -1.25); } m.corpo.rotation.z = -0.06 - (R.forca || 0) * 0.16; },
      balanco(R, m) { m.bracoE.rotation.z = m.bracoD.rotation.z = 1.35; m.bracoE.rotation.x = 0.16; m.bracoD.rotation.x = -0.16; usarCotovelo(m.bracoE, 0, 1.15); usarCotovelo(m.bracoD, 0, 1.15); const w = clampB(R.q.w * 0.5, -1, 1); m.pernaE.rotation.z = m.pernaD.rotation.z = 1.42; usarJoelhos(m, -1.0 + w * 0.85, -1.0 + w * 0.85); m.corpo.rotation.z = w * 0.24; },
      escada(R, m) { const s = Math.sin(R.t * 7.4); m.pernaE.rotation.z = 0.55 + s * 0.45; m.pernaD.rotation.z = 0.55 - s * 0.45; usarJoelhos(m, -0.8 - s * 0.5, -0.8 + s * 0.5); m.bracoE.rotation.z = 1.75 - s * 0.45; m.bracoD.rotation.z = 1.75 + s * 0.45; usarCotovelo(m.bracoE, 0, 0.55); usarCotovelo(m.bracoD, 0, 0.55); m.corpo.rotation.z = -0.08; },
      descendo(R, m) { m.pernaE.rotation.z = m.pernaD.rotation.z = 1.5; usarJoelhos(m, -0.12, -0.12); const s = Math.sin(R.t * 9) * 0.12; m.bracoE.rotation.z = 0.55 + s; m.bracoD.rotation.z = 0.55 - s; m.bracoE.rotation.x = -0.42; m.bracoD.rotation.x = 0.42; usarCotovelo(m.bracoE, 0, 0.25); usarCotovelo(m.bracoD, 0, 0.25); m.corpo.rotation.z = 0.10; },
      alto(R, m) { const q = Math.sin(R.t * 3.4) * 0.22; m.pernaE.rotation.z = 1.42 + q * 0.3; m.pernaD.rotation.z = 1.42 - q * 0.3; usarJoelhos(m, -1.35 + q, -1.35 - q); m.bracoE.rotation.z = -0.35; m.bracoD.rotation.z = -0.35; usarCotovelo(m.bracoE, 0, 0.1); usarCotovelo(m.bracoD, 0, 0.1); },
      voando(R, m) { m.pernaE.rotation.z = 0.7; m.pernaD.rotation.z = 0.35; usarJoelhos(m, -0.8, -0.55); m.bracoE.rotation.z = m.bracoD.rotation.z = 1.9; m.bracoE.rotation.x = -0.55; m.bracoD.rotation.x = 0.55; usarCotovelo(m.bracoE, 0, 0.25); usarCotovelo(m.bracoD, 0, 0.25); },
      pousou(R, m) { const k = Math.min(1, R.t * 14, (0.42 - R.t) * 5); m.pernaE.rotation.z = m.pernaD.rotation.z = 0.85 * k; usarJoelhos(m, -1.5 * k - 0.01, -1.5 * k - 0.01); m.corpo.rotation.z = -0.35 * k; m.bracoE.rotation.z = m.bracoD.rotation.z = 0.9 * k; },
    };
    const novoR = (A, tipo, o) => { const R = Object.assign({ A, tipo, t: 0, hop: 0, vh: 0, incl: 0, sobe: 0, pose: tipo }, o); R.fn = (q, m, r, dt) => { R.t += dt; const P = POSES[R.pose]; if (P) P(R, m); r.rotation.z = R.incl; r.position.y += R.sobe; if (R.pe != null) r.position.y = R.pe; }; return R; };

    // ================================================================ A FÍSICA DE CADA UM
    function empurrao(q, R, forte) { const L = R.lado, sinal = -L; if (sinal * q.t < TMAX * 0.62) return false; const so = !q.quem[L > 0 ? 0 : 1]; q.w = L * (so ? 2.35 : 1.35) * forte; R.forca = 1; som('rangido', q.x, q.z, 0.8, 0.95 + rnd() * 0.12); som('degrau', q.x + L * BR, q.z, 0.6, 0.7); return true; }   // só empurra quem está embaixo (os pés no chão); leva o próprio lado para cima
    function tickGangorra(q, dt) {
      const e = q.quem[0], d = q.quem[1], me = e ? e.peso : 0, md = d ? d.peso : 0; if (!e && !d && Math.abs(q.w) < 0.02 && Math.abs(Math.abs(q.t) - TMAX) < 0.004) return false;
      const I = (me + md) * BR * BR + 0.9; q.w += (-(md - me) * GR * BR * Math.cos(q.t) / I - q.w * 0.28 + (!e && !d ? -Math.sign(q.t || 1) * -0.9 : 0)) * dt; q.t += q.w * dt; if (q.bateu > 0) q.bateu -= dt;   // vazia, ela cai para o lado em que já está
      if (Math.abs(q.t) >= TMAX) { const s = Math.sign(q.t), v = Math.abs(q.w); q.t = s * TMAX; if (q.w * s > 0) { if (v > 0.35 && q.bateu <= 0) { q.bateu = 0.3; som('tum', q.x - s * BR, q.z, Math.min(1, v * 0.7)); const alto = s > 0 ? d : e, baixo = s > 0 ? e : d; if (alto && v > 0.8) alto.vh = v * BR * 0.62; if (baixo) { baixo.chegou = 0; if (alto) { const A = alto.A === S.jog ? alto : baixo; if (A) A.alegre = 1; } } if (v > 1.25 && (e && d) && rnd() < 0.55) som('risada', q.x, q.z, 0.9); } q.w = v > 0.35 ? -q.w * 0.10 : 0; } }
      for (const R of [e, d]) if (R) { if (R.vh || R.hop > 0) { R.vh -= GR * dt; R.hop += R.vh * dt; if (R.hop <= 0) { R.hop = 0; R.vh = 0; } } R.forca = Math.max(0, (R.forca || 0) - dt * 3); const L = R.lado, c = Math.cos(q.t), s = Math.sin(q.t), yaw = L > 0 ? Math.PI : 0; assentar(R, q.x + L * BR * c - s * 0.1, PIV + L * BR * s + 0.10 + R.hop, q.z, yaw, L > 0 ? -q.t : q.t); if (L * q.t < -TMAX * 0.9) R.chegou = (R.chegou || 0) + dt; else R.chegou = 0; if (R.quer && R.quer > 0) { R.quer -= dt; if (empurrao(q, R, R.bem ? 1.22 : 1)) R.quer = 0; } }
      return true;
    }
    function tickBalanco(q, i, dt) {
      const R = q.quem; if (!R && Math.abs(q.w) < 0.02 && Math.abs(q.t) < 0.01) { if (q.t || q.w) { q.t = q.w = 0; return true; } return false; } const w0 = q.w; q.w += (-GR / BA.L * Math.sin(q.t) - q.w * (R ? 0.07 : 0.55)) * dt; q.t += q.w * dt; if (Math.abs(q.t) > 1.12) { q.t = Math.sign(q.t) * 1.12; q.w *= 0.3; }
      if (w0 * q.w < 0 && Math.abs(q.t) > 0.22) som('corrente', q.x, BA.z, 0.35 + Math.abs(q.t) * 0.5, 0.92 + i * 0.12); if (q.som > 0) q.som -= dt; if (Math.abs(q.t) < 0.1 && Math.abs(q.w) > 1.7 && q.som <= 0) { q.som = 0.7; som('vento', q.x, BA.z, Math.min(1, Math.abs(q.w) * 0.24), 0.9 + Math.abs(q.w) * 0.06); }
      if (R) { if (R.quer > 0) { R.quer -= dt; if (q.w > -0.15 && q.t < 0.35 && q.t > -1.2) { const bom = q.w > 0.3 || Math.abs(q.t) < 0.12; q.w += bom ? 0.62 : 0.24; R.quer = 0; } } const L = BA.L - 0.01; assentar(R, q.x, BA.y - L * Math.cos(q.t), BA.z + L * Math.sin(q.t), -Math.PI / 2, q.t); } return true;
    }

    // ================================================================ O JOGADOR ENTRA E SAI
    const BT = { el: null };
    function botaoX(v) { const ctl = api.ctlEl && api.ctlEl(); if (!ctl) return; if (AN) AN._estilo(); if (!BT.el || BT.el.parentNode !== ctl) { const d = document.createElement('div'), b = document.createElement('button'), c = document.createElement('canvas'), g = c.getContext('2d'); d.className = 'bcFaixa'; b.className = 'x'; b.type = 'button'; b.setAttribute('aria-label', T('Sair')); c.width = c.height = 10; g.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { g.fillRect(1 + i, 1 + i, 1.6, 1.6); g.fillRect(8 - i, 1 + i, 1.6, 1.6); } c.style.cssText = 'width:26px;height:26px;image-rendering:pixelated;pointer-events:none'; b.appendChild(c); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); sair(); }); d.appendChild(b); ctl.appendChild(d); BT.el = d; } BT.el.hidden = !v; }
    function comecar(tipo, o) {                                            // vai até o brinquedo em 0,35 s e sobe
      const J = S.jog; if (M.E || J.sentado) return; const R = novoR(J, tipo, Object.assign({ peso: 1.12, ent: 0, x0: J.x, z0: J.z }, o)); M.E = R; J.sentado = true; J.ySenta = 0; J.assento = 0.67; J.semBorda = true; J.andando = J.correndo = false; J.gesto = null; S.sentadoEm = null; J.poseFn = J.poseFn && J.poseFn.bicho ? null : J.poseFn; botaoX(true); chamarPar(R);
      S.brinquedo = { get txt() { return R.txt ? T(R.txt) : ''; }, acao, joy(m) { if (m < 0.2) R.solto = true; else if (m > 0.6 && R.solto) sair(); }, fim: terminar }; if (S.cam) { M.cam = { dist: S.cam.dist, pitch: S.cam.pitch }; S.cam.dist = Math.min(S.cam.dist, 5.6); S.cam.pitch = 0.3; if (o && o.cam != null) S.cam.yaw = o.cam; }   // a câmera chega perto e de lado, para ver o brinquedo mexer; na saída volta como estava
    }
    // (8.11.0, pedido do Herick: "quando vamos nos brinquedos, eles vão junto") quem veio passeando (passeio.js) senta do outro lado da gangorra ou no outro balanço; cada volta vale +1 coração
    function chamarPar(R) {
      M.par = null; const P = S.passeio; if (!P || !P.ativo()) return; M.parT = R.tipo; const o = R.tipo === 'gangorra' ? M.g[R.k] : R.tipo === 'balanco' ? M.b[1 - (R.k | 0)] : null; if (!o) return;
      if (R.tipo === 'gangorra' ? o.quem[R.lado > 0 ? 0 : 1] : o.quem) return;
      const A = P.prende(); if (!A) return; const q = R.tipo === 'gangorra' ? novoR(A, 'gangorra', { k: R.k, lado: -R.lado, peso: 1.05 }) : novoR(A, 'balanco', { q: o, peso: 1 }); M.par = q; if (R.tipo === 'gangorra') o.quem[-R.lado > 0 ? 1 : 0] = q; else { o.quem = q; o.w = o.w || 1; }
    }
    function tickPar() { const q = M.par; if (!q) return; if (q.tipo === 'gangorra') { if (q.chegou > 0.26 && !(q.quer > 0)) { q.quer = 0.4; q.bem = true; } } else { const o = q.q; if (o.w > 0.4 && Math.abs(o.t) < 0.12 && Math.abs(o.w) < 1.7 && !(q.quer > 0)) q.quer = 0.2; if (Math.abs(o.w) < 0.05 && Math.abs(o.t) < 0.05) o.w = 0.9; } }
    function soltarPar() { const q = M.par, P = S.passeio; M.par = null; if (q) { for (const o of M.g) for (const i of [0, 1]) if (o.quem[i] === q) o.quem[i] = null; for (const o of M.b) if (o.quem === q) o.quem = null; soltarCorpo(q); if (P) P.solta(); } if (P && P.ativo() && M.parT) P.brincou(M.parT); M.parT = null; }
    function acao() { const R = M.E; if (!R || R.ent < 1) return; if (R.tipo === 'gangorra') { R.quer = 0.45; R.bem = (R.chegou || 0) < 0.28 && R.chegou > 0; } else if (R.tipo === 'balanco') R.quer = 0.5; else if (R.tipo === 'trepa' && R.fase === 'alto') sair(); }
    function lugarLivre(L) { for (const [x, z] of L) if (api.livre(x, z)) return [x, z]; for (let r = 0.4; r < 4; r += 0.3) for (let k = 0; k < 12; k++) { const x = L[0][0] + Math.cos(k / 12 * TAU) * r, z = L[0][1] + Math.sin(k / 12 * TAU) * r; if (api.livre(x, z)) return [x, z]; } return L[0]; }
    function sair() {
      const R = M.E, J = S.jog; if (!R || R.tipo === 'voo') return;
      if (R.tipo === 'gangorra') { const q = M.g[R.k], L = R.lado; q.quem[L > 0 ? 1 : 0] = null; const [x, z] = lugarLivre([[q.x + L * 2.4, q.z], [q.x + L * 1.75, q.z + 0.85], [q.x + L * 1.75, q.z - 0.85]]); return voar(x, z, J.assento, 0.6); }
      if (R.tipo === 'balanco') { const q = M.b[R.k]; q.quem = null; const v = q.w * BA.L, vz = v * Math.cos(q.t), vy = v * Math.sin(q.t), y = J.assento, T_ = Math.max(0.28, (vy + Math.sqrt(Math.max(0, vy * vy + 2 * GR * Math.max(0.05, y - 0.3)))) / GR), z0 = BA.z + BA.L * Math.sin(q.t); let z = z0 + (vz > 0.8 ? Math.min(4.2, vz * T_) : 0.75); if (vz < -0.8) z = BA.z + 0.8; const [x, zz] = lugarLivre([[q.x, z], [q.x, z - 0.6], [q.x, BA.z + 0.9]]); q.w *= 0.5; return voar(x, zz, y, vz > 0.8 ? Math.max(0.5, vy) : 0.6, vz > 1.6); }
      if (R.tipo === 'trepa') { const [x, z] = lugarLivre([[TR.x, TR.z + 1.15], [TR.x + 0.8, TR.z + 1.2]]); return voar(x, z, R.fase === 'alto' ? TR.y : R.pe || 0.3, 0.7, true); }
      if (R.tipo === 'escorrega') { if (R.fase === 'desce') return; const [x, z] = lugarLivre([[ES.x, ES.zEsc - 0.75], [ES.x - 0.9, ES.zEsc - 0.5]]); return voar(x, z, R.pe || 0.3, 0.6); }
      terminar();
    }
    function voar(x, z, y, vy, longe) {                                    // sai do brinquedo caindo de verdade até o ponto livre
      const R = M.E, J = S.jog, h = quadril(J), y0 = Math.max(0, (R.pe != null ? R.pe : y - h)), T_ = Math.max(0.24, (vy + Math.sqrt(vy * vy + 2 * GR * y0)) / GR); soltarCorpo(R); const V = novoR(J, 'voo', { pose: 'voando', x0: J.x, z0: J.z, x1: x, z1: z, y0, vy, T: T_, longe }); M.E = V; J.sentado = true; J.semBorda = true; J.assento = h; J.poseFn = V.fn; V.pe = y0; V.txt = null; if (Math.hypot(x - J.x, z - J.z) > 0.3) J.yaw = J.yawAlvo = Math.atan2(-(z - J.z), x - J.x); botaoX(false); som('lancar', null, null, 0.6);
    }
    function terminar() { const R = M.E, J = S.jog; if (R) soltarCorpo(R); M.E = null; soltarPar(); S.brinquedo = null; botaoX(false); if (M.cam && S.cam) { S.cam.dist = M.cam.dist; S.cam.pitch = M.cam.pitch; M.cam = null; } if (J) { J.semBorda = false; J.ySenta = 0; if (!S.dentro && !api.livre(J.x, J.z)) { const [x, z] = lugarLivre([[J.x, J.z]]); J.x = x; J.z = z; } } for (const q of M.g) for (const i of [0, 1]) if (q.quem[i] && q.quem[i].A === J) q.quem[i] = null; for (const q of M.b) if (q.quem && q.quem.A === J) q.quem = null; if (S.ativo && S.modo === 'livre') api.ctl(true); }
    function tickJogador(dt) {
      const R = M.E, J = S.jog; if (!R) return; if (!J.sentado || S.dentro) { terminar(); return; } tickPar();   // outra cena tirou ele dali
      R.ent = Math.min(1, R.ent == null ? 1 : R.ent + dt / 0.35); const e = R.ent, sm = e * e * (3 - 2 * e);
      if (R.tipo === 'gangorra') { const q = M.g[R.k]; if (e < 1) { const x = q.x + R.lado * BR * Math.cos(q.t), y = PIV + R.lado * BR * Math.sin(q.t) + 0.1; assentar(R, mix(R.x0, x, sm), mix(quadril(J), y, sm), mix(R.z0, q.z, sm), R.lado > 0 ? Math.PI : 0, 0); if (R.ent + dt / 0.35 >= 1) { q.quem[R.lado > 0 ? 1 : 0] = R; som('degrau', J.x, J.z, 0.8, 0.8); } } else if (q.quem[R.lado > 0 ? 1 : 0] !== R) q.quem[R.lado > 0 ? 1 : 0] = R; R.txt = TX.empurra; }
      else if (R.tipo === 'balanco') { const q = M.b[R.k]; if (e < 1) { assentar(R, mix(R.x0, q.x, sm), mix(quadril(J), BA.y - BA.L, sm), mix(R.z0, BA.z, sm), -Math.PI / 2, 0); if (R.ent + dt / 0.35 >= 1) { q.quem = R; if (Math.abs(q.w) < 0.4) q.w = 0.9; som('corrente', J.x, J.z, 0.7); } } else if (q.quem !== R) q.quem = R; R.txt = Math.abs(q.t) > 0.45 && q.w > 0.6 ? TX.impulso : TX.impulso; }
      else if (R.tipo === 'escorrega') tickEscorrega(R, J, dt, e, sm); else if (R.tipo === 'trepa') tickTrepa(R, J, dt, e, sm);
      else if (R.tipo === 'voo') { const u = Math.min(R.T, R.tv = (R.tv || 0) + dt), k = u / R.T; if (!R.caiu) { J.x = mix(R.x0, R.x1, k); J.z = mix(R.z0, R.z1, k); R.pe = Math.max(0, R.y0 + R.vy * u - GR * u * u / 2); if (k >= 1) { R.caiu = true; R.pe = 0; R.t = 0; R.pose = 'pousou'; som('tum', J.x, J.z, R.longe ? 0.9 : 0.5, 1.2); if (R.longe && M.C && Math.hypot(M.C.A.x - J.x, M.C.A.z - J.z) < 14) { som('risada', M.C.A.x, M.C.A.z, 1); if (AN) AN.balao(Object.assign({ E: null }, { x: M.C.A.x, z: M.C.A.z, y: 0 }), 'coracao', 1.6, 1.5); } } } else if (R.t > (R.longe ? 0.42 : 0.24)) terminar(); }
    }
    function tickEscorrega(R, J, dt, e, sm) {
      J.semBorda = true; J.sentado = true; J.assento = quadril(J); if (!R.fase) { R.pose = 'nada'; R.pe = 0; J.x = mix(R.x0, ES.x, sm); J.z = mix(R.z0, ES.zEsc, sm); J.yaw = J.yawAlvo = -Math.PI / 2; J.poseFn = R.fn; if (e >= 1) { R.fase = 'sobe'; R.f = 0; R.pose = 'escada'; } return; }
      R.f += dt; if (R.fase === 'sobe') { const u = Math.min(1, R.f / 1.35); R.pe = u * 1.15; J.z = ES.zEsc; R.passo = (R.passo || 0) - dt; if (R.passo <= 0 && u < 0.9) { R.passo = 0.36; som('degrau', J.x, J.z, 0.8, 0.9 + u * 0.3); } if (u >= 1) { R.fase = 'senta'; R.f = 0; } }
      else if (R.fase === 'senta') { const u = Math.min(1, R.f / 0.75); R.pose = 'alto'; R.pe = null; assentar(R, ES.x, mix(1.15 + quadril(J), ES.y0 + 0.08, u), mix(ES.zEsc, ES.z0, u), -Math.PI / 2, 0); if (u >= 1) { R.fase = 'desce'; R.pose = 'descendo'; R.v = 0.5; R.s = 0; som('escorrega', J.x, J.z, 1); botaoX(false); } }
      else { const dz = ES.z1 - ES.z0, dy = ES.y0 - ES.y1, L = Math.hypot(dz, dy), an = Math.atan2(dy, dz); R.v += (Math.sin(an) - 0.13 * Math.cos(an)) * GR * dt; R.s += R.v * dt; const k = Math.min(1, R.s / L); assentar(R, ES.x, mix(ES.y0, ES.y1, k) + 0.09, mix(ES.z0, ES.z1, k), -Math.PI / 2, -an * (k > 0.92 ? (1 - k) / 0.08 : 1)); if (k >= 1) { const [x, z] = lugarLivre([[ES.x, ES.z1 + 0.95], [ES.x, ES.z1 + 1.4]]); voar(x, z, ES.y1 + 0.35, 0.8, true); } }
    }
    function tickTrepa(R, J, dt, e, sm) {
      J.semBorda = true; J.sentado = true; J.assento = quadril(J); if (!R.fase) { R.pose = 'nada'; R.pe = 0; J.x = mix(R.x0, TR.x, sm); J.z = mix(R.z0, TR.z + 0.26, sm); J.yaw = J.yawAlvo = Math.PI / 2; J.poseFn = R.fn; if (e >= 1) { R.fase = 'sobe'; R.f = 0; R.pose = 'escada'; } return; }
      R.f += dt; if (R.fase === 'sobe') { const u = Math.min(1, R.f / 1.5); R.pe = u * (TR.y - 0.55); R.passo = (R.passo || 0) - dt; if (R.passo <= 0) { R.passo = 0.36; som('degrau', J.x, J.z, 0.8, 0.95 + u * 0.3); } if (u >= 1) { R.fase = 'vira'; R.f = 0; R.y0 = R.pe + quadril(J); } }
      else { const u = Math.min(1, R.f / 0.45); R.fase = u >= 1 ? 'alto' : 'vira'; R.pose = 'alto'; R.pe = null; assentar(R, TR.x, mix(R.y0 || TR.y, TR.y, u), mix(TR.z + 0.26, TR.z, u), mix(Math.PI / 2, -Math.PI / 2, u), 0); R.txt = TX.vista; }
    }

    // ================================================================ A CRIANÇA: balança sozinha e vem brincar na gangorra com o jogador
    const DIA = (h) => h > 7.5 && h < 18, chove = () => !!(S.clima && S.clima.chuva > 0.35);
    function criarCrianca() { const d = (S.dados.dia || 1) % 4, fem = d % 2 === 1; let A = null; try { A = api.npc(api.apFixa(9310 + d, fem ? 'F' : 'M'), fem, 15, [['#e8a020', '#3a4a7a', '#f4f4ec', '#f4f4ec'], ['#c86bb0', '#3f6f9a', '#f4f4ec', '#f4f4ec'], ['#3f9ad0', '#4a3a2a', '#f2c230', '#f4f4ec'], ['#6cae3e', '#5a3a6a', '#f4f4ec', '#f4f4ec']][d], { cabecao: 1.5, escala: 0.68 }); } catch (e) { console.warn('[Parquinho] criança:', e); return; } A.tipo = 'cena'; A.y = 0; M.C = { A, st: 'balanco', R: null, t: 0 }; const C = M.C; if (M.b[1].quem) { A.x = -46.4; A.z = -76.6; C.st = 'olha'; } else sentaBalanco(C); }
    function sentaBalanco(C) { C.R = novoR(C.A, 'balanco', { q: M.b[1], peso: 0.8 }); M.b[1].quem = C.R; M.b[1].w = M.b[1].w || 1.2; C.st = 'balanco'; C.t = 0; }
    function largar(C) { if (!C.R) return; for (const q of M.b) if (q.quem === C.R) q.quem = null; for (const q of M.g) for (const i of [0, 1]) if (q.quem[i] === C.R) q.quem[i] = null; soltarCorpo(C.R); C.R = null; }
    function tirarCrianca() { const C = M.C; if (!C) return; largar(C); M.C = null; try { api.descartar(C.A); } catch (e) { /* já saiu */ } }
    function correr(C, pts, depois) { const A = C.A; A.vel = 2.7; A.rota = pts.map(([x, z]) => ({ x, z })); A.rotaRes = depois; C.st = 'corre'; C.t = 0; }
    function tickCrianca(dt, h) {
      const J = S.jog, d = Math.hypot(J.x + 44, J.z + 73); if (!M.C) { if (d < 28 && DIA(h) && !chove() && S.modo === 'livre') criarCrianca(); return; } const C = M.C, A = C.A; C.t += dt; if (S.npcs.indexOf(A) < 0) { largar(C); M.C = null; return; } if ((d > 34 || !DIA(h) || chove()) && (d > 34 || !AN || !AN.naCamera(A))) { tirarCrianca(); return; }
      const E = M.E, na = !(M.par && M.par.tipo === 'gangorra') && E && E.tipo === 'gangorra' ? E : null;
      if (na && !(C.R && C.R.tipo === 'gangorra') && C.st !== 'corre') { const q = M.g[na.k], L = -na.lado, i = L > 0 ? 1 : 0; if (C.st === 'balanco' && Math.abs(M.b[1].t) > 0.3) return; if (C.R) { largar(C); A.x = M.b[1].x; A.z = BA.z + 0.75; } if (AN) AN.balao({ x: A.x, z: A.z, y: 0, E: null }, 'susto', 0.9, 1.5); som('risada', A.x, A.z, 0.7); const pts = [[-43.3, -77.4], [-43.3, -72.2]]; if (L > 0) pts.push([-38.5, -71.6]); pts.push([q.x + L * 2.5, q.z + (na.k ? 0.0 : 0)]); while (pts.length > 1 && A.z > pts[0][1] - 0.3) pts.shift(); correr(C, pts, () => { const n = M.E; if (!n || n.tipo !== 'gangorra' || M.g[n.k] !== q || q.quem[i]) { C.st = 'olha'; C.t = 0; return; } C.R = novoR(A, 'gangorra', { lado: L, k: na.k, peso: 1.0, chegou: 0 }); q.quem[i] = C.R; C.st = 'gangorra'; som('degrau', A.x, A.z, 0.7, 1.1); }); return; }
      if (C.st === 'corre') { if (C.t > 12) { A.rota = null; A.andando = false; C.st = 'olha'; C.t = 0; } return; }
      if (C.st === 'gangorra') { const R = C.R; if (!na || M.g[na.k] !== M.g[R.k]) { const q = M.g[R.k], L = R.lado; largar(C); A.x = q.x + L * 2.45; A.z = q.z; A.yaw = A.yawAlvo = L > 0 ? 0 : Math.PI; C.st = 'olha'; C.t = -1; return; } if (R.chegou > 0.24 + rnd() * 0.12 && !(R.quer > 0)) { R.quer = 0.4; R.bem = rnd() < 0.4; } return; }
      if (C.st === 'balanco') { const q = M.b[1]; if (q.quem !== C.R) { C.R = null; C.st = 'olha'; C.t = 0; return; } if (q.w > 0.4 && Math.abs(q.t) < 0.12 && Math.abs(q.w) < 1.55 && !(C.R.quer > 0)) C.R.quer = 0.2; if (Math.abs(q.w) < 0.05 && Math.abs(q.t) < 0.05) q.w = 0.8; return; }
      A.andando = false; A.yawAlvo = Math.atan2(-(J.z - A.z), J.x - A.x); if (C.t > 5 && !E && !M.b[1].quem) { const pts = [[A.x > -40 ? -38.5 : -43.3, -71.9], [-43.3, -72.6], [-43.3, -77.6], [M.b[1].x, BA.z + 0.8]]; correr(C, pts.filter((p, k) => k > 1 || A.z > p[1] + 0.3), () => { if (!M.b[1].quem) sentaBalanco(C); else { C.st = 'olha'; C.t = 0; } }); }
    }

    // ================================================================ O QUE O bairroLugares.js CHAMA
    function alvos(v) {
      const J = S.jog; if (!J || J.sentado || M.E || S.turnoPizza || J.x < Q.x0 - 1 || J.x > Q.x1 + 1 || J.z < Q.z0 - 1 || J.z > Q.z1 + 1) return;
      M.g.forEach((q, k) => { for (const L of [-1, 1]) if (!q.quem[L > 0 ? 1 : 0]) v.push({ x: q.x + L * 2.05, z: q.z, r: 1.2, txt: T(TX.gangorra), y: 1.5, fn: async () => comecar('gangorra', { lado: L, k, cam: L > 0 ? -0.5 : 0.5 }) }); });
      M.b.forEach((q, k) => { if (!q.quem) v.push({ x: q.x, z: BA.z + 0.3, r: 1.6, txt: T(TX.balanco), y: 1.7, fn: async () => comecar('balanco', { k, q: M.b[k], cam: 0.95 }) }); });
      v.push({ x: ES.x, z: ES.zEsc - 0.5, r: 1.5, txt: T(TX.escorrega), y: 2.4, fn: async () => comecar('escorrega', { cam: 1.1 }) }, { x: TR.x, z: TR.z + 0.7, r: 1.25, txt: T(TX.trepa), y: 2.4, fn: async () => comecar('trepa', { cam: 0.35 }) });
    }
    function tick(dt, hora) {
      const J = S.jog; if (!J || !M.m) return; dt = Math.min(dt, 0.06); const d = Math.hypot(J.x + 44, J.z + 73), ver = d < 84; if (M.m.visible !== ver) M.m.visible = ver; if (d > 40 && !M.E && !M.C) return; if (d < 32 && !M.prep && SN) { M.prep = true; SN.preparar(['rangido', 'tum', 'corrente', 'vento', 'degrau', 'escorrega', 'risada', 'lancar']); }
      tickCrianca(dt, hora); let mexeu = false; for (const q of M.g) if (tickGangorra(q, dt)) mexeu = true; M.b.forEach((q, i) => { if (tickBalanco(q, i, dt)) mexeu = true; }); if (M.E) tickJogador(dt); if (mexeu) posar();
    }
    function limpar() { if (M.E) try { terminar(); } catch (e) { /* a cidade já fechou */ } M.C = null; S.brinquedo = null; if (BT.el && BT.el.parentNode) BT.el.remove(); BT.el = null; M.m = null; }
    return { montar, tick, alvos, limpar, comecar, sair, acao, _M: M };
  }
  window.FutebolJS.registrarFase({ id: 'parquinho', nome: 'Os brinquedos do parquinho', nucleoMinimo: '8.4.2', iniciar: async () => {}, criar });
})();
