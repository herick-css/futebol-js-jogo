/* =====================================================================
   FUTEBOL JS · casaPar.js · (8.0.12) A ROTINA DE QUEM MORA JUNTO, DENTRO DE CASA (cidade grande)
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'casaPar' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.casaPar): entrar(R, A, par, o) quando o jogador entra em casa, tick(dt) e sair().
   - Pedido do Herick: o par não ficava parado num canto; agora ele tem um dia dentro de casa, pela hora:
       café na cozinha · a mesa · a manhã do jeito dele (o "canto" de cada um) · o almoço · a tarde · o sofá vendo TV · o jantar ·
       a série no sofá · dorme na cama (deitado do lado dele). O canto de cada um: a Lúcia e a Carla na cozinha (bolos, massa), o
       Cadu e a Rosa na mesa, o João no sofá (narrando a TV) e a Júlia alongando no meio da sala.
   - Os cantos vêm da casa (metropole.js: R.mtCasaPar = { coz, cama }) e dos assentos dela (R.assentos: sofá e cadeiras). O caminho é
     a grade com A* do companhia.js (navPara): desvia dos móveis. O jogador parado no caminho: espera um pouco e refaz a rota
     contornando ele (nunca atravessa). Sentado, o assento fica ocupado (o jogador não senta em cima).
   - Conversar: o alvo segue o par (R.alvosVivos). Dormindo, sem alvo.
   DESEMPENHO: nenhuma malha nova; a grade é montada uma vez por entrada; a rota só é calculada quando o canto muda (ou quando o
   jogador bloqueia o caminho, no máximo a cada 0,6 s).
   ===================================================================== */
