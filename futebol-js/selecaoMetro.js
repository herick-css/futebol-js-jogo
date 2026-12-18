/* =====================================================================
   FUTEBOL JS · selecaoMetro.js · (8.0.33, pedido do Herick) A SELEÇÃO NA CIDADE GRANDE: OS CARTÕES E A CENA DA CONVOCAÇÃO
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'selecaoMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.sel): no mapa, quando a seleção tem algo para mostrar (selecao.js: pendente), um de cada vez:
       · o AVISO (uns 5 dias antes): "a convocação sai no dia X" (e, nos torneios, a sede);
       · a CONVOCAÇÃO (no dia): a CENA na sala de casa, de noite, no sofá, assistindo à TV com quem mora junto (ou sozinho). O técnico
         lê os nomes por posição; na posição dele vêm as reticências e só depois os nomes. Convocado: ele pula do sofá e comemora (com
         quem mora junto); fora: fica triste sozinho ou é consolado. Depois ele escolhe a reação (mexe nos espectros) e vem a ENTREVISTA
         (convocado: o estúdio de TV, o evento grande; fora: a zona mista). Se a convocação saiu com ele longe do mapa: um cartão conta;
       · os JOGOS (no dia de cada um): jogar de verdade (a partida da seleção do serieb.js) ou simular, e o placar com a nota;
       · o FIM DO TORNEIO (Copa do Mundo e Copa América): o campeão e até onde a seleção dele foi.
   - A CENA usa o motor das cenas das férias (feriasMetro.js: rodarCena com um cenário pronto): os bonecos, as poses, a câmera, a
     legenda e o "Pular cena". A sala (montar) e a TV (uma textura de canvas que muda a cada nome) são daqui.
   - PROVISÓRIO (pedido: estruturar primeiro): a sala é simples, a TV mostra só texto, a comemoração usa as poses das férias, não há
     tela de enfrentamento nem vinheta da Copa.
   - C (o que vem do metropole.js): { api, M, T, t, dd, card, avisoCard, SB, parCasa, hh, semDe }.
   DESEMPENHO: a sala é uma malha só (mais a tela da TV); nada roda fora da cena; o pendente é guardado por 1,5 s.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2;

  const TX = {
    tit: X('Seleção', 'National team', 'Selección', 'Nazionale', 'Sélection'),
    avisoAmi: X('A convocação da seleção para os amistosos sai no dia {0}. Os adversários: {1}.', 'The national team squad for the friendlies is announced on {0}. The opponents: {1}.', 'La convocatoria de la selección para los amistosos sale el día {0}. Los rivales: {1}.', 'Le convocazioni della nazionale per le amichevoli escono il giorno {0}. Gli avversari: {1}.', 'La liste de la sélection pour les matchs amicaux sort le {0}. Les adversaires : {1}.'),
    avisoElim: X('A convocação da seleção para as Eliminatórias sai no dia {0}. Os adversários: {1}.', 'The national team squad for the qualifiers is announced on {0}. The opponents: {1}.', 'La convocatoria de la selección para las Eliminatorias sale el día {0}. Los rivales: {1}.', 'Le convocazioni della nazionale per le qualificazioni escono il giorno {0}. Gli avversari: {1}.', 'La liste de la sélection pour les éliminatoires sort le {0}. Les adversaires : {1}.'),
    avisoTor: X('A lista final da seleção para a {0} de {1} sai no dia {2}. A sede: {3}.', 'The national team’s final list for the {1} {0} is announced on {2}. Host: {3}.', 'La lista final de la selección para la {0} {1} sale el día {2}. La sede: {3}.', 'La lista finale della nazionale per la {0} {1} esce il giorno {2}. La sede: {3}.', 'La liste finale de la sélection pour la {0} {1} sort le {2}. Pays hôte : {3}.'),
    ok: X('Entendi', 'Got it', 'Entendido', 'Ho capito', 'Compris'),
    atrasadaSim: X('Enquanto você estava fora, saiu a convocação: o seu nome está na lista da seleção!', 'While you were away, the squad was announced: your name is on the list!', 'Mientras estabas fuera salió la convocatoria: ¡tu nombre está en la lista!', 'Mentre eri via sono uscite le convocazioni: il tuo nome è nella lista!', 'Pendant ton absence, la liste est sortie : ton nom y figure !'),
    atrasadaNao: X('Enquanto você estava fora, saiu a convocação. O seu nome não estava na lista.', 'While you were away, the squad was announced. Your name wasn’t on it.', 'Mientras estabas fuera salió la convocatoria. Tu nombre no estaba en la lista.', 'Mentre eri via sono uscite le convocazioni. Il tuo nome non c’era.', 'Pendant ton absence, la liste est sortie. Ton nom n’y était pas.'),
    jogoTit: X('Seleção · {0}', 'National team · {0}', 'Selección · {0}', 'Nazionale · {0}', 'Sélection · {0}'),
    jogoTxt: X('Hoje, {0}: {1} x {2}, no {3}. Você está na lista.', 'Today, {0}: {1} v {2}, at {3}. You’re in the squad.', 'Hoy, {0}: {1} vs {2}, en el {3}. Estás en la lista.', 'Oggi, {0}: {1} - {2}, al {3}. Sei tra i convocati.', 'Aujourd’hui, {0} : {1} - {2}, au {3}. Tu es dans la liste.'),
    jogar: X('Jogar', 'Play', 'Jugar', 'Gioca', 'Jouer'), jogarSub: X('a partida de verdade', 'the real match', 'el partido de verdad', 'la partita vera', 'le vrai match'),
    simular: X('Simular', 'Simulate', 'Simular', 'Simula', 'Simuler'), simularSub: X('o resultado sai na hora', 'the result comes out right away', 'el resultado sale al instante', 'il risultato arriva subito', 'le résultat tombe tout de suite'),
    resTit: X('Seleção · fim de jogo', 'National team · full time', 'Selección · final del partido', 'Nazionale · fine partita', 'Sélection · fin du match'),
    res: X('{0} {1} x {2} {3}. A sua nota: {4}.', '{0} {1}-{2} {3}. Your rating: {4}.', '{0} {1} x {2} {3}. Tu nota: {4}.', '{0} {1}-{2} {3}. Il tuo voto: {4}.', '{0} {1}-{2} {3}. Ta note : {4}.'),
    resGol: X('{0} {1} x {2} {3}. A sua nota: {4}. E você marcou!', '{0} {1}-{2} {3}. Your rating: {4}. And you scored!', '{0} {1} x {2} {3}. Tu nota: {4}. ¡Y marcaste!', '{0} {1}-{2} {3}. Il tuo voto: {4}. E hai segnato!', '{0} {1}-{2} {3}. Ta note : {4}. Et tu as marqué !'),
    resPen: X('Nos pênaltis: {0} x {1}.', 'On penalties: {0}-{1}.', 'En los penales: {0} x {1}.', 'Ai rigori: {0}-{1}.', 'Aux tirs au but : {0}-{1}.'),
    fimTit: X('{0} {1}', '{1} {0}', '{0} {1}', '{0} {1}', '{0} {1}'),
    fimCamp: X('{0} é campeão! A seleção ganhou o título com você no elenco.|{0} é campeão! A seleção ganhou o título com você no elenco.', '{0} are the champions! The national team won the title with you in the squad.|{0} are the champions! The national team won the title with you in the squad.', '¡{0} es campeón! La selección ganó el título contigo en el plantel.|¡{0} es campeón! La selección ganó el título contigo en el plantel.', '{0} campione! La nazionale ha vinto il titolo con te in rosa.|{0} campione! La nazionale ha vinto il titolo con te in rosa.', '{0} champion ! La sélection a gagné le titre avec toi dans le groupe.|{0} champion ! La sélection a gagné le titre avec toi dans le groupe.'),
    fimOutro: X('O título ficou com {0} (vice: {1}). {2}', 'The title went to {0} (runners-up: {1}). {2}', 'El título fue para {0} (subcampeón: {1}). {2}', 'Il titolo è andato a {0} (seconda: {1}). {2}', 'Le titre revient à {0} (finaliste : {1}). {2}'),
    caiuGrupos: X('A seleção caiu na fase de grupos.', 'The national team went out in the group stage.', 'La selección cayó en la fase de grupos.', 'La nazionale è uscita ai gironi.', 'La sélection est tombée en phase de groupes.'),
    caiuFase: X('A seleção caiu nas {0}.', 'The national team went out in the {0}.', 'La selección cayó en {0}.', 'La nazionale è uscita ai {0}.', 'La sélection est tombée en {0}.'),
    vice: X('A seleção foi vice-campeã.', 'The national team were runners-up.', 'La selección fue subcampeona.', 'La nazionale è arrivata seconda.', 'La sélection a été finaliste.'),
    terceiro: X('A seleção ficou em 3º lugar.', 'The national team finished 3rd.', 'La selección terminó 3ª.', 'La nazionale è arrivata terza.', 'La sélection a fini 3e.'),
    // a cena
    abre: X('Hoje sai a convocação da seleção. A TV ligada, o coração na boca.', 'Squad announcement day. The TV is on, heart in mouth.', 'Hoy sale la convocatoria de la selección. La tele prendida, el corazón en la boca.', 'Oggi escono le convocazioni. La TV accesa, il cuore in gola.', 'C’est le jour de la liste. La télé allumée, le cœur battant.'),
    abreFinal: X('Hoje sai a lista final para a {0}. A TV ligada, o coração na boca.', 'Today the final list for the {0} comes out. The TV is on, heart in mouth.', 'Hoy sale la lista final para la {0}. La tele prendida, el corazón en la boca.', 'Oggi esce la lista finale per la {0}. La TV accesa, il cuore in gola.', 'Aujourd’hui sort la liste finale pour la {0}. La télé allumée, le cœur battant.'),
    abreJunto: X('Hoje sai a convocação da seleção. {0} do lado, a TV ligada, o coração na boca.', 'Squad announcement day. {0} alongside, the TV on, heart in mouth.', 'Hoy sale la convocatoria. {0} al lado, la tele prendida, el corazón en la boca.', 'Oggi escono le convocazioni. {0} accanto, la TV accesa, il cuore in gola.', 'C’est le jour de la liste. {0} à côté, la télé allumée, le cœur battant.'),
    tvAoVivo: X('AO VIVO', 'LIVE', 'EN VIVO', 'IN DIRETTA', 'EN DIRECT'),
    tvConv: X('CONVOCAÇÃO', 'SQUAD ANNOUNCEMENT', 'CONVOCATORIA', 'CONVOCAZIONI', 'LISTE'),
    tecnico: X('O técnico da seleção: "Vamos à lista."', 'The national team coach: "Here is the list."', 'El técnico de la selección: "Vamos a la lista."', 'Il ct: "Ecco la lista."', 'Le sélectionneur : « Voici la liste. »'),
    pos_GK: X('Goleiros', 'Goalkeepers', 'Arqueros', 'Portieri', 'Gardiens'), pos_DEF: X('Defensores', 'Defenders', 'Defensores', 'Difensori', 'Défenseurs'),
    pos_MID: X('Meio-campistas', 'Midfielders', 'Mediocampistas', 'Centrocampisti', 'Milieux'), pos_FWD: X('Atacantes', 'Forwards', 'Delanteros', 'Attaccanti', 'Attaquants'),
    lista: X('{0}: {1}.', '{0}: {1}.', '{0}: {1}.', '{0}: {1}.', '{0} : {1}.'),
    suspense: X('{0}...', '{0}...', '{0}...', '{0}...', '{0}...'),
    chamado: X('É você! {0} está na lista da seleção!', 'It’s you! {0} is on the national team list!', '¡Eres tú! ¡{0} está en la lista de la selección!', 'Sei tu! {0} è nella lista della nazionale!', 'C’est toi ! {0} est dans la liste de la sélection !'),
    chamadoJunto: X('É você! {0} pula do sofá junto: "Eu sabia! Eu sabia!"', 'It’s you! {0} jumps off the sofa too: "I knew it! I knew it!"', '¡Eres tú! {0} salta del sofá también: "¡Lo sabía! ¡Lo sabía!"', 'Sei tu! Anche {0} salta dal divano: "Lo sapevo! Lo sapevo!"', 'C’est toi ! {0} saute du canapé aussi : « Je le savais ! Je le savais ! »'),
    fora: X('O seu nome não veio. A TV continua falando, mas você já não ouve nada.', 'Your name didn’t come. The TV keeps talking, but you can’t hear anything anymore.', 'Tu nombre no apareció. La tele sigue hablando, pero ya no oyes nada.', 'Il tuo nome non c’è. La TV continua a parlare, ma non senti più niente.', 'Ton nom n’est pas venu. La télé continue de parler, mais tu n’entends plus rien.'),
    foraJunto: X('O seu nome não veio. {0} encosta no seu ombro: "Ei. A próxima é sua. Eu tô aqui."', 'Your name didn’t come. {0} leans on your shoulder: "Hey. The next one is yours. I’m here."', 'Tu nombre no apareció. {0} se apoya en tu hombro: "Ey. La próxima es tuya. Estoy acá."', 'Il tuo nome non c’è. {0} si appoggia alla tua spalla: "Ehi. La prossima è tua. Io sono qui."', 'Ton nom n’est pas venu. {0} pose la tête sur ton épaule : « Hé. La prochaine est pour toi. Je suis là. »'),
    reacaoTit: X('E agora?', 'What now?', '¿Y ahora?', 'E adesso?', 'Et maintenant ?'),
    r_sonho: X('Sonho realizado! Vou honrar essa camisa.', 'Dream come true! I’ll honour this shirt.', '¡Sueño cumplido! Voy a honrar esta camiseta.', 'Sogno realizzato! Onorerò questa maglia.', 'Rêve réalisé ! Je vais honorer ce maillot.'),
    r_trabalho: X('Agora é trabalhar dobrado.', 'Now it’s time to work twice as hard.', 'Ahora toca trabajar el doble.', 'Adesso bisogna lavorare il doppio.', 'Maintenant, il faut travailler deux fois plus.'),
    r_demorou: X('Já era hora!', 'About time!', '¡Ya era hora!', 'Era ora!', 'Il était temps !'),
    r_tempo: X('Tudo bem. Na próxima eu chego: vou treinar mais forte.', 'It’s fine. I’ll make the next one: I’ll train harder.', 'Está bien. La próxima llego: voy a entrenar más fuerte.', 'Va bene. La prossima arrivo: mi allenerò più forte.', 'Pas grave. La prochaine fois, j’y serai : je vais m’entraîner plus dur.'),
    r_respeito: X('É a escolha do técnico. Eu respeito.', 'It’s the coach’s choice. I respect it.', 'Es la elección del técnico. La respeto.', 'È la scelta del ct. La rispetto.', 'C’est le choix du sélectionneur. Je le respecte.'),
    r_perdem: X('Eles que saem perdendo.', 'They’re the ones losing out.', 'Ellos se lo pierden.', 'Ci perdono loro.', 'C’est eux qui y perdent.'),
    depois_sim: X('O celular não para de tocar. Amanhã tem entrevista na TV.', 'The phone won’t stop ringing. Tomorrow there’s a TV interview.', 'El celular no para de sonar. Mañana hay entrevista en la tele.', 'Il telefono non smette di squillare. Domani c’è un’intervista in TV.', 'Le téléphone n’arrête pas de sonner. Demain, interview à la télé.'),
    depois_nao: X('Na saída do treino, a imprensa vai querer saber o que você achou.', 'After training, the press will want to know what you think.', 'A la salida del entrenamiento, la prensa va a querer saber qué te pareció.', 'All’uscita dall’allenamento la stampa vorrà sapere cosa ne pensi.', 'À la sortie de l’entraînement, la presse voudra savoir ce que tu en penses.'),
  };
  const fmtData = (d, dia) => { try { return Calendario.longo(d, dia); } catch (e) { return String(dia); } };

  function criar(C) {
    const api = C.api, M = C.M, T = C.T, t = C.t, dd = C.dd;
    const SL = () => { try { const b = C.SB(); return b && b.selecao ? b.selecao() : null; } catch (e) { return null; } };
    let cache = null, cacheT = 0, cacheDia = -1;
    function pendente() {
      const s = SL(); if (!s) return null;
      const d = dd(), agora = performance.now();
      if (cacheDia === (d.dia | 0) && agora - cacheT < 1500) return cache;
      cacheDia = d.dia | 0; cacheT = agora;
      try { cache = s.pendente(); } catch (e) { console.warn('[Seleção] pendente:', e); cache = null; }
      return cache;
    }
    const limpar = () => { cache = null; cacheT = 0; };
    // ---------------------------------------------------------------- A TV (a textura de canvas: o título, a bandeira e os nomes)
    function novaTV(E) {
      const cv = document.createElement('canvas'); cv.width = 320; cv.height = 180; const g = cv.getContext('2d');
      const tex = new THREE.CanvasTexture(cv); tex.magFilter = THREE.NearestFilter;
      const mat = new THREE.MeshBasicMaterial({ map: tex }), geo = new THREE.PlaneGeometry(1.74, 0.98);
      try { api.guardar(tex); api.guardar(mat); api.guardar(geo); } catch (e) { /* descarte do lugar */ }
      const tela = new THREE.Mesh(geo, mat); tela.position.set(0, 1.47, -2.715); E.grupo.add(tela);
      function pintar(titulo, linhas, destaque) {
        const G2 = g; G2.fillStyle = '#0d2a5a'; G2.fillRect(0, 0, 320, 180);
        G2.fillStyle = '#1f8a3a'; G2.fillRect(0, 0, 320, 34); G2.fillStyle = '#f2d02a'; G2.fillRect(0, 30, 320, 4);
        G2.fillStyle = '#d01c2a'; G2.fillRect(8, 8, 62, 18); G2.fillStyle = '#ffffff'; G2.font = 'bold 12px monospace'; G2.textBaseline = 'middle'; G2.fillText(T(TX.tvAoVivo), 14, 17);
        G2.fillStyle = '#ffffff'; G2.font = 'bold 15px monospace'; G2.fillText(T(TX.tvConv), 80, 18);
        G2.fillStyle = '#f2d02a'; G2.font = 'bold 18px monospace'; G2.fillText(titulo || '', 14, 56);
        G2.font = '13px monospace';
        (linhas || []).slice(0, 8).forEach((ln, i) => { const voce = destaque && ln === destaque; G2.fillStyle = voce ? '#f2d02a' : '#e8eef8'; if (voce) { G2.fillStyle = '#f2d02a'; G2.fillRect(10, 72 + i * 13, 300, 13); G2.fillStyle = '#0d2a5a'; } G2.fillText(ln, 16, 79 + i * 13); });
        tex.needsUpdate = true;
      }
      pintar('', []);
      return { pintar };
    }
    // ---------------------------------------------------------------- A SALA (uma malha só): o sofá, a TV, o tapete, a janela de noite
    function montarSala(E) {
      const g = E.G(), b = (w, h, d, c, x, y, z) => g.box(w, h, d, c, x, y, z);
      b(7.4, 0.06, 6.4, '#8a6448', 0, -0.06, 0);                              // o piso de tábuas
      for (let i = -3; i <= 3; i++) b(0.02, 0.003, 6.4, '#6e4e36', i + 0.5, 0.0, 0);
      b(7.4, 3, 0.14, '#d9cdb8', 0, 0, -3.1); b(7.4, 0.12, 0.05, '#f2ece0', 0, 0, -3.02);   // a parede do fundo e o rodapé
      b(0.14, 3, 6.4, '#cfc2aa', -3.7, 0, 0); b(0.05, 0.12, 6.4, '#f2ece0', -3.62, 0, 0);
      b(0.14, 3, 6.4, '#cfc2aa', 3.7, 0, 0);
      b(0.04, 1.3, 1.6, '#3a2a22', -3.62, 0.95, -0.4); b(0.02, 1.14, 1.44, '#16203e', -3.6, 1.03, -0.4);   // a janela de noite, com a lua
      b(0.02, 0.12, 0.12, '#f4f0d8', -3.59, 1.85, -0.05); for (let i = 0; i < 9; i++) b(0.02, 0.025, 0.025, '#e8ecf4', -3.59, 1.15 + (i * 37 % 60) / 100, -1.0 + (i * 53 % 120) / 100);
      b(0.04, 1.14, 0.04, '#3a2a22', -3.59, 1.03, -0.4); b(0.04, 0.04, 1.44, '#3a2a22', -3.59, 1.6, -0.4);
      b(3.4, 0.015, 2.6, '#4a2f5a', 0, 0.0, -0.3); b(3.0, 0.017, 2.2, '#6a4a7a', 0, 0.0, -0.3);   // o tapete
      b(2.6, 0.5, 0.48, '#3a2a22', 0, 0, -2.78); b(2.5, 0.02, 0.02, '#5a4232', 0, 0.25, -2.53); b(0.04, 0.04, 0.02, '#c9a227', -0.6, 0.16, -2.53); b(0.04, 0.04, 0.02, '#c9a227', 0.6, 0.16, -2.53);   // o rack
      b(1.92, 1.1, 0.07, '#141418', 0, 0.92, -2.78); b(0.3, 0.06, 0.18, '#141418', 0, 0.5, -2.78);   // a TV (a tela é a textura) e o pé
      b(0.9, 0.08, 0.1, '#202026', 0, 0.5, -2.62);                            // a barra de som
      b(1.4, 0.04, 0.26, '#5a4232', -2.4, 1.5, -2.96); b(0.14, 0.26, 0.14, '#c9a227', -2.85, 1.54, -2.92); b(0.1, 0.18, 0.1, '#d8d8e0', -2.5, 1.54, -2.92); b(0.2, 0.2, 0.2, '#f4f4f0', -2.1, 1.54, -2.92);   // a prateleira: troféu, medalha e a bola
      b(1.4, 0.04, 0.26, '#5a4232', 2.4, 1.5, -2.96); b(0.5, 0.36, 0.04, '#1f8a3a', 2.4, 1.6, -3.0); b(0.44, 0.08, 0.04, '#f2d02a', 2.4, 1.7, -2.99);   // a camisa da seleção enquadrada
      b(0.7, 0.5, 0.04, '#e8d8a8', -1.4, 1.9, -3.0); b(0.62, 0.42, 0.04, '#3a6a9a', -1.4, 1.94, -2.99);   // um quadro
      b(2.6, 0.42, 0.9, '#2f4f7a', 0, 0, 1.3); b(2.6, 0.5, 0.22, '#2a4670', 0, 0.42, 1.68);   // o sofá: a base e o encosto
      b(0.24, 0.62, 0.9, '#2a4670', -1.38, 0, 1.3); b(0.24, 0.62, 0.9, '#2a4670', 1.38, 0, 1.3);
      for (const x of [-0.65, 0.65]) b(1.22, 0.1, 0.78, '#3a609a', x, 0.42, 1.25);   // as almofadas
      b(0.36, 0.3, 0.12, '#e8742a', -1.0, 0.5, 1.6); b(0.36, 0.3, 0.12, '#f2d02a', 1.0, 0.5, 1.6);
      b(1.2, 0.34, 0.6, '#5a4232', 0, 0, 0.0); b(1.14, 0.04, 0.54, '#6e5240', 0, 0.34, 0.0);   // a mesinha de centro, a pipoca e o controle
      b(0.34, 0.1, 0.34, '#d01c2a', -0.2, 0.38, 0.0); for (let i = 0; i < 10; i++) b(0.05, 0.05, 0.05, '#f8f0c8', -0.32 + (i % 4) * 0.08, 0.47, -0.1 + Math.floor(i / 4) * 0.09);
      b(0.16, 0.03, 0.05, '#1c1c1f', 0.3, 0.38, 0.1);
      b(0.3, 0.36, 0.3, '#a8582a', 3.0, 0, -2.6);                             // as plantas
      E.tronco(g, 3.0, 0.36, -2.6, 0.05, 0.03, 0.6, '#3a6a2a', 6);
      E.prisma(g, 3.0, -2.6, 0.32, 0.8, 0.5, '#2f7a3a', 7);
      E.tronco(g, -3.1, 0, 1.9, 0.05, 0.05, 1.5, '#2a2a30', 6); E.tronco(g, -3.1, 1.5, 1.9, 0.26, 0.16, 0.3, '#f2e2b8', 8);   // o abajur
      E.malha(g);
      const gl = E.G(); gl.box(0.4, 0.26, 0.4, '#fff4cc', -3.1, 1.5, 1.9); gl.box(1.6, 0.9, 0.02, '#3a70c8', 0, 1.02, -2.735); E.malhaLuz(gl);   // a luz do abajur e o brilho atrás da tela
    }
    // ---------------------------------------------------------------- A CENA DA CONVOCAÇÃO
    function cenaConvocacao(W, par) {
      const s = SL(), R = s.resumoJanela(W), conv = !!R.conv, L = R.lista || {}, pos = (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.posicaoHist) || 'FWD';
      const nomeEu = (typeof PERSONAGEM !== 'undefined' && (PERSONAGEM.apelido || PERSONAGEM.nome)) || T('Você');
      const tor = R.tipo === 'mundial' || R.tipo === 'america', ORD = ['GK', 'DEF', 'MID', 'FWD'];
      const lista = (p) => (L[p] || []).map((n) => (n === '__voce' ? nomeEu : n));
      let tv = null, escolha = null;
      return {
        nome: 'convocacao', fundo: '#14121c', nevoa: { cor: '#14121c', near: 30, far: 80 },
        luz: { ceu: '#ffe2b8', chao: '#4a3626', hi: 0.6, sol: '#ffe8c0', si: 0.62, sp: [2.5, 6, 4] },
        roupa: { eu: { camisa: '#f2d02a', calcao: '#2a2a3a', sola: '#f4f4f0' }, par: { camisa: '#3a6a9a', calcao: '#2a2a3a', sola: '#f4f4f0' }, parF: { camisa: '#e86a9a', calcao: '#3a3a5a', sola: '#f4f4f0' } },
        montar(E) { montarSala(E); tv = novaTV(E); },
        planos: [
          { leg: () => (par ? t(TX.abreJunto, par.nome) : tor ? t(TX.abreFinal, T(R.nome)) : T(TX.abre)), dur: 5,
            ini(E) { E.eu.poseFn = E.P.sentado({ x: par ? -0.5 : 0, z: 1.25, h: 0.47, yaw: NORTE, bE: [0.6, 0.15, 1.0], bD: [0.6, -0.15, 1.0] }); if (E.par) E.par.poseFn = E.P.sentado({ x: 0.55, z: 1.25, h: 0.47, yaw: NORTE, bE: [0.5, 0.15, 0.9], bD: [0.5, -0.15, 0.9] });
              tv.pintar(T(TX.tvConv), [T(R.nome) + (tor ? ' ' + R.ano : '')]); E.cam({ px: 2.9, py: 2.1, pz: 3.6, tx: -0.2, ty: 0.9, tz: -0.6 }); } },
          { leg: () => T(TX.tecnico),
            ini(E) { E.cam({ px: 1.75, py: 1.35, pz: 0.35, tx: -0.1, ty: 1.4, tz: -2.7 }); },
            async rodar(E) {
              await api.esperar(2200);
              for (const p of ORD) {
                const nomes = lista(p), suaPos = p === pos, rotulo = T(TX['pos_' + p]);
                if (suaPos) {                                                   // a posição dele: as reticências primeiro
                  tv.pintar(rotulo, []); E.leg(t(TX.suspense, rotulo));
                  E.cam({ px: -0.1, py: 1.05, pz: 0.2, tx: par ? -0.5 : 0, ty: 0.95, tz: 1.3 });   // o rosto dele, de frente
                  await api.esperar(2600);
                  E.cam({ px: 1.75, py: 1.35, pz: 0.35, tx: -0.1, ty: 1.4, tz: -2.7 });
                }
                tv.pintar(rotulo, nomes, conv && suaPos ? nomeEu : null); E.leg(t(TX.lista, rotulo, nomes.join(', ')));
                await api.esperar(suaPos ? 3600 : 2600);
              }
            } },
          { leg: '',
            ini(E) {
              if (conv) { E.eu.poseFn = E.P.pula({ x: par ? -0.5 : 0, z: 0.75, yaw: NORTE + 0.5 }); if (E.par) E.par.poseFn = E.P.pula({ x: 0.55, z: 0.75, yaw: NORTE - 0.6, vel: 7 }); }
              else {
                const triste = E.P.sentado({ x: par ? -0.5 : 0, z: 1.25, h: 0.47, yaw: NORTE, bE: [1.1, 0.2, 2.0], bD: [1.1, -0.2, 2.0] });
                E.eu.poseFn = (A, m, r, dt) => { triste(A, m, r, dt); usarCabeca(m, -0.45); };
                if (E.par) E.par.poseFn = E.P.sentado({ x: 0.42, z: 1.25, h: 0.47, yaw: NORTE + 0.35, bE: [0.9, 1.25, 0.8], bD: [0.5, -0.15, 0.9] });
              }
              E.cam({ px: 1.6, py: 1.6, pz: -0.9, tx: 0, ty: 0.85, tz: 1.1 });
              E.leg(conv ? (par ? t(TX.chamadoJunto, par.nome) : t(TX.chamado, nomeEu)) : (par ? t(TX.foraJunto, par.nome) : T(TX.fora)));
            },
            async rodar(E) {
              await api.esperar(3800);
              const ops = conv ? ['sonho', 'trabalho', 'demorou'] : ['tempo', 'respeito', 'perdem'];
              let i = 0; try { i = await Escolha.mostrar(T(TX.reacaoTit), ops.map((k) => T(TX['r_' + k]))); } catch (e) { i = 0; }
              escolha = ops[i] || ops[0]; s.reagir(W, escolha);
              E.leg('"' + T(TX['r_' + escolha]) + '"');
              await api.esperar(2600);
              E.leg(T(conv ? TX.depois_sim : TX.depois_nao));
              await api.esperar(2600);
            } },
        ],
      };
    }
    // ---------------------------------------------------------------- AS AÇÕES (o metropole chama com M.ocupado)
    async function agir() {
      const s = SL(), ev = pendente(); limpar(); if (!s || !ev) return;
      const d = dd(), W = ev.W, R = s.resumoJanela(W), nm = (k) => s.nome(k);
      if (ev.tipo === 'aviso') {
        const tor = R.tipo === 'mundial' || R.tipo === 'america';
        const txt = tor ? t(TX.avisoTor, T(R.nome), R.ano, fmtData(d, R.dConv), nm(R.sede)) : t(R.tipo === 'elim' ? TX.avisoElim : TX.avisoAmi, fmtData(d, R.dConv), R.adv.map(nm).join(', '));
        await C.card({ tit: T(TX.tit), txt, ops: [{ t: T(TX.ok), pri: true }] });
        s.marcar(W, 'aviso'); return;
      }
      if (ev.tipo === 'conv') {
        if (ev.atrasada) { await C.card({ tit: T(TX.tit), txt: T(R.conv ? TX.atrasadaSim : TX.atrasadaNao), ops: [{ t: T(TX.ok), pri: true }] }); s.marcar(W, 'cena'); return; }
        s.decidir(W);
        const par = M.forcaPar != null ? (M.forcaPar ? ((C.parCasa && C.parCasa()) || { id: 'lucia', nome: 'Lúcia' }) : null) : (C.parCasa ? C.parCasa() : null);   // (M.forcaPar: o teste força alguém em casa, como na viagem)
        let ok = false;
        if (M.fer && M.fer.rodarCena) { try { ok = await M.fer.rodarCena(cenaConvocacao(W, par), par); } catch (e) { console.warn('[Seleção] cena:', e); } }
        if (!ok) await C.card({ tit: T(TX.tit), txt: T(s.st(W).conv ? TX.atrasadaSim : TX.atrasadaNao), ops: [{ t: T(TX.ok), pri: true }] });
        s.marcar(W, 'cena');
        try { await s.entrevista(W); } catch (e) { console.warn('[Seleção] entrevista:', e); }
        return;
      }
      if (ev.tipo === 'jogo') {
        const J = ev.J, nosso = s.E().pais || s.PAIS, kc = J.casa ? nosso : J.adv, kf = J.casa ? J.adv : nosso;
        const comp = T(R.nome) + (J.fase && J.fase !== 'grupos' ? ' · ' + T(s.FASES[J.fase]) : J.grupo ? ' · ' + Tf('Grupo {0}', J.grupo) : '');
        let est = ''; try { const m = window.EstadiosA; est = m ? m.nome(s.estadioJogo(W, J)) : ''; } catch (e) { est = ''; }
        const i = await C.card({ tit: t(TX.jogoTit, comp), txt: t(TX.jogoTxt, C.hh(J.h), nm(kc), nm(kf), est || T(TX.tit)), ops: [{ t: T(TX.jogar), sub: T(TX.jogarSub), pri: true }, { t: T(TX.simular), sub: T(TX.simularSub) }] });
        const res = await s.jogar(W, J, i === 0);
        if (i === 0) { try { if (!M.mapa && !api.S().dentro) await C.abrirMapa(); } catch (e) { /* nada */ } try { await api.preto(false, 400); } catch (e) { /* nada */ } }   // (voltou da partida: o mapa e a tela de volta antes do placar)
        const nota = res && res.nota != null ? String((+res.nota).toFixed(1)).replace('.', ',') : '-';
        let txt = t(res && res.gols ? TX.resGol : TX.res, nm(nosso), res ? res.nos : 0, res ? res.eles : 0, nm(J.adv), nota);
        if (res && res.pen) txt += ' ' + t(TX.resPen, res.pen[0], res.pen[1]);
        await C.card({ tit: T(TX.resTit), txt, ops: [{ t: T(TX.ok), pri: true }] });
        return;
      }
      if (ev.tipo === 'fimTorneio') {
        const F = s.resumoTorneio(W), FA = s.FASES || {};
        let txt;
        if (F.campeao === F.nosso && F.conv) txt = t(TX.fimCamp, nm(F.campeao));
        else {
          const nos = F.ondeCaiu === 'vice' ? T(TX.vice) : F.ondeCaiu === 'terceiro' ? T(TX.terceiro) : F.ondeCaiu === 'grupos' ? T(TX.caiuGrupos) : F.ondeCaiu === 'campeao' ? '' : t(TX.caiuFase, T(FA[F.ondeCaiu] || F.ondeCaiu));
          txt = F.campeao === F.nosso ? t(TX.fimCamp, nm(F.campeao)) : t(TX.fimOutro, nm(F.campeao), nm(F.vice), nos);
        }
        await C.card({ tit: t(TX.fimTit, T(F.nome), F.ano), txt, ops: [{ t: T(TX.ok), pri: true }] });
        ev.tr.anunciado = true; s.marcar(W, 'fimAnunciado'); return;
      }
    }
    return { pendente, agir, limpar, cenaConvocacao, SL, dev: (o) => { const s = SL(); limpar(); return s ? s.dev(o) : null; } };
  }

  window.FutebolJS.registrarFase({ id: 'selecaoMetro', nome: 'A seleção na cidade grande', nucleoMinimo: '8.0.33', iniciar: async () => {}, criar, _tx: TX });
})();
