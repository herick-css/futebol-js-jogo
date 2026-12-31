/* =====================================================================
   FUTEBOL JS · mapaMetro.js · (8.8.0, pedido do Herick) A ILHA DA CIDADE GRANDE DENTRO DO JOGO (arquivo SEPARADO)
   ---------------------------------------------------------------------
   - Liga a cidade em ilha (ilhaMetro.js) e a HUD (hudMetro.js) no metropole.js, que é quem manda: os horários, as viagens, o dia de jogo, a lesão e os cartões continuam
     lá. Aqui fica só o que transforma o estado do save no que a HUD mostra.
   - O PEDIDO: "Aplique as suas mudanças sugeridas": a barra encolhida com os números na tela; o cartão do lugar com a hora da chegada e o aviso de que não dá tempo de
     voltar para o jogo; a loja, o salão, o restaurante e o cassino ou bar escolhidos no próprio cartão; o toque no prédio; o olho que esconde os ícones; mais zoom para fora.
   - criar(C) devolve { pode, obra, montarHud, tirarHud, pintar, quadro, partir, parar, limpar }. Quem chama é o metropole.js (M.ilhaM):
       pode()        os três arquivos chegaram e nada quebrou. Se não, o metropole.js usa a maquete e a barra antigas.
       obra(A)       no lugar do montarMapa: monta a ilha (uma vez por clube e casa) e devolve o lugar 'mtMapa' vazio, onde as cenas (marina, quadras, viagens) montam.
       quadro(dt)    o cidade.js chama no fim do quadro: desenha a ilha no lugar da cidade enquanto o mapa está na tela (pausarRender).
       partir(k, V)  a saída: o personagem em miniatura, no transporte que vai usar (V.modo), começa o caminho até o lugar, e a cena da viagem entra por cima (8.10.0).
   - O TEMPO É UM SÓ: nuvens, chuva, neve e neblina são os do S.clima; com o mapa aberto os raios saem das nuvens da ilha e o trovão vem do SomChuva.
   - Não salva nada. DESEMPENHO: a ilha fica guardada enquanto ele está nos lugares (perto de 45 mil triângulos e 20 chamadas de desenho, menos que a maquete antiga) e é descartada
     quando muda de clube, de casa ou sai da cidade.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const TX = {
    ate: X('Aberto até {0}', 'Open until {0}', 'Abierto hasta las {0}', 'Aperto fino alle {0}', 'Ouvert jusqu’à {0}'), abre: X('Fechado, abre às {0}', 'Closed, opens at {0}', 'Cerrado, abre a las {0}', 'Chiuso, apre alle {0}', 'Fermé, ouvre à {0}'), antes: X('Fecha às {0}, antes de você chegar', 'Closes at {0}, before you get there', 'Cierra a las {0}, antes de que llegues', 'Chiude alle {0}, prima del tuo arrivo', 'Ferme à {0}, avant ton arrivée'), h24: X('Aberto 24 horas', 'Open 24 hours', 'Abierto las 24 horas', 'Aperto 24 ore', 'Ouvert 24 h sur 24'),
    chega: X('{0} ({1}) · chega às {2}', '{0} ({1}) · you arrive at {2}', '{0} ({1}) · llegas a las {2}', '{0} ({1}) · arrivi alle {2}', '{0} ({1}) · arrivée à {2}'), tarde: X('Você chega depois do começo do jogo', 'You arrive after kickoff', 'Llegas después del inicio del partido', 'Arrivi dopo l’inizio della partita', 'Tu arrives après le coup d’envoi'), semTempo: X('Não dá tempo de voltar para o jogo das {0}', 'No time to be back for the {0} match', 'No hay tiempo de volver para el partido de las {0}', 'Non c’è tempo di tornare per la partita delle {0}', 'Pas le temps de revenir pour le match de {0}'),
    treino: X('Falta o treino de hoje', 'Today’s training is pending', 'Falta el entrenamiento de hoy', 'Manca l’allenamento di oggi', 'L’entraînement du jour reste à faire'), deleg: X('A delegação sai daqui para o jogo das {0}', 'The squad leaves from here for the {0} match', 'La delegación sale de aquí para el partido de las {0}', 'La squadra parte da qui per la partita delle {0}', 'L’équipe part d’ici pour le match de {0}'), imob: X('Um imprevisto espera por você', 'A problem is waiting for you', 'Un imprevisto te espera', 'Un imprevisto ti aspetta', 'Un imprévu t’attend'),
    contra: X('Contra o {0}', 'Against {0}', 'Contra {0}', 'Contro {0}', 'Contre {0}'), faltam: X('faltam {0}', '{0} to go', 'faltan {0}', 'mancano {0}', 'dans {0}'), dias: X('faltam {0} dias', '{0} days to go', 'faltan {0} días', 'mancano {0} giorni', 'dans {0} jours'), amanha: X('amanhã', 'tomorrow', 'mañana', 'domani', 'demain'), comecou: X('já começou', 'already started', 'ya empezó', 'già iniziata', 'déjà commencé'),
    tv: X('Programa de TV', 'TV show', 'Programa de TV', 'Programma TV', 'Émission de télé'), feito: X('feito', 'done', 'hecho', 'fatto', 'fait'), passou: X('passou da hora', 'too late', 'se pasó la hora', 'troppo tardi', 'trop tard'), fechado: X('Fechado', 'Closed', 'Cerrado', 'Chiuso', 'Fermé'), abreAs: X('abre às {0}', 'opens at {0}', 'abre a las {0}', 'apre alle {0}', 'ouvre à {0}'), pend: X('Imprevistos nos seus pontos: {0}', 'Problems at your properties: {0}', 'Imprevistos en tus locales: {0}', 'Imprevisti nei tuoi locali: {0}', 'Imprévus dans tes locaux : {0}'),
  };
  const ICO_DE = { loja: 'camisa', vila: 'onibus' };

  function criar(C) {
    const { api, M, T, t, fx, dd, mt, info, hh, dur, TX: TM, PT, HORARIO } = C, S = () => api.S(), V = () => window.FutebolJS._ilhaMetro, U = () => window.FutebolJS._hudMetro, L = { I: null, k: '', hud: null, falhou: false, on: false, jogo: null, tL: 0, dia: null };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pode = () => !L.falhou && !!(V() && U());
    const inf = () => M.infoCache || (M.infoCache = info()), J_ = () => { const I = inf(); return (I && I.jogo) || null; }, hojeJ = () => { const J = J_(); return !!J && J.dia === dd().dia && !J.fora && !(C.AF() && C.AF().hud()); };
    // ---------------------------------------------------------------- A ILHA
    const clima = () => { const c = S().clima || {}; return { nuv: Math.min(1, (c.nuv || 0) * 1.06), chuva: c.chuva || 0, neve: c.neve || 0, nebl: c.nebl || 0 }; };
    const ceu = () => { const c = S().clima || {}, h = dd().hora; return c.neve > 0.3 ? 'neve' : c.chuva > 0.3 ? 'chuva' : c.nebl > 0.35 ? 'neblina' : c.nuv > 0.35 ? 'nuvem' : h < 5.8 || h >= 19 ? 'lua' : 'sol'; };
    const fst = () => { try { const F = window.FutebolJS._festasMetro; if (F) return F.mapa(); } catch (e) { console.warn('[Metrópole] festa do mapa:', e); } return { evento: 'livre', cores: null }; };   // (8.11.0) a festa do país (festasMetro.js): a praça e as ruas enfeitadas
    function ilha() {
      const I = inf(), m = mt(), P = M.pais ? M.pais.mapa() : null, est = (P && P.est) || 'SP', sem = m.semMapa || (I && I.k) || 'x', uni = (I && I.time && I.time.uni) || ['#c8202e', '#f4f4f0'], k = [sem, est, uni[0], uni[1], m.casa | 0].join('|'); if (L.I && L.k === k) { const f = fst(); L.I.evento(f.evento, f.cores); return L.I; }
      if (L.I) { L.I.limpar(); L.I = null; } const a = api.apMapa ? api.apMapa() : {};
      L.I = V().criar({ semente: sem, est, mp: P, uni: [uni[0], uni[1] || '#f4f4f0'], casa: clamp(m.casa | 0, 0, 3), hora: dd().hora, jogo: false, evento: fst().evento, evCores: fst().cores, pele: a.pele, camisa: a.camisa, cantos: (x, z) => [[-x, 16, -z], [x, 4, -z], [x, 4, z], [-x, 4, z], [x, -10, -z], [x, -10, z], [-x, -10, z]],
        aoRaio: (d) => { setTimeout(() => { if (L.on && S() && S().ativo && api.trovao) api.trovao(); }, 160 + Math.min(1500, d * 9)); } }); L.k = k; L.jogo = false; L.I.clima(clima(), true); return L.I;
    }
    function parar() { if (!L.on) return; L.on = false; L.segue = 0; if (L.I && L.I.seguir) L.I.seguir(false, true); if (L.I && L.I.viajando) L.I.pularViagem(); pausarRender(false); }
    // o lugar 'mtMapa': só o grupo em que as cenas montam. raiz.visible é o "mapa na tela" de sempre: quem apaga (marina, quadras, viagem) solta o desenho na hora
    function obra() {
      const I = ilha(), grupo = new THREE.Group(), raiz = new THREE.Group(); let vis = true; Object.defineProperty(raiz, 'visible', { get: () => vis, set: (v) => { vis = !!v; if (!vis) parar(); } }); grupo.add(raiz); const nada = () => {}, noite = dd().hora >= 18.6 || dd().hora < 5.6; L.segue = 0; if (I.seguir) I.seguir(false, true); soltarMini(); I.centro(); I.jogador(null); vestirAvatar();
      return { grupo, col: [], colJog: [], pisos: [], assentos: [], pessoas: [], extras: [], ocl: [], fundo: noite ? 0x0c1220 : 0x9ad0ec, cam: { dist: 8, pitch: 0.8 }, lim: { x0: -1, x1: 1, z0: -1, z1: 1 }, entrada: { x: 0, z: 0, yaw: 0 }, saida: { x: 0, z: 0 }, extra: true, alvos: nada,
        mtMapa: { ilha: true, raiz, pontos: I.pontos.map((p) => ({ k: p.id, x: p.x, z: p.z })), TT: 40, Hs: 22, anim: [], sinais: [], frota: [], enx: { tick: nada, pintar: nada }, verdeX: () => false, verdeZ: () => false, fase: 0, ceu: null }, ceuVivo: () => (M.mapa && M.mapa.raiz.visible && !M.set ? dd().hora : null) };
    }
    const alvo = (k) => L.I.pontos.find((p) => p.id === k) || L.I.pontos.find((p) => p.id === 'casa'), pos = () => L.I.naFrente(alvo(mt().onde || 'casa'));
    // a cada quadro, com o mapa na tela
    function quadro(dt) {
      const s = S(), on = !!(L.I && s && M.mapa && M.mapa.ilha && M.mapa.raiz.visible && !M.set && s.dentro && s.dentro.nome === 'mtMapa' && !L.falhou); if (!on) { parar(); return; }
      try {
        const d = dd(), I = L.I; L.on = true; if (s.clima) s.clima.trov = Math.max(s.clima.trov || 0, 6);   // (os raios com o mapa aberto são os da ilha)
        I.hora(d.hora); I.clima(clima()); if (!I.viajando) { const f = pos(); I.jogador(f.x, f.z, -Math.PI / 2); if (Mi.vaga) { Mi.vaga.visible = true; Mi.vaga.position.set(f.x + Mi.vaga.userData.dx, 0, f.z + 3.4); } } else if (Mi.vaga && (Mi.vaga.visible = false)) { /* saiu com ele */ } else if (L.segue && I.onde) { const f = I.onde(); I.irPara(f[0], f[1], Math.min(L.segue, I.zoomMax)); }   // (8.10.0) de saída, a câmera acompanha de perto

        if ((L.tL -= dt) <= 0) { L.tL = 1; const J = J_(), j = hojeJ() && J.casa && d.hora > J.h - 4 && d.hora < J.h + 3; if (j !== L.jogo) { L.jogo = j; I.jogo(j); } }
        I.tick(dt); if (L.hud && L.hud.el.isConnected) L.hud.tick(); pausarRender(true); { const q = () => renderer.render(I.cena, I.camera), m = typeof GRAFICOS !== 'undefined' && GRAFICOS.motor; if (m && m.comCor) m.comCor(q); else q(); }   // (8.8.6) no Bonito, com a cor final dele
      } catch (e) { console.warn('[Metrópole] mapa em ilha:', e); L.falhou = true; parar(); tirarHud(); M.camChave = ''; C.refazer(); }
    }
    // ================================================================ O PERSONAGEM E O TRANSPORTE EM MINIATURA (8.10.0)
    //   Pedido do Herick: "o modelo do bonequinho que está lá no mapa seja o mesmo modelo do personagem minimizado (...) dependendo do transporte que a gente usar, eu gostaria que a viagem do
    //   personagem aparecendo lá seja um meio de transporte (...) e eu quero que ele seja compatível com as cores também". Parado, é ele mesmo (a roupa, o cabelo, a pele). De saída: a moto ou o
    //   carro dele, na cor pintada, com quem vai junto na garupa ou no banco; o Udder com o motorista; o ônibus e o metrô com ele na janela. Quem dirige pode não ser ele (V.dirige = 'par').
    const MINI = { pe: 5.2, moto: 3.7, carro: 2.9, udder: 2.9, onibus: 2.4, metro: 2.3 }, Mi = { vei: null, atores: [], totens: null, vaga: null }, VM = () => M.vm || null;
    function vestirAvatar() {   // (a cada vez que o mapa é montado: a roupa pode ter mudado)
      const I = L.I, J0 = S().jog; if (!I || !I.avatar || !VM() || !J0 || !J0.m) return; try { const q = VM().clonar(J0), g = new THREE.Group(); g.add(q.raiz); g.scale.setScalar(MINI.pe); I.avatar(g); J.altoEu = 10.4; } catch (e) { console.warn('[Mapa] personagem:', e); I.avatar(null); }
      tirarVaga(); const V = C.meuVeic(); if (V && I.por) try { const Q = VM().modelo(M.apiInt, V, mt().veic[V.id] || V.cor, false, false, {}), g = new THREE.Group(); g.add(Q.malha); g.scale.setScalar(V.tipo === 'moto' ? 3.5 : 2.7); g.userData.dx = V.tipo === 'moto' ? 7 : 9.8; I.por(g); Mi.vaga = g; } catch (e) { console.warn('[Mapa] veículo parado:', e); }   // o veículo dele, na cor pintada, fica estacionado do lado
    }
    function tirarVaga() { if (!Mi.vaga) return; if (L.I && L.I.tirar) L.I.tirar(Mi.vaga); Mi.vaga.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); Mi.vaga = null; }
    function soltarMini() {
      if (Mi.vei) { if (L.I && L.I.tirar) L.I.tirar(Mi.vei); if (C.soltarCopias) C.soltarCopias(Mi.vei); Mi.vei.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); Mi.vei = null; }
      if (Mi.totens) { for (const o of Mi.totens) { if (L.I && L.I.tirar) L.I.tirar(o); o.traverse((k) => { if (k.geometry) k.geometry.dispose(); }); } Mi.totens = null; }
      for (const A of Mi.atores) { try { api.descartarPessoa(A); } catch (e) { /* já saiu */ } try { if (A.m && A.m.raiz && A.m.raiz.parent) A.m.raiz.parent.remove(A.m.raiz); if (A.blob && A.blob.parent) A.blob.parent.remove(A.blob); } catch (e) { /* nada */ } } Mi.atores = [];
    }
    // monta o transporte: modo = 'moto' | 'carro' | 'udder' | 'onibus' | 'metro'; o = { V (o veículo dele), cor, par (quem vai junto), dirige: 'eu' | 'par' }
    function transporte(modo, o) {
      const vm = VM(), A = M.apiInt, J0 = S().jog; if (!vm || !A || !J0 || !J0.m) return null; soltarMini(); const prende = (P) => { C.guardar(P); Mi.atores.push(P); const i = M.temp.indexOf(P); if (i >= 0) M.temp.splice(i, 1); return P; }, bota = (Q, papel, P, cap) => C.embarcar(A, Q, papel, P, cap), Pa = o.par ? prende(C.criarPar(o.par)) : null;
      const uni = (inf() && inf().time && inf().time.uni) || ['#c8202e', '#f4f4f0'], jt = (L.I && L.I.jeito) || {}; let Q;
      if (modo === 'onibus' || modo === 'metro') {
        Q = modo === 'onibus' ? vm.coletivo(A, 'onibus', (jt.bus && jt.bus[0]) || '#2a64b8', '#f4f4f0') : vm.coletivo(A, 'metro', uni[0], uni[1] || '#f4f4f0'); const lg = Q.lug, cp = (P) => { const m = vm.clonar(P); m.raiz.userData.copia = []; return m; }, fig = lg.fig.map((p, i) => [p, prende(C.figurante(701 + i, i === 0, i ? null : ['#7a4fb0', '#2a2a3a', '#f2f2ee', '#3a3a40']))]);
        if (modo === 'metro') { vm.dePe(Q, lg.pe, cp(J0), [0.32, 1.2, 0.1]); if (Pa) vm.dePe(Q, lg.pe2, cp(Pa), [0.34, 1.2, 0.1]); for (const [p, F] of fig) vm.dePe(Q, p, cp(F)); }
        else { vm.tripular(Q, lg.mot, 'dirige', cp(prende(C.figurante(703, false, ['#b8c4cc', '#2a3a4a', '#f2f2ee', '#3a3a40'])))); vm.tripular(Q, lg.pas, 'carona', cp(J0)); if (Pa) vm.tripular(Q, lg.pas2, 'carona', cp(Pa)); for (const [p, F] of fig) vm.tripular(Q, p, 'carona', cp(F)); }
      } else if (modo === 'udder') {
        Q = vm.modelo(A, { tipo: 'carro', forma: { L: 3.4, est: 'hatch' } }, '#2a2a2e', true, false, { gira: true }); bota(Q, 'dirige', prende(C.figurante(703, false, ['#3a3a40', '#2a2a2e', '#f2f2ee', '#3a3a40']))); bota(Q, 'tras', J0); if (Pa) bota(Q, 'carona', Pa);
      } else {
        Q = vm.modelo(A, o.V, o.cor, false, false, { gira: true }); if (o.dirige === 'par' && Pa) { bota(Q, 'dirige', Pa, o.cor); bota(Q, 'carona', J0, '#f4f4ec'); } else { bota(Q, 'dirige', J0, o.cor); if (Pa) bota(Q, 'carona', Pa, '#f4f4ec'); }
      }
      const g = new THREE.Group(), k = MINI[modo] || 2.3; g.add(Q.malha); g.scale.setScalar(k); let t = 0;
      g.userData.anda = (ds, dt, al) => { t += dt; Q.girar(ds / k); vm.animar(Q, t); Q.malha.position.y = modo === 'metro' ? 0 : Math.abs(Math.sin(t * 9)) * 0.02; const inc = clamp((al || 0) * (Q.moto ? 0.5 : -0.06), -0.35, 0.35); Q.malha.rotation.x += (-inc - Q.malha.rotation.x) * Math.min(1, dt * 8); };   // as rodas giram o que o chão andou, e a moto deita na curva
      try { const cx = new THREE.Box3().setFromObject(g); g.userData.meia = (cx.max.x - cx.min.x) / 2; } catch (e) { g.userData.meia = 6; }   // meio comprimento no mapa: o rastro e o trânsito respeitam
      Mi.vei = g; return g;
    }
    // as entradas do metrô na saída e na chegada: a escada e a placa azul com o M
    function totens(pts) {
      if (!M.apiInt || !L.I.por) return; const A = M.apiInt;
      Mi.totens = [pts[0], pts[pts.length - 1]].map((p) => {
        const g = new A.Geo(), b = (w, h, d, c, x, y, z) => g.box(w, h, d, c, x, y, z); b(0.12, 2.3, 0.12, '#3a3a40', 0, 0, 0); b(1.1, 1.1, 0.16, '#2a64b8', 0, 2.2, 0);
        for (const z of [-0.09, 0.09]) { for (const s of [-1, 1]) { b(0.14, 0.66, 0.02, '#ffffff', s * 0.26, 2.42, z); g.quad([s * 0.19, 3.08, z * 1.12], [s * 0.33, 3.08, z * 1.12], [s * 0.05, 2.62, z * 1.12], [s * -0.05, 2.68, z * 1.12], '#ffffff', [0, 0, z]); } }
        b(1.5, 0.5, 0.1, '#8a929c', 0, 0, 0.7); b(1.5, 0.5, 0.1, '#8a929c', 0, 0, -0.7); b(0.1, 0.5, 1.4, '#8a929c', -0.75, 0, 0); b(1.4, 0.02, 1.3, '#14181e', 0, 0.01, 0);
        const gr = new THREE.Group(); gr.add(g.malha(A.MAT)); gr.scale.setScalar(2.4); gr.position.set(p[0] - 4.8, 0, p[1] - 4.4); L.I.por(gr); return gr;
      });
    }
    // a saída: ele (ou quem dirige) sai pela rua da ilha e a cena da viagem entra por cima. (8.20.0, pedido do Herick: "SEM ESSE ZOOM nele") a câmera não chega mais perto: fica como estava; só quem já tinha aproximado o mapa é acompanhado, no mesmo zoom. Um toque passa. V = { modo, V, cor, par, dirige }
    async function partir(k, V) {
      const I = L.I; if (!I || !L.on) return; V = V || {}; const de = alvo(mt().onde || 'casa'), a = I.pontos.find((p) => p.id === k); if (!a || a === de) return;
      if (L.hud) { L.hud.escolher(null); L.hud.fecharLista(); L.hud.el.classList.add('indo'); }
      const pts = I.caminho(de, a); let n = 0, v = null, ok2 = null; for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      try { v = transporte(V.modo, V); if (v && V.modo === 'metro') totens(pts); } catch (e) { console.warn('[Mapa] transporte:', e); v = null; } if (!v) v = I.veiculo(V.V ? V.V.tipo : 'onibus', V.cor || null);
      const capa = document.createElement('div'), passa = new Promise((r) => { ok2 = r; }), tecla = (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') ok2(); }; capa.style.cssText = 'position:absolute;inset:0;z-index:9;touch-action:none'; capa.addEventListener('pointerdown', () => ok2()); C.raiz().appendChild(capa); window.addEventListener('keydown', tecla);
      L.segue = I.zoomAtual > 1.25 ? I.zoomAtual : 0; try { await Promise.race([I.viajar(pts, clamp(n / 30, 1.8, 6), v), api.esperar(2700), passa]); } finally { capa.remove(); window.removeEventListener('keydown', tecla); }   // a cena da viagem entra com ele a caminho
    }

    // ================================================================ O QUE A HUD PERGUNTA
    const estado = {}; const J = { e: estado, fmt: hh, ceu, get celular() { const c = S() && S().celular; return c && c.selo ? { nome: c.nome, novas: c.selo, fechar: c.fechar, abrir: () => (c.aberto() ? c.fechar() : c.abrir(c.selo() && !c.missoes().length ? 'zap' : 'hoje')) } : null; },   /* (9.6.5) o celular, antes do escudo */ get jeito() { const P = S() && S().esp; return P ? { nome: () => P.tit(), novo: () => P.novo(), abrir: () => P.registro() } : null; },   /* (8.16.0) o registro dos espectros */ pos: () => (L.I ? pos() : { x: 0, z: 0 }), get ocupado() { return !!M.ocupado || !!document.getElementById('mtCard'); }, mil: (n) => String(n | 0).replace(/\B(?=(\d{3})+$)/g, '\u202f') };
    function ler() {
      const d = dd(), I = inf() || {}, A = C.AF(), H = A ? A.hud() : null, F = C.SB() && C.SB().fama ? C.SB().fama.info() : null; Object.assign(estado, { hora: d.hora, dia: d.dia | 0, fakes: d.fakes | 0, idade: t(TM.idade, I.idade || 18), les: H, fama: F ? { v: Math.round(F.v), tend: F.tend, seg: F.segTxt } : null }); return estado;
    }
    const URL_ = {}, urlDe = (k, fn) => { if (!URL_[k]) { const c = fn(); URL_[k] = c ? 'url(' + c.toDataURL() + ')' : 'none'; } return URL_[k]; };
    J.arte = (el, tipo, k) => { let u = 'none', w = 32, h = 32; try { if (tipo === 'escudo') u = urlDe('e' + k, () => C.SB().escudo(k)); else if (tipo === 'marca') u = urlDe('m' + k, () => Marcas.icone(k, 1)); else { const p = tipo === 'selecao' ? 'BR' : k; if (tipo === 'selecao') h = 21; else { w = 15; h = 10; } u = urlDe('b' + p, () => { const c = document.createElement('canvas'); c.width = 24; c.height = 16; C.bandeira(c.getContext('2d'), p, 24, 16); return c; }); } } catch (e) { /* sem o desenho: fica só o texto */ } el.style.background = u + ' center/' + w + 'px ' + h + 'px no-repeat'; };
    J.clube = () => { const I = inf(), g = I.lugar || { pais: 'BR' }; return { k: I.k, nome: I.time.nome, liga: I.liga || T('Brasileirão A'), pais: g.pais || 'BR', lugar: C.lugarTxt(I), selecao: C.naSelecao() }; };
    J.marca = () => { const m = mt(), p = m.patro && (dd().dia | 0) <= (m.patro.ate | 0) ? m.patro : null; try { return p ? { id: p.id, nome: Marcas.porId[p.id].nome } : null; } catch (e) { return null; } };
    J.dataTx = (q) => { const FM = window.FutebolJS._festasMetro, fe = FM && FM.festa(); if (fe && fe.noDia) return (q === 'curta' ? '' : Calendario.longo(dd()) + ' · ') + T(fe.nome);   // (8.11.0) no feriado do país, o nome dele no lugar do dia da semana
      const d = dd(), s = T(api.DIAS_SEM[api.diaSemana()]); return q === 'curta' ? s + ' ' + Calendario.curto(d) : q === 'dia' ? s + ', ' + Calendario.longo(d) : Calendario.longo(d); };
    const tvHoje = () => { try { const k = C.SB().tv ? C.SB().tv.estado().marcado : null; return k && k.dia >= dd().dia ? k : null; } catch (e) { return null; } }, falta = (h) => dur(Math.max(0, Math.ceil((h - dd().hora) * 6 - 1e-6) * 10));
    J.jogoTx = () => {
      const d = dd(), g = J_(), tv = tvHoje() ? ' · TV' : ''; if (!g) return { adv: null, hoje: false, curto: T(TM.curSem), sub: tv.slice(3), longo: T(TM.semJogo) }; if (g.dia === d.dia && g.fora) return { adv: g.advK, hoje: false, curto: T(TM.curSem), sub: g.fora, longo: t(TM.foraJogo, g.fora) };
      const n = g.dia - d.dia, onde = g.neutro && g.cidade ? g.cidade : T(g.casa ? TM.emCasa : TM.fora), f = g.h - d.hora; return { adv: g.advK, hoje: n === 0, curto: n === 0 ? t(TM.curHoje, hh(g.h)) : Calendario.curto(d, g.dia) + ', ' + hh(g.h), sub: onde + ' · ' + (n === 0 ? (f <= 0 ? T(TX.comecou) : t(TX.faltam, falta(g.h))) : n === 1 ? T(TX.amanha) : t(TX.dias, n)) + tv, longo: n === 0 ? t(TM.hojeJogo, g.comp, g.adv, hh(g.h), onde) : t(TM.proxJogo, Calendario.comAno(d, g.dia), g.adv, hh(g.h)) };
    };
    const feitoTreino = () => mt().treinoDia === dd().dia, feitoComida = () => dd().comeuSaudavelDia === dd().dia;
    J.rotina = () => { const h = dd().hora; return [{ nome: T(TM.hTreino), st: feitoTreino() ? 'ok' : '' }, { nome: T(TM.hComida), st: feitoComida() ? 'ok' : '' }, { nome: t(TM.hSono, hh(C.H_FECHA)), st: h > C.H_FECHA || h < 5 ? 'perd' : '' }]; };
    J.rotinaTx = () => T(TM.hHoje) + ' ' + J.rotina().map((r) => r.nome).join(' · ');
    J.botoes = () => { const H = estado.les, g = J_(), I = inf() || {}; return H ? { pj: [H.mes, H.mesC], av: [H.semana, H.semanaC] } : { pj: g && g.dia > dd().dia && !I.ferias ? [T(TM.irJogo), T(TM.curPj)] : null, av: [T(TM.avancar), T(TM.curAv)] }; };
    J.vila = () => (M.les && M.les.ativa() ? null : C.estadoVila(inf()));

    // o que cada lugar mostra agora: quem decide é o estadoPonto do metropole.js; aqui entram o texto do horário e o selo
    J.pontos = () => {
      const I = inf(), d = dd(), h = d.hora, g = J_(), viaj = C.minViagem() / 60, L_ = []; if (!I || !I.time || !L.I) return L_;
      for (const p of L.I.pontos) {
        const e = C.estadoPonto(p.id, I); if (!e || !e.vis) continue; const q = Object.assign({}, p, { nome: T(PT[p.id]), ico: ICO_DE[p.id] || p.ico, aqui: !!e.aqui, fechado: !!e.off, estado: '' }), a = HORARIO[p.id];
        if (a && !e.viagem) q.estado = h < a[0] && e.off ? t(TX.abre, hh(a[0])) : h >= a[1] ? t(TX.abre, hh(a[0])) : e.off ? (h + viaj < a[0] ? t(TX.abre, hh(a[0])) : t(TX.antes, hh(a[1]))) : t(TX.ate, hh(a[1])); else if (p.id === 'hosp' || p.id === 'cine') q.estado = T(TX.h24);
        if (p.id === 'estadio' && g) Object.assign(q, { selo: 'jogo', seloHora: hh(g.h), seloTx: t(TX.contra, g.adv) + ', ' + hh(g.h) }); else if (e.viagem && g) Object.assign(q, { selo: 'jogo', seloHora: hh(g.h), seloTx: t(TX.deleg, hh(g.h)) }); else if (p.id === 'ct' && !q.fechado && !feitoTreino() && !hojeJ()) Object.assign(q, { selo: 'missao', seloTx: T(TX.treino) });
        else if (p.id === 'fisio' && estado.les) Object.assign(q, { selo: estado.les.fez ? '' : 'missao', seloTx: estado.les.fisio }); else if (p.id === 'imob' && M.imoveis && M.imoveis.nPend && M.imoveis.nPend()) Object.assign(q, { selo: 'alerta', seloTx: T(TX.imob) });
        L_.push(q);
      }
      return L_;
    };
    // as opções que antes abriam outra tela: a loja de roupas, o salão, o restaurante, o cassino ou o bar
    function opcoes(k, ch) {
      if (k === 'loja' && M.roupas && M.lojas) return [['alf', TM.lojaAlf, T(TM.lojaAlfS).split(' · ').pop()], ['str', TM.lojaStr, T(TM.lojaStrS).split(':')[0].trim()], ['ger', TM.lojaGer, T(TM.lojaGerS).split(', ').pop()]].map(([v, n, sub]) => ({ v, nome: T(n), sub })); if (k === 'salao' && M.salao && M.lojas) return [['bar', TM.salaoBar, TM.salaoBarS], ['sal', TM.salaoSal, TM.salaoSalS]].map(([v, n, s]) => ({ v, nome: T(n), sub: T(s).split(',')[0] }));
      if (k === 'rest' && M.rests && M.lojas && M.rests.opcoes) return M.rests.opcoes(ch); if (k === 'cassino' && M.bar && M.bar.opcoes) return M.bar.opcoes(); return null;
    }
    const SEM_PAR = { ct: 1, estadio: 1, casa: 1, vila: 1, fisio: 1, lazer: 1, quadra: 1, campo: 1, cine: 1 };   // aonde quem mora junto não vai por aqui (as mesmas regras do tocarPonto)
    J.cartao = (l) => {
      const d = dd(), k = l.id, m = mt(), g = J_(), v = C.meuVeic(), min = l.aqui ? 0 : C.minViagem(), ch = d.hora + min / 60, lin = [], ops = [], como = v ? v.nome : T(TM.metro) + ', ' + T(TM.onibus);
      if (l.aqui || l.estado) lin.push([[l.aqui ? T(TM.aqui) : '', l.estado].filter(Boolean).join(' · '), '']); if (l.seloTx) lin.push([l.seloTx, 'av1']); if (k === 'cine') lin.push([T(TM.cineTxt), '']); if (k === 'fisio') { ops.push({ t: T(TM.ir), pri: true, fn: () => C.ir(k) }); return { linhas: lin, ops }; }
      if (!l.aqui && !l.fechado) lin.push([t(TX.chega, dur(min), como, hh(ch % 24)), '']);
      if (hojeJ() && d.hora <= g.h + 0.2 && !l.fechado) { if (l.selo === 'jogo') { if (ch > g.h + 0.2) lin.push([T(TX.tarde), 'av2']); } else if (!l.aqui && ch + C.minViagem() / 60 > g.h + 0.2) lin.push([t(TX.semTempo, hh(g.h)), 'av2']); }
      const pc = C.parCasa(), sem = !!(pc && M.fam && M.fam.naoVai && M.fam.naoVai(k)), fora = pc && M.junto !== pc.id && M.casaPar && M.casaPar.ausente ? M.casaPar.ausente(pc.id) : null, leva = !!(pc && M.comp && !fora && !sem && !l.aqui && !l.fechado && !SEM_PAR[k] && ((m.onde || 'casa') === 'casa' || M.junto === pc.id));
      if (pc && sem && !l.aqui) lin.push([M.fam.naoVaiTxt(), '']); else if (pc && fora && !l.aqui && !l.fechado && !SEM_PAR[k]) lin.push([t(TM.parTrab, pc.nome, T(fora.onde), hh(fora.volta)), '']);
      const op = (x) => () => C.ir(k, Object.assign({ levar: leva && m.levaPar !== false }, x)), O = l.fechado ? null : opcoes(k, ch); if (l.fechado) ops.push({ t: T(TX.fechado), off: true }); else if (k === 'ct' && l.selo === 'jogo') { ops.push({ t: T(TM.delIr), pri: true, fn: op({ ct: 'viagem' }) }); if (C.abertoK('ct')) ops.push({ t: T(TM.delCT), fn: op({ ct: 'ct' }) }); }
      else if (O) for (const x of O) ops.push({ t: x.nome, sub: x.abre ? t(TX.abreAs, hh(x.abre)) : x.sub || '', off: !!x.abre, pri: !x.abre, fn: op({ v: x.v }) }); else ops.push({ t: T(l.aqui ? TM.entrarAqui : TM.ir), sub: l.aqui ? '' : dur(min), pri: true, fn: op({}) });
      const EF = window.FutebolJS && window.FutebolJS._efeitos, efeitos = EF && l.selo === 'jogo' && !l.fechado && !estado.les ? () => EF.fila({ cabe: ops.length > 1 ? 1 : 4,   /* com duas ações o cartão não tem lugar para mais de um selo */ jogo: g, viagem: C.minViagem(), dur: dur(C.minViagem()), aberto: (q, h) => C.abertoK(q, h), ir: (q) => C.ir(q, Object.assign({}, q === 'rest' ? { v: 'jap' } : {})) }) : null;   // (8.16.0, pedido do Herick) o que ajuda e o que atrapalha no jogo de hoje, no cartão do estádio
      return { linhas: lin, ops, efeitos, par: leva ? { nome: pc.nome, on: m.levaPar !== false } : null };
    };
    J.levar = () => { const m = mt(); m.levaPar = m.levaPar === false; };
    J.hoje = () => {
      const d = dd(), g = J_(), H = estado.les, R = J.rotina(), G = J.jogoTx(), L_ = [], tv = tvHoje(), np = M.imoveis && M.imoveis.nPend ? M.imoveis.nPend() : 0; if (H) return [{ ico: 'cruz', c: 'alerta', t: H.linha, id: 'fisio' }, { ico: 'hospital', c: H.fez ? 'ok' : '', t: H.fisio, id: 'fisio' }];
      if (g) L_.push({ ico: 'jogo', c: G.hoje ? 'jogo' : '', t: t(TX.contra, g.adv), s: g.comp + (g.fora ? '' : ', ' + (g.neutro && g.cidade ? g.cidade : T(g.casa ? TM.emCasa : TM.fora))) + (G.hoje && !g.casa ? '. ' + t(TX.deleg, hh(g.h)) : ''), h: G.hoje ? hh(g.h) : Calendario.curto(d, g.dia), id: g.casa ? 'estadio' : G.hoje ? 'ct' : '' });
      if (tv) L_.push({ ico: 'tv', t: T(TX.tv), h: (tv.dia === d.dia ? '' : Calendario.curto(d, tv.dia) + ', ') + hh(tv.h) }); if (np) L_.push({ ico: 'chave', c: 'alerta', t: t(TX.pend, np), s: T(PT.imob), id: 'imob' });
      L_.push({ ico: 'halter', c: R[0].st, t: R[0].nome, s: R[0].st ? T(TX.feito) : T(PT.ct), id: 'ct' }, { ico: 'prato', c: R[1].st, t: R[1].nome, s: R[1].st ? T(TX.feito) : T(PT.rest), id: 'rest' }, { ico: 'cama', c: R[2].st, t: R[2].nome, s: R[2].st ? T(TX.passou) : T(PT.casa), id: 'casa' }); return L_;
    };
    Object.assign(J, { menuClube: () => { if (M.clube) M.clube.abrir(); }, cartaoFama: () => { if (M.fama && M.fama.cartao) M.fama.cartao(); }, irVila: () => C.tocarVila(), avancar: () => { const A = C.AF(); if (A) C.lesAcao(() => A.pularSemana()); else C.avancarDia(); }, irAoJogo: () => { const A = C.AF(); if (A) C.lesAcao(() => A.anuncioMes()); else C.irParaJogo(); } });

    // ================================================================ A HUD
    function montarHud() { tirarHud(); ler(); L.hud = U().criar(C.raiz(), L.I, J, { dia: L.dia }); L.dia = dd().dia | 0; L.hud.pintar(); L.hud.lugares(true); document.body.classList.add('mtIlhaOn'); return L.hud.el; }   // (a classe arruma as mensagens do celular no espaço delas, à direita)
    function tirarHud() { document.body.classList.remove('mtIlhaOn'); if (L.hud) { L.hud.limpar(); L.hud = null; } }
    function pintar(tudo) { if (!L.hud) return; ler(); L.hud.lugares(!!tudo); L.hud.pintar(); if (L.hud._M.sel) L.hud.cartao(); }
    // o relógio e o resto da barra leem o estado: ele é refeito quando a HUD é pintada; a hora muda a cada quadro
    for (const [k, fn] of [['hora', () => dd().hora], ['dia', () => dd().dia | 0], ['fakes', () => dd().fakes | 0]]) Object.defineProperty(estado, k, { get: fn, set: () => {}, enumerable: true });
    function limpar() { parar(); tirarHud(); soltarMini(); tirarVaga(); if (L.I && L.I.avatar) L.I.avatar(null); if (L.I) { L.I.limpar(); L.I = null; L.k = ''; } }
    return { pode, obra, montarHud, tirarHud, pintar, quadro, partir, soltarMini, transporte, vestir: () => { if (L.I && L.on) vestirAvatar(); }, parar, limpar, _L: L, _J: J };
  }

  window.FutebolJS = window.FutebolJS || {};
  const mod = { id: 'mapaMetro', nome: 'O mapa da cidade grande em ilha, no jogo', nucleoMinimo: '8.8.0', iniciar: async () => {}, criar, _tx: TX };
  window.FutebolJS._mapaMetro = mod; if (window.FutebolJS.registrarFase) window.FutebolJS.registrarFase(mod);
})();
