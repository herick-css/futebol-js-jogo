/* =====================================================================
   FUTEBOL JS · feriasPontos.js · (8.0.29, pedido do Herick) AS FÉRIAS NOS 10 PONTOS TURÍSTICOS
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'feriasPontos' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o feriasMetro.js (rodarCena): cena(id) devolve o cenário { roupa, luz, fundo, nevoa, montar(E), planos }.
   - OS 10: o Cristo Redentor (Rio), a Torre Eiffel (Paris), o Coliseu (Roma), a Torre de Pisa, a Estátua da Liberdade (Nova
     York), o Big Ben (Londres), as Pirâmides de Gizé, o Taj Mahal (Agra), a Grande Muralha (China) e Machu Picchu (Peru). O sorteio
     sem repetir fica no feriasMetro.js (mt().pontosVistos).
   - Cada um: 3 planos (a chegada, a foto típica e um momento do lugar), 20 a 30 s. Sozinho ou com quem mora junto (E.par): as
     mesmas marcas; sozinho, o jogador fica na marca do meio. A roupa de turista (camiseta, bermuda e a mochila).
   - Os monumentos são blocos (o estilo do jogo), na escala que a câmera aguenta (a câmera vê até 320 m): a torre tem 60 m.
   - Coordenadas: x de oeste (-) a leste (+), z de norte (-) a sul (+); y para cima. O monumento fica sempre ao norte.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);

  const TX = {
    cristo1: X('Rio de Janeiro: lá no alto do Corcovado, o Cristo Redentor.', 'Rio de Janeiro: high up on Corcovado, Christ the Redeemer.', 'Río de Janeiro: en lo alto del Corcovado, el Cristo Redentor.', 'Rio de Janeiro: in cima al Corcovado, il Cristo Redentore.', 'Rio de Janeiro : tout en haut du Corcovado, le Christ Rédempteur.'),
    cristo2: X('A foto clássica: de braços abertos, igual a ele.', 'The classic photo: arms wide open, just like him.', 'La foto clásica: con los brazos abiertos, igual que él.', 'La foto classica: a braccia aperte, proprio come lui.', 'La photo classique : les bras ouverts, comme lui.'),
    cristo3: X('E a vista da Baía de Guanabara, com o Pão de Açúcar lá embaixo.', 'And the view of Guanabara Bay, with Sugarloaf Mountain down below.', 'Y la vista de la Bahía de Guanabara, con el Pan de Azúcar allá abajo.', 'E la vista sulla Baia di Guanabara, con il Pan di Zucchero laggiù.', 'Et la vue sur la baie de Guanabara, avec le Pain de Sucre tout en bas.'),
    eiffel1: X('Paris: a Torre Eiffel no fim do Campo de Marte.', 'Paris: the Eiffel Tower at the end of the Champ de Mars.', 'París: la Torre Eiffel al final del Campo de Marte.', 'Parigi: la Torre Eiffel in fondo al Campo di Marte.', 'Paris : la tour Eiffel au bout du Champ-de-Mars.'),
    eiffel2: X('Piquenique na grama, com baguete e tudo.', 'A picnic on the grass, baguette and all.', 'Pícnic en el césped, con baguette y todo.', 'Picnic sul prato, con tanto di baguette.', 'Pique-nique sur la pelouse, baguette comprise.'),
    eiffel3: X('E à noite, a torre inteira brilhando.', 'And at night, the whole tower sparkling.', 'Y de noche, toda la torre brillando.', 'E di notte, tutta la torre che scintilla.', 'Et la nuit, toute la tour qui scintille.'),
    coliseu1: X('Roma: o Coliseu, quase dois mil anos de história.', 'Rome: the Colosseum, almost two thousand years of history.', 'Roma: el Coliseo, casi dos mil años de historia.', 'Roma: il Colosseo, quasi duemila anni di storia.', 'Rome : le Colisée, presque deux mille ans d’histoire.'),
    coliseu2: X('Lá dentro, a arena onde os gladiadores lutavam.', 'Inside, the arena where the gladiators fought.', 'Adentro, la arena donde luchaban los gladiadores.', 'Dentro, l’arena dove combattevano i gladiatori.', 'À l’intérieur, l’arène où se battaient les gladiateurs.'),
    coliseu3: X('E uma foto com o gladiador da porta.', 'And a photo with the gladiator at the gate.', 'Y una foto con el gladiador de la entrada.', 'E una foto con il gladiatore all’ingresso.', 'Et une photo avec le gladiateur de l’entrée.'),
    pisa1: X('Pisa: a torre que entorta e não cai.', 'Pisa: the tower that leans but never falls.', 'Pisa: la torre que se inclina y no se cae.', 'Pisa: la torre che pende e non cade.', 'Pise : la tour qui penche sans jamais tomber.'),
    pisa2: X('A foto obrigatória: segurando a torre!', 'The must-have photo: holding up the tower!', 'La foto obligatoria: ¡sosteniendo la torre!', 'La foto d’obbligo: reggere la torre!', 'La photo obligatoire : retenir la tour !'),
    pisa3: X('E um sorvete italiano nos degraus da catedral.', 'And an Italian gelato on the cathedral steps.', 'Y un helado italiano en las escaleras de la catedral.', 'E un gelato italiano sui gradini del duomo.', 'Et une glace italienne sur les marches de la cathédrale.'),
    liberdade1: X('Nova York: chegando de barco na Estátua da Liberdade.', 'New York: arriving by boat at the Statue of Liberty.', 'Nueva York: llegando en barco a la Estatua de la Libertad.', 'New York: arrivo in battello alla Statua della Libertà.', 'New York : arrivée en bateau à la statue de la Liberté.'),
    liberdade2: X('De perto, ela é gigante.', 'Up close, she is gigantic.', 'De cerca, es gigante.', 'Da vicino, è gigantesca.', 'De près, elle est immense.'),
    liberdade3: X('E a pose da tocha, claro!', 'And the torch pose, of course!', 'Y la pose de la antorcha, ¡claro!', 'E la posa della fiaccola, naturalmente!', 'Et la pose de la torche, évidemment !'),
    bigben1: X('Londres: o Big Ben visto da ponte de Westminster.', 'London: Big Ben seen from Westminster Bridge.', 'Londres: el Big Ben visto desde el puente de Westminster.', 'Londra: il Big Ben visto dal ponte di Westminster.', 'Londres : Big Ben vu du pont de Westminster.'),
    bigben2: X('Bem na hora: o relógio bateu as badaladas.', 'Right on time: the clock rang its chimes.', 'Justo a tiempo: el reloj dio las campanadas.', 'Proprio in tempo: l’orologio ha battuto i rintocchi.', 'Pile à l’heure : l’horloge a sonné les coups.'),
    bigben3: X('E a foto na cabine telefônica vermelha.', 'And the photo at the red phone box.', 'Y la foto en la cabina telefónica roja.', 'E la foto nella cabina telefonica rossa.', 'Et la photo dans la cabine téléphonique rouge.'),
    piramides1: X('Gizé: de camelo até as pirâmides.', 'Giza: by camel to the pyramids.', 'Guiza: en camello hasta las pirámides.', 'Giza: in cammello fino alle piramidi.', 'Gizeh : à dos de chameau jusqu’aux pyramides.'),
    piramides2: X('A Esfinge vigia o deserto há milhares de anos.', 'The Sphinx has guarded the desert for thousands of years.', 'La Esfinge vigila el desierto desde hace miles de años.', 'La Sfinge veglia sul deserto da migliaia di anni.', 'Le Sphinx veille sur le désert depuis des milliers d’années.'),
    piramides3: X('E o pôr do sol atrás das pirâmides.', 'And the sunset behind the pyramids.', 'Y la puesta de sol detrás de las pirámides.', 'E il tramonto dietro le piramidi.', 'Et le coucher de soleil derrière les pyramides.'),
    taj1: X('Agra: o Taj Mahal, todo de mármore branco.', 'Agra: the Taj Mahal, all in white marble.', 'Agra: el Taj Mahal, todo de mármol blanco.', 'Agra: il Taj Mahal, tutto di marmo bianco.', 'Agra : le Taj Mahal, tout en marbre blanc.'),
    taj2: X('A foto no banco, com o Taj inteiro atrás.', 'The photo on the bench, with the whole Taj behind.', 'La foto en el banco, con todo el Taj detrás.', 'La foto sulla panchina, con tutto il Taj alle spalle.', 'La photo sur le banc, avec tout le Taj derrière.'),
    taj3: X('E no fim da tarde, o reflexo dele na água.', 'And late in the afternoon, its reflection in the water.', 'Y al final de la tarde, su reflejo en el agua.', 'E a fine pomeriggio, il suo riflesso nell’acqua.', 'Et en fin d’après-midi, son reflet dans l’eau.'),
    muralha1: X('China: subindo a Grande Muralha.', 'China: climbing the Great Wall.', 'China: subiendo la Gran Muralla.', 'Cina: in salita sulla Grande Muraglia.', 'Chine : l’ascension de la Grande Muraille.'),
    muralha2: X('Ela some no horizonte, montanha atrás de montanha.', 'It disappears over the horizon, mountain after mountain.', 'Se pierde en el horizonte, montaña tras montaña.', 'Sparisce all’orizzonte, montagna dopo montagna.', 'Elle disparaît à l’horizon, montagne après montagne.'),
    muralha3: X('Lá do alto da torre de vigia, a recompensa.', 'From the top of the watchtower, the reward.', 'Desde lo alto de la torre de vigía, la recompensa.', 'Dall’alto della torre di guardia, la ricompensa.', 'Du haut de la tour de guet, la récompense.'),
    machu1: X('Peru: Machu Picchu, a cidade perdida dos incas.', 'Peru: Machu Picchu, the lost city of the Incas.', 'Perú: Machu Picchu, la ciudad perdida de los incas.', 'Perù: Machu Picchu, la città perduta degli Inca.', 'Pérou : le Machu Picchu, la cité perdue des Incas.'),
    machu2: X('E uma lhama veio dar oi.', 'And a llama came to say hi.', 'Y una llama vino a saludar.', 'E un lama è venuto a salutare.', 'Et un lama est venu dire bonjour.'),
    machu3: X('As nuvens passando por cima das ruínas.', 'The clouds drifting over the ruins.', 'Las nubes pasando por encima de las ruinas.', 'Le nuvole che passano sopra le rovine.', 'Les nuages qui passent au-dessus des ruines.'),
  };
  const ROUPA = { eu: { camisa: '#3fa3d8', calcao: '#c8b48a', sola: '#f4f4f0' }, par: { camisa: '#f4f4f0', calcao: '#2a3a5a', sola: '#2a2a2e' }, parF: { camisa: '#e86a9a', calcao: '#f4f4f0', sola: '#f4f4f0' } };
  const DIA = { ceu: '#dcecf8', chao: '#8a8a70', hi: 0.68, sol: '#fff2dc', si: 0.74, sp: [10, 24, 12] };
  const TARDE = { ceu: '#ffc8a0', chao: '#6a5a4a', hi: 0.6, sol: '#ffa060', si: 0.66, sp: [-20, 8, -14] };
  const NOITE = { ceu: '#3a4a7a', chao: '#1a1a2a', hi: 0.5, sol: '#c0c8f0', si: 0.3, sp: [6, 20, 10] };

  // ---------------------------------------------------------------- AS PEÇAS COMUNS
  const mochila = (E, A, cor) => E.prender(A, 'tronco', (g) => { g.box(0.16, 0.42, 0.4, cor, -0.24, 0.82, 0); g.box(0.04, 0.42, 0.05, '#2a2a2e', 0.17, 0.85, -0.15); g.box(0.04, 0.42, 0.05, '#2a2a2e', 0.17, 0.85, 0.15); });
  const celular = (E, A) => E.prender(A, 'maoD', (g) => { g.box(0.05, 0.17, 0.1, '#1c1c1f', 0.07, -0.32, 0); });
  const maquina = (E, A) => { E.prender(A, 'maoD', (g) => { g.box(0.12, 0.1, 0.16, '#2a2a2e', 0.08, -0.3, -0.08); g.box(0.08, 0.06, 0.06, '#5a5a60', 0.16, -0.3, -0.08); }); };
  const sorvete = (E, A) => E.prender(A, 'maoD', (g) => { g.box(0.07, 0.12, 0.07, '#d8a050', 0.08, -0.40, 0.06); g.box(0.11, 0.09, 0.11, '#f4c8d8', 0.08, -0.50, 0.06); });
  function turista(E, A, cor) { if (A.turista) return; A.turista = true; mochila(E, A, cor); }
  // os dois andando do ponto a ao b (o par do lado), com a câmera atrás e do lado
  function chegada(E, a, b, o) {
    o = o || {}; const j = !!E.par, yaw = yawPara(b[0] - a[0], b[1] - a[1]), lx = -Math.sin(yaw) * 0.8, lz = -Math.cos(yaw) * 0.8;   // o lado (o mesmo da câmera): os dois lado a lado
    E.eu.x = a[0]; E.eu.z = a[1]; E.eu.yaw = E.eu.yawAlvo = yaw;
    if (j) { E.par.x = a[0] + lx; E.par.z = a[1] + lz; E.par.yaw = E.par.yawAlvo = yaw; }
    const meio = () => (j ? { x: (E.eu.x + E.par.x) / 2, z: (E.eu.z + E.par.z) / 2 } : { x: E.eu.x, z: E.eu.z });
    const dx = Math.cos(yaw), dz = -Math.sin(yaw), tras = o.tras || 4.6, lado = o.lado == null ? 1.6 : o.lado, alto = o.alto || 1.9;
    E.cam(() => { const m = meio(); return { px: m.x - dx * tras + dz * lado, py: (o.y || 0) + alto, pz: m.z - dz * tras - dx * lado, tx: m.x + dx * 6, ty: (o.y || 0) + (o.olhaY || 2.2), tz: m.z + dz * 6 }; });
    return async () => {
      E.api.andar(E.eu, [b], o.vel || 1.1).catch(() => {}); if (j) E.api.andar(E.par, [[b[0] + lx, b[1] + lz]], o.vel || 1.1).catch(() => {});
      await E.esperar((o.dur || 8) * 1000);
    };
  }
  // (8.0.31) os outros turistas: lugar famoso tem gente. segs = os trechos câmera-ator de cada plano (com folga): ninguém fica na frente
  function turistas(E, n, x0, x1, z0, z1, o) {
    o = o || {}; const fora = (o.fora || []).slice(), f = o.folga == null ? 2.4 : o.folga;   // (a folga em volta de cada trecho câmera-ator)
    for (const [a, b] of o.segs || []) { fora.push([Math.min(a[0], b[0]) - f, Math.max(a[0], b[0]) + f, Math.min(a[1], b[1]) - f, Math.max(a[1], b[1]) + f]); fora.push([a[0] - 5.5, a[0] + 5.5, a[1] - 5.5, a[1] + 5.5]); }   // (8.0.31) o trecho câmera-ator e um quadrado de 11 m em volta da câmera (perto dela o quadro é mais largo)
    const g = o.g || E.G(); E.multidao(g, n, x0, x1, z0, z1, { sem: o.sem, simples: o.simples, fora, olha: o.olha, poses: o.poses || ['pe', 'braco', 'braco', 'pe'], y: o.y });
    if (!o.g) E.malha(g); return g;
  }
  function chaoXadrez(g, x0, x1, z0, z1, p, c1, c2, y) { const yy = (y || 0) - 0.005; for (let x = x0; x < x1; x += p) for (let z = z0; z < z1; z += p) g.quad([x, yy, z], [x + p, yy, z], [x + p, yy, z + p], [x, yy, z + p], ((Math.round(x / p) + Math.round(z / p)) & 1) ? c1 : c2, [0, 1, 0]); }   // (só o topo: 2 triângulos por casa)
  function predios(E, g, x0, x1, z, y, hmin, hmax, sem, cores) {
    let s = sem || 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; cores = cores || ['#c8c0b4', '#b8c4cc', '#d8d0c0', '#a8b0b8'];
    for (let x = x0; x < x1;) { const w = 4 + rnd() * 6, h = hmin + rnd() * (hmax - hmin); g.box(w - 0.5, h, 4 + rnd() * 4, cores[Math.floor(rnd() * cores.length)], x + w / 2, y, z + rnd() * 6); x += w; }
  }

  // ================================================================ 1. O CRISTO REDENTOR
  //   o mirante no alto do Corcovado (a praça em y 0), a estátua ao norte (o pedestal em z -7), a cidade, a lagoa, o mar e o Pão de
  //   Açúcar lá embaixo (y -60). Marcas: a escadaria (de z 10 a 1), a foto (x 0, z -1), o parapeito sul (z 7,5).
  function cristo() {
    const PEDRA = '#e4e0d6', SOMBRA = '#cfcabd';
    return {
      roupa: ROUPA, luz: Object.assign({}, DIA), fundo: '#9ccaee', nevoa: { cor: '#c8e0f0', near: 90, far: 300 },
      montar(E) {
        const g = E.G();
        chaoXadrez(g, -9, 9, -12, 8, 1.5, '#d8d0c0', '#c8c0b0');   // a praça do mirante
        for (const z of [8.2]) g.box(18.4, 0.9, 0.3, '#c8c0b0', 0, 0, z); g.box(0.3, 0.9, 20, '#c8c0b0', -9.1, 0, -2); g.box(0.3, 0.9, 20, '#c8c0b0', 9.1, 0, -2);   // o parapeito
        // o pedestal e a estátua (a túnica afinando, a cabeça, os braços abertos, as dobras)
        // (8.0.31) o pedestal com os degraus, a capelinha (a porta em arco e a plaquinha) e as faixas art déco
        g.box(5.6, 0.3, 5.6, SOMBRA, 0, 0, -7); g.box(5.0, 0.3, 5.0, PEDRA, 0, 0.3, -7);
        g.box(4.2, 3.0, 4.2, SOMBRA, 0, 0.6, -7); g.box(4.6, 0.3, 4.6, PEDRA, 0, 3.6, -7); g.box(3.4, 0.6, 3.4, PEDRA, 0, 3.9, -7);
        for (let y = 1.2; y < 3.5; y += 0.6) g.box(4.24, 0.06, 4.24, '#bcb6a8', 0, y, -7);
        g.box(1.1, 1.7, 0.06, '#4a4238', 0, 0.6, -4.87); g.box(1.1, 0.3, 0.06, '#4a4238', 0, 2.3, -4.88); g.box(0.7, 0.2, 0.07, '#4a4238', 0, 2.6, -4.88); g.box(0.9, 0.35, 0.05, '#c9a043', 0, 2.95, -4.86);
        // a túnica: mais larga embaixo (a barra), as dobras na frente e dos lados, o cinto (o cordão) e o coração em relevo no peito
        E.tronco(g, 0, 4.5, -7, 1.55, 1.35, 1.2, PEDRA, 8, Math.PI / 8); E.tronco(g, 0, 5.7, -7, 1.35, 1.0, 8.4, PEDRA, 8, Math.PI / 8);
        for (let i = 0; i < 5; i++) g.box(0.1, 8.0, 0.22, SOMBRA, -0.84 + i * 0.42, 4.7, -5.85 + Math.abs(i - 2) * 0.06);
        for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) g.box(0.22, 7.6, 0.1, SOMBRA, sx * (1.2 - i * 0.06), 4.8, -7.6 + i * 0.6);
        g.box(2.3, 0.22, 2.3, SOMBRA, 0, 10.4, -7); g.box(0.12, 1.3, 0.1, SOMBRA, 0.3, 9.2, -5.95); g.box(0.12, 1.1, 0.1, SOMBRA, 0.55, 9.3, -5.98);   // o cinto e as pontas do cordão
        g.box(0.36, 0.32, 0.1, '#d8d2c4', 0, 11.9, -5.88); g.box(0.16, 0.12, 0.1, '#d8d2c4', -0.1, 12.18, -5.88); g.box(0.16, 0.12, 0.1, '#d8d2c4', 0.1, 12.18, -5.88);   // o coração
        // os ombros, os braços com as mangas (o pano caindo embaixo), as mãos abertas com os dedos e as pontas dos para-raios
        g.box(2.2, 1.4, 1.8, PEDRA, 0, 12.4, -7); g.box(9.6, 0.9, 1.1, PEDRA, 0, 12.9, -7); g.box(9.8, 0.25, 1.2, SOMBRA, 0, 12.65, -7);
        for (const sx of [-1, 1]) {
          for (let i = 0; i < 4; i++) { const x = sx * (1.3 + i * 0.75), h = 1.5 - i * 0.32; g.box(0.76, h, 1.0, i % 2 ? PEDRA : '#ddd8cc', x, 12.9 - h, -7); }   // a manga caindo
          g.box(0.5, 0.6, 0.7, PEDRA, sx * 4.95, 12.6, -7); for (let k = 0; k < 4; k++) g.box(0.12, 0.42, 0.12, PEDRA, sx * 5.26, 12.3, -7.26 + k * 0.17); g.box(0.12, 0.3, 0.14, PEDRA, sx * 5.05, 12.55, -6.55);   // a mão, os dedos e o polegar
          g.box(0.06, 0.5, 0.06, '#6a6a70', sx * 4.95, 13.2, -7);
        }
        // a cabeça um pouco inclinada para a frente: o pescoço, o rosto (os olhos, o nariz, a barba), o cabelo caindo dos lados e atrás
        g.box(0.6, 0.4, 0.6, PEDRA, 0, 13.8, -7); g.box(0.9, 0.95, 0.9, PEDRA, 0, 14.1, -6.95); g.box(0.98, 0.3, 0.98, SOMBRA, 0, 14.78, -7.0);
        g.box(0.12, 0.06, 0.04, '#9a9488', -0.2, 14.62, -6.48); g.box(0.12, 0.06, 0.04, '#9a9488', 0.2, 14.62, -6.48); g.box(0.12, 0.26, 0.1, PEDRA, 0, 14.38, -6.45); g.box(0.6, 0.3, 0.14, SOMBRA, 0, 14.05, -6.47);
        for (const sx of [-1, 1]) g.box(0.12, 0.85, 0.95, SOMBRA, sx * 0.5, 14.15, -7.05); g.box(0.95, 0.9, 0.12, SOMBRA, 0, 14.15, -7.48); g.box(0.06, 0.55, 0.06, '#6a6a70', 0, 15.08, -7);
        // o morro em volta (a mata) e, lá embaixo, a cidade, a lagoa, o mar e o Pão de Açúcar
        E.tronco(g, 0, -60, -2, 21, 10.5, 59.7, '#3f7a42', 9); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28; E.arvore(g, Math.cos(a) * 10, -2 + Math.sin(a) * 10, 0.9, 'redonda', -1.4); }   // o morro (a mata em volta do mirante)
        g.gt = 2; g.box(600, 0.4, 600, '#2f7ab0', 0, -61, 0); g.gt = 0;   // o mar (8.1.11: gt 2, água)
        predios(E, g, -120, 60, 60, -60.6, 4, 16, 5); predios(E, g, -140, 40, 90, -60.6, 3, 10, 9);
        g.box(60, 0.3, 30, '#e8d8a8', -40, -60.7, 45); g.gt = 2; g.box(34, 0.32, 22, '#3a9ac8', -10, -60.65, 30); g.gt = 0;   // a praia e a lagoa
        E.tronco(g, 70, -61, 150, 20, 9, 30, '#b8b0a2', 10); E.domo(g, 70, -31, 150, 9, '#6a9a5a', 10, 3); E.tronco(g, 40, -61, 172, 12, 5, 16, '#a8a092', 8); E.domo(g, 40, -45, 172, 5, '#5a8a5a', 8, 3);   // o Pão de Açúcar e a Urca
        E.barra(g, [40, -41, 172], [70, -24, 150], 0.25, '#2a2a2e');   // o bondinho
        for (let i = 0; i < 6; i++) E.nuvem(g, -120 + i * 50, -20 + (i % 2) * 6, -60 + (i % 3) * 70, 3);
        E.malha(g);
        // (8.0.31) o Rio lá embaixo com mais coisa: a mata descendo o morro, a Lagoa redonda, a praia com o calçadão de ondas e a fileira de
        //   prédios, os morros com as casinhas coloridas, o estádio (paródia, sem nome), os barcos na baía, a ponte para o outro lado, o
        //   aeroporto na beira da baía e os morros do outro lado; no mirante, a lojinha de lembranças, o binóculo e os bancos
        const gr = E.G(); let sr = 51; const rr = () => (sr = (sr * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 40; i++) { const a = rr() * 6.28, y = -6 - rr() * 40, R = 10.5 + (-y) * 0.175 - 0.6; E.arvore(gr, Math.cos(a) * R, -2 + Math.sin(a) * R, 1.4 + rr(), 'redonda', y); }   // a mata na encosta
        gr.gt = 2; E.prisma(gr, -10, -60.62, 42, 18, 0.1, '#3a9ac8', 14); gr.gt = 0; E.prisma(gr, -10, -60.64, 42, 19.5, 0.1, '#5a8a5a', 14);   // a Lagoa
        gr.box(250, 0.3, 96, '#b8b4a6', -45, -60.72, 56); for (let x = -160; x < 80; x += 14) gr.box(0.8, 0.02, 90, '#6a6a70', x, -60.41, 56); for (let z = 14; z < 100; z += 12) gr.box(240, 0.02, 0.8, '#6a6a70', -45, -60.41, z);   // o chão da cidade com as ruas (os prédios ficavam boiando no mar)
        gr.box(190, 0.3, 10, '#ecdcae', -50, -60.75, 111); gr.box(190, 0.3, 2.4, '#f2eee6', -50, -60.7, 105); for (let x = -144; x < 44; x += 1.4) gr.box(0.7, 0.02, 2.4, '#2a2a2e', x, -60.39, 105);   // a praia e o calçadão de ondas
        for (const [mx, mz, mr, mh] of [[28, 52, 16, 22], [-62, 70, 14, 18], [-40, -40, 18, 24]]) { E.tronco(gr, mx, -61, mz, mr, mr * 0.3, mh, '#4a8a4a', 8); for (let i = 0; i < 46; i++) { const a = rr() * 6.28, u = 0.15 + rr() * 0.75, R = mr * (1 - u * 0.7), y = -61 + u * mh; gr.box(1.4, 1.1, 1.4, ['#e8d8b8', '#d8a080', '#f0e0a0', '#c8c0d8', '#e8a8a0', '#a8c8e0', '#f4f4f0'][i % 7], mx + Math.cos(a) * R, y, mz + Math.sin(a) * R); } }   // os morros com as casinhas
        for (let i = 0; i < 28; i++) { const a0 = i / 28 * 6.28, a1 = (i + 1) / 28 * 6.28, x = -80 + Math.cos((a0 + a1) / 2) * 12, z = 30 + Math.sin((a0 + a1) / 2) * 9; E.caixaGirada(gr, 3.0, 4, 1.6, i % 2 ? '#f4f4f0' : '#e8e8ec', x, -60.6, z, Math.atan2(Math.sin(a1) * 9 - Math.sin(a0) * 9, Math.cos(a1) * 12 - Math.cos(a0) * 12)); } gr.box(18, 0.1, 12, '#4fa64a', -80, -60.5, 30); gr.box(17, 0.02, 0.2, '#f4f4f0', -80, -60.42, 30);   // o estádio
        for (let i = 0; i < 14; i++) { const x = 40 + rr() * 90, z = 100 + rr() * 80; gr.box(2 + rr() * 2, 0.6, 0.9, '#f4f4f0', x, -61, z); if (i % 3 === 0) gr.box(0.08, 3, 0.08, '#c9ced4', x, -60.4, z); }   // os barcos na baía
        for (let i = 0; i < 24; i++) gr.box(8, 0.5, 1.6, '#c9ced4', 110 + i * 7, -58.2 + Math.sin(i / 23 * Math.PI) * 4, 80 + i * 4); for (let i = 0; i < 24; i += 3) gr.box(1, 3, 1, '#a8acb4', 110 + i * 7, -61, 80 + i * 4);   // a ponte
        gr.box(30, 0.3, 6, '#5a5d64', 70, -60.65, 95); gr.box(30, 0.02, 0.2, '#f4f4f0', 70, -60.32, 95); gr.box(8, 3, 6, '#e8e8ec', 52, -60.6, 88);   // o aeroporto
        for (const [mx, mz, mr, mh] of [[210, 220, 50, 40], [260, 120, 40, 30], [-160, 160, 50, 46], [-200, 40, 40, 34]]) E.tronco(gr, mx, -61, mz, mr, mr * 0.25, mh, '#5a8a62', 8);   // os morros do outro lado
        gr.box(2.2, 2.4, 1.6, '#c8202e', -7.0, 0, 5.6); gr.box(2.4, 0.2, 1.9, '#f2c230', -7.0, 2.4, 5.6); gr.box(2.1, 0.8, 0.06, '#f4f4f0', -7.0, 1.1, 6.42); gr.box(0.3, 0.4, 0.3, '#2a64b8', -7.6, 1.0, 6.5); gr.box(0.3, 0.5, 0.3, '#3fa36a', -6.4, 1.0, 6.5);   // a lojinha de lembranças
        for (const x of [-4.5, 4.8]) { gr.box(0.12, 1.1, 0.12, '#5a5a60', x, 0, 7.6); gr.box(0.24, 0.24, 0.5, '#3a3a40', x, 1.1, 7.6); }   // os binóculos de moeda
        for (const [x, z] of [[8.0, 0], [8.0, -3], [-8.0, -1]]) { gr.box(0.5, 0.42, 1.6, '#8a6a44', x, 0, z); }   // os bancos
        E.malha(gr);
        // turistas no mirante
        const t1 = E.extra(501, true, ['#f2c230', '#2a3a5a', '#f4f4f0', '#f4f4f0'], -4, -2, NORTE); if (t1) { t1.poseFn = E.P.foto({ x: -4, z: -1.5, yaw: NORTE }); maquina(E, t1); }
        const t2 = E.extra(502, false, ['#e8402f', '#3a3a40', '#f4f4f0', '#2a2a2e'], 5, 3, NORTE); if (t2) t2.poseFn = E.P.abertos({ x: 5.2, z: 3.2, yaw: SUL, ab: 1.45 });
        turistas(E, 34, -8.4, 8.4, -4.4, 7.4, { sem: 11, olha: [0, -7], segs: [[[0.4, 13.5], [0.4, 0.4]], [[-0.6, 7.6], [0, 0.4]], [[1.6, 2.2], [0, 7.8]]], fora: [[-5, -3, -2.6, -0.4], [4.2, 6.2, 2.2, 4.2]] });   // (8.0.31) o mirante lotado, todo mundo de frente para o Cristo
        E.esq = { t1, t2 };
      },
      planos: [
        { leg: TX.cristo1, dur: 8, ini(E) { turista(E, E.eu, '#2a64b8'); if (E.par) turista(E, E.par, '#e8742a'); this.rodar = chegada(E, [0.4, 7.0], [0.4, 0.8], { tras: 6.2, lado: 1.6, alto: 1.5, olhaY: 4.8, dur: 8, vel: 0.85 }); } },
        { leg: TX.cristo2, dur: 8,   // a foto: de braços abertos de costas para o Cristo; o par fotografa (sozinho: um turista tira a foto)
          ini(E) {
            const j = !!E.par;
            E.eu.poseFn = E.P.abertos({ x: 0, z: 0.5, yaw: SUL, ab: 1.5 });
            if (j) { maquina(E, E.par); E.par.poseFn = E.P.foto({ x: 0.9, z: 5.2, yaw: NORTE + 0.15 }); }
            E.cam({ px: -0.6, py: 0.9, pz: 7.5, tx: 0, ty: 6.0, tz: -7 });
          } },
        { leg: TX.cristo3, dur: 9,   // a vista: no parapeito do sul, olhando a baía; o fim da tarde
          ini(E) {
            const j = !!E.par;
            E.luz(Object.assign({}, TARDE), '#f4b088'); E.nevoa('#f0c0a0', 170, 330);
            E.eu.poseFn = j ? E.P.abraco({ x: -0.45, z: 7.8, yaw: SUL, lado: 1 }) : E.P.pe({ x: 0, z: 7.8, yaw: SUL, bE: [1.35, 0.2, 0.6], bD: [1.35, -0.2, 0.6] });
            if (j) E.par.poseFn = E.P.abraco({ x: 0.45, z: 7.8, yaw: SUL, lado: -1 });
            const t0 = E.agora(), A = { px: 1.6, py: 2.9, pz: 2.2, tx: 46, ty: -24, tz: 150 }, B = { px: 2.0, py: 5.5, pz: 13.5, tx: 18, ty: -60, tz: 90 };
            E.cam(() => { const u = Math.min(1, Math.max(0, (E.agora() - t0 - 2.5) / 5)), k = u * u * (3 - 2 * u), o = {}; for (const c in A) o[c] = A[c] + (B[c] - A[c]) * k; return o; });   // (8.0.31) atrás dos dois e depois a câmera passa do parapeito e mostra o Rio lá embaixo
          } },
      ],
    };
  }

  // ================================================================ 2. A TORRE EIFFEL
  //   o Campo de Marte (a grama com os caminhos) e a torre ao norte (o meio em z -46): quatro pés que se juntam, as plataformas,
  //   os arcos de baixo. De noite as luzes piscam. Marcas: a caminhada (de z 18 a 8), o piquenique (x -1, z 4), a noite (x 0, z 9).
  function eiffel() {
    const FERRO = '#8a6a4c', ESC = '#6a4e36', TZ = -46;
    const meia = (y) => 10.5 * Math.pow(Math.max(0, 1 - y / 58), 1.9) + 0.9;   // a meia-largura da torre na altura y
    return {
      roupa: ROUPA, luz: Object.assign({}, DIA), fundo: '#a4cdee', nevoa: { cor: '#cfe2f2', near: 90, far: 300 },
      montar(E) {
        const g = E.G();
        g.box(300, 0.1, 300, '#5a9a4a', 0, -0.12, 0); for (const x of [-9, 9]) g.box(4, 0.02, 120, '#d8ccb0', x, -0.02, -10);   // a grama e os caminhos de areia
        for (let z = -20; z < 40; z += 5) for (const x of [-15, 15]) E.arvore(g, x, z, 1.1, 'redonda');
        for (const x of [-40, 40]) predios(E, g, x - 30, x + 30, 50, 0, 14, 20, x > 0 ? 5 : 11, ['#e8dcc4', '#ddd0b8', '#f0e4cc']);   // os prédios de Paris (cor de creme)
        predios(E, g, -80, 80, -110, 0, 14, 22, 21, ['#e8dcc4', '#ddd0b8', '#f0e4cc']);
        // a torre: as 4 arestas em segmentos, as travessas e as diagonais de cada face, os arcos, as plataformas e a ponta
        const N = 14, ys = []; for (let i = 0; i <= N; i++) ys.push(58 * Math.pow(i / N, 1.25));
        for (let i = 0; i < N; i++) { const y0 = ys[i], y1 = ys[i + 1], m0 = meia(y0), m1 = meia(y1);
          for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) E.barra(g, [sx * m0, y0, TZ + sz * m0], [sx * m1, y1, TZ + sz * m1], 0.9 - i * 0.04, FERRO);
          for (const [a, b] of [[[1, 1], [1, -1]], [[-1, 1], [-1, -1]], [[1, 1], [-1, 1]], [[1, -1], [-1, -1]]]) { E.barra(g, [a[0] * m1, y1, TZ + a[1] * m1], [b[0] * m1, y1, TZ + b[1] * m1], 0.25, ESC); if (y0 > 6) { E.barra(g, [a[0] * m0, y0, TZ + a[1] * m0], [b[0] * m1, y1, TZ + b[1] * m1], 0.14, ESC); E.barra(g, [b[0] * m0, y0, TZ + b[1] * m0], [a[0] * m1, y1, TZ + a[1] * m1], 0.14, ESC); } } }
        for (const s of [-1, 1]) for (let k = 0; k < 8; k++) { const a0 = k / 8 * Math.PI, a1 = (k + 1) / 8 * Math.PI, P = (a) => [Math.cos(a) * 6.2 * s, 2 + Math.sin(a) * 4.3, TZ + 8.6 * s]; const Q = (a) => [8.6 * s, 2 + Math.sin(a) * 4.3, TZ + Math.cos(a) * 6.2 * s]; E.barra(g, P(a0), P(a1), 0.5, FERRO); E.barra(g, Q(a0), Q(a1), 0.5, FERRO); }   // os arcos entre os pés
        for (const [y, m] of [[11, meia(11) + 0.8], [25, meia(25) + 0.5], [52, meia(52) + 0.3]]) { g.box(m * 2, 0.8, m * 2, ESC, 0, y, TZ); g.box(m * 2 + 0.2, 0.3, m * 2 + 0.2, FERRO, 0, y + 0.8, TZ); }
        g.box(1.4, 3, 1.4, ESC, 0, 58, TZ); g.box(0.4, 6, 0.4, '#c9ced4', 0, 61, TZ);
        // o rio Sena atrás da torre e o banco do piquenique (a toalha xadrez, a cesta, a baguete)
        g.box(300, 0.05, 10, '#4a8ab8', 0, -0.06, TZ - 18);
        g.box(1.8, 0.03, 1.5, '#e8402f', -1.1, 0, 4.6); for (let i = 0; i < 4; i++) { g.box(0.12, 0.032, 1.5, '#f4f4f0', -1.85 + i * 0.5, 0, 4.6); g.box(1.8, 0.033, 0.12, '#f4f4f0', -1.1, 0, 4.0 + i * 0.4); }
        g.box(0.5, 0.3, 0.32, '#c8a060', -0.3, 0, 5.1); g.box(0.12, 0.3, 0.05, '#8a6a3a', -0.3, 0.3, 5.1); g.box(0.75, 0.09, 0.1, '#e8c070', -1.0, 0.03, 5.2);
        E.malha(g);
        // as luzes da torre (de noite): pontinhos nas arestas que piscam
        let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        const piscas = []; for (let q = 0; q < 2; q++) { const gl = E.G(); for (let i = 0; i < 140; i++) { const y = rnd() * 58, m = meia(y) + 0.5, sx = rnd() < 0.5 ? -1 : 1, sz = rnd() < 0.5 ? -1 : 1, lado = rnd() < 0.5; gl.box(0.32, 0.32, 0.32, '#fffbe0', lado ? sx * m : (rnd() * 2 - 1) * m, y, TZ + (lado ? (rnd() * 2 - 1) * m : sz * m)); } const m = E.malhaLuz(gl); m.visible = false; piscas.push(m); }   // (duas metades das luzinhas, piscando fora de compasso)
        const gd = E.G(); for (let y = 0; y < 58; y += 4) { const m = meia(y) + 0.35; for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) gd.box(0.7, 3.6, 0.7, '#e8a040', sx * m, y, TZ + sz * m); }
        const dourado = E.malhaLuz(gd); dourado.visible = false;
        E.anim((dt, t) => { const on = !!(E.esq && E.esq.noite); piscas[0].visible = on && Math.sin(t * 17) > 0; piscas[1].visible = on && Math.sin(t * 13 + 1) > 0; });
        const t1 = E.extra(511, false, ['#2a64b8', '#3a3a40', '#f4f4f0', '#2a2a2e'], 4, 6, NORTE); if (t1) t1.poseFn = E.P.sentadoChao({ x: 4.5, z: 6.5, yaw: NORTE, joelho: true });
        const t2 = E.extra(512, true, ['#f2c230', '#f4f4f0', '#f4f4f0', '#f4f4f0'], 5.2, 6.4, NORTE); if (t2) t2.poseFn = E.P.sentadoChao({ x: 5.4, z: 6.6, yaw: NORTE, joelho: true });
        turistas(E, 64, -30, 30, -28, 40, { sem: 12, olha: [0, TZ], poses: ['sentado', 'sentado', 'pe', 'braco', 'deitado'], segs: [[[-1.4, 26], [0, 10.5]], [[1.5, 8.6], [-1.6, 4.4]], [[0.8, 13.6], [0, 9]]], fora: [[3.4, 6.4, 5.4, 7.6], [-15, 15, -62, -31]] });   // (8.0.31) o gramado do Campo de Marte cheio: piqueniques, gente deitada e tirando foto
        E.esq = { dourado, noite: false, t1, t2 };
      },
      planos: [
        { leg: TX.eiffel1, dur: 8, ini(E) { turista(E, E.eu, '#2a64b8'); if (E.par) turista(E, E.par, '#e8742a'); this.rodar = chegada(E, [0, 20], [0, 11], { tras: 5.6, lado: 1.4, alto: 1.5, olhaY: 4.6, dur: 8 }); } },
        { leg: TX.eiffel2, dur: 8,   // o piquenique na toalha xadrez, a torre atrás
          ini(E) {
            const j = !!E.par;
            E.prender(E.eu, 'maoD', (q) => { q.box(0.07, 0.07, 0.5, '#e8c070', 0.08, -0.3, -0.1); });   // a baguete
            E.eu.poseFn = E.P.sentadoChao({ x: j ? -1.55 : -1.2, z: 4.6, yaw: j ? LESTE - 0.3 : NORTE + 0.9, joelho: true });
            if (j) E.par.poseFn = E.P.sentadoChao({ x: -0.45, z: 4.45, yaw: OESTE + 0.3, joelho: true });
            E.cam({ px: 1.5, py: 1.05, pz: 8.6, tx: -1.1, ty: 4.0, tz: -8 });
          } },
        { leg: TX.eiffel3, dur: 9,   // a noite: a torre acesa e piscando
          ini(E) {
            const j = !!E.par;
            E.luz(Object.assign({}, NOITE), '#141c34'); E.nevoa('#141c34', 90, 300); E.esq.noite = true; E.esq.dourado.visible = true;
            for (const A of [E.esq.t1, E.esq.t2]) E.sumir(A);
            E.eu.poseFn = j ? E.P.abraco({ x: -0.45, z: 9, yaw: NORTE, lado: -1 }) : E.P.aponta({ x: 0, z: 9, yaw: NORTE, alto: 2.4 });
            if (j) E.par.poseFn = E.P.abraco({ x: 0.45, z: 9, yaw: NORTE, lado: 1 });
            E.cam({ px: 0.8, py: 1.0, pz: 13.6, tx: 0, ty: 11, tz: -20 });
          } },
      ],
    };
  }

  // ================================================================ 3. O COLISEU
  //   a elipse de arcos (4 andares; o lado sul mais baixo, o anel externo que caiu), a arena por dentro com as galerias do subsolo
  //   e as arquibancadas em degraus. O meio em (0, -30). Marcas: a via do lado de fora (de x -14 a -4, z -4), a arquibancada de
  //   cima (dentro, z -15), o portão com o gladiador (x 6, z -9).
  function coliseu() {
    const TRAV = '#d8c4a0', ESC = '#b8a27c', CZ = -30, A0 = 24, B0 = 19;
    return {
      roupa: ROUPA, luz: Object.assign({}, DIA), fundo: '#9ccaee', nevoa: { cor: '#d0e2f0', near: 90, far: 300 },
      montar(E) {
        const g = E.G();
        chaoXadrez(g, -40, 40, -60, 20, 4, '#c8bca4', '#bcb098'); g.box(300, 0.1, 300, '#8aa070', 0, -0.2, 0);
        // a elipse: pilares e arcos (o vão é o espaço entre os pilares), 4 andares; no sul o anel de fora caiu (só 2 andares)
        const N = 32;
        for (let i = 0; i < N; i++) {
          const a = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2, am = (a + a1) / 2, x = Math.cos(am) * A0, z = CZ + Math.sin(am) * B0, ang = Math.atan2(Math.sin(a1) * B0 - Math.sin(a) * B0, Math.cos(a1) * A0 - Math.cos(a) * A0);
          const andares = Math.sin(am) > 0.45 && Math.cos(am) < 0.3 ? 2 : 4, seg = Math.hypot(Math.cos(a1) * A0 - Math.cos(a) * A0, Math.sin(a1) * B0 - Math.sin(a) * B0);
          for (let k = 0; k < andares; k++) {
            const y = k * 4.2, px = Math.cos(a) * A0, pz = CZ + Math.sin(a) * B0;
            if (k < 3) { E.caixaGirada(g, 0.9, 3.0, 1.6, TRAV, px, y, pz, ang); E.caixaGirada(g, seg + 0.05, 1.2, 1.6, ESC, x, y + 3.0, z, ang); E.caixaGirada(g, seg + 0.1, 0.25, 1.7, TRAV, x, y + 4.0, z, ang); }
            else { E.caixaGirada(g, seg + 0.05, 4.0, 1.4, TRAV, x, y, z, ang); if (i % 2) E.caixaGirada(g, 0.6, 1.0, 1.42, '#6a5a44', x, y + 1.6, z, ang); }
          }
          // o anel de dentro (mais baixo) e as arquibancadas em degraus até a arena
          for (let k = 0; k < 4; k++) { const f = [0.9, 0.83, 0.7, 0.57][k], xi = Math.cos(am) * A0 * f, zi = CZ + Math.sin(am) * B0 * f; E.caixaGirada(g, seg * f + 0.1, [9, 7.6, 5.2, 2.8][k], [2.6, 2.6, 3.4, 3.4][k], k % 2 ? '#c8b490' : '#a8946e', xi, 0, zi, ang); }   // (4 degraus: o terraço de visitantes fica no segundo, em 7,6)
        }
        // a arena: o chão de madeira (um pedaço) e o subsolo à mostra (as paredes do labirinto)
        g.box(7, 7.6, 3.4, '#c8b490', 0, 0, -14.6); g.box(7.2, 0.25, 3.6, '#d8c4a0', 0, 7.6, -14.6); g.box(7.2, 0.9, 0.2, '#d8c4a0', 0, 7.85, -16.3);   // o terraço de visitantes lá em cima (com o parapeito)
        g.box(30, 0.1, 22, '#8a7a5a', 0, -0.05, CZ); g.box(12, 0.12, 10, '#a08050', -6, 0.0, CZ);
        for (let i = -4; i <= 4; i++) g.box(0.5, 1.2, 14, '#b09a74', i * 2.2 + 4, -0.6, CZ); for (let k = -2; k <= 2; k++) g.box(18, 1.0, 0.4, '#b09a74', 4, -0.6, CZ + k * 3);
        // o Arco de Constantino lá do lado, os pinheiros-mansos e a cidade
        g.box(10, 8, 3, TRAV, -30, 0, 6); g.box(3.2, 5.5, 3.1, '#6a6050', -30, 0, 6); g.box(11, 2, 3.2, ESC, -30, 8, 6);
        for (const [x, z] of [[-24, 14], [18, 12], [30, 2], [-40, -10]]) { g.box(0.4, 5, 0.4, '#6a4a30', x, 0, z); g.box(5, 1.4, 5, '#3f6a3a', x, 5, z); g.box(3.6, 0.8, 3.6, '#4a7a42', x, 6.4, z); }
        predios(E, g, -90, 90, 40, 0, 8, 16, 4, ['#e8b880', '#d8a070', '#e8c898', '#c88860']); predios(E, g, -100, 100, -100, 0, 10, 20, 8, ['#e8b880', '#d8a070', '#e8c898']);
        E.malha(g);
        // o gladiador da porta (a túnica vermelha, o capacete com a crista, o escudo)
        const gl = E.extra(521, false, ['#c8202e', '#c8202e', '#f2c230', '#6a4428'], 6, -9, SUL);
        if (gl) { E.prender(gl, 'cabeca', (q) => { q.box(0.62, 0.3, 0.62, '#c9a043', -0.02, 0.36, 0); q.box(0.1, 0.32, 0.5, '#c8202e', -0.02, 0.62, 0); q.box(0.06, 0.12, 0.6, '#c9a043', 0.28, 0.22, 0); }); E.prender(gl, 'maoE', (q) => { q.box(0.08, 0.7, 0.5, '#c8202e', 0.1, -0.35, -0.1); q.box(0.09, 0.2, 0.2, '#f2c230', 0.12, -0.35, -0.1); }); }
        const t1 = E.extra(522, true, ['#7a4fb0', '#f4f4f0', '#f4f4f0', '#f4f4f0'], -8, -2, NORTE); if (t1) { t1.poseFn = E.P.foto({ x: -9, z: -1, yaw: NORTE + 0.3 }); maquina(E, t1); }
        turistas(E, 22, -32, 32, -9, 14, { sem: 13, simples: true, olha: [0, -30], segs: [[[-21, 6], [-5, -2]], [[1.6, -3.6], [6.0, -8.4]], [[4.3, -5.0], [6.0, -8.6]]], fora: [[-10, -7.5, -2.5, 0.5]] });   // (8.0.31) a fila e os grupos de turistas em volta
        { const gi = E.G(); for (let i = 0; i < 18; i++) { const a = Math.PI / 2 + 0.75 + i / 18 * (Math.PI * 2 - 1.5), k = i % 2, f = [0.83, 0.7][k], y = [7.6, 5.2][k]; E.gente(gi, Math.cos(a) * A0 * f, CZ + Math.sin(a) * B0 * f, Math.atan2(Math.sin(a), -Math.cos(a)) + (i % 3 - 1) * 0.5, { s: 1100 + i, simples: true, y }); } E.malha(gi); }   // os visitantes nas arquibancadas (fora do terraço do sul)
        E.esq = { gl, t1 };
      },
      planos: [
        { leg: TX.coliseu1, dur: 8, ini(E) { turista(E, E.eu, '#2a64b8'); if (E.par) turista(E, E.par, '#e8742a'); if (E.esq.gl) E.esq.gl.poseFn = E.P.pe({ x: 6, z: -9.5, yaw: SUL - 0.4, bD: [1.2, -0.3, 0.8] }); this.rodar = chegada(E, [-16, 2], [-5, -2], { tras: 5.2, lado: -2.0, alto: 1.7, olhaY: 3.6, dur: 8 }); } },
        { leg: TX.coliseu2, dur: 8,   // lá dentro: em cima da arquibancada, olhando a arena
          ini(E) {
            const j = !!E.par, Y = 7.85;
            E.eu.poseFn = E.P.aponta({ x: j ? -0.6 : 0, y: Y, z: -15.6, yaw: NORTE - 0.2, alto: 1.5 });
            if (j) E.par.poseFn = E.P.pe({ x: 0.6, y: Y, z: -15.5, yaw: NORTE + 0.1 });
            E.cam({ px: 2.6, py: Y + 2.8, pz: -12.2, tx: -1.0, ty: 0.5, tz: -32 });   // (por cima dos dois: a arena lá embaixo aparece por cima do parapeito)
          } },
        { leg: TX.coliseu3, dur: 9,   // o gladiador da porta: a foto com ele (o par tira; sozinho, a selfie)
          ini(E) {
            const j = !!E.par;
            if (E.esq.t1) E.sumir(E.esq.t1);
            if (E.esq.gl) E.esq.gl.poseFn = E.P.pe({ x: 6.6, z: -8.6, yaw: SUL + 0.3, bD: [2.5, -0.35, 0.9] });
            if (j) { celular(E, E.par); E.eu.poseFn = E.P.abertos({ x: 5.6, z: -8.6, yaw: SUL - 0.2, ab: 0.9 }); E.par.poseFn = E.P.foto({ x: 4.3, z: -5.0, yaw: yawPara(1.8, -3.6) }); }
            else { celular(E, E.eu); E.eu.poseFn = E.P.selfie({ x: 5.6, z: -8.4, yaw: SUL - 0.3 }); }
            E.cam({ px: 1.6, py: 1.7, pz: -3.6, tx: 6.0, ty: 1.3, tz: -8.4 });
          } },
      ],
    };
  }

  // ================================================================ 4. A TORRE DE PISA
  //   o Campo dos Milagres: a grama com os caminhos de mármore, a torre (o meio da base em 0, -26; ela pende para o leste), a catedral
  //   a oeste (a fachada com os degraus em z -20) e o muro da cidade ao norte. Marcas: o caminho (de z 16 a 6), a foto (x 4,6, z 4),
  //   os degraus da catedral (x -21, z -18,6).
  function pisa() {
    const MAR = '#f2eee4', MAR2 = '#dcd6c8', TX0 = 0, TZ0 = -26;
    return {
      roupa: ROUPA, luz: Object.assign({}, DIA), fundo: '#9ccaee', nevoa: { cor: '#cfe2f2', near: 90, far: 300 },
      montar(E) {
        const g = E.G();
        g.box(300, 0.1, 300, '#5aa84a', 0, -0.12, 0); g.box(5, 0.03, 60, '#e8e2d4', 3, -0.02, 0); g.box(60, 0.03, 4, '#e8e2d4', -10, -0.02, -14);
        // a catedral: a nave comprida listrada, a fachada com as arcadas, a cúpula no cruzeiro e os degraus
        const CX = -21, CZ = -34; g.box(12, 13, 26, MAR, CX, 0, CZ); for (let y = 1; y < 13; y += 1.2) g.box(12.05, 0.25, 26.05, MAR2, CX, y, CZ);
        g.quad([CX - 6.2, 13, CZ + 13], [CX + 6.2, 13, CZ + 13], [CX + 6.2, 13, CZ - 13], [CX - 6.2, 13, CZ - 13], '#c8b8a0', [0, 1, 0]);
        g.box(12.4, 4, 0.4, MAR, CX, 13, CZ + 13); E.tronco(g, CX, 13, CZ + 13.2, 6.2, 0.1, 3, MAR, 4, Math.PI / 4);
        for (let k = 0; k < 4; k++) for (let i = 0; i < 9; i++) g.box(0.3, 1.6, 0.3, MAR2, CX - 5.2 + i * 1.3, 4 + k * 2.2, CZ + 13.15);
        for (const dx of [-3.5, 0, 3.5]) g.box(1.8, 3.2, 0.2, '#6a5a44', CX + dx, 0, CZ + 13.12);
        E.prisma(g, CX, 13, CZ - 2, 4, 3, MAR, 8); E.domo(g, CX, 16, CZ - 2, 4, '#c8b8a0', 8, 4);
        for (let i = 0; i < 3; i++) g.box(13 - i * 0.3, 0.3, 1.2, MAR2, CX, i * 0.3, CZ + 14.4 + 1.2 * (2 - i));   // os degraus
        // o batistério (redondo, com a cúpula) e o muro da cidade
        E.prisma(g, -52, 0, -36, 8, 10, MAR, 12); E.domo(g, -52, 10, -36, 8, '#d8c8b0', 12, 4, 0.8); g.box(240, 6, 2, '#b88a5a', 0, 0, -70); for (let x = -118; x < 120; x += 4) g.box(1.6, 1.2, 2.1, '#b88a5a', x, 6, -70);
        predios(E, g, -110, 110, -100, 0, 8, 16, 6, ['#e8b880', '#d8a070', '#e8c898', '#f0d8b0']);
        E.malha(g);
        // a torre (malha própria, girada: pende para o leste): a base, os 6 andares de colunas, o campanário
        const gt = E.G();
        E.prisma(gt, 0, 0, 0, 3.3, 4.6, MAR, 16); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; gt.box(0.4, 3.6, 0.4, MAR2, Math.cos(a) * 3.35, 0.4, Math.sin(a) * 3.35); }
        for (let k = 0; k < 6; k++) { const y = 4.6 + k * 3.6; E.prisma(gt, 0, y, 0, 2.7, 3.6, MAR2, 16); E.prisma(gt, 0, y + 3.3, 0, 3.55, 0.3, MAR, 16); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.28; gt.box(0.22, 3.3, 0.22, MAR, Math.cos(a) * 3.3, y, Math.sin(a) * 3.3); } }
        E.prisma(gt, 0, 26.2, 0, 2.3, 3.4, MAR, 14); E.prisma(gt, 0, 29.4, 0, 2.6, 0.3, MAR2, 14); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; gt.box(0.2, 2.8, 0.2, MAR2, Math.cos(a) * 2.4, 26.4, Math.sin(a) * 2.4); }
        const torre = E.malha(gt); torre.position.set(TX0, 0, TZ0); torre.rotation.z = -0.075;
        // turistas fazendo a mesma foto (em volta)
        const t1 = E.extra(541, true, ['#f2c230', '#2a3a5a', '#f4f4f0', '#f4f4f0'], 9, 2, NORTE); if (t1) t1.poseFn = E.P.empurra({ x: 9.5, z: 1.5, yaw: NORTE + 0.6 });
        const t2 = E.extra(542, false, ['#3fa36a', '#c8b48a', '#f4f4f0', '#2a2a2e'], 11, 8, NORTE); if (t2) { maquina(E, t2); t2.poseFn = E.P.foto({ x: 11, z: 8, yaw: NORTE }); }
        turistas(E, 30, -14, 22, -6, 26, { sem: 14, olha: [TX0, TZ0], poses: ['braco', 'braco', 'pe', 'sentado'], segs: [[[0.7, 22], [2.2, 6.5]], [[5.0, 10.2], [4.6, 4.2]], [[7.6, 8.8], [4.6, 4.2]]], fora: [[8.5, 12, 0.5, 9]] });   // (8.0.31) todo mundo fazendo a foto de "segurar a torre"
        E.esq = { t1, t2 };
      },
      planos: [
        { leg: TX.pisa1, dur: 8, ini(E) { turista(E, E.eu, '#2a64b8'); if (E.par) turista(E, E.par, '#e8742a'); this.rodar = chegada(E, [2.2, 17], [2.2, 7], { tras: 5.0, lado: 1.5, alto: 1.7, olhaY: 3.6, dur: 8 }); } },
        { leg: TX.pisa2, dur: 8,   // a foto: as mãos "segurando" a torre; o par fotografa de longe (é de onde a câmera olha)
          ini(E) {
            const j = !!E.par;
            E.eu.poseFn = E.P.empurra({ x: 4.6, z: 4.2, yaw: yawPara(-2.2, -6) });
            if (j) { maquina(E, E.par); E.par.poseFn = E.P.foto({ x: 7.6, z: 8.8, yaw: yawPara(-3.0, -4.6) }); }
            E.cam({ px: 5.0, py: 1.4, pz: 10.2, tx: 2.4, ty: 4.6, tz: -12 });
          } },
        { leg: TX.pisa3, dur: 9,   // o sorvete nos degraus da catedral, a torre do lado
          ini(E) {
            const j = !!E.par, bD = [1.35, -0.2, 1.6];
            sorvete(E, E.eu); if (j) sorvete(E, E.par);
            E.eu.poseFn = E.P.sentado({ x: j ? -21.6 : -21.1, z: -17.93, yaw: SUL + 0.2, h: 0.62, bD });
            if (j) E.par.poseFn = E.P.sentado({ x: -20.5, z: -17.93, yaw: SUL - 0.2, h: 0.62, bD });   // (8.1.4) na beirada do degrau (no meio dele, a canela atravessava a pedra)
            E.cam({ px: -19.0, py: 1.35, pz: -15.0, tx: -21, ty: 1.2, tz: -18.8 });
          } },
      ],
    };
  }

  // ================================================================ 5. A ESTÁTUA DA LIBERDADE
  //   a ilha (o meio em 0, -40) no meio da baía: o forte em estrela, o pedestal de granito e a estátua verde (a tocha levantada, a
  //   coroa, a placa). Manhattan ao fundo, a nordeste. Marcas: a balsa (x 8, z 26, de frente para a ilha), a praça (x 0, z -24),
  //   a foto da tocha (x 3, z -22).
  function liberdade() {
    const VERDE = '#6ab09a', VE2 = '#5a9a86', GRAN = '#b8b0a4', IZ = -40;
    return {
      roupa: ROUPA, luz: Object.assign({}, DIA), fundo: '#9cc8ec', nevoa: { cor: '#c8dcec', near: 100, far: 310 },
      montar(E) {
        const g = E.G();
        g.gt = 2; g.box(400, 0.2, 400, '#2f6f9a', 0, -0.5, 0); g.gt = 5; for (let z = -190; z < 190; z += 8) g.box(400, 0.02, 1.4, '#3a7aa6', 0, -0.29, z); g.gt = 0;   // (8.1.11) o mar e as faixas antigas
       
        E.prisma(g, 0, -0.4, IZ, 26, 0.6, '#5a9a4a', 18); chaoXadrez(g, -14, 14, IZ - 8, IZ + 22, 2, '#d0c8b8', '#c0b8a8', 0.2);
        // o forte em estrela (11 pontas) e o pedestal
        for (let i = 0; i < 22; i++) { const a0 = i / 22 * 6.28, a1 = (i + 1) / 22 * 6.28, r0 = i % 2 ? 7 : 10, r1 = i % 2 ? 10 : 7; const P = (a, r, y) => [Math.cos(a) * r, y, IZ + Math.sin(a) * r]; g.quad(P(a0, r0, 0.2), P(a1, r1, 0.2), P(a1, r1, 3), P(a0, r0, 3), GRAN, [Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)]); g.tri(P(a0, r0, 3), P(a1, r1, 3), [0, 3, IZ], GRAN, [0, 1, 0]); }
        E.tronco(g, 0, 3, IZ, 4.6, 3.6, 12, GRAN, 4, Math.PI / 4); g.box(6.2, 0.8, 6.2, '#a8a094', 0, 9, IZ); g.box(5.6, 1.2, 5.6, GRAN, 0, 13.8, IZ);
        // a estátua: a túnica com as dobras, os ombros, a cabeça e a coroa, o braço da tocha, a placa
        const Y = 15; E.tronco(g, 0, Y, IZ, 1.9, 1.25, 10.5, VERDE, 9); for (let i = 0; i < 6; i++) g.box(0.12, 9.5, 0.25, VE2, -1.1 + i * 0.45, Y + 0.4, IZ + 1.55);
        g.box(2.8, 1.0, 1.9, VERDE, 0, Y + 10.2, IZ); g.box(1.1, 1.3, 1.2, VERDE, 0, Y + 11.2, IZ); g.box(1.25, 0.35, 1.3, VE2, 0, Y + 12.4, IZ);
        for (let i = 0; i < 7; i++) { const a = -1.3 + i / 6 * 2.6; E.barra(g, [Math.sin(a) * 0.55, Y + 12.6, IZ + Math.cos(a) * 0.55], [Math.sin(a) * 1.6, Y + 13.3, IZ + Math.cos(a) * 1.6], 0.16, VERDE); }
        E.barra(g, [1.3, Y + 10.6, IZ], [1.9, Y + 15.5, IZ - 0.3], 0.6, VERDE); E.tronco(g, 2.0, Y + 15.4, IZ - 0.3, 0.35, 0.55, 0.6, '#c9a043', 8);
        g.box(1.0, 1.8, 0.35, VE2, -1.45, Y + 8.4, IZ + 0.6); E.barra(g, [-1.3, Y + 10.5, IZ], [-1.45, Y + 8.6, IZ + 0.5], 0.5, VERDE);
        // Manhattan ao fundo e um barquinho
        let s = 9; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let x = 40; x < 170; x += 5 + rnd() * 3) { const h = 12 + rnd() * 50; g.box(4 + rnd() * 2, h, 6, ['#8a9aac', '#a8b4c0', '#6a7a8c', '#b8c0c8'][Math.floor(rnd() * 4)], x, 0, -140 + rnd() * 30); if (rnd() < 0.15) g.box(1, 8, 1, '#c9ced4', x, h, -128); }
        E.malha(g);
        const gf = E.G(); E.prisma(gf, 0, 0, 0, 0.45, 0.9, '#f2a03a', 6); E.tronco(gf, 0, 0.9, 0, 0.45, 0.05, 0.9, '#ffd060', 6); const chama = E.malhaLuz(gf); chama.position.set(2.0, Y + 16.0, IZ - 0.3);
        E.anim((dt, t) => { chama.scale.y = 1 + Math.sin(t * 9) * 0.12; });
        // a balsa (o convés com a grade) e as ondinhas passando
        const gb = E.G(); gb.box(8, 1.2, 20, '#f4f4f0', 0, -0.9, 0); gb.box(8.2, 0.25, 20.2, '#2a64b8', 0, -0.2, 0); gb.box(7.6, 0.1, 19.6, '#8a8e94', 0, 0.25, 0); gb.box(6, 2.6, 8, '#e8e8ec', 0, 0.3, 3); gb.box(6.4, 0.3, 8.4, '#2a64b8', 0, 2.9, 3);
        for (const sx of [-1, 1]) { gb.box(0.08, 1.0, 19, '#2a2a2e', sx * 3.9, 0.3, 0); gb.box(0.1, 0.08, 19, '#2a2a2e', sx * 3.9, 1.3, 0); } gb.box(7.8, 1.0, 0.08, '#2a2a2e', 0, 0.3, -9.9); gb.box(7.8, 0.08, 0.1, '#2a2a2e', 0, 1.3, -9.9);
        const balsa = E.malha(gb); balsa.position.set(8, 0, 30);
        const gw = E.G(); gw.gt = 5; for (let z = -60; z < 60; z += 5) gw.box(40, 0.02, 0.6, '#5a9ac0', 0, -0.26, z); const ondas = E.malha(gw); ondas.position.set(8, 0, 30);
        E.anim((dt, t) => { if (!balsa.visible) return; ondas.position.z = 30 + ((t * 4) % 5); balsa.position.y = Math.sin(t * 1.4) * 0.08; });
        const t1 = E.extra(551, false, ['#e8402f', '#2a3a5a', '#f4f4f0', '#2a2a2e'], -7, -26, NORTE); if (t1) t1.poseFn = E.P.aponta({ x: -7, y: 0.2, z: -26.5, yaw: NORTE, alto: 2.7 });
        turistas(E, 26, -14, 16, -33, -12.5, { sem: 15, olha: [0, IZ], segs: [[[1.3, -14.5], [0, -24]], [[3.2, -7.5], [3, -21.5]], [[5.6, -17], [3, -21.5]]], fora: [[-8, -6, -27.5, -25.5]] });   // (8.0.31) a ilha cheia
        { const gp = E.G(); E.multidao(gp, 16, -3.4, 3.4, -8.5, 9.5, { sem: 16, fora: [[-2.4, 3.6, -9.9, -1.6], [-3.2, 3.2, -1.2, 7.2]], poses: ['pe', 'braco'], y: 0.35 }); balsa.add(E.malha(gp, balsa)); }   // os passageiros da balsa (andam com ela)
        E.esq = { balsa, ondas, t1, Y };
      },
      planos: [
        { leg: TX.liberdade1, dur: 8,   // na balsa: na grade da frente, a estátua chegando
          ini(E) {
            const j = !!E.par; turista(E, E.eu, '#2a64b8'); if (j) turista(E, E.par, '#e8742a');
            const bx = 8, bz = 30, y = 0.3;
            E.eu.poseFn = E.P.pe({ x: bx + (j ? -0.5 : 0), y, z: bz - 9.3, yaw: NORTE, bE: [1.3, 0.25, 0.5], bD: [1.3, -0.25, 0.5] });
            if (j) E.par.poseFn = E.P.aponta({ x: bx + 0.6, y, z: bz - 9.2, yaw: NORTE - 0.15, alto: 1.7 });
            E.cam({ px: bx + 1.4, py: 2.6, pz: bz - 4.4, tx: 0, ty: 7, tz: -40 });
          } },
        { leg: TX.liberdade2, dur: 8,   // na ilha: de perto, olhando para cima
          ini(E) {
            const j = !!E.par; E.esq.balsa.visible = false; E.esq.ondas.visible = false;
            E.eu.poseFn = E.P.pe({ x: j ? -0.5 : 0, y: 0.2, z: -24, yaw: NORTE, cab: 0.3 });
            if (j) E.par.poseFn = E.P.aponta({ x: 0.6, y: 0.2, z: -24.2, yaw: NORTE + 0.1, alto: 2.6 });
            E.cam({ px: 1.3, py: 1.8, pz: -14.5, tx: 0, ty: 9, tz: -40 });
          } },
        { leg: TX.liberdade3, dur: 9,   // a pose da tocha: o braço direito para o alto, igual a ela
          ini(E) {
            const j = !!E.par;
            if (E.esq.t1) E.sumir(E.esq.t1);
            E.eu.poseFn = E.P.aponta({ x: 3.0, y: 0.2, z: -21.5, yaw: SUL + 0.3, alto: 2.95 });
            if (j) { celular(E, E.par); E.par.poseFn = E.P.foto({ x: 5.6, y: 0.2, z: -17.0, yaw: yawPara(-2.6, -4.5) }); }
            E.cam({ px: 3.2, py: 1.6, pz: -7.5, tx: 2.6, ty: 11, tz: -40 });   // (de longe: ela inteira, com a tocha, e os dois embaixo)
          } },
      ],
    };
  }

  // ================================================================ 6. O BIG BEN
  //   a ponte de Westminster (o meio em x 0, de z 34 a -24, em y 4) por cima do Tâmisa; a Torre Elizabeth na ponta norte, a oeste
  //   (x -16, z -38), o Parlamento ao longo do rio, a London Eye do outro lado, o ônibus vermelho passando e a cabine telefônica
  //   (x -8, z -26, no calçadão). Marcas: a caminhada (de z 22 a 10, na calçada da ponte), o relógio (x -10, z -30), a cabine.
  function bigben() {
    const PEDRA = '#d8c49a', PE2 = '#c4ae84', TXX = -16, TZZ = -38, PY = 4;
    return {
      roupa: ROUPA, luz: { ceu: '#d8dde4', chao: '#6a6a66', hi: 0.72, sol: '#f0f0ec', si: 0.55, sp: [6, 24, 14] }, fundo: '#b8c6d4', nevoa: { cor: '#c4ccd6', near: 80, far: 290 },
      altura: (x, z) => (z < -24 || z > 36 || Math.abs(x) < 6 ? PY : null),
      montar(E) {
        const g = E.G();
        g.gt = 2; g.box(400, 0.2, 400, '#4a6a76', 0, -0.4, 0); g.gt = 0; g.box(400, PY + 0.4, 60, '#8a8e86', 0, -0.4, -54); g.box(400, PY + 0.4, 60, '#8a8e86', 0, -0.4, 66);   // o rio e as duas margens
        g.box(300, 0.03, 60, '#9a9e98', 0, PY, -54); g.box(300, 0.04, 4, '#c8c4bc', 0, PY, -26);   // o calçadão
        // a ponte: o tabuleiro, as calçadas, o guarda-corpo verde, os postes e os arcos por baixo
        g.box(12, 0.6, 62, '#5a7a5a', 0, PY - 0.6, 6); g.box(8, 0.1, 62, '#3a3c40', 0, PY, 6); for (const sx of [-1, 1]) { g.box(2, 0.2, 62, '#b8b4ac', sx * 5, PY, 6); g.box(0.15, 1.1, 62, '#3a6a4a', sx * 5.95, PY, 6); }
        for (let z = -22; z < 36; z += 6) for (const sx of [-1, 1]) { g.box(0.18, 4, 0.18, '#3a5a4a', sx * 5.6, PY, z); g.box(0.6, 0.6, 0.6, '#f4f0d8', sx * 5.6, PY + 4, z); }
        for (let z = -18; z < 36; z += 12) { g.box(12, PY - 0.6, 2.2, '#7a8a7a', 0, -0.4, z); }
        // a Torre Elizabeth: o fuste, os relógios das 4 faces, o campanário, o telhado em pirâmide e a ponta
        const H = PY; g.box(5.4, 30, 5.4, PEDRA, TXX, H, TZZ); for (let y = H + 2; y < H + 28; y += 2.5) g.box(5.5, 0.25, 5.5, PE2, TXX, y, TZZ);
        for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) g.box(0.25, 26, 0.3, PE2, TXX - 1.8 + i * 1.2, H + 2, TZZ + 2.72 * (k ? 1 : -1));
        g.box(6.2, 6, 6.2, PE2, TXX, H + 30, TZZ); for (const [dx, dz] of [[0, 3.11], [0, -3.11], [3.11, 0], [-3.11, 0]]) g.box(dz ? 4.6 : 0.06, 4.6, dz ? 0.06 : 4.6, '#f4f0e0', TXX + dx, H + 30.7, TZZ + dz);
        g.box(5.8, 3.2, 5.8, '#3a3a40', TXX, H + 36, TZZ); E.tronco(g, TXX, H + 39.2, TZZ, 4.0, 0.3, 7, '#4a5a5a', 4, Math.PI / 4); g.box(0.3, 3, 0.3, '#c9a043', TXX, H + 46, TZZ);
        // o Parlamento (ao longo do rio, para oeste) com as torrezinhas
        g.box(60, 14, 12, PEDRA, TXX - 34, H, TZZ - 4); for (let x = -60; x < -18; x += 3) { g.box(0.6, 3, 0.6, PE2, TXX - 34 + x + 40, H + 14, TZZ + 2); g.box(1.2, 10, 0.4, PE2, x - 12, H + 2, TZZ + 2.1); }
        g.box(8, 30, 8, PEDRA, TXX - 62, H, TZZ - 4);
        // a London Eye do outro lado (a roda gira)
        g.box(1, 24, 1, '#c9ced4', 46, H, -44); g.box(1, 24, 1, '#c9ced4', 52, H, -44);
        E.malha(g);
        const gr = E.G(), R = 22; for (let i = 0; i < 32; i++) { const a0 = i / 32 * 6.28, a1 = (i + 1) / 32 * 6.28; E.barra(gr, [0, Math.cos(a0) * R, Math.sin(a0) * R], [0, Math.cos(a1) * R, Math.sin(a1) * R], 0.4, '#e8ecf0'); if (i % 2 === 0) { E.barra(gr, [0, 0, 0], [0, Math.cos(a0) * R, Math.sin(a0) * R], 0.1, '#c9ced4'); gr.box(1.4, 1.2, 1.4, '#7ac0e8', 0, Math.cos(a0) * R - 0.6, Math.sin(a0) * R); } }
        const roda = E.malha(gr); roda.position.set(49, H + 24, -44); roda.rotation.y = Math.PI / 2;
        // os ponteiros do relógio (a face sul: o grande gira um pouco por segundo na cena) e o ônibus de dois andares
        const gp = E.G(); gp.box(0.1, 1.9, 0.1, '#1c1c1f', 0, 0, 0); const minuto = E.malha(gp); minuto.position.set(TXX, H + 33, TZZ + 3.16);
        const gh = E.G(); gh.box(0.12, 1.3, 0.1, '#1c1c1f', 0, 0, 0); const hora = E.malha(gh); hora.position.set(TXX, H + 33, TZZ + 3.17); hora.rotation.z = -2.1;
        E.anim((dt, t) => { minuto.rotation.z = -t * 0.35; roda.rotation.x = t * 0.02; });
        const gb = E.G(); gb.box(2.5, 1.8, 9, '#c8202e', 0, 0.3, 0); gb.box(2.52, 1.6, 8.6, '#c8202e', 0, 2.1, 0); for (let z = -4; z < 4.2; z += 1.1) { gb.box(2.56, 0.7, 0.8, '#2a3a4a', 0, 1.1, z); gb.box(2.56, 0.7, 0.8, '#2a3a4a', 0, 2.6, z); } for (const z of [-3, 3]) for (const sx of [-1, 1]) gb.box(0.3, 0.7, 0.7, '#1c1c1f', sx * 1.2, 0, z);
        const onibus = E.malha(gb); onibus.position.set(-2, PY, 40);
        E.anim((dt) => { onibus.position.z -= 5 * dt; if (onibus.position.z < -18) onibus.position.z += 70; });   // (o ônibus volta antes da ponta norte: não passa na frente das câmeras do calçadão)
        // a cabine telefônica vermelha no calçadão
        const gc = E.G(), CBX = -7.5, CBZ = -27; gc.box(1.1, 2.6, 1.1, '#c8202e', CBX, PY, CBZ); gc.box(1.2, 0.3, 1.2, '#c8202e', CBX, PY + 2.6, CBZ); for (let y = 0.6; y < 2.3; y += 0.5) for (const d of [-0.2, 0.2]) gc.box(0.36, 0.42, 0.04, '#9ad0e8', CBX + d, PY + y, CBZ + 0.56); gc.box(0.8, 0.18, 0.05, '#f4f4f0', CBX, PY + 2.35, CBZ + 0.58);
        E.malha(gc);
        turistas(E, 18, -14, 2, -37, -24.5, { sem: 27, y: PY, olha: [TXX, TZZ], segs: [[[-2.1, -24.8], [-6.5, -26.7]], [[-4.2, -24], [-6.6, -26.7]]], fora: [[TXX - 5, TXX + 5, TZZ - 5, TZZ + 5]] });   // a calçada do Parlamento
        turistas(E, 40, -5.4, 5.4, -22, 36, { sem: 17, y: PY, segs: [[[3.5, 28], [4.7, 9.5]], [[-2.1, -24.8], [-6.5, -26.7]], [[-4.2, -24], [-6.6, -26.7]]] });   // (8.0.31) a ponte com gente indo e vindo
        E.esq = { PY, CBX, CBZ, onibus };
      },
      planos: [
        { leg: TX.bigben1, dur: 8, ini(E) { turista(E, E.eu, '#2a64b8'); if (E.par) turista(E, E.par, '#e8742a'); this.rodar = chegada(E, [4.7, 22], [4.7, 10], { tras: 5.6, lado: 1.2, alto: 1.5, y: E.esq.PY, olhaY: 4.4, dur: 8 }); } },
        { leg: TX.bigben2, dur: 8,   // o relógio: embaixo da torre, olhando para cima
          ini(E) {
            const j = !!E.par, Y = E.esq.PY;
            E.eu.poseFn = E.P.aponta({ x: j ? -8.9 : -8.4, y: Y, z: -31.4, yaw: yawPara(-7, -6.6), alto: 2.5 });
            if (j) E.par.poseFn = E.P.pe({ x: -7.9, y: Y, z: -31.2, yaw: yawPara(-8, -7), cab: 0.35 });
            E.cam({ px: -10.5, py: Y + 26, pz: -17.5, tx: -16, ty: Y + 31.5, tz: -35 }); E.esq.onibus.visible = false;   // (o relógio de perto, com o ponteiro andando: os dois ficam lá embaixo, fora do quadro)
          } },
        { leg: TX.bigben3, dur: 9,   // a cabine vermelha: acenando do lado dela; o par fotografa
          ini(E) {
            const j = !!E.par, Y = E.esq.PY, X0 = E.esq.CBX, Z0 = E.esq.CBZ;
            E.eu.poseFn = E.P.acena({ x: X0 + 0.95, y: Y, z: Z0 + 0.3, yaw: SUL + 0.3 });
            if (j) { maquina(E, E.par); E.par.poseFn = E.P.foto({ x: X0 + 3.3, y: Y, z: Z0 + 3.0, yaw: yawPara(-2.3, -2.6) }); }
            E.cam({ px: X0 + 5.4, py: Y + 1.5, pz: Z0 + 2.2, tx: X0 + 0.3, ty: Y + 1.4, tz: Z0 + 0.3 });
          } },
      ],
    };
  }

  // ================================================================ 7. AS PIRÂMIDES DE GIZÉ
  //   o deserto: a Grande Pirâmide ao norte (0, -78), as outras duas a noroeste, a Esfinge (16, -34) olhando para o sul, as dunas.
  //   Marcas: os camelos (de z 14 a 2, x -2 e 0,4), a Esfinge (x 12, z -18), a duna do pôr do sol (x -6, z 10).
  function piramides() {
    const AREIA = '#d8b878', PEDRA = '#d4a868', PE2 = '#c09458';
    function piramide(g, x, z, base, h, cor, cor2, topo) {
      const n = 14; for (let i = 0; i < n; i++) { const b = base * (1 - i / n), y = h * i / n; g.box(b, h / n + 0.02, b, i % 2 ? cor : cor2, x, y, z); }
      E0.tronco(g, x, h - h / n, z, base / n * 0.72, 0, h / n * 1.2, topo || cor, 4, Math.PI / 4);
    }
    function camelo(E, cor) {
      const g = E.G(); g.box(1.9, 0.9, 0.75, cor, 0, 1.45, 0); g.box(0.8, 0.5, 0.6, cor, -0.1, 2.3, 0); g.box(0.7, 0.1, 0.9, '#c8202e', -0.1, 2.8, 0);
      E.barra(g, [0.8, 2.0, 0], [1.25, 2.9, 0], 0.32, cor); g.box(0.6, 0.32, 0.34, cor, 1.42, 2.8, 0); g.box(0.12, 0.16, 0.1, cor, 1.2, 3.1, 0.12); g.box(0.12, 0.16, 0.1, cor, 1.2, 3.1, -0.12);
      const m = E.malha(g), pernas = [];
      for (const [x, z] of [[0.7, 0.25], [0.7, -0.25], [-0.7, 0.25], [-0.7, -0.25]]) { const gp = E.G(); gp.box(0.18, 1.5, 0.18, cor, 0, -1.5, 0); gp.box(0.24, 0.1, 0.24, '#8a6a44', 0, -1.55, 0); const p = E.malha(gp, m); p.position.set(x, 1.55, z); pernas.push({ p, f: (x > 0) === (z > 0) ? 0 : Math.PI }); }
      return { m, pernas };
    }
    let E0 = null;
    return {
      roupa: ROUPA, luz: { ceu: '#f4e8d8', chao: '#a88a5a', hi: 0.7, sol: '#fff0d0', si: 0.8, sp: [10, 26, 8] }, fundo: '#a8d0ee', nevoa: { cor: '#e8dcc4', near: 100, far: 320 },
      montar(E) {
        E0 = E; const g = E.G(); let s = 19; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        g.box(400, 0.1, 400, AREIA, 0, -0.12, 0); for (let i = 0; i < 26; i++) { const x = (rnd() - 0.5) * 260, z = (rnd() - 0.5) * 260; if (Math.hypot(x, z + 30) > 40) E.domo(g, x, -0.2, z, 6 + rnd() * 10, rnd() < 0.5 ? '#d0ae70' : '#dcbc80', 7, 3, 0.25); }
        for (let i = 0; i < 40; i++) g.box(1 + rnd() * 2, 0.05, 0.4, '#c8a468', (rnd() - 0.5) * 60, -0.02, (rnd() - 0.5) * 50);
        piramide(g, 0, -78, 46, 30, PEDRA, PE2); piramide(g, -46, -104, 42, 28, PEDRA, PE2, '#e8dcc0'); piramide(g, -84, -122, 22, 14, PEDRA, PE2);
        for (let i = 0; i < 3; i++) piramide(g, -64 + i * 9, -96, 7, 5, PE2, PEDRA);
        // a Esfinge: o corpo de leão deitado, as patas para a frente, a cabeça com o lenço listrado
        const SX = 16, SZ = -34; g.box(5, 3.6, 16, '#c8a060', SX, 0, SZ - 3); g.box(4.2, 1.2, 6, '#c8a060', SX - 1.2, 0, SZ + 7.5); g.box(4.2, 1.2, 6, '#c8a060', SX + 1.2, 0, SZ + 7.5);
        g.box(3.6, 3.4, 3.4, '#c8a060', SX, 3.4, SZ + 4.2); g.box(4.6, 3.0, 2.6, '#b89050', SX, 3.0, SZ + 3.4); for (let i = 0; i < 5; i++) g.box(4.65, 0.2, 2.65, '#8a7040', SX, 3.3 + i * 0.55, SZ + 3.4);
        g.box(3.2, 2.4, 0.2, '#c8a060', SX, 3.7, SZ + 5.9); g.box(0.6, 0.18, 0.12, '#6a5030', SX - 0.7, 5.0, SZ + 6.0); g.box(0.6, 0.18, 0.12, '#6a5030', SX + 0.7, 5.0, SZ + 6.0); g.box(1.2, 0.18, 0.12, '#6a5030', SX, 4.1, SZ + 6.0);
        for (let i = 0; i < 8; i++) E.arvore(g, -60 + i * 6 + rnd() * 3, 40 + rnd() * 6, 1.3, 'palma');
        E.malha(g);
        // o sol do fim da tarde (atrás das pirâmides) e os camelos
        const gs = E.G(); E.prisma(gs, 0, 0, 0, 9, 0.2, '#ffb050', 16); E.prisma(gs, 0, 0.2, 0, 7, 0.2, '#ffe090', 16); const sol = E.malhaLuz(gs); sol.rotation.x = Math.PI / 2; sol.position.set(-30, 18, -190); sol.visible = false;
        const c1 = camelo(E, '#c8a070'), c2 = camelo(E, '#b8905a');
        const guia = E.extra(571, false, ['#f4f4f0', '#f4f4f0', '#3a6ad8', '#6a4428'], -3, 16, NORTE); if (guia) E.prender(guia, 'cabeca', (q) => { q.box(0.62, 0.26, 0.64, '#f4f4f0', -0.02, 0.4, 0); });
        const t1 = E.extra(572, true, ['#e86a9a', '#f4f4f0', '#f4f4f0', '#f4f4f0'], 9, -16, NORTE); if (t1) { maquina(E, t1); t1.poseFn = E.P.foto({ x: 24, z: -12, yaw: NORTE - 0.4 }); }
        turistas(E, 14, SX - 2, SX + 14, SZ + 9, SZ + 20, { sem: 28, olha: [SX, SZ + 4], segs: [[[SX - 6.4, SZ + 21.5], [SX - 2.2, SZ + 16]]], fora: [[22, 26, -14, -10]] });   // a turma tirando foto na frente da Esfinge
        turistas(E, 26, -30, 34, -60, 24, { sem: 18, olha: [0, -78], segs: [[[-9, 18], [1.0, 2]], [[SX - 6.4, SZ + 21.5], [SX - 2.2, SZ + 16]], [[-3.2, 14], [-6.5, 10]]], fora: [[SX - 3, SX + 3, SZ - 12, SZ + 11], [22, 26, -14, -10]] });   // (8.0.31) os grupos de turistas pelo platô
        E.esq = { sol, c1, c2, guia, t1, SX, SZ };
      },
      planos: [
        { leg: TX.piramides1, dur: 8,   // de camelo: os dois camelos andando para o norte, o guia na frente
          ini(E) {
            const j = !!E.par, c1 = E.esq.c1, c2 = E.esq.c2; turista(E, E.eu, '#2a64b8'); if (j) turista(E, E.par, '#e8742a');
            const pos = (x0, z0, atraso) => (t) => ({ x: x0, z: z0 - Math.max(0, t - atraso) * 1.2 });
            const fa = pos(j ? -2.2 : -1, 14, 0), fb = pos(0.6, 15.6, 0.3), t0 = E.agora();
            c2.m.visible = j;
            E.anim(() => { const t = E.agora() - t0; if (t > 9.5) return; const a = fa(t), b = fb(t); c1.m.position.set(a.x, 0, a.z); c1.m.rotation.y = NORTE; c2.m.position.set(b.x, 0, b.z); c2.m.rotation.y = NORTE; for (const c of [c1, c2]) for (const q of c.pernas) q.p.rotation.z = Math.sin(t * 4 + q.f) * 0.35; });
            const sela = (A, f) => (B, m, r, dt) => { const p = f(E.agora() - t0); E.P.sentado({ x: p.x, z: p.z + 0.15, yaw: NORTE, h: 2.92, semBorda: true, abre: 0.55, bE: [0.7, 0.2, 1.2], bD: [0.7, -0.2, 1.2] })(B, m, r, dt); };
            E.eu.poseFn = sela(E.eu, fa); if (j) E.par.poseFn = sela(E.par, fb);
            if (E.esq.guia) { const fg = pos(j ? -2.2 : -1, 11.6, 0); E.esq.guia.poseFn = (B, m, r, dt) => { const p = fg(E.agora() - t0); E.P.corre({ x: p.x, z: p.z, yaw: NORTE, cad: 6 })(B, m, r, dt); }; }
            E.cam(() => { const a = fa(E.agora() - t0); return { px: a.x - 6.4, py: 2.8, pz: a.z + 3.6, tx: a.x + 1.4, ty: 3.6, tz: a.z - 6 }; });   // (do lado oeste: o camelo do par fica atrás)
          } },
        { leg: TX.piramides2, dur: 8,   // a Esfinge: na frente dela, a Grande Pirâmide atrás
          ini(E) {
            const j = !!E.par, SX = E.esq.SX, SZ = E.esq.SZ;
            for (const c of [E.esq.c1, E.esq.c2]) c.m.visible = false; E.sumir(E.esq.guia);
            E.eu.poseFn = E.P.aponta({ x: SX - 3.2, z: SZ + 16, yaw: yawPara(3, -12), alto: 1.8 });
            if (j) E.par.poseFn = E.P.pe({ x: SX - 2.2, z: SZ + 16.4, yaw: yawPara(2, -12) });
            E.cam({ px: SX - 6.4, py: 1.5, pz: SZ + 21.5, tx: SX - 1.0, ty: 4.5, tz: SZ - 2 });
          } },
        { leg: TX.piramides3, dur: 9,   // o pôr do sol: sentados na duna, as pirâmides no contraluz
          ini(E) {
            const j = !!E.par;
            E.sumir(E.esq.t1);
            E.luz(Object.assign({}, TARDE), '#f0a070'); E.nevoa('#e8a878', 120, 330); E.esq.sol.visible = true;
            E.eu.poseFn = E.P.sentadoChao({ x: j ? -6.5 : -6, z: 10, yaw: NORTE + 0.15, joelho: true });
            if (j) E.par.poseFn = E.P.sentadoChao({ x: -5.4, z: 10.1, yaw: NORTE + 0.15, joelho: true });
            E.cam({ px: -3.2, py: 1.25, pz: 14.0, tx: -12, ty: 9, tz: -90 });
          } },
      ],
    };
  }

  // ================================================================ 8. O TAJ MAHAL
  //   o espelho d’água comprido (x 0, de z 22 a -38), os ciprestes, a plataforma de mármore com o mausoléu (0, -62): o corpo de
  //   cantos cortados com os arcos, a cúpula de cebola, os quiosques e os 4 minaretes. O reflexo é a mesma malha virada embaixo da
  //   água (que é meio transparente). Marcas: a caminhada (de z 24 a 14), o banco (x 0, z 18), a beira da água (x -2,4, z 4).
  function taj() {
    const MAR = '#f4f2ec', MA2 = '#dedad0', TZ = -62;
    function mausoleu(E, g) {
      g.box(36, 2.4, 36, MA2, 0, 0, TZ); g.box(36.4, 0.3, 36.4, MAR, 0, 2.4, TZ);
      E.prisma(g, 0, 2.7, TZ, 12.5, 15, MAR, 8, Math.PI / 8);
      for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i / 8 * Math.PI * 2 + Math.PI / 8, d = 11.6, x = Math.cos(a) * d, z = TZ + Math.sin(a) * d, ang = a + Math.PI / 2, big = i % 2 === 0;
        E.caixaGirada(g, big ? 5.6 : 3.2, big ? 9.5 : 5, 0.5, '#c8c0b0', x, 3.2, z, ang); E.caixaGirada(g, big ? 4.6 : 2.4, big ? 8.5 : 4.2, 0.6, '#6a6458', x, 3.2, z, ang); if (!big) E.caixaGirada(g, 2.4, 4.2, 0.6, '#6a6458', x, 9.4, z, ang); }
      E.prisma(g, 0, 17.7, TZ, 6.4, 3.2, MAR, 16); E.domo(g, 0, 20.9, TZ, 7.4, MAR, 16, 5, 1.0); E.tronco(g, 0, 26.6, TZ, 4.4, 0.4, 5.5, MAR, 16); g.box(0.25, 3.2, 0.25, '#c9a043', 0, 31.8, TZ);
      for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = dx * 7.5, z = TZ + dz * 7.5; for (const [a, b] of [[0.9, 0.9], [-0.9, 0.9], [0.9, -0.9], [-0.9, -0.9]]) g.box(0.25, 3, 0.25, MAR, x + a, 17.7, z + b); E.domo(g, x, 20.7, z, 2.0, MAR, 10, 3); g.box(0.12, 1, 0.12, '#c9a043', x, 22.7, z); }
      for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = dx * 16.5, z = TZ + dz * 16.5; E.prisma(g, x, 2.7, z, 1.0, 26, MAR, 10); for (const y of [10, 18, 26]) E.prisma(g, x, 2.7 + y - 1, z, 1.6, 0.5, MA2, 10); E.domo(g, x, 28.7, z, 1.4, MAR, 10, 3); }
    }
    return {
      roupa: ROUPA, luz: { ceu: '#eaf2fc', chao: '#9aa080', hi: 0.7, sol: '#fff6e8', si: 0.74, sp: [8, 26, 12] }, fundo: '#a4cdee', nevoa: { cor: '#dce8f2', near: 110, far: 320 },
      montar(E) {
        const g = E.G();
        const PX = 2.1, PZ0 = -38, PZ1 = 22;   // a janela do espelho d’água (o chão tem um buraco ali: o reflexo aparece por baixo)
        g.box(200 - PX, 0.1, 400, '#6aa84f', -(100 + PX / 2), -0.12, 0); g.box(200 - PX, 0.1, 400, '#6aa84f', 100 + PX / 2, -0.12, 0); g.box(PX * 2, 0.1, 200 + PZ0, '#6aa84f', 0, -0.12, PZ0 - (200 + PZ0) / 2); g.box(PX * 2, 0.1, 200 - PZ1, '#6aa84f', 0, -0.12, PZ1 + (200 - PZ1) / 2);
        for (const sx of [-1, 1]) { g.box(8 - PX, 0.06, 70, '#d8d2c4', sx * (PX + (8 - PX) / 2), -0.06, -8); g.box(0.25, 0.12, PZ1 - PZ0, '#c8c0b0', sx * (PX + 0.12), -0.02, (PZ0 + PZ1) / 2); g.box(0.05, 40, PZ1 - PZ0, '#1c3a52', sx * PX, -40, (PZ0 + PZ1) / 2); }   // a passarela, a borda e as paredes do espelho
        g.box(PX * 2, 40, 0.05, '#1c3a52', 0, -40, PZ1); for (let z = 20; z > -38; z -= 4) for (const sx of [-1, 1]) E.arvore(g, sx * 6.2, z, 0.95, 'cipreste');
        for (let z = 16; z > -36; z -= 6) g.box(0.12, 0.6, 0.12, '#f4f8fc', 0, 0, z);   // os repuxos
        for (const sx of [-1, 1]) { g.box(16, 12, 14, '#b85a3a', sx * 44, 0, TZ); E.domo(g, sx * 44, 12, TZ, 4, MAR, 10, 3); for (const dz of [-1, 1]) E.domo(g, sx * 44, 12, TZ + dz * 5, 2, MAR, 8, 3); }   // as mesquitas vermelhas dos lados
        g.box(1.8, 0.45, 0.6, MAR, 0, 0, 24.0); g.box(1.9, 0.08, 0.7, MA2, 0, 0.45, 24.0);   // o banco de mármore
        mausoleu(E, g);
        E.malha(g);
        // a água (meio transparente) e o reflexo (a mesma geometria, virada)
        const ga = E.G(); ga.gt = 2; ga.box(4.2, 0.02, 60, '#3a7aa8', 0, -0.06, -8);
        const agua = new THREE.Mesh(ga.malha(null).geometry, E.api.guardar(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.62 }))); E.grupo.add(agua);
        const gr = E.G(); mausoleu(E, gr); const refl = new THREE.Mesh(gr.malha(null).geometry, E.api.guardar(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, color: 0x9aaabc }))); refl.scale.y = -1; refl.position.y = -0.12; E.grupo.add(refl);
        const t1 = E.extra(581, true, ['#e8742a', '#f4f4f0', '#f4f4f0', '#f4f4f0'], 3, 6, NORTE); if (t1) { maquina(E, t1); t1.poseFn = E.P.foto({ x: 3, z: 8, yaw: NORTE }); }
        turistas(E, 30, -8, 8, -40, 21, { sem: 19, olha: [0, TZ], fora: [[-2.4, 2.4, -40, 23], [2, 4.4, 6.5, 9.5], [-6.9, -5.5, -40, 22], [5.5, 6.9, -40, 22]],   /* (as fileiras de ciprestes) */ segs: [[[-4.2, 35.4], [-3, 20.5]], [[0.7, 12], [-3.6, 4.4]]] });   // (8.0.31) as passarelas cheias (fora do espelho d'água)
        E.esq = { t1 };
      },
      planos: [
        { leg: TX.taj1, dur: 8, ini(E) { turista(E, E.eu, '#2a64b8'); if (E.par) turista(E, E.par, '#e8742a'); this.rodar = chegada(E, [-3.0, 30], [-3.0, 21], { tras: 5.2, lado: 1.2, alto: 1.9, olhaY: 3.4, dur: 8 }); } },
        { leg: TX.taj2, dur: 8,   // o banco: sentados de costas para o Taj
          ini(E) {
            const j = !!E.par;
            E.eu.poseFn = E.P.sentado({ x: j ? -0.45 : 0, z: 24.0, yaw: SUL, h: 0.53, bE: [0.3, 0.2, 0.6], bD: [0.3, -0.2, 0.6] });
            if (j) E.par.poseFn = E.P.sentado({ x: 0.45, z: 24.0, yaw: SUL, h: 0.53, bE: [0.3, 0.2, 0.6], bD: [0.3, -0.2, 0.6] });
            E.cam({ px: 0, py: 1.2, pz: 29.5, tx: 0, ty: 5.5, tz: -20 });
          } },
        { leg: TX.taj3, dur: 9,   // o fim da tarde: na beira da água, o reflexo do Taj
          ini(E) {
            const j = !!E.par;
            E.sumir(E.esq.t1);
            E.luz(Object.assign({}, TARDE), '#f2b490'); E.nevoa('#f0c0a8', 120, 330);
            E.eu.poseFn = j ? E.P.abraco({ x: -3.9, z: 4.4, yaw: NORTE, lado: 1 }) : E.P.pe({ x: -3.3, z: 4.4, yaw: NORTE });
            if (j) E.par.poseFn = E.P.abraco({ x: -3.1, z: 4.4, yaw: NORTE, lado: -1 });
            E.cam({ px: 0.7, py: 0.6, pz: 12.0, tx: -0.2, ty: 2.2, tz: -40 });
          } },
      ],
    };
  }

  // ================================================================ 9. A GRANDE MURALHA
  //   os morros verdes e a muralha seguindo a crista (o caminho: z = zm(x), o chão da passarela em y = hm(x) + 4), com as torres de
  //   vigia. Marcas: a subida (de x -16 a -6), a ameia (x 2), a torre de vigia (x 14, o teto em hm + 9).
  function muralha() {
    const zm = (x) => -10 + Math.sin(x / 22) * 9, hm = (x) => 5 + Math.sin(x / 14) * 4 + x * 0.05, PED = '#8a8478', PE2 = '#a09888', TOR = [-30, 14, 52];
    const yPass = (x) => hm(x) + 4;
    return {
      roupa: ROUPA, luz: { ceu: '#e4eef8', chao: '#6a8a5a', hi: 0.7, sol: '#fff4e0', si: 0.74, sp: [10, 26, 12] }, fundo: '#a8cce8', nevoa: { cor: '#c8d8e4', near: 80, far: 300 },
      altura: (x, z) => { if (Math.abs(z - zm(x)) > 2.4) return null; for (const tx of TOR) if (Math.abs(x - tx) < 3.4) return yPass(tx) + 5.2; return yPass(x); },
      montar(E) {
        const g = E.G(); let s = 29; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        // a crista (os morros) e as montanhas de longe
        for (let x = -90; x < 100; x += 5) { const h = hm(x); E.tronco(g, x, -1, zm(x), 14, 3.5, h + 1, rnd() < 0.5 ? '#4f8a42' : '#5a9a4a', 7, x); }
        for (let i = 0; i < 22; i++) { const x = (rnd() - 0.5) * 300, z = -60 - rnd() * 140, h = 15 + rnd() * 30; E.tronco(g, x, -1, z, 25 + rnd() * 20, 2, h, rnd() < 0.5 ? '#6a9a7a' : '#7aa88a', 7, x); }
        for (let i = 0; i < 14; i++) { const x = (rnd() - 0.5) * 260, z = 30 + rnd() * 100; E.tronco(g, x, -1, z, 20 + rnd() * 15, 2, 10 + rnd() * 18, '#5a8a52', 7, x); }
        g.box(400, 0.1, 400, '#4f7a42', 0, -1.1, 0);
        // a muralha: os blocos da parede, a passarela, as ameias dos dois lados e os degraus
        for (let x = -80; x < 90; x += 1.6) {
          const x1 = x + 1.6, za = zm(x), zb = zm(x1), ya = yPass(x), yb = yPass(x1), xm = x + 0.8, zmm = (za + zb) / 2, ang = Math.atan2(zb - za, 1.6);
          E.caixaGirada(g, 1.75, (ya + yb) / 2 + 1.2, 4.2, PED, xm, -1.2, zmm, ang, PE2);
          if (Math.abs(yb - ya) > 0.15) for (let k = 0; k < 2; k++) E.caixaGirada(g, 0.8, 0.12, 3.6, PE2, xm - 0.4 + k * 0.8, ya + (yb - ya) * (k + 0.5) / 2, zmm, ang);
          for (const sd of [-1, 1]) { const dz = sd * 2.0; E.caixaGirada(g, 1.6, 0.7, 0.35, PED, xm, (ya + yb) / 2, zmm + dz * Math.cos(ang), ang); if (Math.round(x / 1.6) % 2) E.caixaGirada(g, 0.8, 0.55, 0.36, PE2, xm, (ya + yb) / 2 + 0.7, zmm + dz * Math.cos(ang), ang); }
        }
        // as torres de vigia: o corpo, as janelas em arco, o teto com as ameias
        for (const tx of TOR) { const z = zm(tx), y = yPass(tx); g.box(7, 8.9, 7, PE2, tx, y - 4, z); for (const dz of [-3.52, 3.52]) for (const dx of [-1.6, 0, 1.6]) g.box(0.8, 1.4, 0.1, '#2a2a2a', tx + dx, y + 1.6, z + dz); g.box(7.4, 0.3, 7.4, PED, tx, y + 4.9, z); for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) { g.box(0.8, 0.7, 0.4, PED, tx - 3 + i * 1.2, y + 5.2, z + sd * 3.5); g.box(0.4, 0.7, 0.8, PED, tx + sd * 3.5, y + 5.2, z - 3 + i * 1.2); } }
        E.malha(g);
        const gn = E.G(); for (let i = 0; i < 8; i++) E.nuvem(gn, -120 + i * 34, 34 + (i % 3) * 5, -90 - (i % 2) * 40, 3); E.malha(gn);
        { const gm = E.G(); let sm = 23; const rm = () => (sm = (sm * 16807) % 2147483647) / 2147483647;
          for (let i = 0; i < 22; i++) { const x = [-44 + rm() * 20, 6 + rm() * 5, 20 + rm() * 26][i % 3], z = zm(x) + (rm() - 0.5) * 2.2; if (TOR.some((tx) => Math.abs(x - tx) < 4)) continue; E.gente(gm, x, z, rm() < 0.5 ? 0 : Math.PI, { s: 990 + i, pose: rm() < 0.3 ? 'braco' : 'pe', y: yPass(x) }); }
          E.malha(gm); }   // (8.0.31) quem sobe e desce a muralha (longe da chegada e das torres)
        E.esq = { zm, yPass };
      },
      planos: [
        { leg: TX.muralha1, dur: 8, ini(E) { turista(E, E.eu, '#2a64b8'); if (E.par) turista(E, E.par, '#e8742a'); const x0 = -16, x1 = -5; this.rodar = chegada(E, [x0, zm(x0)], [x1, zm(x1)], { tras: 5.0, lado: 1.9, alto: 2.0, y: yPass(-9), olhaY: 2.0, dur: 8, vel: 1.0 }); } },
        { leg: TX.muralha2, dur: 8,   // na ameia: olhando a muralha sumindo nos morros
          ini(E) {
            const j = !!E.par, x = 3, z = zm(3), y = yPass(3);
            E.eu.poseFn = E.P.aponta({ x, y, z: z + 1.2, yaw: yawPara(1, 0.15), alto: 1.7 });
            if (j) E.par.poseFn = E.P.pe({ x: x - 0.9, y: yPass(x - 0.9), z: z + 0.6, yaw: yawPara(1, 0.1) });
            E.cam({ px: x - 6.2, py: y + 3.6, pz: z + 4.4, tx: x + 24, ty: y, tz: zm(x + 24) });
          } },
        { leg: TX.muralha3, dur: 9,   // no alto da torre de vigia: os braços abertos
          ini(E) {
            const j = !!E.par, x = 14, z = zm(14), y = yPass(14) + 5.2;
            E.eu.poseFn = E.P.abertos({ x: j ? x - 0.75 : x, y, z, yaw: SUL, ab: 1.1 });
            if (j) E.par.poseFn = E.P.abertos({ x: x + 0.75, y, z: z - 0.2, yaw: SUL - 0.1, ab: 1.1 });
            E.cam({ px: x + 3, py: y + 1.2, pz: z + 7.5, tx: x - 1, ty: y + 2.2, tz: z - 10 });
          } },
      ],
    };
  }

  // ================================================================ 10. MACHU PICCHU
  //   a cidadela na sela da montanha: os terraços em degraus, as ruínas de pedra (umas com o telhado de palha), a praça e o Huayna
  //   Picchu atrás (o pico ao norte), as nuvens passando. Marcas: o mirante (x -10, z 12, y 8), a lhama (x -4, z 4), o terraço
  //   (x 6, z 6).
  function machu() {
    const PED = '#9a948a', PE2 = '#7a746a', GRA = '#5a9a4a';
    function lhama(E) {
      // (8.0.31) a lhama nova: a lã em tufos (o corpo, o pescoço, a franja), o focinho, os olhos, as orelhas de banana com os pompons
      //   coloridos, a manta andina listrada, o rabinho e as pernas com a lã em cima e o casco escuro (a frente é +x)
      const LA = '#f2ead8', LA2 = '#e2d6bc', LA3 = '#fbf6ea', CARA = '#d8c8a8', MAR = '#8a5a3a';
      const g = E.G(); g.box(1.15, 0.62, 0.56, LA, 0, 0.74, 0);
      for (const [x, y, z] of [[-0.35, 1.36, 0.12], [0.0, 1.38, -0.14], [0.32, 1.35, 0.1], [-0.5, 1.0, 0.22], [0.2, 0.92, -0.22], [-0.1, 0.9, 0.22], [0.45, 1.05, -0.22], [-0.52, 0.85, -0.22]]) g.box(0.24, 0.1, 0.14, LA3, x, y, z);   // os tufos
      g.box(0.3, 0.5, 0.3, LA2, 0.47, 1.2, 0); g.box(0.26, 0.5, 0.26, LA, 0.52, 1.66, 0); g.box(0.1, 0.32, 0.28, LA3, 0.4, 1.4, 0);   // o pescoço (mais grosso embaixo) com a lã da frente
      g.box(0.36, 0.28, 0.27, LA, 0.6, 2.06, 0); g.box(0.22, 0.2, 0.22, CARA, 0.84, 2.05, 0); g.box(0.04, 0.06, 0.12, '#3a2a20', 0.96, 2.12, 0); g.box(0.03, 0.02, 0.1, '#5a4030', 0.955, 2.0, 0);   // a cabeça, o focinho, o nariz e a boca
      g.box(0.24, 0.12, 0.3, LA3, 0.52, 2.24, 0); for (const sz of [-1, 1]) { g.box(0.07, 0.07, 0.02, '#1c1c1f', 0.72, 2.13, sz * 0.14); g.box(0.03, 0.03, 0.021, '#f4f4f0', 0.735, 2.15, sz * 0.14);   // a franja, os olhos com o brilho
        g.box(0.08, 0.22, 0.07, LA2, 0.5, 2.3, sz * 0.09); g.box(0.07, 0.12, 0.06, LA2, 0.54, 2.5, sz * 0.1); g.box(0.09, 0.08, 0.08, sz > 0 ? '#e8402f' : '#f2c230', 0.5, 2.36, sz * 0.15); }   // as orelhas de banana e os pompons
      g.box(0.6, 0.06, 0.6, '#c8202e', -0.05, 1.05, 0); for (const sz of [-1, 1]) { g.box(0.6, 0.32, 0.04, '#c8202e', -0.05, 0.75, sz * 0.3); g.box(0.6, 0.06, 0.045, '#f2c230', -0.05, 0.92, sz * 0.3); g.box(0.6, 0.05, 0.045, '#3fa36a', -0.05, 0.82, sz * 0.3); g.box(0.6, 0.05, 0.045, '#2a64b8', -0.05, 0.76, sz * 0.3); for (let k = 0; k < 4; k++) g.box(0.06, 0.08, 0.05, ['#e8402f', '#f2c230', '#3fa36a', '#2a64b8'][k], -0.3 + k * 0.17, 0.66, sz * 0.31); }   // a manta andina com as franjas
      g.box(0.14, 0.24, 0.16, LA3, -0.62, 1.0, 0); g.box(0.32, 0.03, 0.5, '#b08860', 0, 1.36, 0);   // o rabinho e uma mancha clara no lombo (achatada)
      const m = E.malha(g), pernas = []; for (const [x, z] of [[0.42, 0.17], [0.42, -0.17], [-0.42, 0.17], [-0.42, -0.17]]) { const gp = E.G(); gp.box(0.2, 0.3, 0.2, LA, 0, -0.3, 0); gp.box(0.12, 0.42, 0.12, LA2, 0, -0.68, 0); gp.box(0.14, 0.08, 0.15, '#3a2a20', 0.01, -0.76, 0); const p = E.malha(gp, m); p.position.set(x, 0.78, z); pernas.push({ p, f: (x > 0) === (z > 0) ? 0 : Math.PI }); }
      return { m, pernas };
    }
    return {
      roupa: ROUPA, luz: { ceu: '#e8f0f8', chao: '#6a7a5a', hi: 0.7, sol: '#fff4e0', si: 0.72, sp: [8, 26, 14] }, fundo: '#b4d4ec', nevoa: { cor: '#d4e2ec', near: 70, far: 300 },
      montar(E) {
        const g = E.G(); let s = 37; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        g.box(400, 0.1, 400, '#3f7a3a', 0, -40, 0);
        // a sela: a praça e os terraços descendo para o sul e para os lados
        g.box(40, 0.4, 30, GRA, 0, -0.4, -12);
        for (let k = 0; k < 12; k++) { const z = 3 + k * 2.2, y = -k * 1.6; g.box(44 - k * 1.5, 1.6, 2.2, PE2, 0, y - 1.6, z); g.box(44 - k * 1.5, 0.12, 2.0, GRA, 0, y - 0.12, z - 0.1); }
        for (const sx of [-1, 1]) for (let k = 0; k < 8; k++) { const x = sx * (21 + k * 2.2), y = -k * 1.8; g.box(2.2, 1.8, 30, PE2, x, y - 1.8, -12); g.box(2.0, 0.12, 30, GRA, x - sx * 0.1, y - 0.12, -12); }
        // as ruínas: as paredes sem teto, umas casas com palha, a escadaria
        for (let i = 0; i < 26; i++) { const x = -16 + rnd() * 32, z = -24 + rnd() * 20, w = 3 + rnd() * 3, d = 2.5 + rnd() * 2.5, h = 1.5 + rnd() * 1.6;
          g.box(w, h, 0.4, PED, x, 0, z - d / 2); g.box(w, h, 0.4, PED, x, 0, z + d / 2); g.box(0.4, h, d, PED, x - w / 2, 0, z); g.box(0.4, h * 0.7, d, PED, x + w / 2, 0, z);
          if (rnd() < 0.25) { g.quad([x - w / 2 - 0.3, h, z - d / 2 - 0.3], [x + w / 2 + 0.3, h, z - d / 2 - 0.3], [x + w / 2 + 0.3, h + 1.4, z], [x - w / 2 - 0.3, h + 1.4, z], '#b8963a', [0, 1, -1]); g.quad([x - w / 2 - 0.3, h, z + d / 2 + 0.3], [x + w / 2 + 0.3, h, z + d / 2 + 0.3], [x + w / 2 + 0.3, h + 1.4, z], [x - w / 2 - 0.3, h + 1.4, z], '#b8963a', [0, 1, 1]); } }
        // o mirante (a casinha do guardião, mais alta, a sudoeste) e o Huayna Picchu
        g.box(10, 8, 8, PE2, -10, -0.4, 14); g.box(10, 0.3, 8, GRA, -10, 7.6, 14); g.box(3, 2.4, 3, PED, -6.6, 7.6, 16.4); g.quad([-8.4, 10, 14.6], [-4.8, 10, 14.6], [-4.8, 11.6, 16.4], [-8.4, 11.6, 16.4], '#b8963a', [0, 1, -1]); g.quad([-8.4, 10, 18.2], [-4.8, 10, 18.2], [-4.8, 11.6, 16.4], [-8.4, 11.6, 16.4], '#b8963a', [0, 1, 1]);   // a casinha do guardião (no canto leste do mirante, longe da câmera)
        E.tronco(g, 4, -40, -60, 26, 3, 82, '#3f7a3a', 9); E.tronco(g, 4, 34, -60, 6, 0.5, 10, '#5a6a5a', 7); E.tronco(g, -30, -40, -70, 22, 4, 50, '#4a8a42', 8);
        for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, r = 80 + rnd() * 60; E.tronco(g, Math.cos(a) * r, -40, Math.sin(a) * r, 30 + rnd() * 20, 3, 60 + rnd() * 40, rnd() < 0.5 ? '#4a7a4a' : '#5a8a62', 7, a); }
        E.malha(g);
        // as nuvens que passam pelo vale (andam) e a lhama
        const nuv = []; for (let i = 0; i < 12; i++) { const gq = E.G(); E.nuvem(gq, 0, 0, 0, 2.5 + rnd() * 2, '#f4f8fc'); const m = E.malha(gq); const perto = i >= 7; m.position.set(-80 + (i % 7) * 26, perto ? 10 + rnd() * 14 : -6 + rnd() * 10, perto ? -42 - rnd() * 10 : 24 + rnd() * 40); nuv.push(m); }   // (umas no vale, ao sul; outras passando na frente do pico)
        E.anim((dt) => { for (const m of nuv) { m.position.x += 2.2 * dt; if (m.position.x > 100) m.position.x -= 190; } });
        const L = lhama(E); L.m.position.set(2, 0, 2); L.m.rotation.y = OESTE;
        const t1 = E.extra(591, false, ['#3fa36a', '#c8b48a', '#f4f4f0', '#2a2a2e'], 8, -2, NORTE); if (t1) t1.poseFn = E.P.aponta({ x: 8, z: -2, yaw: NORTE + 0.3, alto: 1.8 });
        turistas(E, 22, -18, 18, -7, 2, { sem: 20, olha: [4, -60], segs: [[[-3.8, 6.4], [-2.0, 2.2]], [[8.4, 5.4], [4.4, 0.4]]], fora: [[-6, 0, 0, 8], [6.5, 9.5, -3.5, -0.5], [-1.5, 3.8, 0.6, 3.9]] });   // (8.0.31) os turistas pela praça (fora do caminho da lhama)
        E.esq = { L, t1 };
      },
      planos: [
        { leg: TX.machu1, dur: 8,   // o mirante: a cidadela inteira e o pico atrás
          ini(E) {
            const j = !!E.par, Y = 7.9; turista(E, E.eu, '#2a64b8'); if (j) turista(E, E.par, '#e8742a');
            E.eu.poseFn = E.P.pe({ x: j ? -9.4 : -9, y: Y, z: 11.2, yaw: NORTE + 0.2 });
            if (j) E.par.poseFn = E.P.aponta({ x: -8.2, y: Y, z: 11.0, yaw: NORTE, alto: 1.8 });
            E.cam({ px: -12.8, py: Y + 2.2, pz: 16.6, tx: 2, ty: 3, tz: -34 });
          } },
        { leg: TX.machu2, dur: 8,   // a lhama vem andando até eles
          ini(E) {
            const j = !!E.par, L = E.esq.L, t0 = E.agora();
            E.anim(() => { const t = Math.min(4, E.agora() - t0); L.m.position.set(2.6 - t * 0.9, 0, 2.2); for (const q of L.pernas) q.p.rotation.z = t < 4 ? Math.sin((E.agora() - t0) * 5 + q.f) * 0.4 : 0; });
            E.eu.poseFn = E.P.pe({ x: j ? -2.4 : -2.0, z: 2.6, yaw: LESTE + 0.2, bD: [0.95, -0.05, 0.3] });
            if (j) E.par.poseFn = E.P.pula({ x: -3.3, z: 1.6, yaw: LESTE + 0.6, vel: 4 });
            E.cam({ px: -3.8, py: 1.5, pz: 6.4, tx: -0.6, ty: 1.2, tz: 1.8 });
          } },
        { leg: TX.machu3, dur: 9,   // sentados na beira do terraço, as nuvens passando
          ini(E) {
            const j = !!E.par;
            E.sumir(E.esq.t1); E.esq.L.m.visible = false;
            E.eu.poseFn = E.P.sentadoChao({ x: j ? 4.4 : 4.9, z: 0.6, yaw: NORTE - 0.2, joelho: true });
            if (j) E.par.poseFn = E.P.sentadoChao({ x: 5.4, z: 0.7, yaw: NORTE - 0.2, joelho: true });
            E.cam({ px: 8.4, py: 1.4, pz: 5.4, tx: 1.0, ty: 7, tz: -50 });
          } },
      ],
    };
  }

  const CENAS = { cristo, eiffel, coliseu, pisa, liberdade, bigben, piramides, taj, muralha, machu };
  window.FutebolJS.registrarFase({ id: 'feriasPontos', nome: 'As férias nos pontos turísticos', nucleoMinimo: '8.0.29', iniciar: async () => {}, cena: (k) => (CENAS[k] ? CENAS[k]() : null), _tx: TX });
})();
