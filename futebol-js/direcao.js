/* =====================================================================
   FUTEBOL JS · direcao.js · (8.2.3) A DIREÇÃO DAS CENAS DE CORAÇÃO (arquivo SEPARADO, usado por todos os personagens)
   ---------------------------------------------------------------------
   Pedido do Herick: as cenas com corações tinham câmera parada, rosto atrás da caixa de fala, gente de costas e corpos duros. Em vez de
   consertar uma a uma, este arquivo é o DIRETOR de todas (cadu, julia, valdemar, toninho, joao, carla, rosa, vizinho, namoro e os
   encontros deles), e cada cena só diz o que é especial:
     · A CÂMERA: a cada troca de fala escolhe o plano (quem fala de perto, os dois, o grupo). Testa vários lugares em volta e fica com o
       que mostra melhor os ROSTOS, sem parede, árvore, móvel nem outra pessoa na frente, e sem trocar de lado (quem está à esquerda
       continua à esquerda). O plano anda bem devagar, nunca fica parado.
     · O ROSTO ACIMA DA CAIXA: com a fala na tela o enquadramento desce e a cabeça fica no terço de cima; com as opções (a caixa é
       maior) desce mais. Sem caixa, volta ao centro. Tudo suave.
     · O CORPO: quem fala gesticula conforme a frase (pergunta abre os braços, "..." coça a nuca ou olha para o chão, exclamação
       levanta os punhos, o resto explica, põe a mão no peito, conta nos dedos). Quem ouve vira a cabeça para quem fala e concorda.
     · O ABRAÇO e o APERTO: os dois se aproximam andando, abraçam, balançam e dão tapinhas nas costas; a câmera gira em volta.
   Uma cena manda no plano quando quer: api.camCena({ px, py, pz, tx, ty, tz }) corta para aquele quadro e o diretor o respeita na
     primeira fala. Extras do objeto: linhas: n (respeita n falas), fixo: true (até o próximo camCena), ny: n (sobe o assunto no quadro),
     para: { px, ... }, ms: n (travelling: vai de um quadro ao outro).
   O cidade.js chama: criar(api) · abrir(id) / fechar() (no comecar() e terminar() de cada módulo) · cam(c) (dentro do camCena) ·
     antesDaFala(quem, texto) (dentro do fala()) · corpo(A, m, dt) (dentro do poseAtor).
   Os módulos usam: S().dir.abraco(A, B, o) · aperto(A, B) · plano(tipo, A, B, o) · seguir(A, o) · atuar(A, gesto, ms) · olhar(A, alvo).
   (8.6.0) No plano de perto, achar() tira pontos do lugar em que uma cabeça tapa mais de 11% do quadro e do rosto de costas, e testa uma
     distância a mais: vale para as cenas de todos os personagens.
   DESEMPENHO: os raios que procuram parede só rodam no corte (uns poucos por troca de plano), nada disso roda fora das cenas.
   ===================================================================== */
