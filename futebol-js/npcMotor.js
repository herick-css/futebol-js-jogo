/* =====================================================================
   FUTEBOL JS · npcMotor.js · (8.4.22) O MOTOR DE UM MORADOR COM VIDA PRÓPRIA (a Violeta, o Índigo e o Breno)
   ---------------------------------------------------------------------
   Pedido do Herick: três moradores novos, com rotina, trabalho, casa, quatro cenas, encontros e namoro, no mesmo nível da Lúcia.
   O Cadu, a Carla, a Rosa e o João têm cada um a sua cópia desta parte; aqui ela fica num lugar só e cada personagem traz o que é dele.
   - Registrado com FutebolJS.registrarFase({ id: 'npcMotor' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o cidade.js: Fases.carregar('npcMotor') e, para cada um, criar(api, PER), com o PER do violeta.js / indigo.js / breno.js.
   - O QUE O MOTOR FAZ (todo dia, para os três):
       A AGENDA: PER.agenda(n, Q) monta o dia (vai = chega na hora, segue = vai em seguida); a posição sai da hora do jogo e as caminhadas
         levam o tempo de verdade. Dia de cena, de encontro ou de jogo muda a agenda sozinho.
       OS CAMINHOS: reto, em L ou pela grade da cidade (1 m), com a FÍSICA do cidade.js (pontoComDesvio): a rota contorna objetos, e ele
         dá passagem, desvia ou contorna quem estiver na frente.
       A CONVERSA: a apresentação, o "oi" de cada lugar (um por lugar por dia), o que ele sabe do que aconteceu na cidade (PER.reage, uma
         vez cada), o papo com respostas (PER.papos, por fase), as piadas da Violeta (PER.piadas), sair, namorar, terminar.
       AS CENAS: PER.cenas (30, 60, 80 e 100 corações): o convite pelo celular, a missão, a remarcação em dia de jogo, o "não veio".
       OS ENCONTROS (só depois dos 18: relPode do cidade.js): três com história e os seguintes sem fala; a despedida; o pedido de namoro.
   - ROMANCE: os três são adultos. Enquanto o jogador tem 16 anos é só amizade: nenhuma opção de sair, beijar ou namorar aparece, e
     nenhuma cena tem outro tom. O Breno só namora mulheres (PER.soMulher).
   - SALVA em historia.cidade[id] = { oi, convite30, cena30, ..., encontros, encontro, bolos, fechou, namorando, reage, papo, oiV, piada }.
   - O cidade.js chama: tick(dt) · alvos(v) · entrou(nome, R) · saiu(nome) · alvosDentro(v) · limpar(). estado(h), ap() e conversar(ctx, A)
     servem ao casas.js (em casa) e ao irmaos.js (no estúdio e na loja).
   - (8.6.0) OS DEZ MORADORES DO BAIRRO (bairroGente.js) também usam este motor: PER.soAmigo (nunca namora), PER.longe (sem boneco de longe),
     PER.casaFixa (a cabana, que não é uma das casas), PER.piadas.rotulo (o desafio do dia de cada um); a grade dos caminhos vai até a cerca.
   DESEMPENHO: um boneco por personagem, só quando está na rua; as rotas e a agenda do dia ficam guardadas; os compromissos são conferidos
     uma vez por segundo. Nada é criado por quadro.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  X('Violeta', 'Violet', 'Violeta', 'Viola', 'Violette'); X('Índigo', 'Indigo', 'Índigo', 'Indaco', 'Indigo');   // (8.4.22, pedido do Herick) o nome é uma cor: muda com o idioma
  const T = (k) => (typeof window.T === 'function' ? window.T(k) : k);
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const pk = (l) => l[Math.floor(Math.random() * l.length)];
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const TX = {
    oQue: X('O que você quer fazer?', 'What do you want to do?', '¿Qué quieres hacer?', 'Cosa vuoi fare?', 'Que veux-tu faire ?'),
    papo: X('Conversar', 'Chat', 'Conversar', 'Chiacchierare', 'Discuter'), tchau: X('Tchau', 'Bye', 'Chao', 'Ciao', 'Salut'),
    sair: X('Chamar para sair', 'Ask out', 'Invitar a salir', 'Invitare a uscire', 'Proposer un rendez-vous'), namoro: X('Pedir em namoro', 'Ask to be a couple', 'Pedir noviazgo', 'Chiedere di mettersi insieme', 'Demander à sortir ensemble'),
    falar: X('Falar com {1}', 'Talk to {1}', 'Hablar con {1}', 'Parla con {1}', 'Parler à {1}'), encontrar: X('Encontrar {1}', 'Meet {1}', 'Encontrarse con {1}', 'Incontrare {1}', 'Retrouver {1}'),
    despede: X('Como se despedir?', 'How to say goodbye?', '¿Cómo despedirse?', 'Come salutarsi?', 'Comment dire au revoir ?'), abracar: X('Abraçar', 'Hug', 'Abrazar', 'Abbracciare', 'Prendre dans tes bras'),
    beijar: X('Beijar', 'Kiss', 'Besar', 'Baciare', 'Embrasser'), toca: X('Toca aqui', 'High five', 'Choca esos cinco', 'Batti cinque', 'Tope là'),
    namorando: X('Você e {1} estão namorando.', 'You and {1} are a couple now.', 'Tú y {1} son novios.', 'Tu e {1} state insieme.', 'Toi et {1}, vous êtes en couple.'),
    missao: X('Missão: {1}', 'Mission: {1}', 'Misión: {1}', 'Missione: {1}', 'Mission : {1}'),
    namoraOutra: X('Você já namora, {0}. Eu não entro no meio da história de ninguém. Amigos?', 'You’re already with someone, {0}. I don’t step into other people’s stories. Friends?', 'Ya tienes pareja, {0}. No me meto en la historia de nadie. ¿Amigos?', 'Stai già con qualcuno, {0}. Non mi metto nella storia di nessuno. Amici?', 'Tu es déjà avec quelqu’un, {0}. Je ne m’immisce pas dans l’histoire des autres. Amis ?'),
    hoje: X('...E é hoje, hein.', '...And that’s today.', '...Y es hoy, eh.', '...Ed è oggi, eh.', '...Et c’est aujourd’hui, hein.'),
    boloFim: X('De novo, {0}. Tudo bem: amigos, então. Sem encontro.', 'Again, {0}. It’s fine: friends, then. No more dates.', 'Otra vez, {0}. Está bien: amigos, entonces. Sin citas.', 'Di nuovo, {0}. Va bene: amici, allora. Niente appuntamenti.', 'Encore, {0}. D’accord : amis, alors. Plus de rendez-vous.'),
    calma: X('Calma. Um passo de cada vez, tá? Mas eu gostei que você quis.', 'Easy. One step at a time, okay? But I liked that you wanted to.', 'Calma. Un paso a la vez, ¿sí? Pero me gustó que quisieras.', 'Calma. Un passo alla volta, ok? Ma mi è piaciuto che tu lo volessi.', 'Doucement. Un pas à la fois, d’accord ? Mais ça m’a plu que tu en aies envie.'),
    qualE: X('Qual é a resposta?', 'What’s the answer?', '¿Cuál es la respuesta?', 'Qual è la risposta?', 'C’est quoi la réponse ?'), reagir: X('E aí, teve graça?', 'So, was it funny?', '¿Y bien, tuvo gracia?', 'Allora, faceva ridere?', 'Alors, c’était drôle ?'),
    piada: X('Conta uma piada', 'Tell me a joke', 'Cuéntame un chiste', 'Raccontami una battuta', 'Raconte une blague'),
  };
  const DOS_DIAS = [30, 60, 80, 100];

  function criar(api, PER) {
    const S = api.S, fala = api.fala, esperar = api.esperar, andar = api.andar, ID = PER.id;
    const preto = async (v, ms) => { if (!v) await esperar(160); return api.preto(v, ms); };
    const M = { A: null, D: null, roupa: null, cena: false, props: [], luzes: [], ultMsg: 0, tAg: 0, rotas: {}, ocultos: [], extras: [], eCache: null, agCache: null, agVer: 0 };
    const dd = () => S().dados, dia = () => dd().dia || 1, ds = () => api.diaSemana(), dsDe = (n) => api.diaSemanaDe(n), hora = () => dd().hora;
    const CA = () => { const d = dd(), c = d[ID] || (d[ID] = { oi: false, encontros: 0, encontro: null, bolos: 0, namorando: null }); if (!c.reage) c.reage = {}; if (!c.papo) c.papo = {}; return c; };
    const nome = () => T(PER.nome);
    const tt = (k, ...a) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } s = s.split('{0}').join(api.nomeJog()).split('{1}').join(nome()); a.forEach((v, i) => { s = s.split('{' + (i + 2) + '}').join(v); }); return s; };
    const val = () => api.Amizade.valor(ID), somar = (n) => api.Amizade.somar(ID, n);
    const gravar = () => api.gravar(dd().ponto || 'chegada');
    const colCidade = () => { const s = S(); return s.fora ? s.fora.col : s.col; };
    const grupoCidade = () => S().grupoCidade || S().grupo;
    const adulto = () => !PER.soAmigo && !!api.relPode(ID) && (!PER.soMulher || fem());   // (os três são adultos: antes dos 18 do jogador, só amizade)
    function registrarFala(A) { const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra[ID] = { A, nome: nome(), voz: PER.voz }; }
    function registrarExtra(ch, A, n, voz) { const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra[ch] = { A, nome: n, voz: voz | 0 }; }
    const cam = (c) => api.camCena(c), chao = (A) => { A.y = S().dentro ? 0 : api.altura(A.x, A.z); };
    const G = () => new api.Geo(), malha = (g) => g.malha(api.MAT);
    function grupoDe(g, y) { const m = malha(g); if (y) m.position.y = y; const gr = new THREE.Group(); gr.add(m); return gr; }

    // ================================================================ AS FUNÇÕES DE CENA
    function comecar() { const s = S(), J = s.jog; s.modo = 'cena'; M.cena = true; if (s.dir) s.dir.abrir(ID); const U = api.UI(); if (U) U.ctl.hidden = true; api.aviso(''); J.andando = J.correndo = false; J.rota = null; if (J.sentado) api.levantar(); if (api.cenaNoLimpo) api.cenaNoLimpo(); }
    function terminar() { M.ultMsg = Math.max(M.ultMsg, performance.now() + 25000); M.cena = false; M.zona = null; { const s0 = S(); for (const c of (s0 && s0.carros) || []) if (c.ativo) c.m.visible = true; } devolverOcultos(); { const d = S() && S().dir; if (d) d.fechar(); } cam(null); limparProps(); const s = S(); if (s && s.modo === 'cena') api.liberar(); }
    // o diretor das cenas (direcao.js): o plano de cada fala, os gestos, o abraço. Sem ele (arquivo que não veio), a cena segue com a câmera fixa
    const Dr = () => (S() && S().dir && S().dir.on ? S().dir : null);
    async function abraco(A, B, o) { const d = Dr(); Dialogo.esconder(); if (d) { await d.abraco(A, B, o || {}); chao(A); chao(B); return; } A.gesto = B.gesto = 'abraco'; await esperar((o && o.ms) || 2400); A.gesto = B.gesto = null; }
    async function aperto(A, B) { const d = Dr(); Dialogo.esconder(); if (d) { await d.aperto(A, B, 1500); return; } A.gesto = B.gesto = 'acena'; await esperar(1300); A.gesto = B.gesto = null; }
    const confete = (x, y, z, o) => { const d = Dr(); if (d) d.confete(x, y, z, o); };
    function zona(x, z, r) { M.zona = { x, z, r }; }
    function esconderZona() {
      const s = S(), Z = M.zona; if (!Z || !s) return; if (Z.z > -14 && Z.z < 18 && !s.dentro) for (const c of s.carros || []) if (c.ativo && Math.abs(c.x - Z.x) < 26) c.m.visible = false;   // carro não passa na frente da câmera
      for (const A of s.npcs) { if (!A || A === M.A || A.tipo === 'cena' || A.oculto || !A.m || M.extras.includes(A)) continue; if (Math.hypot(A.x - Z.x, A.z - Z.z) < Z.r && !M.ocultos.includes(A)) M.ocultos.push(A); }
      for (const A of M.ocultos) { s.meus.delete(A.m); if (A.blob) A.blob.visible = false; if (A.boneco) A.boneco.visible = false; }
    }
    function devolverOcultos() { const s = S(); if (s) for (const A of M.ocultos) if (!A.oculto && A.m) { s.meus.add(A.m); if (A.blob) A.blob.visible = true; } M.ocultos = []; }
    function prop(o, pai) { (pai || S().grupo).add(o); M.props.push(o); return o; }
    function luz(cor, f, alc, x, y, z) { const l = new THREE.PointLight(cor, f, alc); l.position.set(x, y, z); S().grupo.add(l); M.luzes.push(l); return l; }
    function limparProps() { for (const o of M.props) if (o.parent) o.parent.remove(o); for (const l of M.luzes) if (l.parent) l.parent.remove(l); M.props = []; M.luzes = []; }
    function sentarEm(A, x, z, yaw, h, y) { A.sentado = true; A.x = x; A.z = z; A.y = y || 0; A.assento = h; A.yaw = A.yawAlvo = yaw; A.andando = A.correndo = false; A.rota = null; }
    function sentarA(A, a) { api.sentarAtor(A, a); A.y = 0; }
    function naPonta(A, lado, obj) { const b = lado === 'E' ? A.m.bracoE : A.m.bracoD, ant = b.cotovelo || b; obj.position.set(0, -0.65 - (b.cotovelo ? b.cotovelo.position.y : 0), 0); ant.add(obj); return obj; }
    function noCorpo(A, obj, x, y, z, rz) { obj.position.set(x, y, z || 0); obj.rotation.z = rz || 0; A.m.corpo.add(obj); return obj; }
    const soltar = (o) => { if (o && o.parent) o.parent.remove(o); };
    function dar(A, k, obj) { if (A[k]) return A[k]; A[k] = obj; (A.coisas || (A.coisas = [])).includes(k) || A.coisas.push(k); return obj; }
    function extra(ap, f, roupa, cores, x, z, yaw, ch, nm, voz, ex) { const V = api.criarNPCFixo(ap, f, roupa, cores, ex); V.tipo = 'cena'; V.x = x; V.z = z; chao(V); V.yaw = V.yawAlvo = yaw; if (ch) registrarExtra(ch, V, nm, voz); M.extras.push(V); V.chE = ch; return V; }
    function tirarExtras() { const s = S(); for (const V of M.extras.splice(0)) { if (s && s.falantesExtra && V.chE) delete s.falantesExtra[V.chE]; try { largar(V); api.descartarPessoa(V); } catch (e) { /* nada */ } } }
    const olhar = (A, B) => { A.yawAlvo = yawPara(B.x - A.x, B.z - A.z); };
    const placa = (txt, fundo, cor, w, h) => new THREE.Mesh(api.guardar(new THREE.PlaneGeometry(w, h)), api.guardar(new THREE.MeshLambertMaterial({ map: api.guardar(api.texLetreiro(txt, fundo, cor, w, h)) })));
    // a câmera de lado dos dois, do lado que não tem parede
    function camLado(a, b, d, h, ty) {
      const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, ux = b.x - a.x, uz = b.z - a.z, n = Math.hypot(ux, uz) || 1, px = -uz / n, pz = ux / n, L = (S().dentro ? S().col : colCidade()) || [];
      const livre = (x, z) => { for (let k = 0; k <= 6; k++) { const qx = mx + (x - mx) * k / 6, qz = mz + (z - mz) * k / 6; for (const c of L) if (qx > c.x0 - 0.2 && qx < c.x1 + 0.2 && qz > c.z0 - 0.2 && qz < c.z1 + 0.2) return false; } return true; };
      const sg = livre(mx + px * d, mz + pz * d) ? 1 : -1; return { px: mx + px * d * sg, py: h, pz: mz + pz * d * sg, tx: mx, ty, tz: mz };
    }
    // a escolha das cenas: ops = [[o que o jogador diz, a resposta, corações, marca], ...]; a grosseria (opcional) é a última
    async function escolha(q, ops, grossa, quem) {
      const L = ops.map((o) => tt(o[0])); if (grossa) L.push(tt(grossa[0]));
      if (q) await fala(quem || ID, tt(q)); const r = await Escolha.mostrar(tt(q || TX.oQue), L);
      if (grossa && r === ops.length) { await api.falaGrossa(ID, ID, tt(grossa[0]), tt(grossa[1])); return 'grossa'; }
      const o = ops[r] || ops[0]; if (tt(o[0])[0] !== '(') await fala('jog', tt(o[0])); else { Dialogo.esconder(); await esperar(900); } for (const l of [].concat(o[1] || [])) await fala(quem || ID, tt(l)); if (M.papo) M.papo.n += o[2] < 0 ? o[2] : 0; else if (o[2]) somar(o[2]); return o[3] || 'op' + r;   // (8.16.0) sem a mariposa: a resposta só mexe em corações (quem guarda a escolha para citar depois chama a mariposa no arquivo dele)
    }
    const dizer = async (...L) => { for (const l of L) await fala(ID, tt(l)); };
    const eu = async (...L) => { for (const l of L) await fala('jog', tt(l)); };

    // ================================================================ O BONECO
    function criarNPC(roupa) { const R = PER.roupas[roupa] || PER.roupas.casual, A = api.criarNPCFixo(PER.ap(H), PER.fem, R[0], R[1], R[2] || null); if (PER.vestir) try { PER.vestir(A, roupa, H); } catch (e) { console.warn('[' + ID + '] roupa:', e); } return A; }
    function ator(roupa, cena) { if (M.A && M.roupa === roupa) return M.A; if (M.A && !cena && !M.A.oculto && !S().dentro && S().modo !== 'cena' && api.noQuadro(M.A.x, M.A.z, 70)) return M.A;   // (8.18.0) não troca de roupa à vista
      if (M.A) { largar(M.A); M.A.pnFim = true; api.descartarPessoa(M.A); M.A = null; } const A = criarNPC(roupa); A.tipo = ID + 'Rua'; A.rotina = true; A.vel = PER.vel; M.A = A; M.roupa = roupa; api.sumirV(A); A.ondeAtual = null; return A; }
    function largar(A) {
      if (!A) return; for (const k of A.coisas || []) { soltar(A[k]); A[k] = null; } A.coisas = [];
      if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null;
      A.sentado = false; A.chao = false; A.gesto = null; A.comendo = 0; A.poseFn = null; A.balanco = 0;
      const m = A.m; if (!m) return; if (m.corpo) m.corpo.rotation.set(0, 0, 0); if (m.cabeca) { m.cabeca.rotation.set(0, 0, 0); if (m.cabecaLigada) usarCabeca(m, 0); }
      for (const b of [m.bracoE, m.bracoD]) if (b) { b.rotation.x = 0; b.rotation.z = 0; if (b.cotovelo) usarCotovelo(b, 0, 0); } if (m.pernaE) m.pernaE.rotation.z = m.pernaD.rotation.z = 0;
    }
    function some() { const A = M.A; if (A && !A.oculto) { api.sumirV(A); A.andando = false; largar(A); A.ondeAtual = null; } }
    function atorCena(roupa) { const A = ator(roupa, true); if (A.oculto) api.surgirV(A, A.x || 0, A.z || 0, A.yaw || 0); registrarFala(A); largar(A); A.tipo = 'cena'; return A; }
    function soltarCena(A) { if (!A) return; largar(A); A.tipo = ID + 'Rua'; A.ondeAtual = null; }
    function soltarJog() { const J = S().jog; for (const k of J.coisas || []) { soltar(J[k]); J[k] = null; } J.coisas = []; J.gesto = null; J.poseFn = null; J.sentado = false; J.chao = false; J.comendo = 0; const m = J.m; if (m && m.cabeca) m.cabeca.rotation.set(0, 0, 0); }

    // ================================================================ OS LUGARES E OS CAMINHOS
    const casaDele = () => PER.casaFixa || (S().casas || []).find((c) => c.especial === PER.casa) || null;
    function portaC() { const C = casaDele(); if (!C) return null; const s = C.porta ? C.porta.s : 1; return { C, s, dentro: { x: C.x, z: C.z - s * 0.9 }, porta: { x: C.x, z: C.z + s * 0.3 }, rua: { x: C.sx, z: C.sz + s * 0.9 } }; }
    const PORTA = (n) => (api.PORTAS || []).find((p) => p.nome === n) || null;
    const frente = (a, d) => ({ x: a.x + Math.cos(a.yaw) * d, z: a.z - Math.sin(a.yaw) * d });
    const assentosRua = () => (S().fora && S().fora.assentos) || S().assentos || [];   // os da cidade, mesmo com o jogador dentro de um lugar
    const bancoPerto = (x, z) => { let m = null, bd = 4; for (const B of S().bancos || []) { const d = Math.hypot(B.x - x, B.z - z); if (d < bd && B.lugares && B.lugares.length > 1) { bd = d; m = B; } } return m; };
    function lugar(id) {
      const Pc = portaC();
      if (id === 'casa') return Pc ? { x: Pc.dentro.x, z: Pc.dentro.z, casa: true } : null;
      if (id === 'porta') return Pc ? { x: Pc.C.sx + (PER.ladoPorta || 1) * 1.1, z: Pc.C.sz + Pc.s * 0.2, yaw: yawPara(0, Pc.s) } : null;
      if (id.startsWith('loja:')) { const P = PORTA(id.slice(5)); return P ? { x: P.x, z: P.z + 0.1, porta: P.nome } : null; }
      const f = PER.lugares[id]; return f ? f(H) : null;
    }
    function rotaEntre(a, b) {
      const k = a + '>' + b; if (M.rotas[k] !== undefined) return M.rotas[k];
      const A0 = lugar(a), B0 = lugar(b), Pc = portaC(); if (!A0 || !B0 || !S().rede || !Pc) return null;
      const PI = api.PIER, base = { x: PI.x1 + 1.1, z: (PI.z0 + PI.z1) / 2 }, fora = (id, L0) => (id === 'casa' ? Pc.rua : L0.pier ? base : L0.via ? L0.via[0] : { x: L0.x, z: L0.z });
      const de = fora(a, A0), para = fora(b, B0); let pts = [];
      if (a === 'casa') pts.push(Pc.dentro, Pc.porta, { x: Pc.C.sx, z: Pc.C.sz }); else if (A0.pier) pts.push({ x: A0.x, z: A0.z }, A0.meio); else if (A0.via) pts.push({ x: A0.x, z: A0.z }, ...A0.via.slice().reverse()); else pts.push({ x: A0.x, z: A0.z });
      if (a !== 'casa' || b !== 'porta') pts.push({ x: de.x, z: de.z });
      const at = atalho(de, para); if (at) pts = pts.concat(at); else try { pts = pts.concat(api.rotaGente(de.x, de.z, para.x, para.z).map((p) => ({ x: p.x, z: p.z }))); } catch (e) { /* reta */ }
      pts.push({ x: para.x, z: para.z });
      if (b === 'casa') pts.push({ x: Pc.C.sx, z: Pc.C.sz }, Pc.porta, Pc.dentro); else if (B0.pier) pts.push(B0.meio, { x: B0.x, z: B0.z }); else if (B0.via) pts.push(...B0.via, { x: B0.x, z: B0.z }); else pts.push({ x: B0.x, z: B0.z });
      if (B0.porta && api.dentroDaPorta) { const q = api.dentroDaPorta(B0.porta, 0.7); if (q) pts.push(q); } if (A0.porta && api.dentroDaPorta) { const q = api.dentroDaPorta(A0.porta, 0.7); if (q) pts.unshift(q); }
      const limpo = [pts[0]]; for (const p of pts.slice(1)) { const q = limpo[limpo.length - 1]; if (Math.hypot(p.x - q.x, p.z - q.z) > 0.05) limpo.push(p); }
      return (M.rotas[k] = api.rotaDePontos(limpo, PER.vel));
    }
    const asfalto = (z) => z > -2.4 && z < 6.4;                           // a avenida: só pela faixa de pedestre (x de 7,7 a 11,9)
    function segLivre(a, b) {
      const L = colCidade() || [], Ci = (S().fora ? S().fora.circ : S().circ) || [], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.5));
      for (let i = 0; i <= n; i++) {
        const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; if (asfalto(z) && !(x > 7.9 && x < 11.7)) return false;
        for (const c of L) if (x > c.x0 - 0.45 && x < c.x1 + 0.45 && z > c.z0 - 0.45 && z < c.z1 + 0.45) return false;
        for (const c of Ci) if (Math.hypot(x - c.x, z - c.z) < c.r + 0.45) return false;
        if (api.dentroLago && api.dentroLago(x, z, 1.2)) return false;
      }
      return true;
    }
    // a grade da cidade é a MESMA para os três (e refeita só quando os objetos mudam)
    function grade() {
      const s = S(), L = colCidade() || [], C0 = s._gradeNpc; if (C0 && C0.n === L.length) return C0;
      const X0 = -120, Z0 = S().bairro ? -93 : -76, W = 240, Hh = S().bairro ? 186 : 160, b = new Uint8Array(W * Hh), Ci = (s.fora ? s.fora.circ : s.circ) || [];
      const pinta = (x0, x1, z0, z1) => { for (let i = Math.max(0, Math.floor(x0 - 0.6 - X0)); i <= Math.min(W - 1, Math.floor(x1 + 0.6 - X0)); i++) for (let k = Math.max(0, Math.floor(z0 - 0.6 - Z0)); k <= Math.min(Hh - 1, Math.floor(z1 + 0.6 - Z0)); k++) b[k * W + i] = 1; };
      for (const c of L) pinta(c.x0, c.x1, c.z0, c.z1); for (const c of Ci) pinta(c.x - c.r, c.x + c.r, c.z - c.r, c.z + c.r);
      for (let i = 0; i < W; i++) for (let k = 0; k < Hh; k++) { const x = X0 + i + 0.5, z = Z0 + k + 0.5; if ((asfalto(z) && !(x > 7.9 && x < 11.7)) || (api.dentroLago && api.dentroLago(x, z, 1.4))) b[k * W + i] = 1; }
      return (s._gradeNpc = { n: L.length, X0, Z0, W, H: Hh, b, ant: new Int32Array(W * Hh), fila: new Int32Array(W * Hh) });
    }
    function atalho(de, para) {
      if (segLivre(de, para)) return [];
      for (const m of [{ x: de.x, z: para.z }, { x: para.x, z: de.z }]) if (segLivre(de, m) && segLivre(m, para)) return [m];
      const Gd = grade(), cel = (p) => { const i = Math.floor(p.x - Gd.X0), k = Math.floor(p.z - Gd.Z0); return (i < 0 || k < 0 || i >= Gd.W || k >= Gd.H) ? -1 : k * Gd.W + i; };
      const perto = (c0) => { if (c0 < 0) return -1; if (!Gd.b[c0]) return c0; const i0 = c0 % Gd.W, k0 = Math.floor(c0 / Gd.W); for (let r = 1; r < 4; r++) for (let di = -r; di <= r; di++) for (let dk = -r; dk <= r; dk++) { const i = i0 + di, k = k0 + dk; if (i >= 0 && k >= 0 && i < Gd.W && k < Gd.H && !Gd.b[k * Gd.W + i]) return k * Gd.W + i; } return -1; };
      const a = perto(cel(de)), z = perto(cel(para)); if (a < 0 || z < 0) return null;
      const ant = Gd.ant.fill(-1), fila = Gd.fila; let ini = 0, fim = 0; fila[fim++] = a; ant[a] = a;
      while (ini < fim) {
        const c = fila[ini++]; if (c === z) break; const i = c % Gd.W, k = Math.floor(c / Gd.W);
        for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const ni = i + di, nk = k + dk; if (ni < 0 || nk < 0 || ni >= Gd.W || nk >= Gd.H) continue; const n = nk * Gd.W + ni; if (ant[n] >= 0 || Gd.b[n]) continue; if (di && dk && (Gd.b[k * Gd.W + ni] || Gd.b[nk * Gd.W + i])) continue; ant[n] = c; fila[fim++] = n; }
      }
      if (ant[z] < 0) return null;
      const cm = []; for (let c = z; c !== a; c = ant[c]) cm.push({ x: Gd.X0 + (c % Gd.W) + 0.5, z: Gd.Z0 + Math.floor(c / Gd.W) + 0.5 }); cm.push({ x: Gd.X0 + (a % Gd.W) + 0.5, z: Gd.Z0 + Math.floor(a / Gd.W) + 0.5 }); cm.reverse();
      const out = []; let p0 = de, i = 0; while (i < cm.length) { let j = cm.length - 1; while (j > i && !segLivre(p0, cm[j])) j--; out.push(cm[j]); p0 = cm[j]; i = j + 1; } return out;
    }
    function zerarRotas() { M.rotas = {}; M.eCache = null; M.agCache = null; }

    // ================================================================ A AGENDA DO DIA
    const trab = (id) => !!(PER.trabalho && id === PER.trabalho);           // do trabalho ninguém sai antes da hora: chega um pouco depois no passeio
    const dur = (a, b) => { if (a === b) return 0; const R = rotaEntre(a, b); return R ? R.dur : 0; };
    const conviteDe = (n) => { const c = CA(); for (const K of PER.cenas) if (c['convite' + K.v] && c['convite' + K.v].dia === n && !c['cena' + K.v]) return K; return null; };
    const encontroDe = (n) => { const E = CA().encontro; return E && !E.feito && E.dia === n ? E : null; };
    function agendaDoDia(n) {
      n = n == null ? dia() : n; const c = CA(), E = c.encontro, kc = [n, M.agVer, E ? E.dia + '.' + E.k + (E.feito ? 1 : 0) : '', PER.cenas.map((K) => (c['convite' + K.v] ? c['convite' + K.v].dia : 0) + (c['cena' + K.v] ? 'f' : '')).join(), PER.chave ? PER.chave(H, n) : ''].join('|');
      if (M.agCache && M.agCache.k === kc) return M.agCache.R;
      const L = [['casa', 0, 0]], ult = () => L[L.length - 1], fimDe = (e) => Math.max(e[1], e[2] + 0.25);
      function vai(id, chega, fica) {
        let a = ult(), pulou = false;
        if (a[0] === 'casa' && L.length > 1) { const p = L[L.length - 2], tC = fimDe(p) + dur(p[0], 'casa'); if (chega - dur('casa', id) < tC + 0.4) { L.pop(); a = ult(); pulou = true; } }
        if (!pulou) a[1] = Math.max(a[1], chega - dur(a[0], id)); else if (!trab(a[0])) a[1] = Math.max(a[2] + 0.25, Math.min(a[1], chega - dur(a[0], id)));
        L.push([id, fica, fimDe(a) + dur(a[0], id)]);
      }
      const segue = (id, fica) => { const a = ult(); if (a[0] === id) { a[1] = Math.max(a[1], fica); return; } L.push([id, fica, fimDe(a) + dur(a[0], id)]); };
      const K = conviteDe(n), En = encontroDe(n), comp = [];              // os compromissos do dia: a rotina passa em volta deles
      if (K && K.lugar) comp.push([K.lugar, K.h - 0.25, K.fim]); if (En) { const D = PER.encontros[En.k] || PER.encontros.role; if (D.lugar !== 'casa') comp.push([D.lugar, En.hora - 0.25, En.hora + 1.6]); }
      const livre = (h0, h1) => !comp.some(([, a, b]) => h0 < b + 0.4 && h1 > a - 0.6);
      const Q = { d: dsDe(n), n, vai: (id, ch, f) => { if (livre(ch, f)) { por(ch); vai(id, ch, f); } else { const c0 = comp.find(([, a, b]) => ch < b + 0.4 && f > a - 0.6); if (c0 && c0[1] - 0.8 > ch + 0.8) { por(ch); vai(id, ch, c0[1] - 0.8); } } }, casa: () => segue('casa', 0), segue: (id, f) => { if (livre(ult()[1], f)) segue(id, f); else if (ult()[0] !== 'casa') segue('casa', 0); }, c, H };
      const feitos = new Set(); function por(h) { for (const q of comp) if (!feitos.has(q) && q[1] < h) { feitos.add(q); vai(q[0], q[1], q[2]); segue('casa', 0); } }
      PER.agenda(Q); por(99); if (ult()[0] !== 'casa') segue('casa', 24); ult()[1] = 24;
      const R = { L }; if (S().rede && portaC()) M.agCache = { k: kc, R }; return R;
    }
    const mudouAgenda = () => { M.agVer++; M.eCache = null; };
    const presenteado = () => !!(api.parPresenteado && api.parPresenteado(ID)), moraComigo = () => { const m = dd().metro; return !!(m && m.parceiro === ID); };
    function estado0(h) {
      h = h == null ? hora() : h; const Ag = agendaDoDia(dia()); let t = 0;
      for (let i = 0; i < Ag.L.length; i++) {
        const [id, ate] = Ag.L[i]; if (i > 0) { const an = Ag.L[i - 1][0]; if (an !== id) { const R = rotaEntre(an, id), du = R ? R.dur : 0; if (h < t + du) return { onde: 'anda', R, k: du ? (h - t) / du : 1, de: an, para: id }; t += du; } }
        const fim = Math.max(ate, t + 0.25); if (h < fim) return { onde: id, desde: t, ate: fim }; t = fim;
      }
      return { onde: 'casa' };
    }
    function estado(h) { if (PER.fora && PER.fora(H)) return { onde: 'fora' }; const e = estado0(h); return presenteado() && (trab(e.onde) || (e.onde === 'anda' && (trab(e.de) || trab(e.para)))) ? { onde: 'casa' } : e; }
    function estadoAgora() { const k = dia() + ':' + hora() + ':' + M.agVer; if (!M.eCache || M.eCache.k !== k) M.eCache = { k, e: estado() }; return M.eCache.e; }
    const noTrabalho = () => { try { const e = estadoAgora(); return trab(e.onde); } catch (e) { return false; } };
    function roupaDe(e) { const E = CA().encontro, h = hora(); if (E && !E.feito && E.dia === dia() && h >= E.hora - 1.2 && h < E.hora + 2.2) return 'encontro'; const o = e.onde === 'anda' ? (e.para === 'casa' ? e.de : e.para) : e.onde; const K = conviteDe(dia()); if (K && K.lugar === o) return K.roupa || 'casual'; return (PER.roupaEm && PER.roupaEm[o]) || (trab(o) ? 'trabalho' : 'casual'); }

    // ================================================================ TODO QUADRO
    function tick(dt) {
      const s = S(); if (!s || !s.dados) return;
      if (M.cena) { esconderZona(); return; }
      if ((M.tAg -= dt) <= 0) { M.tAg = 1; try { if (!s.dentro && PER.visuais) PER.visuais(H); checarCompromissos(); } catch (e) { if (!M.erroC) { M.erroC = true; console.warn('[' + ID + '] compromissos:', e); } } }
      if (s.dentro) { if (M.A && !M.A.oculto) some(); return; }
      const e = estadoAgora(), dentro = (o) => o === 'casa' || o === 'fora' || String(o).startsWith('loja:');
      if (dentro(e.onde)) { some(); return; }
      if (PER.longe && !(s.carreira && document.getElementById('cvMapa'))) { const p = e.onde === 'anda' ? e.R && api.pontoNaRota(e.R, e.k) : lugar(e.onde); const q = !!p && api.noQuadro(p.x, p.z, 100), d = p ? Math.hypot(p.x - s.jog.x, p.z - s.jog.z) : 1e9; if (d > (q ? 96 : PER.longe)) { some(); return; } }   // (8.6.0) longe da vista não há boneco (os dez moradores do bairro)
      const A = ator(roupaDe(e)); A.ctx = e.onde === 'anda' ? 'anda' : e.onde; if (A.fala) { A.andando = false; return; }
      if (A.ondeAtual !== e.onde) { A.ondeAtual = e.onde; largar(A); chao(A); A.volta = null; }
      const J = s.jog, perto = Math.hypot(J.x - A.x, J.z - A.z) < 3.2;
      if (e.onde === 'anda') {
        if (!e.R) { some(); return; }
        const p = A.oculto ? api.pontoNaRota(e.R, e.k) : api.pontoComDesvio(A, e.R, e.k, true, PER.vel, dt);
        if (A.oculto) { api.surgirV(A, p.x, p.z, p.yaw); A.atrasoM = 0; A.offDJ = 0; A.volta = null; registrarFala(A); }
        A.x = p.x; A.z = p.z; A.yawAlvo = p.yaw; A.andando = true; A.correndo = !!p.pressa || (PER.corre && PER.corre(e)); A.vel = PER.vel; if (PER.andando) PER.andando(A, e, H);
        const Pc = portaC(); if (Pc && Math.hypot(A.x - Pc.porta.x, A.z - Pc.porta.z) < 2.0) { try { if (PER.casaFixa) api.abrirPorta(PER.casa, 1.2); else api.portaCasa(Pc.C, 1.2); } catch (er) { /* sem porta */ } }
        for (const L0 of [lugar(e.de), lugar(e.para)]) if (L0 && L0.porta && Math.hypot(A.x - L0.x, A.z - L0.z) < 2.2) { try { api.abrirPorta(L0.porta, 1.0); } catch (er) { /* nada */ } }
        if ((Pc && Math.hypot(A.x - Pc.dentro.x, A.z - Pc.dentro.z) < 0.45) || (e.k > 0.985 && lugar(e.para) && lugar(e.para).porta) || (e.k < 0.012 && lugar(e.de) && lugar(e.de).porta)) some();
        return;
      }
      const L0 = lugar(e.onde); if (!L0) { some(); return; }
      if (A.oculto) { api.surgirV(A, L0.x, L0.z, L0.yaw || 0); registrarFala(A); }
      if (L0.a) {
        const a = L0.a; if (!A.sentado) { if (a.ocupado && a.ocupado !== A) { const q = L0.a2 && !L0.a2.ocupado ? L0.a2 : null; if (q) { sentarA(A, q); A.assentoUsado = q; q.ocupado = A; } else { const f = frente(a, 1.1); A.x = f.x; A.z = f.z; chao(A); A.andando = false; A.yawAlvo = a.yaw; } } else { sentarA(A, a); A.assentoUsado = a; a.ocupado = A; } }
      } else if (L0.h) { if (!A.sentado) { sentarEm(A, L0.x, L0.z, L0.yaw, L0.h, L0.y); A.chao = !!L0.chao; } } else if (!L0.solto) { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = perto ? yawPara(J.x - A.x, J.z - A.z) : L0.yaw != null ? L0.yaw : A.yaw; }
      const f = PER.faz && PER.faz[e.onde]; if (f) f(A, L0, perto, H, dt); else A.poseFn = null;
      for (const k of A.coisas || []) if (A[k] && A[k].userData && A[k].userData.some) A[k].visible = !perto;   // o caderno, o fone: abaixa para conversar
    }

    // ================================================================ CONVERSAR
    function alvos(v) {
      const s = S(); if (M.cena || s.dentro) return; const c = CA(), hj = dia(), h = hora(), A = M.A, K = conviteDe(hj), E = encontroDe(hj), Pc = portaC();
      if (PER.alvos) PER.alvos(v, H);
      if (E && Pc && (PER.encontros[E.k] || {}).lugar === 'casa' && h >= E.hora - 0.25 && h < E.hora + 1.5) v.push({ x: Pc.C.sx, z: Pc.C.sz, r: 1.8, txt: tt(TX.encontrar), fn: () => encontro(E), y: 2.8, pri: true });
      if (K && K.porta && h >= K.h - 0.3 && h < K.fim) { const P = K.porta === 'casa' ? Pc && { x: Pc.C.sx, z: Pc.C.sz } : PORTA(K.porta); if (P) v.push({ x: P.x, z: P.z, r: 1.8, txt: tt(TX.encontrar), fn: () => rodarCena(K), y: 2.8, pri: true }); }
      if (!A || A.oculto || A.fala) return;
      const y = A.sentado ? 2.0 : 2.7, D = E ? PER.encontros[E.k] || PER.encontros.role : null; void c;
      if (D && D.lugar !== 'casa' && h >= E.hora - 0.25 && h < E.hora + 1.5 && A.ondeAtual === D.lugar) v.push({ x: A.x, z: A.z, r: 2.4, txt: tt(TX.encontrar), fn: () => encontro(E), y, pri: true });
      else if (K && K.lugar && A.ctx === K.lugar && h >= K.h - 0.3) v.push({ x: A.x, z: A.z, r: 2.6, txt: tt(TX.encontrar), fn: () => rodarCena(K), y, pri: true });
      else v.push({ x: A.x, z: A.z, r: 2.1, txt: tt(PER.falar || TX.falar), fn: () => conversar(A.ctx || 'anda', A), y, pri: true });
    }
    // o que ele sabe do que aconteceu (cada um uma vez só; a chuva, uma vez por dia)
    function reacao() {
      const R = CA().reage, n = dia(), fds = (q) => { try { return q(H, dd()); } catch (e) { return false; } };
      for (const [k, cond, txt] of PER.reage) if (!R[k] && fds(cond)) { R[k] = n; return tt(txt); }
      if (PER.chuva && S().clima && S().clima.estado === 'chuva' && R.chuva !== n) { R.chuva = n; return tt(PER.chuva); }
      return null;
    }
    const oiDe = (ctx, k0) => { const L = PER.oi[k0] || PER.oi[ctx] || (PER.oiAs && PER.oi[PER.oiAs[ctx]]) || PER.oi.anda; if (!L) return null; const c = CA(), k = 'o:' + (PER.oi[k0] ? k0 : ctx), i = (c.papo[k] | 0) % L.length; c.papo[k] = i + 1; return tt(L[i]); };
    // ctx: 'anda', um lugar da agenda, 'casa' (o casas.js) ou 'trabalho' (o irmaos.js). o.semOi: quem chamou já cumprimentou; o.ops: opções a mais; o.canto: a fala daquele canto da casa ou da loja; o.parado: não vira o corpo
    // (8.18.0, pedido do Herick: "deveriam ganhar só 2, podendo ser mais em eventos, apenas") UMA CONVERSA vale 2 corações e pronto: a resposta boa não soma mais por cima
    //   (dava 4 ou 5 de uma vez, e a piada mais 2 ou 3). Resposta ruim tira o que ela tira e não dá os 2. Cenas, encontros e presentes seguem com os valores deles.
    async function comPapo(fn) { const P = M.papo = { n: 0 }; let r; try { r = await fn(); } finally { M.papo = null; } if (r !== 'grossa') { if (P.n < 0) somar(P.n); else if (r !== false) api.papoAmizade(ID, 2); } return r; }
    async function conversar(ctx, A, o) {
      const s = S(), d = dd(), J = s.jog, c = CA(); o = o || {}; registrarFala(A); A.fala = true; A.andando = false;
      if (!A.sentado && !o.parado) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
      const poseAntes = A.poseFn; if (!o.parado) A.poseFn = null;
      try {
        if (!c.oi) { await (o.ops ? (fn) => fn() : comPapo)(async () => { let g = null; for (const l of PER.primeira(ctx, H)) { if (Array.isArray(l)) { if (await escolha(l[0], l[1], l[2]) === 'grossa') g = 'grossa'; } else await fala(ID, tt(l)); } return g; }); c.oi = true; if (api.revelarCasaNPC) api.revelarCasaNPC(PER.casa); gravar(); if (!o.ops) return null; }
        else if (!o.semOi) {
          const ab = api.falaAmizade(ID); if (ab && ab.est === 'corte') { if (ab.l) await fala(ID, ab.l); return 'corte'; }
          const v = c.oiV && c.oiV.dia === dia() ? c.oiV : (c.oiV = { dia: dia(), l: {} }), re = ab && ab.est === 'neg' ? null : reacao();
          if (ab && ab.l && ab.est !== 'amigo') await fala(ID, ab.l); else if (re) await fala(ID, re);
          else if (c.namorando && !(await api.relOrigem(ID))) await fala(ID, tt(pk(PER.oiNamoro)));
          else if (!c.namorando) { const kv = o.canto || ctx; if (!v.l[kv] || !ab || !ab.l) { v.l[kv] = 1; const l = oiDe(ctx, o.canto); if (l) await fala(ID, l); } else await fala(ID, ab.l); }
        }
        const ops = (o.ops || []).slice(); ops.push(['papo', T(TX.papo)]);
        if (PER.piadas && c.piadaDia !== dia()) ops.push(['piada', T(PER.piadas.rotulo || TX.piada)]);
        const v0 = val(), naRua = ctx !== 'trabalho' && ctx !== 'casa';
        if (adulto() && v0 >= 50 && !c.fechou && !c.namorando && !(c.encontro && !c.encontro.feito)) ops.push(['sair', T(TX.sair)]);
        if (adulto() && naRua && v0 >= 100 && c.cena100 && c.cena100 !== 'grossa' && !c.namorando) ops.push(['namoro', T(TX.namoro)]);
        if (c.namorando && api.relTermina()) ops.push(['terminar', api.relTxt()]); if (api.opcoesExtra) api.opcoesExtra(ID, ops); ops.push(['tchau', T(TX.tchau)]);   // (8.11.0) opcoesExtra: chamar para o terreiro e o presente de Natal
        const r = await Escolha.mostrar(tt(TX.oQue), ops.map((q) => q[1])); Dialogo.esconder(); const op = (ops[r] || [])[0], extraOp = (o.ops || [])[r];
        if (extraOp) return extraOp[0]; if (api.opExtra && await api.opExtra(op, ID, A)) return op;
        if (op === 'terminar') await api.relTerminar(ID); else if (op === 'papo') await papo(ctx); else if (op === 'piada') await piada(A); else if (op === 'sair') await chamarSair();
        else if (op === 'namoro') { A.fala = false; A.poseFn = poseAntes; await pedirNamoro(A); return 'namoro'; } return op;
      } finally { Dialogo.esconder(); A.fala = false; if (!M.cena && A.poseFn == null && poseAntes) A.poseFn = poseAntes; mudouAgenda(); api.gravar(d.ponto || 'chegada'); }
    }
    async function papo() {
      if (await api.recusaPapo(ID)) return; const c = CA(), f = PER.fase ? PER.fase(H) : 0;
      // os papos da fase de agora entram primeiro; sem repetir até acabar a lista
      const L = PER.papos.map((q, i) => ({ q, i })).filter(({ q }) => (q.min == null || val() >= q.min) && (q.fase == null || q.fase <= f) && (q.ate == null || f <= q.ate) && (!q.se || q.se(H)));
      const vis = c.papo.v || (c.papo.v = []); let nv = L.filter(({ i }) => !vis.includes(i)); if (!nv.length) { c.papo.v = []; nv = L; } nv.sort((a, b) => (b.q.fase | 0) - (a.q.fase | 0) || (b.q.min | 0) - (a.q.min | 0));
      const { q, i } = nv[0]; c.papo.v.push(i); await comPapo(() => escolha(q.p, q.ops, q.c));
    }
    // A PIADA: ela pergunta, o jogador tenta acertar e depois diz se teve graça (uma por dia; sem graça, ela fecha a cara)
    async function piada() {
      const c = CA(), P = PER.piadas, vis = c.papo.pj || (c.papo.pj = []); let L = P.lista.map((q, i) => i).filter((i) => !vis.includes(i)); if (!L.length) { c.papo.pj = []; L = P.lista.map((q, i) => i); }
      const i = pk(L), q = P.lista[i]; c.papo.pj.push(i); c.piadaDia = dia();
      await fala(ID, tt(pk(P.abre))); await fala(ID, tt(q[0])); const ord = [1, 2, 3].sort(() => Math.random() - 0.5), r = await Escolha.mostrar(tt(q[0]), ord.map((k) => tt(q[k]))), certo = ord[r] === 1;
      await fala('jog', tt(q[ord[r] || 1])); if (certo) await fala(ID, tt(pk(P.acertou))); else { await fala(ID, tt(pk(P.errou))); await fala(ID, tt(q[1])); }
      if (!P.reage) { if (certo) api.papoAmizade(ID, 2); return; }        // (8.6.0) o desafio do dia: acertou ou errou, e pronto · (8.18.0) conta como uma das duas conversas do dia
      const R = await Escolha.mostrar(tt(TX.reagir), P.reage.map((o) => tt(o[0]))), O = P.reage[R] || P.reage[0]; await fala('jog', tt(O[0])); await fala(ID, tt(pk(O[1]))); if (O[2] > 0) api.papoAmizade(ID, 2); else if (O[2]) somar(O[2]); if (M.A && O[2] > 0 && !S().dentro) { M.A.gesto = 'ri'; await esperar(900); M.A.gesto = null; }
    }

    // ================================================================ SAIR (só depois dos 18)
    const semP = (n, a, b) => { const q = api.semPartida ? api.semPartida(n, a, b) : n; M.pulou = q !== n; M.pulouDia = q; return q; };
    const temCena = (n) => PER.cenas.some((K) => { const C = CA()['convite' + K.v]; return C && !CA()['cena' + K.v] && C.dia === n; });
    function diaLivre(dsA, h0, h1, id, min) { let k = (dsA - ds() + 7) % 7; if (k < (min || 0)) k += 7; if (k === 0 && hora() >= h0) k = 7; let n = dia() + k, outro = false; for (let q = 0; q < 8; q++) { if (temCena(n) || (id !== ID && encontroDe(n))) { n += 7; continue; } const n2 = semP(n, h0, h1); if (n2 !== n) { n = n2; continue; } if (api.outroEncontro && api.outroEncontro(n, h0, h1, id)) { outro = true; n += 7; continue; } break; } M.outroE = outro; return n; }
    async function chamarSair() {
      const c = CA(); await eu(PER.convida); const pr = await api.relPorta(ID); if (pr === false) { Dialogo.esconder(); return; }
      if (pr === 'velha' && namoraOutra()) { await dizer(TX.namoraOutra); return; }
      const n = c.encontros | 0, k = PER.ordem[n] || 'role', D = PER.encontros[k] || PER.encontros.role, n0 = diaLivre(D.ds, D.h - 0.75, D.h + 2, ID);
      await dizer(n === 0 ? PER.aceita1 : PER.aceita, D.txt); if (M.pulou && api.avisoSemanaComJogo) await fala(ID, api.avisoSemanaComJogo(n0)); else if (M.outroE && api.avisoOutroEncontro) await fala(ID, api.avisoOutroEncontro(n0)); if (n0 === dia()) await dizer(TX.hoje);
      c.encontro = { k, lugar: D.lugar, dia: n0, hora: D.h, feito: false }; api.mariposa('encontro', ID); mudouAgenda(); gravar(); mostrarMissao();
    }
    const namoraOutra = () => { const p = api.parAtual ? api.parAtual() : null; return !!(p && p.id !== ID); };

    // ================================================================ MISSÕES, CONVITES E FALTAS
    const ehMissao = (t) => !!t && (S().missaoDe === ID) && t.indexOf(nome()) >= 0;
    function porMissao(txt, L0) { const s = S(); s.missao = tt(txt); s.missaoDe = ID; api.mostrarMissao(); if (L0) api.definirMarca(L0.x, L0.z); }
    function limparMissao() { const s = S(); if (ehMissao(s.missao)) { s.missao = ''; s.missaoDe = null; api.recolherMissao(); api.definirMarca(null); } }
    const pontoCena = (K) => (K.porta === 'casa' ? (portaC() ? { x: portaC().C.sx, z: portaC().C.sz } : null) : K.porta ? PORTA(K.porta) : lugar(K.lugar));
    function mostrarMissao() { const s = S(), E = CA().encontro; if (!E || E.feito) return; const D = PER.encontros[E.k] || PER.encontros.role; if (!s.missao || ehMissao(s.missao)) { porMissao(D.missao, null); s.missao += api.diaMissao ? api.diaMissao(E) : ''; api.mostrarMissao(); } if (E.dia === dia()) { const P = D.lugar === 'casa' ? (portaC() ? { x: portaC().C.sx, z: portaC().C.sz } : null) : lugar(D.lugar); if (P) api.definirMarca(P.x, P.z); } }
    function missoes() { const s = S(); if (s.missao && !ehMissao(s.missao)) return; const K = conviteDe(dia()), h = hora(); if (!K || ehMissao(s.missao) || h < Math.min(9, K.h - 1) || h >= K.fim) return; porMissao(K.missao, pontoCena(K)); }
    function checarCompromissos() {
      const s = S(), c = CA(), hj = dia(), h = hora(); if (s.modo !== 'livre' || document.getElementById('nmChat') || !c.oi) return; if (api.fut && api.fut() && !api.fut().ligou && !dd().modoCarreira) return;
      const E = c.encontro; if (E && !E.feito && (E.dia < hj || (E.dia === hj && h >= E.hora + 1.5))) { c.encontro = null; mudouAgenda(); return bolo(); }
      if (E && !E.feito && E.dia === hj && h > E.hora - 2 && !ehMissao(s.missao)) mostrarMissao(); missoes();
      if (M.ultMsg > performance.now() - 15000 || h < 9 || h >= 21 || (s._msgNpc || 0) > performance.now() - 20000) return;
      if (api.remarcarPorPartida) { for (const K of PER.cenas) { const C = c['convite' + K.v]; if (C && !c['cena' + K.v] && api.remarcarPorPartida(C, K.h - 0.7, K.fim, nome())) { M.ultMsg = performance.now(); mudouAgenda(); gravar(); return; } } if (E && !E.feito && api.remarcarPorPartida(E, E.hora - 0.75, E.hora + 2, nome())) { M.ultMsg = performance.now(); mudouAgenda(); gravar(); return; } }
      for (let q = 0; q < PER.cenas.length; q++) {
        const K = PER.cenas[q], C = c['convite' + K.v]; if (c['cena' + K.v]) continue; if (q && !c['cena' + PER.cenas[q - 1].v]) return; if (val() < K.v) return;
        if (q && !C && hj < (c.ultCena | 0) + 2) return;                 // respiro de dois dias entre uma cena e o convite da outra
        if (C && !(C.dia < hj || (C.dia === hj && h >= K.fim))) return; if (C) somar(-8);
        const n = diaLivre(K.ds, K.h - 0.7, K.fim, ID + K.v, 1), pl = M.pulou; c['convite' + K.v] = { dia: n }; M.ultMsg = performance.now(); s._msgNpc = performance.now(); mudouAgenda(); limparMissao(); gravar();
        const av = pl && api.avisoSemanaComJogo ? ' ' + api.avisoSemanaComJogo(n) : ''; if (C) api.mensagemCelular(nome(), tt(K.deNovo) + av); else api.mensagemCelular(nome(), tt(K.msg[0]), tt(K.msg[1]) + av); return;
      }
      if (PER.mensagens) PER.mensagens(H);
    }
    function bolo() { const c = CA(); c.bolos = (c.bolos | 0) + 1; somar(-20); api.mariposa('lembra', ID); if (c.bolos >= 2) c.fechou = true; limparMissao(); try { if (typeof Espectros !== 'undefined') Espectros.mover('tranquilo', -15, 'deu bolo'); } catch (e) { /* ok */ } M.ultMsg = performance.now(); gravar(); api.mensagemCelular(nome(), tt(c.fechou ? TX.boloFim : PER.bolo)); }

    // ================================================================ AS CENAS (o conteúdo é de cada um)
    // onde o jogador fica quando a cena acaba (K.volta: a ponta do píer, por exemplo, é o lugar de quem pesca)
    function volta(K, J) { try { const P = K && K.volta ? K.volta(H) : null; if (P) { J.x = P.x; J.z = P.z; J.yaw = J.yawAlvo = P.yaw || 0; } } catch (e) { /* fica onde está */ } }
    async function rodarCena(K) {
      if (M.cena) return; const c = CA(), s = S(), J = s.jog, ck = 'cena' + K.v; limparMissao(); comecar(); const n0 = s.dentro; let r = null; void n0;
      try { r = await K.fn(H, atorCena(K.roupa || 'casual'), J, c); } catch (e) { console.error('[' + ID + '] cena ' + K.v + ':', e); try { Dialogo.esconder(); } catch (e2) { /* nada */ } }
      finally {
        try { Dialogo.esconder(); } catch (e) { /* nada */ } await preto(true, 500);
        if (!c[ck]) c[ck] = r || 'feito'; c.ultCena = dia(); tirarExtras(); soltarCena(M.A); some(); soltarJog(); for (const a of s.assentos || []) if (a.ocupado === J || a.ocupado === M.A) a.ocupado = null;
        volta(K, J); chao(J); dd().hora = Math.max(hora(), Math.min(K.fim - 0.05, K.h + (K.dura || 0.9))); mudouAgenda(); gravar(); terminar(); if (K.depois) try { K.depois(H, c); } catch (e) { console.warn(e); } await preto(false, 500);
      }
    }
    // ---- os encontros: três com história (dados), os seguintes sem falas
    async function encontro(E) {
      if (M.cena) return; const c = CA(), D = PER.encontros[E.k] || PER.encontros.role; E.feito = true; c.encontros = (c.encontros | 0) + 1; gravar(); limparMissao(); comecar();
      try { const A = atorCena('encontro'); await preto(true, 500); await D.fn(H, A, S().jog, c); } catch (e) { console.error('[' + ID + '] encontro:', e); try { Dialogo.esconder(); } catch (e2) { /* nada */ } }
      finally { try { Dialogo.esconder(); } catch (e2) { /* nada */ } await preto(true, 400); tirarExtras(); soltarCena(M.A); some(); soltarJog(); for (const a of S().assentos || []) if (a.ocupado === S().jog || a.ocupado === M.A) a.ocupado = null; volta(D, S().jog); chao(S().jog); mudouAgenda(); dd().hora = Math.max(hora(), (E.hora || 18) + 1.3); gravar(); terminar(); await preto(false, 500); }
    }
    // os dois sentados num banco (ou no píer) com a câmera de frente
    async function noBanco(A, J, l0, l1, o) {
      o = o || {}; for (const a of [l0, l1]) if (a.ocupado && a.ocupado !== A && a.ocupado !== J) a.ocupado = null; if (l0.h || l0.lugar || l0.tipo) { sentarA(A, l0); sentarA(J, l1); A.assentoUsado = l0; l0.ocupado = A; l1.ocupado = J; }
      const mx = (l0.x + l1.x) / 2, mz = (l0.z + l1.z) / 2, f = frente({ x: mx, z: mz, yaw: l0.yaw }, o.d || 3.4), ln = Math.hypot(l1.x - l0.x, l1.z - l0.z) || 1, k = o.lado || 0.7; zona(mx, mz, 12);
      { const nt = hora() > 18.4 || hora() < 6; luz(o.luz && nt ? o.luz : 0xffe2b0, nt ? 0.8 : 0.45, 9, f.x, nt ? 3.0 : 2.0, f.z); }   // de dia, só o bastante para o rosto não ficar na sombra
      cam({ px: f.x + (l1.x - l0.x) / ln * k, py: o.h || 1.7, pz: f.z + (l1.z - l0.z) / ln * k, tx: mx, ty: o.ty || 0.75, tz: mz, linhas: 2 });
      if (o.com) o.com(A);
      if (o.chega && Dr()) { l1.ocupado = null; Dr().por(J, l1.x + (l1.x - l0.x) / ln * 3.0 + (f.x - mx) * 0.75, l1.z + (l1.z - l0.z) / ln * 3.0 + (f.z - mz) * 0.75, l1.yaw + Math.PI); await preto(false, 700); await Dr().sentarNo(J, l1); l1.ocupado = J; await esperar(200); } else { await preto(false, 700); await esperar(400); } return { mx, mz };   // chega: o jogador vem andando e senta
    }
    // os dois em pé, frente a frente (ang: para onde A olha), com a câmera de lado
    async function emPe(A, J, x, z, ang, o) {
      o = o || {}; const ux = Math.cos(ang), uz = -Math.sin(ang), d = o.d || 1.2; largar(A); A.x = x - ux * d / 2; A.z = z - uz * d / 2; J.x = x + ux * d / 2; J.z = z + uz * d / 2; J.sentado = false; chao(A); chao(J); A.yaw = A.yawAlvo = yawPara(ux, uz); J.yaw = J.yawAlvo = yawPara(-ux, -uz);
      zona(x, z, o.r || 12); const cl = o.cam || camLado(A, J, o.dist || 3.5, o.h || 1.65, o.ty || 1.05), nt = hora() > 18.2 || hora() < 6; luz(o.luz && nt ? o.luz : 0xffe2b0, nt ? 0.85 : 0.45, 9, (cl.px * 2 + x) / 3, nt ? 3 : 2, (cl.pz * 2 + z) / 3); cam(cl); if (!o.escuro) { await preto(false, 700); await esperar(350); }
    }
    async function despedida(A, c0, u, mudo, dentro) {
      const J = S().jog, c = CA(), ux = u.x, uz = u.z, px = -uz, pz = ux; largar(A); soltarJog();
      A.x = c0.x - ux * 0.5; A.z = c0.z - uz * 0.5; J.x = c0.x + ux * 0.5; J.z = c0.z + uz * 0.5; chao(A); chao(J); J.rota = null;
      A.yaw = A.yawAlvo = yawPara(ux * 0.6 + px, uz * 0.6 + pz); J.yaw = J.yawAlvo = yawPara(-ux * 0.6 + px, -uz * 0.6 + pz);
      cam(camLado(A, J, dentro ? 2.6 : 3.9, 1.7, 1.0)); if (!dentro) { zona(c0.x, c0.z, 13); if (hora() > 18.4) luz(0xffe2b0, 0.7, 8, c0.x + px * 2, 3, c0.z + pz * 2); } await preto(false, 700); await esperar(300);
      const pode = adulto() && (!!c.namorando || val() >= (api.BEIJO_MIN || 60)), r = await Escolha.mostrar(T(TX.despede), [T(TX.abracar), T(TX.beijar), T(TX.toca)]); let beijou = false;
      const de = (d) => { A.x = c0.x - ux * d / 2; A.z = c0.z - uz * d / 2; J.x = c0.x + ux * d / 2; J.z = c0.z + uz * d / 2; A.yaw = A.yawAlvo = yawPara(ux, uz); J.yaw = J.yawAlvo = yawPara(-ux, -uz); };
      const gesto = async (g, d, ms) => { de(d); A.gesto = J.gesto = g; A.t = J.t = 0; await esperar(ms); A.gesto = J.gesto = null; };
      if (r === 0) { if (Dr()) await abraco(A, J, { ms: 2800, coracao: pode }); else await gesto('abraco', api.ABRACO_D, 3000); } else if (r === 1 && pode) { if (Dr()) Dr().plano('dois', A, J, { fixo: true }); api.coracoes(c0.x, 1.8, c0.z); api.mariposa('beijo', ID); await gesto('beijo', api.BEIJO_D || 0.66, 2500); beijou = true; api.relBeijo(ID); } else { if (r === 1) await dizer(TX.calma); await gesto('tocaAqui', 0.9, 1300); }
      de(1.0); if (!mudo) { const Dp = PER.despede; await dizer(c.namorando ? Dp.namoro : beijou ? Dp.beijo : Dp.normal); } Dialogo.esconder(); A.gesto = 'acena'; await esperar(900); A.gesto = null; if (dentro) return;
      const vai = andar(A, [[A.x - ux * 3, A.z - uz * 3], [A.x - ux * 5.5, A.z - uz * 5.5]], 1.4); await esperar(1400); await preto(true, 500); await vai; some();
    }
    async function pedirNamoro(A) {
      if (M.cena) return; const c = CA(), J = S().jog, pr = await api.relPorta(ID, 'namoro'); if (pr === false) { Dialogo.esconder(); return; }
      if (pr === 'velha' && namoraOutra()) { await dizer(TX.namoraOutra); Dialogo.esconder(); return; }
      const P0 = A.assentoUsado ? frente(A.assentoUsado, 1.0) : { x: A.x, z: A.z }, ctx0 = A.ctx; void ctx0; comecar();
      try {
        await preto(true, 500); largar(A); A.tipo = 'cena'; let ang = Math.atan2(-(J.z - P0.z), J.x - P0.x); if (!isFinite(ang) || Math.hypot(J.x - P0.x, J.z - P0.z) < 0.3) ang = 0; const ux = Math.cos(ang), uz = -Math.sin(ang), bd = api.BEIJO_D || 0.66;
        const por = (d) => { A.x = P0.x + ux * (0.55 - d / 2); A.z = P0.z + uz * (0.55 - d / 2); J.x = P0.x + ux * (0.55 + d / 2); J.z = P0.z + uz * (0.55 + d / 2); }; por(1.1); chao(A); chao(J); J.sentado = false; olhar(A, J); olhar(J, A); A.yaw = A.yawAlvo; J.yaw = J.yawAlvo;
        const mx = P0.x + ux * 0.55, mz = P0.z + uz * 0.55; cam(camLado(A, J, 3.3, 1.55, 1.15)); zona(mx, mz, 14); await preto(false, 600); await esperar(300);
        for (const [q, l] of PER.namoro) await fala(q === 'eu' ? 'jog' : ID, tt(l)); Dialogo.esconder();
        if (Dr()) { await abraco(A, J, { ms: 2400, coracao: true }); if (Dr()) Dr().plano('dois', A, J, { fixo: true }); } else { por(api.ABRACO_D); A.gesto = J.gesto = 'abraco'; api.coracoes(mx, 1.75, mz); await esperar(2200); } por(bd); A.gesto = J.gesto = 'beijo'; api.coracoes(mx, 1.85, mz); await esperar(600); api.coracoes(mx, 1.95, mz); await esperar(1900); A.gesto = J.gesto = null; por(1.1);
        await dizer(PER.namoroFim); Dialogo.esconder(); c.namorando = api.relNamoro(ID); api.mariposa('namoro', ID); gravar(); api.aviso(tt(TX.namorando)); setTimeout(() => { if (S()) api.aviso(''); }, 3600);
      } finally { soltarCena(A); some(); A.gesto = null; mudouAgenda(); terminar(); }
    }

    // ================================================================ LÁ DENTRO (a academia e outros lugares em que ele aparece: PER.dentro)
    function entrou(nm, R) {
      const D = PER.dentro && PER.dentro[nm]; if (!D || M.D || !R || !R.entrada || estado().onde !== 'loja:' + nm) return;
      const e0 = R.entrada, fx = Math.cos(e0.yaw || 0), fz = -Math.sin(e0.yaw || 0), col = R.col || [], lim = R.lim || { x0: -99, x1: 99, z0: -99, z1: 99 };
      const livre = (x, z) => x > lim.x0 + 0.5 && x < lim.x1 - 0.5 && z > lim.z0 + 0.5 && z < lim.z1 - 0.5 && !col.some((c) => x > c.x0 - 0.55 && x < c.x1 + 0.55 && z > c.z0 - 0.55 && z < c.z1 + 0.55) && !S().npcs.some((B) => Math.hypot(B.x - x, B.z - z) < 1.1) && !(S().assentos || []).some((a) => Math.hypot(a.x - x, a.z - z) < 0.8);
      let p = null; for (const f of D.dist || [2.6, 3.4, 4.2, 5.2]) { for (const l of [1.9, -1.9, 2.8, -2.8, 3.8, -3.8]) { const x = e0.x + fx * f - fz * l, z = e0.z + fz * f + fx * l; if (livre(x, z)) { p = { x, z }; break; } } if (p) break; } if (!p) return;
      const A = criarNPC(D.roupa); A.x = p.x; A.z = p.z; A.y = 0; A.yaw = A.yawAlvo = yawPara(e0.x - p.x, e0.z - p.z); A.tipo = 'cena'; A.vel = PER.vel; M.D = A; A.ctxD = D.ctx; registrarFala(A); if (D.faz) D.faz(A, H);
    }
    function alvosDentro(v) { const A = M.D; if (!A || A.fala || M.cena) return; v.push({ x: A.x, z: A.z, r: 2.1, txt: tt(PER.falar || TX.falar), fn: () => conversar(A.ctxD || 'anda', A), y: 2.7, pri: true }); }
    function saiu() { if (M.D) { try { largar(M.D); api.descartarPessoa(M.D); } catch (e) { /* nada */ } M.D = null; } }
    function limpar() { limparProps(); if (M.A) { try { largar(M.A); } catch (e) { /* nada */ } M.A = null; } M.D = null; }
    for (const Q of [PER].filter(Boolean)) if (Q.preparar) Q.preparar(api);

    const H = { limparLuz: () => { for (const l of M.luzes) if (l.parent) l.parent.remove(l); M.luzes = []; }, api, M, S, PER, ID, T, tt, X, TX, CA, dd, dia, ds, dsDe, hora, val, somar, fem, nome, adulto, cam, camLado, zona, prop, luz, limparProps, sentarEm, sentarA, naPonta, noCorpo, dar, soltar, extra, registrarExtra, tirarExtras, olhar, placa, escolha, dizer, eu, fala, esperar, preto, andar, chao, G, malha, grupoDe, yawPara, frente, lugar, portaC, PORTA, bancoPerto, assentosRua, noBanco, emPe, despedida, Dr, abraco, aperto, confete, criarNPC, largar, some, estado, moraComigo, presenteado, noTrabalho, grupoCidade, colCidade, gravar, mudouAgenda, zerarRotas, pk, conviteDe, rodarCena, segLivre };
    return { tick, alvos, alvosDentro, entrou, saiu, limpar, estado, estadoAgora, noTrabalho, conversar, papo, piada, reacao, ondeDaCena: (v) => { const K = PER.cenas.find((q) => q.v === v); return K ? pontoCena(K) : null; }, CA, ap: () => PER.ap(H), criarNPC, H, PER, nome, val, rodarCena, encontro, pedirNamoro, agendaDoDia, rotaEntre, _M: M, _api: api, tt };
  }
  void DOS_DIAS;
  window.FutebolJS.registrarFase({ id: 'npcMotor', nome: 'Motor dos moradores', nucleoMinimo: '8.2.2', iniciar: async () => {}, criar, TX });
})();
