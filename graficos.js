/* =====================================================================
   FUTEBOL JS · graficos.js · versão 8.1.5
   OS MODOS DE GRÁFICOS "Bonito" e "O melhor" (pedido do Herick), valendo para o jogo todo.
   ---------------------------------------------------------------------
   Quem chama: o GRAFICOS do jogo.js. Este arquivo só é baixado por quem sai do Padrão; no Padrão nada daqui existe nem roda.
     window.GraficosJogo.criar() -> { definir(nivel), desenhar(dt), nivel, info() }
     nivel 0 = Padrão (o desenho de sempre), 1 = Bonito, 2 = O melhor.
   Como funciona: o jogo inteiro usa UM renderizador, UMA cena, UM sol e UM ponto que desenha (o frame do jogo.js). O desenhar()
     entra no lugar do renderer.render: guarda as luzes que o jogo pôs, clareia/esquenta do jeito do modo, desenha e DEVOLVE tudo como
     estava. Assim nenhum outro arquivo precisa saber dos modos (cidade, cidade grande, interiores, cenas, partida).
   Onde está o jogo (lugar): 'campo' (partida e cenas no estádio), 'rua' (cidadezinha), 'mapa' (a maquete da cidade grande),
     'dentro' (interiores) e 'outro' (a casa da Fase 1 e 2, o criador). A cidade conta pelo TempoCidade.lugar() (cidade.js).

   BONITO (quase de graça: nenhum passe a mais, umas 5 chamadas de desenho):
     - luzes por horário, céu em degradê com estrelas e o brilho do sol, contraste e vinheta (CSS)
     - no campo: o gramado repintado uma vez (contraste, fiapos, uso, as poças de luz dos refletores), halo e feixe nos refletores
     - sombra comprida dos bonecos: quatro à noite no estádio, uma pelo sol de dia, a do poste mais perto na rua de noite
   O MELHOR (aparelhos fortes): tudo do Bonito e mais
     - sombra de verdade (mapa de 2048 em volta do ponto que a câmera olha), contorno de luz nos bonecos, brilho e cor final
     - 540 linhas (ou mais, se a "Qualidade gráfica" pedir) e o chão molhado refletindo quando chove (campo e rua)
   Os shaders do three são emendados UMA vez, atrás de #ifdef USE_SHADOWMAP: sem a sombra ligada (Padrão e Bonito), o que a placa
     compila é igual ao de antes.
   Se O melhor engasgar (menos de 24 quadros por segundo por 8 s seguidos), o jogo volta sozinho para o Bonito e avisa, uma vez por sessão.
   Erro aqui dentro nunca para o jogo: volta ao desenho do Padrão.
   Teste: window.__GFX_SEM_QUEDA = true desliga a volta automática (o navegador de teste não tem placa de vídeo).
   ===================================================================== */