(function () {
  'use strict';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, suave = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const difAng = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);

  function criar(api) {
    const S = api.S, TAN = Math.tan(55 / 2 * Math.PI / 180);
    const D = { on: false, id: null, plano: null, base: null, linhas: 0, fixo: false, tipo: '', dono: null, outro: null, idade: 0, cortes: 0, lado: 0, ny: 0.05, tP: 0, atores: [], ult: null, mov: null, luz: null, n: 0 };

    // ---------------------------------------------------------------- quem está na cena
    const cabeca = (A) => { const es = (A.opt && A.opt.escala) || 1; return { x: A.x, y: (A.y || 0) + (A.sentado ? (A.assento || 0.5) - 0.67 * es + 1.62 * es : 1.62 * es), z: A.z }; };
    const frente = (A) => { const y = A.yawAlvo == null ? A.yaw : A.yawAlvo; return { x: Math.cos(y), z: -Math.sin(y) }; };
    // para onde o ROSTO aponta: o corpo mais o quanto a cabeça vai virar para quem ele olha
    const rosto = (A) => { const al = A._ol || (A === D.fala ? D.ouve : D.fala), y = A.yawAlvo == null ? A.yaw : A.yawAlvo; let v = 0; if (al && al !== A) { const df = difAng(yawPara(al.x - A.x, al.z - A.z), y); v = Math.abs(df) > 2.5 ? 0 : clamp(df, -0.95, 0.95); } return { x: Math.cos(y + v * 0.85), z: -Math.sin(y + v * 0.85) }; };
    const visivel = (A) => A && !A.oculto && S() && S().meus && S().meus.has(A.m);
    function elenco() {                                                   // o jogador, os falantes desta cena e os figurantes por perto
      const s = S(), L = [s.jog]; for (const k in (s.falantesExtra || {})) { const A = s.falantesExtra[k] && s.falantesExtra[k].A; if (A && !L.includes(A) && visivel(A) && Math.hypot(A.x - s.jog.x, A.z - s.jog.z) < 9) L.push(A); }
      for (const A of s.npcs) if (A && !L.includes(A) && visivel(A) && (A.tipo === 'cena' || s.dentro) && Math.hypot(A.x - s.jog.x, A.z - s.jog.z) < 9) L.push(A);
      if (s.lucia && !L.includes(s.lucia) && visivel(s.lucia)) L.push(s.lucia); return L;
    }
    function atorDe(quem) { const s = S(), X = s.falantesExtra && s.falantesExtra[quem]; return X ? X.A : quem === 'jog' ? s.jog : quem === 'val' ? s.valdemar : quem === 'lucia' ? s.lucia : quem === 'caio' ? s.caio : null; }

    const quadroC = { px: 0, py: 0, pz: 0, tx: 0, ty: 0, tz: 0 };           // o quadro de agora (a câmera de verdade)
    // ---------------------------------------------------------------- a vista está livre?
    const raio = new THREE.Raycaster(), vO = new THREE.Vector3(), vD = new THREE.Vector3(); let solidos = null, solT = -1;
    function listaSolidos() {
      const s = S(); if (solidos && solT === D.n) return solidos; solT = D.n; solidos = [];
      const gente = new Set(); for (const A of s.npcs) if (A.m) gente.add(A.m.raiz); gente.add(s.jog.m.raiz);
      const anda = (o, prof) => { if (!o.visible || gente.has(o) || o.isInstancedMesh || o.isSprite || o.isLight || o.userData.boneco || o.userData.fixo) return; if (o.isMesh && !(o.material && !Array.isArray(o.material) && o.material.transparent)) solidos.push(o); if (prof < 5) for (const f of o.children) anda(f, prof + 1); };
      for (const f of s.grupo.children) anda(f, 0); return solidos;
    }
    function vistaLivre(c, alvo) {                                        // da cabeça até a câmera (e um pouco além)
      const ox = S().grupo.position.x; vO.set(alvo.x + ox, alvo.y, alvo.z); vD.set(c.x - alvo.x, c.y - alvo.y, c.z - alvo.z); const L = vD.length(); vD.multiplyScalar(1 / (L || 1));
      raio.set(vO, vD); raio.near = 0.34; raio.far = L + 0.35; return raio.intersectObjects(listaSolidos(), false).length === 0;
    }
    function genteNaFrente(c, alvo, foco) {                               // outro corpo entre a câmera e o rosto, ou colado na lente
      const dx = alvo.x - c.x, dz = alvo.z - c.z, L2 = dx * dx + dz * dz || 1;
      for (const B of D.atores) { if (foco.includes(B)) continue; const u = ((B.x - c.x) * dx + (B.z - c.z) * dz) / L2, dl = Math.hypot(B.x - c.x, B.z - c.z); if (dl < 0.85 || (dl < 1.45 && ((B.x - c.x) * dx + (B.z - c.z) * dz) / (dl * Math.sqrt(L2)) > 0.6)) return true; if (u <= 0.02 || u > 0.97) continue; const px = c.x + dx * u, pz = c.z + dz * u, h = cabeca(B).y + 0.3, yl = c.y + (alvo.y - c.y) * u; if (Math.hypot(B.x - px, B.z - pz) < 0.44 && yl < h) return true; }
      return false;
    }

    // ---------------------------------------------------------------- escolher o plano
    //   foco: quem precisa aparecer com o rosto (o primeiro vale mais). Devolve { p, f } (a câmera e o ponto do assunto)
    function achar(foco, dist, o) {
      o = o || {}; const H = foco.map(cabeca), n = H.length, C = { x: 0, y: 0, z: 0 }; for (const h of H) { C.x += h.x / n; C.y += h.y / n; C.z += h.z / n; }
      let vao = 0; for (const h of H) vao = Math.max(vao, Math.hypot(h.x - C.x, h.z - C.z)); const d0 = Math.max(dist, vao * 1.25 + 1.75);
      // para onde os rostos olham, na média (o plano começa por aí)
      let fx = 0, fz = 0; foco.forEach((A, i) => { const f = rosto(A), w = i ? 0.75 : 1; fx += f.x * w; fz += f.z * w; });
      if (Math.hypot(fx, fz) < 0.35 && n > 1) { fx = -(H[1].z - H[0].z); fz = H[1].x - H[0].x; if (D.lado < 0) { fx = -fx; fz = -fz; } }   // um de frente para o outro: de lado
      const a0 = Math.atan2(fz, fx), cand = [], C2 = { x: quadroC.px, z: quadroC.pz }; const alto = o.alto == null ? (n > 2 ? 0.32 : 0.06) : o.alto;
      for (let i = 0; i < 24; i++) for (const kd of n === 1 ? [1, 0.88, 0.78, 1.2] : [1, 0.88, 1.2]) {
        const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 12), d = d0 * kd, c = { x: C.x + Math.cos(a) * d, y: C.y + alto, z: C.z + Math.sin(a) * d }; let pts = 0;
        foco.forEach((A, k) => { const f = rosto(A), h = H[k], vx = c.x - h.x, vz = c.z - h.z, l = Math.hypot(vx, vz) || 1, q = (f.x * vx + f.z * vz) / l; pts += (k ? 0.8 : 1.2) * (q > 0.94 && n === 1 ? 0.8 : Math.min(q, 0.86)); if (!k && q < 0.3) pts -= (0.3 - q) * 2; });   // três quartos rende mais que a foto de documento
        if (n > 1) { const sg = Math.sign((H[1].x - H[0].x) * (c.z - H[0].z) - (H[1].z - H[0].z) * (c.x - H[0].x)); const lc = Math.sign((H[1].x - H[0].x) * (C2.z - H[0].z) - (H[1].z - H[0].z) * (C2.x - H[0].x)); if (D.cortes && lc && sg !== lc) pts -= 0.45; const vx = (H[1].x - H[0].x), vz = (H[1].z - H[0].z), l = Math.hypot(vx, vz) || 1, al = Math.abs(vx * Math.cos(a) + vz * Math.sin(a)) / l; pts -= al * al * 0.9; }   // não de ponta: um taparia o outro
        else if (D.eixoP && D.outro) { const B = D.outro, sg = Math.sign((B.x - H[0].x) * (c.z - H[0].z) - (B.z - H[0].z) * (c.x - H[0].x)) * (D.dono === foco[0] ? 1 : 1); if (sg && sg !== D.eixoP) pts -= 0.35; }
        if (D.pAnt) { const e = Math.hypot(c.x - D.pAnt.x, c.z - D.pAnt.z); if (e < 0.7) pts -= 0.3; }
        for (const B of D.atores) if (!foco.includes(B)) { const vx = B.x - c.x, vz = B.z - c.z, l = Math.hypot(vx, vz) || 1; const cs = -(vx * Math.cos(a) + vz * Math.sin(a)) / l; if (l < d - 0.15 && cs > 0.7) pts -= 0.12 + 2.0 * (cs - 0.7) / 0.3 * (1 - l / d); if (l < d) { const r = Math.atan(0.42 / l), v = Math.min(1, Math.max(0, (0.74 + r - Math.acos(Math.max(-1, Math.min(1, cs)))) / (2 * r))) * r / 0.74; if (v > 0.11) pts -= (v - 0.11) * 2.6; } }   // alguém de costas mais perto da lente que o assunto; (8.6.0) v = quanto do quadro a cabeça dele tapa
        pts -= Math.abs(kd - 1) * 0.5; cand.push({ c, pts });
      }
      cand.sort((a, b) => b.pts - a.pts); let raios = 0;
      for (const q of cand) { if (raios > 26) break; if (D.lim && (q.c.x < D.lim.x0 + 0.15 || q.c.x > D.lim.x1 - 0.15 || q.c.z < D.lim.z0 + 0.15 || q.c.z > D.lim.z1 - 0.15)) continue;
        if (H.some((h) => genteNaFrente(q.c, h, foco))) continue; let ok = true; for (const h of H) { raios++; if (!vistaLivre(q.c, h)) { ok = false; break; } } if (ok) return { p: q.c, f: C, pts: q.pts }; }
      return null;
    }
    function mostrar(P, tipo, dono) { if (!P) return false; D.base = null; D.plano = P; D.pAnt = P.p; D.tipo = tipo; D.dono = dono; D.idade = 0; D.tP = 0; D.mov = null; D.segue = null; D.cortes++; D.dz = D.cortes % 2 ? 1 : -1; return true; }
    function fixarEixo(A, B, P) { const h = cabeca(A), g = cabeca(B); const sg = Math.sign((g.x - h.x) * (P.p.z - h.z) - (g.z - h.z) * (P.p.x - h.x)); D.eixo = 0; D.eixoP = sg; D.ladoA = A; }
    const dePerto = (A) => mostrar(achar([A], A.sentado ? 2.45 : 2.6), 'perto', A);
    const osDois = (A, B) => mostrar(achar([A, B], 2.95), 'dois', A);
    const oGrupo = () => { D.atores = elenco(); const L = D.atores.filter((A) => Math.hypot(A.x - S().jog.x, A.z - S().jog.z) < 5).slice(0, 5); return L.length > 2 && mostrar(achar(L, 3.6, { alto: 0.5 }), 'grupo', L[0]); };

    // chamado antes de cada fala (cidade.js): a câmera e o corpo de quem vai falar
    function antesDaFala(quem, txt) {
      if (!D.on || (typeof Cena !== 'undefined' && Cena.pulando)) return; const A = atorDe(quem), s = S(); D.n++;
      if (!A || !visivel(A)) return;
      D.atores = elenco(); const Lim = s.dentro && s.dentro.lim; D.lim = Lim ? { x0: Lim.x0 - 0.6, x1: Lim.x1 + 0.6, z0: Lim.z0 - 0.6, z1: Lim.z1 + 0.6 } : null;
      // com quem ele fala: quem falou antes; senão, quem está mais perto
      let B = D.ult && D.ult !== A && D.atores.includes(D.ult) ? D.ult : null; if (!B || (D.outro && D.ult === A && D.outro !== A)) B = (D.outro !== A && D.outro) || B; if (!B || !visivel(B)) B = A !== s.jog ? s.jog : D.atores.filter((q) => q !== A && !(D.figs || []).includes(q)).sort((p, q) => Math.hypot(p.x - A.x, p.z - A.z) - Math.hypot(q.x - A.x, q.z - A.z))[0] || null;
      const mesmo = D.ult === A; D.outro = B; D.fala = A; D.ouve = B; atuarFala(A, String(txt || ''));
      if (!D.fixo) {
        if (D.linhas > 0) D.linhas--;
        else {
          D.idade++; let ok = false;
          if (D.tipo === 'perto' && mesmo && D.dono === A) { if (D.idade >= 2 && B) ok = osDois(A, B); }
          else if (D.tipo === 'dois' || D.tipo === 'grupo' || !D.tipo || D.tipo === 'livre') { if (D.idade >= 1 || D.tipo === 'livre') ok = dePerto(A) || (B && osDois(A, B)); }
          else ok = (D.cortes % 4 === 3 && D.atores.length > 3 && oGrupo()) || (D.cortes % 3 === 2 && B && osDois(A, B)) || dePerto(A) || (B && osDois(A, B));
          void ok;
        }
      }
      D.ult = A;
    }

    // ---------------------------------------------------------------- a câmera, a cada quadro (S.camCena aponta para cá)
    const C = quadroC;
    const escolhaAberta = () => { const e = document.getElementById('escolha'); return !!(e && !e.hidden && !e.classList.contains('centro')); };
    // onde a cabeça fica para sobrar acima da caixa (fala ou opções): no meio do que sobra da tela
    const sobra = (id, cls, padrao) => { const e = document.querySelector('#' + id + ' ' + cls), r = document.getElementById('raizJogo'); if (!e || !r) return padrao; const a = e.getBoundingClientRect(), b = r.getBoundingClientRect(); return b.height > 0 && a.height > 0 ? clamp(1 - (a.top - b.top) / b.height, 0.2, 0.74) : padrao; };
    // as opções apareceram: a caixa é grande, então o plano abre e sobe (os rostos continuam na tela enquanto ele escolhe)
    function planoDaEscolha() { const A = D.ult && D.ult !== S().jog ? D.ult : D.ouve && D.ouve !== S().jog ? D.ouve : null, J = S().jog; if (!A || D.fixo) return; D.atores = elenco(); D.n++; const P = achar([A, J], 3.5) || achar([A], 3.2); if (P) { mostrar(P, 'dois', A); D.ny = D.nyE; } }
    function quadro(dt) {
      if (!D.on) return null; D.tP += dt; D.tT = (D.tT || 0) + dt;
      const esc = escolhaAberta(); if (esc && !D.escAb) { D.nyE = sobra('escolha', '.escCaixa', 0.66); D.escAb = true; try { planoDaEscolha(); } catch (e) { console.error(e); } } else if (!esc) D.escAb = false;
      const cx = esc ? 2 : typeof Dialogo !== 'undefined' && Dialogo.aberto() ? 1 : 0;
      if (D.luz) { D.luz.position.set(C.px, C.py + 0.9, C.pz); D.luz.position.x += (C.tz - C.pz) * 0.35; D.luz.position.z -= (C.tx - C.px) * 0.35; }
      if (D.segue) { const a = D.segue; const q = a.fn(dt, D.tP); if (q) { Object.assign(C, q); return C; } }
      if (D.base) {                                                       // o quadro que a cena pediu, com um empurrãozinho lento (e o travelling, se tiver)
        const b = D.base, q = b.para; let P = b; if (q) { const k = suave(D.tP * 1000 / (b.ms || 3000)); P = { px: lerp(b.px, q.px, k), py: lerp(b.py, q.py, k), pz: lerp(b.pz, q.pz, k), tx: lerp(b.tx, q.tx, k), ty: lerp(b.ty, q.ty, k), tz: lerp(b.tz, q.tz, k) }; }
        const k = b.parado || q ? 0 : 0.06 * Math.min(1, D.tP / 9), d = Math.hypot(P.px - P.tx, P.py - P.ty, P.pz - P.tz), alvoN = (esc ? 0.3 : 0) + (b.ny || 0); D.nyB = lerp(D.nyB || 0, alvoN, Math.min(1, dt * 5));
        C.px = lerp(P.px, P.tx, k); C.py = lerp(P.py, P.ty, k); C.pz = lerp(P.pz, P.tz, k); C.tx = P.tx; C.ty = P.ty - d * TAN * D.nyB; C.tz = P.tz; return C;
      }
      const P = D.plano; if (!P) return D.guarda || null;
      D.ny = lerp(D.ny, cx === 2 ? D.nyE : cx === 1 ? (D.nyF || (D.nyF = sobra('dialogo', '.dlgCaixa', 0.38))) : 0.08, D.tP < 0.05 ? 1 : Math.min(1, dt * 6));
      const dx = P.p.x - P.f.x, dz = P.p.z - P.f.z, d = Math.hypot(dx, dz), a = Math.atan2(dz, dx) + D.dz * 0.05 * Math.min(1, D.tP / 10), r = d * (1 - 0.055 * Math.min(1, D.tP / 9));
      C.px = P.f.x + Math.cos(a) * r; C.py = P.p.y; C.pz = P.f.z + Math.sin(a) * r; C.tx = P.f.x; C.ty = P.f.y - r * TAN * D.ny; C.tz = P.f.z; return C;
    }
    // api.camCena(c) durante uma cena: um corte para o quadro pedido
    function cam(c) {
      if (!D.on) return false; if (c == null) return false;
      if (typeof c === 'function') return false;
      D.base = c; D.plano = null; D.segue = null; D.tP = 0; D.nyB = c.ny || 0; D.tipo = 'livre'; D.linhas = c.linhas == null ? 1 : c.linhas; D.fixo = !!c.fixo; D.guarda = c; return true;
    }

    // ---------------------------------------------------------------- O CORPO: gestos de quem fala, atenção de quem ouve
    //   cada gesto: [braço esquerdo z, x, cotovelo z], [direito z, x, cotovelo z], cabeça z, tronco z (com o tempo t, para mexer)
    const s1 = (t, v) => Math.sin(t * v);
    const G = {
      explica: (t) => [[0.55 + s1(t, 2.6) * 0.16, -0.1, 1.05 + s1(t, 2.6) * 0.2], [0.7 + s1(t, 2.6 + 0.9) * 0.2, 0.1, 1.15 + s1(t, 3.3) * 0.25], s1(t, 2.1) * 0.03, 0],
      aberto: (t) => [[0.62, -0.62 * -1, 1.15 + s1(t, 3) * 0.08], [0.62, -0.62, 1.15 + s1(t, 3) * 0.08], 0.05, 0.02],
      peito: (t) => [[0.12, 0, 0.25], [0.62 + s1(t, 2.2) * 0.04, 0.62, 1.75], -0.05, 0],
      aponta: (t) => [[0.1, 0, 0.2], [1.25 + s1(t, 4) * 0.08, -0.08, 0.35 + s1(t, 4) * 0.1], 0.02, -0.03],
      nuca: (t) => [[0.08, 0, 0.1], [2.55 + s1(t, 6) * 0.05, -0.42, 1.55 + s1(t, 6) * 0.1], -0.1, -0.02],
      animado: (t) => [[1.35 + s1(t, 9) * 0.2, 0.18, 1.35], [1.35 + s1(t, 9) * 0.2, -0.18, 1.35], 0.06 + s1(t, 9) * 0.03, 0.02 + s1(t, 9) * 0.02],
      queixo: (t) => [[0.75, -0.62, 1.3], [0.98 + s1(t, 1.6) * 0.03, 0.42, 1.95], -0.06, 0],
      chao: (t) => [[0.06, 0, 0.12], [0.06, 0, 0.12], -0.24 + s1(t, 1.2) * 0.03, -0.05],
      conta: (t) => [[0.95, -0.3, 1.15], [0.95 + Math.max(0, s1(t, 4)) * 0.12, 0.34, 1.25], -0.08 + s1(t, 4) * 0.03, 0],
      cintura: () => [[0.05, 1.05, 0], [0.05, -1.05, 0], 0.02, 0.02],
      cruzados: () => [[0.99, -0.2, 1.3], [1.12, 0.2, 1.25], 0, 0.02],
      punho: (t) => [[0.2, 0, 0.6], [1.6 + s1(t, 8) * 0.35, -0.1, 1.2 - s1(t, 8) * 0.3], 0.08, 0.02],
      palmas: (t) => [[1.05, -0.12 - Math.max(0, s1(t, 13)) * 0.22, 0.75], [1.05, 0.12 + Math.max(0, s1(t, 13)) * 0.22, 0.75], 0.04, 0],
      viva: (t) => [[2.65 + s1(t, 9) * 0.12, 0.3, 0.2], [2.65 + s1(t, 9) * 0.12, -0.3, 0.2], 0.14, 0.02],
      maosrosto: (t) => [[1.12, -0.32, 1.95], [1.12, 0.32, 1.95], -0.16 + s1(t, 2.6) * 0.03, -0.06],
      consola: (t) => [[0.1, 0, 0.2], [1.38, -0.28 + s1(t, 3) * 0.05, 0.12], -0.04, -0.03],
    };
    function atuarFala(A, txt) {
      const t = txt.trim(), emo = (D.emo = (D.emo || 0) + 1); let g;
      const grita = /[A-ZÀ-Ý]{5,}/.test(t), exc = (t.match(/!/g) || []).length;
      if (/^(\.\.\.|…)/.test(t)) g = ['chao', 'nuca', 'peito'][emo % 3]; else if (grita || exc >= 2) g = 'animado'; else if (/\?\s*$/.test(t)) g = ['aberto', 'aponta', 'aberto'][emo % 3]; else if (exc) g = ['aponta', 'explica', 'punho'][emo % 3]; else g = ['explica', 'peito', 'conta', 'explica', 'queixo'][emo % 5];
      A._ge = { g, t: 0, ate: 1e9, fala: true };
    }
    function atuar(A, g, ms) { if (A) A._ge = g ? { g, t: 0, ate: ms ? ms / 1000 : 1e9 } : null; }
    function olhar(A, alvo) { if (A) A._ol = alvo || null; }               // alvo: outro ator, { x, z, y } ou null (volta a olhar quem fala)
    // óculos, boné... eram presos no corpo: com a cabeça virando eles ficavam para trás. Vão para um pino que gira com ela
    function pinoDaCabeca(A, m) {
      const P = new THREE.Group(); P.position.copy(m.cabeca.position); P.rotation.order = 'ZXY'; const nat = new Set([m.troncoInteiro, m.troncoSemCabeca, m.cabeca, m.bracoE, m.bracoD, m.pernaE, m.pernaD]);
      for (const c of m.corpo.children.slice()) { if (nat.has(c) || !c.isMesh || !c.geometry || c.position.lengthSq() > 0.0001) continue; if (!c.geometry.boundingBox) c.geometry.computeBoundingBox(); if (c.geometry.boundingBox.min.y < 1.36) continue; P.add(c); c.position.set(-P.position.x, -P.position.y, -P.position.z); }
      m.corpo.add(P); return P;
    }
    function corpo(A, m, dt) {                                             // depois da pose de sempre (cidade.js poseAtor)
      if (!D.on || !m) return; if (A._pinoM !== m || (A._pinoN !== m.corpo.children.length)) { if (!A._pino || A._pinoM !== m) A._pino = pinoDaCabeca(A, m); A._pinoM = m; A._pinoN = m.corpo.children.length; }
      corpoSo(A, m, dt); if (m.cabecaLigada) A._pino.rotation.copy(m.cabeca.rotation); else A._pino.rotation.set(0, 0, 0);
    }
    function corpoSo(A, m, dt) { const s = S(), E = A._ge; let G0 = null;
      if (E) { E.t += dt; if (E.t > E.ate || (E.fala && !A.fala)) A._ge = null; else if (G[E.g]) G0 = G[E.g](E.t); }
      const livre = !A.poseFn && !A.gesto && !(A.comendo > 0) && !(A.bebe > 0) && !A.andando && !A.celeb && !A.chuva;
      // os braços: entram e saem do gesto aos poucos
      A._gk = clamp((A._gk || 0) + (G0 && livre ? dt : -dt) * 4.5, 0, 1); if (G0) A._gu = G0; const Q = A._gu;
      if (Q && A._gk > 0.001 && livre) { const k = suave(A._gk);
        const b0 = [m.bracoE.rotation.z, m.bracoE.rotation.x], b1 = [m.bracoD.rotation.z, m.bracoD.rotation.x], base = A.sentado ? 0.4 : 0;
        const lE = A.fala ? base : b0[0], lD = A.fala ? base : b1[0];
        m.bracoE.rotation.z = lerp(lE, Q[0][0], k); m.bracoE.rotation.x = lerp(0, Q[0][1], k); m.bracoD.rotation.z = lerp(lD, Q[1][0], k); m.bracoD.rotation.x = lerp(0, Q[1][1], k); usarCotovelo(m.bracoE, 0, Q[0][2] * k); usarCotovelo(m.bracoD, 0, Q[1][2] * k); if (!A.sentado) m.corpo.rotation.z = Q[3] * k; }
      // a cabeça: quem ouve olha para quem fala; quem fala olha para quem ouve (nunca vira mais que o pescoço deixa)
      if (A.deitado || A.celeb || !D.atores.includes(A)) return;
      let alvo = A._ol || (D.fala === A ? D.ouve : D.fala); if (alvo === A) alvo = null; let yw = 0;
      if (alvo && !(E && (E.g === 'chao' || E.g === 'maosrosto')) && !A.cabTrava) yw = clamp(difAng(yawPara(alvo.x - A.x, alvo.z - A.z), A.yaw), -0.95, 0.95) * (Math.abs(difAng(yawPara(alvo.x - A.x, alvo.z - A.z), A.yaw)) > 2.5 ? 0.3 : 1);
      A._cy = lerp(A._cy || 0, yw, Math.min(1, dt * 5));
      const ouve = D.fala && D.fala !== A && D.fala.fala; A._ac = (A._ac || 0) + dt; const nod = ouve ? Math.max(0, Math.sin(A._ac * 1.1 + A.x * 3)) > 0.93 ? -0.09 * Math.abs(Math.sin(A._ac * 7)) : 0 : D.fala === A && A.fala ? Math.sin(A._ac * 3.4) * 0.025 : 0;
      const zP = m.cabecaLigada ? m.cabeca.rotation.z : 0, yP = m.cabecaLigada ? m.cabeca.rotation.y : 0; A._cz = lerp(A._cz || 0, (Q && G0 && livre ? Q[2] : 0) + nod, Math.min(1, dt * 7));
      if (Math.abs(yP) < 0.001 && (Math.abs(A._cy) > 0.01 || Math.abs(A._cz) > 0.004)) { usarCabeca(m, zP + A._cz || 0.0001); m.cabeca.rotation.y = A._cy; }
    }

    // ---------------------------------------------------------------- os momentos a dois
    const espera = (ms) => api.esperar(ms);
    const perto = (A, B, d) => { const mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, dx = B.x - A.x, dz = B.z - A.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l; return { a: [mx - ux * d / 2, mz - uz * d / 2], b: [mx + ux * d / 2, mz + uz * d / 2], mx, mz, ux, uz }; };
    async function chegarPerto(A, B, d, vel) { const q = perto(A, B, d); A.yawAlvo = yawPara(q.ux, q.uz); B.yawAlvo = yawPara(-q.ux, -q.uz); if (Math.hypot(A.x - q.a[0], A.z - q.a[1]) > 0.04) await Promise.all([api.andar(A, [q.a], vel || 0.9), api.andar(B, [q.b], vel || 0.9)]); A.yawAlvo = yawPara(q.ux, q.uz); B.yawAlvo = yawPara(-q.ux, -q.uz); return q; }
    // a câmera girando devagar em volta de um ponto (sem parede na frente)
    function girar(x, y, z, d, alt, vel, a0) { const t0 = a0; D.base = null; D.plano = null; D.fixo = false; D.linhas = 1; D.tipo = 'livre'; D.tP = 0; D.segue = { fn: (dt, t) => { const a = t0 + t * vel; return { px: x + Math.cos(a) * d, py: alt, pz: z + Math.sin(a) * d, tx: x, ty: y, tz: z }; } }; api.ligar(); }
    async function abraco(A, B, o) {
      o = o || {}; const s = S(); D.atores = elenco(); D.n++; D.fala = D.ouve = null; const oc = [A.poseFn, B.poseFn]; A.poseFn = B.poseFn = null; A.gesto = B.gesto = null; atuar(A, null); atuar(B, null); A.sentado = B.sentado = false;
      let P = null; if (D.on) { const q = perto(A, B, 1), H = cabeca(A), L = [1, -1].map((g) => ({ x: q.mx - q.uz * 3.1 * g + q.ux * 0.5, y: H.y - 0.1, z: q.mz + q.ux * 3.1 * g + q.uz * 0.5 })).filter((c) => vistaLivre(c, H) && vistaLivre(c, cabeca(B)) && !genteNaFrente(c, H, [A, B])); if (L.length) { const c0 = D.pAnt || L[0]; L.sort((a, b) => Math.hypot(a.x - c0.x, a.z - c0.z) - Math.hypot(b.x - c0.x, b.z - c0.z)); P = { p: L[0], f: { x: q.mx, y: H.y, z: q.mz } }; } else P = achar([A, B], 3.1, { alto: -0.12 }); } if (P) { const a0 = Math.atan2(P.p.z - P.f.z, P.p.x - P.f.x); girar(P.f.x, 1.12, P.f.z, Math.hypot(P.p.x - P.f.x, P.p.z - P.f.z), 1.5, 0.05 * (D.cortes % 2 ? 1 : -1), a0); }
      if (Math.hypot(A.x - B.x, A.z - B.z) < 1.0) { const q = perto(A, B, 1.15); A.x = q.a[0]; A.z = q.a[1]; B.x = q.b[0]; B.z = q.b[1]; }
      const q = await chegarPerto(A, B, api.ABRACO_D || 0.62, 1.1); A.yaw = A.yawAlvo; B.yaw = B.yawAlvo;
      const lado = 0.1; A.x += -q.uz * lado; A.z += q.ux * lado; B.x -= -q.uz * lado; B.z -= q.ux * lado;   // um passinho para lados opostos: rosto com rosto, sem um entrar no outro
      const t0 = performance.now(), tap = o.tapinha !== false;
      const pose = (k0, bate) => (X, m) => { const t = (performance.now() - t0) / 1000, k = suave(t / 0.45), b = bate && t > 0.9 ? Math.max(0, Math.sin(t * 9)) * 0.22 : 0, bal = Math.sin(t * 1.6) * 0.045 * k;
        for (const [br, sg] of [[m.bracoE, -1], [m.bracoD, 1]]) { const cima = (sg > 0) === k0; br.rotation.z = (cima ? 1.75 : 1.2) * k; br.rotation.x = sg * 0.42 * k; usarCotovelo(br, 0, ((cima ? 0.95 : 1.05) - (sg > 0 ? b : 0)) * k); } m.raiz.rotation.x = bal * (k0 ? 1 : -1); m.corpo.rotation.z = -0.035 * k; if (m.cabecaLigada || k > 0.1) { usarCabeca(m, 0.04 * k || 0.0001); m.cabeca.rotation.y = (k0 ? 0.22 : 0.22) * k; } };
      A.poseFn = pose(true, tap); B.poseFn = pose(false, false); if (o.coracao && api.coracoes) api.coracoes(q.mx, 1.9, q.mz); await espera(o.ms || 2600);
      A.poseFn = B.poseFn = null; const v = perto(A, B, o.depois || 1.0); await Promise.all([api.andar(A, [v.a], 0.8), api.andar(B, [v.b], 0.8)]); A.yawAlvo = yawPara(q.ux, q.uz); B.yawAlvo = yawPara(-q.ux, -q.uz); void oc; void s;
    }
    async function aperto(A, B, ms) { await chegarPerto(A, B, 1.02, 0.9); A.gesto = B.gesto = 'aperto'; A.t = B.t = 0; await espera(ms || 1500); A.gesto = B.gesto = null; }
    // segue alguém que anda: a câmera vai junto, de lado e um pouco à frente
    function seguir(A, o) { o = o || {}; const d = o.d || 3.2, alt = o.alt || 1.7; let ang = null; D.base = null; D.plano = null; D.tP = 0; D.fixo = false; D.linhas = o.linhas == null ? 1 : o.linhas; D.tipo = 'livre';
      D.segue = { fn: (dt) => { const f = frente(A), al = Math.atan2(f.z, f.x) + (o.ang == null ? 0.75 : o.ang); if (ang == null) ang = al; ang += difAng(al, ang) * Math.min(1, dt * 1.2); return { px: A.x + Math.cos(ang) * d, py: alt + (A.y || 0), pz: A.z + Math.sin(ang) * d, tx: A.x, ty: (o.ty || 1.0) + (A.y || 0), tz: A.z }; } }; api.ligar(); }
    function plano(tipo, A, B, o) { D.atores = elenco(); D.n++; o = o || {}; D.fixo = !!o.fixo; const ok = tipo === 'perto' ? mostrar(achar([A], o.d || 2.05, o), 'perto', A) : tipo === 'dois' ? mostrar(achar([A, B], o.d || 2.75, o), 'dois', A) : tipo === 'grupo' ? oGrupo() : false; if (ok) { D.linhas = o.linhas || 0; api.ligar(); } return ok; }

    // ---------------------------------------------------------------- ferramentas das cenas
    // roda fn(0..1, já suavizado) durante ms (um objeto que cai, abre, vai de uma mão à outra). "Pular cena" vai direto ao fim
    async function tween(ms, fn, reto) { const t0 = performance.now(); for (;;) { const k = typeof Cena !== 'undefined' && Cena.pulando ? 1 : Math.min(1, (performance.now() - t0) / ms); fn(reto ? k : suave(k)); if (k >= 1) return; await espera(28); } }
    // um figurante só desta cena (some sozinho no fechar): criado longe e posto no lugar
    function gente(semente, fem, x, z, yaw, roupa, cores) {
      const CR = [['#c8352b', '#2a3f66', '#f2f2ee', '#f2f2ee'], ['#3a64b8', '#3a3a3e', '#f2c230', '#f2f2ee'], ['#f2c230', '#2a3f66', '#c8352b', '#f2f2ee'], ['#1f7a4d', '#4a6fa5', '#f2f2ee', '#f2f2ee'], ['#d95fa0', '#3a3a5e', '#f2f2ee', '#f2f2ee'], ['#e8742a', '#2a2a30', '#f2f2ee', '#f2f2ee']];
      const A = api.criarNPCFixo(api.apFixa(semente, fem ? 'F' : 'M'), fem, roupa == null ? semente % 6 : roupa, cores || CR[semente % CR.length]); A.tipo = 'cena'; A.x = x; A.z = z; A.y = api.altura(x, z); A.yaw = A.yawAlvo = yaw || 0; (D.figs || (D.figs = [])).push(A); return A;
    }
    const chao = (A) => { A.y = api.altura(A.x, A.z); };
    function por(A, x, z, yaw) { A.sentado = false; A.chao = false; A.rota = null; A.andando = A.correndo = false; A.x = x; A.z = z; chao(A); if (yaw != null) A.yaw = A.yawAlvo = yaw; return A; }
    async function andarAte(A, pts, vel) { A.sentado = false; A.poseFn = null; await api.andar(A, pts, vel || 1.3); }
    // sentar e levantar com o corpo descendo e subindo (nunca aparece já sentado)
    async function sentarNo(A, a) { A.poseFn = null; const fx = Math.cos(a.yaw), fz = -Math.sin(a.yaw), px = a.x + fx * 0.55, pz = a.z + fz * 0.55; if (Math.hypot(A.x - px, A.z - pz) > 0.15) await api.andar(A, [[px, pz]], 1.2); A.yawAlvo = a.yaw; await espera(260); A.yaw = a.yaw; const h = a.h; api.sentarAtor(A, a); const y0 = A.y; A.y = 0; await tween(320, (k) => { A.assento = lerp(0.67, h, k); A.x = lerp(px, a.x, k); A.z = lerp(pz, a.z, k); }); void y0; A.assento = h; }
    async function levantarDo(A) { const fx = Math.cos(A.yaw), fz = -Math.sin(A.yaw), h = A.assento, x0 = A.x, z0 = A.z; await tween(320, (k) => { A.assento = lerp(h, 0.67, k); A.x = x0 + fx * 0.55 * k; A.z = z0 + fz * 0.55 * k; }); A.sentado = false; A.assento = 0.52; chao(A); }
    // sentar no chão (na grama, no píer): anda até o lugar, vira e desce
    async function sentarChao(A, x, z, yaw, h) { A.poseFn = null; if (Math.hypot(A.x - x, A.z - z) > 0.12) await api.andar(A, [[x, z]], 1.2); A.yaw = A.yawAlvo = yaw; chao(A); await espera(120); const h1 = h == null ? 0.17 : h; A.sentado = true; A.chao = true; A.andando = false; await tween(420, (k) => { A.assento = lerp(0.67, h1, k); }); }
    // já posto no lugar (sentarEm), o corpo desce até o assento; e o contrário
    async function descer(A, ms) { const h = A.assento; await tween(ms || 420, (k) => { A.assento = h + 0.5 * (1 - k); }); A.assento = h; }
    async function levantarChao(A) { const h = A.assento; await tween(420, (k) => { A.assento = lerp(h, 0.67, k); }); A.sentado = false; A.chao = false; A.assento = 0.52; A.poseFn = null; chao(A); }
    // a câmera por uma função: fn(dt, t) devolve { px, py, pz, tx, ty, tz } (acompanhar a bola, girar...)
    function camera(fn, linhas) { D.base = null; D.plano = null; D.fixo = false; D.linhas = linhas == null ? 1 : linhas; D.tipo = 'livre'; D.tP = 0; D.segue = { fn }; api.ligar(); }
    // um detalhe de perto (a página, a fita, o prato): c = de onde, p = o ponto
    function detalhe(p, de, o) { o = o || {}; D.fixo = false; api.camCena(Object.assign({ px: de.x, py: de.y, pz: de.z, tx: p.x, ty: p.y, tz: p.z, ny: o.ny || 0, linhas: o.linhas || 1 }, o)); }
    // um objeto preso no punho fechado (o cabo atravessa a mão): entra = quanto o cabo passa da mão
    function naMao(A, lado, obj, o) { o = o || {}; const b = lado === 'E' ? A.m.bracoE : A.m.bracoD, c = b.cotovelo; obj.position.set(o.x || 0, -0.58 - (c ? c.position.y : 0), o.z || 0); obj.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); (c || b).add(obj); return obj; }

    // papel picado: um punhado de quadradinhos que sobem e caem girando (uma peça só, some sozinha)
    function confete(x, y, z, o) {
      o = o || {}; const n = o.n || 90, s = S(), cores = o.cores || [0xe8302a, 0xf2c230, 0x3a8ad0, 0x4fae4a, 0xf4f4ec, 0xe86aa8], g = new THREE.PlaneGeometry(0.085, 0.06), m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n), P = [], M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), um = new THREE.Vector3(1, 1, 1), cor = new THREE.Color();
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = Math.random() * (o.r || 1.6); P.push({ x: x + Math.cos(a) * r * 0.4, y: y + Math.random() * 0.4, z: z + Math.sin(a) * r * 0.4, vx: Math.cos(a) * r * 0.9, vy: 1.6 + Math.random() * 1.8, vz: Math.sin(a) * r * 0.9, a: Math.random() * 6, b: Math.random() * 6, w: 3 + Math.random() * 6 }); m.setColorAt(i, cor.setHex(cores[i % cores.length])); }
      m.frustumCulled = false; s.grupo.add(m); const t0 = performance.now(); let ant = t0; const pai = s.grupo;
      const passo = () => { const t = performance.now(), dt = Math.min(0.05, (t - ant) / 1000); ant = t; for (let i = 0; i < n; i++) { const p = P[i]; p.vy = Math.max(-0.9, p.vy - 3.2 * dt); p.vx *= 1 - dt * 0.9; p.vz *= 1 - dt * 0.9; if (p.y > 0.03) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += p.w * dt; p.b += p.w * 0.7 * dt; } M4.compose(v.set(p.x, Math.max(0.03, p.y), p.z), q.setFromEuler(e.set(p.a, p.b, 0)), um); m.setMatrixAt(i, M4); } m.instanceMatrix.needsUpdate = true;
        if (t - t0 > (o.ms || 5200) || !S() || !m.parent) { pai.remove(m); g.dispose(); m.material.dispose(); m.dispose(); return; } requestAnimationFrame(passo); }; passo();
    }

    // ---------------------------------------------------------------- abrir e fechar
    // a mariposa (o aviso de que a escolha muda a história) fica pequena no canto durante as cenas: no meio ela tapava os rostos
    function estilo() { if (document.getElementById('dirCss')) return; const e = document.createElement('style'); e.id = 'dirCss'; e.textContent = '.dirCena #mariposaHist{left:calc(78px + env(safe-area-inset-left,0px));top:calc(6px + env(safe-area-inset-top,0px));transform:none;flex-direction:row;gap:8px}.dirCena #mariposaHist canvas{width:51px;height:36px;flex:none}.dirCena #mariposaHist p{max-width:230px;text-align:left;font-size:10px}'; document.head.appendChild(e); }
    function abrir(id) {
      const s = S(); if (!s) return; if (D.luz && D.luz.parent) D.luz.parent.remove(D.luz); D.luz = null;
      { const h = s.dados.hora; if (s.dentro ? s.dentro.nome === 'bar' : h < 6.2 || h > 18.6) { D.luz = new THREE.PointLight(0xffe6c8, 0.62, 11); s.grupo.add(D.luz); } }   // de noite (e no bar, que é escuro): uma luz fraca que anda com a câmera, para os rostos aparecerem
      Object.assign(D, { on: true, id, plano: null, base: null, guarda: null, linhas: 0, fixo: false, tipo: '', dono: null, outro: null, ult: null, fala: null, ouve: null, idade: 0, cortes: 0, eixo: 0, eixoP: 0, pAnt: null, segue: null, tP: 0, atores: [], ny: 0.08, nyB: 0, nyF: 0, escAb: false }); D.n++; solidos = null; estilo(); document.documentElement.classList.add('dirCena');
    }
    function fechar() { if (!D.on) return; D.on = false; D.segue = null; solidos = null; if (D.luz && D.luz.parent) D.luz.parent.remove(D.luz); D.luz = null; const s = S(); if (s) for (const A of D.atores.concat(s.jog)) if (A) { if (A._pino) A._pino.rotation.set(0, 0, 0); A._ge = null; A._ol = null; A._gk = 0; A._gu = null; A._cy = 0; A._cz = 0; A.cabTrava = false; } D.atores = []; D.fala = D.ouve = null; for (const A of (D.figs || []).splice(0)) { try { api.descartarPessoa(A); } catch (e) { /* nada */ } } document.documentElement.classList.remove('dirCena'); }
    return { get on() { return D.on; }, abrir, fechar, cam, quadro, antesDaFala, corpo, abraco, aperto, plano, seguir, girar, atuar, olhar, chegarPerto, cabeca, tween, gente, por, andarAte, sentarNo, levantarDo, sentarChao, levantarChao, descer, camera, detalhe, naMao, chao, confete, _D: D, GESTOS: G };
  }

  window.FutebolJS.registrarFase({ id: 'direcao', nome: 'Direção de cena', nucleoMinimo: '7.5.9', iniciar: async () => {}, criar });
})();
