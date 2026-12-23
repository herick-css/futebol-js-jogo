/* =====================================================================
   FUTEBOL JS · feriasCenas.js · (8.0.29, pedido do Herick) AS CUTSCENES DAS FÉRIAS: PRAIA, ESQUI, PARAQUEDAS, MERGULHO E TREINO
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'feriasCenas' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o feriasMetro.js (rodarCena): cena(k) devolve o cenário { roupa, luz, fundo, nevoa, montar(E), planos }.
   - Cada cenário tem 3 planos (20 a 30 s no total). O mesmo cenário e as mesmas marcas servem para ir sozinho ou com quem mora
     junto (E.par): sozinho, o jogador fica na marca do meio; junto, os dois dividem as marcas.
   - E (o motor, feriasMetro.js): G() e malha(g) (a geometria numa malha só), tronco/prisma/domo/caixaGirada/arvore/nuvem/morro,
     extra() (figurantes fixos), prender(A, onde, fn) (objetos no corpo), anim(fn) (a cada quadro), cam(o), luz(L, fundo),
     P (as poses), eu, par, t(k, ...) (o texto com o "masc|fem" resolvido).
   - Coordenadas: x de oeste (-) a leste (+), z de norte (-) a sul (+); y para cima.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);

  const TX = {
    praia1: X('Férias na praia. O primeiro dia, pé na areia.', 'Holidays at the beach. Day one, feet in the sand.', 'Vacaciones en la playa. El primer día, con los pies en la arena.', 'Vacanze al mare. Il primo giorno, piedi nella sabbia.', 'Vacances à la plage. Premier jour, les pieds dans le sable.'),
    praia2: X('A água estava perfeita.', 'The water was perfect.', 'El agua estaba perfecta.', 'L’acqua era perfetta.', 'L’eau était parfaite.'),
    praia2j: X('A água estava perfeita. {0} não queria mais sair do mar.', 'The water was perfect. {0} didn’t want to leave the sea.', 'El agua estaba perfecta. {0} no quería salir del mar.', 'L’acqua era perfetta. {0} non voleva più uscire dal mare.', 'L’eau était parfaite. {0} ne voulait plus sortir de la mer.'),
    praia3: X('E o pôr do sol fechou o dia.', 'And the sunset closed the day.', 'Y la puesta de sol cerró el día.', 'E il tramonto ha chiuso la giornata.', 'Et le coucher de soleil a fini la journée.'),
    praia3j: X('E o pôr do sol, juntinho de {0}, fechou o dia.', 'And the sunset, side by side with {0}, closed the day.', 'Y la puesta de sol, junto a {0}, cerró el día.', 'E il tramonto, accanto a {0}, ha chiuso la giornata.', 'Et le coucher de soleil, tout près de {0}, a fini la journée.'),
    esqui1: X('Esqui na montanha. Lá de cima, a pista inteira pela frente.', 'Skiing in the mountains. From the top, the whole slope ahead.', 'Esquí en la montaña. Desde arriba, toda la pista por delante.', 'Sci in montagna. Da lassù, tutta la pista davanti.', 'Ski à la montagne. De là-haut, toute la piste devant soi.'),
    esqui2: X('E lá vai a descida!', 'And down we go!', '¡Y allá va la bajada!', 'E via con la discesa!', 'Et c’est parti pour la descente !'),
    esqui2j: X('E lá vai a descida, com {0} logo atrás!', 'And down we go, with {0} right behind!', '¡Y allá va la bajada, con {0} justo detrás!', 'E via con la discesa, con {0} subito dietro!', 'Et c’est parti pour la descente, avec {0} juste derrière !'),
    esqui3: X('No fim da tarde, chocolate quente na porta do chalé.', 'Late in the afternoon, hot chocolate at the chalet door.', 'Al final de la tarde, chocolate caliente en la puerta del chalé.', 'A fine pomeriggio, cioccolata calda davanti allo chalet.', 'En fin d’après-midi, chocolat chaud devant le chalet.'),
    paraq1: X('Salto de paraquedas. A porta do avião aberta, o coração a mil.', 'Skydiving. The plane door open, heart racing.', 'Salto en paracaídas. La puerta del avión abierta y el corazón a mil.', 'Lancio col paracadute. Il portellone aperto, il cuore a mille.', 'Saut en parachute. La porte de l’avion ouverte, le cœur à cent à l’heure.'),
    paraq2: X('Queda livre! O vento no rosto e o mundo lá embaixo.', 'Free fall! Wind in the face and the world far below.', '¡Caída libre! El viento en la cara y el mundo allá abajo.', 'Caduta libera! Il vento in faccia e il mondo laggiù.', 'Chute libre ! Le vent dans le visage et le monde tout en bas.'),
    paraq2j: X('Queda livre, de mãos dadas com {0}!', 'Free fall, holding hands with {0}!', '¡Caída libre, de la mano con {0}!', 'Caduta libera, mano nella mano con {0}!', 'Chute libre, main dans la main avec {0} !'),
    paraq3: X('O paraquedas abriu. Que vista! Agora é só pousar no alvo.', 'The parachute opened. What a view! Now just land on the target.', 'El paracaídas se abrió. ¡Qué vista! Ahora solo queda aterrizar en el blanco.', 'Il paracadute si è aperto. Che vista! Ora basta atterrare sul bersaglio.', 'Le parachute s’est ouvert. Quelle vue ! Il ne reste qu’à atterrir sur la cible.'),
    merg1: X('Mergulho em alto-mar. Equipamento conferido, é só cair na água.', 'Diving out at sea. Gear checked, time to drop into the water.', 'Buceo en alta mar. El equipo revisado, solo falta caer al agua.', 'Immersione in mare aperto. Attrezzatura controllata, si va in acqua.', 'Plongée en pleine mer. Le matériel vérifié, il n’y a plus qu’à basculer dans l’eau.'),
    merg2: X('Lá embaixo, o recife e os cardumes.', 'Down below, the reef and the schools of fish.', 'Allá abajo, el arrecife y los cardúmenes.', 'Laggiù, la barriera e i banchi di pesci.', 'Tout en bas, le récif et les bancs de poissons.'),
    merg2j: X('Lá embaixo, o recife e os cardumes, com {0} do lado.', 'Down below, the reef and the schools of fish, with {0} alongside.', 'Allá abajo, el arrecife y los cardúmenes, con {0} al lado.', 'Laggiù, la barriera e i banchi di pesci, con {0} accanto.', 'Tout en bas, le récif et les bancs de poissons, avec {0} à côté.'),
    merg3: X('E uma tartaruga passou bem do lado!', 'And a sea turtle swam right past!', '¡Y una tortuga pasó justo al lado!', 'E una tartaruga è passata proprio accanto!', 'Et une tortue est passée juste à côté !'),
    treino1: X('Férias com treino: a corrida começa antes do nascer do sol.', 'Holidays with training: the run starts before sunrise.', 'Vacaciones con entrenamiento: la carrera empieza antes de que salga el sol.', 'Vacanze con allenamento: la corsa inizia prima dell’alba.', 'Vacances avec entraînement : la course commence avant le lever du soleil.'),
    treino1j: X('Férias com treino: a corrida começa antes do nascer do sol, com {0} do lado.', 'Holidays with training: the run starts before sunrise, with {0} alongside.', 'Vacaciones con entrenamiento: la carrera empieza antes de que salga el sol, con {0} al lado.', 'Vacanze con allenamento: la corsa inizia prima dell’alba, con {0} accanto.', 'Vacances avec entraînement : la course commence avant le lever du soleil, avec {0} à côté.'),
    treino2: X('Flexões com o preparador físico contando cada uma.', 'Push-ups with the fitness coach counting every one.', 'Flexiones con el preparador físico contando cada una.', 'Flessioni con il preparatore atletico che le conta una per una.', 'Des pompes, avec le préparateur physique qui compte chacune.'),
    treino3: X('E finalização até o sol esquentar.', 'And shooting practice until the sun heats up.', 'Y definición hasta que el sol caliente.', 'E tiri in porta finché il sole non scalda.', 'Et des frappes au but jusqu’à ce que le soleil chauffe.'),
    treino3j: X('E finalização até o sol esquentar. {0} foi para o gol!', 'And shooting practice until the sun heats up. {0} went in goal!', 'Y definición hasta que el sol caliente. ¡{0} fue al arco!', 'E tiri in porta finché il sole non scalda. {0} ha fatto il portiere!', 'Et des frappes au but jusqu’à ce que le soleil chauffe. {0} a joué dans les buts !'),
  };
  const DIA = { ceu: '#d8e8f4', chao: '#9a8660', hi: 0.66, sol: '#fff0d8', si: 0.7, sp: [8, 20, 10] };
  const POR = { ceu: '#ffb07a', chao: '#6a4a3a', hi: 0.62, sol: '#ff9a4a', si: 0.7, sp: [-14, 5, -20] };

  // ================================================================ A PRAIA
  //   o mar ao norte (z < -4), a areia molhada, a areia seca com os guarda-sóis, os quiosques e os coqueiros ao sul, a orla ao fundo.
  //   Marcas: a chegada (do sudeste até a beira), o mar (z -6), as toalhas (x -1,2 e 0, z 2,4) com o guarda-sol entre elas.
  function praia() {
    return {
      roupa: { eu: { camisa: '#e8742a', calcao: '#e8742a', sola: '#e8c8a0', semCamisa: true }, par: { camisa: '#2a64b8', calcao: '#2a64b8', sola: '#e8c8a0', semCamisa: true }, parF: { camisa: '#e86a9a', calcao: '#e86a9a', sola: '#e8c8a0', semCamisa: true } },
      luz: Object.assign({}, DIA), fundo: '#8fd0f4', nevoa: { cor: '#cfe6f4', near: 120, far: 310 },
      montar(E) {
        const g = E.G();
        g.box(320, 0.3, 40, '#c4a872', 0, -0.3, 14);   // a areia seca (8.0.31: mais larga, até a névoa)
        let s = 99; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 260; i++) { const w = 0.25 + rnd() * 0.5, d = 0.25 + rnd() * 0.5, x = (rnd() - 0.5) * 60, z = -3 + rnd() * 24; g.quad([x, 0.012, z], [x + w, 0.012, z], [x + w, 0.012, z + d], [x, 0.012, z + d], rnd() < 0.5 ? '#b89c66' : '#ceb482', [0, 1, 0]); }   // as manchas da areia (8.0.31: só o topo)
        g.box(320, 0.3, 4, '#b89c68', 0, -0.32, -4);   // a areia molhada
        g.gt = 2; g.box(300, 0.2, 260, '#2478ae', 0, -0.36, -136);   // o mar (8.1.11: gt 2, água)
        g.gt = 5; for (let z = -9; z > -120; z -= 6) g.box(300, 0.02, 1.4, '#2c88bc', 0, -0.17, z); g.gt = 0;   // as faixas mais claras da água
        // o morro do outro lado da enseada e as ilhas no horizonte
        E.morro(g, -46, -95, 26, 14, ['#3f8a4a', '#4f9a52', '#2f7a42'], 5, 11); E.morro(g, 52, -110, 30, 18, ['#3f8a4a', '#4f9a52', '#2f7a42'], 5, 23);   /* (8.0.31: 5 degraus em vez de 7: a gente da praia ocupou o orçamento) */ E.morro(g, 12, -150, 14, 6, ['#4a8a6a', '#5a9a7a'], 5, 31);
        // a orla ao sul: o calçadão, a avenida e os prédios
        g.box(320, 0.25, 4, '#f2eee6', 0, -0.3, 27); for (let x = -70; x < 70; x += 1.6) g.quad([x, -0.04, 25], [x + 0.8, -0.04, 25], [x + 0.8, -0.04, 29], [x, -0.04, 29], '#2a2a2e', [0, 1, 0]);   // o calçadão de ondinhas (faixas; 8.0.31: só o topo)
        g.box(320, 0.1, 8, '#3a3c40', 0, -0.35, 33); for (let x = -150; x < 150; x += 7) g.box(3, 0.02, 0.2, '#f2f2ee', x, -0.29, 33);   // a avenida com as faixas
        g.box(320, 0.1, 60, '#8a8a84', 0, -0.4, 72);   // o bairro atrás dos prédios
        const PAL = ['#f4f0e6', '#d8e4ec', '#f2e2c8', '#e8d0c0', '#c8dce8'];
        for (let x = -112; x < 112; x += 6.5) { const h = 9 + rnd() * 16, w = 5.2; g.box(w, h, 5, PAL[Math.floor(rnd() * 5)], x, 0, 41); for (let y = 2; y < h - 1; y += 2.2) g.quad([x - w * 0.43, y, 38.46], [x + w * 0.43, y, 38.46], [x + w * 0.43, y + 0.9, 38.46], [x - w * 0.43, y + 0.9, 38.46], '#6a8aa4', [0, 0, -1]); }   // (8.0.31: as janelas só com a frente)
        // os coqueiros, os quiosques com o telhado de palha, o posto do salva-vidas, a rede de vôlei
        for (const [x, z, k] of [[-14, 15, 1.1], [-9, 18, 1.0], [8, 16, 1.15], [13, 19, 0.95], [-20, 20, 1.0], [19, 15, 1.05], [-3, 21, 0.9], [26, 21, 1.0]]) E.arvore(g, x, z, k, 'palma');
        for (const x of [-11, 10]) { g.box(3, 1.1, 2, '#c89a5a', x, 0, 12); g.box(3.2, 0.1, 2.2, '#8a5a2b', x, 1.1, 12); for (const dx of [-1.4, 1.4]) for (const dz of [-0.9, 0.9]) g.box(0.12, 2.3, 0.12, '#8a5a2b', x + dx, 0, 12 + dz); E.tronco(g, x, 2.3, 12, 2.6, 0.2, 1.2, '#d8b46a', 8); g.box(2.2, 0.5, 0.06, '#f4f0e6', x, 0.45, 10.98); }
        g.box(0.14, 2.4, 0.14, '#f4f4f0', 17.2, 0, 4.2); g.box(0.14, 2.4, 0.14, '#f4f4f0', 18.4, 0, 4.2); g.box(0.14, 2.4, 0.14, '#f4f4f0', 17.2, 0, 5.4); g.box(0.14, 2.4, 0.14, '#f4f4f0', 18.4, 0, 5.4);
        g.box(1.6, 0.14, 1.6, '#f4f4f0', 17.8, 2.4, 4.8); g.box(1.6, 1.0, 1.6, '#e8402f', 17.8, 2.54, 4.8); g.box(1.8, 0.12, 1.8, '#f4f4f0', 17.8, 3.54, 4.8);
        g.box(0.08, 2.4, 0.08, '#f4f4f0', 21.8, 0, 11); g.box(0.08, 2.4, 0.08, '#f4f4f0', 26.2, 0, 11); g.box(4.4, 0.8, 0.03, '#f4f4f0', 24, 1.6, 11); for (let x = 22; x < 26.1; x += 0.4) g.box(0.02, 0.8, 0.035, '#c8c8c0', x, 1.6, 11);   // a rede de vôlei (longe das câmeras)
        // os guarda-sóis dos outros banhistas (cores fortes) e as toalhas
        const gs = (x, z, c1, c2) => { g.box(0.07, 2.1, 0.07, '#f4f4f0', x, 0, z); for (let i = 0; i < 8; i++) { const a0 = i / 8 * Math.PI * 2, a1 = (i + 1) / 8 * Math.PI * 2, r = 1.15, y = 2.0; g.tri([x, y + 0.35, z], [x + Math.cos(a0) * r, y, z + Math.sin(a0) * r], [x + Math.cos(a1) * r, y, z + Math.sin(a1) * r], i % 2 ? c1 : c2, [0, 1, 0]); g.tri([x, y + 0.34, z], [x + Math.cos(a1) * r, y - 0.01, z + Math.sin(a1) * r], [x + Math.cos(a0) * r, y - 0.01, z + Math.sin(a0) * r], i % 2 ? c1 : c2, [0, -1, 0]); } };
        for (const [x, z, c1, c2] of [[-9, 4, '#e8402f', '#f4f4f0'], [-15, 7, '#2a64b8', '#f2c230'], [9, 5, '#3fa36a', '#f4f4f0'], [15, 9, '#7a4fb0', '#f2c230'], [-20, 3, '#f2c230', '#e8742a'], [21, 2, '#e86a9a', '#f4f4f0']]) { gs(x, z, c1, c2); g.box(0.8, 0.02, 1.7, c1, x + 0.9, 0, z + 0.4); }
        gs(-0.6, 2.0, '#f2c230', '#2a64b8');   // o nosso guarda-sol, entre as duas toalhas
        g.box(1.8, 0.025, 0.8, '#e8402f', -1.1, 0, 2.6); for (let i = 0; i < 4; i++) g.box(0.12, 0.026, 0.8, '#f4f4f0', -1.8 + i * 0.45, 0, 2.6);   // a toalha listrada (de comprido em x: deitado de lado para a câmera)
        g.box(0.8, 0.025, 1.8, '#2a9ab0', 0.15, 0, 2.6); g.box(0.4, 0.3, 0.3, '#3a6ad8', 0.9, 0, 3.6); g.box(0.42, 0.06, 0.32, '#f4f4f0', 0.9, 0.3, 3.6);   // a outra toalha e o isopor
        E.malha(g);
        // as ondas: duas faixas de espuma que vêm e voltam na beira
        const go = E.G(); go.box(300, 0.04, 0.5, '#f4fbff', 0, -0.16, 0); go.box(300, 0.03, 0.3, '#dff2ff', 0, -0.16, -1.3);
        const ondas = E.malha(go); E.anim((dt, t) => { ondas.position.z = -5.2 + Math.sin(t * 0.9) * 0.6; });
        // o sol do fim de tarde (só aparece no último plano)
        const gsol = E.G(); E.prisma(gsol, 0, 0, 0, 6, 0.2, '#ffd27a', 16); E.prisma(gsol, 0, 0.2, 0, 4.6, 0.2, '#fff0b0', 16); const sol = E.malhaLuz(gsol); sol.rotation.x = Math.PI / 2; sol.position.set(-22, 6, -150); sol.visible = false;
        const gn = E.G(); E.nuvem(gn, -60, 22, -150, 4, '#ffd0b0'); E.nuvem(gn, 20, 30, -160, 5, '#ffc0a8'); E.nuvem(gn, 70, 24, -150, 3.5, '#ffd8c0'); const nuv = E.malhaLuz(gn); nuv.visible = false;
        const gd = E.G(); E.nuvem(gd, -50, 26, -150, 4); E.nuvem(gd, 30, 34, -160, 5); E.nuvem(gd, 80, 28, -150, 3.5); const nuvDia = E.malha(gd);
        E.praia = { sol, nuv, nuvDia };
        // (8.0.31) a praia cheia: banhistas na areia (deitados, sentados, em pé), gente na água até a cintura, o calçadão com quem passeia
        const gm = E.G(), fora = [[0.4, 8.5, 1.8, 11.5], [-3.2, 1.2, 0.8, 7.0], [-1.5, 3.5, -3.5, 1.8]];   // (o caminho dos dois na chegada, as toalhas e a frente da câmera do pôr do sol)
        E.multidao(gm, 38, -34, 34, -2.6, 20, { sem: 3, fora, poses: ['deitado', 'deitado', 'sentado', 'sentado', 'pe', 'braco'] });
        E.multidao(gm, 13, -30, 30, -18, -6.5, { sem: 5, fora: [[-6, 6, -15, -6]], poses: ['pe', 'braco'], y: -0.75 });   // na água (o mar fica na cintura)
        E.multidao(gm, 10, -50, 50, 26, 28.5, { sem: 9, poses: ['pe'] });
        for (const [x, z] of [[-30, 6], [24, 8], [-36, 15], [32, 16], [-24, 10]]) { g.box(0.8, 0.02, 1.7, '#f2c230', x + 0.6, 0, z); }   // mais toalhas
        for (const [x, z, c] of [[-26, -40, '#f4f4f0'], [18, -55, '#e8402f'], [44, -70, '#f4f4f0']]) { gm.box(3.2, 0.5, 1.1, c, x, -0.3, z); gm.box(0.08, 4, 0.08, '#8a8a8a', x, 0.2, z); gm.tri([x + 0.1, 0.4, z], [x + 0.1, 4.0, z], [x + 1.6, 0.5, z], '#f4f4f0', [0, 0, 1]); gm.tri([x + 0.1, 0.4, z], [x + 1.6, 0.5, z], [x + 0.1, 4.0, z], '#f4f4f0', [0, 0, -1]); }   // os veleiros
        gm.box(30, 4, 6, '#d8dce2', 70, -0.3, -175); gm.box(10, 4, 5, '#f4f4f0', 76, 3.7, -175);   // o navio lá longe
        E.malha(gm);
        // o vendedor de mate (com o galão) passeia pela areia longe da chegada; o corredor vai pela beira
        const vd = E.extra(318, false, ['#f2c230', '#f2c230', '#f4f4f0', '#3a3a40'], -24, 13, LESTE); if (vd) { E.prender(vd, 'maoD', (gg) => { gg.box(0.26, 0.4, 0.26, '#d8d8d0', 0.06, -0.48, 0.04); gg.box(0.27, 0.06, 0.27, '#e8402f', 0.06, -0.3, 0.04); }); E.passeio(vd, [[-24, 13], [-6.5, 13.5], [-15, 18]], 0.9); }
        const cr = E.extra(319, true, ['#e8402f', '#1c1c22', '#f4f4f0', '#f4f4f0'], -30, -2.2, LESTE); if (cr) E.passeio(cr, [[-34, -2.2], [-8, -2.0]], 1.4);
        // os banhistas: dois deitados nas toalhas e um em pé, longe das marcas
        const b1 = E.extra(311, true, ['#e86a9a', '#e86a9a', '#f4f4f0', '#e8c8a0'], -8.1, 4.4, SUL); if (b1) b1.poseFn = E.P.deitado({ x: -8.1, z: 4.4, yaw: NORTE });
        const b2 = E.extra(312, false, ['#2a64b8', '#2a64b8', '#f4f4f0', '#e8c8a0'], 15.9, 9.4, SUL); if (b2) b2.poseFn = E.P.sentadoChao({ x: 15.9, z: 9.4, yaw: NORTE });
        const b3 = E.extra(313, false, ['#f4f4f0', '#3fa36a', '#f4f4f0', '#e8c8a0'], 10.4, 4.2, OESTE); if (b3) b3.poseFn = E.P.pe({ x: 10.4, z: 4.2, yaw: OESTE + 0.4 });
      },
      planos: [
        { leg: TX.praia1, dur: 8,   // 1. a chegada: os dois andam pela areia até a beira
          ini(E) {
            const j = !!E.par;
            E.eu.x = 6.2; E.eu.z = 10.5; E.eu.yaw = E.eu.yawAlvo = yawPara(-4.6, -7.3);
            if (j) { E.par.x = 7.1; E.par.z = 10.25; E.par.yaw = E.par.yawAlvo = yawPara(-4.6, -7.3); }
            const meio = () => (j ? { x: (E.eu.x + E.par.x) / 2, z: (E.eu.z + E.par.z) / 2 } : { x: E.eu.x, z: E.eu.z });
            E.cam(() => { const m = meio(); return { px: m.x + 1.3, py: 1.8, pz: m.z + 4.6, tx: m.x - 0.7, ty: 1.0, tz: m.z - 1.4 }; });   // (atrás e do lado: os dois andando para o mar)
          },
          async rodar(E) {
            const j = !!E.par;
            E.api.andar(E.eu, [[1.6, 3.2]], 1.15).catch(() => {}); if (j) E.api.andar(E.par, [[2.5, 2.95]], 1.15).catch(() => {});
            await E.esperar(6500);
            E.eu.yawAlvo = NORTE; if (j) E.par.yawAlvo = NORTE + 0.2;
            await E.esperar(1500);
          } },
        { leg: (E) => (E.par ? E.t(TX.praia2j, E.par.nomePar) : E.t(TX.praia2)), dur: 8,   // 2. o mar: nadando (e o par pulando onda)
          ini(E) {
            const j = !!E.par;
            E.eu.poseFn = E.P.nadar({ x: j ? -2.6 : -1.9, z: -10.5, yaw: LESTE, vx: 0.3, dur: 8, y: -0.08 });
            if (j) E.par.poseFn = E.P.pula({ x: 1.5, z: -11.9, yaw: SUL + 0.45, y: -0.62, vel: 4 });
            E.cam({ px: 3.0, py: 1.15, pz: -7.0, tx: -0.6, ty: 0.15, tz: -11.0 });
          } },
        { leg: (E) => (E.par ? E.t(TX.praia3j, E.par.nomePar) : E.t(TX.praia3)), dur: 9,   // 3. o pôr do sol: deitado na toalha; o par sentado do lado
          ini(E) {
            const j = !!E.par;
            E.luz(Object.assign({}, POR), '#f4a06a'); E.praia.sol.visible = true; E.praia.nuv.visible = true; E.praia.nuvDia.visible = false;
            if (j) {
              E.eu.poseFn = E.P.sentadoChao({ x: -1.35, z: 2.75, yaw: NORTE, joelho: true }); E.par.poseFn = E.P.sentadoChao({ x: -0.3, z: 2.8, yaw: NORTE, joelho: true });
              E.cam({ px: 1.4, py: 1.25, pz: 5.4, tx: -1.2, ty: 0.9, tz: -4.0 });
            } else {
              E.eu.poseFn = E.P.deitado({ x: -0.75, z: 2.6, yaw: LESTE, nuca: true });
              E.cam({ px: -1.9, py: 2.3, pz: 6.4, tx: -1.0, ty: -0.2, tz: -3.0 });
            }
          } },
      ],
    };
  }

  // ================================================================ O ESQUI
  //   a pista desce para o sul (z cresce): o alto em z < -32 (H = 11,2), a descida até z -4 e o vale com o chalé (x 7, z 12).
  //   Marcas: o alto (x -0,6 e 0,8, z -34), a descida (de z -30 a 0, em S), o banco do chalé (x 6,4 a 7,5, z 9).
  function esqui() {
    const H = (x, z) => (z >= -4 ? 0 : z > -32 ? (-4 - z) * 0.4 : 11.2 + (-32 - z) * 0.05) + Math.max(0, Math.abs(x) - 7) * 0.35;
    const esquis = (E, A, cor) => { if (A.esquis) return; const g = E.G(); for (const z of [-0.12, 0.12]) { g.box(1.55, 0.03, 0.1, cor, 0.1, 0.0, z); g.box(0.16, 0.07, 0.1, cor, 0.92, 0.0, z); } A.esquis = E.malha(g); };
    const gorro = (E, A, cor, cor2) => E.prender(A, 'cabeca', (g) => { g.box(0.64, 0.38, 0.64, cor, -0.02, 0.34, 0); g.box(0.66, 0.08, 0.66, cor2, -0.02, 0.32, 0); g.box(0.14, 0.12, 0.14, cor2, -0.02, 0.72, 0); g.box(0.06, 0.1, 0.5, '#1c1c1f', 0.29, 0.3, 0); g.box(0.04, 0.07, 0.44, '#f2a03a', 0.32, 0.315, 0); });
    const caneca = (E, A, cor) => E.prender(A, 'maoD', (g) => { g.box(0.13, 0.14, 0.13, cor, 0.06, -0.30, 0.13); g.box(0.11, 0.012, 0.11, '#6a4428', 0.06, -0.16, 0.13); });
    return {
      roupa: { eu: { camisa: '#e8402f', calcao: '#1c1c2e', sola: '#2a2a2e' }, par: { camisa: '#2a64b8', calcao: '#1c1c2e', sola: '#2a2a2e' }, parF: { camisa: '#e86a9a', calcao: '#2a2a3a', sola: '#2a2a2e' } },
      luz: { ceu: '#e8f2fc', chao: '#a8b4c4', hi: 0.7, sol: '#fffaf0', si: 0.75, sp: [6, 22, 12] }, fundo: '#9cc8ec', nevoa: { cor: '#c8dcec', near: 70, far: 240 },
      montar(E) {
        const g = E.G(); let s = 41; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        // a encosta: uma grade de quadrados seguindo a altura (a pista mais branca, as bordas mais azuladas)
        for (let x = -45; x < 45; x += 3) for (let z = -75; z < 40; z += 3) {
          const cor = Math.abs(x + 1.5) < 7 ? ((x / 3 + z / 3) % 2 ? '#f6f9fc' : '#eef4fa') : ((x / 3 + z / 3) % 2 ? '#e2ecf6' : '#dbe6f2');
          g.quad([x, H(x, z), z], [x + 3, H(x + 3, z), z], [x + 3, H(x + 3, z + 3), z + 3], [x, H(x, z + 3), z + 3], cor, [0, 1, 0]);
        }
        // os pinheiros dos dois lados da pista e as pedras
        for (let i = 0; i < 44; i++) { const lado = rnd() < 0.5 ? -1 : 1, x = lado * (9.5 + rnd() * 15), z = -72 + rnd() * 105; E.arvore(g, x, z, 0.9 + rnd() * 0.6, 'pinho', H(x, z) - 0.1); }   // os de perto da pista
        for (let i = 0; i < 40; i++) { const lado = rnd() < 0.5 ? -1 : 1, x = lado * (25 + rnd() * 16), z = -72 + rnd() * 105; E.arvore(g, x, z, 1.0 + rnd() * 0.6, 'cone', H(x, z) - 0.1); }   // os de longe: um cone só
        for (let i = 0; i < 18; i++) { const x = (rnd() < 0.5 ? -1 : 1) * (8 + rnd() * 20), z = -60 + rnd() * 80; g.box(0.8 + rnd(), 0.5 + rnd() * 0.5, 0.8 + rnd(), '#6a6e78', x, H(x, z) - 0.2, z); }
        // as montanhas em volta (picos com neve)
        for (const [x, z, r, h] of [[-70, -150, 45, 70], [-10, -175, 55, 90], [60, -155, 48, 75], [110, -110, 40, 60], [-120, -90, 45, 55], [-40, 150, 50, 55], [40, 160, 45, 50], [120, 120, 40, 45], [-130, 100, 40, 45]]) {
          E.tronco(g, x, -2, z, r, 0, h, '#7a8696', 7, x * 0.1); E.tronco(g, x, -2 + h * 0.55, z, r * 0.45 + 0.5, 0, h * 0.45, '#f4f8fc', 7, x * 0.1);
        }
        // o teleférico: as torres, o cabo e as cadeirinhas (andam)
        const LX = -12, Lz0 = -38, Lz1 = 8, cab = (z) => H(LX, z) + 6.2;
        for (let z = Lz0; z <= Lz1; z += 9.2) { g.box(0.35, cab(z) - H(LX, z), 0.35, '#5a6470', LX, H(LX, z), z); g.box(2.2, 0.2, 0.25, '#5a6470', LX, cab(z) - 0.1, z); }
        for (const dx of [-1, 1]) E.barra(g, [LX + dx, cab(Lz0), Lz0], [LX + dx, cab(Lz1), Lz1], 0.05, '#2a2a2e');
        g.box(3, 2.4, 3, '#8a5a2b', LX, H(LX, Lz0), Lz0 - 2); g.box(3.4, 0.3, 3.4, '#f4f8fc', LX, H(LX, Lz0) + 2.4, Lz0 - 2);   // a estação lá em cima
        E.malha(g);
        const cadeiras = []; for (let i = 0; i < 10; i++) { const gc = E.G(); gc.box(0.05, 1.3, 0.05, '#2a2a2e', 0, -1.3, 0); gc.box(0.9, 0.08, 0.5, '#d83a3a', 0, -1.35, 0); gc.box(0.9, 0.45, 0.06, '#d83a3a', 0, -1.35, -0.22); if (i % 2) { E.gente(gc, -0.2, 0.02, NORTE, { s: 600 + i, pose: 'banco', h: 0.45, y: -1.27 - 0.45, k: 0.8 }); if (i % 4 === 1) E.gente(gc, 0.2, 0.02, NORTE, { s: 650 + i, pose: 'banco', h: 0.45, y: -1.27 - 0.45, k: 0.8 }); }   /* (8.0.31) gente subindo nas cadeirinhas */ cadeiras.push({ m: E.malha(gc), u: i / 10, lado: i % 2 ? 1 : -1 }); }   // (as cadeirinhas: uma malha cada, andam no cabo)
        E.anim((dt, t) => { for (const c of cadeiras) { const u = (c.u + t * 0.018 * c.lado + 2) % 1, z = c.lado > 0 ? Lz1 + (Lz0 - Lz1) * u : Lz0 + (Lz1 - Lz0) * u; c.m.position.set(LX + c.lado, cab(z), z); } });
        // o chalé no vale: as paredes de madeira, o telhado com neve, a porta, as janelas acesas, a chaminé com fumaça e o banco
        const gh = E.G(), CX = 7, CZ = 12.2;
        gh.box(7, 3, 5, '#8a5a2b', CX, 0, CZ); for (let y = 0.3; y < 3; y += 0.45) gh.box(7.04, 0.05, 5.04, '#6a4428', CX, y, CZ);
        gh.quad([CX - 3.9, 3, CZ - 2.9], [CX + 3.9, 3, CZ - 2.9], [CX + 3.9, 5.0, CZ], [CX - 3.9, 5.0, CZ], '#f4f8fc', [0, 1, -1]); gh.quad([CX - 3.9, 3, CZ + 2.9], [CX + 3.9, 3, CZ + 2.9], [CX + 3.9, 5.0, CZ], [CX - 3.9, 5.0, CZ], '#f4f8fc', [0, 1, 1]);
        gh.tri([CX - 3.5, 3, CZ - 2.5], [CX - 3.5, 3, CZ + 2.5], [CX - 3.5, 4.9, CZ], '#7a4a24', [-1, 0, 0]); gh.tri([CX + 3.5, 3, CZ - 2.5], [CX + 3.5, 3, CZ + 2.5], [CX + 3.5, 4.9, CZ], '#7a4a24', [1, 0, 0]);
        gh.box(1.1, 2.0, 0.08, '#4a2a14', CX + 1.9, 0, CZ - 2.52); gh.box(0.6, 0.6, 0.6, '#5a5a60', CX - 2.2, 4.2, CZ + 0.8); gh.box(0.7, 1.6, 0.7, '#6a6a70', CX - 2.2, 3.2, CZ + 0.8);
        gh.box(2.3, 0.08, 0.45, '#6a4428', CX - 0.1, 0.44, CZ - 3.2); gh.box(2.3, 0.5, 0.07, '#6a4428', CX - 0.1, 0.5, CZ - 2.95); for (const dx of [-1, 1]) gh.box(0.08, 0.44, 0.4, '#3a2a1a', CX - 0.1 + dx, 0, CZ - 3.2);
        for (const [x, z] of [[-6, 16], [-3, 18], [16, 15], [19, 9]]) E.arvore(gh, x, z, 1.2, 'pinho', H(x, z));
        E.malha(gh);
        const gj = E.G(); for (const dx of [-2.2, 0.0]) { gj.box(1.0, 0.8, 0.04, '#ffd890', CX + dx - 0.2, 1.2, CZ - 2.53); gj.box(0.06, 0.8, 0.05, '#6a4428', CX + dx - 0.2, 1.2, CZ - 2.55); }
        E.malhaLuz(gj);
        E.particulas({ n: 22, s: 0.25, cor: '#b8bcc4', x0: CX - 2.6, x1: CX - 1.8, y0: 4.8, y1: 9, z0: CZ + 0.4, z1: CZ + 1.2, vy: 0.5, balanca: 0.4 });   // a fumaça da chaminé
        E.esq = { H, CX, CZ };
        // (8.0.31) a estação cheia: esquiadores parados nas bordas da pista, a fila do teleférico, gente no vale e no chalé; as bandeirinhas
        //   da pista, o boneco de neve, o trenó e o suporte dos esquis
        const gm = E.G(), roupaN = ['#e8402f', '#2a64b8', '#f2c230', '#3fa36a', '#7a4ab8', '#e86a9a', '#1c1c2e', '#f4f4f0'];
        let sm = 77; const rm = () => (sm = (sm * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 15; i++) { const lado = rm() < 0.5 ? -1 : 1, x = lado > 0 ? 9.0 + rm() * 4 : -4.5 - rm() * 5, z = -34 + rm() * 28;   /* (do lado da câmera da descida, mais longe: ela passa em x até 5,5) */ E.gente(gm, x, z, rm() * 6.28, { s: 700 + i, camisa: roupaN[i % roupaN.length], calca: '#2a2a3a', y: H(x, z) - 0.05 }); for (const dz of [-0.12, 0.12]) gm.box(1.5, 0.03, 0.1, '#2a2a2e', x, H(x, z), z + dz); }
        for (let i = 0; i < 5; i++) E.gente(gm, LX + 1.6 + (i % 2) * 0.7, Lz0 - 4 - i * 0.9, NORTE, { s: 760 + i, camisa: roupaN[(i + 3) % roupaN.length], calca: '#2a2a3a', y: H(LX, Lz0 - 4) });   // a fila lá em cima
        E.multidao(gm, 11, -14, 22, 4, 24, { sem: 21, fora: [[3.0, 11.5, 6.5, 15.5], [-2, 10, -4, 9.5]], poses: ['pe', 'pe', 'braco', 'sentado'] });   // o vale (fora do banco do chalé e da chegada da descida)
        for (let z = -30; z < -4; z += 4) for (const sx of [-1, 1]) { const x = sx * 6.2 + (z % 8 ? 0.4 : -0.4); gm.box(0.05, 1.1, 0.05, '#2a2a2e', x, H(x, z), z); gm.box(0.03, 0.45, 0.4, (z / 4) % 2 ? '#e8402f' : '#2a64b8', x, H(x, z) + 0.6, z + 0.2); }   // as bandeirinhas
        gm.box(0.9, 0.8, 0.9, '#f8fbff', 0.6, 0, 18); gm.box(0.65, 0.6, 0.65, '#f8fbff', 0.6, 0.8, 18); gm.box(0.45, 0.45, 0.45, '#f8fbff', 0.6, 1.4, 18); gm.box(0.18, 0.06, 0.06, '#e8742a', 0.88, 1.6, 18); gm.box(0.5, 0.12, 0.5, '#1c1c22', 0.6, 1.85, 18); gm.box(0.32, 0.26, 0.32, '#1c1c22', 0.6, 1.97, 18); gm.box(0.08, 0.5, 0.08, '#6a4428', 0.6, 1.0, 18.55);   // o boneco de neve (cenoura, cartola, braço de galho)
        gm.box(1.2, 0.1, 0.5, '#c8202e', 12.5, 0.2, 14); for (const dz of [-0.2, 0.2]) gm.box(1.3, 0.08, 0.06, '#5a5a60', 12.5, 0.05, 14 + dz);   // o trenó
        gm.box(2.6, 0.1, 0.12, '#6a4428', 11, 1.4, 9.7); for (const dx of [-1.2, 1.2]) gm.box(0.12, 1.5, 0.12, '#6a4428', 11 + dx, 0, 9.7); for (let i = 0; i < 6; i++) gm.box(0.1, 1.6, 0.04, roupaN[i], 10.0 + i * 0.4, 0, 9.85);   // o suporte dos esquis
        E.malha(gm);
        // dois esquiadores lá longe na pista (parados no meio da descida) e a fila do teleférico
        const s1 = E.extra(401, false, ['#3fa36a', '#1c1c2e', '#f4f4f0', '#2a2a2e'], 3.5, -16, SUL); if (s1) { esquis(E, s1, '#2a2a2e'); s1.poseFn = E.P.esquiPe({ x: 3.5, y: H(3.5, -16), z: -16, yaw: SUL + 0.5, incl: -0.38 }); }
        const s2 = E.extra(402, true, ['#f2c230', '#2a2a3a', '#f4f4f0', '#2a2a2e'], -4.2, -9, SUL); if (s2) { esquis(E, s2, '#e8402f'); s2.poseFn = E.P.esquiPe({ x: -4.2, y: H(-4.2, -9), z: -9, yaw: SUL - 0.6, incl: -0.38 }); }
      },
      planos: [
        { leg: TX.esqui1, dur: 8,   // 1. lá no alto: os dois com os esquis, olhando a pista
          ini(E) {
            const j = !!E.par, H = E.esq.H;
            gorro(E, E.eu, '#f2c230', '#1c1c2e'); esquis(E, E.eu, '#1c1c2e');
            if (j) { gorro(E, E.par, '#f4f4f0', '#2a64b8'); esquis(E, E.par, '#e8402f'); }
            E.eu.poseFn = E.P.esquiPe({ x: j ? -0.6 : 0, y: H(0, -34), z: -34, yaw: SUL });
            if (j) E.par.poseFn = E.P.esquiPe({ x: 0.8, y: H(0, -34), z: -34.2, yaw: SUL - 0.15 });
            E.cam({ px: 0.4, py: H(0, -38.5) + 2.0, pz: -38.5, tx: 0.1, ty: H(0, -26) + 0.8, tz: -26 });
          } },
        { leg: (E) => (E.par ? E.t(TX.esqui2j, E.par.nomePar) : E.t(TX.esqui2)), dur: 9,   // 2. a descida em S (a câmera vai na frente, olhando para cima)
          ini(E) {
            const j = !!E.par, H = E.esq.H;
            const caminho = (x0, z0, fase, atraso) => (t) => { const k = Math.max(0, t - atraso), w = 1.25, x = x0 + Math.sin(k * w + fase) * 2.6, z = z0 + k * 3.4, dx = 2.6 * w * Math.cos(k * w + fase); return { x, z, y: H(x, z), yaw: Math.atan2(-3.4, dx), curva: -Math.cos(k * w + fase) * 0.9, incl: -0.38 }; };
            E.eu.poseFn = E.P.esqui({ f: caminho(0, -30, 0, 0) });
            if (j) E.par.poseFn = E.P.esqui({ f: caminho(1.6, -33, -1.0, 0) });
            const ini = { x: 0, y: H(0, -30), z: -30 };
            E.cam(() => { const p = E.eu.esq || ini; return { px: p.x + 2.4, py: H(p.x + 2.4, p.z + 6.5) + 1.7, pz: p.z + 6.5, tx: p.x - 0.2, ty: p.y + 1.1, tz: p.z - 1.5 }; });
          } },
        { leg: TX.esqui3, dur: 8,   // 3. o chalé: sentado no banco com a caneca, a neve caindo
          ini(E) {
            const j = !!E.par, X0 = E.esq.CX - 0.1, Z0 = E.esq.CZ - 3.2;
            E.luz({ ceu: '#ffd8b4', chao: '#8a96a8', hi: 0.62, sol: '#ffc890', si: 0.6, sp: [-12, 7, 8] }, '#e8b8a4'); E.nevoa('#e8c4b4', 60, 220);
            for (const A of [E.eu, E.par]) if (A && A.esquis) A.esquis.visible = false;
            caneca(E, E.eu, '#f4f4f0'); if (j) caneca(E, E.par, '#2a64b8');
            const bD = [1.15, -0.12, 1.55];
            E.eu.poseFn = E.P.sentado({ x: j ? X0 - 0.55 : X0, z: Z0, yaw: NORTE, h: 0.52, bD });
            if (j) E.par.poseFn = E.P.sentado({ x: X0 + 0.55, z: Z0, yaw: NORTE, h: 0.52, bD });
            if (!E.esq.neve) E.esq.neve = E.particulas({ n: 160, s: 0.07, cor: '#ffffff', x0: X0 - 6, x1: X0 + 6, y0: 0, y1: 6, z0: Z0 - 2.6, z1: Z0 + 1.5, vy: -0.7, balanca: 0.5 });
            E.cam({ px: X0 + 0.3, py: 1.35, pz: Z0 - 3.6, tx: X0, ty: 1.0, tz: Z0 + 0.4 });
          } },
      ],
    };
  }

  // ================================================================ O PARAQUEDAS
  //   o avião lá em cima (o chão da cabine em y 60, a porta aberta do lado sul), a queda livre (y 45, as nuvens subindo) e o pouso
  //   no campo (o alvo em x 0, z 0), com a plantação em volta. Marcas: a porta (x 0,6 e 1,4, z 0,95), a queda (x 0, z 0 e 1,2).
  function paraq() {
    const AV = 60;
    const capacete = (E, A, cor) => E.prender(A, 'cabeca', (g) => { g.box(0.62, 0.36, 0.64, cor, -0.04, 0.3, 0); g.box(0.66, 0.06, 0.66, '#1c1c1f', -0.04, 0.28, 0); g.box(0.06, 0.12, 0.52, '#1c1c1f', 0.29, 0.26, 0); g.box(0.04, 0.09, 0.46, '#7ad0f0', 0.32, 0.275, 0); });
    const mochila = (E, A) => E.prender(A, 'tronco', (g) => { g.box(0.16, 0.5, 0.42, '#2a2a2e', -0.25, 0.82, 0); g.box(0.04, 0.5, 0.06, '#f2c230', 0.17, 0.82, -0.18); g.box(0.04, 0.5, 0.06, '#f2c230', 0.17, 0.82, 0.18); });
    function velame(E, A, c1, c2) {
      if (A.velame) return; const g = E.G(), n = 7, sp = 6.4;
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n - 0.5, z = u * sp, y = 5.4 - u * u * 3.2, ang = u * 1.1; const c = i % 2 ? c1 : c2;
        g.box(2.2, 0.32, sp / n + 0.02, c, 0, y, z); g.box(2.2, 0.04, sp / n + 0.02, '#f4f4f0', 0, y - 0.04, z);
        if (i === 0 || i === n - 1 || i === 3) for (const x of [-0.8, 0.8]) E.barra(g, [x, y - 0.05, z], [x * 0.15, 1.45, z * 0.05], 0.02, '#e8e8e0'); }
      A.velame = E.malha(g);
    }
    function plantacao(g, rnd) {
      const C = ['#6aa84f', '#8ab84a', '#c9b858', '#5a9a42', '#a8c060', '#d8c070', '#7ab04c'];
      for (let x = -160; x < 160; x += 20) for (let z = -160; z < 160; z += 20) { if (Math.abs(x + 10) < 14 && Math.abs(z + 10) < 14) continue; g.box(19.6, 0.1, 19.6, C[Math.floor(rnd() * C.length)], x + 10, -0.12, z + 10); }
      g.gt = 2; g.box(320, 0.08, 6, '#3a8ac8', 0, -0.1, -48); g.gt = 0; g.box(320, 0.12, 3, '#9a9488', 0, -0.1, 30);   // o rio e a estrada
      for (let i = 0; i < 40; i++) { const x = (rnd() - 0.5) * 300, z = (rnd() - 0.5) * 300; if (Math.hypot(x, z) > 20) g.box(3 + rnd() * 3, 2 + rnd() * 2, 3 + rnd() * 3, '#3f7a3a', x, 0, z); }
    }
    return {
      roupa: { eu: { camisa: '#2a64b8', calcao: '#2a64b8', sola: '#2a2a2e' }, par: { camisa: '#e8742a', calcao: '#e8742a', sola: '#2a2a2e' } },
      luz: { ceu: '#e4f0fc', chao: '#8aa070', hi: 0.72, sol: '#fffaf0', si: 0.78, sp: [8, 30, 10] }, fundo: '#8ec4ee', nevoa: { cor: '#c4dcf0', near: 90, far: 310 },
      montar(E) {
        let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        const g = E.G(); plantacao(g, rnd);
        // o campo de pouso: a grama cortada, o alvo, a biruta e o hangar
        g.box(28, 0.1, 28, '#7ac05a', -10, -0.1, -10); for (let r = 6; r > 0; r -= 2) E.prisma(g, 0, -0.04 + (6 - r) * 0.004, 0, r, 0.02, r % 4 === 2 ? '#f4f4f0' : '#e8742a', 16);
        g.box(0.6, 0.03, 5, '#f4f4f0', 0, -0.0, 0); g.box(5, 0.03, 0.6, '#f4f4f0', 0, -0.0, 0);
        g.box(0.1, 4, 0.1, '#c9ced4', -8, 0, -6); E.tronco(g, -8, 3.6, -6, 0.3, 0.1, 1.4, '#e8742a', 6); g.box(10, 4.5, 8, '#c9ced4', -18, 0, -14); g.box(10.4, 0.3, 8.4, '#8a9098', -18, 4.5, -14); g.box(5, 3.5, 0.1, '#5a6068', -18, 0, -9.95);
        E.malha(g);
        // as nuvens grandes (paradas lá longe) e as do caminho do avião (andam para trás: o avião vai para a frente)
        const gn = E.G(); for (let i = 0; i < 16; i++) E.nuvem(gn, (rnd() - 0.5) * 260, 25 + rnd() * 30, (rnd() - 0.5) * 260, 3 + rnd() * 3); E.malha(gn);
        const nuvA = []; for (let i = 0; i < 6; i++) { const gq = E.G(); E.nuvem(gq, 0, 0, 0, 2.5 + rnd() * 2); const m = E.malha(gq); m.position.set(-60 + i * 22, AV - 8 - rnd() * 10, 8 + rnd() * 30); nuvA.push(m); }
        // a cabine do avião: o chão, o teto, a parede norte com janelinhas, a parede sul com a porta aberta, a asa por cima
        const ga = E.G(), Y = AV;
        ga.box(9, 0.1, 2.3, '#4a4e56', 0, Y - 0.1, 0); ga.box(9, 0.1, 2.3, '#c9ced4', 0, Y + 1.95, 0);
        ga.box(9, 2.0, 0.08, '#d8dce2', 0, Y - 0.05, -1.15); for (let x = -3.5; x < 3.6; x += 1.2) ga.box(0.4, 0.3, 0.1, '#7ac0e8', x, Y + 1.1, -1.12);
        ga.box(4.1, 2.0, 0.08, '#d8dce2', -2.45, Y - 0.05, 1.15); ga.box(2.9, 2.0, 0.08, '#d8dce2', 3.05, Y - 0.05, 1.15); ga.box(1.2, 0.35, 0.08, '#d8dce2', 1.0, Y + 1.6, 1.15);
        ga.box(0.1, 2.0, 2.3, '#b8bcc4', -4.5, Y - 0.05, 0); ga.box(0.1, 2.0, 2.3, '#b8bcc4', 4.5, Y - 0.05, 0);
        ga.box(1.6, 0.12, 9, '#e8e8ec', 0.6, Y + 2.05, 4.5); ga.box(1.6, 0.12, 0.3, '#e8402f', 0.6, Y + 2.05, 8.9);   // a asa (com a ponta vermelha)
        ga.box(9, 0.4, 0.4, '#e8e8ec', 0, Y - 0.5, 0); ga.box(0.3, 0.06, 0.3, '#2a2a2e', 1.0, Y - 0.04, 1.0);
        for (let x = -3.6; x < -0.4; x += 1.0) { ga.box(0.6, 0.45, 0.5, '#2a3a5a', x, Y, -0.85); ga.box(0.6, 0.5, 0.08, '#2a3a5a', x, Y + 0.45, -1.07); }   // os bancos na parede norte
        // (8.0.31) a cabine com vida: os outros paraquedistas sentados no banco (capacete e mochila), as alças no teto, a luz vermelha e a
        //   verde da porta, o altímetro e a rede de carga
        for (let i = 0; i < 3; i++) { const x = -3.6 + i * 1.0, cor = ['#e8402f', '#3fa36a', '#7a4ab8'][i]; E.gente(ga, x, -0.82, SUL, { s: 820 + i, pose: 'banco', h: 0.45, y: Y, camisa: cor, calca: cor }); ga.box(0.58, 0.32, 0.6, ['#f2c230', '#f4f4f0', '#1c1c22'][i], x + 0.02 * 0.95, Y + 0.45 + 1.1 * 0.95, -0.82); ga.box(0.16, 0.5, 0.44, '#2a2a2e', x - 0.25, Y + 0.6, -0.82); }
        for (let x = -3.9; x < 4; x += 0.8) { ga.box(0.04, 0.3, 0.04, '#2a2a2e', x, Y + 1.65, 0.3); ga.box(0.2, 0.04, 0.04, '#f2c230', x, Y + 1.63, 0.3); }   // as alças no teto
        ga.box(0.06, 9, 0.04, '#5a5a60', 0, Y + 1.88, 0.3); ga.box(9, 0.04, 0.04, '#5a5a60', 0, Y + 1.9, 0.3);
        E.malhaLuz((() => { const gl = E.G(); gl.box(0.16, 0.16, 0.05, '#ff3a2a', 1.85, Y + 1.7, 1.1); gl.box(0.16, 0.16, 0.05, '#4aff6a', 2.1, Y + 1.7, 1.1); return gl; })());   // a luz da porta (vermelha: espera; verde: pula)
        ga.box(0.3, 0.3, 0.05, '#1c1c22', -1.2, Y + 1.3, -1.1); ga.box(0.22, 0.22, 0.03, '#f4f4f0', -1.2, Y + 1.34, -1.07);   // o altímetro
        for (let x = 3.4; x < 4.4; x += 0.2) ga.box(0.02, 1.4, 0.02, '#3a3a40', x, Y + 0.2, -1.0); for (let y = 0.2; y < 1.6; y += 0.2) ga.box(1.0, 0.02, 0.02, '#3a3a40', 3.9, Y + y, -1.0);   // a rede de carga
        // o chão do campo de pouso: quem espera perto do hangar, os paraquedas sendo dobrados na grama, os carros e o avião parado
        const gp = E.G(); E.multidao(gp, 14, -26, -6, -24, -6, { sem: 33, fora: [[-6, 6, -6, 6]], poses: ['pe', 'braco', 'sentado'] });
        for (const [x, z, c] of [[-14, -2, '#e8402f'], [-20, 2, '#2a64b8'], [-12, 6, '#f2c230']]) { gp.box(5, 0.08, 1.6, c, x, -0.05, z); E.gente(gp, x + 2.8, z, OESTE, { s: 880 + x, pose: 'sentado' }); }
        for (let i = 0; i < 5; i++) { const x = -40 + i * 4, cor = ['#e8402f', '#f4f4f0', '#2a64b8', '#3a3a40', '#f2c230'][i]; gp.box(3.8, 1.0, 1.7, cor, x, 0.3, -24); gp.box(2.2, 0.7, 1.6, cor, x - 0.3, 1.3, -24); gp.box(2.1, 0.5, 1.62, '#9ac8e8', x - 0.3, 1.38, -24); for (const dx of [-1.2, 1.2]) for (const dz of [-0.8, 0.8]) gp.box(0.6, 0.6, 0.2, '#1c1c22', x + dx, 0, -24 + dz); }   // os carros
        gp.box(7, 1.1, 1.2, '#f4f4f0', 6, 0.6, -18); gp.box(1.2, 0.1, 10, '#f4f4f0', 6.6, 1.5, -18); gp.box(0.9, 1.6, 0.1, '#e8402f', 2.8, 1.0, -18); gp.box(0.5, 0.5, 0.5, '#2a2a2e', 9.6, 0.9, -18);   // o avião parado
        for (const [x, z] of [[-30, -30], [20, -28], [24, 14]]) gp.box(0.1, 6, 0.1, '#c9ced4', x, 0, z);
        // as outras velas no céu (de quem pulou antes) e o horizonte até a névoa
        for (const [x, y, z, c] of [[-40, 30, -30, '#7a4ab8'], [30, 22, -60, '#3fa36a'], [-70, 40, 20, '#e8402f']]) { for (let i = 0; i < 5; i++) gp.box(2.6, 0.3, 1.2, i % 2 ? c : '#f4f4f0', x, y + 5.2 - Math.abs(i - 2) * 0.3, z - 2.4 + i * 1.2); E.gente(gp, x, z, LESTE, { s: 890 + x, y: y }); }
        E.horizonte(gp, { chao: '#7ab04c', r: 260, cores: ['#5a8a4a', '#6a9a5a', '#4a7a42'], h: 30, sem: 4 });
        E.malha(gp);
        E.esq = { aviao: E.malha(ga), nuvA, AV };
        E.anim((dt) => { for (const m of nuvA) { m.position.x -= 14 * dt; if (m.position.x < -70) m.position.x += 132; } });
      },
      planos: [
        { leg: TX.paraq1, dur: 8,   // 1. a porta do avião: sentado na beirada, as pernas para fora; o instrutor atrás
          ini(E) {
            const j = !!E.par, Y = E.esq.AV;
            capacete(E, E.eu, '#f2c230'); mochila(E, E.eu); if (j) { capacete(E, E.par, '#f4f4f0'); mochila(E, E.par); }
            E.eu.poseFn = E.P.portaAviao({ x: j ? 0.4 : 1.0, z: 1.03, h: Y + 0.12, yaw: SUL });
            if (j) E.par.poseFn = E.P.portaAviao({ x: 1.2, z: 1.03, h: Y + 0.12, yaw: SUL - 0.15 });   // (8.1.4) mais na beirada: a canela atravessava o piso da porta
            if (!E.esq.inst) { E.esq.inst = E.extra(451, false, ['#1c1c2e', '#1c1c2e', '#f2c230', '#2a2a2e'], 1.0, 0.1, SUL); if (E.esq.inst) capacete(E, E.esq.inst, '#1c1c2e'); }
            if (E.esq.inst) E.esq.inst.poseFn = E.P.aponta({ x: -0.15, z: -0.1, yaw: SUL + 0.6, y: Y, alto: 1.7 });   // (8.0.31: no vão da porta, atrás dos dois: aparece na câmera de fora)
            E.cam({ px: 1.3, py: Y + 1.1, pz: 3.9, tx: -0.6, ty: Y + 0.7, tz: -0.6 });   // (8.0.31: de fora, na frente da porta: os dois sentados na beirada e, lá dentro, os outros paraquedistas e o instrutor)
          } },
        { leg: (E) => (E.par ? E.t(TX.paraq2j, E.par.nomePar) : E.t(TX.paraq2)), dur: 8,   // 2. a queda livre: de bruços no ar, as nuvens subindo
          ini(E) {
            const j = !!E.par, Y0 = 46;
            E.esq.aviao.visible = false; for (const m of E.esq.nuvA) m.visible = false; E.sumir(E.esq.inst);
            const f = (z0, ph) => (t) => ({ x: 0, y: Y0 - t * 0.35 + Math.sin(t * 1.7 + ph) * 0.08, z: z0, yaw: LESTE });
            E.eu.poseFn = E.P.queda({ f: f(j ? -0.62 : 0, 0), mao: j ? 'D' : null }); if (j) E.par.poseFn = E.P.queda({ f: f(0.62, 0), mao: 'E' });   // (a mesma fase: as mãos não se soltam)
            if (!E.esq.vento) E.esq.vento = E.particulas({ n: 24, s: 2.6, cor: '#f4f8fc', x0: -26, x1: 26, y0: 18, y1: 64, z0: -26, z1: 26, vy: 16 });
            E.esq.vento.visible = true;
            const t0 = E.agora(); E.cam(() => { const y = Y0 - (E.agora() - t0) * 0.35; return { px: 2.9, py: y - 1.1, pz: 1.4, tx: 0, ty: y + 0.1, tz: 0 }; });
          } },
        { leg: TX.paraq3, dur: 9,   // 3. o paraquedas aberto descendo até o alvo; a câmera no chão, olhando para cima
          ini(E) {
            const j = !!E.par;
            if (E.esq.vento) E.esq.vento.visible = false;
            velame(E, E.eu, '#e8402f', '#f2c230'); if (j) velame(E, E.par, '#2a64b8', '#f4f4f0');
            const caminho = (x0, z0, y0, atraso, xf, zf) => (t) => { const k = Math.min(1, Math.max(0, (t - atraso) / 8.4)), e = 1 - k; return { x: xf + (x0 - xf) * e, z: zf + (z0 - zf) * e, y: Math.max(0, y0 * Math.pow(e, 1.25)), yaw: Math.atan2(-(zf - z0), xf - x0) }; };
            E.eu.poseFn = E.P.pendurado({ f: caminho(-26, -6, 30, 0, 0.4, -0.4) });
            if (j) E.par.poseFn = E.P.pendurado({ f: caminho(-31, -2, 36, 0.4, -2.6, 1.4) });
            const t0 = E.agora(), alvo = caminho(-26, -6, 30, 0, 0.4, -0.4);
            E.cam(() => { const p = alvo(E.agora() - t0); return { px: 7.5, py: 1.7, pz: 8.5, tx: p.x, ty: p.y + 2.2, tz: p.z }; });
          } },
      ],
    };
  }

  // ================================================================ O MERGULHO
  //   o barco na superfície (y 0) e, embaixo, o recife (o fundo em y -12): os corais, as algas que balançam, os cardumes, as bolhas
  //   e a tartaruga. Marcas: a borda do barco (x -0,5 e 0,6, z 1,0), o nado (de x -6 a 0, y -8,4), a parada (x 0, y -8,3).
  function mergulho() {
    const FUNDO = -12, fundoY = (x, z) => FUNDO + Math.sin(x * 0.35) * 0.4 + Math.cos(z * 0.4) * 0.35;
    const equipamento = (E, A, corTanque) => {
      E.prender(A, 'cabeca', (g) => { g.box(0.58, 0.05, 0.6, '#2a2a2e', -0.02, 0.29, 0); g.box(0.08, 0.17, 0.44, '#2a2a2e', 0.27, 0.22, 0); g.box(0.03, 0.12, 0.38, '#9ad8f0', 0.31, 0.245, 0); g.box(0.09, 0.07, 0.12, '#2a2a2e', 0.28, 0.08, 0); });
      E.prender(A, 'tronco', (g) => { g.box(0.2, 0.62, 0.22, corTanque, -0.27, 0.74, 0); g.box(0.08, 0.1, 0.08, '#c9ced4', -0.27, 1.36, 0); g.box(0.04, 0.5, 0.05, '#2a2a2e', 0.17, 0.85, -0.16); g.box(0.04, 0.5, 0.05, '#2a2a2e', 0.17, 0.85, 0.16); });
      for (const p of ['peE', 'peD']) E.prender(A, p, (g) => { g.box(0.55, 0.03, 0.28, corTanque, 0.28, -0.44, 0); });
    };
    function peixe(g, cor, k, ox, oy, oz, ang) { ox = ox || 0; oy = oy || 0; oz = oz || 0; const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), P = (dx) => [ox + dx * ca, oz - dx * sa]; let p = P(0); E0(g, 0.3 * k, 0.16 * k, 0.07 * k, cor, p[0], oy, p[1], ang); p = P(-0.18 * k); E0(g, 0.1 * k, 0.14 * k, 0.04 * k, cor, p[0], oy, p[1], ang); p = P(0.1 * k); E0(g, 0.04 * k, 0.04 * k, 0.075 * k, '#1c1c1f', p[0], oy + 0.03 * k, p[1], ang); return g; }
    let E0 = null;   // (a caixa girada do motor: o peixe nada de lado, na tangente do cardume)
    return {
      roupa: { eu: { camisa: '#1c2a3a', calcao: '#1c2a3a', sola: '#1c2a3a' }, par: { camisa: '#2a2a3a', calcao: '#2a2a3a', sola: '#2a2a3a' } },
      luz: { ceu: '#e0f0fc', chao: '#3a7aa0', hi: 0.7, sol: '#fff6e4', si: 0.75, sp: [8, 22, 10] }, fundo: '#8ccaf0', nevoa: { cor: '#bcdcf0', near: 80, far: 280 },
      montar(E) {
        let s = 55; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        const g = E.G();
        g.gt = 2; g.box(320, 0.2, 320, '#1f6fa4', 0, -0.36, 0); g.gt = 0; g.quad([-160, -0.4, -160], [160, -0.4, -160], [160, -0.4, 160], [-160, -0.4, 160], '#4aa8d0', [0, -1, 0]);   // o mar (por cima) e a superfície vista de baixo
        g.gt = 5; for (let z = -150; z < 150; z += 7) g.box(320, 0.02, 1.6, '#2a80b4', 0, -0.17, z); g.gt = 0;
        E.morro(g, -70, -120, 30, 14, ['#3f8a4a', '#4f9a52', '#d8c48a'], 7, 5); E.morro(g, 90, -140, 24, 10, ['#3f8a4a', '#4f9a52'], 6, 9);
        // o fundo: a areia com as ondulações, as pedras e o recife (corais de cores fortes, os leques, as estrelas)
        for (let x = -40; x < 40; x += 4) for (let z = -40; z < 40; z += 4) g.quad([x, fundoY(x, z), z], [x + 4, fundoY(x + 4, z), z], [x + 4, fundoY(x + 4, z + 4), z + 4], [x, fundoY(x, z + 4), z + 4], ((x + z) / 4) % 2 ? '#d8c890' : '#cdbd84', [0, 1, 0]);
        const CO = ['#e86a9a', '#f08a2a', '#a85ad0', '#f2c230', '#e8402f', '#3fb7b0'];
        for (let i = 0; i < 70; i++) {
          const x = -14 + rnd() * 26, z = -9 + rnd() * 12, y = fundoY(x, z), c = CO[Math.floor(rnd() * CO.length)], tipo = rnd();
          if (tipo < 0.35) { for (let k = 0; k < 4; k++) { const a = rnd() * 6.3, h = 0.5 + rnd() * 0.9; E.barra(g, [x, y, z], [x + Math.cos(a) * 0.4, y + h, z + Math.sin(a) * 0.4], 0.1, c); } }   // coral de galhos
          else if (tipo < 0.6) E.domo(g, x, y - 0.1, z, 0.4 + rnd() * 0.4, c, 7, 3);   // coral-cérebro
          else if (tipo < 0.8) { g.box(0.06, 0.9 + rnd() * 0.5, 0.9, c, x, y, z); }   // o leque
          else g.box(0.8 + rnd(), 0.4 + rnd() * 0.6, 0.8 + rnd(), '#6a7078', x, y - 0.1, z);
        }
        for (let i = 0; i < 8; i++) { const x = -12 + rnd() * 22, z = -6 + rnd() * 9; g.box(0.3, 0.04, 0.08, '#e8742a', x, fundoY(x, z) + 0.02, z); g.box(0.08, 0.04, 0.3, '#e8742a', x, fundoY(x, z) + 0.02, z); }
        E.malha(g);
        // as algas (balançam)
        const algas = []; for (let i = 0; i < 14; i++) { const x = -15 + rnd() * 28, z = -8 + rnd() * 11, ga = E.G(); for (let k = 0; k < 5; k++) ga.box(0.12, 0.42, 0.06, k % 2 ? '#3f8a3a' : '#4fa64a', 0, k * 0.4, 0); const m = E.malha(ga); m.position.set(x, fundoY(x, z), z); algas.push({ m, f: rnd() * 6 }); }
        E.anim((dt, t) => { for (const a of algas) a.m.rotation.z = Math.sin(t * 1.2 + a.f) * 0.18; });
        // os cardumes: peixinhos amarelos girando em volta de um ponto; peixes azuis passando
        E0 = (g2, w, h, d, c, x, y, z, ang) => E.caixaGirada(g2, w, h, d, c, x, y - h / 2, z, -(ang || 0));
        const card = []; for (let c = 0; c < 2; c++) { const gp = E.G(); for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, r = 0.8 + (i % 3) * 0.35; peixe(gp, c ? '#f2c230' : '#f08a2a', 1, Math.cos(a) * r, (i % 4) * 0.25 - 0.4, Math.sin(a) * r, -a + Math.PI / 2); }
          const m = E.malha(gp); m.position.set(c ? 3 : -4, -7.2 + c * 0.6, c ? -2.5 : -3.2); card.push({ m, v: c ? 0.6 : -0.45 }); }
        const azuis = []; for (let i = 0; i < 5; i++) { const gq = E.G(); peixe(gq, '#3a6ad8', 2.2, 0, 0, 0, 0); const m = E.malha(gq); m.position.set(-20 + i * 9, -9 + rnd() * 2.5, -5 - rnd() * 3); azuis.push(m); }
        E.anim((dt, t) => { for (const c of card) c.m.rotation.y += c.v * dt; for (const m of azuis) { m.position.x += 1.1 * dt; if (m.position.x > 22) m.position.x -= 44; } });
        // as bolhas (subindo em volta de onde eles nadam)
        E.esq = { bolhas: E.particulas({ n: 70, s: 0.07, cor: '#e8f8ff', x0: -7, x1: 2, y0: -9, y1: -2, z0: -0.4, z1: 1.8, vy: 1.3, balanca: 0.3 }) };
        E.esq.bolhas.visible = false;
        // a tartaruga: o casco, a cabeça e as quatro nadadeiras (batem)
        const gt = E.G(); E.domo(gt, 0, 0, 0, 0.75, '#6a7a3a', 8, 3, 0.55); gt.box(1.5, 0.06, 1.3, '#c8b878', 0, -0.03, 0); gt.box(0.4, 0.28, 0.3, '#8a9a5a', 0.85, 0.05, 0);
        for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; gt.box(0.2, 0.03, 0.2, '#4a5a2a', Math.cos(a) * 0.45, 0.36, Math.sin(a) * 0.45); }
        const tart = E.malha(gt); tart.position.set(9, -8.1, -2.2); tart.rotation.y = Math.PI; tart.visible = false;
        const nad = []; for (const [x, z] of [[0.45, 0.6], [0.45, -0.6], [-0.5, 0.45], [-0.5, -0.45]]) { const gn = E.G(); gn.box(0.6, 0.05, 0.3, '#8a9a5a', 0, 0, z > 0 ? 0.15 : -0.15); const m = E.malha(gn, tart); m.position.set(x, 0.05, z); nad.push({ m, s: z > 0 ? 1 : -1, f: x > 0 ? 1 : 0.6 }); }
        E.anim((dt, t) => { if (!tart.visible) return; tart.position.x -= 0.85 * dt; for (const q of nad) q.m.rotation.x = q.s * Math.sin(t * 2.6) * 0.45 * q.f; });
        E.esq.tart = tart;
        // o barco na superfície: o casco, o convés, a cabine, o mastro com a bandeira de mergulho e os cilindros
        const gb = E.G();
        gb.box(7.4, 1.0, 2.6, '#f4f4f0', 0, -0.6, 0); gb.box(7.42, 0.18, 2.62, '#2a64b8', 0, -0.25, 0); gb.box(7.2, 0.06, 2.4, '#8a6a44', 0, 0.4, 0); for (let x = -3.4; x < 3.6; x += 0.5) gb.box(0.03, 0.062, 2.4, '#6a4a2a', x, 0.4, 0);
        gb.box(7.4, 0.35, 0.1, '#f4f4f0', 0, 0.4, -1.25); gb.box(7.4, 0.35, 0.1, '#f4f4f0', 0, 0.4, 1.25);
        gb.box(2.0, 1.4, 1.8, '#e8e8ec', -2.2, 0.46, 0); gb.box(2.2, 0.1, 2.0, '#2a64b8', -2.2, 1.86, 0); gb.box(0.05, 0.5, 1.4, '#7ac0e8', -1.19, 1.0, 0);
        gb.box(0.07, 3.2, 0.07, '#c9ced4', -2.2, 1.96, 0); gb.box(0.04, 0.6, 0.9, '#e8402f', -2.2, 4.4, 0.5); E.barra(gb, [-2.2, 4.42, 0.06], [-2.2, 4.98, 0.94], 0.1, '#f4f4f0');
        for (let i = 0; i < 4; i++) gb.box(0.22, 0.65, 0.22, '#f2c230', 2.6, 0.46, -0.9 + i * 0.4);
        E.gente(gb, -1.75, 1.12, NORTE, { s: 930, pose: 'banco', h: 0.29, y: 0.46, camisa: '#f4f4f0', calca: '#2a64b8' }); E.gente(gb, 3.2, 0.6, OESTE, { s: 931, pose: 'banco', h: 0.4, y: 0.46, camisa: '#2a64b8' });   // (8.0.31) a tripulação: o capitão e o instrutor do barco
        gb.box(1.2, 0.3, 0.8, '#e8402f', 2.2, 0.46, -0.6); gb.box(0.9, 0.5, 0.06, '#f4f4f0', -3.68, 0.4, 0); gb.box(0.6, 0.6, 0.05, '#e8402f', -3.7, 0.5, 0); gb.box(0.6, 0.12, 0.06, '#f4f4f0', -3.71, 0.74, 0);   // o isopor e a boia na popa
        E.esq.barco = E.malha(gb);
        // (8.0.31) outros barcos de mergulho lá longe e outros mergulhadores no recife (com o cilindro amarelo)
        const go = E.G(); for (const [x, z, c] of [[-40, -30, '#f4f4f0'], [36, -50, '#e8402f'], [60, 20, '#f2c230']]) { go.box(6, 1.0, 2.2, c, x, -0.6, z); go.box(1.8, 1.2, 1.6, '#e8e8ec', x - 1.6, 0.4, z); }
        for (const [x, y, z, a] of [[-9, -7.6, -6, 0.4], [-11, -8.2, -3.5, 0.6], [8, -8.0, -9, 2.6]]) { E.gente(go, x, z, a, { s: 940 + x, pose: 'deitado', y, camisa: '#1c2a3a', calca: '#1c2a3a', k: 0.95 }); go.box(0.3, 0.3, 0.7, '#f2c230', x, y + 0.3, z); }
        E.malha(go);
      },
      planos: [
        { leg: TX.merg1, dur: 8,   // 1. o barco: sentados na borda, de costas para o mar, com o equipamento
          ini(E) {
            const j = !!E.par;
            equipamento(E, E.eu, '#f2c230'); if (j) equipamento(E, E.par, '#e8742a');
            const bE = [0.4, 0.5, 0.6], bD = [0.4, -0.5, 0.6];
            E.eu.poseFn = E.P.sentado({ x: j ? -0.4 : 0.1, z: 1.08, yaw: NORTE, h: 0.75, bE, bD });
            if (j) E.par.poseFn = E.P.sentado({ x: 0.7, z: 1.08, yaw: NORTE - 0.1, h: 0.75, bE, bD });
            if (!E.esq.inst) { E.esq.inst = E.extra(452, false, ['#f4f4f0', '#2a64b8', '#f4f4f0', '#2a2a2e'], -1.0, -0.6, LESTE); }
            if (E.esq.inst) E.esq.inst.poseFn = E.P.aponta({ x: 2.9, y: 0.43, z: -0.3, yaw: OESTE - 0.5, alto: 1.4 });
            E.cam({ px: 0.3, py: 1.95, pz: -1.0, tx: 0.2, ty: 1.05, tz: 1.1 });   // (de dentro do barco: os dois de frente, o mar atrás)
          } },
        { leg: (E) => (E.par ? E.t(TX.merg2j, E.par.nomePar) : E.t(TX.merg2)), dur: 9,   // 2. embaixo: nadando por cima do recife
          ini(E) {
            const j = !!E.par;
            E.luz({ ceu: '#7ac8e8', chao: '#1a4a6a', hi: 0.78, sol: '#bfe8ff', si: 0.5, sp: [2, 30, 4] }, '#1c6c8e'); E.nevoa('#1c6c8e', 3, 40);
            E.esq.barco.visible = false; E.sumir(E.esq.inst);
            E.esq.bolhas.visible = true;
            const f = (x0, z0, y0, ph) => (k) => ({ x: x0 + k * 0.62, y: y0 + Math.sin(k * 0.9 + ph) * 0.15, z: z0 });
            E.eu.poseFn = E.P.mergulho({ yaw: LESTE, f: f(-6.2, 0, -8.4, 0), dur: 9 });
            if (j) E.par.poseFn = E.P.mergulho({ yaw: LESTE, f: f(-7.2, 1.3, -8.0, 1), dur: 9 });
            const t0 = E.agora(), fe = f(-6.2, 0, -8.4, 0);
            E.cam(() => { const p = fe(Math.min(9, E.agora() - t0)); return { px: p.x + 1.5, py: -7.6, pz: p.z + 4.8, tx: p.x + 0.2, ty: -8.3, tz: p.z + 0.4 }; });   // (de lado: os dois de perfil)
          } },
        { leg: TX.merg3, dur: 8,   // 3. a tartaruga passa; ele aponta
          ini(E) {
            const j = !!E.par;
            E.esq.tart.visible = true; E.esq.tart.position.set(6.0, -7.6, 1.2);
            E.eu.poseFn = E.P.mergulho({ yaw: LESTE - 0.6, x: 0, y: -8.4, z: 0, aponta: true, incl: 0.1 });
            if (j) E.par.poseFn = E.P.mergulho({ yaw: LESTE - 0.3, x: -1.4, y: -8.0, z: -0.9, incl: 0.1 });
            E.cam({ px: -3.4, py: -7.4, pz: 4.8, tx: 1.8, ty: -8.2, tz: -1.2 });
          } },
      ],
    };
  }

  // ================================================================ O TREINO NAS FÉRIAS
  //   o centro de treinamento de verão: a pista de corrida em volta do campo, os cones, a escada de agilidade, o golzinho e os
  //   colchonetes. Marcas: a reta da pista (z 7,2, de x -20 a 8), os colchonetes (x 0, z 0 e 1,2), a finalização (x 2, z -3,
  //   o golzinho em x 8,5).
  function treino() {
    return {
      roupa: { eu: { camisa: '#f4f4f0', calcao: '#1c1c2e', sola: '#2a2a2e' }, par: { camisa: '#3fa36a', calcao: '#2a2a3a', sola: '#2a2a2e' } },
      luz: { ceu: '#ffd4b8', chao: '#5a7a4a', hi: 0.6, sol: '#ffb070', si: 0.66, sp: [30, 6, 6] }, fundo: '#f0bc9c', nevoa: { cor: '#f0c8b0', near: 70, far: 260 },
      montar(E) {
        let s = 13; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        const g = E.G();
        g.box(300, 0.1, 300, '#5aa84a', 0, -0.1, 0);
        g.box(36, 0.02, 12, '#4f9a3f', 0, -0.0, 0); for (let x = -18; x < 18; x += 4) g.box(2, 0.022, 12, '#5fae4c', x + 1, -0.0, 0);   // o campo com as faixas
        // a pista: as duas retas e as duas curvas (anéis), com as faixas brancas
        for (const z of [-7.2, 7.2]) { g.box(36, 0.03, 2.4, '#c8553a', 0, 0, z); for (const dz of [-1.2, -0.4, 0.4, 1.2]) g.box(36, 0.032, 0.04, '#f4f0e6', 0, 0, z + dz); }
        for (const sx of [-1, 1]) for (let i = 0; i < 16; i++) { const a0 = -Math.PI / 2 + i / 16 * Math.PI, a1 = -Math.PI / 2 + (i + 1) / 16 * Math.PI, P = (r, a) => [sx * (18 + Math.cos(a) * r), 0.03, Math.sin(a) * r * sx]; g.quad(P(6, a0), P(8.4, a0), P(8.4, a1), P(6, a1), '#c8553a', [0, 1, 0]); }
        // os cones, a escada de agilidade, as barreirinhas e o golzinho
        for (let i = 0; i < 8; i++) { const x = -12 + i * 1.5; g.box(0.22, 0.04, 0.22, '#f08a2a', x, 0, -2.2); E.tronco(g, x, 0.04, -2.2, 0.1, 0.02, 0.32, '#f08a2a', 6); }
        for (let i = 0; i < 9; i++) g.box(0.05, 0.03, 0.8, '#f2c230', -12 + i * 0.5, 0, 2.6); g.box(4.5, 0.03, 0.05, '#f2c230', -10, 0, 2.2); g.box(4.5, 0.03, 0.05, '#f2c230', -10, 0, 3.0);
        for (let i = 0; i < 4; i++) { const x = 9 + i * 1.6; g.box(0.05, 0.5, 0.05, '#f4f4f0', x, 0, 3.1); g.box(0.05, 0.5, 0.05, '#f4f4f0', x, 0, 3.9); g.box(0.05, 0.05, 0.85, '#e8402f', x, 0.48, 3.5); }
        const GX = 8.6, GZ = -3; g.box(0.1, 1.5, 0.1, '#f4f4f0', GX, 0, GZ - 1.5); g.box(0.1, 1.5, 0.1, '#f4f4f0', GX, 0, GZ + 1.5); g.box(0.1, 0.1, 3.1, '#f4f4f0', GX, 1.45, GZ);
        for (let z = -1.4; z <= 1.41; z += 0.35) g.box(0.6, 1.45, 0.02, '#e8e8e0', GX + 0.3, 0, GZ + z); g.box(0.6, 0.02, 3.0, '#e8e8e0', GX + 0.3, 1.45, GZ);   // a rede
        g.box(1.8, 0.05, 0.9, '#2a64b8', 0, 0, 0); if (E.par) g.box(1.8, 0.05, 0.9, '#2a64b8', 0, 0, 1.2);   // os colchonetes (o segundo só com o par)
        // a arquibancada pequena, o alambrado, as árvores e os morros ao longe; o mar no fundo
        g.box(14, 0.5, 1.2, '#c9ced4', 0, 0, -12.5); g.box(14, 0.5, 1.2, '#b8bcc4', 0, 0.5, -13.5); g.box(14, 0.5, 1.2, '#a8acb4', 0, 1.0, -14.5);
        for (let x = -30; x <= 30; x += 2.5) { g.box(0.06, 2.2, 0.06, '#8a9098', x, 0, 11.5); } g.box(60, 0.06, 0.04, '#8a9098', 0, 2.15, 11.5); g.box(60, 0.06, 0.04, '#8a9098', 0, 1.1, 11.5);
        for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = 32 + rnd() * 20; E.arvore(g, Math.cos(a) * r, Math.sin(a) * r, 1 + rnd() * 0.6, rnd() < 0.4 ? 'palma' : 'redonda'); }
        E.morro(g, -90, -120, 40, 18, ['#4f8a5a', '#5a9a62'], 6, 3); E.morro(g, 70, -140, 50, 24, ['#4f8a5a', '#5a9a62'], 6, 8); g.box(400, 0.1, 120, '#3a8ac8', 0, -0.12, 150);
        E.malha(g);
        // o sol nascendo (só no primeiro plano) e a bola
        const gs = E.G(); E.prisma(gs, 0, 0, 0, 7, 0.2, '#ffcf6a', 16); E.prisma(gs, 0, 0.2, 0, 5.2, 0.2, '#fff0b0', 16); const sol = E.malhaLuz(gs); sol.rotation.z = Math.PI / 2; sol.position.set(200, 5, -10);
        const gb = E.G(); gb.box(0.22, 0.22, 0.22, '#f4f4f0', 0, -0.11, 0); gb.box(0.1, 0.1, 0.225, '#1c1c1f', 0, -0.05, 0); gb.box(0.225, 0.1, 0.1, '#1c1c1f', 0, -0.05, 0); const bola = E.malha(gb); bola.visible = false;
        // o preparador físico (boné, prancheta) e um cone a mais
        const pr = E.extra(461, false, ['#2a2a2e', '#2a2a2e', '#e8402f', '#f4f4f0'], -8, 9.2, NORTE); if (pr) E.prender(pr, 'cabeca', (q) => { q.box(0.6, 0.12, 0.6, '#e8402f', -0.02, 0.5, 0); q.box(0.22, 0.04, 0.5, '#e8402f', 0.36, 0.5, 0); });
        // (8.0.31) a pista de manhã cedo não é só deles: gente correndo e alongando, quem assiste na arquibancada, o horizonte até o mar
        const gm = E.G();
        for (const [x, z, a] of [[-14, -7.6, 0], [-9, -6.8, 0], [12, -7.0, Math.PI], [22, 2, 1.6], [-22, -3, -1.6]]) E.gente(gm, x, z, a, { s: 960 + x, camisa: ['#e8402f', '#f2c230', '#3fa36a', '#7a4ab8', '#f4f4f0'][Math.abs(x) % 5], calca: '#1c1c22' });
        for (const [x, z] of [[-6, -10.5], [4, -10.2], [14, -4.5], [-15, 4.8]]) E.gente(gm, x, z, Math.PI / 2, { s: 970 + x, pose: 'sentado' });   // alongando no gramado
        for (let i = 0; i < 9; i++) { const lin = i % 3, x = -6 + i * 1.5; E.gente(gm, x, -12.5 - lin, Math.PI / 2, { s: 980 + i, pose: 'banco', h: 0.5 + lin * 0.5 - 0.02, y: 0, k: 0.92 }); }   // na arquibancada
        gm.box(0.6, 0.9, 0.4, '#2a64b8', 7, 0, -12.2); gm.box(0.3, 0.3, 0.3, '#f4f4f0', 6.2, 0.5, -12.4); gm.box(0.12, 0.3, 0.12, '#4ac0d8', 6.9, 0.9, -12.2);   // a garrafa d'água, a toalha e a mochila de alguém
        E.horizonte(gm, { chao: '#5a8a4a', r: 230, cores: ['#4f8a5a', '#5a9a62', '#3f7a4a'], h: 26, sem: 9, abre: [Math.PI / 2, 0.7] });   // (aberto para o sul: o mar)
        E.malha(gm);
        const cj = E.extra(468, true, ['#e86a9a', '#1c1c22', '#f4f4f0', '#f4f4f0'], -16, -7.2, LESTE); if (cj) E.passeio(cj, [[-16, -7.4], [16, -7.4]], 1.6);   // quem corre na outra reta
        E.esq = { sol, bola, pr, GX, GZ };
      },
      planos: [
        { leg: (E) => (E.par ? E.t(TX.treino1j, E.par.nomePar) : E.t(TX.treino1)), dur: 8.5,   // 1. a corrida na reta da pista, o sol nascendo
          ini(E) {
            const j = !!E.par, z0 = 7.2, f = (zz, atraso) => (t) => ({ x: -20 + Math.max(0, t - atraso) * 3.2, z: zz, yaw: LESTE });
            E.eu.poseFn = E.P.corre({ f: f(j ? z0 + 0.45 : z0, 0) }); if (j) E.par.poseFn = E.P.corre({ f: f(z0 - 0.45, 0.55), cad: 10.5 });
            if (E.esq.pr) E.esq.pr.poseFn = E.P.pe({ x: -2, z: 1.6, yaw: NORTE + 1.2, bD: [1.9, -0.3, 1.2] });
            const t0 = E.agora(), fe = f(z0, 0);
            E.cam(() => { const p = fe(E.agora() - t0); return { px: p.x + 3.2, py: 1.25, pz: p.z + 4.4, tx: p.x + 0.2, ty: 1.0, tz: p.z - 0.2 }; });
          } },
        { leg: TX.treino2, dur: 8,   // 2. as flexões nos colchonetes; o preparador contando na frente
          ini(E) {
            const j = !!E.par;
            E.luz({ ceu: '#e8f4ff', chao: '#6a8a4a', hi: 0.68, sol: '#fff4dc', si: 0.74, sp: [10, 20, 8] }, '#9cd0f4'); E.nevoa('#cfe4f4', 80, 280); E.esq.sol.visible = false;
            E.eu.poseFn = E.P.flexao({ x: -0.15, z: 0, yaw: LESTE }); if (j) E.par.poseFn = E.P.flexao({ x: -0.15, z: 1.2, yaw: LESTE });
            if (E.esq.pr) E.esq.pr.poseFn = E.P.pe({ x: -1.2, z: -1.4, yaw: SUL - 0.9, bD: [1.6, -0.25, 1.3], bE: [0.2, 0.5, 1.4] });
            E.cam({ px: 3.4, py: 2.8, pz: 2.9, tx: -0.4, ty: 0.15, tz: 0.4 });   // (8.0.31: 3/4 de frente, por cima: os corpos e as cabeças)   // (de frente e por cima: as duas cabeças lado a lado e as costas)
          } },
        { leg: (E) => (E.par ? E.t(TX.treino3j, E.par.nomePar) : E.t(TX.treino3)), dur: 9,   // 3. a finalização no golzinho (o par no gol)
          ini(E) {
            const j = !!E.par, GX = E.esq.GX, GZ = E.esq.GZ, b = E.esq.bola, x0 = 2.2, z0 = GZ + 0.2;
            b.visible = true;
            const bola = (c) => { if (c < 0.5) { b.position.set(x0 + 0.42, 0.11, z0 - 0.12); return; } const u = Math.min(1, (c - 0.5) / 0.35), alvoZ = GZ + (Math.floor(E.agora() / 1.6) % 2 ? 0.9 : -0.9); b.position.set(x0 + 0.42 + (GX - x0 - 0.2) * u, 0.11 + Math.sin(u * Math.PI) * 0.7 + u * 0.4, z0 - 0.12 + (alvoZ - z0) * u); };
            E.eu.poseFn = E.P.chuta({ x: x0, z: z0, yaw: LESTE, bola });
            if (j) E.par.poseFn = E.P.abertos({ x: GX - 0.5, z: GZ, yaw: OESTE, ab: 1.1 });
            if (E.esq.pr) E.esq.pr.poseFn = E.P.pe({ x: 3.4, z: GZ - 3.6, yaw: SUL + 0.4, bE: [0.9, 0.9, 1.6], bD: [0.9, -0.9, 1.6] });
            E.cam({ px: -1.6, py: 1.5, pz: GZ + 3.4, tx: 5.6, ty: 0.75, tz: GZ - 0.2 });
          } },
      ],
    };
  }

  const CENAS = { praia, esqui, paraq, mergulho, treino };
  window.FutebolJS.registrarFase({ id: 'feriasCenas', nome: 'As cutscenes das férias', nucleoMinimo: '8.0.29', iniciar: async () => {}, cena: (k) => (CENAS[k] ? CENAS[k]() : null), _tx: TX });
})();
