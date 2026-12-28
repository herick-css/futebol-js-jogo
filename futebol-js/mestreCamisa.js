/* =====================================================================================================================
   FUTEBOL JS · mestreCamisa.js · (8.23.0, pedido do Herick) MESTRE DE CLUBE: O CAPITÃO VESTE O UNIFORME COM O PATROCÍNIO
   ---------------------------------------------------------------------------------------------------------------------
   - O PEDIDO: "que o uniforme do patrocínio mostrasse o capitão em 3D usando o uniforme e onde ficaria caso aceitássemos".
   - retrato(cv, op): desenha o capitão (ou o jogador op.j) num canvas 2D da tela, com as marcas de hoje e, se op.of vier, a marca da oferta no lugar dela. O
     corpo gira até o melhor lado do lugar (peito, costas, manga, ombro, calção), a câmera chega perto e um quadro tracejado marca onde ela fica. O dedo gira.
   - É O BONECO DO JOGO (mestreCenas.jogador, makeAthlete, o uniforme do clube, a braçadeira), então o que se vê aqui é o que aparece em campo.
   - QUEM CHAMA: mestrePaineis.js (Finanças, Patrocínio). ligar(K) recebe o kit de telas.
   - DESEMPENHO: usa o mesmo desenhista da partida (o iPhone tem limite de contextos de vídeo) num alvo pequeno, só enquanto ele gira (perto de 20 quadros por segundo,
     por 1,2 s) ou enquanto o dedo arrasta; parado, não desenha nada. O boneco é jogado fora quando o canvas sai da tela.
   ===================================================================================================================== */
