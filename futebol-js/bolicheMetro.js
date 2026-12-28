/* =====================================================================
   FUTEBOL JS · bolicheMetro.js · (8.0.19) O BOLICHE DO COMPLEXO DE ATIVIDADES (a cidade grande)
   (8.1.2) fora do Brasil, os adversários têm nomes do país (M.pais.gente).
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'bolicheMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o lazerMetro.js (M.bol): a escolha "Boliche" no cartão das atividades (direto no mapa, sem saguão) chama
     escolher() (com quem jogar) e, depois da viagem, rodar(plano): a sala 'mtBoliche', a partida e a volta ao mapa.
   - COM QUEM: "gente da casa" (2 a 5 adversários sorteados: nome, rosto, roupa e nível) ou "chamar amigos" (a mesma lista do
     futebol: amigos com 20 corações ou mais e os colegas de clube dos contatos; 1 a 5, e se vier 1 só a casa completa até 2).
     Com amigos tem a cena do Zap Zap (falas próprias do boliche, de quem está no trabalho também) e a partida é 2 h depois.
     Partida completa (10 frames) ou rápida (5 frames). A pista custa 40 fakes (o sapato vem junto); cada um paga a sua.
   - (8.21.0, pedido do Herick) 4 LUGARES na mesma sala (LOCAIS/TEMAS: Strike Point, Anos 50, Cósmico e Tropical: cores, luzes, decoração e
     o ÓLEO da pista mudam; o óleo muda onde a bola começa a curvar), 4 DIFICULDADES (o nível dos adversários, a faixa verde e o tamanho da
     linha da mira), 1 a 5 adversários, a tela única de montar a partida, o TUTORIAL (5 passos, só na primeira vez) e as cenas: a entrada,
     o replay do strike e do spare difícil (os pinos gravados) e o pódio. A linha da mira é o caminho DE VERDADE da bola (caminho()).
   - (8.0.20, pedido do Herick) A sala virou um retângulo de 20 x 27 m (sem a sala das máquinas no canto): o painel vai de parede a parede,
     os pares de pistas ficam a 5 m um do outro (1,6 m de divisória larga entre eles, com a mureta da aproximação até atrás dos sofás), e
     o salão leste tem o fliperama com 5 máquinas, a mesa de hóquei de ar, as mesinhas e a lanchonete. Os grupos das outras pistas
     começam pelas mais longe da nossa. O PINO ficou mais leve (1,35 kg) e mais "vivo": sobe com a pancada (h, vh), quica, dá cambalhota
     (tomb) e gira deitado (giro); no ar não bate nos outros nem para no chão.
   - A SALA: 6 pistas (madeira com as setas e os pontos, canaletas, divisórias, o retorno das bolas), os pinos com a máquina
     (a barra que varre e a grade que desce com os pinos novos), o painel no alto com o nome do complexo, os monitores do placar
     (o da nossa pista é uma tela de verdade: CanvasTexture redesenhada a cada bola), os sofás de cada par de pistas, o balcão do
     aluguel de sapatos com a atendente, a lanchonete com o atendente e mesinhas, o fliperama e as luzes. Dois a quatro grupos
     jogam nas outras pistas o tempo todo (o mesmo motor de física, sem placar), mais à noite e no fim de semana.
   - A FÍSICA (pura, testada em node: _fis): a bola sai com posição, ângulo, velocidade e GIRO. No óleo (os primeiros 62% da
     pista) quase não curva; no seco o giro vira velocidade lateral (atrito) até a bola rolar. Canaleta: a bola sai da pista e
     não pega pino. Os pinos são discos (em pé 6 cm; caindo crescem até 9,5 cm, a "varrida" do pino deitado), choque elástico
     com massas (bola 6,8 kg, pino 1,55 kg), o pino cai quando sai com mais de 0,32 m/s, as laterais (kickback) devolvem os pinos
     para o meio e o fosso engole o que passa do fundo. Passos fixos de 1/240 s. A bola no bolso com curva faz ~60% de strike;
     reta no meio do pino 1, quase nunca (fica split).
   - A PONTUAÇÃO de verdade: strike (10 + as duas bolas seguintes), spare (10 + a próxima), o último frame com até 3 bolas.
     O placar marca X, /, - e os números; o split aparece no aviso ("SPLIT 7-10").
   - A IA (os adversários e quem joga nas outras pistas): cada um tem mão (destro ou canhoto), giro, velocidade e nível (0 a 10).
     Primeira bola: mira o bolso do lado da mão (o ângulo sai de uma busca pela trajetória sem pinos). Spare: testa mirar cada pino
     de pé (5 desvios) com bola mais reta e SIMULA com erro, escolhendo a que derruba mais. Depois o erro do nível (posição,
     ângulo, velocidade, giro e às vezes uma bola "solta"). Nível 1 faz ~95 pontos; nível 5, ~145; nível 10, ~230.
   - O JOGADOR: POSIÇÃO (onde a bola sai) e MIRA (o ponto nas setas da pista, com a linha até lá), a CURVA (barra: para um lado,
     reta, para o outro) e o LANÇAR: segure e solte na faixa verde da força (fora dela a bola sai menos precisa). Arrastar na tela
     muda a posição ou a mira (o botão escolhe qual); teclado: setas ou A/D, W/S para a curva, espaço segurado para lançar.
     A precisão melhora com as partidas jogadas (metro.lazer.bol.jogos) e um pouco com passe e finalização.
   - AS FALAS: quem joga comenta a própria bola e os outros comentam (strike, spare, canaleta, split, quase, frame aberto, duplo,
     turkey, o começo, o último frame, quem está ganhando e quem perdeu); os amigos têm falas próprias. Uma fala por vez (o
     balão da cidade), sem repetir a mesma na partida.
   - Desempenho: a sala é uma Geo só + atlas; os 60 pinos são UMA InstancedMesh (só as pistas que se mexeram recalculam);
     as bolas são 1 malha por jogador; a física das pistas vizinhas roda no mesmo passo (11 corpos por pista). 3 luzes.
   - Salva em historia.cidade (dados.metro.lazer.bol): { jogos, vit, rec, strikes, ult: { dia, pts }, tut, loc, dif, nAdv, nF, vd, seq } e os corações nos amigos.
   - (8.4.22) falas da Violeta, do Índigo e do Breno.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pk = (l) => l[Math.floor(Math.random() * l.length)];
  const lerp = (a, b, k) => a + (b - a) * k;

  // ================================================================== A FÍSICA (pura: u = lado, + para a direita de quem joga; s = da linha de falta até o fundo)
  const LANE_L = 15, LW = 1.0414, HW = LW / 2, BOARD = LW / 39, R_B = 0.1085, R_P = 0.0605, R_PC = 0.095, M_B = 6.8, G = 9.8;
  const OIL = 0.62 * LANE_L, KICK = HW + 0.29, PIT = LANE_L + 0.97, DECK0 = LANE_L - 0.35, SETAS = 4.6;
  const SPOTS = [[0, 0], [-0.1524, 0.2639], [0.1524, 0.2639], [-0.3048, 0.5278], [0, 0.5278], [0.3048, 0.5278], [-0.4572, 0.7917], [-0.1524, 0.7917], [0.1524, 0.7917], [0.4572, 0.7917]];
  const FP = { vCai: 0.28, eBP: 0.78, ePP: 0.7, eK: 0.72, fPe: 2.6, fVoo: 0.45, fChao: 2.1, tVoo: 0.3, muOil: 0.012, muSeco: 0.16, kH: 0.55, sobe: 0.26, quica: 0.4, mP: 1.35 };   // (8.0.20, pedido do Herick) mP: o pino mais leve (era 1,55 kg): pula, gira e se espalha mais
  const DT = 1 / 240;
  function rack() { return SPOTS.map(([u, ds], i) => ({ i, u, s: LANE_L + ds, vu: 0, vs: 0, est: 0, tq: 0, dir: 0, wob: 0, r: R_P, h: 0, vh: 0, ang: 0, giro: 0, tomb: 0, wt: 0 })); }   // h/vh: a altura do pino no ar; ang/giro: o giro deitado; tomb/wt: a cambalhota
  function copiaPinos(L) { return L.map((p) => Object.assign({}, p)); }
  function novaSim(pinos) { return { b: null, p: copiaPinos(pinos), t: 0, tFim: 0, fim: false, toques: 0, primeiro: -1, batidas: [] }; }
  // l = { u (onde a bola sai), ang (rad, + para a direita), v (m/s), hook (a velocidade lateral que o giro pede: + para a direita) }
  function lancar(S, l) { S.b = { u: l.u, s: 0.3, vu: l.v * Math.sin(l.ang), vs: l.v * Math.cos(l.ang), hook: l.hook, cal: false, fora: false, rot: 0, tCal: -1 }; }
  // (8.21.0) O ÓLEO de cada lugar: até onde ele vai (k = parte da pista) e o atrito do seco. Óleo curto = a bola curva mais cedo e mais; óleo comprido = quase reta. A mira, a IA e a linha do jogador
  //   passam por aqui, então todo mundo joga com a pista que está vendo
  const OLEO = { padrao: { k: 0.62, seco: 0.16 }, curto: { k: 0.48, seco: 0.17 }, longo: { k: 0.76, seco: 0.15 }, aderente: { k: 0.58, seco: 0.215 } };
  let OLF = OIL, OLS = FP.muSeco; function definirOleo(id) { const o = OLEO[id] || OLEO.padrao; OLF = o.k * LANE_L; OLS = o.seco; }
  function mu(s) { if (s < OLF - 0.8) return FP.muOil; if (s > OLF + 0.8) return OLS; return FP.muOil + (OLS - FP.muOil) * (s - OLF + 0.8) / 1.6; }
  // o caminho da bola sem pinos, em pontos (a linha que o jogador vê): out = [u, s, ...] até sMax
  function caminho(l, sMax, out) { const S = { b: null }; lancar(S, l); const b = S.b, dt = 1 / 90; let t = 0, prox = 0.3; out.length = 0; while (b.s < sMax && t < 7) { if (b.s >= prox) { out.push(b.u, b.s); prox += 0.35; } t += dt; const m = mu(b.s), dv = b.hook - b.vu, mx = m * G * FP.kH * dt; b.vu += Math.max(-mx, Math.min(mx, dv)); b.vs -= 0.03 * dt; b.u += b.vu * dt; b.s += b.vs * dt; if (Math.abs(b.u) > HW) break; } return out; }
  function colidir(a, b, ra, rb, ma, mb, e) {
    const du = b.u - a.u, ds = b.s - a.s, d2 = du * du + ds * ds, rr = ra + rb; if (d2 >= rr * rr || d2 < 1e-12) return 0;
    const d = Math.sqrt(d2), nu = du / d, ns = ds / d, vr = (a.vu - b.vu) * nu + (a.vs - b.vs) * ns;
    const pen = rr - d, wa = mb / (ma + mb), wb = ma / (ma + mb); a.u -= nu * pen * wa; a.s -= ns * pen * wa; b.u += nu * pen * wb; b.s += ns * pen * wb;
    if (vr <= 0) return 0;
    const J = (1 + e) * vr / (1 / ma + 1 / mb); a.vu -= J / ma * nu; a.vs -= J / ma * ns; b.vu += J / mb * nu; b.vs += J / mb * ns;
    return J;
  }
  function cair(p) { if (p.est) return; p.est = 1; p.tq = 0; p.dir = Math.atan2(p.vu, p.vs); }
  // o pino que leva uma pancada sobe e dá cambalhota (a altura não muda a física no chão: só quem está no ar não bate nos outros)
  function pancada(p, J, mb) {
    const sp = Math.hypot(p.vu, p.vs), dv = J / FP.mP; if (dv < 0.6) return;
    p.vh = Math.max(p.vh, Math.min(2.4, dv * FP.sobe * (0.6 + Math.random() * 0.8))); if (p.h <= 0) p.h = 0.001;
    p.wt = (Math.random() < 0.5 ? -1 : 1) * (5 + sp * 2.2); p.giro += (Math.random() - 0.5) * sp * 4; void mb;
  }
  function passo(S, dt) {
    S.t += dt; const b = S.b;
    if (b && !b.fora) {
      if (!b.cal) {
        const m = mu(b.s), dv = b.hook - b.vu, mx = m * G * FP.kH * dt; b.vu += Math.max(-mx, Math.min(mx, dv));
        b.vs -= 0.03 * dt;
        if (Math.abs(b.u) > HW + 0.01 && b.s < DECK0 + 0.2) { b.cal = true; b.tCal = S.t; b.u = Math.sign(b.u) * (HW + 0.12); b.vu = 0; }
      }
      b.u += b.vu * dt; b.s += b.vs * dt; b.rot += Math.hypot(b.vu, b.vs) * dt / R_B;
      if (b.s > PIT + 0.3 || b.s < -1) { b.fora = true; S.tFim = S.t; }
    }
    for (const p of S.p) {
      if (p.est === 2) continue;
      if (p.est === 1) {
        p.tq += dt; p.r = R_P + (R_PC - R_P) * Math.min(1, p.tq / 0.15);
        if (p.h > 0) { p.vh -= G * dt; p.h += p.vh * dt; p.tomb += p.wt * dt; if (p.h <= 0) { p.h = 0; if (p.vh < -0.7) { p.vh = -p.vh * FP.quica; p.h = 0.001; p.wt *= 0.55; } else { p.vh = 0; p.tomb = Math.round(p.tomb / Math.PI) * Math.PI; p.wt = 0; } } }
        if (p.giro) { p.ang += p.giro * dt; p.giro *= 1 - Math.min(1, dt * (p.h > 0 ? 0.3 : 2.2)); if (Math.abs(p.giro) < 0.05) p.giro = 0; }
      }
      const sp = Math.hypot(p.vu, p.vs);
      if (sp > 1e-5) {
        const f = p.est === 0 ? FP.fPe : p.h > 0 ? 0.15 : p.tq < FP.tVoo ? FP.fVoo : FP.fChao, red = Math.max(0, sp - f * dt) / sp; p.vu *= red; p.vs *= red;
        p.u += p.vu * dt; p.s += p.vs * dt;
      }
      if (p.wob > 0) p.wob = Math.max(0, p.wob - dt * 0.9);
      if (p.s > DECK0 && Math.abs(p.u) > KICK) { p.u = Math.sign(p.u) * KICK; if (p.vu * Math.sign(p.u) > 0) p.vu = -p.vu * FP.eK; }
      if (p.est === 0 && Math.abs(p.u) > HW + 0.04) cair(p);
      if (p.s > PIT) { p.est = 2; p.vu = p.vs = 0; }
      if (p.s < LANE_L - 1.2 && p.est === 1) p.vs = Math.abs(p.vs) * 0.3;
    }
    if (b && !b.fora && !b.cal) for (const p of S.p) {
      if (p.est === 2) continue;
      if (p.h > 0.22) continue;
      const J = colidir(b, p, R_B, p.r, M_B, FP.mP, FP.eBP);
      if (J) { if (S.primeiro < 0) S.primeiro = p.i; S.toques++; S.batidas.push(J); if (Math.hypot(p.vu, p.vs) > FP.vCai) { cair(p); pancada(p, J); } else p.wob = Math.min(1, p.wob + 0.6); }
    }
    const L = S.p;
    for (let i = 0; i < 10; i++) {
      const a = L[i]; if (a.est === 2) continue;
      for (let j = i + 1; j < 10; j++) {
        const c = L[j]; if (c.est === 2) continue;
        if (a.vu * a.vu + a.vs * a.vs < 1e-6 && c.vu * c.vu + c.vs * c.vs < 1e-6) continue;
        if (Math.abs(a.h - c.h) > 0.3) continue;   // (um passa por cima do outro)
        const J = colidir(a, c, a.r, c.r, FP.mP, FP.mP, FP.ePP);
        if (J) { S.batidas.push(J * 0.6); for (const q of [a, c]) { if (q.est === 0) { if (Math.hypot(q.vu, q.vs) > FP.vCai) { cair(q); pancada(q, J * 0.7); } else q.wob = Math.min(1, q.wob + 0.5); } else if (J / FP.mP > 1.2) pancada(q, J * 0.5); } }
      }
    }
    if (b && b.fora) { let mx = 0; for (const p of S.p) if (p.est !== 2) mx = Math.max(mx, Math.hypot(p.vu, p.vs), p.h > 0 ? 1 : 0); if (mx < 0.03 && S.t - S.tFim > 0.4) S.fim = true; }
    if (S.t > 9) S.fim = true;
  }
  function simular(pinos, l, dt) { const S = novaSim(pinos); lancar(S, l); dt = dt || DT; while (!S.fim) passo(S, dt); return S; }
  const dePe = (S) => S.p.filter((p) => p.est === 0);
  // a trajetória sem pinos: onde a bola chega na linha do pino 1
  function chegada(l, dt) {
    const S = { b: null }; lancar(S, l); dt = dt || 1 / 120; const b = S.b; let t = 0;
    while (b.s < LANE_L && !b.cal && t < 6) { t += dt; const m = mu(b.s), dv = b.hook - b.vu, mx = m * G * FP.kH * dt; b.vu += Math.max(-mx, Math.min(mx, dv)); b.vs -= 0.03 * dt; b.u += b.vu * dt; b.s += b.vs * dt; if (Math.abs(b.u) > HW + 0.01) b.cal = true; }
    return { u: b.u, ang: Math.atan2(b.vu, b.vs), cal: b.cal };
  }
  function mirar(u0, alvo, hook, v) { let a = -0.08, c = 0.08; for (let k = 0; k < 26; k++) { const m = (a + c) / 2, r = chegada({ u: u0, ang: m, v, hook }); if (r.u < alvo) a = m; else c = m; } return (a + c) / 2; }
  // a PONTUAÇÃO: frames = [[r1, r2], ..., [r1, r2, r3]] (nF frames; o último pode ter 3 bolas)
  function placar(frames, nF) {
    const rolls = []; frames.forEach((f) => f.forEach((r) => rolls.push(r)));
    const tot = []; let i = 0, acc = 0;
    for (let f = 0; f < nF; f++) {
      const fr = frames[f]; if (!fr || !fr.length) { tot.push(null); continue; }
      if (f < nF - 1) {
        if (fr[0] === 10) { if (rolls.length > i + 2) { acc += 10 + rolls[i + 1] + rolls[i + 2]; tot.push(acc); } else tot.push(null); i += 1; }
        else if (fr.length < 2) { tot.push(null); i += fr.length; }
        else if (fr[0] + fr[1] === 10) { if (rolls.length > i + 2) { acc += 10 + rolls[i + 2]; tot.push(acc); } else tot.push(null); i += 2; }
        else { acc += fr[0] + fr[1]; tot.push(acc); i += 2; }
      } else {
        const need = fr[0] === 10 || (fr.length > 1 && fr[0] + fr[1] === 10) ? 3 : 2;
        if (fr.length >= need) { acc += fr.reduce((a, b) => a + b, 0); tot.push(acc); } else tot.push(null);
      }
    }
    let total = 0; for (const t of tot) if (t != null) total = t;
    return { tot, total };
  }
  // o placar "ao vivo" (soma o que já dá para somar, sem esperar o bônus): para a lista do lado e quem está na frente
  function parcial(frames) { let s = 0; const r = []; frames.forEach((f) => f.forEach((x) => r.push(x))); let i = 0; for (let f = 0; f < frames.length; f++) { const fr = frames[f]; if (!fr.length) break; if (fr[0] === 10 && f < frames.length - 1) { s += 10 + (r[i + 1] || 0) + (r[i + 2] || 0); i += 1; } else { s += fr.reduce((a, b) => a + b, 0); if (fr.length >= 2 && fr[0] + fr[1] === 10 && fr[0] !== 10 && f < frames.length - 1) s += r[i + 2] || 0; i += fr.length; } } return s; }
  // as marcas de um frame: X, /, -, números
  function marcas(fr, ultimo) {
    const n = (v) => (v === 0 ? '-' : String(v)), m = [];
    for (let k = 0; k < fr.length; k++) {
      const v = fr[k];
      if (k === 0) m.push(v === 10 ? 'X' : n(v));
      else if (k === 1) m.push(ultimo && fr[0] === 10 ? (v === 10 ? 'X' : n(v)) : fr[0] + v === 10 ? '/' : n(v));
      else if (fr[0] === 10 && fr[1] === 10) m.push(v === 10 ? 'X' : n(v));
      else if (fr[0] === 10) m.push(fr[1] + v === 10 ? '/' : n(v));
      else m.push(v === 10 ? 'X' : n(v));
    }
    return m;
  }
  // os pinos que ficaram e o SPLIT (o pino 1 caiu e o que sobrou ficou separado)
  const VIZ = (() => { const V = SPOTS.map(() => []); for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) if (i !== j && Math.hypot(SPOTS[i][0] - SPOTS[j][0], SPOTS[i][1] - SPOTS[j][1]) < 0.33) V[i].push(j); return V; })();
  function ehSplit(ids) {
    if (ids.length < 2 || ids.includes(0)) return false;
    const vis = new Set([ids[0]]), fila = [ids[0]];
    while (fila.length) { const a = fila.pop(); for (const b of VIZ[a]) if (ids.includes(b) && !vis.has(b)) { vis.add(b); fila.push(b); } }
    return vis.size < ids.length;
  }
  // ---------------------------------------------------------------- A IA
  function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); while (v === 0) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function sigmas(n) { const k = Math.max(0, 10 - n); return { u: 0.01 + k * 0.008, ang: 0.001 + k * 0.0013 + k * k * 0.0001, v: 0.08 + k * 0.05, hook: 0.03 + k * 0.025, ruim: k * 0.014 }; }
  function errar(l, n, r, mult) { r = r || Math.random; mult = mult || 1; const s = sigmas(n), ruim = r() < s.ruim * mult ? 3 : 1; return { u: l.u + gauss(r) * s.u * mult, ang: l.ang + gauss(r) * s.ang * ruim * mult, v: Math.max(3.5, l.v + gauss(r) * s.v * mult), hook: l.hook + gauss(r) * s.hook * mult }; }
  const clampU = (u) => clamp(u, -0.42, 0.42);
  // pf: { mao: 1 | -1, hook: 0..1,1, v: 5,5..8,5, nivel: 0..10 }
  function planoIA(pinos, pf, r, rapido) {   // rapido: sem simular (quem joga nas outras pistas: o cenário não precisa da jogada ótima)
    r = r || Math.random; const de = pinos.filter((p) => p.est === 0); if (!de.length) return null;
    if (de.length === 10) {
      const hk = -pf.mao * pf.hook, alvo = pf.mao * 0.07, cands = [];
      const u0 = clampU(pf.mao * (0.05 + pf.hook * 0.22)); void cands; return { u: u0, ang: mirar(u0, alvo, hk, pf.v), v: pf.v, hook: hk };   // a primeira bola: o bolso (a trajetória sem pinos já resolve; simular aqui custava 3 a 6 ms)
    }
    // spare: no máximo 3 pinos-chave (o da frente e os dois das pontas) com 3 desvios cada, uma simulação por candidata (pior caso ~2 ms)
    const hk = -pf.mao * pf.hook * (pf.nivel >= 6 ? 0.2 : 0.6), v = pf.v + (pf.nivel >= 6 ? 0.6 : 0);
    const ord = de.slice().sort((a, b) => a.s - b.s), chave = [ord[0]]; let esq = de[0], dir = de[0]; for (const p of de) { if (p.u < esq.u) esq = p; if (p.u > dir.u) dir = p; }
    for (const p of [esq, dir]) if (!chave.includes(p)) chave.push(p);
    const u0De = (p) => clampU(p.u > 0.2 ? -0.25 : p.u < -0.2 ? 0.25 : pf.mao * 0.1);
    if (rapido) { const p = chave[0], u0 = u0De(p); return { u: u0, ang: mirar(u0, de.length > 1 ? (esq.u + dir.u) / 2 : p.u, hk, v), v, hook: hk }; }
    let best = null, bv = -1;
    for (const p of chave) for (const off of [-0.06, 0, 0.06]) {
      const u0 = u0De(p), c = { u: u0, ang: mirar(u0, p.u + off, hk, v), v, hook: hk }, S = simular(pinos, c, 1 / 60), d = de.length - dePe(S).length, sc = d + (d === de.length ? 2 : 0);
      if (sc > bv) { bv = sc; best = c; }
    }
    return best;
  }
  const FIS = { LANE_L, HW, BOARD, R_B, R_P, SPOTS, SETAS, FP, rack, novaSim, lancar, passo, simular, dePe, chegada, mirar, placar, parcial, marcas, ehSplit, planoIA, errar, sigmas, gauss, DT, PIT, KICK, OLEO, definirOleo, caminho };

  // ================================================================== OS TEXTOS
  const TX = {
    nome: X('Boliche', 'Bowling', 'Bolos', 'Bowling', 'Bowling'),
    casa: X('Strike Point', 'Strike Point', 'Strike Point', 'Strike Point', 'Strike Point'),
    amigos: X('Chamar amigos', 'Invite friends', 'Llamar a amigos', 'Invita gli amici', 'Inviter des amis'),
    amigosS: X('Zap Zap: partida às {0} (1 a 5 pessoas)', 'Zap Zap: game at {0} (1 to 5 people)', 'Zap Zap: partida a las {0} (1 a 5 personas)', 'Zap Zap: partita alle {0} (1-5 persone)', 'Zap Zap : partie à {0} (1 à 5 personnes)'),
    nAdv: X('{0} adversários', '{0} opponents', '{0} rivales', '{0} avversari', '{0} adversaires'),
    completa: X('Completa (10 frames)', 'Full (10 frames)', 'Completa (10 frames)', 'Completa (10 frame)', 'Complète (10 frames)'),
    completaS: X('A de verdade, uns 15 minutos', 'The real thing, about 15 minutes', 'La de verdad, unos 15 minutos', 'Quella vera, circa 15 minuti', 'La vraie, environ 15 minutes'),
    rapida: X('Rápida (5 frames)', 'Quick (5 frames)', 'Rápida (5 frames)', 'Veloce (5 frame)', 'Rapide (5 frames)'),
    rapidaS: X('Metade da partida, o último frame igual ao 10º', 'Half a game, the last frame like the 10th', 'Media partida, el último frame como el 10.º', 'Mezza partita, l’ultimo frame come il decimo', 'Une demi-partie, la dernière frame comme la 10e'),
    cancelar: X('Cancelar', 'Cancel', 'Cancelar', 'Annulla', 'Annuler'),
    selTit: X('Chamar para o boliche', 'Invite to bowling', 'Llamar a los bolos', 'Invita al bowling', 'Inviter au bowling'),
    selResto: X('Com 1 pessoa só, alguém da casa completa a pista.', 'With just 1 person, a regular joins the lane.', 'Con 1 sola persona, alguien del lugar completa la pista.', 'Con 1 persona sola, un cliente completa la pista.', 'Avec 1 seule personne, un habitué complète la piste.'),
    notaBol: X('Boliche: {0}', 'Bowling: {0}', 'Bolos: {0}', 'Bowling: {0}', 'Bowling : {0}'),
    marcado: X('Boliche marcado às {0}. Todo mundo confirmou.', 'Bowling set for {0}. Everyone confirmed.', 'Bolos a las {0}. Todos confirmaron.', 'Bowling fissato alle {0}. Tutti hanno confermato.', 'Bowling prévu à {0}. Tout le monde a confirmé.'),
    irEsperar: X('Ir para o boliche e esperar lá (até as {0})', 'Go to the bowling alley and wait there (until {0})', 'Ir a la bolera y esperar allí (hasta las {0})', 'Andare al bowling e aspettare lì (fino alle {0})', 'Aller au bowling et attendre là-bas (jusqu’à {0})'),
    convite: [
      X('Bora jogar boliche? Reservei uma pista às {0} no complexo. Quem vem?', 'Bowling, anyone? I booked a lane at {0} at the complex. Who’s in?', '¿Jugamos a los bolos? Reservé una pista a las {0} en el complejo. ¿Quién viene?', 'Bowling? Ho prenotato una pista alle {0} al centro. Chi viene?', 'Un bowling ? J’ai réservé une piste à {0} au complexe. Qui vient ?'),
      X('Galera, boliche às {0} no complexo! Quem fizer menos ponto paga o refri.', 'Guys, bowling at {0} at the complex! Lowest score buys the sodas.', '¡Gente, bolos a las {0} en el complejo! El que haga menos puntos paga los refrescos.', 'Ragazzi, bowling alle {0} al centro! Chi fa meno punti offre le bibite.', 'Les amis, bowling à {0} au complexe ! Le plus petit score paie les sodas.'),
      X('Marquei boliche às {0}. Vem que tem pista pra todo mundo!', 'Bowling at {0}, it’s booked. Come on, there’s room for everyone!', 'Reservé bolos a las {0}. ¡Vengan, que hay sitio para todos!', 'Bowling alle {0}, già prenotato. Venite, c’è posto per tutti!', 'Bowling à {0}, c’est réservé. Venez, il y a de la place pour tout le monde !'),
    ],
    grupo: X('Boliche às {0}', 'Bowling at {0}', 'Bolos a las {0}', 'Bowling alle {0}', 'Bowling à {0}'),
    pista: X('Pista {0}', 'Lane {0}', 'Pista {0}', 'Pista {0}', 'Piste {0}'),
    frame: X('Frame {0}/{1}', 'Frame {0}/{1}', 'Frame {0}/{1}', 'Frame {0}/{1}', 'Frame {0}/{1}'),
    suaVez: X('Sua vez', 'Your turn', 'Tu turno', 'Tocca a te', 'À toi'),
    posicao: X('POSIÇÃO', 'POSITION', 'POSICIÓN', 'POSIZIONE', 'POSITION'),
    mira: X('MIRA', 'AIM', 'MIRA', 'MIRA', 'VISÉE'),
    curva: X('CURVA', 'HOOK', 'EFECTO', 'EFFETTO', 'EFFET'),
    esq: X('ESQ', 'LEFT', 'IZQ', 'SIN', 'G'), reta: X('RETA', 'STRAIGHT', 'RECTA', 'DRITTA', 'DROIT'), dir: X('DIR', 'RIGHT', 'DER', 'DES', 'D'),
    lancar: X('LANÇAR', 'BOWL', 'LANZAR', 'LANCIA', 'LANCER'),
    placar: X('PLACAR', 'SCORES', 'MARCADOR', 'PUNTEGGI', 'SCORES'),
    fechar: X('Fechar', 'Close', 'Cerrar', 'Chiudi', 'Fermer'),
    continuar: X('Continuar', 'Continue', 'Continuar', 'Continua', 'Continuer'),
    acel: X('ACELERAR', 'SPEED UP', 'ACELERAR', 'ACCELERA', 'ACCÉLÉRER'),
    sair: X('SAIR', 'QUIT', 'SALIR', 'ESCI', 'QUITTER'),
    sairQ: X('Sair da partida? O que já foi jogado não conta.', 'Quit the game? Nothing played so far will count.', '¿Salir de la partida? Lo jugado no cuenta.', 'Uscire dalla partita? Quello che hai giocato non conta.', 'Quitter la partie ? Ce qui a été joué ne compte pas.'),
    sairSim: X('Sair', 'Quit', 'Salir', 'Esci', 'Quitter'), sairNao: X('Continuar jogando', 'Keep playing', 'Seguir jugando', 'Continua a giocare', 'Continuer à jouer'),
    total: X('TOTAL', 'TOTAL', 'TOTAL', 'TOTALE', 'TOTAL'),
    voce: X('Você', 'You', 'Tú', 'Tu', 'Toi'),
    // (8.21.0) os lugares (cada um com o óleo dele)
    neon: X('Strike Point', 'Strike Point', 'Strike Point', 'Strike Point', 'Strike Point'), neonS: X('O de sempre: néon e pista com óleo padrão', 'The classic: neon and a standard oil pattern', 'El de siempre: neón y aceite estándar', 'Quello di sempre: neon e olio standard', 'Le classique : néons et huilage standard'),
    retro: X('Anos 50', 'The Fifties', 'Años 50', 'Anni 50', 'Années 50'), retroS: X('Xadrez e jukebox. Óleo curto: a bola curva mais cedo', 'Checkers and a jukebox. Short oil: the ball hooks early', 'Piso a cuadros y rocola. Aceite corto: la bola curva antes', 'Pavimento a scacchi e jukebox. Olio corto: la palla curva prima', 'Damier et juke-box. Huilage court : la boule tourne plus tôt'),
    cosmico: X('Cósmico', 'Cosmic', 'Cósmico', 'Cosmico', 'Cosmique'), cosmicoS: X('Luz negra e planetas. Óleo comprido: a bola vai quase reta', 'Black light and planets. Long oil: the ball goes almost straight', 'Luz negra y planetas. Aceite largo: la bola va casi recta', 'Luce nera e pianeti. Olio lungo: la palla va quasi dritta', 'Lumière noire et planètes. Huilage long : la boule va presque droit'),
    tropical: X('Tropical', 'Tropical', 'Tropical', 'Tropicale', 'Tropical'), tropicalS: X('Bambu, tochas e aquário. Pista aderente: curva forte no fim', 'Bamboo, torches and an aquarium. Grippy lane: a strong late hook', 'Bambú, antorchas y acuario. Pista adherente: mucha curva al final', 'Bambù, torce e acquario. Pista aderente: forte curva finale', 'Bambou, torches et aquarium. Piste adhérente : forte courbe finale'),
    adversarios: X('Adversários', 'Opponents', 'Rivales', 'Avversari', 'Adversaires'), jogarAgora: X('Jogar agora', 'Play now', 'Jugar ahora', 'Gioca ora', 'Jouer maintenant'), jogarAgoraS: X('Com a galera da casa', 'With the regulars', 'Con la gente del lugar', 'Con i clienti del posto', 'Avec les habitués'),
    ultimaBola: X('Última bola', 'Last ball', 'Última bola', 'Ultima palla', 'Dernière boule'), perfeita: X('PARTIDA PERFEITA!', 'PERFECT GAME!', '¡PARTIDA PERFECTA!', 'PARTITA PERFETTA!', 'PARTIE PARFAITE !'), splitOk: X('SPLIT FECHADO!', 'SPLIT CONVERTED!', '¡SPLIT CERRADO!', 'SPLIT CHIUSO!', 'SPLIT FERMÉ !'), vitoriaT: X('Vitória!', 'Victory!', '¡Victoria!', 'Vittoria!', 'Victoire !'), podio: X('{0} pontos', '{0} points', '{0} puntos', '{0} punti', '{0} points'),
    // (8.21.0) o tutorial (só na primeira vez)
    u1: X('Posição', 'Position', 'Posición', 'Posizione', 'Position'), u1d: X('Arraste na tela para os lados: você muda o lugar de onde a bola sai.', 'Drag sideways on the screen: you change where the ball starts.', 'Arrastra en la pantalla hacia los lados: cambias de dónde sale la bola.', 'Trascina sullo schermo di lato: cambi il punto da cui parte la palla.', 'Glisse sur les côtés de l’écran : tu changes l’endroit d’où part la boule.'),
    u2: X('Mira', 'Aim', 'Puntería', 'Mira', 'Visée'), u2d: X('Toque no ALVO e arraste de novo: a linha mostra o caminho da bola.', 'Tap the TARGET and drag again: the line shows the path of the ball.', 'Toca el BLANCO y arrastra otra vez: la línea muestra el camino de la bola.', 'Tocca il BERSAGLIO e trascina ancora: la linea mostra la strada della palla.', 'Touche la CIBLE et glisse encore : la ligne montre la trajectoire de la boule.'),
    u3: X('Curva', 'Hook', 'Efecto', 'Effetto', 'Effet'), u3d: X('Mexa na barra: a bola vai reta e curva no fim da pista. Entrar de lado no primeiro pino dá mais strike.', 'Move the slider: the ball goes straight and hooks at the end. Hitting the head pin from the side means more strikes.', 'Mueve la barra: la bola va recta y curva al final. Entrar de lado al primer bolo da más strikes.', 'Muovi la barra: la palla va dritta e curva alla fine. Entrare di lato sul primo birillo dà più strike.', 'Bouge la barre : la boule va droit et tourne à la fin. Toucher la première quille de côté donne plus de strikes.'),
    u4: X('Lançar', 'Bowl', 'Lanzar', 'Lanciare', 'Lancer'), u4d: X('Segure LANÇAR e solte quando o marcador passar na faixa VERDE. Fora dela a bola sai torta.', 'Hold THROW and let go when the marker crosses the GREEN band. Outside it the ball goes astray.', 'Mantén LANZAR y suelta cuando el marcador pase por la franja VERDE. Fuera de ella la bola sale torcida.', 'Tieni premuto LANCIA e rilascia quando il segno passa nella fascia VERDE. Fuori, la palla va storta.', 'Maintiens LANCER et relâche quand le repère passe dans la zone VERTE. En dehors, la boule part de travers.'),
    u5: X('Os pontos', 'Scoring', 'Los puntos', 'I punti', 'Les points'), u5d: X('STRIKE (todos na 1ª bola) vale 10 mais as duas bolas seguintes. SPARE (todos em 2 bolas) vale 10 mais a próxima.', 'A STRIKE (all on the 1st ball) is 10 plus your next two balls. A SPARE (all in 2 balls) is 10 plus the next one.', 'STRIKE (todos en la 1.ª bola) vale 10 más las dos bolas siguientes. SPARE (todos en 2 bolas) vale 10 más la próxima.', 'STRIKE (tutti con la 1ª palla) vale 10 più le due palle seguenti. SPARE (tutti in 2 palle) vale 10 più la prossima.', 'STRIKE (toutes à la 1re boule) vaut 10 plus les deux boules suivantes. SPARE (toutes en 2 boules) vaut 10 plus la suivante.'), uValendo: X('AGORA É VALENDO!', 'NOW IT’S FOR REAL!', '¡AHORA VA EN SERIO!', 'ORA SI FA SUL SERIO!', 'MAINTENANT, C’EST POUR DE VRAI !'),
    // os avisos grandes no meio da tela
    mStrike: X('STRIKE!', 'STRIKE!', '¡STRIKE!', 'STRIKE!', 'STRIKE !'), mSpare: X('SPARE!', 'SPARE!', '¡SPARE!', 'SPARE!', 'SPARE !'),
    mDuplo: X('DUPLO!', 'DOUBLE!', '¡DOBLE!', 'DOPPIO!', 'DOUBLÉ !'), mTurkey: X('TURKEY!', 'TURKEY!', '¡PAVO!', 'TURKEY!', 'TURKEY !'),
    mSeq: X('{0} STRIKES SEGUIDOS!', '{0} STRIKES IN A ROW!', '¡{0} STRIKES SEGUIDOS!', '{0} STRIKE DI FILA!', '{0} STRIKES D’AFFILÉE !'),
    mCanaleta: X('CANALETA', 'GUTTER BALL', 'CANAL', 'CANALE', 'GOUTTIÈRE'), mZero: X('NENHUM PINO', 'NO PINS', 'NINGÚN BOLO', 'NESSUN BIRILLO', 'AUCUNE QUILLE'),
    mPinos: X('{0} PINOS', '{0} PINS', '{0} BOLOS', '{0} BIRILLI', '{0} QUILLES'), mPino1: X('1 PINO', '1 PIN', '1 BOLO', '1 BIRILLO', '1 QUILLE'),
    mSplit: X('SPLIT {0}', 'SPLIT {0}', 'SPLIT {0}', 'SPLIT {0}', 'SPLIT {0}'),
    fBoa: X('NA MEDIDA', 'JUST RIGHT', 'JUSTA', 'PERFETTA', 'PILE DEDANS'), fFraca: X('FRACO', 'TOO SOFT', 'FLOJO', 'DEBOLE', 'TROP FAIBLE'), fForte: X('FORTE DEMAIS', 'TOO HARD', 'DEMASIADO FUERTE', 'TROPPO FORTE', 'TROP FORT'),
    vel: X('{0} km/h', '{0} km/h', '{0} km/h', '{0} km/h', '{0} km/h'),
    // o fim
    fimTit: X('Fim da partida', 'Game over', 'Fin de la partida', 'Fine partita', 'Fin de la partie'),
    lugar: X('{0}º · {1} · {2} pontos', '#{0} · {1} · {2} points', '{0}.º · {1} · {2} puntos', '{0}º · {1} · {2} punti', '{0}e · {1} · {2} points'),
    venceu: X('Você venceu!', 'You won!', '¡Ganaste!', 'Hai vinto!', 'Tu as gagné !'),
    perdeu: X('Quem venceu foi {0}.', '{0} won.', 'Ganó {0}.', 'Ha vinto {0}.', '{0} a gagné.'),
    seus: X('Você fez {0} pontos, com {1} strikes e {2} spares.', 'You scored {0} points, with {1} strikes and {2} spares.', 'Hiciste {0} puntos, con {1} strikes y {2} spares.', 'Hai fatto {0} punti, con {1} strike e {2} spare.', 'Tu as fait {0} points, avec {1} strikes et {2} spares.'),
    recorde: X('Novo recorde pessoal!', 'New personal best!', '¡Nuevo récord personal!', 'Nuovo record personale!', 'Nouveau record personnel !'),
    recAnt: X('Seu recorde: {0}', 'Your best: {0}', 'Tu récord: {0}', 'Il tuo record: {0}', 'Ton record : {0}'),
    amizade: X('Jogar junto aproximou vocês: +{0} corações com {1}.', 'Playing together brought you closer: +{0} hearts with {1}.', 'Jugar juntos los acercó: +{0} corazones con {1}.', 'Giocare insieme vi ha avvicinato: +{0} cuori con {1}.', 'Jouer ensemble vous a rapprochés : +{0} cœurs avec {1}.'),
    e: X(' e ', ' and ', ' y ', ' e ', ' et '),
    jogoHoje: X('Hoje tem jogo do clube. O boliche fica para um dia sem jogo.', 'There’s a club match today. Bowling is for days without a match.', 'Hoy hay partido del club. Los bolos quedan para un día sin partido.', 'Oggi gioca il club. Il bowling è per i giorni senza partita.', 'Il y a un match du club aujourd’hui. Le bowling, ce sera un jour sans match.'),
    fechado: X('O boliche fecha às 22h30. Já é tarde para uma partida.', 'The bowling alley closes at 10:30 pm. It’s too late for a game.', 'La bolera cierra a las 22:30. Ya es tarde para una partida.', 'Il bowling chiude alle 22:30. È tardi per una partita.', 'Le bowling ferme à 22 h 30. Il est trop tard pour une partie.'),
    // a sala (placas e painéis)
    pSapatos: X('ALUGUEL DE SAPATOS', 'SHOE RENTAL', 'ALQUILER DE ZAPATOS', 'NOLEGGIO SCARPE', 'LOCATION DE CHAUSSURES'),
    pLanche: X('LANCHONETE', 'SNACK BAR', 'CAFETERÍA', 'SNACK BAR', 'SNACK'),
    pFliper: X('FLIPERAMA', 'ARCADE', 'RECREATIVOS', 'SALA GIOCHI', 'ARCADE'),
    nAtend: X('Atendente', 'Attendant', 'Encargada', 'Addetta', 'Employée'), nLanche: X('Lanchonete', 'Snack bar', 'Cafetería', 'Snack bar', 'Snack'),
  };
  // os nomes de quem está na casa (sorteados)
  const NOMES_M = ['Rogério', 'Fábio', 'Wesley', 'Juninho', 'Paulão', 'Edu', 'Marcelo', 'Diego', 'Thiago', 'Leandro', 'Vitinho', 'Renan', 'Sandro', 'Igor', 'Mateus', 'Cléber', 'Gustavo', 'Alemão'];
  const NOMES_F = ['Patrícia', 'Aline', 'Bruna', 'Camila', 'Fernanda', 'Jéssica', 'Renata', 'Tati', 'Michele', 'Vanessa', 'Larissa', 'Priscila', 'Débora', 'Kelly', 'Simone', 'Bia'];
  // o jeito de cada amigo jogar boliche (nível 0 a 10, mão, giro, velocidade) e a linha da lista
  const PERF_AMIGO = {
    val: { nivel: 7, mao: 1, hook: 0.25, v: 6.4, nota: X('Jogava no boliche do bairro nos anos 80. Bola reta e certeira', 'Bowled at the neighborhood alley in the 80s. Straight and precise', 'Jugaba en la bolera del barrio en los 80. Recta y certera', 'Giocava al bowling del quartiere negli anni 80. Dritta e precisa', 'Il jouait au bowling du quartier dans les années 80. Droite et précise') },
    vizinho: { nivel: 5, mao: 1, hook: 0.45, v: 6.0, nota: X('Mão firme de goleiro, mas lança devagar', 'A goalkeeper’s steady hands, but bowls slowly', 'Manos firmes de portero, pero lanza despacio', 'Mani ferme da portiere, ma lancia piano', 'Des mains de gardien, mais il lance lentement') },
    joao: { nivel: 4, mao: 1, hook: 0.95, v: 7.4, nota: X('Curva demais e narra a própria bola', 'Hooks way too much and narrates his own ball', 'Da demasiado efecto y narra su propia bola', 'Fa troppo effetto e racconta la sua palla', 'Trop d’effet, et il commente sa propre boule') },
    lucia: { nivel: 3, mao: 1, hook: 0.2, v: 5.8, nota: X('Joga pela diversão; comemora até 3 pinos', 'Plays for fun; celebrates even 3 pins', 'Juega por diversión; celebra hasta 3 bolos', 'Gioca per divertirsi; festeggia anche 3 birilli', 'Joue pour s’amuser ; fête même 3 quilles') },
    julia: { nivel: 6, mao: 1, hook: 0.6, v: 7.2, nota: X('Competitiva: odeia perder até no boliche', 'Competitive: hates losing, even at bowling', 'Competitiva: odia perder hasta en los bolos', 'Competitiva: odia perdere anche a bowling', 'Compétitive : déteste perdre, même au bowling') },
    cadu: { nivel: 2, mao: -1, hook: 0.3, v: 5.6, nota: X('Canhoto e tímido; primeira vez no boliche', 'Left-handed and shy; first time bowling', 'Zurdo y tímido; primera vez en los bolos', 'Mancino e timido; prima volta a bowling', 'Gaucher et timide ; première fois au bowling') },
    violeta: { nivel: 5, mao: 1, hook: 0.3, v: 5.8, nota: X('Mão de tatuadora: firme e lenta', 'Tattoo artist’s hand: steady and slow', 'Mano de tatuadora: firme y lenta', 'Mano da tatuatrice: ferma e lenta', 'Main de tatoueuse : ferme et lente') },
    indigo: { nivel: 6, mao: 1, hook: 0.4, v: 6.0, nota: X('Mede três vezes, lança uma', 'Measures three times, throws once', 'Mide tres veces, lanza una', 'Misura tre volte, tira una', 'Mesure trois fois, lance une fois') },
    breno: { nivel: 4, mao: 1, hook: 0.3, v: 8.0, nota: X('Força de sobra, mira em observação', 'Power to spare, aim under review', 'Fuerza de sobra, puntería en estudio', 'Forza da vendere, mira da rivedere', 'De la force à revendre, visée à revoir') },
    toninho: { nivel: 5, mao: 1, hook: 0.5, v: 6.8, nota: X('Fala muito, joga certinho', 'Talks a lot, bowls neatly', 'Habla mucho, juega prolijo', 'Parla tanto, gioca preciso', 'Parle beaucoup, joue proprement') },
    carla: { nivel: 4, mao: 1, hook: 0.35, v: 6.2, nota: X('Força de pizzaiola, mira nem tanto', 'A pizza maker’s strength, not so much aim', 'Fuerza de pizzera, puntería no tanto', 'Forza da pizzaiola, mira meno', 'La force d’une pizzaïola, la visée un peu moins') },
    rosa: { nivel: 6, mao: -1, hook: 0.55, v: 6.6, nota: X('Canhota, calma e chata de vencer', 'Left-handed, calm and tough to beat', 'Zurda, tranquila y difícil de vencer', 'Mancina, calma e dura da battere', 'Gauchère, calme et coriace') },
  };
  const NIVEL_TXT = [X('nunca jogou', 'never played', 'nunca jugó', 'mai giocato', 'n’a jamais joué'), X('iniciante', 'beginner', 'principiante', 'principiante', 'débutant'), X('médio', 'average', 'medio', 'medio', 'moyen'), X('bom', 'good', 'bueno', 'bravo', 'bon'), X('craque', 'ace', 'crack', 'asso', 'as')];
  const nivelTxt = (n) => NIVEL_TXT[n < 1 ? 0 : n < 4 ? 1 : n < 6 ? 2 : n < 8 ? 3 : 4];
  // ---------------------------------------------------------------- AS FALAS (eu: quem jogou fala da própria bola · ou: alguém comenta a bola de {0})
  const F = {
    euStrike: [
      X('Isso! Todos os dez!', 'Yes! All ten!', '¡Eso! ¡Los diez!', 'Sì! Tutti e dieci!', 'Oui ! Les dix !'),
      X('Viram isso? Viram?', 'Did you see that? Did you?', '¿Vieron eso? ¿Lo vieron?', 'Avete visto? Avete visto?', 'Vous avez vu ça ? Vu ?'),
      X('É assim que se faz!', 'That’s how it’s done!', '¡Así se hace!', 'Ecco come si fa!', 'Voilà comment on fait !'),
      X('Strike! Pode anotar aí!', 'Strike! Write that down!', '¡Strike! ¡Anótenlo!', 'Strike! Segnatelo!', 'Strike ! Notez-le !'),
      X('Nem eu acreditei nessa.', 'Even I didn’t believe that one.', 'Ni yo me lo creí.', 'Non ci credevo nemmeno io.', 'Même moi, je n’y croyais pas.'),
      X('Entrou no bolso direitinho!', 'Right in the pocket!', '¡Entró justo en el bolsillo!', 'Dritta nella tasca!', 'Pile dans la poche !'),
      X('Barulho bom, esse!', 'Now that’s a good sound!', '¡Qué buen sonido!', 'Che bel rumore!', 'Ça, c’est un bon bruit !'),
    ],
    ouStrike: [
      X('Que bola, {0}!', 'What a ball, {0}!', '¡Qué bola, {0}!', 'Che palla, {0}!', 'Quelle boule, {0} !'),
      X('Strike, {0}? Assim não dá!', 'A strike from {0}! No fair!', '¡Strike de {0}! ¡Así no vale!', 'Strike di {0}! Così non vale!', 'Strike de {0} ! Pas juste !'),
      X('Limpou a pista, {0}!', 'You cleared the lane, {0}!', '¡Limpiaste la pista, {0}!', 'Hai ripulito la pista, {0}!', 'Tu as nettoyé la piste, {0} !'),
      X('Ô, {0}, deixa um pino pra gente!', 'Hey, {0}, leave a pin for us!', '¡Eh, {0}, déjanos un bolo!', 'Ehi, {0}, lasciaci un birillo!', 'Hé, {0}, laisse-nous une quille !'),
      X('Essa foi bonita!', 'That one was beautiful!', '¡Qué linda esa!', 'Questa era bellissima!', 'Celle-là était belle !'),
      X('Aí sim, {0}!', 'Now we’re talking, {0}!', '¡Eso sí, {0}!', 'Così sì, {0}!', 'Là, oui, {0} !'),
    ],
    euSpare: [
      X('Salvei o frame!', 'Saved the frame!', '¡Salvé el frame!', 'Ho salvato il frame!', 'J’ai sauvé la frame !'),
      X('Spare! Foi no detalhe.', 'Spare! Down to the detail.', '¡Spare! Fue por poco.', 'Spare! Per un pelo.', 'Spare ! Au millimètre.'),
      X('Ufa. Peguei o que sobrou.', 'Phew. Got what was left.', 'Uf. Agarré lo que quedó.', 'Uff. Ho preso quello che restava.', 'Ouf. J’ai eu ce qui restait.'),
      X('Calma que eu sei jogar!', 'Relax, I know how to play!', '¡Tranquilos, que sé jugar!', 'Calma, so giocare!', 'Du calme, je sais jouer !'),
      X('Esse spare valeu por um strike.', 'That spare was worth a strike.', 'Ese spare valió un strike.', 'Quello spare valeva uno strike.', 'Ce spare valait un strike.'),
    ],
    ouSpare: [
      X('Boa, {0}, salvou!', 'Nice, {0}, you saved it!', '¡Bien, {0}, salvaste!', 'Grande, {0}, salvato!', 'Bien, {0}, sauvé !'),
      X('Spare limpinho!', 'A clean spare!', '¡Spare limpito!', 'Spare pulito!', 'Spare tout propre !'),
      X('Pegou o resto, {0}!', 'You got the rest, {0}!', '¡Agarraste el resto, {0}!', 'Hai preso il resto, {0}!', 'Tu as eu le reste, {0} !'),
      X('Que frieza, {0}. Nem tremeu.', 'Cool as ice, {0}. Didn’t even flinch.', '¡Qué sangre fría, {0}! Ni tembló.', 'Che sangue freddo, {0}! Non ha tremato.', 'Quel sang-froid, {0} ! Pas un tremblement.'),
    ],
    euCanaleta: [
      X('Não. Não, não, não.', 'No. No, no, no.', 'No. No, no, no.', 'No. No, no, no.', 'Non. Non, non, non.'),
      X('A bola tem vontade própria!', 'This ball has a mind of its own!', '¡La bola tiene vida propia!', 'Questa palla ha una sua volontà!', 'Cette boule n’en fait qu’à sa tête !'),
      X('Ninguém viu isso, combinado?', 'Nobody saw that, okay?', 'Nadie vio eso, ¿de acuerdo?', 'Nessuno ha visto niente, d’accordo?', 'Personne n’a rien vu, d’accord ?'),
      X('Foi de propósito. Estratégia.', 'That was on purpose. Strategy.', 'Fue a propósito. Estrategia.', 'L’ho fatto apposta. Strategia.', 'C’était exprès. Stratégie.'),
      X('Essa pista é torta, só pode.', 'This lane must be crooked.', 'Esta pista está torcida, seguro.', 'Questa pista è storta, di sicuro.', 'Cette piste est tordue, c’est sûr.'),
    ],
    ouCanaleta: [
      X('Canaletaaa!', 'Gutter baaall!', '¡Canaaal!', 'Canaleee!', 'Gouttièèère !'),
      X('Calma, {0}, a pista é pra frente!', 'Easy, {0}, the lane goes forward!', '¡Calma, {0}, la pista es para adelante!', 'Calma, {0}, la pista va dritta!', 'Doucement, {0}, la piste, c’est tout droit !'),
      X('A canaleta agradece, {0}.', 'The gutter says thanks, {0}.', 'El canal te lo agradece, {0}.', 'Il canale ringrazia, {0}.', 'La gouttière te remercie, {0}.'),
      X('Faz parte, {0}. Faz parte.', 'It happens, {0}. It happens.', 'Pasa, {0}. Pasa.', 'Capita, {0}. Capita.', 'Ça arrive, {0}. Ça arrive.'),
      X('Ih, foi passear, a bola.', 'Uh-oh, the ball went for a walk.', 'Uy, la bola se fue a pasear.', 'Ops, la palla è andata a fare un giro.', 'Oh, la boule est partie se promener.'),
    ],
    euSplit: [
      X('Ah, não! Ficou um de cada lado.', 'Oh, no! One on each side.', '¡Ah, no! Quedó uno de cada lado.', 'Ah, no! Uno per lato.', 'Ah, non ! Une de chaque côté.'),
      X('Split. Agora é rezar.', 'A split. Time to pray.', 'Split. Ahora a rezar.', 'Split. Adesso si prega.', 'Un split. Il ne reste qu’à prier.'),
      X('Esse buraco no meio é crueldade.', 'That gap in the middle is just cruel.', 'Ese hueco en el medio es una crueldad.', 'Quel buco in mezzo è una crudeltà.', 'Ce trou au milieu, c’est cruel.'),
    ],
    ouSplit: [
      X('Split! Quero ver pegar esse, {0}.', 'A split! Let’s see you pick that up, {0}.', '¡Split! A ver si agarras ese, {0}.', 'Split! Voglio vederti prenderlo, {0}.', 'Un split ! J’aimerais te voir le faire, {0}.'),
      X('Xi, abriu tudo.', 'Yikes, it split wide open.', 'Uy, se abrió todo.', 'Ahi, si è aperto tutto.', 'Aïe, tout s’est ouvert.'),
      X('Os dois cantinhos. Boa sorte, {0}!', 'Both corners. Good luck, {0}!', 'Las dos esquinas. ¡Suerte, {0}!', 'Tutti e due gli angoli. Buona fortuna, {0}!', 'Les deux coins. Bonne chance, {0} !'),
    ],
    euQuase: [
      X('Nove! Faltou um tiquinho.', 'Nine! Just a tiny bit short.', '¡Nueve! Faltó un poquito.', 'Nove! È mancato un pelo.', 'Neuf ! Il manquait un poil.'),
      X('Aquele pino ficou de birra.', 'That pin is just being stubborn.', 'Ese bolo se quedó de caprichoso.', 'Quel birillo fa i capricci.', 'Cette quille fait sa tête de mule.'),
      X('Balançou e não caiu. Sacanagem.', 'It wobbled and stayed up. Unbelievable.', 'Se movió y no cayó. Increíble.', 'Ha traballato e non è caduto. Incredibile.', 'Elle a vacillé sans tomber. Incroyable.'),
      X('Quase. Esse quase dói.', 'So close. That one hurts.', 'Casi. Ese casi duele.', 'Quasi. Questo quasi fa male.', 'Presque. Ce presque fait mal.'),
    ],
    euAberto: [
      X('Deixei escapar.', 'Let it slip away.', 'Se me escapó.', 'Me lo sono lasciato sfuggire.', 'Je l’ai laissé filer.'),
      X('Próximo frame eu compenso.', 'I’ll make up for it next frame.', 'En el próximo frame lo compenso.', 'Al prossimo frame recupero.', 'Je me rattrape à la prochaine frame.'),
      X('Errei o mais fácil, né?', 'Missed the easiest one, didn’t I?', 'Fallé el más fácil, ¿no?', 'Ho sbagliato il più facile, eh?', 'J’ai raté le plus facile, hein ?'),
      X('Tá, tá, foi feio.', 'Okay, okay, that was ugly.', 'Sí, sí, fue feo.', 'Va bene, è stato brutto.', 'Bon, d’accord, c’était moche.'),
    ],
    euPouco: [
      X('Pelo menos derrubei alguns.', 'At least I knocked a few down.', 'Al menos tiré algunos.', 'Almeno qualcuno l’ho buttato giù.', 'Au moins, j’en ai fait tomber quelques-unes.'),
      X('A bola tava pesada hoje.', 'The ball felt heavy today.', 'La bola estaba pesada hoy.', 'La palla oggi era pesante.', 'La boule était lourde aujourd’hui.'),
      X('Aquecendo ainda, gente.', 'Still warming up, folks.', 'Todavía calentando, gente.', 'Mi sto ancora scaldando, gente.', 'Je m’échauffe encore, les amis.'),
    ],
    euSeq: [
      X('Tá pegando fogo!', 'I’m on fire!', '¡Estoy que ardo!', 'Sono in fiamme!', 'Je suis en feu !'),
      X('Ninguém me para hoje!', 'Nobody’s stopping me today!', '¡Hoy nadie me para!', 'Oggi non mi ferma nessuno!', 'Personne ne m’arrête aujourd’hui !'),
      X('Mais um? Mais um!', 'Another one? Another one!', '¿Otro? ¡Otro!', 'Un altro? Un altro!', 'Encore un ? Encore un !'),
    ],
    ouSeq: [
      X('Para, {0}! Deixa um pouco pra gente!', 'Somebody stop {0}!', '¡Que alguien pare a {0}!', 'Qualcuno fermi {0}!', 'Quelqu’un arrête {0} !'),
      X('Turkey, {0}? Tá de brincadeira!', 'A turkey from {0}! You’re kidding!', '¡Pavo de {0}! ¡No puede ser!', 'Turkey di {0}! Stai scherzando!', 'Un turkey de {0} ! C’est une blague !'),
      X('{0}, você tá jogando outro esporte.', '{0} is playing a different sport.', '{0} está jugando otro deporte.', '{0} sta giocando a un altro sport.', '{0} joue à un autre sport.'),
    ],
    // os amigos sobre o jogador (o craque do futebol)
    jogStrike: [
      X('{0}, você chuta e derruba pino também!', '{0} kicks goals and knocks pins down too!', '¡{0} mete goles y tira bolos también!', '{0} segna e butta giù birilli!', '{0} marque des buts et fait tomber les quilles aussi !'),
      X('Craque é craque em qualquer lugar.', 'A star is a star anywhere.', 'Un crack es crack en cualquier lado.', 'Un campione è un campione ovunque.', 'Un crack reste un crack partout.'),
      X('Vou contar pro técnico, {0}!', 'I’m telling your coach, {0}!', '¡Se lo voy a contar al técnico, {0}!', 'Lo dico all’allenatore, {0}!', 'Je vais le dire au coach, {0} !'),
      X('Tem certeza que nunca jogou, {0}?', 'Sure you’ve never played, {0}?', '¿De verdad nunca jugaste, {0}?', 'Davvero non hai mai giocato, {0}?', 'Tu n’as vraiment jamais joué, {0} ?'),
    ],
    jogCanaleta: [
      X('No futebol a bola entra, né, {0}?', 'At least in football the ball goes in, right, {0}?', 'En el fútbol la bola entra, ¿no, {0}?', 'Almeno nel calcio la palla entra, eh, {0}?', 'Au foot, au moins, le ballon rentre, hein, {0} ?'),
      X('Ô, {0}, aqui não pode usar o pé!', 'Hey, {0}, no feet allowed here!', '¡Eh, {0}, aquí no se puede usar el pie!', 'Ehi, {0}, qui non si usano i piedi!', 'Hé, {0}, ici on n’utilise pas les pieds !'),
      X('Ainda bem que o clube não tá vendo.', 'Good thing the club isn’t watching.', 'Menos mal que el club no está mirando.', 'Meno male che la società non guarda.', 'Heureusement que le club ne regarde pas.'),
      X('Isso vai pro vídeo de erros, {0}.', 'That’s going in the blooper reel, {0}.', 'Eso va al video de errores, {0}.', 'Questa va nel video degli errori, {0}.', 'Ça va dans le bêtisier, {0}.'),
    ],
    // o resto da partida
    comeco: [
      X('Bora! Quem perder paga a batata!', 'Let’s go! Loser buys the fries!', '¡Vamos! ¡El que pierda paga las papas!', 'Forza! Chi perde paga le patatine!', 'C’est parti ! Le perdant paie les frites !'),
      X('Eu tô sentindo que hoje vai.', 'I’ve got a feeling about today.', 'Siento que hoy sale.', 'Me lo sento, oggi va.', 'Je sens que c’est le bon jour.'),
      X('Escolhi a bola mais bonita, já ganhei.', 'I picked the prettiest ball, I’ve already won.', 'Elegí la bola más linda, ya gané.', 'Ho scelto la palla più bella, ho già vinto.', 'J’ai pris la plus belle boule, j’ai déjà gagné.'),
      X('Que comece a humilhação!', 'Let the humiliation begin!', '¡Que empiece la humillación!', 'Che l’umiliazione abbia inizio!', 'Que l’humiliation commence !'),
      X('Esse sapato é confortável, sabia?', 'These shoes are comfy, you know?', 'Estos zapatos son cómodos, ¿sabían?', 'Queste scarpe sono comode, sai?', 'Ces chaussures sont confortables, tu sais ?'),
    ],
    ultimo: [
      X('Último frame! Agora é tudo ou nada.', 'Last frame! All or nothing now.', '¡Último frame! Ahora es todo o nada.', 'Ultimo frame! Ora è tutto o niente.', 'Dernière frame ! C’est tout ou rien.'),
      X('Ninguém respira agora.', 'Nobody breathe now.', 'Que nadie respire ahora.', 'Adesso nessuno respiri.', 'Personne ne respire maintenant.'),
      X('Decide aqui, galera.', 'This decides it, folks.', 'Aquí se decide, gente.', 'Si decide qui, gente.', 'Tout se joue ici, les amis.'),
    ],
    atras: [
      X('Ainda dá pra virar!', 'We can still turn this around!', '¡Todavía se puede dar vuelta!', 'Si può ancora rimontare!', 'On peut encore renverser la vapeur !'),
      X('Deixa eu chegar perto, gente.', 'Just let me catch up, folks.', 'Déjenme acercarme, gente.', 'Lasciatemi avvicinare, gente.', 'Laissez-moi revenir, les amis.'),
      X('Tô só dando vantagem.', 'I’m just giving you a head start.', 'Solo estoy dando ventaja.', 'Vi sto solo dando un vantaggio.', 'Je vous laisse juste de l’avance.'),
    ],
    frente: [
      X('Quem tá na frente mesmo? Ah, sou eu.', 'Who’s in the lead again? Oh, me.', '¿Quién va primero? Ah, yo.', 'Chi è in testa? Ah, io.', 'Qui mène déjà ? Ah, moi.'),
      X('Podem tentar, mas o placar é meu.', 'You can try, but the score is mine.', 'Pueden intentarlo, pero el marcador es mío.', 'Potete provarci, ma il punteggio è mio.', 'Vous pouvez essayer, le score est à moi.'),
    ],
    fimVenci: [
      X('Ganhei! Cadê o troféu?', 'I won! Where’s my trophy?', '¡Gané! ¿Y el trofeo?', 'Ho vinto! Dov’è il trofeo?', 'J’ai gagné ! Où est mon trophée ?'),
      X('Foi divertido. Principalmente ganhar.', 'That was fun. Especially the winning.', 'Fue divertido. Sobre todo ganar.', 'È stato divertente. Soprattutto vincere.', 'C’était drôle. Surtout gagner.'),
      X('Revanche? Quando quiserem.', 'A rematch? Anytime.', '¿Revancha? Cuando quieran.', 'Rivincita? Quando volete.', 'Une revanche ? Quand vous voulez.'),
    ],
    fimPerdi: [
      X('Na próxima eu ganho. Anota.', 'I’ll win next time. Write it down.', 'La próxima gano yo. Anótenlo.', 'La prossima vinco io. Segnatelo.', 'La prochaine fois, je gagne. Notez.'),
      X('Boa partida, galera.', 'Good game, everyone.', 'Buena partida, gente.', 'Bella partita, gente.', 'Belle partie, tout le monde.'),
      X('Eu deixei vocês ganharem. Educação.', 'I let you win. Good manners.', 'Los dejé ganar. Educación.', 'Vi ho lasciato vincere. Educazione.', 'Je vous ai laissés gagner. Politesse.'),
    ],
    fimJogVenceu: [
      X('Parabéns, {0}! Ganhou com sobra.', 'Congrats, {0}! An easy win.', '¡Felicidades, {0}! Ganaste de sobra.', 'Complimenti, {0}! Vittoria netta.', 'Bravo, {0} ! Une victoire facile.'),
      X('Você ganhou, {0}. Que ódio. Parabéns.', '{0} won. Ugh. Congrats.', 'Ganó {0}. Qué rabia. Felicidades.', 'Ha vinto {0}. Che rabbia. Complimenti.', '{0} a gagné. Grr. Bravo.'),
      X('Revanche semana que vem, {0}!', 'Rematch next week, {0}!', '¡Revancha la semana que viene, {0}!', 'Rivincita la settimana prossima, {0}!', 'Revanche la semaine prochaine, {0} !'),
    ],
    fimJogPerdeu: [
      X('Hoje quem brilhou fui eu, {0}.', 'Today I was the one who shone, {0}.', 'Hoy brillé yo, {0}.', 'Oggi ho brillato io, {0}.', 'Aujourd’hui, c’est moi qui ai brillé, {0}.'),
      X('Fica no futebol, {0}. Brincadeira!', 'Stick to football, {0}. Just kidding!', 'Quédate en el fútbol, {0}. ¡Es broma!', 'Resta al calcio, {0}. Scherzo!', 'Reste au foot, {0}. Je rigole !'),
      X('Jogou bem, {0}. Mas eu joguei melhor.', 'You played well, {0}. But I played better.', 'Jugaste bien, {0}. Pero yo jugué mejor.', 'Hai giocato bene, {0}. Ma io meglio.', 'Tu as bien joué, {0}. Mais moi mieux.'),
    ],
  };
  // as falas próprias de cada amigo (no começo ou depois de um strike dele)
  const F_AMIGO = {
    val: [X('Nos anos 80 eu era o rei dessa pista, sabia?', 'In the 80s I was the king of these lanes, you know?', 'En los 80 yo era el rey de esta pista, ¿sabías?', 'Negli anni 80 ero il re di questa pista, sai?', 'Dans les années 80, j’étais le roi de cette piste, tu sais ?'),
      X('Joelho ruim, mão boa. É o que tem.', 'Bad knee, good hand. That’s what I’ve got.', 'Rodilla mala, mano buena. Es lo que hay.', 'Ginocchio cattivo, mano buona. È quel che c’è.', 'Mauvais genou, bonne main. C’est ce que j’ai.')],
    vizinho: [X('Pegar pênalti era mais fácil que isso.', 'Saving penalties was easier than this.', 'Atajar penales era más fácil que esto.', 'Parare i rigori era più facile di questo.', 'Arrêter des penalties, c’était plus facile.'),
      X('Devagar e sempre. Pino não foge.', 'Slow and steady. Pins don’t run away.', 'Despacio y siempre. Los bolos no se escapan.', 'Piano e sempre. I birilli non scappano.', 'Lentement mais sûrement. Les quilles ne s’enfuient pas.')],
    joao: [X('E a bola vai... vai... STRIKE DO PINHA!', 'And the ball goes... goes... A PINHA STRIKE!', 'Y la bola va... va... ¡STRIKE DE PINHA!', 'E la palla va... va... STRIKE DI PINHA!', 'Et la boule part... part... STRIKE DE PINHA !'),
      X('Atenção, torcida: João Pinha na pista!', 'Attention, fans: João Pinha on the lane!', 'Atención, hinchada: ¡João Pinha en la pista!', 'Attenzione, tifosi: João Pinha in pista!', 'Attention, public : João Pinha sur la piste !')],
    lucia: [X('Eu gosto é do barulhinho dos pinos!', 'What I love is the sound of the pins!', '¡Lo que me gusta es el ruidito de los bolos!', 'Mi piace il rumore dei birilli!', 'Moi, j’adore le bruit des quilles !'),
      X('Tirei foto da bola, ficou linda.', 'I took a picture of the ball, it came out lovely.', 'Le saqué una foto a la bola, quedó linda.', 'Ho fatto una foto alla palla, è venuta benissimo.', 'J’ai pris la boule en photo, elle est superbe.')],
    julia: [X('Não tô aqui pra brincar, tô aqui pra ganhar.', 'I’m not here to play around, I’m here to win.', 'No vine a jugar, vine a ganar.', 'Non sono qui per giocare, sono qui per vincere.', 'Je ne suis pas là pour rigoler, je suis là pour gagner.'),
      X('Igual cobrança de falta: mira e confia.', 'Just like a free kick: aim and trust it.', 'Como un tiro libre: apuntas y confías.', 'Come una punizione: mira e fidati.', 'Comme un coup franc : vise et fais confiance.')],
    cadu: [X('E-eu nunca joguei isso. Vai com calma comigo.', 'I-I’ve never played this. Go easy on me.', 'N-nunca jugué esto. Tranquilos conmigo.', 'N-non ci ho mai giocato. Andateci piano.', 'J-je n’ai jamais joué. Allez-y doucement.'),
      X('Caiu! Caiu um monte! Eu vi!', 'They fell! A bunch fell! I saw it!', '¡Cayeron! ¡Cayeron un montón! ¡Lo vi!', 'Sono caduti! Un sacco! L’ho visto!', 'Elles sont tombées ! Plein ! J’ai vu !')],
    violeta: [X('Eu dei nome para os pinos. Agora ficou difícil derrubar o Jorge.', 'I named the pins. Now it’s hard to knock Jorge down.', 'Les puse nombre a los bolos. Ahora me cuesta tirar a Jorge.', 'Ho dato un nome ai birilli. Ora mi dispiace buttare giù Jorge.', 'J’ai donné un nom aux quilles. Dur de renverser Jorge maintenant.'),
      X('STRIKE! Desculpa, Jorge! Você viveu bem!', 'STRIKE! Sorry, Jorge! You had a good life!', '¡PLENO! ¡Perdón, Jorge! ¡Viviste bien!', 'STRIKE! Scusa, Jorge! Hai vissuto bene!', 'STRIKE ! Pardon, Jorge ! Tu as bien vécu !')],
    indigo: [X('Sapato alugado. Eu vou precisar de um momento.', 'Rented shoes. I’m going to need a moment.', 'Zapatos alquilados. Voy a necesitar un momento.', 'Scarpe a noleggio. Mi serve un momento.', 'Chaussures louées. Il me faut un moment.'),
      X('Todos no chão. Que simetria satisfatória.', 'All of them down. What satisfying symmetry.', 'Todos al suelo. Qué simetría tan satisfactoria.', 'Tutti giù. Che simmetria soddisfacente.', 'Tous au sol. Quelle symétrie satisfaisante.')],
    breno: [X('A bola tem sete quilos. Peguei a mais pesada. Me arrependi, mas ninguém precisa saber.', 'This ball weighs fifteen pounds. I picked the heaviest. I regret it, but no one needs to know.', 'La bola pesa siete kilos. Agarré la más pesada. Me arrepentí, pero nadie tiene que saberlo.', 'La palla pesa sette chili. Ho preso la più pesante. Me ne pento, ma nessuno deve saperlo.', 'La boule fait sept kilos. J’ai pris la plus lourde. Je regrette, mais chut.'),
      X('STRIKE! Mercado em alta, minha gente!', 'STRIKE! Bull market, people!', '¡PLENO! ¡Mercado en alza, gente!', 'STRIKE! Mercato in rialzo, gente!', 'STRIKE ! Marché en hausse, les amis !')],
    toninho: [X('Aqui é igual barba: precisão no detalhe.', 'It’s like a shave: precision in the details.', 'Es como una barba: precisión en el detalle.', 'È come una barba: precisione nei dettagli.', 'C’est comme une barbe : la précision dans le détail.'),
      X('Na barbearia eu conto essa pra todo mundo.', 'I’m telling everyone about this at the barbershop.', 'En la barbería se lo cuento a todos.', 'In barberia lo racconto a tutti.', 'Au salon, je raconte ça à tout le monde.')],
    carla: [X('Bola de boliche é igual massa: tem que ter jeito.', 'A bowling ball is like dough: it takes a knack.', 'Una bola de bolos es como la masa: hay que tener maña.', 'La palla da bowling è come l’impasto: ci vuole mano.', 'Une boule, c’est comme la pâte : il faut le coup de main.'),
      X('Força eu tenho. A mira tá chegando.', 'I’ve got the strength. The aim is on its way.', 'Fuerza tengo. La puntería ya llega.', 'La forza ce l’ho. La mira sta arrivando.', 'La force, je l’ai. La visée arrive.')],
    rosa: [X('Paciência. No hospital eu aprendi a esperar.', 'Patience. At the hospital I learned to wait.', 'Paciencia. En el hospital aprendí a esperar.', 'Pazienza. In ospedale ho imparato ad aspettare.', 'Patience. À l’hôpital, j’ai appris à attendre.'),
      X('Canhota é perigosa, hein. Cuidado.', 'Lefties are dangerous, you know. Watch out.', 'Las zurdas son peligrosas, ¿eh? Cuidado.', 'Le mancine sono pericolose, eh. Attenti.', 'Les gauchères sont dangereuses, hein. Attention.')],
  };
  // ---------------------------------------------------------------- O ZAP ZAP DO BOLICHE ({0} = o jogador, {1} = a hora)
  const ZAP = {
    val: [X('Boliche? Agora você falou a minha língua, {0}!', 'Bowling? Now you’re speaking my language, {0}!', '¿Bolos? ¡Ahora hablas mi idioma, {0}!', 'Bowling? Ora parli la mia lingua, {0}!', 'Du bowling ? Là, tu parles ma langue, {0} !'),
      X('Às {1}? Vou levar minha munhequeira dos anos 80.', 'At {1}? I’ll bring my wristband from the 80s.', '¿A las {1}? Llevo mi muñequera de los 80.', 'Alle {1}? Porto il mio polsino degli anni 80.', 'À {1} ? J’apporte mon poignet des années 80.')],
    vizinho: [X('Faz anos que eu não jogo, mas vou sim.', 'I haven’t played in years, but I’m coming.', 'Hace años que no juego, pero voy.', 'Non gioco da anni, ma vengo.', 'Je n’ai pas joué depuis des années, mais je viens.'),
      X('Às {1} tô lá. Só não me apressem.', 'I’ll be there at {1}. Just don’t rush me.', 'A las {1} estoy. Solo no me apuren.', 'Alle {1} ci sono. Ma non mettetemi fretta.', 'J’y serai à {1}. Mais ne me pressez pas.')],
    joao: [X('E ATENÇÃO: João Pinha confirmado na pista das {1}!', 'AND ATTENTION: João Pinha confirmed on the {1} lane!', 'Y ATENCIÓN: ¡João Pinha confirmado en la pista de las {1}!', 'E ATTENZIONE: João Pinha confermato in pista alle {1}!', 'ET ATTENTION : João Pinha confirmé sur la piste de {1} !'),
      X('Boliche! Já tô treinando a narração do strike.', 'Bowling! I’m already rehearsing the strike call.', '¡Bolos! Ya estoy ensayando la narración del strike.', 'Bowling! Sto già provando la telecronaca dello strike.', 'Bowling ! Je répète déjà le commentaire du strike.')],
    lucia: [X('Eba, boliche! Eu amo aquele sapato engraçado.', 'Yay, bowling! I love those funny shoes.', '¡Bien, bolos! Me encantan esos zapatos graciosos.', 'Evviva, bowling! Adoro quelle scarpe buffe.', 'Youpi, du bowling ! J’adore ces chaussures rigolotes.'),
      X('Vou sim, {0}! Mas não ri se eu jogar na canaleta.', 'I’m coming, {0}! But don’t laugh if I hit the gutter.', '¡Claro que voy, {0}! Pero no te rías si la tiro al canal.', 'Vengo, {0}! Ma non ridere se finisco nel canale.', 'Je viens, {0} ! Mais ne rigole pas si je fais une gouttière.')],
    julia: [X('Boliche às {1}? Prepara pra perder, {0}.', 'Bowling at {1}? Get ready to lose, {0}.', '¿Bolos a las {1}? Prepárate para perder, {0}.', 'Bowling alle {1}? Preparati a perdere, {0}.', 'Bowling à {1} ? Prépare-toi à perdre, {0}.'),
      X('Tô dentro. E vale aposta, hein?', 'I’m in. And we’re betting, right?', 'Me apunto. Y hay apuesta, ¿eh?', 'Ci sto. E si scommette, eh?', 'J’en suis. Et on parie, hein ?')],
    cadu: [X('E-eu nunca joguei, mas quero aprender. Vou!', 'I-I’ve never played, but I want to learn. I’m in!', 'N-nunca jugué, pero quiero aprender. ¡Voy!', 'N-non ho mai giocato, ma voglio imparare. Vengo!', 'J-je n’ai jamais joué, mais je veux apprendre. Je viens !'),
      X('Obrigado por chamar, {0}. Às {1} eu tô lá.', 'Thanks for inviting me, {0}. I’ll be there at {1}.', 'Gracias por invitarme, {0}. A las {1} estoy.', 'Grazie dell’invito, {0}. Alle {1} ci sono.', 'Merci de m’inviter, {0}. J’y serai à {1}.')],
    violeta: [X('Boliche tem sapato alugado e bola com três furos. É o esporte mais estranho do mundo. Tô dentro!', 'Bowling has rented shoes and a ball with three holes. Weirdest sport ever. I’m in!', 'Los bolos tienen zapatos alquilados y una bola con tres agujeros. El deporte más raro. ¡Voy!', 'Il bowling ha scarpe a noleggio e una palla con tre buchi. Lo sport più strano. Ci sto!', 'Le bowling, c’est des chaussures louées et une boule à trois trous. Le sport le plus bizarre. J’en suis !'),
      X('Fechado, {0}. Às {1} eu apareço das sombras. Tipo, de ônibus.', 'Deal, {0}. At {1} I emerge from the shadows. By bus, that is.', 'Hecho, {0}. A las {1} salgo de las sombras. O sea, en bus.', 'Fatta, {0}. Alle {1} esco dalle tenebre. Cioè, in autobus.', 'Marché conclu, {0}. À {1}, je surgis des ténèbres. Enfin, en bus.')],
    indigo: [X('Boliche? Levo as minhas próprias meias. Conte comigo.', 'Bowling? I’ll bring my own socks. Count me in.', '¿Bolos? Llevo mis propias medias. Cuenta conmigo.', 'Bowling? Porto i miei calzini. Conta su di me.', 'Du bowling ? J’apporte mes propres chaussettes. Compte sur moi.'),
      X('Agradeço o convite, {0}. Às {1}, pontualmente.', 'Thank you for the invitation, {0}. {1}, on the dot.', 'Agradezco la invitación, {0}. A las {1}, puntual.', 'Grazie dell’invito, {0}. Alle {1}, puntuale.', 'Merci pour l’invitation, {0}. À {1}, ponctuellement.')],
    breno: [X('Boliche? Cowboy joga boliche? Agora joga. Tô dentro!', 'Bowling? Do cowboys bowl? They do now. I’m in!', '¿Bolos? ¿Un cowboy juega a los bolos? Ahora sí. ¡Voy!', 'Bowling? I cowboy giocano a bowling? Da oggi sì. Ci sto!', 'Du bowling ? Un cow-boy joue au bowling ? Maintenant oui. J’en suis !'),
      X('Fechado, {0}. Às {1} eu encosto a Morena na porta.', 'Deal, {0}. At {1} I’ll pull Morena up at the door.', 'Hecho, {0}. A las {1} estaciono a Morena en la puerta.', 'Andata, {0}. Alle {1} parcheggio Morena davanti.', 'Ça marche, {0}. À {1}, je gare Morena devant.')],
    toninho: [X('Boliche! Fecho a cadeira e vou, que barba espera.', 'Bowling! I’ll close up the chair and come, beards can wait.', '¡Bolos! Cierro el sillón y voy, que las barbas esperan.', 'Bowling! Chiudo la poltrona e vengo, le barbe aspettano.', 'Bowling ! Je ferme le fauteuil et je viens, les barbes attendront.'),
      X('Às {1}? Pode marcar meu nome no placar.', 'At {1}? Put my name on the scoreboard.', '¿A las {1}? Pon mi nombre en el marcador.', 'Alle {1}? Scrivi il mio nome sul tabellone.', 'À {1} ? Mets mon nom sur le tableau.')],
    carla: [X('Boliche? Saio da pizzaria e vou direto!', 'Bowling? I’ll leave the pizzeria and head straight there!', '¿Bolos? ¡Salgo de la pizzería y voy directo!', 'Bowling? Esco dalla pizzeria e vengo dritta lì!', 'Du bowling ? Je quitte la pizzeria et j’arrive direct !'),
      X('Fechou, {0}! Levo minha mão de forno.', 'Deal, {0}! I’m bringing my oven-strong arm.', '¡Hecho, {0}! Llevo mi brazo de horno.', 'Fatto, {0}! Porto il mio braccio da forno.', 'Ça marche, {0} ! J’apporte mon bras de four.')],
    rosa: [X('Boliche às {1}? Vou sim. Canhota tem vantagem, sabia?', 'Bowling at {1}? I’m in. Lefties have an edge, you know?', '¿Bolos a las {1}? Voy. Las zurdas tienen ventaja, ¿sabías?', 'Bowling alle {1}? Vengo. Le mancine sono avvantaggiate, sai?', 'Bowling à {1} ? Je viens. Les gauchères ont un avantage, tu sais ?'),
      X('Saio do plantão e passo aí. Me espera, {0}.', 'I’ll get off my shift and come by. Wait for me, {0}.', 'Salgo de la guardia y paso. Espérame, {0}.', 'Finisco il turno e passo. Aspettami, {0}.', 'Je finis ma garde et je passe. Attends-moi, {0}.')],
  };
  const ZAP_TRAB = [
    X('Tô trabalhando ainda, mas às {1} eu escapo pro boliche!', 'Still at work, but I’ll sneak off to bowling at {1}!', 'Todavía trabajando, ¡pero a las {1} me escapo a los bolos!', 'Sto ancora lavorando, ma alle {1} scappo al bowling!', 'Je travaille encore, mais à {1} je m’échappe au bowling !'),
    X('Termino aqui e vou direto. Guarda uma bola pra mim!', 'I’ll finish up here and head straight over. Save me a ball!', 'Termino aquí y voy directo. ¡Guárdame una bola!', 'Finisco qui e vengo subito. Tienimi una palla!', 'Je finis ici et j’arrive direct. Garde-moi une boule !'),
    X('No trampo agora, mas boliche eu não perco. Às {1}!', 'At work now, but I’m not missing bowling. At {1}!', 'En el trabajo ahora, pero los bolos no me los pierdo. ¡A las {1}!', 'Al lavoro adesso, ma il bowling non me lo perdo. Alle {1}!', 'Au boulot là, mais le bowling, je ne rate pas. À {1} !'),
  ];
  const ZAP_JOG = [
    X('Boliche? Bora! Tô dentro, {0}!', 'Bowling? Let’s go! I’m in, {0}!', '¿Bolos? ¡Vamos! ¡Me apunto, {0}!', 'Bowling? Andiamo! Ci sto, {0}!', 'Du bowling ? Allez ! J’en suis, {0} !'),
    X('Beleza, às {1} eu chego.', 'Sure, I’ll be there at {1}.', 'Bien, a las {1} llego.', 'Va bene, alle {1} arrivo.', 'Ok, j’arrive à {1}.'),
    X('Vou só pra ganhar de você fora do campo, {0}.', 'I’m only coming to beat you off the pitch, {0}.', 'Voy solo para ganarte fuera de la cancha, {0}.', 'Vengo solo per batterti fuori dal campo, {0}.', 'Je viens juste pour te battre hors du terrain, {0}.'),
  ];
  const ZAP_DEPOIS = {
    v: [X('Parabéns, {0}! Ganhou bonito no boliche.', 'Congrats, {0}! A great win at bowling.', '¡Felicidades, {0}! Ganaste lindo en los bolos.', 'Complimenti, {0}! Bella vittoria a bowling.', 'Bravo, {0} ! Belle victoire au bowling.'),
      X('Revanche na semana que vem, ouviu?', 'Rematch next week, okay?', 'Revancha la semana que viene, ¿oíste?', 'Rivincita la settimana prossima, capito?', 'Revanche la semaine prochaine, compris ?'),
      X('Ainda tô pensando naquele strike.', 'Still thinking about that strike.', 'Todavía pienso en ese strike.', 'Sto ancora pensando a quello strike.', 'Je pense encore à ce strike.')],
    d: [X('Boa partida, galera! Quem ganhou paga o próximo.', 'Good game, everyone! The winner pays next time.', '¡Buena partida, gente! El que ganó paga la próxima.', 'Bella partita, gente! Chi ha vinto paga la prossima.', 'Belle partie, tout le monde ! Le gagnant paie la prochaine.'),
      X('Na próxima você ganha, {0}. Talvez.', 'You’ll win next time, {0}. Maybe.', 'La próxima ganas tú, {0}. Tal vez.', 'La prossima vinci tu, {0}. Forse.', 'La prochaine fois, tu gagnes, {0}. Peut-être.'),
      X('Que dia bom! Bora repetir.', 'What a great day! Let’s do it again.', '¡Qué buen día! Hay que repetir.', 'Che bella giornata! Rifacciamolo.', 'Super journée ! On remet ça.')],
  };

  // ================================================================== A SALA, A PARTIDA E QUEM JOGA (C: o do lazerMetro.js · LZ: a lista, o Zap Zap e os amigos de lá)
  const PRECO = 40, ULT_PARTIDA = 21.5, H_FECHA = 22.5;
  const W = 20, D = 27, NL = 6, PITCH = 1.7, PAR = 5.0, XM0 = -7.5, Z_F = 2.85, S_POSE = -3.7, NOSSA = 2;   // (8.0.20) a sala é um retângulo maior e cada par de pistas fica a 5 m do outro (1,6 m de corredor entre os pares)
  const xmDe = (p) => XM0 + p * PAR, xcDe = (i) => xmDe(Math.floor(i / 2)) + (i % 2 ? 0.85 : -0.85), zDe = (s) => Z_F - s;
  const CORES_BOLA = ['#c8202e', '#2a64b8', '#1f9e5c', '#7a3fb0', '#e8892a', '#1c1c1f', '#d84a9a', '#2ab0b0', '#c9a43a', '#5a6a7a'];
  const ROUPA_CORES = ['#3a7a5a', '#c8352b', '#2a64b8', '#e8b030', '#7a4fb0', '#f2f2ee', '#1c1c1f', '#e86a9a', '#2ab0b0', '#a0603a'];
  const CALCAS = ['#2a3a5a', '#1c1c1f', '#3a3a40', '#5a4a3a', '#2a4a6a', '#6a6a72'];

  function criar(o) {
    const C = o.C, api = o.api, LZ = o.LZ, S = api.S, dd = C.dd, T = C.T;
    const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
    const nomeJog = () => (typeof PERSONAGEM !== 'undefined' && (PERSONAGEM.apelido || PERSONAGEM.nome)) || T(TX.voce);
    const fmt = (s, ...a) => { let x = String(s); if (x.indexOf('|') >= 0) { const q = x.split('|'); x = fem() ? (q[1] || q[0]) : q[0]; } a.forEach((v, i) => { x = x.split('{' + i + '}').join(String(v)); }); return x; };
    const tt = (k, ...a) => fmt(T(k), ...a);
    const esperarMs = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const bolD = () => { const z = LZ.lz(); return (z.bol = z.bol || { jogos: 0, vit: 0, rec: 0, strikes: 0, ult: null, amigos: {} }); };
    const temJogoHoje = () => { const I = C.info(), J = I && I.jogo; return !!(J && J.dia === dd().dia); };
    const semDe = (s) => Math.abs(C.semDe(s) | 0);   // (o hash pode vir negativo: índice de lista negativo dá undefined)
    // o estado de tudo (L.g muda a cada entrada: quem é de uma visita antiga para)
    const L = { tema: 'neon', D: Quadras.dif('normal'), H: null, g: 0, R: null, A: null, pistas: [], atores: [], grupos: [], t: 0, tj: 0, acel: 1, esperas: [], jogo: null, hud: null, cam: null, camA: null, plano: null, sons: true, usadas: new Set(), tFala: 0, ins: null, mira: null };
    const vivo = (g) => L.g === g && !!L.R;
    const FIM = { fim: true };

    // ---------------------------------------------------------------- 1. ANTES DA VIAGEM: com quem (no mapa)
    function perfilAmigo(id) { const P = PERF_AMIGO[id] || { nivel: 4, mao: 1, hook: 0.4, v: 6.4 }; let nv = P.nivel; if (id === 'cadu') nv = Math.min(6, 2 + ((bolD().amigos.caduJogos | 0) * 0.5)); return { nivel: nv, mao: P.mao, hook: P.hook, v: P.v }; }
    function perfilContato(c) { const r = semDe('bol|' + c.nome); return { nivel: 3 + (r % 4), mao: r % 9 === 0 ? -1 : 1, hook: 0.3 + (r % 5) * 0.12, v: 6.2 + (r % 4) * 0.35 }; }
    function perfilCasa(r, nvM) { const nv = nvM == null ? clamp(Math.round(1 + r() * 7.5), 0, 9) : clamp(nvM + (r() - 0.5) * 2, 0, 10); return { nivel: nv, mao: r() < 0.12 ? -1 : 1, hook: 0.15 + r() * 0.5 + nv * 0.05, v: 5.8 + r() * 1.6 + nv * 0.08 }; }
    function rndDe(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
    function genteDaCasa(n, usados, r, nvM) {
      const out = [];
      for (let i = 0; i < n; i++) {
        const f = r() < 0.4, PG = C.M && C.M.pais && C.M.pais.atual(), G = PG && PG.fora ? C.M.pais.gente() : null, Ls = G ? (f ? G.f : G.m) : f ? NOMES_F : NOMES_M; let nome = Ls[Math.floor(r() * Ls.length)];
        for (let k = 0; k < 10 && usados.has(nome); k++) nome = Ls[Math.floor(r() * Ls.length)]; if (usados.has(nome)) nome += ' ' + (2 + i); usados.add(nome);
        out.push({ tipo: 'casa', nome, f, sem: Math.floor(r() * 9e6) + 11, pf: perfilCasa(r, nvM) });
      }
      return out;
    }
    // escolher(): o cartão de com quem jogar, o tamanho da partida, a lista e o Zap Zap. Devolve o plano ou null (cancelou: nada de viagem)
    const LOCAIS = { neon: { oleo: 'padrao' }, retro: { oleo: 'curto' }, cosmico: { oleo: 'longo' }, tropical: { oleo: 'aderente' } };
    function miniLugar(id, g, w, h) {
      const Q = TEMAS[id], R = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x, y, a, b); }; R(Q.c['#1c2240'] || '#1c2240', 0, 0, w, h); R(Q.c['#e83a8a'] || '#e83a8a', 0, 9, w, 2); R(Q.c['#38d0ff'] || '#38d0ff', 0, 12, w, 1);
      if (id === 'retro') for (let x = 0; x < w; x += 4) for (let y = 0; y < 8; y += 4) R((x + y) % 8 ? '#f0e2c4' : '#1c1c1f', x, y, 4, 4); else if (id === 'cosmico') { for (let i = 0; i < 18; i++) R('#ffffff', (i * 23) % 64, (i * 7) % 9, 1, 1); R('#ff9a3a', 44, 1, 7, 7); R('#28f0ff', 41, 4, 13, 1); } else if (id === 'tropical') { for (let x = 2; x < w; x += 9) { R('#c9a25a', x, 0, 2, 9); R('#3f8a48', x - 2, 1, 6, 2); } } else { R('#f2c230', 18, 2, 28, 5); }
      for (let i = -1; i <= 1; i++) for (let y = 14; y < h; y++) { const k = (y - 14) / 18, m = 3 + k * 7, cx = w / 2 + i * (9 + k * 14); R(Q.c['#d9b27a'] || '#d9b27a', cx - m, y, m * 2, 1); } for (let i = -1; i <= 1; i++) for (let q = -1; q <= 1; q++) { R('#ffffff', w / 2 + i * 9 + q * 2, 13, 1, 4); R('#c8202e', w / 2 + i * 9 + q * 2, 14, 1, 1); } R('#7a3fb0', w / 2 - 3, 25, 5, 5);
    }
    async function escolher() {
      const d = dd();
      if (temJogoHoje()) { await C.avisoCard(T(TX.jogoHoje), T(TX.nome)); return null; }   // (como as peladas: em dia de jogo oficial não dá)
      if (d.hora > ULT_PARTIDA || d.hora >= H_FECHA) { await C.avisoCard(T(TX.fechado), T(TX.nome)); return null; }
      const hj = LZ.hJogoFormado(), daFormar = hj <= ULT_PARTIDA;
      // (8.21.0) tudo numa tela só (o painel do quadras.js)
      const Z = bolD(), QT = Quadras.TX, r0 = await Quadras.painel({ raiz: C.raiz(), cor: '#ff5aa8', tit: T(TX.nome), preco: PRECO + ' fakes', txSair: T(TX.cancelar), som: () => { try { api.som(); } catch (e) { /* sem som */ } },
        linhas: [{ k: 'loc', t: QT.lugar, val: LOCAIS[Z.loc] ? Z.loc : 'neon', ops: Object.keys(LOCAIS).map((id) => ({ id, t: TX[id], sub: TX[id + 'S'], mini: (g, w, h) => miniLugar(id, g, w, h) })) },
          { k: 'dif', t: QT.dificuldade, val: Quadras.difSugerida(Z), ops: Quadras.opsDif(Z) },
          { k: 'n', t: TX.adversarios, val: String(clamp(Z.nAdv | 0, 1, 5) || 2), ops: [1, 2, 3, 4, 5].map((n) => ({ id: String(n), t: String(n), ico: n === 1 ? 'pessoa' : 'grupo' })) },
          { k: 'nF', t: QT.tamanho, val: Z.nF === 10 ? '10' : '5', ops: [{ id: '5', t: TX.rapida, sub: TX.rapidaS }, { id: '10', t: TX.completa, sub: TX.completaS }] }],
        botoes: [{ id: 'zap', t: TX.amigos, sub: () => tt(TX.amigosS, C.hh(hj)), off: () => (daFormar ? '' : tt(TX.amigosS, C.hh(hj))) }, { id: 'ja', t: TX.jogarAgora, sub: () => T(TX.jogarAgoraS), pri: true }] });
      if (!r0) return null; const r = r0.b === 'zap' ? 1 : 0, v0 = r0.v, nF = +v0.nF, DD = Quadras.dif(v0.dif), nvEu = nivelJog(); Z.loc = v0.loc; if (Z.dif !== v0.dif) Z.seq = 0; Z.dif = v0.dif; Z.nAdv = +v0.n; Z.nF = nF;
      let adv = [], esc = [];
      const rnd = rndDe((Date.now() ^ (d.dia * 7919)) >>> 0);
      if (r === 0) {
        adv = genteDaCasa(+v0.n, new Set([nomeJog()]), rnd, nvEu + DD.nv);
      } else {
        esc = await LZ.selecionar('boliche', hj, { max: 5, tit: T(TX.selTit), resto: T(TX.selResto),
          nivel: (a) => perfilAmigo(a.id).nivel, nivelC: (c) => perfilContato(c).nivel, nota: (a) => tt(TX.notaBol, T(PERF_AMIGO[a.id] ? PERF_AMIGO[a.id].nota : nivelTxt(perfilAmigo(a.id).nivel))) });
        if (!esc || !esc.length) return null;
      }
      if (!C.pagar(PRECO)) { await C.semGrana(); return null; }
      C.gravar();
      if (esc.length) {
        const usados = new Set([nomeJog()].concat(esc.map((c) => c.nome)));
        adv = esc.map((c) => (c.tipo === 'amigo' ? { tipo: 'amigo', id: c.id, nome: c.nome, f: !!(LZ.NIVEL_AMIGO[c.id] && LZ.NIVEL_AMIGO[c.id].f), pf: perfilAmigo(c.id) } : { tipo: 'jog', nome: c.nome, f: !!(c.c && c.c.f), c: c.c, sem: (c.c && c.c.sem) || semDe(c.nome), pf: perfilContato(c.c || { nome: c.nome }) }));
        for (const a of adv) a.pf = Object.assign({}, a.pf, { nivel: clamp(a.pf.nivel + DD.nv * 0.7, 0, 10) });   // (o amigo num dia melhor ou pior, conforme a dificuldade)
        if (adv.length < 2) adv = adv.concat(genteDaCasa(2 - adv.length, usados, rnd, nvEu + DD.nv));
        S().modo = 'cena';
        await LZ.zapConvite('boliche', hj, esc, { minha: tt(pk(TX.convite), C.hh(hj)), grupo: tt(TX.grupo, C.hh(hj)), fala: (c, h, i) => falaZap(c, h, i) });
        await C.card({ tit: tt(TX.marcado, C.hh(hj)), ops: [{ t: tt(TX.irEsperar, C.hh(hj)), pri: true }] });
      }
      return { adv, esc, hj: esc.length ? hj : 0, nF, loc: v0.loc, dif: v0.dif };
    }
    function falaZap(c, hj, i) {
      const nome = nomeJog(), hora = C.hh(hj);
      if (c.tipo === 'amigo') { const tb = LZ.trabalhando(c.id, hj), Lz = tb ? ZAP_TRAB : ZAP[c.id] || ZAP_JOG; return fmt(T(Lz[(semDe(c.id + dd().dia) + i) % Lz.length]), nome, hora); }
      return fmt(T(ZAP_JOG[(semDe(c.nome + dd().dia) + i) % ZAP_JOG.length]), nome, hora);
    }

    // ---------------------------------------------------------------- 2. A SALA (mtBoliche): as 6 pistas, a máquina dos pinos, os sofás, o balcão, a lanchonete
    // (8.21.0, pedido do Herick: "não tem mapas diferentes") OS TEMAS: a mesma sala com outra roupa. c = a troca das cores de base; piso = o desenho do chão; luz = [a do salão, a das pistas, força]
    const TEMAS = {
      neon: { c: {}, luz: [0xfff0dc, 0xe8f0ff, 1] },
      retro: { c: { '#1c2240': '#8a2430', '#262c52': '#b03a3e', '#14161c': '#2a1a18', '#141a36': '#5a1620', '#2a2e3a': '#5a2a24', '#e83a8a': '#f0e2c4', '#38d0ff': '#4fc0ae', '#2a1f5a': '#c8433a', '#1f2a5a': '#2f8a80', '#7a3fb0': '#2f8a80', '#2a64b8': '#d8b040', '#d9b27a': '#e2b878', '#c49a62': '#cda063' }, baixo: '#8a2430', alto: '#f0e2c4', friso: '#4fc0ae', luz: [0xfff0d0, 0xfff4e0, 1.05], piso: (g, w, h, pxl) => { pxl(g, '#f0e6d2', 0, 0, w, h); pxl(g, '#241c1c', 0, 0, w / 2, h / 2); pxl(g, '#241c1c', w / 2, h / 2, w / 2, h / 2); } },
      cosmico: { c: { '#1c2240': '#100c2c', '#262c52': '#1a1244', '#141a36': '#0a0820', '#2a2e3a': '#17123a', '#e83a8a': '#ff2fb0', '#38d0ff': '#28f0ff', '#f2c230': '#b6ff3a', '#2a1f5a': '#1c1050', '#1f2a5a': '#0e1c50', '#d9b27a': '#4a3c8c', '#c49a62': '#41347e', '#c9a06a': '#3c3076', '#b48c58': '#332868', '#e8d2a8': '#6a5ab4', '#24262c': '#0c0a20', '#5a2a10': '#28f0ff', '#4a2a10': '#ff2fb0', '#c8352b': '#ff2fb0' }, baixo: '#100c2c', alto: '#0c0922', friso: '#28f0ff', luz: [0xb090ff, 0x9ad8ff, 0.85], brilho: true, piso: (g, w, h, pxl) => { pxl(g, '#0a0820', 0, 0, w, h); const cs = ['#ff2fb0', '#28f0ff', '#b6ff3a', '#ffffff']; for (let i = 0; i < 26; i++) pxl(g, cs[i % 4], (i * 13) % 31, (i * 19 + (i >> 1)) % 31, i % 7 ? 1 : 2, i % 7 ? 1 : 2); } },
      tropical: { c: { '#1c2240': '#2a5a44', '#262c52': '#3a7a5a', '#14161c': '#3a2a1c', '#141a36': '#1f4434', '#2a2e3a': '#5a4430', '#e83a8a': '#f08a3a', '#38d0ff': '#2ac0b0', '#f2c230': '#f6d05a', '#2a1f5a': '#1f6a5a', '#1f2a5a': '#2a7a9a', '#7a3fb0': '#e07a3a', '#d9b27a': '#e4c088', '#c49a62': '#cfa66c', '#c9ced4': '#c9a25a' }, baixo: '#8a6234', alto: '#d8b878', friso: '#5a3f22', luz: [0xffe2b4, 0xfff0d4, 1], piso: (g, w, h, pxl) => { pxl(g, '#a8784a', 0, 0, w, h); for (let i = 0; i < 4; i++) { pxl(g, i % 2 ? '#9a6c40' : '#b08050', 0, i * h / 4, w, h / 4 - 1); pxl(g, '#6a4626', 0, (i + 1) * h / 4 - 1, w, 1); pxl(g, '#6a4626', (i * 11) % w, i * h / 4, 1, h / 4); } } },
    };
    function construir(A, k) {
      const TM = TEMAS[L.tema] || TEMAS.neon, cr = (c) => TM.c[c] || c, pxl = (g, c, x, y, w, h) => C.pxl(g, cr(c), x, y, w, h); { const k0 = k; k = Object.assign({}, k0, { escuro: (c) => k0.escuro(cr(c)), prisma: (B, x, z, rr, y0, y1, c, n) => k0.prisma(B, x, z, rr, y0, y1, cr(c), n), texto: (g, t, x, y, h, c) => k0.texto(g, t, x, y, h, cr(c)) }); }
      const d = dd(), noite = d.hora >= 18.5 || d.hora < 5.5;
      const B = C.sala(A, { W, D, H: 3.6, fundo: 0x05060c, dist: 9, baixo: TM.baixo || '#1c2240', alto: TM.alto || '#262c52', friso: TM.friso || '#e83a8a', porta: '#1c1c1f', capacho: cr('#e83a8a'), hb: 1.1,
        piso: { m: 1.6, d: (g, w, h) => { if (TM.piso) { TM.piso(g, w, h, C.pxl); return; } pxl(g, '#1a1f3a', 0, 0, w, h); const cs = ['#e83a8a', '#38d0ff', '#f2c230', '#7ad04a']; for (let i = 0; i < 22; i++) pxl(g, cs[i % 4], (i * 11 + (i >> 2) * 5) % 31, (i * 7 + (i >> 1) * 3) % 31, i % 3 ? 1 : 2, 1); } } }), { x0, x1, z0, z1 } = B;
      const bx = (w, h, dp, c, x, y, z) => B.box(w, h, dp, cr(c), x, y, z);
      const MAD = '#d9b27a', MAD2 = '#c49a62', CANAL = '#24262c';
      const lanes = [], GL = new A.Geo(), gente = []; let nGl = 0; const glo = (w, h, dp, c, x, y, z) => { GL.box(w, h, dp, cr(c), x, y, z); nGl++; };   // (GL: as luzes de néon, que brilham sozinhas: uma malha só)
      for (let i = 0; i < NL; i++) {
        const xc = xcDe(i); lanes.push({ i, xc });
        // a pista (madeira, das setas ao fundo) e a área de aproximação, num decal deitado cada
        B.decal({ x: xc, y: 0.008, z: zDe((LANE_L + 1.0) / 2), w: LW, h: LANE_L + 1.0, ry: 0, plano: 'h', ppm: 22, d: (g, w, h) => {
          pxl(g, MAD, 0, 0, w, h); for (let q = 2; q < w; q += 3) pxl(g, MAD2, q, 0, 1, h);
          const sy = (s) => Math.round(h - s / (LANE_L + 1.0) * h);
          pxl(g, '#1c1c1f', 0, h - 2, w, 2);                                                  // a linha de falta
          for (let b = 5; b <= 35; b += 5) { const xu = Math.round((b / 39) * w), y = sy(SETAS) - Math.abs(b - 20) * 0.25; pxl(g, '#5a2a10', xu - 1, y, 3, 2); pxl(g, '#5a2a10', xu, y - 2, 1, 2); }   // as setas
          for (const b of [3, 5, 8, 11, 14, 25, 28, 31, 34, 36]) pxl(g, '#5a2a10', Math.round((b / 39) * w), sy(2.1), 1, 1);   // os pontos
          pxl(g, '#e8d2a8', 0, sy(LANE_L + 1.0), w, sy(LANE_L - 0.4) - sy(LANE_L + 1.0));   // o deck dos pinos (mais claro)
          for (const [u, ds] of SPOTS) pxl(g, '#9a7a4a', Math.round((u / LW + 0.5) * w), sy(LANE_L + ds), 1, 1);
        } });
        B.decal({ x: xc, y: 0.008, z: Z_F + 2.3, w: LW + 0.5, h: 4.6, ry: 0, plano: 'h', ppm: 22, d: (g, w, h) => {
          pxl(g, '#c9a06a', 0, 0, w, h); for (let q = 1; q < w; q += 3) pxl(g, '#b48c58', q, 0, 1, h);
          for (const fy of [0.1, 0.45, 0.8]) for (const b of [-0.32, -0.16, 0, 0.16, 0.32]) pxl(g, '#4a2a10', Math.round((b / (LW + 0.5) + 0.5) * w), Math.round(fy * h), 1, 1);
          pxl(g, '#1c1c1f', 0, 0, w, 1);
        } });
        // as canaletas e as tampas entre as pistas
        for (const sd of [-1, 1]) {
          bx(0.235, 0.012, LANE_L + 0.95, CANAL, xc + sd * (HW + 0.118), 0, zDe((LANE_L + 0.95) / 2));
          bx(0.03, 0.04, LANE_L + 0.95, '#3a3d46', xc + sd * (HW + 0.25), 0, zDe((LANE_L + 0.95) / 2));
          if (sd < 0 || i === NL - 1) { bx(0.06, 0.62, 1.55, '#14161c', xc + sd * (KICK + 0.04), 0, zDe(LANE_L + 0.35)); bx(0.065, 0.06, 1.57, '#e83a8a', xc + sd * (KICK + 0.04), 0.5, zDe(LANE_L + 0.35)); }   // as laterais do deck (kickback): uma só entre duas pistas vizinhas
        }
        bx(LW + 0.6, 0.002, zDe(PIT) - z0, '#07070a', xc, 0.001, (zDe(PIT) + z0) / 2);   // o fosso (da borda do deck até a parede)
        bx(LW + 0.6, 0.95, 0.04, '#101016', xc, 0, z0 + 0.04);                              // a cortina do fundo
      }
      // as tampas entre as pistas (o retorno das bolas fica entre as duas de cada par)
      for (let i = 0; i < NL - 1; i++) {
        const xm = (xcDe(i) + xcDe(i + 1)) / 2, par = i % 2 === 0;
        if (!par) {   // entre dois pares: a divisória larga ao longo da pista (com a faixa de luz) e a mureta da aproximação até os sofás
          const wD = xcDe(i + 1) - xcDe(i) - 2 * (HW + 0.265); bx(wD, 0.14, LANE_L + 0.4, '#1c2240', xm, 0, zDe((LANE_L + 0.4) / 2)); bx(0.12, 0.02, LANE_L + 0.4, '#38d0ff', xm, 0.14, zDe((LANE_L + 0.4) / 2));
          bx(0.12, 0.9, 7.3, '#262c52', xm, 0, Z_F + 3.65); bx(0.16, 0.05, 7.34, '#e83a8a', xm, 0.9, Z_F + 3.65); B.bloq(xm, Z_F + 3.65, 0.14, 7.3);
          continue;
        }
        bx(PITCH - LW - 0.52, 0.05, LANE_L + 0.4, '#2a2e3a', xm, 0, zDe((LANE_L + 0.4) / 2));
        {   // o retorno: o capô na aproximação e o trilho onde as bolas esperam
          bx(0.5, 0.58, 1.0, '#1c2240', xm, 0, Z_F + 1.9); bx(0.54, 0.06, 1.04, '#e83a8a', xm, 0.58, Z_F + 1.9);
          bx(0.36, 0.42, 1.5, '#262c52', xm, 0, Z_F + 3.15); bx(0.4, 0.04, 1.54, '#38d0ff', xm, 0.42, Z_F + 3.15);
          for (const sd of [-1, 1]) bx(0.03, 0.08, 1.5, '#c9ced4', xm + sd * 0.12, 0.44, Z_F + 3.15);
          B.bloq(xm, Z_F + 2.62, 0.5, 2.56);
        }
      }
      // a máquina dos pinos atrás do painel: o PAINEL alto com o nome do complexo e o número de cada pista
      const xA = xcDe(0) - 0.85, xB = xcDe(NL - 1) + 0.85, xM = (xA + xB) / 2, wM = xB - xA, zMask = zDe(LANE_L - 0.55);   // (o painel vai de parede a parede: o fundo da sala é reto)
      bx(wM, 2.0, 0.16, '#1c2240', xM, 0.95, zMask); bx(wM, 0.06, 0.2, '#38d0ff', xM, 0.95, zMask);
      for (let i = 0; i < NL; i++) B.decal({ x: xcDe(i), y: 1.75, z: zMask + 0.085, w: 1.5, h: 1.3, ry: 0, ppm: 48, d: (g, w, h) => {
        pxl(g, i % 2 ? '#2a1f5a' : '#1f2a5a', 0, 0, w, h); const cs = ['#e83a8a', '#38d0ff', '#f2c230'];
        for (let q = 0; q < 5; q++) pxl(g, cs[(q + i) % 3], 0, Math.round(h * (0.62 + q * 0.06)), w, 2);
        k.texto(g, String(i + 1), w / 2, h * 0.3, Math.floor(h * 0.36), '#f4f4f0');
        pxl(g, '#f4f4f0', Math.round(w * 0.3), Math.round(h * 0.5), Math.round(w * 0.4), 1);
      } });
      bx(wM, 0.7, 0.16, '#141a36', xM, 2.95, zMask);
      bx(xA - x0, 3.6, zMask - z0, '#1c2240', (x0 + xA) / 2, 0, (zMask + z0) / 2);          // as pontas do painel fechadas até o fundo (a máquina não aparece)
      bx(x1 - xB, 3.6, zMask - z0 + 0.08, '#1c2240', (xB + x1) / 2, 0, (zMask + 0.08 + z0) / 2); bx(x1 - xB, 0.06, 0.04, '#e83a8a', (xB + x1) / 2, 1.1, zMask + 0.1);
      B.bloq((xB + x1) / 2, (zMask + z0) / 2, x1 - xB, zMask - z0 + 0.1);
      B.decal({ x: (xB + x1) / 2, y: 2.25, z: zMask + 0.121, w: 5.0, h: 2.0, ry: 0, ppm: 40, d: (g, w, h) => {   // o mural: a bola e os pinos (no fundo do salão)
        pxl(g, '#1c2240', 0, 0, w, h); const cs = ['#e83a8a', '#38d0ff', '#f2c230']; for (let q = 0; q < 3; q++) pxl(g, cs[q], 0, Math.round(h * (0.72 + q * 0.08)), w, 3);
        for (let q = 0; q < 4; q++) { const px = Math.round(w * (0.52 + q * 0.1)); pxl(g, '#f4f4f0', px, Math.round(h * 0.25), 7, Math.round(h * 0.42)); pxl(g, '#c8202e', px, Math.round(h * 0.33), 7, 3); }
        g.fillStyle = '#7a3fb0'; g.beginPath(); g.arc(w * 0.28, h * 0.45, h * 0.22, 0, Math.PI * 2); g.fill(); pxl(g, '#14161c', Math.round(w * 0.27), Math.round(h * 0.33), 4, 4); pxl(g, '#14161c', Math.round(w * 0.3), Math.round(h * 0.38), 4, 4);
        k.texto(g, T(TX.casa).toUpperCase(), w / 2, h * 0.12, Math.floor(h * 0.13), '#f2c230');
      } });
      B.decal({ x: xM, y: 3.3, z: zMask + 0.085, w: 6.4, h: 0.6, ry: 0, ppm: 40, d: (g, w, h) => { pxl(g, '#141a36', 0, 0, w, h); k.texto(g, T(TX.casa).toUpperCase(), w / 2, h / 2 + 1, Math.floor(h * 0.8), '#f2c230'); pxl(g, '#e83a8a', 0, h - 3, w, 2); } });
      // os MONITORES do placar (um por par, pendurados sobre a aproximação, virados para os sofás); o da nossa pista é uma tela de verdade
      const mons = [];
      for (let p = 0; p < NL / 2; p++) {
        const xm = (xcDe(p * 2) + xcDe(p * 2 + 1)) / 2;
        bx(0.06, 0.2, 0.06, '#2a2a30', xm, 3.42, Z_F + 0.6); bx(1.62, 0.92, 0.1, '#14161c', xm, 2.55, Z_F + 0.6);
        if (p * 2 !== NOSSA) B.decal({ x: xm, y: 3.01, z: Z_F + 0.656, w: 1.5, h: 0.8, ry: 0, ppm: 80, d: (g, w, h) => {
          pxl(g, '#0a1a3a', 0, 0, w, h); pxl(g, '#38d0ff', 0, 0, w, 6); k.texto(g, tt(TX.pista, p * 2 + 1) + ' / ' + (p * 2 + 2), w / 2, 4, 5, '#0a1a3a');
          for (let r = 0; r < 4; r++) { const y = 12 + r * 14; pxl(g, '#13284f', 4, y, w - 8, 12); for (let f = 0; f < 10; f++) { pxl(g, '#2a4a7a', 30 + f * 8, y + 1, 7, 10); } k.texto(g, String(40 + ((p * 37 + r * 53) % 110)), w - 10, y + 6, 6, '#f2c230'); }
        } });
        mons.push({ p, xm });
      }
      // a tela da nossa pista (CanvasTexture redesenhada a cada bola)
      const cvMon = document.createElement('canvas'); cvMon.width = 256; cvMon.height = 136;
      const txMon = A.guardar(new THREE.CanvasTexture(cvMon)); txMon.magFilter = THREE.NearestFilter; txMon.minFilter = THREE.LinearFilter; txMon.generateMipmaps = false;
      const mon = new THREE.Mesh(A.guardar(new THREE.PlaneGeometry(1.5, 0.8)), A.guardar(new THREE.MeshBasicMaterial({ map: txMon }))); const xmN = (xcDe(NOSSA) + xcDe(NOSSA + 1)) / 2;
      mon.position.set(xmN, 3.01, Z_F + 0.656); B.grupo.add(mon);
      // os SOFÁS (um por par, de frente para as pistas, com braços) e o console do placar
      const assentos = [];
      for (let p = 0; p < NL / 2; p++) {
        const xm = (xcDe(p * 2) + xcDe(p * 2 + 1)) / 2, cor = ['#7a3fb0', '#2a64b8', '#c8352b'][p], zs = Z_F + 5.95;
        bx(3.0, 0.4, 0.7, cor, xm, 0, zs); bx(3.0, 0.5, 0.18, k.escuro(cor), xm, 0.4, zs + 0.3); bx(3.04, 0.06, 0.74, k.escuro(cor), xm, 0.4, zs);
        for (const sd of [-1, 1]) { bx(0.16, 0.62, 0.74, k.escuro(cor), xm + sd * 1.58, 0, zs); }
        B.bloq(xm, zs, 3.32, 0.8);
        const lug = []; for (let q = 0; q < 4; q++) lug.push({ x: xm - 1.2 + q * 0.8, z: zs - 0.06, h: 0.46 });   // 4 no sofá (0,8 m: os ombros não se cruzam)
        for (const sd of [-1, 1]) { k.prisma(B, xm + sd * 1.2, zs - 1.0, 0.24, 0, 0.42, k.escuro(cor), 8); k.prisma(B, xm + sd * 1.2, zs - 1.0, 0.25, 0.4, 0.44, cor, 8); B.bloq(xm + sd * 1.2, zs - 1.0, 0.5, 0.5); lug.push({ x: xm + sd * 1.2, z: zs - 1.0, h: 0.44 }); }   // e 2 pufes na frente das pontas
        assentos.push(lug);
        bx(0.42, 0.78, 0.42, '#14161c', xm, 0, Z_F + 4.35); bx(0.34, 0.24, 0.04, '#38d0ff', xm, 0.6, Z_F + 4.56); B.bloq(xm, Z_F + 4.35, 0.44, 0.44);   // o console do placar (no fim do retorno das bolas, entre as duas pistas do par)
      }
      // (8.0.20) as muretas entre os pares vão da linha de falta até atrás dos sofás (no laço das tampas)
      // O ALUGUEL DE SAPATOS (sudoeste): o balcão, as prateleiras com os pares coloridos e a atendente
      bx(3.0, 1.05, 0.6, '#1c2240', -7.0, 0, z1 - 1.75); bx(3.06, 0.06, 0.66, '#f2c230', -7.0, 1.05, z1 - 1.75); B.bloq(-7.0, z1 - 1.75, 3.04, 0.64);
      for (let r = 0; r < 4; r++) for (let q = 0; q < 10; q++) bx(0.22, 0.1, 0.25, ['#c8352b', '#2a64b8', '#1f9e5c', '#e8b030'][(r + q) % 4], -8.4 + q * 0.3, 0.6 + r * 0.42, z1 - 0.2);
      for (let r = 0; r < 4; r++) bx(3.2, 0.04, 0.3, '#3a3a40', -7.05, 0.56 + r * 0.42, z1 - 0.2);
      for (const xs of [-8.67, -5.43]) bx(0.04, 2.0, 0.3, '#3a3a40', xs, 0, z1 - 0.2);   // os montantes da prateleira
      B.decal({ x: -7.0, y: 2.6, z: z1 - 0.04, w: 3.0, h: 0.5, ry: Math.PI, ppm: 48, d: (g, w, h) => { pxl(g, '#e83a8a', 0, 0, w, h); k.texto(g, T(TX.pSapatos), w / 2, h / 2 + 1, Math.floor(h * 0.5), '#f4f4f0'); } });
      B.npc({ id: 'bolAt', seed: 512, fem: true, x: -7.0, z: z1 - 1.05, yaw: NORTE, cores: ['#e83a8a', '#1c1c1f', '#f4f4f0', '#1c1c1f'], nome: T(TX.nAtend), voz: 1 });
      // A LANCHONETE (leste): o balcão, a vitrine, o cardápio luminoso, o atendente e as mesinhas altas
      bx(0.6, 1.05, 4.6, '#1c2240', x1 - 1.6, 0, 4.2); bx(0.66, 0.06, 4.66, '#38d0ff', x1 - 1.6, 1.05, 4.2); B.bloq(x1 - 1.6, 4.2, 0.64, 4.64);
      bx(0.4, 0.3, 1.2, '#c9e8f2', x1 - 1.6, 1.11, 3.0); bx(0.5, 1.6, 2.6, '#3a3a40', x1 - 0.3, 0, 4.2); B.bloq(x1 - 0.3, 4.2, 0.52, 2.62);
      B.decal({ x: x1 - 0.04, y: 2.4, z: 4.2, w: 3.0, h: 0.9, ry: -Math.PI / 2, ppm: 48, d: (g, w, h) => {
        pxl(g, '#14161c', 0, 0, w, h); pxl(g, '#38d0ff', 0, 0, w, 3); k.texto(g, T(TX.pLanche), w / 2, 10, 8, '#38d0ff');
        const cs = ['#e8b030', '#c8352b', '#7ad04a', '#e83a8a']; for (let q = 0; q < 4; q++) { pxl(g, cs[q], 10 + q * 34, 22, 26, 16); pxl(g, '#f4f4f0', 12 + q * 34, 24, 8, 4); }
      } });
      B.npc({ id: 'bolLan', seed: 733, fem: false, x: x1 - 0.95, z: 4.6, yaw: Math.PI, cores: ['#c8352b', '#1c1c1f', '#f4f4f0', '#1c1c1f'], nome: T(TX.nLanche), voz: 2 });
      for (const tz of [1.4, 3.8, 6.2]) { const tx0 = 6.2; k.prisma(B, tx0, tz, 0.36, 0.95, 1.0, '#e8e8e0', 8); k.prisma(B, tx0, tz, 0.06, 0, 0.95, '#3a3a40', 6); B.bloq(tx0, tz, 0.6, 0.6); for (const sd of [-1, 1]) { k.prisma(B, tx0 + sd * 0.62, tz, 0.17, 0.66, 0.72, '#c8352b', 8); k.prisma(B, tx0 + sd * 0.62, tz, 0.03, 0, 0.66, '#3a3a40', 5); } }
      // O FLIPERAMA (nordeste): três máquinas com a tela acesa
      for (let q = 0; q < 5; q++) { const zq = -2.6 - q * 1.5, cor = ['#7a3fb0', '#c8352b', '#2a64b8', '#1f9e5c', '#e8892a'][q]; bx(0.75, 1.75, 0.8, cor, x1 - 0.45, 0, zq); bx(0.06, 0.5, 0.6, '#38d0ff', x1 - 0.86, 1.1, zq); bx(0.2, 0.1, 0.6, '#1c1c1f', x1 - 0.95, 0.9, zq); B.bloq(x1 - 0.45, zq, 0.78, 0.82); }
      B.decal({ x: x1 - 0.04, y: 2.5, z: -5.6, w: 3.2, h: 0.5, ry: -Math.PI / 2, ppm: 40, d: (g, w, h) => { pxl(g, '#7a3fb0', 0, 0, w, h); k.texto(g, T(TX.pFliper), w / 2, h / 2 + 1, Math.floor(h * 0.55), '#f2c230'); } });
      // a MESA DE HÓQUEI DE AR no meio do salão leste (enche o fundo, entre o fliperama e as pistas)
      bx(1.1, 0.78, 2.0, '#1c2240', 6.4, 0, -6.4); bx(1.16, 0.06, 2.06, '#e83a8a', 6.4, 0.78, -6.4); bx(0.96, 0.02, 1.86, '#e8f4fa', 6.4, 0.84, -6.4); bx(0.96, 0.02, 0.02, '#c8202e', 6.4, 0.86, -6.4);
      for (const zz of [-7.2, -5.6]) k.prisma(B, 6.4, zz, 0.05, 0.86, 0.9, zz < -6.4 ? '#c8202e' : '#2a64b8', 8); B.bloq(6.4, -6.4, 1.2, 2.1);
      k.planta(B, 4.8, z1 - 0.6, 1.3); k.planta(B, x1 - 0.6, z1 - 0.6, 1.3); k.planta(B, x0 + 0.6, z1 - 0.6, 1.2); k.planta(B, 4.8, zDe(LANE_L - 0.9) + 0.6, 1.2);
      decorar(B, A, k, { bx, glo, cr, pxl, gente, x0, x1, z0, z1, zMask, xA, xB, xM });
      if (nGl) { const mg = A.guardar(new THREE.MeshBasicMaterial({ vertexColors: true })), m = GL.malha(mg); A.guardar(m.geometry); B.grupo.add(m); }
      // as luzes: o salão, o meio das pistas e o deck dos pinos (dois lados)
      k.luz(B, TM.luz[0], (noite ? 0.65 : 0.55) * TM.luz[2], 16, 0, 3.2, 8.5);
      k.luz(B, TM.luz[1], 0.5 * TM.luz[2], 15, -2.6, 3.3, -3.5);
      k.luz(B, 0xffffff, 0.8, 8, xmDe(0) + 1.4, 1.5, zDe(LANE_L - 0.9));
      k.luz(B, 0xffffff, 0.8, 8, xmDe(2) - 1.4, 1.5, zDe(LANE_L - 0.9));
      // as peças que se mexem (fora da Geo): os 60 pinos numa InstancedMesh, a barra e a mesa de cada pista, as bolas
      const gp = new A.Geo();
      gp.box(0.07, 0.035, 0.07, '#f2f2ee', 0, 0, 0); gp.box(0.11, 0.15, 0.11, '#f8f8f4', 0, 0.035, 0); gp.box(0.088, 0.05, 0.088, '#f8f8f4', 0, 0.185, 0);
      gp.box(0.058, 0.025, 0.058, '#f8f8f4', 0, 0.235, 0); gp.box(0.062, 0.018, 0.062, '#c8202e', 0, 0.26, 0); gp.box(0.056, 0.012, 0.056, '#f8f8f4', 0, 0.278, 0); gp.box(0.062, 0.018, 0.062, '#c8202e', 0, 0.29, 0);
      gp.box(0.074, 0.075, 0.074, '#f8f8f4', 0, 0.308, 0);
      const mp = gp.malha(A.MAT); A.guardar(mp.geometry);
      const ins = new THREE.InstancedMesh(mp.geometry, A.MAT, NL * 10); ins.instanceMatrix.setUsage(THREE.DynamicDrawUsage); ins.frustumCulled = false; B.grupo.add(ins);
      const gb = new A.Geo(); gb.box(LW + 0.12, 0.1, 0.05, '#c9ced4', 0, 0, 0); gb.box(LW + 0.16, 0.03, 0.06, '#e83a8a', 0, 0.1, 0);
      const gm = new A.Geo(); gm.box(LW - 0.06, 0.04, 0.95, '#2a2a30', 0, 0, 0);
      const mb = gb.malha(A.MAT), mm = gm.malha(A.MAT); A.guardar(mb.geometry); A.guardar(mm.geometry);
      for (const ln of lanes) {
        ln.barra = new THREE.Mesh(mb.geometry, A.MAT); ln.barra.visible = false; B.grupo.add(ln.barra);
        ln.mesa = new THREE.Mesh(mm.geometry, A.MAT); ln.mesa.visible = false; B.grupo.add(ln.mesa);
      }
      const geoBola = A.guardar(new THREE.IcosahedronGeometry(R_B, 1)), mats = new Map();
      { const pos = geoBola.attributes.position, cor = new Float32Array(pos.count * 3);   // os três furos: os triângulos perto do topo ficam escuros (cor por vértice: 1 malha por bola)
        const furos = [[0, 1, 0.12], [0.36, 0.93, -0.1], [-0.36, 0.93, -0.1]].map(([x, y, z]) => new THREE.Vector3(x, y, z).normalize()), v = new THREE.Vector3();
        for (let t = 0; t < pos.count; t += 3) { v.set(0, 0, 0); for (let q = 0; q < 3; q++) v.add(new THREE.Vector3().fromBufferAttribute(pos, t + q)); v.normalize(); const escuro = furos.some((f) => f.dot(v) > 0.975); for (let q = 0; q < 3; q++) cor.set(escuro ? [0.06, 0.06, 0.07] : [1, 1, 1], (t + q) * 3); }
        geoBola.setAttribute('color', new THREE.BufferAttribute(cor, 3)); }
      const matBola = (c) => { if (!mats.has(c)) mats.set(c, A.guardar(new THREE.MeshLambertMaterial({ color: c, vertexColors: true }))); return mats.get(c); };
      const novaBola = (c) => { const m = new THREE.Mesh(geoBola, matBola(c)); m.visible = false; B.grupo.add(m); return m; };
      const R = C.pronto(B); let plat = null; try { plat = Quadras.plateia(B.grupo, gente, [cr('#e83a8a'), '#f4f4f0', cr('#38d0ff'), cr('#f2c230')]); if (plat) { A.guardar(plat.malha.geometry); A.guardar(plat.malha.material); } } catch (e) { console.warn('[Boliche] plateia:', e); }
      R.bol = { plat, lanes, ins, novaBola, assentos, cvMon, txMon, xmN, noite };
      R.entrada = { x: -1.2, z: z1 - 1.3, yaw: NORTE };
      return R;
    }

    // o que cada tema tem de diferente nas paredes, nas divisórias das pistas e no salão, e a gente que está por ali (figuras da plateia: olham para as pistas e batem palma no strike)
    function decorar(B, A, k, o) {
      const { bx, glo, cr, pxl, gente, x0, x1, z0, z1, zMask, xA, xB, xM } = o, tema = L.tema in TEMAS ? L.tema : 'neon', nl = zDe(LANE_L / 2), P0 = (x, y, z, ax, az, pe) => gente.push({ x, y, z, ax, az, tm: gente.length % 2, pe: !!pe });
      // as canaletas com um fio de luz e o anel de néon no alto da máquina dos pinos
      for (let i = 0; i < NL; i++) for (const sd of [-1, 1]) glo(0.02, 0.012, LANE_L + 0.3, (i + (sd > 0 ? 1 : 0)) % 2 ? '#38d0ff' : '#e83a8a', xcDe(i) + sd * (HW + 0.25), 0.042, zDe((LANE_L + 0.3) / 2));
      glo(xB - xA, 0.05, 0.03, '#38d0ff', xM, 0.93, zMask + 0.1); glo(xB - xA, 0.05, 0.03, '#e83a8a', xM, 2.93, zMask + 0.1);
      // a parede do oeste, ao lado das pistas: quadros grandes (o que mais aparece quando a câmera segue a bola)
      const quadro = (z, w, h, y, d) => B.decal({ x: x0 + 0.035, y, z, w, h, ry: Math.PI / 2, ppm: 40, d });
      const pino = (g, x, y, e) => { g.fillStyle = '#f8f8f4'; g.fillRect(x - 2 * e, y, 4 * e, 9 * e); g.fillRect(x - 1 * e, y - 5 * e, 2 * e, 5 * e); g.fillRect(x - 1.4 * e, y - 7 * e, 2.8 * e, 3 * e); g.fillStyle = '#c8202e'; g.fillRect(x - 1 * e, y - 3 * e, 2 * e, e); };
      for (let q = 0; q < 4; q++) quadro(zDe(2.4 + q * 3.6), 2.6, 1.7, 2.1, (g, w, h) => {
        if (tema === 'cosmico') { pxl(g, '#141a36', 0, 0, w, h); for (let i = 0; i < 46; i++) pxl(g, '#ffffff', (i * 37 + q * 11) % w, (i * 23) % h, 1, 1); const cs = [['#ff9a3a', '#ffd27a'], ['#28f0ff', '#8affff'], ['#b6ff3a', '#e4ff9a'], ['#ff2fb0', '#ff9ad8']][q]; g.fillStyle = cs[0]; g.beginPath(); g.arc(w * 0.5, h * 0.5, h * 0.3, 0, 7); g.fill(); g.fillStyle = cs[1]; g.beginPath(); g.arc(w * 0.45, h * 0.44, h * 0.14, 0, 7); g.fill(); if (q % 2 === 0) { g.strokeStyle = '#f4f4f0'; g.lineWidth = 3; g.beginPath(); g.ellipse(w * 0.5, h * 0.52, h * 0.46, h * 0.1, -0.3, 0, 7); g.stroke(); } }
        else if (tema === 'tropical') { pxl(g, ['#f6d05a', '#7fd0e0', '#f0a060', '#8ad0a0'][q], 0, 0, w, h); g.fillStyle = '#f08a3a'; g.beginPath(); g.arc(w * 0.72, h * 0.42, h * 0.18, 0, 7); g.fill(); pxl(g, '#2a9ab0', 0, h * 0.66, w, h * 0.34); g.fillStyle = '#6a4626'; g.fillRect(w * 0.28, h * 0.25, 4, h * 0.5); g.fillStyle = '#2f7a42'; for (const a of [-1, -0.5, 0, 0.5, 1]) { g.save(); g.translate(w * 0.29, h * 0.26); g.rotate(a); g.fillRect(-2, -h * 0.2, 5, h * 0.2); g.restore(); } }
        else if (tema === 'retro') { pxl(g, ['#4fc0ae', '#f0e2c4', '#d8433a', '#d8b040'][q], 0, 0, w, h); g.fillStyle = '#1c1c1f'; g.beginPath(); g.arc(w * 0.5, h * 0.5, h * 0.4, 0, 7); g.fill(); g.strokeStyle = '#3a3a40'; g.lineWidth = 1; for (const rr of [0.2, 0.26, 0.32]) { g.beginPath(); g.arc(w * 0.5, h * 0.5, h * rr, 0, 7); g.stroke(); } g.fillStyle = ['#d8433a', '#2f8a80', '#f0e2c4', '#8a2430'][q]; g.beginPath(); g.arc(w * 0.5, h * 0.5, h * 0.14, 0, 7); g.fill(); pxl(g, '#f4f4f0', w * 0.5 - 1, h * 0.5 - 1, 3, 3); }
        else { pxl(g, q % 2 ? '#2a1f5a' : '#141a36', 0, 0, w, h); pxl(g, '#e83a8a', 0, 0, w, 3); pxl(g, '#38d0ff', 0, h - 3, w, 3); if (q % 2) { for (const x of [0.32, 0.5, 0.68]) pino(g, w * x, h * 0.48, 2.6); } else { k.texto(g, ['STRIKE', '', 'SPARE'][q] || 'STRIKE', w / 2, h / 2, Math.floor(h * 0.26), '#f2c230'); } }
        pxl(g, '#14161c', 0, 0, w, 1); pxl(g, '#14161c', 0, h - 1, w, 1); pxl(g, '#14161c', 0, 0, 1, h); pxl(g, '#14161c', w - 1, 0, 1, h);
      });
      for (let q = 0; q < 4; q++) { const z = zDe(2.4 + q * 3.6); glo(0.03, 0.04, 2.7, q % 2 ? '#38d0ff' : '#e83a8a', x0 + 0.06, 1.2, z); glo(0.03, 0.04, 2.7, q % 2 ? '#e83a8a' : '#38d0ff', x0 + 0.06, 2.98, z); }
      // as divisórias largas entre os pares: a decoração do tema, em fila até o fundo
      for (const p of [0, 1]) { const x = (xcDe(p * 2 + 1) + xcDe(p * 2 + 2)) / 2; for (let q = 0; q < 6; q++) { const z = zDe(1.6 + q * 2.3);
        if (tema === 'cosmico') { bx(0.34, 0.12, 0.34, '#262c52', x, 0.14, z); glo(0.12, 0.7, 0.12, ['#ff2fb0', '#28f0ff', '#b6ff3a'][(q + p) % 3], x, 0.26, z); glo(0.26, 0.05, 0.26, '#ffffff', x, 0.96, z); }
        else if (tema === 'tropical') { bx(0.36, 0.3, 0.36, '#8a5a34', x, 0.14, z); if (q % 2) { k.prisma(B, x, z, 0.05, 0.44, 1.2, '#c9a25a', 6); bx(0.2, 0.16, 0.2, '#5a3f22', x, 1.2, z); glo(0.12, 0.2, 0.12, '#ffb03a', x, 1.36, z); glo(0.06, 0.12, 0.06, '#fff0a0', x, 1.56, z); } else { for (const [dx, dz] of [[0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]]) { bx(0.22, 0.5, 0.22, '#2f7a42', x + dx * 0.7, 0.44, z + dz * 0.7); bx(0.3, 0.08, 0.3, '#3f9a52', x + dx * 1.5, 0.86, z + dz * 1.5); } } }
        else if (tema === 'retro') { bx(0.3, 0.1, 0.3, '#1c1c1f', x, 0.14, z); bx(0.13, 0.5, 0.13, '#f8f8f4', x, 0.24, z); bx(0.09, 0.2, 0.09, '#f8f8f4', x, 0.74, z); bx(0.1, 0.05, 0.1, '#c8202e', x, 0.8, z); bx(0.12, 0.14, 0.12, '#f8f8f4', x, 0.94, z); }
        else { bx(0.3, 0.1, 0.5, '#262c52', x, 0.14, z); glo(0.05, 0.05, 1.7, q % 2 ? '#e83a8a' : '#38d0ff', x, 0.3, z); bx(0.05, 0.1, 0.05, '#c9ced4', x, 0.22, z - 0.7); bx(0.05, 0.1, 0.05, '#c9ced4', x, 0.22, z + 0.7); } } }
      // o salão: a peça grande do tema, entre as pistas e a lanchonete
      if (tema === 'retro') { const x = 5.2, z = -2.6; bx(0.9, 1.5, 0.6, '#8a2430', x, 0, z); glo(0.7, 0.5, 0.03, '#f2c230', x, 0.85, z + 0.31); glo(0.76, 0.06, 0.62, '#4fc0ae', x, 1.5, z); bx(0.76, 0.24, 0.58, '#d8b040', x, 1.56, z); glo(0.06, 1.2, 0.03, '#ff7a5a', x - 0.4, 0.2, z + 0.31); glo(0.06, 1.2, 0.03, '#ff7a5a', x + 0.4, 0.2, z + 0.31); }
      else if (tema === 'cosmico') { const x = 5.0, z = -2.8; k.prisma(B, x, z, 0.5, 0, 0.2, '#262c52', 10); k.prisma(B, x, z, 0.3, 0.2, 1.5, '#e8ecf4', 10); k.prisma(B, x, z, 0.2, 1.5, 1.9, '#ff2fb0', 10); for (const [dx, dz] of [[0.36, 0], [-0.36, 0], [0, 0.36], [0, -0.36]]) bx(0.12, 0.5, 0.12, '#ff2fb0', x + dx, 0.2, z + dz); glo(0.22, 0.22, 0.03, '#28f0ff', x, 1.0, z + 0.3); }
      else if (tema === 'tropical') { const x = 5.2, z = -2.6; bx(1.7, 0.7, 0.7, '#8a5a34', x, 0, z); glo(1.6, 0.9, 0.5, '#2f9ac8', x, 0.72, z); bx(1.7, 0.08, 0.7, '#5a3f22', x, 1.62, z); for (let i = 0; i < 6; i++) glo(0.14, 0.09, 0.03, ['#ff9a3a', '#ffe05a', '#ff5a7a'][i % 3], x - 0.6 + i * 0.24, 0.92 + (i * 5 % 4) * 0.15, z + 0.26); for (let i = 0; i < 5; i++) glo(0.05, 0.3, 0.03, '#3fb06a', x - 0.7 + i * 0.34, 0.73, z + 0.26); }
      else { const x = 5.2, z = -2.6; bx(1.6, 1.0, 0.5, '#262c52', x, 0, z); bx(1.66, 0.06, 0.56, '#e83a8a', x, 1.0, z); for (let i = 0; i < 4; i++) { bx(0.16, 0.06, 0.16, '#5a3a22', x - 0.55 + i * 0.37, 1.06, z); bx(0.1, 0.22 + (i % 2) * 0.1, 0.1, '#f2c230', x - 0.55 + i * 0.37, 1.12, z); } }
      // as letras de néon na parede do fundo da sala (atrás dos sofás) e as bandeirolas no teto do salão
      B.decal({ x: -1.6, y: 2.5, z: z1 - 0.04, w: 4.2, h: 0.8, ry: Math.PI, ppm: 40, d: (g, w, h) => { pxl(g, '#141a36', 0, 0, w, h); pxl(g, '#e83a8a', 0, 0, w, 2); pxl(g, '#e83a8a', 0, h - 2, w, 2); k.texto(g, T(TX[tema]).toUpperCase(), w / 2, h / 2, Math.floor(h * 0.44), '#f2c230'); } });
      for (let q = 0; q < 14; q++) bx(0.24, 0.3, 0.02, ['#e83a8a', '#38d0ff', '#f2c230'][q % 3], x0 + 1 + q * (x1 - x0 - 2) / 13, 3.2, z1 - 0.12);
      // a gente: nas mesinhas da lanchonete, no balcão, no fliperama, na mesa de hóquei e olhando as pistas de trás dos sofás
      for (const tz of [1.4, 3.8, 6.2]) for (const sd of [-1, 1]) if (tz !== 3.8 || sd > 0) P0(6.2 + sd * 0.62, 0.74, tz, 0, tz * 0.4 - 5);
      P0(x1 - 2.4, 0, 3.3, x1, 3.3, true); P0(x1 - 2.4, 0, 5.4, x1, 5.2, true); for (const q of [0, 2, 3]) P0(x1 - 1.5, 0, -2.6 - q * 1.5, x1, -2.6 - q * 1.5, true); P0(6.4, 0, -7.9, 6.4, -6, true); P0(6.4, 0, -4.9, 6.4, -7, true);
      for (const [x, z] of [[-9.0, 9.6], [-8.2, 9.9], [-4.9, 9.7], [2.6, 9.8], [3.4, 10.1], [4.4, 9.6], [-5.9, 10.3], [3.9, 11.3]]) P0(x, 0, z, x * 0.6, -6, true);
      void nl; void z0; void A;
    }

    // ---------------------------------------------------------------- 3. AS PISTAS EM MOVIMENTO: a física, os pinos (InstancedMesh), a máquina, as bolas
    const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _off = new THREE.Vector3(), _ax = new THREE.Vector3(), _s1 = new THREE.Vector3(1, 1, 1), _s0 = new THREE.Vector3(0, 0, 0);
    const novoRackVis = () => rack().map((p) => Object.assign(p, { y: 0, oculto: false }));
    function iniciarPistas(R) {
      L.pistas = R.bol.lanes.map((ln) => ({ i: ln.i, xc: ln.xc, barra: ln.barra, mesa: ln.mesa, vis: novoRackVis(), sim: null, acc: 0, bola: null, y0: 0, maq: null, sujo: true, somOk: false, vel: 1, eco: ln.i === NOSSA ? 1 : 0.22 }));
      for (const P of L.pistas) pintarPinos(P);
    }
    function pintarPinos(P) {
      const ins = L.R.bol.ins, base = P.i * 10;
      for (let k = 0; k < 10; k++) {
        const p = P.vis[k];
        if (!p || p.est === 2 || p.oculto) { _m4.compose(_p.set(0, -5, 0), _q.identity(), _s0); ins.setMatrixAt(base + k, _m4); continue; }
        let y = p.y || 0;
        if (p.est === 1) {   // caído: deita na direção da pancada (+ o giro), dá cambalhota no ar (em volta do meio do pino) e pula (p.h)
          const q = Math.min(1, p.tq / 0.18) * Math.PI / 2 + (p.tomb || 0), dd = p.dir + (p.ang || 0), dx = Math.sin(dd), dz = -Math.cos(dd);
          _ax.set(dz, 0, -dx).normalize(); _q.setFromAxisAngle(_ax, q);
          const yc = 0.06 + 0.13 * Math.abs(Math.cos(q)) + (p.h || 0) + y; _off.set(0, -0.19, 0).applyQuaternion(_q);
          _m4.compose(_p.set(P.xc + p.u + _off.x, yc + _off.y, zDe(p.s) + _off.z), _q, _s1); ins.setMatrixAt(base + k, _m4); continue;
        }
        else if (p.wob) { _ax.set(1, 0, 0.6).normalize(); _q.setFromAxisAngle(_ax, Math.sin(L.t * 28 + k * 1.7) * p.wob * 0.14); }
        else _q.identity();
        _m4.compose(_p.set(P.xc + p.u, y, zDe(p.s)), _q, _s1); ins.setMatrixAt(base + k, _m4);
      }
      ins.instanceMatrix.needsUpdate = true; P.sujo = false;
    }
    // solta a bola na pista (l já com o erro): a simulação de verdade roda no tick
    function soltarBola(P, l, mesh, y0) {
      P.sim = novaSim(P.vis.map((p) => (p.est === 0 ? Object.assign({}, p, { vu: 0, vs: 0, wob: 0, tq: 0, r: R_P, h: 0, vh: 0, ang: 0, giro: 0, tomb: 0, wt: 0 }) : Object.assign({}, p, { est: 2 }))));
      lancar(P.sim, l); P.acc = 0; P.bola = mesh; P.y0 = y0 == null ? 0.3 : y0; P.somOk = false; P.vis = P.sim.p; P.sujo = true;
      if (mesh) mesh.visible = true;
      somRolar(P.eco, Math.min(4, LANE_L / Math.max(3, l.v)));
    }
    function tickPista(P, dt) {
      const S = P.sim;
      if (S && !S.fim) {
        P.acc += dt * P.vel; let n = 0;
        while (P.acc >= DT && n < 48 && !S.fim) { passo(S, DT); P.acc -= DT; n++; }
        if (!P.somOk && S.toques) { P.somOk = true; P.tSom = S.t; }
        if (P.somOk && P.tSom != null && S.t - P.tSom > 0.12) { const f = S.batidas.reduce((a, b) => a + b, 0); somPinos(P.eco, clamp(f / 14, 0.2, 1.2)); P.tSom = null; }
        P.sujo = true;
      }
      if (S && P.bola) {
        const b = S.b, m = P.bola;
        if (b.fora) m.visible = false;
        else { const ky = clamp(S.t / 0.14, 0, 1); m.position.set(P.xc + b.u, lerp(P.y0, R_B, ky * ky) - (b.cal ? 0.03 : 0), zDe(b.s)); m.rotation.set(-b.rot, 0, b.vu * 0.4); }
      }
      if (P.i === NOSSA && S && !S.fim && !DIR.rep()) L.gravaP = true;
      if (P.maq) tickMaq(P, dt);
      if (!(P.i === NOSSA && DIR.rep())) { let bamba = P.sujo; if (!bamba && P.vis) for (const p of P.vis) if (p.wob > 0) { bamba = true; break; } if (bamba) pintarPinos(P); if (L.gravaP && P.i === NOSSA) { L.gravaP = false; gravarPinos(P); } }
    }
    // a MÁQUINA: 'varre' (tira os caídos, os de pé ficam) ou 'reset' (dez pinos novos); devolve uma Promise
    function maquina(P, tipo, vel) {
      return new Promise((ok) => { if (P.maq && P.maq.ok) P.maq.ok(); P.maq = { tipo, t: 0, vel: vel || 1, ok, novos: null }; P.barra.visible = true; P.barra.position.set(P.xc, 0.95, zDe(LANE_L - 0.3)); });
    }
    function tickMaq(P, dt) {
      const Mq = P.maq; Mq.t += dt * Mq.vel; const t = Mq.t, zb0 = LANE_L - 0.3;
      const barraS = (k, todos) => { P.barra.position.z = zDe(zb0 + (PIT - zb0) * k); for (const p of P.vis) if ((todos || p.est !== 0) && p.s < zb0 + (PIT - zb0) * k + 0.1) p.oculto = true; };
      if (Mq.tipo === 'varre') {
        const ergue = (k) => { for (const p of P.vis) if (p.est === 0) p.y = 0.42 * k; P.mesa.visible = k > 0.02; P.mesa.position.set(P.xc, 0.42 * k + 0.36, zDe(LANE_L + 0.4)); };
        if (t < 0.35) { P.barra.position.y = lerp(0.95, 0.06, t / 0.35); P.mesa.visible = true; P.mesa.position.set(P.xc, lerp(0.95, 0.36, t / 0.35), zDe(LANE_L + 0.4)); }
        else if (t < 0.7) ergue((t - 0.35) / 0.35);
        else if (t < 1.3) { ergue(1); barraS((t - 0.7) / 0.6); }
        else if (t < 1.7) { barraS(1); ergue(1 - (t - 1.3) / 0.4); P.barra.position.z = zDe(lerp(PIT, zb0, (t - 1.3) / 0.4)); }
        else if (t < 2.0) { ergue(0); P.mesa.visible = false; P.barra.position.y = lerp(0.06, 0.95, (t - 1.7) / 0.3); }
        else { for (const p of P.vis) { p.y = 0; if (p.est !== 0) { p.est = 2; p.oculto = true; } } fimMaq(P); }
      } else {
        if (t < 0.35) P.barra.position.y = lerp(0.95, 0.06, t / 0.35);
        else if (t < 0.95) barraS((t - 0.35) / 0.6, true);
        else if (t < 1.6) {
          if (!Mq.novos) { Mq.novos = novoRackVis(); P.vis = Mq.novos; }
          const k = (t - 0.95) / 0.65; for (const p of P.vis) p.y = 0.5 * (1 - k); P.mesa.visible = true; P.mesa.position.set(P.xc, 0.5 * (1 - k) + 0.36, zDe(LANE_L + 0.4));
          P.barra.position.set(P.xc, lerp(0.06, 0.95, Math.min(1, k * 2)), zDe(zb0));
        } else if (t < 1.9) { for (const p of P.vis) p.y = 0; P.mesa.position.y = lerp(0.36, 0.95, (t - 1.6) / 0.3); }
        else { P.mesa.visible = false; fimMaq(P); }
      }
      P.sujo = true;
    }
    function fimMaq(P) { const Mq = P.maq; P.maq = null; P.barra.visible = false; P.sim = null; P.sujo = true; if (Mq && Mq.ok) Mq.ok(); }
    // ---------------------------------------------------------------- os SONS (sintetizados: a bola rolando e os pinos)
    function ctxAudio() { return typeof Som !== 'undefined' && Som.audio && !Som.mudo ? Som.audio.ctx : null; }
    let RUIDO = null;
    function ruido(A) { if (RUIDO && RUIDO.ctx === A) return RUIDO.buf; const n = Math.floor(A.sampleRate * 4.5), buf = A.createBuffer(1, n, A.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; RUIDO = { ctx: A, buf }; return buf; }   // (um buffer de 4,5 s, criado uma vez; cada som começa num ponto sorteado)
    function somRolar(vol, seg) {
      const A = ctxAudio(); if (!A || vol < 0.5) return;   // (só a nossa pista rola com som)
      try { const s = A.createBufferSource(); s.buffer = ruido(A); seg = Math.min(seg, 4.2); const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180; const g = A.createGain(), t0 = A.currentTime + 0.012;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.11 * vol, t0 + 0.25); g.gain.setValueAtTime(0.11 * vol, t0 + seg - 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t0 + seg);
        s.connect(f); f.connect(g); g.connect(A.destination); s.start(t0, Math.random() * Math.max(0, 4.4 - seg)); s.stop(t0 + seg + 0.05); } catch (e) { /* sem som */ }
    }
    function somPinos(vol, forca) {
      const A = ctxAudio(); if (!A || vol < 0.05) return;
      try { const t0 = A.currentTime + 0.012, s = A.createBufferSource(); s.buffer = ruido(A); const f = A.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 0.8; const g = A.createGain();
        g.gain.setValueAtTime(0.32 * vol * forca, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.75); s.connect(f); f.connect(g); g.connect(A.destination); s.start(t0, Math.random() * 3.5); s.stop(t0 + 0.9);
        const nb = Math.round(3 + forca * 7); for (let i = 0; i < nb; i++) { const o = A.createOscillator(), og = A.createGain(), ti = t0 + Math.random() * 0.45; o.type = 'triangle'; o.frequency.value = 900 + Math.random() * 1500; og.gain.setValueAtTime(0.07 * vol, ti); og.gain.exponentialRampToValueAtTime(0.0001, ti + 0.07); o.connect(og); og.connect(A.destination); o.start(ti); o.stop(ti + 0.08); }
      } catch (e) { /* sem som */ }
    }

    // ---------------------------------------------------------------- 4. QUEM JOGA: os bonecos, as poses (segurar, lançar, comemorar, palmas) e o lance
    const cot = (b, ax, az) => { try { usarCotovelo(b, ax, az); } catch (e) { /* sem cotovelo */ } };
    const joe = (m, a, b) => { try { usarJoelhos(m, a, b); } catch (e) { /* sem joelho */ } };
    const cab = (m, v) => { try { usarCabeca(m, v); } catch (e) { /* sem cabeça */ } };
    const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
    const TL = { push: 0.3, tras: 0.95, solta: 1.5, fim: 1.95 };
    function anguloBraco(t) { if (t < TL.push) return lerp(0.35, 0.95, t / TL.push); if (t < TL.tras) return lerp(0.95, -1.75, ease((t - TL.push) / (TL.tras - TL.push))); if (t < TL.solta) return lerp(-1.75, 0.35, ease((t - TL.tras) / (TL.solta - TL.tras))); return lerp(0.35, 2.3, Math.min(1, (t - TL.solta) / 0.35)); }
    function sLance(t) { const k = clamp(t / 1.62, 0, 1); return lerp(S_POSE, -0.38, k * (0.55 + 0.45 * k)); }
    function poseBol(A, m, r, dt) {
      const Bo = A.bol; if (!Bo) return;
      const md = Bo.modo, ld = Bo.mao === -1, bT = ld ? m.bracoE : m.bracoD, bO = ld ? m.bracoD : m.bracoE, pF = ld ? m.pernaD : m.pernaE, pT = ld ? m.pernaE : m.pernaD, sO = bO === m.bracoE ? 1 : -1;
      if (!md) { if (Bo.sujo) { Bo.sujo = false; cot(m.bracoE, 0, 0); cot(m.bracoD, 0, 0); cab(m, 0); m.corpo.rotation.z = 0; m.bracoE.rotation.x = m.bracoD.rotation.x = 0; if (!A.sentado) joe(m, 0, 0); } return; }
      Bo.sujo = true; Bo.tp = (Bo.tp || 0) + dt;
      if (md === 'apos') { A.yaw = A.yawAlvo = NORTE; return; }
      if (md === 'segura' || md === 'mira') {
        const k = md === 'mira' ? 1 : 0; m.bracoE.rotation.z = m.bracoD.rotation.z = 0.62; cot(m.bracoE, -0.35, 1.05); cot(m.bracoD, 0.35, 1.05); m.bracoE.rotation.x = -0.32; m.bracoD.rotation.x = 0.32;
        if (k) { m.corpo.rotation.z = -0.12; joe(m, -0.18, -0.18); r.position.y -= 0.03; }
      } else if (md === 'lance') {
        A.yaw = A.yawAlvo = NORTE; const t = Bo.t || 0, a = anguloBraco(t), kS = clamp((t - 1.15) / 0.35, 0, 1), sp = (sLance(t) - S_POSE) / (-0.38 - S_POSE), fi = sp * 3.6 * Math.PI;
        bT.rotation.z = a; cot(bT, 0, t < TL.push ? lerp(1.25, 0.05, t / TL.push) : t > TL.solta + 0.2 ? 0.35 : 0); bT.rotation.x = 0;
        bO.rotation.z = lerp(0.7, 0.35, clamp(t / 0.4, 0, 1)); bO.rotation.x = sO * 0.95 * clamp((t - 0.4) / 0.5, 0, 1); cot(bO, 0, t < 0.4 ? 1.3 * (1 - t / 0.4) : 0.15);
        const pa = Math.sin(fi) * 0.55 * (1 - kS); pF.rotation.z = pa + 0.85 * kS; pT.rotation.z = -pa - 1.0 * kS;
        joe(m, ld ? -0.2 * kS : -0.85 * kS, ld ? -0.85 * kS : -0.2 * kS);
        m.corpo.rotation.z = -0.42 * kS - 0.08; r.position.y -= 0.17 * kS;
      } else if (md === 'strike' || md === 'festa') {
        const t = Bo.tp; m.bracoE.rotation.z = m.bracoD.rotation.z = 2.75 + Math.sin(t * 12) * 0.18; cot(m.bracoE, 0, 0.25); cot(m.bracoD, 0, 0.25); m.bracoE.rotation.x = 0.25; m.bracoD.rotation.x = -0.25;
        r.position.y += Math.abs(Math.sin(t * 8)) * (A.sentado ? 0 : 0.12); m.corpo.rotation.z = 0.05;
      } else if (md === 'spare') {
        const t = Bo.tp; bT.rotation.z = 1.85 + Math.sin(t * 13) * 0.35; cot(bT, 0, 1.5); bO.rotation.z = 0.25; cot(bO, 0, 0); bO.rotation.x = 0; bT.rotation.x = 0;
      } else if (md === 'ruim') {
        m.bracoE.rotation.z = m.bracoD.rotation.z = 2.45; cot(m.bracoE, -0.2, 1.6); cot(m.bracoD, 0.2, 1.6); m.bracoE.rotation.x = 0.55; m.bracoD.rotation.x = -0.55; cab(m, -0.1); m.corpo.rotation.z = -0.08;
      } else if (md === 'palmas' || md === 'ok') {
        const t = Bo.tp, c = Math.sin(t * 15); m.bracoE.rotation.z = m.bracoD.rotation.z = 1.05; cot(m.bracoE, -0.35 - c * 0.3, 1.25); cot(m.bracoD, 0.35 + c * 0.3, 1.25); m.bracoE.rotation.x = m.bracoD.rotation.x = 0;
      }
    }
    function novoAtor(ap, f, cores, roupa) {
      const A = api.criarNPCFixo(ap, !!f, roupa == null ? 1 : roupa, cores); A.tipo = 'cena'; A.bol = { modo: null, mao: 1 }; A.poseFn = poseBol; if (A.m && typeof marcarFusao === 'function') marcarFusao(A.m); L.atores.push(A); return A;   // (8.21.0) cada um numa chamada de desenho só
    }
    function modo(A, md, seg) { if (!A.bol) A.bol = { mao: 1 }; A.bol.modo = md; A.bol.tp = 0; if (seg) { const id = (A.bol.idModo = (A.bol.idModo || 0) + 1); setTimeout(() => { if (A.bol && A.bol.idModo === id && A.bol.modo === md) A.bol.modo = null; }, seg * 1000); } }
    function sentarA(A, lug) { const J = S().jog; if (A === J) { J.x = lug.x; J.z = lug.z; J.y = 0; J.sentado = true; J.assento = lug.h || 0.46; J.yaw = J.yawAlvo = NORTE; J.andando = false; J.rota = null; } else { C.sentarEm(A, lug.x, lug.z, lug.h || 0.46, NORTE); A.tipo = 'senta'; if (A.poseFn !== poseBol) A.poseFn = poseBol; } }
    function levantarA(A, lug) { A.sentado = false; A.x = lug.x; A.z = lug.z - 0.5; A.y = 0; A.yaw = A.yawAlvo = NORTE; if (A !== S().jog) A.tipo = 'cena'; }
    // a mão de quem joga (o lugar da bola): o ombro + o braço (0,62 m) no ângulo do balanço
    const _h1 = new THREE.Vector3(), _h2 = new THREE.Vector3();
    function pontaDoBraco(b, ext, out) {   // a mão de verdade: a ponta do antebraço (cotovelo ligado) ou do braço inteiro, no espaço da sala
      b.updateWorldMatrix(true, true);
      if (b.cotLigado && b.cotovelo) b.cotovelo.localToWorld(out.set(0, -0.29 - ext, 0)); else b.localToWorld(out.set(0, -0.59 - ext, 0));
      if (L.R && L.R.grupo) { L.R.grupo.updateWorldMatrix(true, false); L.R.grupo.worldToLocal(out); }
      return out;
    }
    function maoDe(A, out) {
      const Bo = A.bol || {}, m = A.m, s = Bo.mao === -1 ? -1 : 1;
      if (m && m.bracoD && m.bracoE) {
        try {
          if (Bo.modo === 'lance') { pontaDoBraco(s < 0 ? m.bracoE : m.bracoD, 0.08, out); out.y = Math.max(R_B, out.y); return out; }
          pontaDoBraco(m.bracoE, 0.02, _h1); pontaDoBraco(m.bracoD, 0.02, _h2); out.copy(_h1).add(_h2).multiplyScalar(0.5); out.y += R_B * 0.35; return out;   // entre as duas palmas
        } catch (e) { /* o cálculo aproximado */ }
      }
      const fx = Math.cos(A.yaw), fz = -Math.sin(A.yaw), rx = Math.sin(A.yaw), rz = Math.cos(A.yaw);
      return out.set(A.x + fx * 0.32 + rx * s * 0.06, 1.0, A.z + fz * 0.32 + rz * s * 0.06);
    }
    // o LANCE: o boneco anda da marca até a linha de falta, balança o braço e solta a bola no tempo certo (o tick conduz)
    function lance(A, P, uCorpo, l, mesh, k) {
      return new Promise((ok) => { A.bol.lance = { t: 0, P, uCorpo, l, mesh, k: k || 1, soltou: false, ok }; A.bol.modo = 'lance'; A.bol.t = 0; A.x = P.xc + uCorpo; A.z = zDe(S_POSE); A.yaw = A.yawAlvo = NORTE; if (A.rota) A.rota = null; });
    }
    const _mao = new THREE.Vector3();
    function tickLance(A, dt) {
      const Ln = A.bol && A.bol.lance; if (!Ln) return;
      Ln.t += dt * Ln.k; A.bol.t = Ln.t; A.x = Ln.P.xc + Ln.uCorpo; A.z = zDe(sLance(Ln.t)); A.yaw = A.yawAlvo = NORTE; A.andando = false;
      if (!Ln.soltou && Ln.mesh) { maoDe(A, _mao); Ln.mesh.visible = true; Ln.mesh.position.copy(_mao); }
      if (!Ln.soltou && Ln.t >= TL.solta) { Ln.soltou = true; maoDe(A, _mao); Ln.P.vel = Ln.k; soltarBola(Ln.P, Ln.l, Ln.mesh, _mao.y); }
      if (Ln.t >= TL.fim + 0.5) { A.bol.lance = null; A.bol.modo = 'apos'; Ln.ok(); }   // ('apos': parado, virado para os pinos, até a reação)
    }
    // a bola na mão (segurando, andando, mirando)
    function tickNaMao(A) { const Bo = A.bol; if (Bo && Bo.naMao && !Bo.lance) { maoDe(A, _mao); Bo.naMao.visible = true; Bo.naMao.position.copy(_mao); } }

    // ---------------------------------------------------------------- 5. A CÂMERA (a cena segue L.camA, que corre atrás de L.camAlvo)
    function cam(c, corte) { for (const q of ['px', 'py', 'pz', 'tx', 'ty', 'tz']) if (!Number.isFinite(c[q])) return; L.camAlvo = Object.assign({}, c); if (corte || !L.camA) L.camA = Object.assign({}, c); }   // (um NaN na câmera vira NaN no plano de recorte e o three quebra no upload)
    function tickCam(dt) {
      if (!L.camAlvo || !L.camA) return; const k = 1 - Math.exp(-dt * (L.camK || 4));
      for (const q of ['px', 'py', 'pz', 'tx', 'ty', 'tz']) L.camA[q] += (L.camAlvo[q] - L.camA[q]) * k;
    }
    const xmPar = () => (xcDe(NOSSA) + xcDe(NOSSA + 1)) / 2;
    const viaPar = (i) => { const p0 = i - (i % 2), xm = (xcDe(p0) + xcDe(p0 + 1)) / 2; return [xm + (i % 2 ? 0.62 : -0.62), Z_F + 4.35]; };   // o ponto de passagem do lado do console (de cada pista do par)
    const CAM = {
      banco: () => ({ px: xmPar() + 0.4, py: 4.1, pz: Z_F + 9.9, tx: xmPar() - 0.4, ty: 0.4, tz: Z_F - 1.0 }),
      lado: (P) => ({ px: P.xc + 1.5, py: 2.3, pz: zDe(S_POSE) + 1.3, tx: P.xc, ty: 0.8, tz: zDe(4) }),   // (entre o sofá e a aproximação: as cabeças do sofá ficam atrás)
      atras: (P, u, seta) => ({ px: P.xc - 1.05 + u * 0.3, py: 2.75, pz: zDe(S_POSE) + 2.1, tx: P.xc - 0.12 + seta * 0.3, ty: 0.15, tz: zDe(8.5) }),   // (8.21.0) do lado de quem joga: a cabeça tapava a pista e a linha da mira
      bola: (P, b) => { const s = Math.min(b.s, 10.2); return { px: P.xc + (b.cal ? b.u * 0.6 : b.u * 0.45), py: 1.2, pz: zDe(s) + 2.6, tx: P.xc + b.u * 0.6, ty: 0.1, tz: zDe(s + 6) }; },
      pinos: (P) => ({ px: P.xc, py: 0.75, pz: zDe(LANE_L - 2.7), tx: P.xc, ty: 0.12, tz: zDe(LANE_L + 0.4) }),
    };

    // ---------------------------------------------------------------- 6. AS ESPERAS (no tempo do jogo: o ACELERAR encurta as dos adversários)
    function espera(seg) { if (!L.R || L.sai) return Promise.reject(FIM); const g = L.g;   // (depois do saiu: termina na hora, sem espera nova presa)
      return new Promise((ok) => L.esperas.push({ t: seg, ok, g })).then(() => { if (!vivo(g) || L.sai) throw FIM; }); }
    function ate(fn, maxSeg) { if (!L.R || L.sai) return Promise.reject(FIM); const g = L.g;
      return new Promise((ok) => L.esperas.push({ fn, t: maxSeg || 60, ok, g })).then(() => { if (!vivo(g) || L.sai) throw FIM; }); }
    function tickEsperas(dt) {
      for (let i = L.esperas.length - 1; i >= 0; i--) { const e = L.esperas[i]; let feito = false; try { feito = e.g !== L.g || !L.R || L.sai || (e.fn && e.fn()); } catch (er) { feito = true; } e.t -= dt * L.velJ; if (feito || e.t <= 0) { L.esperas.splice(i, 1); e.ok(); } }
    }
    async function andarAte(A, x, z, vel, via) {   // via: [x, z] de passagem (contorna o console)
      if (L.velJ > 1.5 && A !== S().jog) { await espera(0.25); A.x = x; A.z = z; A.rota = null; A.andando = false; return; }
      const g = L.g, pts = (via ? [via] : []).concat([[x, z]]); await Promise.race([api.andar(A, pts, vel || 1.6), new Promise((ok) => setTimeout(ok, 9000))]); if (!vivo(g) || L.sai) throw FIM;
    }

    // ---------------------------------------------------------------- 7. AS OUTRAS PISTAS: grupos que jogam sozinhos (máquina de estados no tick, sem placar)
    function criarGrupos(R) {
      const d = dd(), ds = ((((d.dia || 1) - 1) % 7) + 7) % 7, n = clamp(2 + (d.hora >= 18 ? 1 : 0) + (ds >= 5 ? 1 : 0), 2, 4);
      const pistasG = [4, 5, 0, 1].slice(0, n), r = rndDe((d.dia * 131 + Math.floor(d.hora * 3)) >>> 0);
      for (const pi of pistasG) {
        const P = L.pistas[pi], par = Math.floor(pi / 2), lugs = R.bol.assentos[par], meio = pi % 2 === 0 ? [0, 4, 1] : [3, 5, 2], nm = 2 + Math.floor(r() * 2), mem = [];
        for (let q = 0; q < nm; q++) {
          const f = r() < 0.45, seed = 200 + Math.floor(r() * 700), lug = lugs[meio[q]];
          let A = null; try { A = novoAtor(api.apFixa(seed, f ? 'F' : 'M'), f, [ROUPA_CORES[seed % ROUPA_CORES.length], CALCAS[(seed >> 3) % CALCAS.length], ROUPA_CORES[(seed >> 5) % ROUPA_CORES.length], '#f2f2ee'], seed % 6); } catch (e) { continue; }
          const pf = perfilCasa(r); A.bol.mao = pf.mao; sentarA(A, lug);
          mem.push({ A, pf, lug, bola: R.bol.novaBola(CORES_BOLA[(seed >> 2) % CORES_BOLA.length]) });
        }
        if (mem.length) L.grupos.push({ P, mem, vez: 0, est: 'espera', t: 1 + r() * 6, bola: 1, j: null });
      }
    }
    function tickGrupo(G, dt) {
      const P = G.P; G.t -= dt; const j = G.j;
      switch (G.est) {
        case 'espera': if (G.t > 0 || P.maq) return; G.j = G.mem[G.vez % G.mem.length]; G.bola = 1; levantarA(G.j.A, G.j.lug); G.j.A.bol.naMao = G.j.bola; modo(G.j.A, 'segura');
          G.est = 'indo'; G.ud = clamp(G.j.pf.mao * 0.12 + (Math.random() - 0.5) * 0.15, -0.35, 0.35); api.andar(G.j.A, [viaPar(P.i), [P.xc + G.ud, zDe(S_POSE)]], 1.5).then(() => { if (G.est === 'indo') { G.est = 'mira'; G.t = 0.5 + Math.random() * 0.6; } }); return;
        case 'indo': return;
        case 'mira': {
          j.A.yaw = j.A.yawAlvo = NORTE; modo(j.A, 'mira'); if (G.t > 0 || P.maq) return;
          let l = null; try { l = errar(planoIA(P.vis, j.pf, null, true), j.pf.nivel); } catch (e) { l = { u: 0.1, ang: 0, v: 6.5, hook: -0.3 }; }
          j.A.bol.naMao = null; G.est = 'lance'; lance(j.A, P, clamp(l.u - j.pf.mao * 0.25, -0.42, 0.42), l, j.bola, 1).then(() => { if (G.est === 'lance') G.est = 'rola'; }); return;
        }
        case 'lance': return;
        case 'rola': if (!P.sim || !P.sim.fim) return; {
          const de = P.vis.filter((p) => p.est === 0).length; G.est = 'reage'; G.t = 1.1;
          modo(j.A, de === 0 ? (G.bola === 1 ? 'strike' : 'spare') : de >= 7 && G.bola === 1 ? 'ruim' : null, 1.1);
          if (de === 0) for (const q of G.mem) if (q !== j) modo(q.A, 'palmas', 1.2);
          G.prox = G.bola === 1 && de > 0 ? 2 : 0; maquina(P, G.prox === 2 ? 'varre' : 'reset');
        } return;
        case 'reage': if (G.t > 0) return;
          if (G.prox === 2) { G.bola = 2; G.est = 'volta2'; j.A.bol.modo = null; api.andar(j.A, [[P.xc + G.ud, zDe(S_POSE) + 0.6]], 1.3).then(() => { if (G.est === 'volta2') { G.est = 'pega'; G.t = 1.2; } }); return; }
          G.est = 'senta'; j.A.bol.modo = null; api.andar(j.A, [viaPar(P.i), [j.lug.x, j.lug.z - 0.5]], 1.5).then(() => { if (G.est === 'senta') { sentarA(j.A, j.lug); G.vez++; G.est = 'espera'; G.t = 2 + Math.random() * 4; } }); return;
        case 'volta2': return;
        case 'pega': if (G.t > 0 || P.maq) return; j.A.bol.naMao = j.bola; modo(j.A, 'segura'); G.est = 'indo'; api.andar(j.A, [[P.xc + G.ud, zDe(S_POSE)]], 1.3).then(() => { if (G.est === 'indo') { G.est = 'mira'; G.t = 0.4; } }); return;
        case 'senta': return;
        default:
      }
    }

    // ---------------------------------------------------------------- 8. A HUD: a lista do placar, o aviso grande, os controles e a tabela
    // (8.21.0, pedido do Herick: "HUD antiga menos moderna", "caixas de textos ocupando espaços demais") a HUD nova é a do quadras.js: a lista pequena do placar, os botões com ícone, a faixa grande só
    //   no strike, no spare e no split, e a fala numa legenda no pé da tela
    function css() {
      Quadras.css(); if (document.getElementById('bolCss')) return;
      const st = document.createElement('style'); st.id = 'bolCss'; const F1 = 'var(--font-display,monospace)', F2 = 'var(--font-body,sans-serif)', CX = 'background:rgba(12,18,32,.72);box-shadow:inset 0 0 0 2px rgba(255,255,255,.14);border-radius:10px';
      st.textContent = '#bolHud .qPl{min-width:112px;padding:3px 0 4px}#bolHud .qPl h4{margin:0;padding:1px 8px 2px;font:700 10px/14px ' + F1 + ';color:var(--ac)}#bolHud .qPl .bl{display:flex;justify-content:space-between;gap:10px;padding:0 8px;font-size:11px;line-height:15px;white-space:nowrap}#bolHud .qPl .bl.vez{background:var(--ac);color:#14202e}#bolHud .qPl .bl.eu span{text-decoration:underline;text-underline-offset:2px}'
        + '#bolHud .bDir{right:8px;top:8px;display:flex;gap:6px}#bolHud .bDir button{width:44px;height:44px;display:grid;place-items:center;' + CX + '}#bolHud .bDir button.on{background:var(--ac);color:#14202e}#bolHud.cena .bDir{visibility:hidden}'
        + '#bolHud .bCtl{left:12px;bottom:12px;display:flex;gap:8px;align-items:center}#bolHud .bCtl button{width:52px;height:52px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:8px;' + CX + '}#bolHud .bCtl button.on{background:var(--ac);color:#14202e;box-shadow:none}'
        + '#bolHud .bCur{pointer-events:auto;touch-action:none;width:178px;height:52px;box-sizing:border-box;padding:0 12px;display:flex;align-items:center;gap:9px;' + CX + '}#bolHud .bCur .tr{position:relative;flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.22)}#bolHud .bCur .tr::before{content:"";position:absolute;left:50%;top:-4px;width:2px;height:14px;margin-left:-1px;background:rgba(255,255,255,.5)}#bolHud .bCur .tr b{position:absolute;top:50%;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:var(--ac);box-shadow:0 2px 0 rgba(0,0,0,.4)}#bolHud .bCur svg{flex:none}'
        + '#bolHud .bLan{right:14px;bottom:14px;width:88px;height:88px;border-radius:50%;background:rgba(200,53,43,.92);box-shadow:inset 0 0 0 2px var(--ac);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:10px}#bolHud .bFor{right:112px;bottom:14px;width:14px;height:112px;border-radius:7px;background:rgba(12,18,32,.8);box-shadow:0 0 0 2px rgba(255,255,255,.7);overflow:hidden}#bolHud .bFor i{position:absolute;left:0;right:0;background:#4fd08a}#bolHud .bFor b{position:absolute;left:0;right:0;bottom:0;height:4px;background:#fff;box-shadow:0 0 0 1px #14202e;will-change:transform}'
        + '#bolHud:not(.cena) .qFala{left:318px;right:134px;transform:none;width:fit-content;max-width:none;margin:0 auto}#bolHud .bArr{inset:0;pointer-events:auto;touch-action:none}#bolHud.cena .bCtl,#bolHud.cena .bLan,#bolHud.cena .bFor{visibility:hidden}#bolHud.tut .bDir{visibility:hidden}'
        + '#bolTab{position:absolute;inset:0;z-index:24;display:flex;align-items:center;justify-content:center;background:rgba(8,10,16,.66);pointer-events:auto;padding:8px;box-sizing:border-box;--ac:#ff5aa8}#bolTab .bx{background:#121b2b;border-radius:14px;box-shadow:inset 0 0 0 2px rgba(255,255,255,.14),0 10px 30px rgba(0,0,0,.5);max-width:100%;max-height:100%;display:flex;flex-direction:column;gap:8px;padding:10px 12px;box-sizing:border-box;color:#f4f4ec}'
        + '#bolTab h3{flex:none;margin:0;font:700 14px/1.2 ' + F1 + ';color:var(--ac)}#bolTab .bs{flex:1 1 auto;min-height:0;overflow:auto;max-width:100%;overscroll-behavior:contain;touch-action:pan-x pan-y}#bolTab table{border-collapse:separate;border-spacing:2px;font:700 12px/1.1 ' + F1 + '}#bolTab th{color:#8fa6c0;font-weight:700;padding:1px 3px;font-size:10px}#bolTab td{background:#1d2a40;border-radius:5px;padding:0;text-align:center;min-width:36px}'
        + '#bolTab td.nm{text-align:left;padding:3px 7px;min-width:64px;white-space:nowrap;font-size:11px}#bolTab td .mk{display:flex;justify-content:center;gap:3px;padding:3px 3px 1px;min-height:12px}#bolTab td .mk span{min-width:8px}#bolTab td .tt{padding:1px 3px 3px;color:var(--ac);min-height:12px;font-size:11px}#bolTab tr.eu td{background:#2b3c5c}#bolTab td.tot{color:#fff;padding:0 8px;font-size:14px}'
        + '#bolTab .pe{flex:none;display:flex;justify-content:flex-end}#bolTab button{cursor:pointer;font:700 12px/1 ' + F1 + ';border:0;border-radius:10px;background:var(--ac);color:#14202e;min-height:44px;padding:0 18px}@media (max-height:340px){#bolTab .bx{padding:7px 10px;gap:5px}#bolTab td .tt{font-size:10px;padding-bottom:2px}}'; void F2;
      document.head.appendChild(st);
    }
    const eCria = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
    function montarHud() {
      css(); desmontarHud();
      const H = Quadras.hud({ id: 'bolHud', raiz: C.raiz(), cor: '#ff5aa8', joy: false, txPausa: T(TX.sair), aoPausa: pausa, aoJoy: () => {} }); L.H = H; window.addEventListener('keydown', teclaGeral, true); L.hud = H.h;
      const dir = eCria('div', 'bDir'), bt = (k, ic, tx, f) => { const b = eCria('button'); b.type = 'button'; b.dataset.b = k; b.innerHTML = Quadras.ico(ic, 22); b.setAttribute('aria-label', T(tx)); Quadras.toque(b, () => { som(); f(b); }); dir.appendChild(b); return b; };
      bt('tab', 'tabela', TX.placar, () => { if (!DIR.c) tabela(false); }); bt('acel', 'avancar', TX.acel, () => { L.acel = L.acel > 1 ? 1 : 4; if (L.vez && !L.vez.eu) L.velJ = velNPC(); pintarTop(); });
      H.h.appendChild(dir); pintarTop(); pintarLista();
    }
    async function pausa() { if (L.perguntando || DIR.c) return; som(); L.perguntando = true; const r = await C.card({ tit: T(TX.nome), txt: T(TX.sairQ), ops: [{ t: T(TX.sairNao), pri: true }, { t: T(TX.sairSim) }] }); L.perguntando = false; if (r === 1) { L.sai = true; if (L.H && L.H.tut) L.H.tut.acabar(true); DIR.terminar(); if (L.mira && L.mira.ok) { const m = L.mira; L.mira = null; m.ok(null); } } }
    function desmontarHud() { window.removeEventListener('keydown', teclaGeral, true); DIR.fechar(); const t = document.getElementById('bolTab'); if (t) t.remove(); if (L.H) L.H.fechar(); L.H = null; L.hud = null; tirarTeclas(); }
    const som = () => { try { api.som(); } catch (e) { /* sem som */ } };
    const velNPC = () => (L.acel > 1 ? L.acel : 1.5);   // a vez dos adversários anda 1,5x; o ACELERAR põe 4x
    function pintarTop() { const b = L.hud && L.hud.querySelector('[data-b="acel"]'); if (b) b.classList.toggle('on', L.acel > 1); }
    function pintarLista() {
      const el = L.H && L.H.pl, Jg = L.jogo; if (!el || !Jg) return;
      el.textContent = ''; el.appendChild(eCria('h4', '', tt(TX.frame, Math.min(Jg.nF, Jg.f + 1), Jg.nF)));
      for (const j of Jg.jog) { const d = eCria('div', 'bl' + (j === L.vez ? ' vez' : '') + (j.eu ? ' eu' : '')); d.appendChild(eCria('span', '', j.nome)); d.appendChild(eCria('b', '', String(parcial(j.frames)))); el.appendChild(d); }
    }
    function aviso(txt, sub, seg, grande, cor) { const H = L.H; if (!H) return; if (grande) H.faixa(txt, cor || '#ffd23c', sub); else H.aviso(sub ? sub + ' · ' + txt : txt, cor, seg); }

    // ---------------------------------------------------------------- AS CENAS (8.21.0): a entrada, o replay dos pinos e o pódio, no diretor do quadras.js
    const DIR = Quadras.diretor(() => L.H), CQ = { px: 0, py: 0, pz: 0, tx: 0, ty: 0, tz: 0 }, suave = (k) => k * k * (3 - 2 * k);
    const cam6 = (px, py, pz, tx, ty, tz) => { CQ.px = px; CQ.py = py; CQ.pz = pz; CQ.tx = tx; CQ.ty = ty; CQ.tz = tz; return CQ; };
    const cena = (planos) => new Promise((ok) => { if (L.sai || !L.H) { ok(); return; } DIR.abrir(planos, ok); });
    // o replay dos pinos: a nossa pista grava onde cada pino e a bola estavam (30 vezes por segundo, de quando a bola chega perto); o replay põe de volta, devagar e de outro ângulo
    const RP = { M: new Float32Array(150 * 164), n: 0, t: 0, ultT: 0 };
    function gravarPinos(P) { const S = P.sim, b = S && S.b; if (!b || b.s < 9.5) { RP.n = 0; RP.ultT = -1; return; } if (S.t - RP.ultT < 1 / 34 || RP.n >= 150) return; RP.ultT = S.t; let o = RP.n * 164; RP.M[o++] = S.t; RP.M[o++] = b.u; RP.M[o++] = b.s; RP.M[o++] = b.fora ? 0 : 1; RP.M.set(L.R.bol.ins.instanceMatrix.array.subarray(P.i * 160, P.i * 160 + 160), o); RP.n++; }
    function porPinos(P, j, t) { if (!RP.n) return; let k = 0; while (k < RP.n - 1 && RP.M[(k + 1) * 164] <= t) k++; const o = k * 164, o2 = Math.min(RP.n - 1, k + 1) * 164, f = clamp((t - RP.M[o]) / Math.max(1e-3, RP.M[o2] - RP.M[o]), 0, 1), D = L.R.bol.ins.instanceMatrix.array, b0 = P.i * 160 - 4; for (let i = 4; i < 164; i++) D[b0 + i] = RP.M[o + i] + (RP.M[o2 + i] - RP.M[o + i]) * f; L.R.bol.ins.instanceMatrix.needsUpdate = true;
      j.bola.visible = RP.M[o + 3] > 0.5; j.bola.position.set(P.xc + lerp(RP.M[o + 1], RP.M[o2 + 1], f), R_B, zDe(lerp(RP.M[o + 2], RP.M[o2 + 2], f))); j.bola.rotation.x -= 0.12; }
    async function replayPinos(P, j, tit, sub) {
      if (RP.n < 12 || L.sai) return; const t0 = RP.M[0] + Math.max(0, (RP.M[(RP.n - 1) * 164] - RP.M[0]) - 2.4), t1 = RP.M[(RP.n - 1) * 164], VEL = 0.42, tq = t0 + (t1 - t0) * 0.5, sd = Math.random() < 0.5 ? 1 : -1, zc = zDe(LANE_L + 0.35), copia = L.R.bol.ins.instanceMatrix.array.slice(P.i * 160, P.i * 160 + 160);
      await cena([{ dur: (tq - t0) / VEL, replay: true, tit, sub, quadro: (k) => porPinos(P, j, t0 + (tq - t0) * k), cam: (k) => cam6(P.xc + sd * 0.16, 0.62 - k * 0.08, zDe(LANE_L + 1.12), P.xc, 0.12, zDe(LANE_L - 1.6 + k * 0.9)) },
        { dur: (t1 - tq) / VEL, replay: true, tit, sub, quadro: (k) => porPinos(P, j, tq + (t1 - tq) * k), cam: (k) => cam6(P.xc + sd * (0.62 - k * 0.2), 0.6 + k * 0.12, zDe(LANE_L - 1.75 + k * 0.2), P.xc - sd * 0.05, 0.14, zc) }]);
      if (L.R) { L.R.bol.ins.instanceMatrix.array.set(copia, P.i * 160); P.sujo = true; j.bola.visible = false; }
    }
    async function cenaEntrada(jog) {
      const adv = jog.filter((j) => !j.eu), q = adv.find((j) => j.tipo === 'amigo') || adv[0], xm = xmPar(), zs = jog[0].lug.z;
      await cena([{ dur: 3.4, tit: T(TX[L.tema] || TX.neon), sub: T(TX.nome) + ' · ' + T(Quadras.TX[L.D.id]) + ' · ' + tt(TX.pista, NOSSA + 1), cam: (k) => { const e = suave(k); return cam6(lerp(7.6, 1.6, e), lerp(3.1, 2.3, e), lerp(9.4, 5.6, e), lerp(-1.4, xm, e), 1.0, lerp(-3, -8, e)); } },
        { dur: 2.8, tit: adv.map((j) => j.nome).join(' · '), sub: adv.map((j) => T(nivelTxt(j.pf.nivel))).join(' · '), entra: () => { if (!q) return; const am = jog.filter((j) => j.tipo === 'amigo' && F_AMIGO[j.id]), z = am.length && Math.random() < 0.7 ? pk(am) : q; falar(z, fmt(T(z.tipo === 'amigo' && F_AMIGO[z.id] ? F_AMIGO[z.id][z.id === 'joao' ? 1 : 0] : linha(F.comeco)), nomeJog())); }, cam: (k) => cam6(xm - 1.3 + k * 2.0, 1.5, zs - 4.1, xm - 0.5 + k * 1.0, 0.9, zs) }]);
    }
    async function cenaPodio(ord, venceu, perfeita) {
      const top = ord.slice(0, 3), xm = P0x(), z0 = Z_F + 1.6; const xs = [0, -0.95, 0.95];
      const arruma = () => { top.forEach((q, i) => { const A = q.j.A; levantarA(A, q.j.lug); A.rota = null; A.andando = false; A.x = xm + xs[i]; A.z = z0 + (i ? 0.35 : 0); A.yaw = A.yawAlvo = SUL; modo(A, i === 0 ? 'festa' : 'palmas', 8); }); if (L.R.bol.plat) L.R.bol.plat.vibrar(-1, 1, 5, true); };
      await cena([{ dur: 3.6, tit: perfeita ? T(TX.perfeita) : venceu ? T(TX.vitoriaT) : tt(TX.perdeu, top[0].j.nome), sub: tt(TX.podio, top[0].pts), entra: arruma, cam: (k) => { const a = -0.35 + k * 0.7; return cam6(xm + Math.sin(a) * (3.4 - k * 0.6), 1.55, z0 + Math.cos(a) * (3.4 - k * 0.6), xm, 1.15, z0); } },
        { dur: 2.6, tit: ord.slice(0, 3).map((q, i) => (i + 1) + '. ' + q.j.nome).join('   '), sub: ord.slice(0, 3).map((q) => q.pts).join(' · '), cam: (k) => cam6(xm + 0.6 - k * 0.6, 1.7 + k * 0.3, z0 + 4.6 + k * 0.4, xm, 1.0, z0) }]);
    }
    const P0x = () => xcDe(NOSSA);

    // a TABELA completa (o botão PLACAR, e no fim da partida com o Continuar)
    function tabela(fim) {
      return new Promise((ok) => {
        const Jg = L.jogo; if (!Jg) { ok(); return; } const old = document.getElementById('bolTab'); if (old) old.remove();
        const el = document.createElement('div'); el.id = 'bolTab';
        const bx2 = document.createElement('div'); bx2.className = 'bx'; bx2.setAttribute('role', 'dialog'); bx2.setAttribute('aria-modal', 'true');
        const h = document.createElement('h3'); h.textContent = fim ? T(TX.fimTit) : T(TX[L.tema] || TX.casa) + ' · ' + tt(TX.pista, NOSSA + 1); bx2.appendChild(h);
        const sc = document.createElement('div'); sc.className = 'bs'; const tb = document.createElement('table'); const hr = document.createElement('tr'); const th0 = document.createElement('th'); hr.appendChild(th0);
        for (let f = 0; f < Jg.nF; f++) { const th = document.createElement('th'); th.textContent = String(f + 1); hr.appendChild(th); } const thT = document.createElement('th'); thT.textContent = T(TX.total); hr.appendChild(thT); tb.appendChild(hr);
        for (const j of Jg.jog) {
          const tr = document.createElement('tr'); if (j.eu) tr.className = 'eu'; const nm = document.createElement('td'); nm.className = 'nm'; nm.textContent = j.nome; tr.appendChild(nm);
          const pc = placar(j.frames, Jg.nF);
          for (let f = 0; f < Jg.nF; f++) { const td = document.createElement('td'), mk = document.createElement('div'); mk.className = 'mk'; for (const m of marcas(j.frames[f] || [], f === Jg.nF - 1)) { const s2 = document.createElement('span'); s2.textContent = m; mk.appendChild(s2); } const t2 = document.createElement('div'); t2.className = 'tt'; t2.textContent = pc.tot[f] != null ? String(pc.tot[f]) : ''; td.appendChild(mk); td.appendChild(t2); tr.appendChild(td); }
          const tt2 = document.createElement('td'); tt2.className = 'tot'; tt2.textContent = String(fim ? pc.total : parcial(j.frames)); tr.appendChild(tt2); tb.appendChild(tr);
        }
        sc.appendChild(tb); bx2.appendChild(sc);
        const pe = document.createElement('div'); pe.className = 'pe'; const b = document.createElement('button'); b.type = 'button'; b.textContent = T(fim ? TX.continuar : TX.fechar);
        b.onclick = () => { som(); el.remove(); ok(); }; pe.appendChild(b); bx2.appendChild(pe); el.appendChild(bx2);
        if (L.H) L.H.calar();
        C.raiz().appendChild(el); setTimeout(() => { try { b.focus(); } catch (e) { /* nada */ } }, 50);   // (no raizJogo, fora do #bolHud: o z 24 vale contra o balão)
      });
    }
    // a tela do monitor da nossa pista (a mesma tabela, em pixel)
    function pintarMonitor() {
      const R = L.R, Jg = L.jogo; if (!R || !R.bol || !Jg) return; const cv = R.bol.cvMon, g = cv.getContext('2d'), w = cv.width, h = cv.height;
      g.fillStyle = '#0a1a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#38d0ff'; g.fillRect(0, 0, w, 12);
      g.font = "bold 9px Silkscreen, 'Courier New', monospace"; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#0a1a3a'; g.fillText(tt(TX.pista, NOSSA + 1) + '  ' + tt(TX.frame, Math.min(Jg.nF, Jg.f + 1), Jg.nF), 4, 6);
      const rh = Math.min(20, Math.floor((h - 16) / Jg.jog.length)), cw = Math.floor((w - 74) / Jg.nF);
      Jg.jog.forEach((j, r) => {
        const y = 15 + r * rh, pc = placar(j.frames, Jg.nF); g.fillStyle = j === L.vez ? '#f2c230' : '#13284f'; g.fillRect(2, y, 50, rh - 2); g.fillStyle = j === L.vez ? '#0a1a3a' : '#f4f4f0'; g.font = "bold 8px Silkscreen, 'Courier New', monospace"; g.textAlign = 'left'; g.fillText(String(j.nome).slice(0, 8), 4, y + rh / 2 - 1);
        for (let f = 0; f < Jg.nF; f++) { const x = 54 + f * cw; g.fillStyle = '#13284f'; g.fillRect(x, y, cw - 1, rh - 2); g.fillStyle = '#f4f4f0'; g.textAlign = 'center'; g.font = "bold 7px Silkscreen, 'Courier New', monospace"; g.fillText(marcas(j.frames[f] || [], f === Jg.nF - 1).join(''), x + cw / 2, y + 5); if (pc.tot[f] != null) { g.fillStyle = '#f2c230'; g.fillText(String(pc.tot[f]), x + cw / 2, y + rh - 7); } }
        g.fillStyle = '#f2c230'; g.textAlign = 'right'; g.font = "bold 9px Silkscreen, 'Courier New', monospace"; g.fillText(String(parcial(j.frames)), w - 3, y + rh / 2 - 1);
      });
      R.bol.txMon.needsUpdate = true;
    }

    // ---------------------------------------------------------------- 9. A VEZ DO JOGADOR: posição, mira, curva e a força (segurar e soltar na faixa verde)
    // (8.21.0) a faixa verde da força, a velocidade do marcador e o tamanho da linha da mira mudam com a dificuldade
    const VERDE = [0.55, 0.82]; const LINHA = { facil: 14.4, normal: 9.2, dificil: SETAS, lenda: 2.2 }, AJ = { facil: 1.6, normal: 0.3, dificil: -0.5, lenda: -1.1 }, VF = { facil: 1.05, normal: 0.85, dificil: 0.7, lenda: 0.58 };
    function ajustarDif() { const w = clamp(0.27 * L.D.jan, 0.13, 0.4), m = 0.69; VERDE[0] = m - w / 2; VERDE[1] = m + w / 2; }
    function nivelJog() {
      let at = 5; try { const a = api.atributosJogador() || {}; at = ((+a.passe || 5) + (+a.finalizacao || 5)) / 2; } catch (e) { /* o padrão */ }
      return clamp(2.5 + Math.min(4.5, (bolD().jogos | 0) * 0.45) + (at - 5) * 0.3, 1, 9.5);
    }
    function maoJog() { return typeof PERSONAGEM !== 'undefined' && PERSONAGEM.pe === 'E' ? -1 : 1; }
    function mirarJog(j, P) {
      return new Promise((ok) => {
        const mao = j.pf.mao;
        if (L.miraU == null) { L.miraU = mao * 0.18; L.miraSeta = mao * 0.24; L.miraCurva = -mao * 0.45; }
        L.mira = { j, P, modo: 'pos', segura: false, tf: 0, forca: 0, ok }; montarCtl(); atualizarMira();
      });
    }
    function corpoU() { return clamp((L.miraU == null ? maoJog() * 0.18 : L.miraU) - maoJog() * 0.25, -0.45, 0.45); }
    function atualizarMira() {
      const Mi = L.mira; if (!Mi) return; const P = Mi.P, J = S().jog;
      L.miraU = clamp(L.miraU, -0.42, 0.42); L.miraSeta = clamp(L.miraSeta, -0.48, 0.48); L.miraCurva = clamp(L.miraCurva, -1, 1);
      J.x = P.xc + corpoU(); J.z = zDe(S_POSE); J.yaw = J.yawAlvo = NORTE;
      cam(CAM.atras(P, corpoU(), L.miraSeta), false); L.camK = 6;
      const mk = L.marca; if (mk) { mk.visible = true; mk.position.set(P.xc + L.miraSeta, 0.016, zDe(SETAS)); L.linha.visible = true; tracar(P); }
      const el = L.ctl; if (!el) return;
      if (L.cacheM !== Mi.modo) { L.cacheM = Mi.modo; for (const b of el.querySelectorAll('[data-m]')) b.classList.toggle('on', b.dataset.m === Mi.modo); } L.curB.style.left = ((L.miraCurva + 1) / 2 * 100) + '%';
    }
    // (8.21.0) a linha da mira é o CAMINHO DE VERDADE da bola (a mesma física, com o óleo desta pista e a curva escolhida), numa fita que vai sumindo; a dificuldade diz até onde ela aparece
    const CAMI = []; function tracar(P) {
      caminho({ u: L.miraU, ang: Math.atan2(L.miraSeta - L.miraU, SETAS - 0.3), v: 4.8 + 0.69 * 3.9, hook: L.miraCurva }, LINHA[L.D.id], CAMI); const g = L.linha.geometry, pos = g.attributes.position.array, cor = g.attributes.color.array, n = Math.min(CAMI.length / 2, 44);
      for (let i = 0; i < 44; i++) { const k = Math.min(i, n - 1) * 2, u = CAMI[k] || 0, sL = CAMI[k + 1] || 0.3, o = i * 6, e = 1 - (i / Math.max(1, n)) * 0.75; pos[o] = P.xc + u - 0.03; pos[o + 1] = 0.014; pos[o + 2] = zDe(sL); pos[o + 3] = P.xc + u + 0.03; pos[o + 4] = 0.014; pos[o + 5] = zDe(sL); for (let q = 0; q < 6; q += 3) { cor[o + q] = 0.92; cor[o + q + 1] = 0.12 + (1 - e) * 0.5; cor[o + q + 2] = 0.42 + (1 - e) * 0.2; } }
      g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true;
    }
    function montarCtl() {
      tirarCtl(); const H = L.H; if (!H) return; const h = H.h;
      const arr = eCria('div', 'bArr'); h.insertBefore(arr, h.firstChild);
      const el = eCria('div', 'bCtl'); el.innerHTML = '<button type="button" data-m="pos">' + Quadras.ico('pessoa', 22) + '<span></span></button><button type="button" data-m="mira">' + Quadras.ico('alvo', 22) + '<span></span></button><div class="bCur">' + Quadras.ico('curva', 20) + '<div class="tr"><b></b></div></div>';
      const [b1, b2, cur] = el.children; b1.lastChild.textContent = T(TX.posicao); b2.lastChild.textContent = T(TX.mira); cur.setAttribute('aria-label', T(TX.curva));
      for (const b of [b1, b2]) b.onclick = () => { som(); if (L.mira) { L.mira.modo = b.dataset.m; atualizarMira(); } };
      const tr = cur.querySelector('.tr'); L.curB = tr.firstChild; L.curEl = cur; let rc = null; const curvaDe = (ev) => { L.miraCurva = clamp(((ev.clientX - rc.left) / rc.width) * 2 - 1, -1, 1); if (Math.abs(L.miraCurva) < 0.08) L.miraCurva = 0; L.mexeuC = (L.mexeuC || 0) + 0.05; atualizarMira(); };
      cur.addEventListener('pointerdown', (ev) => { ev.preventDefault(); rc = tr.getBoundingClientRect(); try { cur.setPointerCapture(ev.pointerId); } catch (e) { /* nada */ } curvaDe(ev); }); cur.addEventListener('pointermove', (ev) => { if (rc) curvaDe(ev); }); for (const t of ['pointerup', 'pointercancel']) cur.addEventListener(t, () => { rc = null; });
      h.appendChild(el); L.ctl = el; L.cacheM = null;
      const fo = eCria('div', 'bFor'); fo.innerHTML = '<i></i><b></b>'; fo.firstChild.style.cssText = 'bottom:' + (VERDE[0] * 100) + '%;height:' + ((VERDE[1] - VERDE[0]) * 100) + '%'; h.appendChild(fo); L.forEl = fo; pintarForca();
      const bl = eCria('button', 'bLan'); bl.type = 'button'; bl.innerHTML = Quadras.ico('boliche', 32) + '<span></span>'; bl.lastChild.textContent = T(TX.lancar); h.appendChild(bl); L.lanEl = bl;
      bl.addEventListener('pointerdown', (ev) => { ev.preventDefault(); try { bl.setPointerCapture(ev.pointerId); } catch (e) { /* nada */ } segurar(); });
      bl.addEventListener('pointerup', (ev) => { ev.preventDefault(); soltar(); }); bl.addEventListener('pointercancel', () => soltar(true)); bl.addEventListener('contextmenu', (ev) => ev.preventDefault());
      // arrastar na tela: posição ou mira
      let px = null; arr.addEventListener('pointerdown', (ev) => { px = ev.clientX; try { arr.setPointerCapture(ev.pointerId); } catch (e) { /* nada */ } });
      arr.addEventListener('pointermove', (ev) => { if (px == null || !L.mira || L.mira.segura) return; const dx = ev.clientX - px; px = ev.clientX; if (L.mira.modo === 'pos') { L.miraU += dx / 340; L.mexeuP = (L.mexeuP || 0) + Math.abs(dx) / 340; } else { L.miraSeta += dx / 300; L.mexeuA = (L.mexeuA || 0) + Math.abs(dx) / 300; } atualizarMira(); });
      const fimArr = () => { px = null; }; arr.addEventListener('pointerup', fimArr); arr.addEventListener('pointercancel', fimArr);
      porTeclas();
    }
    function tirarCtl() { if (L.hud) for (const e of L.hud.querySelectorAll('.bCtl,.bArr,.bFor,.bLan')) e.remove(); L.ctl = null; L.forEl = null; L.lanEl = null; if (L.marca) { L.marca.visible = false; L.linha.visible = false; } }
    function pintarForca() { const el = L.forEl; if (!el) return; el.lastChild.style.transform = 'translateY(' + (-(L.mira ? L.mira.forca : 0) * 108).toFixed(1) + 'px)'; }
    function segurar() { const Mi = L.mira; if (!Mi || Mi.segura) return; Mi.segura = true; Mi.tf = 0; Mi.forca = 0; modo(S().jog, 'mira'); atualizarMira(); }
    function soltar(cancelou) {
      const Mi = L.mira; if (!Mi || !Mi.segura) return; Mi.segura = false;
      if (cancelou || Mi.tf < 0.12) { Mi.forca = 0; pintarForca(); modo(S().jog, 'segura'); atualizarMira(); return; }
      const f = Mi.forca, mao = maoJog(), fora = f < VERDE[0] ? VERDE[0] - f : f > VERDE[1] ? f - VERDE[1] : 0, mult = 1 + Math.min(2.6, fora * 7); const dentroF = fora === 0; aviso(T(dentroF ? TX.fBoa : f < VERDE[0] ? TX.fFraca : TX.fForte), null, 1.1, false, dentroF ? '#4fd08a' : '#ff8a6a');
      const ideal = { u: L.miraU, ang: Math.atan2(L.miraSeta - L.miraU, SETAS - 0.3), v: 4.8 + f * 3.9, hook: L.miraCurva * 1.0 };
      const l = errar(ideal, clamp(nivelJog() + AJ[L.D.id], 1, 10), Math.random, mult); void mao; L.lancou = (L.lancou | 0) + 1; if (dentroF) L.lancouBem = (L.lancouBem | 0) + 1;
      L.mira = null; tirarCtl(); Mi.ok(l);
    }
    function tickMira(dt) {
      const Mi = L.mira; if (!Mi || !Mi.segura) return; Mi.tf += dt; const ph = (Mi.tf / VF[L.D.id]) % 2; Mi.forca = ph < 1 ? ph : 2 - ph; pintarForca();
    }
    // (8.21.0) Esc: fecha a tabela, corta a cena ou abre a pausa; espaço e Enter passam ao próximo plano da cena (como no tênis e no basquete). Ligadas a partida toda
    function teclaGeral(ev) {
      if (!L.H || document.getElementById('mtCard')) return; const k = ev.key, tb = document.getElementById('bolTab');
      if (k === 'Escape') { ev.preventDefault(); ev.stopPropagation(); if (ev.repeat) return; if (tb) { const b = tb.querySelector('button'); if (b) b.click(); } else if (DIR.c) DIR.terminar(); else pausa(); }
      else if ((k === ' ' || k === 'Enter') && DIR.c && L.H.oc) { ev.preventDefault(); ev.stopPropagation(); if (!ev.repeat) L.H.oc.aoToque(); }
    }
    function teclaDown(ev) {
      const Mi = L.mira; if (!Mi || document.getElementById('mtCard') || document.getElementById('bolTab') || DIR.c) return; const k = ev.key;
      if (k === ' ' || k === 'Enter') { ev.preventDefault(); if (!ev.repeat) segurar(); return; }
      const st = ev.shiftKey ? 0.004 : 0.012;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { if (Mi.modo === 'pos') L.miraU -= st; else L.miraSeta -= st; }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { if (Mi.modo === 'pos') L.miraU += st; else L.miraSeta += st; }
      else if (k === 'ArrowUp' || k === 'w' || k === 'W') L.miraCurva += 0.1;
      else if (k === 'ArrowDown' || k === 's' || k === 'S') L.miraCurva -= 0.1;
      else if (k === 'Tab' || k === 'q' || k === 'Q') { ev.preventDefault(); Mi.modo = Mi.modo === 'pos' ? 'mira' : 'pos'; }
      else return;
      ev.preventDefault(); atualizarMira();
    }
    function teclaUp(ev) { if ((ev.key === ' ' || ev.key === 'Enter') && L.mira) { ev.preventDefault(); soltar(); } }
    function porTeclas() { if (L.teclas) return; L.teclas = true; window.addEventListener('keydown', teclaDown); window.addEventListener('keyup', teclaUp); }
    function tirarTeclas() { if (!L.teclas) return; L.teclas = false; window.removeEventListener('keydown', teclaDown); window.removeEventListener('keyup', teclaUp); }

    // ---------------------------------------------------------------- 10. AS FALAS (uma por vez, sem repetir na partida)
    function linha(lista) { const livres = lista.filter((k) => !L.usadas.has(k)); const k = pk(livres.length ? livres : lista); L.usadas.add(k); return k; }
    function falar(j, txt, seg) { if (!j || !j.A || !txt) return; L.tFala = L.t; if (L.H) L.H.falar(j.eu ? nomeJog() : j.nome, j.eu ? '#ffd23c' : '#8fc0ff', txt, () => L.H && L.R && L.H.ponto(L.R.grupo, j.A.x, (j.A.sentado ? 1.75 : 2.15) + (j.A.y || 0), j.A.z), seg || 2.8); }
    function outroQue(j, soAmigos) { const L2 = L.jogo.jog.filter((q) => q !== j && !q.eu && (!soAmigos || q.tipo === 'amigo' || q.tipo === 'jog')); return L2.length ? pk(L2) : null; }
    function comentar(ev, j) {
      const P_EV = { strike: 0.92, spare: 0.6, canaleta: 0.85, zero: 0.6, split: 0.7, quase: 0.5, aberto: 0.45, pouco: 0.35 };
      if (Math.random() >= (P_EV[ev.tipo] || 0.1)) return;
      const eu = Math.random() < 0.5, o = outroQue(j), oa = j.eu ? outroQue(j, true) : null;
      if (ev.seq >= 3 && ev.tipo === 'strike') { if (eu || !o) falar(j, fmt(T(linha(F.euSeq)))); else falar(o, fmt(T(linha(F.ouSeq)), j.eu ? nomeJog() : j.nome)); return; }
      if (j.tipo === 'amigo' && ev.tipo === 'strike' && F_AMIGO[j.id] && Math.random() < 0.35) { falar(j, fmt(T(F_AMIGO[j.id][j.id === 'cadu' ? 1 : 0]), nomeJog())); return; }
      const EU = { strike: F.euStrike, spare: F.euSpare, canaleta: F.euCanaleta, zero: F.euCanaleta, split: F.euSplit, quase: F.euQuase, aberto: F.euAberto, pouco: F.euPouco }[ev.tipo];
      const OU = { strike: F.ouStrike, spare: F.ouSpare, canaleta: F.ouCanaleta, zero: F.ouCanaleta, split: F.ouSplit }[ev.tipo];
      if (j.eu && oa && (ev.tipo === 'strike' || ev.tipo === 'canaleta') && Math.random() < 0.55) { falar(oa, fmt(T(linha(ev.tipo === 'strike' ? F.jogStrike : F.jogCanaleta)), nomeJog())); return; }
      if ((eu || !OU || !o) && EU) falar(j, fmt(T(linha(EU)), nomeJog()));
      else if (OU && o) falar(o, fmt(T(linha(OU)), j.eu ? nomeJog() : j.nome));
    }

    // ---------------------------------------------------------------- 11. A PARTIDA (o nosso grupo, na pista 3)
    function montarGrupo(R, pl) {
      const lugs = R.bol.assentos[NOSSA / 2], J = S().jog, jog = [];
      const ordem = [1, 2, 0, 3, 4, 5];
      jog.push({ eu: true, nome: nomeJog(), A: J, pf: { nivel: nivelJog(), mao: maoJog(), hook: 0.5, v: 7 }, frames: [], cor: CORES_BOLA[0], lug: lugs[ordem[0]], tipo: 'eu' });
      pl.adv.forEach((a, i) => {
        let ap = null, f = !!a.f;
        try { if (a.tipo === 'amigo') ap = LZ.apAmigo(a.id); else if (a.tipo === 'jog') ap = aparenciaDoJogador(a.sem, f ? 'F' : 'M'); } catch (e) { ap = null; }
        if (!ap) ap = api.apFixa((a.sem || semDe(a.nome)) % 9000 + 11, f ? 'F' : 'M');
        const sd = semDe(a.nome), cores = [ROUPA_CORES[sd % ROUPA_CORES.length], CALCAS[(sd >> 3) % CALCAS.length], ROUPA_CORES[(sd >> 6) % ROUPA_CORES.length], '#f2f2ee'];
        let A = null; try { A = novoAtor(ap, f, cores, sd % 6); } catch (e) { console.warn('[Boliche] adversário:', e); return; }
        A.bol.mao = a.pf.mao;
        jog.push({ eu: false, nome: a.nome, A, pf: a.pf, frames: [], cor: CORES_BOLA[(i + 1) % CORES_BOLA.length], lug: lugs[ordem[(i + 1) % 6]], tipo: a.tipo, id: a.id });
      });
      J.bol = { modo: null, mao: maoJog() }; L.poseAntes = J.poseFn; J.poseFn = poseBol;
      jog.forEach((j, i) => { j.bola = R.bol.novaBola(j.cor); j.slot = i; sentarA(j.A, j.lug); bolaNoRack(j); });
      return jog;
    }
    const RACK = (i) => ({ x: xmPar(), y: 0.46 + R_B, z: Z_F + 2.55 + i * 0.235 });
    function bolaNoRack(j) { const p = RACK(j.slot); j.bola.visible = true; j.bola.position.set(p.x, p.y, p.z); j.bola.rotation.set(0, j.slot, 0); }
    async function partida(g, pl) {
      const R = L.R; L.usadas = new Set(); L.acel = 1; L.velJ = 1;
      const jog = montarGrupo(R, pl), Jg = { jog, nF: pl.nF, f: 0 }; L.jogo = Jg;
      montarHud(); pintarMonitor(); ajustarDif();
      cam(CAM.banco(), true); L.camK = 2.5; Quadras.aquecer(R.grupo); { const Au = ctxAudio(); if (Au) ruido(Au); } await esperarMs(60);   // (o ruído da bola rolando nasce aqui, no preto: na primeira bola ele travava o jogo)
      await api.preto(false, 500);
      if (!bolD().tut && !pl.semTut) await treino(g, jog[0]);
      if (!pl.semCena) await cenaEntrada(jog); if (L.sai) throw FIM; cam(CAM.banco(), true);
      for (let f = 0; f < Jg.nF; f++) {
        Jg.f = f; pintarLista(); pintarMonitor();
        if (f === Jg.nF - 1) { const q = outroQue(jog[0]); if (q) falar(q, fmt(T(linha(F.ultimo)))); await espera(1.2); }
        for (const j of jog) { await turno(g, j, f); }
        if (f >= 2 && f < Jg.nF - 1 && Math.random() < 0.35) {   // quem está atrás e quem está na frente
          const ord = jog.slice().sort((a, b) => parcial(b.frames) - parcial(a.frames)), ult = ord[ord.length - 1], pri = ord[0];
          if (!ult.eu && Math.random() < 0.5) falar(ult, fmt(T(linha(F.atras)))); else if (!pri.eu) falar(pri, fmt(T(linha(F.frente))));
        }
      }
      return fimDaPartida(g);
    }
    // O TUTORIAL (8.21.0, pedido do Herick: só na primeira vez): a pista de verdade, com bolas que não contam
    async function treino(g, j) {
      const P = L.pistas[NOSSA], A = j.A, D0 = L.D; L.vez = j; L.velJ = 1; L.D = Object.assign({}, D0, { id: 'facil', jan: 1.45 }); ajustarDif(); L.mexeuP = L.mexeuA = L.mexeuC = 0; L.lancou = L.lancouBem = 0; levantarA(A, j.lug); A.x = P.xc + maoJog() * -0.07; A.z = zDe(S_POSE); A.bol.naMao = j.bola; modo(A, 'segura');
      let fim = false; const q = (s) => () => L.hud && L.hud.querySelector(s), modoM = (m) => { if (L.mira) { L.mira.modo = m; atualizarMira(); } };
      Quadras.tutorial(L.H, [{ ico: 'pessoa', t: TX.u1, d: TX.u1d, alvo: q('[data-m="pos"]'), entra: () => modoM('pos'), feito: () => L.mexeuP / 0.35 }, { ico: 'alvo', t: TX.u2, d: TX.u2d, alvo: q('[data-m="mira"]'), feito: () => L.mexeuA / 0.35 }, { ico: 'curva', t: TX.u3, d: TX.u3d, alvo: q('.bCur'), feito: () => L.mexeuC / 0.5 },
        { ico: 'boliche', t: TX.u4, d: TX.u4d, alvo: q('.bLan'), entra: () => { L.lancou = 0; }, feito: () => (L.lancou && !L.emLance ? 1 : 0) }, { ico: 'tabela', t: TX.u5, d: TX.u5d }], (pulou) => { fim = true; bolD().tut = 1; try { C.gravar(); } catch (e) { /* ok */ } if (L.mira) { const m = L.mira; L.mira = null; tirarCtl(); m.ok(null); } if (!pulou && L.H) L.H.aviso(T(TX.uValendo), '#ffd23c', 1.6); });
      while (!fim && !L.sai) {
        const l = await mirarJog(j, P); if (!l) break; A.bol.naMao = null; L.emLance = true; const uC = corpoU(); await lance(A, P, uC, l, j.bola, 1); L.seguir = P; L.camK = 5; await ate(() => P.sim && P.sim.fim, 12); L.seguir = null;
        const d = 10 - P.vis.filter((p) => p.est === 0).length; aviso(d === 10 ? T(TX.mStrike) : d === 0 ? T(TX.mZero) : d === 1 ? T(TX.mPino1) : tt(TX.mPinos, d), null, 1.3, d === 10); modo(A, d >= 7 ? 'strike' : 'ok', 1.0); await espera(1.0); L.emLance = false; const mq = maquina(P, 'reset', 1.6); cam(CAM.lado(P), false); await mq; j.bola.visible = true; A.bol.naMao = j.bola; modo(A, 'segura');
      }
      L.emLance = false; L.seguir = null; L.D = D0; ajustarDif(); if (L.sai) throw FIM; if (P.maq) await ate(() => !P.maq, 4); if (P.vis.some((p) => p.est !== 0)) await maquina(P, 'reset', 3); A.bol.naMao = null; A.bol.modo = null; sentarA(A, j.lug); bolaNoRack(j); L.vez = null;
    }
    async function turno(g, j, f) {
      const Jg = L.jogo, P = L.pistas[NOSSA], ult = f === Jg.nF - 1, A = j.A; L.vez = j; L.velJ = j.eu ? 1 : velNPC(); pintarLista(); pintarMonitor();
      j.frames[f] = []; const fr = j.frames[f];
      if (j.eu) aviso(T(ult ? TX.ultimaBola : TX.suaVez), null, 1.4, false, '#ffd23c');
      cam(j.eu ? CAM.atras(P, corpoU(), L.miraSeta || 0) : CAM.lado(P), false); L.camK = 2.2;
      // levanta, pega a bola no retorno e vai para a marca
      levantarA(A, j.lug); A.bol.modo = null;
      await andarAte(A, xmPar() - 0.4, Z_F + 3.2, 1.6, viaPar(NOSSA)); A.yaw = A.yawAlvo = 0;
      await espera(0.3); A.bol.naMao = j.bola; modo(A, 'segura');
      let bolas = 0, rackNovo = true;   // (rackNovo: a bola vai nos dez pinos armados agora; depois de uma canaleta os dez continuam de pé, mas a segunda bola é spare, não strike)
      while (true) {
        const antes = P.vis.filter((p) => p.est === 0), fresco = rackNovo && antes.length === 10;
        // o lance (o jogador mira; o adversário planeja com a IA)
        let l = null;
        if (j.eu) {
          await andarAte(A, P.xc + (L.miraU != null ? corpoU() : maoJog() * -0.07), zDe(S_POSE), 1.6); A.yaw = A.yawAlvo = NORTE; modo(A, 'segura');
          l = await mirarJog(j, P); if (!l || L.sai) throw FIM;
          A.bol.naMao = null;
        } else {
          let plano = null; try { plano = planoIA(P.vis, j.pf); } catch (e) { plano = null; } plano = plano || { u: j.pf.mao * 0.15, ang: 0, v: 6.5, hook: -j.pf.mao * 0.3 };
          l = errar(plano, j.pf.nivel); const uC = clamp(l.u - j.pf.mao * 0.25, -0.42, 0.42);
          await andarAte(A, P.xc + uC, zDe(S_POSE), 1.6); A.yaw = A.yawAlvo = NORTE; modo(A, 'mira'); cam(CAM.lado(P), false);
          await espera(0.45 + Math.random() * 0.4); A.bol.naMao = null;
        }
        const uC = j.eu ? corpoU() : clamp(l.u - j.pf.mao * 0.25, -0.42, 0.42);
        cam(j.eu ? CAM.atras(P, uC, L.miraSeta) : CAM.lado(P), false); L.camK = 3;
        const k = j.eu ? 1 : L.velJ;
        if (L.H) L.H.calar();                                              // (a fala da bola anterior não fica na tela na bola nova)
        const pl = lance(A, P, uC, l, j.bola, k); L.camSeg = P;
        await ate(() => P.sim && P.sim.b && P.sim.b.s > 1.2, 6);
        L.seguir = P; L.camK = 5;
        await pl; await ate(() => P.sim && P.sim.fim, 12); L.seguir = null;
        const depois = P.vis.filter((p) => p.est === 0), d = antes.length - depois.length; fr.push(d); bolas++;
        // o que foi a bola
        const ev = avaliar(j, f, fr, fresco, d, depois, P);
        const fechouSplit = ev.tipo === 'spare' && j.split; j.split = ev.tipo === 'split'; if (fechouSplit) ev.fechou = true;
        mostrar(ev, j, fr); pintarLista(); pintarMonitor();
        reagir(ev, j); if (L.R.bol.plat && (ev.tipo === 'strike' || ev.tipo === 'spare')) L.R.bol.plat.vibrar(-1, ev.tipo === 'strike' ? 0.9 : 0.4, 1.8, ev.tipo === 'strike');
        await espera(ev.tipo === 'strike' ? 1.5 : 1.3);
        // (8.21.0) o replay nos pinos, em câmera lenta: o strike do jogador (o 1º, e do duplo em diante), o split fechado e o strike da última bola. Dos outros, só com a velocidade normal e às vezes
        if (L.acel <= 1 && !L.plano.semCena && ((j.eu && ((ev.tipo === 'strike' && (ev.seq >= 2 || !L.viuStrike || ult)) || fechouSplit)) || (!j.eu && (fechouSplit || (ev.tipo === 'strike' && ev.seq >= 3)) && Math.random() < 0.6))) { if (j.eu && ev.tipo === 'strike') L.viuStrike = true; await replayPinos(P, j, ev.tipo === 'strike' ? (ev.seq === 2 ? T(TX.mDuplo) : ev.seq >= 3 ? T(TX.mTurkey) : T(TX.mStrike)) : T(TX.splitOk), j.eu ? T(TX.voce) : j.nome); if (L.sai) throw FIM; }
        comentar(ev, j); await espera(ev.tipo === 'strike' ? 0.6 : 0.3);
        A.bol.modo = null;
        // a próxima bola (ou acabou a vez)
        let prox = null;
        if (!ult) prox = bolas === 1 && d < 10 ? 'varre' : null;
        else if (bolas === 1) prox = d === 10 ? 'reset' : 'varre';
        else if (bolas === 2) prox = fr[0] === 10 ? (fr[1] === 10 ? 'reset' : 'varre') : fr[0] + fr[1] === 10 ? 'reset' : null;
        if (!prox) break;
        rackNovo = prox === 'reset';
        const mq = maquina(P, prox, j.eu ? 1 : L.velJ); cam(CAM.lado(P), false); L.camK = 2.5;
        j.bola.visible = false; await andarAte(A, xmPar() - 0.4, Z_F + 3.2, 1.5); A.yaw = A.yawAlvo = 0;
        await mq; await espera(0.4); bolaNoRack(j); await espera(0.35); A.bol.naMao = j.bola; modo(A, 'segura');
      }
      // volta ao sofá; a máquina arma os dez pinos para o próximo
      A.bol.naMao = null; const mq = maquina(P, 'reset', L.velJ); cam(CAM.lado(P), false); L.camK = 2;   // (a câmera do banco fica para a chegada e o fim: no meio as cabeças do sofá tapavam)
      await andarAte(A, j.lug.x, j.lug.z - 0.5, 1.6, viaPar(NOSSA)); sentarA(A, j.lug); setTimeout(() => { if (j.bola && L.jogo) bolaNoRack(j); }, 1500 / Math.max(1, L.velJ));
      await mq;
    }
    function avaliar(j, f, fr, fresco, d, depois, P) {
      const b = P.sim && P.sim.b, ids = depois.map((p) => p.i), resta = depois.length;
      const flags = []; for (let q = 0; q <= f; q++) { const x = j.frames[q] || [], ul = q === L.jogo.nF - 1; x.forEach((v, w) => { const fres = w === 0 || (ul && (w === 1 ? x[0] === 10 : (x[0] === 10 && x[1] === 10) || (x[0] !== 10 && x[0] + x[1] === 10))); flags.push(fres && v === 10); }); }
      let seq = 0; for (let w = flags.length - 1; w >= 0 && flags[w]; w--) seq++;
      if (fresco && d === 10) return { tipo: 'strike', n: d, seq };
      if (!fresco && resta === 0) return { tipo: 'spare', n: d };
      if (d === 0) return { tipo: b && b.cal ? 'canaleta' : 'zero', n: 0 };
      if (fresco && ehSplit(ids)) return { tipo: 'split', n: d, ids: ids.map((i) => i + 1).sort((a, c) => a - c).join('-') };
      if (fresco && d === 9) return { tipo: 'quase', n: d };
      if (!fresco && resta > 0) return { tipo: 'aberto', n: d };
      if (fresco && d <= 4) return { tipo: 'pouco', n: d };
      return { tipo: 'normal', n: d };
    }
    function mostrar(ev, j, fr) {
      const quem = j.eu ? T(TX.voce) : j.nome, meu = j.eu || ev.seq >= 2;
      if (ev.tipo === 'strike') aviso(ev.seq >= 4 ? tt(TX.mSeq, ev.seq) : ev.seq === 3 ? T(TX.mTurkey) : ev.seq === 2 ? T(TX.mDuplo) : T(TX.mStrike), quem, 1.9, meu || L.acel <= 1);
      else if (ev.tipo === 'spare') aviso(T(ev.fechou ? TX.splitOk : TX.mSpare), quem, 1.6, j.eu || ev.fechou, '#7fe0a0');
      else if (ev.tipo === 'canaleta') aviso(T(TX.mCanaleta), quem, 1.6, false, '#ff8a6a');
      else if (ev.tipo === 'zero') aviso(T(TX.mZero), quem, 1.6, false, '#ff8a6a');
      else if (ev.tipo === 'split') aviso(tt(TX.mSplit, ev.ids), quem, 1.7, false, '#ffb050');
      else aviso(ev.n === 1 ? T(TX.mPino1) : tt(TX.mPinos, ev.n), quem, 1.3);
      void fr;
    }
    function reagir(ev, j) {
      const A = j.A, outros = L.jogo.jog.filter((q) => q !== j);
      if (ev.tipo === 'strike') { modo(A, 'strike', 1.8 / Math.max(1, L.velJ)); for (const q of outros) if (q.A.sentado || q.eu) modo(q.A, 'palmas', 1.3); }
      else if (ev.tipo === 'spare') { modo(A, 'spare', 1.4); for (const q of outros) if (q.A.sentado && Math.random() < 0.6) modo(q.A, 'palmas', 1.1); }
      else if (ev.tipo === 'canaleta' || ev.tipo === 'zero' || ev.tipo === 'quase' || ev.tipo === 'aberto' || ev.tipo === 'split') modo(A, 'ruim', 1.3);
      else if (ev.n >= 7) modo(A, 'ok', 0.9);
    }
    async function fimDaPartida(g) {
      const Jg = L.jogo, P = L.pistas[NOSSA]; L.vez = null; pintarLista(); pintarMonitor(); void P;
      const pts = Jg.jog.map((j) => ({ j, pts: placar(j.frames, Jg.nF).total })), ord = pts.slice().sort((a, b) => b.pts - a.pts), top = ord[0], eu = pts[0];
      const venceu = eu.pts >= top.pts;
      cam(CAM.banco(), false); L.camK = 2;
      for (const q of Jg.jog) if (q !== top.j) modo(q.A, 'palmas', 2.2);
      modo(top.j.A, 'festa', 2.4);
      if (venceu) { const o = outroQue(Jg.jog[0]); if (o) falar(o, fmt(T(linha(F.fimJogVenceu)), nomeJog())); }
      else { falar(top.j, fmt(T(linha(Math.random() < 0.5 ? F.fimVenci : F.fimJogPerdeu)), nomeJog())); }
      await espera(1.6);
      if (!L.plano.semCena) await cenaPodio(ord, venceu, venceu && Jg.nF === 10 && eu.pts === 300); if (L.sai) throw FIM;
      await tabela(true);
      // as contas: estatística, recorde, corações, o relógio
      const B2 = bolD(), d = dd(), fr = Jg.jog[0].frames;
      let st = 0, sp = 0; fr.forEach((x, f) => { for (const m of marcas(x, f === Jg.nF - 1)) { if (m === 'X') st++; else if (m === '/') sp++; } });   // (pelas marcas: o 10º frame conta certo)
      const recAnt = B2.rec | 0, novo = Jg.nF === 10 && eu.pts > recAnt;
      B2.jogos = (B2.jogos | 0) + 1; if (venceu) B2.vit = (B2.vit | 0) + 1; if (Jg.nF === 10) B2.rec = Math.max(recAnt, eu.pts); B2.strikes = (B2.strikes | 0) + st; B2.ult = { dia: d.dia, pts: eu.pts, nF: Jg.nF };
      const lenda = Quadras.anotarDif(B2, L.D.id, venceu, true), ganhos = [];
      for (const j of Jg.jog) if (j.tipo === 'amigo') { if (j.id === 'cadu') B2.amigos.caduJogos = (B2.amigos.caduJogos | 0) + 1; if (B2.amigos[j.id] !== d.dia) { B2.amigos[j.id] = d.dia; try { api.Amizade.somar(j.id, 3, false); ganhos.push(j.nome); } catch (e) { /* nada */ } } }
      try { Espectros.mover('tranquilo', 1, 'boliche no complexo'); Espectros.mover('ativo', 1, 'boliche no complexo'); } catch (e) { /* sem espectros */ }
      C.passar(Jg.nF === 10 ? 1.5 : 0.8); C.gravar();
      return { venceu, ord: ord.map((x) => ({ nome: x.j.eu ? T(TX.voce) : x.j.nome, pts: x.pts, eu: x.j.eu })), pts: eu.pts, st, sp, novo, recAnt, ganhos, lenda, top: top.j.eu ? T(TX.voce) : top.j.nome };
    }

    // ---------------------------------------------------------------- 12. ENTROU / SAIU / TICK / RODAR
    function entrou(R) {
      saiu(); if (!R || !R.bol) return;
      L.g++; L.R = R; L.t = 0; L.sai = false; L.esperas = []; L.atores = []; L.grupos = []; L.jogo = null; L.vez = null; L.velJ = 1; L.seguir = null;
      iniciarPistas(R);
      const mat = new THREE.MeshBasicMaterial({ color: 0xe81e6a, transparent: true, opacity: 0.95, depthWrite: false });
      const gm = new THREE.PlaneGeometry(0.2, 0.75); gm.rotateX(-Math.PI / 2); L.marca = new THREE.Mesh(gm, mat); L.marca.visible = false; R.grupo.add(L.marca);
      const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.BufferAttribute(new Float32Array(44 * 6), 3)); gl.setAttribute('color', new THREE.BufferAttribute(new Float32Array(44 * 6), 3)); { const I = []; for (let i = 0; i < 43; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } gl.setIndex(I); } L.linha = new THREE.Mesh(gl, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide })); L.linha.frustumCulled = false; L.linha.visible = false; R.grupo.add(L.linha);
      try { criarGrupos(R); } catch (e) { console.warn('[Boliche] outras pistas:', e); }
    }
    function saiu() {
      Quadras.fusao(false);
      L.g++; const es = L.esperas.splice(0); for (const e of es) { try { e.ok(); } catch (er) { /* nada */ } }
      for (const A of L.atores.concat(S() && S().jog ? [S().jog] : [])) { const Ln = A.bol && A.bol.lance; if (Ln) { A.bol.lance = null; try { Ln.ok(); } catch (e) { /* nada */ } } }   // (o lance e a máquina presos sem tick: a partida termina pelo FIM)
      for (const P of L.pistas) if (P.maq) { const ok = P.maq.ok; P.maq = null; try { if (ok) ok(); } catch (e) { /* nada */ } }
      if (L.mira && L.mira.ok) { const m = L.mira; L.mira = null; try { m.ok(null); } catch (e) { /* nada */ } }
      tirarCtl(); desmontarHud();
      for (const A of L.atores) { try { api.descartarPessoa(A); } catch (e) { /* já saiu */ } }
      const s = S(), J = s && s.jog; if (J && J.bol) { J.poseFn = L.poseAntes || null; J.bol = null; J.sentado = false; J.rota = null; }
      if (L.R && L.R.bol && L.R.bol.ins && L.R.bol.ins.dispose) { try { L.R.bol.ins.dispose(); } catch (e) { /* nada */ } }   // (o buffer instanceMatrix só sai no dispose da InstancedMesh)
      if (L.marca) { L.marca.geometry.dispose(); L.marca.material.dispose(); if (L.marca.parent) L.marca.parent.remove(L.marca); L.marca = null; }
      if (L.linha) { L.linha.geometry.dispose(); L.linha.material.dispose(); if (L.linha.parent) L.linha.parent.remove(L.linha); L.linha = null; }
      L.atores = []; L.grupos = []; L.pistas = []; L.R = null; L.jogo = null; L.vez = null; L.seguir = null; L.camAlvo = null;
    }
    function tick(dt) {
      if (!L.R || !L.pistas.length) return; dt = Math.min(dt, 0.1); L.t += dt;
      if (L.H) { try { const c = DIR.cam() || L.camA; if (c) L.H.preparar(api.camera ? api.camera() : camera, c, typeof api.OX === 'number' ? api.OX : 6000); } catch (e) { /* ok */ } L.H.tick(dt); } if (L.R.bol.plat) L.R.bol.plat.tick(dt); DIR.tick(dt); if (!L.R) return;
      tickEsperas(dt);
      for (const P of L.pistas) tickPista(P, dt);
      const J = S().jog, todos = J && J.bol ? [J].concat(L.atores) : L.atores;
      for (const A of todos) { tickLance(A, dt); tickNaMao(A); }
      for (const G of L.grupos) { try { tickGrupo(G, dt); } catch (e) { if (!L.erroG) { L.erroG = true; console.warn('[Boliche] grupo:', e); } G.est = 'espera'; G.t = 3; } }
      tickMira(dt);
      if (L.seguir) { const P = L.seguir, b = P.sim && P.sim.b; if (b && b.s > 3.2) cam(b.fora || b.s > 10.0 || (b.cal && b.s > 7) ? CAM.pinos(P) : CAM.bola(P, b), false); }   // (antes de 3,2 m a câmera de seguir ficaria atrás de quem jogou)
      tickCam(dt);
    }
    async function rodar(pl) {
      const s = S(); L.plano = pl; L.tema = LOCAIS[pl.loc] ? pl.loc : 'neon'; L.D = Quadras.dif(pl.dif); L.viuStrike = false; definirOleo(LOCAIS[L.tema].oleo); let res = null;
      if (pl.hj) { await api.preto(true, 300); C.passar(Math.max(0, pl.hj - dd().hora)); await esperarMs(300); }
      try {
        // (8.0.24) a sala abre por baixo do preto: a partida acende a tela já com a câmera do banco (antes a sala aparecia um instante com a câmera da porta)
        await api.preto(true, 300); if (LZ.textoNoPreto) LZ.textoNoPreto(LZ.carregando());
        s.manterPreto = true; try { await C.irPara('mtBoliche'); } finally { s.manterPreto = false; if (LZ.textoNoPreto) LZ.textoNoPreto(''); }
        if (!L.R) throw new Error('a sala do boliche não montou');
        const g = L.g; s.modo = 'cena'; try { api.UI().ctl.hidden = true; api.esconderHud(true); } catch (e) { /* nada */ }
        cam(CAM.banco(), true); api.camCena(() => DIR.cam() || L.camA);
        res = await partida(g, pl);
      } catch (e) { if (e !== FIM) console.warn('[Boliche] partida:', e); }
      try { if (api.calarBalao) api.calarBalao(); } catch (e) { /* nada */ }
      C.legenda(''); definirOleo('padrao'); await api.preto(true, 500); desmontarHud();
      try { api.camCena(null); } catch (e) { /* nada */ }
      await LZ.voltarMapa();
      if (res) { try { await resultado(res, pl); } catch (e) { console.warn('[Boliche] resultado:', e); } }
    }
    async function resultado(res, pl) {
      S().modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ }
      if (pl.esc && pl.esc.length) {
        const quem = pl.esc.slice().sort(() => Math.random() - 0.5).slice(0, Math.min(3, pl.esc.length)), Lz = res.venceu ? ZAP_DEPOIS.v : ZAP_DEPOIS.d, usadas = new Set();
        const falas = quem.map((c) => { let k = pk(Lz); for (let n = 0; n < 6 && usadas.has(k); n++) k = pk(Lz); usadas.add(k); return { nome: c.nome, txt: fmt(T(k), nomeJog()) }; });
        const Z = LZ.zapAbrir(tt(TX.grupo, C.hh(pl.hj)), LZ.membrosTxt(pl.esc.map((c) => c.nome)));
        try { LZ.zSys(Z, res.ord.map((x, i) => tt(TX.lugar, i + 1, x.nome, x.pts)).join(' · ')); await LZ.zapRodar(Z, '', falas); } finally { LZ.zapFechar(); }
      }
      const linhas = [res.venceu ? T(TX.venceu) : tt(TX.perdeu, res.top), tt(TX.seus, res.pts, res.st, res.sp)];
      if (res.novo) linhas.push(T(TX.recorde)); else if (res.recAnt) linhas.push(tt(TX.recAnt, res.recAnt));
      if (res.lenda) linhas.push(T(Quadras.TX.lendaAbriu));
      linhas.push(''); res.ord.forEach((x, i) => linhas.push(tt(TX.lugar, i + 1, x.nome, x.pts)));
      if (res.ganhos.length) { linhas.push(''); linhas.push(tt(TX.amizade, 3, res.ganhos.length === 1 ? res.ganhos[0] : res.ganhos.slice(0, -1).join(', ') + T(TX.e) + res.ganhos[res.ganhos.length - 1])); }
      await C.avisoCard(linhas.join('\n'), T(TX.nome) + ' · ' + T(TX[L.tema] || TX.casa));
    }
    return { LOCAIS, miniLugar, escolher, rodar, construir, entrou, saiu, tick, limpar: saiu, TX, _L: L, _fns: { partida, turno, avaliar, mirarJog, segurar, soltar, nivelJog, genteDaCasa, perfilAmigo, maquina, soltarBola, pintarMonitor, tabela, replayPinos, DIR, bolD } };
  }

  window.FutebolJS.registrarFase({ id: 'bolicheMetro', nome: 'Boliche', nucleoMinimo: '8.0.3', iniciar: async () => {}, criar, _fis: FIS, _tx: TX });
})();