(function () {
  'use strict';
  const T3 = window.THREE;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;

  // ---- as luzes do estádio por horário. sol: [cor, força], pos; ceu: [cor de cima, cor de baixo, força]
  const LUZ = {
    noite: { sol: [0xfff4e2, 0.84], pos: [26, 44, 22], ceu: [0xaac6ff, 0x1b3a1a, 0.66], fundo: 0x081322, halo: 1, feixe: 1 },
    tarde: { sol: [0xffab5c, 1.55], pos: [62, 22, 34], ceu: [0xc2c9f5, 0x6a583c, 0.86], fundo: 0xe59a64, halo: 0.35, feixe: 0.3 },
    dia:   { sol: [0xffefcf, 1.00], pos: [24, 52, 30], ceu: [0xdcecff, 0x4f6c38, 0.70], fundo: 0x8fc6f0, halo: 0, feixe: 0 },
  };
  // a cor final (O melhor): saturação, contraste, tom nas sombras, tom nas luzes, força e limiar do brilho, vinheta
  const COR = {
    noite:  [1.08, 1.08, 0.94, 0.98, 1.09, 1.02, 1.01, 0.99, 0.55, 0.88, 0.36],
    tarde:  [1.12, 1.08, 0.97, 0.96, 1.05, 1.07, 1.00, 0.90, 0.55, 0.82, 0.30],
    dia:    [1.10, 1.05, 0.99, 1.00, 1.03, 1.02, 1.01, 0.98, 0.28, 0.90, 0.20],
    dentro: [1.06, 1.05, 0.98, 0.99, 1.03, 1.02, 1.01, 0.98, 0.20, 0.93, 0.24],
  };

  function tela(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
  function texDe(c) { const t = new T3.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = T3.LinearFilter; return t; }

  // ---- a emenda nos shaders do three (uma vez). Os valores são Float32Array: o three não clona, então todos os materiais leem os mesmos números
  const UA = new Float32Array([0, 1, 1, 0]);          // molhado (0 a 1), largura e altura do desenho, -
  const UC = new Float32Array([0.4, 0.5, 0.65, 0]);   // a cor do céu na poça, a força do contorno dos bonecos
  const UR = new Float32Array([0.7, 0.8, 1, 0]);      // a cor do contorno
  const UD = new Float32Array([1e6, 0, 0, 0]);        // a altura onde a sombra corta o teto e o alto das paredes (interiores)
  let rtRefl = null, emendado = false;
  function emendar() {
    if (emendado) return; emendado = true;
    rtRefl = new T3.WebGLRenderTarget(4, 4);
    const L = T3.ShaderLib.lambert, D = T3.ShaderLib.depth;
    L.uniforms.gfxA = { value: UA }; L.uniforms.gfxC = { value: UC }; L.uniforms.gfxR = { value: UR }; L.uniforms.gfxRefl = { value: rtRefl };
    L.vertexShader = L.vertexShader.replace('void main() {', '#ifdef USE_SHADOWMAP\n\tvarying vec4 vGfx;\n\t#ifdef GFX_BONECO\n\t\tvarying float vRim;\n\t#endif\n#endif\nvoid main() {')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\n#ifdef USE_SHADOWMAP\n\tvGfx = vec4(worldPosition.xyz, dot(normalize(transformedNormal), viewMatrix[1].xyz));\n' +
        '\t#ifdef GFX_BONECO\n\t\t{ vec3 nv = normalize(transformedNormal); vec3 vd = normalize(-mvPosition.xyz); float ras = 1.0 - abs(dot(nv, vd)); vec3 tras = normalize((viewMatrix * vec4(-0.35, 0.75, -0.55, 0.0)).xyz); vRim = pow(ras, 1.6) * 0.55 + max(dot(nv, tras), 0.0) * ras * 0.75; }\n\t#endif\n#endif');
    L.fragmentShader = L.fragmentShader.replace('void main() {', '#ifdef USE_SHADOWMAP\n\tvarying vec4 vGfx;\n\tuniform vec4 gfxA;\n\tuniform vec4 gfxC;\n\tuniform vec4 gfxR;\n\tuniform sampler2D gfxRefl;\n\t#ifdef GFX_BONECO\n\t\tvarying float vRim;\n\t#endif\n' +
      '\tfloat gfxH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n' +
      '\tfloat gfxN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gfxH(i), gfxH(i + vec2(1.0, 0.0)), f.x), mix(gfxH(i + vec2(0.0, 1.0)), gfxH(i + vec2(1.0, 1.0)), f.x), f.y); }\n#endif\nvoid main() {')
      .replace('#include <fog_fragment>', '#ifdef USE_SHADOWMAP\n\t#ifdef GFX_BONECO\n\t\tgl_FragColor.rgb += vRim * gfxC.w * gfxR.rgb * (0.35 + gl_FragColor.rgb);\n\t#endif\n' +
        '\tif (gfxA.x > 0.01 && vGfx.w > 0.9 && vGfx.y < 0.24 && vGfx.y > -0.4) {\n' +
        '\t\tfloat poca = smoothstep(0.46, 0.74, gfxN(vGfx.xz * 0.22) * 0.7 + gfxN(vGfx.xz * 0.71) * 0.3);\n' +
        '\t\tvec2 q = gl_FragCoord.xy / gfxA.yz; q.y = 1.0 - q.y; q.x += (gfxN(vGfx.xz * 3.0) - 0.5) * 0.004 * (1.0 - poca);\n' +
        '\t\tvec4 rf = texture2D(gfxRefl, q);\n' +
        '\t\tgl_FragColor.rgb = mix(gl_FragColor.rgb, gfxC.rgb, poca * 0.16 * gfxA.x);\n' +
        '\t\tgl_FragColor.rgb = mix(gl_FragColor.rgb, rf.rgb / max(rf.a, 0.001), clamp(rf.a, 0.0, 1.0) * gfxA.x * (0.16 + 0.55 * poca)); }\n#endif\n\t#include <fog_fragment>');
    D.uniforms.gfxD = { value: UD };
    D.vertexShader = D.vertexShader.replace('void main() {', 'varying float vAlt;\nvoid main() {').replace('vHighPrecisionZW = gl_Position.zw;',
      'vHighPrecisionZW = gl_Position.zw;\n\tvec4 gfxP = vec4(transformed, 1.0);\n\t#ifdef USE_INSTANCING\n\t\tgfxP = instanceMatrix * gfxP;\n\t#endif\n\tvAlt = (modelMatrix * gfxP).y;');
    D.fragmentShader = D.fragmentShader.replace('void main() {', 'varying float vAlt;\nuniform vec4 gfxD;\nvoid main() {\n\tif (vAlt > gfxD.x) discard;');
  }

  function criar() {
    const R = renderer, C = canvas;
    let nivel = 0, quebrou = false;
    const grupo = new T3.Group(); grupo.name = 'graficos'; grupo.visible = false; scene.add(grupo);
    const cidade = () => { try { return window.TempoCidade && window.TempoCidade.lugar ? window.TempoCidade.lugar() : null; } catch (e) { return null; } };

    // ------------------------------------------------------------------ onde o jogo está e que horas são
    const A = { lugar: 'outro', horario: 'noite', clima: 'seco', noite: 0, tarde: 0, nuv: 0, molhado: 0 };
    function ambiente() {
      const c = cidade();
      A.clima = 'seco'; A.molhado = 0; A.nuv = 0;
      if (c) {
        A.lugar = c.lugar; A.horario = 'cidade'; A.noite = c.lamp; A.nuv = c.nuv;
        A.tarde = clamp((sun.color.r - sun.color.b) * 1.9, 0, 1) * (1 - c.lamp * 0.6);
        if (c.lugar === 'rua') { A.molhado = c.chuva; if (c.chuva > 0.2) A.clima = 'chuva'; }
      } else if (ESTADIO.visible && PARTIDA) {
        A.lugar = 'campo'; A.horario = LUZ[PARTIDA.horario] ? PARTIDA.horario : 'noite'; A.clima = PARTIDA.clima || 'seco';
        A.noite = A.horario === 'noite' ? 1 : 0; A.tarde = A.horario === 'tarde' ? 1 : 0; A.molhado = A.clima === 'chuva' ? 1 : 0; A.nuv = A.clima === 'seco' ? 0 : 0.8;
      } else { A.lugar = 'outro'; A.horario = ''; A.noite = 0; A.tarde = 0; }
      return A;
    }

    // ------------------------------------------------------------------ as luzes: guarda as do jogo, põe as do modo e devolve depois do desenho
    const G0 = { sc: new T3.Color(), si: 0, sp: new T3.Vector3(), hc: new T3.Color(), hg: new T3.Color(), hi: 0, bg: null, bc: new T3.Color(), fc: new T3.Color(), tp: new T3.Vector3() };
    const cT = new T3.Color(), cU = new T3.Color(), dirSol = new T3.Vector3(0, 1, 0);
    function guardar() {
      G0.sc.copy(sun.color); G0.si = sun.intensity; G0.sp.copy(sun.position); G0.hc.copy(luzCeu.color); G0.hg.copy(luzCeu.groundColor); G0.hi = luzCeu.intensity;
      G0.bg = scene.background; if (G0.bg && G0.bg.isColor) G0.bc.copy(G0.bg); if (scene.fog) G0.fc.copy(scene.fog.color);
    }
    function devolver() {
      sun.color.copy(G0.sc); sun.intensity = G0.si; sun.position.copy(G0.sp); luzCeu.color.copy(G0.hc); luzCeu.groundColor.copy(G0.hg); luzCeu.intensity = G0.hi;
      if (G0.bg && G0.bg.isColor) G0.bg.copy(G0.bc); scene.background = G0.bg; if (scene.fog) scene.fog.color.copy(G0.fc);
      sun.target.position.set(0, 0, 0); sun.target.updateMatrixWorld();
    }
    function iluminar() {
      let min = 0.3;                                                       // o sol nunca fica mais baixo que isto (seno do ângulo): a sombra não cobre a cena toda
      if (A.lugar === 'campo') {
        const L = LUZ[A.horario], chuva = A.clima === 'chuva', k = chuva ? 0.92 : 1;
        sun.color.setHex(L.sol[0]); sun.intensity = L.sol[1] * k; sun.position.set(L.pos[0], L.pos[1], L.pos[2]);
        luzCeu.color.setHex(L.ceu[0]); luzCeu.groundColor.setHex(L.ceu[1]); luzCeu.intensity = L.ceu[2] * (chuva ? 1.08 : 1);
        if (A.clima === 'neve') { sun.intensity *= 0.86; luzCeu.intensity *= 0.95; }
        cT.setHex(L.fundo); if (A.clima !== 'seco') cT.lerp(cU.setHex(A.clima === 'neve' ? 0x6a7280 : 0x3c434e), A.horario === 'noite' ? 0.35 : 0.65);
        if (G0.bg && G0.bg.isColor && scene.fog && Math.abs(G0.bc.r - G0.fc.r) + Math.abs(G0.bc.g - G0.fc.g) + Math.abs(G0.bc.b - G0.fc.b) < 0.02) { G0.bg.copy(cT); scene.fog.color.copy(cT); }   // (uma cena com o céu próprio fica com o dela)
        min = 0.25;
      } else if (A.lugar === 'rua' || A.lugar === 'mapa') {
        // de dia o sol pesa mais e o céu menos (as sombras aparecem); no fim da tarde, mais quente; de noite, mais azul e a lua mais forte
        const d = 1 - A.noite;
        sun.intensity *= mix(1.7, 1.45 + 0.3 * A.tarde - 0.4 * A.nuv, d); luzCeu.intensity *= mix(1.12, 0.84 + 0.1 * A.nuv, d);
        sun.color.lerp(cU.setHex(0xffa860), 0.28 * A.tarde * d); luzCeu.color.lerp(cU.setHex(0xb8d0ff), 0.22 * d); luzCeu.groundColor.lerp(cU.setHex(0x7a6a50), 0.25 * d);
        min = 0.42;
      } else {
        // interiores: a luz vem mais do alto (como a do teto), com o resto um pouco mais baixo
        sun.intensity *= 1.34; luzCeu.intensity *= 0.88; sun.color.lerp(cU.setHex(0xffe0b0), 0.18); luzCeu.color.lerp(cU.setHex(0xe4ecff), 0.2);
        min = 0.88;
      }
      dirSol.copy(sun.position).sub(sun.target.position); if (dirSol.lengthSq() < 1e-6) dirSol.set(0.3, 1, 0.2); dirSol.normalize();
      if (dirSol.y < min) { const h = Math.hypot(dirSol.x, dirSol.z) || 1, k = Math.sqrt(1 - min * min) / h; dirSol.set(dirSol.x * k, min, dirSol.z * k); }
      sun.position.copy(dirSol).multiplyScalar(60);
    }

    // ------------------------------------------------------------------ o céu em degradê (campo aberto e rua), com o brilho do sol e as estrelas
    const ceuU = { uHor: { value: new T3.Color() }, uAlto: { value: new T3.Color() }, uSol: { value: new T3.Vector3(0, 1, 0) }, uBrilho: { value: new T3.Color(0) }, uEst: { value: 0 }, uFaixa: { value: 0.5 } };
    const ceu = new T3.Mesh(new T3.BoxGeometry(2, 2, 2), new T3.ShaderMaterial({
      uniforms: ceuU, side: T3.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; }',
      fragmentShader: 'uniform vec3 uHor; uniform vec3 uAlto; uniform vec3 uSol; uniform vec3 uBrilho; uniform float uEst; uniform float uFaixa; varying vec3 vD;\n' +
        'float h2(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5); }\n' +
        'void main() { vec3 d = normalize(vD); float a = smoothstep(0.0, uFaixa, d.y); vec3 c = mix(uHor, uAlto, a);\n' +
        '  float s = max(dot(d, uSol), 0.0); c += uBrilho * (pow(s, 10.0) * 0.45 + pow(s, 260.0) * 1.2);\n' +
        '  if (uEst > 0.01 && d.y > 0.03) { vec2 g = vec2(atan(d.z, d.x) * 34.0, d.y * 46.0); float r = h2(floor(g)); vec2 f = abs(fract(g) - 0.5); c += step(0.965, r) * step(max(f.x, f.y), 0.13) * uEst * a * (0.35 + 0.65 * h2(floor(g) + 7.0)); }\n' +
        '  gl_FragColor = vec4(c, 1.0); }',
    }));
    ceu.frustumCulled = false; ceu.renderOrder = 900; ceu.userData.gfx = true; grupo.add(ceu);
    function pintarCeu() {
      const on = (A.lugar === 'campo' || A.lugar === 'rua') && scene.background && scene.background.isColor && scene.fog && scene.fog.far < 5000;
      ceu.visible = !!on; if (!on) return;
      const h = ceuU.uHor.value.copy(scene.background), z = ceuU.uAlto.value.copy(h), d = 1 - A.noite;
      z.r *= mix(0.42, 0.50, d); z.g *= mix(0.46, 0.70, d); z.b *= mix(0.62, 0.98, d);
      z.lerp(cU.setHex(0x4a4f96), 0.55 * A.tarde * d); z.lerp(cT.copy(h).multiplyScalar(0.8), 0.85 * A.nuv);
      ceuU.uSol.value.copy(dirSol); if (A.lugar === 'rua' && G0.sp.y > 0) ceuU.uSol.value.copy(G0.sp).normalize();
      ceuU.uBrilho.value.copy(sun.color).multiplyScalar(0.75 * d * (1 - A.nuv));
      ceuU.uFaixa.value = A.lugar === 'rua' ? 0.38 : 0.6;                  // (a câmera da rua só vê o comecinho do céu)
      ceuU.uEst.value = A.noite * (1 - A.nuv) * 0.85;
    }

    // ------------------------------------------------------------------ o gramado da partida (repintado uma vez por campo, horário e clima)
    let gramado = null, texJogo = null, texNova = null, chaveG = '';
    let semente = 7; const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
    function tipoDoChao() {
      const ap = (PARTIDA.campo && PARTIDA.campo.aparencia) || {}, p = ap.padrao;
      if (p === 'terra' || p === 'manchas') return 'terra';
      const n = parseInt(String(ap.gramaA || '#2f7a31').slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
      return g > r * 1.15 && g > b * 1.15 ? 'grama' : 'quadra';
    }
    function pintarGramado(orig, P, melhor) {
      const horario = A.horario, clima = A.clima, tipo = tipoDoChao(), k = orig.width * 2 <= 2600 ? 2 : 1;
      return tela(orig.width * k, orig.height * k, (g, w, h) => {
        g.imageSmoothingEnabled = false; g.drawImage(orig, 0, 0, w, h);
        const PPM = w / P.width, HL = HALF_L, HW = HALF_W, X = (m) => (m + P.width / 2) * PPM, Y = (m) => (m + P.height / 2) * PPM;
        semente = 7;
        const mancha = (x, z, r, cor, a) => {
          const gr = g.createRadialGradient(X(x), Y(z), 0, X(x), Y(z), r * PPM);
          gr.addColorStop(0, 'rgba(' + cor + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + cor + ',0)');
          g.fillStyle = gr; g.fillRect(X(x - r), Y(z - r), r * 2 * PPM, r * 2 * PPM);
        };
        if (clima !== 'neve') {
          if (tipo === 'grama') {                                          // as faixas do próprio campo mais marcadas (ele por cima dele mesmo) e os fiapos
            const ap = PARTIDA.campo.aparencia || {};
            if (ap.padrao === 'faixas' || !ap.padrao) { const n = ap.faixas || 16, sw = HL * 2 / n; g.globalCompositeOperation = 'soft-light'; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,0.34)' : 'rgba(255,255,230,0.40)'; g.fillRect(X(-HL + i * sw), Y(-HW), sw * PPM + 1, HW * 2 * PPM); } }
          }
          if (tipo !== 'quadra') {
            g.globalCompositeOperation = 'soft-light';
            const n = Math.min(26000, Math.round(P.width * P.height * 3)), f = tipo === 'terra' ? 0.6 : 1;
            for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,' + 0.55 * f + ')' : 'rgba(255,255,210,' + 0.45 * f + ')'; g.fillRect((rnd() * w) | 0, (rnd() * h) | 0, 2, tipo === 'terra' ? 2 : 3 + ((rnd() * 4) | 0)); }
          }
          g.globalCompositeOperation = 'source-over';
          if (tipo === 'grama') {                                          // o uso: a frente dos gols e o meio um pouco gastos, tons diferentes de grama
            for (const s of [-1, 1]) { mancha(s * (HL - 2.5), 0, 6, '130,110,60', 0.30); mancha(s * HL, 0, 7, '0,20,0', 0.30); }
            mancha(0, 0, 7, '120,110,60', 0.14);
            for (let i = 0; i < 34; i++) mancha((rnd() * 2 - 1) * HL, (rnd() * 2 - 1) * HW, 3 + rnd() * 7, rnd() < 0.5 ? '0,30,0' : '150,190,70', 0.13);
          }
        }
        if (horario === 'noite') {                                         // as quatro poças de luz dos refletores; o resto do campo cai um pouco
          g.globalCompositeOperation = 'multiply'; g.fillStyle = tipo === 'grama' ? 'rgb(174,186,208)' : 'rgb(190,196,210)'; g.fillRect(0, 0, w, h);
          g.globalCompositeOperation = 'lighter';
          const c = tipo === 'grama' ? '48,62,34' : '44,44,42';
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) mancha(sx * HL * 0.52, sz * HW * 0.48, HL * 0.55, c, 0.5);
          mancha(0, 0, HL * 0.55, tipo === 'grama' ? '26,36,20' : '26,26,24', 0.3);
        } else {
          g.globalCompositeOperation = 'soft-light';
          const gr = g.createLinearGradient(X(HL), Y(HW), X(-HL), Y(-HW));   // o lado do sol mais quente
          const q = horario === 'tarde' ? ['rgba(255,190,90,0.75)', 'rgba(40,30,90,0.45)'] : ['rgba(255,250,200,0.45)', 'rgba(0,30,40,0.25)'];
          gr.addColorStop(0, q[0]); gr.addColorStop(1, q[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        }
        if (horario === 'dia' && tipo === 'grama') { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(255,226,214)'; g.fillRect(0, 0, w, h); }   // de dia o verde fica menos "neon"
        g.globalCompositeOperation = 'source-over';
        if (clima === 'chuva') {                                           // o chão mais escuro e as poças puxando a cor do céu
          g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(200,210,216)'; g.fillRect(0, 0, w, h);
          g.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 90; i++) {
            const x = (rnd() * 2 - 1) * HL, z = (rnd() * 2 - 1) * HW, r = 0.8 + rnd() * 2.6;
            g.save(); g.translate(X(x), Y(z)); g.scale(1, 0.55 + rnd() * 0.3);
            const gr = g.createRadialGradient(0, 0, 0, 0, 0, r * PPM);
            gr.addColorStop(0, 'rgba(70,92,120,' + (melhor ? 0.22 : 0.34) + ')'); gr.addColorStop(0.7, 'rgba(70,92,120,0.12)'); gr.addColorStop(1, 'rgba(70,92,120,0)');
            g.fillStyle = gr; g.fillRect(-r * PPM, -r * PPM, r * 2 * PPM, r * 2 * PPM); g.restore();
          }
          g.globalCompositeOperation = 'source-over';
        }
      });
    }
    function largarGramado() {
      if (gramado && texJogo) { if (ESTADIO.children.includes(gramado)) { if (gramado.material.map === texNova) gramado.material.map = texJogo; } else texJogo.dispose(); }   // o campo saiu de cena: a textura dele vai junto
      if (texNova) texNova.dispose(); gramado = texJogo = texNova = null; chaveG = '';
    }
    function cuidarDoGramado() {
      if (A.lugar !== 'campo') return;
      if (!gramado || !ESTADIO.children.includes(gramado)) {               // (o jogo esvazia o estádio sem mexer no .parent: só a lista de filhos diz a verdade)
        largarGramado(); gramado = ESTADIO.children.find((o) => o.name === 'gramado') || null; if (!gramado) return;
        texJogo = gramado.material.map;
      }
      const chave = A.horario + '|' + A.clima + '|' + (nivel === 2 && A.clima === 'chuva' ? 1 : 0);
      if (chave === chaveG || !texJogo || !texJogo.image) return; chaveG = chave;
      const t = new T3.CanvasTexture(pintarGramado(texJogo.image, gramado.geometry.parameters, nivel === 2));
      t.minFilter = T3.LinearMipmapLinearFilter; t.magFilter = T3.LinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
      if (texNova) texNova.dispose(); texNova = t; gramado.material.map = t;
    }

    // ------------------------------------------------------------------ os refletores do estádio: halo e feixe
    let refletores = null, lampDe = null;
    const haloMat = new T3.SpriteMaterial({ map: texDe(tela(128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.12, 'rgba(255,248,220,0.75)'); gr.addColorStop(0.45, 'rgba(255,240,200,0.14)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,250,230,0.22)'; g.fillRect(4, 63, 120, 2);
    })), blending: T3.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
    const feixeU = { uK: { value: 0.1 } };
    const feixeMat = new T3.ShaderMaterial({ uniforms: feixeU, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide,
      vertexShader: 'varying float vY; varying float vB; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vB = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz))); vY = uv.y; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float uK; varying float vY; varying float vB; void main() { gl_FragColor = vec4(vec3(0.81, 0.88, 1.0) * uK * vB * vB * vY * vY, 1.0); }' });
    function cuidarDosRefletores() {
      if (A.lugar !== 'campo') { if (refletores) refletores.visible = false; return; }
      const mat = lampadasMat;
      if (mat !== lampDe) {
        lampDe = mat;
        if (refletores) { grupo.remove(refletores); refletores.children.forEach((o) => { if (o.isMesh) o.geometry.dispose(); }); refletores = null; }
        let m = null; if (mat) ESTADIO.traverse((o) => { if (o.isMesh && o.material === mat) m = o; });
        if (m) {
          refletores = new T3.Group(); grupo.add(refletores); m.updateWorldMatrix(true, false);
          const p = m.geometry.attributes.position, v = new T3.Vector3(), cel = new Map();
          for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (v.y < 4.5 || Math.abs(v.x) > HALF_L + 60 || Math.abs(v.z) > HALF_W + 60) continue; const k = Math.round(v.x / 9) + ',' + Math.round(v.z / 9); let c = cel.get(k); if (!c) cel.set(k, c = { s: new T3.Vector3(), n: 0 }); c.s.add(v); c.n++; }
          const pos = [...cel.values()].map((c) => c.s.divideScalar(c.n)), passo = Math.max(1, Math.ceil(pos.length / 14));
          for (let i = 0; i < pos.length; i += passo) {
            const q = pos[i], s = new T3.Sprite(haloMat), t = clamp(q.y * 0.9, 6, 19); s.position.copy(q); s.scale.set(t, t, 1); refletores.add(s);
            const dir = new T3.Vector3(q.x * 0.42, 0, q.z * 0.3).sub(q), len = dir.length() * 0.92, geo = new T3.CylinderGeometry(0.7, len * 0.16, len, 14, 1, true); geo.translate(0, -len / 2, 0);
            const cone = new T3.Mesh(geo, feixeMat); cone.position.copy(q); cone.quaternion.setFromUnitVectors(new T3.Vector3(0, -1, 0), dir.normalize()); refletores.add(cone);
          }
        }
      }
      if (!refletores) return;
      const L = LUZ[A.horario], f = A.clima === 'chuva' ? 1.35 : 1;
      refletores.visible = L.halo > 0; haloMat.opacity = Math.min(1, L.halo * f); feixeU.uK.value = 0.22 * L.feixe * f;
    }

    // ------------------------------------------------------------------ a sombra comprida dos bonecos (uma malha instanciada para todos)
    const MAXS = 220, somMat = new T3.MeshBasicMaterial({ map: texDe(tela(128, 64, (g) => {
      for (let x = 0; x < 128; x++) {
        const u = x / 127, meia = 14 + u * 12, a = Math.pow(1 - u, 1.1) * 0.95, gr = g.createLinearGradient(0, 32 - meia, 0, 32 + meia);
        gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.35, 'rgba(0,0,0,' + a + ')'); gr.addColorStop(0.65, 'rgba(0,0,0,' + a + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(x, 0, 1, 64);
      }
    })), transparent: true, depthWrite: false, opacity: 0.25, color: 0x000000, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const somGeo = new T3.PlaneGeometry(1, 1); somGeo.rotateX(-Math.PI / 2); somGeo.translate(0.5, 0, 0);
    const sombras = new T3.InstancedMesh(somGeo, somMat, MAXS); sombras.frustumCulled = false; sombras.count = 0; sombras.userData.gfx = true; grupo.add(sombras);
    const M4 = new T3.Matrix4(), QT = new T3.Quaternion(), VP = new T3.Vector3(), VS = new T3.Vector3(), EY = new T3.Vector3(0, 1, 0);
    let nS = 0;
    function umaSombra(px, y, pz, dx, dz, len, larg) {
      if (nS >= MAXS) return;
      QT.setFromAxisAngle(EY, Math.atan2(-dz, dx)); M4.compose(VP.set(px, y + 0.028 + nS * 0.00002, pz), QT, VS.set(len, 1, larg)); sombras.setMatrixAt(nS++, M4);
    }
    function sombrasCompridas() {
      nS = 0; let op = 0, len = 0, sol = false, postes = null, cantos = null, ox = 0, oz = 0;
      if (A.lugar === 'campo') {
        if (A.horario === 'noite') { cantos = true; op = nivel === 2 ? 0.18 : 0.40; len = 1.9; } else if (nivel === 1) { sol = true; op = A.horario === 'tarde' ? 0.55 : 0.34; len = A.horario === 'tarde' ? 4.2 : 1.2; }
        if (A.clima !== 'seco') op *= 0.65;
      } else if (A.lugar === 'rua') {
        const c = cidade(); if (A.noite > 0.55 && c && c.lampadas) { postes = c.lampadas; ox = c.ox; oz = c.oz; op = 0.42 * A.noite; len = 2.2; } else if (nivel === 1) { sol = true; len = clamp(1.5 * Math.hypot(dirSol.x, dirSol.z) / dirSol.y, 0.8, 3.2); op = 0.5 * (1 - A.nuv * 0.75) * (1 - A.noite); }
      } else if (nivel === 1 && A.lugar === 'dentro') { sol = true; op = 0.36; len = 1; }
      sombras.visible = op > 0.02;
      if (sombras.visible) {
        somMat.opacity = op; const h = Math.hypot(dirSol.x, dirSol.z) || 1, sx = -dirSol.x / h, sz = -dirSol.z / h, HL = HALF_L + 10, HW = HALF_W + 10, e = camera.position;
        for (const B of ATLETAS) {
          const r = B.raiz; if (!r.visible || !r.parent || (A.lugar === 'campo' && B.sombra && !B.sombra.visible)) continue;   // (na cidade a rodinha de sombra é outra malha: a do boneco fica sempre desligada)
          const m = r.matrixWorld.elements, px = m[12], pz = m[14], y = m[13]; if ((px - e.x) * (px - e.x) + (pz - e.z) * (pz - e.z) > 6400 || !naCenaVisivel(r)) continue;
          const esc = Math.hypot(m[4], m[5], m[6]), noChao = A.lugar === 'campo' ? 0 : y + 0.055, alt = A.lugar === 'campo' ? Math.max(0, y) : 0, enc = Math.max(0.5, 1 - alt * 0.3) * esc;
          if (sol) umaSombra(px + sx * alt * 0.6, noChao, pz + sz * alt * 0.6, sx, sz, len * enc, 0.85 * enc);
          else if (cantos) for (let i = 0; i < 4; i++) { let dx = px - (i & 1 ? HL : -HL), dz = pz - (i & 2 ? HW : -HW); const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d; umaSombra(px + dx * alt * 0.6, 0, pz + dz * alt * 0.6, dx, dz, len * enc, 0.8 * enc); }
          else if (postes) {                                               // o poste mais perto; longe da luz dele a sombra vai afinando até sumir
            let b = null, bd = 1e9; for (const l of postes) { const d = Math.hypot(px - ox - l.px, pz - oz - l.pz) / (l.r * 1.35); if (d < bd) { bd = d; b = l; } }
            if (b && bd < 1) { let dx = px - ox - b.x, dz = pz - oz - b.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d; umaSombra(px, noChao, pz, dx, dz, clamp(d * 0.5, 0.6, len) * enc, 0.8 * enc * clamp((1 - bd) * 3, 0, 1)); }
          }
        }
      }
      sombras.count = nS; sombras.visible = nS > 0; if (nS) sombras.instanceMatrix.needsUpdate = true;
    }

    // ------------------------------------------------------------------ O MELHOR: a sombra de verdade
    const redes = [];
    let vistos = new WeakSet(); const PARTES_D = new WeakMap(); let tMarca = 0;
    const matBoneco = new WeakSet();
    function marcar() {                                                    // quem faz e quem recebe sombra (o que entra na cena é marcado em até 1/4 de segundo)
      for (const B of ATLETAS) { const m = B.fundido ? B.fundido.material : B.troncoInteiro && B.troncoInteiro.material; if (m && m.isMeshLambertMaterial && !matBoneco.has(m)) { matBoneco.add(m); m.defines = Object.assign({}, m.defines, { GFX_BONECO: 1 }); m.needsUpdate = true; } }
      const anda = (o, est) => {
        if (!o.visible || (o.userData && o.userData.gfx)) return;
        if (o.isMesh && !vistos.has(o)) {
          vistos.add(o); const m = Array.isArray(o.material) ? o.material[0] : o.material;
          if (est && m && m.transparent && m.map && m.map.minFilter === T3.NearestFilter && m.map.image && m.map.image.width <= 64) {   // a rede do gol: com mais linhas na tela, o fio não pode virar listra de longe
            const x = m.map; redes.push(x); x.generateMipmaps = true; x.minFilter = T3.LinearMipmapLinearFilter; x.anisotropy = 4; x.needsUpdate = true;
          }
          if (m && m.isMeshLambertMaterial) {
            const partes = m.userData && m.userData.partes, proprio = !partes && Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile');
            o.receiveShadow = !proprio;
            let faz = !proprio && !(m.alphaTest > 0) && (!m.transparent || m.opacity > 0.98) && m.colorWrite !== false;
            if (faz && est) { const g = o.geometry; if (o.isInstancedMesh) faz = false; else { if (!g.boundingSphere) g.computeBoundingSphere(); faz = g.boundingSphere.radius < 7; } }   // no estádio, a arquibancada não escurece o campo
            o.castShadow = faz;
            if ((A.lugar === 'dentro' || A.lugar === 'outro') && !est && !partes) (Array.isArray(o.material) ? o.material : [o.material]).forEach((q) => { q.shadowSide = T3.FrontSide; });   // a parede da frente da sala só existe pelo lado de dentro (não aparece na tela): também não faz sombra
            if (partes) {                                                  // o boneco fundido: a sombra usa a mesma conta das peças
              let d = PARTES_D.get(partes);
              if (!d) { const n = partes.value.length; d = new T3.MeshDepthMaterial({ depthPacking: T3.RGBADepthPacking }); PARTES_D.set(partes, d);
                d.onBeforeCompile = (sh) => { sh.uniforms.partes = partes; sh.vertexShader = 'attribute float parte;\nuniform mat4 partes[' + n + '];\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\ttransformed = (partes[int(parte + 0.5)] * vec4(transformed, 1.0)).xyz;'); };
                d.customProgramCacheKey = () => 'atletaFundidoSombra' + n; }
              o.customDepthMaterial = d;
            }
          }
        }
        for (const f of o.children) anda(f, est || o === ESTADIO);
      };
      anda(scene, false);
    }
    let ext = 0; const VD = new T3.Vector3();
    function mirarSombra() {
      camera.updateMatrixWorld(); camera.getWorldDirection(VD);
      const e = VP.setFromMatrixPosition(camera.matrixWorld);
      const d = clamp(VD.y < -0.02 ? e.y / -VD.y : 40, 3, A.lugar === 'dentro' || A.lugar === 'outro' ? 16 : 42), quer = d * (A.lugar === 'dentro' || A.lugar === 'outro' ? 1.15 : 1.05);
      const D = [7, 11, 16, 24, 34, 46]; let alvo = D.find((v) => v >= quer) || 46; if (alvo < ext && quer > ext * 0.6) alvo = ext;   // degraus com folga: a sombra não fica tremendo quando a câmera anda
      const c = sun.shadow.camera;
      if (alvo !== ext) { ext = alvo; c.left = -ext; c.right = ext; c.top = ext; c.bottom = -ext; c.near = 1; c.far = 260; c.updateProjectionMatrix(); sun.shadow.normalBias = 0.012 + ext * 0.0007; sun.shadow.bias = -0.0003 - ext * 0.000006; }
      const passo = ext * 2 / 2048 * 8, fx = Math.round((e.x + VD.x * d) / passo) * passo, fz = Math.round((e.z + VD.z * d) / passo) * passo;
      sun.target.position.set(fx, 0, fz); sun.target.updateMatrixWorld(); sun.position.set(fx + dirSol.x * 120, dirSol.y * 120, fz + dirSol.z * 120);
      UD[0] = A.lugar === 'dentro' || A.lugar === 'outro' ? 2.25 : 1e6;
      for (const B of ATLETAS) if (B.fundido && B.raiz.visible && B.raiz.parent) B.fundido.onBeforeRender();   // quem está fora do quadro também faz sombra na pose certa
    }
    function sombraReal(on) {
      R.shadowMap.enabled = on; R.shadowMap.type = T3.PCFSoftShadowMap; sun.castShadow = on;
      if (!on) { for (const x of redes) { x.generateMipmaps = false; x.minFilter = T3.NearestFilter; x.anisotropy = 1; x.needsUpdate = true; } redes.length = 0; vistos = new WeakSet(); }
      if (on) { sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 2.5; ext = 0; tMarca = 0; } else if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    }

    // ---- o chão molhado: a cena vista de baixo, numa imagem menor (só quando chove, no campo e na rua)
    const camRefl = new T3.PerspectiveCamera(), corClear = new T3.Color(), PL = { n: new T3.Vector3(), c: 0 };
    function refletir(w, h) {
      const W = Math.max(2, w >> 1), H = Math.max(2, h >> 1); if (rtRefl.width !== W || rtRefl.height !== H) rtRefl.setSize(W, H);
      const e = VP.setFromMatrixPosition(camera.matrixWorld); if (e.y < 0.1) { UA[0] = 0; return; }
      camera.getWorldDirection(VD);
      camRefl.fov = camera.fov; camRefl.aspect = camera.aspect; camRefl.near = camera.near; camRefl.far = Math.min(camera.far, 75); camRefl.updateProjectionMatrix();
      camRefl.position.set(e.x, -e.y, e.z); camRefl.up.set(0, 1, 0); camRefl.lookAt(e.x + VD.x * 10, -(e.y + VD.y * 10), e.z + VD.z * 10); camRefl.layers.mask = camera.layers.mask;
      const P = CLIP_COB.find((q) => q.constant > 1e5);                    // um dos planos de corte do jogo (livre fora das cobranças): o que está abaixo do chão não entra no reflexo
      if (P) { PL.n.copy(P.normal); PL.c = P.constant; P.normal.set(0, 1, 0); P.constant = -0.06; }
      const fundo = scene.background, auto = R.shadowMap.autoUpdate, alfa = R.getClearAlpha(), ga = grupo.visible, molh = UA[0]; R.getClearColor(corClear);
      const pingos = particulas.malhas ? particulas.malhas().filter((o) => o && o.visible) : []; for (const o of pingos) o.visible = false;
      scene.background = null; R.shadowMap.autoUpdate = false; R.setClearColor(0x000000, 0); grupo.visible = false; UA[0] = 0;
      try { R.setRenderTarget(rtRefl); R.clear(); R.render(scene, camRefl); } finally {
        R.setRenderTarget(null); scene.background = fundo; R.shadowMap.autoUpdate = auto; R.setClearColor(corClear, alfa); grupo.visible = ga; UA[0] = molh;
        for (const o of pingos) o.visible = true; if (P) { P.normal.copy(PL.n); P.constant = PL.c; }
      }
    }

    // ---- o brilho e a cor final
    const quad = new T3.Mesh(new T3.PlaneGeometry(2, 2)); quad.frustumCulled = false; const cenaQ = new T3.Scene(); cenaQ.add(quad); const camQ = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const pass = (uniforms, fs) => new T3.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'varying vec2 vUv; uniform sampler2D t; ' + fs, depthTest: false, depthWrite: false });
    const mClaro = pass({ t: { value: null }, lim: { value: 0.8 }, px: { value: new T3.Vector2() } },
      'uniform float lim; uniform vec2 px; void main() { vec3 c = (texture2D(t, vUv - px).rgb + texture2D(t, vUv + px * vec2(1.0, -1.0)).rgb + texture2D(t, vUv + px * vec2(-1.0, 1.0)).rgb + texture2D(t, vUv + px).rgb) * 0.25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(lim, lim + 0.18, l), 1.0); }');
    const mBorra = pass({ t: { value: null }, d: { value: new T3.Vector2() } },
      'uniform vec2 d; void main() { vec3 c = texture2D(t, vUv).rgb * 0.227; c += (texture2D(t, vUv + d * 1.385).rgb + texture2D(t, vUv - d * 1.385).rgb) * 0.316; c += (texture2D(t, vUv + d * 3.231).rgb + texture2D(t, vUv - d * 3.231).rgb) * 0.0702; gl_FragColor = vec4(c, 1.0); }');
    const mFinal = pass({ t: { value: null }, b1: { value: null }, b2: { value: null }, bloom: { value: 0.5 }, sat: { value: 1 }, con: { value: 1 }, som: { value: new T3.Vector3(1, 1, 1) }, luz: { value: new T3.Vector3(1, 1, 1) }, vin: { value: 0.3 } },
      'uniform sampler2D b1; uniform sampler2D b2; uniform float bloom; uniform float sat; uniform float con; uniform vec3 som; uniform vec3 luz; uniform float vin;\n' +
      'void main() { vec3 c = texture2D(t, vUv).rgb; vec3 b = texture2D(b1, vUv).rgb * 0.65 + texture2D(b2, vUv).rgb * 0.9; c += b * bloom * (1.0 - c * 0.6);\n' +
      '  float l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(l), c, sat); c *= mix(som, luz, smoothstep(0.1, 0.75, l));\n' +
      '  c = (c - 0.45) * con + 0.45; vec2 q = vUv - 0.5; c *= 1.0 - vin * smoothstep(0.22, 0.75, dot(q, q) * 2.0); gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }');
    let rtCena = null, rts = [], tamAtual = ''; const tam = new T3.Vector2();
    function soltarAlvos() { if (rtCena) rtCena.dispose(); rts.forEach((r) => r.dispose()); rtCena = null; rts = []; tamAtual = ''; }
    function alvos(w, h) {
      const chave = w + 'x' + h; if (chave === tamAtual) return; soltarAlvos(); tamAtual = chave;
      if (R.capabilities.isWebGL2) { rtCena = new T3.WebGLMultisampleRenderTarget(w, h); rtCena.samples = 4; } else rtCena = new T3.WebGLRenderTarget(w, h);
      const a = (d) => new T3.WebGLRenderTarget(Math.max(2, Math.round(w / d)), Math.max(2, Math.round(h / d)), { depthBuffer: false }); rts = [a(4), a(4), a(8), a(8)];
    }
    const passar = (m, rt) => { quad.material = m; R.setRenderTarget(rt); R.render(cenaQ, camQ); };
    function borrar(src, a, b, div, w, h) {
      mBorra.uniforms.t.value = src.texture; mBorra.uniforms.d.value.set(div / w, 0); passar(mBorra, a);
      mBorra.uniforms.t.value = a.texture; mBorra.uniforms.d.value.set(0, div / h); passar(mBorra, b);
    }
    const cor = new Array(11);
    function corDoLugar() {
      const fora = A.lugar === 'campo' || A.lugar === 'rua' || A.lugar === 'mapa';
      for (let i = 0; i < 11; i++) cor[i] = fora ? mix(mix(COR.dia[i], COR.tarde[i], A.tarde), COR.noite[i], A.noite) : COR.dentro[i];
      if (A.lugar === 'rua' || A.lugar === 'mapa') { cor[1] = mix(cor[1], 1.02, A.noite); cor[10] = mix(cor[10], 0.2, A.noite); }   // a rua de noite já é escura: sem escurecer mais
      return cor;
    }

    // ------------------------------------------------------------------ o Bonito fecha o quadro com CSS (sem passe a mais)
    const vinheta = document.createElement('div'); vinheta.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:0;display:none'; C.insertAdjacentElement('afterend', vinheta);
    let vinAtual = -1;
    function css() {
      const v = nivel === 1 ? Math.round(corDoLugar()[10] * 25) / 25 : -1; if (v === vinAtual) return; vinAtual = v;
      C.style.filter = v >= 0 ? 'saturate(1.12) contrast(1.07)' : ''; vinheta.style.display = v >= 0 ? 'block' : 'none';
      if (v >= 0) vinheta.style.background = 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, rgba(0,4,16,' + v + ') 100%)';
    }

    // ------------------------------------------------------------------ O melhor engasgando: volta para o Bonito (uma vez por sessão)
    const Q = { t: 0, n: 0, ruim: 0, caiu: false };
    function medir(dt) {
      if (nivel !== 2 || Q.caiu || window.__GFX_SEM_QUEDA || document.hidden || !(dt > 0)) return;
      if (dt > 0.6) { Q.t = Q.n = 0; return; }                             // um tranco de carregamento não conta
      Q.t += dt; Q.n++; if (Q.t < 1) return;
      Q.ruim = Q.n / Q.t < 24 ? Q.ruim + 1 : 0; Q.t = Q.n = 0;
      if (Q.ruim >= 8) { Q.caiu = true; Q.ruim = 0; setTimeout(() => { try { GRAFICOS.engasgou(); } catch (e) { /* segue */ } }, 0); }
    }

    function desenharNivel() {
      ambiente(); guardar();
      try {
        iluminar(); cuidarDoGramado(); cuidarDosRefletores(); pintarCeu(); sombrasCompridas(); css(); grupo.visible = true;
        if (nivel === 1) { R.render(scene, camera); return; }
        R.info.autoReset = false; R.info.reset();
        if (--tMarca <= 0) { tMarca = 15; marcar(); }
        mirarSombra();
        R.getDrawingBufferSize(tam); const w = tam.x, h = tam.y; alvos(w, h);
        UC[3] = (A.lugar === 'campo' || A.lugar === 'rua' ? mix(mix(0.28, 0.55, A.tarde), 0.62, A.noite) : 0.26); cU.setHex(0xffffff).lerp(cT.setHex(0xffc27a), A.tarde).lerp(cT.setHex(0xb9d2ff), A.noite); UR[0] = cU.r; UR[1] = cU.g; UR[2] = cU.b;
        UA[1] = w; UA[2] = h; UA[0] = A.molhado > 0.05 ? A.molhado : 0;
        if (UA[0]) { cT.copy(scene.background && scene.background.isColor ? scene.background : cU).multiplyScalar(1.25); UC[0] = Math.min(1, cT.r + 0.12); UC[1] = Math.min(1, cT.g + 0.14); UC[2] = Math.min(1, cT.b + 0.18); refletir(w, h); }
        R.setRenderTarget(rtCena); R.render(scene, camera);
        const K = corDoLugar(), U = mFinal.uniforms;
        mClaro.uniforms.t.value = rtCena.texture; mClaro.uniforms.lim.value = K[9]; mClaro.uniforms.px.value.set(1 / w, 1 / h); passar(mClaro, rts[0]);
        borrar(rts[0], rts[1], rts[0], 4, w, h); borrar(rts[0], rts[2], rts[3], 8, w, h);
        U.t.value = rtCena.texture; U.b1.value = rts[0].texture; U.b2.value = rts[3].texture; U.sat.value = K[0]; U.con.value = K[1]; U.som.value.set(K[2], K[3], K[4]); U.luz.value.set(K[5], K[6], K[7]); U.bloom.value = K[8]; U.vin.value = K[10];
        passar(mFinal, null);
      } finally { R.setRenderTarget(null); devolver(); grupo.visible = false; }
    }

    return {
      get nivel() { return nivel; },
      info: () => Object.assign({ nivel, quebrou, ext, sombras: nS, calls: R.info.render.calls, tris: R.info.render.triangles }, A),
      definir(n) {
        n = quebrou ? 0 : clamp(Math.round(n) || 0, 0, 2); if (n === nivel) return; if (n === 2) emendar(); nivel = n; Q.t = Q.n = Q.ruim = 0;
        sombraReal(n === 2); css(); chaveG = '';
        if (!n) { largarGramado(); vinAtual = 0; css(); }
        if (n !== 2) { soltarAlvos(); R.info.autoReset = true; UA[0] = 0; if (rtRefl) rtRefl.setSize(4, 4); }
      },
      desenhar(dt) {
        if (!nivel) { R.render(scene, camera); return; }
        try { desenharNivel(); } catch (e) { console.error('[Gráficos]', e); quebrou = true; this.definir(0); R.render(scene, camera); return; }
        medir(dt);
      },
    };
  }

  window.GraficosJogo = { criar };
})();