(() => {
  'use strict';
  let K = null, M = null, cena = null, cam = null, alvo = null, px = null, vivo = null; const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, suave = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  // de que lado e de que distância se vê cada lugar: ang (0 = de frente), y = para onde olha, d = a distância, e o quadro da marca [x para o lado, y, largura, altura] no corpo
  const VER = { master: [0.3, 1.14, 3.2, [0.165, 1.02, 0, 0.47, 0.19]], costas: [Math.PI - 0.3, 1.2, 3.2, [-0.17, 1.24, 0, 0.42, 0.1]], manga: [1.05, 1.24, 2.9, [0, 1.17, 0.5, 0.16, 0.16]], ombro: [0.6, 1.28, 2.8, [0.11, 1.17, 0.39, 0.16, 0.16]], calcao: [0.35, 0.92, 3.2, [0.18, 0.8, 0.15, 0.14, 0.14]], tudo: [0.42, 0.98, 5.2, null] };
  function preparar(W, H) {
    if (!cena) { cena = new THREE.Scene(); cena.add(new THREE.HemisphereLight(0xffffff, 0x6a6a78, 0.86)); const L = new THREE.DirectionalLight(0xfff4e0, 0.72); L.position.set(5, 6, 3); cena.add(L); const c = new THREE.DirectionalLight(0xcfe0ff, 0.28); c.position.set(-4, 3, -5); cena.add(c); cam = new THREE.PerspectiveCamera(26, 1, 0.1, 40); }
    if (!alvo || alvo.width !== W || alvo.height !== H) { if (alvo) alvo.dispose(); alvo = new THREE.WebGLRenderTarget(W, H); alvo.texture.encoding = renderer.outputEncoding; px = new Uint8Array(W * H * 4); } cam.aspect = W / H; cam.updateProjectionMatrix();
  }
  function pose(m) { m.corpo.rotation.set(0, 0, 0); m.pernaE.rotation.set(0.04, 0, 0); m.pernaD.rotation.set(-0.04, 0, 0); m.bracoE.rotation.set(0.2, 0, -0.06); m.bracoD.rotation.set(-0.2, 0, -0.06); }
  const _v = new THREE.Vector3();
  function desenha(V) {
    const W = V.cv.width, H = V.cv.height, R = renderer; preparar(W, H); for (const c of cena.children.slice()) if (c.userData.boneco) cena.remove(c); const m = V.m; m.raiz.visible = true; m.raiz.position.set(0, 0, 0); m.raiz.rotation.set(0, 0, 0); cena.add(m.raiz); m.raiz.updateMatrixWorld(true);
    cam.position.set(Math.cos(V.ang) * V.d, V.y + V.d * 0.08, Math.sin(V.ang) * V.d); cam.lookAt(0, V.y, 0); cam.updateMatrixWorld(true); const a0 = R.getRenderTarget(), c0 = new THREE.Color(), al = R.getClearAlpha(), ac = R.autoClear; R.getClearColor(c0);
    try { R.setRenderTarget(alvo); R.setClearColor(0x000000, 0); R.autoClear = true; R.clear(); R.render(cena, cam); R.readRenderTargetPixels(alvo, 0, 0, W, H, px); } finally { R.setRenderTarget(a0); R.setClearColor(c0, al); R.autoClear = ac; cena.remove(m.raiz); }
    const g = V.cv.getContext('2d'), im = V.im || (V.im = g.createImageData(W, H)); for (let y = 0; y < H; y++) im.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); g.putImageData(im, 0, 0);
    if (V.q && V.k > 0.98) {                                             // o quadro tracejado em volta da marca: os quatro cantos dela na tela
      const [qx, qy, qz, w, h] = V.q, deLado = Math.abs(qz) > 0.45, P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { _v.set(qx + (deLado ? a * w / 2 : 0), qy + b * h / 2, qz + (deLado ? 0 : a * w / 2)).project(cam); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; }); g.strokeStyle = '#ffd23a'; g.lineWidth = Math.max(2, W / 130); g.setLineDash([W / 40, W / 60]); g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.stroke(); g.setLineDash([]);
    }
  }
  const solta = (V) => { if (!V || V.fim) return; V.fim = true; clearTimeout(V.t); if (vivo === V) vivo = null; };
  // (revisor de desempenho) o boneco fica guardado enquanto o painel está aberto (os 2 últimos): redesenhar o painel não monta outro nem compila os materiais de novo. soltaTudo: o painel fechou
  const guarda = [], soltaTudo = () => { solta(vivo); for (const g of guarda.splice(0)) try { descartarBoneco(g.m.raiz); } catch (e) { /* já foi */ } };
  function boneco(j, pa) { const key = JSON.stringify([j.id, j.num, M.S.capitao, M.S.clube.uni, M.S.clube.kit, pa]); let g = guarda.find((x) => x.key === key); if (g) { guarda.splice(guarda.indexOf(g), 1); guarda.push(g); return g.m; } g = { key, m: K.CE.jogador(j, { roupa: 'kit', patros: Object.keys(pa).length ? pa : null }) }; guarda.push(g); if (guarda.length > 2) { const v = guarda.shift(); setTimeout(() => { try { descartarBoneco(v.m.raiz); } catch (e) { /* já foi */ } }, 400); } return g.m; }
  // op = { of: a oferta { id, slot } | null, ver: o lugar a mostrar }. Volta sozinho a zero quando o canvas sai da tela
  function retrato(cv, op) {
    op = op || {}; const s = M.S, j = op.j || M.acha(s.capitao) || M.acha(s.tit[8]) || s.jog[0]; if (!j || !cv) return null; solta(vivo); const pa = Object.assign({}, M.patrosCamisa() || {}); if (op.of) pa[op.of.slot] = op.of.id; let m; try { m = boneco(j, pa); } catch (e) { console.warn('[Mestre] camisa 3D', e); return null; }
    if (m.sombra) m.sombra.visible = false; pose(m); const lug = VER[op.ver || (op.of && op.of.slot)] || VER.tudo, de = op.de || VER.tudo, V = vivo = { cv, m, ang: de[0] - 1.3, y: de[1], d: de[2] + 0.4, q: lug[3], k: 0, j }; if (op.parado) { V.ang = lug[0]; V.y = lug[1]; V.d = lug[2]; } const a0 = V.ang, y0 = V.y, d0 = V.d, t0 = performance.now() - (op.parado ? 2000 : 0);
    const passo = () => { if (V.fim) return; if (!cv.isConnected) { if (vivo === V) soltaTudo(); return; } V.k = clamp((performance.now() - t0) / 1200, 0, 1); if (!V.dedo) { const k = suave(V.k); V.ang = mix(a0, lug[0], k); V.y = mix(y0, lug[1], k); V.d = mix(d0, lug[2], k); } try { desenha(V); } catch (e) { console.warn('[Mestre] camisa 3D', e); solta(V); return; } if (V.k < 1) V.t = setTimeout(passo, 45); else V.t = setTimeout(function olha() { if (!cv.isConnected) { if (vivo === V) soltaTudo(); } else if (!V.fim) V.t = setTimeout(olha, 900); }, 900); };
    V.t = setTimeout(passo, 30); let x0 = null, ult = 0; cv.style.touchAction = 'none';
    cv.onpointerdown = (e) => { x0 = e.clientX; V.dedo = true; V.k = 1; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } }; cv.onpointermove = (e) => { if (x0 == null || V.fim) return; V.ang += (e.clientX - x0) * 0.014; x0 = e.clientX; if (performance.now() - ult > 45) { ult = performance.now(); V.q = null; desenha(V); } }; cv.onpointerup = cv.onpointercancel = () => { x0 = null; };
    return V;
  }
  window.FutebolJS.registrarFase({ id: 'mestreCamisa', nome: 'Mestre de Clube (o capitão com o patrocínio)', nucleoMinimo: '8.23.0', iniciar: async () => {}, ligar: (k) => { K = k; M = k.M; }, retrato, soltar: (tudo) => (tudo ? soltaTudo() : solta(vivo)) });
})();
