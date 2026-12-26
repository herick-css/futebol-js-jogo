/* =====================================================================
   FUTEBOL JS · comemoraGrupo.js · (8.19.0, pedido do Herick) AS 30 COMEMORAÇÕES EM GRUPO (de 2 a 5 jogadores)
   ---------------------------------------------------------------------
   - O PEDIDO: "na loja de comemorações da cidade grande, mais 30 que são em grupo. São especiais e são as mais caras. Você usa ela e
     normalmente é feita junto com algum jogador ou jogadores. Faça animações refinadas e trabalhadas."
   - ESTE ARQUIVO É O MOTOR: põe os bonecos na pose de cada instante, leva a turma até o lugar na partida, cuida da câmera e do fim.
     As 30 coreografias (os dados) estão no comemoraPassos.js. Quem usa:
       · jogo.js: startCelebration (o botão do gol), updateComemoracaoAuto, cameraCelebAuto, syncMeshes, montarGrupoDoGol (gol da IA);
       · esporteMetro.js: a aba Comemorar da Sagitário's (a prévia no gramado de teste, com a turma do clube);
       · livre.js: a lista de comemorações da partida livre.
   - COMO UMA COREOGRAFIA É ESCRITA: cada pessoa tem uma trilha de momentos [t, {o que muda}]. O que não é citado continua como estava.
       x, z ... o lugar no chão (x para a câmera, z para o lado) · ang ... para onde olha (0 = câmera; PI/2 = +z) · y ... o quadril (0 em pé)
       alt ... tudo mais alto (pulo) · lean, lado, tw ... o tronco (para a frente, de lado, torcido) · cab, vira, inc ... a cabeça
       pit, rol ... o corpo inteiro (deitar, cambalhota) · mE, mD ... AS MÃOS e fE, fD ... OS PÉS: [frente, altura, lado], do chão embaixo do quadril (mc = 1: a mão segue o tronco)
     As mãos e os pés são alvos: os cotovelos e os joelhos se dobram sozinhos (ik). Quem anda ganha a passada pela velocidade de verdade
     (o pé de apoio não escorrega). liga = a mão vai até um ponto do grupo ou do corpo de outra pessoa (aperto de mão, mão no ombro).
     pai = quem é carregado anda junto com quem carrega.
   - NINGUÉM ATRAVESSA NINGUÉM: o _colisoes() confere as caixas dos corpos quadro a quadro (é o teste usado para afinar as 30).
   - NÃO SALVA NADA. A compra fica onde já ficavam as outras: historia.cidade.celeb = { tem, slots }.
   - DESEMPENHO: nada é desenhado a mais na partida (são os próprios jogadores). Os momentos viram números numa lista fixa na primeira vez
     que a comemoração toca; por quadro são só contas (5 bonecos), sem criar objeto da cena.
   ===================================================================== */
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, lim = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, k) => a + (b - a) * k, suave = (k) => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
  // ------------------------------------------------------------------ a pose em números (uma lista só; os nomes são as posições)
  const NUM = ['x', 'z', 'y', 'alt', 'ang', 'lean', 'lado', 'tw', 'cab', 'vira', 'inc', 'pit', 'rol', 'cp', 'bal', 'passo', 'pk', 'ax', 'ay', 'az', 'aa', 'mc'], VET = ['mE', 'mD', 'pE', 'pD', 'fE', 'fD'];
  const I = {}; NUM.forEach((k, i) => { I[k] = i; }); VET.forEach((k, i) => { I[k] = NUM.length + i * 3; }); const N = NUM.length + VET.length * 3;
  const BASE = { x: 0, z: 0, y: -0.012, alt: 0, ang: 0, lean: 0.02, lado: 0, tw: 0, cab: 0, vira: 0, inc: 0, pit: 0, rol: 0, cp: 0, bal: 1, passo: 1, pk: 0, ax: 0, ay: 0, az: 0, aa: 0, mc: 0,
    mE: [0.08, 0.76, -0.44], mD: [0.08, 0.76, 0.44], pE: [-1, -0.2, -0.5], pD: [-1, -0.2, 0.5], fE: [0, 0, -0.14], fD: [0, 0, 0.14] };
  function vetor(o, ant) {                                                // junta o que mudou com o que já estava
    const v = ant ? Float64Array.from(ant) : new Float64Array(N);
    for (const k in o) { if (k === 'e' || o[k] == null) continue; const i = I[k]; if (i == null) throw new Error('canal desconhecido: ' + k); if (Array.isArray(o[k])) for (let j = 0; j < 3; j++) v[i + j] = o[k][j]; else v[i] = o[k]; }
    return v;
  }
  const EASE = { s: suave, l: (k) => k, a: (k) => k * k, d: (k) => 1 - (1 - k) * (1 - k), v: (k) => { const q = k - 1; return 1 + 2.2 * q * q * q + 1.2 * q * q; }, c: (k) => (k < 1 ? 0 : 1) };
  const DT = 1 / 40;
  // prepara a coreografia uma vez: as trilhas viram listas e a passada de cada um é somada ao longo do caminho
  function preparar(c) {
    if (c._ok) return c;
    c._tr = c.m.map((tr) => { let v = vetor(BASE); const L = []; for (const [t, ...os] of tr) { let e = 's'; for (const o of os) { v = vetor(o, v); if (o.e) e = o.e; } L.push({ t, v, e: EASE[e] || suave }); } return L; });
    c._fase = []; c._n = Math.ceil(c.dur / DT) + 2;
    const a = new Float64Array(N), b = new Float64Array(N);
    for (let i = 0; i < c.n; i++) { const F = new Float32Array(c._n); let f = c.fase ? c.fase[i] : i * 0.7; for (let q = 0; q < c._n; q++) { F[q] = f; canais(c, i, q * DT, a); canais(c, i, (q + 1) * DT, b); const v = Math.hypot(b[0] - a[0], b[1] - a[1]) / DT; f += 2 * PI * v * DT / (0.95 + 0.2 * v); } c._fase.push(F); }
    c._ordem = []; const posto = new Set(); while (c._ordem.length < c.n) for (let i = 0; i < c.n; i++) { const p = c.pai && c.pai[i]; if (!posto.has(i) && (p == null || posto.has(p))) { posto.add(i); c._ordem.push(i); } }
    c._ok = true; return c;
  }
  function canais(c, i, t, v) {                                           // os números da pessoa i no instante t
    const L = c._tr[i]; let k = 0; while (k < L.length - 1 && t >= L[k + 1].t) k++;
    const A = L[k], B = L[k + 1]; if (!B) v.set(A.v); else { const f = B.e(lim((t - A.t) / Math.max(0.001, B.t - A.t), 0, 1)); for (let j = 0; j < N; j++) v[j] = A.v[j] + (B.v[j] - A.v[j]) * f; }
    if (c.mexe) c.mexe(i, t, v, I); return v;
  }
  // ------------------------------------------------------------------ as juntas
  const IK = [0, 0, 0, 0];
  function braco(sz, c0, c1, c2, p0, p1, p2) {                            // ombro em [0; 1,27; sz]; braço 0,30 e antebraço 0,27 (a mesma conta do vestiario.js, sem criar nada)
    const vx = c0, vy = c1 - 1.27, vz = c2 - sz, d0 = Math.sqrt(vx * vx + vy * vy + vz * vz) || 0.001, d = lim(d0, 0.12, 0.564), ux = vx / d0, uy = vy / d0, uz = vz / d0, a = (0.0171 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, 0.09 - a * a));
    const pu = p0 * ux + p1 * uy + p2 * uz; let px = p0 - pu * ux, py = p1 - pu * uy, pz = p2 - pu * uz; const pl = Math.sqrt(px * px + py * py + pz * pz) || 1; px /= pl; py /= pl; pz /= pl;
    const ex = ux * a + px * h, ey = uy * a + py * h, ez = uz * a + pz * h, x = -Math.asin(lim(ez / 0.3, -1, 1)), z = Math.atan2(ex / 0.3, -ey / 0.3), wx = (ux * d - ex) / 0.27, wy = (uy * d - ey) / 0.27, wz = (uz * d - ez) / 0.27, cz = cos(z), sz2 = sin(z), cx = cos(x), sx = sin(x);
    const lx = wx * cz + wy * sz2, ly0 = -wx * sz2 + wy * cz, ly = ly0 * cx + wz * sx, lz = -ly0 * sx + wz * cx; IK[0] = z; IK[1] = x; IK[2] = -Math.asin(lim(lz, -1, 1)); IK[3] = Math.atan2(lx, -ly); IK.falta = d0 - d;
  }
  // a mão e o antebraço nunca entram no próprio corpo: se algum dos quatro pontos do antebraço cai dentro da caixa do tronco ou da cabeça, o alvo sai o tanto que falta (a ideia do vestiario.js)
  const AMOSTRA = [[0.35, 0.078], [0.65, 0.084], [1, 0.1], [1.24, 0.1]], q3 = [0, 0, 0];
  function bracoLimpo(lado, sz, c0, c1, c2, p0, p1, p2, cab, vira) {
    q3[0] = c0; q3[1] = c1; q3[2] = c2; const kz = cos(cab), sn = sin(cab), ky = cos(vira), sy = sin(vira);
    for (let n = 0; n < 6; n++) {
      braco(sz, q3[0], q3[1], q3[2], p0, p1, p2); const f0 = IK.falta, ex = 0.3 * cos(IK[1]) * sin(IK[0]), ey = 1.27 - 0.3 * cos(IK[1]) * cos(IK[0]), ez = sz - 0.3 * sin(IK[1]); let pior = 0.004, dx = 0, dy = 0, dz = 0;
      const hx = q3[0], hy = q3[1], hz = q3[2];
      for (const [k, R] of AMOSTRA) {
        const X = ex + (hx - ex) * k, Y = ey + (hy - ey) * k, Z = ez + (hz - ez) * k, w = 1 / Math.max(0.5, k), a = 0.165 + R - abs(X), b = 0.29 + R - abs(Z), c = 1.37 - Y, d = Y - 0.68;
        if (a > 0 && b > 0 && c > 0 && d > 0) { const m = Math.min(a, b); if (m > pior) { pior = m; dx = dy = dz = 0; if (a <= b || X > 0.05) dx = (X < 0 && a <= b ? -a : a) * w; else dz = lado * b * w; } }
        const x0 = X - 0.02, y0 = Y - 1.36, x1 = x0 * ky - Z * sy, z1 = x0 * sy + Z * ky, x2 = x1 * kz + y0 * sn, y2 = -x1 * sn + y0 * kz, e = x2 > 0 ? 0.24 + R - x2 : 0.27 + R + x2, g = 0.27 + R - abs(z1), h = y2 + R * 0.5, i = 0.53 + R - y2;
        if (e > 0 && g > 0 && h > 0 && i > 0) { const m = Math.min(e, g); if (m > pior) { pior = m; let ux = 0, uz = 0; if (m === e) ux = x2 > 0 ? m : -m; else uz = (z1 === 0 ? lado : Math.sign(z1)) * m; const vx = ux * kz, vy = ux * sn; dx = (vx * ky + uz * sy) * w; dy = vy * w; dz = (-vx * sy + uz * ky) * w; } }
      }
      if (pior <= 0.004) { IK.falta = f0; break; } q3[0] += dx * 1.05; q3[1] += dy * 1.05; q3[2] += dz * 1.05;
    }
  }
  // ... e nem no corpo dos OUTROS: a mesma ideia, contra o tronco, a cabeça, as pernas e os braços já postos de quem está junto
  const SEG = [], IC = [0, 1, 2, 3, 4, 5].map(() => (typeof THREE !== 'undefined' ? new THREE.Matrix4() : null)), POSE = [0, 1, 2, 3, 4, 5].map(() => [1, 0, 1, 0]); let nSeg = 0;
  function seg(i, tipo, a, b) { const q = SEG[nSeg] || (SEG[nSeg] = { i: 0, tipo: 0, a: new THREE.Vector3(), b: new THREE.Vector3() }); nSeg++; q.i = i; q.tipo = tipo; q.a.copy(a); q.b.copy(b); }
  const f3 = [0, 0, 0], AM2 = [[0.3, 0.075], [0.65, 0.075], [1, 0.085], [1.22, 0.085]];
  function foraDaCaixa(j, X, Y, Z, R) {                                   // X, Y, Z no corpo de j; devolve em f3 quanto o ponto tem que sair (ou 0)
    let pior = 0; const a = 0.155 + R - abs(X), b = 0.28 + R - abs(Z), c = 1.36 + R * 0.4 - Y, d = Y - 0.7 + R * 0.4;
    if (a > 0 && b > 0 && c > 0 && d > 0) { const m = Math.min(a, b, c); pior = m; f3[0] = f3[1] = f3[2] = 0; if (m === a) f3[0] = X < 0 ? -a : a; else if (m === b) f3[2] = Z < 0 ? -b : b; else f3[1] = c; }
    const [kz, sn, ky, sy] = POSE[j], x0 = X - 0.02, y0 = Y - 1.36, x1 = x0 * ky - Z * sy, z1 = x0 * sy + Z * ky, x2 = x1 * kz + y0 * sn, y2 = -x1 * sn + y0 * kz, e = x2 > 0 ? 0.22 + R - x2 : 0.26 + R + x2, g = 0.26 + R - abs(z1), h = y2 + R * 0.4, i = 0.54 + R - y2;
    if (e > 0 && g > 0 && h > 0 && i > 0) { const m = Math.min(e, g, i); if (m > pior) { pior = m; let ux = 0, uy = 0, uz = 0; if (m === e) ux = x2 > 0 ? m : -m; else if (m === g) uz = z1 < 0 ? -m : m; else uy = m; const vx = ux * kz - uy * sn, vy = ux * sn + uy * kz; f3[0] = vx * ky + uz * sy; f3[1] = vy; f3[2] = -vx * sy + uz * ky; } }
    return pior;
  }
  function desviar(c, i, s, es, p0, p1, p2, preso) {                      // mexe em alvoP (no corpo de i) até o antebraço não entrar em ninguém
    const sz = s ? 0.39 : -0.39, v = _m.v, w = _m.w;
    for (let n = 0; n < 4; n++) {
      braco(sz, alvoP[0], alvoP[1], alvoP[2], p0, p1, p2); const ex = 0.3 * cos(IK[1]) * sin(IK[0]), ey = 1.27 - 0.3 * cos(IK[1]) * cos(IK[0]), ez = sz - 0.3 * sin(IK[1]), k0 = 0.564 / Math.max(0.564, Math.hypot(alvoP[0], alvoP[1] - 1.27, alvoP[2] - sz)), hx = alvoP[0] * k0, hy = 1.27 + (alvoP[1] - 1.27) * k0, hz = sz + (alvoP[2] - sz) * k0; let pior = 0.006, dx = 0, dy = 0, dz = 0;
      for (const [k, R] of AM2) {
        v.set(ex + (hx - ex) * k, ey + (hy - ey) * k, ez + (hz - ez) * k).applyMatrix4(_m.C[i]); const g = 1 / Math.max(0.6, k), gx = v.x, gy = v.y, gz = v.z;
        for (let j = 0; j < c.n; j++) { if (j === i) continue; w.set(gx, gy, gz).applyMatrix4(IC[j]); if (w.x * w.x + w.z * w.z > 0.5) continue; const m = foraDaCaixa(j, w.x, w.y, w.z, R); if (m > pior) { pior = m; w.set(f3[0], f3[1], f3[2]).transformDirection(_m.C[j]); const l = Math.hypot(f3[0], f3[1], f3[2]) * g; dx = w.x * l; dy = w.y * l; dz = w.z * l; } }
        for (let q = 0; q < nSeg; q++) {
          const S = SEG[q]; if (S.i === i || (S.tipo === 2 && preso > 0.2 && k > 0.6)) continue; const ax = S.b.x - S.a.x, ay = S.b.y - S.a.y, az = S.b.z - S.a.z, u = lim(((gx - S.a.x) * ax + (gy - S.a.y) * ay + (gz - S.a.z) * az) / (ax * ax + ay * ay + az * az || 1), 0, S.tipo === 2 ? 1.2 : 1.05), qx = gx - S.a.x - ax * u, qy = gy - S.a.y - ay * u, qz = gz - S.a.z - az * u, l = Math.hypot(qx, qy, qz) || 0.001, m = (S.tipo ? 0.15 : 0.175) - l / es; if (m > pior) { pior = m; dx = qx / l * m * g; dy = qy / l * m * g; dz = qz / l * m * g; }
        }
      }
      if (pior <= 0.006) return; w.set(dx, dy, dz); const l = w.length(); if (l < 1e-6) return; w.transformDirection(_m.inv).multiplyScalar(l * 1.05); alvoP[0] = hx + w.x; alvoP[1] = hy + w.y; alvoP[2] = hz + w.z;
    }
  }
  const CANTOS = []; for (const x of [-0.26, 0.22]) for (const y of [1.36, 1.9]) for (const z of [-0.26, 0.26]) CANTOS.push([x, y, z]); for (const x of [-0.15, 0.15]) for (const y of [0.68, 1.3]) for (const z of [-0.3, 0.3]) CANTOS.push([x, y, z]);
  function foraDoChao(i, m, v, y0) {                                      // deitado, sentado ou rolando: nada fica abaixo da grama (o corpo sobe o que faltar)
    let b = 0; for (const [x, y, z] of CANTOS) { let X = x, Y = y; if (y > 1.35 && v[I.cab]) { const k = v[I.cab], a = x - 0.02, h = y - 1.36; X = 0.02 + a * cos(k) - h * sin(k); Y = 1.36 + a * sin(k) + h * cos(k); } _m.v.set(X, Y, z).applyMatrix4(_m.C[i]); if (_m.v.y - y0 < b) b = _m.v.y - y0; }
    for (const p of [m.pernaE, m.pernaD]) { const S = p === m.pernaE ? 0 : 1; const q = SEG[nSeg - 4 + S * 2 + 1]; for (const e of [q.a, q.b]) { const h = e.y - 0.075 - y0; if (h < b) b = h; } }
    if (b < -0.005) { m.raiz.position.y -= b; _m.C[i].elements[13] -= b; _m.R[i].elements[13] -= b; for (let k = nSeg - 4; k < nSeg; k++) { SEG[k].a.y -= b; SEG[k].b.y -= b; } }
  }
  function perna(m, lado, fx, fy, fz) {                                   // quadril em [0; 0,74; lado·0,13]; coxa 0,28, canela e pé 0,45; o joelho dobra para a frente
    const pe = lado < 0 ? m.pernaE : m.pernaD, vx = fx, vy = fy - 0.74, vz = fz - lado * 0.13, d = lim(Math.hypot(vx, vy, vz), 0.2, 0.728), k = -Math.acos(lim((d * d - 0.0784 - 0.2025) / 0.252, -1, 1)), ex = 0.45 * sin(k), ey = -(0.28 + 0.45 * cos(k));
    const es = d / (Math.hypot(vx, vy, vz) || 1), a = Math.asin(lim(vz * es / ey, -0.99, 0.99)); pe.rotation.x = a; pe.rotation.z = Math.atan2(vx * es, -vy * es) - Math.atan2(ex, -ey * cos(a)); return k;
  }
  // ------------------------------------------------------------------ o quadro: põe os c.n bonecos na pose do instante t
  //   corpos = [{ m, esc }] (m = o que o makeAthlete devolve) · base = { x, y, z, ang, esc } o centro do grupo e para onde ele olha
  const V = []; for (let i = 0; i < 6; i++) V.push(new Float64Array(N));
  const _m = typeof THREE !== 'undefined' ? { inv: new THREE.Matrix4(), r: new THREE.Matrix4(), v: new THREE.Vector3(), w: new THREE.Vector3(), e: new THREE.Euler(), q: new THREE.Quaternion(), um: new THREE.Vector3(1, 1, 1), C: [0, 1, 2, 3, 4, 5].map(() => new THREE.Matrix4()), R: [0, 1, 2, 3, 4, 5].map(() => new THREE.Matrix4()) } : null;
  const erros = []; let medir = false;
  const alvoP = [0, 0, 0];
  function quadro(c, t, corpos, base, entra) {                            // entra (0 a 1): quanto a passada de quem ainda está chegando vale (a partida mistura)
    preparar(c); t = lim(t, 0, c.dur); const es = base.esc || 1, ca = cos(base.ang), sa = sin(base.ang);
    for (let i = 0; i < c.n; i++) { canais(c, i, t, V[i]); passada(c, i, t, V[i]); }
    for (const i of c._ordem) {                                           // quem é carregado: o lugar dele sai do lugar de quem carrega
      const v = V[i], p = c.pai && c.pai[i]; if (p == null || v[I.pk] <= 0) continue; const w = V[p], k = v[I.pk], cw = cos(w[I.ang]), sw = sin(w[I.ang]);
      v[I.x] = mix(v[I.x], w[I.x] + v[I.ax] * cw - v[I.az] * sw, k); v[I.z] = mix(v[I.z], w[I.z] + v[I.ax] * sw + v[I.az] * cw, k); v[I.alt] = mix(v[I.alt], w[I.alt] + w[I.y] + v[I.ay], k); v[I.ang] = mix(v[I.ang], w[I.ang] + v[I.aa], k);
    }
    // 1) os corpos e as pernas
    nSeg = 0;
    for (let i = 0; i < c.n; i++) {
      const m = corpos[i].m, v = V[i], r = m.raiz, C = m.corpo, y0 = v[I.alt] + v[I.y];
      r.rotation.order = 'YXZ'; r.scale.setScalar(es); _m.e.set(v[I.rol], -base.ang - v[I.ang], v[I.pit], 'YXZ'); _m.v.set(0, 0.74, 0).applyEuler(_m.e);
      r.position.set(base.x + (v[I.x] * ca - v[I.z] * sa) * es - _m.v.x * es, base.y + (y0 + 0.74 - _m.v.y) * es, base.z + (v[I.x] * sa + v[I.z] * ca) * es - _m.v.z * es); r.rotation.copy(_m.e);
      C.rotation.order = 'XYZ'; C.rotation.set(v[I.lado], v[I.tw], -v[I.lean]); _m.v.set(0, 0.74, 0).applyEuler(C.rotation); C.position.set(-_m.v.x, 0.74 - _m.v.y, -_m.v.z);
      _m.q.setFromEuler(r.rotation); _m.R[i].compose(r.position, _m.q, r.scale); _m.q.setFromEuler(C.rotation); _m.C[i].compose(C.position, _m.q, _m.um); _m.inv.copy(_m.C[i]).invert(); _m.C[i].premultiply(_m.R[i]);   // C[i]: do corpo para o mundo
      const cp = v[I.cp], j = [0, 0]; for (const s of [0, 1]) { const o = I.fE + s * 3; let h = v[o + 1]; for (let n = 0; n < 3; n++) { _m.v.set(v[o], h + 0.012 - v[I.y] * (1 - cp), v[o + 2]).applyMatrix4(_m.inv); j[s] = perna(m, s ? 1 : -1, _m.v.x, _m.v.y, _m.v.z); if (cp > 0.02 || n === 2) break; const a = (s ? m.pernaD : m.pernaE).rotation.z + j[s] - v[I.lean], q = (a < 0 ? -0.19 : 0.12) * sin(a) + 0.02 * (1 - cos(a)); if (h >= q) break; h = q; } }   // com a canela inclinada, a ponta do pé (ou o calcanhar) desce: o alvo sobe o que falta
      usarJoelhos(m, j[0] || -0.001, j[1] || -0.001);
      usarCabeca(m, v[I.cab] || 0.001); m.cabeca.rotation.y = -v[I.vira]; m.cabeca.rotation.x = v[I.inc];
      for (const p of [m.pernaE, m.pernaD]) { const s = p === m.pernaE ? 0 : 1, rx = p.rotation.x, rz = p.rotation.z, k = j[s], z0 = s ? 0.13 : -0.13, no = (px, py) => _m.v.set(px * cos(rz) - py * cos(rx) * sin(rz), 0.74 + px * sin(rz) + py * cos(rx) * cos(rz), z0 + py * sin(rx)).applyMatrix4(_m.C[i]);
        _m.w.copy(no(0, -0.04)); const jo = no(0, -0.28); seg(i, 0, _m.w, jo); _m.w.copy(jo); seg(i, 0, _m.w, no(0.4 * sin(k), -0.28 - 0.4 * cos(k))); }   // coxa e canela no mundo: os braços dos outros desviam delas
      if (!(v[I.pk] > 0.05) && v[I.alt] < 0.5 && (v[I.cp] > 0.02 || v[I.y] < -0.2 || v[I.pit] || v[I.rol])) foraDoChao(i, m, v, base.y);
      POSE[i][0] = cos(v[I.cab]); POSE[i][1] = sin(v[I.cab]); POSE[i][2] = cos(v[I.vira]); POSE[i][3] = sin(v[I.vira]); IC[i].copy(_m.C[i]).invert();
      if (m.sombra) m.sombra.visible = v[I.alt] < 0.9 && abs(v[I.pit]) < 0.5 && abs(sin(v[I.rol] / 2)) < 0.3;
    }
    // 2) as mãos (depois de todos os corpos: a mão de um pode ir ao ombro do outro)
    erros.length = 0;
    for (let i = 0; i < c.n; i++) {
      const m = corpos[i].m, v = V[i]; _m.C[i].decompose(_m.v, _m.q, _m.w); _m.inv.copy(_m.C[i]).invert(); const cp = v[I.cp];
      for (const s of [0, 1]) {
        const o = I.mE + s * 3, po = I.pE + s * 3, lado = s ? 1 : -1, b = s ? m.bracoD : m.bracoE;
        _m.v.set(v[o], v[o + 1] - v[I.y] * (1 - cp), v[o + 2]).applyMatrix4(_m.R[i]).applyMatrix4(_m.inv); const mc = v[I.mc]; alvoP[0] = mix(_m.v.x, v[o], mc); alvoP[1] = mix(_m.v.y, v[o + 1], mc); alvoP[2] = mix(_m.v.z, v[o + 2], mc); let preso = 0;   // mc = 1: a mão acompanha o tronco (mão no rosto, no peito) em vez do chão
        if (c.liga) for (const l of c.liga) {
          if (l.i !== i || (l.m === 'D') !== !!s || t < l.t0 || t > l.t1) continue; const f = l.f || 0.18, k = Math.min(suave((t - l.t0) / f), suave((l.t1 - t) / f)); if (k <= 0) continue;
          const p = typeof l.p === 'function' ? l.p(t) : l.p;
          if (l.j != null) _m.w.set(p[0], p[1], p[2]).applyMatrix4(l.r ? _m.R[l.j] : _m.C[l.j]); else _m.w.set(base.x + (p[0] * ca - p[2] * sa) * es, base.y + p[1] * es, base.z + (p[0] * sa + p[2] * ca) * es);
          _m.w.applyMatrix4(_m.inv);
          if (l.palma) { const dx = _m.w.x, dy = _m.w.y - 1.27, dz = _m.w.z - lado * 0.39, dl = Math.hypot(dx, dy, dz) || 1, q = l.palma / dl; _m.w.x -= dx * q; _m.w.y -= dy * q; _m.w.z -= dz * q; }   // a palma encosta na palma: cada um para um pouco antes
          alvoP[0] = mix(alvoP[0], _m.w.x, k); alvoP[1] = mix(alvoP[1], _m.w.y, k); alvoP[2] = mix(alvoP[2], _m.w.z, k); preso = Math.max(preso, k);
        }
        const p0 = v[po], p1 = v[po + 1], p2 = v[po + 2]; _m.v.set(alvoP[0], alvoP[1], alvoP[2]).applyMatrix4(_m.C[i]); if (_m.v.y < base.y + 0.075 * es) { _m.v.y = base.y + 0.075 * es; _m.v.applyMatrix4(_m.inv); alvoP[0] = _m.v.x; alvoP[1] = _m.v.y; alvoP[2] = _m.v.z; }   // a mão para na grama
        const fora0 = Math.hypot(alvoP[0], alvoP[1] - 1.27, alvoP[2] - lado * 0.39) - 0.564; desviar(c, i, s, es, p0, p1, p2, preso); bracoLimpo(lado, lado * 0.39, alvoP[0], alvoP[1], alvoP[2], p0, p1, p2, v[I.cab], v[I.vira]); const dz = 0.09 * abs(sin(IK[1])); bracoLimpo(lado, lado * (0.39 - dz), alvoP[0], alvoP[1], alvoP[2], p0, p1, p2, v[I.cab], v[I.vira]);   // o ombro entra um pouco quando o braço abre (senão aparece um vão)
        _m.v.set(q3[0], q3[1], q3[2]).applyMatrix4(_m.C[i]); if (_m.v.y < base.y + 0.07 * es) { _m.v.y = base.y + 0.085 * es; _m.v.applyMatrix4(_m.inv); q3[0] = _m.v.x; q3[1] = _m.v.y; q3[2] = _m.v.z; braco(lado * (0.39 - dz), q3[0], q3[1], q3[2], p0, p1, p2); }   // o desvio não pode afundar a mão na grama
        b.position.z = lado * (0.39 - dz); b.rotation.set(IK[1], 0, IK[0]); usarCotovelo(b, IK[2] || 0.001, IK[3] || 0.001);
        { const sz = lado * (0.39 - dz), x1 = 0.3 * cos(IK[1]) * sin(IK[0]), y1 = 1.27 - 0.3 * cos(IK[1]) * cos(IK[0]), z1 = sz - 0.3 * sin(IK[1]); _m.w.set(0, 1.24, sz).applyMatrix4(_m.C[i]); _m.v.set(x1, y1, z1).applyMatrix4(_m.C[i]); seg(i, 1, _m.w, _m.v); _m.w.copy(_m.v); const l = Math.max(1, Math.hypot(q3[0] - x1, q3[1] - y1, q3[2] - z1) / 0.27); _m.v.set(x1 + (q3[0] - x1) / l, y1 + (q3[1] - y1) / l, z1 + (q3[2] - z1) / l).applyMatrix4(_m.C[i]); seg(i, 2, _m.w, _m.v); }
        if (medir && preso > 0.98 && fora0 > 0.05) erros.push([i, s ? 'D' : 'E', +fora0.toFixed(3)]);
      }
    }
    return V;
  }
  // a passada de quem anda: o pé de apoio fica no lugar e o outro passa por cima; os braços acompanham quando estão soltos
  const _a = new Float64Array(N), _b = new Float64Array(N);
  function passada(c, i, t, v) {
    if (v[I.passo] <= 0) return; canais(c, i, Math.max(0, t - 0.03), _a); canais(c, i, Math.min(c.dur, t + 0.03), _b); const vx = (_b[0] - _a[0]) / 0.06, vz = (_b[1] - _a[1]) / 0.06, vel = Math.hypot(vx, vz), g = suave((vel - 0.15) / 0.55) * v[I.passo]; if (g <= 0.001) return;
    const F = c._fase[i], q = t / DT, k = Math.min(c._n - 2, Math.floor(q)), fase = mix(F[k], F[k + 1], q - k); andar(v, fase, vel, vx / vel, vz / vel, g);
  }
  function andar(v, fase, vel, ux, uz, g) {
    const ca = cos(v[I.ang]), sa = sin(v[I.ang]), uf = ux * ca + uz * sa, us = -ux * sa + uz * ca, A = Math.min(0.33, (0.95 + 0.2 * vel) / 4), h = Math.min(0.26, 0.07 + vel * 0.045), corre = lim((vel - 1.8) / 2.4, 0, 1);
    v[I.y] += (-0.035 - 0.03 * corre + abs(sin(fase)) * (0.02 + 0.05 * corre)) * g; v[I.lean] += (0.03 + 0.13 * corre) * uf * g;
    for (const s of [0, 1]) {
      const f = fase + (s ? PI : 0), o = I.fE + s * 3, sobe = Math.max(0, -sin(f)) * h, av = cos(f) * A; v[o] = mix(v[o], av * uf - (sobe > 0 ? 0.1 * corre * sobe / h * uf : 0), g); v[o + 1] = mix(v[o + 1], sobe, g); v[o + 2] = mix(v[o + 2], (s ? 0.13 : -0.13) + av * us * 0.8, g);
      const bk = v[I.bal] * g, m = I.mE + s * 3, ba = -cos(f); if (bk > 0.001) { v[m] = mix(v[m], 0.1 + 0.1 * corre + ba * (0.12 + 0.13 * corre), bk); v[m + 1] = mix(v[m + 1], 0.8 + 0.19 * corre + ba * 0.09 * corre, bk); v[m + 2] = mix(v[m + 2], (s ? 1 : -1) * 0.42, bk); }
    }
  }
  // a entrada e a saída da coreografia: a pose que o jogo tinha e a da coreografia se misturam em 0,28 s (nada de estalo)
  const pecas = (m) => [m.raiz, m.corpo, m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.pernaE.joelho, m.pernaD.joelho, m.bracoE.cotovelo, m.bracoD.cotovelo, m.cabeca], FOTO = []; const _q2 = typeof THREE !== 'undefined' ? new THREE.Quaternion() : null;
  function fotografar(corpos) { corpos.forEach((c, i) => { const P = pecas(c.m); for (let j = 0; j < P.length; j++) { const f = FOTO[i * 11 + j] || (FOTO[i * 11 + j] = { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: 1 }); f.p.copy(P[j].position); f.q.setFromEuler(P[j].rotation); f.s = P[j].scale.y; } }); }
  function misturar(corpos, k) { corpos.forEach((c, i) => { const P = pecas(c.m); for (let j = 0; j < P.length; j++) { const f = FOTO[i * 11 + j], o = P[j]; o.position.lerpVectors(f.p, o.position, k); _q2.copy(f.q); _m.q.setFromEuler(o.rotation); _q2.slerp(_m.q, k); o.quaternion.copy(_q2); if (j === 0) o.scale.setScalar(mix(f.s, o.scale.y, k)); } }); }
  function limpar(m, y) {                                                 // devolve o boneco ao jeito de sempre
    if (!m) return; const r = m.raiz, C = m.corpo; r.rotation.order = 'YXZ'; r.rotation.x = 0; r.rotation.z = 0; r.position.y = y || 0; C.rotation.order = 'XYZ'; C.rotation.set(0, 0, 0); C.position.set(0, 0, 0);
    for (const [b, z] of [[m.bracoE, -0.39], [m.bracoD, 0.39]]) { b.position.z = z; b.rotation.set(0, 0, 0); usarCotovelo(b, 0, 0); } m.pernaE.rotation.set(0, 0, 0); m.pernaD.rotation.set(0, 0, 0); usarJoelhos(m, 0, 0);
    m.cabeca.rotation.x = 0; m.cabeca.rotation.y = 0; usarCabeca(m, 0); if (m.sombra) m.sombra.visible = true;
  }

  // ================================================================== NA PARTIDA
  //   G.celebG = { c, k, P (quem faz; o primeiro é quem usou), fase 'junta' ou 'faz', t, base, ... }. A turma fica com scripted (a IA e a física
  //   largam) e corre até a marca; quando todos chegam (ou em 2,6 s), começa. Quem está longe entra por último, já na corrida.
  const lista = () => window.ComemoraPassos || {};
  const GRUPO = { get lista() { return lista(); }, pega: (k) => lista()[k] || null };
  const livre = (p) => p && !p.out && !p.semCamisa;
  function turma(c, lider) {                                              // os mais perto primeiro; o goleiro só entra se faltar gente
    const T = TEAMS[lider.team].filter((p) => p !== lider && livre(p)), d = (p) => Math.hypot(p.x - lider.x, p.z - lider.z) + (p.role === 'GK' ? 60 : 0); T.sort((a, b) => d(a) - d(b)); return T.length < c.n - 1 ? null : T.slice(0, c.n - 1);
  }
  const daPara = (c, lider) => !!turma(c, lider);
  function lugar(c, x, z) {                                               // o melhor lugar perto de quem chamou: dentro do campo, longe do gol e de quem não está na festa
    const R = c.raio || 2.6, mx = Math.max(2, HALF_L - R - 0.6), mz = Math.max(1.5, HALF_W - R * 0.72), foraDo = (qx, qz) => (abs(qx) > HALF_L - R - 1 && abs(qz) < GOAL_HALF + 0.5 ? 1 : 0); let melhor = null, nota = 1e9;
    const outros = players.filter((p) => !p.out && p.team !== (G.celebG ? G.celebG.P[0].team : -1)).map((p) => [p.x, p.z]);
    try { for (const o of officials) outros.push([o.x, o.z]); } catch (e) { /* sem juiz */ }
    for (let r = 0; r <= 12; r += 2) for (let a = 0; a < (r ? 10 : 1); a++) { const qx = lim(x + cos(a * 0.628) * r, -mx, mx), qz = lim(z + sin(a * 0.628) * r, -mz, mz); let s = Math.hypot(qx - x, qz - z) * 0.5 + foraDo(qx, qz) * 9; for (const [ox, oz] of outros) { const d = Math.hypot(ox - qx, oz - qz); if (d < R + 0.7) s += (R + 0.7 - d) * 5; } if (s < nota) { nota = s; melhor = { x: qx, z: qz }; } }
    return melhor;
  }
  function iniciar(k, lider, doJogador) {
    const c = GRUPO.pega(k); if (!c || G.celebG) return null; const T = turma(c, lider); if (!T) return null; preparar(c);
    const P = [lider].concat(T), A = G.celebG = { k, c, P, t: 0, fase: 'junta', tj: 0, doJogador: !!doJogador, base: null, sons: 0 };
    const o = lugar(c, lider.x, lider.z), ang = Math.atan2(-o.z, -o.x * 0.35 || 0.01);   // de frente para o meio do campo: a câmera fica lá dentro e a torcida aparece atrás
    A.base = { x: o.x, y: 0, z: o.z, ang, esc: 1 };
    for (const p of P) { clearFlags(p); p.celeb = null; p.lamento = null; p.gkFesta = false; p.scripted = true; p.coreo = true; p.vx = p.vz = 0; if (p.mesh) p._esc0 = p.mesh.raiz.scale.y || 1; }
    A.marca = P.map((p, i) => { canais(c, i, 0, _a); const ca = cos(ang), sa = sin(ang); return { x: o.x + _a[0] * ca - _a[1] * sa, z: o.z + _a[0] * sa + _a[1] * ca, ang: ang + _a[I.ang] }; });
    // quem chegou antes pega a marca mais perto dele (menos o líder, que é sempre o primeiro)
    for (let i = 1; i < P.length; i++) { let b = i; for (let j = i + 1; j < P.length; j++) if (Math.hypot(P[j].x - A.marca[i].x, P[j].z - A.marca[i].z) < Math.hypot(P[b].x - A.marca[i].x, P[b].z - A.marca[i].z)) b = j; if (b !== i) { const q = P[i]; P[i] = P[b]; P[b] = q; } }
    A.corpos = P.map((p) => ({ m: p.mesh })); A.esc = A.corpos.map((q) => q.m.raiz.scale.y || 1); A.base.esc = Math.min(...A.esc); return A;
  }
  const ULT = [];
  function sortear(lider) {                                               // a do gol da IA: uma que caiba em quem está por perto (sem o goleiro), sem repetir as últimas
    const n = 1 + TEAMS[lider.team].filter((p) => p !== lider && livre(p) && p.role !== 'GK' && Math.hypot(p.x - lider.x, p.z - lider.z) < 26).length, L = Object.keys(lista()).filter((k) => lista()[k].n <= n), N2 = L.filter((k) => !ULT.includes(k)), Q = N2.length ? N2 : L; if (!Q.length) return null;
    const k = Q[Math.floor(Math.random() * Q.length)]; ULT.push(k); if (ULT.length > 12) ULT.shift(); return k;
  }
  // onde fica quem não está na coreografia. Atrás da câmera: parado onde está. Na frente dela: sai de lado, correndo. O resto do time assiste de trás, em arco.
  //   Devolve null para o adversário que não está atrapalhando (ele segue lamentando).
  function fora(p) {
    const A = G.celebG, B = A.base, q = camera(), cx = q.px - B.x, cz = q.pz - B.z, cl = Math.hypot(cx, cz) || 1, ux = cx / cl, uz = cz / cl, dx = p.x - B.x, dz = p.z - B.z, f = dx * ux + dz * uz, l = -dx * uz + dz * ux, R = A.c.raio || 2.6, meu = p.team === A.P[0].team;
    const no = (f1, l1) => ({ x: lim(B.x + ux * f1 - uz * l1, -BOARD_X + 0.8, BOARD_X - 0.8), z: lim(B.z + uz * f1 + ux * l1, -BOARD_ZN + 0.8, BOARD_Z - 0.8) });
    if (f > cl + 1.6) return { x: p.x, z: p.z }; if (f > cl * 0.62 && abs(l) < 3) return no(cl + 2.6, l || 0.3); const lado = l < 0 ? -1 : 1, quer = Math.max(R + 1.2, (cl - f) * 1.15 + 1.7);
    if (f > -0.6 && abs(l) < quer) return no(f - 0.6, lado * (quer + 1));
    if (!meu) return f < -R - 0.4 || abs(l) > R + 0.6 ? null : no(-R - 1.2, l);
    if (!A.vagas) { A.vagas = new Map(); const n = [0, 0]; for (const o of TEAMS[p.team].filter((o) => !o.out && !A.P.includes(o)).sort((a, b) => Math.hypot(a.x - B.x, a.z - B.z) - Math.hypot(b.x - B.x, b.z - B.z))) { const s = -(o.x - B.x) * uz + (o.z - B.z) * ux < 0 ? 0 : 1; A.vagas.set(o, [s ? 1 : -1, n[s]++]); } }
    const v = A.vagas.get(p) || [lado, 0], a = 0.22 + (v[1] % 4) * 0.36, r = R + 1.5 + Math.floor(v[1] / 4) * 1.2; return no(-cos(a) * r, v[0] * sin(a) * r);
  }
  function abrirRoda(dt) {                                                // quem está de pé no meio do lugar da coreografia sai de lado (adversário, juiz)
    const A = G.celebG, B = A.base, R = (A.c.raio || 2.6) * 0.92 + 0.5; const sai = (o) => { const dx = o.x - B.x, dz = o.z - B.z, d = Math.hypot(dx, dz); if (d < R) { const k = Math.min(R - d, 3.4 * dt) / (d || 1); o.x += (dx || 0.01) * k; o.z += dz * k; } };
    for (const p of players) if (!p.out && p.lamento === 'cintura' && Math.hypot(p.x - B.x, p.z - B.z) < 12) p.lamento = null;   // quem lamenta em pé por perto sai andando
    for (const p of players) if (!p.out && !p.coreo && p.x < 900 && !(p.lamento === 'sentado' || p.lamento === 'deitado')) sai(p); try { for (const o of officials) sai(o); } catch (e) { /* sem juiz */ }
  }
  let elF = null; function flash() { const r = document.getElementById('raizJogo') || document.body; if (!elF) { elF = document.createElement('div'); elF.style.cssText = 'position:absolute;inset:0;background:#fff;pointer-events:none;opacity:0;z-index:5'; } if (elF.parentNode !== r) r.appendChild(elF); elF.style.transition = 'none'; elF.style.opacity = '0.6'; void elF.offsetWidth; elF.style.transition = 'opacity .35s'; elF.style.opacity = '0'; }   // a foto (na selfie e na foto oficial)
  const VEL = 8.2;
  function atualizar(dt) {
    const A = G.celebG; if (!A) return; const c = A.c;
    if (A.P.some((p) => p.out)) { acabar(); return; }                       // alguém foi expulso no meio (o segundo amarelo da festa)
    abrirRoda(dt);
    if (A.fase === 'junta') {
      A.tj += dt; let falta = 0;
      A.P.forEach((p, i) => { const M = A.marca[i], dx = M.x - p.x, dz = M.z - p.z, d = Math.hypot(dx, dz), v = Math.min(VEL * (d > 14 ? 1.5 : 1), d * 5 + 0.6), anda = Math.min(d, v * dt); let ux = d > 0.001 ? dx / d : 0, uz = d > 0.001 ? dz / d : 0;
        for (const q of A.P) if (q !== p && d > 0.5) { const qx = p.x - q.x, qz = p.z - q.z, r = Math.hypot(qx, qz); if (r < 1 && r > 0.01) { ux += qx / r * (1 - r) * 0.9; uz += qz / r * (1 - r) * 0.9; } }   // na corrida, um desvia do outro
        p.x += ux * anda; p.z += uz * anda; p.vx = d > 0.03 ? ux * v : 0; p.vz = d > 0.03 ? uz * v : 0; p.anim += (d > 0.03 ? v : 0) * 2.6 * dt; p.angle = turnToward(p.angle, d > 0.7 ? Math.atan2(uz, ux) : M.ang, 11 * dt); if (d > 0.04 || abs(sin((p.angle - M.ang) / 2)) > 0.05) falta++; });
      if (!falta || A.tj > 4.2) { A.fase = 'faz'; A.t = 0; { const b = document.getElementById('banner'); if (b) b.className = ''; try { Epico.limpar(); } catch (e) { /* sem aviso */ } }   // o GOL grande sai da frente
        for (const p of A.P) { p.vx = p.vz = 0; } A.entra = 0; }
      return;
    }
    A.t += dt; const g = c.golpes; while (g && A.sons < g.length && A.t >= g[A.sons]) { A.sons++; try { crowd.agitar(A.P[0].team, 0.8); Som.palmas(0.45, 0.9); } catch (e) { /* sem som */ } }
    if (c.flash) for (const f of c.flash) if (A.t >= f && A.t - dt < f) flash();
    if (A.t >= c.dur) { acabar(); return; }
    const ca = cos(A.base.ang), sa = sin(A.base.ang); A.P.forEach((p, i) => { canais(c, i, A.t, _a); if (c.pai && c.pai[i] != null && _a[I.pk] > 0.5) { canais(c, c.pai[i], A.t, _a); } p.x = A.base.x + _a[0] * ca - _a[1] * sa; p.z = A.base.z + _a[0] * sa + _a[1] * ca; p.angle = A.base.ang + _a[I.ang]; p.vx = p.vz = 0; });
  }
  function acabar() {                                                     // o fim (ou o PULAR): cada um volta a ser da IA, em pé, onde está
    const A = G.celebG; if (!A) return; G.celebG = null;
    A.P.forEach((p, i) => { p.coreo = false; p.scripted = false; p.vx = p.vz = 0; p.celebFeita = true; if (p.mesh) { limpar(p.mesh, 0); p.mesh.raiz.scale.setScalar(A.esc[i]); } });
    if (A.doJogador && G.celebAuto && G.celebAuto.tipo === 'grupo') { G.celebAuto = null; G.celebGFeita = true; G.celebT = Math.min(G.celebT, 0.5); }   // vem o replay
    for (let i = 0; i < A.P.length; i++) for (let j = i + 1; j < A.P.length; j++) { const a = A.P[i], b = A.P[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d < 0.75) { const k = d > 0.01 ? (0.75 - d) / 2 / d : 0; a.x -= (dx || 0.3) * k; a.z -= dz * k; b.x += (dx || 0.3) * k; b.z += dz * k; } }
  }
  function desenhar() {                                                   // no fim do syncMeshes, por cima de tudo
    const A = G.celebG; if (!A || A.fase !== 'faz') return; const k = Math.min(suave(A.t / 0.28), suave((A.c.dur - A.t) / 0.28)); if (k < 1) fotografar(A.corpos);
    quadro(A.c, A.t, A.corpos, A.base); if (k < 1) misturar(A.corpos, k); for (const q of A.corpos) if (q.m.etiqueta) q.m.etiqueta.visible = false;
  }
  function camera() {
    const A = G.celebG, c = A.c, B = A.base, t = A.fase === 'faz' ? A.t : 0; let q = c.cam ? c.cam(t) : null; const d0 = [0, 0, 4.7, 5.5, 6.2, 7][c.n];
    q = Object.assign({ a: 0.42 * cos(t * PI / c.dur), d: d0, h: 1.75, y: 1.02, x: 0, z: 0 }, q || {}); q.d *= 0.8; if (A.fase === 'junta') { q.d += 2.2 - Math.min(2.2, A.tj * 0.9); q.h = Math.max(q.h, 3); }   // mais alta enquanto eles chegam: ninguém passa com a cabeça na lente
   
    const ca = cos(B.ang), sa = sin(B.ang), tx = B.x + q.x * ca - q.z * sa, tz = B.z + q.x * sa + q.z * ca, an = B.ang + q.a;
    return { px: lim(tx + cos(an) * q.d, -BOARD_X + 0.5, BOARD_X - 0.5), py: q.h, pz: lim(tz + sin(an) * q.d, -BOARD_ZN + 0.5, BOARD_Z - 0.5), tx, ty: q.y, tz };
  }

  // ================================================================== O DESENHO DO CATÁLOGO: o momento c.icone, com um bonequinho por pessoa (pixel art, sem usar a placa de vídeo)
  const CORES = ['#f26a1e', '#3f7fd8', '#e3b52c', '#8a55c8', '#3aa86a'];
  function medida(c, ang) {                                               // o espaço que ela ocupa no chão (para caber no gramado da loja): meia largura e meia profundidade, com o centro
    preparar(c); const ca = cos(ang), sa = sin(ang), v = new Float64Array(N); let a0 = 9, a1 = -9, b0 = 9, b1 = -9; for (let t = 0; t <= c.dur; t += 0.1) for (let i = 0; i < c.n; i++) { canais(c, i, t, v); if (v[I.pk] > 0.5) continue; const r = v[I.cp] > 0.5 ? 0.9 : 0.4, x = v[I.x] * ca - v[I.z] * sa, z = v[I.x] * sa + v[I.z] * ca; a0 = Math.min(a0, x - r); a1 = Math.max(a1, x + r); b0 = Math.min(b0, z - r); b1 = Math.max(b1, z + r); }
    return { x: (a0 + a1) / 2, z: (b0 + b1) / 2, lx: a1 - a0, lz: b1 - b0 };
  }
  function icone(c) {
    preparar(c); const cv = document.createElement('canvas'); cv.width = 40; cv.height = 48; const g = cv.getContext('2d'), P = []; g.fillStyle = '#2a2140'; g.fillRect(0, 0, 40, 48); g.fillStyle = '#3f9a52'; g.fillRect(0, 41, 40, 7); g.fillStyle = '#f2c230'; g.fillRect(0, 0, 40, 1); g.fillRect(0, 47, 40, 1); g.fillRect(0, 0, 1, 48); g.fillRect(39, 0, 1, 48);
    const t = c.icone == null ? c.dur * 0.6 : c.icone; for (let i = 0; i < c.n; i++) { const v = new Float64Array(N); canais(c, i, t, v); P.push(v); }
    for (const i of c._ordem) { const v = P[i], p = c.pai && c.pai[i]; if (p != null && v[I.pk] > 0.5) { const w = P[p], cw = cos(w[I.ang]), sw = sin(w[I.ang]); v[I.x] = w[I.x] + v[I.ax] * cw - v[I.az] * sw; v[I.z] = w[I.z] + v[I.ax] * sw + v[I.az] * cw; v[I.alt] = w[I.alt] + w[I.y] + v[I.ay]; v[I.ang] = w[I.ang] + v[I.aa]; } }
    let z0 = 1e9, z1 = -1e9, h = 0; for (const v of P) { const l = v[I.z] + v[I.x] * 0.28; z0 = Math.min(z0, l - 0.5); z1 = Math.max(z1, l + 0.5); h = Math.max(h, v[I.alt] + v[I.y] + 1.95); } const E = Math.min(34 / (z1 - z0), 36 / Math.max(1.9, h)), cx = (z0 + z1) / 2;
    P.map((v, i) => [v, i]).sort((a, b) => a[0][I.x] - b[0][I.x]).forEach(([v, i]) => {
      const cA = cos(v[I.ang]), sA = sin(v[I.ang]), cb = cos(v[I.pit]), sb = sin(v[I.pit]), cr = cos(v[I.rol]), sr = sin(v[I.rol]);
      const tela = (f, a, l, q) => { const incl = q ? -v[I.lean] : 0, fx = q ? f * cos(incl) - (a - 0.74) * sin(incl) : f, ay = q ? f * sin(incl) + (a - 0.74) * cos(incl) : a - 0.74, x1 = fx * cb - ay * sb, y1 = fx * sb + ay * cb, y2 = y1 * cr - l * sr, l2 = y1 * sr + l * cr, wx = v[I.x] + x1 * cA - l2 * sA, wz = v[I.z] + x1 * sA + l2 * cA; return [20 + (wz + wx * 0.28 - cx) * E, 43 - (y2 + 0.74 + v[I.alt] + v[I.y]) * E + wx * E * 0.12]; };
      const li = (a, b, cor, w) => { g.strokeStyle = cor; g.lineWidth = w; g.lineCap = 'square'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }, gr = Math.max(1.4, E * 0.17), cp = v[I.cp], dy = v[I.y] * (1 - cp);
      for (const s of [0, 1]) { const o = I.fE + s * 3; li(tela(0, 0.74, s ? 0.13 : -0.13), tela(v[o], v[o + 1] - dy, v[o + 2]), '#f4f4ec', gr); } li(tela(0, 0.8, 0, 1), tela(0, 1.25, 0, 1), CORES[i], gr * 2.4);
      for (const s of [0, 1]) { const o = I.mE + s * 3; li(tela(0, 1.24, s ? 0.3 : -0.3, 1), tela(v[o], v[o + 1] - dy, v[o + 2]), '#e8b48a', gr); }
      const H = tela(0.02, 1.62, 0, 1), q = Math.max(3, Math.round(E * 0.5)); g.fillStyle = '#e8b48a'; g.fillRect(Math.round(H[0] - q / 2), Math.round(H[1] - q / 2), q, q); g.fillStyle = '#2a1a10'; g.fillRect(Math.round(H[0] - q / 2), Math.round(H[1] - q / 2) - 1, q, Math.max(1, Math.round(q / 3)));
    });
    g.fillStyle = '#f2c230'; for (let i = 0; i < c.n; i++) { g.fillRect(3 + i * 5, 3, 2, 2); g.fillRect(2 + i * 5, 5, 4, 3); }   // quantas pessoas
    return cv;
  }

  // ================================================================== O TESTE: as caixas de cada parte do corpo, uma pessoa contra a outra (e a mão e o braço contra o próprio corpo)
  const CX = { cabeca: [0.24, 0.26, 0.26], tronco: [0.155, 0.32, 0.28], braco: [0.085, 0.13, 0.08], ante: [0.075, 0.17, 0.075], coxa: [0.095, 0.13, 0.095], canela: [0.105, 0.19, 0.105] };
  function caixas(m) {
    m.raiz.updateMatrixWorld(true); const L = [], poe = (nome, o, h, x, y, z) => { const e = o.matrixWorld.elements, s = Math.hypot(e[0], e[1], e[2]); L.push({ nome, h, s, c: new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld), u: [0, 4, 8].map((q) => new THREE.Vector3(e[q], e[q + 1], e[q + 2]).normalize()) }); };
    poe('cabeca', m.cabeca, CX.cabeca, -0.02, 0.26, 0); poe('tronco', m.corpo, CX.tronco, 0, 1.0, 0);
    for (const [q, b] of [['E', m.bracoE], ['D', m.bracoD]]) { poe('braco' + q, b, CX.braco, 0, -0.15, 0); poe('ante' + q, b.cotovelo, CX.ante, 0, -0.18, 0); } for (const [q, p] of [['E', m.pernaE], ['D', m.pernaD]]) { poe('coxa' + q, p, CX.coxa, 0, -0.15, 0); poe('canela' + q, p.joelho, CX.canela, 0.01, -0.24, 0); } return L;
  }
  const _d = typeof THREE !== 'undefined' ? new THREE.Vector3() : null, _x = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
  function entra(A, B) {                                                  // quanto uma caixa entra na outra (eixos separadores); 0 = não encosta
    _d.subVectors(B.c, A.c); let m = 9; const eixo = (e) => { const l = e.length(); if (l < 1e-4) return true; let a = 0, b = 0; for (let k = 0; k < 3; k++) { a += A.h[k] * A.s * abs(A.u[k].dot(e)); b += B.h[k] * B.s * abs(B.u[k].dot(e)); } const q = (a + b - abs(_d.dot(e))) / l; if (q <= 0) return false; if (q < m) m = q; return true; };
    for (const e of A.u) if (!eixo(e)) return 0; for (const e of B.u) if (!eixo(e)) return 0; for (const a of A.u) for (const b of B.u) if (!eixo(_x.crossVectors(a, b))) return 0; return m;
  }
  function colisoes(c, passo, corpos, base, tol) {                        // devolve { 'i.parte x j.parte': [pior entrada em cm, quando, por quantos segundos] }
    const R = {}, chao = {}; medir = true; const mede = (k, v, t) => { const q = R[k] || (R[k] = [0, 0, 0]); q[2] = +(q[2] + passo).toFixed(2); if (v > q[0]) { q[0] = +v.toFixed(1); q[1] = +t.toFixed(2); } };
    for (let t = 0; t <= c.dur; t += passo) {
      quadro(c, t, corpos, base); const L = corpos.map((q) => caixas(q.m)); for (const [i, s, f] of erros) mede('mão ' + i + s + ' não alcança', f * 100, t);
      for (let i = 0; i < c.n; i++) {
        for (let j = i + 1; j < c.n; j++) for (const a of L[i]) for (const b of L[j]) { const v = entra(a, b) * 100; if (v > tol) mede(i + '.' + a.nome + ' x ' + j + '.' + b.nome, v, t); }
        const pega = (n) => L[i].find((q) => q.nome === n); for (const s of ['E', 'D']) for (const n of ['cabeca', 'tronco']) { const v = entra(pega('ante' + s), pega(n)) * 100; if (v > tol + 1) mede(i + ' o próprio antebraço ' + s + ' x ' + n, v, t); }
        let y = 9; for (const q of L[i]) { const e = q.h[0] * abs(q.u[0].y) + q.h[1] * abs(q.u[1].y) + q.h[2] * abs(q.u[2].y); y = Math.min(y, q.c.y - e * q.s); } const w = chao[i] || (chao[i] = [9, 0, -9, 0]); if (y < w[0]) { w[0] = +y.toFixed(3); w[1] = +t.toFixed(2); } if (y > w[2]) { w[2] = +y.toFixed(3); w[3] = +t.toFixed(2); }
      }
    } medir = false; return { R, chao };
  }
  window.ComemoraGrupo = { pega: GRUPO.pega, get lista() { return lista(); }, chaves: () => Object.keys(lista()), quadro, limpar, daPara, sortear, fora, flash, medida, iniciar, atualizar, acabar, desenhar, camera, icone, _colisoes: colisoes, _I: I, _caixas: caixas };
  if (window.FutebolJS) window.FutebolJS.registrarFase({ id: 'comemoraGrupo', nome: 'Comemorações em grupo (o motor)', nucleoMinimo: '8.19.0', iniciar: async () => {} });
})();
