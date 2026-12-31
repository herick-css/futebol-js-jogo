/* =====================================================================
   FUTEBOL JS · aquecimento.js · (8.4.0, pedido do Herick) DEPOIS DO HINO: OS TIMES EM CAMPO
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'aquecimento' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa: o livre.js
     (cenaCampo, na abertura, entre o hino e o último extra), com cena(id, op).
   - O PEDIDO: "as cenas de após isso, colocar algumas extras, os jogadores treinando, se exercitando, se alongando, um incentivando o outro, uma
     rodinha deles conversando, orando, alguma coisa desse tipo".
   - AS CENAS (CENAS): 'aquecer' o trote, o joelho alto e o arranque · 'alongar' a turma no gramado e as duplas · 'conversa' a roda e a palavra do capitão ·
     'oracao' cada um com a sua fé · 'incentivo' testa com testa, peito no peito e o abraço no goleiro · 'goleiro' a trave, o travessão e as defesas ·
     'mao' os dois times se cumprimentam em fila · 'bobinho' a roda de passe · 'ritual' o de quem é o destaque · 'mascotes' as crianças de mãos dadas.
   - São os PRÓPRIOS jogadores da partida (as malhas deles), com os atos do vestiario.js: o passo sai da distância andada. No fim, soltar() devolve a pose
     e o livre.js devolve o lugar de cada um. Quem não está na cena fica ao fundo, no lugar do início do jogo, ou some (op.esconde).
   - Desempenho: nenhum boneco novo, a não ser o preparador (1 a 2) e as crianças (até 4).
   - (9.5.0, pedido do Herick) Filas do cumprimento a 1,08 m e a bola do goleiro volta para o preparador.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const t = (k, ...a) => { let s = T(k); a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s.replace(/([^.])\.\.(?!\.)/g, '$1.'); };
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, suave = (k) => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
  const TX = {
    aquecer: X('Os últimos minutos de aquecimento', 'The last minutes of the warm-up', 'Los últimos minutos de calentamiento', 'Gli ultimi minuti di riscaldamento', 'Les dernières minutes d’échauffement'),
    alongar: X('Alongamento: ninguém quer sentir a perna hoje', 'Stretching: nobody wants a cramp today', 'Estiramientos: hoy nadie quiere un calambre', 'Stretching: oggi nessuno vuole i crampi', 'Étirements : personne ne veut de crampe aujourd’hui'),
    conversa: X('A última roda antes do apito: {0} fala', 'The last huddle before the whistle: {0} speaks', 'La última ronda antes del pitazo: habla {0}', 'L’ultimo cerchio prima del fischio: parla {0}', 'Le dernier cercle avant le coup de sifflet : {0} parle'),
    oracao: X('Cada um com a sua fé', 'Everyone with their own faith', 'Cada uno con su fe', 'Ognuno con la sua fede', 'Chacun avec sa foi'),
    incentivo: X('Um puxa o outro: hoje é dia', 'Lifting each other up: today is the day', 'Uno anima al otro: hoy es el día', 'Ci si carica a vicenda: oggi è il giorno', 'On se motive : c’est le grand jour'),
    goleiro: X('{0} e a conversa de sempre com a trave', '{0} and the usual chat with the goalposts', '{0} y la charla de siempre con el arco', '{0} e la solita chiacchierata con i pali', '{0} et sa discussion habituelle avec les poteaux'),
    mao: X('O cumprimento: respeito antes da disputa', 'The handshake: respect before the battle', 'El saludo: respeto antes de la disputa', 'La stretta di mano: rispetto prima della sfida', 'La poignée de main : le respect avant le duel'),
    bobinho: X('A roda de passe para sentir a bola', 'A passing circle to get a feel for the ball', 'El rondo para sentir la pelota', 'Il torello per sentire la palla', 'Le toro pour sentir le ballon'),
    ritual: X('{0}: o mesmo ritual de todo jogo', '{0}: the same ritual every match', '{0}: el mismo ritual de cada partido', '{0}: lo stesso rituale ogni partita', '{0} : le même rituel à chaque match'),
    mascotes: X('Entrar de mãos dadas: um dia que eles não esquecem', 'Hand in hand: a day they won’t forget', 'De la mano: un día que no olvidarán', 'Mano nella mano: un giorno che non dimenticheranno', 'Main dans la main : un jour qu’ils n’oublieront pas'),
  };
  const FILHO = X('{0} entra em campo com você', '{0} walks out with you', '{0} sale a la cancha contigo', '{0} entra in campo con te', '{0} entre sur le terrain avec toi');   // (9.12.0)
  let VS = null, CH = null;
  async function preparar() { VS = VS || await Fases.carregar('vestiario'); CH = CH || await Fases.carregar('chegada'); await CH.preparar(); }

  // ================================================================== O PALCO: os jogadores de verdade viram atores
  function palco(op) {
    const S = { op, atores: [], usados: new Set(), novos: [], extras: [] };
    const linha = op.time.filter((p) => p.mesh && !p.out), gk = linha.find((p) => p.role === 'GK'), eu = linha.find((p) => p.isUser || p.voce), campo = linha.filter((p) => p !== gk);
    S.eu = eu; S.gk = gk; S.L = (eu && eu !== gk ? [eu] : []).concat(campo.filter((p) => p !== eu));   // os de linha, com o jogador primeiro
    S.nome = (p) => (p ? (p.isUser || p.voce ? op.nomeVoce || p.name : p.name) : '');
    S.cap = linha.find((p) => p.dados && p.dados.capitao && p !== gk) || S.L[1] || S.L[0];
    S.ator = (p, x, z, ang) => { const a = VS.ator(p.mesh, x, z, ang); a.p = p; S.usados.add(p); S.atores.push(a); a.grupo = S.atores; return a; };
    S.novo = (m, x, z, ang, esc) => { if (m.etiqueta) m.etiqueta.visible = false; ATLETAS.delete(m); if (m.raiz.parent !== scene) scene.add(m.raiz); try { if (!m.fundido) fundirAtleta(m); m.sombra.layers.set(0); } catch (e) { /* desenha em partes */ } if (esc) m.raiz.scale.setScalar(esc); S.novos.push(m); const a = VS.ator(m, x, z, ang); S.atores.push(a); a.grupo = S.atores; return a; };
    S.bola = () => { let b; try { b = ball.mesh.clone(); b.visible = true; } catch (e) { b = VS.malha((L) => L.caixa(0.22, 0.22, 0.22, 0xf4f4f0, 0, 0, 0)); } b.userData.dela = true; scene.add(b); S.extras.push(b); return b; };
    S.quadro = (tt) => { for (const a of S.atores) { a.quadro(tt); a.m.raiz.visible = !(a.some && a.some(tt)); if (a.p) { a.p.x = a.x; a.p.z = a.z; a.p.angle = a.ang; } } };
    S.planos = (L) => (tt) => { let i = 0; while (i < L.length - 1 && tt >= L[i][0]) i++; const a0 = i ? L[i - 1][0] : 0, c = L[i][1](lim((tt - a0) / (L[i][0] - a0), 0, 1), tt); camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); };
    S.fechar = () => { for (const a of S.atores) if (a.p) { VS.soltar(a.p.mesh); a.p.mesh.raiz.visible = true; } for (const m of S.novos) descartarBoneco(m.raiz); for (const b of S.extras) { scene.remove(b); if (!b.userData.dela && b.geometry) b.geometry.dispose(); } };
    return S;
  }
  // a mão de um ator num ponto do mundo (o cumprimento, a mão dada): lado -1 esquerda, 1 direita; k de 0 a 1 mistura com a pose
  function maoEm(a, lado, wx, wy, wz, k) {
    const dx = wx - a.x, dz = wz - a.z, c = cos(a.ang), s = sin(a.ang), e = a.m.raiz.scale.y || 1, loc = [(dx * c + dz * s) / e, wy / e, (-dx * s + dz * c) / e], b = lado > 0 ? a.m.bracoD : a.m.bracoE;
    const r = VS._t.ik(lado, loc, [-0.2, -0.8, lado * 0.7]), cot = b.cotovelo ? b.cotovelo.rotation : { x: 0, z: 0 }, q = suave(k);
    b.rotation.set(mix(b.rotation.x, r[1], q), 0, mix(b.rotation.z, r[0], q)); usarCotovelo(b, mix(cot.x, r[2], q) || 0.001, mix(cot.z, r[3], q) || 0.001);
  }
  const preparador = (S, n, x, z, ang) => S.novo(CH.servico('fiscal', n), x, z, ang);

  const CENAS = {
    // o trote de frente para a câmera, o joelho alto no lugar e o arranque
    aquecer(op) {
      const S = palco(op), N = Math.min(8, S.L.length), T1 = 3.2, T2 = 6.0, F = 8.8, pr = preparador(S, 21, -15.4, -4.6, 0); pr.anda(0, [[-6.6, -4.6]], 2.7, 0.9, 'palmas'); pr.faz(T1, 'fala', 1.2); pr.faz(4.6, 'palmas', 1.2); pr.faz(T2, 'aponta', 0);
      for (let i = 0; i < N; i++) { const f = i % 4, l = Math.floor(i / 4), z = -2.7 + f * 1.45, x0 = -16 - l * 1.7, a = S.ator(S.L[i], x0, z, 0); a.r = (i * 0.37) % 1; const c = a.anda(0, [[x0 + 8.8, z]], 2.75, 0, 'skipping'); a.faz(T1 + 1.45 + l * 0.1, 'polichinelo'); a.fase2 = -7 * (T1 + 1.45); a.faz(T2 - 0.1, 'base'); a.anda(T2 + 0.55 + f * 0.03 + l * 0.28, [[x0 + 24, z + (f - 1.5) * 0.25]], 5.4, 0, 'cintura'); a.c = c; }
      return { S, dur: F, som: 0.55, cam: S.planos([[T1, (k, tt) => { const x = -16 + 2.75 * Math.min(tt, 3.2); return [x + 6.0 - k * 0.7, 1.25 + k * 0.3, -1.6 + k * 1.2, x, 1.1, -0.6]; }], [T2, (k) => [-3.6 - k * 0.6, 0.85 + k * 0.5, 2.6 - k * 1.9, -8.0, 1.05, -0.7]], [F, (k) => [-2.6 + k * 4.4, 1.0, 4.9 - k * 0.5, -6.8 + k * 8.6, 1.0, -0.9]]]) };
    },
    // o meio círculo no gramado (cada um num alongamento) e as duplas
    alongar(op) {
      const S = palco(op), P = ['afundo', 'borboleta', 'coxa', 'chao', 'alonga', 'borboleta', 'frente'], N = Math.min(7, S.L.length - 0), T1 = 4.0, F = 8.6, cx = -9, cz = -2; const R = 2.9;
      for (let i = 0; i < Math.min(N, 5); i++) { const an = -PI * 0.92 + i * PI * 0.84 / 4 + PI, a = S.ator(S.L[i], cx + cos(an) * R, cz + sin(an) * R, an + PI); a.faz(-1, P[i]); }
      const pr = preparador(S, 23, cx - 0.2, cz - 0.9, PI / 2); pr.faz(-1, 'alonga'); pr.r = 0.2; pr.faz(2.4, 'aponta', PI / 2 + 0.5); pr.faz(3.4, 'palmas', PI / 2);
      const L = S.L.slice(5, 9).concat(S.gk ? [S.gk] : []); [[0, 1, cx + 6.2, cz + 0.2, -PI / 2 + 0.35], [2, 3, cx + 8.9, cz + 1.6, -PI / 2 - 0.25]].forEach(([i, j, x, z, an]) => { if (!L[i] || !L[j]) return; const a = S.ator(L[i], x, z, an), b = S.ator(L[j], x - cos(an) * 0.62, z - sin(an) * 0.62, an); a.faz(-1, 'chao'); a.r = 0.1; b.faz(-1, 'empurraBaixo'); b.parte = a; });
      if (L[4]) { const g = S.ator(L[4], cx + 4.4, cz + 2.6, -0.8); g.faz(-1, 'quadril'); }
      return { S, dur: F, som: 0.45, cam: S.planos([[T1, (k) => [cx - 3.9 + k * 2.6, 1.15 + k * 0.35, cz - 4.2 + k * 0.4, cx + 0.2, 0.75, cz + 1.4]], [F, (k) => [cx + 6.0 + k * 1.3, 1.0 + k * 0.15, cz - 3.3 + k * 0.3, cx + 7.1 + k * 0.4, 0.72, cz + 0.8]]]) };
    },
    // a roda no gramado: o capitão no meio, as mãos juntas e o grito
    conversa(op) {
      const S = palco(op), cap = S.cap, L = [cap].concat(S.gk ? [S.gk] : [], S.L.filter((p) => p !== cap)).slice(0, 10), n = L.length, cx = -8, cz = -1.5, R = 1.72, A = []; const F = 9.2;
      L.forEach((p, i) => { const an = i / n * 2 * PI + 0.2, a = S.ator(p, cx + cos(an) * (R + 1.3), cz + sin(an) * (R + 1.3), an + PI); a.anda(0, [[cx + cos(an) * R, cz + sin(an) * R]], 1.5, an + PI, 'roda'); a.an = an; a.faz(5.2, 'centro'); A.push(a); });
      const c = A[0]; c.faz(2.0, 'rodaFala'); c.faz(5.2, 'centro');
      return { S, dur: F, som: 0.35, quadro: (tt) => { for (const a of A) { a.sobe = tt > 6.6; a.pula = false; if (tt > 5.2 && tt < 7.0) { const r = mix(mix(R, 1.27, suave((tt - 5.2) / 0.5)), 1.75, suave((tt - 6.75) / 0.25)); a.atos[a.atos.length - 1].x = cx + cos(a.an) * r; a.atos[a.atos.length - 1].z = cz + sin(a.an) * r; } } if (tt > 7.0 && !S.v) { S.v = true; A.forEach((a) => a.faz(7.0 + a.r * 0.12, 'vibra')); } }, cam: S.planos([[2.3, (k) => [cx + 5.2 - k * 1.2, 2.5 - k * 0.5, cz - 3.6 + k * 0.6, cx, 1.05, cz]], [5.1, (k) => { const an = 0.2 + 1.1 * (1 - suave(k * 1.6)); return [cx - cos(an) * 0.5, 0.72, cz - sin(an) * 0.5, cx + cos(an) * 1.2, 1.5, cz + sin(an) * 1.2]; }], [F, (k) => [cx - 2.4 - k * 0.8, 3.4 - k * 1.1, cz - 2.9 - k * 1.0, cx, 1.15, cz]]]) };
    },
    // a fé de cada um: o que se ajoelha sozinho, os três abraçados e quem aponta para o céu
    oracao(op) {
      const S = palco(op), L = S.L, F = 9.6, cx = -9, cz = -2, a = S.ator(L[0], cx, cz, -PI / 2 + 0.25); a.faz(-1, 'joelhoUm'); a.faz(2.5, 'parado'); a.faz(2.9, 'sinal'); 
      const tr = L.slice(1, 4).map((p, i) => { const b = S.ator(p, cx + 7 + (i - 1) * 0.98, cz + 0.6, -PI / 2); b.faz(-1, 'ajoelhaJunto'); b.i = i; b.faz(7.0 + i * 0.1, 'ajoelhaJunto'); return b; }); const d = L[4] && S.ator(L[4], cx + 12.4, cz - 0.4, -PI / 2 - 0.3); if (d) { d.faz(-1, 'tocaGrama'); d.faz(6.9, 'tocaGrama'); d.faz(8.3, 'ceu'); }
      const e = L[5] && S.ator(L[5], cx + 3.6, cz + 5.4, -PI / 2); if (e) e.faz(-1, 'reza'); const f = L[6] && S.ator(L[6], cx - 3.2, cz + 4.6, -PI / 2 + 0.4); if (f) f.faz(-1, 'ceu');
      return { S, dur: F, som: 0.2, cam: S.planos([[4.8, (k) => [cx - 2.4 + k * 2.0, 0.95 + k * 0.55, cz - 2.5 - k * 0.1, cx, 0.95 + k * 0.4, cz]], [7.2, (k) => [cx + 9.8 - k * 1.6, 1.0, cz - 2.8, cx + 7, 0.85, cz + 0.5]], [F, (k) => [cx + 11.0 + k * 0.4, 0.95 + k * 0.5, cz - 3.0, cx + 12.4, 0.95 + k * 0.55, cz - 0.4]]]) };
    },
    // um puxando o outro
    incentivo(op) {
      const S = palco(op), L = S.L, cap = S.cap, jov = L.find((p) => p !== cap) || L[1], R = L.filter((p) => p !== cap && p !== jov), F = 9.6, cx = -9, cz = -2;
      const a = S.ator(cap, cx - 1.1, cz, 0), b = S.ator(jov, cx + 0.5, cz, PI); a.anda(0, [[cx - 0.5, cz]], 1.2, 0, 'testa'); b.faz(-1, 'cintura'); b.faz(1.0, 'testa2'); a.faz(2.9, 'tapa'); b.faz(2.9, 'palmas');
      if (R[1]) { const c = S.ator(R[0], cx + 5.0, cz + 0.4, 0), d = S.ator(R[1], cx + 9.4, cz + 0.4, PI), e = c.anda(3.0, [[cx + 6.85, cz + 0.4]], 3.4, 0, 'parado'); d.anda(3.0, [[cx + 7.55, cz + 0.4]], 3.4, PI, 'parado'); c.faz(e, 'peitoral'); d.faz(e, 'peitoral'); c.faz(e + 0.75, 'vibra'); d.faz(e + 0.75, 'grito'); }
      if (S.gk) { const g = S.ator(S.gk, cx + 14, cz, -PI / 2 + 0.2); g.faz(-1, 'luvas'); g.faz(7.2, 'braco2'); R.slice(2, 6).forEach((p, i) => { const an = [0.15, 2.7, 0.9, 2.0][i], q = S.ator(p, cx + 14 + cos(an) * 3.6, cz + sin(an) * 3.2, an + PI); q.anda(5.9 + i * 0.14, [[cx + 14 + cos(an) * 1.22, cz + sin(an) * 1.18]], 2.6, an + PI, i % 2 ? 'vibra' : 'palmas'); }); }
      return { S, dur: F, som: 0.5, cam: S.planos([[3.3, (k) => [cx + 0.4 - k * 0.5, 1.6, cz - 2.5 + k * 0.7, cx + 0.04, 1.42, cz]], [5.9, (k) => [cx + 7.2, 1.0 + k * 0.1, cz - 3.5 + k * 0.5, cx + 7.2, 1.35, cz + 0.4]], [F, (k) => [cx + 14.9 - k * 1.2, 1.7 - k * 0.15, cz - 3.4 + k * 0.5, cx + 14, 1.28, cz + 0.1]]]) };
    },
    // o goleiro: o travessão, a trave e as bolas do preparador
    goleiro(op) {
      const S = palco(op), g = S.gk; if (!g) return CENAS.aquecer(op); const lado = op.gol || 1, HL = HALF_L, xg = lado * HL, fr = lado > 0 ? PI : 0, F = 9.8, gw = (typeof GOAL_HALF === 'number' ? GOAL_HALF : typeof GOL_L === 'number' ? GOL_L / 2 : 3.66);
      const a = S.ator(g, xg - lado * 0.22, -1.0, fr); a.faz(-1, 'parado'); a.faz(0.35, 'trave'); a.faz(1.6, 'parado'); const c = a.anda(1.8, [[xg - lado * 0.35, -gw + 0.62]], 1.7, -PI / 2, 'tocaPoste'); a.faz(c + 1.0, 'peito', fr); const c2 = a.anda(4.9, [[xg - lado * 1.0, 0]], 1.9, fr, 'base'); const pr = preparador(S, 25, xg - lado * 7.6, 0.2, lado > 0 ? 0 : PI); pr.faz(-1, 'segura'); const b = S.bola(), lan = [6.3, 7.5, 8.6], alvo = [[0.62, 1.5], [-0.66, 1.12], [0.1, 1.86]]; lan.forEach((q) => { pr.faz(q - 0.2, 'arremessa'); pr.faz(q + 0.5, 'segura'); a.faz(q + 0.28, 'agarra'); a.faz(q + 0.92, 'base'); });
      return { S, dur: F, som: 0.45, quadro: (tt) => { let i = -1; for (let q = 0; q < 3; q++) if (tt >= lan[q]) i = q; const m0 = [pr.x + lado * 0.45, 1.06, pr.z]; if (i < 0 || tt > lan[i] + 1.1) { b.position.set(...m0); a.alvo = null; return; } const k = lim((tt - lan[i]) / 0.46, 0, 1), w = [a.x - lado * 0.44, alvo[i][1], a.z + alvo[i][0] * lado]; const v = tt > lan[i] + 0.7 ? suave((tt - lan[i] - 0.7) / 0.4) : 0; b.position.set(mix(mix(m0[0], w[0], k), m0[0], v), mix(mix(m0[1] + 0.4, w[1], k) + sin(k * PI) * 0.35, m0[1], v) + sin(v * PI) * 0.5, mix(mix(m0[2], w[2], k), m0[2], v)); b.rotation.z = -tt * 9 * (k < 1 ? 1 : 0); a.alvo = w; a.kAlvo = lim((tt - lan[i] - 0.16) / 0.26, 0, 1) * (1 - lim((tt - lan[i] - 0.78) / 0.2, 0, 1)); }, depois: () => { if (a.alvo) { maoEm(a, 1, a.alvo[0], a.alvo[1], a.alvo[2] + 0.12, a.kAlvo); maoEm(a, -1, a.alvo[0], a.alvo[1], a.alvo[2] - 0.12, a.kAlvo); } },
        cam: S.planos([[1.9, (k) => [xg - lado * (3.4 - k * 0.3), 1.0, 1.0 - k * 0.5, xg, 1.72, -1.0]], [4.9, (k) => [xg - lado * (2.7 - k * 0.5), 1.45, -gw + 2.2 - k * 0.5, xg - lado * 0.2, 1.25, -gw + 0.7]], [F, (k) => [xg - lado * (4.5 - k * 0.5), 1.25 + k * 0.15, 2.7 - k * 0.7, xg - lado * 1.3, 1.22, 0]]]) };
    },
    // os dois times passam em fila, mão com mão
    mao(op) {
      const S = palco(op), A = (S.eu && S.eu !== S.gk ? [S.eu] : []).concat([S.gk].concat(S.L).filter((p) => p && p !== S.eu)).slice(0, 9), B = op.outro.filter((p) => p.mesh && !p.out).slice(0, 9), x0 = -14, esp = 1.24, F = 8.4;
      const fa = A.map((p, i) => { const a = S.ator(p, x0 - 1.8 - i * esp, -0.54, 0); a.anda(0, [[x0 + 24 - i * esp, -0.54]], 1.08, 0, 'parado'); return a; }), fb = B.map((p, i) => { const b = S.ator(p, x0 + 1.4 + i * esp, 0.54, PI); b.anda(0, [[x0 - 22 + i * esp, 0.54]], 0.62, PI, 'parado'); return b; });   // (9.5.0) as filas a 1,08 m uma da outra: a 72 cm o braço de um passava por dentro do peito do outro
      return { S, dur: F, som: 0.6, depois: () => { for (const a of fa) for (const b of fb) { const d = Math.abs(a.x - b.x); if (d > 0.62) continue; const k = 1 - Math.max(0, d - 0.18) / 0.44, wx = (a.x + b.x) / 2, y = 1.0 + 0.16 * k; maoEm(a, 1, wx - 0.03, y, 0, k); maoEm(b, 1, wx + 0.03, y, 0, k); } }, cam: S.planos([[4.0, (k, tt) => [x0 + 2.6 + tt * 0.25, 1.55 + k * 0.15, -3.1 + k * 0.4, x0 + 0.5 + tt * 0.2, 1.2, 0]], [F, (k, tt) => { const a = fa[0]; return [a.x + 2.5 - k * 0.6, 1.5, -2.0 + k * 0.4, a.x + 0.3, 1.32, 0]; }]]) };
    },
    // a roda de passe com um no meio
    bobinho(op) {
      const S = palco(op), n = Math.min(6, S.L.length - 1), cx = -8, cz = -1.6, R = 2.5, A = [], F = 8.6, b = S.bola(), seq = [0, 2, 5, 3, 1, 4, 2, 0, 3, 5, 1], per = 0.74; for (let i = 0; i < n; i++) { const an = i / n * 2 * PI + 0.4, a = S.ator(S.L[i], cx + cos(an) * R, cz + sin(an) * R, an + PI); a.faz(-1, 'toque'); A.push(a); }
      const m = S.ator(S.L[n], cx, cz, 0); m.faz(-1, 'marca'); const quem = (k) => A[seq[((k % seq.length) + seq.length) % seq.length] % n], pe = (a) => [a.x + cos(a.ang) * 0.4, a.z + sin(a.ang) * 0.4], ultimo = Math.floor(6.6 / per);
      A.forEach((a) => a.faz(6.9 + a.r * 0.2, ['palmas', 'vibra', 'cintura'][Math.floor(a.r * 3)])); m.faz(6.75, 'vibra');
      return { S, dur: F, som: 0.45, quadro: (tt) => { const q = tt / per, k = Math.min(Math.floor(q), ultimo), f = lim(q - k, 0, 1), P = quem(k), Q = quem(k + 1), p = pe(P), s = k === ultimo ? [m.x + 0.35, m.z] : pe(Q); b.position.set(mix(p[0], s[0], suave(f * 0.98)), 0.11 + (k % 3 === 1 ? sin(f * PI) * 0.35 : 0), mix(p[1], s[1], suave(f * 0.98))); b.rotation.set(tt * 9, 0, -tt * 6); for (const a of A) { a.chute = tt > 6.8 ? 0 : a === P ? Math.max(0, 1 - f * 3) : a === Q ? Math.max(0, (f - 0.75) / 0.25) : 0; a.olho = tt < 6.8 ? b.position : m; }
        if (tt < 6.8) { const an = Math.atan2(b.position.z - cz, b.position.x - cx), u = m.atos[m.atos.length > 2 ? 1 : 0]; u.ang = u.ang0 = an; const r = 0.75; u.x += (cx + cos(an) * r - u.x) * 0.09; u.z += (cz + sin(an) * r - u.z) * 0.09; m.atos[0].x = u.x; m.atos[0].z = u.z; if (m.atos[2]) { m.atos[2].x = u.x; m.atos[2].z = u.z; m.atos[2].ang = m.atos[2].ang0 = an; } } }, cam: S.planos([[3.4, (k) => [cx + 4.6 - k * 0.8, 1.9 - k * 0.5, cz - 4.2 + k * 0.6, cx, 0.8, cz]], [6.4, (k) => { const an = 2.5 + k * 0.7; return [cx + cos(an) * 3.9, 2.35, cz + sin(an) * 3.9, cx, 0.6, cz]; }], [F, (k) => [cx - 3.4 + k * 0.5, 1.6 + k * 0.3, cz - 3.6, cx, 1.05, cz]]]) };
    },
    // o destaque: a chuteira, a mão na grama, o sinal da cruz e os pulinhos
    ritual(op) {
      const S = palco(op), p = (op.foco && op.time.includes(op.foco) && op.foco) || S.L[0], cx = -9, cz = -2, F = 9.4, a = S.ator(p, cx, cz, -PI / 2 + 0.2); S.foco = p; a.faz(-1, 'amarra'); a.faz(2.7, 'parado'); a.faz(3.0, 'tocaGrama'); a.faz(4.4, 'sinal'); a.faz(6.3, 'ceu'); a.faz(7.4, 'solta'); S.L.filter((q) => q !== p).slice(0, 5).forEach((q, i) => { const b = S.ator(q, cx + [-5, -2.6, 3.2, 5.4, 7.6][i], cz + [4.2, 6.2, 4.6, 6.4, 4.0][i], -PI / 2 + (i - 2) * 0.2); b.faz(-1, ['coxa', 'solta', 'alonga', 'skipping', 'cintura'][i]); });
      return { S, dur: F, som: 0.5, cam: S.planos([[2.8, (k) => [cx + 1.5 - k * 0.3, 0.62 + k * 0.1, cz - 2.2 + k * 0.15, cx + 0.06, 0.74, cz - 0.25]], [6.2, (k) => [cx - 1.6 + k * 1.3, 1.25 + k * 0.25, cz - 2.7 + k * 0.4, cx, 0.95 + k * 0.4, cz]], [F, (k) => [cx + 0.7 - k * 0.5, 0.65, cz - 2.2 - k * 1.2, cx, 1.45, cz]]]) };
    },
    // as crianças que entram com o time
    mascotes(op) {
      const S = palco(op), fi = op.filho && S.eu ? op.filho : null, R4 = fi ? S.L.filter((p) => p !== S.eu) : S.L, L = fi ? [R4[0], S.eu, R4[1], R4[2]].filter(Boolean) : R4.slice(0, 4), cx = -8, cz = -2.4, F = 8.2, U = op.uni; if (fi) { S.filho = fi; if (fi.viu) fi.viu(); }   // (9.12.0) com o filho: o jogador e ele são o par do meio, o que a câmera mostra de perto
      const G = L.map((p, i) => { const x = cx + (i - 1.5) * 1.75, a = S.ator(p, x, cz, -PI / 2); a.faz(-1, 'parado'); const k = S.novo(op.crianca(i, fi && i === 1 ? fi : null), x + 0.76, cz - 0.05, -PI / 2, fi && i === 1 ? fi.esc : 0.64 + (i % 2) * 0.05); k.faz(-1, 'parado'); return [a, k]; });
      const [a, k] = G[1]; a.faz(2.8, 'agacha', 0); k.faz(2.9, 'parado', PI); k.faz(3.9, 'toca', PI); a.faz(3.9, 'maoBaixa', 0); a.faz(6.0, 'parado', -PI / 2); k.faz(6.1, 'vibra', -PI / 2); G.forEach(([p, c], i) => { if (i !== 1) { c.faz(1.0 + i * 0.4, 'acena'); c.faz(3.2 + i * 0.3, 'parado'); c.faz(6.2 + i * 0.1, 'vibra'); p.faz(6.4, 'palmas'); p.olho = c; } });
      return { S, dur: F, som: 0.55, depois: (tt) => { for (let i = 0; i < G.length; i++) { const [p, c] = G[i], k2 = i === 1 ? 1 - suave((tt - 2.5) / 0.3) : 1 - suave((tt - 6.0) / 0.3); if (k2 > 0.02) { const wx = p.x + 0.44, wz = p.z - 0.06; maoEm(p, 1, wx, 0.78, wz, k2); maoEm(c, -1, wx, 0.78, wz, k2); } } }, cam: S.planos([[2.7, (k) => [cx - 3.4 + k * 1.8, 1.0, cz - 3.6, cx, 1.0, cz]], [5.9, (k) => { const x = cx - 0.875 + 0.38; return [x + 0.3 - k * 0.4, 0.95, cz - 2.2 + k * 0.3, x, 0.88, cz]; }], [F, (k) => [cx + 2.6 - k * 1.4, 0.9 + k * 0.5, cz - 4.2 - k * 0.6, cx, 1.05, cz]]]) };
    },
  };
  const poses = () => { const PO = VS.PO; if (PO.testa2) return; Object.assign(PO, {
    testa2: (c) => ({ lean: -0.14, cab: -0.14, mE: [0.36, 1.18, -0.24], mD: [0.36, 1.12, 0.26], pE: [-0.1, -0.7, -1], pD: [-0.1, -0.7, 1] }),
    tapa: (c, a, l) => { const k = Math.max(0, sin(lim(l % 0.9, 0, 0.45) / 0.45 * PI)); return { lean: -0.06, mD: [mix(0.2, 0.46, k), mix(1.45, 1.18, k), mix(0.5, 0.1, k)], mE: [0.05, 0.86, -0.4], pD: [-0.2, -0.6, 1] }; },
    braco2: (c) => ({ cab: 0.12, mE: [0.1, 1.34, -0.8], mD: [0.1, 1.34, 0.8], pE: [-0.4, -1, 0], pD: [-0.4, -1, 0], y: Math.max(0, sin(c * 6)) * 0.03 }),
    empurraBaixo: (c) => { const s = (sin(c * 1.3 + 0.6) + 1) / 2; return { y: -0.34, lean: -0.42 - s * 0.12, cab: 0.06, lLz: 1.2, jL: -1.5, lRz: 0.25, jR: -1.35, mE: [0.46, 0.92 - s * 0.05, -0.2], mD: [0.46, 0.92 - s * 0.05, 0.2], pE: [-0.2, -0.5, -1], pD: [-0.2, -0.5, 1] }; },
    ajoelhaJunto: (c, a) => ({ y: -0.31, lean: -0.1, cab: -0.36, lLz: 0.12, lRz: 0.12, jL: -1.66, jR: -1.66, mE: a.i === 0 ? [0.34, 0.86, -0.05] : [0.02, 0.98, -0.9], mD: a.i === 2 ? [0.34, 0.86, 0.05] : [0.02, 0.98, 0.9], pE: [-0.4, -0.6, -0.6], pD: [-0.4, -0.6, 0.6] }),
    erguePunho: (c) => ({ cab: 0.24, lean: -0.05, mD: [0.18, 1.8, 0.3], mE: [0.05, 0.9, -0.36], pD: [0, -0.2, 1], pE: [-0.4, 0, -1], y: Math.max(0, sin(c * 7)) * 0.04 }),
    tocaPoste: (c) => ({ cab: -0.12, lean: -0.03, mD: [0.5, 1.34, 0.12], mE: [0.05, 0.86, -0.4], pD: [-0.2, -0.8, 1] }),
    agarra: (c) => ({ y: -0.04, lean: -0.1, cab: 0.1, lLz: 0.35, lRz: 0.3, jL: -0.5, jR: -0.5, lLx: 0.22, lRx: -0.22, mE: [0.42, 1.3, -0.14], mD: [0.42, 1.3, 0.14], pE: [-0.1, -0.6, -1], pD: [-0.1, -0.6, 1] }),
    rodaFala: (c, a) => Object.assign({}, PO.roda(c, a), { cab: -0.16 + sin(c * 6) * 0.05, lean: -0.24 + sin(c * 3) * 0.03 }),
    marca: (c) => { const f = c * 9; return { y: -0.1 + Math.abs(sin(f)) * 0.04, lean: -0.26, cab: -0.16, lLz: 0.4 + Math.max(0, sin(f)) * 0.3, lRz: 0.4 + Math.max(0, -sin(f)) * 0.3, jL: -0.7 - Math.max(0, sin(f)) * 0.4, jR: -0.7 - Math.max(0, -sin(f)) * 0.4, mE: [0.2, 0.92, -0.56], mD: [0.2, 0.92, 0.56] }; },
    amarra: (c) => { const q = sin(c * 8) * 0.045; return { y: -0.36, lean: -0.72, cab: -0.12, lLz: 1.5, jL: -1.55, lRz: 0.1, jR: -1.85, mE: [0.5, 0.2 + q, -0.2], mD: [0.5, 0.2 - q, -0.04], pE: [0, 0.2, -1], pD: [0, 0.2, 1] }; },
    maoBaixa: (c) => Object.assign({}, PO.agacha(c), { mD: [0.5, 0.92, 0.12], pD: [-0.2, -0.8, 1] }),
  }); };
  // op: { time, outro (listas de jogadores da partida), uni, nomeVoce, foco, gol (o lado do gol de quem aquece: 1 ou -1), crianca(i) }. Devolve { dur, leg, som, usados, quadro(t), fechar }
  async function cena(id, op) {
    await preparar(); poses(); const C = CENAS[id](op), S = C.S, nome = id === 'conversa' ? S.nome(S.cap) : id === 'goleiro' ? S.nome(S.gk) : id === 'ritual' ? S.nome(S.foco) : '';
    return { S, dur: C.dur, som: C.som, leg: S.filho ? t(FILHO, S.filho.nome) : t(TX[id], nome), usados: S.usados, quadro: (tt) => { if (C.quadro) C.quadro(tt); S.quadro(tt); if (C.depois) C.depois(tt); C.cam(tt); }, fechar: S.fechar };
  }
  const lista = (op) => Object.keys(CENAS).filter((k) => (k !== 'goleiro' || op.time.some((p) => p.role === 'GK' && !p.out)) && (k !== 'mascotes' || op.crianca));
  window.FutebolJS.registrarFase({ id: 'aquecimento', nome: 'Depois do hino', nucleoMinimo: '9.5.0', iniciar: async () => {}, cena, lista, preparar, maoEm, palco, poses, _t: { CENAS } });
})();
