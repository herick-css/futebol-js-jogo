/* =====================================================================
   FUTEBOL JS · posicaoTime.js · (8.1.4, pedido do Herick) A POSIÇÃO DO JOGADOR NA FORMAÇÃO DO CLUBE
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'posicaoTime' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa:
       clubeMetro.js .. o botão TIME do menu do clube (cidade grande): desenhar()
       fase2.js ....... a tela Carreira do computador, aba Profissional (Série B, na cidadezinha): janela()
       carreira.js .... o botão Time do mapa da cidadezinha (modo carreira na Série B): janela()
       serieb.js ...... a resposta do técnico no dia seguinte (decidir) e os nomes das vagas
       intervalo.js ... os nomes das vagas, quando o técnico muda o jogador de lugar no intervalo
   - O PEDIDO: "mudar a posição em que jogamos, literalmente a posição na formação (ponta direita, centroavante, ponta esquerda), não nossa
     função (atacantes só devem mudar para o ataque, defensores na defesa, meios na meia). A gente faz a solicitação por lá e no outro dia
     o técnico responde por mensagem. Se a confiança for alta ele pode aceitar, se for baixa ele recusa."
   - SALVA em dados.pro: posPed = { dia, para: { fz, fx, funcao } } (o pedido esperando), posResp = o dia da última resposta (novo pedido só
     5 dias depois) e lugar = { fz, fx, funcao } (a vaga dele, que o jogo.js usa ao montar o time: vagaDoUsuario).
   - A CONTA (decidir): menos de 50 de confiança, recusa sempre; 50 a 64, 30%; 65 a 79, 65%; 80 ou mais, 92%. Capitão +10%; média de nota
     de 7,5 ou mais, +10%. A resposta diz o motivo.
   - DESEMPENHO: só HTML, montado quando o painel abre.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const t = (k, ...a) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s.replace(/([^.])\.\.(?!\.)/g, '$1.'); };   // (nome abreviado no fim da frase: um ponto só)
  const pick = (l) => l[Math.floor(Math.random() * l.length)];
  const N = {
    gk: X('Goleiro|Goleira', 'Goalkeeper', 'Portero|Portera', 'Portiere', 'Gardien|Gardienne'),
    le: X('Lateral esquerdo|Lateral esquerda', 'Left back', 'Lateral izquierdo|Lateral izquierda', 'Terzino sinistro', 'Latéral gauche|Latérale gauche'), ld: X('Lateral direito|Lateral direita', 'Right back', 'Lateral derecho|Lateral derecha', 'Terzino destro', 'Latéral droit|Latérale droite'),
    ze: X('Zagueiro pela esquerda|Zagueira pela esquerda', 'Left centre-back', 'Central por la izquierda', 'Difensore di sinistra', 'Défenseur central gauche|Défenseuse centrale gauche'), zd: X('Zagueiro pela direita|Zagueira pela direita', 'Right centre-back', 'Central por la derecha', 'Difensore di destra', 'Défenseur central droit|Défenseuse centrale droite'), zc: X('Zagueiro central|Zagueira central', 'Centre-back', 'Defensor central|Defensora central', 'Difensore centrale', 'Défenseur central|Défenseuse centrale'),
    vo: X('Volante', 'Defensive midfielder', 'Mediocentro defensivo|Mediocentro defensiva', 'Mediano', 'Milieu défensif|Milieu défensive'), ve: X('Volante pela esquerda', 'Left defensive midfielder', 'Volante por la izquierda', 'Mediano di sinistra', 'Milieu défensif gauche|Milieu défensive gauche'), vd: X('Volante pela direita', 'Right defensive midfielder', 'Volante por la derecha', 'Mediano di destra', 'Milieu défensif droit|Milieu défensive droite'),
    mo: X('Meia ofensivo|Meia ofensiva', 'Attacking midfielder', 'Mediapunta', 'Trequartista', 'Meneur de jeu|Meneuse de jeu'), me: X('Meia pela esquerda', 'Left midfielder', 'Volante izquierdo|Volante izquierda', 'Esterno sinistro', 'Milieu gauche'), md: X('Meia pela direita', 'Right midfielder', 'Volante derecho|Volante derecha', 'Esterno destro', 'Milieu droit'),
    mc: X('Meia central', 'Central midfielder', 'Mediocentro', 'Centrocampista centrale', 'Milieu central|Milieu centrale'), mce: X('Meia central pela esquerda', 'Left central midfielder', 'Interior izquierdo|Interior izquierda', 'Mezzala sinistra', 'Milieu axial gauche|Milieu axiale gauche'), mcd: X('Meia central pela direita', 'Right central midfielder', 'Interior derecho|Interior derecha', 'Mezzala destra', 'Milieu axial droit|Milieu axiale droite'),
    pe: X('Ponta esquerda', 'Left winger', 'Extremo izquierdo|Extremo izquierda', 'Ala sinistra', 'Ailier gauche|Ailière gauche'), pd: X('Ponta direita', 'Right winger', 'Extremo derecho|Extremo derecha', 'Ala destra', 'Ailier droit|Ailière droite'), ca: X('Centroavante', 'Striker', 'Centrodelantero|Centrodelantera', 'Centravanti', 'Avant-centre'),
    ae: X('Atacante pela esquerda', 'Left forward', 'Delantero por la izquierda|Delantera por la izquierda', 'Attaccante di sinistra', 'Attaquant gauche|Attaquante gauche'), ad: X('Atacante pela direita', 'Right forward', 'Delantero por la derecha|Delantera por la derecha', 'Attaccante di destra', 'Attaquant droit|Attaquante droite'),
  };
  const TX = {
    sua: X('SUA POSIÇÃO', 'YOUR POSITION', 'TU POSICIÓN', 'LA TUA POSIZIONE', 'TON POSTE'), toque: X('Toque em uma vaga amarela do seu setor.', 'Tap a yellow spot in your sector.', 'Toca un lugar amarillo de tu sector.', 'Tocca un posto giallo del tuo reparto.', 'Touche une place jaune de ton secteur.'),
    quer: X('Quer jogar de: {0}', 'You want to play: {0}', 'Quieres jugar de: {0}', 'Vuoi giocare da: {0}', 'Tu veux jouer : {0}'), pedir: X('Pedir ao técnico', 'Ask the coach', 'Pedir al técnico', 'Chiedi al mister', 'Demander au coach'),
    conf: X('Confiança do técnico: {0}', 'Coach’s trust: {0}', 'Confianza del técnico: {0}', 'Fiducia del mister: {0}', 'Confiance du coach : {0}'), enviado: X('Pedido enviado: {0}. O técnico responde amanhã, por mensagem.', 'Request sent: {0}. The coach will answer tomorrow by message.', 'Pedido enviado: {0}. El técnico responde mañana por mensaje.', 'Richiesta inviata: {0}. Il mister risponde domani con un messaggio.', 'Demande envoyée : {0}. Le coach répondra demain par message.'),
    espera: X('O técnico respondeu há pouco. Peça de novo em {0} dia(s).', 'The coach answered recently. Ask again in {0} day(s).', 'El técnico respondió hace poco. Pide otra vez en {0} día(s).', 'Il mister ha risposto da poco. Richiedi tra {0} giorno/i.', 'Le coach a répondu il y a peu. Redemande dans {0} jour(s).'),
    unica: X('Nesta formação só existe uma vaga no seu setor.', 'This formation has a single spot in your sector.', 'En esta formación hay un solo lugar en tu sector.', 'In questo modulo c’è un solo posto nel tuo reparto.', 'Dans ce schéma, il n’y a qu’une place dans ton secteur.'), form: X('Formação {0}', 'Formation {0}', 'Formación {0}', 'Modulo {0}', 'Schéma {0}'), voce: X('VOCÊ', 'YOU', 'TÚ', 'TU', 'TOI'),
    titulo: X('GERENCIAR TIME', 'MANAGE TEAM', 'GESTIONAR EQUIPO', 'GESTIONE SQUADRA', 'GÉRER L’ÉQUIPE'), voltar: X('Voltar', 'Back', 'Volver', 'Indietro', 'Retour'),
  };
  // a resposta do técnico (o texto e a linha de baixo): [aceitou], [recusou por confiança baixa], [recusou com confiança]
  const RS = {
    sim: [X('Pensei no seu pedido. Pode treinar de {0}: no próximo jogo a vaga é sua.', 'I thought about your request. Train as: {0}. Next game the spot is yours.', 'Pensé en tu pedido. Entrena de: {0}. En el próximo partido el lugar es tuyo.', 'Ho pensato alla tua richiesta. Allenati da: {0}. Dalla prossima il posto è tuo.', 'J’ai réfléchi à ta demande. Entraîne-toi au poste : {0}. Au prochain match, la place est à toi.'),
      X('Combinado: {0}, a partir do próximo jogo. Você já mostrou que entende o jogo.', 'Deal: {0}, starting next game. You’ve shown you read the game.', 'De acuerdo: {0}, desde el próximo partido. Ya mostraste que entiendes el juego.', 'D’accordo: {0}, dalla prossima partita. Hai dimostrato di capire il gioco.', 'D’accord : {0}, dès le prochain match. Tu as montré que tu comprends le jeu.'),
      X('Falei com a comissão e gostamos da ideia: {0}. Não me faça mudar de opinião.', 'I spoke with the staff and we like the idea: {0}. Don’t make me change my mind.', 'Hablé con el cuerpo técnico y nos gustó la idea: {0}. No me hagas cambiar de opinión.', 'Ne ho parlato con lo staff e l’idea ci piace: {0}. Non farmi cambiare idea.', 'J’en ai parlé au staff et l’idée nous plaît : {0}. Ne me fais pas changer d’avis.')],
    baixa: [X('Vi o seu pedido. Por enquanto, não. Primeiro ganhe a minha confiança onde você já joga.', 'I saw your request. Not for now. First earn my trust where you already play.', 'Vi tu pedido. Por ahora, no. Primero gánate mi confianza donde ya juegas.', 'Ho visto la richiesta. Per ora no. Prima guadagnati la mia fiducia dove giochi già.', 'J’ai vu ta demande. Pour l’instant, non. Gagne d’abord ma confiance là où tu joues déjà.'),
      X('Trocar de posição agora? Você ainda está brigando para ser titular. Treino, comida certa, e depois a gente conversa.', 'Change position now? You’re still fighting to be a starter. Training, proper food, then we’ll talk.', '¿Cambiar de posición ahora? Todavía estás peleando por ser titular. Entrena, come bien y después hablamos.', 'Cambiare ruolo adesso? Stai ancora lottando per un posto da titolare. Allenati, mangia bene e poi ne parliamo.', 'Changer de poste maintenant ? Tu te bats encore pour être titulaire. Entraînement, bonne alimentation, et après on en parle.')],
    nao: [X('Gostei da coragem de pedir, mas o time está encaixado assim. Fica onde está e me cobra daqui a uns dias.', 'I like that you asked, but the team fits together this way. Stay where you are and ask me again in a few days.', 'Me gustó que lo pidieras, pero el equipo está armado así. Quédate donde estás y recuérdamelo en unos días.', 'Apprezzo il coraggio di chiedere, ma la squadra è equilibrata così. Resta dove sei e riparlamene tra qualche giorno.', 'J’aime que tu oses demander, mais l’équipe est équilibrée comme ça. Reste où tu es et redemande dans quelques jours.'),
      X('Hoje eu preciso de {1} justamente ali. Não é um não para sempre, é um não para esta semana.', 'Right now I need {1} exactly there. It’s not a no forever, just a no for this week.', 'Hoy necesito a {1} justo ahí. No es un no para siempre, es un no para esta semana.', 'Adesso {1} mi serve proprio lì. Non è un no per sempre, è un no per questa settimana.', 'En ce moment, j’ai besoin de {1} juste là. Ce n’est pas un non pour toujours, c’est un non pour cette semaine.')],
    pe: X('Confiança do técnico: {0}. Novo pedido em 5 dias.', 'Coach’s trust: {0}. New request in 5 days.', 'Confianza del técnico: {0}. Nuevo pedido en 5 días.', 'Fiducia del mister: {0}. Nuova richiesta tra 5 giorni.', 'Confiance du coach : {0}. Nouvelle demande dans 5 jours.'),
    fica: X('Gostei de você de {0} no segundo tempo. Vai continuar ali.', 'I liked you as {0} in the second half. You’re staying there.', 'Me gustaste de {0} en el segundo tiempo. Vas a seguir ahí.', 'Mi sei piaciuto da {0} nel secondo tempo. Resti lì.|Mi sei piaciuta da {0} nel secondo tempo. Resti lì.', 'Tu m’as plu au poste {0} en seconde période. Tu restes là.'),
  };
  const ESPERA = 5;
  const slotsDe = (f, n) => montarFormacao(f || '4-4-2', n || 10);
  // o nome (chave em português, "masc|fem") da vaga s dentro da formação L
  function chaveNome(s, L) {
    const l = s.fz < -0.1 ? 'e' : s.fz > 0.1 ? 'd' : 'c';
    if (s.role === 'GK') return 'gk';
    if (s.role === 'DEF') return s.funcao === 'lateral' && l !== 'c' ? 'l' + l : 'z' + l;
    if (s.role === 'FWD') return s.funcao === 'ponta' && l !== 'c' ? 'p' + l : l === 'c' ? 'ca' : 'a' + l;
    const atras = (L || []).some((o) => o.role === 'MID' && o.fx < s.fx - 0.06);
    if (l === 'c') return atras ? 'mo' : s.funcao === 'volante' ? 'vo' : 'mc';
    return s.funcao === 'aberto' ? 'm' + l : s.funcao === 'volante' ? 'v' + l : 'mc' + l;
  }
  const nomeLugar = (s, L) => t(N[chaveNome(s, L)] || N.mc);
  const lugarDe = (s) => ({ fz: Math.round(s.fz * 100) / 100, fx: Math.round(s.fx * 100) / 100, funcao: s.funcao });

  // o que o painel precisa: P = dados.pro; o = { formacao, posicao, elenco (na ordem do motor, já sem o titular que deu a vaga), hoje, conf }
  function estado(P, o) {
    const L = slotsDe(o.formacao), eu = vagaDoUsuario(L, o.posicao, P.lugar), E = (o.elenco || []).slice(); let k = 0;
    const vagas = L.map((s, i) => ({ i, s, nome: i === eu ? '' : (E[k++] || {}).nome || '', meu: i === eu, livre: i !== eu && s.role === L[eu].role && s.role !== 'GK' }));
    const falta = P.posResp != null ? Math.max(0, P.posResp + ESPERA - o.hoje) : 0, op = vagas.filter((v) => v.livre).length;
    return { L, eu, vagas, formacao: o.formacao, conf: Math.round(o.conf), pedido: P.posPed ? vagaDoUsuario(L, o.posicao, P.posPed.para) : -1, falta, pode: !P.posPed && !falta && op > 0, unica: !op };
  }
  function pedir(P, D, i, hoje) { if (!D.pode || !D.vagas[i] || !D.vagas[i].livre) return false; P.posPed = { dia: hoje | 0, para: lugarDe(D.L[i]) }; return true; }
  // a decisão, no dia seguinte: mexe em P e devolve { ok, txt, pe }
  function decidir(P, o) {
    const L = slotsDe(o.formacao), i = vagaDoUsuario(L, o.posicao, P.posPed.para), D = estado(P, o), c = o.conf, est = P.est || {}, media = (est.j | 0) > 0 ? (est.nota || 0) / est.j : 0;
    let p = c < 50 ? 0 : c < 65 ? 0.3 : c < 80 ? 0.65 : 0.92; if (p) p += (P.capitao ? 0.1 : 0) + (media >= 7.5 ? 0.1 : 0);
    const ok = Math.random() < p, nome = nomeLugar(L[i], L), dono = (D.vagas[i] && D.vagas[i].nome) || '';
    if (ok) P.lugar = P.posPed.para; P.posPed = null; P.posResp = o.hoje | 0;
    const nm = nome.charAt(0).toLowerCase() + nome.slice(1);
    return { ok, txt: t(ok ? pick(RS.sim) : !p ? pick(RS.baixa) : dono ? pick(RS.nao) : RS.nao[0], nm, dono), pe: t(RS.pe, Math.round(c)) };
  }

  // ================================================================== O PAINEL (o campo com a formação e o pedido)
  let cssOk = false;
  function css() {
    if (cssOk) return; cssOk = true; const st = document.createElement('style'); st.id = 'posTimeCss';
    st.textContent = '.ptBx{flex:1 1 0;min-width:0;min-height:0;display:flex;gap:10px;width:100%;box-sizing:border-box;color:#f2f2ea;font:500 12px/1.3 var(--font-ui,system-ui,sans-serif)}'
      + '.ptBx .cpo{flex:1.7 1 0;min-width:0;min-height:0;position:relative;background:repeating-linear-gradient(90deg,#2b6e30 0 10%,#33793a 10% 20%);border:2px solid #dfe8d8;box-sizing:border-box;overflow:hidden}.ptBx .cpo:before{content:"";position:absolute;right:0;top:0;bottom:0;border-right:0;width:0}.ptBx .cpo .ar{position:absolute;left:-2px;top:24%;height:52%;width:13%;border:2px solid rgba(255,255,255,.75);box-sizing:border-box}.ptBx .cpo .ci{position:absolute;right:-9%;top:32%;width:18%;height:36%;border:2px solid rgba(255,255,255,.75);border-radius:50%;box-sizing:border-box}'
      + '.ptBx .vg{position:absolute;transform:translate(-50%,-50%);width:58px;min-height:44px;padding:0;margin:0;background:none;border:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#fff;font:700 9px/1.05 var(--font-ui,system-ui,sans-serif);text-align:center;letter-spacing:0;cursor:default;text-shadow:0 0 2px #000,0 0 3px #000}.ptBx .vg i{width:18px;height:18px;border-radius:50%;background:var(--c1);border:2px solid var(--c2);box-sizing:border-box;display:block}.ptBx .vg span{max-width:58px;overflow-wrap:anywhere}'
      + '#mtClube .ptBx button.vg.liv,.ptBx button.vg.liv{cursor:pointer;background:none;border:0;padding:0;min-height:44px;color:#ffe9a8;letter-spacing:0;font:700 9px/1.05 var(--font-ui,system-ui,sans-serif)}.ptBx .vg.liv i{border-color:#f2c230;box-shadow:0 0 0 3px rgba(242,194,48,.45)}.ptBx .vg.meu i{background:#f2c230;border-color:#fff;width:22px;height:22px}.ptBx .vg.meu{color:#ffe487}.ptBx .vg.sel i{background:#fff;border-color:#f2c230;width:24px;height:24px}.ptBx .vg.ped i{background:#7fd3ff;border-color:#fff}'
      + '.ptBx .ld2{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:6px;min-height:0}.ptBx .ld2 .tx{flex:1 1 0;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:6px}.ptBx .ld2 h5{margin:0;font:700 10px/1.2 var(--font-display,monospace);letter-spacing:.06em;color:#aab6c4}.ptBx .ld2 b.gr{font:700 14px/1.2 var(--font-display,monospace);color:#f2c230;overflow-wrap:anywhere}.ptBx .ld2 p{margin:0;overflow-wrap:anywhere}.ptBx .ld2 .br{height:8px;background:#24384e;border:1px solid #3c5a7c;flex:none}.ptBx .ld2 .br i{display:block;height:100%;background:#57b04a}'
      + '#mtClube .ptBx .ld2 button.ok,.ptBx .ld2 button.ok{flex:none;min-height:44px;font:700 12px/1.2 var(--font-display,monospace);background:#f2c230;border:2px solid #fff2b0;color:#14202e;padding:4px 10px;cursor:pointer}.ptBx .ld2 button.ok:disabled{opacity:.4;cursor:default}'
      + '#ptJan{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(8,10,16,.7);box-sizing:border-box;padding:calc(8px + env(safe-area-inset-top,0px)) max(10px,env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(10px,env(safe-area-inset-left,0px))}#ptJan .cx{width:min(720px,100%);height:min(330px,100%);background:rgba(16,26,40,.98);border:2px solid #3c5a7c;display:flex;flex-direction:column;box-sizing:border-box;min-height:0}#ptJan .tp{display:flex;align-items:center;gap:8px;padding:5px 6px 5px 10px;border-bottom:2px solid #24384e;flex:none;color:#f2f2ea}#ptJan .tp b{flex:1 1 0;min-width:0;font:700 12px/1.2 var(--font-display,monospace)}#ptJan .tp button{min-height:44px;padding:4px 12px;background:#1c2c40;border:2px solid #3c5a7c;color:#f2f2ea;font:700 11px/1.2 var(--font-display,monospace);cursor:pointer}#ptJan .cp{flex:1 1 0;min-height:0;display:flex;padding:8px;box-sizing:border-box}';
    document.head.appendChild(st);
  }
  // cx: o elemento (flex) que recebe o painel; D: estado(); cores: [camisa, detalhe]; aoPedir(i) grava e devolve o estado novo
  function desenhar(cx, D, cores, aoPedir) {
    css(); const el = (tag, c, tx) => { const e = document.createElement(tag); if (c) e.className = c; if (tx != null) e.textContent = tx; return e; };
    let sel = -1; const bx = el('div', 'ptBx'); bx.style.setProperty('--c1', cores[0]); bx.style.setProperty('--c2', cores[1] === cores[0] ? '#ffffff' : cores[1]); cx.appendChild(bx);
    function pinta() {
      bx.innerHTML = ''; const cp = el('div', 'cpo'), ld = el('div', 'ld2'), tx = el('div', 'tx'); cp.append(el('div', 'ar'), el('div', 'ci'));
      for (const v of D.vagas) {
        const livre = v.livre && D.pode, b = el(livre ? 'button' : 'div', 'vg' + (v.meu ? ' meu' : livre ? ' liv' : '') + (v.i === sel ? ' sel' : '') + (v.i === D.pedido ? ' ped' : '')); if (livre) { b.type = 'button'; b.setAttribute('aria-label', nomeLugar(v.s, D.L)); b.onclick = () => { try { Som.clique(); } catch (e) { /* sem som */ } sel = v.i; pinta(); }; }
        b.style.left = (8 + (v.s.fx + 0.94) / 0.91 * 82) + '%'; b.style.top = (50 + v.s.fz * 62) + '%'; const n = String(v.nome || '').split(' '); b.append(el('i'), el('span', null, v.meu ? T(TX.voce) : n.length > 1 ? n[n.length - 1].length > 2 ? n[n.length - 1] : n[0] : n[0])); cp.appendChild(b);
      }
      tx.append(el('h5', null, T(TX.sua) + ' · ' + t(TX.form, D.formacao)), el('b', 'gr', nomeLugar(D.L[D.eu], D.L)), el('p', null, t(TX.conf, D.conf))); const br = el('div', 'br'), bi = el('i'); bi.style.width = D.conf + '%'; if (D.conf < 50) bi.style.background = '#d8653a'; br.appendChild(bi); tx.appendChild(br);
      tx.appendChild(el('p', null, D.unica ? T(TX.unica) : D.pedido >= 0 ? t(TX.enviado, nomeLugar(D.L[D.pedido], D.L)) : D.falta ? t(TX.espera, D.falta) : sel >= 0 ? t(TX.quer, nomeLugar(D.L[sel], D.L)) : T(TX.toque)));
      const ok = el('button', 'ok', T(TX.pedir)); ok.type = 'button'; ok.disabled = !(D.pode && sel >= 0); ok.onclick = () => { try { Som.clique(); } catch (e) { /* sem som */ } const n = aoPedir(sel); if (n) { D = n; sel = -1; pinta(); } };
      ld.append(tx, ok); bx.append(cp, ld);
    }
    pinta(); return bx;
  }
  // a janela avulsa (o computador da cidadezinha): fecha no Voltar ou no Esc
  function janela(D, cores, aoPedir) {
    css(); return new Promise((fim) => {
      const w = document.createElement('div'); w.id = 'ptJan'; w.innerHTML = '<div class="cx"><div class="tp"><b></b><button type="button"></button></div><div class="cp"></div></div>'; w.querySelector('.tp b').textContent = T(TX.titulo); const b = w.querySelector('.tp button'); b.textContent = T(TX.voltar);
      const tecla = (e) => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); sai(); } }, sai = () => { window.removeEventListener('keydown', tecla, true); w.remove(); fim(); }; b.onclick = sai; window.addEventListener('keydown', tecla, true);
      desenhar(w.querySelector('.cp'), D, cores, aoPedir); (document.getElementById('raizJogo') || document.body).appendChild(w);
    });
  }
  window.FutebolJS.registrarFase({ id: 'posicaoTime', nome: 'A posição na formação', nucleoMinimo: '8.1.4', iniciar: async () => {}, slotsDe, nomeLugar, chaveNome, lugarDe, estado, pedir, decidir, desenhar, janela, ficaTxt: (n) => t(RS.fica, n.charAt(0).toLowerCase() + n.slice(1)), TITULO: TX.titulo, _tx: TX });
})();
