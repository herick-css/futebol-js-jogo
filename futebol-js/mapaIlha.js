/* =====================================================================
   FUTEBOL JS · mapaIlha.js · (8.7.0, pedido do Herick) A ILHA DA CIDADEZINHA DENTRO DO JOGO (arquivo SEPARADO)
   ---------------------------------------------------------------------
   - Liga a maquete (ilhaVila.js) e a HUD (ilhaBase.js) na cidade de verdade. Quem usa:
       · MODO HISTÓRIA: cidade.js, abrirMapa() / fecharMapa(). Substitui o mapa 2D (que continua lá para o caso de um arquivo não baixar).
         Tocar num lugar conhecido abre o cartão: IR (o tempo padrão, 30 minutos: MIN_IDA) ou MARCAR (a setinha do jogo mostra o caminho e ele vai a pé).
       · MODO CARREIRA: carreira.js, no lugar da foto da cidade. Os pinos, os cartões e a viagem continuam sendo os do carreira.js.
   - O RELÓGIO NÃO PARA com o mapa aberto: a cidade continua rodando por baixo (só não é desenhada). Se uma cena, uma ligação ou a madrugada começa, o mapa
     fecha sozinho e devolve a tela.
   - O TEMPO É UM SÓ: nuvens, chuva, neve e neblina são os do S.clima (cidade.js). Na chuva forte os raios saem das nuvens da ilha e o trovão vem do SomChuva.
   - OS AVISOS (agenda()): jogo de hoje (torneio do sintético e do futsal, várzea, society, quadra), missão (a marca da missão, o trabalho, o banho), encontro e
     convite marcados (compromissosMarcados) e evento (a feira de domingo, o pagode de sábado, a festa do terreiro, o cinema). Aparecem no pino e na lista "Hoje".
   - criar(api) devolve { abrir, fechar, aberto, quadro, agenda, lugares, montar, desmontar, ilha, hud, _M }. api = apiMapaIlha() do cidade.js.
       quadro(dt)  o cidade.js chama no fim do gancho: desenha a ilha e segura o desenho da rua (RENDER_PAUSADO) enquanto o mapa está aberto.
   - (8.12.2, pedido do Herick) QUEM ANDA NO MAPA é o personagem dele em miniatura, com a roupa de agora (vestir e andarMini), como na cidade grande.
   - Não salva nada: lugares conhecidos, marca e cor são os de sempre (dados.descobertos, entrou, casasConhecidas, corMarca).
   - DESEMPENHO: a ilha é montada na primeira vez (perto de 50 ms) e fica guardada até a festa do mês mudar ou a cidade fechar. Aberta: umas 25 chamadas de desenho,
     menos que a rua.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const MIN_IDA = 30, PERTO = 9;                                          // o tempo padrão de uma ida (minutos) e a distância em que ele já está lá
  const TX = {
    entrar: X('Entrar', 'Go in', 'Entrar', 'Entra', 'Entrer'), jogo: X('Jogo: {0}', 'Match: {0}', 'Partido: {0}', 'Partita: {0}', 'Match : {0}'), racha: X('Racha com a galera', 'Pickup game with the crew', 'Picado con la banda', 'Partitella con gli amici', 'Petit match avec la bande'), trab: X('Trabalho', 'Work', 'Trabajo', 'Lavoro', 'Travail'), banho: X('Tomar banho em casa', 'Shower at home', 'Bañarse en casa', 'Fare la doccia a casa', 'Se doucher à la maison'),
    enc: X('Encontro com {0}', 'Meeting {0}', 'Encuentro con {0}', 'Appuntamento con {0}', 'Rendez-vous avec {0}'), feira: X('Feira de domingo', 'Sunday market', 'Feria del domingo', 'Mercato della domenica', 'Marché du dimanche'), pagode: X('Pagode na praça', 'Pagode night at the square', 'Pagode en la plaza', 'Pagode in piazza', 'Pagode sur la place'), sessao: X('Sessões de cinema', 'Movie screenings', 'Funciones de cine', 'Spettacoli al cinema', 'Séances de cinéma'),
    missao: X('Missão', 'Mission', 'Misión', 'Missione', 'Mission'), camp: X('Campeonato do seu Valdemar', 'Seu Valdemar’s tournament', 'Campeonato de don Valdemar', 'Campionato di seu Valdemar', 'Championnat de seu Valdemar'), inaug: X('Inauguração do lanche', 'Snack bar grand opening', 'Inauguración de la lonchería', 'Inaugurazione della paninoteca', 'Inauguration du snack'),
    parque: X('Parque de diversões', 'Amusement park', 'Parque de diversiones', 'Luna park', 'Fête foraine'), circo: X('Circo', 'Circus', 'Circo', 'Circo', 'Cirque'), junina: X('Festa junina', 'June festival', 'Fiesta de San Juan', 'Festa di giugno', 'Fête de la Saint-Jean'), quermesse: X('Quermesse', 'Parish fair', 'Kermés', 'Sagra', 'Kermesse'), halloween: X('Noite do Terror', 'Night of Terror', 'Noche del Terror', 'Notte del Terrore', 'Nuit de la Peur'), natal: X('Festa de Natal', 'Christmas fair', 'Fiesta de Navidad', 'Festa di Natale', 'Fête de Noël'),
    torneio: X('Jogo do torneio', 'Tournament match', 'Partido del torneo', 'Partita del torneo', 'Match du tournoi'), varzea: X('Jogo da várzea', 'Amateur league match', 'Partido del potrero', 'Partita amatoriale', 'Match amateur'),
  };
  const NOMES = { lucia: 'Lúcia', carla: 'Carla', cadu: 'Cadu', joao: 'João', julia: 'Júlia', rosa: 'Rosa', val: 'Seu Valdemar', violeta: 'Violeta', indigo: 'Índigo', breno: 'Breno', odete: 'Dona Odete', ravi: 'Ravi', quiteria: 'Quitéria', estela: 'Estela', firmino: 'Seu Firmino', helinho: 'Helinho', amaro: 'Seu Amaro', naia: 'Naiá', ziza: 'Ziza', maite: 'Maitê' };
  const DE_ENC = { pier: 'lago', deque: 'lago', role: 'lago', praca: 'praca', restaurante: 'restaurante', jantar: 'restaurante', pizzaria: 'pizzaria', casa: 'casa', casaLucia: 'alves', lago: 'lago' };
  const EMPREGO = { cafeteria: ['cafeteria', 8], mercado: ['supermercado', 14], pizzaria: ['pizzaria', 17] };
  // onde ele chega nos lugares sem porta (x, z e para onde olha): sempre do lado de fora, com espaço para andar
  const CHEGA = { casa: [-78.8, -3.2, 1.57], praca: [9.8, -11, 1.57], quadra: [-39, 9.4, -1.57], varzea: null, society1: [74, 29.4, -1.57], society2: null, cemiterio: [63.6, -63, 0], lago: null, casaPesca: [-49, 46.8, 1.57], escolinha: [6.2, -62.4, 0.6], chacara: [-88, -62.4, 2.4], terreiro: [2, 66, -1.57], pista: [84, 67.6, -0.8], mirante: [-113.4, 86, 3.1], campinho: [-97.4, 78, -1.57] };

  function criar(api) {
    const S = api.S, dd = () => S().dados, M = { ilha: null, hud: null, vis: false, chao: null, festa: '', modo: '', t: 0, tL: 0, indo: false, ant: null, foraN: 0 };
    const B = () => window.FutebolJS._ilhaBase, V = () => window.FutebolJS._ilhaVila;
    const Tt = (k, ...a) => { let s = T(k); a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };
    const mes = () => { try { return api.Calendario.data(dd()).mes; } catch (e) { return 3; } };
    const festa = () => { try { const f = S().bairro && S().bairro.FE; if (f && f.agora) return f.agora(); } catch (e) { /* o mês */ } return { 1: 'parque', 2: 'parque', 3: 'livre', 4: 'circo', 5: 'circo', 6: 'junina', 7: 'junina', 8: 'quermesse', 9: 'livre', 10: 'circo', 11: 'parque', 12: 'natal' }[mes()] || 'livre'; };
    // ---------------------------------------------------------------- OS AVISOS DE HOJE: [{ id (o lugar; null = sem lugar certo), selo, hora, tx }]
    function agenda() {
      const s = S(), d = dd(), hoje = d.dia || 1, h = d.hora, L = [], hh = api.fmtHora, ds = api.diaSemana(), por = (id, selo, hora, tx, quem) => { if (!L.some((q) => q.id === id && q.selo === selo && q.tx === tx)) L.push({ id, selo, h: hora, hora: hora == null ? '' : hh(((hora % 24) + 24) % 24), tx, quem }); };   // (8.9.0) quem = o nome no encontro: o celular (celularCidade.js) lê esta lista e não repete a missão que fala da mesma pessoa
      try { const tn = s.torneios, F = tn && tn._fns; if (F) for (const [t, id] of [['sin', 'society2'], ['fut', 'quadra']]) { const g = F.jogoDeHoje(t); if (g) por(id, 'jogo', F.horaDa(F.camp(t), g.r, F.DEF[t]), T(TX.torneio)); } } catch (e) { /* sem torneio */ }
      try { const F = s.varzea && s.varzea._fns, g = F ? F.jogoDeHoje() : null; if (g) por('varzea', 'jogo', g.r % 2 ? 10 : 14, T(TX.varzea)); } catch (e) { /* sem várzea */ }
      try { const A = api.fut().agenda; if (A && !A.feito && A.dia === hoje && h < A.hora + 1.5 && !L.some((q) => q.id === 'society2')) por('society2', 'jogo', A.hora, T(TX.racha)); } catch (e) { /* sem racha */ }
      // a missão com marca no mapa: o lugar mais perto dela (sem lugar perto, vira um pino próprio)
      const mk = api.marcaDaMissao(); if (mk) { let b = null, bd = 12; for (const l of V().LUGARES) { const pt = ponto(l), q = Math.min(Math.hypot(l.x - mk.x, l.z - mk.z), Math.hypot(pt.x - mk.x, pt.z - mk.z)); if (q < bd) { bd = q; b = l.id; } } const tx = String(s.missao).split('\n')[0]; if (b) por(b, 'missao', null, tx); else L.push({ id: 'missao', selo: 'missao', h: null, hora: '', tx, x: mk.x, z: mk.z }); }
      try { const e = api.empregoEscolhido(), E = EMPREGO[e]; if (E && api.missaoTrabalho()) por(E[0], 'missao', E[1], T(TX.trab)); } catch (e) { /* sem emprego */ }
      if (d.precisaBanho && !d.modoCarreira) por('casa', 'missao', null, T(TX.banho));   // (8.14.1) na carreira o banho não é missão
      try {
        for (const [id0, E] of api.compromissosMarcados()) {
          if (E.dia !== hoje || h > E.fim) continue; if (id0 === 'valCamp') { por('lanche', 'evento', E.hora + 0.72, T(TX.camp)); continue; } if (id0 === 'valInaug') { por('lanche', 'evento', E.hora + 0.72, T(TX.inaug)); continue; }
          const quem = id0.replace(/\d+$/, ''), v = +(/\d+$/.exec(id0) || [0])[0], c = quem === 'lucia' ? { encontro: d.encontroLucia } : quem === 'val' ? d.seuVal : d[quem]; let id = null;
          if (!v && c && c.encontro) { const lg = c.encontro.lugar; id = lg === 'casa' && quem !== 'lucia' ? quem : DE_ENC[lg] || (V().LUGARES.some((l) => l.id === lg) ? lg : null); }
          if (!id && s.bairroGente && s.bairroGente.N[quem]) { const p = s.bairroGente.N[quem].ondeDaCena ? s.bairroGente.N[quem].ondeDaCena(v) : null; let bd = 26; if (p) for (const l of V().LUGARES) { const q = Math.hypot(l.x - p.x, l.z - p.z); if (q < bd) { bd = q; id = l.id; } } }
          por(id, 'encontro', E.hora + 0.76, Tt(TX.enc, NOMES[quem] || quem), NOMES[quem] || quem);
        }
      } catch (e) { /* sem encontro */ }
      if (ds === 6 && h < 22) por('praca', 'evento', 7, T(TX.feira)); if (ds === 5 && h >= 6 && !(s.clima && s.clima.chuva > 0.5 && h >= 16.4)) por('praca', 'evento', 18, T(TX.pagode));
      const f = festa(); if (f !== 'livre' && s.bairro && h < 23) por('terreiro', 'evento', 15, T(TX[f] || TX.parque));
      return L;
    }
    // ---------------------------------------------------------------- OS LUGARES QUE ELE CONHECE (e os que têm aviso hoje)
    const FIXOS = { casa: 1, praca: 1, quadra: 1, cemiterio: 1 }, PRI = { missao: 4, jogo: 3, encontro: 2, evento: 1 };
    const fala = (nome) => { try { return api.nomeDoLugar(nome); } catch (e) { return ''; } };
    function lugares() {
      const s = S(), d = dd(), ent = d.entrou || {}, des = d.descobertos || {}, cas = d.casasConhecidas || {}, A = agenda(), J = s.jog, sai = [];
      let alv = null; const porta = (id) => { const P = api.PORTAS.find((q) => q.nome === id); if (!P) return null; if (!alv) try { alv = api.alvos() || []; } catch (e) { alv = []; } return alv.find((a) => a && Math.abs(a.x - P.x) < 0.05 && Math.abs(a.z - P.z) < 0.05) || null; }, TE = T('Entrar');
      for (const l of V().LUGARES) {
        if (!s.bairro && Math.abs(l.z) > 76) continue; const mine = A.filter((q) => q.id === l.id).sort((a, b) => PRI[b.selo] - PRI[a.selo] || (a.h || 0) - (b.h || 0)), a0 = mine[0];
        const conhece = FIXOS[l.id] || ent[l.id] || des[l.id] || cas[l.id] || l.id === 'valdemar' || (l.id === 'casa'); if (!conhece && !a0) continue;
        const q = Object.assign({}, l, { nome: fala(l.id) || T(l.nome) }), a = porta(l.id); if (a) { const ab = String(a.txt || '').indexOf(TE) === 0; q.fechado = !ab; q.estado = ab ? T('Aberto') : a.txt; }
        q.aqui = !!J && !s.dentro && Math.hypot(J.x - ponto(l).x, J.z - ponto(l).z) < PERTO; if (a0) { q.selo = a0.selo; q.seloHora = a0.hora; q.seloTx = mine.map((m, i) => (i && m.hora ? m.hora + ' ' : '') + m.tx).join(' · '); } sai.push(q);
      }
      A.forEach((q, i) => { if (!q.id) sai.push({ id: 'aviso' + i, semPino: true, nome: '', selo: q.selo, seloHora: q.hora, seloTx: q.tx }); });   // encontro sem lugar certo: só na lista
      for (const q of A) if (q.id === 'missao') sai.push({ id: 'missao', nome: T(TX.missao), ico: 'missao', x: q.x, z: q.z, y: 4, pri: 100, selo: 'missao', seloHora: '', seloTx: q.tx });
      return sai;
    }
    // o ponto da rua onde ele chega em cada lugar
    function ponto(l) {
      if (l.id === 'missao' || !l.id) return { x: l.x, z: l.z, yaw: 0 }; const P = api.PORTAS.find((q) => q.nome === l.id); if (P) return { x: P.x + Math.cos(P.sai) * 1.1, z: P.z - Math.sin(P.sai) * 1.1, yaw: P.sai + Math.PI };
      const c = CHEGA[l.id]; if (c) return { x: c[0], z: c[1], yaw: c[2] }; const s = S();
      if (l.id === 'varzea') return { x: api.VZ.portao.x, z: api.VZ.portao.z + 1.4, yaw: Math.PI / 2 }; if (l.id === 'society2' && s.societys && s.societys[1]) { const g = s.societys[1].gate.out; return { x: g.x, z: g.z - 0.4, yaw: -Math.PI / 2 }; } if (l.id === 'lago') { const Pi = api.PIER; return { x: Pi.x1 + 1.4, z: (Pi.z0 + Pi.z1) / 2, yaw: Math.PI }; }
      const C = (s.casas || []).find((q) => (q.marca || q.especial) === l.id); if (C) { const sg = C.z < C.sz ? 1 : -1; return { x: C.sx, z: C.sz + sg * 0.6, yaw: sg > 0 ? Math.PI / 2 : -Math.PI / 2 }; }
      return { x: l.x, z: l.z, yaw: 0 };
    }
    // se o ponto caiu num canto apertado (uma cerca, um carro parado), o livre mais perto em volta dele
    function arruma(p) { if (api.livre(p.x, p.z)) return p; for (let r = 0.4; r < 9; r += 0.4) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (api.livre(x, z)) return { x, z, yaw: p.yaw }; } return p; }

    // ---------------------------------------------------------------- MONTAR: a maquete (uma vez) e a HUD
    function chao() {
      const s = S(), c = M.chao || document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), gx = (x) => (x + 120) / 240 * 1024, gz = (z) => (z + 94) / 188 * 1024; g.imageSmoothingEnabled = false; g.fillStyle = '#6cae3e'; g.fillRect(0, 0, 1024, 1024); g.drawImage(s.chaoImg, 0, gz(-76), 1024, gz(76) - gz(-76)); if (s.bairro) s.bairro.desenharFaixas(g, gx, gz); return (M.chao = c);
    }
    const corDe = () => { try { const a = api.apJog(); return a || {}; } catch (e) { return {}; } };
    function montar(raiz, o) {
      const s = S(), f = festa(); if (M.hud) M.hud.limpar(); if (M.ilha && M.raizS !== s.chaoImg) { M.ilha.limpar(); M.ilha = null; }
      if (!M.ilha) { const a = corDe(); M.ilha = V().criar({ chao: chao(), hora: dd().hora, festa: f, pele: a.pele, camisa: a.camisa, aoRaio: (d) => { const at = 160 + Math.min(1500, d * 9); setTimeout(() => { if (M.vis && S() && S().ativo) api.trovao(); }, at); } }); M.raizS = s.chaoImg; M.festa = f; } else if (M.festa !== f) { M.festa = f; M.ilha.festa(f); }
      M.ilha.hora(dd().hora, true); tempo(true); M.ilha.jogador(s.jog.x, s.jog.z, s.jog.yaw); vestir(); M.hud = V().painel(raiz, M.ilha, o); return M.ilha;
    }
    // (8.12.2, pedido do Herick: "eu gostaria que fosse um modelo dele pequenininho, assim como é na cidade grande") QUEM APARECE NO MAPA é uma cópia do boneco dele (veiculos.js: clonar): o rosto,
    // o cabelo e a roupa de agora. Refeita a cada vez que o mapa abre. A cópia usa as mesmas malhas e pinturas do original: não pesa e não há o que descartar. Enquanto o arquivo não chega, fica o de blocos
    const PE = 4.6; let mini = null, tMini = 0;
    async function vestir() {
      try { const vm = window.FutebolJS._veiculos || await Fases.carregar('veiculos'), J = S() && S().jog; if (!M.ilha || !M.ilha.avatar || !J || !J.m) return; const q = vm.clonar(J), g = new THREE.Group(); g.add(q.raiz); g.scale.setScalar(PE); M.ilha.avatar(g); M.ilha.altoEu = PE * 1.95 + 2.6; mini = q; } catch (e) { console.warn('[Mapa] personagem:', e); mini = null; if (M.ilha && M.ilha.avatar) M.ilha.avatar(null); }   // altoEu: a marca amarela fica acima da cabeça
    }
    function andarMini(dt) {                                               // as pernas e os braços andam durante a viagem; parado, em pé
      if (!mini) return; const on = M.ilha.viajando; tMini = on ? tMini + dt * 11 : 0; const a = on ? Math.sin(tMini) * 0.62 : 0; mini.pernaE.rotation.z = a; mini.pernaD.rotation.z = -a; mini.bracoE.rotation.x = 0; mini.bracoE.rotation.z = on ? -a * 0.8 : 0.08; mini.bracoD.rotation.z = on ? a * 0.8 : -0.08;
    }
    function tempo(ja) { const C = S().clima; if (!C || !M.ilha) return; M.ilha.clima({ nuv: Math.min(1, C.nuv * 1.06), chuva: C.chuva, neve: C.neve || 0, nebl: C.nebl || 0 }, ja); }
    const ceu = () => { const C = S().clima || {}, h = dd().hora; return C.neve > 0.3 ? 'neve' : C.chuva > 0.3 ? 'chuva' : C.nebl > 0.35 ? 'neblina' : C.nuv > 0.35 ? 'nuvem' : h < 6.2 || h >= 19.5 ? 'lua' : 'sol'; };
    // o quadro: chamado no fim do gancho do cidade.js. Desenha a ilha no lugar da rua
    function quadro(dt) {
      if (!M.vis || !M.ilha) return; const s = S();
      if (M.modo === 'historia' && !M.indo && (s.modo !== 'livre' || s.dentro)) { fechar(true); return; }   // uma cena, uma ligação ou a madrugada: a tela é dela
      const d = dd(); M.ilha.hora(d.hora); tempo(); if (!M.ilha.viajando) { const P = M.pos || s.jog; M.ilha.jogador(P.x, P.z, P.yaw); } if (s.clima) s.clima.trov = Math.max(s.clima.trov, 6);   // (os raios com o mapa aberto são os da ilha)
      if (M.modo === 'historia' && (M.tL -= dt) <= 0) { M.tL = 1; atualizar(); }
      andarMini(dt); M.ilha.tick(dt); M.hud.tick(); pausarRender(true); { const q = () => renderer.render(M.ilha.cena, M.ilha.camera), m = typeof GRAFICOS !== 'undefined' && GRAFICOS.motor; if (m && m.comCor) m.comCor(q); else q(); }   // (8.8.6) no Bonito, com a cor final dele
    }
    let kAnt = ''; function atualizar(ja) { const L = lugares(), k = L.map((l) => l.id + (l.fechado ? 0 : 1) + (l.aqui ? 'a' : '') + (l.selo || '') + (l.seloTx || '')).join('|'); if (ja || k !== kAnt) { kAnt = k; M.hud.lugares(L); } }

    // ================================================================ O MODO HISTÓRIA
    const podeIr = () => { const s = S(); return s.modo === 'livre' && !s.dentro && !s.turno && !s.turnoPizza && !s.turnoMercado && !s.trabalhando && !s.brinquedo && !s.veiculo && !s.encontroRodando && !s.luciaPredio; };
    const longeDe = (l) => { const p = ponto(l), J = S().jog; return Math.hypot(J.x - p.x, J.z - p.z) >= PERTO; };
    function abrir() {
      const s = S(); if (M.vis || !s || s.modo !== 'livre' || s.dentro) return false;
      const raiz = document.getElementById('raizJogo') || document.body, mk = s.marca && s.marca.mao ? { id: s.marca.id || null, x: s.marca.x, z: s.marca.z, nome: '' } : null; M.modo = 'historia';
      montar(raiz, { lugares: [], cores: api.CORES_MARCA, cor: dd().corMarca || api.CORES_MARCA[0], marca: mk, hora: () => dd().hora, dia: () => T(api.DIAS_SEM[api.diaSemana()]) + ' ' + api.Calendario.curto(dd()), ceu, jog: () => M.pos || S().jog,
        tempoIr: (l) => (longeDe(l) ? MIN_IDA : null), podeIr, aoIr: ir, aoFechar: () => fechar(), aoMarcar: (p) => { const s2 = S(), mm = api.marcaDaMissao(), l = p && p.id ? ponto(V().LUGARES.find((q) => q.id === p.id) || p) : p; if (p) { api.definirMarca(l.x, l.z); s2.marca.mao = true; s2.marca.id = p.id; } else api.definirMarca(mm ? mm.x : null, mm ? mm.z : null); s2.marcaMis = mm; }, aoCor: (c) => { dd().corMarca = c; const m = S().marca; const mm = api.marcaDaMissao(); api.definirMarca(m ? m.x : null, m ? m.z : null); if (m) Object.assign(S().marca, { mao: m.mao, id: m.id }); S().marcaMis = mm; api.gravar(dd().ponto); } });
      M.hud.el.style.zIndex = 14; kAnt = ''; atualizar(true); if (s.marca && !s.marca.mao) M.ilha.marca(s.marca, dd().corMarca || api.CORES_MARCA[0]);
      M.vis = true; s.mapaAberto = true; const J = s.jog; J.andando = J.correndo = false; api.hudRua(true); api.aviso(''); return true;
    }
    function fechar(quieto) {
      if (!M.vis) return; M.vis = false; const s = S(); if (s) s.mapaAberto = false; pausarRender(false); if (M.hud) { M.hud.limpar(); M.hud = null; } api.hudRua(false, quieto); if (s && s.cam) s.cam.snap = true;
    }
    // vai até o lugar: ele anda pelo mapa enquanto a meia hora passa (um toque adianta) e a rua abre com ele na porta
    async function ir(l) {
      if (M.indo || !podeIr()) return; M.indo = true; const s = S(), J = s.jog;
      try {
        const p = arruma(ponto(l)), longe = longeDe(l); if (J.sentado) try { api.levantar(); } catch (e) { /* nada */ } M.hud.escolher(null);
        if (longe) {
          let pts = [[J.x, J.z]]; try { pts = pts.concat(api.caminhoRede(J.x, J.z, p.x, p.z).map((q) => [q.x, q.z])); } catch (e) { /* em linha reta */ } pts.push([p.x, p.z]); pts = pts.filter((q, i) => !i || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) > 0.5); let T0 = 0; for (let i = 1; i < pts.length; i++) T0 += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
          const seg = Math.max(1.4, Math.min(3.2, T0 / 55)), h0 = MIN_IDA / 60; let gasto = 0; const passo = seg * 1000 / 12; M.ilha.zoomAtual > 1.3 && M.ilha.irPara(p.x, p.z);
          const id = setInterval(() => { const q = S(); if (!q || !q.ativo || gasto >= 12 || q.modo !== 'livre') return; gasto++; api.tickHorario(h0 / 12 / api.H_POR_S); }, passo);   // a meia hora corre no relógio durante a viagem, em doze pedaços
          try { await M.ilha.viajar(pts, seg); M.pos = p; } finally { clearInterval(id); const q = S(); if (q && q.ativo && q.modo === 'livre' && gasto < 12) api.tickHorario(h0 * (12 - gasto) / 12 / api.H_POR_S); }
        }
        const q = S(); if (!q || !q.ativo) return; if (q.modo !== 'livre') { fechar(true); return; }                                         // o relógio passou de uma hora com cena (a madrugada, por exemplo): ela manda
        await api.preto(true, 220); J.rota = null; J.andando = J.correndo = false; J.x = p.x; J.z = p.z; J.yaw = J.yawAlvo = p.yaw || 0; J.y = api.altura(J.x, J.z); if (q.marca && q.marca.mao && (q.marca.id === l.id || Math.hypot(q.marca.x - J.x, q.marca.z - J.z) < 4)) api.definirMarca(null); q.cam.yaw = Math.atan2(-Math.cos(J.yaw), Math.sin(J.yaw)); q.cam.snap = true;
        fechar(); try { api.reorganizarRua(); } catch (e) { /* nada */ } api.gravar(dd().ponto || 'chegada'); await api.esperar(90); await api.preto(false, 320);
      } catch (e) { console.warn('[Mapa] viagem:', e); try { await api.preto(false, 200); } catch (e2) { /* nada */ } fechar(); }
      finally { M.indo = false; M.pos = null; }   // (8.12.2) M.pos: chegou, e fica lá até a tela escurecer (ele voltava para o ponto de saída por um instante)
    }

    // ================================================================ O MODO CARREIRA: só a maquete e os pinos; a lógica é do carreira.js
    function mostrar(raiz, o) { M.modo = 'carreira'; montar(raiz, Object.assign({ hora: () => dd().hora, ceu, jog: () => M.pos || S().jog }, o)); M.vis = true; kAnt = ''; return M.hud; }
    function esconder() { if (!M.vis) return; M.vis = false; pausarRender(false); if (M.hud) { M.hud.limpar(); M.hud = null; } }
    function limpar() { fechar(true); if (M.hud) M.hud.limpar(); if (M.ilha) M.ilha.limpar(); M.ilha = M.hud = null; }
    return { abrir, fechar, aberto: () => M.vis, quadro, agenda, lugares, ponto, arruma, mostrar, esconder, limpar, ir, _M: M };
  }

  window.FutebolJS = window.FutebolJS || {};
  const mod = { id: 'mapaIlha', nome: 'O mapa da cidadezinha em ilha, no jogo', nucleoMinimo: '8.6.1', iniciar: async () => {}, criar, MIN_IDA };
  window.FutebolJS._mapaIlha = mod; if (window.FutebolJS.registrarFase) window.FutebolJS.registrarFase(mod);
})();
