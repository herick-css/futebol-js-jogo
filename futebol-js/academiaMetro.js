/* =====================================================================
   FUTEBOL JS · academiaMetro.js · (8.0.14) A ACADEMIA PULSO DA CIDADE GRANDE, POR DENTRO E OS TREINOS
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'academiaMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.acad): o lojasMetro.js pergunta construir() antes da planta antiga (14 x 10, que fica de reserva se
     este arquivo não vier); entrou(), saiu() e tick() vêm do metropole.js; a ação da recepção (FN_LOJA.mtAcademia) é recepcao().
     Inspirada na academia da cidadezinha (academia.js), maior e mais completa.
   - A SALA (18 x 14 desde a 8.0.48, cantos NE e SO recortados): na frente (sul) a RECEPÇÃO com a Tainá no balcão, o sofá de espera, a prateleira de
     suplementos e a geladeira de bebidas; a linha de CATRACAS com o vidro (z = 3,6): a da ESQUERDA é a entrada (só com o plano em dia),
     a da DIREITA é a saída (sempre deixa sair). Lá dentro: 5 esteiras e 4 bicicletas viradas para as TVs (norte), 3 supinos e a parede
     de halteres com o espelho (oeste), 4 colchonetes de abdominal (meio), 3 gaiolas de agachamento (leste), o canto de alongamento,
     os armários e o bebedouro.
   - O PLANO é MENSAL: 1.800 fakes por 30 dias (a da cidadezinha é 400 por semana). Pago na recepção, a catraca libera.
   - PERSONAL DE FORA: a Tainá conta que dá para trazer personal de fora. A FERNANDA (a da cidadezinha) vem treinar o jogador por uma
     semana: 900 fakes por 7 dias (pagamento semanal). Com ela, cada treino bem feito vale o DOBRO, e ela fica do lado do aparelho.
   - QUEM MORA JUNTO e veio junto (M.comp) treina junto: no aparelho do lado, fazendo o mesmo exercício. Não precisa pagar por ele(a):
     quando o jogador paga o plano (ou passa pela catraca com ela/ele sem plano), ela/ele diz "Deixa que eu pago o meu.", vai ao balcão,
     paga (o som do dinheiro) e diz "Prontinho.". Na cena do treino ficam os três: o jogador, quem veio junto e a Fernanda.
   - OS SEIS TREINOS (no máximo 3 por dia, somando a academia do CT; 30 min do relógio cada; deixam suado):
       ESTEIRA e AGACHAMENTO → VELOCIDADE · ABDOMINAL e BICICLETA → RESISTÊNCIA · SUPINO e ROSCA DIRETA → FORÇA. +0,1 no atributo.
       Esteira: a lona puxa para trás cada vez mais rápido; cada toque é uma passada. Chegou no fim da lona: cai.
       Abdominal: toque com o marcador na faixa verde para subir. 12 subidas, 3 erros = desiste.
       Supino: a barra pesa; toques rápidos empurram. 6 repetições; a barra parada no peito = alguém tira.
       Bicicleta: cada toque é uma pedalada; segure o giro na faixa verde até completar o tempo dentro dela.
       Agachamento: ele desce sozinho; toque quando o marcador estiver no verde (fundo certo) e depois empurre para subir. 6 repetições.
       Rosca direta: cada toque sobe o halter; tocar rápido demais balança o corpo (roubar a repetição). 8 repetições.
     Treino que deu errado não repete no mesmo dia. Quanto maior o atributo, mais difícil (até +25% no 10).
   - OS FREQUENTADORES: entram pela porta, passam a catraca da entrada (o braço abre), vão a um aparelho livre, treinam, às vezes trocam
     de aparelho ou bebem água, e saem pela catraca da saída. Mais gente de manhã cedo e à noite. Os aparelhos do jogador (e o do lado,
     quando alguém veio junto) ficam livres para ele.
   - Salva em metro.acad = { conheceu, ate, ferAte, ferVeio, parAte: { id: dia }, total, falhaDia, falhou: { tipo: 1 } }.
     O limite do dia é o mesmo da academia do CT (metro.treinoCont / metro.treinos).
   - C (o que vem do metropole.js): { api, M, T, t, dd, mt, card, avisoCard, pagar, gravar, acao, parCasa, K, pronto, pxl, PISO, sala }.
   (8.1.1, pedido do Herick) Fora do país a Fernanda não vem: o(a) personal da casa de cada país (PERS_LOCAL, pers()) rende +50% em vez
     do dobro, com as falas próprias. O mesmo contrato semanal (ferAte) e o nome guardado em acad.persLocal.
   (8.9.1) Os textos da recepção são de quem trabalha no país (txPers); acad.ferBR = a Fernanda já foi contratada no Brasil.
   - (8.4.22) falas e gostos da Violeta, do Índigo e do Breno.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const PRECO_MES = 1800, DIAS_MES = 30, PRECO_FER = 900, DIAS_FER = 7, TREINOS_DIA = 3, H_TREINO = 0.5, GANHO = 0.1, H_ABRE = 6, H_FECHA = 22.5;
  const ZC = 3.6, XE = -0.62, XS = 0.62;                                 // a linha das catracas, a pista da entrada (esquerda) e a da saída

  // ------------------------------------------------------------------ textos (pt, en, es, it, fr)
  const TX = {
    letreiro: X('ACADEMIA PULSO', 'PULSE GYM', 'GIMNASIO PULSO', 'PALESTRA PULSO', 'SALLE PULSO'), foco: X('FOCO', 'FOCUS', 'FOCO', 'FOCUS', 'FOCUS'), forca: X('FORÇA', 'STRENGTH', 'FUERZA', 'FORZA', 'FORCE'),
    pulso: X('PULSO', 'PULSE', 'PULSO', 'PULSO', 'PULSO'), bebidas: X('BEBIDAS', 'DRINKS', 'BEBIDAS', 'BEVANDE', 'BOISSONS'),
    tainaFalar: X('Falar com a Tainá', 'Talk to Tainá', 'Hablar con Tainá', 'Parla con Tainá', 'Parler à Tainá'), ferFalar: X('Falar com a Fernanda', 'Talk to Fernanda', 'Hablar con Fernanda', 'Parla con Fernanda', 'Parler à Fernanda'),
    nAluno: X('Aluno da academia', 'Gym member', 'Socio del gimnasio', 'Iscritto alla palestra', 'Membre de la salle'),
    travada: X('Catraca travada: pague o plano na recepção', 'Turnstile locked: pay for the plan at the front desk', 'Torniquete bloqueado: paga el plan en la recepción', 'Tornello bloccato: paga l’abbonamento alla reception', 'Tourniquet bloqué : paie l’abonnement à l’accueil'),
    ehSaida: X('Essa é a saída. Para entrar, use a catraca da esquerda.', 'That’s the exit. To go in, use the turnstile on the left.', 'Esa es la salida. Para entrar, usa el torniquete de la izquierda.', 'Quella è l’uscita. Per entrare, usa il tornello a sinistra.', 'C’est la sortie. Pour entrer, prends le tourniquet de gauche.'),
    ehEntrada: X('Essa é a entrada. Para sair, use a catraca da direita.', 'That’s the entrance. To leave, use the turnstile on the right.', 'Esa es la entrada. Para salir, usa el torniquete de la derecha.', 'Quella è l’entrata. Per uscire, usa il tornello a destra.', 'C’est l’entrée. Pour sortir, prends le tourniquet de droite.'),
    hoje: X('Treinos de hoje: {0}/{1}', 'Today’s workouts: {0}/{1}', 'Entrenamientos de hoy: {0}/{1}', 'Allenamenti di oggi: {0}/{1}', 'Entraînements du jour : {0}/{1}'),
    errou: X('Errou hoje: indisponível', 'Failed today: unavailable', 'Fallaste hoy: no disponible', 'Fallito oggi: non disponibile', 'Raté aujourd’hui : indisponible'),
    // os aparelhos
    esteira: X('Esteira (velocidade)', 'Treadmill (speed)', 'Cinta (velocidad)', 'Tapis (velocità)', 'Tapis (vitesse)'),
    bicicleta: X('Bicicleta (resistência)', 'Exercise bike (stamina)', 'Bicicleta (resistencia)', 'Cyclette (resistenza)', 'Vélo (endurance)'),
    abdominal: X('Abdominal (resistência)', 'Sit-ups (stamina)', 'Abdominales (resistencia)', 'Addominali (resistenza)', 'Abdos (endurance)'),
    supino: X('Supino (força)', 'Bench press (strength)', 'Press de banca (fuerza)', 'Panca piana (forza)', 'Développé couché (force)'),
    agachamento: X('Agachamento (velocidade)', 'Squat (speed)', 'Sentadilla (velocidad)', 'Squat (velocità)', 'Squat (vitesse)'),
    rosca: X('Rosca direta (força)', 'Biceps curl (strength)', 'Curl de bíceps (fuerza)', 'Curl con manubri (forza)', 'Curl biceps (force)'),
    tit_esteira: X('ESTEIRA · VELOCIDADE', 'TREADMILL · SPEED', 'CINTA · VELOCIDAD', 'TAPIS · VELOCITÀ', 'TAPIS · VITESSE'), tit_bicicleta: X('BICICLETA · RESISTÊNCIA', 'BIKE · STAMINA', 'BICICLETA · RESISTENCIA', 'CYCLETTE · RESISTENZA', 'VÉLO · ENDURANCE'),
    tit_abdominal: X('ABDOMINAL · RESISTÊNCIA', 'SIT-UPS · STAMINA', 'ABDOMINALES · RESISTENCIA', 'ADDOMINALI · RESISTENZA', 'ABDOS · ENDURANCE'), tit_supino: X('SUPINO · FORÇA', 'BENCH PRESS · STRENGTH', 'PRESS DE BANCA · FUERZA', 'PANCA PIANA · FORZA', 'DÉVELOPPÉ COUCHÉ · FORCE'),
    tit_agachamento: X('AGACHAMENTO · VELOCIDADE', 'SQUAT · SPEED', 'SENTADILLA · VELOCIDAD', 'SQUAT · VELOCITÀ', 'SQUAT · VITESSE'), tit_rosca: X('ROSCA DIRETA · FORÇA', 'BICEPS CURL · STRENGTH', 'CURL DE BÍCEPS · FUERZA', 'CURL CON MANUBRI · FORZA', 'CURL BICEPS · FORCE'),
    velocidade: X('Velocidade', 'Speed', 'Velocidad', 'Velocità', 'Vitesse'), resistencia: X('Resistência', 'Stamina', 'Resistencia', 'Resistenza', 'Endurance'), forca2: X('Força', 'Strength', 'Fuerza', 'Forza', 'Force'),
    // as regras de cada um
    in_esteira: X('A lona puxa você para trás, cada vez mais rápido. Cada toque é uma passada para a frente. Aguente {0} segundos sem chegar no fim da esteira!', 'The belt pulls you back, faster and faster. Each tap is a stride forward. Last {0} seconds without reaching the end of the treadmill!', 'La cinta te tira hacia atrás, cada vez más rápido. Cada toque es una zancada hacia adelante. ¡Aguanta {0} segundos sin llegar al final de la cinta!', 'Il nastro ti tira indietro, sempre più veloce. Ogni tocco è un passo avanti. Resisti {0} secondi senza arrivare in fondo al tapis!', 'Le tapis te tire en arrière, de plus en plus vite. Chaque toucher est une foulée en avant. Tiens {0} secondes sans arriver au bout du tapis !'),
    in_bicicleta: X('Cada toque é uma pedalada e o giro cai sozinho. Segure o giro na faixa verde: são {0} segundos lá dentro antes do tempo acabar.', 'Each tap is a pedal stroke and the cadence drops on its own. Keep it in the green band: {0} seconds in there before time runs out.', 'Cada toque es una pedalada y el ritmo baja solo. Mantén el ritmo en la franja verde: {0} segundos ahí antes de que se acabe el tiempo.', 'Ogni tocco è una pedalata e il ritmo cala da solo. Tieni il ritmo nella fascia verde: {0} secondi lì dentro prima che finisca il tempo.', 'Chaque toucher est un coup de pédale et la cadence baisse toute seule. Garde-la dans la zone verte : {0} secondes dedans avant la fin du temps.'),
    in_abdominal: X('O marcador vai e volta. Toque quando ele estiver na faixa verde para subir. Faça {0} abdominais; {1} erros e você desiste.', 'The marker goes back and forth. Tap when it’s in the green band to sit up. Do {0} sit-ups; {1} mistakes and you give up.', 'El marcador va y viene. Toca cuando esté en la franja verde para subir. Haz {0} abdominales; {1} errores y te rindes.', 'Il cursore va avanti e indietro. Tocca quando è nella fascia verde per salire. Fai {0} addominali; {1} errori e ti arrendi.', 'Le curseur va et vient. Touche quand il est dans la zone verte pour monter. Fais {0} abdos ; {1} erreurs et tu abandonnes.'),
    in_supino: X('A barra pesa para baixo. Toque rápido para empurrar até em cima. Faça {0} repetições e não deixe a barra parada no peito!', 'The bar pushes down. Tap fast to press it all the way up. Do {0} reps and don’t let the bar rest on your chest!', 'La barra empuja hacia abajo. Toca rápido para subirla del todo. Haz {0} repeticiones y no dejes la barra quieta en el pecho.', 'Il bilanciere spinge giù. Tocca veloce per spingerlo fino in cima. Fai {0} ripetizioni e non lasciarlo fermo sul petto!', 'La barre pèse vers le bas. Touche vite pour la pousser tout en haut. Fais {0} répétitions et ne la laisse pas posée sur ta poitrine !'),
    in_agachamento: X('A descida é automática. Toque quando o marcador estiver no verde (o fundo certo) e depois toque rápido para subir. Toque cedo demais é meia repetição; passou do verde, travou. Faça {0}; {1} erros e acabou.', 'The descent is automatic. Tap when the marker is in the green (the right depth), then tap fast to stand up. Too early is a half rep; past the green, you get stuck. Do {0}; {1} mistakes and it’s over.', 'La bajada es automática. Toca cuando el marcador esté en el verde (la profundidad justa) y luego toca rápido para subir. Muy pronto es media repetición; pasado el verde, te trabas. Haz {0}; {1} errores y se acabó.', 'La discesa è automatica. Tocca quando il cursore è nel verde (la profondità giusta), poi tocca veloce per risalire. Troppo presto è mezza ripetizione; oltre il verde, ti blocchi. Fanne {0}; {1} errori ed è finita.', 'La descente est automatique. Touche quand le curseur est dans le vert (la bonne profondeur), puis touche vite pour remonter. Trop tôt, c’est une demi-répétition ; après le vert, tu bloques. Fais-en {0} ; {1} erreurs et c’est fini.'),
    in_rosca: X('Cada toque sobe o halter. Toque no ritmo: rápido demais (ou com o halter descendo) balança o corpo; devagar demais, o halter cai. Faça {0} repetições; {1} balanços e acabou.', 'Each tap lifts the dumbbell. Keep a steady rhythm: too fast (or while it is coming down) swings your body; too slow and the dumbbell drops. Do {0} reps; {1} swings and it’s over.', 'Cada toque sube la mancuerna. Toca con ritmo: demasiado rápido (o mientras baja) balancea el cuerpo; demasiado lento, la mancuerna cae. Haz {0} repeticiones; {1} balanceos y se acabó.', 'Ogni tocco solleva il manubrio. Tieni il ritmo: troppo veloce (o mentre scende) fa oscillare il corpo; troppo lento, il manubrio cade. Fai {0} ripetizioni; {1} oscillazioni ed è finita.', 'Chaque toucher monte l’haltère. Garde le rythme : trop vite (ou pendant la descente) le corps balance ; trop lent, l’haltère retombe. Fais {0} répétitions ; {1} balancements et c’est fini.'),
    comecar: X('Começar', 'Start', 'Empezar', 'Inizia', 'Commencer'), agoraNao: X('Agora não', 'Not now', 'Ahora no', 'Non ora', 'Pas maintenant'), toque: X('TOQUE!', 'TAP!', '¡TOCA!', 'TOCCA!', 'TOUCHE !'), vai: X('VAI!', 'GO!', '¡YA!', 'VIA!', 'GO !'),
    comFer: X('Com a Fernanda: ganho em dobro!', 'With Fernanda: double gains!', 'Con Fernanda: ¡ganancia doble!', 'Con Fernanda: guadagno doppio!', 'Avec Fernanda : gain doublé !'),
    kmh: X('{0} km/h', '{0} km/h', '{0} km/h', '{0} km/h', '{0} km/h'), seg: X('{0} s', '{0} s', '{0} s', '{0} s', '{0} s'),
    hAbd: X('Abdominais: {0}/{1} · erros: {2}/{3}', 'Sit-ups: {0}/{1} · mistakes: {2}/{3}', 'Abdominales: {0}/{1} · errores: {2}/{3}', 'Addominali: {0}/{1} · errori: {2}/{3}', 'Abdos : {0}/{1} · erreurs : {2}/{3}'),
    hReps: X('Repetições: {0}/{1}', 'Reps: {0}/{1}', 'Repeticiones: {0}/{1}', 'Ripetizioni: {0}/{1}', 'Répétitions : {0}/{1}'),
    hRepsE: X('Repetições: {0}/{1} · erros: {2}/{3}', 'Reps: {0}/{1} · mistakes: {2}/{3}', 'Repeticiones: {0}/{1} · errores: {2}/{3}', 'Ripetizioni: {0}/{1} · errori: {2}/{3}', 'Répétitions : {0}/{1} · erreurs : {2}/{3}'),
    hBic: X('No verde: {0} de {1} s', 'In the green: {0} of {1} s', 'En el verde: {0} de {1} s', 'Nel verde: {0} su {1} s', 'Dans le vert : {0} sur {1} s'),
    raso: X('Raso! Desça mais.', 'Too shallow! Go lower.', '¡Muy arriba! Baja más.', 'Troppo alto! Scendi di più.', 'Pas assez bas ! Descends plus.'), travou: X('Travou no fundo!', 'Stuck at the bottom!', '¡Te trabaste abajo!', 'Bloccato in basso!', 'Bloqué en bas !'),
    balancou: X('Balançou o corpo!', 'You swung your body!', '¡Balanceaste el cuerpo!', 'Hai fatto oscillare il corpo!', 'Tu as balancé le corps !'),
    ganho: X('+{0} em {1} ({2} para {3})', '+{0} in {1} ({2} to {3})', '+{0} en {1} ({2} a {3})', '+{0} in {1} (da {2} a {3})', '+{0} en {1} ({2} à {3})'),
    noMax: X('{0} já está no máximo (10).', '{0} is already maxed out (10).', '{0} ya está al máximo (10).', '{0} è già al massimo (10).', '{0} est déjà au maximum (10).'),
    semGanho: X('Sem ganho nesse treino. Amanhã tem mais!', 'No gain from this workout. Tomorrow’s another day!', 'Sin ganancia en este entrenamiento. ¡Mañana hay más!', 'Nessun guadagno da questo allenamento. Domani si riprova!', 'Pas de gain sur cet entraînement. Demain, ça repart !'),
    resultado: X('Treino feito', 'Workout done', 'Entrenamiento hecho', 'Allenamento fatto', 'Entraînement terminé'), ok: X('Continuar', 'Continue', 'Continuar', 'Continua', 'Continuer'),
    totalHoje: X('Treinos de hoje: {0} de {1}.', 'Workouts today: {0} of {1}.', 'Entrenamientos de hoy: {0} de {1}.', 'Allenamenti di oggi: {0} su {1}.', 'Entraînements du jour : {0} sur {1}.'),
    // o jogador
    jaFez: X('Já fiz os {0} treinos de hoje. Descansar também é treino!', 'I’ve done today’s {0} workouts. Resting is training too!', 'Ya hice los {0} entrenamientos de hoy. ¡Descansar también es entrenar!', 'Ho già fatto i {0} allenamenti di oggi. Anche riposare è allenarsi!', 'J’ai fait les {0} entraînements du jour. Se reposer, c’est aussi s’entraîner !'),
    jaErrei: X('Já errei nesse aparelho hoje. Melhor tentar outro ou voltar amanhã.', 'I already failed on this machine today. Better try another one or come back tomorrow.', 'Ya fallé en este aparato hoy. Mejor probar otro o volver mañana.', 'Ho già sbagliato su questo attrezzo oggi. Meglio provarne un altro o tornare domani.', 'J’ai déjà raté sur cet appareil aujourd’hui. Mieux vaut en essayer un autre ou revenir demain.'),
    quaseFecha: X('Já está quase na hora de fechar: não dá tempo de outro treino.', 'It’s almost closing time: there’s no time for another workout.', 'Ya casi es hora de cerrar: no da tiempo para otro entrenamiento.', 'È quasi ora di chiudere: non c’è tempo per un altro allenamento.', 'C’est presque l’heure de fermer : pas le temps pour un autre entraînement.'),
    venceu: X('Meu plano venceu. Preciso renovar com a Tainá, na recepção.', 'My plan expired. I need to renew it with Tainá at the front desk.', 'Mi plan venció. Tengo que renovarlo con Tainá en la recepción.', 'Il mio abbonamento è scaduto. Devo rinnovarlo con Tainá alla reception.', 'Mon abonnement a expiré. Je dois le renouveler avec Tainá à l’accueil.'),
    ufa: X('Ufa! Mandei bem!', 'Phew! Nailed it!', '¡Uf! ¡Me salió bien!', 'Uff! Ce l’ho fatta!', 'Ouf ! Bien joué !'),
    putz: X('Putz... não deu dessa vez.', 'Ugh... not this time.', 'Uf... esta vez no salió.', 'Uffa... stavolta non è andata.', 'Zut... pas cette fois.'),
    // a Tainá (recepção)
    t_oi: X('Oi, bem-vindo à Pulso! Eu sou a Tainá, da recepção.|Oi, bem-vinda à Pulso! Eu sou a Tainá, da recepção.', 'Hi, welcome to Pulse! I’m Tainá, from the front desk.|Hi, welcome to Pulse! I’m Tainá, from the front desk.', '¡Hola, bienvenido a Pulso! Soy Tainá, de la recepción.|¡Hola, bienvenida a Pulso! Soy Tainá, de la recepción.', 'Ciao, benvenuto alla Pulso! Sono Tainá, della reception.|Ciao, benvenuta alla Pulso! Sono Tainá, della reception.', 'Salut, bienvenue à Pulso ! Je suis Tainá, de l’accueil.|Salut, bienvenue à Pulso ! Je suis Tainá, de l’accueil.'),
    t_plano: X('Aqui o plano é mensal: {0} fakes por 30 dias. Pagou, a catraca da esquerda libera.', 'Here the plan is monthly: {0} fakes for 30 days. Once you pay, the left turnstile lets you in.', 'Aquí el plan es mensual: {0} fakes por 30 días. Pagas y el torniquete de la izquierda te deja pasar.', 'Qui l’abbonamento è mensile: {0} fakes per 30 giorni. Paghi e il tornello a sinistra ti fa entrare.', 'Ici, l’abonnement est mensuel : {0} fakes pour 30 jours. Tu paies et le tourniquet de gauche te laisse passer.'),
    t_aparelhos: X('Lá dentro tem esteira, bicicleta, abdominal, supino, agachamento e rosca direta. Até 3 treinos por dia, combinado?', 'Inside there’s a treadmill, bikes, sit-ups, bench press, squats and biceps curls. Up to 3 workouts a day, deal?', 'Adentro hay cinta, bicicleta, abdominales, press de banca, sentadillas y curl de bíceps. Hasta 3 entrenamientos por día, ¿vale?', 'Dentro ci sono tapis, cyclette, addominali, panca piana, squat e curl. Fino a 3 allenamenti al giorno, d’accordo?', 'À l’intérieur, il y a tapis, vélo, abdos, développé couché, squat et curl biceps. Jusqu’à 3 entraînements par jour, d’accord ?'),
    t_personal: X('Ah, e aqui você pode trazer personal de fora para treinar você. A semana do personal é {0} fakes, paga por semana.', 'Oh, and here you can bring an outside personal trainer to train you. The trainer’s week is {0} fakes, paid weekly.', 'Ah, y aquí puedes traer un entrenador personal de fuera. La semana del entrenador cuesta {0} fakes, pago semanal.', 'Ah, e qui puoi portare un personal trainer da fuori. La settimana del personal costa {0} fakes, pagata a settimana.', 'Ah, et ici tu peux amener un coach personnel de l’extérieur. La semaine du coach coûte {0} fakes, payée chaque semaine.'),
    t_menu: X('Tainá, da recepção', 'Tainá, front desk', 'Tainá, de la recepción', 'Tainá, della reception', 'Tainá, de l’accueil'),
    t_vale: X('Seu plano vale até {0}.', 'Your plan is valid until {0}.', 'Tu plan vale hasta {0}.', 'Il tuo abbonamento vale fino al {0}.', 'Ton abonnement est valable jusqu’au {0}.'),
    t_semPlano: X('Você está sem plano.', 'You don’t have a plan.', 'No tienes plan.', 'Non hai un abbonamento.', 'Tu n’as pas d’abonnement.'),
    t_ferAte: X('Fernanda com você até {0}.', 'Fernanda with you until {0}.', 'Fernanda contigo hasta {0}.', 'Fernanda con te fino al {0}.', 'Fernanda avec toi jusqu’au {0}.'),
    o_pagar: X('Pagar o plano mensal', 'Pay the monthly plan', 'Pagar el plan mensual', 'Paga l’abbonamento mensile', 'Payer l’abonnement mensuel'), o_renovar: X('Renovar o plano', 'Renew the plan', 'Renovar el plan', 'Rinnova l’abbonamento', 'Renouveler l’abonnement'),
    o_personal: X('Trazer um personal de fora', 'Bring an outside trainer', 'Traer un entrenador de fuera', 'Portare un personal da fuori', 'Amener un coach de l’extérieur'), o_renFer: X('Mais uma semana com a Fernanda', 'Another week with Fernanda', 'Otra semana con Fernanda', 'Un’altra settimana con Fernanda', 'Une semaine de plus avec Fernanda'),
    o_ficha: X('Ver minha ficha', 'See my sheet', 'Ver mi ficha', 'Vedi la mia scheda', 'Voir ma fiche'), o_tchau: X('Tchau', 'Bye', 'Chao', 'Ciao', 'Salut'),
    o_par: X('Plano de {0}', '{0}’s plan', 'Plan de {0}', 'Abbonamento di {0}', 'Abonnement de {0}'),
    fk: X('{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'), fkSem: X('{0} fakes por semana', '{0} fakes a week', '{0} fakes por semana', '{0} fakes a settimana', '{0} fakes par semaine'),
    t_pago: X('Prontinho! Seu plano vale até {0}. A catraca da esquerda já libera você.', 'All set! Your plan is valid until {0}. The left turnstile will let you in now.', '¡Listo! Tu plan vale hasta {0}. El torniquete de la izquierda ya te deja pasar.', 'Fatto! Il tuo abbonamento vale fino al {0}. Il tornello a sinistra ora ti fa entrare.', 'C’est bon ! Ton abonnement est valable jusqu’au {0}. Le tourniquet de gauche te laisse passer.'),
    t_semGrana: X('Ih, não passou... São {0} fakes.', 'Oops, it didn’t go through... It’s {0} fakes.', 'Uy, no pasó... Son {0} fakes.', 'Ops, non è passato... Sono {0} fakes.', 'Oups, ça n’est pas passé... C’est {0} fakes.'),
    t_tchau: X('Bom treino! Qualquer coisa, eu tô aqui.', 'Have a good workout! I’m here if you need anything.', '¡Buen entrenamiento! Cualquier cosa, estoy aquí.', 'Buon allenamento! Per qualsiasi cosa, sono qui.', 'Bon entraînement ! Au besoin, je suis là.'),
    t_planoPrimeiro: X('Primeiro o seu plano, tá? Depois a gente acerta o personal.', 'Your plan first, okay? Then we sort out the trainer.', 'Primero tu plan, ¿sí? Después arreglamos el entrenador.', 'Prima il tuo abbonamento, ok? Poi sistemiamo il personal.', 'D’abord ton abonnement, d’accord ? Ensuite on règle le coach.'),
    t_quem: X('Você já tem alguém em mente?', 'Do you have someone in mind?', '¿Ya tienes a alguien en mente?', 'Hai già qualcuno in mente?', 'Tu as déjà quelqu’un en tête ?'),
    j_ferConhece: X('Tenho! A Fernanda, a minha personal lá da cidadezinha.', 'I do! Fernanda, my trainer back in the small town.', '¡Sí! Fernanda, mi entrenadora del pueblito.', 'Sì! Fernanda, la mia personal del paesino.', 'Oui ! Fernanda, ma coach de la petite ville.'),
    j_ferNova: X('Ouvi falar de uma personal ótima lá da cidadezinha: a Fernanda.', 'I heard about a great trainer back in the small town: Fernanda.', 'Oí hablar de una entrenadora genial del pueblito: Fernanda.', 'Ho sentito parlare di una personal bravissima del paesino: Fernanda.', 'J’ai entendu parler d’une super coach de la petite ville : Fernanda.'),
    t_ferQ: X('Fernanda, então. Uma semana com ela?', 'Fernanda it is. One week with her?', 'Fernanda, entonces. ¿Una semana con ella?', 'Fernanda, allora. Una settimana con lei?', 'Fernanda, alors. Une semaine avec elle ?'),
    o_chamarFer: X('Chamar a Fernanda', 'Call Fernanda', 'Llamar a Fernanda', 'Chiama Fernanda', 'Appeler Fernanda'),
    t_ferPago: X('Fechado! Já liguei para ela. Ela está vindo.', 'Done! I’ve called her. She’s on her way.', '¡Listo! Ya la llamé. Está viniendo.', 'Fatto! L’ho già chiamata. Sta arrivando.', 'C’est fait ! Je l’ai appelée. Elle arrive.'),
    t_ferAcabou: X('A semana da Fernanda acabou. Quer mais uma? São {0} fakes.', 'Fernanda’s week is over. Want another one? It’s {0} fakes.', 'La semana de Fernanda terminó. ¿Quieres otra? Son {0} fakes.', 'La settimana di Fernanda è finita. Ne vuoi un’altra? Sono {0} fakes.', 'La semaine de Fernanda est finie. Tu en veux une autre ? C’est {0} fakes.'),
    t_ferFolga: X('A Fernanda só vem das 7h às 21h. Amanhã cedo ela está aqui.', 'Fernanda only comes from 7 a.m. to 9 p.m. She’ll be here early tomorrow.', 'Fernanda solo viene de 7 a 21 h. Mañana temprano está aquí.', 'Fernanda viene solo dalle 7 alle 21. Domattina presto è qui.', 'Fernanda ne vient que de 7 h à 21 h. Demain matin, elle sera là.'),
    t_parVai: X('Pode deixar.', 'Sure thing.', 'Dale.', 'Va bene.', 'Pas de souci.'), t_parObrigada: X('Obrigada! Bom treino para vocês.', 'Thanks! Have a good workout, you two.', '¡Gracias! Buen entrenamiento a los dos.', 'Grazie! Buon allenamento a voi.', 'Merci ! Bon entraînement à vous.'),
    ficha: X('Sua ficha: Velocidade {0} · Resistência {1} · Força {2}.', 'Your sheet: Speed {0} · Stamina {1} · Strength {2}.', 'Tu ficha: Velocidad {0} · Resistencia {1} · Fuerza {2}.', 'La tua scheda: Velocità {0} · Resistenza {1} · Forza {2}.', 'Ta fiche : Vitesse {0} · Endurance {1} · Force {2}.'),
    fichaTot: X('Treinos aqui: {0}. Hoje: {1} de {2}.', 'Workouts here: {0}. Today: {1} of {2}.', 'Entrenamientos aquí: {0}. Hoy: {1} de {2}.', 'Allenamenti qui: {0}. Oggi: {1} su {2}.', 'Entraînements ici : {0}. Aujourd’hui : {1} sur {2}.'),
    // quem mora junto
    p_pago: X('Deixa que eu pago o meu.', 'Let me pay for mine.', 'Deja que yo pago el mío.', 'Lascia, il mio lo pago io.', 'Laisse, je paie le mien.'),
    p_pronto: X('Prontinho.', 'All set.', 'Listo.', 'Fatto.', 'Et voilà.'),
    // (8.1.1) fora do país: o(a) personal da casa (no lugar da Fernanda, que mora na cidadezinha)
    o_contratar: X('Contratar um personal', 'Hire a personal trainer', 'Contratar un entrenador', 'Ingaggia un personal', 'Engager un coach'), o_renPers: X('Mais uma semana com {0}', 'Another week with {0}', 'Otra semana con {0}', 'Un’altra settimana con {0}', 'Une semaine de plus avec {0}'),   // (8.9.1)
    t_personalF: X('Ah, e aqui você pode contratar um personal da casa. A semana é {0} fakes, paga por semana.', 'Oh, and here you can hire one of our in-house trainers. The week is {0} fakes, paid weekly.', 'Ah, y aquí puedes contratar a un entrenador de la casa. La semana cuesta {0} fakes, pago semanal.', 'Ah, e qui puoi ingaggiare un personal della palestra. La settimana costa {0} fakes, pagata a settimana.', 'Ah, et ici tu peux engager un coach de la maison. La semaine coûte {0} fakes, payée chaque semaine.'),
    j_persLocal: X('Não conheço ninguém por aqui. Tem algum personal da casa?', 'I don’t know anyone around here. Do you have an in-house trainer?', 'No conozco a nadie por acá. ¿Tienen algún entrenador de la casa?', 'Non conosco nessuno qui. Avete un personal della palestra?', 'Je ne connais personne ici. Vous avez un coach maison ?'),
    t_persLocalQ: X('Temos {0}, da casa. Rende um pouco menos que um personal de ponta: +50% em cada treino bem feito. Uma semana?', 'We have {0}, in-house. A bit less than a top trainer: +50% on every good workout. One week?', 'Tenemos a {0}, de la casa. Rinde un poco menos que un entrenador top: +50% en cada entrenamiento bien hecho. ¿Una semana?', 'Abbiamo {0}, della palestra. Rende un po’ meno di un personal top: +50% per ogni allenamento fatto bene. Una settimana?', 'On a {0}, de la maison. Un peu moins qu’un coach de haut niveau : +50 % sur chaque bonne séance. Une semaine ?'),
    o_chamarP: X('Chamar {0}', 'Call {0}', 'Llamar a {0}', 'Chiama {0}', 'Appeler {0}'),
    t_persPago: X('Fechado! Já chamei. Chega em instantes.', 'Done! I’ve called. On the way now.', '¡Listo! Ya llamé. Llega en un momento.', 'Fatto! Ho già chiamato. Arriva subito.', 'C’est fait ! J’ai appelé. Ça arrive tout de suite.'),
    t_persAcabou: X('A semana de {0} acabou. Quer mais uma? São {1} fakes.', '{0}’s week is over. Want another one? It’s {1} fakes.', 'La semana de {0} terminó. ¿Quieres otra? Son {1} fakes.', 'La settimana di {0} è finita. Ne vuoi un’altra? Sono {1} fakes.', 'La semaine de {0} est finie. Tu en veux une autre ? C’est {1} fakes.'),
    t_persFolga: X('{0} só vem das 7h às 21h. Amanhã cedo está aqui.', '{0} only comes from 7 a.m. to 9 p.m. Here early tomorrow.', '{0} solo viene de 7 a 21 h. Mañana temprano está aquí.', '{0} viene solo dalle 7 alle 21. Domattina è qui.', '{0} ne vient que de 7 h à 21 h. Là demain matin.'),
    t_persAte: X('{0} com você até {1}.', '{0} with you until {1}.', '{0} contigo hasta {1}.', '{0} con te fino al {1}.', '{0} avec toi jusqu’au {1}.'),
    comPers: X('Com {0}: +50% de ganho!', 'With {0}: +50% gains!', 'Con {0}: ¡+50% de ganancia!', 'Con {0}: +50% di guadagno!', 'Avec {0} : +50 % de gain !'),
    p_chega: X('Prazer, eu sou {0}! Uma semana de treino comigo, combinado?', 'Nice to meet you, I’m {0}! One week of training with me, deal?', '¡Un gusto, soy {0}! Una semana de entrenamiento conmigo, ¿trato?', 'Piacere, sono {0}! Una settimana di allenamento con me, d’accordo?', 'Enchanté, je suis {0} ! Une semaine d’entraînement avec moi, d’accord ?'),
    p_regra: X('Comigo, cada treino bem feito rende 50% a mais. É só ir a um aparelho que eu chego do seu lado.', 'With me, every good workout gives 50% more. Just go to a machine and I’ll be right by your side.', 'Conmigo, cada entrenamiento bien hecho rinde 50% más. Solo ve a un aparato y llego a tu lado.', 'Con me, ogni allenamento fatto bene rende il 50% in più. Vai a un attrezzo e arrivo accanto a te.', 'Avec moi, chaque bonne séance rapporte 50 % de plus. Va sur une machine et j’arrive à côté de toi.'),
    // a Fernanda
    f_chegaConhece: X('Oi! Cidade grande, hein? Uma semana de treino pesado, combinado?', 'Hi! The big city, huh? One week of hard training, deal?', '¡Hola! Ciudad grande, ¿eh? Una semana de entrenamiento duro, ¿trato?', 'Ciao! La grande città, eh? Una settimana di allenamento duro, d’accordo?', 'Salut ! La grande ville, hein ? Une semaine d’entraînement intense, d’accord ?'),
    f_chegaNova: X('Prazer, eu sou a Fernanda! Uma semana de treino comigo, combinado?', 'Nice to meet you, I’m Fernanda! One week of training with me, deal?', '¡Un gusto, soy Fernanda! Una semana de entrenamiento conmigo, ¿trato?', 'Piacere, sono Fernanda! Una settimana di allenamento con me, d’accordo?', 'Enchantée, je suis Fernanda ! Une semaine d’entraînement avec moi, d’accord ?'),
    f_regra: X('Comigo, cada treino bem feito vale o dobro. É só ir a um aparelho que eu chego do seu lado.', 'With me, every good workout counts double. Just go to a machine and I’ll be right by your side.', 'Conmigo, cada entrenamiento bien hecho vale el doble. Ve a un aparato y llego a tu lado.', 'Con me, ogni allenamento fatto bene vale doppio. Vai a un attrezzo e arrivo al tuo fianco.', 'Avec moi, chaque entraînement bien fait compte double. Va sur un appareil et j’arrive à côté de toi.'),
    f_bora: X('Bora! Eu tô aqui do seu lado.', 'Let’s go! I’m right here with you.', '¡Vamos! Estoy aquí a tu lado.', 'Forza! Sono qui accanto a te.', 'Allez ! Je suis juste à côté.'),
    f_dupla: X('Treino em dupla rende mais. Assim que eu gosto!', 'Training in pairs pays off. That’s how I like it!', 'Entrenar de a dos rinde más. ¡Así me gusta!', 'Allenarsi in coppia rende di più. Così mi piace!', 'S’entraîner à deux, ça paie. C’est comme ça que j’aime !'),
    f_isso: X('Isso aí! Mandou bem demais!', 'That’s it! Great job!', '¡Eso! ¡Muy bien hecho!', 'Così! Ottimo lavoro!', 'C’est ça ! Super boulot !'),
    f_semana: X('Ainda temos até {0}. Bora aproveitar!', 'We still have until {0}. Let’s make the most of it!', 'Todavía tenemos hasta {0}. ¡A aprovechar!', 'Abbiamo ancora fino al {0}. Approfittiamone!', 'On a encore jusqu’au {0}. On en profite !'),
    f_ultimo: X('Hoje é o nosso último dia. Capricha!', 'Today is our last day. Give it your all!', 'Hoy es nuestro último día. ¡Dale con todo!', 'Oggi è il nostro ultimo giorno. Dacci dentro!', 'Aujourd’hui, c’est notre dernier jour. Donne tout !'),
    f_falhou: X('Faz parte! O corpo aprende com o erro. Amanhã a gente acerta.', 'It happens! Your body learns from mistakes. We’ll get it tomorrow.', '¡Es parte! El cuerpo aprende del error. Mañana lo logramos.', 'Capita! Il corpo impara dagli errori. Domani ci riusciamo.', 'Ça arrive ! Le corps apprend de ses erreurs. Demain, on y arrive.'),
  };
  // a dica de cada aparelho (a Fernanda, antes de começar) e a fala do erro
  const DICA = {
    esteira: X('Na esteira, o segredo é o ritmo: passadas curtas e constantes.', 'On the treadmill, rhythm is the secret: short, steady strides.', 'En la cinta, el secreto es el ritmo: pasos cortos y constantes.', 'Sul tapis, il segreto è il ritmo: passi corti e costanti.', 'Sur le tapis, le secret, c’est le rythme : des foulées courtes et régulières.'),
    bicicleta: X('Na bicicleta, não precisa sair em disparada: segura o giro no verde.', 'On the bike, no need to sprint: keep the cadence in the green.', 'En la bici, no hace falta salir disparado: mantén el ritmo en el verde.', 'Sulla cyclette, non serve partire a razzo: tieni il ritmo nel verde.', 'Sur le vélo, pas besoin de sprinter : garde la cadence dans le vert.'),
    abdominal: X('No abdominal, sobe só quando o marcador estiver no verde. Sem pressa!', 'On sit-ups, only go up when the marker is in the green. No rush!', 'En los abdominales, sube solo cuando el marcador esté en el verde. ¡Sin prisa!', 'Negli addominali, sali solo quando il cursore è nel verde. Senza fretta!', 'Pour les abdos, monte seulement quand le curseur est dans le vert. Sans te presser !'),
    supino: X('No supino, não deixa a barra parar no peito. Empurra firme!', 'On the bench, don’t let the bar stop on your chest. Push hard!', 'En el press, no dejes que la barra se pare en el pecho. ¡Empuja fuerte!', 'Sulla panca, non lasciare che il bilanciere si fermi sul petto. Spingi forte!', 'Au développé, ne laisse pas la barre s’arrêter sur ta poitrine. Pousse fort !'),
    agachamento: X('No agachamento, desce até o verde e sobe com força. Nem raso, nem fundo demais!', 'On squats, go down to the green and drive up. Not too shallow, not too deep!', 'En la sentadilla, baja hasta el verde y sube con fuerza. ¡Ni muy arriba ni muy abajo!', 'Nello squat, scendi fino al verde e risali con forza. Né troppo alto, né troppo basso!', 'Au squat, descends jusqu’au vert et remonte avec force. Ni trop haut, ni trop bas !'),
    rosca: X('Na rosca, cotovelo parado e ritmo. Se balançar, não vale!', 'On curls, elbows still and keep the rhythm. If you swing, it doesn’t count!', 'En el curl, codo quieto y ritmo. ¡Si te balanceas, no vale!', 'Nel curl, gomito fermo e ritmo. Se oscilli, non vale!', 'Au curl, coude immobile et du rythme. Si tu te balances, ça ne compte pas !'),
  };
  // quem veio junto, depois do treino (falas neutras: o masculino/feminino com barra é só do jogador)
  const PAR_OK = {
    lucia: X('Eu fiquei vermelha igual tomate, mas foi muito bom treinar com você.', 'I went as red as a tomato, but training with you was great.', 'Me puse roja como un tomate, pero entrenar contigo fue genial.', 'Sono diventata rossa come un pomodoro, ma allenarmi con te è stato bellissimo.', 'Je suis devenue rouge comme une tomate, mais m’entraîner avec toi, c’était super.'),
    julia: X('Bora mais uma! Brincadeira... minhas pernas pediram arrego.', 'One more! Just kidding... my legs gave up.', '¡Otra más! Es broma... mis piernas pidieron piedad.', 'Un’altra! Scherzo... le mie gambe si sono arrese.', 'Encore une ! Je rigole... mes jambes ont abandonné.'),
    carla: X('Isso aqui limpa a cabeça. Obrigada por me trazer.', 'This clears my head. Thanks for bringing me.', 'Esto despeja la cabeza. Gracias por traerme.', 'Questo libera la mente. Grazie di avermi portata.', 'Ça vide la tête. Merci de m’avoir amenée.'),
    rosa: X('Vou contar para a turma da faculdade que eu treino na mesma academia que os jogadores profissionais.', 'I’m telling my college friends I train at the same gym as the pro players.', 'Voy a contarle a la gente de la facultad que entreno en el mismo gimnasio que los jugadores profesionales.', 'Racconterò ai compagni dell’università che mi alleno nella stessa palestra dei giocatori professionisti.', 'Je vais dire à ceux de la fac que je m’entraîne dans la même salle que les joueurs professionnels.'),
    cadu: X('Anotei tudo: séries, tempo e quanto eu suei. Muito.', 'I wrote it all down: sets, time and how much I sweated. A lot.', 'Lo anoté todo: series, tiempo y cuánto sudé. Mucho.', 'Ho annotato tutto: serie, tempo e quanto ho sudato. Tanto.', 'J’ai tout noté : séries, temps et combien j’ai transpiré. Beaucoup.'),
    violeta: X('Eu malhei um dedo. O do aperto da máquina. Amanhã ele nem levanta.', 'I worked out one finger. The machine one. It won’t move tomorrow.', 'Entrené un dedo. El de la máquina. Mañana ni se levanta.', 'Ho allenato un dito. Quello della macchinetta. Domani non si alza.', 'J’ai musclé un doigt. Celui de la machine. Demain il ne bouge plus.'),
    indigo: X('Suei com elegância. É possível. Exige toalha de linho.', 'I sweated elegantly. It’s possible. It takes a linen towel.', 'Sudé con elegancia. Es posible. Exige toalla de lino.', 'Ho sudato con eleganza. Si può. Serve un asciugamano di lino.', 'J’ai transpiré avec élégance. C’est possible. Il faut une serviette en lin.'),
    breno: X('Que treino! Eu contei as suas séries e esqueci as minhas. Nunca tinha acontecido.', 'What a workout! I counted your sets and forgot mine. First time ever.', '¡Qué entrenamiento! Conté tus series y olvidé las mías. Primera vez.', 'Che allenamento! Ho contato le tue serie e scordato le mie. Mai successo.', 'Quelle séance ! J’ai compté tes séries et oublié les miennes. Une première.'),
    joao: X('E a dupla termina o treino com chave de ouro! Que fôlego!', 'And the duo finishes the workout in style! What stamina!', '¡Y la dupla termina el entrenamiento a lo grande! ¡Qué aliento!', 'E la coppia chiude l’allenamento in bellezza! Che fiato!', 'Et le duo termine l’entraînement en beauté ! Quel souffle !'),
  };
  const PAR_OK2 = [X('Ufa! Treinar junto é outra coisa.', 'Phew! Training together is something else.', '¡Uf! Entrenar juntos es otra cosa.', 'Uff! Allenarsi insieme è un’altra cosa.', 'Ouf ! S’entraîner ensemble, c’est autre chose.'), X('Tô sem ar, mas feliz.', 'I’m out of breath, but happy.', 'Estoy sin aire, pero feliz.', 'Sono senza fiato, ma felice.', 'Je n’ai plus de souffle, mais quel bonheur !')];
  const PAR_FALHA = [X('Calma, amanhã a gente acerta. Eu tô com você.', 'Easy, we’ll get it tomorrow. I’m with you.', 'Calma, mañana lo logramos. Estoy contigo.', 'Calma, domani ci riusciamo. Sono con te.', 'Du calme, on y arrivera demain. Je suis avec toi.'), X('Faz parte! Respira e tenta de novo outro dia.', 'It happens! Breathe and try again another day.', '¡Es parte! Respira y vuelve a intentarlo otro día.', 'Capita! Respira e riprova un altro giorno.', 'Ça arrive ! Respire et réessaie un autre jour.')];
  const NOME_AT = { velocidade: TX.velocidade, resistencia: TX.resistencia, forca: TX.forca2 };
  const ATRIB = { esteira: 'velocidade', agachamento: 'velocidade', abdominal: 'resistencia', bicicleta: 'resistencia', supino: 'forca', rosca: 'forca' };
  const TIPOS = ['esteira', 'bicicleta', 'abdominal', 'supino', 'agachamento', 'rosca'];
  // os minigames: esteira (como a da cidadezinha, um pouco mais longa), abdominal, supino e os três novos
  const EST = { dur: 14, v0: 0.3, v1: 0.64, toque: 0.13 };
  const ABD = { reps: 12, erros: 3, dur: 21, vel0: 0.88, cansa: 0.06, faixa0: 0.26, faixa1: 0.15, sobe: 0.45 };
  const SUP = { reps: 6, dur: 18, peso: 0.44, toque: 0.16, cansa: 0.08, peito: 1.8, desce: 0.6 };
  const BIC = { dur: 18, precisa: 10, cai: 0.36, toque: 0.085, alvo: 0.6, faixa: 0.24 };
  const AGA = { reps: 6, erros: 3, dur: 26, desce: 1.15, j0: 0.74, j1: 0.92, peso: 0.3, toque: 0.2, trava: 0.9, topo: 0.65, cedo: 0.3 };   // (8.0.17) topo: a pausa de pé depois de cada repetição (os toques ali não contam) · cedo: toque antes disso na descida é ignorado
  const ROS = { reps: 8, erros: 3, dur: 22, toque: 0.26, rapido: 0.28, balanco: 0.5, solta: 0.35, desce: 0.45, naDescida: 0.3, lento: 0.75, cai: 0.4 };   // (8.0.17) dava para não errar nem tentando: agora toque rápido (< 0,28 s) e toque com o halter descendo balançam o corpo, e devagar demais (> 0,75 s) o halter cai
  const BR = { supBaixo: [1.242, 0.286, -0.573, 2.098], supCima: [0.115, 1.487, 0.001, 0.001], nuca: [3.107, 0.142, 2.108, 1.988], estrela: [2.155, 0.33, 0, 0] };   // [abre, frente, cotovelo x, cotovelo z] do braço esquerdo (a academia.js achou)
  const ROUPAS_TREINO = { M: [15, 9, 8, 16], F: [18, 15, 4, 19] };
  const CORES_TREINO = ['#c8352b', '#1c1c1f', '#3a64b8', '#f2c230', '#1f7a4d', '#f2f2ee', '#7a4fb0', '#e8742a', '#3fb7b0', '#d95fa0'];
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (l) => l[Math.floor(Math.random() * l.length)], clampN = (v, a, b) => Math.max(a, Math.min(b, v)), lerpN = (a, b, k) => a + (b - a) * k;
  const suave = (k) => { k = clampN(k, 0, 1); return k * k * (3 - 2 * k); };

  // ------------------------------------------------------------------ sons (como os da academia.js)
  let ruido = null;
  const audio = () => (typeof Som === 'undefined' || !Som.audio || Som.mudo ? null : Som.audio);
  function tom(A, f, t, dur, vol, tipo, ate) { const o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(A.mestre); o.start(t); o.stop(t + dur + 0.02); }
  function chiado(A, t, dur, vol, freq) {
    const c = A.ctx; if (!ruido || ruido.sampleRate !== c.sampleRate) { ruido = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(A.mestre); s.start(t, Math.random() * 0.5, dur + 0.02);
  }
  const com = (fn) => () => { const A = audio(); if (!A) return; try { fn(A, A.ctx.currentTime + 0.01); } catch (e) { /* sem som */ } };
  const SOM = {
    catraca: com((A, t) => { tom(A, 1320, t, 0.08, 0.04, 'square'); chiado(A, t + 0.05, 0.08, 0.1, 2000); }),
    travada: com((A, t) => { tom(A, 180, t, 0.18, 0.08, 'square'); tom(A, 150, t + 0.2, 0.22, 0.08, 'square'); }),
    toque: com((A, t) => tom(A, 900, t, 0.04, 0.03, 'square')),
    certo: com((A, t) => { for (const [i, f] of [[0, 660], [1, 880], [2, 1320]]) tom(A, f, t + i * 0.08, 0.14, 0.05, 'triangle'); }),
    erro: com((A, t) => tom(A, 220, t, 0.25, 0.07, 'square', 110)),
    tombo: com((A, t) => { chiado(A, t, 0.35, 0.25, 500); tom(A, 90, t, 0.35, 0.14, 'sine', 40); }),
    barra: com((A, t) => { chiado(A, t, 0.3, 0.2, 1500); tom(A, 140, t, 0.3, 0.12, 'triangle', 60); }),
    conta: com((A, t) => tom(A, 660, t, 0.12, 0.05, 'square')),
    vai: com((A, t) => tom(A, 1320, t, 0.25, 0.06, 'square')),
    vitoria: com((A, t) => { for (const [i, f] of [[0, 523], [1, 659], [2, 784], [3, 1047]]) tom(A, f, t + i * 0.1, 0.22, 0.05, 'triangle'); }),
  };

  // ================================================================== o módulo
  function criar(C) {
    const api = C.api, S = api.S, T = C.T, t = C.t, M = C.M;
    const L = { R: null, A: null, npcs: [], tNpc: 0, mg: null, fer: null, tain: null, cena: false, zAnt: null, tAviso: 0, alvos: null, nav: null, tPasso: 0 };
    const dia = () => C.dd().dia | 0, hora = () => C.dd().hora;
    const dados = () => { const m = C.mt(); const a = m.acad || (m.acad = {}); if (!a.parAte) a.parAte = {}; return a; };
    const dataDe = (d) => (typeof Calendario !== 'undefined' && Calendario.comAno ? Calendario.comAno(C.dd(), d) : String(d));
    const temAcesso = () => (dados().ate | 0) > dia();
    const temFer = () => (dados().ferAte | 0) > dia();
    const ferHorario = () => { const h = hora(); return h >= 7 && h < 21; };
    const parJ = () => { const p = C.parCasa ? C.parCasa() : null; return p && M.junto === p.id && M.comp && M.comp.ator() ? p : null; };
    const parAcesso = (p) => p && (dados().parAte[p.id] | 0) > dia();
    const treinosHoje = () => { const m = C.mt(); return m.treinoCont === dia() ? m.treinos | 0 : 0; };
    const falhouHoje = (tipo) => { const a = dados(); return a.falhaDia === dia() && !!(a.falhou && a.falhou[tipo]); };
    const nivel = (n) => +api.atributosJogador()[n] || 5;
    const dificuldade = (tipo) => 1 + clampN(nivel(ATRIB[tipo]) - 5, 0, 5) * 0.05;
    const fmt1 = (v) => (Math.round(v * 10) / 10).toFixed(1).replace('.', typeof Idioma !== 'undefined' && Idioma.atual === 'en' ? '.' : ',');
    const mil = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, '.');
    const falar = async (id, txt) => { try { await api.fala(id, txt); } catch (e) { /* nada */ } };
    const calar = () => { try { Dialogo.esconder(); } catch (e) { /* nada */ } };
    const virar = (A, x, z) => { A.yaw = A.yawAlvo = Math.atan2(-(z - A.z), x - A.x); };

    // ================================================================ A SALA
    // ferr: o que vem do lojasMetro.js (abrir: a sala com os cantos recortados e os ajudantes)
    function construir(A, ferr) {
      const Lb = ferr.abrir(A, 'mtAcademia', { W: 18, D: 14, H: 3.6, dist: 10.9, baixo: '#e8742a', alto: '#f0ece4', friso: '#2a2a2e', piso: (nt) => C.PISO.borracha(nt('#34383e'), nt('#454a52')), cortes: [['NE', 2.4, 2.0], ['SO', 2.6, 2.0]] });
      const { k, B, bx, bq, dc, nt, letreiro } = Lb, R = B.R, pxl = C.pxl, LJ = '#e8742a', PR = '#2a2a2e', CZ = '#c9ced4', ESC = '#1c1c1f', VID = '#9fc4d8';
      const E = { esteira: [], bicicleta: [], abdominal: [], supino: [], agachamento: [], rosca: [] }, dyn = [];
      const malha = (fn) => { const G = new A.Geo(); fn(G); const m = G.malha(A.MAT); B.grupo.add(m); dyn.push(m); return m; };
      // ---- o piso da recepção (cimento claro) e a faixa da catraca
      dc({ x: 0, y: 0.011, z: (ZC + B.z1) / 2 + 0.05, w: B.W - 0.1, h: B.z1 - ZC - 0.1, ry: 0, plano: 'h', ppm: 8, d: (g, w, h) => { pxl(g, nt('#c8c4bc'), 0, 0, w, h); for (let y = 0; y < h; y += 8) pxl(g, nt('#b4b0a8'), 0, y, w, 1); for (let x = 0; x < w; x += 8) pxl(g, nt('#b4b0a8'), x, 0, 1, h); } });
      dc({ x: 0, y: 0.012, z: ZC - 0.5, w: 3.0, h: 0.8, ry: 0, plano: 'h', ppm: 10, d: (g, w, h) => { pxl(g, nt('#2a2a2e'), 0, 0, w, h); for (let x = 0; x < w; x += 6) pxl(g, nt('#f2c230'), x, 0, 3, 2); } });
      // ---- A LINHA DAS CATRACAS: o vidro baixo de ponta a ponta, três colunas e os dois braços que abrem
      for (const [a, b] of [[B.x0, -1.38], [1.38, B.x1]]) { const w = b - a, c = (a + b) / 2; bx(w, 0.12, 0.1, PR, c, 0, ZC); bx(w, 0.86, 0.03, VID, c, 0.12, ZC); bx(w, 0.06, 0.12, CZ, c, 0.98, ZC); for (let x = a + 1.5; x < b - 0.3; x += 1.5) bx(0.05, 0.98, 0.08, CZ, x, 0, ZC); bq(c, ZC, w, 0.16); }
      for (const xc of [-1.24, 0, 1.24]) { bx(0.26, 1.0, 0.62, '#3a3a40', xc, 0, ZC); bx(0.28, 0.05, 0.64, LJ, xc, 1.0, ZC); bq(xc, ZC, 0.28, 0.64); }
      bx(0.12, 0.02, 0.14, '#f2c230', -1.24, 1.05, ZC + 0.2); bx(0.08, 0.04, 0.02, '#3fd06a', -1.24, 0.9, ZC + 0.32); bx(0.08, 0.04, 0.02, '#3fd06a', 1.24, 0.9, ZC - 0.32);   // o leitor do cartão e as luzes verdes (a da entrada vista de fora, a da saída de dentro)
      const pistas = [{ x: XE, piv: -1.11, sx: 1, tipo: 'entrada' }, { x: XS, piv: 1.11, sx: -1, tipo: 'saida' }].map((P) => {
        const m = malha((G) => { G.box(0.96, 0.06, 0.06, CZ, P.sx * 0.48, 0.0, 0); G.box(0.08, 0.14, 0.1, '#3a3a40', 0, -0.04, 0); });
        m.position.set(P.piv, 0.84, ZC); return Object.assign(P, { m, ang: 0, alvo: 0, tAberta: 0 });
      });
      // ---- A RECEPÇÃO: o balcão (a frente laranja com o PULSO), o computador, a maquininha e a Tainá atrás
      const RX = 3.9, RZ = 5.0;
      bx(3.0, 1.02, 0.62, PR, RX, 0, RZ); bx(3.1, 0.05, 0.72, LJ, RX, 1.02, RZ); bx(3.0, 0.5, 0.02, LJ, RX, 0.3, RZ + 0.32); bq(RX, RZ, 3.1, 0.72);
      dc({ x: RX, y: 0.55, z: RZ + 0.335, w: 1.4, h: 0.36, ry: 0, ppm: 48, d: (g, w, h) => { pxl(g, LJ, 0, 0, w, h); k.texto(g, T(TX.pulso), w / 2, h / 2 + 1, Math.round(h * 0.62), '#14202e'); } });
      bx(0.44, 0.3, 0.04, ESC, RX + 0.5, 1.07, RZ - 0.12); bx(0.06, 0.08, 0.06, ESC, RX + 0.5, 1.04, RZ - 0.18); bx(0.4, 0.02, 0.16, '#3a3a40', RX + 0.5, 1.07, RZ + 0.05);
      bx(0.1, 0.04, 0.16, '#3a3a40', RX - 0.7, 1.07, RZ + 0.1); bx(0.08, 0.02, 0.06, '#3fd06a', RX - 0.7, 1.11, RZ + 0.06);
      for (let i = 0; i < 3; i++) { bx(0.1, 0.22, 0.1, ['#3fb7b0', LJ, '#7a4fb0'][i], RX - 1.1 + i * 0.16, 1.07, RZ - 0.1); bx(0.1, 0.04, 0.1, '#f4f4f0', RX - 1.1 + i * 0.16, 1.29, RZ - 0.1); }
      k.pilha(B, RX + 1.15, 1.07, RZ, ['#f4f4f0', LJ, '#f4f4f0'], 0.3, 0.4);
      // a prateleira de suplementos atrás dela (encostada no vidro, do lado de fora)
      bx(2.2, 1.5, 0.36, '#3a3a40', RX, 0, ZC + 0.32); for (let n = 0; n < 3; n++) { const y = 0.36 + n * 0.42; bx(2.16, 0.04, 0.34, '#56606c', RX, y, ZC + 0.34); for (let i = 0; i < 7; i++) { const c = ['#e8742a', '#2a64b8', '#f4f4f0', '#c8352b', '#3fb7b0', '#f2c230', '#7a4fb0'][(i + n * 3) % 7]; bx(0.2, 0.24, 0.2, c, RX - 0.9 + i * 0.3, y + 0.04, ZC + 0.36); bx(0.21, 0.05, 0.21, ESC, RX - 0.9 + i * 0.3, y + 0.28, ZC + 0.36); } } bq(RX, ZC + 0.32, 2.2, 0.38);
      // a geladeira de bebidas (leste da recepção) e o expositor de camisetas da academia
      bx(0.7, 1.9, 0.6, '#d8dce0', B.x1 - 0.42, 0, 4.7); bx(0.6, 1.6, 0.02, '#bfe0f0', B.x1 - 0.42, 0.15, 4.39); for (let n = 0; n < 4; n++) for (let i = 0; i < 4; i++) bx(0.1, 0.26, 0.1, ['#3fb7b0', '#c8352b', '#f2c230', '#4f9a3f'][(i + n) % 4], B.x1 - 0.65 + i * 0.15, 0.25 + n * 0.38, 4.45); bq(B.x1 - 0.42, 4.7, 0.72, 0.62);
      dc({ x: B.x1 - 0.42, y: 2.05, z: 4.39, w: 0.66, h: 0.18, ry: 0, ppm: 48, d: (g, w, h) => { pxl(g, '#14202e', 0, 0, w, h); k.texto(g, T(TX.bebidas), w / 2, h / 2 + 1, Math.round(h * 0.6), '#f4f4f0'); } });
      for (let i = 0; i < 3; i++) { const z = 3.95 + 0.6 * i + 1.2; k.quadro(B, 'L', z, 1.5, 0.4, 0.5, (g, w, h) => { pxl(g, '#f0ece4', 0, 0, w, h); pxl(g, ['#e8742a', '#1c1c1f', '#3a64b8'][i], w * 0.2, h * 0.15, w * 0.6, h * 0.7); pxl(g, ['#e8742a', '#1c1c1f', '#3a64b8'][i], w * 0.05, h * 0.15, w * 0.9, h * 0.22); }, { ppm: 40 }); }
      // a espera: o sofá encostado no vidro (de frente para a câmera), a mesinha com revistas e as plantas
      const ls = k.sofa(B, { x: -4.2, z: ZC + 0.62, f: SUL, len: 2.2, cor: '#2a2a2e', cor2: '#3a3a40', lugares: 2, almofadas: [{ b: -0.6, cor: LJ }, { b: 0.6, cor: '#f2c230' }] }); for (const q of ls) B.sentar(q.x, q.z, 0, 1, 0.46, 'sofa');
      bx(1.0, 0.36, 0.5, '#8a5a2b', -4.2, 0, ZC + 1.55); bx(0.3, 0.02, 0.22, '#c8352b', -4.4, 0.36, ZC + 1.55); bx(0.3, 0.02, 0.22, '#3a64b8', -3.95, 0.37, ZC + 1.5); bq(-4.2, ZC + 1.55, 1.0, 0.5);
      k.planta(B, -2.6, ZC + 0.45, 1.3); k.planta(B, -5.7, ZC + 0.45, 1.1); k.planta(B, B.x1 - 0.5, B.z1 - 1.3, 1.2);
      // ---- AS ESTEIRAS (5) e AS BICICLETAS (4), viradas para as TVs da parede norte. (8.0.48, pedido do Herick) a sala ganhou 1 m de fundo (13 -> 14)
      //   e esta linha foi 0,5 m para o norte: o corredor entre as esteiras e os supinos passou de 1,5 para 2 m, e a Fernanda fica nele sem
      //   entrar na cabeça de quem está deitado nem na lona da esteira
      [-7.6, -6.35, -5.1, -3.85, -2.6].forEach((x, i) => {
        bx(0.7, 0.2, 1.7, PR, x, 0, -5.75); bx(0.56, 0.02, 1.42, '#4a525c', x, 0.2, -5.65); for (const e of [-0.31, 0.31]) { bx(0.06, 1.2, 0.06, CZ, x + e, 0, -6.55); bx(0.05, 0.05, 0.5, CZ, x + e, 0.95, -6.32); }
        bx(0.7, 0.3, 0.12, LJ, x, 1.2, -6.55); bx(0.4, 0.14, 0.02, '#3fb7b0', x, 1.28, -6.48); bq(x, -5.75, 0.72, 1.72);
        E.esteira.push({ tipo: 'esteira', i, x, z: -5.55, y: 0.22, yaw: NORTE, ap: { x, z: -4.5 } });
      });
      [-0.9, 0.2, 1.3, 2.4].forEach((x, i) => {                         // (a 2,1 m da parede: a câmera do treino fica na frente delas)
        bx(0.36, 0.08, 1.1, PR, x, 0, -4.9);
        bx(0.08, 0.5, 0.5, LJ, x, 0.18, -5.25); bx(0.1, 0.1, 0.1, '#56606c', x, 0.38, -5.25);   // o volante na frente
        bx(0.06, 0.78, 0.06, CZ, x, 0.08, -4.55); bx(0.24, 0.06, 0.3, ESC, x, 0.86, -4.55);       // o selim
        bx(0.06, 0.92, 0.06, CZ, x, 0.08, -5.12); bx(0.46, 0.05, 0.05, ESC, x, 1.0, -5.08); for (const e of [-0.21, 0.21]) bx(0.05, 0.05, 0.14, ESC, x + e, 1.0, -5.0);   // o guidão
        bx(0.2, 0.12, 0.02, '#3fb7b0', x, 1.08, -5.14); bq(x, -4.9, 0.5, 1.12);
        E.bicicleta.push({ tipo: 'bicicleta', i, x, z: -4.56, h: 0.92, yaw: NORTE, guidao: { y: 1.02, z: -5.05 }, ap: { x, z: -3.75 } });
      });
      bx(2.0, 0.16, 0.4, PR, 4.4, 0, -6.4); bx(0.4, 0.1, 0.36, ESC, 4.1, 0.16, -6.4); bx(0.34, 0.42, 0.42, LJ, 5.25, 0.1, -6.4); bx(0.5, 0.04, 0.04, CZ, 4.95, 0.55, -6.4); bq(4.4, -6.4, 2.02, 0.44);   // o remo
      for (const [c, cor] of [[-6.35, '#1f5a34'], [-3.85, '#2a3a6a'], [0.75, '#1f3a6a']]) k.quadro(B, 'N', c, 2.45, 1.4, 0.8, (g, w, h) => { pxl(g, cor, 0, 0, w, h); pxl(g, '#3f8a3a', 2, h * 0.5, w - 4, h * 0.5 - 2); pxl(g, '#f4f4f0', w / 2, h * 0.5, 1, h * 0.5 - 2); pxl(g, '#f4f4f0', 3, 3, w * 0.4, 3); pxl(g, '#f2c230', w * 0.66, h * 0.66, 4, 4); }, { moldura: ESC, ppm: 40 });
      letreiro('N', 4.0, 2.6, 2.8, 0.55, LJ, '#14202e', T(TX.letreiro));
      // ---- OS SUPINOS (3): o banco, o suporte com a barra (cabeça para o norte) e as anilhas
      [-7.6, -6.1, -4.6].forEach((x, i) => {
        bx(0.36, 0.42, 1.3, PR, x, 0, -2.25); bx(0.34, 0.08, 1.24, LJ, x, 0.42, -2.25);
        for (const s of [-1, 1]) { bx(0.06, 1.12, 0.06, CZ, x + s * 0.5, 0, -2.85); bx(0.1, 0.06, 0.12, ESC, x + s * 0.5, 1.0, -2.8); }
        bx(1.06, 0.05, 0.06, '#3a3a40', x, 0.4, -2.85); bq(x, -2.4, 1.12, 1.5);
        const barra = malha((G) => { G.box(0.05, 0.05, 1.5, CZ, 0, -0.025, 0); for (const s of [-1, 1]) { G.box(0.4, 0.4, 0.06, s < 0 ? '#c8352b' : '#2a64b8', 0, -0.2, s * 0.6); G.box(0.32, 0.32, 0.05, '#1c1c1f', 0, -0.16, s * 0.66); } });
        barra.rotation.y = Math.PI / 2; const rack = { x, y: 1.06, z: -2.8 }; barra.position.set(rack.x, rack.y, rack.z);
        E.supino.push({ tipo: 'supino', i, x, z: -2.62, banco: 0.5, yaw: SUL, barra, rack, ap: { x, z: -1.2 } });
      });
      bx(0.5, 0.8, 1.4, '#3a3a40', B.x0 + 0.3, 0, -3.95); for (let i = 0; i < 4; i++) bx(0.08, 0.42 - i * 0.05, 0.42 - i * 0.05, ['#1c1c1f', '#c8352b', '#2a64b8', '#f2c230'][i], B.x0 + 0.55, 0.12 + (i % 2) * 0.4, -4.4 + (i >> 1) * 0.6); bq(B.x0 + 0.3, -3.95, 0.52, 1.42);
      // ---- A ROSCA DIRETA (3 lugares): o espelho na parede oeste e o suporte de halteres embaixo dele
      k.quadro(B, 'O', 1.0, 1.5, 3.4, 1.5, (g, w, h) => { pxl(g, '#bcd4e0', 0, 0, w, h); for (let i = 0; i < 6; i++) pxl(g, '#e4f0f6', 6 + i * 18, 3, 4, h - 6); }, { moldura: CZ, ppm: 30 });
      bx(0.46, 0.72, 3.2, '#3a3a40', B.x0 + 0.3, 0, 1.0); bx(0.48, 0.04, 3.2, '#56606c', B.x0 + 0.3, 0.36, 1.0); bq(B.x0 + 0.3, 1.0, 0.5, 3.22);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const z = -0.35 + i * 0.5 + (r ? 0.25 : 0), y = r ? 0.76 : 0.4, cor = ['#c8352b', '#2a64b8', '#3a3a40'][(i + r) % 3]; bx(0.32, 0.05, 0.05, CZ, B.x0 + 0.32, y + 0.06, z); for (const s of [-1, 1]) bx(0.07, 0.14 + i * 0.01, 0.14 + i * 0.01, cor, B.x0 + 0.32 + s * 0.13, y, z); }
      [-0.2, 1.1, 2.4].forEach((z, i) => {                               // (1,3 m entre um e outro: os braços não entram no vizinho)
        const hs = [0, 1].map(() => malha((G) => { G.box(0.05, 0.05, 0.3, CZ, 0, 0, 0); for (const s of [-1, 1]) G.box(0.12, 0.12, 0.07, '#1c1c1f', 0, 0, s * 0.15); }));
        const base = [{ x: B.x0 + 0.62, y: 0.82, z: z - 0.2 }, { x: B.x0 + 0.62, y: 0.82, z: z + 0.2 }]; hs.forEach((h, j) => { h.position.set(base[j].x, base[j].y, base[j].z); h.rotation.y = Math.PI / 2; });
        E.rosca.push({ tipo: 'rosca', i, x: B.x0 + 1.15, z, yaw: LESTE, halt: hs, base, ap: { x: B.x0 + 1.85, z } });   // pegou os halteres no suporte e virou de frente para a sala
      });
      // ---- O ABDOMINAL (4 colchonetes, cabeça para o norte)
      [-5.2, -4.0, -2.8, -1.6].forEach((x, i) => { bx(0.62, 0.03, 1.8, ['#3a64b8', '#c8352b', '#1f7a4d', '#7a4fb0'][i], x, 0, 0.9); bx(0.5, 0.08, 0.22, ESC, x, 0.03, 0.12); E.abdominal.push({ tipo: 'abdominal', i, x, y: 0.03, z: 0.6, yaw: SUL, ap: { x, z: 2.15 } }); });   // (o quadril em z + 0,3: a cabeça fica em cima do colchonete)
      // ---- O AGACHAMENTO (3 gaiolas meio abertas: as colunas atrás, os ganchos, as travas de segurança e as anilhas guardadas)
      [1.8, 3.6, 5.4].forEach((x, i) => {
        bx(1.3, 0.04, 1.1, '#2a2a2e', x, 0, -1.6);
        for (const s of [-1, 1]) { bx(0.08, 2.3, 0.08, '#3a3a40', x + s * 0.56, 0, -2.0); bx(0.06, 0.06, 0.5, '#3a3a40', x + s * 0.56, 0.62, -1.78); bx(0.08, 0.1, 0.1, ESC, x + s * 0.56, 1.36, -1.92); }
        bx(1.2, 0.08, 0.08, '#3a3a40', x, 2.26, -2.0); for (let n = 0; n < 3; n++) bx(0.06, 0.42 - n * 0.06, 0.42 - n * 0.06, ['#1c1c1f', '#c8352b', '#2a64b8'][n], x + 0.7, 0.2 + n * 0.02, -2.0 + 0.05 * n);
        for (const s of [-1, 1]) bq(x + s * 0.56, -2.0, 0.14, 0.14); bq(x + 0.7, -2.0, 0.12, 0.44);
        const barra = malha((G) => { G.box(0.05, 0.05, 1.6, CZ, 0, -0.025, 0); for (const s of [-1, 1]) { G.box(0.36, 0.36, 0.06, s < 0 ? '#c8352b' : '#2a64b8', 0, -0.18, s * 0.66); } });
        const rack = { x, y: 1.46, z: -1.9 }; barra.position.set(rack.x, rack.y, rack.z); barra.rotation.y = Math.PI / 2;
        E.agachamento.push({ tipo: 'agachamento', i, x, z: -1.45, yaw: SUL, barra, rack, trava: 0.66, ap: { x, z: -0.55 } });
      });
      // ---- o canto de alongamento (leste): os colchonetes, o espaldar, os rolos e os kettlebells; os armários; o bebedouro
      for (let i = 0; i < 2; i++) bx(0.6, 0.03, 1.7, ['#3fb7b0', '#f2c230'][i], 7.0 + i * 0.8, 0, 0.9);
      for (let i = 0; i < 6; i++) bx(0.04, 0.04, 1.4, '#8a5a2b', B.x1 - 0.12, 0.3 + i * 0.32, 0.9); for (const z of [0.2, 1.6]) bx(0.06, 2.0, 0.06, '#8a5a2b', B.x1 - 0.12, 0, z); bq(B.x1 - 0.12, 0.9, 0.12, 1.5);
      for (let i = 0; i < 3; i++) k.prisma(B, 7.0 + i * 0.22, 2.3, 0.08, 0, 0.16, ['#3fb7b0', '#c8352b', '#1c1c1f'][i], 6);
      for (let i = 0; i < 4; i++) { const x = 6.9 + i * 0.3; bx(0.18, 0.18, 0.18, ['#c8352b', '#2a64b8', '#3a3a40', '#f2c230'][i], x, 0, -0.4); bx(0.12, 0.08, 0.04, ESC, x, 0.18, -0.4); } bq(7.35, -0.4, 1.2, 0.3);
      bx(0.45, 1.9, 2.4, LJ, B.x1 - 0.25, 0, -3.0); for (let i = 0; i < 5; i++) { bx(0.02, 1.8, 0.02, '#b8521a', B.x1 - 0.48, 0.05, -4.15 + i * 0.48); bx(0.02, 0.06, 0.2, ESC, B.x1 - 0.48, 1.45, -3.95 + i * 0.48); } bq(B.x1 - 0.25, -3.0, 0.47, 2.42);
      bx(0.36, 0.42, 1.3, '#8a5a2b', B.x1 - 1.05, 0, -3.0); bq(B.x1 - 1.05, -3.0, 0.38, 1.32); B.sentar(B.x1 - 1.05, -2.7, -1, 0, 0.44);
      bx(0.36, 0.95, 0.36, CZ, B.x1 - 0.25, 0, 2.7); bx(0.3, 0.06, 0.3, '#8a9098', B.x1 - 0.25, 0.95, 2.7); bx(0.26, 0.34, 0.26, '#7ab8e8', B.x1 - 0.25, 1.0, 2.7); bq(B.x1 - 0.25, 2.7, 0.38, 0.38);
      k.quadro(B, 'O', -3.5, 2.6, 1.6, 0.5, (g, w, h) => { pxl(g, '#14202e', 0, 0, w, h); k.texto(g, T(TX.forca), w / 2, h / 2 + 1, Math.round(h * 0.56), LJ); }, { ppm: 48 });
      k.quadro(B, 'L', -0.2, 2.6, 1.6, 0.5, (g, w, h) => { pxl(g, '#14202e', 0, 0, w, h); k.texto(g, T(TX.foco), w / 2, h / 2 + 1, Math.round(h * 0.56), LJ); }, { ppm: 48 });
      k.planta(B, -1.0, -6.5, 1.2); k.planta(B, 6.2, -4.1, 1.2);
      k.luz(B, 0xfff4e0, 0.46, 16, -3.6, 3.2, -1.2); k.luz(B, 0xfff4e0, 0.46, 16, 3.2, 3.2, 0.4);   // (revisor-desempenho) duas luzes, como nos outros interiores
      // ---- quem está lá: a Tainá no balcão (a ação da recepção é dela)
      B.npc({ congela: false, id: 'mtAt', seed: 777, fem: true, x: RX, z: RZ - 0.62, yaw: SUL, cores: [ESC, '#2a2a2e', '#f4f4f0', LJ], nome: M.pais ? M.pais.nomes('Tainá') : 'Tainá', voz: 0, txt: TX.tainaFalar, fn: () => recepcao(), ax: RX - 0.4, az: RZ + 0.9 });
      // os papéis: o aparelho do jogador (o do meio) e o do lado (quem veio junto) ficam fora da conta dos frequentadores
      const papel = { esteira: [2, 3], bicicleta: [1, 2], abdominal: [1, 2], supino: [1, 0], agachamento: [1, 2], rosca: [1, 2] };   // (no supino o par fica no banco do oeste, longe da câmera)
      for (const tp of TIPOS) E[tp].forEach((q, i) => { q.papel = i === papel[tp][0] ? 'jog' : i === papel[tp][1] ? 'par' : null; q.uso = null; });
      R.mtAcad = { E, pistas, dyn, balcao: { x: RX, z: RZ }, porta: { x: 0, z: B.z1 - 0.5 } };
      const base = R.alvos; R.alvos = (v) => { base(v); try { alvos(v); } catch (e) { console.warn('[Academia] alvos:', e); } };
      return C.pronto(B);
    }

    // ================================================================ A GRADE E O A* (os frequentadores, a Fernanda), como a companhia
    const CEL = 0.2, RR = 0.26;
    function montarNav(R) {
      const Lm = R.lim, nx = Math.floor((Lm.x1 - Lm.x0) / CEL) + 1, nz = Math.floor((Lm.z1 - Lm.z0) / CEL) + 1, livre = new Uint8Array(nx * nz);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = Lm.x0 + i * CEL, z = Lm.z0 + j * CEL; let ok = 1; for (const b of R.col) if (x > b.x0 - RR && x < b.x1 + RR && z > b.z0 - RR && z < b.z1 + RR) { ok = 0; break; } livre[j * nx + i] = ok; }
      L.nav = { nx, nz, livre, x0: Lm.x0, z0: Lm.z0, g: new Float32Array(nx * nz), de: new Int32Array(nx * nz), fe: new Uint8Array(nx * nz) };
    }
    const celDe = (x, z) => { const N = L.nav; return [clampN(Math.round((x - N.x0) / CEL), 0, N.nx - 1), clampN(Math.round((z - N.z0) / CEL), 0, N.nz - 1)]; };
    const livreEm = (i, j) => { const N = L.nav; return i >= 0 && j >= 0 && i < N.nx && j < N.nz && N.livre[j * N.nx + i] === 1; };
    function maisPerto(i, j) { if (livreEm(i, j)) return [i, j]; for (let r = 1; r < 9; r++) { let m = null, bd = 1e9; for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r || !livreEm(i + di, j + dj)) continue; const d = di * di + dj * dj; if (d < bd) { bd = d; m = [i + di, j + dj]; } } if (m) return m; } return null; }
    function vista(ax, az, bx2, bz) { const d = Math.hypot(bx2 - ax, bz - az), n = Math.ceil(d / 0.1); for (let k = 1; k < n; k++) { const u = k / n, [i, j] = celDe(ax + (bx2 - ax) * u, az + (bz - az) * u); if (!livreEm(i, j)) return false; } return true; }
    // (8.0.44, pedido do Herick) NINGUÉM PASSA DO PONTO E VOLTA: o caminho da grade acaba na célula livre mais perto do destino, que às vezes fica
    //   do outro lado dele (o garçom passava da mesa e voltava). Se o trecho final dá meia-volta em menos de 0,7 m, o ponto da grade sai.
    const semVaivem = (pts, x0, z0) => { for (let i = pts.length - 2; i >= 0; i--) { const a = i ? pts[i - 1] : { x: x0, z: z0 }, b = pts[i], c = pts[i + 1], v1x = b.x - a.x, v1z = b.z - a.z, v2x = c.x - b.x, v2z = c.z - b.z; if (Math.hypot(v2x, v2z) < 0.7 && v1x * v2x + v1z * v2z < 0) pts.splice(i, 1); } return pts; };
    function caminho(x0, z0, x1, z1) {
      const N = L.nav; if (!N) return [{ x: x1, z: z1 }]; const a = maisPerto(...celDe(x0, z0)), b = maisPerto(...celDe(x1, z1)); if (!a || !b) return null;
      const fim = { x: N.x0 + b[0] * CEL, z: N.z0 + b[1] * CEL }; if (vista(x0, z0, fim.x, fim.z)) return [fim];
      const n = N.nx * N.nz, g = N.g, de = N.de, fe = N.fe, H = []; g.fill(1e9); de.fill(-1); fe.fill(0);
      const idx = (i, j) => j * N.nx + i, h = (i, j) => Math.hypot(i - b[0], j - b[1]);
      const push = (f, k) => { H.push(f, k); let c = H.length / 2 - 1; while (c > 0) { const p = (c - 1) >> 1; if (H[2 * p] <= H[2 * c]) break; [H[2 * p], H[2 * c]] = [H[2 * c], H[2 * p]]; [H[2 * p + 1], H[2 * c + 1]] = [H[2 * c + 1], H[2 * p + 1]]; c = p; } };
      const pop = () => { const k = H[1], fl = H.pop(), kl = H.pop(); if (H.length) { H[0] = kl; H[1] = fl; let c = 0; const m = H.length / 2; for (;;) { const l = 2 * c + 1, r = l + 1; let q = c; if (l < m && H[2 * l] < H[2 * q]) q = l; if (r < m && H[2 * r] < H[2 * q]) q = r; if (q === c) break; [H[2 * q], H[2 * c]] = [H[2 * c], H[2 * q]]; [H[2 * q + 1], H[2 * c + 1]] = [H[2 * c + 1], H[2 * q + 1]]; c = q; } } return k; };
      g[idx(a[0], a[1])] = 0; push(h(a[0], a[1]), idx(a[0], a[1])); let ok = false, it = 0;
      while (H.length && it++ < n) { const k0 = pop(); if (fe[k0]) continue; fe[k0] = 1; const i = k0 % N.nx, j = (k0 / N.nx) | 0; if (i === b[0] && j === b[1]) { ok = true; break; }
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const p = i + di, q = j + dj; if (!livreEm(p, q)) continue; if (di && dj && (!livreEm(i + di, j) || !livreEm(i, j + dj))) continue; const k1 = idx(p, q); if (fe[k1]) continue; const ng = g[k0] + (di && dj ? 1.414 : 1); if (ng < g[k1]) { g[k1] = ng; de[k1] = k0; push(ng + h(p, q), k1); } } }
      if (!ok) return null;
      const cs = []; for (let k = idx(b[0], b[1]); k >= 0; k = de[k]) cs.push({ x: N.x0 + (k % N.nx) * CEL, z: N.z0 + ((k / N.nx) | 0) * CEL }); cs.reverse();
      const out = []; let ax = x0, az = z0, k = 0; while (k < cs.length) { let far = k; for (let q = Math.min(cs.length - 1, k + 40); q > k; q--) if (vista(ax, az, cs[q].x, cs[q].z)) { far = q; break; } out.push(cs[far]); ax = cs[far].x; az = cs[far].z; k = far + 1; }
      return out;
    }
    // anda até (x, z): pelo A* até perto e o ponto exato no fim; pela catraca, pela pista certa (antes e depois da linha)
    function rotaAte(A, x, z) {
      const dentro = (zz) => zz < ZC, pts = [];
      let ax = A.x, az = A.z;
      if (dentro(az) !== dentro(z)) {                                       // atravessa a linha: entra pela esquerda, sai pela direita
        const xp = dentro(az) ? XS : XE, z1 = dentro(az) ? ZC - 0.75 : ZC + 0.75, z2 = dentro(az) ? ZC + 0.75 : ZC - 0.75;
        for (const p of caminho(ax, az, xp, z1) || []) pts.push([p.x, p.z]); pts.push([xp, z1], [xp, z2]); ax = xp; az = z2;
      }
      for (const p of semVaivem((caminho(ax, az, x, z) || []).concat([{ x, z }]), ax, az)) pts.push([p.x, p.z]); return pts;   // (8.0.44) sem o vai e volta no fim
    }
    const ir = (A, x, z, vel) => {
      const id = A._ir = (A._ir | 0) + 1;                                 // (revisor-rotinas) só a última chamada encaixa o boneco no fim
      const pts = rotaAte(A, x, z); let d = 0, ax = A.x, az = A.z; for (const q of pts) { d += Math.hypot(q[0] - ax, q[1] - az); ax = q[0]; az = q[1]; }
      const v = vel || 1.3, lim = new Promise((ok) => setTimeout(ok, (d / v) * 1700 + 2000)); A.tipo = 'cena'; A.sentado = false;
      return Promise.race([api.andar(A, pts, v), lim]).then(() => { if (A._ir !== id) return false; if (Math.hypot(A.x - x, A.z - z) > 0.05) { A.x = x; A.z = z; } A.rota = null; A.rotaRes = null; A.andando = false; return true; });   // (devolve false se outra rotina tomou o boneco no caminho)
    };

    // ================================================================ AS POSES (por cima do poseAtor da cidade: o tick daqui roda depois)
    // corpo deitado/sentado a partir do QUADRIL (o mesmo da academia.js): yaw = para onde vão os PÉS; th = inclinação do tronco (0 em pé,
    // π/2 de costas, negativo para a frente); coxa/canela = ângulo com o chão, para o lado dos pés; abre = pernas afastadas
    function deitar(A, o) {
      const m = A.m, r = m.raiz, es = (A.opt && A.opt.escala) || 1, th = o.th;
      r.rotation.set(0, o.yaw, th);
      const ox = -0.74 * es * Math.sin(th), oy = 0.74 * es * Math.cos(th), cy = Math.cos(o.yaw), sy = Math.sin(o.yaw);
      r.position.set(o.x - ox * cy, o.y - oy, o.z + ox * sy); m.corpo.rotation.z = 0; m.corpo.position.y = 0;
      const fi = o.pernas != null ? o.pernas : o.coxa + Math.PI / 2 - th, ka = o.joelho != null ? o.joelho : o.canela - o.coxa, ab = o.abre || 0, dl = o.chuta || 0;
      m.pernaE.rotation.set(ab, 0, fi + dl); m.pernaD.rotation.set(-ab, 0, fi - dl);
      usarJoelhos(m, Math.min(-0.001, ka + (o.joelhoE || 0)), Math.min(-0.001, ka + (o.joelhoD || 0)));
      A.blob.position.set(o.x, 0.02, o.z);
    }
    function bracos(A, a, b, k) { const m = A.m, q = a.map((v, i) => lerpN(v, b ? b[i] : v, b ? k : 0)); m.bracoE.rotation.set(q[0], 0, q[1]); m.bracoD.rotation.set(-q[0], 0, q[1]); usarCotovelo(m.bracoE, q[2], q[3] || 0.001); usarCotovelo(m.bracoD, -q[2], q[3] || 0.001); }
    const VT = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], v3 = (i) => VT[i | 0];   // (revisor-desempenho) vetores fixos: nada de new por quadro
    function maos(A) { const m = A.m; m.raiz.updateMatrixWorld(true); const p = (b, i) => { const v = (b.cotLigado ? b.cotovelo : b).localToWorld(v3(i).set(0, b.cotLigado ? -0.27 : -0.57, 0)); L.R.grupo.worldToLocal(v); return v; }; return [p(m.bracoE, 0), p(m.bracoD, 1)]; }
    const esc = (A) => (A.opt && A.opt.escala) || 1;
    // ESTEIRA: corre no lugar em cima da lona (q.y)
    function poseEsteira(A, q, dz) { A.x = q.x; A.z = q.z + (dz || 0); A.yaw = A.yawAlvo = NORTE; A.noLugar = performance.now() + 300; A.andando = true; A.correndo = true; A.vel = 3; const r = A.m.raiz; r.position.set(A.x, r.position.y + q.y, A.z); A.blob.position.set(A.x, q.y + 0.02, A.z); }
    // BICICLETA: sentado no selim, inclinado para o guidão, as pernas girando (ph = a fase do pedal)
    function poseBike(A, q, ph, cansado) {
      const m = A.m, es = esc(A), s = Math.sin(ph), c = Math.cos(ph);
      deitar(A, { x: q.x, y: q.h, z: q.z, yaw: NORTE, th: -0.42 - (cansado || 0) * 0.5, pernas: 1.5 + 0.38 * s, joelho: -1.5 - 0.35 * c, abre: 0.08 });
      m.pernaD.rotation.z = 1.5 - 0.38 * s; usarJoelhos(m, Math.min(-0.001, -1.5 - 0.35 * c), Math.min(-0.001, -1.5 + 0.35 * c));
      const k = cansado || 0; bracos(A, [-0.4, 0.4 - 0.2 * k, 0.001, 1.1 - 0.4 * k]); usarCabeca(m, 0.18 + 0.3 * k); void es;   // as mãos nas pegas do guidão (achado por busca: erro de 2 cm)
    }
    // SUPINO: deitado no banco (cabeça para o norte), b = 0 (barra no peito) a 1 (braços esticados)
    function poseSupino(A, q, b, extra) { const es = esc(A); deitar(A, Object.assign({ x: q.x, y: q.banco + 0.16 * es, z: q.z + 0.32, yaw: SUL, th: Math.PI / 2, coxa: -0.45, canela: -Math.PI / 2, abre: 0.32 }, extra || {})); bracos(A, BR.supBaixo, BR.supCima, suave(b)); usarCabeca(A.m, -0.001); }
    function barraNasMaos(A, barra, dy) { const [e, d] = maos(A); barra.position.set((e.x + d.x) / 2, (e.y + d.y) / 2 + 0.03 + (dy || 0), (e.z + d.z) / 2); }
    // ABDOMINAL: deitado no colchonete; k = 0 (deitado) a 1 (no alto)
    function poseAbd(A, q, k, extra) { const es = esc(A); deitar(A, Object.assign({ x: q.x, y: q.y + 0.15 * es, z: q.z + 0.3, yaw: SUL, th: Math.PI / 2 - 0.12 - 0.85 * k, coxa: 0.72, canela: -0.95, abre: 0.12 }, extra || {})); bracos(A, BR.nuca); usarCabeca(A.m, -0.18 - 0.2 * k); }
    // AGACHAMENTO: de frente para o sul, a barra nas costas; k = 0 (em pé) a 1 (o fundo); os pés ficam no lugar
    function poseAgacha(A, q, k, extra) {
      const es = esc(A), Lc = 0.37 * es, coxa = lerpN(-Math.PI / 2 + 0.02, -0.12, k), canela = lerpN(-Math.PI / 2 - 0.02, -2.2, k), th = lerpN(0, -0.35, k);
      const fx = Lc * Math.cos(coxa) + Lc * Math.cos(canela), hy = -(Lc * Math.sin(coxa) + Lc * Math.sin(canela)) + 0.035;
      deitar(A, Object.assign({ x: q.x, y: hy, z: q.z - fx, yaw: SUL, th, coxa, canela, abre: 0.16 + 0.1 * k }, extra || {}));   // (o quadril vai para trás dos pés quando ele desce: z menor, porque ele olha para o sul)
      bracos(A, [1.7, 0.55, -1.4, 1.75]); usarCabeca(A.m, 0.1 * k);
    }
    const COSTAS = { x: 0.16, y: 1.37, z: 0 };                          // onde a barra encosta nas costas (no corpo do boneco)
    function barraNasCostas(A, barra) { const m = A.m; m.raiz.updateMatrixWorld(true); const v = m.corpo.localToWorld(v3(2).set(COSTAS.x, COSTAS.y, COSTAS.z)); L.R.grupo.worldToLocal(v); barra.position.copy(v); }
    // ROSCA DIRETA: em pé de costas para o suporte (de frente para a sala); c = 0 (braço esticado) a 1 (halter no ombro); balanço do corpo
    function poseRosca(A, q, cE, cD, bal) {
      const m = A.m; A.x = q.x; A.z = q.z; A.yaw = A.yawAlvo = q.yaw; A.andando = false;
      m.bracoE.rotation.set(0.12, 0, 0.12 + 0.25 * cE); m.bracoD.rotation.set(-0.12, 0, 0.12 + 0.25 * cD);
      usarCotovelo(m.bracoE, 0, 0.15 + cE * 2.0); usarCotovelo(m.bracoD, 0, 0.15 + cD * 2.0); m.corpo.rotation.z = (bal || 0) * 0.25;
    }
    function halteresNasMaos(A, q, on) {
      if (!q.halt) return;
      q.halt.forEach((h, j) => {
        if (on) { const b = j ? A.m.bracoD : A.m.bracoE, pai = b.cotovelo || b; if (h.parent !== pai) { pai.add(h); h.position.set(0, b.cotovelo ? -0.3 : -0.6, 0); h.rotation.set(0, 0, 0); } }
        else if (h.parent !== L.R.grupo) { L.R.grupo.add(h); h.position.set(q.base[j].x, q.base[j].y, q.base[j].z); h.rotation.set(0, Math.PI / 2, 0); }
      });
    }
    // de pé no lugar (quem fala, quem espera, quem orienta)
    function emPe(A, x, z, yaw) { A._ir = (A._ir | 0) + 1; A.tipo = 'acadM'; A.sentado = false; A.x = x; A.z = z; A.y = 0; A.yaw = A.yawAlvo = yaw; A.andando = false; A.rota = null; }

    // a pose de alguém (frequentador ou quem veio junto) num aparelho, em loop, com a fase própria
    function poseLoop(P, q, tt, dt) {
      const ph = tt + (P.fase0 || 0);
      if (q.tipo === 'esteira') poseEsteira(P, q, Math.sin(ph * 0.7) * 0.05);
      else if (q.tipo === 'bicicleta') { P.pedal = (P.pedal || 0) + dt * 7; poseBike(P, q, P.pedal, 0); }
      else if (q.tipo === 'abdominal') poseAbd(P, q, Math.pow(Math.max(0, Math.sin(ph * 2.1)), 2));
      else if (q.tipo === 'supino') { poseSupino(P, q, 0.5 + 0.5 * Math.sin(ph * 1.7)); barraNasMaos(P, q.barra); }
      else if (q.tipo === 'agachamento') { poseAgacha(P, q, Math.pow(Math.max(0, Math.sin(ph * 1.2)), 1.3)); barraNasCostas(P, q.barra); }
      else if (q.tipo === 'rosca') { const c = Math.max(0, Math.sin(ph * 2.4)); poseRosca(P, q, c, Math.max(0, Math.sin(ph * 2.4 - 1.6))); }
    }
    // larga o aparelho: a barra volta para o suporte, os halteres para o lugar
    function largar(q, P) {
      if (!q) return; if (q.uso === P) q.uso = null;
      if (q.barra) { q.barra.position.set(q.rack.x, q.rack.y, q.rack.z); q.barra.rotation.set(0, Math.PI / 2, 0); }
      if (q.halt) halteresNasMaos(P, q, false);
      if (P && P.m) { const m = P.m; P.m.raiz.rotation.set(0, P.yaw, 0); usarJoelhos(m, 0, 0); m.pernaE.rotation.x = m.pernaD.rotation.x = 0; m.bracoE.rotation.set(0, 0, 0); m.bracoD.rotation.set(0, 0, 0); usarCotovelo(m.bracoE, 0, 0); usarCotovelo(m.bracoD, 0, 0); m.corpo.rotation.z = 0; m.corpo.position.y = 0; usarCabeca(m, 0); }
      if (P) { P.sentado = false; P.noLugar = 0; P.correndo = false; P.andando = false; P.y = 0; }
    }

    // ================================================================ OS FREQUENTADORES
    const lotacao = () => { const h = hora(); if (h < H_ABRE || h >= H_FECHA - 0.3) return 0; if (h < 9) return 4; if (h < 12) return 3; if (h < 17) return 2; if (h < 21) return 4; return 2; };
    const parVem = () => { const p = C.parCasa ? C.parCasa() : null; return !!(p && M.junto === p.id); };
    const reservado = (q) => q.papel === 'jog' || (q.papel === 'par' && parVem());   // (o boneco de quem veio junto nasce depois: vale o M.junto)
    const livres = (tipo) => { const E = L.A.E; return (tipo ? E[tipo] : TIPOS.reduce((a, k) => a.concat(E[k]), [])).filter((q) => !q.uso && !q.bloqCena && !reservado(q)); };
    function novoNpc(dentro) {
      const lv = livres(); if (!lv.length) return; const q = pick(lv), f = Math.random() < 0.45, seed = 600 + Math.floor(Math.random() * 380), r = ROUPAS_TREINO[f ? 'F' : 'M'];
      let A = null; try { A = api.criarNPCFixo(api.apFixa(seed, f ? 'F' : 'M'), f, r[seed % r.length], [CORES_TREINO[seed % 10], pick(['#1c1c1f', '#2a3f66', '#3a3a3e']), CORES_TREINO[(seed >> 3) % 10], '#f2f2ee']); } catch (e) { console.warn('[Academia] frequentador:', e); return; }
      const P = { A, q: null, e: 'vai', t: 0, vez: Math.random() < 0.35 ? 2 : 1, fase0: Math.random() * 6 }; A.fase0 = P.fase0; A.vel = 1.25; L.npcs.push(P);
      if (dentro) { ocupar(P, q); P.t = rnd(8, 40); return; }
      const pt = L.A.porta; A.x = pt.x + rnd(-0.3, 0.3); A.z = pt.z; A.yaw = A.yawAlvo = NORTE; q.uso = A; P.q = q; P.e = 'vai';
      ir(A, q.ap.x, q.ap.z, 1.25).then(() => { if (P.e === 'vai' && P.q === q) ocupar(P, q); });
    }
    function ocupar(P, q) {
      const A = P.A; q.uso = A; P.q = q; P.e = 'treina'; P.t = rnd(30, 70); A.tipo = q.tipo === 'esteira' ? 'esteira' : 'acadM'; A.rota = null; A.andando = false;
      if (q.tipo === 'rosca') halteresNasMaos(A, q, true); A.x = q.x; A.z = q.z;
    }
    function soltarNpc(P) { const q = P.q; P.q = null; largar(q, P.A); P.A.tipo = 'cena'; }
    function npcSai(P) {
      soltarNpc(P); P.e = 'sai'; const A = P.A, pt = L.A.porta;
      const de = { x: A.x, z: A.z }; void de;
      ir(A, pt.x + rnd(-0.2, 0.2), pt.z, 1.25).then(() => { P.e = 'fim'; });
    }
    function npcTroca(P) {
      const lv = livres(); soltarNpc(P);
      if (!lv.length || Math.random() < 0.3) { P.e = 'bebe'; const A = P.A; ir(A, 8.2, 2.7, 1.2).then(() => { if (P.e !== 'bebe') return; A.yaw = A.yawAlvo = LESTE; P.t = rnd(3, 5); P.e = 'agua'; }); return; }
      const q = pick(lv); q.uso = P.A; P.q = q; P.e = 'vai'; ir(P.A, q.ap.x, q.ap.z, 1.25).then(() => { if (P.e === 'vai' && P.q === q) ocupar(P, q); });
    }
    function tirarNpc(P) { if (P.oculto) esconder(P, false); soltarNpc(P); try { api.descartarPessoa(P.A); } catch (e) { /* já saiu */ } P.fora = true; }
    function tickNpcs(dt) {
      if (L.npcs.length < lotacao() && (L.tNpc -= dt) <= 0 && L.npcs.reduce((n, P) => n + (P.e === 'vai' || P.e === 'sai' ? 1 : 0), 0) < 2) { L.tNpc = rnd(7, 16); novoNpc(false); }
      if (lotacao() === 0) for (const P of L.npcs) if (P.e === 'treina' || P.e === 'agua') npcSai(P);
      const tt = L.tt;
      for (const P of L.npcs) {
        if (P.e === 'treina' && P.q) {
          poseLoop(P.A, P.q, tt, dt);
          if ((P.t -= dt) <= 0 && !L.cena && !S().camCena) { P.vez--; if (P.vez > 0) npcTroca(P); else npcSai(P); }
        } else if (P.e === 'agua') { const m = P.A.m; m.bracoD.rotation.set(0, 0, 1.3); usarCotovelo(m.bracoD, 0, 1.6); usarCabeca(m, 0.2); if ((P.t -= dt) <= 0) { P.vez = 0; npcSai(P); } }
        else if (P.e === 'fim') tirarNpc(P);
      }
      if (L.npcs.some((P) => P.fora)) L.npcs = L.npcs.filter((P) => !P.fora);
    }

    // ================================================================ AS CATRACAS (o braço abre para quem passa; o jogador sem plano para)
    function tickCatracas(dt) {
      const s = S(), J = s.jog, A = L.A; if (!A || !J) return;
      const quem = L.quem || (L.quem = []); quem.length = 0; quem.push(J); for (const P of L.npcs) quem.push(P.A); if (L.fer) quem.push(L.fer); const pa = M.comp && M.comp.ator(); if (pa) quem.push(pa);   // (um array só, reaproveitado)
      for (const P of A.pistas) {
        for (const Q of quem) {
          const k = '_zc' + P.tipo; if (Q[k] != null && Math.abs(Q.x - P.x) < 0.5 && Math.sign(Q.z - ZC) !== Math.sign(Q[k] - ZC)) { P.tAberta = 1.0; P.dir = Q.z < ZC ? -1 : 1; if (Q === J || Math.hypot(Q.x - J.x, Q.z - J.z) < 4) SOM.catraca(); }
          Q[k] = Q.z;
        }
        if (P.tAberta > 0) P.tAberta -= dt;
        const quase = Math.abs(J.z - ZC) < 0.55 && Math.abs(J.x - P.x) < 0.5 && (P.tipo === 'entrada' ? J.z > ZC && temAcesso() : J.z < ZC);   // chegando pelo lado certo: já abre
        P.alvo = P.tAberta > 0 || quase || (P.tipo === 'saida' && L.npcs.some((N) => N.e === 'sai' && Math.abs(N.A.x - P.x) < 0.5 && Math.abs(N.A.z - ZC) < 0.8)) || (P.tipo === 'entrada' && L.npcs.some((N) => N.e === 'vai' && Math.abs(N.A.x - P.x) < 0.5 && Math.abs(N.A.z - ZC) < 0.8)) ? P.sx * (P.tipo === 'entrada' ? 1 : -1) * 1.45 : 0;
        P.ang += (P.alvo - P.ang) * Math.min(1, dt * 8); P.m.rotation.y = P.ang;
      }
      // o jogador: passar para dentro só pela esquerda e com o plano; para fora, só pela direita
      if (s.modo === 'livre' && !L.cena && L.zAnt != null) {
        const za = L.zAnt, entrando = za >= ZC && J.z < ZC, saindo = za < ZC && J.z >= ZC;
        if (entrando) {
          const naEntrada = Math.abs(J.x - XE) < 0.55;
          if (!naEntrada || !temAcesso()) { J.z = ZC + 0.03; aviso(!naEntrada ? T(TX.ehSaida) : T(TX.travada), true); }
          else { const p = parJ(); if (p && !parAcesso(p) && !L.parPagando && !M.ocupado) C.acao(() => cenaParPaga(true))(); }
        } else if (saindo && Math.abs(J.x - XE) < 0.55) { J.z = ZC - 0.03; aviso(T(TX.ehEntrada), true); }
      }
      L.zAnt = J.z;
    }
    function aviso(txt, travou) { if (L.tAviso > 0) return; L.tAviso = 2.2; if (travou) SOM.travada(); try { api.aviso(txt); setTimeout(() => { try { if (L.tAviso <= 0) api.aviso(''); } catch (e) { /* nada */ } }, 2400); } catch (e) { /* nada */ } }

    // ================================================================ OS ALVOS (o que dá para fazer perto)
    function alvos(v) {
      const s = S(), J = s.jog; if (!L.A || L.mg || s.modo !== 'livre') return;
      if (!temAcesso() && J.z > ZC && Math.abs(J.x - XE) < 1.2 && J.z < ZC + 1.6) v.push({ x: XE, z: ZC + 0.6, r: 0.9, txt: T(TX.travada), fn: L.fnTravada, y: 1.8, pri: true });
      if (L.fer && !L.fer.cena) v.push({ x: L.fer.x, z: L.fer.z + 0.5, r: 1.4, txt: T(TX.ferFalar), fn: L.fnFer, y: 2.4 });
      if (J.z > ZC) return;                                               // os aparelhos ficam do lado de dentro
      const feitos = treinosHoje(), cheio = feitos >= TREINOS_DIA, cont = t(TX.hoje, feitos, TREINOS_DIA);
      for (const tp of TIPOS) {
        const q = L.A.E[tp].find((x) => x.papel === 'jog'); if (!q) continue;
        v.push({ x: q.ap.x, z: q.ap.z, r: 1.2, y: 2.0, txt: falhouHoje(tp) ? T(TX[tp]) + ' · ' + T(TX.errou) : cheio ? cont : T(TX[tp]) + ' · ' + cont, fn: L.fnTreino[tp] });
      }
    }

    // ================================================================ A RECEPÇÃO (a Tainá)
    async function recepcao() {
      const s = S(), a = dados(), J = s.jog, Tn = s.falantesExtra && s.falantesExtra.mtAt && s.falantesExtra.mtAt.A, bx = L.A.balcao;
      // (revisor-cenas-3d) a conversa no balcão tem câmera própria: de lado, a Tainá e o jogador de perfil
      const noBalcao = () => { J.x = bx.x - 0.35; J.z = bx.z + 0.95; J.y = 0; J.sentado = false; J.rota = null; J.andando = false; J.yaw = J.yawAlvo = NORTE; if (Tn) virar(Tn, J.x, J.z);
        const pa = parJ() && M.comp.ator(); if (pa) { M.comp.prender(true); pa.tipo = 'comp'; pa.x = bx.x - 1.35; pa.z = bx.z + 1.0; pa.y = 0; pa.sentado = false; pa.andando = false; virar(pa, bx.x - 0.3, bx.z - 0.4); } };   // quem veio junto fica do lado (os três rostos aparecem)
      noBalcao();
      L.camRec = { px: bx.x + 1.4, py: 1.9, pz: bx.z + 3.4, tx: bx.x - 0.5, ty: 1.2, tz: bx.z + 0.4 }; L.cena = true; api.camCena(L.camRec); limparQuadro();
      try {
      if (!a.conheceu) { a.conheceu = true; await falar('mtAt', t(TX.t_oi)); await falar('mtAt', t(TX.t_plano, mil(PRECO_MES))); await falar('mtAt', T(TX.t_aparelhos)); await falar('mtAt', t(pers().local ? TX.t_personalF : TX.t_personal, mil(PRECO_FER))); calar(); C.gravar(); }
      for (;;) {
        const p = parJ(), ops = [], acoes = [];
        const linhas = [temAcesso() ? t(TX.t_vale, dataDe(a.ate - 1)) : T(TX.t_semPlano)]; if (temFer()) { const P = pers(); linhas.push(P.local ? t(TX.t_persAte, P.nome, dataDe(a.ferAte - 1)) : t(TX.t_ferAte, dataDe(a.ferAte - 1))); }   // (8.1.1)
        ops.push({ t: T(temAcesso() ? TX.o_renovar : TX.o_pagar), sub: t(TX.fk, mil(PRECO_MES)), pri: !temAcesso() }); acoes.push('plano');
        if (p && temAcesso() && !parAcesso(p)) { ops.push({ t: t(TX.o_par, p.nome), pri: true }); acoes.push('par'); }
        ops.push({ t: txPers(), sub: t(TX.fkSem, mil(PRECO_FER)), off: temFer() }); acoes.push('fer');
        ops.push({ t: T(TX.o_ficha) }); acoes.push('ficha'); ops.push({ t: T(TX.o_tchau) }); acoes.push('tchau');
        const r = await C.card({ tit: T(TX.t_menu), txt: linhas.join('\n'), ops }), ac = acoes[r];
        if (!ac || ac === 'tchau') break;
        if (ac === 'plano') { if (!C.pagar(PRECO_MES)) { await falar('mtAt', t(TX.t_semGrana, mil(PRECO_MES))); calar(); continue; }
          a.ate = Math.max(a.ate | 0, dia()) + DIAS_MES; C.gravar(); await falar('mtAt', t(TX.t_pago, dataDe(a.ate - 1))); calar();
          if (p && !parAcesso(p)) { await cenaParPaga(false); noBalcao(); } continue; }
        if (ac === 'par') { await cenaParPaga(false); noBalcao(); continue; }
        if (ac === 'fer') { await contratarFer(); noBalcao(); continue; }
        if (ac === 'ficha') { const at = api.atributosJogador(); await C.avisoCard(t(TX.ficha, fmt1(at.velocidade), fmt1(at.resistencia), fmt1(at.forca)) + '\n' + t(TX.fichaTot, a.total | 0, treinosHoje(), TREINOS_DIA), T(TX.o_ficha)); }
      }
      await falar('mtAt', T(TX.t_tchau)); calar();
      } finally { if (Tn) Tn.yawAlvo = SUL; L.camRec = null; L.cena = false; api.camCena(null); if (M.comp && M.comp.ator()) M.comp.prender(false); }
    }
    // QUEM VEIO JUNTO paga o próprio plano: "Deixa que eu pago o meu.", vai ao balcão, o som do dinheiro, "Prontinho."
    async function cenaParPaga(naCatraca) {
      const p = parJ(), A = M.comp && M.comp.ator(), s = S(), J = s.jog; if (!p || !A || L.parPagando) return;
      L.parPagando = true; L.cena = true; const tipo0 = A.tipo;
      try {
        M.comp.prender(true); J.andando = false; J.rota = null;
        // ela/ele vai à lateral oeste do balcão e fica de frente para a Tainá (os dois de perfil para a câmera, que vem do sul);
        //   o jogador, se estiver na recepção, fica à esquerda do quadro (sem tapar o balcão)
        const bx = L.A.balcao, cx = bx.x - 1.9, cz = bx.z - 0.15, Tn = s.falantesExtra && s.falantesExtra.mtAt && s.falantesExtra.mtAt.A;
        if (!naCatraca && J.z > ZC && Math.hypot(J.x - (bx.x + 1.1), J.z - (bx.z + 0.9)) > 0.3) { await api.preto(true, 250); J.x = bx.x + 1.1; J.z = bx.z + 0.9; J.y = 0; J.sentado = false; await api.preto(false, 250); }   // à direita do quadro, fora da linha da Tainá
        if (J.z > ZC) virar(J, cx, cz);
        api.camCena({ px: bx.x - 0.7, py: 1.95, pz: bx.z + 3.9, tx: bx.x - 0.7, ty: 1.15, tz: bx.z - 0.1 }); limparQuadro();
        virar(A, J.x, J.z); await falar(M.comp.fid, T(TX.p_pago)); calar();
        await falar('mtAt', T(TX.t_parVai)); calar();
        await ir(A, cx, cz, 1.6); A.tipo = 'acadM'; A.yaw = A.yawAlvo = LESTE; if (Tn) virar(Tn, A.x, A.z);
        L.balcaoPose = { A, t: 0 }; await api.esperar(700);
        try { api.somDinheiro(); } catch (e) { /* sem som */ }
        await api.esperar(500); L.balcaoPose = null;
        const a = dados(); a.parAte[p.id] = Math.max(a.parAte[p.id] | 0, dia()) + DIAS_MES; C.gravar();   // 30 dias, como o plano do jogador (não herda o que ele pagou adiantado)
        await falar('mtAt', T(TX.t_parObrigada)); calar();
        if (J.z > ZC) virar(A, J.x, J.z); else A.yaw = A.yawAlvo = SUL;
        await falar(M.comp.fid, T(TX.p_pronto)); calar();
        if (Tn) Tn.yawAlvo = SUL;
      } catch (e) { console.warn('[Academia] o plano de quem veio junto:', e); }
      finally { A.tipo = tipo0 === 'acadM' ? 'comp' : tipo0 || 'comp'; M.comp.prender(false); api.camCena(L.camRec || null); L.cena = !!L.camRec; L.parPagando = false; }
    }

    // ================================================================ A FERNANDA (a personal de fora, por semana)
    const AP_FER = () => { const acha = (l, n) => Math.max(0, l.findIndex((x) => x.nome === n)); return { pele: PELES_FITZ[1].cor, cabelo: '#6e1a2e', estilo: acha(ESTILOS_CABELO, 'Cacheado volumoso'), rosto: acha(ROSTOS, 'Delicada'), labio: 1, barba: 0, corBarba: '#6e1a2e', enfeites: { t: { bd: 'caveira_serpentes' } } }; };
    // (8.1.1, pedido do Herick) FORA DO PAÍS a Fernanda (que mora na cidadezinha) não vem: no lugar dela, o(a) personal da casa, um por
    //   país, que rende metade do bônus dela (+50% em vez de +100%). O mesmo contrato semanal (metro.acad.ferAte) e o mesmo lugar na cena.
    const PERS_LOCAL = { EN: ['Jake Morris', false, 7101], ES: ['Lucía Romero', true, 7102], IT: ['Marco Bellini', false, 7103], DE: ['Jonas Weber', false, 7104], FR: ['Camille Durand', true, 7105], AR: ['Martín Sosa', false, 7106], CO: ['Valentina Ríos', true, 7107], CL: ['Ignacio Vera', false, 7108], BO: ['Rodrigo Quispe', false, 7109] };
    function pers() {
      let p = null; try { const I = C.info(); if (I && I.fora) p = (I.lugar && I.lugar.pais) || 'EN'; } catch (e) { p = null; }
      if (!p) return { nome: 'Fernanda', fem: true, local: false, ap: AP_FER, k: 2 };
      const q = PERS_LOCAL[p] || ['Alex Costa', false, 7110];
      return { nome: q[0], fem: q[1], local: true, k: 1.5, ap: () => { const a = api.apFixa ? api.apFixa(q[2], q[1] ? 'F' : 'M') : api.gerarAparencia(q[2], q[1] ? 'F' : 'M'); return Object.assign({}, a, { barba: q[1] ? 0 : a.barba }); } };
    }
    // (8.9.1, defeito do Herick: em outro país o botão dizia "Mais uma semana com a Fernanda", que nem está lá) o texto é de quem trabalha AQUI: a Fernanda só no
    //   Brasil, e só se foi ela que ele contratou; fora, "Contratar um personal" ou, se já contratou o(a) da casa deste país, o nome dele(a)
    const jaFer = () => { const a = dados(); return !!(a.ferBR || (a.ferVeio && !a.persLocal)); };
    function txPers() { const a = dados(), P = pers(); if (P.local) return a.persLocal === P.nome && !temFer() ? t(TX.o_renPers, P.nome) : T(TX.o_contratar); return T(jaFer() && !temFer() ? TX.o_renFer : TX.o_personal); }
    function criarFer() {
      if (L.fer) return L.fer; let A = null; const P = pers();
      try { A = api.criarNPCFixo(P.ap(), P.fem, 19, ['#151517', '#151517', '#2a2a2e', '#151517']); } catch (e) { console.warn('[Academia] personal:', e); return null; }
      A.vel = 1.4; A.tipo = 'acadM'; A.persNome = P.nome; const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.acFer = { A, nome: P.nome, voz: P.fem ? 0 : 1 }; L.fer = A; return A;
    }
    function tirarFer() { const s = S(); if (s && s.falantesExtra) delete s.falantesExtra.acFer; if (L.fer) { try { api.descartarPessoa(L.fer); } catch (e) { /* nada */ } } L.fer = null; }
    const conheceFer = () => { try { const c = api.historia ? api.historia().ler('cidade') : null; return !!(c && c.academia && c.academia.conheceuFernanda) || jaFer(); } catch (e) { return jaFer(); } };
    async function contratarFer() {
      const a = dados();
      if (!temAcesso()) { await falar('mtAt', T(TX.t_planoPrimeiro)); calar(); return; }
      const P = pers();   // (8.1.1) a Fernanda (no Brasil) ou o(a) personal da casa (fora)
      if (L.fer && L.fer.persNome !== P.nome) tirarFer();                  // mudou de país com a semana em curso: quem aparece é o daqui
      if (!temFer() && (P.local ? a.persLocal === P.nome : jaFer())) { const r = await C.card({ tit: P.nome, txt: P.local ? t(TX.t_persAcabou, P.nome, mil(PRECO_FER)) : t(TX.t_ferAcabou, mil(PRECO_FER)), ops: [{ t: txPers(), sub: t(TX.fkSem, mil(PRECO_FER)), pri: true }, { t: T(TX.agoraNao) }] }); if (r !== 0) return; }
      else if (P.local) {
        await falar('mtAt', T(TX.t_quem)); await falar('jog', T(TX.j_persLocal)); await falar('mtAt', t(TX.t_persLocalQ, P.nome)); calar();
        const r = await C.card({ tit: P.nome, txt: t(TX.comPers, P.nome), ops: [{ t: t(TX.o_chamarP, P.nome), sub: t(TX.fkSem, mil(PRECO_FER)), pri: true }, { t: T(TX.agoraNao) }] }); if (r !== 0) return;
      }
      else {
        await falar('mtAt', T(TX.t_quem)); await falar('jog', T(conheceFer() ? TX.j_ferConhece : TX.j_ferNova)); calar();
        const r = await C.card({ tit: 'Fernanda', txt: T(TX.t_ferQ), ops: [{ t: T(TX.o_chamarFer), sub: t(TX.fkSem, mil(PRECO_FER)), pri: true }, { t: T(TX.agoraNao) }] }); if (r !== 0) return;
      }
      if (!C.pagar(PRECO_FER)) { await falar('mtAt', t(TX.t_semGrana, mil(PRECO_FER))); calar(); return; }
      const conhecia = conheceFer(); a.ferAte = Math.max(a.ferAte | 0, dia()) + DIAS_FER; const jaBR = jaFer(); a.ferVeio = true; if (P.local) { a.ferBR = jaBR; a.persLocal = P.nome; } else a.ferBR = true; C.gravar();
      await falar('mtAt', T(P.local ? TX.t_persPago : TX.t_ferPago)); calar();
      if (!ferHorario()) { await falar('mtAt', P.local ? t(TX.t_persFolga, P.nome) : T(TX.t_ferFolga)); calar(); return; }
      // ela chega pela porta e vem até o jogador
      const s = S(), J = s.jog; L.cena = true;
      try {
        await api.preto(true, 350); const F = criarFer(); if (!F) return; F.cena = true;
        F.x = -0.2; F.z = L.A.porta.z - 0.1; F.yaw = F.yawAlvo = NORTE; J.x = 1.75; J.z = 4.95; J.y = 0; J.sentado = false; virar(J, 0.6, 5.1); J.andando = false;
        const pa = M.comp && M.comp.ator(); if (pa) { M.comp.prender(true); pa.x = 3.5; pa.z = 5.6; virar(pa, 0.6, 5.1); }
        api.camCena({ px: 1.15, py: 1.9, pz: 9.2, tx: 1.15, ty: 1.1, tz: 5.0 }); limparQuadro(); await api.preto(false, 350);
        await ir(F, 0.6, 5.1, 1.4); F.tipo = 'acadM'; virar(F, J.x, J.z); virar(J, F.x, F.z);
        api.camCena({ px: 2.5, py: 2.6, pz: 2.5, tx: 0.95, ty: 1.1, tz: 5.2 }); limparQuadro();   // ela se apresenta: a câmera de dentro do vidro pega o rosto dela (três quartos)
        if (P.local) { await falar('acFer', t(TX.p_chega, P.nome)); await falar('acFer', T(TX.p_regra)); }
        else { await falar('acFer', T(conhecia ? TX.f_chegaConhece : TX.f_chegaNova)); await falar('acFer', T(TX.f_regra)); }
        calar();
        F.cena = false;
      } finally { api.camCena(L.camRec || null); L.cena = !!L.camRec; if (M.comp && M.comp.ator()) M.comp.prender(false); }
    }
    async function falarFer() {
      const a = dados(), F = L.fer; if (!F) return; virar(F, S().jog.x, S().jog.z);
      const resta = (a.ferAte | 0) - 1 - dia(); await falar('acFer', resta <= 0 ? T(TX.f_ultimo) : t(TX.f_semana, dataDe(a.ferAte - 1)));
      const prox = TIPOS.filter((tp) => !falhouHoje(tp)); await falar('acFer', T(DICA[pick(prox.length ? prox : TIPOS)])); calar();
    }
    // a agenda dela: chega pela porta às 7h (ou quando a semana começa) e vai embora às 21h (ou quando a semana acaba)
    function tickFerAgenda(dt) {
      if ((L.tAg -= dt) > 0 || L.cena || L.mg) return; L.tAg = 2; const deve = temFer() && ferHorario();
      if (deve && !L.fer) { const F = criarFer(); if (F) { F.x = 0.2; F.z = L.A.porta.z; F.yaw = F.yawAlvo = NORTE; F.cena = true; ir(F, -1.6, ZC - 1.0, 1.4).then((ok) => { if (ok && L.fer === F) { F.cena = false; F.tipo = 'acadM'; } }); } }
      else if (!deve && L.fer && !L.fer.saindo) { const F = L.fer; F.saindo = true; F.cena = true; ir(F, L.A.porta.x, L.A.porta.z, 1.4).then((ok) => { if (ok && L.fer === F) tirarFer(); }); }
    }
    // a Fernanda anda pela academia atrás do jogador (de longe), espera do lado do aparelho e torce
    function tickFer(dt) {
      const F = L.fer, s = S(), J = s.jog; if (!F || F.cena || L.mg) return;
      if (F.tipo === 'cena' && F.rota && F.rota.length) return;          // andando
      const dj = Math.hypot(F.x - J.x, F.z - J.z);
      if ((L.tFer -= dt) <= 0) {
        L.tFer = 1.6;
        const alvoZ = J.z < ZC ? J.z + 1.0 : ZC - 0.8, alvoX = J.z < ZC ? J.x + 1.2 : -1.8;
        if (Math.hypot(F.x - alvoX, F.z - alvoZ) > 1.8 && (dj > 2.6 || J.z >= ZC)) { const pts = (caminho(F.x, F.z, alvoX, alvoZ) || []).map((p) => [p.x, p.z]); if (pts.length) { F.tipo = 'cena'; api.andar(F, pts, 1.4).then(() => { F.tipo = 'acadM'; F.andando = false; }); } }
      }
      if (F.tipo !== 'cena' && dj < 4) virar(F, J.x, J.z);
    }

    // ================================================================ O TREINO (minigames)
    let elOv = null;
    function fecharOverlay() { if (elOv) { elOv.remove(); elOv = null; } window.removeEventListener('keydown', teclaMini, true); }
    function teclaMini(e) { if (!L.mg || L.mg.fase !== 'jogo') return; if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyJ' || e.code === 'NumpadEnter') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) toque(); } }
    function css() {
      if (document.getElementById('amCss')) return; const st = document.createElement('style'); st.id = 'amCss';
      st.textContent = '#amMini{position:fixed;inset:0;z-index:12;pointer-events:none;font-family:var(--font-body);top:calc(50px + env(safe-area-inset-top,0px))}'
        + '#amMini.cartao{z-index:22;top:0;pointer-events:auto;display:grid;place-items:center;background:rgba(6,6,8,.35)}'
        + '#amMini .cx{width:min(440px,94%);background:#1c1c1f;border:4px solid #f2c230;color:#f2f2ee;padding:12px 14px;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;box-shadow:0 6px 0 rgba(0,0,0,.45);max-height:calc(100% - 16px);overflow:auto}'
        + '#amMini .cx h3{margin:0;font:700 15px/1.2 var(--font-display);letter-spacing:.08em;color:#f2c230;text-transform:uppercase}#amMini .cx p{margin:0;font-size:14px;line-height:1.4;white-space:pre-line}#amMini .cx .ex{font-size:13px;color:#f2c230}'
        + '#amMini .cx .bs{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}#amMini .cx button{height:42px;padding:0 18px;font-size:13px;pointer-events:auto}'
        + '#amMini .tt{position:absolute;left:50%;top:2px;transform:translateX(-50%);text-align:center;font:700 15px/1.2 var(--font-display);color:#f2c230;text-shadow:0 2px 0 #000;letter-spacing:.06em;white-space:nowrap;background:rgba(16,26,40,.85);padding:3px 10px}'
        + '#amMini .in{position:absolute;left:50%;top:27px;transform:translateX(-50%);font:700 13px/1.2 var(--font-body);color:#f2f2ee;text-shadow:0 2px 0 #000;white-space:nowrap;background:rgba(16,26,40,.85);padding:2px 10px}'
        + '#amMini .ct{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font:700 64px/1 var(--font-display);color:#f2c230;text-shadow:0 4px 0 #000}'
        + '#amMini .fl{position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);font:700 20px/1 var(--font-display);color:#f2f2ee;text-shadow:0 3px 0 #000;white-space:nowrap;transition:opacity .3s}'
        + '#amMini .md{position:absolute;left:50%;bottom:calc(30px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:min(420px,calc(100vw - 300px));display:flex;flex-direction:column;gap:4px}'
        + '#amMini .bar{position:relative;height:26px;background:#1c1c1f;border:3px solid #f2f2ee;box-sizing:border-box;overflow:hidden}#amMini .bar.fina{height:12px;border-width:2px}'
        + '#amMini .bar i{position:absolute;top:0;bottom:0;display:block}#amMini .bar .pt{top:2px;bottom:2px;width:10px;margin-left:-5px;background:#f2f2ee}'
        + '#amMini .tp{position:absolute;right:max(18px,env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));width:112px;height:112px;border-radius:50%;background:#f2c230;border:5px solid #1c1c1f;box-shadow:0 6px 0 #8a6a10;display:grid;place-items:center;font:700 18px/1 var(--font-display);color:#1c1c1f;pointer-events:none}'
        + '#amMini .tp.on{transform:translateY(4px);box-shadow:0 2px 0 #8a6a10}'
        + '@media (max-height:420px){#amMini .tp{width:88px;height:88px;font-size:15px}#amMini .ct{font-size:48px}#amMini .md{bottom:calc(18px + env(safe-area-inset-bottom,0px))}}';
      document.head.appendChild(st);
    }
    function cartao(tit, txt, botoes, extra) {
      css(); fecharOverlay();
      return new Promise((res) => {
        const el = document.createElement('div'); el.id = 'amMini'; el.className = 'cartao'; const cx = document.createElement('div'); cx.className = 'cx';
        const h = document.createElement('h3'); h.textContent = tit; const p = document.createElement('p'); p.textContent = txt; cx.append(h, p);
        if (extra) { const x = document.createElement('div'); x.className = 'ex'; x.textContent = extra; cx.appendChild(x); }
        const bs = document.createElement('div'); bs.className = 'bs';
        botoes.forEach((tx, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pxBtn' + (i === 0 ? ' pxPrim' : ''); b.textContent = tx; b.onclick = (e) => { e.stopPropagation(); try { api.som(); } catch (e2) { /* nada */ } res(i); }; bs.appendChild(b); });
        cx.appendChild(bs); el.appendChild(cx); (document.getElementById('raizJogo') || document.body).appendChild(el); elOv = el; L.cartaoAberto = res;
      }).finally(() => { L.cartaoAberto = null; fecharOverlay(); });
    }
    // o HUD: título e informação em cima, a contagem no meio, o medidor embaixo (uma ou duas barras) e o botão (qualquer toque vale)
    function hud(tipo) {
      css(); fecharOverlay();
      const el = document.createElement('div'); el.id = 'amMini'; el.style.pointerEvents = 'auto'; el.style.touchAction = 'none';
      const md = { esteira: '<div class="bar"><i style="left:0;width:16%;background:#a8202a"></i><i style="right:0;width:30%;background:#1f7a4d;opacity:.55"></i><i class="pt a"></i></div>',
        bicicleta: '<div class="bar"><i class="fx" style="background:#1f7a4d"></i><i class="pt a"></i></div><div class="bar fina"><i class="b" style="left:0;background:#f2c230"></i></div>',
        abdominal: '<div class="bar"><i class="fx" style="background:#1f7a4d"></i><i class="pt a" style="width:8px;margin-left:-4px"></i></div>',
        supino: '<div class="bar"><i class="b" style="left:0;background:#f2c230"></i><i style="right:0;width:6px;background:#1f7a4d"></i></div><div class="bar fina"><i class="c" style="left:0;background:#a8202a"></i></div>',
        agachamento: '<div class="bar"><i class="fx" style="background:#1f7a4d"></i><i style="right:0;width:6%;background:#a8202a"></i><i class="b" style="left:0;background:#f2c230;opacity:.9"></i><i class="pt a"></i></div>',
        rosca: '<div class="bar"><i class="b" style="left:0;background:#f2c230"></i><i style="right:0;width:6px;background:#1f7a4d"></i></div><div class="bar fina"><i class="c" style="left:0;background:#a8202a"></i></div>' }[tipo];
      el.innerHTML = '<div class="tt"></div><div class="in"></div><div class="ct"></div><div class="fl"></div><div class="md">' + md + '</div><div class="tp"></div>';
      el.querySelector('.tt').textContent = T(TX['tit_' + tipo]); el.querySelector('.tp').textContent = T(TX.toque);
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (L.mg && L.mg.fase === 'jogo') toque(); const b = el.querySelector('.tp'); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 90); });
      window.addEventListener('keydown', teclaMini, true);
      (document.getElementById('raizJogo') || document.body).appendChild(el); elOv = el; return el;
    }
    function flash(txt) { if (!elOv) return; const f = elOv.querySelector('.fl'); if (!f) return; f.textContent = txt; f.style.opacity = '1'; clearTimeout(L.tmFl); L.tmFl = setTimeout(() => { if (f) f.style.opacity = '0'; }, 800); }
    function atualizarHud() {
      const G = L.mg; if (!G || !elOv) return; const cc = elOv._q || (elOv._q = {}), q = (sl) => (sl in cc ? cc[sl] : (cc[sl] = elOv.querySelector(sl))), resta = Math.max(0, Math.ceil(G.dur - G.t)), sg = t(TX.seg, resta), w = (sl, v) => { const e = q(sl); if (e) e.style.width = (clampN(v, 0, 1) * 100) + '%'; }, lf = (sl, v) => { const e = q(sl); if (e) e.style.left = (clampN(v, 0, 1) * 100) + '%'; };
      const info = q('.in'), tx = (v) => { if (info.textContent !== v) info.textContent = v; };   // (só escreve quando muda)
      if (G.tipo === 'esteira') { tx(t(TX.kmh, Math.round((6 + 10 * clampN(G.t / G.dur, 0, 1)) * G.df)) + ' · ' + sg); lf('.a', 0.5 + G.p * 0.5); }
      else if (G.tipo === 'abdominal') { tx(t(TX.hAbd, G.reps, ABD.reps, G.erros, ABD.erros) + ' · ' + sg); const f = q('.fx'); if (f) { f.style.left = ((0.5 - G.faixa / 2) * 100) + '%'; f.style.width = (G.faixa * 100) + '%'; } lf('.a', G.marca); }
      else if (G.tipo === 'supino') { tx(t(TX.hReps, G.reps, SUP.reps) + ' · ' + sg); w('.b', G.b); w('.c', G.noPeito / SUP.peito); }
      else if (G.tipo === 'bicicleta') { tx(t(TX.hBic, Math.floor(G.noVerde), BIC.precisa) + ' · ' + sg); const f = q('.fx'); if (f) { f.style.left = ((BIC.alvo - BIC.faixa / 2) * 100) + '%'; f.style.width = (BIC.faixa * 100) + '%'; } lf('.a', G.v); w('.b', G.noVerde / BIC.precisa); }
      else if (G.tipo === 'agachamento') { tx(t(TX.hRepsE, G.reps, AGA.reps, G.erros, AGA.erros) + ' · ' + sg); const f = q('.fx'); if (f) { f.style.left = (AGA.j0 * 100) + '%'; f.style.width = ((AGA.j1 - AGA.j0) * 100) + '%'; } lf('.a', G.k); w('.b', G.ag === 'sobe' ? 1 - G.k : 0); }
      else if (G.tipo === 'rosca') { tx(t(TX.hRepsE, G.reps, ROS.reps, G.erros, ROS.erros) + ' · ' + sg); w('.b', G.c); w('.c', G.bal); }
    }
    function toque() {
      const G = L.mg; if (!G || G.fase !== 'jogo') return; G.toques = (G.toques | 0) + 1; const agora = G.t;
      if (G.tipo === 'esteira') { G.p = Math.min(1, G.p + EST.toque); SOM.toque(); }
      else if (G.tipo === 'abdominal') {
        if (G.sobe > 0) return; const dentro = Math.abs(G.marca - 0.5) <= G.faixa / 2;
        if (dentro) { G.reps++; G.sobe = ABD.sobe; G.meia = false; G.vel *= 1 + ABD.cansa; G.faixa = lerpN(ABD.faixa0, ABD.faixa1, G.reps / ABD.reps); SOM.certo(); torce(); } else { G.erros++; G.sobe = ABD.sobe; G.meia = true; SOM.erro(); }
      } else if (G.tipo === 'supino') {
        if (G.desce > 0) return; G.b = Math.min(1, G.b + SUP.toque); SOM.toque();
        if (G.b >= 1) { G.reps++; G.peso *= 1 + SUP.cansa; SOM.certo(); torce(); if (G.reps >= SUP.reps) acabar(true); else G.desce = SUP.desce; }
      } else if (G.tipo === 'bicicleta') { G.v = Math.min(1, G.v + BIC.toque); SOM.toque(); }
      else if (G.tipo === 'agachamento') {
        if (G.ag === 'topo') return;                                       // (8.0.17) acabou de subir: os toques que sobraram não contam
        if (G.ag === 'desce') { if (G.k < AGA.cedo) return; if (G.k < AGA.j0) { G.erros++; G.ag = 'raso'; G.ta2 = 0; SOM.erro(); flash(T(TX.raso)); } else if (G.k <= AGA.j1) { G.ag = 'sobe'; SOM.toque(); } }
        else if (G.ag === 'sobe') { G.k = Math.max(0, G.k - AGA.toque); SOM.toque(); if (G.k <= 0) { G.reps++; SOM.certo(); torce(); if (G.reps >= AGA.reps) acabar(true); else { G.ag = 'topo'; G.ta2 = 0; G.k = 0; } } }
      } else if (G.tipo === 'rosca') {
        if (G.ag === 'desce') { G.bal += ROS.naDescida; G.tUlt = agora; SOM.toque(); }   // (8.0.17) tocar com o halter descendo também balança
        else if (G.ag !== 'sobe') return;
        else { const rapido = agora - (G.tUlt == null ? -9 : G.tUlt) < ROS.rapido; G.tUlt = agora; if (rapido) G.bal += ROS.balanco; G.c = Math.min(1, G.c + ROS.toque); SOM.toque(); }
        if (G.bal >= 1) { G.erros++; G.bal = 0; G.ag = 'roubou'; G.ta2 = 0; SOM.erro(); flash(T(TX.balancou)); if (G.erros >= ROS.erros) { G.motivo = 'erros'; acabar(false); } return; }
        if (G.c >= 1) { G.reps++; SOM.certo(); torce(); if (G.reps >= ROS.reps) acabar(true); else { G.ag = 'desce'; G.ta2 = 0; } }
      }
    }
    function torce() { if (L.fer && L.mg && L.mg.comFer) L.fer.torce = 0.9; }
    function tickJogo(dt) {
      const G = L.mg; G.t += dt;
      if (G.tipo === 'esteira') { const v = lerpN(EST.v0, EST.v1, clampN(G.t / G.dur, 0, 1)) * G.df; G.v = v; G.p -= v * dt; if (G.p <= -1) { G.motivo = 'queda'; return acabar(false); } if (G.t >= G.dur) return acabar(true); }
      else if (G.tipo === 'abdominal') { G.fm = (G.fm + dt * G.vel) % 2; G.marca = G.fm < 1 ? G.fm : 2 - G.fm; if (G.sobe > 0) G.sobe = Math.max(0, G.sobe - dt); if (G.erros >= ABD.erros) { G.motivo = 'erros'; return acabar(false); } if (G.reps >= ABD.reps && G.sobe <= 0) return acabar(true); if (G.t >= G.dur && G.sobe <= 0) { G.motivo = 'tempo'; return acabar(false); } }
      else if (G.tipo === 'supino') { if (G.desce > 0) { G.desce = Math.max(0, G.desce - dt); G.b = G.desce / SUP.desce; } else { G.b = Math.max(0, G.b - G.peso * dt); G.noPeito = G.b < 0.04 ? G.noPeito + dt : 0; if (G.noPeito >= SUP.peito) { G.motivo = 'peito'; return acabar(false); } } if (G.t >= G.dur) { G.motivo = 'tempo'; return acabar(false); } }
      else if (G.tipo === 'bicicleta') { G.v = Math.max(0, G.v - BIC.cai * G.df * dt * (0.6 + G.v)); if (Math.abs(G.v - BIC.alvo) <= BIC.faixa / 2) G.noVerde += dt; if (G.noVerde >= BIC.precisa) return acabar(true); if (G.t >= G.dur) { G.motivo = 'tempo'; return acabar(false); } }
      else if (G.tipo === 'agachamento') {
        if (G.ag === 'desce') { G.k = Math.min(1, G.k + dt / (AGA.desce / G.df)); if (G.k >= 1) { G.erros++; G.ag = 'travou'; G.ta2 = 0; SOM.erro(); flash(T(TX.travou)); } }
        else if (G.ag === 'sobe') G.k = Math.min(AGA.j1, G.k + AGA.peso * G.df * dt);
        else if (G.ag === 'topo') { G.k = 0; G.ta2 += dt; if (G.ta2 >= AGA.topo) { G.ag = 'desce'; G.ta2 = 0; } }
        else if (G.ag === 'levanta') { G.k = Math.max(0, G.k - dt * 1.4); if (G.k <= 0) G.ag = 'desce'; }   // (8.0.17, revisão) antes o else de baixo pegava o 'levanta' e pulava a subida suave
        else { G.ta2 += dt; if (G.ag === 'raso') G.k = Math.max(0, G.k - dt * 1.6); else G.k = 1; if (G.ta2 > (G.ag === 'travou' ? AGA.trava : 0.5)) { G.ag = G.ag === 'travou' ? 'levanta' : 'desce'; if (G.ag === 'desce') G.k = Math.max(0, G.k); } }
        if (G.erros >= AGA.erros && (G.ag === 'desce' || G.ag === 'levanta')) { G.motivo = 'erros'; return acabar(false); }
        if (G.t >= G.dur) { G.motivo = 'tempo'; return acabar(false); }
      } else if (G.tipo === 'rosca') {
        G.bal = Math.max(0, G.bal - ROS.solta * dt);
        if (G.ag === 'sobe') G.c = Math.max(0, G.c - (G.tUlt != null && G.t - G.tUlt > ROS.lento ? ROS.cai : 0.12) * G.df * dt);
        else { G.ta2 += dt; G.c = Math.max(0, 1 - G.ta2 / ROS.desce) * (G.ag === 'roubou' ? 0.6 : 1); if (G.ta2 >= ROS.desce) { G.ag = 'sobe'; G.c = 0; } }
        if (G.t >= G.dur) { G.motivo = 'tempo'; return acabar(false); }
      }
      atualizarHud();
    }
    function acabar(ok) { const G = L.mg; if (!G || G.fase !== 'jogo') return; G.fase = ok ? 'ok' : 'falha'; G.ta = 0; atualizarHud(); if (G.fimJogo) G.fimJogo(ok); }

    // ---- quem fica onde na cena do treino: o jogador no aparelho dele, quem veio junto no do lado, a Fernanda do outro lado
    function pontoFer(q, q2) {
      if (q.tipo === 'esteira') return { x: q.x - 0.85, z: q.z + 1.0, yaw: NORTE };            // no chão, no corredor entre as esteiras (fora de onde ele cai)
      if (q.tipo === 'bicicleta') return { x: (q2 ? (q.x + q2.x) / 2 : q.x + 0.55), z: q.z + 0.95, yaw: NORTE };   // atrás dos dois, de pé (a câmera vem da frente: ela aparece entre eles)
      if (q.tipo === 'abdominal') return { x: q.x - 0.9, z: q.z - 0.75, yaw: SUL };              // na cabeceira (a câmera vem do sul)
      if (q.tipo === 'supino') return { x: q.x, z: q.z - 1.5, yaw: SUL };   // (8.0.48, bug do Herick) a 0,88 ela ficava dentro da cabeça dele; agora 1,5 m atrás, no corredor alargado                     // (8.0.17) atrás do suporte, na cabeceira, de frente para ele (quem dá segurança): antes ficava do lado, dentro da barra
      if (q.tipo === 'agachamento') return { x: q.x - 1.05, z: q.z + 0.75, yaw: LESTE, olha: { x: q.x, z: q.z + 2.4 } };   // na frente da gaiola, em três quartos para a câmera (a gaiola do lado fica livre na cena)
      return { x: q.x + 0.9, z: q.z - 1.0, yaw: OESTE, olha: { x: q.x + 1.8, z: q.z + 0.5 } };    // rosca: na frente e do lado dele, virada para a câmera
    }
    // a câmera do treino: de lado, enquadrando os três (o do lado e a Fernanda entram na conta do centro)
    function camDe(q, q2, f) {
      const ps = [[q.x, q.z]]; if (q2) ps.push([q2.x, q2.z]); if (f) ps.push([f.x, f.z]);
      const cx = ps.reduce((a, p) => a + p[0], 0) / ps.length, cz = ps.reduce((a, p) => a + p[1], 0) / ps.length;
      const c = {
        esteira: cx > -2 ? { px: cx + 2.1, py: 2.9, pz: cz + 2.55, tx: cx - 0.1, ty: 0.9, tz: cz } : { px: cx + 2.2, py: 2.6, pz: cz + 3.4, tx: cx - 0.2, ty: 0.9, tz: cz },              // de trás e do lado, por cima da esteira da frente; (8.1.2) com as esteiras do outro lado, mais perto e do alto, longe das gaiolas
        bicicleta: { px: cx + 0.6, py: 3.0, pz: -6.8, tx: cx, ty: 0.85, tz: cz + 0.5 },          // da frente (entre as bicicletas e as TVs): os rostos, as mãos no guidão e a Fernanda atrás        // da frente e do alto, pelo noroeste: os rostos e as mãos no guidão          // da frente e do alto (entre as bicicletas e as TVs): os rostos e as mãos no guidão
        abdominal: { px: cx + 0.3, py: 2.9, pz: cz + 2.9, tx: cx, ty: 0.3, tz: cz + 0.05 },        // de lado (perpendicular aos colchonetes) e do alto
        supino: { px: cx + 1.9, py: 3.1, pz: cz + 2.3, tx: cx, ty: 0.55, tz: cz - 0.1 },          // do alto: o rosto de quem está deitado aparece
        agachamento: { px: cx - 0.6, py: 1.9, pz: cz + 4.2, tx: cx, ty: 1.0, tz: cz },               // de frente (eles olham para o sul)
        rosca: { px: cx + 3.8, py: 1.6, pz: cz + 0.6, tx: cx - 0.2, ty: 1.0, tz: cz },           // de frente, na altura do peito (eles olham para a sala)
      }[q.tipo];
      c.pz = Math.min(c.pz, ZC - 0.45); c.px = clampN(c.px, -8.4, 8.4); return c;       // sempre do lado de dentro do vidro
    }
    // durante a cena, quem passa na frente da câmera (ou entre ela e o aparelho) some até sair dali
    const VQ = new THREE.Vector3();
    function limparQuadro() {
      const c = S().camCena; if (!c || typeof c !== 'object') return;
      const vx = c.tx - c.px, vz = c.tz - c.pz, n2 = vx * vx + vz * vz || 1, J = S().jog, G = L.mg, dJ = Math.hypot(J.x - c.px, J.z - c.pz), v = L.cAnt || (L.cAnt = [1e9, 0, 0, 0]), corte = Math.abs(c.px - v[0]) > 0.6 || Math.abs(c.pz - v[1]) > 0.6 || Math.abs(c.tx - v[2]) > 0.6 || Math.abs(c.tz - v[3]) > 0.6; v[0] = c.px; v[1] = c.pz; v[2] = c.tx; v[3] = c.tz;   // (9.5.0) corte = a câmera pulou de lugar desde o quadro anterior
      const grupo = [J]; if (G && G.Pa) grupo.push(G.Pa); if (G && G.F) grupo.push(G.F); else if (L.fer && L.cena) grupo.push(L.fer); const pa = M.comp && M.comp.ator(); if (pa && !grupo.includes(pa)) grupo.push(pa);
      for (const P of L.npcs) {
        const A = P.A, ax = A.x - c.px, az = A.z - c.pz, fr = ax * vx + az * vz, u = clampN(fr / n2, 0, 0.85), d = Math.hypot(ax - vx * u, az - vz * u), da = Math.hypot(ax, az), cone = fr > 0 && da < Math.sqrt(n2) - 0.9 && fr / (da * Math.sqrt(n2) || 1) > 0.92, some = (da < 3.0 && fr > -0.3) || d < 0.6 || cone || (da < dJ + 1.0 && fr > 0 && fr / (da * Math.sqrt(n2) || 1) > 0.55) || grupo.some((Q) => Math.hypot(Q.x - A.x, Q.z - A.z) < (corte && P.e === 'vai' ? 3.6 : 0.9));   // (e quem chega a menos de 0,9 m de quem está na cena)   // perto da câmera, na linha até o alvo ou no cone de 23° na frente do grupo
        if (!!P.oculto !== some) { if (!some && !corte) { const cm = api.camera ? api.camera() : camera; if (naTela(cm, A)) continue; } esconder(P, some); }   // (9.5.0) quem sumiu do plano só volta fora do quadro ou no corte: uma aluna aparecia do nada na bicicleta
      }
    }
    function dbgQuadro() { const c = S().camCena, cam = api.camera ? api.camera() : null; return JSON.stringify({ c, cam: !!cam, n: L.npcs.map((P) => [P.e, +P.A.x.toFixed(2), +P.A.z.toFixed(2), !!P.oculto, P.A.m.raiz.visible, cam ? naTela(cam, P.A) : null]) }); }
    function naTela(cam, A) { VQ.set(A.x, 0.9, A.z); L.R.grupo.localToWorld(VQ); VQ.project(cam); return VQ.z < 1 && Math.abs(VQ.x) < 1.6 && Math.abs(VQ.y) < 1.4; }   // (só para o teste dbgQuadro)
    // (a cidade recalcula raiz.visible a cada quadro pelo S.meus: esconder é tirar do S.meus, mostrar é pôr de volta)
    function esconder(P, some) { const A = P.A, ms = S().meus; P.oculto = some; if (ms) { if (some) ms.delete(A.m); else if (!P.fora) ms.add(A.m); } A.m.raiz.visible = !some; if (A.blob) A.blob.visible = !some; }
    function mostrarTodos() { for (const P of L.npcs) if (P.oculto) esconder(P, false); }
    function estacaoPar(tp) { const E = L.A.E[tp], q = E.find((x) => x.papel === 'par'); if (q && !q.uso) return q; return E.find((x) => !x.uso && x.papel !== 'jog') || null; }

    async function treinar(tipo) {
      const s = S(), J = s.jog, a = dados(), m = C.mt();
      if (!temAcesso()) { await falar('jog', T(TX.venceu)); calar(); return; }
      if (falhouHoje(tipo)) { await falar('jog', T(TX.jaErrei)); calar(); return; }
      if (treinosHoje() >= TREINOS_DIA) { await falar('jog', t(TX.jaFez, TREINOS_DIA)); calar(); return; }
      if (hora() + H_TREINO > H_FECHA) { await falar('jog', T(TX.quaseFecha)); calar(); return; }
      const q = L.A.E[tipo].find((x) => x.papel === 'jog'); if (!q) return;
      if (q.uso && q.uso !== J) { const P = L.npcs.find((N) => N.A === q.uso); if (P) npcTroca(P); }
      for (const N of L.npcs.slice()) if (N.e === 'treina' && N.q && N.q.tipo === tipo && N.q !== q && Math.abs(N.q.x - q.x) + Math.abs(N.q.z - q.z) < 2.3) { N.q.bloqCena = true; npcTroca(N); }   // (revisor-cenas-3d) o aparelho do lado fica livre para a cena (sai quem estava nele)
      const p = parJ(), Pa = p && parAcesso(p) ? M.comp.ator() : null, q2 = Pa ? estacaoPar(tipo) : null, F = L.fer && !L.fer.saindo && ferHorario() && temFer() ? L.fer : null, pf = F ? pontoFer(q, q2) : null;
      const G = L.mg = { tipo, q, q2, Pa, F, comFer: !!F, fase: 'intro', t: 0, ta: 0, df: dificuldade(tipo), dur: { esteira: EST.dur, abdominal: ABD.dur, supino: SUP.dur, bicicleta: BIC.dur, agachamento: AGA.dur, rosca: ROS.dur }[tipo],
        p: 0.2, v: 0, reps: 0, erros: 0, marca: 0, fm: 0, vel: ABD.vel0, faixa: ABD.faixa0, sobe: 0, b: 1, peso: SUP.peso, noPeito: 0, desce: 0, noVerde: 0, k: 0, ag: tipo === 'rosca' ? 'sobe' : 'desce', c: 0, bal: 0, ta2: 0, ph: 0, ph2: 0 };
      G.vel *= G.df; G.peso *= G.df; L.cena = true;
      try {
        await api.preto(true, 350);
        J.sentado = false; J.rota = null; J.andando = false; q.uso = J; if (tipo === 'rosca') halteresNasMaos(J, q, true);
        if (Pa && q2) { M.comp.prender(true); q2.uso = Pa; Pa.tipo = q2.tipo === 'esteira' ? 'esteira' : 'acadM'; Pa.x = q2.x; Pa.z = q2.z; if (tipo === 'rosca') halteresNasMaos(Pa, q2, true); }
        else if (Pa) { M.comp.prender(true); emPe(Pa, q.ap.x + 0.9, q.ap.z, NORTE); virar(Pa, q.x, q.z); }
        if (F) { F.cena = true; F.rota = null; emPe(F, pf.x, pf.z, pf.yaw); virar(F, pf.olha ? pf.olha.x : q.x, pf.olha ? pf.olha.z : q.z); }
        api.camCena(camDe(q, q2, pf)); poseJogador(0.016); limparQuadro();   // (revisor-cenas-3d) o primeiro quadro já sem ninguém na frente
        await api.preto(false, 350);
        if (F) { F.torce = 1.2; await falar('acFer', T(Pa ? TX.f_dupla : TX.f_bora)); await falar('acFer', T(DICA[tipo])); calar(); }
        const n = ATRIB[tipo], at0 = api.atributosJogador();
        const instr = { esteira: t(TX.in_esteira, EST.dur), bicicleta: t(TX.in_bicicleta, BIC.precisa), abdominal: t(TX.in_abdominal, ABD.reps, ABD.erros), supino: t(TX.in_supino, SUP.reps), agachamento: t(TX.in_agachamento, AGA.reps, AGA.erros), rosca: t(TX.in_rosca, ROS.reps, ROS.erros) }[tipo];
        const r0 = await cartao(T(TX['tit_' + tipo]), instr, [T(TX.comecar), T(TX.agoraNao)], T(NOME_AT[n]) + ': ' + fmt1(at0[n]) + (F ? ' · ' + (pers().local ? t(TX.comPers, pers().nome) : T(TX.comFer)) : ''));
        if (r0 !== 0) { await voltar(); return; }
        hud(tipo); G.fase = 'conta'; atualizarHud(); const ct = elOv.querySelector('.ct');
        for (const c of ['3', '2', '1']) { ct.textContent = c; SOM.conta(); await api.esperar(650); if (!L.mg) return; }
        ct.textContent = T(TX.vai); SOM.vai(); setTimeout(() => { if (ct) ct.textContent = ''; }, 600);
        G.fase = 'jogo'; G.t = 0; if (tipo === 'supino') G.desce = SUP.desce;
        const ok = await new Promise((res) => { G.fimJogo = res; }); fecharOverlay();
        if (ok) { SOM.vitoria(); await api.esperar(1900); } else { if (tipo === 'esteira') SOM.tombo(); if (tipo === 'supino' || tipo === 'agachamento') SOM.barra(); await api.esperar(tipo === 'esteira' ? 3400 : 2600); }
        // as falas do fim: a Fernanda e quem veio junto (os três na cena)
        if (F) { F.torce = ok ? 2 : 0; await falar('acFer', T(ok ? TX.f_isso : TX.f_falhou)); }
        if (Pa) { G.parFala = true; await falar(M.comp.fid, t(ok ? (PAR_OK[p.id] && Math.random() < 0.6 ? PAR_OK[p.id] : pick(PAR_OK2)) : pick(PAR_FALHA))); }
        if (!F && !Pa) await falar('jog', T(ok ? TX.ufa : TX.putz)); calar();
        // o resultado
        if (m.treinoCont !== dia()) { m.treinoCont = dia(); m.treinos = 0; }
        m.treinos = (m.treinos | 0) + 1; a.total = (a.total | 0) + 1; m.treinoDia = dia();   // (8.0.48, bug do Herick) faltava marcar o dia: a rotina do mapa e o técnico (serieb.js: treinouHoje) olham metro.treinoDia, e o treino daqui nunca contava
        if (!ok) { if (a.falhaDia !== dia()) { a.falhaDia = dia(); a.falhou = {}; } a.falhou[tipo] = 1; }
        let kT = 1; try { kT = Espectros.efeito('treino', true); } catch (e) { /* ok */ }
        const at = api.atributosJogador(), antes = +at[n] || 5, g = ok ? Math.round(GANHO * (F ? pers().k : 1) * kT * 100) / 100 : 0,   /* (8.1.1) o(a) personal de fora do país rende metade do bônus da Fernanda */ depois = Math.min(10, Math.round((antes + g) * 100) / 100);
        at[n] = depois; PERSONAGEM.atributos = Object.assign({}, at);
        const d = C.dd(); d.precisaBanho = true; d.ultFisico = d.ativoDia = dia();
        try { if (ok) Espectros.mover('ativo', 2, 'treinou na academia'); if (m.discDia !== dia()) { m.discDia = dia(); Espectros.mover('disciplinado', 1.5, 'treinou'); } if (!ok) Espectros.mover('confiante', -1, 'falhou no treino'); } catch (e) { /* ok */ }
        try { api.tickHorario(H_TREINO / api.H_POR_S); } catch (e) { /* ok */ }
        C.gravar();
        const linha = ok ? (depois > antes ? t(TX.ganho, fmt1(depois - antes), T(NOME_AT[n]), fmt1(antes), fmt1(depois)) : t(TX.noMax, T(NOME_AT[n]))) : T(TX.semGanho);
        await cartao(T(TX.resultado), linha + '\n' + t(TX.totalHoje, treinosHoje(), TREINOS_DIA), [T(TX.ok)]);
        await voltar();
      } catch (e) { console.warn('[Academia] treino:', e); await voltar(); }
    }
    async function voltar() {
      const G = L.mg, s = S(), J = s.jog; fecharOverlay(); if (!G) { L.cena = false; return; }
      try { await api.preto(true, 300); } catch (e) { /* nada */ }
      G.fase = 'fim'; const q = G.q;
      largar(q, J); J.x = q.ap.x; J.z = q.ap.z; J.yaw = J.yawAlvo = SUL; J.y = 0;
      if (G.q2 && G.Pa) { largar(G.q2, G.Pa); }
      if (G.Pa) { G.Pa.x = q.ap.x + 0.9; G.Pa.z = q.ap.z + 0.1; G.Pa.tipo = 'comp'; G.Pa.yaw = G.Pa.yawAlvo = SUL; G.Pa.sentado = false; try { M.comp.prender(false); } catch (e) { /* nada */ } }
      if (G.F) { G.F.cena = false; { const pW = q.ap.x - 0.9 < -7.6; emPe(G.F, q.ap.x + (pW ? 0.9 : -0.9), q.ap.z + (pW && G.Pa ? 1.0 : 0.2), SUL); } /* (9.5.0) perto da parede (rosca) ela fica do outro lado: era empurrada para dentro do jogador */ G.F.torce = 0; }
      api.camCena(null); L.mg = null; L.cena = false; for (const tp of TIPOS) for (const x of L.A.E[tp]) x.bloqCena = false;
      try { await api.preto(false, 300); } catch (e) { /* nada */ }
    }

    // ---- a pose do jogador a cada quadro (por cima da pose da cidade)
    function poseJogador(dt) {
      const G = L.mg, J = S().jog, m = J.m; if (!G || !G.q || G.fase === 'fim') return; const q = G.q; G.ta += dt;
      if (G.tipo === 'esteira') {
        if (G.fase === 'falha') return quedaEsteira(J, q, G.ta);
        if (G.fase === 'ok') { const k = clampN(G.ta / 1.6, 0, 1), vb = lerpN(G.vReal || 2.5, 0, k); J.andando = vb > 0.15; J.correndo = vb > 1.3; J.vel = Math.max(1, vb); poseEsteira(J, q, 0); J.andando = vb > 0.15; if (G.ta > 1.7) { m.bracoD.rotation.z = 2.7; usarCotovelo(m.bracoD, 0, 0.6); } return; }
        const vReal = G.fase === 'jogo' ? 2.4 + (G.v / (EST.v1 * G.df)) * 3.0 : G.fase === 'conta' ? 1.2 : 0; G.vReal = vReal;
        poseEsteira(J, q, -(G.p || 0) * 0.55 + 0.05); J.andando = vReal > 0; J.correndo = G.fase === 'jogo'; J.vel = Math.max(1, vReal);
        if (G.p < -0.55 && G.fase === 'jogo') { m.corpo.rotation.z = -0.25 * (-(G.p) - 0.55) / 0.45; m.bracoE.rotation.z += Math.sin(L.tt * 25) * 0.6; m.bracoD.rotation.z -= Math.sin(L.tt * 25) * 0.6; }
      } else if (G.tipo === 'bicicleta') {
        if (G.fase === 'falha') { poseBike(J, q, G.ph, Math.min(1, G.ta / 0.8)); return; }
        const rpm = G.fase === 'jogo' ? 3 + G.v * 14 : G.fase === 'ok' ? Math.max(0, 8 - G.ta * 5) : 0; G.ph += dt * rpm; poseBike(J, q, G.ph, 0);
        if (G.fase === 'ok' && G.ta > 1.2) { m.bracoD.rotation.set(-0.1, 0, 2.6); usarCotovelo(m.bracoD, 0, 0.5); }
      } else if (G.tipo === 'abdominal') {
        if (G.fase === 'falha') { const k = suave(G.ta / 0.6), es = esc(J), resp = Math.sin(G.ta * 5.5) * 0.025; deitar(J, { x: q.x, y: q.y + 0.15 * es, z: q.z + 0.3, yaw: SUL, th: Math.PI / 2 - 0.12 * (1 - k) + resp, coxa: lerpN(0.72, 0.02, k), canela: lerpN(-0.95, 0, k), abre: lerpN(0.12, 0.42, k) }); bracos(J, BR.nuca, BR.estrela, k); return; }
        if (G.fase === 'ok') { const k = suave(G.ta / 0.8); poseAbd(J, q, 0, { th: lerpN(Math.PI / 2 - 0.12, 0.25, k), coxa: lerpN(0.72, 0.5, k) }); return; }
        let k = 0; if (G.sobe > 0) { const u = 1 - G.sobe / ABD.sobe; k = u < 0.45 ? suave(u / 0.45) : 1 - suave((u - 0.45) / 0.55); if (G.meia) k *= 0.45; }
        poseAbd(J, q, k);
      } else if (G.tipo === 'supino') {
        if (G.fase === 'falha') { const ch = Math.sin(G.ta * 14) * 0.35 * Math.max(0, 1 - G.ta / 2.2); poseSupino(J, q, 0, { chuta: ch, coxa: -0.45 + Math.abs(ch) * 0.6 }); if (G.ta > 1.4) { const k = suave((G.ta - 1.4) / 0.8); poseSupino(J, q, k); } barraNasMaos(J, q.barra); return; }   // (quem ajuda levanta a barra junto: ver poseAjuda)
        if (G.fase === 'ok') { if (G.ta < 0.7) { poseSupino(J, q, 1); q.barra.position.set(q.rack.x, q.rack.y, q.rack.z); } else { const k2 = suave((G.ta - 0.7) / 0.5); const pe = Math.sin(G.ta * 8) * 0.3 * k2; poseSupino(J, q, 1, { chuta: pe, coxa: -0.45 + Math.abs(pe) * 0.5 }); } return; }   // (9.5.0) a barra volta para o apoio e ele comemora deitado, com as mãos nela, batendo os pés (antes ele sentava e o tronco atravessava a barra)
        poseSupino(J, q, G.b || 0); barraNasMaos(J, q.barra);
      } else if (G.tipo === 'agachamento') {
        if (G.fase === 'falha') {                                          // a barra cai nas travas, ele solta os braços, levanta e dá um passo para a frente, saindo da gaiola
          const k = G.ta < 1.4 ? 1 : 1 - suave((G.ta - 1.4) / 0.9), passo = suave((G.ta - 2.4) / 0.6) * 0.45;
          poseAgacha(J, passo > 0 ? Object.assign({}, q, { z: q.z + passo }) : q, clampN(k, 0, 1)); q.barra.position.set(q.x, lerpN(1.0, q.trava + 0.05, suave(G.ta / 0.4)), q.z - 0.42);
          if (G.ta > 0.35) { bracos(J, [0.25, 0.35, 0, 0.6]); if (G.ta > 2.5) { m.bracoD.rotation.set(-0.1, 0, 2.4); usarCotovelo(m.bracoD, 0, 2.2); usarCabeca(m, -0.15); } }   // a mão na cabeça: não deu
          return;
        }
        poseAgacha(J, q, G.fase === 'ok' ? 0 : G.k || 0); barraNasCostas(J, q.barra);
        if (G.fase === 'ok' && G.ta > 0.5) { q.barra.position.set(q.rack.x, q.rack.y, q.rack.z); m.bracoD.rotation.set(-0.1, 0, 2.6); usarCotovelo(m.bracoD, 0, 0.5); m.bracoE.rotation.set(0, 0, 0.1); usarCotovelo(m.bracoE, 0, 0.001); }
      } else if (G.tipo === 'rosca') {
        if (G.fase === 'falha') { poseRosca(J, q, 0, 0, Math.sin(G.ta * 10) * 0.3 * Math.max(0, 1 - G.ta)); m.bracoE.rotation.x = 0.4 + Math.sin(G.ta * 18) * 0.15; m.bracoD.rotation.x = -0.4 - Math.sin(G.ta * 18) * 0.15; return; }
        const c = G.fase === 'ok' ? 0.86 * suave(G.ta / 0.4) + Math.sin(G.ta * 8) * 0.07 : G.c || 0, bal = G.fase === 'jogo' ? G.bal * Math.sin(L.tt * 9) : 0; poseRosca(J, q, c, c, bal);
        // (9.5.0) no fim ele levanta os dois halteres e segura (antes os halteres sumiam das mãos na frente da câmera)
      }
    }
    // FALHA NA ESTEIRA (a mesma queda da academia.js): escorrega até o fim da lona, cai de cara e levanta sem graça
    function quedaEsteira(J, q, u) {
      const m = J.m, es = esc(J), zFim = q.z + 0.95;
      if (u < 0.35) { const k = u / 0.35; J.andando = true; J.correndo = true; J.vel = 6; J.noLugar = performance.now() + 300; J.x = q.x; J.z = lerpN(q.z + 0.6, zFim, k); J.yaw = J.yawAlvo = NORTE; m.raiz.position.set(J.x, m.raiz.position.y + q.y, J.z); m.corpo.rotation.z = -0.35 - 0.3 * k; m.bracoE.rotation.z = Math.sin(u * 32) * 2.2; m.bracoD.rotation.z = -Math.sin(u * 32) * 2.2; return; }
      if (u < 0.85) { const k = (u - 0.35) / 0.5, zq = lerpN(zFim, zFim + 0.35, k), yq = lerpN(q.y + 0.74 * es, 0.17, k * k) + Math.sin(k * Math.PI) * 0.25; deitar(J, { x: q.x, y: yq, z: zq, yaw: NORTE, th: lerpN(-0.6, -Math.PI / 2 + 0.06, suave(k)), pernas: lerpN(0.9, 0.1, k), joelho: -0.6 * (1 - k) - 0.05, abre: 0.25 }); bracos(J, [0.4, 2.6, 0, 0.3], [0.5, 3.0, 0, 0.1], k); return; }
      if (u < 2.3) { const tw = Math.sin(u * 22) * Math.max(0, 1 - (u - 0.85) / 0.9) * 0.25; deitar(J, { x: q.x, y: 0.17, z: zFim + 0.35, yaw: NORTE, th: -Math.PI / 2 + 0.06, pernas: 0.1, joelho: -0.05 - Math.max(0, tw), chuta: tw, abre: 0.3 }); bracos(J, [0.5, 3.0, 0, 0.1]); usarCabeca(m, u > 1.6 ? 0.25 : -0.001); return; }
      const k = suave((u - 2.3) / 1.0); deitar(J, { x: q.x, y: lerpN(0.17, 0.74 * es, k), z: zFim + 0.35 - 0.25 * k, yaw: NORTE, th: lerpN(-Math.PI / 2 + 0.06, 0, k), pernas: lerpN(0.1, 0, k), joelho: -1.2 * Math.sin(k * Math.PI) - 0.001, abre: 0.15 * (1 - k) });
      bracos(J, [0.5, 3.0, 0, 0.1], [0.15, 0.3, 0, 1.6], k); if (k > 0.9) { m.bracoD.rotation.z = 2.4; usarCotovelo(m.bracoD, 0, 2.2); usarCabeca(m, -0.2); }
    }
    // quem veio junto (no aparelho do lado) e a Fernanda durante a cena
    function poseCena(dt) {
      const G = L.mg; if (!G) return;
      if (G.Pa && G.q2 && G.fase !== 'fim') {
        if (G.fase === 'ok' || G.fase === 'falha' || G.fase === 'intro') { if (G.fase === 'intro') poseLoop(G.Pa, G.q2, 0.3, 0); else if (G.ta < 0.8 || G.q2.tipo === 'esteira' || G.q2.tipo === 'bicicleta') poseLoop(G.Pa, G.q2, L.tt * (G.fase === 'falha' ? 0.25 : 0.6), dt * 0.4); else poseLoop(G.Pa, G.q2, 0, 0); }
        else poseLoop(G.Pa, G.q2, L.tt, dt);
        if (G.q2.tipo === 'esteira' && G.fase !== 'jogo' && G.fase !== 'conta') { G.Pa.andando = G.ta < 1.6; }
      }
      const F = G.F;
      if (F) {
        const m = F.m;
        if (F.torce > 0) { F.torce -= dt; m.bracoD.rotation.set(-0.2, 0, 2.6 + Math.sin(L.tt * 12) * 0.25); usarCotovelo(m.bracoD, 0, 0.4); }
        else if (G.fase === 'falha' && G.tipo === 'supino' && G.ta > 1.2) { m.bracoE.rotation.set(0.25, 0, 1.45); m.bracoD.rotation.set(-0.25, 0, 1.45); usarCotovelo(m.bracoE, 0, 0.5); usarCotovelo(m.bracoD, 0, 0.5); }   // ajudando a subir a barra
        else { const k = (Math.sin(L.tt * 7) + 1) / 2; m.bracoE.rotation.set(-0.15 - 0.25 * k, 0, 1.15); m.bracoD.rotation.set(0.15 + 0.25 * k, 0, 1.15); usarCotovelo(m.bracoE, -0.6, 0.6); usarCotovelo(m.bracoD, 0.6, 0.6); }   // batendo palmas
      }
    }
    function poseBalcao() { const B = L.balcaoPose; if (!B) return; B.t += 0.016; const m = B.A.m; m.bracoD.rotation.set(-0.1, 0, 1.35); usarCotovelo(m.bracoD, 0, 0.35 + Math.sin(B.t * 8) * 0.1); }   // a mão no balcão, passando o cartão

    // ================================================================ (8.0.24, pedido do Herick) O TREINO NA ACADEMIA DO CT: o mesmo minijogo da Pulso, num aparelho de fora
    //   Quem monta o aparelho (q, com a barra e os halteres de verdade) e a câmera é o ctVida; aqui roda o cartão, o HUD, o minijogo, as poses e o resultado.
    //   O limite do dia é o mesmo (TREINOS_DIA, somando com a Pulso); errar trava aquele aparelho do CT até amanhã (m.ctAcad, separado da Pulso).
    const ctFalha = () => { const m = C.mt(), c = m.ctAcad || (m.ctAcad = {}); if (c.dia !== dia()) { c.dia = dia(); c.falhou = {}; } return c.falhou; };
    function rotuloFora(tipo) { const feitos = treinosHoje(); return ctFalha()[tipo] ? T(TX[tipo]) + ' · ' + T(TX.errou) : feitos >= TREINOS_DIA ? t(TX.hoje, feitos, TREINOS_DIA) : T(TX[tipo]) + ' · ' + t(TX.hoje, feitos, TREINOS_DIA); }
    async function treinarFora(tipo, q, o) {
      const s = S(), J = s.jog, m = C.mt(); if (L.mg || L.A || !q || !o || !o.R) return false;
      if (ctFalha()[tipo]) { await falar('jog', T(TX.jaErrei)); calar(); return false; }
      if (treinosHoje() >= TREINOS_DIA) { await falar('jog', t(TX.jaFez, TREINOS_DIA)); calar(); return false; }
      L.R = o.R; L.ext = o; L.tt = L.tt || 0;
      const G = L.mg = { tipo, q, q2: null, Pa: null, F: null, comFer: false, fase: 'intro', t: 0, ta: 0, df: dificuldade(tipo), dur: { esteira: EST.dur, abdominal: ABD.dur, supino: SUP.dur, bicicleta: BIC.dur, agachamento: AGA.dur, rosca: ROS.dur }[tipo],
        p: 0.2, v: 0, reps: 0, erros: 0, marca: 0, fm: 0, vel: ABD.vel0, faixa: ABD.faixa0, sobe: 0, b: 1, peso: SUP.peso, noPeito: 0, desce: 0, noVerde: 0, k: 0, ag: tipo === 'rosca' ? 'sobe' : 'desce', c: 0, bal: 0, ta2: 0, ph: 0, ph2: 0 };
      G.vel *= G.df; G.peso *= G.df; L.cena = true;   // (quem chama passa pelo C.acao: o modo cena e a volta ficam com ele)
      try {
        await api.preto(true, 350);
        if (o.antes) o.antes();
        J.sentado = false; J.rota = null; J.andando = false; q.uso = J; if (tipo === 'rosca') halteresNasMaos(J, q, true);
        api.camCena(o.cam); poseJogador(0.016);
        await api.preto(false, 350);
        const n = ATRIB[tipo], at0 = api.atributosJogador();
        const instr = { esteira: t(TX.in_esteira, EST.dur), bicicleta: t(TX.in_bicicleta, BIC.precisa), abdominal: t(TX.in_abdominal, ABD.reps, ABD.erros), supino: t(TX.in_supino, SUP.reps), agachamento: t(TX.in_agachamento, AGA.reps, AGA.erros), rosca: t(TX.in_rosca, ROS.reps, ROS.erros) }[tipo];
        const r0 = await cartao(T(TX['tit_' + tipo]), instr, [T(TX.comecar), T(TX.agoraNao)], T(NOME_AT[n]) + ': ' + fmt1(at0[n]));
        if (r0 !== 0) { await voltarFora(); return false; }
        hud(tipo); G.fase = 'conta'; atualizarHud(); const ct = elOv.querySelector('.ct');
        for (const c of ['3', '2', '1']) { ct.textContent = c; SOM.conta(); await api.esperar(650); if (!L.mg) return false; }
        ct.textContent = T(TX.vai); SOM.vai(); setTimeout(() => { if (ct) ct.textContent = ''; }, 600);
        G.fase = 'jogo'; G.t = 0; if (tipo === 'supino') G.desce = SUP.desce;
        const ok = await new Promise((res) => { G.fimJogo = res; }); fecharOverlay();
        if (ok) { SOM.vitoria(); await api.esperar(1900); } else { if (tipo === 'esteira') SOM.tombo(); if (tipo === 'supino') SOM.barra(); await api.esperar(tipo === 'esteira' ? 3400 : 2600); }
        await falar('jog', T(ok ? TX.ufa : TX.putz)); calar();
        if (m.treinoCont !== dia()) { m.treinoCont = dia(); m.treinos = 0; }
        m.treinos = (m.treinos | 0) + 1; m.treinoDia = dia(); if (!ok) ctFalha()[tipo] = 1;   // (8.0.48) os aparelhos da academia do CT também contam como o treino do dia
        let kT = 1; try { kT = Espectros.efeito('treino', true); } catch (e) { /* ok */ }
        const at = api.atributosJogador(), antes = +at[n] || 5, g = ok ? Math.round(GANHO * (o.k || 1) * kT * 100) / 100 : 0, depois = Math.min(10, Math.round((antes + g) * 100) / 100);
        at[n] = depois; PERSONAGEM.atributos = Object.assign({}, at);
        const d = C.dd(); d.precisaBanho = true; d.ultFisico = d.ativoDia = dia();
        try { if (ok) Espectros.mover('ativo', 2, 'treinou no CT'); if (m.discDia !== dia()) { m.discDia = dia(); Espectros.mover('disciplinado', 1.5, 'treinou'); } if (!ok) Espectros.mover('confiante', -1, 'falhou no treino'); } catch (e) { /* ok */ }
        try { api.tickHorario((o.h || H_TREINO) / api.H_POR_S); } catch (e) { /* ok */ }
        C.gravar();
        const linha = ok ? (depois > antes ? t(TX.ganho, fmt1(depois - antes), T(NOME_AT[n]), fmt1(antes), fmt1(depois)) : t(TX.noMax, T(NOME_AT[n]))) : T(TX.semGanho);
        await cartao(T(TX.resultado), linha + '\n' + t(TX.totalHoje, treinosHoje(), TREINOS_DIA), [T(TX.ok)]);
        await voltarFora(); return true;
      } catch (e) { console.warn('[Academia] treino no CT:', e); await voltarFora(); return false; }
    }
    async function voltarFora() {
      const G = L.mg, s = S(), J = s.jog, o = L.ext; fecharOverlay();
      if (G) {
        try { await api.preto(true, 300); } catch (e) { /* nada */ }
        G.fase = 'fim'; const q = G.q; largar(q, J); J.x = q.ap.x; J.z = q.ap.z; J.yaw = J.yawAlvo = q.yawSai != null ? q.yawSai : SUL; J.y = 0;
        api.camCena(null); L.mg = null;
        try { if (o && o.depois) o.depois(); } catch (e) { /* nada */ }
      }
      L.cena = false; L.R = null; L.ext = null;
      if (G) try { await api.preto(false, 300); } catch (e) { /* nada */ }
    }
    function tickFora(dt) {                                              // (chamado pelo CT: lá não há L.A)
      if (!L.ext || L.A) return; L.tt += dt; const G = L.mg; if (!G) return;
      if (G.fase === 'jogo') tickJogo(dt); if (L.mg) poseJogador(dt);
    }
    function sairFora() { if (!L.ext) return; fecharOverlay(); const G = L.mg; if (G) { try { largar(G.q, S().jog); } catch (e) { /* nada */ } } L.mg = null; L.cena = false; L.R = null; L.ext = null; }   // (o CT foi desmontado no meio)

    // ================================================================ ENTROU / SAIU / TICK
    function entrou(R) {
      sairFora(); saiu(); L.R = R; L.A = R.mtAcad || null; if (!L.A) return;
      L.npcs = []; L.tNpc = rnd(3, 6); L.tAg = 3; L.tt = 0; L.zAnt = null; L.tAviso = 0; L.tFer = 0.5; L.cena = false; L.mg = null; L.parPagando = false;
      for (const tp of TIPOS) for (const q of L.A.E[tp]) q.uso = null;
      try { montarNav(R); } catch (e) { L.nav = null; }
      L.fnTreino = {}; for (const tp of TIPOS) L.fnTreino[tp] = C.acao(() => treinar(tp));
      L.fnFer = C.acao(falarFer); L.fnTravada = C.acao(async () => { SOM.travada(); await falar('mtAt', T(TX.travada)); calar(); });
      const lot = lotacao(); for (let i = 0; i < Math.min(lot, 3); i++) novoNpc(true);
      if (temFer() && ferHorario()) { const F = criarFer(); if (F) emPe(F, -1.6, ZC - 1.0, SUL); }
    }
    function saiu() {
      fecharOverlay();
      if (L.mg) { const G = L.mg; try { largar(G.q, S().jog); if (G.q2 && G.Pa) largar(G.q2, G.Pa); if (G.Pa && M.comp) M.comp.prender(false); } catch (e) { /* nada */ } L.mg = null; }
      for (const P of L.npcs) { try { if (P.oculto) esconder(P, false); soltarNpc(P); api.descartarPessoa(P.A); } catch (e) { /* nada */ } } L.npcs = [];
      tirarFer(); L.R = null; L.A = null; L.nav = null; L.cena = false; L.balcaoPose = null;
    }
    function tick(dt) {
      if (!L.A || !L.R) return; L.tt += dt; if (L.tAviso > 0) L.tAviso -= dt;
      tickNpcs(dt); tickCatracas(dt); tickFerAgenda(dt); tickFer(dt); poseBalcao();
      const G = L.mg; if (G) { if (G.fase === 'jogo') tickJogo(dt); if (L.mg) { poseJogador(dt); poseCena(dt); } }
      if (L.cena) limparQuadro(); else if (L.npcs.some((P) => P.oculto)) mostrarTodos();
      if (L.poseTeste) L.poseTeste(dt);                                  // (só para os testes de pose)
    }
    return { construir, entrou, saiu, tick, recepcao, temAcesso, treinarFora, tickFora, sairFora, rotuloFora, _L: L, _tx: TX, _fns: { dbgQuadro, COSTAS, treinar, cenaParPaga, contratarFer, toque, poseLoop, camDe, ocupar, deitar, bracos, maos, poseBike, poseAgacha, poseRosca, barraNasCostas, halteresNasMaos, encher: () => { for (const tp of TIPOS) for (const q of L.A.E[tp]) if (!q.uso && !reservado(q)) { const f = Math.random() < 0.5, seed = 600 + Math.floor(Math.random() * 380), r = ROUPAS_TREINO[f ? 'F' : 'M']; const A = api.criarNPCFixo(api.apFixa(seed, f ? 'F' : 'M'), f, r[seed % r.length], [CORES_TREINO[seed % 10], '#1c1c1f', CORES_TREINO[(seed >> 3) % 10], '#f2f2ee']); const P = { A, q: null, e: 'treina', t: 999, vez: 1, fase0: Math.random() * 6 }; A.fase0 = P.fase0; L.npcs.push(P); ocupar(P, q); P.t = 999; } } } };   // (encher: só para os testes)
  }

  window.FutebolJS.registrarFase({ id: 'academiaMetro', nome: 'A academia da cidade grande', nucleoMinimo: '8.0.14', iniciar: async () => {}, criar, _tx: TX });
})();