(function () {
  'use strict';
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2;
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // o dia em casa: [até a hora, canto] ('canto1' e 'canto2' = o canto de cada um, de manhã e de tarde)
  const DIA = [[6.5, 'cama'], [7.5, 'coz'], [8.5, 'mesa'], [11.5, 'canto1'], [12.5, 'coz'], [13.3, 'mesa'], [16.5, 'canto2'], [18.5, 'sofa'], [19.5, 'coz'], [20.3, 'mesa'], [22.8, 'sofa'], [24.01, 'cama']];
  const CANTO = { lucia: ['coz', 'sofa'], carla: ['coz', 'mesa'], cadu: ['mesa', 'livre'], joao: ['sofa', 'livre'], rosa: ['mesa', 'sofa'], julia: ['livre', 'sofa'] };

  function criar(C) {
    // C = { api, dd, sentarEm, emPe }
    const api = C.api, S = () => api.S();
    const P = { A: null, R: null, par: null, nav: null, canto: '', alvo: null, rota: null, assento: null, espera: 0, tRefaz: 0, o: null };

    // ---- as poses de cada canto (por cima da pose normal)
    const braco = (b, z, x, c) => { b.rotation.z = z; b.rotation.x = x; if (typeof usarCotovelo === 'function') usarCotovelo(b, 0, c); };
    function poseCoz(A, m) { const t = (A.t || 0); for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) braco(b, 0.95 + Math.sin(t * 5 + s) * 0.1, s * 0.22, 0.5); if (m.cabecaLigada) usarCabeca(m, -0.2); }   // as mãos na bancada (mexendo)
    function poseCel(A, m) { braco(m.bracoD, 1.05, 0.3, 1.45); braco(m.bracoE, 0.7, -0.3, 1.2); if (typeof usarCabeca === 'function') usarCabeca(m, -0.22); }   // sentado olhando o celular (as duas mãos na frente do peito)
    function poseAlonga(A, m) { const t = (A.t || 0), k = Math.sin(t * 1.3); braco(m.bracoE, 2.9 + k * 0.08, 0.25 + k * 0.1, 0); braco(m.bracoD, 2.9 - k * 0.08, -0.25 + k * 0.1, 0); m.corpo.rotation.x = k * 0.12; }   // alongando, os braços para cima, inclinando de um lado para o outro
    function poseTv(A, m) { const t = (A.t || 0); braco(m.bracoD, 0.9 + Math.max(0, Math.sin(t * 2.2)) * 0.5, 0.2, 0.9); braco(m.bracoE, 0.45, -0.3, 0.6); }   // no sofá, gesticulando com a TV

    function cantoAgora(h) { const L = DIA.find((q) => h < q[0]) || DIA[DIA.length - 1]; let c = L[1]; if (c === 'canto1' || c === 'canto2') c = (CANTO[P.par.id] || CANTO.lucia)[c === 'canto1' ? 0 : 1]; return c; }
    function assentoDe(tipo) {
      const L = (P.R.assentos || []).filter((a) => (tipo === 'sofa' ? a.tipo === 'sofa' : a.tipo !== 'sofa') && (!a.ocupado || a.ocupado === P.A));
      if (!L.length) return null; const J = S().jog;
      return L.reduce((m, a) => { const d = Math.hypot(a.x - J.x, a.z - J.z); return !m || d > m.d ? { a, d } : m; }, null).a;   // o mais longe do jogador (não senta em cima de onde ele está indo)
    }
    // o destino de um canto: { x, z (onde chega em pé), fim(A) (o que faz ao chegar) }
    function destino(c) {
      const K = P.R.mtCasaPar || {};
      if (c === 'sofa' || c === 'mesa') {
        const a = assentoDe(c); if (!a) return destino('livre');
        a.ocupado = P.A; P.assento = a;   // reservado já na escolha: o jogador não senta nele enquanto ela/ele anda até lá
        const fx = a.fx || 0, fz = a.fz || 0, q = P.nav ? P.nav.pontoLivre(a.x + fx * 0.62, a.z + fz * 0.62) : { x: a.x + fx * 0.62, z: a.z + fz * 0.62 };
        return { x: q.x, z: q.z, fim: (A) => {
          if (a.ocupado && a.ocupado !== A) { const D2 = destino(c); P.alvo = D2; P.rota = P.nav ? P.nav.caminho(A.x, A.z, D2.x, D2.z) || [{ x: D2.x, z: D2.z }] : [{ x: D2.x, z: D2.z }]; return; }   // (alguém sentou: procura outro)
          a.ocupado = A; P.assento = a; C.sentarEm(A, a.x, a.z, a.h || 0.5, yawPara(fx, fz)); A.poseFn = c === 'mesa' ? poseCel : P.par.id === 'joao' ? poseTv : null; if (!A.poseFn) A.poseFn = () => {}; } };
      }
      if (c === 'coz' && K.coz) { const q = P.nav ? P.nav.pontoLivre(K.coz[0], K.coz[1]) : { x: K.coz[0], z: K.coz[1] }; return { x: q.x, z: q.z, fim: (A) => { A.yawAlvo = NORTE; A.poseFn = poseCoz; } }; }
      if (c === 'cama' && K.cama) {
        const q = P.nav ? P.nav.pontoLivre(K.cama[0] + 0.55, K.cama[1] + 0.9) : { x: K.cama[0] + 0.55, z: K.cama[1] + 0.9 };
        return { x: q.x, z: q.z, fim: (A) => { A.poseFn = null; A.sentado = true; A.deitado = true; A.x = K.cama[0]; A.z = K.cama[1]; A.y = 0.46; A.yaw = A.yawAlvo = SUL; A.andando = false; for (const br of [A.m.bracoE, A.m.bracoD]) { br.rotation.set(0, 0, 0); if (typeof usarCotovelo === 'function') usarCotovelo(br, 0, 0); } cobertor(true); }, dorme: true };   // deitado: a cabeça no travesseiro (norte). sentado também: a cidade não puxa o y para o chão
      }
      // livre: um ponto aberto no meio da sala (longe dos móveis), alongando
      const L = P.R.lim || { x0: -3, x1: 3, z0: -3, z1: 3 }, cx = (L.x0 + L.x1) / 2 + (L.x1 - L.x0) * 0.12, cz = (L.z0 + L.z1) / 2 + 0.4;
      const q = P.nav ? P.nav.pontoLivre(cx, cz) : { x: cx, z: cz };
      return { x: q.x, z: q.z, fim: (A) => { A.yawAlvo = SUL; A.poseFn = poseAlonga; } };
    }
    // (8.0.12, revisor-cenas-3d) dormindo: coberto do peito aos pés (uma caixa só, criada na primeira noite e escondida de dia)
    function cobertor(on) {
      const K = P.R && P.R.mtCasaPar; if (!K || !K.cama) return;
      if (on && !P.cob) { const G = new api.Geo(), cor = K.colcha || '#e8e0cc'; G.box(1.08, 0.5, 0.62, cor, 0, 0, -0.29); G.box(0.98, 0.47, 0.64, cor, 0, 0, 0.31); G.box(1.1, 0.05, 0.16, '#f4f2ec', 0, 0.49, -0.52); P.cob = G.malha(api.MAT); P.cob.position.set(K.cama[0], 0.48, K.cama[1] + 0.25); P.R.grupo.add(P.cob); }   // o peito um pouco mais alto que as pernas (a dobra branca em cima); as duas partes altas o bastante para cobrir os pés deitados
      if (P.cob) P.cob.visible = !!on;
    }
    // levanta do canto atual (sai da cadeira, da cama) e para de fazer a pose
    function largar(A) {
      if (P.assento) { if (P.assento.ocupado === A) P.assento.ocupado = null; P.assento = null; }
      if (A.deitado) { cobertor(false); A.deitado = false; A.sentado = false; A.y = 0; const K = P.R.mtCasaPar || {}; if (K.cama) { const q = P.nav ? P.nav.pontoLivre(K.cama[0] + 0.55, K.cama[1] + 0.9) : null; A.x = q ? q.x : K.cama[0] + 0.55; A.z = q ? q.z : K.cama[1] + 0.9; } }
      if (A.sentado) { const ax = A.x, az = A.z, fx = Math.cos(A.yaw), fz = -Math.sin(A.yaw); C.emPe(A, ax + fx * 0.55, az + fz * 0.55, A.yaw); }
      A.poseFn = null; if (A.m && A.m.corpo) { A.m.corpo.rotation.x = 0; A.m.corpo.rotation.z = 0; }
      for (const b of [A.m.bracoE, A.m.bracoD]) { b.rotation.set(0, 0, 0); if (typeof usarCotovelo === 'function') usarCotovelo(b, 0, 0); }
      if (typeof usarCabeca === 'function') usarCabeca(A.m, 0);
    }
    function irPara(c, logo) {
      const A = P.A; P.canto = c; largar(A); const D = destino(c); P.alvo = D; P.espera = 0; P.tRefaz = 0;
      if (logo || !P.nav) { C.emPe(A, D.x, D.z, A.yaw); P.rota = null; D.fim(A); P.alvo = null; return; }   // (ao entrar: já está lá)
      P.rota = P.nav.caminho(A.x, A.z, D.x, D.z) || [{ x: D.x, z: D.z }];
    }

    function entrar(R, A, par, o) {
      sair(); if (!R || !A || !par) return;
      P.R = R; P.A = A; P.par = par; P.o = o || {}; P.nav = P.o.nav || null;
      A.tipo = 'casaPar'; A.vel = 1.15;
      irPara(cantoAgora(C.dd().hora), true);
      R.alvosVivos = (v) => { const s = S(); if (!P.A || s.modo !== 'livre' || P.A.deitado) return; v.push({ x: P.A.x, z: P.A.z + 0.7, r: 1.2, txt: P.o.txt, y: P.A.sentado ? 1.9 : 2.4, fn: P.o.falar }); };
    }
    function sair() {
      if (P.A) { try { largar(P.A); } catch (e) { /* já saiu */ } }
      if (P.cob) { if (P.cob.parent) P.cob.parent.remove(P.cob); try { P.cob.geometry.dispose(); } catch (e) { /* nada */ } P.cob = null; }
      if (P.R && P.R.alvosVivos) P.R.alvosVivos = null;
      P.A = null; P.R = null; P.par = null; P.nav = null; P.rota = null; P.alvo = null; P.assento = null; P.canto = '';
    }
    function tick(dt) {
      const A = P.A, s = S(); if (!A || !s || !s.jog) return; A.t = (A.t || 0) + dt;
      if (s.modo !== 'livre') { A.andando = false; return; }            // numa cena (conversando, dormindo): fica onde está
      const c = cantoAgora(C.dd().hora); if (c !== P.canto) irPara(c, false);
      const J = s.jog;
      if (P.rota && P.rota.length) {
        const p = P.rota[0], dx = p.x - A.x, dz = p.z - A.z, d = Math.hypot(dx, dz), st = (A.vel || 1.15) * dt;
        const nx = A.x + dx / (d || 1) * Math.min(st, d), nz = A.z + dz / (d || 1) * Math.min(st, d);
        if (!J.sentado && Math.hypot(nx - J.x, nz - J.z) < 0.62) {   // o jogador no caminho: espera um pouco e contorna
          A.andando = false; P.espera += dt; P.tRefaz -= dt;
          if (P.espera > 0.9 && P.tRefaz <= 0 && P.nav && P.alvo) { P.tRefaz = 0.6; const r2 = P.nav.caminho(A.x, A.z, P.alvo.x, P.alvo.z, { x: J.x, z: J.z, r: 0.7 }); if (r2) P.rota = r2; }
          return;
        }
        P.espera = 0;
        if (d <= st) { A.x = p.x; A.z = p.z; P.rota.shift(); } else { A.x = nx; A.z = nz; }
        A.yawAlvo = Math.atan2(-dz, dx); A.andando = true;
        if (!P.rota.length) { P.rota = null; A.andando = false; if (P.alvo) { const al = P.alvo; P.alvo = null; al.fim(A); } }   // (o fim pode refazer a rota: assento tomado)
        return;
      }
      A.andando = false;
      if (!A.sentado && !A.deitado && !A.poseFn && Math.hypot(J.x - A.x, J.z - A.z) < 2.2) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);   // parado sem fazer nada: olha para ele
    }
    return { entrar, sair, tick, _P: P };
  }

  window.FutebolJS.registrarFase({ id: 'casaPar', nome: 'A rotina de quem mora junto', nucleoMinimo: '8.0.12', iniciar: async () => {}, criar });
})();
