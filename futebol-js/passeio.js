/* =====================================================================
   FUTEBOL JS · passeio.js · (8.11.0, pedido do Herick) O PASSEIO COM UM MORADOR (arquivo SEPARADO)
   ---------------------------------------------------------------------
   - O PEDIDO: "quero que possamos levar NPCs lá, convidar tipo um encontro, mas nesse caso o NPC fica seguindo a gente, andando com a gente, e quando vamos
     nos brinquedos, eles vão junto. Brincar com eles por lá dá bastante corações, 1 por cada brinquedo, no máximo 10 por dia. E eles só aceitarem se não
     tiverem compromisso no dia."
   - CONVIDAR: a opção "Chamar para o terreiro" na conversa de qualquer um dos 22 moradores com corações (opcoes e fazer, chamados pelos módulos deles) ou pelo
     Zap Zap (contatos.js). Pelo celular ele vai para o portão do terreiro e espera uma hora e meia; quem não aparece perde 5 corações.
   - QUANDO ELE DIZ NÃO: compromisso no dia (encontro ou cena marcada com o jogador, o racha do João, o domingo do Toninho com a Isa), fora da cidade, no
     trabalho agora ou começando (ele diz a hora em que sai), tarde da noite, amizade negativa, ou se o jogador já está com outra pessoa.
   - SEGUIR: ele anda pelo rastro do jogador (por onde o jogador passou não há parede), corre quando ele corre, para a 1,3 m, senta do lado e entra junto nos
     lugares. Na casa dele, no trabalho do jogador e na cidade grande, espera do lado de fora ou o passeio acaba.
   - OS CORAÇÕES: brincou() é chamado pelo terreiro.js, pelo parquinho.js e pela caça aos ovos a cada brincadeira: +1, até 10 por dia com cada um.
   - O BONECO DA ROTINA: enquanto o passeio dura, o tick, os alvos e o entrou do módulo dele ficam parados (embrulhar) e o boneco da rotina some. Na volta, a
     rotina recalcula tudo pela hora, como sempre fez.
   - criar(api) devolve { com, ativo, ator, situacao, responder, comecar, marcar, brincou, terminar, opcoes, fazer, alvos, tick, linha, prende, solta, limpar }.
   - Salva só dados.passeio = { dia, n: { id: corações de hoje } }. O passeio em si não fica no save.
   - DESEMPENHO: um boneco a mais. O rastro tem no máximo 60 pontos e o atalho é testado 4 vezes por segundo.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const TX = {
    chamar: X('Chamar para o terreiro', 'Invite to the fairground', 'Invitar al terreno de fiesta', 'Invitare allo spiazzo della festa', 'Inviter au terrain de fête'), falar: X('Falar com {0}', 'Talk to {0}', 'Hablar con {0}', 'Parlare con {0}', 'Parler à {0}'),
    conversar: X('Conversar', 'Chat', 'Conversar', 'Chiacchierare', 'Discuter'), acabar: X('Encerrar o passeio', 'End the outing', 'Terminar el paseo', 'Finire la passeggiata', 'Terminer la sortie'), nada: X('Vamos continuar', 'Let’s keep going', 'Sigamos', 'Continuiamo', 'On continue'),
    limite: X('Vocês já brincaram bastante hoje. Os corações voltam a subir amanhã.', 'You two have played plenty today. Hearts can go up again tomorrow.', 'Ya jugaron bastante hoy. Los corazones vuelven a subir mañana.', 'Avete già giocato tanto oggi. I cuori tornano a salire domani.', 'Vous avez assez joué aujourd’hui. Les cœurs pourront remonter demain.'),
    com: X('Passeio com {0}', 'Outing with {0}', 'Paseo con {0}', 'Uscita con {0}', 'Sortie avec {0}'), portao: X('No portão do terreiro de festa', 'At the fairground gate', 'En el portón del terreno de fiesta', 'Al cancello dello spiazzo della festa', 'Au portail du terrain de fête'),
    esperou: X('Fiquei te esperando no portão e você não apareceu.', 'I waited for you at the gate and you never showed up.', 'Te esperé en el portón y no apareciste.', 'Ti ho aspettato al cancello e non ti ho visto arrivare.', 'J’ai attendu au portail et je ne t’ai pas vu venir.'),
  };
  // as respostas de quem não pode ir (qualquer um dos 22). {0} é o nome do jogador; {1}, a hora em que ele sai
  const NAO = {
    comp: [X('Hoje não vai dar, {0}. Já tenho um compromisso marcado.', 'Not today, {0}. I already have plans.', 'Hoy no puedo, {0}. Ya tengo un compromiso.', 'Oggi non riesco, {0}. Ho già un impegno.', 'Pas aujourd’hui, {0}. J’ai déjà quelque chose de prévu.'), X('Poxa, justo hoje que eu já combinei outra coisa. Me chama outro dia?', 'Aw, just the day I already made other plans. Ask me another day?', 'Uy, justo hoy que ya quedé en otra cosa. ¿Me invitas otro día?', 'Accidenti, proprio oggi che ho già preso un impegno. Mi inviti un altro giorno?', 'Mince, pile le jour où j’ai déjà un truc. Tu me redemandes un autre jour ?'), X('Hoje a minha agenda já está ocupada. Outro dia eu vou com certeza.', 'My day is already taken. Another day, for sure.', 'Hoy ya tengo el día ocupado. Otro día voy seguro.', 'Oggi ho la giornata piena. Un altro giorno vengo di sicuro.', 'Aujourd’hui ma journée est prise. Un autre jour, c’est sûr.')],
    trab: [X('Agora eu estou no trabalho. Me chama depois das {1}?', 'I’m at work right now. Ask me after {1}?', 'Ahora estoy en el trabajo. ¿Me llamas después de las {1}?', 'Adesso sono al lavoro. Mi chiami dopo le {1}?', 'Là je suis au travail. Tu me redemandes après {1} ?'), X('Não posso largar o serviço. Lá pelas {1} eu fico livre.', 'I can’t just leave work. I’m free around {1}.', 'No puedo dejar el trabajo. A eso de las {1} quedo libre.', 'Non posso lasciare il lavoro. Finisco verso le {1}.', 'Je ne peux pas lâcher le travail. Vers {1}, ce sera bon.')],
    logo: [X('Daqui a pouco eu entro no trabalho. Outro dia a gente vai com calma.', 'My shift starts soon. Let’s go another day, with no rush.', 'En un rato entro a trabajar. Otro día vamos con calma.', 'Tra poco inizio a lavorare. Un altro giorno ci andiamo con calma.', 'Je commence bientôt le travail. On ira un autre jour, tranquillement.')],
    fora: [X('Hoje eu não estou na cidade. Quando eu voltar, a gente vai!', 'I’m not in town today. When I’m back, we’ll go!', 'Hoy no estoy en el pueblo. ¡Cuando vuelva, vamos!', 'Oggi non sono in paese. Quando torno, ci andiamo!', 'Je ne suis pas en ville aujourd’hui. À mon retour, on y va !')],
    tarde: [X('Já está tarde, {0}. Amanhã a gente vê isso.', 'It’s late, {0}. Let’s talk about it tomorrow.', 'Ya es tarde, {0}. Mañana lo vemos.', 'È tardi, {0}. Ne parliamo domani.', 'Il est tard, {0}. On voit ça demain.'), X('A essa hora eu já estou quase dormindo.', 'At this hour I’m half asleep already.', 'A esta hora ya me estoy durmiendo.', 'A quest’ora sto già quasi dormendo.', 'À cette heure-ci, je dors presque déjà.')],
    cedo: [X('O terreiro nem abriu ainda. Me chama mais tarde!', 'The fairground isn’t even open yet. Ask me later!', 'El terreno ni abrió todavía. ¡Llámame más tarde!', 'Lo spiazzo non ha ancora aperto. Chiamami più tardi!', 'Le terrain n’est même pas ouvert. Redemande-moi plus tard !')],
    neg: [X('Com você? Não, valeu.', 'With you? No, thanks.', '¿Contigo? No, gracias.', 'Con te? No, grazie.', 'Avec toi ? Non, merci.'), X('Acho melhor não.', 'I’d rather not.', 'Mejor no.', 'Meglio di no.', 'Je préfère pas.')],
    outro: [X('Você já não está com {2}? Vai lá, outro dia é a minha vez.', 'Aren’t you with {2} already? Go on, it’s my turn another day.', '¿No estás ya con {2}? Ve, otro día me toca a mí.', 'Non sei già con {2}? Vai, un altro giorno tocca a me.', 'Tu n’es pas déjà avec {2} ? Vas-y, mon tour viendra.')],
  };
  const MOD = { joao: 'joaoMod', rosa: 'rosaMod', carla: 'carlaMod', cadu: 'caduMod', julia: 'julia', val: 'valMod', toninho: 'toninhoMod', vizinho: 'vizMod', lucia: 'fds' };
  const TRAB = { rosa: /mercado|hospital|estagio/, carla: /pizzaria|loja/, cadu: /^mercado|quiosque/, val: /^lanche|^mercado|fora|reforma/, toninho: /barbearia|almoco/, violeta: /estudio/, indigo: /lojaIndigo/, odete: /escola|portao|patio/, ravi: /escola|^campo$/, quiteria: /veterinaria/, estela: /veterinaria|escola/, firmino: /oficina/, helinho: /escola|oficina/, amaro: /barco/, naia: /escola|patio/, ziza: /barracao|supermercado/, maite: /barracao/, breno: /academia/ };
  const VOZ = { joao: 3, rosa: 0, carla: 0, cadu: 2, julia: 0, val: 2, toninho: 2, vizinho: 4, lucia: 0 }, CASA = { lucia: 'alves', joao: 'joao', rosa: 'rosa', carla: 'carla', cadu: 'cadu' }, CRIANCA = { helinho: 1, naia: 1 };
  const PORTAO = { x: 0.4, z: 65.6 }, MAX = 10, LONGE = 1.35, RY = (dx, dz) => Math.atan2(-dz, dx), pk = (L) => L[Math.floor(Math.random() * L.length)];

  function criar(api) {
    const S = api.S, dd = () => S().dados, M = { P: null, vai: null, tr: [], embr: {}, t: 0 };
    const agora = () => (dd().dia || 1) * 24 + dd().hora, nome = (id) => T(api.nomeAmigo(id)), mod = (id) => S()[MOD[id] || id + 'Mod'] || null;
    const val = (id) => api.Amizade.valor(id), voz = (id, g) => { const C = S().contatos; return C ? C.voz(id, g) : ''; };
    const tf = (l, ...a) => { let s = T(l); a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v == null ? '' : v)); }); return s; };
    const com = (id) => !!((M.P && (!id || M.P.id === id)) || (id && M.vai && M.vai.id === id)), ativo = () => (M.P && M.P.st === 'segue' ? M.P.id : null);

    // ================================================================ ELE PODE IR? O trabalho, os compromissos e a hora
    function onde(id, h) { const m = mod(id); if (!m || !m.estado) return null; try { const f = m._estado0 || m.estado, e = f(h); return e ? e.onde === 'anda' ? e.para || 'anda' : e.onde : null; } catch (e) { return null; } }
    function trabalha(id, h) {
      if (id === 'lucia') return !api.fimDeSemana() && h >= 7.8 && h < api.luciaSai();
      if (id === 'joao' || id === 'julia' || id === 'vizinho') return false; const o = onde(id, h); if (o == null) return false; if (id === 'val' && o === 'fora') return h >= 8.5 && h < 21; return TRAB[id] ? TRAB[id].test(o) : false;
    }
    function compromisso(id) {
      const d = dd(), hoje = d.dia || 1; if (api.compromissosMarcados().some(([k, E]) => E.dia === hoje && k.replace(/\d+$|Camp$|Inaug$/, '') === id && E.fim > d.hora)) return true;
      if (id === 'joao') { try { if (onde('joao', 12) === 'fora' && !api.fimDeSemana()) return true; } catch (e) { /* sem racha */ } } return id === 'toninho' && api.diaSemana() === 6;
    }
    // { st: 'livre' | 'trab' | 'logo' | 'comp' | 'fora' | 'tarde' | 'cedo' | 'neg', sai: a hora em que larga o serviço, ate: até quando pode ficar }
    function situacao(id) {
      const h = dd().hora, est = api.Amizade.estado(id), virada = festaDaVirada(), lim = virada ? 25 : CRIANCA[id] ? 21 : 22.5; if (est === 'corte' || est === 'neg') return { st: 'neg' };
      if (id === 'julia') { const o = onde(id, h); if (o === 'fora' || o === 'onibus') return { st: 'fora' }; } if (compromisso(id)) return { st: 'comp' };
      if (trabalha(id, h)) { let q = h; while (q < 24 && trabalha(id, q)) q += 0.25; return { st: 'trab', sai: Math.min(23.5, q) }; }
      if (h < 7 && !virada) return { st: h >= 4 ? 'cedo' : 'tarde' }; if (h >= lim - 0.75) return { st: 'tarde' };
      let ate = lim; for (let q = h; q < Math.min(24, lim); q += 0.25) if (trabalha(id, q) || (id === 'julia' && onde(id, q) === 'onibus')) { ate = q - 0.25; break; } if (ate - h < 0.75) return { st: 'logo' }; return { st: 'livre', ate };
    }
    function festaDaVirada() { const q = window.FutebolJS._datas && window.FutebolJS._datas.atual(dd(), 'BR'); return !!(q && q.id === 'anonovo' && ((q.noDia && q.y > 300) || (q.y === 0 && dd().hora < 2))); }
    function responder(id) {                                             // { ok, l: a frase dele, ate }
      const q = situacao(id), n = api.nomeJog(); if (q.st === 'livre' && com()) { const o = M.P ? M.P.id : M.vai.id; if (o !== id) return { ok: false, st: 'outro', l: tf(pk(NAO.outro), n, '', nome(o)) }; }
      if (q.st === 'livre') return { ok: true, ate: q.ate, l: voz(id, 'aceita') }; return { ok: false, st: q.st, l: tf(pk(NAO[q.st] || NAO.comp), n, q.sai ? api.fmtHora(q.sai) : '') };
    }

    // ================================================================ O BONECO: o da rotina some, e um só para o passeio anda com o jogador
    function esconder(id) { const m = mod(id), A = m && m._M && m._M.A; if (A && !A.oculto) { try { if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null; A.sentado = A.deitado = false; A.poseFn = null; A.gesto = null; api.sumirV(A); } catch (e) { /* já sumiu */ } A.andando = false; A.ondeAtual = null; } }
    function embrulhar(id) {                                             // uma vez por módulo: com ele no passeio, a rotina fica parada
      const m = mod(id); if (!m || m._passeio) return; m._passeio = true; const fora = () => !!(M.P && M.P.id === id); m._estado0 = m.estado;
      const t = m.tick, a = m.alvos, e = m.entrou, i = m.alvosDentro, s = m.estado; m.tick = (dt) => { if (fora()) { esconder(id); return; } t(dt); }; if (a) m.alvos = (v) => { if (!fora()) a(v); }; if (e) m.entrou = (...q) => { if (!fora()) return e(...q); }; if (i) m.alvosDentro = (v) => { if (!fora()) i(v); }; if (s) m.estado = (h) => (fora() ? { onde: 'fora' } : s(h));
    }
    function corpo(id) {
      const m = mod(id), F = (ap, fem, r, c, x) => api.criarNPCFixo(ap, fem, r, c, x);
      if (m && m.criarNPC) return m.criarNPC('casual');
      if (id === 'joao') return F(api.apJoao(), false, 0, ['#c8352b', '#8c9199', '#f2f2ee', '#f2f2ee']); if (id === 'rosa') return F(m.ap(), true, 1, ['#e86a9a', '#3a5a8c', '#f2c230', '#f2c230']); if (id === 'carla') return F(m.ap(), true, 1, ['#f2c230', '#4a6fa5', '#2f6fd8', '#2f6fd8']);
      if (id === 'cadu') return F(m.ap(), false, 0, ['#3a7ab8', '#2a2a30', '#f2f2ee', '#f2f2ee']); if (id === 'julia') return F(api.apJulia(), true, 16, ['#1c1c1f', '#4a6fa5', '#f2c230', '#f2c230']); if (id === 'val') return F(api.apValdemar(), false, 13, ['#f2f2ee', '#7a4a2a', '#c8a050', '#9bd1f0']);
      if (id === 'toninho') return F(m.ap(), false, 11, ['#1c1c1f', '#2a3f66', '#c8352b', '#c8352b']); if (id === 'vizinho') return F(m.ap(), false, 6, ['#d9d4c4', '#4a5568', '#d9d4c4', '#d9d4c4'], m.extra); return F(api.apLucia(), true, 1, ['#f4a0b8', '#4a6fa5', '#f2f2ee', '#f2f2ee']);
    }
    function falante(id, A) { const s = S(), m = mod(id), v = m && m.PER ? m.PER.voz : VOZ[id]; s.falantesExtra = s.falantesExtra || {}; s.falantesExtra[id === 'val' ? 'valPasseio' : id === 'vizinho' ? 'alcimar' : id] = { A, nome: nome(id), voz: v | 0 }; }
    const quem = (id) => (id === 'val' ? 'valPasseio' : id === 'vizinho' ? 'alcimar' : id), dizer = (A, l, o) => { if (l) try { api.balao.mostrar(A, '', l, Object.assign({ gesto: true }, o || {})); } catch (e) { /* sem balão */ } };
    function perto(x, z, r0) { for (let r = r0 || 1.2; r < 4.2; r += 0.4) for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283 + r, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (api.livre(px, pz)) return { x: px, z: pz }; } return { x, z }; }
    function novo(id, x, z, yaw) { const A = corpo(id); A.tipo = 'cena'; A.rotina = true; A.passeio = true; A.x = x; A.z = z; A.y = S().dentro ? 0 : api.altura(x, z); A.yaw = A.yawAlvo = yaw || 0; falante(id, A); return A; }
    function tirar(A) { if (!A) return; if (A.lugarP && A.lugarP.ocupado === A) A.lugarP.ocupado = null; try { api.descartarPessoa(A); } catch (e) { /* a sala já foi embora */ } }

    // ================================================================ COMEÇAR: na conversa (na hora) ou pelo celular (no portão)
    function comecar(id, ate, A0) {
      if (M.P) return false; embrulhar(id); const s = S(), J = s.jog, d = dd(), p = A0 && !s.dentro ? { x: A0.x, z: A0.z } : perto(J.x, J.z), yaw = A0 ? A0.yaw : RY(J.x - p.x, J.z - p.z), sent = A0 && A0.sentado; M.vai = null;
      M.P = { id, st: 'segue', ini: agora(), fim: (d.dia || 1) * 24 + ate, A: null, D: null, brinc: 0, t: 0, tF: 9 }; M.tr = []; esconder(id); if (id === 'lucia') sumirLucia();
      if (s.dentro) { M.P.D = 'fora'; return true; } const q = sent ? perto(p.x, p.z, 0.7) : p; M.P.A = novo(id, q.x, q.z, yaw); return true;
    }
    function sumirLucia() { const L = S().luciaRua; if (L && !L.oculto) { try { api.sumirV(L); } catch (e) { /* nada */ } L.andando = false; L.estado = null; } }
    function marcar(id, ate) {                                           // pelo Zap Zap: ele sai de casa e chega no portão em uns 20 minutos do jogo
      if (com()) return false; embrulhar(id); M.vai = { id, chega: agora() + 0.35, fim: (dd().dia || 1) * 24 + ate }; const s = S(); if (!s.dentro) { api.definirMarca(PORTAO.x, PORTAO.z); s.marca.mao = true; } if (s.celular) s.celular._M.t = 0; return true;
    }
    function chegou() { const V = M.vai; if (!V) return; const s = S(); if (s.dentro || !s.grupoCidade || s.grupo !== s.grupoCidade) return; const id = V.id; M.P = { id, st: 'portao', ini: agora(), fim: V.fim, ate: agora() + 1.5, A: null, D: null, brinc: 0, t: 0, tF: 9 }; M.vai = null; M.tr = []; esconder(id); if (id === 'lucia') sumirLucia(); const J = s.jog, q = Math.hypot(J.x - PORTAO.x, J.z - PORTAO.z) < 0.9 ? perto(PORTAO.x, PORTAO.z, 1) : PORTAO; M.P.A = novo(id, q.x, q.z, Math.PI / 2); }

    // ================================================================ ANDAR JUNTO
    function rastro(J) { const L = M.tr, u = L[L.length - 1]; if (!u || Math.hypot(J.x - u.x, J.z - u.z) > 0.32) { L.push({ x: J.x, z: J.z }); if (L.length > 60) L.shift(); } }
    const reta = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / 0.3); for (let i = 1; i <= n; i++) if (!api.chao(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; };
    function seguir(A, J, dt, dentro) {
      const s = S(), d = Math.hypot(J.x - A.x, J.z - A.z), P = M.P;
      if (J.sentado && !s.brinquedo && !A.sentado) { const a = (s.assentos || []).filter((q) => !q.ocupado && !q.lanche && Math.hypot(q.x - J.x, q.z - J.z) < 2.4 && Math.hypot(q.x - J.x, q.z - J.z) > 0.3).sort((p, q) => Math.hypot(p.x - J.x, p.z - J.z) - Math.hypot(q.x - J.x, q.z - J.z))[0]; if (a && Math.hypot(a.x - A.x, a.z - A.z) < 2.6) { A.volta = { x: A.x, z: A.z }; api.sentarAtor(A, a); A.lugarP = a; return; } }
      if (A.sentado) { if (J.sentado) return; if (A.lugarP && A.lugarP.ocupado === A) A.lugarP.ocupado = null; A.lugarP = null; A.sentado = false; const v = A.volta && api.livre(A.volta.x, A.volta.z) ? A.volta : perto(A.x, A.z, 0.6); A.x = v.x; A.z = v.z; M.tr = []; }
      if (d > 32 || (d > 15 && !dentro && (P.longe = (P.longe || 0) + dt) > 4)) { const L = M.tr, q = L.length > 6 ? L[L.length - 6] : perto(J.x, J.z, 1.6); A.x = q.x; A.z = q.z; M.tr = []; P.longe = 0; } else if (d <= 15) P.longe = 0;
      if (!dentro) A.y = api.altura(A.x, A.z);
      if (d < LONGE || A.fala) { A.andando = A.correndo = false; M.tr.length > 2 && M.tr.splice(0, M.tr.length - 2); if (!A.fala && d > 0.05 && (P.par = (P.par || 0) + dt) > 0.7) A.yawAlvo = RY(J.x - A.x, J.z - A.z); return; } P.par = 0;
      const L = M.tr; while (L.length && Math.hypot(L[0].x - A.x, L[0].z - A.z) < 0.28) L.shift(); if ((P.tA = (P.tA || 0) - dt) <= 0) { P.tA = 0.25; if (reta(A.x, A.z, J.x, J.z)) L.length = 0; else if (L.length > 5 && reta(A.x, A.z, L[5].x, L[5].z)) L.splice(0, 5); }
      const q = L[0] || J, dx = q.x - A.x, dz = q.z - A.z, l = Math.hypot(dx, dz) || 1, v = Math.max(1.3, Math.min(6.4, 1.5 + (d - LONGE) * 1.7)), p = Math.min(l, v * dt); A.vel = (A.vel || 1.3) + (v - (A.vel || 1.3)) * Math.min(1, dt * 5); const pp = Math.min(p, A.vel * dt);
      const foi = api.passo(A, dx, dz, pp, dt); A.yawAlvo = RY(dx, dz); A.andando = foi; A.correndo = foi && A.vel > 3;   // com gente na frente, contorna
    }
    const semCompanhia = (s) => /^(mt|casa)/.test((s.dentro && s.dentro.nome) || '') || !!s.turno || !!s.turnoMercado || !!s.turnoPizza || !!(s.dentro && s.dentro.extra);   // na casa dos outros e no turno do jogador, ele espera do lado de fora
    function tick(dt) {
      const s = S(); if (!s || !s.jog) return; if (M.vai && agora() >= M.vai.chega) chegou(); const P = M.P; if (!P) return;
      if (api.longe() || s.modo === 'partida') { fimSeco(); return; } const J = s.jog; P.t += dt;
      if (M.saindo) { if ((M.saindo -= dt) <= 0) M.saindo = 0; }
      if (s.dentro) {                                                    // dentro de um lugar: um corpo novo na sala (o da rua fica com a rua)
        if (P.st === 'portao') return; if (!P.D) { if (s.modo !== 'livre' || (P.tD = (P.tD || 0) + dt) < 0.5) return; P.tD = 0; if (semCompanhia(s)) { P.D = 'fora'; return; } const q = perto(J.x, J.z, 0.9); M.tr = []; P.D = novo(P.id, q.x, q.z, RY(J.x - q.x, J.z - q.z)); P.sala = s.dentro.nome; }
        if (P.D !== 'fora' && s.npcs.includes(P.D)) { rastro(J); if (s.modo === 'livre' || !P.D.fala) seguir(P.D, J, dt, true); } if (agora() >= P.fim && s.modo === 'livre') terminar('hora'); return;
      }
      if (P.D) { P.D = null; if (P.A) { const q = perto(J.x, J.z, 1); P.A.x = q.x; P.A.z = q.z; P.A.sentado = false; falante(P.id, P.A); } M.tr = []; }
      if (s.grupo !== s.grupoCidade) return; if (!P.A || !s.npcs.includes(P.A)) { if (s.modo !== 'livre') return; const q = perto(J.x, J.z, 1.2); P.A = novo(P.id, q.x, q.z, 0); M.tr = []; }
      const A = P.A; if (P.st === 'portao') {
        const d = Math.hypot(J.x - A.x, J.z - A.z); A.andando = false; if (d < 6) A.yawAlvo = RY(J.x - A.x, J.z - A.z); if (d < 3.2 && s.modo === 'livre') { P.st = 'segue'; M.tr = []; dizer(A, voz(P.id, 'aceita')); if (s.marca && Math.hypot(s.marca.x - PORTAO.x, s.marca.z - PORTAO.z) < 3) api.definirMarca(null); }
        else if (agora() > P.ate) { const id = P.id; api.Amizade.somar(id, -5); api.mensagemCelular(nome(id), T(TX.esperou)); if (s.marca && Math.hypot(s.marca.x - PORTAO.x, s.marca.z - PORTAO.z) < 3) api.definirMarca(null); irse(A, id); } return;
      }
      if (P.st === 'preso') return;                                      // no brinquedo: quem mexe nele é o terreiro.js ou o parquinho.js
      rastro(J); if (s.modo === 'cena' && !A.fala) { A.andando = A.correndo = false; return; } seguir(A, J, dt, false);
      if (agora() >= P.fim && s.modo === 'livre' && !s.brinquedo) terminar('hora');
    }

    // ================================================================ BRINCAR, CONVERSAR E ACABAR
    const reg = () => { const d = dd(), h = d.dia || 1; if (!d.passeio || d.passeio.dia !== h) d.passeio = { dia: h, n: {} }; return d.passeio; };
    function brincou() {                                                 // devolve quantos corações subiram
      const P = M.P; if (!P || P.st === 'portao') return 0; const R = reg(), n = R.n[P.id] | 0; P.brinc++; if (n >= MAX) { if (n === MAX) { R.n[P.id] = MAX + 1; api.aviso(T(TX.limite)); setTimeout(() => api.aviso(''), 3600); } return 0; }
      R.n[P.id] = n + 1; api.Amizade.somar(P.id, 1); const A = P.D && P.D !== 'fora' ? P.D : P.A; if (A && P.brinc % 2) setTimeout(() => { if (M.P === P && S() && S().modo === 'livre') dizer(A, voz(P.id, 'brinca')); }, 700); return 1;
    }
    async function falar(A) {
      const P = M.P; if (!P) return; const id = P.id, s = S(), J = s.jog; falante(id, A); A.fala = true; A.andando = false; if (!A.sentado) A.yawAlvo = RY(J.x - A.x, J.z - A.z); J.yawAlvo = RY(A.x - J.x, A.z - J.z); let fim = false;
      try {
        const ops = [['papo', T(TX.conversar)]]; if (s.festasVila) s.festasVila.opcoes(id, ops); ops.push(['fim', T(TX.acabar)], ['nada', T(TX.nada)]); const r = await Escolha.mostrar(tf(TX.com, nome(id)), ops.map((q) => q[1])), op = (ops[r] || [])[0];
        if (op === 'papo') { if (!(await api.recusaPapo(id, quem(id)))) { await api.fala(quem(id), voz(id, pk(['conta', 'bola', 'oi']))); api.papoAmizade(id, 2); } } else if (op === 'fim') fim = true; else if (op !== 'nada' && op && s.festasVila) await s.festasVila.fazer(op, id, A, quem(id));
      } finally { Dialogo.esconder(); A.fala = false; api.gravar(dd().ponto || 'chegada'); } if (fim) terminar('jogador');
    }
    function alvos(v) { const P = M.P, s = S(); if (!P || P.st === 'preso' || s.modo !== 'livre') return; const A = s.dentro ? (P.D === 'fora' ? null : P.D) : P.A; if (!A || A.fala || !s.npcs.includes(A)) return; v.push({ x: A.x, z: A.z, r: P.st === 'portao' ? 2.4 : 1.7, txt: tf(TX.falar, nome(P.id)), fn: () => falar(A), y: A.sentado ? 2 : 2.7 }); }
    function irse(A, id) { M.P = null; M.tr = []; if (!A) return; A.passeio = false; if (A.lugarP && A.lugarP.ocupado === A) A.lugarP.ocupado = null; A.sentado = false; A.andando = false; const m = mod(id); try { api.irEmbora(A, CASA[id] || (m && m.PER && m.PER.casa) || null, 1.8); } catch (e) { tirar(A); } }
    function terminar(motivo) {
      const P = M.P; if (!P) { M.vai = null; return; } const s = S(), id = P.id; if (s.brinquedo && P.st === 'preso') return; const A = s.dentro ? (P.D === 'fora' ? null : P.D) : P.A; if (A && motivo !== 'seco') dizer(A, voz(id, 'fim'));
      if (s.dentro) { const D = P.D; M.P = null; M.tr = []; if (P.A) { const F = s.fora; if (F && F.npcs) { const i = F.npcs.indexOf(P.A); if (i >= 0) F.npcs.splice(i, 1); if (P.A.m.raiz.parent) P.A.m.raiz.parent.remove(P.A.m.raiz); if (P.A.blob && P.A.blob.parent) P.A.blob.parent.remove(P.A.blob); } } if (D && D !== 'fora') setTimeout(() => { if (S() && S().npcs.includes(D)) tirar(D); }, 2600); }
      else if (motivo === 'seco') { M.P = null; tirar(A); } else { P.st = 'tchau'; setTimeout(() => { if (M.P === P) irse(A, id); }, 1500); } if (s.celular) s.celular._M.t = 0;
    }
    const fimSeco = () => { const P = M.P; M.P = null; M.vai = null; M.tr = []; if (P && P.A && S().npcs.includes(P.A)) tirar(P.A); };

    // as opções nas conversas dos moradores: opcoes(id, ops) acrescenta; fazer(op, id, A) resolve e devolve true se a opção era daqui
    function opcoes(id, ops) { const s = S(); if (!s || api.longe() || com(id)) return; if (s.rasga) s.rasga.opcoes(id, ops); if (s.festasVila) s.festasVila.opcoes(id, ops); if (api.Amizade.estado(id) !== 'neg' && !dd().modoCarreira) ops.push(['terreiro', T(TX.chamar)]); }
    async function fazer(op, id, A, q) {
      if (op === 'matinta' && S().rasga) return S().rasga.fazer(op, id, A);   // (8.13.2) o tabaco da Matinta (rasgaMortalha.js)
      if (op !== 'terreiro') return S().festasVila ? S().festasVila.fazer(op, id, A, q || quem(id)) : false; const R = responder(id), fl = q || id; Dialogo.esconder(); await api.fala(fl, R.l); Dialogo.esconder(); if (R.ok) { const s = S(); if (s.dentro) marcar(id, R.ate); else setTimeout(() => { if (S() && !M.P) comecar(id, R.ate, A); }, 60); } return true;
    }
    // o terreiro.js e o parquinho.js seguram o corpo dele enquanto o brinquedo anda
    const prende = () => { const P = M.P, A = P && P.A; if (!P || P.st !== 'segue' || !A || S().dentro || Math.hypot(A.x - S().jog.x, A.z - S().jog.z) > 9) return null; P.st = 'preso'; if (A.sentado && A.lugarP) { A.lugarP.ocupado = null; A.lugarP = null; } return A; };
    const solta = (x, z) => { const P = M.P, A = P && P.A; if (!P || P.st !== 'preso') return; P.st = 'segue'; M.tr = []; A.sentado = false; A.semBorda = false; A.ySenta = 0; A.assento = 0.52; A.poseFn = null; A.m.raiz.rotation.z = 0; const q = x != null && api.livre(x, z) ? { x, z } : perto(S().jog.x, S().jog.z, 1); A.x = q.x; A.z = q.z; };
    const linha = () => { const P = M.P, V = M.vai; if (V || (P && P.st === 'portao')) return { k: 'passeio', h: 0, ico: 'encontro', tit: tf(TX.com, nome((V || P).id)), sub: T(TX.portao), x: PORTAO.x, z: PORTAO.z }; return P ? { k: 'passeio', h: 0, ico: 'encontro', tit: tf(TX.com, nome(P.id)), sub: (reg().n[P.id] ? Math.min(MAX, reg().n[P.id]) : 0) + '/' + MAX + ' ♥' } : null; };
    function limpar() { M.P = null; M.vai = null; M.tr = []; }
    return { com, ativo, ator: () => { const P = M.P; return P && P.st !== 'portao' ? (S().dentro ? (P.D === 'fora' ? null : P.D) : P.A) : null; }, situacao, responder, comecar, marcar, brincou, terminar, opcoes, fazer, alvos, tick, linha, prende, solta, dizer, voz, limpar, trabalha, mod, _M: M, PORTAO };
  }

  const mod = { id: 'passeio', nome: 'O passeio com um morador', nucleoMinimo: '8.9.0', iniciar: async () => {}, criar };
  window.FutebolJS = window.FutebolJS || {}; window.FutebolJS._passeio = mod; if (window.FutebolJS.registrarFase) window.FutebolJS.registrarFase(mod);
})();
