/* =====================================================================
   FUTEBOL JS · esporteMetro.js · (8.0.49, pedido do Herick) A SAGITÁRIO'S: A LOJA DE ESPORTES DA CIDADE GRANDE
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'esporteMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem cria é o metropole.js (M.esp = criar({...})); quem monta a sala é o lojasMetro.js (esporte(A): exporta R.mtEsp).
     Quem chama: metropole.js -> entrou(R) ao entrar em 'mtEsporte', saiu() ao sair, tick(dt) por quadro lá dentro, e
     atender(aba) quando o jogador fala com o vendedor (sem aba) ou usa um dos três pontos da loja ('bolas', 'chut', 'cel').
   - O QUE VENDE (é a "Golaço Esportes" da cidade grande, com o mesmo sistema de compra e os mesmos dados):
       · 20 BOLAS de textura (bolasMetro.js): a escolhida aparece girando no pedestal; USAR põe em campo nas partidas.
       · 20 CHUTEIRAS (jogo.js: CHUTEIRAS com metro: true): ao tocar, o jogador calça para ver (a câmera desce para os pés).
       · 30 COMEMORAÇÕES (jogo.js: CELEBRACOES com metro: true): ao tocar, o jogador faz no gramado de teste; BOTÃO 1 e BOTÃO 2
         escolhem em qual botão do gol ela entra. As de "você controla" dizem isso no quadro.
     O painel é o mesmo das outras lojas da cidade grande (#rmP, do roupasMetro.js): sem nada escolhido, a lista ocupa tudo; o quadro
     com o desenho e os botões só abre depois do toque. FECHAR fica na faixa de cima, fixa.
   - A VIDA DA LOJA: os clientes são do roupasMetro.js (R.mtFluxo: entram, olham as seções, passam no caixa, saem com a sacola);
     o fã que reconhece o jogador e pede autógrafo é do fasMetro.js (a loja entrou na lista dele). Aqui ficam o vendedor (o Téo, que
     reage à fama, ao último jogo e ao que o jogador prova) e as bolas de verdade na parede (uma malha só, 18 bolas).
   - Salva em historia.cidade (dados), nos MESMOS campos da Golaço: bolas = { tem, usando } · chuteiras = { tem, usando, original } ·
     celeb = { tem, slots }. Save antigo sem esses campos abre normalmente (são criados na hora).
   - (8.19.0, pedido do Herick) A ABA "EM GRUPO": as 30 comemorações de 2 a 5 jogadores (comemoraPassos.js, o motor é o comemoraGrupo.js), as mais caras da loja.
     A prévia é no mesmo gramado, com colegas do elenco do seu clube: até 4 bonecos, criados na primeira que você vê e descartados ao fechar o painel ou sair.
     Compra e botões usam os mesmos campos das outras (celeb = { tem, slots }).
   - Desempenho: +1 chamada de desenho da parede de bolas (5.760 triângulos) e +1 da bola do pedestal (uma textura de 512 x 256).
     Nada é criado por quadro; ao sair, as duas malhas e a textura são descartadas.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const TX = {
    loja: X('Sagitário’s', 'Sagittarius', 'Sagitario’s', 'Sagittario’s', 'Sagittaire'), teo: X('Téo', 'Theo', 'Teo', 'Teo', 'Théo'),
    fechar: X('FECHAR', 'CLOSE', 'CERRAR', 'CHIUDI', 'FERMER'), fk: X('{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'),
    aBolas: X('Bolas', 'Balls', 'Balones', 'Palloni', 'Ballons'), aChut: X('Chuteiras', 'Boots', 'Botines', 'Scarpini', 'Crampons'), aCel: X('Comemorar', 'Celebrate', 'Celebrar', 'Esultare', 'Célébrer'),
    jogs: X('{0} jogadores', '{0} players', '{0} jugadores', '{0} giocatori', '{0} joueurs'), aGrp: X('Em grupo', 'Group', 'En grupo', 'In gruppo', 'En groupe'), pessoas: X('Em grupo: você e mais {0} · {1} s', 'Group: you and {0} more · {1} s', 'En grupo: tú y {0} más · {1} s', 'In gruppo: tu e altri {0} · {1} s', 'En groupe : toi et {0} autres · {1} s'), pessoa1: X('Em dupla: você e um companheiro · {0} s', 'As a pair: you and a teammate · {0} s', 'En pareja: tú y un compañero · {0} s', 'In coppia: tu e un compagno · {0} s', 'À deux : toi et un coéquipier · {0} s'),   // (8.19.0)
    comprar: X('COMPRAR', 'BUY', 'COMPRAR', 'COMPRA', 'ACHETER'), usar: X('USAR NOS JOGOS', 'USE IN MATCHES', 'USAR EN LOS PARTIDOS', 'USA IN PARTITA', 'UTILISER EN MATCH'), emJogo: X('EM JOGO', 'IN PLAY', 'EN JUEGO', 'IN GIOCO', 'EN JEU'),
    calcar: X('CALÇAR', 'WEAR', 'CALZAR', 'INDOSSA', 'CHAUSSER'), noPe: X('NO PÉ', 'ON FOOT', 'PUESTAS', 'AI PIEDI', 'AUX PIEDS'), tirar: X('TIRAR', 'TAKE OFF', 'QUITAR', 'TOGLI', 'ENLEVER'), padrao: X('BOLA PADRÃO', 'DEFAULT BALL', 'BALÓN NORMAL', 'PALLONE BASE', 'BALLON DE BASE'),
    ver: X('VER DE NOVO', 'WATCH AGAIN', 'VER OTRA VEZ', 'RIVEDI', 'REVOIR'), b1: X('BOTÃO 1', 'BUTTON 1', 'BOTÓN 1', 'TASTO 1', 'BOUTON 1'), b2: X('BOTÃO 2', 'BUTTON 2', 'BOTÓN 2', 'TASTO 2', 'BOUTON 2'),
    ehSua: X('É sua', 'Yours', 'Es tuya', 'È tua', 'À toi'), semGrana: X('Faltam fakes para essa.', 'Not enough fakes for this one.', 'Faltan fakes para esta.', 'Mancano fakes per questa.', 'Il manque des fakes pour celle-ci.'),
    controla: X('Você controla: comemora sem parar de correr', 'You control it: celebrate without stopping your run', 'Tú la controlas: celebra sin dejar de correr', 'La controlli tu: esulti senza smettere di correre', 'Tu la contrôles : célèbre sans arrêter de courir'),
    anim: X('Animação de {0} s', '{0} s animation', 'Animación de {0} s', 'Animazione di {0} s', 'Animation de {0} s'), nivel: X('Linha {0}', '{0} line', 'Línea {0}', 'Linea {0}', 'Gamme {0}'),
    noBotao: X('Já está no botão {0} do gol.', 'It is now on goal button {0}.', 'Ya está en el botón {0} del gol.', 'Ora è sul tasto {0} del gol.', 'Elle est sur le bouton {0} du but.'),
    slots: X('Botão 1: {0} · Botão 2: {1}', 'Button 1: {0} · Button 2: {1}', 'Botón 1: {0} · Botón 2: {1}', 'Tasto 1: {0} · Tasto 2: {1}', 'Bouton 1 : {0} · Bouton 2 : {1}'),
  };
  // o Téo (o vendedor): cada lista é sorteada sem repetir a última. {0} = o nome do jogador · {1} = o clube
  const FALAS = {
    oi: [X('Bem-vindo à Sagitário’s. Bola, chuteira ou comemoração nova: por onde a gente começa?|Bem-vinda à Sagitário’s. Bola, chuteira ou comemoração nova: por onde a gente começa?', 'Welcome to Sagittarius. Ball, boots or a new celebration: where do we start?|Welcome to Sagittarius. Ball, boots or a new celebration: where do we start?', 'Bienvenido a Sagitario’s. Balón, botines o celebración nueva: ¿por dónde empezamos?|Bienvenida a Sagitario’s. Balón, botines o celebración nueva: ¿por dónde empezamos?', 'Benvenuto da Sagittario’s. Pallone, scarpini o esultanza nuova: da dove cominciamo?|Benvenuta da Sagittario’s. Pallone, scarpini o esultanza nuova: da dove cominciamo?', 'Bienvenue chez Sagittaire. Ballon, crampons ou nouvelle célébration : on commence par quoi ?|Bienvenue chez Sagittaire. Ballon, crampons ou nouvelle célébration : on commence par quoi ?'),
      X('Fica à vontade. A loja é grande de propósito: dá para andar, pegar e testar tudo.', 'Make yourself at home. The store is big on purpose: you can walk around, pick things up and test everything.', 'Ponte cómodo. La tienda es grande a propósito: se puede caminar, tocar y probar todo.|Ponte cómoda. La tienda es grande a propósito: se puede caminar, tocar y probar todo.', 'Fai con comodo. Il negozio è grande apposta: si può girare, toccare e provare tutto.', 'Fais comme chez toi. Le magasin est grand exprès : on peut marcher, toucher et tout essayer.'),
      X('Chegou coleção nova na parede de chuteiras. E o gramado ali do canto é para testar comemoração, pode pisar.', 'New collection on the boot wall. And that pitch in the corner is for testing celebrations, go ahead and step on it.', 'Llegó colección nueva a la pared de botines. Y el césped de la esquina es para probar celebraciones, pisa tranquilo.|Llegó colección nueva a la pared de botines. Y el césped de la esquina es para probar celebraciones, pisa tranquila.', 'È arrivata la collezione nuova sulla parete degli scarpini. E il prato nell’angolo è per provare le esultanze, calpestalo pure.', 'Nouvelle collection sur le mur de crampons. Et la pelouse dans le coin sert à tester les célébrations, tu peux marcher dessus.')],
    oiFama: [X('Olha quem entrou! {0}, do {1}! Eu vendo camisa com o seu número aqui, sabia?', 'Look who walked in! {0}, from {1}! I sell shirts with your number here, did you know?', '¡Mira quién entró! ¡{0}, del {1}! Aquí vendo camisetas con tu número, ¿sabías?', 'Guarda chi è entrato! {0}, del {1}! Qui vendo maglie con il tuo numero, lo sapevi?|Guarda chi è entrata! {0}, del {1}! Qui vendo maglie con il tuo numero, lo sapevi?', 'Regarde qui vient d’entrer ! {0}, du {1} ! Je vends des maillots avec ton numéro ici, tu savais ?'),
      X('{0}! A loja inteira parou para olhar. Pode escolher com calma, eu seguro os curiosos.', '{0}! The whole store stopped to look. Take your time, I will hold back the curious ones.', '¡{0}! La tienda entera se paró a mirar. Elige con calma, yo freno a los curiosos.', '{0}! Tutto il negozio si è fermato a guardare. Scegli con calma, i curiosi li tengo io.', '{0} ! Tout le magasin s’est arrêté pour regarder. Choisis tranquillement, je retiens les curieux.')],
    oiVit: [X('Vi o jogo. Quem ganha daquele jeito merece comemoração nova, não acha?', 'I watched the match. Winning like that deserves a new celebration, don’t you think?', 'Vi el partido. Quien gana así merece celebración nueva, ¿no crees?', 'Ho visto la partita. Chi vince così merita un’esultanza nuova, non credi?', 'J’ai vu le match. Gagner comme ça mérite une nouvelle célébration, tu ne crois pas ?')],
    oiDer: [X('Dia difícil no último jogo, eu vi. Chuteira nova não faz gol sozinha, mas muda a cabeça.', 'Tough day in the last match, I saw. New boots do not score on their own, but they change your head.', 'Día difícil en el último partido, lo vi. Los botines nuevos no hacen goles solos, pero cambian la cabeza.', 'Giornata difficile nell’ultima partita, ho visto. Gli scarpini nuovi non segnano da soli, ma cambiano la testa.', 'Journée difficile au dernier match, j’ai vu. Des crampons neufs ne marquent pas tout seuls, mais ça change la tête.')],
    bola: [X('Essa foi desenhada em volta da bola inteira. Gira o pedestal com os olhos: não tem emenda.', 'That one was drawn around the whole ball. Follow the pedestal with your eyes: no seam in the pattern.', 'Esa fue dibujada alrededor del balón entero. Sigue el pedestal con la vista: no hay empalme.', 'Quello è disegnato attorno a tutto il pallone. Segui il piedistallo con gli occhi: non c’è giunta.', 'Celui-là a été dessiné tout autour du ballon. Suis le socle des yeux : pas de raccord.'),
      X('No pedestal ela engana. Em campo, rolando, é que o desenho aparece de verdade.', 'On the pedestal it fools you. On the pitch, rolling, is where the pattern really shows.', 'En el pedestal engaña. En la cancha, rodando, es cuando el dibujo aparece de verdad.', 'Sul piedistallo inganna. In campo, mentre rotola, il disegno si vede davvero.', 'Sur le socle, il trompe. C’est sur le terrain, en roulant, que le dessin apparaît vraiment.')],
    chut: [X('Olha no espelho baixo. Chuteira a gente escolhe olhando o pé, não a caixa.', 'Look in the low mirror. You pick boots by looking at your foot, not the box.', 'Mira en el espejo bajo. Los botines se eligen mirando el pie, no la caja.', 'Guarda nello specchio basso. Gli scarpini si scelgono guardando il piede, non la scatola.', 'Regarde dans le miroir bas. On choisit des crampons en regardant le pied, pas la boîte.'),
      X('Essa linha é costurada à mão. Por isso o preço, e por isso a fila.', 'That line is hand-stitched. Hence the price, and hence the queue.', 'Esa línea está cosida a mano. Por eso el precio, y por eso la fila.', 'Quella linea è cucita a mano. Da qui il prezzo, e da qui la fila.', 'Cette gamme est cousue main. D’où le prix, et d’où la file.')],
    cel: [X('Testa no gramado. Comemoração boa é a que sai sem pensar.', 'Test it on the pitch. A good celebration is one that comes out without thinking.', 'Pruébala en el césped. La buena celebración es la que sale sin pensar.', 'Provala sul prato. L’esultanza buona è quella che viene senza pensarci.', 'Teste-la sur la pelouse. Une bonne célébration, c’est celle qui sort sans réfléchir.'),
      X('Essa a torcida copia na semana seguinte. Pode anotar.', 'The fans copy that one the week after. Mark my words.', 'Esa la hinchada la copia a la semana siguiente. Anótalo.', 'Quella i tifosi la copiano la settimana dopo. Segnatelo.', 'Celle-là, les supporters la copient la semaine suivante. Note-le.')],
    compra: [X('Boa escolha. Eu embrulho e você estreia no próximo jogo.', 'Good choice. I will wrap it and you debut it next match.', 'Buena elección. Yo la envuelvo y tú la estrenas en el próximo partido.', 'Ottima scelta. Io la incarto e tu la inauguri alla prossima partita.', 'Bon choix. Je l’emballe et tu l’étrennes au prochain match.'),
      X('Fechado. Depois me conta se deu sorte.', 'Deal. Tell me later if it brought you luck.', 'Hecho. Después me cuentas si te dio suerte.', 'Affare fatto. Poi mi dici se ti ha portato fortuna.', 'Marché conclu. Tu me diras si ça t’a porté chance.'),
      X('Essa eu separo com gosto. Vai ficar bonita na televisão.', 'Happy to set that one aside. It will look good on television.', 'Esa la aparto con gusto. Va a quedar linda en la tele.', 'Quella la metto da parte volentieri. Farà bella figura in televisione.', 'Celle-là, je la mets de côté avec plaisir. Elle va bien passer à la télé.')],
    semGrana: [X('Essa passou do que você tem hoje. Eu guardo a ideia para o próximo salário.', 'That one is beyond what you have today. I will keep the idea for your next paycheck.', 'Esa pasa de lo que tienes hoy. Guardo la idea para el próximo sueldo.', 'Quella supera quello che hai oggi. Tengo l’idea per il prossimo stipendio.', 'Celle-là dépasse ce que tu as aujourd’hui. Je garde l’idée pour la prochaine paie.'),
      X('Faltou um pouco. Tem outras da mesma linha saindo por menos.', 'A little short. There are others in the same line going for less.', 'Faltó un poco. Hay otras de la misma línea por menos.', 'Manca poco. Ce ne sono altre della stessa linea a meno.', 'Il manque un peu. Il y en a d’autres de la même gamme pour moins cher.')],
    grp: [X('Essas são as especiais da casa. Sozinho não rola: precisa da turma.', 'These are the house specials. You can’t do them alone: you need the squad.', 'Estas son las especiales de la casa. Solo no se puede: hace falta el grupo.', 'Queste sono le specialità della casa. Da soli non si può: serve il gruppo.', 'Ce sont les spécialités de la maison. Tout seul, impossible : il faut la bande.'),
      X('No jogo, a turma vem correndo quando você aperta o botão. Quem está mais perto entra.', 'In the match, the squad comes running when you press the button. The closest ones join in.', 'En el partido, el grupo viene corriendo cuando aprietas el botón. Entran los que están más cerca.', 'In partita, i compagni arrivano di corsa quando premi il tasto. Entrano i più vicini.', 'En match, la bande arrive en courant quand tu appuies sur le bouton. Les plus proches participent.'),
      X('Repara nos quadradinhos do desenho: é quanta gente precisa. Se faltar jogador em campo, essa não sai.', 'Look at the little squares on the drawing: that’s how many people it takes. If players are missing, it won’t happen.', 'Fíjate en los cuadraditos del dibujo: es cuánta gente hace falta. Si faltan jugadores en el campo, esa no sale.', 'Guarda i quadratini sul disegno: è quanta gente serve. Se in campo manca qualcuno, non si fa.', 'Regarde les petits carrés du dessin : c’est le nombre de joueurs. S’il manque du monde sur le terrain, elle ne sort pas.'),
      X('Essa a gente ensaiou aqui no gramado até fechar a loja.', 'We rehearsed this one right here on the pitch until closing time.', 'Esta la ensayamos aquí en el césped hasta cerrar la tienda.', 'Questa l’abbiamo provata qui sul prato fino alla chiusura.', 'Celle-là, on l’a répétée ici, sur la pelouse, jusqu’à la fermeture.')],
    tchau: [X('Volta quando marcar o próximo gol. Eu quero ver essa comemoração no telão.', 'Come back when you score the next goal. I want to see that celebration on the big screen.', 'Vuelve cuando marques el próximo gol. Quiero ver esa celebración en la pantalla.', 'Torna quando segni il prossimo gol. Voglio vedere quell’esultanza sul maxischermo.', 'Reviens quand tu marques le prochain but. Je veux voir cette célébration sur l’écran géant.'),
      X('Até a próxima. E amarra bem o cadarço.', 'See you next time. And tie those laces well.', 'Hasta la próxima. Y átate bien los cordones.', 'Alla prossima. E allaccia bene le stringhe.', 'À la prochaine. Et serre bien tes lacets.')],
    tchauNada: [X('Sem pressa. A vitrine muda pouco, mas a vontade volta.', 'No rush. The display changes little, but the urge comes back.', 'Sin apuro. La vitrina cambia poco, pero las ganas vuelven.', 'Senza fretta. La vetrina cambia poco, ma la voglia torna.', 'Rien ne presse. La vitrine change peu, mais l’envie revient.')],
  };

  function criar(C) {
    const api = C.api, S = api.S, T = C.T, t = C.t, M = C.M;
    const L = { re: null, R: null, painel: null, ocupado: false, bolaM: null, bolaNome: undefined, prat: null, previa: null, provCh: null, comprou: false, ult: {} };
    const som = () => { try { api.som(); } catch (e) { /* sem som */ } };
    const mil = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, '.');
    const nomeJog = () => PERSONAGEM.apelido || PERSONAGEM.nome || '';
    const clube = () => { try { const I = C.info(); return (I && I.time && I.time.nome) || ''; } catch (e) { return ''; } };
    function fama() { try { const s = S(), P = s.dados.pro, sb = s.serieb; return P && P.clube && sb && sb.popularidade ? sb.popularidade.valor(P.clube) : 0; } catch (e) { return 0; } }
    function ultimoJogo() { try { const sb = C.SB(), R = sb && sb.resenha ? sb.resenha() : null, u = R && R.hist && R.hist.length ? R.hist[R.hist.length - 1] : null; return u ? (u.nos > u.eles ? 1 : u.nos < u.eles ? -1 : 0) : 0; } catch (e) { return 0; } }   // o último jogo da resenha: 1 vitória, -1 derrota, 0 empate ou nenhum
    const sorteia = (k) => { const Lf = FALAS[k]; let i = Math.floor(Math.random() * Lf.length); if (Lf.length > 1 && i === L.ult[k]) i = (i + 1) % Lf.length; L.ult[k] = i; return t(Lf[i], nomeJog(), clube()); };
    // ---------------------------------------------------------------- os dados (os mesmos campos da Golaço Esportes)
    const dd = () => S().dados;
    const DB = () => { const d = dd(); if (!d.bolas || !Array.isArray(d.bolas.tem)) d.bolas = { tem: [], usando: null }; return d.bolas; };
    const DC = () => { const d = dd(); if (!d.celeb || !Array.isArray(d.celeb.tem)) d.celeb = { tem: [], slots: ['aviao', 'joelhada'] }; if (!Array.isArray(d.celeb.slots)) d.celeb.slots = ['aviao', 'joelhada']; return d.celeb; };
    const DH = () => { const d = dd(); if (!d.chuteiras || !Array.isArray(d.chuteiras.tem)) d.chuteiras = { tem: [], usando: null }; return d.chuteiras; };
    const ap = () => (PERSONAGEM.aparencia || (PERSONAGEM.aparencia = {}));
    const BM = () => (typeof BolasMetro !== 'undefined' ? BolasMetro : null);
    const PASSOS = () => (window.ComemoraGrupo && window.ComemoraPassos) || {}, GRPS = () => Object.keys(PASSOS()).sort((a, b) => PASSOS()[a].preco - PASSOS()[b].preco), cel = (k) => CELEBRACOES[k] || PASSOS()[k] || CELEBRACOES.aviao;   // (8.19.0) as 30 em grupo (comemoraPassos.js)
    const CELS = () => Object.keys(CELEBRACOES).filter((k) => CELEBRACOES[k].metro).sort((a, b) => CELEBRACOES[a].preco - CELEBRACOES[b].preco);
    const CHS = () => CHUTEIRAS.map((c, i) => i).filter((i) => CHUTEIRAS[i].metro);
    function chOriginal() { const D = DH(); if (D.original == null) { const i = ap().chuteira, c = CHUTEIRAS[i]; D.original = i == null ? -1 : c && !c.loja ? i : 0; } return D.original; }   // a chuteira do criador, guardada na primeira vez (a mesma conta da Golaço)
    function calcar(nome) {
      const a = ap(), D = DH(); chOriginal();
      if (nome) { const i = CHUTEIRAS.findIndex((c) => c.loja && c.nome === nome); if (i < 0) return; a.chuteira = i; a.chuteiraNome = nome; D.usando = nome; }
      else { if (D.original >= 0) a.chuteira = D.original; else delete a.chuteira; delete a.chuteiraNome; D.usando = null; }
    }
    // ---------------------------------------------------------------- os desenhos do catálogo
    const copia = (cv, cls) => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); if (cls) c.className = cls; return c; };
    const ICH = {}, ICE = {};
    function iconeCh(i) { if (ICH[i]) return ICH[i]; const cv = document.createElement('canvas'); cv.width = 16; cv.height = 19; const g = cv.getContext('2d'); pintarChuteira(g, 0, 0, CHUTEIRAS[i]); g.fillStyle = CHUTEIRAS[i].sola || '#1c1c1f'; g.fillRect(0, 16, 16, 2); g.fillStyle = CHUTEIRAS[i].solaDet || CHUTEIRAS[i].sola || '#1c1c1f'; for (let x = 1; x < 16; x += 3) g.fillRect(x, 18, 2, 1); ICH[i] = cv; return cv; }
    // o bonequinho da comemoração: a pose do quadro em que os braços estão mais longe do corpo, desenhada de frente (os dois ossos de cada braço)
    function iconeCel(k) {
      if (ICE[k]) return ICE[k]; if (PASSOS()[k]) return (ICE[k] = window.ComemoraGrupo.icone(PASSOS()[k])); const c = CELEBRACOES[k], cv = document.createElement('canvas'); cv.width = 40; cv.height = 48; const g = cv.getContext('2d');
      let P = null, melhor = -1; for (let tt = 0.3; tt < c.dur - 0.2; tt += 0.1) { const q = celebPose(c, tt), v = Math.abs(q.aLz) + Math.abs(q.aRz) + Math.abs(q.aLx - 0.2) + Math.abs(q.aRx + 0.2) + Math.abs(q.pit || 0) * 2 + (q.y || 0) * 3; if (v > melhor) { melhor = v; P = q; } }
      const gz = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]], gx = (v, a) => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)];
      const inc = (P.pit || 0) + (P.lean || 0), corpo = (p) => { const r = gz([p[0], p[1] - 0.74, p[2]], inc); return [r[0], r[1] + 0.74 + (P.y || 0) * 0.6, r[2]]; };   // o tronco inclina em volta do quadril
      const tela = (p) => { const q = corpo(p); return [20 + (q[2] + q[0] * 0.55) * 19, 44 - q[1] * 20]; };
      const linha = (a, b, cor, w) => { const A = tela(a), B2 = tela(b); g.strokeStyle = cor; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B2[0], B2[1]); g.stroke(); };
      g.fillStyle = '#22364c'; g.fillRect(0, 0, 40, 48); g.fillStyle = '#3f9a52'; g.fillRect(0, 44, 40, 4);
      for (const [s, lz, j, lx] of [[-1, P.lLz, P.jL, P.lLx], [1, P.lRz, P.jR, P.lRx]]) { const q = [0, 0.74, s * 0.13], u = gx(gz([0, -0.34, 0], lz || 0), lx || 0), jo = [q[0] + u[0], q[1] + u[1], q[2] + u[2]], v = gx(gz([0, -0.38, 0], (lz || 0) + (j || 0)), lx || 0); linha(q, jo, '#f4f4ec', 3); linha(jo, [jo[0] + v[0], jo[1] + v[1], jo[2] + v[2]], '#f4f4ec', 3); }
      linha([0, 0.78, 0], [0, 1.3, 0], '#f26a1e', 6);
      for (const [s, az, ax, cz, cx] of [[-1, P.aLz, P.aLx, P.cL, P.cLx], [1, P.aRz, P.aRx, P.cR, P.cRx]]) { const o = [0, 1.27, s * 0.3], u = gz(gx([0, -0.3, 0], ax || 0), az || 0), e = [o[0] + u[0], o[1] + u[1], o[2] + u[2]], f = gz(gx([Math.cos(cx || 0) * Math.sin(cz || 0) * 0.27, -Math.cos(cx || 0) * Math.cos(cz || 0) * 0.27, -Math.sin(cx || 0) * 0.27], ax || 0), az || 0); linha(o, e, '#e8b48a', 3); linha(e, [e[0] + f[0], e[1] + f[1], e[2] + f[2]], '#e8b48a', 3); }
      const h = tela([0.02, 1.58, 0]); g.fillStyle = '#e8b48a'; g.fillRect(Math.round(h[0]) - 4, Math.round(h[1]) - 4, 8, 8); g.fillStyle = '#2a1a10'; g.fillRect(Math.round(h[0]) - 4, Math.round(h[1]) - 5, 8, 3);
      if (c.anda) { g.fillStyle = '#f2c230'; g.fillRect(31, 2, 7, 7); g.fillStyle = '#14202e'; g.fillRect(33, 4, 3, 3); }   // o quadradinho amarelo = você controla
      ICE[k] = cv; return cv;
    }
    function css() { if (document.getElementById('spCss')) return; const st = document.createElement('style'); st.id = 'spCss';
      st.textContent = '#rmP.sp .abas button{font-size:11px}#rmP.sp .corpo{min-height:0}#rmP.sp .det{flex:none;margin:0 10px 6px;box-sizing:border-box}#rmP.sp .det canvas{width:64px;height:64px;image-rendering:auto}#rmP.sp .det canvas.px{image-rendering:pixelated;height:76px}#rmP.sp .det canvas.cel{image-rendering:pixelated;width:60px;height:72px}'
        + '#rmP.sp .det .ds{color:#d8dee6;font-weight:600}#rmP.sp .cel canvas{width:48px;height:48px;image-rendering:auto}#rmP.sp .cel canvas.px{image-rendering:pixelated;height:57px}#rmP.sp .cel canvas.cel{image-rendering:pixelated;width:40px;height:48px}#rmP.sp .fala{min-height:32px;box-sizing:border-box}#rmP.sp .slots{flex:none;padding:0 10px 6px;color:#d8dee6}'
        + '@media (max-height:430px){#rmP.sp .det{padding:4px 6px}#rmP.sp .det canvas,#rmP.sp .det canvas.px,#rmP.sp .det canvas.cel{width:40px;height:48px}#rmP.sp .det .ds{display:none}}';
      document.head.appendChild(st); }
    // ---------------------------------------------------------------- a bola do pedestal, a parede de bolas, a câmera de cada seção
    function porBola(nome) {                                             // a bola girando no pedestal (uma textura por vez)
      const re = L.re, B = BM(); if (!re || !L.R || !B) return; const n = nome && B.tem(nome) ? nome : B.lista[0].nome; if (L.bolaNome === n && L.bolaM) return;
      tirarBola(); const m = B.malha(n, 0.3); if (!m) return; m.position.set(re.pedestal.x, re.pedestal.y, re.pedestal.z); m.rotation.z = 0.3; L.R.grupo.add(m); L.bolaM = m; L.bolaNome = n;
    }
    function tirarBola() { const m = L.bolaM; if (!m) return; if (m.parent) m.parent.remove(m); try { m.userData.descartar(); } catch (e) { /* nada */ } L.bolaM = null; L.bolaNome = undefined; }
    function porParede() {                                               // as 18 bolas das prateleiras numa malha só: a cor de cada triângulo vem do desenho da bola (a mesma função da textura)
      const re = L.re, B = BM(); if (!re || !L.R || !B || L.prat) return;
      const g0 = new THREE.IcosahedronGeometry(0.2, 2), base = g0.index ? g0.toNonIndexed() : g0, P0 = base.attributes.position, n = P0.count, N = re.prateleiras.length;
      const pos = new Float32Array(n * 3 * N), cor = new Float32Array(n * 3 * N), v = new THREE.Vector3(), e = new THREE.Euler();
      re.prateleiras.forEach((q, i) => { const f = B._DES[B.lista[i % B.lista.length].des]; e.set(i * 1.7, i * 2.3, i * 0.9); const o = i * n * 3;
        for (let k = 0; k < n; k += 3) { let cx = 0, cy = 0, cz = 0; for (let j = 0; j < 3; j++) { cx += P0.getX(k + j); cy += P0.getY(k + j); cz += P0.getZ(k + j); } const l = Math.hypot(cx, cy, cz) || 1, c = f([cx / l, cy / l, cz / l]);
          for (let j = 0; j < 3; j++) { v.set(P0.getX(k + j), P0.getY(k + j), P0.getZ(k + j)).applyEuler(e); const w = o + (k + j) * 3; pos[w] = v.x + q.x; pos[w + 1] = v.y + q.y; pos[w + 2] = v.z + q.z; cor[w] = c[0] / 255; cor[w + 1] = c[1] / 255; cor[w + 2] = c[2] / 255; } } });
      base.dispose(); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(cor, 3)); geo.computeVertexNormals();
      L.prat = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); L.R.grupo.add(L.prat);
    }
    function tirarParede() { const m = L.prat; if (!m) return; if (m.parent) m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); L.prat = null; }
    // a câmera de cada seção olha do sul e põe o assunto na metade ESQUERDA da tela (o painel ocupa a direita)
    function cam(aba) {
      const re = L.re; if (!re) return; let q;
      if (aba === 'bolas') q = { px: re.pedestal.x + 0.75, py: 1.75, pz: re.pedestal.z + 2.5, tx: re.pedestal.x + 0.75, ty: 1.2, tz: re.pedestal.z };
      else if (aba === 'chut') q = { px: re.chut.x + 0.5, py: 0.8, pz: re.chut.z + 1.45, tx: re.chut.x + 0.5, ty: 0.28, tz: re.chut.z - 0.5 };   // baixa e perto: os pés enchem a metade esquerda (fica entre o jogador e o espelho baixo)
      else { const cx = (re.campo.x0 + re.campo.x1) / 2 + 1.9; q = { px: cx, py: 2.7, pz: re.campo.z + 6.4, tx: cx, ty: 0.95, tz: re.campo.z }; }
      if (aba === 'grp') { const x = (re.campo.x0 + re.campo.x1) / 2; q = { px: x + 2.1, py: 2.45, pz: re.campo.z + 6.7, tx: x + 3.75, ty: 0.8, tz: re.campo.z }; }   // (8.19.0) a turma inteira na metade esquerda
      try { api.camCena(q); } catch (e) { /* nada */ }
    }
    function irSecao(aba) {                                              // o jogador vai para a seção (em pé, parado, virado para o que vai ver)
      const J = S().jog, re = L.re; if (!J || !re) return; soltar(); J.sentado = false; J.rota = null; J.andando = J.correndo = false; J.y = 0;
      if (aba === 'bolas') { J.x = re.pedestal.x - 1.25; J.z = re.pedestal.z - 0.7; J.yaw = J.yawAlvo = C.LESTE - 0.5; }   // atrás e ao lado do pedestal: a bola fica na frente dele, sem o rosto tapar a câmera
      else if (aba === 'chut') { J.x = re.chut.x; J.z = re.chut.z - 0.5; J.yaw = J.yawAlvo = C.SUL + 0.5; }
      else { J.x = re.campo.x0; J.z = re.campo.z; J.yaw = J.yawAlvo = 0; }
      cam(aba);
    }
    function provarCh(i) { if (L.provCh === i) return; L.provCh = i; try { api.refazerJogador(i == null ? undefined : { chuteira: i }); } catch (e) { console.warn('[Esporte] provar:', e); } }
    // ---------------------------------------------------------------- o teste da comemoração no gramado (as mesmas funções da partida)
    function posar(J, c, tt, P) {
      const m = J.m, r = m.raiz; aplicarPoseCeleb(m, c, P, tt < c.swing ? Math.sin(tt * 11) * 0.9 : 0, { x: J.x, y: 0, z: J.z }, -J.yaw); aplicarPoseCelebExtras(m, P);
      r.position.x = c.pivo ? r.position.x : J.x; r.position.z = c.pivo ? r.position.z : J.z; celebNoChao(m, c, tt, P);   // o assentamento: nada abaixo do piso, e só fica no ar nos pulos de verdade
    }
    // (8.19.0) a prévia das em grupo: você e os colegas do clube no gramado de teste (os bonecos nascem na primeira que você vê e saem com a loja)
    function turma(n) {
      const T0 = L.turma || (L.turma = []); let tm = null; if (T0.length < n) try { tm = C.SB() && C.SB().timeTreino ? C.SB().timeTreino() : null; } catch (e) { tm = null; }
      const eu = nomeJog(), el = tm && tm.elenco ? tm.elenco.filter((j) => j && j.nome !== eu && (j.pos || j.posicao) !== 'GK' && j.pele) : [], U = (tm && tm.uniforme) || { camisa: '#f26a1e', listra: '#f4f4f0', gola: '#f4f4f0', calcao: '#22364c', meia: '#22364c', sola: '#f4f4f0' };
      while (T0.length < n) { const i = T0.length, j = el[(i * 3 + 1) % Math.max(1, el.length)] || gerarAparencia(4400 + i * 17, typeof MundoGenero !== 'undefined' && MundoGenero.fem() ? 'F' : 'M');
        const m = makeAthlete({ camisa: U.camisa, listra: U.listra, gola: U.gola, numero: j.numero || i + 7, calcao: U.calcao, meia: U.meia, sola: U.sola, emblema: tm && tm.emblema, pele: j.pele, cabelo: j.cabelo, estilo: j.estilo || 0, barba: j.barba, rosto: j.rosto, labio: j.labio, corBarba: j.corBarba, manga: j.manga, meiao: j.meiao, chuteira: j.chuteira, nome: ' ', fundoNome: 'rgba(0,0,0,0)' });
        m.etiqueta.visible = false; ATLETAS.delete(m); L.R.grupo.add(m.raiz); T0.push(m); }   // (fora da lista de atletas: a cidade esconde quem não é dela)
      T0.forEach((m, i) => { m.raiz.visible = i < n; }); return T0.slice(0, n);
    }
    function semTurma() { for (const m of L.turma || []) { try { descartarBoneco(m.raiz); } catch (e) { /* nada */ } if (m.raiz.parent) m.raiz.parent.remove(m.raiz); } L.turma = null; }
    function verGrupo(k) {
      const J = S().jog, c = PASSOS()[k], re = L.re, CG = window.ComemoraGrupo; if (!c || !re || !J || !J.m) return; soltar(); const a = c.cam ? c.cam(c.icone).a || 0 : 0, ang = 1.27 - a, q = CG.medida(c, ang), lx = re.campo.x1 - re.campo.x0, lz = re.campo.z1 - re.campo.z0, esc = Math.min(1, lx / q.lx, (lz + 0.6) / q.lz);   // virados para a câmera (que olha do sul); as mais espalhadas encolhem para caber no gramado
      J.x = re.campo.x0; J.z = re.campo.z; J.yaw = J.yawAlvo = 0; J.andando = J.correndo = false;
      L.previa = { k, c, t: 0, g: true, esc0: J.m.raiz.scale.y, corpos: [J.m].concat(turma(c.n - 1)).map((m) => ({ m })), base: { x: (re.campo.x0 + re.campo.x1) / 2 - q.x * esc, y: 0, z: (re.campo.z0 + re.campo.z1) / 2 - q.z * esc, ang, esc } }; tickPrevia(0);
    }
    function soltar() {
      const J = S().jog; if (L.previa && L.previa.g && J && J.m) { if (L.re) { J.x = L.re.campo.x0; J.z = L.re.campo.z; } window.ComemoraGrupo.limpar(J.m, J.y || 0); J.m.raiz.scale.setScalar(L.previa.esc0); J.m.raiz.position.set(J.x, J.y || 0, J.z); for (const m of L.turma || []) m.raiz.visible = false; }
      L.previa = null; if (!J || !J.m) return; const m = J.m, r = m.raiz; r.rotation.order = 'XYZ'; r.rotation.x = 0; r.rotation.z = 0; r.position.y = J.y || 0; m.corpo.rotation.y = 0; m.corpo.rotation.z = 0;
      m.pernaE.rotation.x = 0; m.pernaD.rotation.x = 0; try { usarCotovelo(m.bracoE, 0, 0); usarCotovelo(m.bracoD, 0, 0); usarJoelhos(m, 0, 0); if (m.cabecaLigada) usarCabeca(m, 0); } catch (e) { /* nada */ }
    }
    function ver(k) {
      if (PASSOS()[k]) { verGrupo(k); return; }
      const J = S().jog, c = CELEBRACOES[k], re = L.re; if (!c || !re || !J) return; soltar();
      let dist = 0; for (let tt = 0; tt < c.dur; tt += 0.05) dist += celebVel(c, tt) * 0.05;
      J.x = re.campo.x0; J.z = re.campo.z; J.yaw = J.yawAlvo = 0; J.andando = J.correndo = false;
      L.previa = { k, c, t: 0, fator: dist > 0.1 ? Math.min(1, (re.campo.x1 - re.campo.x0) / dist) : 1 };
    }
    function tickPrevia(dt) {
      const Pv = L.previa, J = S().jog, re = L.re; if (!Pv || !J || !re) return; const c = Pv.c; if (!Pv.pausa) Pv.t += dt;   // (pausa: só para os testes)
      if (Pv.g) { if (c.flash && !Pv.pausa) for (const f of c.flash) if (Pv.t >= f && Pv.t - dt < f) window.ComemoraGrupo.flash(); window.ComemoraGrupo.quadro(c, Math.min(Pv.t, c.dur), Pv.corpos, Pv.base); J.x = J.m.raiz.position.x; J.z = J.m.raiz.position.z; if (J.m.sombra) J.m.sombra.visible = false; if (Pv.t >= c.dur + 0.5) soltar(); return; }   // (a sombra da cidade vai junto)
      const tt = Math.min(Pv.t, c.dur), v = celebVel(c, tt) * Pv.fator; J.yaw -= (c.giro || 0) * dt * 0.6; J.yawAlvo = J.yaw;
      J.x = Math.max(re.campo.x0 - 0.3, Math.min(re.campo.x1, J.x + Math.cos(J.yaw) * v * dt)); J.z = Math.max(re.campo.z0, Math.min(re.campo.z1, J.z - Math.sin(J.yaw) * v * dt));
      posar(J, c, tt, celebPose(c, tt));
      if (Pv.t >= c.dur + 0.2) { soltar(); J.x = re.campo.x0; J.z = re.campo.z; J.yaw = J.yawAlvo = 0; }
    }
    // ---------------------------------------------------------------- o painel
    function abrirPainel(aba0) {
      const U = M.roupas && M.roupas._ui; if (!U) return Promise.resolve(null); U.css(); css();
      const { el, bt } = U;
      return new Promise((fim) => {
        const raiz = el('div'); raiz.id = 'rmP'; raiz.className = 'sp'; const tp = el('div', 'tp'), h = el('h3', null, T(TX.loja)), gr = el('span', 'gr'), fala = el('div', 'fala'), abas = el('div', 'abas'), det = el('div', 'det'), sl = el('div', 'slots'), corpo = el('div', 'corpo'), msg = el('div', 'msg');
        let aba = aba0 || 'bolas', sel = null; const cels = new Map();
        const dizer = (txt) => { fala.innerHTML = ''; fala.style.display = txt ? '' : 'none'; if (!txt) return; fala.appendChild(el('b', null, T(TX.teo) + ':')); fala.appendChild(document.createTextNode(' ' + txt)); };
        const Pn = { raiz, dizer, fechar: () => { if (L.painel !== Pn) return; L.painel = null; raiz.remove(); fim(true); }, get aba() { return aba; }, get sel() { return sel; }, escolher: (k) => escolher(k), trocar: (a) => trocar(a) }; L.painel = Pn;
        tp.append(h, gr, bt(T(TX.fechar), Pn.fechar)); raiz.append(tp, fala, abas, det, sl, corpo, msg); dizer('');
        const B = BM(), Db = DB(), Dc = DC(), Dh = DH();
        const itens = () => (aba === 'bolas' ? (B ? B.lista.map((b) => b.nome) : []) : aba === 'chut' ? CHS() : aba === 'grp' ? GRPS() : CELS());
        const info = (k) => { if (aba === 'bolas') { const b = B.porNome[k]; return { nome: b.nome, preco: b.preco, tem: Db.tem.includes(k), uso: Db.usando === k }; }
          if (aba === 'chut') { const c = CHUTEIRAS[k]; return { nome: T(c.nome), preco: c.preco, tem: Dh.tem.includes(c.nome), uso: Dh.usando === c.nome }; }
          const c = cel(k); return { nome: T(c.nome), preco: c.preco, tem: Dc.tem.includes(k), uso: Dc.slots.includes(k) }; };
        const icone = (k, grande) => (aba === 'bolas' ? copia(B.icone(k, grande ? 96 : 64)) : aba === 'chut' ? copia(iconeCh(k), 'px') : copia(iconeCel(k), 'cel'));
        function mostrar() {                                             // o que o toque mostra no cenário: a bola no pedestal, a chuteira no pé, a comemoração no gramado
          if (aba === 'bolas') porBola(sel || Db.usando); else if (aba === 'chut') provarCh(sel != null ? sel : null); else if (sel) ver(sel);
        }
        function escolher(k) { const a = cels.get(sel); if (a) a.classList.remove('sel'); sel = k; const b = cels.get(k); if (b) b.classList.add('sel'); msg.textContent = ''; mostrar(); if (Math.random() < 0.5) dizer(sorteia(aba === 'bolas' ? 'bola' : aba === 'chut' ? 'chut' : aba === 'grp' ? 'grp' : 'cel')); detalhe(); }
        function trocar(a) { if (aba === a) return; aba = a; sel = null; msg.textContent = ''; provarCh(null); irSecao(aba); porBola(Db.usando); desenha(); corpo.scrollTop = 0; }
        function comprar() {
          const I = info(sel); if (I.tem) return; if (!C.pagar(I.preco)) { msg.textContent = T(TX.semGrana); dizer(sorteia('semGrana')); return; }
          L.comprou = true; try { Espectros.mover('confiante', 1, 'compra na loja de esportes'); } catch (e) { /* ok */ }
          if (aba === 'bolas') { Db.tem.push(sel); Db.usando = sel; }
          else if (aba === 'chut') { const nm = CHUTEIRAS[sel].nome; Dh.tem.push(nm); calcar(nm); L.provCh = undefined; provarCh(null); }
          else { Dc.tem.push(sel); if (!Dc.slots.includes(sel)) { const i = cel(Dc.slots[1]).loja && !cel(Dc.slots[0]).loja ? 0 : 1; Dc.slots[i] = sel; msg.textContent = t(TX.noBotao, i + 1); } }   // a comprada já entra num botão (troca primeiro uma das de graça)
          try { api.somDinheiro(); } catch (e) { /* sem som */ } C.gravar(); dizer(sorteia('compra')); desenha();
        }
        function usarBola(k) { Db.usando = k; C.gravar(); porBola(k || sel); desenha(); }
        function usarCh(nm) { calcar(nm); L.provCh = undefined; provarCh(nm ? null : sel); C.gravar(); desenha(); }
        function botao(i) { const k = sel; if (Dc.slots[1 - i] === k) Dc.slots[1 - i] = Dc.slots[i]; Dc.slots[i] = k; C.gravar(); desenha(); }
        function detalhe() {
          det.innerHTML = ''; if (sel == null) { det.style.display = 'none'; return; } det.style.display = '';
          const I = info(sel), tx = el('div', 'tx'), bs = el('div', 'bs'); det.appendChild(icone(sel, true)); tx.appendChild(el('b', null, I.nome)); tx.appendChild(el('span', 'pr', (I.tem ? T(TX.ehSua) : t(TX.fk, mil(I.preco))) + (aba === 'grp' ? ' · ' + t(TX.jogs, cel(sel).n) : '')));
          if (aba === 'bolas') { tx.appendChild(el('span', 'ds', T(B.porNome[sel].txt)));
            if (!I.tem) bs.appendChild(bt(T(TX.comprar), comprar, 'pri')); else if (I.uso) { const b = bt(T(TX.emJogo), () => {}, 'on'); b.disabled = true; bs.appendChild(b); bs.appendChild(bt(T(TX.padrao), () => usarBola(null))); } else bs.appendChild(bt(T(TX.usar), () => usarBola(sel), 'pri')); }
          else if (aba === 'chut') { const c = CHUTEIRAS[sel], nv = typeof NIVEIS_CHUTEIRA !== 'undefined' && NIVEIS_CHUTEIRA[c.nivel]; if (nv) { const s = el('span', 'ds', t(TX.nivel, T(nv.nome))); s.style.color = nv.cor; tx.appendChild(s); }
            if (!I.tem) bs.appendChild(bt(T(TX.comprar), comprar, 'pri')); else if (I.uso) { const b = bt(T(TX.noPe), () => {}, 'on'); b.disabled = true; bs.appendChild(b); bs.appendChild(bt(T(TX.tirar), () => usarCh(null))); } else bs.appendChild(bt(T(TX.calcar), () => usarCh(c.nome), 'pri')); }
          else { const c = cel(sel), sg = String(c.dur).replace('.', ','); tx.appendChild(el('span', 'ds', c.grupo ? (c.n > 2 ? t(TX.pessoas, c.n - 1, sg) : t(TX.pessoa1, sg)) : c.anda ? T(TX.controla) : t(TX.anim, String(c.dur).replace('.', ','))));
            bs.appendChild(bt(T(TX.ver), () => ver(sel)));
            if (!I.tem) bs.appendChild(bt(T(TX.comprar), comprar, 'pri')); else { bs.appendChild(bt(T(TX.b1), () => botao(0), Dc.slots[0] === sel ? 'on' : '')); bs.appendChild(bt(T(TX.b2), () => botao(1), Dc.slots[1] === sel ? 'on' : '')); } }
          tx.appendChild(bs); det.appendChild(tx);
        }
        function desenha() {
          gr.textContent = t(TX.fk, mil(dd().fakes | 0)); abas.innerHTML = ''; corpo.innerHTML = ''; cels.clear();
          for (const [k, rot] of [['bolas', T(TX.aBolas)], ['chut', T(TX.aChut)], ['cel', T(TX.aCel)], ['grp', T(TX.aGrp)]]) abas.appendChild(bt(rot, () => trocar(k), aba === k ? 'on' : ''));
          sl.textContent = aba === 'cel' || aba === 'grp' ? t(TX.slots, T(cel(Dc.slots[0]).nome), T(cel(Dc.slots[1]).nome)) : ''; sl.style.display = aba === 'cel' || aba === 'grp' ? '' : 'none';
          detalhe(); const g = el('div', 'grade');
          for (const k of itens()) { const I = info(k), b = el('button', 'cel' + (sel === k ? ' sel' : '') + (I.tem ? ' tem' : '') + (I.uso ? ' uso' : '')); b.type = 'button'; b.appendChild(icone(k)); b.appendChild(el('span', null, I.nome)); b.appendChild(el('em', null, I.tem ? T(TX.ehSua) : t(TX.fk, mil(I.preco)))); b.onclick = () => { som(); if (sel !== k) escolher(k); }; g.appendChild(b); cels.set(k, b); }
          corpo.appendChild(g);
        }
        C.raiz().appendChild(raiz); desenha();
      });
    }
    // ---------------------------------------------------------------- o atendimento (o vendedor ou um dos três pontos da loja)
    function falaChegada() { const f = fama(), u = ultimoJogo(); if (f >= 55 && Math.random() < 0.7) return sorteia('oiFama'); if (u > 0 && Math.random() < 0.5) return sorteia('oiVit'); if (u < 0 && Math.random() < 0.5) return sorteia('oiDer'); return sorteia('oi'); }
    async function atender(aba) {
      const re = L.re; if (!re || L.painel || L.ocupado) return; L.ocupado = true; L.comprou = false;
      if (M.roupas && M.roupas._L) M.roupas._L.sessao = true;           // os clientes saem de perto de onde ele prova (R.mtFluxo.reserva: o pedestal, o banco, o gramado)
      try {
        if (!aba) { try { await api.fala('mtAt', falaChegada()); } catch (e) { /* nada */ } try { Dialogo.esconder(); } catch (e) { /* nada */ } }
        await api.preto(true, 250); try { api.esconderHud(true); } catch (e) { /* nada */ }
        L.volta = { x: S().jog.x, z: S().jog.z, yaw: S().jog.yaw }; irSecao(aba || 'bolas'); porBola(DB().usando);
        await api.preto(false, 250);
        await abrirPainel(aba || 'bolas');
      } catch (e) { console.warn('[Esporte] atendimento:', e); }
      finally {                                                          // sempre devolve o jogador, a câmera e o direcional, mesmo com erro no meio
        if (L.painel) L.painel.fechar(); if (M.roupas && M.roupas._L) M.roupas._L.sessao = false;
        if (L.re) { try { await api.preto(true, 220); } catch (e) { /* nada */ } }
        soltar(); semTurma(); if (L.provCh != null) { L.provCh = undefined; provarCh(null); } L.provCh = null;
        const J = S().jog; if (J && L.volta && L.re) { J.x = L.volta.x; J.z = L.volta.z; J.yaw = J.yawAlvo = L.volta.yaw; J.y = 0; } L.volta = null;
        if (L.re) porBola(DB().usando);
        try { api.camCena(null); } catch (e) { /* nada */ } try { api.esconderHud(false); } catch (e) { /* nada */ }
        if (L.re) { try { await api.preto(false, 220); } catch (e) { /* nada */ } }
        L.ocupado = false;
      }
      if (!L.re || aba) return;
      try { await api.fala('mtAt', sorteia(L.comprou ? 'tchau' : 'tchauNada')); } catch (e) { /* nada */ } try { Dialogo.esconder(); } catch (e) { /* nada */ }
    }
    function entrou(R) { saiu(); L.R = R; L.re = R.mtEsp || null; if (!L.re) return; try { porParede(); porBola(DB().usando); } catch (e) { console.warn('[Esporte] vitrine:', e); } }
    function saiu() { if (L.painel) L.painel.fechar(); if (L.previa) soltar(); semTurma(); tirarBola(); tirarParede(); L.re = null; L.R = null; L.provCh = null; L.ocupado = false; }
    function tick(dt) { if (!L.re) return; if (L.bolaM) L.bolaM.rotation.y += dt * 0.7; if (L.previa) tickPrevia(dt); }
    return { entrou, saiu, tick, atender, _L: L, _ver: ver, _iconeCel: iconeCel };
  }
  window.FutebolJS.registrarFase({ id: 'esporteMetro', nome: 'Loja de esportes da cidade grande', nucleoMinimo: '8.0.49', iniciar: async () => {}, criar, _tx: TX });
})();
