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
   (8.0.29) A MUDANÇA (mudanca.js): o negócio que ficou em outra cidade com gerente (im.cidade) não conta como trabalho: quem mora junto
     vive do lucro e não sai de casa. Fora do Brasil, sem negócio lá, também não sai (não dá para ir ao emprego da cidadezinha).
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
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  // (8.0.15) O TRABALHO de quem mora junto (pedido do Herick). Antes do presente da imobiliária: o emprego de sempre, NA CIDADEZINHA
  //   (vai e volta de ônibus: 2 h de cada lado). Com o negócio dado de presente (metro.imoveis[].par): trabalha no negócio dele(a) na
  //   cidade grande (40 min de cada lado). dias: 0 = segunda ... 6 = domingo. h0/h1 = o expediente; via = horas de viagem.
  //   Fora de casa nesse intervalo: em casa ela/ele some pela porta e volta pela porta; não dá para levar junto (metropole.js).
  const TRAB = {
    lucia: { onde: X('a cafeteria da cidadezinha', 'the hometown café', 'la cafetería del pueblo', 'il caffè del paesino', 'le café de la petite ville'), dias: [0, 1, 2, 3, 4], h0: 7.8, h1: 17 },
    carla: { onde: X('a Forno a Lenha, na cidadezinha', 'Forno a Lenha, back in the hometown', 'Forno a Lenha, en el pueblo', 'Forno a Lenha, nel paesino', 'Forno a Lenha, dans la petite ville'), dias: [2, 3, 4, 5, 6], h0: 16.75, h1: 23.5 },
    cadu: { onde: X('o mercadinho da cidadezinha', 'the hometown market', 'el almacén del pueblo', 'il negozietto del paesino', 'la supérette de la petite ville'), dias: [0, 1, 2, 3, 4], h0: 7.75, h1: 15 },
    rosa: { onde: X('o hospital da cidadezinha', 'the hometown hospital', 'el hospital del pueblo', 'l’ospedale del paesino', 'l’hôpital de la petite ville'), dias: [0, 1, 2, 3, 4], h0: 7, h1: 15 },
    joao: { onde: X('a rádio da cidadezinha', 'the hometown radio station', 'la radio del pueblo', 'la radio del paesino', 'la radio de la petite ville'), dias: [0, 1, 2, 3, 4, 5], h0: 6, h1: 11 },
    julia: { onde: X('a escola da cidadezinha', 'the hometown school', 'la escuela del pueblo', 'la scuola del paesino', 'l’école de la petite ville'), dias: [0, 1, 2, 3, 4], h0: 7, h1: 12.5 },
  };
  const TRAB_P = {   // com o negócio de presente (na cidade grande)
    lucia: { onde: X('o café dela', 'her café', 'su café', 'il suo caffè', 'son café'), dias: [0, 1, 2, 3, 4, 5], h0: 7, h1: 15 },
    carla: { onde: X('a pizzaria dela', 'her pizzeria', 'su pizzería', 'la sua pizzeria', 'sa pizzeria'), dias: [2, 3, 4, 5, 6], h0: 17, h1: 23 },
    cadu: { onde: X('o mercado dele', 'his market', 'su mercado', 'il suo negozio', 'son épicerie'), dias: [0, 1, 2, 3, 4, 5], h0: 8, h1: 16 },
    rosa: { onde: X('o espaço de cuidados dela', 'her care center', 'su espacio de cuidados', 'il suo centro di cura', 'son espace de soins'), dias: [0, 1, 2, 3, 4], h0: 8, h1: 16 },
    joao: { onde: X('o bar esportivo dele', 'his sports bar', 'su bar deportivo', 'il suo bar sportivo', 'son bar sportif'), dias: [2, 3, 4, 5, 6], h0: 17, h1: 23 },
    julia: { onde: X('a escolinha dela', 'her football school', 'su escuelita', 'la sua scuola calcio', 'son école de foot'), dias: [0, 1, 2, 3, 4, 5], h0: 8, h1: 13 },
  };
  const VIA = 2, VIA_P = 0.67;
  const TXC = {
    sai: [X('Tô indo pro trabalho! Volto às {0}.', 'Off to work! Back at {0}.', '¡Me voy al trabajo! Vuelvo a las {0}.', 'Vado al lavoro! Torno alle {0}.', 'Je pars au travail ! Je reviens à {0}.'),
      X('Hora de ir. Se cuida, tá? Até as {0}.', 'Time to go. Take care, okay? See you at {0}.', 'Hora de irme. Cuídate, ¿sí? Hasta las {0}.', 'È ora di andare. Abbi cura di te, ok? A più tardi, alle {0}.', 'C’est l’heure. Prends soin de toi, d’accord ? À {0}.'),
      X('Fui! Qualquer coisa me liga. Chego lá pelas {0}.', 'I’m off! Call me if you need anything. I’ll be back around {0}.', '¡Me fui! Cualquier cosa me llamas. Vuelvo como a las {0}.', 'Vado! Per qualsiasi cosa chiamami. Torno verso le {0}.', 'J’y vais ! Appelle-moi si besoin. Je rentre vers {0}.')],
    chega: [X('Cheguei! Que dia...', 'I’m home! What a day...', '¡Llegué! Qué día...', 'Sono a casa! Che giornata...', 'Me voilà ! Quelle journée...'),
      X('Voltei! Alguém sentiu a minha falta?', 'I’m back! Did anyone miss me?', '¡Volví! ¿Alguien me extrañó?', 'Eccomi! Qualcuno ha sentito la mia mancanza?', 'Je suis de retour ! J’ai manqué à quelqu’un ?'),
      X('Ufa, em casa. Agora sim.', 'Phew, home. That’s more like it.', 'Uf, en casa. Ahora sí.', 'Uff, a casa. Così va meglio.', 'Ouf, à la maison. Voilà qui est mieux.')],
  };

  function criar(C) {
    // C = { api, dd, mt, sentarEm, emPe, fora, aqui }
    const api = C.api, S = () => api.S();
    const P = { A: null, R: null, par: null, nav: null, canto: '', alvo: null, rota: null, assento: null, espera: 0, tRefaz: 0, o: null, fora: false, saindo: false, livreT: 0 };
    // (8.0.15) o trabalho: o expediente de hoje e se ela/ele está fora agora (null ou { volta, onde })
    const aqui = (im) => (C.aqui ? C.aqui(im) : !im.cidade);   // (8.0.29) o imóvel é da cidade onde mora (o metropole.js compara as cidades; saves antigos guardavam a chave do clube)
    const presente = (id) => { const m = C.mt ? C.mt() : null; return !!(m && Array.isArray(m.imoveis) && m.imoveis.some((im) => im && im.par === id && aqui(im))); };   // (8.0.29) só o negócio DAQUI (da cidade onde mora)
    const longe = (id) => { const m = C.mt ? C.mt() : null; return !!(m && Array.isArray(m.imoveis) && m.imoveis.some((im) => im && im.par === id && !aqui(im))); };   // (8.0.29) o negócio ficou em outra cidade, com gerente
    function trabDe(id) { const p = presente(id); if (!p && (longe(id) || (C.fora && C.fora()))) return null;   // (8.0.29) vive do lucro do negócio (com gerente) / fora do Brasil não dá para ir ao emprego da cidadezinha
      const W = (p ? TRAB_P : TRAB)[id]; return W ? Object.assign({ via: p ? VIA_P : VIA, presente: p }, W) : null; }
    function ausencia(id, dia, h) {
      const W = trabDe(id); if (!W) return null;
      { const m = C.mt ? C.mt() : null, F = m && m.folgaPar; if (F && F.id === id && (F.dia === dia || (F.dia + 1 === dia && F.ate < 12 && h < F.ate))) return null; }   // (8.0.15) faltou hoje: saiu com o jogador no horário do trabalho
      const ds = ((((dia || 1) - 1) % 7) + 7) % 7, a = W.h0 - W.via, b = W.h1 + W.via;
      if (W.dias.indexOf(ds) >= 0 && h >= a && h < Math.min(24, b)) return { volta: b > 24 ? b - 24 : b, onde: W.onde };
      if (b > 24 && W.dias.indexOf((ds + 6) % 7) >= 0 && h < b - 24) return { volta: b - 24, onde: W.onde, ontem: true };   // (o expediente que passa da meia-noite)
      return null;
    }
    const ausente = (id) => { const d = C.dd(); return id ? ausencia(id, d.dia, d.hora) : null; };
    // (8.0.15, revisor de rotinas) chegou em casa junto com o jogador no horário do trabalho: falta hoje (não some ao entrar)
    function folga(id) { const d = C.dd(), au = ausente(id), m = C.mt ? C.mt() : null; if (au && m) m.folgaPar = { id, dia: au.ontem ? d.dia - 1 : d.dia, ate: au.volta }; }   // (o resto do turno de ontem, depois da meia-noite: a folga é de ontem, não apaga o turno de hoje)
    const fmt = (k, ...a) => { let s = T(k); a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };
    const pk = (L) => L[Math.floor(Math.random() * L.length)];
    function dizer(txt) { try { if (api.balao && P.A) api.balao(P.A, P.par.nome, txt, { gesto: true }); } catch (e) { /* sem balão */ } }
    function sumir() { const A = P.A; largar(A); P.rota = null; P.alvo = null; P.canto = ''; P.saindo = false; P.fora = true; try { api.sumirV(A); } catch (e) { A.x = 0; A.z = -500; } }
    function voltar(daPorta) {
      const A = P.A, sd = P.R.saida || { x: 0, z: 0 }; P.fora = false; P.canto = ''; P.voltouH = C.dd().hora; P.voltouDia = C.dd().dia;   // (a conversa da volta do trabalho: falasPar.js)
      if (daPorta) { const J = S().jog, cand = [[0, -0.6], [1.0, -0.7], [-1.0, -0.7], [0, -1.6], [1.3, -1.5], [-1.3, -1.5]].map(([dx, dz]) => (P.nav ? P.nav.pontoLivre(sd.x + dx, sd.z + dz) : null) || { x: sd.x + dx, z: sd.z + dz }), q = cand.find((c) => !J || Math.hypot(c.x - J.x, c.z - J.z) > 1.2) || cand.reduce((a, c) => (!J || Math.hypot(c.x - J.x, c.z - J.z) > Math.hypot(a.x - J.x, a.z - J.z) ? c : a)); try { api.surgirV(A, q.x, q.z, NORTE); } catch (e) { A.x = q.x; A.z = q.z; } dizer(fmt(pk(TXC.chega))); }   // (entra pela porta sem nascer em cima do jogador)
      else { try { api.surgirV(A, A.x, A.z, A.yaw); } catch (e) { /* nada */ } irPara(cantoAgora(C.dd().hora), true); }
    }

    // ---- as poses de cada canto (por cima da pose normal)
    const braco = (b, z, x, c) => { b.rotation.z = z; b.rotation.x = x; if (typeof usarCotovelo === 'function') usarCotovelo(b, 0, c); };
    function poseCoz(A, m) { const t = (A.t || 0); for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) braco(b, 0.95 + Math.sin(t * 5 + s) * 0.1, s * 0.22, 0.5); if (m.cabecaLigada) usarCabeca(m, -0.2); }   // as mãos na bancada (mexendo)
    function poseCel(A, m) { braco(m.bracoD, 1.05, 0.3, 1.45); braco(m.bracoE, 0.7, -0.3, 1.2); if (typeof usarCabeca === 'function') usarCabeca(m, -0.22); }   // sentado olhando o celular (as duas mãos na frente do peito)
    function poseAlonga(A, m) { const t = (A.t || 0), k = Math.sin(t * 1.3); braco(m.bracoE, 2.9 + k * 0.08, 0.25 + k * 0.1, 0); braco(m.bracoD, 2.9 - k * 0.08, -0.25 + k * 0.1, 0); m.corpo.rotation.x = k * 0.12; }   // alongando, os braços para cima, inclinando de um lado para o outro
    function poseTv(A, m) { const t = (A.t || 0); braco(m.bracoD, 0.9 + Math.max(0, Math.sin(t * 2.2)) * 0.5, 0.2, 0.9); braco(m.bracoE, 0.45, -0.3, 0.6); }   // no sofá, gesticulando com a TV

    function cantoAgora(h) { const L = DIA.find((q) => h < q[0]) || DIA[DIA.length - 1]; let c = L[1]; if (c === 'canto1' || c === 'canto2') c = (CANTO[P.par.id] || CANTO.lucia)[c === 'canto1' ? 0 : 1]; return c; }
    function assentoDe(tipo) {
      // (8.0.24, pedido do Herick) os assentos de VERDADE da sala (S().assentos: cópias feitas pelo entrarEm, as que o jogador usa e marca);
      //   o P.R.assentos é a lista crua da planta: marcar ocupado nela não impedia o jogador de sentar em cima de quem já estava sentado
      const s0 = S(), Ls = s0 && s0.dentro && s0.assentos && s0.assentos.length ? s0.assentos : P.R.assentos;
      const L = (Ls || []).filter((a) => (tipo === 'sofa' ? a.tipo === 'sofa' : a.tipo !== 'sofa') && (!a.ocupado || a.ocupado === P.A));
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
        return { x: q.x, z: q.z, fim: (A) => { A.poseFn = null; A.sentado = true; A.deitado = true; A.x = K.cama[0]; A.z = K.cama[1]; A.y = 0.28; A.yaw = A.yawAlvo = SUL; A.andando = false; cobertor(true); }, dorme: true };   // (8.0.17) o deitado do motor da cidade (A = o meio do corpo, a raiz 0,8 m para o pé): a raiz a 0,57 m, logo acima do colchão (0,48). Antes A.y 0,46 deixava o corpo flutuando por cima da colcha   // deitado: a cabeça no travesseiro (norte). sentado também: a cidade não puxa o y para o chão
      }
      // livre: um ponto aberto no meio da sala (longe dos móveis), alongando
      const L = P.R.lim || { x0: -3, x1: 3, z0: -3, z1: 3 }, cx = (L.x0 + L.x1) / 2 + (L.x1 - L.x0) * 0.12, cz = (L.z0 + L.z1) / 2 + 0.4;
      const q = P.nav ? P.nav.pontoLivre(cx, cz) : { x: cx, z: cz };
      return { x: q.x, z: q.z, fim: (A) => { A.yawAlvo = SUL; A.poseFn = poseAlonga; } };
    }
    // (8.0.12, revisor-cenas-3d) dormindo: coberto do peito aos pés (uma caixa só, criada na primeira noite e escondida de dia)
    function cobertor(on) {
      const K = P.R && P.R.mtCasaPar; if (!K || !K.cama) return;
      if (on && !P.cob) { const G = new api.Geo(), cor = K.colcha || '#e8e0cc'; const W = K.cobW || 1.1; G.box(W, 0.48, 0.7, cor, 0, 0, -0.4); G.box(W, 0.45, 0.8, cor, 0, 0, 0.3); G.box(W + 0.02, 0.05, 0.16, '#f4f2ec', 0, 0.47, -0.68); P.cob = G.malha(api.MAT); P.cob.position.set(K.cobX != null ? K.cobX : K.cama[0], 0.48, K.cama[1] + 0.25); P.R.grupo.add(P.cob); }   // o peito um pouco mais alto que as pernas (a dobra branca em cima); as duas partes altas o bastante para cobrir os pés deitados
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
      P.fora = false; P.saindo = false; P.livreT = 0;
      if (ausente(par.id)) sumir(); else irPara(cantoAgora(C.dd().hora), true);   // (8.0.15) no trabalho: a casa está sem ela/ele
      R.alvosVivos = (v) => { const s = S(); if (!P.A || s.modo !== 'livre' || P.A.deitado || P.fora || P.saindo) return; v.push({ x: P.A.x, z: P.A.z + 0.7, r: 1.2, txt: P.o.txt, y: P.A.sentado ? 1.9 : 2.4, fn: P.o.falar }); };
    }
    function sair() {
      if (P.A) { try { largar(P.A); } catch (e) { /* já saiu */ } }
      if (P.cob) { if (P.cob.parent) P.cob.parent.remove(P.cob); try { P.cob.geometry.dispose(); } catch (e) { /* nada */ } P.cob = null; }
      if (P.R && P.R.alvosVivos) P.R.alvosVivos = null;
      P.A = null; P.R = null; P.par = null; P.nav = null; P.rota = null; P.alvo = null; P.assento = null; P.canto = ''; P.fora = false; P.saindo = false;
    }
    function tick(dt) {
      const A = P.A, s = S(); if (!A || !s || !s.jog) return; A.t = (A.t || 0) + dt;
      if (s.modo !== 'livre') { A.andando = false; P.livreT = 0; return; }   // numa cena (conversando, dormindo): fica onde está
      P.livreT += dt; const J = s.jog;
      // (8.0.15) o trabalho: na hora de ir, levanta, anda até a porta e some (com uma fala); na volta, entra pela porta. Se a hora chegou
      //   enquanto o jogador dormia ou acabou de entrar (menos de 0,6 s livre), já está fora / já voltou, sem a caminhada.
      const au = ausente(P.par.id);
      if (au && !P.fora && !P.saindo) {
        if (P.livreT < 0.6) { sumir(); return; }
        largar(A); const sd0 = P.R.saida || { x: A.x, z: A.z }, sd = Math.hypot(sd0.x - J.x, sd0.z - J.z) > 1.1 ? sd0 : [[1.2, 0], [-1.2, 0], [1.2, -0.6], [-1.2, -0.6]].map(([dx, dz]) => (P.nav ? P.nav.pontoLivre(sd0.x + dx, sd0.z + dz) : null) || { x: sd0.x + dx, z: sd0.z + dz }).reduce((a, c) => (Math.hypot(c.x - J.x, c.z - J.z) > Math.hypot(a.x - J.x, a.z - J.z) ? c : a)); P.saindo = true; P.canto = 'saida'; P.alvo = { x: sd.x, z: sd.z, fim: () => sumir() };   // (o jogador em cima do tapete da porta: sai pelo lado dele, sem encostar)
        P.rota = P.nav ? P.nav.caminho(A.x, A.z, sd.x, sd.z, { x: J.x, z: J.z, r: 0.9 }) || P.nav.caminho(A.x, A.z, sd.x, sd.z) || [{ x: sd.x, z: sd.z }] : [{ x: sd.x, z: sd.z }]; dizer(fmt(pk(TXC.sai), api.fmtHora ? api.fmtHora(au.volta) : au.volta));   // (contorna o jogador: não passa por dentro dele)
      }
      if (P.saindo && !au) { P.saindo = false; P.rota = null; P.alvo = null; P.canto = ''; }   // (a hora pulou e o expediente acabou enquanto ela ia para a porta: fica)
      if (P.fora) { if (!au) voltar(P.livreT >= 0.6); return; }
      if (!P.saindo) { const c = cantoAgora(C.dd().hora); if (c !== P.canto) irPara(c, false); }
      if (P.rota && P.rota.length) {
        const p = P.rota[0], dx = p.x - A.x, dz = p.z - A.z, d = Math.hypot(dx, dz), st = (A.vel || 1.15) * dt;
        const nx = A.x + dx / (d || 1) * Math.min(st, d), nz = A.z + dz / (d || 1) * Math.min(st, d);
        if (!J.sentado && Math.hypot(nx - J.x, nz - J.z) < (P.saindo ? 0.8 : 0.62)) {   // o jogador no caminho: espera um pouco e contorna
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
    const voltou = () => (P.voltouDia === C.dd().dia ? P.voltouH : null);

    // ================================================================ (8.0.24, pedido do Herick) O GRÃO EM CASA: o gato da Lúcia tem vida própria
    //   Passeia pela casa (a grade de caminhos da casa: serve para as quatro plantas), sobe no sofá e dorme nele (o lugar fica reservado:
    //   ninguém senta em cima dele), come no potinho, dorme na caminha, vem se esfregar nas pernas do jogador. De noite, quase só dorme.
    //   O carinho (uma vez por dia, quem decide é o metropole.js): ele agacha do lado do gato (ou fica de pé, se o gato está no sofá).
    const GR = { G: null, R: null, nav: null, pl: [], a: null, ocup: false, sons: null };
    const rnd = (a, b) => a + Math.random() * (b - a), pick = (l) => l[Math.floor(Math.random() * l.length)];
    function graoEntrar(R, G, nav, o) {
      graoSair(); if (!R || !G) return; GR.G = G; GR.R = R; GR.nav = nav || null; GR.pl = []; GR.a = null; GR.ocup = false; GR.sons = (o && o.sons) || null;
      G.vel = 0.6; G.fase = G.fase || 0; G.rota = null; G.pulo = null; GR.pl = [{ t: 'fica', estado: G.estado, dur: rnd(6, 14) }];   // (começa como estava: na caminha)
    }
    function graoSair() { soltarSofa(); GR.G = null; GR.R = null; GR.nav = null; GR.pl = []; GR.ocup = false; }
    function soltarSofa() { const a = GR.a; if (a && a.ocupado === GR.G) a.ocupado = null; GR.a = null; }
    const cam = (x0, z0, x1, z1) => { const r = GR.nav ? GR.nav.caminho(x0, z0, x1, z1) : null; return r && r.length ? r : null; };
    const livre = (x, z) => (GR.nav ? GR.nav.pontoLivre(x, z) : { x, z });
    function sofasLivres() { const s0 = S(), L = (s0 && s0.assentos) || []; return L.filter((a) => a.tipo === 'sofa' && !a.ocupado && (a.h || 0.45) < 0.7); }
    // o plano: uma lista de passos { t: 'ir' (pts, vel, depois) | 'pula' (x, y, z, depois) | 'fica' (estado, dur, yaw) | 'sofa' (a: reserva) }
    function planoGrao() {
      const G = GR.G, R = GR.R, h = C.dd().hora, noite = h >= 21 || h < 7, J = S().jog, Lm = R.lim || { x0: -3, x1: 3, z0: -3, z1: 3 }, cama = R.mtGato, L = [];
      const desce = () => { if (G.y > 0.2) { const a = GR.a, fx = a ? a.fx || 0 : 0, fz = a ? a.fz || 0 : 1, q = livre(G.x + fx * 0.55, G.z + fz * 0.55) || { x: G.x, z: G.z + 0.5 }; L.push({ t: 'pula', x: q.x, y: 0, z: q.z, depois: 'senta', solta: true }); return q; } return { x: G.x, z: G.z }; };
      const p0 = desce(), irAte = (x, z, depois, vel) => { const r = cam(p0.x, p0.z, x, z); if (!r) return false; L.push({ t: 'ir', pts: r.concat([{ x, z }]), vel: vel || 0.6, depois: depois || 'senta' }); return true; };
      const op = Math.random(), sof = sofasLivres();
      if ((noite ? op < 0.35 : op < 0.28) && sof.length) {                // o sofá: sobe, deita e dorme
        const a = pick(sof), fx = a.fx || 0, fz = a.fz || 0, q = livre(a.x + fx * 0.6, a.z + fz * 0.6);
        if (q && irAte(q.x, q.z, 'senta')) { L.push({ t: 'sofa', a }, { t: 'pula', x: a.x, y: a.h || 0.45, z: a.z, depois: 'deita', a }, { t: 'fica', estado: 'deita', dur: rnd(4, 8) }, { t: 'fica', estado: 'dorme', dur: noite ? rnd(50, 90) : rnd(20, 40) }, { t: 'fica', estado: 'estica', dur: 1.2 }); return L; }
      }
      if (cama && (noite ? op < 0.85 : op < 0.42)) {                     // a caminha
        if (irAte(cama.x, cama.z, 'senta')) { L.push({ t: 'fica', estado: 'deita', dur: rnd(3, 6), y: 0.07 }, { t: 'fica', estado: 'dorme', dur: noite ? rnd(60, 120) : rnd(18, 35), y: 0.07 }, { t: 'fica', estado: 'estica', dur: 1.2, y: 0.07 }); return L; }
      }
      if (cama && cama.pote && op < 0.56) {                              // o potinho
        const lx = cama.pote.x - (cama.lado || 1) * 0.28; if (irAte(lx, cama.pote.z, 'come')) { L.push({ t: 'fica', estado: 'come', dur: rnd(4, 7), yaw: (cama.lado || 1) > 0 ? 0 : Math.PI }); return L; }
      }
      if (S().modo === 'livre' && Math.hypot(J.x - G.x, J.z - G.z) < 6 && op < 0.72) {   // vem se esfregar nas pernas dele
        const ang = Math.random() * Math.PI * 2, q = livre(J.x + Math.cos(ang) * 0.42, J.z + Math.sin(ang) * 0.42);
        if (q && irAte(q.x, q.z, 'esfrega', 0.9)) { L.push({ t: 'fica', estado: 'esfrega', dur: rnd(2, 3.5), olhaJ: true }, { t: 'fica', estado: 'senta', dur: rnd(3, 6), olhaJ: true }); return L; }
      }
      for (let k = 0; k < 8; k++) {                                       // passeia: um canto qualquer da casa
        const q = livre(rnd(Lm.x0 + 0.5, Lm.x1 - 0.5), rnd(Lm.z0 + 0.5, Lm.z1 - 0.5)); if (!q || Math.hypot(q.x - p0.x, q.z - p0.z) < 1.2) continue;
        if (irAte(q.x, q.z, 'senta', Math.random() < 0.15 ? 1.7 : 0.6)) { L.push({ t: 'fica', estado: Math.random() < 0.3 ? 'estica' : 'senta', dur: rnd(4, 9) }); return L; }
      }
      L.push({ t: 'fica', estado: 'senta', dur: rnd(4, 8) }); return L;
    }
    function moverGrao(G, dt) {
      if (G.pulo) {
        const Q = G.pulo; Q.t += dt; const k = Math.min(1, Q.t / Q.dur); Q.k = k;
        G.x = Q.x0 + (Q.x1 - Q.x0) * k; G.z = Q.z0 + (Q.z1 - Q.z0) * k; G.y = Q.y0 + (Q.y1 - Q.y0) * k + Math.sin(k * Math.PI) * Q.h; G.sombraY = k < 0.5 ? Q.y0 : Q.y1;
        if (k >= 1) { G.pulo = null; G.y = Q.y1; G.sombraY = Q.y1; G.estado = Q.depois || 'senta'; }
        return;
      }
      if (G.rota && G.rota.length) {
        const q = G.rota[0], dx = q.x - G.x, dz = q.z - G.z, d = Math.hypot(dx, dz), v = G.vel * dt;
        const alvo = Math.atan2(-dz, dx); let da = alvo - G.yaw; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; G.yaw += da * Math.min(1, dt * 9);
        if (d <= v) { G.x = q.x; G.z = q.z; G.rota.shift(); if (!G.rota.length) G.estado = G.depois || 'senta'; } else { G.x += dx / d * v; G.z += dz / d * v; }
      }
    }
    function graoTick(dt) {
      const G = GR.G; if (!G || !GR.R) return; moverGrao(G, dt); if (GR.ocup) return;
      if (!GR.pl.length) GR.pl = planoGrao();
      const p = GR.pl[0]; if (!p) return;
      if (p.t === 'ir') { if (!p.ini) { p.ini = true; G.y = 0; G.sombraY = 0; G.rota = p.pts.slice(); G.vel = p.vel; G.depois = p.depois; G.estado = p.vel > 1.2 ? 'corre' : 'anda'; } if (!G.rota || !G.rota.length) GR.pl.shift(); return; }
      if (p.t === 'sofa') { const a = p.a; if (a.ocupado && a.ocupado !== G) { GR.pl = []; return; } a.ocupado = G; GR.a = a; GR.pl.shift(); return; }   // (alguém sentou antes: muda de ideia)
      if (p.t === 'pula') {
        if (!p.ini) { p.ini = true; if (p.solta) soltarSofa(); G.rota = null; G.estado = 'pula'; G.yaw = Math.atan2(-(p.z - G.z), p.x - G.x); G.pulo = { x0: G.x, y0: G.y, z0: G.z, x1: p.x, y1: p.y, z1: p.z, t: 0, dur: 0.48, h: 0.25 + Math.abs(p.y - G.y) * 0.45, depois: p.depois }; }
        if (!G.pulo) { if (p.a) { G.yaw = Math.atan2(-(p.a.fz || 0), p.a.fx || 0) + Math.PI / 2; G.caudaLado = Math.random() < 0.5 ? 1 : -1; } GR.pl.shift(); }
        return;
      }
      if (!p.ini) { p.ini = true; p.tt = 0; G.estado = p.estado; if (p.yaw != null) G.yaw = p.yaw; if (p.y != null) { G.y = p.y; G.sombraY = p.y - 0.01; } if (p.estado === 'estica') G.tEst = 0; }
      if (p.estado === 'estica') G.tEst = (G.tEst || 0) + dt * 0.8;
      if (p.olhaJ) { const J = S().jog; G.yaw = Math.atan2(-(J.z - G.z), J.x - G.x); }
      p.tt += dt; if (p.tt >= p.dur) { if (p.y != null && !GR.a) { G.y = 0; G.sombraY = 0; } GR.pl.shift(); }
    }
    // o carinho: o jogador vai até o lado do gato, agacha (ou fica de pé, com o gato no sofá) e passa a mão; corações e o ronrono
    async function graoCarinho() {
      const G = GR.G, sx = S(), J = sx.jog; if (!G || GR.ocup) return false; GR.ocup = true; let agachou = false;
      try {
        if (G.pulo) { G.x = G.pulo.x1; G.z = G.pulo.z1; G.y = G.pulo.y1; G.sombraY = G.y; G.estado = G.pulo.depois || 'senta'; G.pulo = null; }
        G.rota = null; const alto = G.y > 0.25; if (!alto) G.estado = 'senta';
        if (alto) {                                                        // no sofá: ele vai até a frente do assento
          const a = GR.a, fx = a ? a.fx || 0 : 0, fz = a ? a.fz || 1 : 1, alvo = livre(G.x + fx * 0.62, G.z + fz * 0.62) || { x: G.x + fx * 0.62, z: G.z + fz * 0.62 };
          if (Math.hypot(J.x - alvo.x, J.z - alvo.z) > 0.12) { const r = cam(J.x, J.z, alvo.x, alvo.z); await api.andar(J, (r || []).map((q) => [q.x, q.z]).concat([[alvo.x, alvo.z]]), 1.5); }
          J.x = alvo.x; J.z = alvo.z;
        } else {                                                           // no chão: o GATO vem até ele e para do lado (leste ou oeste: a câmera vem do sul e ele não tapa o gato)
          const ok = [[0.56, 0.05], [-0.56, 0.05], [0.48, -0.28], [-0.48, -0.28], [0, -0.56]].map(([dx, dz]) => ({ x: J.x + dx, z: J.z + dz })).filter((q) => !GR.nav || GR.nav.livre(q.x, q.z)).sort((p, q) => Math.hypot(p.x - G.x, p.z - G.z) - Math.hypot(q.x - G.x, q.z - G.z));
          const q = ok[0] || { x: J.x + 0.5, z: J.z + 0.05 }, r = Math.hypot(q.x - G.x, q.z - G.z) > 0.08 ? cam(G.x, G.z, q.x, q.z) : null;
          G.y = 0; G.sombraY = 0; G.rota = (r || []).concat([{ x: q.x, z: q.z }]); G.vel = 1.0; G.depois = 'senta'; G.estado = 'anda';
          for (let k = 0; k < 60 && G.rota && G.rota.length; k++) { J.yawAlvo = yawPara(G.x - J.x, G.z - J.z); await api.esperar(100); }
          G.rota = null; G.x = q.x; G.z = q.z; G.estado = 'senta';
        }
        J.andando = false; J.yaw = J.yawAlvo = yawPara(G.x - J.x, G.z - J.z);
        if (!alto) G.yaw = yawPara(J.x - G.x, J.z - G.z) + Math.PI / 2;   // de lado para ele (os joelhos dele não entram no gato)
        await api.esperar(200);
        if (!alto) { J.sentado = true; J.assento = 0.3; agachou = true; }                // agachado do lado dele (o "sentado" baixinho da cidade, sem cadeira)
        J.gesto = 'estende'; let rr = null; try { rr = GR.sons && GR.sons.ronronar ? GR.sons.ronronar() : null; } catch (e) { rr = null; }
        try { if (api.coracoes) api.coracoes(G.x, (G.y || 0) + 0.55, G.z); } catch (e) { /* nada */ }
        await api.esperar(2400); if (rr && rr.parar) rr.parar();
        J.gesto = null; J.sentado = false; await api.esperar(250);
        if (!alto) { G.estado = 'esfrega'; await api.esperar(1100); G.estado = 'senta'; }
        GR.pl = [{ t: 'fica', estado: alto ? G.estado : 'senta', dur: rnd(3, 6), olhaJ: !alto }];
        return true;
      } finally { J.gesto = null; if (agachou) J.sentado = false; GR.ocup = false; }
    }
    const grao = { entrar: graoEntrar, sair: graoSair, tick: graoTick, carinho: graoCarinho, ocupado: () => GR.ocup, _GR: GR };
    return { entrar, sair, tick, ausente, folga, trabalho: trabDe, voltou, grao, _P: P, _ausencia: ausencia };
  }

  window.FutebolJS.registrarFase({ id: 'casaPar', nome: 'A rotina de quem mora junto', nucleoMinimo: '8.0.12', iniciar: async () => {}, criar });
})();
