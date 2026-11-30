// futebol-js/feira.js
// (7.6.12) A FEIRA DE DOMINGO NA PRAÇA (a que a Lúcia comenta: "Pastel de queijo, caldo de cana e a barraca de flores da Dona Zefa").
//   - SETE BARRACAS no gramado nordeste da praça, em duas fileiras de frente uma para a outra (o corredor no meio): frutas, flores da
//     Dona Zefa, pastel e caldo de cana (a fileira de trás, olhando para o sul) e milho e pamonha, tapioca e água de coco (a da frente,
//     olhando para o norte). As barracas ficam lá o DOMINGO INTEIRO: de madrugada estão FECHADAS e vazias (a lona baixada na frente e a
//     bancada coberta); os feirantes saem de casa (ou chegam por uma ponta da cidade) a tempo de chegar às 7h, arrumam a barraca (a lona
//     sobe e os produtos aparecem) e vendem até as 22h. Às 22h fecham (os produtos somem, a lona desce) e vão embora até umas 22h30. As
//     barracas fechadas ficam até o dia seguinte e somem fora da câmera (segunda-feira).
//   - O JOGADOR COMPRA: frutas, salada de frutas, milho, pamonha, tapioca, água de coco e suco (baratos e quase tudo saudável), o pastel
//     e o caldo de cana (baratos, mas não são saudáveis) e as flores (deixam o jogador mais tranquilo, uma vez por dia). Comer tira a fome do dia
//     (que vale 2) como os outros lugares. O pastel de queijo acaba às 9h (como a Lúcia avisa: "ele acaba antes das nove").
//   - FREGUESES: o povo vem de casa (ou de fora) ao longo do dia (mais de manhã), para em 1 a 3 barracas, conversa com o feirante e vai embora.
//   - A MÚSICA DA FEIRA (um forró: sanfona, zabumba e triângulo) sai do radinho da barraca do pastel. É GRAVADA ANTES (OfflineAudioContext,
//     mono, 22 kHz, um laço emendado sem costura) e toca como uma gravação só: nada é sintetizado na hora, então não disputa o áudio com a
//     música da cidade (o CHIADO). Só se ouve PERTO da feira (some a uns 26 m); quando ela fica audível o jazz da rua sai (cede, com fade) e
//     volta quando o jogador se afasta (com folga entre os dois limites, para não ficar liga-desliga). Lá dentro de um lugar não se ouve.
//   - Ninguém aparece nem some na frente do jogador (como no pagode): quem chega ou vai com ele longe (ou com o relógio pulando) já
//     aparece no lugar / some direto; as barracas só aparecem ou somem fora da câmera.
//   O cidade.js chama: criar(api) uma vez por cidade aberta; tick(dt) todo quadro; tickAtor(A, dt) para quem tem A.tipo === 'feira';
//   alvos(v) na rua; limpar() quando a cidade fecha.
(function () {
  'use strict';

  const TRAD = {
    // as barracas e os feirantes
    'Frutas': ['Fruit', 'Frutas', 'Frutta', 'Fruits'], 'Flores da Dona Zefa': ['Mrs. Zefa’s flowers', 'Flores de Doña Zefa', 'I fiori della signora Zefa', 'Les fleurs de Mme Zefa'],
    'Pastel': ['Pastel', 'Pastel', 'Pastel', 'Pastel'], 'Caldo de cana': ['Sugarcane juice', 'Jugo de caña', 'Succo di canna', 'Jus de canne'],
    'Milho e pamonha': ['Corn and pamonha', 'Maíz y pamonha', 'Mais e pamonha', 'Maïs et pamonha'], 'Tapioca': ['Tapioca', 'Tapioca', 'Tapioca', 'Tapioca'],
    'Água de coco': ['Coconut water', 'Agua de coco', 'Acqua di cocco', 'Eau de coco'],
    'Dona Neide': ['Mrs. Neide', 'Doña Neide', 'Signora Neide', 'Mme Neide'], 'Dona Zefa': ['Mrs. Zefa', 'Doña Zefa', 'Signora Zefa', 'Mme Zefa'],
    'Seu Tião': ['Mr. Tião', 'Don Tião', 'Signor Tião', 'M. Tião'], 'Seu Bira': ['Mr. Bira', 'Don Bira', 'Signor Bira', 'M. Bira'],
    'Seu Juca': ['Mr. Juca', 'Don Juca', 'Signor Juca', 'M. Juca'], 'Dona Socorro': ['Mrs. Socorro', 'Doña Socorro', 'Signora Socorro', 'Mme Socorro'],
    'Seu Raimundo': ['Mr. Raimundo', 'Don Raimundo', 'Signor Raimundo', 'M. Raimundo'],
    // os produtos
    'Banana': ['Banana', 'Plátano', 'Banana', 'Banane'], 'Laranja': ['Orange', 'Naranja', 'Arancia', 'Orange'], 'Maçã': ['Apple', 'Manzana', 'Mela', 'Pomme'],
    'Fatia de mamão': ['Papaya slice', 'Rebanada de papaya', 'Fetta di papaya', 'Tranche de papaye'], 'Salada de frutas no copo': ['Fruit salad cup', 'Vaso de ensalada de frutas', 'Coppa di macedonia', 'Salade de fruits en gobelet'],
    'Margarida': ['Daisy', 'Margarita', 'Margherita', 'Marguerite'], 'Girassol': ['Sunflower', 'Girasol', 'Girasole', 'Tournesol'], 'Rosa': ['Rose', 'Rosa', 'Rosa', 'Rose'],
    'Buquê do campo': ['Wildflower bouquet', 'Ramo de flores del campo', 'Mazzo di fiori di campo', 'Bouquet des champs'],
    'Pastel de queijo': ['Cheese pastel', 'Pastel de queso', 'Pastel al formaggio', 'Pastel au fromage'], 'Pastel de carne': ['Beef pastel', 'Pastel de carne', 'Pastel di carne', 'Pastel à la viande'],
    'Pastel de palmito': ['Heart of palm pastel', 'Pastel de palmito', 'Pastel al cuore di palma', 'Pastel au cœur de palmier'],
    'Caldo de cana com limão': ['Sugarcane juice with lime', 'Jugo de caña con limón', 'Succo di canna al lime', 'Jus de canne au citron vert'],
    'Milho verde cozido': ['Boiled corn on the cob', 'Mazorca de maíz cocida', 'Pannocchia bollita', 'Épi de maïs bouilli'], 'Pamonha': ['Pamonha (sweet corn tamale)', 'Pamonha (tamal de maíz)', 'Pamonha (tamale di mais)', 'Pamonha (tamal de maïs)'],
    'Tapioca de queijo': ['Cheese tapioca', 'Tapioca de queso', 'Tapioca al formaggio', 'Tapioca au fromage'], 'Tapioca de coco': ['Coconut tapioca', 'Tapioca de coco', 'Tapioca al cocco', 'Tapioca à la noix de coco'],
    'Tapioca de frango': ['Chicken tapioca', 'Tapioca de pollo', 'Tapioca al pollo', 'Tapioca au poulet'], 'Suco de laranja natural': ['Fresh orange juice', 'Jugo de naranja natural', 'Spremuta d’arancia', 'Jus d’orange pressé'],
    // a interface
    'Comprar: {0}': ['Buy: {0}', 'Comprar: {0}', 'Compra: {0}', 'Acheter : {0}'], 'Barraca de {0}': ['{0}’s stall', 'Puesto de {0}', 'Banco di {0}', 'Stand de {0}'],
    'Saudável': ['Healthy', 'Saludable', 'Sano', 'Sain'], 'Fritura': ['Fried', 'Frito', 'Fritto', 'Friture'], 'Doce': ['Sweet', 'Dulce', 'Dolce', 'Sucré'], 'Flor': ['Flower', 'Flor', 'Fiore', 'Fleur'],
    'Mata a fome': ['Fills you up', 'Quita el hambre', 'Ti sazia', 'Cale bien'], 'Leve': ['Light', 'Ligero', 'Leggero', 'Léger'], 'Bebida': ['Drink', 'Bebida', 'Bevanda', 'Boisson'],
    'Esgotado': ['Sold out', 'Agotado', 'Esaurito', 'Épuisé'], 'Nada, obrigado': ['Nothing, thanks', 'Nada, gracias', 'Niente, grazie', 'Rien, merci'],
    'A feira abre às 7h.': ['The market opens at 7 AM.', 'La feria abre a las 7h.', 'Il mercato apre alle 7.', 'Le marché ouvre à 7 h.'],
    'A feira já fechou.': ['The market is already closed.', 'La feria ya cerró.', 'Il mercato è già chiuso.', 'Le marché est déjà fermé.'],
    'Arrumando a barraca...': ['Setting up the stall...', 'Armando el puesto...', 'Sta sistemando il banco...', 'Installe son stand...'],
    'Guardando tudo...': ['Packing everything up...', 'Guardando todo...', 'Mette via tutto...', 'Range tout...'],
    // os feirantes
    'Bom dia, freguês! Olha a fruta fresquinha, chegou hoje!': ['Morning, dear! Fresh fruit, just came in today!', '¡Buenos días, cliente! ¡Mira la fruta fresquita, llegó hoy!', 'Buongiorno! Guarda che frutta fresca, arrivata oggi!', 'Bonjour ! Regardez les fruits tout frais, arrivés ce matin !'],
    'Bom dia, freguesa! Olha a fruta fresquinha, chegou hoje!': ['Morning, dear! Fresh fruit, just came in today!', '¡Buenos días, clienta! ¡Mira la fruta fresquita, llegó hoy!', 'Buongiorno! Guarda che frutta fresca, arrivata oggi!', 'Bonjour ! Regardez les fruits tout frais, arrivés ce matin !'],
    'Uma florzinha pra alegrar a casa, meu filho? A Lúcia do café leva uma margarida todo domingo.': ['A little flower to brighten your home, dear? Lucy from the café takes a daisy every Sunday.', '¿Una florcita para alegrar la casa, hijo? Lucía, la del café, se lleva una margarita todos los domingos.', 'Un fiorellino per rallegrare la casa, figliolo? La Lucia del bar prende una margherita ogni domenica.', 'Une petite fleur pour égayer la maison, mon petit ? Lucie, du café, prend une marguerite chaque dimanche.'],
    'Uma florzinha pra alegrar a casa, minha filha? A Lúcia do café leva uma margarida todo domingo.': ['A little flower to brighten your home, dear? Lucy from the café takes a daisy every Sunday.', '¿Una florcita para alegrar la casa, hija? Lucía, la del café, se lleva una margarita todos los domingos.', 'Un fiorellino per rallegrare la casa, figliola? La Lucia del bar prende una margherita ogni domenica.', 'Une petite fleur pour égayer la maison, ma petite ? Lucie, du café, prend une marguerite chaque dimanche.'],
    'Olha o pastel quentinho! Saindo agora da panela!': ['Hot pastel here! Fresh out of the fryer!', '¡Mira el pastel calentito! ¡Recién salido de la sartén!', 'Ecco il pastel caldo! Appena uscito dalla padella!', 'Voilà le pastel tout chaud ! Il sort de la friteuse !'],
    'O de queijo já acabou, viu? Todo domingo voa antes das nove! Mas tem de carne e de palmito.': ['The cheese ones are gone, you know? Every Sunday they sell out before nine! But I’ve got beef and heart of palm.', 'El de queso ya se acabó, ¿eh? ¡Todos los domingos vuela antes de las nueve! Pero hay de carne y de palmito.', 'Quello al formaggio è già finito, eh? Ogni domenica vola prima delle nove! Ma c’è di carne e di cuore di palma.', 'Celui au fromage est déjà fini, hein ? Chaque dimanche, il part avant neuf heures ! Mais il reste viande et cœur de palmier.'],
    'Caldo de cana geladinho, moído na hora!': ['Ice-cold sugarcane juice, pressed right now!', '¡Jugo de caña bien fresquito, molido al momento!', 'Succo di canna freschissimo, spremuto al momento!', 'Jus de canne bien frais, pressé à la minute !'],
    'Milho verde fresquinho e pamonha feita hoje cedo!': ['Fresh corn on the cob and pamonha made this morning!', '¡Maíz fresquito y pamonha hecha hoy temprano!', 'Mais freschissimo e pamonha fatta stamattina!', 'Maïs tout frais et pamonha faite ce matin !'],
    'Tapioca feita na hora! Vai querer de quê?': ['Tapioca made to order! What filling would you like?', '¡Tapioca hecha al momento! ¿De qué la vas a querer?', 'Tapioca fatta al momento! Come la vuoi?', 'Tapioca faite à la minute ! Avec quoi ?'],
    'Água de coco geladinha! Saúde pura pra quem joga bola!': ['Ice-cold coconut water! Pure health for football players!', '¡Agua de coco bien fría! ¡Salud pura para quien juega al fútbol!', 'Acqua di cocco ghiacciata! Salute pura per chi gioca a calcio!', 'Eau de coco bien fraîche ! La santé pour ceux qui jouent au foot !'],
    'Tá aqui! Bom domingo!': ['Here you go! Have a good Sunday!', '¡Aquí tienes! ¡Buen domingo!', 'Ecco qua! Buona domenica!', 'Voilà ! Bon dimanche !'],
    'Leva que essa dura a semana inteira!': ['Take it, this one lasts the whole week!', '¡Llévala, que esta dura toda la semana!', 'Prendila, questo dura tutta la settimana!', 'Prenez-la, elle tient toute la semaine !'],
    'Ih, tá faltando dinheiro aí, hein?': ['Oops, you’re a bit short on money, huh?', 'Uy, te falta dinero, ¿eh?', 'Ehi, mancano un po’ di soldi, eh?', 'Oh là, il manque un peu d’argent, hein ?'],
    'Volta mais tarde que eu tô arrumando a barraca!': ['Come back later, I’m still setting up!', '¡Vuelve más tarde que estoy armando el puesto!', 'Torna più tardi, sto ancora sistemando il banco!', 'Revenez plus tard, j’installe encore le stand !'],
    // o jogador
    'Coisa boa de feira! Ainda cabia mais um pouquinho.': ['Good market food! I could still fit a little more.', '¡Qué rico lo de la feria! Todavía cabía un poquito más.', 'Roba buona del mercato! Ci stava ancora un pochino.', 'Bon produit du marché ! Il reste encore un peu de place.'],
    'Fresquinho! Isso sim é comida de atleta.': ['So fresh! Now that’s an athlete’s food.', '¡Fresquito! Esto sí es comida de atleta.', 'Freschissimo! Questo sì che è cibo da atleta.', 'Tout frais ! Ça, c’est de la nourriture d’athlète.'],
    'Que refrescante!': ['So refreshing!', '¡Qué refrescante!', 'Che rinfrescante!', 'Que c’est rafraîchissant !'],
    'Pastel de feira é bom demais... mas é fritura.': ['Market pastel is so good... but it’s fried.', 'El pastel de feria es buenísimo... pero es frito.', 'Il pastel del mercato è buonissimo... ma è fritto.', 'Le pastel du marché, c’est trop bon... mais c’est de la friture.'],
    'Docinho! Mas é açúcar puro.': ['Sweet! But it’s pure sugar.', '¡Dulcecito! Pero es azúcar pura.', 'Dolcissimo! Ma è zucchero puro.', 'Tout doux ! Mais c’est du sucre pur.'],
    'Acho que eu exagerei...': ['I think I overdid it...', 'Creo que me pasé...', 'Credo di aver esagerato...', 'Je crois que j’ai exagéré...'],
    'Que cheirosa! Vou deixar lá em casa.': ['It smells so nice! I’ll leave it at home.', '¡Qué perfumada! La voy a dejar en casa.', 'Che profumo! La lascio a casa.', 'Qu’elle sent bon ! Je vais la mettre à la maison.'],
  };
  if (typeof I18N !== 'undefined') for (const k of Object.keys(TRAD)) if (!I18N[k]) I18N[k] = TRAD[k];
  const Tx = (k) => (typeof T === 'function' ? T(k) : k);
  const Txf = (k, ...a) => (typeof Tf === 'function' ? Tf(k, ...a) : a.reduce((s, v, i) => s.replace('{' + i + '}', v), k));

  // ------------------------------------------------------------------ a agenda (horas do relógio da cidade)
  const DOMINGO = 6;                                                    // diaSemana(): 0 = segunda
  const H_CHEGA = 7, H_ARRUMA = 0.1, H_FECHA = 22, H_GUARDA = 0.08;   // chegam às 7h e arrumam (0,1 h); às 22h guardam (0,08 h) e vão embora
  const H_ULTIMO_FREGUES = 21.4, H_QUEIJO_ACABA = 9, H_LIMPA = 6;      // a última chegada de freguês · o pastel de queijo · as barracas somem até as 6h de segunda
  const LONGE = 60;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pk = (l) => l[Math.floor(Math.random() * l.length)];
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const hexN = (c) => parseInt(String(c).slice(1), 16);
  const escurece = (c, f) => { const n = hexN(c), q = (k) => Math.max(0, Math.min(255, Math.round(k * f))); return '#' + ((1 << 24) | (q((n >> 16) & 255) << 16) | (q((n >> 8) & 255) << 8) | q(n & 255)).toString(16).slice(1); };

  // ================================================================== A MÚSICA (um forró pé de serra em sol, 112 bpm)
  //   32 compassos em laço: A (8) · B (8) · A com a segunda voz (8) · B com a segunda voz (8). A sanfona faz a melodia (duas serras e uma
  //   quadrada levemente desafinadas, com o tremolo do fole) e o baixo e os acordes da mão esquerda; a zabumba faz o baião (o bumbo no 1 e
  //   no "a" do 1, abafado no 2, e o bacalhau nos contratempos); o triângulo toca todas as semicolcheias, aberto no contratempo.
  const BPM = 112, BAT = 60 / BPM, COMP = BAT * 4, SEMI = BAT / 4, N_COMP = 32;
  const AC = { G: { r: 43, n: [55, 59, 62] }, C: { r: 48, n: [55, 60, 64] }, D7: { r: 50, n: [54, 57, 60] }, Em: { r: 40, n: [55, 59, 64] }, Am: { r: 45, n: [57, 60, 64] } };
  const HARM = [['G'], ['G'], ['C'], ['D7'], ['G'], ['Em'], ['Am', 'D7'], ['G'], ['C'], ['C'], ['G'], ['G'], ['D7'], ['D7'], ['G'], ['G', 'D7']];
  const MEL = [   // [semicolcheia, nota MIDI, duração em semicolcheias] (uma melodia original, com a sétima menor do sol mixolídio)
    [[0, 74, 2], [2, 74, 2], [4, 76, 1], [5, 74, 1], [6, 71, 2], [8, 67, 4], [12, 71, 2], [14, 74, 2]],
    [[0, 77, 3], [3, 76, 1], [4, 74, 2], [6, 72, 2], [8, 71, 6], [14, 69, 2]],
    [[0, 72, 2], [2, 72, 2], [4, 76, 1], [5, 72, 1], [6, 69, 2], [8, 67, 4], [12, 69, 2], [14, 72, 2]],
    [[0, 74, 4], [4, 72, 2], [6, 71, 2], [8, 69, 6], [14, 66, 2]],
    [[0, 74, 2], [2, 74, 2], [4, 76, 1], [5, 74, 1], [6, 71, 2], [8, 67, 4], [12, 71, 2], [14, 74, 2]],
    [[0, 79, 3], [3, 77, 1], [4, 76, 2], [6, 74, 2], [8, 71, 6], [14, 71, 2]],
    [[0, 72, 2], [2, 71, 2], [4, 69, 2], [6, 72, 2], [8, 74, 2], [10, 72, 2], [12, 69, 2], [14, 66, 2]],
    [[0, 67, 8], [10, 71, 1], [11, 74, 1], [12, 79, 4]],
    [[0, 76, 2], [2, 76, 1], [3, 77, 1], [4, 79, 2], [6, 76, 2], [8, 72, 4], [12, 76, 2], [14, 79, 2]],
    [[0, 81, 3], [3, 79, 1], [4, 76, 2], [6, 72, 2], [8, 76, 8]],
    [[0, 74, 2], [2, 74, 1], [3, 76, 1], [4, 77, 2], [6, 74, 2], [8, 71, 4], [12, 74, 2], [14, 77, 2]],
    [[0, 79, 3], [3, 77, 1], [4, 74, 2], [6, 71, 2], [8, 74, 8]],
    [[0, 72, 2], [2, 72, 1], [3, 74, 1], [4, 76, 2], [6, 72, 2], [8, 69, 4], [12, 72, 2], [14, 74, 2]],
    [[0, 78, 3], [3, 76, 1], [4, 74, 2], [6, 72, 2], [8, 69, 6], [14, 66, 2]],
    [[0, 67, 2], [2, 71, 2], [4, 74, 2], [6, 79, 2], [8, 77, 2], [10, 76, 2], [12, 74, 2], [14, 71, 2]],
    [[0, 67, 6], [8, 62, 2], [10, 66, 2], [12, 69, 2], [14, 72, 2]],
  ];
  const ESC_G = [55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84];   // sol mixolídio (a segunda voz anda nela)
  const tercaAbaixo = (m) => { let i = ESC_G.indexOf(m); if (i < 0) { i = ESC_G.findIndex((q) => q > m); if (i < 0) i = ESC_G.length - 1; } return ESC_G[Math.max(0, i - 2)]; };

  function criarMusica() {
    const st = { bus: null, passa: null, pan: null, fonte: null, vol: 0, volUlt: -1, corteUlt: -1, panUlt: 9, tVol: 0, tocando: false };
    const PR = { sr: 22050, buf: null, gerando: false, cancelado: false };
    const audio = () => (typeof Som !== 'undefined' && Som.audio && !Som.mudo ? Som.audio : null);
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    let ruido = null;
    function chiado(c, dst, t, dur, vol, freq, tipo, q) {
      if (!ruido || ruido.sampleRate !== c.sampleRate) { ruido = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = ruido; f.type = tipo || 'highpass'; f.frequency.value = freq; if (q) f.Q.value = q;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(dst); s.start(t, Math.random() * 0.5, dur + 0.02);
    }
    // a sanfona: uma serra e uma quadrada levemente desafinadas (o "musette"), 3 nós por nota; o passa-baixa e o tremolo do fole ficam
    //   no barramento de cada parte (melodia, segunda voz, acordes, baixo), compartilhados por todas as notas (gravar fica muito mais leve)
    function sanfona(c, dst, m, t, dur, vol) {
      const f = hz(m), fim = t + dur, env = c.createGain(), o1 = c.createOscillator(), o2 = c.createOscillator();
      o1.type = 'sawtooth'; o2.type = 'square'; o1.frequency.value = o2.frequency.value = f; o1.detune.value = -7; o2.detune.value = 6;
      env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(vol, t + 0.018); env.gain.setValueAtTime(vol, Math.max(t + 0.02, fim - 0.05)); env.gain.exponentialRampToValueAtTime(0.0001, fim + 0.05);
      o1.connect(env); o2.connect(env); env.connect(dst); o1.start(t); o2.start(t); o1.stop(fim + 0.08); o2.stop(fim + 0.08);
    }
    function barramento(c, dst, corte, trem) {
      const lp = c.createBiquadFilter(), g = c.createGain(); lp.type = 'lowpass'; lp.frequency.value = corte; lp.Q.value = 0.7;
      lp.connect(g); g.gain.value = 1 - trem; g.connect(dst);
      if (trem) { const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.6; lg.gain.value = trem; lfo.connect(lg); lg.connect(g.gain); lfo.start(0); }
      return lp;
    }
    function bumbo(c, dst, t, f0, f1, dur, vol) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(dst); o.start(t); o.stop(t + dur + 0.02); }
    function triangulo(c, dst, t, aberto, vol) {                      // três parciais metálicas (inarmônicas) e um tiquinho de ruído no ataque
      const dur = aberto ? 0.34 : 0.055;
      for (const [fr, g0] of [[4180, 1], [5310, 0.7], [6890, 0.45]]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = fr; g.gain.setValueAtTime(vol * g0, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(dst); o.start(t); o.stop(t + dur + 0.02); }
      chiado(c, dst, t, 0.012, vol * 0.5, 7000);
    }
    // a percussão de UM compasso (gravada uma vez e repetida): a zabumba no baião, o bacalhau nos contratempos e o triângulo
    function percussao(c, dst, t0, virada) {
      for (const [s, tp] of [[0, 'a'], [3, 'm'], [4, 'f'], [8, 'a'], [11, 'm'], [12, 'f']]) { const t = t0 + s * SEMI; if (tp === 'a') bumbo(c, dst, t, 96, 52, 0.42, 0.62); else if (tp === 'm') bumbo(c, dst, t, 100, 58, 0.3, 0.4); else bumbo(c, dst, t, 82, 62, 0.09, 0.3); }
      for (const s of [2, 6, 10, 14]) { const t = t0 + s * SEMI; chiado(c, dst, t, 0.035, 0.1, 2400, 'bandpass', 2.2); bumbo(c, dst, t, 1250, 900, 0.03, 0.03); }
      if (virada) for (const s of [13, 14, 15]) bumbo(c, dst, t0 + s * SEMI, 120, 70, 0.14, 0.35);   // a virada da zabumba no fim da volta
      for (let i = 0; i < 16; i++) triangulo(c, dst, t0 + i * SEMI + (i % 2 ? 0.006 : 0), i % 4 === 2, i % 4 === 2 ? 0.05 : i % 2 ? 0.018 : 0.03);
    }
    function compasso(c, X, t0, n) {                                    // X = { perc: [buffer normal, buffer com a virada], mel, voz2, acorde, baixo }
      const b = n % 16, segunda = n >= 16, H = HARM[b], acordeEm = (s) => AC[H.length > 1 && s >= 8 ? H[1] : H[0]];
      if (X.perc) { const s = c.createBufferSource(); s.buffer = X.perc[b === 15 ? 1 : 0]; s.connect(X.saida); s.start(t0); }
      else percussao(c, X.saida, t0, b === 15);
      for (const s of [0, 8]) { const A = acordeEm(s); sanfona(c, X.baixo, s === 0 ? A.r : A.r + 7, t0 + s * SEMI, SEMI * 3, 0.15); }
      for (const s of [4, 12]) { const A = acordeEm(s); for (const m of A.n) sanfona(c, X.acorde, m, t0 + s * SEMI, SEMI * 1.3, 0.032); }
      if (segunda) for (const s of [6, 14]) { const A = acordeEm(s); for (const m of A.n) sanfona(c, X.acorde, m, t0 + s * SEMI, SEMI * 0.9, 0.02); }
      for (const [s, m, d] of MEL[b]) {                                 // a melodia (na segunda vez, com a segunda voz uma terça abaixo e, no B, uma oitava acima baixinho)
        const t = t0 + s * SEMI, dur = d * SEMI * 0.94;
        sanfona(c, X.mel, m, t, dur, 0.07);
        if (segunda) { sanfona(c, X.voz2, tercaAbaixo(m), t + 0.004, dur, 0.042); if (b >= 8) sanfona(c, X.mel, m + 12, t + 0.006, dur, 0.014); }
      }
    }
    const montarX = (c, perc) => { const d = c.destination; return { saida: d, perc, mel: barramento(c, d, 3200, 0.17), voz2: barramento(c, d, 2700, 0.17), acorde: barramento(c, d, 1800, 0.12), baixo: barramento(c, d, 700, 0.06) }; };
    async function gravarPerc(sr) {
      const out = [];
      for (const virada of [false, true]) {
        const c = new OfflineAudioContext(1, Math.ceil((COMP + 0.45) * sr), sr); percussao(c, c.destination, 0, virada);
        let b = null; try { b = await c.startRendering(); } catch (e) { b = null; } if (!b) return null; out.push(b);
      }
      return out;
    }
    async function preparar() {
      if (PR.buf || PR.gerando || typeof OfflineAudioContext === 'undefined') return;
      PR.gerando = true; PR.cancelado = false;
      try {
        const sr = PR.sr, L = Math.round(N_COMP * COMP * sr), cauda = Math.round(2.5 * sr);
        const perc = await gravarPerc(sr); if (PR.cancelado) return;
        const c = new OfflineAudioContext(1, L + cauda, sr), X = montarX(c, perc);
        for (let n = 0; n < N_COMP; n++) compasso(c, X, n * COMP, n);
        let b = null; try { b = await c.startRendering(); } catch (e) { console.warn('[Feira] gravar:', e); }
        if (!b || PR.cancelado) return;
        const d = b.getChannelData(0), out = new Float32Array(L);
        for (let i = 0; i < L; i++) out[i] = d[i] + (i + L < d.length ? d[i + L] : 0);   // o rabo das notas do fim volta para o começo: o laço emenda sem costura
        let s = 0, pico = 0; for (let i = 0; i < L; i++) { s += out[i] * out[i]; pico = Math.max(pico, Math.abs(out[i])); }
        const rms = Math.sqrt(s / L) || 1e-6, k = Math.min(0.095 / rms, 0.92 / (pico || 1));   // o volume medido e igualado (RMS ~ −20 dB: com o grave da zabumba, fica na altura da música da cidade), sem estourar
        for (let i = 0; i < L; i++) out[i] *= k;
        const A = audio(), ctx = A ? A.ctx : null;
        let buf = null;
        try { buf = ctx ? ctx.createBuffer(1, L, sr) : (typeof AudioBuffer !== 'undefined' ? new AudioBuffer({ length: L, sampleRate: sr, numberOfChannels: 1 }) : null); } catch (e) { buf = null; }
        if (!buf) return;
        if (buf.copyToChannel) buf.copyToChannel(out, 0); else buf.getChannelData(0).set(out);
        PR.buf = buf;
      } finally { PR.gerando = false; }
    }
    function ligar() {
      const A = audio(); if (!A || st.bus || !PR.buf) return;
      const c = A.ctx; if (c.state === 'suspended') try { c.resume(); } catch (e) { /* nada */ }
      st.bus = c.createGain(); st.bus.gain.value = 0; st.passa = c.createBiquadFilter(); st.passa.type = 'lowpass'; st.passa.frequency.value = 12000; st.passa.Q.value = 0.5;
      st.bus.connect(st.passa); let ult = st.passa;
      if (c.createStereoPanner) { st.pan = c.createStereoPanner(); ult.connect(st.pan); ult = st.pan; }
      ult.connect(A.musica || A.mestre);
      const f = c.createBufferSource(); f.buffer = PR.buf; f.loop = true; f.connect(st.bus);
      f.start(c.currentTime + 0.03, (performance.now() / 1000) % PR.buf.duration);   // o rádio não para: entrou de novo, pega a música onde ela estaria
      st.fonte = f; st.volUlt = st.corteUlt = -1; st.panUlt = 9;
    }
    function desligar(rapido) {
      if (!st.bus) return; const b = st.bus, cadeia = [st.bus, st.passa, st.pan], f = st.fonte; st.bus = st.passa = st.pan = st.fonte = null;
      try { const c = b.context, t = c.currentTime; b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0, t + (rapido ? 0.25 : 1.0)); if (f) f.stop(t + (rapido ? 0.3 : 1.05)); } catch (e) { /* nada */ }
      setTimeout(() => { for (const n of cadeia.concat([f])) if (n) try { n.disconnect(); } catch (e) { /* nada */ } }, rapido ? 500 : 1400);
    }
    return {
      preparar, get pronta() { return !!PR.buf; },
      liberar() { PR.cancelado = true; PR.buf = null; },
      comecar() { st.tocando = true; preparar(); }, parar(rapido) { st.tocando = false; desligar(rapido); },
      get tocando() { return st.tocando; }, get audivel() { return !!st.bus; },
      // todo quadro: o volume (0..1), o corte do passa-baixa e o lado (-1..1). Volume zero por um tempo desliga a fonte.
      mixar(v, corte, pan, dt) {
        if (!st.tocando || !PR.buf) v = 0;
        if (v > 0.002 && !st.bus) ligar();
        if (!st.bus) return;
        st.vol = v; st.tVol = v > 0.002 ? 0 : st.tVol + dt;
        if (st.tVol > 2.5) { desligar(false); return; }
        const c = st.bus.context, now = c.currentTime;
        if (Math.abs(v - st.volUlt) > 0.01) { st.bus.gain.setTargetAtTime(v * 0.8, now, 0.3); st.volUlt = v; }
        if (Math.abs(corte - st.corteUlt) > 60) { st.passa.frequency.setTargetAtTime(corte, now, 0.3); st.corteUlt = corte; }
        if (st.pan && Math.abs(pan - st.panUlt) > 0.03) { st.pan.pan.setTargetAtTime(pan, now, 0.2); st.panUlt = pan; }
      },
      _render(c, n) { const X = montarX(c, null); for (let k = 0; k < (n || 4); k++) compasso(c, X, 0.05 + k * COMP, k); },   // (para testes: OfflineAudioContext)
      get _buf() { return PR.buf; },
    };
  }

  // ================================================================== OS PRODUTOS (o ícone em pixel art 16 x 16, como os do Valdemar)
  //   tipo: fruta · comida · fritura · bebida · doce · flor | enche: quanto tira da fome do dia (vale 2) | saude: o quanto mexe no Saudável
  const PRODUTOS = {
    banana: { nome: 'Banana', preco: 3, enche: 0.5, saude: 1, tipo: 'fruta' },
    laranja: { nome: 'Laranja', preco: 3, enche: 0.5, saude: 1, tipo: 'fruta' },
    maca: { nome: 'Maçã', preco: 4, enche: 0.5, saude: 1, tipo: 'fruta' },
    mamao: { nome: 'Fatia de mamão', preco: 5, enche: 0.5, saude: 2, tipo: 'fruta' },
    saladaFrutas: { nome: 'Salada de frutas no copo', preco: 8, enche: 1, saude: 2, tipo: 'fruta' },
    margarida: { nome: 'Margarida', preco: 5, tipo: 'flor' }, girassol: { nome: 'Girassol', preco: 8, tipo: 'flor' }, rosa: { nome: 'Rosa', preco: 10, tipo: 'flor' }, buque: { nome: 'Buquê do campo', preco: 15, tipo: 'flor' },
    pastelQueijo: { nome: 'Pastel de queijo', preco: 10, enche: 1, saude: -2, tipo: 'fritura', acaba: H_QUEIJO_ACABA },
    pastelCarne: { nome: 'Pastel de carne', preco: 12, enche: 1, saude: -2, tipo: 'fritura' },
    pastelPalmito: { nome: 'Pastel de palmito', preco: 11, enche: 1, saude: -2, tipo: 'fritura' },
    caldo: { nome: 'Caldo de cana', preco: 8, enche: 0.5, saude: -1, tipo: 'doce' },
    caldoLimao: { nome: 'Caldo de cana com limão', preco: 9, enche: 0.5, saude: -1, tipo: 'doce' },
    milho: { nome: 'Milho verde cozido', preco: 6, enche: 1, saude: 1, tipo: 'comida' },
    pamonha: { nome: 'Pamonha', preco: 8, enche: 1, saude: 0, tipo: 'comida' },
    tapQueijo: { nome: 'Tapioca de queijo', preco: 10, enche: 1, saude: 1, tipo: 'comida' },
    tapCoco: { nome: 'Tapioca de coco', preco: 9, enche: 1, saude: 1, tipo: 'comida' },
    tapFrango: { nome: 'Tapioca de frango', preco: 12, enche: 1, saude: 2, tipo: 'comida' },
    aguaCoco: { nome: 'Água de coco', preco: 6, enche: 0, saude: 2, tipo: 'bebida' },
    sucoLaranja: { nome: 'Suco de laranja natural', preco: 7, enche: 0.5, saude: 2, tipo: 'bebida' },
  };
  function icone(id) {
    const N = 16, g = Array.from({ length: N }, () => Array(N).fill(null));
    const px = (x, y, c) => { if (x >= 0 && x < N && y >= 0 && y < N) g[y][x] = c; };
    const rc = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
    const disco = (cx, cy, r, c, c2) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d <= r) px(x, y, c2 && x + 0.5 - cx + y + 0.5 - cy < -r * 0.5 ? c2 : c); } };
    const caule = (x, y0, y1) => { for (let y = y0; y <= y1; y++) px(x, y, '#3f8a3a'); };
    const copo = (cor, cor2, canudo) => { for (let y = 5; y < 15; y++) { const e = y > 11 ? 1 : 0; rc(4 + e, y, 8 - e * 2, 1, y === 5 ? '#f4f4ec' : y < 7 ? cor2 : cor); } rc(3, 4, 10, 1, '#e8eef2'); if (canudo) { rc(9, 0, 1, 5, canudo); px(10, 0, canudo); } };
    const pastel = (rech) => { for (let y = 5; y < 13; y++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((y - 12.5) / 7.5, 2))) * 7); rc(8 - w, y, w * 2, 1, y < 7 ? '#f0c060' : '#e0a040'); } for (let x = 1; x < 15; x += 2) px(x, 12, '#b87a20'); rc(1, 13, 14, 1, '#c88a2c'); for (const [x, y] of [[5, 8], [9, 7], [11, 9], [7, 10]]) px(x, y, '#f8d880'); if (rech) { px(13, 11, rech); px(14, 11, rech); px(13, 10, rech); } };
    const tapioca = (rech, rech2) => { for (let y = 4; y < 13; y++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((y - 12.5) / 8.5, 2))) * 7); rc(8 - w, y, w * 2, 1, '#f6f2e6'); } rc(1, 12, 14, 1, rech); rc(2, 11, 12, 1, rech2 || rech); for (const [x, y] of [[5, 7], [9, 6], [11, 9], [4, 10]]) px(x, y, '#e2d8c0'); };
    if (id === 'banana') { for (let i = 0; i < 12; i++) { const x = 2 + i, y = Math.round(10 - Math.sin(i / 11 * Math.PI) * 6); rc(x, y, 1, 3, '#f2d040'); px(x, y, '#f8e070'); px(x, y + 3, '#c8a020'); } px(1, 9, '#5a4a20'); px(14, 9, '#5a4a20'); }
    else if (id === 'laranja' || id === 'maca') {
      const lar = id === 'laranja'; disco(8, 9, 5.6, lar ? '#f08a20' : '#d8302a', lar ? '#f8b050' : '#f05a4a');
      if (lar) for (const [x, y] of [[6, 7], [9, 10], [11, 7], [7, 12]]) px(x, y, '#e07a10'); rc(7, 2, 1, 2, '#6a4a2a'); rc(8, 2, 3, 1, '#4f9a3f'); rc(9, 1, 2, 1, '#4f9a3f');
    } else if (id === 'mamao') {                                       // a fatia deitada: a casca verde-amarela embaixo, a polpa laranja e as sementes pretas no meio
      for (let y = 4; y < 13; y++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((y - 4) / 8.6, 2))) * 7.4); if (w <= 0) continue; rc(8 - w, y, w * 2, 1, y > 10 ? '#9cc840' : '#f2903a'); if (y <= 10) { px(8 - w, y, '#f8b060'); px(7 + w, y, '#e07a28'); } }
      rc(2, 12, 12, 1, '#7aa830'); rc(4, 4, 8, 1, '#f8b060');
      for (let y = 5; y < 8; y++) rc(5, y, 6, 1, '#d86a20');
      for (const [x, y] of [[5, 5], [7, 5], [9, 5], [6, 6], [8, 6], [10, 6], [7, 7], [9, 7]]) px(x, y, '#1c1410');
    }
    else if (id === 'saladaFrutas') { copo('#f4f4ec', '#f4f4ec'); for (let y = 6; y < 12; y++) for (let x = 5; x < 11; x++) px(x, y, ['#d8302a', '#f2d040', '#6cae3e', '#f08a20', '#7a4fb0', '#f8f0c0'][(x * 3 + y * 5) % 6]); }
    else if (id === 'margarida') { caule(8, 9, 15); px(7, 12, '#4f9a3f'); px(6, 11, '#4f9a3f'); for (const [dx, dy] of [[0, -3], [2, -2], [3, 0], [2, 2], [0, 3], [-2, 2], [-3, 0], [-2, -2]]) { rc(7 + dx, 4 + dy, 2, 2, '#ffffff'); } rc(7, 4, 2, 2, '#f2c230'); }
    else if (id === 'girassol') { caule(8, 10, 15); rc(9, 12, 2, 1, '#4f9a3f'); for (let a = 0; a < 12; a++) { const x = Math.round(8 + Math.cos(a / 12 * Math.PI * 2) * 4.6), y = Math.round(5.5 + Math.sin(a / 12 * Math.PI * 2) * 4.6); rc(x - 1, y - 1, 2, 2, '#f8d020'); } disco(8, 5.5, 2.8, '#6a3a14', '#8a5a24'); }
    else if (id === 'rosa') { caule(8, 8, 15); rc(9, 11, 2, 1, '#4f9a3f'); rc(5, 11, 2, 1, '#4f9a3f'); disco(8, 5, 3.8, '#c8202a', '#e8404a'); px(8, 5, '#901018'); px(7, 4, '#901018'); px(9, 6, '#901018'); }
    else if (id === 'buque') { for (let y = 9; y < 16; y++) { const w = Math.max(1, 16 - y); rc(8 - Math.floor(w / 2), y, w, 1, y % 3 ? '#f4ead2' : '#e2d2a8'); } for (const [x, y, c] of [[4, 5, '#ffffff'], [8, 3, '#f2c230'], [11, 5, '#e8404a'], [6, 7, '#c86bf0'], [10, 8, '#ffffff'], [3, 8, '#f2903a'], [12, 2, '#f8d020']]) { rc(x, y, 2, 2, c); } rc(5, 7, 1, 3, '#3f8a3a'); rc(9, 5, 1, 4, '#3f8a3a'); }
    else if (id === 'pastelQueijo') pastel('#f8e8a0'); else if (id === 'pastelCarne') pastel('#7a3a1e'); else if (id === 'pastelPalmito') pastel('#e8e0b0');
    else if (id === 'caldo' || id === 'caldoLimao') { copo('#c8c860', '#f0f0c8'); if (id === 'caldoLimao') { disco(12, 4, 2.6, '#8cc83a', '#c8e870'); px(12, 4, '#f8f8d0'); } }
    else if (id === 'milho') { for (let y = 2; y < 15; y++) { const w = y < 4 || y > 12 ? 2 : 3; rc(8 - w, y, w * 2, 1, '#f2c230'); for (let x = 8 - w; x < 8 + w; x += 2) px(x + (y % 2), y, '#f8e070'); } for (let y = 6; y < 16; y++) { px(4 - (y > 12 ? 1 : 0), y, '#6cae3e'); px(11 + (y > 12 ? 1 : 0), y, '#6cae3e'); px(5, y + 1, '#4f9a3f'); } }
    else if (id === 'pamonha') { for (let y = 3; y < 14; y++) rc(4, y, 8, 1, y % 3 ? '#9cc860' : '#7aa848'); rc(3, 7, 10, 1, '#e8d8a0'); rc(3, 10, 10, 1, '#e8d8a0'); rc(6, 1, 4, 2, '#7aa848'); rc(7, 14, 2, 2, '#7aa848'); }
    else if (id === 'tapQueijo') tapioca('#f8e070', '#f2c230'); else if (id === 'tapCoco') tapioca('#ffffff', '#e8e2d2'); else if (id === 'tapFrango') tapioca('#d8a058', '#c88a40');
    else if (id === 'aguaCoco') { disco(8, 9, 6, '#4f9a3f', '#7ac85a'); disco(8, 9, 2.4, '#f4f4ec'); rc(9, 1, 1, 7, '#e8452f'); px(10, 1, '#e8452f'); px(11, 1, '#e8452f'); }
    else if (id === 'sucoLaranja') copo('#f2a030', '#f8c870', '#3fb7f0');
    const k = '#2a1206', out = g.map((r) => r.slice());
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!g[y][x]) { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < N && xx >= 0 && xx < N && g[yy][xx]) { out[y][x] = k; break; } } }
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const cx = cv.getContext('2d');
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (out[y][x]) { cx.fillStyle = out[y][x]; cx.fillRect(x, y, 1, 1); }
    cv.style.cssText = 'width:56px;height:56px;image-rendering:pixelated;display:block;margin:0 auto;';
    return cv;
  }

  // ================================================================== AS BARRACAS (posições a partir do centro da praça)
  //   dx, dz: o centro da barraca em relação ao centro da praça · f: para onde a frente olha (+1 = sul, −1 = norte)
  //   lona: as duas cores da lona listrada · casa: o feirante mora na cidade (sai de casa) ou vem de fora (pela ponta)
  const BANCAS = [
    { id: 'frutas', titulo: 'Frutas', placa: 'FRUTAS DA NEIDE', vend: 'Dona Neide', fem: true, voz: 1, seed: 8811, roupa: ['#2f7ad8', '#3a3a44', '#f4f4ec', '#f2f2ee'], lona: ['#2f6fc8', '#f4f4ec'], dx: 3.7, f: 1, casa: true,
      prods: ['banana', 'laranja', 'maca', 'mamao', 'saladaFrutas'], ola: 'Bom dia, freguês! Olha a fruta fresquinha, chegou hoje!', olaF: 'Bom dia, freguesa! Olha a fruta fresquinha, chegou hoje!' },
    { id: 'flores', titulo: 'Flores da Dona Zefa', placa: 'FLORES DA ZEFA', vend: 'Dona Zefa', fem: true, voz: 0, seed: 8843, roupa: ['#d95fa0', '#4a3a5a', '#f4f4ec', '#f2f2ee'], lona: ['#e070a8', '#f8f0f4'], dx: 7.7, f: 1, casa: true,
      prods: ['margarida', 'girassol', 'rosa', 'buque'], ola: 'Uma florzinha pra alegrar a casa, meu filho? A Lúcia do café leva uma margarida todo domingo.', olaF: 'Uma florzinha pra alegrar a casa, minha filha? A Lúcia do café leva uma margarida todo domingo.', fim: 'Leva que essa dura a semana inteira!' },
    { id: 'pastel', titulo: 'Pastel', placa: 'PASTEL DO TIÃO', vend: 'Seu Tião', fem: false, voz: 2, seed: 8877, roupa: ['#f4f4ec', '#2a2a30', '#c8352b', '#f2f2ee'], lona: ['#f2c230', '#d8302a'], dx: 11.7, f: 1, casa: false, radio: true,
      prods: ['pastelQueijo', 'pastelCarne', 'pastelPalmito'], ola: 'Olha o pastel quentinho! Saindo agora da panela!' },
    { id: 'caldo', titulo: 'Caldo de cana', placa: 'CALDO DE CANA', vend: 'Seu Bira', fem: false, voz: 3, seed: 8901, roupa: ['#4f9a3f', '#5a4a3a', '#f4f4ec', '#f2f2ee'], lona: ['#3f9a4a', '#f2d040'], dx: 15.7, f: 1, casa: false,
      prods: ['caldo', 'caldoLimao'], ola: 'Caldo de cana geladinho, moído na hora!' },
    { id: 'milho', titulo: 'Milho e pamonha', placa: 'MILHO E PAMONHA', vend: 'Seu Juca', fem: false, voz: 2, seed: 8933, roupa: ['#c8883a', '#3a4a5a', '#f4f4ec', '#f2f2ee'], lona: ['#f08a20', '#f8f0e0'], dx: 4.2, f: -1, casa: true,
      prods: ['milho', 'pamonha'], ola: 'Milho verde fresquinho e pamonha feita hoje cedo!' },
    { id: 'tapioca', titulo: 'Tapioca', placa: 'TAPIOCA DA SOCORRO', vend: 'Dona Socorro', fem: true, voz: 1, seed: 8967, roupa: ['#c8352b', '#2a2a30', '#f4f4ec', '#f2f2ee'], lona: ['#c8302a', '#f8f0e8'], dx: 13.2, f: -1, casa: false,
      prods: ['tapQueijo', 'tapCoco', 'tapFrango'], ola: 'Tapioca feita na hora! Vai querer de quê?' },
    { id: 'coco', titulo: 'Água de coco', placa: 'ÁGUA DE COCO', vend: 'Seu Raimundo', fem: false, voz: 3, seed: 8999, roupa: ['#3fb7b0', '#3a3a44', '#f4f4ec', '#f2f2ee'], lona: ['#2aa8a0', '#f4fbf8'], dx: 17.2, f: -1, casa: false,
      prods: ['aguaCoco', 'sucoLaranja'], ola: 'Água de coco geladinha! Saúde pura pra quem joga bola!' },
  ];
  const DZ_FUNDO = -9.7, DZ_FRENTE = -4.8, DZ_CORREDOR = -7.25;          // as duas fileiras e o meio do corredor (em relação ao centro da praça)
  const W_B = 3.0;                                                       // a largura da barraca

  // ================================================================== o módulo (um por cidade aberta)
  function criar(api) {
    const S = () => api.S();
    const P = { ev: null, mus: criarMusica(), absAnt: null, primeiro: true, estavaDentro: false, jazzPausado: false, bancas: null, comprando: false, tex: [] };
    const tAbs = () => { const d = S().dados; return ((d.dia || 1) - 1) * 24 + d.hora; };
    const gc = () => S().grupoCidade || S().grupo;
    const distJog = (x, z) => { const J = S().jog; return Math.hypot(J.x - x, J.z - z); };
    const fem = () => { try { return !!(api.nomeJogFem && api.nomeJogFem()); } catch (e) { return false; } };
    const C0 = () => api.PRACA_C;
    // os pontos da feira (no mundo)
    function geo(B) {
      const C = C0(), x = C.x + B.dx, z = C.z + (B.f > 0 ? DZ_FUNDO : DZ_FRENTE), f = B.f;
      const zc = C.z + DZ_CORREDOR;
      return { x, z, f, zc, frente: { x, z: z + f * 1.7 }, vend: { x: x + 0.1 * f, z: z - f * 0.35 }, atras: { x, z: z - f * 1.45 },
        spots: [{ x: x - 0.75, z: z + f * 1.7 }, { x: x + 0.75, z: z + f * 1.7 }], yawVend: yawPara(0, f), yawCli: yawPara(0, -f) };
    }
    function entradas() {                                                 // por onde se entra no corredor (o ponto na calçada da praça e o de dentro)
      const C = C0(), zc = C.z + DZ_CORREDOR;
      return [{ E: { x: C.x + 10.4, z: C.z - 1.6 }, I: { x: C.x + 10.4, z: zc } },   // o sul (do caminho do meio, pelo vão entre as barracas da frente)
        { E: { x: C.x + 0.9, z: zc }, I: { x: C.x + 2.2, z: zc } },                   // o oeste (do caminho que vai para a igreja)
        { E: { x: C.x + 20.0, z: zc }, I: { x: C.x + 18.9, z: zc } }];                // o leste (da borda da praça)
    }
    const centro = () => { const C = C0(); return { x: C.x + 9.7, z: C.z + DZ_CORREDOR }; };
    const radioPos = () => { const B = BANCAS.find((b) => b.radio), g = geo(B); return { x: g.x, z: g.z }; };

    // ---------------------------------------------------------------- a geometria de uma barraca (no referencial dela: a frente é +z)
    function prisma(G, r, h, n, cor, tampa, c, eixo) {
      const Pt = (u, v, w) => (eixo === 'x' ? [c[0] + w, c[1] + u, c[2] + v] : [c[0] + u, c[1] + w, c[2] + v]);
      const D = (u, v, w) => (eixo === 'x' ? [w, u, v] : [u, w, v]);
      for (let i = 0; i < n; i++) {
        const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, u0 = Math.cos(a0) * r, v0 = Math.sin(a0) * r, u1 = Math.cos(a1) * r, v1 = Math.sin(a1) * r;
        G.quad(Pt(u0, v0, 0), Pt(u1, v1, 0), Pt(u1, v1, h), Pt(u0, v0, h), cor, D((u0 + u1) / 2, (v0 + v1) / 2, 0));
        if (tampa) { G.tri(Pt(0, 0, h), Pt(u0, v0, h), Pt(u1, v1, h), tampa, D(0, 0, 1)); G.tri(Pt(0, 0, 0), Pt(u1, v1, 0), Pt(u0, v0, 0), tampa, D(0, 0, -1)); }
      }
    }
    function montarBase(G, B) {
      const [cA, cB] = B.lona, metal = '#8a9098', mad = '#b8875a', madT = '#cfa070', W = W_B;
      for (const sx of [-1, 1]) { G.box(0.06, 2.35, 0.06, metal, sx * 1.47, 0, 0.85); G.box(0.06, 2.02, 0.06, metal, sx * 1.47, 0, -0.75); G.box(0.05, 0.05, 1.6, metal, sx * 1.47, 1.98, 0.05); }
      G.box(W - 0.06, 0.05, 0.05, metal, 0, 2.3, 0.85); G.box(W - 0.06, 0.05, 0.05, metal, 0, 1.97, -0.75);
      // a lona do teto (listrada, inclinada para trás) e a franja da frente
      const n = 6, x0 = -W / 2 - 0.1, x1 = W / 2 + 0.1, yF = 2.36, yT = 2.03, zF = 1.15, zT = -0.88;
      for (let i = 0; i < n; i++) {
        const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n), cor = i % 2 ? cB : cA;
        G.quad([a, yF, zF], [b, yF, zF], [b, yT, zT], [a, yT, zT], cor, [0, 1, 0.15]);
        G.quad([a, yF - 0.012, zF], [a, yT - 0.012, zT], [b, yT - 0.012, zT], [b, yF - 0.012, zF], escurece(cor, 0.72), [0, -1, 0]);
        G.quad([a, yF, zF], [b, yF, zF], [b, yF - 0.24, zF], [a, yF - 0.24, zF], cor, [0, 0, 1]);
        G.quad([a, yF, zF - 0.01], [a, yF - 0.24, zF - 0.01], [b, yF - 0.24, zF - 0.01], [b, yF, zF - 0.01], escurece(cor, 0.7), [0, 0, -1]);
        for (let k = 0; k < 2; k++) { const m = lerp(a, b, (k + 0.5) / 2); G.tri([m - (b - a) / 4, yF - 0.24, zF], [m + (b - a) / 4, yF - 0.24, zF], [m, yF - 0.33, zF], cor, [0, 0, 1]); }   // a franja recortada
      }
      // a bancada: o tampo de tábua em cima de dois cavaletes e o pano da frente
      G.box(W - 0.1, 0.05, 0.72, mad, 0, 0.86, 0.4, madT);
      for (const sx of [-1.1, 1.1]) for (const sz of [0.1, 0.7]) G.box(0.05, 0.86, 0.05, '#7a5a3a', sx, 0, sz);
      for (const sx of [-1.1, 1.1]) G.box(0.05, 0.05, 0.62, '#7a5a3a', sx, 0.42, 0.4);
      G.quad([-W / 2 + 0.06, 0.2, 0.77], [W / 2 - 0.06, 0.2, 0.77], [W / 2 - 0.06, 0.86, 0.77], [-W / 2 + 0.06, 0.86, 0.77], cA, [0, 0, 1]);
      for (let i = 0; i < 5; i++) G.quad([-W / 2 + 0.06 + i * 0.58, 0.2, 0.775], [-W / 2 + 0.06 + i * 0.58 + 0.2, 0.2, 0.775], [-W / 2 + 0.06 + i * 0.58 + 0.2, 0.86, 0.775], [-W / 2 + 0.06 + i * 0.58, 0.86, 0.775], cB, [0, 0, 1]);
      // os caixotes vazios no fundo e o banquinho do feirante
      for (const sx of [-1.15, 1.15]) { G.box(0.5, 0.3, 0.38, '#a8784a', sx, 0, -0.5); G.box(0.5, 0.3, 0.38, '#b8885a', sx, 0.3, -0.5); for (const y of [0.12, 0.42]) G.box(0.52, 0.03, 0.4, '#8a5a32', sx, y, -0.5); }
      G.box(0.32, 0.04, 0.32, '#c8352b', -0.6, 0.46, -0.45); for (const [a, b] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) G.box(0.03, 0.46, 0.03, '#c8352b', -0.6 + a, 0, -0.45 + b);
    }
    // FECHADA: a lona baixada na frente (do teto até a bancada) e a bancada coberta com o plástico
    function montarCortina(G, B) {
      const cor = escurece(B.lona[0], 0.78), W = W_B;
      for (let i = 0; i < 6; i++) { const a = lerp(-W / 2, W / 2, i / 6), b = lerp(-W / 2, W / 2, (i + 1) / 6), c = i % 2 ? escurece(B.lona[1], 0.8) : cor;
        G.quad([a, 0.95, 0.88], [b, 0.95, 0.88], [b, 2.3, 0.88], [a, 2.3, 0.88], c, [0, 0, 1]); G.quad([a, 0.95, 0.875], [a, 2.3, 0.875], [b, 2.3, 0.875], [b, 0.95, 0.875], escurece(c, 0.7), [0, 0, -1]); }
      for (const x of [-0.9, 0, 0.9]) G.box(0.04, 0.05, 0.04, '#e8e2d0', x, 1.55, 0.9);                   // os nós da corda
    }
    function montarCapa(G) {                                               // o plástico cobrindo a bancada vazia
      const plast = '#5a7a9a', W = W_B;
      G.box(W - 0.04, 0.05, 0.8, plast, 0, 0.91, 0.4); G.quad([-W / 2 + 0.02, 0.45, 0.81], [W / 2 - 0.02, 0.45, 0.81], [W / 2 - 0.02, 0.95, 0.81], [-W / 2 + 0.02, 0.95, 0.81], plast, [0, 0, 1]);
      for (const sx of [-1, 1]) G.quad([sx * (W / 2 - 0.01), 0.5, 0.0], [sx * (W / 2 - 0.01), 0.5, 0.8], [sx * (W / 2 - 0.01), 0.95, 0.8], [sx * (W / 2 - 0.01), 0.95, 0.0], plast, [sx, 0, 0]);
    }
    function montarRolo(G, B) { G.box(W_B, 0.13, 0.13, escurece(B.lona[0], 0.8), 0, 2.15, 1.02); G.box(W_B, 0.04, 0.14, escurece(B.lona[1], 0.85), 0, 2.2, 1.02); }   // a lona enrolada lá em cima
    // ABERTA: a lona enrolada lá em cima, os produtos na bancada (e embaixo dela), as plaquinhas de preço
    function montarAberta(G, B) {
      const y = 0.91;
      const placa = (x, z) => { G.box(0.012, 0.16, 0.012, '#7a5a3a', x, y, z); G.box(0.14, 0.09, 0.012, '#f4f4ec', x, y + 0.14, z + 0.01); G.box(0.08, 0.02, 0.013, '#c8352b', x, y + 0.18, z + 0.012); };
      const monte = (x, z, w, d, cores, tam, alt) => { let k = 0; for (let j = 0; j < Math.round(d / tam); j++) for (let i = 0; i < Math.round(w / tam); i++) { const h = alt * (1 - Math.abs(i / Math.max(1, Math.round(w / tam) - 1) - 0.5) * 0.8); G.box(tam * 0.92, tam * 0.85, tam * 0.92, cores[(k++ * 7 + j) % cores.length], x - w / 2 + (i + 0.5) * tam, y + 0.06 + h * 0.4, z - d / 2 + (j + 0.5) * tam); } };
      const caixote = (x, z, w, d) => { G.box(w, 0.1, d, '#a8784a', x, y, z); G.box(w + 0.02, 0.02, d + 0.02, '#8a5a32', x, y + 0.08, z); };
      if (B.id === 'frutas') {
        caixote(-1.05, 0.42, 0.62, 0.55); monte(-1.05, 0.42, 0.5, 0.45, ['#f2d040', '#e8c030', '#f8e070'], 0.1, 0.12);   // bananas
        caixote(-0.35, 0.42, 0.62, 0.55); monte(-0.35, 0.42, 0.5, 0.45, ['#f08a20', '#f8a040', '#e07a10'], 0.11, 0.14); // laranjas
        caixote(0.35, 0.42, 0.62, 0.55); monte(0.35, 0.42, 0.5, 0.45, ['#d8302a', '#f05a4a', '#b82020'], 0.11, 0.14);    // maçãs
        caixote(1.05, 0.42, 0.62, 0.55); for (let i = 0; i < 3; i++) { G.box(0.15, 0.13, 0.3, '#f2903a', 0.88 + i * 0.17, y + 0.08, 0.42, '#8cc040'); }   // mamões
        for (const x of [-1.05, -0.35, 0.35, 1.05]) placa(x, 0.7);
        for (const x of [-0.9, 0.9]) { G.box(0.42, 0.32, 0.3, '#2f7a2a', x, 0, 0.45, '#3f9a3a'); for (let k = 0; k < 4; k++) G.box(0.43, 0.32, 0.03, '#5aaa48', x, 0, 0.32 + k * 0.08); }   // melancias embaixo
      } else if (B.id === 'flores') {
        G.box(2.7, 0.25, 0.32, '#7a5a3a', 0, y, 0.25);                                                     // o degrau de trás
        const balde = (x, z, yb, cores, alto) => {
          G.box(0.22, 0.24, 0.22, '#5a8aa0', x, yb, z, '#3a5a6a');
          for (let k = 0; k < 7; k++) { const dx = (k % 3 - 1) * 0.07, dz = (Math.floor(k / 3) - 1) * 0.06, h = (alto || 0.32) + (k % 2) * 0.06; G.box(0.014, h, 0.014, '#3f8a3a', x + dx, yb + 0.2, z + dz); G.box(0.075, 0.06, 0.075, cores[k % cores.length], x + dx, yb + 0.2 + h, z + dz); }
        };
        balde(-1.0, 0.25, y + 0.25, ['#ffffff', '#ffffff', '#f2c230'], 0.3); balde(-0.33, 0.25, y + 0.25, ['#f8d020', '#e8b010'], 0.42); balde(0.33, 0.25, y + 0.25, ['#c8202a', '#e8404a'], 0.36); balde(1.0, 0.25, y + 0.25, ['#c86bf0', '#ffffff', '#f2903a', '#f8d020'], 0.34);
        balde(-0.7, 0.6, y, ['#ffffff', '#f2c230'], 0.28); balde(0, 0.6, y, ['#f2903a', '#ffd0e0'], 0.3); balde(0.7, 0.6, y, ['#e8404a', '#ffffff'], 0.3);
        for (const x of [-1.0, -0.33, 0.33, 1.0]) placa(x, 0.74);
        for (const x of [-1.1, 1.1]) balde(x, 0.5, 0, ['#ffffff', '#f8d020', '#e8404a'], 0.5);           // baldes no chão
      } else if (B.id === 'pastel') {
        G.box(1.05, 0.04, 0.5, '#c9ced4', -0.55, y, 0.42); for (const [a, b] of [[-1.05, 0.18], [-0.05, 0.18], [-1.05, 0.66], [-0.05, 0.66]]) G.box(0.025, 0.36, 0.025, '#c9ced4', a, y, b);   // a vitrine
        G.box(1.05, 0.02, 0.5, '#bfe2f0', -0.55, y + 0.36, 0.42);
        for (let k = 0; k < 9; k++) G.box(0.2, 0.04, 0.12, k % 3 ? '#e8a840' : '#f0c060', -0.92 + (k % 3) * 0.25, y + 0.05 + Math.floor(k / 3) * 0.045, 0.3 + (k % 2) * 0.16);   // os pastéis
        G.box(0.5, 0.24, 0.4, '#2a2a2e', 0.65, y, 0.4); G.box(0.42, 0.02, 0.32, '#c8882a', 0.65, y + 0.22, 0.4); G.box(0.06, 0.04, 0.5, '#3a3a3e', 0.65, y + 0.24, 0.15);   // o tacho de óleo
        G.box(0.28, 0.5, 0.28, '#2a58a8', 1.1, 0, 0.42, '#c8352b');                                       // o botijão embaixo
        G.box(0.2, 0.12, 0.14, '#f4f4ec', 1.2, y, 0.62);                                                  // os guardanapos
        G.box(0.22, 0.13, 0.08, '#3a2a22', 1.15, y, 0.18); G.box(0.12, 0.07, 0.01, '#8a8f96', 1.12, y + 0.03, 0.225); G.box(0.01, 0.28, 0.01, '#c9ced4', 1.24, y + 0.13, 0.17);   // o radinho
        placa(-0.55, 0.72);
      } else if (B.id === 'caldo') {
        G.box(0.55, 0.42, 0.42, '#c8302a', -0.7, y, 0.4); G.box(0.57, 0.04, 0.44, '#8a1a18', -0.7, y + 0.42, 0.4);   // a moenda
        for (const dx of [-0.08, 0.08]) G.box(0.07, 0.22, 0.07, '#c9ced4', -0.7 + dx, y + 0.46, 0.4);
        prisma(G, 0.3, 0.05, 12, '#3a3a3e', '#8a8f96', [-1.0, y + 0.3, 0.4], 'x'); G.box(0.03, 0.03, 0.3, '#c9ced4', -1.06, y + 0.3, 0.55);
        for (let k = 0; k < 7; k++) { const x = 1.25 + (k % 3) * 0.05 - 0.05, z = -0.62 + Math.floor(k / 3) * 0.05; G.box(0.04, 1.65, 0.04, k % 2 ? '#b8b048' : '#9a9a3a', x, 0, z); for (let j = 1; j < 5; j++) G.box(0.05, 0.02, 0.05, '#6a6a28', x, j * 0.33, z); }   // as canas em pé no canto
        G.box(0.22, 0.32, 0.16, '#e8f2f6', 0.2, y, 0.4); G.box(0.18, 0.24, 0.12, '#c8c860', 0.2, y + 0.03, 0.4);   // a jarra
        for (let k = 0; k < 5; k++) G.box(0.08, 0.1, 0.08, '#f4f4ec', 0.55 + k * 0.1, y, 0.55);               // os copos
        G.box(0.5, 0.32, 0.36, '#f4f4ec', 0.6, 0, 0.42, '#3fb7f0');                                       // o isopor com gelo
        placa(0.2, 0.7);
      } else if (B.id === 'milho') {
        G.box(0.5, 0.38, 0.46, '#c9ced4', -0.8, y, 0.4, '#a8aeb4'); G.box(0.52, 0.04, 0.48, '#8a9098', -0.8, y + 0.38, 0.4); G.box(0.1, 0.05, 0.05, '#3a3a3e', -0.8, y + 0.42, 0.4);   // a panela do milho
        G.box(0.5, 0.32, 0.4, '#3a3a3e', -0.8, 0, 0.42);                                                  // o fogareiro embaixo
        caixote(0.05, 0.42, 0.62, 0.55); for (let k = 0; k < 8; k++) G.box(0.09, 0.08, 0.36, k % 2 ? '#f2c230' : '#6cae3e', -0.18 + (k % 4) * 0.15, y + 0.08 + Math.floor(k / 4) * 0.07, 0.42);   // espigas
        caixote(0.85, 0.42, 0.62, 0.55); for (let k = 0; k < 8; k++) G.box(0.17, 0.06, 0.1, k % 3 ? '#9cc860' : '#7aa848', 0.66 + (k % 3) * 0.19, y + 0.08 + Math.floor(k / 3) * 0.06, 0.32 + (k % 2) * 0.2);   // pamonhas
        for (const x of [0.05, 0.85]) placa(x, 0.72);
        caixote(0.95, -0.05, 0.5, 0.4); G.box(0.5, 0.1, 0.4, '#a8784a', 0.95, 0, -0.05);                // um caixote de verdura atrás
      } else if (B.id === 'tapioca') {
        G.box(0.5, 0.18, 0.4, '#3a3a3e', 0.55, y, 0.42); G.box(0.62, 0.03, 0.46, '#1c1c1f', 0.55, y + 0.18, 0.42);   // a chapa
        G.box(0.36, 0.01, 0.36, '#f6f2e6', 0.5, y + 0.21, 0.42);                                          // uma tapioca na chapa
        for (const [x, c] of [[-1.1, '#f6f2e6'], [-0.78, '#ffffff'], [-0.46, '#f8e070'], [-0.14, '#d8a058']]) { G.box(0.26, 0.1, 0.26, '#f4f4ec', x, y, 0.32); G.box(0.22, 0.02, 0.22, c, x, y + 0.09, 0.32); }   // as tigelas: goma, coco, queijo, frango
        for (let k = 0; k < 3; k++) G.box(0.3, 0.035, 0.15, '#f6f2e6', -0.6, y + 0.01 + k * 0.04, 0.62);  // tapiocas dobradas
        G.box(0.3, 0.42, 0.3, '#c8352b', 1.15, 0, 0.42, '#2a2a2e');                                       // o botijão
        placa(-0.6, 0.75);
      } else if (B.id === 'coco') {
        for (let k = 0; k < 3; k++) { G.box(0.22, 0.22, 0.22, '#4f9a3f', -0.95 + k * 0.28, y, 0.42, '#7ac85a'); G.box(0.01, 0.2, 0.01, '#e8452f', -0.92 + k * 0.28, y + 0.22, 0.42); }   // cocos com canudinho
        for (const x of [0.3, 0.55]) { G.box(0.18, 0.34, 0.18, '#e8f2f6', x, y, 0.42); G.box(0.15, 0.26, 0.15, '#f2a030', x, y + 0.02, 0.42); }   // as jarras de suco
        for (let k = 0; k < 4; k++) G.box(0.08, 0.1, 0.08, '#f4f4ec', 0.85 + k * 0.1, y, 0.6);
        G.box(0.62, 0.38, 0.4, '#f4f4ec', -0.75, 0, 0.42, '#3fb7f0');                                     // o isopor
        for (let k = 0; k < 10; k++) { const i = k % 4, j = Math.floor(k / 4); G.box(0.22, 0.22, 0.22, k % 2 ? '#4f9a3f' : '#5aaa48', 0.55 + i * 0.22 - j * 0.0, j * 0.21, 0.35 + (j % 2) * 0.1, '#7ac85a'); }   // a pilha de cocos embaixo
        placa(-0.67, 0.72);
      }
    }
    function texPlaca(B) {
      const t = api.texLetreiro(B.placa, escurece(B.lona[0], 0.62), '#fff6e0', 1.7, 0.3); P.tex.push(t); return t;
    }
    function montarBancas() {
      if (P.bancas) return P.bancas;
      const g0 = gc(); P.bancas = [];
      const matL = api.guardar(new THREE.MeshBasicMaterial({ vertexColors: true }));
      for (const B of BANCAS) {
        const p = geo(B), y0 = api.altura(p.x, p.z), G = new api.Geo(), Gc = new api.Geo(), Gk = new api.Geo(), Gr = new api.Geo(), Ga = new api.Geo(), Gl = new api.Geo();
        montarBase(G, B); montarCortina(Gc, B); montarCapa(Gk); montarRolo(Gr, B); montarAberta(Ga, B);
        Gl.box(0.14, 0.14, 0.14, '#fff2c0', 0, 1.86, 0.2); Gl.box(0.07, 0.06, 0.07, '#ffe6a0', 0, 1.8, 0.2); Gl.box(0.015, 0.1, 0.015, '#2a2a2e', 0, 2.0, 0.2);   // a lâmpada pendurada
        const g = new THREE.Group(); g.position.set(p.x, y0, p.z); g.rotation.y = B.f > 0 ? 0 : Math.PI;
        const base = G.malha(api.MAT), cort = Gc.malha(api.MAT), capa = Gk.malha(api.MAT), rolo = Gr.malha(api.MAT), abe = Ga.malha(api.MAT), luz = Gl.malha(matL);
        for (const o of [base, cort, capa, rolo, abe, luz]) api.guardar(o.geometry);
        const placa = new THREE.Mesh(api.guardar(new THREE.PlaneGeometry(1.7, 0.3)), api.guardar(new THREE.MeshLambertMaterial({ map: texPlaca(B) })));
        placa.position.set(0, 2.22, 1.165); g.add(base, cort, capa, rolo, abe, luz, placa);
        g.visible = false; g0.add(g);
        const f = B.f, col = { x0: p.x - W_B / 2, x1: p.x + W_B / 2, z0: Math.min(p.z, p.z + f * 0.82), z1: Math.max(p.z, p.z + f * 0.82) };
        const zr = [p.z - f * 0.9, p.z + f * 1.18], ocl = { x0: p.x - 1.65, x1: p.x + 1.65, y0: 1.15, y1: 2.45, z0: Math.min(...zr), z1: Math.max(...zr) };
        const K = { B, p, g, base, cort, capa, rolo, abe, luz, col, ocl, aberta: false, estado: -1, colRef: null, oclRef: null, oclObj: null };
        estadoBanca(K, 0); P.bancas.push(K);
      }
      return P.bancas;
    }
    function mostrarBancas(ev, sim) {
      const L = montarBancas(); if (ev.vis === sim) return; ev.vis = sim;
      for (const K of L) {
        K.g.visible = sim;
        if (sim) {
          K.colRef = ev.colFora; if (K.colRef && !K.colRef.includes(K.col)) K.colRef.push(K.col);
          K.oclRef = ev.oclFora; if (K.oclRef) { K.oclObj = { b: K.ocl, mesh: K.base, mats: [], a: 1, fade: false, matF: null, pre: null }; K.oclRef.push(K.oclObj); }
        } else {
          if (K.colRef) { const i = K.colRef.indexOf(K.col); if (i >= 0) K.colRef.splice(i, 1); }
          if (K.oclRef && K.oclObj) { const i = K.oclRef.indexOf(K.oclObj); if (i >= 0) K.oclRef.splice(i, 1); if (K.oclObj.fade) { K.base.material = api.MAT; K.base.renderOrder = 0; if (K.oclObj.pre) K.oclObj.pre.visible = false; } K.oclObj = null; }
          estadoBanca(K, 0);
        }
      }
    }
    // o estado visual: 0 = fechada (a lona baixada e a bancada coberta) · 1 = a lona já subiu (a bancada ainda coberta) · 2 = aberta
    function estadoBanca(K, e) {
      if (K.estado === e) return; K.estado = e; K.aberta = e === 2;
      K.cort.visible = e === 0; K.rolo.visible = e >= 1; K.capa.visible = e < 2; K.abe.visible = K.luz.visible = e === 2;
    }
    const estadoPorProgresso = (K, u) => estadoBanca(K, u >= 0.75 ? 2 : u >= 0.35 ? 1 : 0);

    const _v = new THREE.Vector3();
    function naCamera(x, y, z, raio) {
      if (typeof camera === 'undefined') return true;
      if (distJog(x, z) > 55) return false;
      _v.set(x + (api.OX || 0), y, z).project(camera); const m = 1 + raio * 0.08;
      return _v.z < 1 && Math.abs(_v.x) < m && Math.abs(_v.y) < m;
    }

    // ---------------------------------------------------------------- o dia da feira
    function diaDaFeira() {
      const s = S(), d = s.dados, dia = d.dia || 1, ds = api.diaSemana();
      if (ds === DOMINGO) return dia;
      if (ds === 0 && d.hora < H_LIMPA) return dia - 1;                   // segunda de madrugada: as barracas fechadas ainda podem estar lá (somem fora da câmera)
      return 0;
    }
    function casasPerto() {
      const c0 = centro(); return (S().casas || []).filter((c) => !c.especial && !c.marca && Math.hypot(c.x - c0.x, c.z - c0.z) > 16 && Math.hypot(c.x - c0.x, c.z - c0.z) < 95);
    }
    function novoEvento(D) {
      const s = S(), base = (D - 1) * 24;
      const ev = { D, base, vis: false, colFora: s.col, oclFora: s.oclusores, vend: [], fregueses: [], saudou: {}, spots: [] };
      montarBancas();
      const casas = casasPerto().sort(() => Math.random() - 0.5);
      ev.vend = BANCAS.map((B, i) => ({ B, K: P.bancas[i], g: geo(B), A: null, estado: 'plano', casa: B.casa && casas.length ? casas.pop() : null, atraso: rnd(0.03, 0.12), tFecha: base + H_FECHA + rnd(0, 0.04), tV: null, tArr: null, tGua: null }));
      for (const V of ev.vend) for (let k = 0; k < 2; k++) ev.spots.push({ V, k, x: V.g.spots[k].x, z: V.g.spots[k].z, dono: null });
      planejarFregueses(ev, casas.length ? casas : casasPerto());
      if (!P.mus.pronta) P.mus.preparar();                                // grava a música (fora do tempo real) já no começo do dia
      return ev;
    }
    function acabarEvento() {
      const ev = P.ev; if (!ev) return;
      for (const V of ev.vend) if (V.A) descartar(V.A);
      for (const F of ev.fregueses) if (F.A) descartar(F.A);
      tirarFalas(ev);
      P.ev = null;
    }
    function descartar(A) { const s = S(); if (s && (s.npcs.includes(A) || (s.fora && s.fora.npcs && s.fora.npcs.includes(A)))) api.descartarPessoa(A); }

    // ---------------------------------------------------------------- os caminhos (pela rede de calçadas até a beira da praça; dali, pelo gramado)
    function horasDeViagem(pts, x0, z0, vel) {
      if (!pts || !pts.length) return 0;
      let L = Math.hypot(pts[0].x - x0, pts[0].z - z0); for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
      return L / vel * (api.H_POR_S || 0.02) * 1.25;
    }
    const rede = (x0, z0, x1, z1) => { let r = null; try { r = api.rotaGente(x0, z0, x1, z1); } catch (e) { r = null; } return (r || []).map((p) => ({ x: p.x, z: p.z })); };
    function origemDe(casa, alvo) {                                       // a porta de casa (um passo para fora) ou a ponta da cidade
      if (casa) { const dx = casa.sx - casa.x, dz = casa.sz - casa.z, d = Math.hypot(dx, dz) || 1; return { x: casa.x + dx / d * 0.35, z: casa.z + dz / d * 0.35, sx: casa.sx, sz: casa.sz, casa }; }
      let E = null; try { E = api.pontaPara(alvo.x, alvo.z); } catch (e) { E = null; } return E ? { x: E.x, z: E.z, sx: E.x, sz: E.z } : null;
    }
    function rotaVendedor(V, o) {                                         // de casa (ou da ponta) até o lugar atrás da bancada
      const g = V.g, C = C0();
      if (g.f > 0) {                                                      // a fileira de trás: pelo corredor atrás das barracas (entra pelo oeste ou pelo leste)
        const zb = g.z - 1.45, oeste = g.x < C.x + 9.7, E = oeste ? { x: C.x + 0.9, z: zb } : { x: C.x + 20.0, z: zb };
        return [{ x: o.sx, z: o.sz }].concat(rede(o.sx, o.sz, E.x, E.z), [E, { x: g.x, z: zb }, { x: g.vend.x, z: g.vend.z }]);
      }
      const E = { x: g.x, z: C.z - 1.6 };                                 // a fileira da frente: do caminho do meio da praça, direto para trás da bancada
      return [{ x: o.sx, z: o.sz }].concat(rede(o.sx, o.sz, E.x, E.z), [E, { x: g.vend.x, z: g.vend.z }]);
    }
    function rotaVendedorVolta(V, dest) {
      const ida = rotaVendedor(V, dest).reverse(); ida.shift();
      if (dest.casa) ida.push({ x: dest.x, z: dest.z });
      return ida;
    }
    function melhorEntrada(o, alvo) {
      let best = null, bd = 1e9; for (const e of entradas()) { const d = Math.hypot(e.E.x - o.x, e.E.z - o.z) + Math.hypot(e.I.x - alvo.x, e.I.z - alvo.z) * 1.2; if (d < bd) { bd = d; best = e; } } return best;
    }
    const pelaCorredor = (de, para, zc) => [{ x: de.x, z: zc }, { x: para.x, z: zc }, { x: para.x, z: para.z }];

    // ---------------------------------------------------------------- os FEIRANTES
    function criarVendedor(V) {
      const B = V.B, ap = api.gerarAparencia(B.seed, B.fem ? 'F' : 'M');
      const A = api.criarNPCFixo(ap, B.fem, B.fem ? 2 : 0, B.roupa); A.tipo = 'feira'; A.vel = 1.3;
      A.fr = { papel: 'vend', V, rota: null, vel: rnd(1.2, 1.4) }; V.A = A; return A;
    }
    function noLugar(V) {
      const A = V.A; A.x = V.g.vend.x; A.z = V.g.vend.z; A.y = api.altura(A.x, A.z); A.yaw = A.yawAlvo = V.g.yawVend; A.andando = false; A.correndo = false; A.fr.rota = null; A.fr.noLugar = true;
      falaVend(V);
    }
    function poseArruma(A, m) {                                          // arrumando / guardando: as duas mãos mexendo na bancada
      const t = (A.t || 0) * 4.2; m.bracoE.rotation.z = 1.0 + Math.sin(t) * 0.25; m.bracoD.rotation.z = 1.0 + Math.sin(t + 1.9) * 0.25; m.bracoE.rotation.x = 0.15; m.bracoD.rotation.x = -0.15;
      usarCotovelo(m.bracoE, 0, 0.7 + Math.sin(t * 0.7) * 0.2); usarCotovelo(m.bracoD, 0, 0.7 + Math.cos(t * 0.8) * 0.2); m.corpo.rotation.x = 0.12;
    }
    function poseBalcao(A, m) { m.bracoE.rotation.z = m.bracoD.rotation.z = 0.5; usarCotovelo(m.bracoE, 0, 0.6); usarCotovelo(m.bracoD, 0, 0.6); m.corpo.rotation.x = 0.05; }
    function soltarPose(A) { A.poseFn = null; if (A.m && A.m.corpo) { A.m.corpo.rotation.x = 0; A.m.corpo.rotation.y = 0; } if (A.m) { usarCotovelo(A.m.bracoE, 0, 0); usarCotovelo(A.m.bracoD, 0, 0); A.m.bracoE.rotation.set(0, 0, 0); A.m.bracoD.rotation.set(0, 0, 0); } }
    function falaVend(V) { const s = S(); if (!V.A) return; s.falantesExtra = s.falantesExtra || {}; const X = s.falantesExtra['fr_' + V.B.id]; if (!X || X.A !== V.A) s.falantesExtra['fr_' + V.B.id] = { A: V.A, nome: Tx(V.B.vend), voz: V.B.voz }; }
    function tirarFalas(ev) { const s = S(); if (!s || !s.falantesExtra) return; for (const V of ev.vend) { const X = s.falantesExtra['fr_' + V.B.id]; if (X && (!V.A || X.A === V.A)) delete s.falantesExtra['fr_' + V.B.id]; } }
    function tickVendedores(ev, abs, snap) {
      const base = ev.base;
      for (const V of ev.vend) {
        const K = V.K;
        if (V.estado === 'plano' && abs < V.tFecha) {
          if (V.tV == null) { const o = origemDe(V.casa, V.g.vend); V.o = o; V.rota0 = o ? rotaVendedor(V, o) : []; V.tV = o ? horasDeViagem(V.rota0, o.x, o.z, 1.3) : 0; V.tSai = base + H_CHEGA - V.atraso - V.tV; }
          if (abs >= V.tSai) {
            criarVendedor(V);
            const chegada = base + H_CHEGA - V.atraso, longe = snap || distJog(V.g.x, V.g.z) > LONGE;
            if (!V.o || (abs >= chegada && longe)) { noLugar(V); V.estado = 'arrumando'; V.tArr = Math.min(abs, chegada); }
            else {
              const A = V.A; A.x = V.o.x; A.z = V.o.z; A.y = api.altura(A.x, A.z); A.fr.rota = V.rota0.slice(); A.fr.chegou = () => { noLugar(V); V.estado = 'esperando'; if (V.A) V.A.poseFn = poseBalcao; };
              if (V.o.casa) { A.fr.porta = V.o.casa; try { api.portaCasa(V.o.casa, 1.6); } catch (e) { /* sem porta */ } }
              if (V.tV > 0 && abs > V.tSai + 0.02) adiantar(A, (abs - V.tSai) / V.tV);
              if (A.fr.rota.length) A.yaw = A.yawAlvo = yawPara(A.fr.rota[0].x - A.x, A.fr.rota[0].z - A.z);
              V.estado = 'vindo';
            }
          }
        }
        if (snap && V.estado === 'vindo' && V.A && abs >= base + H_CHEGA - V.atraso && distJog(V.A.x, V.A.z) > 25) { noLugar(V); V.estado = 'arrumando'; V.tArr = base + H_CHEGA - V.atraso; }
        if (V.estado === 'esperando' && abs >= base + H_CHEGA - V.atraso) { V.estado = 'arrumando'; V.tArr = Math.max(abs - (snap ? 1 : 0), base + H_CHEGA - V.atraso); }   // chegou antes da hora: espera dar 7h para abrir
        if (V.estado === 'arrumando') {
          const u = clamp((abs - V.tArr) / H_ARRUMA, 0, 1); estadoPorProgresso(K, u);
          if (V.A) { V.A.poseFn = poseArruma; V.A.yawAlvo = V.g.yawVend; }
          if (u >= 1) { V.estado = 'aberta'; estadoBanca(K, 2); if (V.A) V.A.poseFn = poseBalcao; }
        }
        if (V.estado === 'aberta' && V.A) tickAtendendo(ev, V);
        if ((V.estado === 'aberta' || V.estado === 'arrumando' || V.estado === 'esperando' || V.estado === 'vindo') && abs >= V.tFecha && !(P.comprando && P.comprando === V)) {
          if (V.estado === 'vindo' && V.A) { descartar(V.A); V.A = null; V.estado = 'foi'; estadoBanca(K, 0); continue; }
          V.estado = 'guardando'; V.tGua = abs; if (V.A) { V.A.fala = false; V.A.poseFn = poseArruma; }
        }
        if (V.estado === 'guardando') {
          const u = clamp((abs - V.tGua) / H_GUARDA, 0, 1); estadoPorProgresso(K, 1 - u);
          if (u >= 1 || snap) { estadoBanca(K, 0); mandarVendedorEmbora(ev, V, snap); }
        }
      }
    }
    function mandarVendedorEmbora(ev, V, snap) {
      V.estado = 'indo'; const A = V.A; const s = S();
      if (s.falantesExtra) delete s.falantesExtra['fr_' + V.B.id];
      if (!A) { V.estado = 'foi'; return; }
      soltarPose(A); A.fala = false; A.fr.noLugar = false;
      if (snap || distJog(A.x, A.z) > LONGE) { descartar(A); V.A = null; V.estado = 'foi'; return; }
      const dest = V.o || origemDe(V.casa, V.g.vend); if (!dest) { descartar(A); V.A = null; V.estado = 'foi'; return; }
      A.fr.rota = rotaVendedorVolta(V, dest); A.fr.porta = dest.casa || null;
      A.fr.chegou = () => { descartar(A); if (V.A === A) V.A = null; V.estado = 'foi'; };
    }
    function tickAtendendo(ev, V) {                                       // o feirante olha para quem está na barraca dele e conversa; de vez em quando chama freguês
      const A = V.A, s = S(), dt = s.dtFeira || 0.016; if (P.comprando === V) return;
      const fr = ev.spots.filter((q) => q.V === V && q.dono && q.dono.A && q.dono.estado === 'la').map((q) => q.dono.A);
      const J = s.jog, jogPerto = Math.hypot(J.x - V.g.frente.x, J.z - V.g.frente.z) < 1.8;
      const alvo = jogPerto ? J : fr[0];
      A.yawAlvo = alvo ? yawPara(alvo.x - A.x, alvo.z - A.z) : V.g.yawVend;
      A.fr.tFala = (A.fr.tFala == null ? rnd(2, 8) : A.fr.tFala) - dt;
      if (A.fr.tFala <= 0) { A.fala = !A.fala; A.fr.tFala = A.fala ? rnd(0.9, 2.2) : fr.length ? rnd(1.5, 4) : rnd(6, 14); }
    }

    // ---------------------------------------------------------------- os FREGUESES
    function planejarFregueses(ev, casas) {
      const n = 26, base = ev.base;
      for (let i = 0; i < n; i++) {
        const r = Math.random(), h = r < 0.5 ? rnd(7.05, 10) : r < 0.75 ? rnd(10, 13) : r < 0.92 ? rnd(13, 18) : rnd(18, H_ULTIMO_FREGUES);
        const ordem = BANCAS.map((B, k) => k).sort(() => Math.random() - 0.5).slice(0, 1 + Math.floor(Math.random() * 3));
        ev.fregueses.push({ A: null, tChega: base + h, fem: Math.random() < 0.55, casa: casas.length && Math.random() < 0.75 ? pk(casas) : null, bancas: ordem, k: 0, spot: null, estado: 'plano', tFim: 0, tV: null });
      }
      ev.fregueses.sort((a, b) => a.tChega - b.tChega);
    }
    function pegarSpot(ev, F, iB) {
      const L = ev.spots.filter((q) => q.V === ev.vend[iB] && !q.dono); if (!L.length) return null;
      const q = pk(L); q.dono = F; F.spot = q; return q;
    }
    function soltarSpot(F) { if (F.spot) { F.spot.dono = null; F.spot = null; } }
    function proximaBanca(ev, F) {                                        // a próxima barraca aberta da lista (com lugar livre)
      while (F.k < F.bancas.length) { const iB = F.bancas[F.k], V = ev.vend[iB]; if (V.estado === 'aberta' || V.estado === 'arrumando') { const q = pegarSpot(ev, F, iB); if (q) return q; } F.k++; }
      return null;
    }
    function criarFregues(ev, F, noLugar) {
      const s = S(); F.estado = 'vindo';
      const q = proximaBanca(ev, F); if (!q) { F.estado = 'foi'; return; }
      const A = api.criarPessoa(s.f2, Math.random, F.fem, false); s.npcs.push(A); A.tipo = 'feira'; A.vel = rnd(1.15, 1.45);
      A.fr = { papel: 'cli', F, rota: null, vel: A.vel }; F.A = A;
      if (noLugar) { chegouNaBanca(ev, F); return; }
      const o = origemDe(F.casa, q); if (!o) { chegouNaBanca(ev, F); return; }
      const e = melhorEntrada(o, q), zc = centro().z;
      A.x = o.x; A.z = o.z; A.y = api.altura(A.x, A.z);
      A.fr.rota = [{ x: o.sx, z: o.sz }].concat(rede(o.sx, o.sz, e.E.x, e.E.z), [e.E, e.I], pelaCorredor(e.I, q, zc));
      A.fr.chegou = () => chegouNaBanca(ev, F);
      if (o.casa) { A.fr.porta = o.casa; try { api.portaCasa(o.casa, 1.6); } catch (e2) { /* sem porta */ } }
      F.o = o; F.e = e;
      if (F.tV > 0) adiantar(A, (tAbs() - (F.tChega - F.tV)) / F.tV);
      if (A.fr.rota.length) A.yaw = A.yawAlvo = yawPara(A.fr.rota[0].x - A.x, A.fr.rota[0].z - A.z);
    }
    function chegouNaBanca(ev, F) {
      const A = F.A, q = F.spot; if (!A || !q) return;
      A.x = q.x; A.z = q.z; A.y = api.altura(A.x, A.z); A.yaw = A.yawAlvo = q.V.g.yawCli; A.andando = false; A.correndo = false; A.fr.rota = null;
      F.estado = 'la'; F.tFim = tAbs() + rnd(0.14, 0.32); A.fr.tFala = rnd(0.5, 2);
    }
    function mandarFreguesEmbora(ev, F, correndo, de0) {
      const A = F.A; if (!A) { F.estado = 'foi'; return; }
      const de = de0 || F.spot || { x: A.x, z: A.z }; soltarSpot(F); F.estado = 'indo'; A.fala = false;
      if (distJog(A.x, A.z) > LONGE) { descartar(A); F.A = null; F.estado = 'foi'; return; }
      const o = F.o || origemDe(F.casa, de), e = melhorEntrada(o || de, de), zc = centro().z;
      if (correndo) A.fr.vel = 2.2;
      const sai = [{ x: de.x, z: zc }, e.I, e.E];
      if (o && o.casa) { A.fr.rota = sai.concat(rede(e.E.x, e.E.z, o.sx, o.sz), [{ x: o.sx, z: o.sz }, { x: o.x, z: o.z }]); A.fr.porta = o.casa; }
      else if (o) A.fr.rota = sai.concat(rede(e.E.x, e.E.z, o.x, o.z), [{ x: o.x, z: o.z }]);
      else A.fr.rota = sai;
      A.fr.chegou = () => { descartar(A); F.A = null; F.estado = 'foi'; };
    }
    function tickFregueses(ev, abs, snap) {
      const fechou = abs >= ev.base + H_FECHA, dt = S().dtFeira || 0.016;
      for (const F of ev.fregueses) {
        if (F.estado === 'plano' && !fechou && abs < F.tChega + 0.4 && abs >= ev.base + H_CHEGA - 0.05) {
          if (F.tV == null && abs >= F.tChega - 2) { const c0 = centro(), o = origemDe(F.casa, c0); F.tV = o ? horasDeViagem(rede(o.sx, o.sz, c0.x, c0.z), o.x, o.z, 1.25) : 0; }
          if (F.tV != null && abs >= F.tChega - F.tV) criarFregues(ev, F, abs >= F.tChega && (snap || distJog(centro().x, centro().z) > LONGE));
        } else if (F.estado === 'plano' && (fechou || abs >= F.tChega + 0.4)) F.estado = 'foi';
        if (!F.A) continue;
        if (F.estado === 'la') {
          const A = F.A; A.fr.tFala -= dt; if (A.fr.tFala <= 0) { A.fala = !A.fala; A.fr.tFala = A.fala ? rnd(0.8, 2) : rnd(1.5, 4); }
          if (abs >= F.tFim || fechou) {
            A.fala = false; F.k++;
            const de = F.spot; soltarSpot(F);
            const q = fechou ? null : proximaBanca(ev, F);
            if (q) { F.estado = 'vindo'; A.fr.rota = pelaCorredor(de, q, centro().z); A.fr.chegou = () => chegouNaBanca(ev, F); }
            else mandarFreguesEmbora(ev, F, false, de);
          }
        } else if (F.estado === 'vindo' && fechou) mandarFreguesEmbora(ev, F, false);
      }
      if (snap) for (const F of ev.fregueses) if (F.A && F.estado === 'vindo' && abs >= F.tChega && distJog(F.A.x, F.A.z) > 25) chegouNaBanca(ev, F);
    }
    // saiu atrasado (o relógio pulou, ou ele estava lá dentro de um lugar): já começa no ponto do caminho onde estaria agora (longe do jogador)
    function adiantar(A, frac) {
      const R = A.fr; if (!R.rota || !(frac > 0.05)) return;
      const pts = [{ x: A.x, z: A.z }].concat(R.rota); let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
      let alvo = Math.min(0.95, frac) * L;
      for (let i = 1; i < pts.length; i++) {
        const sg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
        if (alvo <= sg) { const u = sg > 0 ? alvo / sg : 0, x = lerp(pts[i - 1].x, pts[i].x, u), z = lerp(pts[i - 1].z, pts[i].z, u); if (distJog(x, z) < 30) return; A.x = x; A.z = z; A.y = api.altura(x, z); R.rota = R.rota.slice(i - 1); return; }
        alvo -= sg;
      }
    }

    // ---------------------------------------------------------------- A COMPRA (o cardápio da barraca, como o do seu Valdemar)
    const hojeAcabou = (pr) => pr.acaba != null && S().dados.hora >= pr.acaba;
    function cardapio(V, fakes) {
      return new Promise((res) => {
        const B = V.B, [cA] = B.lona;
        const el = document.createElement('div'); el.id = 'frCardapio';
        el.style.cssText = 'position:fixed;inset:0;z-index:22;display:grid;place-items:center;background:rgba(6,4,2,.6);padding:10px;box-sizing:border-box;';
        const card = document.createElement('div');
        card.style.cssText = 'width:min(560px,100%);max-height:96%;overflow:auto;background:#1e1a12;border:4px solid ' + cA + ';color:#fff6e0;padding:10px 12px;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;font-family:var(--font-body);';
        const h = document.createElement('div'); h.style.cssText = 'font:700 15px/1.2 var(--font-display);letter-spacing:.1em;text-transform:uppercase;color:#f2c230;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;';
        const h1 = document.createElement('span'); h1.textContent = Txf('Barraca de {0}', Tx(B.vend)); const h2 = document.createElement('span'); h2.style.color = '#fff6e0'; h2.textContent = fakes + ' ' + Tx('fakes'); h.append(h1, h2);
        const grade = document.createElement('div');
        grade.style.cssText = 'display:flex;flex-wrap:nowrap;gap:8px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;touch-action:pan-x;padding-bottom:6px;';
        const fim = (id) => { el.remove(); res(id); };
        for (const id of B.prods) {
          const pr = PRODUTOS[id], esg = hojeAcabou(pr), pode = !esg && fakes >= pr.preco;
          const b = document.createElement('button'); b.type = 'button'; b.dataset.id = id; b.disabled = esg;
          const borda = pr.tipo === 'flor' ? '#d95fa0' : pr.saude > 0 ? '#4a8a3a' : pr.saude < 0 ? '#c8883a' : '#8a7a5a';
          b.style.cssText = 'flex:0 0 120px;scroll-snap-align:start;display:flex;flex-direction:column;gap:4px;align-items:center;padding:8px 4px;background:#2c2618;border:3px solid ' + borda + ';color:#fff6e0;cursor:' + (esg ? 'default' : 'pointer') + ';font:700 11.5px/1.2 var(--font-display);text-align:center;opacity:' + (pode ? 1 : 0.5) + ';';
          b.appendChild(icone(id));
          const n = document.createElement('span'); n.textContent = Tx(pr.nome);
          const etq = document.createElement('span'); const tag = pr.tipo === 'flor' ? 'Flor' : pr.tipo === 'fritura' ? 'Fritura' : pr.tipo === 'doce' ? 'Doce' : pr.saude > 0 ? 'Saudável' : null;
          etq.style.cssText = 'font:600 9.5px/1 var(--font-body);padding:2px 5px;background:' + (tag === 'Saudável' ? '#2f6a2a' : tag === 'Flor' ? '#8a3a6a' : '#8a5a1a') + ';'; etq.textContent = tag ? Tx(tag) : '';
          const p = document.createElement('span'); p.style.color = esg ? '#ff8a7a' : '#f2c230'; p.textContent = esg ? Tx('Esgotado') : pr.preco + ' ' + Tx('fakes');
          const en = document.createElement('span'); en.style.cssText = 'font:600 9.5px/1 var(--font-body);color:#d8e8c8;'; en.textContent = pr.tipo === 'flor' ? '' : pr.tipo === 'bebida' && !pr.enche ? Tx('Bebida') : pr.enche >= 1 ? Tx('Mata a fome') : Tx('Leve');
          b.append(n); if (tag) b.appendChild(etq); b.append(p); if (en.textContent) b.appendChild(en);
          if (!esg) b.onclick = () => fim(id);
          grade.appendChild(b);
        }
        const nada = document.createElement('button'); nada.type = 'button'; nada.className = 'pxBtn'; nada.textContent = Tx('Nada, obrigado'); nada.style.cssText = 'align-self:center;--p:var(--p2,2px);height:38px;padding:0 14px;font-size:12px;width:auto;'; nada.onclick = () => fim(null);
        card.append(h, grade, nada); el.appendChild(card); (document.getElementById('raizJogo') || document.body).appendChild(el);
      });
    }
    async function comprar(V) {
      const s = S(), d = s.dados, J = s.jog, B = V.B, quem = 'fr_' + B.id; if (P.comprando) return;
      P.comprando = V;
      try {
        falaVend(V);
        if (J.sentado) api.levantar();
        if (V.A) { V.A.fala = false; V.A.yawAlvo = yawPara(J.x - V.A.x, J.z - V.A.z); }
        J.yawAlvo = yawPara(V.g.x - J.x, V.g.z - J.z);
        const ev = P.ev, chave = B.id + ':' + d.dia;
        if (ev && !ev.saudou[chave]) { ev.saudou[chave] = true; await api.fala(quem, Tx(fem() && B.olaF ? B.olaF : B.ola)); }
        if (B.id === 'pastel' && hojeAcabou(PRODUTOS.pastelQueijo) && ev && !ev.saudou['queijo:' + d.dia]) { ev.saudou['queijo:' + d.dia] = true; await api.fala(quem, Tx('O de queijo já acabou, viu? Todo domingo voa antes das nove! Mas tem de carne e de palmito.')); }
        Dialogo.esconder();
        const id = await cardapio(V, d.fakes); if (!id) return;
        const pr = PRODUTOS[id];
        if (d.fakes < pr.preco) { await api.fala(quem, Tx('Ih, tá faltando dinheiro aí, hein?')); Dialogo.esconder(); return; }
        d.fakes -= pr.preco; api.somDinheiro(); api.mostrarDinheiro(false); api.gastoNaTela(pr.preco);
        const df = d.feira = d.feira || {}; df.compras = df.compras || {}; df.compras[id] = (df.compras[id] | 0) + 1;
        await api.fala(quem, Tx(B.fim || 'Tá aqui! Bom domingo!')); Dialogo.esconder();
        if (pr.tipo === 'flor') {
          if (df.florDia !== d.dia) { df.florDia = d.dia; try { Espectros.mover('tranquilo', 1, 'flor da feira'); } catch (e) { /* ok */ } }
          api.gravar(d.ponto || 'chegada');
          await api.fala('jog', Tx('Que cheirosa! Vou deixar lá em casa.')); Dialogo.esconder(); return;
        }
        await comer(pr, id);
      } catch (e) { console.error('[Feira] comprar:', e); }
      finally { P.comprando = false; try { Dialogo.esconder(); } catch (e) { /* nada */ } }
    }
    async function comer(pr, id) {
      const s = S(), d = s.dados, J = s.jog;
      const cheio = pr.enche > 0 && (d.fome || 0) <= 0;
      await api.esperar(600);
      try { api.darLanche(J, icone(id)); } catch (e) { /* sem o lanche na mão */ }
      J.comendo = 3.2; await api.esperar(3300);
      for (let w = 0; w < 50 && s.ativo && J.comendo > 0; w++) await api.esperar(100);
      try { api.tirarLanche(J); } catch (e) { /* nada */ }
      d.ruinsNoMes = d.ruinsNoMes || { mes: d.mes || 1, n: 0 };
      if (pr.enche > 0) { d.fome = Math.max(0, (d.fome || 0) - pr.enche); d.comidas = (d.comidas || 0) + 1; d.comeuDia = d.dia; }
      try {
        if (pr.saude > 0) { if (pr.enche > 0) d.comeuSaudavelDia = d.dia; Espectros.mover('saudavel', pr.saude, 'comeu ' + pr.nome + ' na feira'); }
        else if (pr.saude < 0) { if (pr.enche > 0) d.ruinsNoMes.n++; Espectros.mover('saudavel', pr.saude, 'comeu ' + pr.nome + ' na feira'); }
        if (cheio && pr.saude < 0) Espectros.mover('saudavel', -4, 'comeu sem fome');
      } catch (e) { console.warn('[Feira] saúde:', e); }
      if (pr.enche > 0 && s.missao) { s.missao = ''; try { api.recolherMissao(); } catch (e) { /* nada */ } }
      api.gravar(d.ponto || 'chegada');
      if (cheio && pr.saude < 0) { await api.fala('jog', Tx('Acho que eu exagerei...')); s.vomitoT = 20; }
      else if (pr.tipo === 'fritura') await api.fala('jog', Tx('Pastel de feira é bom demais... mas é fritura.'));
      else if (pr.tipo === 'doce') await api.fala('jog', Tx('Docinho! Mas é açúcar puro.'));
      else if (!pr.enche) await api.fala('jog', Tx('Que refrescante!'));
      else if ((d.fome || 0) > 0) await api.fala('jog', Tx('Coisa boa de feira! Ainda cabia mais um pouquinho.'));
      else await api.fala('jog', Tx('Fresquinho! Isso sim é comida de atleta.'));
      try { if (typeof Sono !== 'undefined' && Sono.deveAvisarSaude()) await api.fala('jog', Tx('Eu estou com hábitos não saudáveis, isso com certeza vai me prejudicar nos jogos....')); } catch (e) { /* nada */ }
      Dialogo.esconder();
    }

    // ---------------------------------------------------------------- o som (o rádio da barraca do pastel) e o jazz da rua
    function tickSom(dt) {
      const s = S(), ev = P.ev; let v = 0, corte = 12000, pan = 0;
      const radio = ev && ev.vend.find((V) => V.B.radio), ligado = !!radio && (radio.estado === 'aberta' || radio.estado === 'guardando');
      if (ligado && !P.mus.tocando) P.mus.comecar(); else if (!ligado && P.mus.tocando) P.mus.parar(false);
      const naRua = !s.dentro && s.grupoCidade && s.grupoCidade.visible && s.ativo !== false;
      if (ligado && naRua) {
        const R = radioPos(), J = s.jog, d = Math.hypot(J.x - R.x, J.z - R.z), k = clamp(1 - (d - 5) / 21, 0, 1);   // só perto: some a uns 26 m do rádio
        v = k * k * (3 - 2 * k); corte = 700 + 11300 * k * k;
        if (typeof camera !== 'undefined') {
          const e = camera.matrixWorld.elements, rx = e[0], rz = e[2], dx = R.x + (api.OX || 0) - camera.position.x, dz = R.z - camera.position.z, dl = Math.hypot(dx, dz) || 1, rl = Math.hypot(rx, rz) || 1;
          pan = clamp((rx * dx + rz * dz) / (rl * dl), -1, 1) * 0.5 * (1 - k * 0.7);
        }
      }
      P.mus.mixar(v, corte, pan, dt);
      const M = typeof Musica !== 'undefined' ? Musica : null; if (!M || !M.ceder) return;
      // perto da feira o jazz cede o lugar (com fade); longe (ou lá dentro de um lugar) ele volta. A folga entre 0,05 e 0,14 evita liga-desliga.
      if (P.mus.tocando && P.mus.pronta && v > 0.14) { if (!P.jazzPausado) { M.ceder('feira'); P.jazzPausado = true; } }
      else if (P.jazzPausado && (v < 0.05 || !P.mus.tocando)) { M.retomar('feira'); P.jazzPausado = false; }
    }

    // ---------------------------------------------------------------- tick (todo quadro)
    function tick(dt) {
      const s = S(); if (!s || !s.dados || !s.jog) return;
      s.dtFeira = dt;
      const abs = tAbs(), pulo = P.absAnt != null && Math.abs(abs - P.absAnt) > 0.3; P.absAnt = abs;
      const D = diaDaFeira(), dentro = !!s.dentro;
      if (P.ev && D !== P.ev.D && !P.ev.vis) acabarEvento();
      if (!P.ev && D && !dentro && abs < (D - 1) * 24 + 24) P.ev = novoEvento(D);
      tickSom(dt);
      const voltou = P.estavaDentro && !dentro; P.estavaDentro = dentro;
      const ev = P.ev; if (!ev || dentro) return;
      const snap = P.primeiro || pulo || voltou; P.primeiro = false;
      const domingo = abs >= ev.base && abs < ev.base + 24, c0 = centro();
      // as barracas: aparecem no domingo e somem na segunda (sempre fora da câmera, ou de qualquer jeito bem depois)
      if (domingo && !ev.vis && (snap || !naCamera(c0.x, 1.2, c0.z, 9) || abs >= ev.base + 5)) mostrarBancas(ev, true);
      if (!domingo && ev.vis && (snap || !naCamera(c0.x, 1.2, c0.z, 9) || abs >= ev.base + 24 + H_LIMPA - 0.2)) mostrarBancas(ev, false);
      if (domingo) { tickVendedores(ev, abs, snap); tickFregueses(ev, abs, snap); }
      else {                                                              // passou da meia-noite: quem ainda estava lá vai embora
        for (const V of ev.vend) if (V.A && V.estado !== 'indo') mandarVendedorEmbora(ev, V, snap);
        for (const F of ev.fregueses) if (F.A && F.estado !== 'indo') mandarFreguesEmbora(ev, F, false);
      }
      if (!domingo && !ev.vis && !ev.vend.some((V) => V.A) && !ev.fregueses.some((F) => F.A)) acabarEvento();
    }
    // quem tem A.tipo === 'feira' (chamado pelo tickPessoas)
    function tickAtor(A, dt) {
      const R = A.fr; if (!R) { A.andando = false; return; }
      if (R.rota) {
        if (R.porta && Math.hypot(A.x - R.porta.x, A.z - R.porta.z) < 2.2) { try { api.portaCasa(R.porta, 1.4); } catch (e) { /* sem porta */ } }
        if (api.seguir(A, R.rota, R.vel, dt)) { R.rota = null; A.andando = false; A.correndo = false; const f = R.chegou; R.chegou = null; if (f) f(); }
        return;
      }
      A.andando = false; A.correndo = false;
      if (R.papel === 'vend' && R.noLugar) { const V = R.V; A.x = V.g.vend.x; A.z = V.g.vend.z; }
      else if (R.papel === 'cli' && R.F && R.F.estado === 'la' && R.F.spot) { A.x = R.F.spot.x; A.z = R.F.spot.z; A.yawAlvo = R.F.spot.V.g.yawCli; }
    }
    function alvos(v) {
      const ev = P.ev, s = S(); if (!ev || !ev.vis || s.dentro || P.comprando) return;
      const h = s.dados.hora, domingo = tAbs() >= ev.base && tAbs() < ev.base + 24;
      for (const V of ev.vend) {
        const p = V.g.frente;
        if (domingo && V.estado === 'aberta' && V.A) v.push({ x: p.x, z: p.z, r: 1.45, txt: Txf('Comprar: {0}', Tx(V.B.titulo)), fn: () => comprar(V), y: 2.7, pri: true });
        else if (domingo && V.estado === 'arrumando' && V.A) v.push({ x: p.x, z: p.z, r: 1.3, txt: Tx('Arrumando a barraca...'), fn: async () => { falaVend(V); await api.fala('fr_' + V.B.id, Tx('Volta mais tarde que eu tô arrumando a barraca!')); Dialogo.esconder(); }, y: 2.7 });
        else if (V.estado === 'guardando' && V.A) v.push({ x: p.x, z: p.z, r: 1.3, txt: Tx('Guardando tudo...'), fn: async () => {}, y: 2.7 });
        else if (!V.A || V.estado === 'plano' || V.estado === 'vindo' || V.estado === 'esperando' || V.estado === 'foi' || V.estado === 'indo') v.push({ x: p.x, z: p.z, r: 1.3, txt: domingo && h < H_FECHA ? Tx('A feira abre às 7h.') : Tx('A feira já fechou.'), fn: async () => {}, y: 2.7 });
      }
    }
    function limpar() {
      try { acabarEvento(); } catch (e) { /* nada */ }
      P.mus.parar(true); P.mus.liberar();
      if (P.jazzPausado) { P.jazzPausado = false; try { if (typeof Musica !== 'undefined' && Musica.retomar) Musica.retomar('feira'); } catch (e) { /* nada */ } }
      for (const t of P.tex) try { t.dispose(); } catch (e) { /* nada */ }
      P.tex = []; P.bancas = null;
    }
    if (typeof window !== 'undefined') window.__feira = { P, BANCAS, PRODUTOS, geo, icone, comprar, entradas };
    return { tick, tickAtor, alvos, limpar, ativo: () => !!(P.ev && P.ev.vis), _P: P };
  }

  const dados = { criarMusica, PRODUTOS, BANCAS, TRAD, icone };
  window.FutebolJS.registrarFase({ id: 'feira', nome: 'Feira de domingo na praça', nucleoMinimo: '7.6', iniciar: async () => {}, criar, dados });
})();
