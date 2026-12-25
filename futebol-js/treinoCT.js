/* =====================================================================
   FUTEBOL JS · treinoCT.js · (8.0.2) O TREINO NO CAMPO DO CT (cidade grande)
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'treinoCT' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (o portão do campo no CT): menuCampo() escolhe o tipo, mostra a situação e roda a sessão.
   - A SESSÃO é a mesma da turma do seu Nonato (treinoCampo.js + Historia.desafio do jogo.js): cada tentativa é uma cobrança sua com o
     sistema de chute da partida, os colegas são bonecos da partida e o resultado é conferido na bola de verdade. O que muda:
       · O CAMPO: o do CT (72 x 48, gol oficial de 7,32 x 2,44, rede alta em volta) e, por fora, o prédio do clube com o escudo, o banco
         coberto, os bonecos de barreira, os cones, as escadas de agilidade, as barreirinhas, o carrinho de bolas, as torres de luz, as
         bandeiras e o campo de baixo (campo.decorar, o gancho do montarEstadio do jogo.js). Um campo só para todos os CTs.
       · QUEM ESTÁ LÁ: os colegas do elenco de verdade (o goleiro do clube, um atacante que recebe, os zagueiros que marcam), com o
         uniforme do clube (você e o atacante) e o segundo uniforme (o goleiro e os zagueiros).
       · AS SITUAÇÕES: 4 tipos (chute, passe, cruzamento e defesa), 30 situações cada, 3 desafios por situação, do mais fácil ao mais
         difícil. Famílias novas (pênalti, ângulo fechado, de fora da área, encobrir a marcação, no ângulo; enfiada, entre linhas,
         inversão; escanteio, cruzamento rasteiro, segundo pau; e a DEFESA: afastar o perigo, saída de bola, lançamento, inversão e
         tiro de meta). Fechou os 3 desafios: +0,1 na habilidade (finalização, chute, efeito, passe, cruzamento ou defesa).
       · O LIMITE: 2 sessões no campo por dia (o vestiário do CT tem o banho para depois). Cada sessão leva 1 hora do dia.
   - Coordenadas (as mesmas do treino do seu Nonato): u = lado (z da partida), v = distância até a linha do gol de ataque (x = HALF_L − v).
     Aqui tudo em metros de verdade (o gol de referência da LOGICA é o oficial: GOL_W = 3,66 de meia-largura, GOL_H = 2,44).
     A defesa é jogada perto do NOSSO gol (v de 52 a 68: o campo tem 72).
   - (8.0.51) O tempo do treino é o da cidade (TempoCidade.chovendo): chovendo lá fora, chove no campo do CT.
   - Salva em dados.metro.ct = { prog: { chute, passe, cruz, defesa }, hoje: { dia, n }, ganhos: { atributo: total } }.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; MEUS.add(pt); return pt; };
  const MEUS = new Set();
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
  const ESC_MARCA = 72 / 96, MARCA_PEN = 11 * ESC_MARCA, CAMPO_L = 72, CAMPO_W = 48, HL = CAMPO_L / 2, HW = CAMPO_W / 2, GOL_W = 3.66, GOL_H = 2.44, SESSOES_DIA = 2;

  // ------------------------------------------------------------------ os nomes das famílias e as descrições (pt é a chave)
  const FAM = {
    chute: { penalti: X('Pênalti', 'Penalty', 'Penal', 'Rigore', 'Penalty'), area: X('Chute dentro da área', 'Shot inside the box', 'Tiro dentro del área', 'Tiro in area', 'Frappe dans la surface'),
      fora: X('Chute de fora da área', 'Shot from outside the box', 'Tiro desde fuera del área', 'Tiro da fuori area', 'Frappe de loin'), angulo: X('Ângulo fechado', 'Tight angle', 'Ángulo cerrado', 'Angolo stretto', 'Angle fermé'),
      falta: X('Falta com barreira', 'Free kick with a wall', 'Tiro libre con barrera', 'Punizione con barriera', 'Coup franc avec mur'), canto: X('No ângulo', 'Top corner', 'Al ángulo', 'Nel sette', 'Lucarne'),
      alvoMov: X('Alvo que anda', 'Moving target', 'Blanco que se mueve', 'Bersaglio mobile', 'Cible mobile'), encobrir: X('Por cima da marcação', 'Over the defenders', 'Por encima de la marca', 'Sopra la marcatura', 'Par-dessus la défense'),
      janelaMov: X('Janela que anda', 'Moving window', 'Ventana que se mueve', 'Finestra mobile', 'Fenêtre mobile') },
    passe: { curto: X('Passe curto', 'Short pass', 'Pase corto', 'Passaggio corto', 'Passe courte'), correndo: X('Passe no pé de quem corre', 'Pass to a runner', 'Pase al que corre', 'Passaggio a chi corre', 'Passe dans la course'),
      cones: X('Passe entre os cones', 'Pass between the cones', 'Pase entre los conos', 'Passaggio tra i coni', 'Passe entre les plots'), entre: X('Entre as linhas', 'Between the lines', 'Entre líneas', 'Tra le linee', 'Entre les lignes'),
      enfiada: X('Bola enfiada', 'Through ball', 'Pase al hueco', 'Filtrante', 'Passe en profondeur'), inversao: X('Inversão de jogo', 'Switch of play', 'Cambio de orientación', 'Cambio di gioco', 'Renversement'),
      alvoChao: X('Bola parando no alvo', 'Ball stopping on the target', 'Balón que para en el blanco', 'Palla che si ferma sul bersaglio', 'Ballon arrêté sur la cible'), longo: X('Lançamento', 'Long ball', 'Pase largo', 'Lancio lungo', 'Long ballon') },
    cruz: { cabeca: X('Cruzar na cabeça', 'Cross to the header', 'Centro a la cabeza', 'Cross sulla testa', 'Centre sur la tête'), zagueiro: X('Cruzar com zagueiro', 'Cross with a defender', 'Centro con defensor', 'Cross con difensore', 'Centre avec défenseur'),
      segundo: X('Segundo pau', 'Far post', 'Segundo palo', 'Secondo palo', 'Second poteau'), correndo: X('Companheiro chegando', 'Teammate arriving', 'Compañero llegando', 'Compagno in arrivo', 'Coéquipier qui arrive'),
      goleiro: X('Cruzar fugindo do goleiro', 'Cross away from the keeper', 'Centro lejos del arquero', 'Cross lontano dal portiere', 'Centre loin du gardien'), escanteio: X('Escanteio', 'Corner kick', 'Tiro de esquina', 'Calcio d’angolo', 'Corner'),
      rasteiro: X('Cruzamento rasteiro', 'Low cross', 'Centro rasante', 'Cross rasoterra', 'Centre à ras de terre'), zona: X('Cruzar na área', 'Cross into the box', 'Centrar al área', 'Cross in area', 'Centrer dans la surface') },
    defesa: { afastar: X('Afastar o perigo', 'Clear the danger', 'Despejar el peligro', 'Allontanare il pericolo', 'Dégager le danger'), saida: X('Saída de bola', 'Playing out from the back', 'Salida de balón', 'Uscita dal basso', 'Relance courte'),
      lancamento: X('Lançamento da defesa', 'Long ball from the back', 'Pase largo desde atrás', 'Lancio dalla difesa', 'Long ballon de la défense'), inversao: X('Inversão pela defesa', 'Switch from the back', 'Cambio desde atrás', 'Cambio dalla difesa', 'Renversement de la défense'),
      tiro: X('Tiro de meta', 'Goal kick', 'Saque de puerta', 'Rinvio dal fondo', 'Six mètres') },
  };
  const ORDEM = {
    chute: ['penalti', 'area', 'fora', 'penalti', 'angulo', 'area', 'falta', 'canto', 'fora', 'alvoMov', 'encobrir', 'angulo', 'falta', 'penalti', 'janelaMov', 'canto', 'area', 'encobrir', 'fora', 'alvoMov', 'falta', 'angulo', 'janelaMov', 'encobrir', 'canto', 'falta', 'alvoMov', 'fora', 'janelaMov', 'penalti'],
    passe: ['curto', 'correndo', 'cones', 'curto', 'alvoChao', 'entre', 'correndo', 'enfiada', 'cones', 'inversao', 'longo', 'entre', 'alvoChao', 'enfiada', 'curto', 'inversao', 'correndo', 'longo', 'entre', 'cones', 'enfiada', 'alvoChao', 'inversao', 'longo', 'entre', 'correndo', 'enfiada', 'inversao', 'longo', 'alvoChao'],
    cruz: ['zona', 'cabeca', 'escanteio', 'rasteiro', 'cabeca', 'zagueiro', 'segundo', 'escanteio', 'correndo', 'rasteiro', 'goleiro', 'zona', 'segundo', 'zagueiro', 'escanteio', 'correndo', 'rasteiro', 'goleiro', 'cabeca', 'segundo', 'zagueiro', 'escanteio', 'correndo', 'goleiro', 'rasteiro', 'segundo', 'escanteio', 'zagueiro', 'goleiro', 'correndo'],
    defesa: ['afastar', 'saida', 'tiro', 'afastar', 'lancamento', 'saida', 'inversao', 'tiro', 'afastar', 'lancamento', 'saida', 'inversao', 'afastar', 'tiro', 'lancamento', 'saida', 'inversao', 'afastar', 'tiro', 'lancamento', 'saida', 'inversao', 'afastar', 'lancamento', 'tiro', 'saida', 'inversao', 'afastar', 'lancamento', 'inversao'],
  };
  const ATRIB = (tipo, fam) => (tipo === 'passe' ? 'passe' : tipo === 'cruz' ? 'cruzamento' : tipo === 'defesa' ? 'defesa' : fam === 'falta' ? 'efeito' : fam === 'penalti' || fam === 'area' || fam === 'angulo' ? 'finalizacao' : 'chute');
  const NOME_ATRIB = { chute: X('Chute', 'Shooting', 'Tiro', 'Tiro', 'Tir'), efeito: X('Falta (efeito)', 'Free kick (curl)', 'Tiro libre (efecto)', 'Punizione (effetto)', 'Coup franc (effet)'), finalizacao: X('Finalização', 'Finishing', 'Definición', 'Finalizzazione', 'Finition'),
    passe: X('Passe', 'Passing', 'Pase', 'Passaggio', 'Passe'), cruzamento: X('Cruzamento', 'Crossing', 'Centro', 'Cross', 'Centre'), defesa: X('Defesa', 'Defending', 'Defensa', 'Difesa', 'Défense') };
  // as descrições: {0}, {1} = números; {J} = quem recebe (o atacante), {G} = o goleiro, {Z} = o zagueiro
  const D_ = {
    penalti: X('Pênalti: faça o gol. {G} está no gol.', 'Penalty: score. {G} is in goal.', 'Penal: haz el gol. {G} está en el arco.', 'Rigore: segna. {G} è in porta.', 'Penalty : marque. {G} est dans les buts.'),
    penaltiAlvo: X('Pênalti no canto: acerte o aro.', 'Penalty in the corner: hit the ring.', 'Penal al rincón: acierta el aro.', 'Rigore nell’angolo: centra il cerchio.', 'Penalty dans le coin : touche l’anneau.'),
    area: X('Faça o gol de {0} m. {G} está no gol.', 'Score from {0} m. {G} is in goal.', 'Haz el gol desde {0} m. {G} está en el arco.', 'Segna da {0} m. {G} è in porta.', 'Marque à {0} m. {G} est dans les buts.'),
    areaZ: X('Faça o gol de {0} m. {Z} fecha o lado da trave.', 'Score from {0} m. {Z} covers the near post.', 'Haz el gol desde {0} m. {Z} cierra el primer palo.', 'Segna da {0} m. {Z} chiude il primo palo.', 'Marque à {0} m. {Z} ferme le premier poteau.'),
    fora: X('Chute de {0} m, de fora da área.', 'Shoot from {0} m, outside the box.', 'Tiro de {0} m, desde fuera del área.', 'Tiro da {0} m, da fuori area.', 'Frappe de {0} m, hors de la surface.'),
    angulo: X('Quase na linha de fundo: faça o gol de ângulo fechado.', 'Almost on the byline: score from a tight angle.', 'Casi en la línea de fondo: haz el gol sin ángulo.', 'Quasi sul fondo: segna dall’angolo stretto.', 'Presque sur la ligne : marque sans angle.'),
    falta: X('Falta de {0} m com barreira de {1}.', 'Free kick from {0} m with a wall of {1}.', 'Tiro libre de {0} m con barrera de {1}.', 'Punizione da {0} m con barriera di {1}.', 'Coup franc à {0} m avec un mur de {1}.'),
    canto: X('Faça o gol no ângulo, pela janela das placas (de {0} m).', 'Score in the top corner, through the window (from {0} m).', 'Haz el gol al ángulo, por la ventana (desde {0} m).', 'Segna nel sette, dalla finestra (da {0} m).', 'Marque en lucarne, par la fenêtre (à {0} m).'),
    alvoMov: X('Acerte o aro que anda (de {0} m).', 'Hit the moving ring (from {0} m).', 'Acierta el aro que se mueve (desde {0} m).', 'Centra il cerchio che si muove (da {0} m).', 'Touche l’anneau mobile (à {0} m).'),
    encobrir: X('Dois zagueiros colados na bola: bata por cima e faça o gol.', 'Two defenders right in front: lift it over and score.', 'Dos defensores pegados: tira por encima y haz el gol.', 'Due difensori davanti: alza la palla e segna.', 'Deux défenseurs collés : passe par-dessus et marque.'),
    janelaMov: X('A janela anda: faça o gol por ela (de {0} m).', 'The window moves: score through it (from {0} m).', 'La ventana se mueve: haz el gol por ella (desde {0} m).', 'La finestra si muove: segna da lì (da {0} m).', 'La fenêtre bouge : marque à travers (à {0} m).'),
    curto: X('Passe para {J}, a {0} m.', 'Pass to {J}, {0} m away.', 'Pasa a {J}, a {0} m.', 'Passa a {J}, a {0} m.', 'Passe à {J}, à {0} m.'),
    curtoZ: X('Passe para {J}, a {0} m. {Z} está colado nele.', 'Pass to {J}, {0} m away. {Z} is tight on him.', 'Pasa a {J}, a {0} m. {Z} está encima.', 'Passa a {J}, a {0} m. {Z} gli sta addosso.', 'Passe à {J}, à {0} m. {Z} le colle.'),
    correndo: X('{J} corre: passe na frente dele.', '{J} is running: pass ahead of him.', '{J} corre: pasa delante de él.', '{J} corre: passa davanti a lui.', '{J} court : passe devant lui.'),
    cones: X('Passe entre os cones para {J} (vão de {0} m).', 'Pass between the cones to {J} (gap of {0} m).', 'Pasa entre los conos a {J} (hueco de {0} m).', 'Passa tra i coni a {J} (varco di {0} m).', 'Passe entre les plots à {J} (écart de {0} m).'),
    entre: X('Dois marcando no meio: passe pelo vão para {J}.', 'Two markers in the middle: pass through the gap to {J}.', 'Dos marcando en el medio: pasa por el hueco a {J}.', 'Due in mezzo: passa nel varco a {J}.', 'Deux au milieu : passe dans l’intervalle pour {J}.'),
    enfiada: X('Enfie a bola nas costas da zaga: {J} sai correndo.', 'Slip it behind the defense: {J} makes the run.', 'Mete el balón a la espalda: {J} sale corriendo.', 'Infila alle spalle della difesa: {J} parte.', 'Glisse-la dans le dos : {J} part en course.'),
    inversao: X('Inverta o jogo: {J} está do outro lado, a {0} m.', 'Switch play: {J} is on the far side, {0} m away.', 'Cambia de orientación: {J} está del otro lado, a {0} m.', 'Cambia gioco: {J} è dall’altra parte, a {0} m.', 'Renverse le jeu : {J} est de l’autre côté, à {0} m.'),
    alvoChao: X('Faça a bola parar dentro do círculo (a {0} m).', 'Make the ball stop inside the circle ({0} m away).', 'Haz que el balón pare dentro del círculo (a {0} m).', 'Fai fermare la palla nel cerchio (a {0} m).', 'Arrête le ballon dans le cercle (à {0} m).'),
    longo: X('Lançamento de {0} m para {J}, por cima da marcação.', 'Long ball of {0} m to {J}, over the markers.', 'Pase largo de {0} m a {J}, por encima de la marca.', 'Lancio di {0} m a {J}, sopra la marcatura.', 'Long ballon de {0} m pour {J}, par-dessus.'),
    cabeca: X('Cruze na cabeça de {J}.', 'Cross onto {J}’s head.', 'Centra a la cabeza de {J}.', 'Crossa sulla testa di {J}.', 'Centre sur la tête de {J}.'),
    zagueiro: X('Cruze para {J} sem {Z} cortar.', 'Cross to {J} without {Z} clearing it.', 'Centra a {J} sin que {Z} corte.', 'Crossa a {J} senza che {Z} la tagli.', 'Centre pour {J} sans que {Z} coupe.'),
    segundo: X('Cruze no segundo pau: {J} está lá, {Z} no primeiro.', 'Cross to the far post: {J} is there, {Z} at the near post.', 'Centra al segundo palo: {J} está ahí, {Z} en el primero.', 'Crossa sul secondo palo: c’è {J}, {Z} sul primo.', 'Centre au second poteau : {J} y est, {Z} au premier.'),
    correndoC: X('{J} vem correndo: cruze no tempo dele.', '{J} is coming in: time the cross.', '{J} viene corriendo: centra a tiempo.', '{J} arriva di corsa: crossa al momento giusto.', '{J} arrive lancé : centre au bon moment.'),
    goleiroC: X('{G} sai do gol: cruze longe dele.', '{G} comes off the line: cross away from him.', '{G} sale del arco: centra lejos de él.', '{G} esce: crossa lontano da lui.', '{G} sort : centre loin de lui.'),
    escanteio: X('Escanteio: na cabeça de {J}. {G} sai do gol.', 'Corner: onto {J}’s head. {G} comes out.', 'Tiro de esquina: a la cabeza de {J}. {G} sale.', 'Angolo: sulla testa di {J}. {G} esce.', 'Corner : sur la tête de {J}. {G} sort.'),
    rasteiro: X('Da linha de fundo, rasteiro para {J} na marca do pênalti.', 'From the byline, low to {J} on the penalty spot.', 'Desde el fondo, rasante a {J} en el punto penal.', 'Dal fondo, rasoterra a {J} sul dischetto.', 'Du fond, à ras de terre pour {J} au point de penalty.'),
    zona: X('Cruze e faça a bola cair no círculo.', 'Cross and land the ball in the circle.', 'Centra y haz que el balón caiga en el círculo.', 'Crossa e fai cadere la palla nel cerchio.', 'Centre et fais tomber le ballon dans le cercle.'),
    afastar: X('Afaste a bola da área: mande no círculo, perto da lateral.', 'Clear it out of the box: land it in the circle near the touchline.', 'Despeja del área: al círculo, cerca de la banda.', 'Allontana dall’area: nel cerchio, vicino alla fascia.', 'Dégage de la surface : dans le cercle, près de la touche.'),
    afastar2: X('Dois atacantes em cima: afaste a bola para o círculo.', 'Two strikers pressing: clear it into the circle.', 'Dos delanteros encima: despeja al círculo.', 'Due attaccanti addosso: allontana nel cerchio.', 'Deux attaquants pressent : dégage dans le cercle.'),
    saida: X('Saída de bola: passe para {J} sem {Z} cortar.', 'Play it out: pass to {J} without {Z} cutting it out.', 'Salida de balón: pasa a {J} sin que {Z} corte.', 'Uscita dal basso: passa a {J} senza che {Z} intercetti.', 'Relance : passe à {J} sans que {Z} coupe.'),
    lancamento: X('Lançamento de {0} m da defesa: ache {J} lá na frente.', 'Long ball of {0} m from the back: find {J} up front.', 'Pase largo de {0} m desde atrás: busca a {J} arriba.', 'Lancio di {0} m dalla difesa: trova {J} davanti.', 'Long ballon de {0} m depuis la défense : trouve {J} devant.'),
    inversaoD: X('Inverta pela defesa: {J} está do outro lado, a {0} m.', 'Switch from the back: {J} is on the far side, {0} m away.', 'Cambia desde atrás: {J} está del otro lado, a {0} m.', 'Cambia dalla difesa: {J} è dall’altra parte, a {0} m.', 'Renverse depuis la défense : {J} est de l’autre côté, à {0} m.'),
    tiro: X('Tiro de meta: faça a bola cair no círculo do meio.', 'Goal kick: land the ball in the middle circle.', 'Saque de puerta: que el balón caiga en el círculo del medio.', 'Rinvio: fai cadere la palla nel cerchio a centrocampo.', 'Six mètres : fais tomber le ballon dans le cercle central.'),
  };

  // ------------------------------------------------------------------ a LOGICA do CT (o mesmo formato da do seu Nonato)
  function semente(n) { let s = (n | 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function desafio(tipo, n, k) {
    const fam = ORDEM[tipo][n], x = clamp(0.1 + n / 29 * 0.75 + k * 0.12, 0, 1), r = semente(7919 * (['chute', 'passe', 'cruz', 'defesa'].indexOf(tipo) + 1) + n * 37 + k * 11 + 3);
    const lado = r() < 0.5 ? -1 : 1, D = { tipo, fam, n, k, x, desc: '', descA: [] };
    const bola = (u, v) => { D.bola = { u: clamp(u, -(HW - 0.8), HW - 0.8), v: clamp(v, 0.6, CAMPO_L - 2) }; };
    const dGol = () => Math.round(Math.hypot(D.bola.u, D.bola.v));
    const rumo = (tu, tv) => { const du = tu - D.bola.u, dv = tv - D.bola.v, dl = Math.hypot(du, dv) || 1; return { fu: du / dl, fv: dv / dl, nu: -dv / dl, nv: du / dl, dist: dl }; };
    if (tipo === 'chute') {
      D.mira = { plano: 'gol', u: 0, y: 1.0 }; D.toque = 'shot'; D.goleiro = { modo: 'gol' }; D.crit = 'gol';
      if (fam === 'penalti') {
        bola(0, MARCA_PEN); D.desc = D_.penalti;
        if (k === 2) { const c = lado * 2.6; D.alvos = [{ u: c, y: [0.72, 1.7][n % 2], r: 0.62 - 0.12 * x }]; D.crit = 'alvo'; D.mira.u = c; D.mira.y = D.alvos[0].y; D.desc = D_.penaltiAlvo; }
      } else if (fam === 'area') {
        bola(lado * (0.5 + r() * (2 + 5 * x)), 6.5 + 4.5 * x); D.desc = D_.area; D.descA = [dGol()];
        if (k === 2) { const b = D.bola, pu = (Math.sign(b.u) || lado) * 2.2, R = rumo(pu, 0); D.marcadores = [{ u: b.u + R.fu * 3.2, v: b.v + R.fv * 3.2, npc: 1 }]; D.desc = D_.areaZ; }
      } else if (fam === 'fora') {
        bola(lado * r() * (3 + 8 * x), 19 + 9 * x); D.desc = D_.fora; D.descA = [dGol()];
      } else if (fam === 'angulo') {
        bola(lado * (8.5 + 4 * x + r()), 2.5 + 3 * r()); D.desc = D_.angulo; D.mira.u = -lado * 1.5;
      } else if (fam === 'falta') {
        bola(lado * r() * (2 + 7 * x), 17 + 8 * x); const nb = 3 + Math.min(1, Math.floor(x * 2.6)); D.barreira = { n: nb }; D.desc = D_.falta; D.descA = [dGol(), nb];
      } else if (fam === 'canto') {
        bola(lado * r() * 6, 14 + 9 * x); const w = 1.35 - 0.55 * x, s = r() < 0.5 ? -1 : 1;
        D.janela = { u: s * (GOL_W - w / 2 - 0.05), y: GOL_H - w / 2 - 0.05, w, h: w }; D.crit = 'janela'; D.mira.u = D.janela.u; D.mira.y = D.janela.y;
        if (x < 0.45) D.goleiro = null; D.desc = D_.canto; D.descA = [dGol()];
      } else if (fam === 'alvoMov') {
        bola(lado * r() * 5, 13 + 9 * x);
        D.alvos = [{ u: 0, y: [0.6, 1.8, 1.2][k], r: 0.6 - 0.22 * x, mov: { u0: -(GOL_W - 0.7), u1: GOL_W - 0.7, per: 2 * 5.9 / (1.2 + 2.6 * x), fase: r() } }];
        D.crit = 'alvo'; D.mira.y = D.alvos[0].y; D.goleiro = x > 0.55 ? { modo: 'gol' } : null; D.desc = D_.alvoMov; D.descA = [dGol()];
      } else if (fam === 'encobrir') {
        bola(lado * r() * 5, 14 + 7 * x); const R = rumo(0, 0);
        D.marcadores = [{ u: D.bola.u + R.fu * 2.6 + R.nu * 0.4, v: D.bola.v + R.fv * 2.6 + R.nv * 0.4, npc: 1 }, { u: D.bola.u + R.fu * 2.6 - R.nu * 0.4, v: D.bola.v + R.fv * 2.6 - R.nv * 0.4, npc: 2 }];
        D.mira.y = 1.6; D.desc = D_.encobrir;
      } else {                                                                // janelaMov
        bola(lado * r() * 4, 12 + 9 * x); const w = 1.45 - 0.55 * x;
        D.janela = { u: 0, y: [0.8, 1.7, 1.2][k], w, h: w, mov: { u0: -GOL_W + w / 2 + 0.05, u1: GOL_W - w / 2 - 0.05, per: 2 * (2 * GOL_W - w) / (1.0 + 2.2 * x), fase: r() } };
        D.crit = 'janela'; D.mira.y = D.janela.y; D.goleiro = x > 0.6 ? { modo: 'gol' } : null; D.desc = D_.janelaMov; D.descA = [dGol()];
      }
    } else if (tipo === 'passe') {
      const Dp = fam === 'longo' ? 22 + 12 * x : fam === 'inversao' ? 26 + 10 * x : fam === 'alvoChao' ? 9 + 12 * x : fam === 'curto' ? 9 + 14 * x : 12 + 10 * x;
      const bu = clamp(-lado * (3 + r() * 6), -HW + 2, HW - 2), bv = 30 + r() * 8; bola(fam === 'inversao' ? lado * (16 + r() * 4) : bu, bv);
      let tu, tv;
      if (fam === 'inversao') { tu = -lado * (14 + r() * 5); tv = bv - 4 - r() * 6; }
      else { const a = (r() - 0.5) * 1.4; tu = clamp(D.bola.u + Math.sin(a) * Dp, -HW + 2, HW - 2); tv = clamp(D.bola.v - Math.cos(a) * Dp, 6, CAMPO_L - 6); }
      const R = rumo(tu, tv), dist = Math.round(R.dist);
      D.mira = { plano: fam === 'longo' || fam === 'inversao' ? 'alto' : 'chao', u: tu, v: tv, y: fam === 'longo' || fam === 'inversao' ? 1.2 : 0 };
      D.toque = fam === 'longo' || fam === 'inversao' ? 'shot' : 'pass';
      if (fam === 'alvoChao') { D.zona = { u: tu, v: tv, r: 2.2 - 1.0 * x, para: true }; D.crit = 'para'; D.desc = D_.alvoChao; D.descA = [dist]; }
      else {
        D.recebe = { u: tu, v: tv }; D.crit = 'recebe';
        if (fam === 'curto') { D.desc = D_.curto; D.descA = [dist]; if (k === 2) { D.marcadores = [{ u: tu - R.fu * 0.3 + R.nu * 1.1, v: tv - R.fv * 0.3 + R.nv * 1.1, npc: 1 }]; D.desc = D_.curtoZ; } }
        else if (fam === 'correndo') { const vel = 3.5 + 3 * x, L = 8, su = tu - R.nu * L / 2, sv = tv - R.nv * L / 2; D.recebe = { u: su, v: sv, corre: { u0: su, v0: sv, u1: su + R.nu * L, v1: sv + R.nv * L, per: 2 * L / vel + 1.2, fase: r() } }; D.desc = D_.correndo; }
        else if (fam === 'cones') { const g = Math.max(0.55, 1.1 - 0.5 * x), pc = 0.55 + 0.15 * r(); D.cones = { u: D.bola.u + R.fu * R.dist * pc, v: D.bola.v + R.fv * R.dist * pc, nu: R.nu, nv: R.nv, gap: g, mov: x > 0.6 ? { amp: 1.6, per: 2 * 3.2 / (0.8 + 1.6 * x), fase: r() } : null }; D.desc = D_.cones; D.descA = [virgN(g)]; }
        else if (fam === 'entre') { const pc = 0.5, gap = 2.6 - 1.1 * x; D.marcadores = [-1, 1].map((s, i) => ({ u: D.bola.u + R.fu * R.dist * pc + R.nu * s * gap / 2, v: D.bola.v + R.fv * R.dist * pc + R.nv * s * gap / 2, npc: 1 + i })); D.desc = D_.entre; }
        else if (fam === 'enfiada') { const L = 9, su = tu - R.fu * 3, sv = tv - R.fv * 3, vel = 4 + 3 * x; D.recebe = { u: su, v: sv, corre: { u0: su, v0: sv, u1: su + R.fu * L, v1: sv + R.fv * L, per: 2 * L / vel + 1.4, fase: 0 } }; D.marcadores = [{ u: su + R.nu * 1.2, v: sv + R.nv * 1.2, npc: 1 }]; if (x > 0.5) D.marcadores.push({ u: su - R.nu * 1.6 + R.fu * 1.5, v: sv - R.nv * 1.6 + R.fv * 1.5, npc: 2 }); D.desc = D_.enfiada; }
        else if (fam === 'inversao') { D.desc = D_.inversao; D.descA = [dist]; if (x > 0.45) D.marcadores = [{ u: D.bola.u + R.fu * R.dist * 0.5, v: D.bola.v + R.fv * R.dist * 0.5, npc: 1 }]; }
        else { const nm = 1 + (x > 0.4 ? 1 : 0); D.marcadores = []; for (let i = 0; i < nm; i++) { const pc = nm === 1 ? 0.5 : 0.38 + i * 0.26; D.marcadores.push({ u: D.bola.u + R.fu * R.dist * pc + R.nu * (i ? -0.4 : 0.35), v: D.bola.v + R.fv * R.dist * pc + R.nv * (i ? -0.4 : 0.35), npc: 1 + i }); } D.desc = D_.longo; D.descA = [dist]; }
      }
    } else if (tipo === 'cruz') {
      const longe = -lado; D.toque = 'shot'; D.mira = { plano: 'alto', u: 0, v: 8, y: 1.75 };
      if (fam === 'escanteio') {
        bola(lado * (HW - 0.8), 0.6); const tu = lado * (0.5 - r() * 3), tv = 6.5 + r() * 4; D.cabeca = { u: tu, v: tv }; D.crit = 'cabeca'; D.mira.u = tu; D.mira.v = tv;
        D.goleiro = { modo: x > 0.35 ? 'sai' : 'linha' }; if (x > 0.5) D.marcadores = [{ u: tu + lado * 0.7, v: tv - 0.4, npc: 1 }]; D.desc = D_.escanteio;
      } else if (fam === 'rasteiro') {
        bola(lado * (12 + r() * 5), 1.5 + r() * 3); const tu = (r() - 0.5) * 3, tv = 9 + r() * 3, R = rumo(tu, tv);
        D.recebe = { u: tu, v: tv }; D.crit = 'recebe'; D.toque = 'pass'; D.mira = { plano: 'chao', u: tu, v: tv, y: 0 }; D.goleiro = { modo: 'linha' };
        if (x > 0.35) D.marcadores = [{ u: D.bola.u + R.fu * R.dist * 0.45 + R.nu * 1.1, v: D.bola.v + R.fv * R.dist * 0.45 + R.nv * 1.1, npc: 1 }]; D.desc = D_.rasteiro;
      } else {
        bola(lado * (13 + r() * 6), 4 + r() * 9 + 6 * x * r());
        if (fam === 'zona') { D.zona = { u: lado * (0.4 - r() * 3), v: 7 + r() * 5, r: Math.max(0.7, 1.6 - 0.8 * x) }; D.crit = 'zona'; D.mira = { plano: 'chao', u: D.zona.u, v: D.zona.v, y: 0 }; D.goleiro = { modo: 'linha' }; D.desc = D_.zona; }
        else if (fam === 'correndo') { const su = longe * 7, sv = 17, eu = longe * 0.4 + lado * 0.8, ev = 7, vel = 4 + 3 * x, L = Math.hypot(eu - su, ev - sv); D.cabeca = { u: su, v: sv, corre: { u0: su, v0: sv, u1: eu, v1: ev, per: 2 * L / vel + 1.6, fase: r() } }; D.goleiro = { modo: x > 0.6 ? 'sai' : 'linha' }; D.crit = 'cabeca'; D.mira.u = (su + eu) / 2; D.mira.v = (sv + ev) / 2; D.desc = D_.correndoC; }
        else {
          const tu = fam === 'cabeca' ? lado * (0.4 - r() * 3) : fam === 'segundo' ? longe * (2.5 + r() * 1.8) : longe * (0.8 + r() * 2), tv = fam === 'goleiro' ? 4.5 + r() * 2 : 6 + r() * 4.5;
          D.cabeca = { u: tu, v: tv }; D.crit = 'cabeca'; D.mira.u = tu; D.mira.v = tv; D.goleiro = { modo: x > 0.4 ? 'sai' : 'linha' }; D.desc = D_.cabeca;
          if (fam === 'zagueiro') { D.marcadores = [{ u: tu + lado * 0.7, v: tv - 0.3, npc: 1 }]; D.goleiro = { modo: x > 0.5 ? 'sai' : 'linha' }; D.desc = D_.zagueiro; }
          if (fam === 'segundo') { D.marcadores = [{ u: lado * 1.6, v: tv - 0.5, npc: 1 }]; D.desc = D_.segundo; }
          if (fam === 'goleiro') { D.goleiro = { modo: 'sai' }; D.desc = D_.goleiroC; }
        }
      }
    } else {                                                                  // defesa: perto do NOSSO gol (v de 52 a 68), mandando a bola para longe dele
      D.toque = 'shot'; D.goleiro = null;
      if (fam === 'afastar') {
        bola(lado * (2 + r() * 9), CAMPO_L - 7 - r() * 6); const zr = Math.max(3, 7 - 4 * x), zu = lado * Math.min(15 + r() * 4, HW - zr - 0.5), zv = 32 + r() * 8;
        D.zona = { u: zu, v: zv, r: zr }; D.crit = 'zona'; D.mira = { plano: 'chao', u: zu, v: zv, y: 0 };
        const R = rumo(0, CAMPO_L); D.marcadores = [{ u: D.bola.u - R.nu * 0.5 + (D.bola.u > 0 ? -1 : 1) * 3, v: D.bola.v - 3.5 + 1.5 * x, npc: 1 }];
        if (x > 0.45) { D.marcadores.push({ u: D.bola.u + (D.bola.u > 0 ? -1 : 1) * 1.2, v: D.bola.v - 6 + 2 * x, npc: 2 }); D.desc = D_.afastar2; } else D.desc = D_.afastar;
      } else if (fam === 'saida') {
        bola(lado * (10 + r() * 6), CAMPO_L - 9 - r() * 4); const tu = lado * (2 + r() * 4), tv = D.bola.v - 10 - 5 * x, R = rumo(tu, tv);
        D.recebe = { u: tu, v: tv }; D.crit = 'recebe'; D.toque = 'pass'; D.mira = { plano: 'chao', u: tu, v: tv, y: 0 };
        D.marcadores = [{ u: D.bola.u + R.fu * R.dist * 0.45 + R.nu * (1.6 - 0.8 * x), v: D.bola.v + R.fv * R.dist * 0.45 + R.nv * (1.6 - 0.8 * x), npc: 1 }]; D.desc = D_.saida;
        if (x > 0.6) D.marcadores.push({ u: tu - R.nu * 1.4, v: tv + 1.2, npc: 2 });
      } else if (fam === 'lancamento') {
        bola(lado * (4 + r() * 8), CAMPO_L - 12 - r() * 6); const tu = -lado * (4 + r() * 8), tv = 18 + r() * 8, R = rumo(tu, tv), vel = 4 + 3 * x, L = 7;
        D.recebe = { u: tu, v: tv + 3, corre: { u0: tu, v0: tv + 3, u1: tu, v1: tv + 3 - L, per: 2 * L / vel + 1.4, fase: r() } }; D.crit = 'recebe'; D.mira = { plano: 'alto', u: tu, v: tv, y: 1.2 };
        D.marcadores = [{ u: tu + 1.6, v: tv + 2, npc: 1 }]; if (x > 0.5) D.marcadores.push({ u: D.bola.u + R.fu * 6, v: D.bola.v + R.fv * 6, npc: 2 }); D.desc = D_.lancamento; D.descA = [Math.round(R.dist)];
      } else if (fam === 'inversao') {
        bola(lado * (18 + r() * 4), CAMPO_L - 12 - r() * 6); const tu = -lado * (15 + r() * 5), tv = D.bola.v - 6 - r() * 8, R = rumo(tu, tv);
        D.recebe = { u: tu, v: tv }; D.crit = 'recebe'; D.mira = { plano: 'alto', u: tu, v: tv, y: 1.2 }; D.desc = D_.inversaoD; D.descA = [Math.round(R.dist)];
        if (x > 0.4) D.marcadores = [{ u: D.bola.u + R.fu * R.dist * 0.5, v: D.bola.v + R.fv * R.dist * 0.5, npc: 1 }];
      } else {                                                                // tiro de meta
        bola(lado * (1 + r() * 2), CAMPO_L - 3); const zu = (r() - 0.5) * 10, zv = HL - 2 + r() * 6;
        D.zona = { u: zu, v: zv, r: Math.max(3, 6.5 - 3.5 * x) }; D.crit = 'zona'; D.mira = { plano: 'chao', u: zu, v: zv, y: 0 }; D.desc = D_.tiro;
        if (x > 0.5) D.marcadores = [{ u: zu + 2, v: zv + 1, npc: 1 }];
      }
    }
    if (tipo !== 'chute' && D.toque === 'shot') D.cruzarFixo = true;            // lançamento, cruzamento e bola da defesa: sempre pelo alto (nunca vira chute a gol)
    if (D.crit === 'recebe' && D.mira && D.mira.plano === 'alto') D.altoRecebe = true;   // bola alta para alguém receber: vale o primeiro toque (peito, cabeça)
    return D;
  }
  const virgN = (n) => { const s = (+n).toFixed(1); return typeof Idioma !== 'undefined' && Idioma.atual === 'en' ? s : s.replace('.', ','); };
  function situacao(tipo, n) { const fam = ORDEM[tipo][n]; return { tipo, n, fam, nome: FAM[tipo][fam], atrib: ATRIB(tipo, fam), desafios: [0, 1, 2].map((k) => desafio(tipo, n, k)) }; }

  // ------------------------------------------------------------------ textos do menu e do campo
  const TX = {
    campo: X('Campo de treino', 'Training pitch', 'Campo de entrenamiento', 'Campo di allenamento', 'Terrain d’entraînement'),
    oQue: X('O que vai treinar hoje? Fechou os 3 desafios de uma situação: +0,1 na habilidade.', 'What are you training today? Clear the 3 challenges of a drill: +0.1 in the skill.', '¿Qué vas a entrenar hoy? Completa los 3 desafíos de una situación: +0,1 en la habilidad.', 'Cosa alleni oggi? Chiudi le 3 sfide di una situazione: +0,1 nell’abilità.', 'Tu travailles quoi aujourd’hui ? Réussis les 3 défis d’une situation : +0,1 dans la compétence.'),
    resta1: X('Hoje ainda dá para 1 sessão no campo.', 'You can still do 1 session on the pitch today.', 'Hoy todavía puedes hacer 1 sesión en el campo.', 'Oggi puoi ancora fare 1 sessione in campo.', 'Tu peux encore faire 1 séance sur le terrain aujourd’hui.'),
    resta2: X('Hoje ainda dá para 2 sessões no campo.', 'You can still do 2 sessions on the pitch today.', 'Hoy todavía puedes hacer 2 sesiones en el campo.', 'Oggi puoi ancora fare 2 sessioni in campo.', 'Tu peux encore faire 2 séances sur le terrain aujourd’hui.'),
    tarde: X('O campo fica fechado das 21h30 às 5h. Volta depois que abrir.', 'The pitch is closed from 9:30 pm to 5 am. Come back once it opens.', 'El campo está cerrado de 21:30 a 5:00. Vuelve cuando abra.', 'Il campo è chiuso dalle 21:30 alle 5. Torna quando riapre.', 'Le terrain est fermé de 21 h 30 à 5 h. Reviens quand il ouvre.'),
    chute: X('Chute ({0}/30)', 'Shooting ({0}/30)', 'Tiro ({0}/30)', 'Tiro ({0}/30)', 'Tir ({0}/30)'), passe: X('Passe ({0}/30)', 'Passing ({0}/30)', 'Pase ({0}/30)', 'Passaggio ({0}/30)', 'Passe ({0}/30)'),
    cruz: X('Cruzamento ({0}/30)', 'Crossing ({0}/30)', 'Centro ({0}/30)', 'Cross ({0}/30)', 'Centre ({0}/30)'), defesa: X('Defesa ({0}/30)', 'Defending ({0}/30)', 'Defensa ({0}/30)', 'Difesa ({0}/30)', 'Défense ({0}/30)'),
    dChute: X('finalização, chute e falta', 'finishing, shooting and free kicks', 'definición, tiro y tiro libre', 'finalizzazione, tiro e punizioni', 'finition, tir et coups francs'), dPasse: X('passe curto, enfiada e inversão', 'short passes, through balls and switches', 'pase corto, al hueco y cambio', 'passaggi corti, filtranti e cambi', 'passes courtes, profondeur et renversements'),
    dCruz: X('cabeceio, escanteio e rasteiro', 'headers, corners and low crosses', 'cabezazo, esquina y rasante', 'colpo di testa, angoli e rasoterra', 'tête, corners et centres à ras de terre'), dDefesa: X('afastar, saída de bola e lançamento', 'clearances, build-up and long balls', 'despejes, salida y pases largos', 'rinvii, uscita e lanci', 'dégagements, relance et longs ballons'),
    agoraNao: X('Agora não', 'Not now', 'Ahora no', 'Non ora', 'Pas maintenant'), jaDeu: X('Hoje já deu: foram 2 sessões no campo. Amanhã tem mais.', 'That’s it for today: 2 sessions on the pitch. More tomorrow.', 'Por hoy ya está: 2 sesiones en el campo. Mañana hay más.', 'Per oggi basta: 2 sessioni in campo. Domani ancora.', 'C’est tout pour aujourd’hui : 2 séances sur le terrain. Demain encore.'),
    sit: X('Situação {0}/30: {1}', 'Situation {0}/30: {1}', 'Situación {0}/30: {1}', 'Situazione {0}/30: {1}', 'Situation {0}/30 : {1}'), des: X('Desafio {0}: {1}', 'Challenge {0}: {1}', 'Desafío {0}: {1}', 'Sfida {0}: {1}', 'Défi {0} : {1}'),
    premio: X('Prêmio: +0,1 em {0}', 'Reward: +0.1 in {0}', 'Premio: +0,1 en {0}', 'Premio: +0,1 in {0}', 'Récompense : +0,1 en {0}'), rep: X('Você já fechou as 30. Repetição: sem ganhar habilidade.', 'You have cleared all 30. Replay: no skill gain.', 'Ya completaste las 30. Repetición: sin ganar habilidad.', 'Hai già chiuso le 30. Ripetizione: nessun guadagno.', 'Tu as fini les 30. Répétition : sans gain de compétence.'),
    bora: X('Bora!', 'Let’s go!', '¡Vamos!', 'Andiamo!', 'C’est parti !'), voltar: X('Voltar', 'Back', 'Volver', 'Indietro', 'Retour'),
    sair: X('Sair do treino? Conta como uma das 2 sessões de hoje.', 'Leave the session? It counts as one of today’s 2.', '¿Salir del entrenamiento? Cuenta como una de las 2 de hoy.', 'Uscire dall’allenamento? Conta come una delle 2 di oggi.', 'Quitter la séance ? Ça compte comme une des 2 du jour.'),
    titulo: X('CT DO {0}', '{0} TRAINING GROUND', 'CIUDAD DEPORTIVA DEL {0}', 'CENTRO SPORTIVO {0}', 'CENTRE D’ENTRAÎNEMENT {0}'),
    ok: X('Mandou bem! A comissão técnica anotou.', 'Well played! The coaching staff took note.', '¡Muy bien! El cuerpo técnico tomó nota.', 'Bravo! Lo staff ha preso nota.', 'Bien joué ! Le staff a pris note.'),
    falhou: X('Não foi dessa vez. Amanhã tem mais campo.', 'Not this time. More training tomorrow.', 'No fue esta vez. Mañana hay más campo.', 'Non è andata. Domani si torna in campo.', 'Pas cette fois. Demain on remet ça.'),
    erro: X('O campo de treino não carregou. Tenta de novo.', 'The training pitch didn’t load. Try again.', 'El campo de entrenamiento no cargó. Inténtalo de nuevo.', 'Il campo di allenamento non si è caricato. Riprova.', 'Le terrain d’entraînement n’a pas chargé. Réessaie.'),
    semClube: X('O campo é só para quem tem contrato com o clube.', 'The pitch is only for players under contract.', 'El campo es solo para quien tiene contrato con el club.', 'Il campo è solo per chi ha contratto con il club.', 'Le terrain est réservé aux joueurs sous contrat.'),
  };

  // ------------------------------------------------------------------ o CAMPO do CT por fora da rede (o gancho campo.decorar do jogo.js)
  function decorador(clube) {
    const c1 = (clube.uniforme && clube.uniforme.camisa) || '#c8202e', c2 = (clube.uniforme && (clube.uniforme.listra || clube.uniforme.calcao)) || '#f4f4f0', emb = clube.emblema || { forma: 'escudo', cor1: c1, cor2: c2, letras: (clube.sigla || 'CT').slice(0, 2) };
    const hex = (h) => (typeof h === 'number' ? h : parseInt(String(h).slice(1), 16));
    return (o) => {
      const { ESTADIO, HALF_L, HALF_W, BOARD_X, BOARD_Z, BOARD_ZN, Lote } = o, E = new Lote(), cx = (w, h, d, cor, x, y, z) => E.caixa(w, h, d, hex(cor), x, y + h / 2, z);
      const C1 = hex(c1), C2 = hex(c2), CINZA = 0xc8ccd0, BRANCO = 0xf4f4f0, ESC = 0x2a2a30, VIDRO = 0x5a7a98;
      // o prédio do clube atrás do gol de ataque (o que a câmera mais vê): dois andares, faixa nas cores, vidraça, marquise e o escudo grande
      const px = BOARD_X + 9, pw = 10, pl = 34;
      cx(pw, 3.2, pl, BRANCO, px, 0, 0); cx(pw, 3.0, pl, 0xe8e4dc, px, 3.2, 0); cx(pw + 0.4, 0.5, pl + 0.4, C1, px, 6.2, 0); cx(pw + 0.6, 0.18, pl + 0.6, ESC, px, 6.7, 0);
      for (let z = -pl / 2 + 2; z < pl / 2 - 1; z += 2.6) { cx(0.06, 1.5, 1.9, VIDRO, px - pw / 2 - 0.03, 1.0, z); cx(0.06, 1.5, 1.9, VIDRO, px - pw / 2 - 0.03, 4.0, z); }
      cx(3.6, 0.15, 3.0, C1, px - pw / 2 - 1.2, 2.8, 0); for (const dz of [-1.5, 1.5]) cx(0.12, 2.8, 0.12, CINZA, px - pw / 2 - 2.8, 0, dz); cx(0.08, 2.4, 2.6, 0x3a4a5a, px - pw / 2 - 0.04, 0, 0);
      // o banco de reservas coberto, os bonecos de barreira, os cones, a escada de agilidade, as barreirinhas, as minitraves e o carrinho de bolas (lado dos bancos, −z)
      const zb = -BOARD_ZN - 3.2;
      cx(14, 0.12, 2.2, CINZA, 0, 0, zb); cx(14, 0.1, 2.6, C1, 0, 2.5, zb + 0.1); for (const dx of [-6.8, 6.8]) cx(0.12, 2.5, 0.12, CINZA, dx, 0, zb + 1.2); cx(14, 2.5, 0.1, 0x9ab8cc, 0, 0, zb - 1.15);
      for (let i = 0; i < 12; i++) { cx(0.5, 0.45, 0.5, i % 2 ? C2 : C1, -6.3 + i * 1.15, 0.12, zb - 0.3); cx(0.5, 0.5, 0.08, i % 2 ? C2 : C1, -6.3 + i * 1.15, 0.57, zb - 0.6); }
      for (let i = 0; i < 6; i++) { const bx = -HALF_L + 8 + i * 0.75; cx(0.42, 1.25, 0.22, 0xf2c230, bx, 0.3, -BOARD_ZN - 1.2); cx(0.28, 0.28, 0.22, 0xf2c230, bx, 1.55, -BOARD_ZN - 1.2); cx(0.5, 0.3, 0.32, ESC, bx, 0, -BOARD_ZN - 1.2); }
      for (let i = 0; i < 10; i++) cx(0.3, 0.32, 0.3, 0xf07a20, 8 + i * 1.6, 0, -BOARD_ZN - 1.4);
      for (let i = 0; i < 8; i++) cx(0.06, 0.02, 0.9, 0xf2c230, 26 + i * 0.5, 0.01, -BOARD_ZN - 1.4); for (const dz of [-0.45, 0.45]) cx(4.0, 0.02, 0.06, 0xf2c230, 27.75, 0.01, -BOARD_ZN - 1.4 + dz);
      for (let i = 0; i < 5; i++) { const hx = -HALF_L + 16 + i * 1.3; cx(0.05, 0.32, 0.05, BRANCO, hx, 0, -BOARD_ZN - 1.0); cx(0.05, 0.32, 0.05, BRANCO, hx, 0, -BOARD_ZN - 1.8); cx(0.05, 0.05, 0.85, C1, hx, 0.32, -BOARD_ZN - 1.4); }
      for (const mx of [-HALF_L + 4, HALF_L - 6]) { cx(1.8, 0.06, 0.06, BRANCO, mx, 1.2, -BOARD_ZN - 2.4); for (const dx of [-0.9, 0.9]) cx(0.06, 1.2, 0.06, BRANCO, mx + dx, 0, -BOARD_ZN - 2.4); cx(1.8, 1.2, 0.03, 0xd8d8d0, mx, 0, -BOARD_ZN - 2.9); }
      cx(1.2, 0.8, 0.7, 0x3a3a40, -4, 0.3, -BOARD_ZN - 2.0); for (let i = 0; i < 6; i++) cx(0.24, 0.24, 0.24, BRANCO, -4.4 + (i % 3) * 0.3, 1.1 + Math.floor(i / 3) * 0.22, -BOARD_ZN - 2.0);
      // as torres de luz nos cantos, as bandeiras do clube, as árvores em volta e o campo de baixo (do lado +z)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const tx = sx * (BOARD_X + 1.5), tz = sz * (sz < 0 ? BOARD_ZN + 1.5 : BOARD_Z + 1.5); cx(0.35, 18, 0.35, CINZA, tx, 0, tz); cx(2.6, 1.2, 0.4, 0xf4f0d0, tx, 18, tz); }
      for (let i = 0; i < 5; i++) { const fz = -BOARD_ZN - 6, fx = -12 + i * 6; cx(0.1, 7, 0.1, CINZA, fx, 0, fz - 3.5); cx(1.8, 1.1, 0.04, i % 2 ? C2 : C1, fx + 0.95, 5.6, fz - 3.5); }
      for (let i = 0; i < 26; i++) { const lado2 = i % 2 ? 1 : -1, tx = -HALF_L - 10 + (i >> 1) * 7, tz = lado2 > 0 ? BOARD_Z + 38 + (i % 3) * 3 : -(BOARD_ZN + 18 + (i % 3) * 3); cx(0.4, 2.4, 0.4, 0x6a4a2a, tx, 0, tz); cx(3.2, 3.2, 3.2, (i % 3) ? 0x3f7a3a : 0x4f8a3f, tx, 2.2, tz); }
      cx(52, 0.02, 30, 0x3a8a3e, 0, 0, BOARD_Z + 20); cx(52, 0.025, 0.12, BRANCO, 0, 0, BOARD_Z + 5.2); cx(52, 0.025, 0.12, BRANCO, 0, 0, BOARD_Z + 34.8); cx(0.12, 0.025, 30, BRANCO, 0, 0, BOARD_Z + 20);
      for (const sx of [-1, 1]) { cx(0.12, 2.44, 0.12, BRANCO, sx * 25.5, 0, BOARD_Z + 16.3); cx(0.12, 2.44, 0.12, BRANCO, sx * 25.5, 0, BOARD_Z + 23.7); cx(0.12, 0.12, 7.4, BRANCO, sx * 25.5, 2.44, BOARD_Z + 20); }
      const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), m = E.malha(mat); ESTADIO.add(m);
      // o escudo grande na fachada, o nome do clube e as faixas na rede (planos com textura)
      const placa = (w, h, desenho, x, y, z, ry) => { const cv = document.createElement('canvas'); cv.width = Math.round(w * 24); cv.height = Math.round(h * 24); desenho(cv.getContext('2d'), cv.width, cv.height); const t = new THREE.CanvasTexture(cv); const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); pl.position.set(x, y, z); pl.rotation.y = ry; ESTADIO.add(pl); };
      const escudo = (g, w, h) => { try { if (typeof desenharEmblema === 'function') desenharEmblema(g, 2, 2, w - 4, h - 4, emb); else throw 0; } catch (e) { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; g.font = 'bold ' + (h * 0.4) + 'px sans-serif'; g.textAlign = 'center'; g.fillText(emb.letras || 'CT', w / 2, h * 0.65); } };
      placa(4.4, 4.4, (g, w, h) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); escudo(g, w, h); }, px - pw / 2 - 0.08, 4.4, 9, -Math.PI / 2);
      placa(12, 1.4, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; g.font = 'bold ' + Math.round(h * 0.6) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(clube.nome || 'CT').toUpperCase(), w / 2, h / 2); }, px - pw / 2 - 0.08, 7.6, -4, -Math.PI / 2);
      for (const sz of [-1, 1]) placa(10, 1.2, (g, w, h) => { g.fillStyle = sz < 0 ? c1 : c2; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const ew = h - 4; escudo.call(null, g, ew, h); g.translate(w / 4, 0); } }, sz * 18, 3.6, sz < 0 ? -BOARD_ZN - 0.05 : BOARD_Z + 0.05, 0);
    };
  }

  // ------------------------------------------------------------------ o módulo
  // C = o que vem do metropole.js: { api, card, avisoCard, mt, dd, gravar, passar, T, info, SB, Fases }
  function criar(C) {
    const T_ = (k) => C.T(k), trf0 = (s, a) => s.replace(/\{(\d+)\}/g, (m, i) => (a[i] != null ? a[i] : m));
    let TR = null, NM = null;                                               // TR: o que vem do treino.js · NM: os nomes do dia
    const tr = (t) => (MEUS.has(t) || !(TR && TR.tr) ? C.T(t) : TR.tr(t));
    const nomes = (s) => (NM ? s.replace(/\{J\}/g, NM.ju).replace(/\{G\}/g, NM.gk).replace(/\{Z\}/g, NM.to) : s);
    const trf = (t, ...a) => nomes(trf0(tr(t), a));
    function dados() {
      const m = C.mt(), d = C.dd(), p = m.ct || (m.ct = {});
      if (!p.prog) p.prog = { chute: 0, passe: 0, cruz: 0, defesa: 0 }; for (const k of ['chute', 'passe', 'cruz', 'defesa']) p.prog[k] = clamp(p.prog[k] | 0, 0, 30);
      if (!p.hoje || p.hoje.dia !== d.dia) p.hoje = { dia: d.dia, n: 0 }; if (!p.ganhos) p.ganhos = {};
      return p;
    }
    const atributos = () => { try { return C.api.atributosJogador(); } catch (e) { return { chute: 5, passe: 5, efeito: 5, cruzamento: 5, finalizacao: 5, defesa: 5 }; } };
    // a partida do treino: o campo do CT e o clube (o elenco de verdade, o uniforme e o escudo)
    function montar(time) {
      const el = (time.elenco || []).filter((j) => j && j.nome), eu = typeof PERSONAGEM !== 'undefined' ? (PERSONAGEM.apelido || PERSONAGEM.nome || '') : '';
      const livres = el.filter((j) => j.nome !== eu), tira = (f) => { const i = livres.findIndex(f); return i >= 0 ? livres.splice(i, 1)[0] : livres.shift(); };
      const gk = tira((j) => j.pos === 'GK'), ju = tira((j) => j.pos === 'FWD') , to = tira((j) => j.pos === 'DEF'), ex = [tira((j) => j.pos === 'DEF'), tira((j) => j.pos === 'MID'), tira((j) => j.pos === 'MID')].filter(Boolean);
      if (!gk || !ju || !to || ex.length < 3 || livres.length < 7) return null;
      const cp = (j) => Object.assign({}, j), tec = time.tecnico || { nome: 'Técnico' };
      const nomesCfg = { ju: ju.nome, gk: gk.nome, to: to.nome, ex: ex.map((j) => j.nome) };
      const t0 = Object.assign({}, time, { id: 'ct_a', elenco: livres.slice(0, 5).map(cp).concat([cp(ju)]), tecnico: tec });
      const t1 = Object.assign({}, time, { id: 'ct_b', uniforme: time.uniforme2 || time.uniforme, uniforme2: time.uniforme, elenco: [cp(gk), cp(to)].concat(ex.map(cp), livres.slice(5, 7).map(cp)), tecnico: tec });
      const hora = C.dd().hora, campo = { id: 'ctTreino', nome: 'CT', oculto: true, comprimento: CAMPO_L, largura: CAMPO_W, jogadores: 7, gol: { largura: 7.32, altura: 2.44 }, estadio: 'society', semTorcida: true,
        regras: { impedimento: false, acrescimos: false, lateral: 'pe', substituicoes: 99, cartoesAcumulam: false },
        aparencia: { gramaA: '#2e7d34', gramaB: '#38903d', fundo: '#3a7a36', padrao: 'faixas', faixas: 12, linhas: '#f1f3ea' }, decorar: decorador(time) };
      const usuario = { nome: eu || 'Você', posicao: 'FWD', numero: typeof PERSONAGEM !== 'undefined' ? PERSONAGEM.numero : 9, aparencia: C.api.aparenciaNaPartida() };
      const cfg = { campo, times: [t0, t1], mandante: 0, competicao: { tipo: 'amistoso', nome: tr('Treino'), rodada: 0, fase: '', mataMata: false, jogo: 'unico', placarIda: null },
        dificuldade: 'normal', clima: (() => { try { return window.TempoCidade && window.TempoCidade.chovendo() ? 'chuva' : 'seco'; } catch (e) { return 'seco'; } })() /* (8.0.51) o campo do CT é a céu aberto: se chove na cidade, chove no treino */, gramado: 'baixo', horario: hora >= 18.6 || hora < 5.6 ? 'noite' : hora >= 16.5 ? 'tarde' : 'dia', duracao: 600, usuario, atributos: atributos(), taticas: [null, null], formacoes: [null, null] };
      return { cfg, nomes: nomesCfg };
    }
    // o cartão da situação (antes de entrar no campo)
    async function cartaoSit(Sit, rep) {
      const linhas = Sit.desafios.map((D, k) => trf(TX.des, k + 1, trf(D.desc, ...D.descA))).join('\n');
      const r = await C.card({ tit: trf(TX.sit, Sit.n + 1, tr(Sit.nome)), txt: linhas + '\n\n' + (rep ? tr(TX.rep) : trf(TX.premio, tr(NOME_ATRIB[Sit.atrib]))), ops: [{ t: tr(TX.bora), pri: true }, { t: tr(TX.voltar) }] });
      return r === 0;
    }
    // o portão do campo: escolhe o tipo, mostra a situação e joga
    async function menuCampo() {
      const I = C.info(); if (!I || !I.contratado) return C.avisoCard(tr(TX.semClube), tr(TX.campo));
      const p = dados(); if (p.hoje.n >= SESSOES_DIA) return C.avisoCard(tr(TX.jaDeu), tr(TX.campo));
      if (C.dd().hora >= 21.5 || C.dd().hora < 5) return C.avisoCard(tr(TX.tarde), tr(TX.campo));
      const GV = souGoleiro() && window.GoleiroVida ? window.GoleiroVida : null; if (GV) p.prog.gk = clamp(p.prog.gk | 0, 0, 30);   // (8.14.0) quem joga no gol treina no gol (goleiroVida.js), o passe e a saída de bola
      const tipos = GV ? ['gk', 'passe', 'defesa'] : ['chute', 'passe', 'cruz', 'defesa'], sub = GV ? [GV.TT.sub, TX.dPasse, TX.dDefesa] : [TX.dChute, TX.dPasse, TX.dCruz, TX.dDefesa];
      const r = await C.card({ tit: tr(TX.campo), txt: tr(TX.oQue) + '\n' + tr(SESSOES_DIA - p.hoje.n >= 2 ? TX.resta2 : TX.resta1), ops: tipos.map((tp, i) => ({ t: trf(tp === 'gk' ? GV.TT.menu : TX[tp], p.prog[tp]), sub: tr(sub[i]) })).concat([{ t: tr(TX.agoraNao) }]) });
      if (r < 0 || r >= tipos.length) return; const tipo = tipos[r];
      const rep = p.prog[tipo] >= 30, n = rep ? Math.floor(Math.random() * 30) : p.prog[tipo], Sit = tipo === 'gk' ? null : situacao(tipo, n);
      let time = null; try { time = C.SB() && C.SB().timeTreino ? C.SB().timeTreino() : null; } catch (e) { time = null; }
      if (!time) return C.avisoCard(tr(TX.erro), tr(TX.campo));
      const mp = montar(time); if (!mp) return C.avisoCard(tr(TX.erro), tr(TX.campo));
      NM = mp.nomes;
      if (!(Sit ? await cartaoSit(Sit, rep) : (await C.card(Object.assign(GV.textoSit(n, rep, NM.ju), { ops: [{ t: tr(TX.bora), pri: true }, { t: tr(TX.voltar) }] }))) === 0)) { NM = null; return; }
      let fim = 'saiu', contou = false;
      if (!Sit) try {
        p.hoje.n++; contou = true; C.gravar(); await C.api.preto(true, 350); C.api.sairParaPartida();
        try { fim = await GV.treinar({ n, rep, cfg: mp.cfg, quem: (q) => q.team === 0 && q.name === NM.ju, nome: NM.ju, voz: 1, p, atributos, gravar: C.gravar, aoPronto: () => C.api.preto(false, 350) }); } finally { await C.api.preto(true, 300); C.api.voltarDaPartida(); }
        if (fim === 'erro' && p.hoje.n > 0) p.hoje.n--;
      } catch (e) { console.warn('[CT] treino de goleiro:', e); fim = 'erro'; if (contou && p.hoje.n > 0) p.hoje.n--; }
      else try {
        const [MT, MC] = await Promise.all([C.Fases.carregar('treino'), C.Fases.carregar('treinoCampo')]); TR = MT && MT._ct;
        if (!TR || !MC || !MC.sessao) throw new Error('sem o treino.js ou o treinoCampo.js');
        p.hoje.n++; contou = true; C.gravar();
        const L = { GOL_W, GOL_H, NOME_ATRIB, posCorre: MT._logica.posCorre, posAlvo: MT._logica.posAlvo, posJanela: MT._logica.posJanela, posCones: MT._logica.posCones, posAro: MT._logica.posAro };
        fim = await MC.sessao({ api: C.api, L, SOM: TR.SOM, pose: TR.pose, limparPose: TR.limparPose, tr, trf, virg: TR.virg, esc: (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
          montarHud: TR.montarHud, vib: TR.vib, Sit, rep, dados, gravar: C.gravar, atributos, cfgPartida: () => mp.cfg, nomes: mp.nomes, titulo: trf(TX.titulo, String(time.sigla || time.nome || '').toUpperCase()), txtSair: tr(TX.sair) });
      } catch (e) { console.warn('[CT] treino no campo:', e); fim = 'erro'; if (contou && p.hoje.n > 0) p.hoje.n--; }
      try { if (C.voltou) C.voltou(); } catch (e) { /* nada */ }   // o fundo da sala volta antes do cartão
      NM = null;
      const d = C.dd(); if (fim !== 'erro') { d.precisaBanho = true; d.ultFisico = d.ultTecnico = d.ativoDia = d.dia; C.mt().treinoDia = d.dia; try { C.api.tickHorario(1 / C.api.H_POR_S); } catch (e) { C.passar(1); } }
      C.gravar();
      try { await C.api.preto(false, 350); } catch (e) { /* nada */ }
      if (fim === 'erro') return C.avisoCard(tr(TX.erro), tr(TX.campo));
      if (fim === 'ok') return C.avisoCard(tr(TX.ok), tr(TX.campo));
      if (fim === 'falhou') return C.avisoCard(tr(TX.falhou), tr(TX.campo));
    }
    return { menuCampo, dados, _f: { situacao, desafio, montar, decorador } };
  }

  window.FutebolJS.registrarFase({ id: 'treinoCT', nome: 'Treino do CT', nucleoMinimo: '8.0.2', iniciar: async () => {}, criar, _logica: { ORDEM, FAM, situacao, desafio, CAMPO_L, CAMPO_W, SESSOES_DIA } });
})();
