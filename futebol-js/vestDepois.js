/* =====================================================================
   FUTEBOL JS · vestDepois.js · (8.4.2, pedido do Herick) O VESTIÁRIO DEPOIS DO JOGO: A CAMISA NOVA E A FAIXA DE CAPITÃO
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'vestDepois' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa:
     serieb.js (cenaTecnico), depois da tela do pós-jogo.
   - O PEDIDO: "essa cena da camisa poderia acontecer no vestiário, dele decidindo após o jogo, já que ela acontece depois do jogo". Antes era
     na beira do campo, de dia, com o placar e o relógio do jogo na tela.
   - A CENA (rodar): a sala do vestiario.js com o time no banco, cansado ou feliz conforme o resultado; o técnico (o mesmo da beira do campo)
     fala com o grupo, chama o jogador, o roupeiro traz a camisa (ou o técnico tira a faixa do bolso), a resposta do jogador (3 opções) e
     o grupo reage. No fim ele veste: o número novo nas costas, ou a faixa no braço.
   - op = { tipo: 'numero' | 'capitao', num, res: 'v' | 'e' | 'd', escudo, nome, femT, voz, aoVestir() }. Devolve { op } (a resposta: 0 grato,
     1 do grupo, 2 convencido). Quem aplica o efeito é o serieb.js. aoVestir() roda na hora da troca (o número e a faixa entram no save).
   - PULAR vai até a resposta e, depois dela, até o fim. Erro no meio: o serieb.js grava o número do mesmo jeito.
   - (8.18.0) conversa(o): a mesma sala com quem jogou, para as conversas dos espectros (espectrosCenas.js).
   - DESEMPENHO: a sala e os bonecos são os do vestiario.js (7 malhas e até 12 bonecos), descartados no fim.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const t = (k, ...a) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };
  const PI = Math.PI, suave = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const TX = {
    v: X('Que vitória, hein? Curtam. Mas antes do banho, me escutem aqui.', 'What a win, huh? Enjoy it. But before the showers, listen up.', 'Qué victoria, ¿eh? Disfrútenla. Pero antes de la ducha, escúchenme.', 'Che vittoria, eh? Godetevela. Ma prima della doccia, ascoltatemi.', 'Quelle victoire, hein ? Profitez-en. Mais avant la douche, écoutez-moi.'),
    e: X('Um ponto é um ponto. Cabeça erguida, que hoje ainda tem notícia boa.', 'A point is a point. Heads up, there’s still good news today.', 'Un punto es un punto. Cabeza arriba, que hoy todavía hay una buena noticia.', 'Un punto è un punto. Testa alta, che oggi c’è ancora una bella notizia.', 'Un point, c’est un point. La tête haute, il reste une bonne nouvelle.'),
    d: X('Hoje doeu, eu sei. O jogo a gente conversa amanhã. Agora eu quero falar de outra coisa.', 'Today hurt, I know. We’ll talk about the game tomorrow. Right now I want to talk about something else.', 'Hoy dolió, lo sé. Del partido hablamos mañana. Ahora quiero hablar de otra cosa.', 'Oggi ha fatto male, lo so. Della partita parliamo domani. Adesso voglio parlare d’altro.', 'Aujourd’hui, ça fait mal, je sais. On parlera du match demain. Là, je veux parler d’autre chose.'),
    vem: X('{0}, vem cá um minuto.', '{0}, come here a minute.', '{0}, ven aquí un minuto.', '{0}, vieni qui un attimo.', '{0}, viens ici une minute.'),
    n1: X('Você conquistou o seu espaço aqui. O grupo confia em você, e eu também.', 'You’ve earned your place here. The group trusts you, and so do I.', 'Te ganaste tu lugar aquí. El grupo confía en ti, y yo también.', 'Ti sei conquistato il tuo posto qui. Il gruppo si fida di te, e anch’io.|Ti sei conquistata il tuo posto qui. Il gruppo si fida di te, e anch’io.', 'Tu as gagné ta place ici. Le groupe te fait confiance, et moi aussi.'),
    roup: X('Roupeiro', 'Kit man', 'Utilero', 'Magazziniere', 'Intendant'),
    n2: X('Tá aqui, professor. Estampei hoje cedo, antes de todo mundo chegar.', 'Here it is, coach. I printed it this morning, before anyone got here.', 'Aquí está, profe. La estampé hoy temprano, antes de que llegaran todos.', 'Eccola, mister. L’ho stampata stamattina, prima che arrivassero tutti.', 'La voilà, coach. Je l’ai floquée ce matin, avant que tout le monde arrive.'),
    n2f: X('Tá aqui, professora. Estampei hoje cedo, antes de todo mundo chegar.', 'Here it is, coach. I printed it early today, before anyone got here.', 'Aquí está, profe. La estampé hoy bien temprano, antes de que llegaran todos.', 'Eccola, mister. L’ho stampata stamattina presto, prima che arrivassero tutti.', 'La voilà, coach. Je l’ai floquée tôt ce matin, avant que tout le monde arrive.'),
    n3: X('A partir de agora, a camisa {0} é sua.', 'From now on, the number {0} shirt is yours.', 'A partir de ahora, la camiseta {0} es tuya.', 'Da adesso la maglia {0} è tua.', 'À partir de maintenant, le maillot {0} est à toi.'),
    nq: X('A camisa {0}', 'The number {0} shirt', 'La camiseta {0}', 'La maglia {0}', 'Le maillot {0}'),
    nA: X('O número que eu sempre quis. Obrigado.|O número que eu sempre quis. Obrigada.', 'The number I always wanted. Thank you.', 'El número que siempre quise. Gracias.', 'Il numero che ho sempre voluto. Grazie.', 'Le numéro que j’ai toujours voulu. Merci.'),
    nB: X('Essa camisa é do grupo todo. Eu só vou vestir.', 'This shirt belongs to the whole group. I’m just going to wear it.', 'Esta camiseta es de todo el grupo. Yo solo me la voy a poner.', 'Questa maglia è di tutto il gruppo. Io la indosso e basta.', 'Ce maillot est à tout le groupe. Moi, je vais juste le porter.'),
    nC: X('Já estava na hora, né?', 'About time, right?', 'Ya era hora, ¿no?', 'Era ora, no?', 'Il était temps, non ?'),
    nRA: X('Então faz ela pesar para o adversário.', 'Then make it weigh on the opposition.', 'Entonces haz que le pese al rival.', 'Allora falla pesare agli avversari.', 'Alors fais-la peser sur l’adversaire.'),
    nRB: X('Ouviram? É por isso que ela é sua.', 'Hear that? That’s why it’s yours.', '¿Oyeron? Por eso es tuya.', 'Avete sentito? Ecco perché è tua.', 'Vous avez entendu ? Voilà pourquoi il est à toi.'),
    nRC: X('Estava. Mas quem diz a hora aqui sou eu.', 'It was. But I’m the one who says when.', 'Sí. Pero aquí la hora la digo yo.', 'Era ora, sì. Ma qui l’ora la dico io.', 'Oui. Mais ici, c’est moi qui dis l’heure.'),
    c1: X('Já é uma temporada inteira com a gente, e ninguém aqui tem a confiança do grupo como você.', 'It’s been a whole season with us, and nobody here has the group’s trust like you do.', 'Ya es una temporada entera con nosotros, y nadie aquí tiene la confianza del grupo como tú.', 'È già una stagione intera con noi, e nessuno qui ha la fiducia del gruppo come te.', 'Ça fait déjà une saison entière avec nous, et personne ici n’a la confiance du groupe comme toi.'),
    c2: X('Quero você como capitão. A faixa é sua.|Quero você como capitã. A faixa é sua.', 'I want you as captain. The armband is yours.', 'Te quiero como capitán. El brazalete es tuyo.|Te quiero como capitana. El brazalete es tuyo.', 'Voglio te come capitano. La fascia è tua.', 'Je te veux comme capitaine. Le brassard est à toi.'),
    cq: X('A faixa de capitão', 'The captain’s armband', 'El brazalete de capitán', 'La fascia da capitano', 'Le brassard de capitaine'),
    cA: X('Pode deixar. Vou honrar essa faixa todo dia.', 'Count on me. I’ll honor this armband every day.', 'Cuenta conmigo. Voy a honrar este brazalete todos los días.', 'Contaci. Onorerò questa fascia ogni giorno.', 'Compte sur moi. Je ferai honneur à ce brassard tous les jours.'),
    cB: X('Eu topo, se todo mundo aqui for capitão junto comigo.', 'I’m in, if everyone here is captain along with me.', 'Acepto, si todos aquí son capitanes conmigo.', 'Ci sto, se qui siamo tutti capitani insieme.', 'J’accepte, si tout le monde ici est capitaine avec moi.'),
    cC: X('Finalmente. Agora vocês vão ter que me escutar.', 'Finally. Now you’ll all have to listen to me.', 'Por fin. Ahora van a tener que escucharme.', 'Finalmente. Adesso dovrete ascoltarmi.', 'Enfin. Maintenant, vous allez devoir m’écouter.'),
    cRA: X('Todo dia mesmo. Inclusive na segunda-feira às sete.', 'Every day, really. Including Mondays at seven.', 'Todos los días, de verdad. También los lunes a las siete.', 'Ogni giorno davvero. Anche il lunedì alle sette.', 'Tous les jours, vraiment. Même le lundi à sept heures.'),
    cRB: X('Viram? Já está falando como capitão.|Viram? Já está falando como capitã.', 'See? Already talking like a captain.', '¿Vieron? Ya habla como capitán.|¿Vieron? Ya habla como capitana.', 'Visto? Parla già da capitano.', 'Vous voyez ? Ça parle déjà comme un capitaine.'),
    cRC: X('Capitão escuta primeiro e fala depois. Aprende isso rápido.|Capitã escuta primeiro e fala depois. Aprende isso rápido.', 'A captain listens first and talks later. Learn that fast.', 'Un capitán escucha primero y habla después. Apréndelo rápido.|Una capitana escucha primero y habla después. Apréndelo rápido.', 'Un capitano prima ascolta e poi parla. Imparalo in fretta.', 'Un capitaine écoute d’abord et parle après. Apprends-le vite.'),
    c3: X('E tem mais: se você enxergar uma mudança de tática durante o jogo, me fala. Eu escuto o meu capitão.|E tem mais: se você enxergar uma mudança de tática durante o jogo, me fala. Eu escuto a minha capitã.', 'One more thing: if you see a tactical change during the game, tell me. I listen to my captain.', 'Y algo más: si ves un cambio de táctica durante el partido, dímelo. Yo escucho a mi capitán.|Y algo más: si ves un cambio de táctica durante el partido, dímelo. Yo escucho a mi capitana.', 'E un’altra cosa: se vedi un cambio di tattica durante la partita, dimmelo. Io ascolto il mio capitano.', 'Autre chose : si tu vois un changement tactique pendant le match, dis-le-moi. J’écoute mon capitaine.'),
    colN: [X('Agora ficou pesada, hein? Paga o lanche de estreia!', 'Heavy now, isn’t it? The debut snacks are on you!', 'Ahora pesa, ¿eh? ¡Te toca pagar la merienda del estreno!', 'Adesso pesa, eh? Paghi tu la merenda del debutto!', 'Il pèse lourd maintenant, hein ? C’est toi qui paies le goûter !'), X('Combinou com você. Agora vai lá e gasta esse número.', 'It suits you. Now go wear that number out.', 'Te queda bien. Ahora ve y gástalo.', 'Ti sta bene. Adesso vai e consumalo, quel numero.', 'Il te va bien. Maintenant, va l’user, ce numéro.')],
    colC: [X('Já era nosso capitão sem a faixa. Agora é oficial!|Já era nossa capitã sem a faixa. Agora é oficial!', 'You were already our captain without it. Now it’s official!', 'Ya eras nuestro capitán sin el brazalete. ¡Ahora es oficial!|Ya eras nuestra capitana sin el brazalete. ¡Ahora es oficial!', 'Eri già il nostro capitano senza fascia. Adesso è ufficiale!', 'Tu étais déjà notre capitaine sans le brassard. Maintenant, c’est officiel !'), X('Se o juiz reclamar, agora quem vai lá é você!', 'If the ref complains, now you’re the one who goes over!', '¡Si el árbitro se queja, ahora vas tú!', 'Se l’arbitro si lamenta, adesso ci vai tu!', 'Si l’arbitre râle, maintenant c’est toi qui y vas !')],
  };

  // a camisa nas mãos do técnico, de costas para a câmera: o nome e o número (as cores do uniforme)
  function camisa(U, num, nome) {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; const g = cv.getContext('2d');
    const c = new THREE.Color(U.camisa), claro = c.r * 0.3 + c.g * 0.59 + c.b * 0.11 > 0.55;
    g.fillStyle = U.camisa; g.fillRect(14, 6, 36, 56); g.fillRect(2, 9, 60, 17);
    g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(14, 26, 2, 36); g.fillRect(48, 26, 2, 36); g.fillRect(14, 58, 36, 4);
    g.fillStyle = U.gola || U.listra; g.fillRect(25, 5, 14, 4); g.fillRect(2, 23, 12, 3); g.fillRect(50, 23, 12, 3);
    g.fillStyle = claro ? '#14181f' : '#ffffff'; g.textAlign = 'center'; const n = String(nome || '').toUpperCase().slice(0, 12); let f = 8; do { g.font = 'bold ' + f + 'px Arial'; f -= 0.5; } while (g.measureText(n).width > 32 && f > 4);
    g.fillText(n, 32, 17); g.font = 'bold 30px Arial'; g.fillText(String(num), 32, 46);
    const tx = new THREE.CanvasTexture(cv); tx.magFilter = tx.minFilter = THREE.NearestFilter;
    return new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.74), new THREE.MeshLambertMaterial({ map: tx, alphaTest: 0.5, side: THREE.DoubleSide }));
  }
  function faixa() { const L = new Lote(); L.caixa(0.2, 0.09, 0.05, 0xf2c230, 0, 0, 0); L.caixa(0.07, 0.05, 0.055, 0x1a1a1a, 0, 0, 0); return L.malha(MAT_CORES); }
  function tela() {
    const R = document.getElementById('raizJogo') || document.body, p = document.createElement('div'); p.style.cssText = 'position:absolute;inset:0;z-index:13;background:#000;opacity:0;pointer-events:none;transition:opacity .28s linear'; R.appendChild(p);
    return { preto: async (on) => { p.style.opacity = on ? '1' : '0'; await Cena.esperar(300); }, fim: () => p.remove() };
  }

  async function rodar(o) {
    const VS = await Fases.carregar('vestiario'), num = o.tipo === 'numero', UI = tela(), R = { op: 0 };
    let S = null, vivo = true, cam = null, prop = null, solto = null, vestiu = false; const t0 = performance.now(), agora = () => (performance.now() - t0) / 1000, esp = (ms) => Cena.esperar(ms);
    const plano = (px, py, pz, tx, ty, tz, ix, iz) => { cam = { px, py, pz, tx, ty, tz, ix: ix == null ? 0.25 : ix, iz: iz || 0, t0: performance.now() }; };
    const corpo = document.body, cine0 = corpo.classList.contains('cine'); setLetterbox(true); corpo.classList.add('vestDepois'); css(); Cena.entrar();
    try {
      S = VS.palco({ Y: -40, escudo: o.escudo || '', antes: true }); scene.add(S.g);
      const n = S.jogs.length, triste = o.res === 'd', pos = VS.embaralha(o.res === 'v' ? ['palmasS', 'bebeS', 'falaS', 'joelhos', 'exausto', 'palmasS', 'bebeS'] : triste ? ['foco', 'maosRosto', 'exausto', 'joelhos', 'bebeS', 'foco', 'exausto'] : ['joelhos', 'bebeS', 'exausto', 'falaS', 'foco', 'bebeS', 'joelhos']);
      let E = S.sentado(0, 4).faz(-1, 'joelhos'); const grupo = [E], T = S.tecnico(0.2, 3.2, -PI / 2), C = [];
      [1, 2, 3, 5, 6, 7, 10].forEach((l, k) => { if (k + 1 >= n) return; const a = S.sentado(k + 1, l); a.sentado = true; a.base = pos[k % pos.length]; VS.rotina(a, a.base); if (a.r > 0.45) VS.toalha(a, [0xf4f4f0, 0x9fd0ea, 0xf0e2b8][k % 3]); grupo.push(a); C.push(a); });
      const falante = C[1] || C[0], J2 = n > 9 ? S.jogador(9, 3.6, -1.7, PI).faz(-1, triste ? 'baixa' : 'cruzados') : null; if (J2) C.push(J2);
      const Q = num ? S.equipe(2, -4.9, 2.4, -0.3).faz(-1, 'segura') : null, Aux = S.equipe(0, 4.6, 0.4, PI - 0.3).faz(-1, 'prancheta');
      const U = S.U, nomeC = (o.nomeCamisa || o.nome || ''), olham = (q) => { for (const a of S.atores) if (a !== q) a.olho = q; };
      if (num) { prop = camisa(U, o.num, nomeC); S.g.add(prop); solto = (q) => { const c = Math.cos(q.ang), s = Math.sin(q.ang); prop.position.set(q.x + c * 0.44, 0.84 + (q === T ? 0.1 : 0), q.z + s * 0.44); prop.rotation.set(-0.06, q === Q ? 0.5 : 0.12, 0); }; }
      let dono = Q;
      scene.updateMatrixWorld();
      GANCHO_RENDER = () => { if (!vivo) return; S.quadro(agora()); if (prop && dono) { solto(dono); prop.visible = true; } else if (prop) prop.visible = false; const k = suave((performance.now() - cam.t0) / 7000); S.cam(cam.px + cam.ix * k, cam.py, cam.pz + cam.iz * k, cam.tx, cam.ty, cam.tz); };
      const diz = async (a, txt, voz) => { if (Cena.pulando) return; olham(a); await Dialogo.mostrar([txt], { nome: a.nome, voz }); }, vT = o.femT ? 0 : 1;
      E.nome = o.nome; if (Q) Q.nome = t(TX.roup);
      // 1. a sala inteira e o técnico entrando pela porta do corredor
      plano(4.9, 2.25, 3.4, -0.4, 0.85, -1.6, -0.5); const cT = T.anda(agora() + 0.5, [[-0.6, -0.55]], 1.35, -PI / 2, 'cintura');
      await UI.preto(false); await o.abrir(); olham(T); await esp(Math.max(400, (cT - agora()) * 1000));
      // 2. o recado para o grupo
      T.faz(agora(), 'fala'); plano(1.5, 1.5, -2.35, -0.6, 1.22, -0.55, -0.22); await diz(T, t(o.res === 'v' ? TX.v : triste ? TX.d : TX.e), vT);
      // 3. ele levanta e vem
      plano(2.3, 1.7, 2.35, -0.15, 0.98, -1.4, -0.3); T.faz(agora(), 'chama'); await diz(T, t(TX.vem, o.nome), vT); Dialogo.esconder();
      E.sentado = false; const cE = E.anda(agora(), [[0.75, -1.5], [0.62, -0.55]], 1.25, PI, 'cintura'); T.faz(agora() + 0.3, 'cintura', 0); await esp(Math.max(300, (cE - agora()) * 1000 + 250));
      const doisA = 0.42, doisT = () => { T.olho = null; E.olho = null; T.faz(agora(), 'fala', doisA); E.faz(agora(), 'cintura', PI - doisA); };   // os dois abertos para a câmera
      doisT(); plano(0.05, 1.55, 2.15, 0.0, 1.16, -0.55, 0.3);
      if (num) {
        await diz(T, t(TX.n1), vT); Dialogo.esconder();
        const cQ = Q.anda(agora(), [[-1.75, 0.35]], 1.3, -0.65, 'segura'); plano(-0.2, 1.7, 3.0, -0.95, 1.0, -0.2, 0.2); olham(Q); await esp(Math.max(300, (cQ - agora()) * 1000 + 150));
        await diz(Q, t(o.femT ? TX.n2f : TX.n2), 3); Dialogo.esconder();
        T.faz(agora(), 'segura', 0.3); await esp(320); dono = T; Q.faz(agora(), 'palmas'); await esp(200);
        plano(0.05, 1.5, 2.3, -0.02, 0.92, -0.5, 0.06, -0.12); await diz(T, t(TX.n3, o.num), vT);
      } else {
        await diz(T, t(TX.c1), vT); Dialogo.esconder(); prop = faixa(); S.g.add(prop); solto = (q) => { const c = Math.cos(q.ang), s = Math.sin(q.ang); prop.position.set(q.x + c * 0.46 - s * 0.05, 1.06, q.z + s * 0.46 + c * 0.05); prop.rotation.set(0, -q.ang, 0); }; dono = T; T.faz(agora(), 'segura', 0.42);
        plano(0.05, 1.52, 2.2, -0.02, 0.98, -0.5, 0.06, -0.1); await diz(T, t(TX.c2), vT);
      }
      Dialogo.esconder(); plano(-0.1, 1.56, 2.2, 0.32, 0.98, -0.55, 0.1); E.faz(agora(), 'cintura');
      // 4. a resposta dele (o Pular para aqui)
      R.op = await Escolha.mostrar(num ? t(TX.nq, o.num) : t(TX.cq), [t(num ? TX.nA : TX.cA), t(num ? TX.nB : TX.cB), t(num ? TX.nC : TX.cC)]); if (!(R.op >= 0 && R.op <= 2)) R.op = 0;
      E.faz(agora(), R.op === 0 ? 'peito' : 'fala'); await diz(E, t(num ? [TX.nA, TX.nB, TX.nC][R.op] : [TX.cA, TX.cB, TX.cC][R.op]), o.voz);
      plano(0.15, 1.56, 2.2, -0.28, 0.98, -0.55, -0.1); T.faz(agora(), num || R.op !== 2 ? 'segura' : 'cruzados', doisA); if (!num) dono = R.op === 2 ? null : dono; await diz(T, t(num ? [TX.nRA, TX.nRB, TX.nRC][R.op] : [TX.cRA, TX.cRB, TX.cRC][R.op]), vT);   // (9.5.0) enquanto a camisa (ou a faixa) está com ele, as mãos ficam nela: antes ele gesticulava e a camisa parava no ar
      if (!num) await diz(T, t(TX.c3), vT);
      Dialogo.esconder();
      // 5. ele veste, com o grupo em volta
      await UI.preto(true); dono = null; o.aoVestir(); vestiu = true;
      const P = PARTIDA, d = Object.assign({ pele: '#946042', cabelo: '#1C140F' }, P.usuario.aparencia || {}, { capitao: num ? !!P.usuario.capitao : true, nomeCamisa: nomeC }), m = bonecoDoBanco(P, 0, d, S.jogs[0].role, num ? o.num : S.jogs[0].num, true, true);
      E.m.raiz.visible = false; const velho = E.m; if (m.etiqueta) m.etiqueta.visible = false; ATLETAS.delete(m); if (m.raiz.parent) m.raiz.parent.remove(m.raiz); S.g.add(m.raiz); (S.soltos = S.soltos || []).push(m);
      const N = VS.ator(m, 0.1, -0.35, num ? -PI / 2 : PI / 2 + 0.75, null); N.nome = o.nome; N.grupo = S.atores; N.faz(-1, num ? 'cintura' : 'cruzados'); S.atores[S.atores.indexOf(E)] = N; velho.raiz.visible = false; E = N;
      const bom = R.op !== 2, volta = [[-1.7, -1.35, 0.7], [1.75, -1.5, PI - 0.7], [-0.75, -2.35, 1.2], [0.95, -2.5, PI - 1.2], [-2.3, -0.1, 0.05], [2.4, -0.2, PI]]; T.faz(agora(), 'parado'); T.anda(agora() + 0.01, [[-1.55, 0.35]], 6, -0.45, 'palmas');
      C.slice(0, 6).forEach((a, i) => { const q = volta[i]; a.sentado = false; a.anda(agora() + 0.01, [[q[0], q[1]]], 9, q[2], bom ? (i % 3 === 2 ? 'grito' : 'palmas') : 'palmas'); a.olho = N; }); if (Q) { Q.anda(agora() + 0.01, [[-3.0, 1.2]], 6, -0.4, 'palmas'); Q.olho = N; } Aux.faz(agora(), 'palmas'); Aux.olho = N;
      if (num) plano(0.5, 1.5, 2.55, 0.06, 0.98, -0.35, -0.3); else plano(1.05, 1.42, 1.35, 0.12, 1.16, -0.35, 0.2);   // as costas com o número · o braço esquerdo com a faixa
      await esp(500); await UI.preto(false); await esp(1500);
      if (bom && !Cena.pulando) { const f = falante, k = num ? TX.colN : TX.colC; plano(f.x * 0.55, 1.6, f.z + 1.8, f.x, 1.06, f.z, 0.05); f.faz(agora(), 'fala'); await diz(f, t(k[Math.floor(Math.random() * k.length)]), 2); Dialogo.esconder(); }
      if (num) { N.faz(agora(), 'cintura', PI / 2); await esp(350); }
      N.olho = null; N.faz(agora() + 0.05, bom ? 'grito' : 'cruzados'); for (const a of C) a.faz(agora() + a.r * 0.4, bom && !triste ? 'vibra' : 'palmas'); plano(0.2, 1.7, 3.7, 0.0, 1.05, -0.7, 0, -0.5); await esp(2100);
    } finally {
      if (!vestiu) { try { o.aoVestir(); } catch (e) { /* o serieb.js grava */ } }
      try { Dialogo.esconder(); } catch (e) { /* nada */ }
      await UI.preto(true); await o.fechar(); vivo = false; GANCHO_RENDER = null; corpo.classList.remove('vestDepois');
      if (prop) { if (prop.parent) prop.parent.remove(prop); if (prop.geometry) prop.geometry.dispose(); if (prop.material && prop.material !== MAT_CORES) { if (prop.material.map) prop.material.map.dispose(); prop.material.dispose(); } }
      if (S) { for (const m of S.soltos || []) try { descartarBoneco(m.raiz); if (m.raiz.parent) m.raiz.parent.remove(m.raiz); } catch (e) { /* já foi */ } S.fechar(); }
      Cena.sair(); if (!cine0) setLetterbox(false); UI.fim();
    }
    return R;
  }
  // (8.18.0, pedido do Herick: "usando cenários reais, disparadas em situações reais") UMA CONVERSA NESTA MESMA SALA, com quem jogou: os espectros (espectrosCenas.js, pelo serieb.js: esp.vest).
  //   o = { falas: [[t = o técnico | c = um colega que estava em campo | e = ele, texto, pose]], ops: [a pergunta, opção 1, opção 2], fim: [as falas da 1, as da 2], colega: o nome de um colega
  //   de uma conversa anterior (ou null), antes: true = antes do jogo, res: 'v' | 'e' | 'd', aoFim(R): roda com a sala ainda na tela, escudo, nome, voz, femT, abrir, fechar }.
  //   Devolve { op, colega } ou { semColega: true } (o colega da outra conversa não jogou hoje: fica para outro jogo).
  async function conversa(o) {
    const VS = await Fases.carregar('vestiario'), UI = tela(), R = { op: null, colega: null }; let S = null, vivo = true, cam = null; const t0 = performance.now(), agora = () => (performance.now() - t0) / 1000, esp = (ms) => Cena.esperar(ms);
    const plano = (px, py, pz, tx, ty, tz, ix, iz) => { cam = { px, py, pz, tx, ty, tz, ix: ix == null ? 0.2 : ix, iz: iz || 0, t0: performance.now() }; }, corpo = document.body, cine0 = corpo.classList.contains('cine'); setLetterbox(true); corpo.classList.add('vestDepois'); css(); Cena.entrar();
    try {
      S = VS.palco({ Y: -40, escudo: o.escudo || '', antes: true }); const n = S.jogs.length, todas = o.falas.concat(...(o.fim || [])), temC = todas.some((l) => l[0] === 'c'); let ic = o.colega ? S.jogs.findIndex((j) => !j.voce && j.nome === o.colega) : -1; if (temC && o.colega && ic < 1) { R.semColega = true; return R; }
      if (ic < 1) { const L = S.jogs.map((j, i) => i).filter((i) => i > 0 && !S.jogs[i].gk); ic = L[Math.floor(Math.random() * Math.min(6, L.length))] || 1; } R.colega = temC ? S.jogs[ic].nome : null; scene.add(S.g);
      const triste = o.res === 'd', outros = S.jogs.map((j, i) => i).filter((i) => i > 0 && i !== ic), pos = VS.embaralha(o.antes ? ['joelhos', 'chuteira', 'meiao', 'foco', 'bebeS', 'musica'] : o.res === 'v' ? ['palmasS', 'bebeS', 'falaS', 'joelhos', 'exausto', 'bebeS'] : triste ? ['foco', 'maosRosto', 'exausto', 'joelhos', 'bebeS', 'exausto'] : ['joelhos', 'bebeS', 'exausto', 'falaS', 'foco', 'bebeS']);
      [1, 2, 5, 6, 7, 10].forEach((l, k) => { if (k >= outros.length || n < 4) return; const a = S.sentado(outros[k], l); a.sentado = true; a.base = pos[k % pos.length]; VS.rotina(a, a.base); if (!o.antes && a.r > 0.5) VS.toalha(a, [0xf4f4f0, 0x9fd0ea, 0xf0e2b8][k % 3]); });
      // quem abre a conversa vem até ele; o outro fica do lado, um passo atrás, sem tapar ninguém
      const abre = (todas.find((l) => l[0] !== 'e') || ['t'])[0], doisA = 0.66, E = S.jogador(0, 0.62, -0.55, PI - doisA).faz(-1, 'cintura'); E.nome = o.nome;
      const T = S.tecnico(abre === 't' ? -2.6 : 4.3, abre === 't' ? 1.5 : -0.7, abre === 't' ? -0.4 : PI).faz(-1, abre === 't' ? 'parado' : 'cruzados'), C = temC ? S.jogador(ic, abre === 'c' ? -2.6 : -1.95, abre === 'c' ? 1.5 : -0.8, abre === 'c' ? -0.4 : 0.35).faz(-1, abre === 'c' ? 'parado' : 'cruzados') : null, A = abre === 't' ? T : C, B = abre === 't' ? C : T, temB = todas.some((l) => l[0] !== 'e' && l[0] !== abre), quem = { t: T, c: C, e: E };
      if (!temB && B && B !== T) B.m.raiz.visible = false; if (abre === 'c' && temB) { T.x = -1.95; T.z = -0.8; T.faz(-1, 'cruzados', 0.35); T.atos[T.atos.length - 1].x = T.x; T.atos[T.atos.length - 1].z = T.z; }
      const olham = (q) => { for (const a of S.atores) if (a !== q) a.olho = (a === E && q === A) || (a === A && q === E) ? null : q; q.olho = null; }, vT = o.femT ? 0 : 1, vC = 2 + (ic % 3), voz = { t: vT, c: vC, e: o.voz }; let sent = false;
      const dupla = () => plano(temB ? -0.35 : 0.05, 1.58, temB ? 2.75 : 2.35, temB ? -0.55 : 0.0, 1.04, -0.6, 0.2), perto = (q) => { if (q === E) plano(-0.45, 1.6, 1.62, 0.42, 1.12, -0.55, 0.06); else if (q === A) plano(0.42, 1.6, 1.62, -0.42, 1.12, -0.55, -0.06); else plano(0.05, 1.64, 2.75, -0.7, 1.08, -0.62, -0.05); };   // a câmera fica do lado para onde quem fala está virado: o rosto aparece
      scene.updateMatrixWorld(); GANCHO_RENDER = () => { if (!vivo) return; S.quadro(agora()); const k = suave((performance.now() - cam.t0) / 7000); S.cam(cam.px + cam.ix * k, cam.py, cam.pz + cam.iz * k, cam.tx, cam.ty, cam.tz); };
      plano(4.6, 2.15, 3.3, -0.3, 0.9, -1.3, -0.5); const cA = A.anda(agora() + 0.5, [[-0.6, -0.55]], 1.35, doisA, 'cintura'); if (o.aoInicio) o.aoInicio(); await UI.preto(false); await o.abrir(); olham(A); await esp(Math.max(500, (cA - agora()) * 1000 + 150));
      const falas = async (L) => { for (const [q, txt, pose] of L || []) { if (Cena.pulando) return; const a = quem[q]; if (!a) continue; olham(a); a.faz(agora(), pose || 'fala', a === E ? PI - doisA : a === A ? doisA : undefined); if (sent) perto(a); else { dupla(); sent = true; } await Dialogo.mostrar([txt], { nome: a.nome, voz: voz[q] }); } };
      await falas(o.falas);
      if (o.ops) { Dialogo.esconder(); dupla(); E.faz(agora(), 'cintura', PI - doisA); R.op = await Escolha.mostrar(o.ops[0], o.ops.slice(1)); if (!(R.op >= 0 && R.op < o.ops.length - 1)) R.op = 1; await falas([['e', o.ops[R.op + 1], R.op ? 'cruzados' : 'peito']]); await falas((o.fim || [])[R.op]); }
      Dialogo.esconder(); dupla(); if (o.aoFim) await o.aoFim(R); else await esp(700);
    } finally {
      try { Dialogo.esconder(); } catch (e) { /* nada */ } await UI.preto(true); await o.fechar(); vivo = false; GANCHO_RENDER = null; corpo.classList.remove('vestDepois'); if (S) S.fechar(); Cena.sair(); if (!cine0) setLetterbox(false); UI.fim();
    }
    return R;
  }
  function css() { if (document.getElementById('vestDepoisCss')) return; const s = document.createElement('style'); s.id = 'vestDepoisCss'; s.textContent = 'body.vestDepois #hud,body.vestDepois #touch{visibility:hidden!important}'; document.head.appendChild(s); }   // o placar, o relógio e o direcional do jogo não aparecem: o jogo já acabou
  window.FutebolJS.registrarFase({ id: 'vestDepois', nome: 'O vestiário depois do jogo', nucleoMinimo: '8.1.4', iniciar: async () => {}, rodar, conversa, _tx: TX });
})();
