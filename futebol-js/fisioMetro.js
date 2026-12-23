/* =====================================================================
   FUTEBOL JS · fisioMetro.js · (8.0.28, pedido do Herick) OS EXERCÍCIOS DA FISIOTERAPIA (a lesão da carreira: lesaoMetro.js)
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'fisioMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     sessao(o) → Promise<{ ok, cancelou }>: o lesaoMetro.js chama no ponto Fisioterapia do mapa (uma vez por semana).
   - A SESSÃO: 3 exercícios sorteados dos 8 (sem repetir), um depois do outro. Errar além da margem de um exercício termina a sessão
     (ok: false). Completar os 3: ok: true (a recuperação encurta 1 semana).
   - OS 8 EXERCÍCIOS (4 sistemas, cada um em 2 versões; feitos para serem DIFÍCEIS, com uma margem pequena de erro):
       · TEMPO (o cursor vai e volta; tocar com ele na faixa verde): agachamento com elástico (8 repetições, 2 erros) e elevação de
         panturrilha (10, a faixa anda sozinha e é menor, 2 erros). A faixa encolhe e o cursor acelera a cada acerto. Deixar o cursor
         passar 3 vezes sem tocar conta erro.
       · EQUILÍBRIO (o ponto escorrega para fora e o vento empurra; segurar o lado oposto ou arrastar o dedo para trazer de volta):
         prancha de equilíbrio (1D, 20 s) e apoio numa perna só no disco instável (2D, arrastando, 20 s). Fora do círculo verde, no
         máximo 2,5 s no total; encostar na borda é queda (erro na hora).
       · SEQUÊNCIA (memorizar e repetir os movimentos que acendem): mobilidade guiada (4 movimentos, sequências de 3 a 7) e
         coordenação com cones (6 cones, de 4 a 7, mais rápido). Uma vida: errou, a mesma sequência repete; errou de novo, acabou.
       · FORÇA (segurar para subir a barra, soltar para descer; manter dentro da faixa que anda): isometria de quadríceps e ponte de
         glúteo (faixa menor e mais rápida, com saltos). 18 s; é preciso juntar 11 s (isometria) ou 10 s (ponte) dentro da faixa.
   - A CENA (o.cena, do lesaoMetro.js): com ela o painel fica do lado direito e a sala da clínica aparece: cena.ex(id) antes de cada
     exercício (a estação, o boneco e a câmera), cena.q(id, estado) a cada quadro (o boneco faz o movimento com o estado do minijogo:
     a profundidade do agachamento, a inclinação no equilíbrio, o movimento que acendeu, a altura da barra) e cena.fim(id, ok).
   - Desempenho: só HTML e um canvas 2D pequeno (360 x 200, ampliado com pixel nítido); o laço de animação só existe com a tela aberta.
     Tudo dentro do #raizJogo (a área visível); os botões têm 48 px ou mais.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const T = (k) => (typeof window.T === 'function' ? window.T(k) : k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));

  const TX = {
    tit: X('Fisioterapia', 'Physio', 'Fisioterapia', 'Fisioterapia', 'Kiné'),
    sub: X('Lesão: {0}. Hoje são 3 exercícios. Complete os três para a recuperação ficar 1 semana mais curta. Errou além da margem, a sessão acaba.', 'Injury: {0}. Today there are 3 exercises. Complete all three to make your recovery 1 week shorter. Go past the margin of error and the session ends.', 'Lesión: {0}. Hoy son 3 ejercicios. Completa los tres para que la recuperación sea 1 semana más corta. Si superas el margen de error, la sesión termina.', 'Infortunio: {0}. Oggi ci sono 3 esercizi. Completali tutti e tre per accorciare il recupero di 1 settimana. Se superi il margine di errore, la seduta finisce.', 'Blessure : {0}. Aujourd’hui, 3 exercices. Réussis les trois pour raccourcir ta convalescence d’1 semaine. Si tu dépasses la marge d’erreur, la séance s’arrête.'),
    comecar: X('Começar', 'Start', 'Empezar', 'Inizia', 'Commencer'), agoraNao: X('Agora não', 'Not now', 'Ahora no', 'Non ora', 'Pas maintenant'), desistir: X('Desistir', 'Give up', 'Rendirse', 'Rinuncia', 'Abandonner'),
    seguinte: X('Próximo exercício', 'Next exercise', 'Siguiente ejercicio', 'Prossimo esercizio', 'Exercice suivant'), fechar: X('Fechar', 'Close', 'Cerrar', 'Chiudi', 'Fermer'),
    ex: X('Exercício {0} de 3', 'Exercise {0} of 3', 'Ejercicio {0} de 3', 'Esercizio {0} di 3', 'Exercice {0} sur 3'),
    margem: X('Margem: {0}', 'Margin: {0}', 'Margen: {0}', 'Margine: {0}', 'Marge : {0}'),
    vai: X('VAI!', 'GO!', '¡YA!', 'VIA!', 'GO !'),
    ok: X('Completou!', 'Completed!', '¡Completado!', 'Completato!', 'Réussi !'), nao: X('Não deu.', 'Not this time.', 'No salió.', 'Non ce l’hai fatta.', 'Raté.'),
    fimOk: X('Os 3 exercícios completos!', 'All 3 exercises completed!', '¡Los 3 ejercicios completados!', 'Tutti e 3 gli esercizi completati!', 'Les 3 exercices réussis !'),
    fimNao: X('A sessão acabou antes dos 3 exercícios.', 'The session ended before all 3 exercises.', 'La sesión terminó antes de los 3 ejercicios.', 'La seduta è finita prima dei 3 esercizi.', 'La séance s’est arrêtée avant les 3 exercices.'),
    // os rótulos dos controles e do placar
    agora: X('AGORA', 'NOW', 'AHORA', 'ORA', 'MAINTENANT'), esq: X('ESQUERDA', 'LEFT', 'IZQUIERDA', 'SINISTRA', 'GAUCHE'), dir: X('DIREITA', 'RIGHT', 'DERECHA', 'DESTRA', 'DROITE'),
    segurar: X('SEGURAR', 'HOLD', 'MANTENER', 'TIENI', 'MAINTENIR'), arraste: X('Arraste o dedo para equilibrar', 'Drag your finger to keep balance', 'Arrastra el dedo para equilibrar', 'Trascina il dito per stare in equilibrio', 'Fais glisser le doigt pour garder l’équilibre'),
    reps: X('Repetições: {0}/{1}', 'Reps: {0}/{1}', 'Repeticiones: {0}/{1}', 'Ripetizioni: {0}/{1}', 'Répétitions : {0}/{1}'), erros: X('Erros: {0}/{1}', 'Mistakes: {0}/{1}', 'Errores: {0}/{1}', 'Errori: {0}/{1}', 'Erreurs : {0}/{1}'),
    tempo: X('Tempo: {0} s', 'Time: {0} s', 'Tiempo: {0} s', 'Tempo: {0} s', 'Temps : {0} s'), fora: X('Fora: {0}/{1} s', 'Outside: {0}/{1} s', 'Fuera: {0}/{1} s', 'Fuori: {0}/{1} s', 'Dehors : {0}/{1} s'),
    dentro: X('Na faixa: {0}/{1} s', 'In the band: {0}/{1} s', 'En la franja: {0}/{1} s', 'Nella fascia: {0}/{1} s', 'Dans la zone : {0}/{1} s'),
    olhe: X('Olhe a sequência...', 'Watch the sequence...', 'Mira la secuencia...', 'Guarda la sequenza...', 'Regarde la séquence...'), repita: X('Sua vez: repita ({0}/{1})', 'Your turn: repeat ({0}/{1})', 'Tu turno: repite ({0}/{1})', 'Tocca a te: ripeti ({0}/{1})', 'À toi : répète ({0}/{1})'),
    rodada: X('Sequência {0} de {1}', 'Sequence {0} of {1}', 'Secuencia {0} de {1}', 'Sequenza {0} di {1}', 'Séquence {0} sur {1}'), vidas: X('Chances: {0}', 'Chances: {0}', 'Oportunidades: {0}', 'Possibilità: {0}', 'Essais : {0}'),
    // os motivos
    mErros: X('Errou demais o tempo.', 'Too many mistimed reps.', 'Demasiados errores de ritmo.', 'Troppi errori di tempo.', 'Trop d’erreurs de rythme.'),
    mQueda: X('Perdeu o equilíbrio e caiu.', 'Lost balance and fell.', 'Perdiste el equilibrio y caíste.', 'Hai perso l’equilibrio e sei caduto.', 'Tu as perdu l’équilibre et tu es tombé.'),
    mFora: X('Ficou tempo demais fora do equilíbrio.', 'Spent too long off balance.', 'Pasaste demasiado tiempo sin equilibrio.', 'Troppo tempo fuori equilibrio.', 'Trop de temps hors de l’équilibre.'),
    mSeq: X('Errou a sequência duas vezes.', 'Got the sequence wrong twice.', 'Fallaste la secuencia dos veces.', 'Hai sbagliato la sequenza due volte.', 'Tu t’es trompé deux fois de séquence.'),
    mForca: X('Não segurou tempo suficiente dentro da faixa.', 'Did not hold long enough inside the band.', 'No aguantaste lo suficiente dentro de la franja.', 'Non hai tenuto abbastanza nella fascia.', 'Pas assez de temps dans la zone.'),
    mDesistiu: X('Você desistiu do exercício.', 'You gave up on the exercise.', 'Abandonaste el ejercicio.', 'Hai rinunciato all’esercizio.', 'Tu as abandonné l’exercice.'),
  };
  const PADS_MOB = [X('Joelho', 'Knee', 'Rodilla', 'Ginocchio', 'Genou'), X('Quadril', 'Hip', 'Cadera', 'Anca', 'Hanche'), X('Tornozelo', 'Ankle', 'Tobillo', 'Caviglia', 'Cheville'), X('Coluna', 'Spine', 'Columna', 'Colonna', 'Dos')];
  const PADS_CONE = [X('Vermelho', 'Red', 'Rojo', 'Rosso', 'Rouge'), X('Azul', 'Blue', 'Azul', 'Blu', 'Bleu'), X('Amarelo', 'Yellow', 'Amarillo', 'Giallo', 'Jaune'), X('Verde', 'Green', 'Verde', 'Verde', 'Vert'), X('Laranja', 'Orange', 'Naranja', 'Arancione', 'Orange'), X('Roxo', 'Purple', 'Morado', 'Viola', 'Violet')];
  const COR_MOB = ['#e8742a', '#3f7ad0', '#3fa36a', '#a85ad0'], COR_CONE = ['#d83a3a', '#3a6ad8', '#e8c22a', '#3aa85a', '#f08a2a', '#8a4ad0'];

  // ------------------------------------------------------------------ OS 8 EXERCÍCIOS
  const EX = [
    { id: 'agacha', sis: 'tempo', nome: X('Agachamento com elástico', 'Banded squat', 'Sentadilla con banda', 'Squat con elastico', 'Squat avec élastique'),
      txt: X('O cursor vai e volta. Toque AGORA quando ele estiver na faixa verde: é o fundo do agachamento. 8 repetições; a faixa encolhe e o cursor acelera.', 'The cursor moves back and forth. Tap NOW when it is in the green band: that is the bottom of the squat. 8 reps; the band shrinks and the cursor speeds up.', 'El cursor va y vuelve. Toca AHORA cuando esté en la franja verde: es el fondo de la sentadilla. 8 repeticiones; la franja se achica y el cursor acelera.', 'Il cursore va avanti e indietro. Tocca ORA quando è nella fascia verde: è il fondo dello squat. 8 ripetizioni; la fascia si restringe e il cursore accelera.', 'Le curseur va et vient. Touche MAINTENANT quand il est dans la zone verte : c’est le bas du squat. 8 répétitions ; la zone rétrécit et le curseur accélère.'),
      cfg: { reps: 8, erros: 2, v0: 1.0, v1: 1.6, z0: 0.15, z1: 0.09, anda: 0 } },
    { id: 'pantu', sis: 'tempo', nome: X('Elevação de panturrilha', 'Calf raise', 'Elevación de talones', 'Sollevamento dei polpacci', 'Montée sur pointes'),
      txt: X('Toque AGORA com o cursor na faixa verde, no alto do movimento. 10 repetições; a faixa é pequena, anda sozinha e o cursor fica cada vez mais rápido.', 'Tap NOW with the cursor in the green band, at the top of the movement. 10 reps; the band is small, moves on its own and the cursor keeps getting faster.', 'Toca AHORA con el cursor en la franja verde, en lo alto del movimiento. 10 repeticiones; la franja es pequeña, se mueve sola y el cursor va cada vez más rápido.', 'Tocca ORA con il cursore nella fascia verde, in cima al movimento. 10 ripetizioni; la fascia è piccola, si muove da sola e il cursore è sempre più veloce.', 'Touche MAINTENANT avec le curseur dans la zone verte, en haut du mouvement. 10 répétitions ; la zone est petite, bouge toute seule et le curseur accélère.'),
      cfg: { reps: 10, erros: 2, v0: 1.3, v1: 2.1, z0: 0.11, z1: 0.07, anda: 0.22 } },
    { id: 'prancha', sis: 'equil', nome: X('Prancha de equilíbrio', 'Balance board', 'Tabla de equilibrio', 'Tavoletta propriocettiva', 'Planche d’équilibre'),
      txt: X('A prancha quer virar. Segure ESQUERDA ou DIREITA para trazer o ponto de volta ao meio. 20 s; no máximo 2,5 s fora da faixa verde. Bateu na borda, caiu.', 'The board wants to tip. Hold LEFT or RIGHT to bring the dot back to the middle. 20 s; at most 2.5 s outside the green band. Touch the edge and you fall.', 'La tabla quiere volcar. Mantén IZQUIERDA o DERECHA para traer el punto al centro. 20 s; como máximo 2,5 s fuera de la franja verde. Si tocas el borde, caes.', 'La tavoletta vuole ribaltarsi. Tieni SINISTRA o DESTRA per riportare il punto al centro. 20 s; al massimo 2,5 s fuori dalla fascia verde. Se tocchi il bordo, cadi.', 'La planche veut basculer. Maintiens GAUCHE ou DROITE pour ramener le point au centre. 20 s ; 2,5 s maximum hors de la zone verte. Si tu touches le bord, tu tombes.'),
      cfg: { dim: 1, dur: 20, raio: 0.32, foraMax: 2.5, inst: 0.8, push: 2.2, amort: 1.4, forca0: 0.8, forca1: 1.5 } },
    { id: 'disco', sis: 'equil', nome: X('Apoio numa perna no disco instável', 'Single-leg balance disc', 'Apoyo en una pierna sobre disco inestable', 'Appoggio su una gamba sul disco instabile', 'Appui sur une jambe sur disque instable'),
      txt: X('Numa perna só, em cima do disco. O ponto escorrega para todo lado: arraste o dedo para o lado contrário e mantenha ele no círculo verde. 20 s; no máximo 2,5 s fora. Bateu na borda, caiu.', 'On one leg, on the disc. The dot slides in every direction: drag your finger the other way and keep it in the green circle. 20 s; at most 2.5 s outside. Touch the edge and you fall.', 'En una sola pierna, sobre el disco. El punto se desliza a todos lados: arrastra el dedo al lado contrario y mantenlo en el círculo verde. 20 s; como máximo 2,5 s fuera. Si tocas el borde, caes.', 'Su una gamba sola, sul disco. Il punto scivola da tutte le parti: trascina il dito dalla parte opposta e tienilo nel cerchio verde. 20 s; al massimo 2,5 s fuori. Se tocchi il bordo, cadi.', 'Sur une jambe, sur le disque. Le point glisse dans tous les sens : fais glisser le doigt dans l’autre sens et garde-le dans le cercle vert. 20 s ; 2,5 s maximum dehors. Si tu touches le bord, tu tombes.'),
      cfg: { dim: 2, dur: 20, raio: 0.36, foraMax: 2.5, inst: 0.9, push: 2.2, amort: 1.4, forca0: 0.8, forca1: 1.6 } },
    { id: 'mobil', sis: 'seq', nome: X('Mobilidade guiada', 'Guided mobility', 'Movilidad guiada', 'Mobilità guidata', 'Mobilité guidée'),
      txt: X('O fisioterapeuta mostra os movimentos acendendo as partes do corpo. Repita na mesma ordem. 5 sequências, de 3 a 7 movimentos. Errou, a sequência repete uma vez; errou de novo, acabou.', 'The physio shows the movements by lighting up body parts. Repeat them in the same order. 5 sequences, from 3 to 7 moves. Get one wrong and it repeats once; wrong again and it is over.', 'El fisioterapeuta muestra los movimientos iluminando partes del cuerpo. Repítelos en el mismo orden. 5 secuencias, de 3 a 7 movimientos. Si fallas, la secuencia se repite una vez; si fallas otra vez, se acabó.', 'Il fisioterapista mostra i movimenti illuminando le parti del corpo. Ripetili nello stesso ordine. 5 sequenze, da 3 a 7 movimenti. Se sbagli, la sequenza si ripete una volta; se sbagli di nuovo, è finita.', 'Le kiné montre les mouvements en allumant les parties du corps. Répète-les dans le même ordre. 5 séquences, de 3 à 7 mouvements. Une erreur et la séquence est rejouée une fois ; une autre erreur et c’est fini.'),
      cfg: { pads: PADS_MOB, cores: COR_MOB, rodadas: [3, 4, 5, 6, 7], mostra: 0.55 } },
    { id: 'cones', sis: 'seq', nome: X('Coordenação com cones', 'Cone coordination', 'Coordinación con conos', 'Coordinazione con i coni', 'Coordination avec plots'),
      txt: X('Os cones acendem rápido, um de cada vez. Toque na mesma ordem. 4 sequências, de 4 a 7 cones. Uma chance extra no exercício todo.', 'The cones light up quickly, one at a time. Tap them in the same order. 4 sequences, from 4 to 7 cones. One extra chance for the whole exercise.', 'Los conos se encienden rápido, uno por vez. Tócalos en el mismo orden. 4 secuencias, de 4 a 7 conos. Una oportunidad extra en todo el ejercicio.', 'I coni si accendono veloci, uno alla volta. Toccali nello stesso ordine. 4 sequenze, da 4 a 7 coni. Una possibilità in più per tutto l’esercizio.', 'Les plots s’allument vite, un par un. Touche-les dans le même ordre. 4 séquences, de 4 à 7 plots. Un essai en plus pour tout l’exercice.'),
      cfg: { pads: PADS_CONE, cores: COR_CONE, rodadas: [4, 5, 6, 7], mostra: 0.38 } },
    { id: 'iso', sis: 'forca', nome: X('Isometria de quadríceps', 'Quadriceps isometric hold', 'Isometría de cuádriceps', 'Isometria del quadricipite', 'Isométrie du quadriceps'),
      txt: X('Segure para contrair e subir a barra; solte para ela descer. Mantenha a barra dentro da faixa verde, que se mexe. 18 s; junte 11 s dentro da faixa.', 'Hold to contract and raise the bar; release to let it drop. Keep the bar inside the green band, which moves. 18 s; collect 11 s inside the band.', 'Mantén para contraer y subir la barra; suelta para que baje. Mantén la barra dentro de la franja verde, que se mueve. 18 s; junta 11 s dentro de la franja.', 'Tieni premuto per contrarre e alzare la barra; lascia per farla scendere. Tieni la barra nella fascia verde, che si muove. 18 s; raccogli 11 s nella fascia.', 'Maintiens pour contracter et monter la barre ; relâche pour qu’elle descende. Garde la barre dans la zone verte, qui bouge. 18 s ; cumule 11 s dans la zone.'),
      cfg: { dur: 18, alvo: 11, faixa: 0.17, vel: 0.55, salto: 0, v: 0.4, k: 8 } },
    { id: 'ponte', sis: 'forca', nome: X('Ponte de glúteo', 'Glute bridge', 'Puente de glúteos', 'Ponte per i glutei', 'Pont fessier'),
      txt: X('Segure para subir o quadril e solte para descer. A faixa verde é estreita, anda rápido e às vezes dá um salto. 18 s; junte 10 s dentro dela.', 'Hold to lift your hips and release to lower them. The green band is narrow, moves fast and sometimes jumps. 18 s; collect 10 s inside it.', 'Mantén para subir la cadera y suelta para bajar. La franja verde es estrecha, se mueve rápido y a veces salta. 18 s; junta 10 s dentro.', 'Tieni premuto per alzare il bacino e lascia per abbassarlo. La fascia verde è stretta, si muove veloce e a volte salta. 18 s; raccogli 10 s dentro.', 'Maintiens pour lever le bassin et relâche pour le baisser. La zone verte est étroite, bouge vite et saute parfois. 18 s ; cumule 10 s dedans.'),
      cfg: { dur: 18, alvo: 10, faixa: 0.15, vel: 0.7, salto: 1, v: 0.4, k: 8 } },
  ];
  const MARGEM = { agacha: X('2 erros', '2 mistakes', '2 errores', '2 errori', '2 erreurs'), pantu: X('2 erros', '2 mistakes', '2 errores', '2 errori', '2 erreurs'), prancha: X('2,5 s fora', '2.5 s outside', '2,5 s fuera', '2,5 s fuori', '2,5 s dehors'),
    disco: X('2,5 s fora', '2.5 s outside', '2,5 s fuera', '2,5 s fuori', '2,5 s dehors'), mobil: X('1 chance extra', '1 extra chance', '1 oportunidad extra', '1 possibilità in più', '1 essai en plus'),
    cones: X('1 chance extra', '1 extra chance', '1 oportunidad extra', '1 possibilità in più', '1 essai en plus'), iso: X('7 s fora da faixa', '7 s outside the band', '7 s fuera de la franja', '7 s fuori dalla fascia', '7 s hors de la zone'),
    ponte: X('8 s fora da faixa', '8 s outside the band', '8 s fuera de la franja', '8 s fuori dalla fascia', '8 s hors de la zone') };

  const fmt = (s, ...a) => { let o = String(s); a.forEach((v, i) => { o = o.split('{' + i + '}').join(String(v)); }); return o; };
  const tt = (k, ...a) => fmt(T(k), ...a);
  const n1 = (v) => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');

  // ------------------------------------------------------------------ a tela
  function css() {
    if (document.getElementById('fsCss')) return;
    const st = document.createElement('style'); st.id = 'fsCss';
    st.textContent = '#fsOv{position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(8,12,16,.86);padding:calc(8px + env(safe-area-inset-top,0px)) max(10px,env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(10px,env(safe-area-inset-left,0px));box-sizing:border-box;font:600 13px/1.35 var(--font-body,sans-serif);color:#eef4f0}'
      + '#fsOv .cx{width:min(620px,100%);max-height:100%;overflow-y:auto;background:#12201a;border:3px solid #3fa36a;box-shadow:0 6px 0 rgba(0,0,0,.45);padding:10px 14px;box-sizing:border-box;display:flex;flex-direction:column;gap:8px}'
      + '#fsOv h3{margin:0;font:700 15px/1.2 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;color:#8fe0a4}#fsOv p{margin:0;white-space:pre-line}#fsOv .mg{color:#f2c230;font-weight:700}'
      + '#fsOv .lst{margin:0;padding-left:18px}#fsOv .ops{display:flex;gap:8px;flex-wrap:wrap}#fsOv button{min-height:48px;padding:6px 14px;font:700 13px/1.1 var(--font-display,monospace);letter-spacing:.04em;background:#1f3a2c;color:#eef4f0;border:2px solid #3fa36a;cursor:pointer;touch-action:manipulation}'
      + '#fsOv button.pri{background:#3fa36a;color:#0c1a12;border-color:#2a7a4a}#fsOv button:disabled{opacity:.45}#fsOv canvas{align-self:center;height:min(calc(36 * var(--avh,1vh)),300px);width:auto;max-width:100%;aspect-ratio:9/5;image-rendering:pixelated;background:#0c1612;border:2px solid #2a4a38;display:block;touch-action:none}'
      + '#fsOv .st{display:flex;gap:12px;flex-wrap:wrap;font:700 12px/1.2 var(--font-display,monospace)}#fsOv .ctl{display:flex;gap:8px}#fsOv .ctl button{flex:1 1 0;min-height:64px;font-size:15px;user-select:none;-webkit-user-select:none}'
      + '#fsOv .ctl button.on{background:#3fa36a;color:#0c1a12}#fsOv .pads{display:grid;gap:8px}#fsOv .pads button{min-height:52px;border-width:3px;color:#0c1a12;font-size:13px}#fsOv .pads button.on{filter:brightness(1.6);box-shadow:0 0 0 4px #f4f4f0 inset}'
      + '#fsOv.cena{justify-content:flex-end;background:linear-gradient(90deg,rgba(8,12,16,0) 0,rgba(8,12,16,0) 45%,rgba(8,12,16,.55) 100%);pointer-events:none}#fsOv.cena .cx{pointer-events:auto;width:min(420px,50vw);background:rgba(18,32,26,.95)}#fsOv.cena canvas{height:min(calc(26 * var(--avh,1vh)),180px)}'
      + '#fsOv .ct{font:700 32px/1 var(--font-display,monospace);text-align:center;color:#f2c230;min-height:32px}@media (max-height:420px){#fsOv .cx{gap:5px;padding:6px 10px}#fsOv .ctl button{min-height:52px}#fsOv canvas{height:min(calc(30 * var(--avh,1vh)),300px)}}';
    document.head.appendChild(st);
  }
  const raiz = () => document.getElementById('raizJogo') || document.body;
  function tela() { css(); let ov = document.getElementById('fsOv'); if (ov) ov.remove(); ov = document.createElement('div'); ov.id = 'fsOv'; const cx = document.createElement('div'); cx.className = 'cx'; ov.appendChild(cx); raiz().appendChild(ov); return { ov, cx }; }
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  function botoes(cx, ops) { const d = el('div', 'ops'); cx.appendChild(d); return new Promise((ok) => { ops.forEach((o, i) => { const b = el('button', o.pri ? 'pri' : '', o.t); b.type = 'button'; b.onclick = () => ok(i); d.appendChild(b); }); }); }

  // ------------------------------------------------------------------ o laço de um exercício: { canvas, st (placar), ctl (controles) } e o sistema
  function moldura(cx, E, i) {
    cx.replaceChildren(); cx.appendChild(el('h3', '', tt(TX.ex, i + 1) + ' · ' + T(E.nome)));
    const cv = document.createElement('canvas'); cv.width = 360; cv.height = 200; cx.appendChild(cv);
    const st = el('div', 'st'); cx.appendChild(st); const ct = el('div', 'ct', ''); cx.appendChild(ct);
    const ctl = el('div', 'ctl'); cx.appendChild(ctl);
    const sair = el('button', '', T(TX.desistir)); sair.type = 'button'; const so = el('div', 'ops'); so.appendChild(sair); cx.appendChild(so);
    return { cv, g: cv.getContext('2d'), st, ct, ctl, sair };
  }
  async function contagem(F, som) { for (const c of ['3', '2', '1']) { F.ct.textContent = c; if (som) som(); await esperar(600); } F.ct.textContent = T(TX.vai); setTimeout(() => { F.ct.textContent = ''; }, 500); }
  // roda o sistema: sis.tick(dt) devolve null (segue) | { ok, msg }; sis.draw(g) desenha
  function rodar(F, sis, cena, id) {
    return new Promise((fim) => {
      let t0 = performance.now(), vivo = true;
      const acabar = (r) => { if (!vivo) return; vivo = false; fim(r); };
      F.sair.onclick = () => acabar({ ok: false, msg: T(TX.mDesistiu) });
      const passo = (agora) => {
        if (!vivo) return; const dt = Math.min(0.05, (agora - t0) / 1000); t0 = agora;
        let r = null; try { r = sis.tick(dt); } catch (e) { console.warn('[Fisioterapia] exercício:', e); r = { ok: false, msg: '' }; }
        if (cena && sis.estado) try { cena.q(id, sis.estado()); } catch (e) { /* nada */ }   // (o boneco na sala faz o movimento: lesaoMetro.js)
        try { sis.draw(F.g); } catch (e) { /* nada */ }
        if (r) { acabar(r); return; } requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
  }
  // o fundo do canvas: o tapete da clínica
  function fundo(g) { g.fillStyle = '#0c1612'; g.fillRect(0, 0, 360, 200); g.fillStyle = '#12221a'; for (let y = 0; y < 200; y += 20) g.fillRect(0, y, 360, 1); for (let x = 0; x < 360; x += 20) g.fillRect(x, 0, 1, 200); }

  // ---- TEMPO
  function sisTempo(F, c, som) {
    const S = { pos: 0, dir: 1, reps: 0, erros: 0, zc: rnd(0.3, 0.7), passes: 0, flash: 0, flashCor: '', t: 0 };
    const vel = () => c.v0 + (c.v1 - c.v0) * (S.reps / c.reps), zw = () => c.z0 + (c.z1 - c.z0) * (S.reps / c.reps);
    const b = el('button', 'pri', T(TX.agora)); b.type = 'button'; F.ctl.appendChild(b);
    const errar = () => { S.erros++; S.flash = 0.35; S.flashCor = '#d83a3a'; };
    b.onpointerdown = (e) => { e.preventDefault(); const dentro = Math.abs(S.pos - S.zc) <= zw() / 2; S.passes = 0; if (dentro) { S.reps++; S.flash = 0.3; S.flashCor = '#3fa36a'; if (som) som(); if (!c.anda) S.zc = rnd(0.2, 0.8); } else errar(); };
    const placar = () => { F.st.textContent = tt(TX.reps, S.reps, c.reps) + '   ' + tt(TX.erros, S.erros, c.erros); };
    return {
      estado: () => ({ k: 1 - Math.min(1, Math.abs(S.pos - S.zc) / 0.45), hit: S.flash > 0 ? (S.flashCor === '#3fa36a' ? 1 : -1) : 0 }),
      tick(dt) {
        S.t += dt; S.pos += S.dir * vel() * dt * 2; if (S.pos >= 1) { S.pos = 2 - S.pos; S.dir = -1; S.passes++; } if (S.pos <= 0) { S.pos = -S.pos; S.dir = 1; S.passes++; }
        if (c.anda) S.zc = clamp(0.5 + Math.sin(S.t * 1.7) * c.anda + Math.sin(S.t * 0.63) * 0.12, zw() / 2, 1 - zw() / 2);
        if (S.passes >= 6) { S.passes = 0; errar(); }                   // 3 idas e voltas sem tocar
        if (S.flash > 0) S.flash -= dt; placar();
        if (S.erros > c.erros) return { ok: false, msg: T(TX.mErros) };
        if (S.reps >= c.reps) return { ok: true };
        return null;
      },
      draw(g) {
        fundo(g); const x0 = 30, w = 300, y = 90;
        g.fillStyle = '#26342c'; g.fillRect(x0, y, w, 24); g.fillStyle = '#3fa36a'; g.fillRect(x0 + (S.zc - zw() / 2) * w, y - 4, zw() * w, 32);
        g.fillStyle = '#f2c230'; g.fillRect(x0 + S.pos * w - 3, y - 12, 6, 48);
        if (S.flash > 0) { g.fillStyle = S.flashCor; g.fillRect(0, 0, 360, 6); g.fillRect(0, 194, 360, 6); }
        // o boneco (agachando com o cursor)
        const k = Math.abs(S.pos - S.zc) < zw() ? 1 : 0.4, cxp = 180, by = 175; g.fillStyle = '#e8c49a'; g.fillRect(cxp - 6, by - 52 + k * 10, 12, 12); g.fillStyle = '#3f7ad0'; g.fillRect(cxp - 8, by - 40 + k * 10, 16, 18); g.fillStyle = '#1c2a36'; g.fillRect(cxp - 8, by - 22 + k * 6, 6, 22 - k * 6); g.fillRect(cxp + 2, by - 22 + k * 6, 6, 22 - k * 6);
      },
    };
  }
  // ---- EQUILÍBRIO
  function sisEquil(F, c) {
    const S = { x: 0, y: 0, vx: 0, vy: 0, fx: 0, fy: 0, tf: 0, t: 0, fora: 0, px: 0, py: 0, push: 0 };
    let esq = false, dir = false, arr = null;
    if (c.dim === 1) {
      const be = el('button', '', T(TX.esq)), bd = el('button', '', T(TX.dir)); be.type = bd.type = 'button'; F.ctl.append(be, bd);
      const liga = (b, on, k) => { b.onpointerdown = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* nada */ } on(true); b.classList.add('on'); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { on(false); b.classList.remove('on'); }; };
      liga(be, (v) => { esq = v; }); liga(bd, (v) => { dir = v; });
    } else {
      F.ctl.appendChild(el('p', '', T(TX.arraste)));
      const cv = F.cv, pos = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 360, ((e.clientY - r.top) / r.height) * 200]; };
      cv.onpointerdown = (e) => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* nada */ } arr = pos(e); };
      cv.onpointermove = (e) => { if (arr) arr = pos(e); };
      cv.onpointerup = cv.onpointercancel = () => { arr = null; };
    }
    const R = 80;                                                       // o raio do disco (px); posição normalizada -1..1
    return {
      estado: () => ({ x: S.x, y: S.y }),
      tick(dt) {
        S.t += dt; S.tf -= dt; const k = S.t / c.dur, f = c.forca0 + (c.forca1 - c.forca0) * k;
        if (S.tf <= 0) { S.tf = rnd(0.35, 0.9); const a = rnd(0, Math.PI * 2); S.fx = Math.cos(a) * f * rnd(0.6, 1.2); S.fy = c.dim === 2 ? Math.sin(a) * f * rnd(0.6, 1.2) : 0; if (c.dim === 1) S.fx = (Math.random() < 0.5 ? -1 : 1) * f * rnd(0.6, 1.2); }
        let ux = 0, uy = 0;
        if (c.dim === 1) ux = (esq ? -1 : 0) + (dir ? 1 : 0);
        else if (arr) { const dx = (arr[0] - 180) / R, dy = (arr[1] - 100) / R, m = Math.hypot(dx, dy) || 1; ux = dx / Math.max(1, m); uy = dy / Math.max(1, m); }
        const ax = S.fx + c.inst * S.x + ux * c.push, ay = c.dim === 2 ? S.fy + c.inst * S.y + uy * c.push : 0;   // (o disco é instável: quanto mais longe do meio, mais ele puxa para fora)
        S.vx = (S.vx + ax * dt) * (1 - c.amort * dt); S.vy = (S.vy + ay * dt) * (1 - c.amort * dt); S.x += S.vx * dt; S.y += S.vy * dt;
        const r = Math.hypot(S.x, S.y);
        if (r > c.raio) S.fora += dt;
        F.st.textContent = tt(TX.tempo, Math.max(0, Math.ceil(c.dur - S.t))) + '   ' + tt(TX.fora, n1(S.fora), n1(c.foraMax));
        if (r >= 1) return { ok: false, msg: T(TX.mQueda) };
        if (S.fora > c.foraMax) return { ok: false, msg: T(TX.mFora) };
        if (S.t >= c.dur) return { ok: true };
        return null;
      },
      draw(g) {
        fundo(g); const cx = 180, cy = 100;
        if (c.dim === 1) {
          g.fillStyle = '#6a4a2a'; g.fillRect(cx - 160, cy + 22, 320, 10); g.fillStyle = '#26342c'; g.fillRect(cx - R * 2, cy - 6, R * 4, 12);
          g.fillStyle = '#3fa36a'; g.fillRect(cx - c.raio * R * 2, cy - 8, c.raio * R * 4, 16); g.fillStyle = '#d83a3a'; g.fillRect(cx - R * 2 - 4, cy - 12, 4, 24); g.fillRect(cx + R * 2, cy - 12, 4, 24);
          g.fillStyle = '#f2c230'; g.fillRect(cx + S.x * R * 2 - 6, cy - 14, 12, 28);
        } else {
          g.fillStyle = '#d83a3a'; g.beginPath(); g.arc(cx, cy, R + 3, 0, Math.PI * 2); g.fill(); g.fillStyle = '#26342c'; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#3fa36a'; g.beginPath(); g.arc(cx, cy, c.raio * R, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#f2c230'; g.fillRect(cx + S.x * R - 6, cy + S.y * R - 6, 12, 12);
          if (arr) { g.fillStyle = 'rgba(244,244,240,.6)'; g.fillRect(arr[0] - 3, arr[1] - 3, 6, 6); }
        }
      },
    };
  }
  // ---- SEQUÊNCIA
  function sisSeq(F, c, som) {
    F.cv.style.display = 'none';                                       // (a sequência acende nos próprios botões)
    const n = c.pads.length, grid = el('div', 'pads'); grid.style.gridTemplateColumns = 'repeat(' + (n > 4 ? 3 : 2) + ',1fr)'; F.ctl.appendChild(grid);
    const bs = c.pads.map((p, i) => { const b = el('button', '', T(p)); b.type = 'button'; b.style.background = c.cores[i]; b.style.borderColor = '#0c1a12'; b.disabled = true; grid.appendChild(b); return b; });
    const S = { rod: 0, vidas: 1, seq: [], fase: 'mostra', i: 0, t: 0.6, acende: -1, fim: null, desenhar: 0 };
    const nova = () => { S.seq = []; for (let k = 0; k < c.rodadas[S.rod]; k++) { let v; do v = Math.floor(Math.random() * n); while (k && v === S.seq[k - 1] && Math.random() < 0.6); S.seq.push(v); } };
    const mostrar = () => { S.fase = 'mostra'; S.i = 0; S.t = 0.7; S.acende = -1; for (const b of bs) b.disabled = true; };
    nova(); mostrar();
    bs.forEach((b, k) => { b.onpointerdown = (e) => {
      e.preventDefault(); if (S.fase !== 'vez') return; b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 160); S.toque = k; S.tToque = 0.45;
      if (k === S.seq[S.i]) { S.i++; if (som) som(); if (S.i >= S.seq.length) { S.rod++; if (S.rod >= c.rodadas.length) S.fim = { ok: true }; else { nova(); S.fase = 'pausa'; S.t = 0.7; for (const q of bs) q.disabled = true; } } }
      else if (S.vidas > 0) { S.vidas--; S.fase = 'pausa'; S.t = 0.9; S.errou = 0.6; for (const q of bs) q.disabled = true; }
      else S.fim = { ok: false, msg: T(TX.mSeq) };
    }; });
    return {
      estado: () => ({ pad: S.acende >= 0 ? S.acende : S.tToque > 0 ? S.toque : -1, errou: S.errou > 0 }),
      tick(dt) {
        if (S.tToque > 0) S.tToque -= dt;
        if (S.fim) return S.fim; S.t -= dt; if (S.errou > 0) S.errou -= dt;
        if (S.fase === 'pausa' && S.t <= 0) mostrar();
        else if (S.fase === 'mostra' && S.t <= 0) {
          if (S.acende >= 0) { bs[S.acende].classList.remove('on'); S.acende = -1; S.t = 0.14; S.i++; if (S.i >= S.seq.length) { S.fase = 'vez'; S.i = 0; for (const b of bs) b.disabled = false; } }
          else { S.acende = S.seq[S.i]; bs[S.acende].classList.add('on'); S.t = c.mostra; }
        }
        F.st.textContent = tt(TX.rodada, Math.min(S.rod + 1, c.rodadas.length), c.rodadas.length) + '   ' + tt(TX.vidas, S.vidas + 1) + '   ' + (S.fase === 'vez' ? tt(TX.repita, S.i, S.seq.length) : T(TX.olhe));
        return null;
      },
      draw(g) {
        fundo(g); const w = 300 / Math.max(4, c.pads.length), x0 = 180 - (w * c.pads.length) / 2;
        for (let k = 0; k < c.pads.length; k++) { g.fillStyle = k === S.acende ? '#f4f4f0' : c.cores[k]; g.fillRect(x0 + k * w + 6, 70, w - 12, 60); }
        if (S.errou > 0) { g.fillStyle = '#d83a3a'; g.fillRect(0, 0, 360, 6); g.fillRect(0, 194, 360, 6); }
        g.fillStyle = '#26342c'; for (let k = 0; k < S.seq.length; k++) g.fillRect(180 - S.seq.length * 9 + k * 18, 160, 12, 12);
        g.fillStyle = '#3fa36a'; for (let k = 0; k < (S.fase === 'vez' ? S.i : 0); k++) g.fillRect(180 - S.seq.length * 9 + k * 18, 160, 12, 12);
      },
    };
  }
  // ---- FORÇA
  function sisForca(F, c) {
    const S = { y: 0.2, vy: 0, t: 0, dentro: 0, bc: 0.5, salto: 0, segura: false };
    const b = el('button', 'pri', T(TX.segurar)); b.type = 'button'; F.ctl.appendChild(b);
    b.onpointerdown = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* nada */ } S.segura = true; b.classList.add('on'); };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { S.segura = false; b.classList.remove('on'); };
    return {
      estado: () => ({ y: S.y, dentro: Math.abs(S.y - S.bc) <= c.faixa / 2 }),
      tick(dt) {
        S.t += dt; S.vy += ((S.segura ? c.v : -c.v) - S.vy) * Math.min(1, c.k * dt); S.y = clamp(S.y + S.vy * dt, 0, 1); if (S.y === 0 || S.y === 1) S.vy = 0;
        S.bc = 0.5 + Math.sin(S.t * c.vel) * 0.22 + Math.sin(S.t * c.vel * 2.3 + 1) * 0.08 + S.salto;
        if (c.salto && Math.random() < dt * 0.35) S.salto = clamp(S.salto + (Math.random() < 0.5 ? -0.18 : 0.18), -0.15, 0.15);
        S.bc = clamp(S.bc, c.faixa / 2 + 0.04, 1 - c.faixa / 2 - 0.04);
        if (Math.abs(S.y - S.bc) <= c.faixa / 2) S.dentro += dt;
        F.st.textContent = tt(TX.tempo, Math.max(0, Math.ceil(c.dur - S.t))) + '   ' + tt(TX.dentro, n1(S.dentro), c.alvo);
        if (S.dentro >= c.alvo) return { ok: true };
        if (S.t >= c.dur || c.dur - S.t < c.alvo - S.dentro - 0.01) return { ok: false, msg: T(TX.mForca) };   // (já não dá mais tempo de juntar)
        return null;
      },
      draw(g) {
        fundo(g); const x = 160, w = 40, y0 = 20, h = 160;
        g.fillStyle = '#26342c'; g.fillRect(x, y0, w, h); g.fillStyle = '#3fa36a'; g.fillRect(x - 6, y0 + (1 - S.bc - c.faixa / 2) * h, w + 12, c.faixa * h);
        g.fillStyle = Math.abs(S.y - S.bc) <= c.faixa / 2 ? '#f2c230' : '#d8743a'; g.fillRect(x - 12, y0 + (1 - S.y) * h - 4, w + 24, 8);
        g.fillStyle = '#26342c'; g.fillRect(40, 180, 80, 8); g.fillStyle = '#3fa36a'; g.fillRect(40, 180, 80 * Math.min(1, S.dentro / c.alvo), 8);
      },
    };
  }
  const SIS = { tempo: sisTempo, equil: sisEquil, seq: sisSeq, forca: sisForca };

  // ------------------------------------------------------------------ A SESSÃO
  async function sessao(o) {
    o = o || {}; const som = o.som || null;
    const L = EX.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    const tres = o.forcar ? o.forcar.map((id) => EX.find((e) => e.id === id)).filter(Boolean) : L.slice(0, 3);
    const { ov, cx } = tela(); const cena = o.cena || null; if (cena) ov.classList.add('cena');
    try {
      cx.appendChild(el('h3', '', T(TX.tit))); cx.appendChild(el('p', '', tt(TX.sub, o.lesao || '')));
      const ul = el('ol', 'lst'); for (const E of tres) ul.appendChild(el('li', '', T(E.nome))); cx.appendChild(ul);
      if ((await botoes(cx, [{ t: T(TX.comecar), pri: true }, { t: T(TX.agoraNao) }])) !== 0) return { ok: false, cancelou: true };
      for (let i = 0; i < tres.length; i++) {
        const E = tres[i];
        if (cena) { ov.style.visibility = 'hidden'; try { await cena.ex(E.id); } catch (e) { console.warn('[Fisioterapia] cena:', e); } ov.style.visibility = ''; }   // (a sala: o aparelho do exercício, o boneco e a câmera)
        cx.replaceChildren(); cx.appendChild(el('h3', '', tt(TX.ex, i + 1) + ' · ' + T(E.nome))); cx.appendChild(el('p', '', T(E.txt))); cx.appendChild(el('p', 'mg', tt(TX.margem, T(MARGEM[E.id]))));
        if ((await botoes(cx, [{ t: T(TX.comecar), pri: true }, { t: T(TX.desistir) }])) !== 0) return { ok: false, feitos: i, msg: T(TX.mDesistiu) };
        const F = moldura(cx, E, i), sis = SIS[E.sis](F, E.cfg, som);
        sis.draw(F.g); await contagem(F, som);
        const r = await rodar(F, sis, cena, E.id);
        if (cena) try { cena.fim(E.id, r.ok); } catch (e) { /* nada */ }
        cx.replaceChildren(); cx.appendChild(el('h3', '', T(E.nome))); cx.appendChild(el('p', 'mg', T(r.ok ? TX.ok : TX.nao))); if (r.msg) cx.appendChild(el('p', '', r.msg));
        if (!r.ok) { cx.appendChild(el('p', '', T(TX.fimNao))); await botoes(cx, [{ t: T(TX.fechar), pri: true }]); return { ok: false, feitos: i, msg: r.msg }; }
        if (i < tres.length - 1) await botoes(cx, [{ t: T(TX.seguinte), pri: true }]);
      }
      cx.appendChild(el('p', '', T(TX.fimOk))); await botoes(cx, [{ t: T(TX.fechar), pri: true }]);
      return { ok: true, feitos: 3 };
    } finally { ov.remove(); }
  }

  window.FutebolJS.registrarFase({ id: 'fisioMetro', nome: 'Fisioterapia', nucleoMinimo: '8.0.28', iniciar: async () => {}, sessao, EX, _tx: TX, _sis: SIS });
})();
