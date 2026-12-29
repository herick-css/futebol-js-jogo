/* =====================================================================
   FUTEBOL JS · penaltis.js · (8.1.6, pedido do Herick) A DISPUTA DE PÊNALTIS
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'penaltis' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa: o
     jogo.js (carregarDisputa: baixa em segundo plano quando a partida é de mata-mata). Sem este arquivo a disputa antiga continua valendo.
   - O PEDIDO: "Quando a partida empata e vai para disputas, ter a conversa sobre as cobranças. No modo história e carreira o técnico
     perguntar qual delas a gente quer cobrar. Ter cenas da gente esperando, o jogador chegando para cobrar. Tristes ou felizes se ganhar ou
     perder. A gente escolhe onde bater normalmente, mostrar a gente indo para a bola de dois ângulos diferentes, a bola indo em câmera
     lenta em outro ângulo e o resultado. Os decisivos com cenas focando nos jogadores vindo cobrar e nos goleiros. Se o goleiro defender ao
     menos 3, cenas especiais celebrando o goleiro."
   - (8.16.0) A cobrança pedida (ou recusada) chama a mariposa: o técnico lembra disso depois do jogo (fechar).
   - conversa(): depois da cena dos times se preparando. O técnico fala do jogo que passou, pergunta (história e carreira) qual cobrança você
     quer (1ª a 5ª, ou não bater), responde à escolha, lê a lista, e o goleiro fecha. Sem técnico no banco: quem fala é um companheiro.
   - disputa(): roda a disputa inteira, uma cobrança de cada vez (cobranca()), sempre no MESMO gol (o do lado +x), com os dois times abraçados no
     meio-campo e o goleiro que não está em jogo esperando do lado da área. Cada cobrança: a chegada (sai da linha, o goleiro, põe a
     bola na marca), a corrida em dois ângulos, a bola em câmera lenta em outro, o resultado e as reações.
   - NÍVEL (situacao): 0 comum · 1 importante (a sua, depois de um erro, a quinta) · 2 decisiva (se fizer ganha, se errar acaba). Quanto maior,
     mais cenas; as comuns são rápidas (~7 s) para a disputa não ficar arrastada.
   - O GOLEIRO: P.defesas conta o que cada um pegou de verdade (bola para fora não conta). Na 3ª: a cena do paredão. O time dele ganhou:
     ele é jogado para o alto pelos companheiros. Pegou 3 e perdeu mesmo assim: um companheiro vai até ele.
   - festa(): o final (o herói, o time correndo, o abraço, quem errou, VOCÊ feliz ou triste, o último plano). No lugar do iniciarFestaPenaltis.
     (8.4.0) Quem ganhou comemora O QUE ACONTECEU (comemoraNova): o gol da vitória, a defesa, a trave, a bola para fora ou o goleiro com 3 defesas têm cada um a
     sua cena; quem errou a sua no time campeão é buscado pelo herói; a última cena é com a torcida (finalNovo). Usa o palco e as poses do titulo.js
     (baixado durante a disputa); sem ele, vale o jeito de antes.
   - PULAR: um toque leva para a próxima batida; no meio de uma batida, ela termina no tempo normal e as reações não passam. A sua escolha
     de onde bater nunca é pulada.
   - O QUE FICA: G.penInfo (a sua parte: ordem, bateu, fez, decidiu, recusou) sai no resultado da partida (r.disputa); fechar() transforma em confiança do
     técnico e mensagem no celular (quem chama: serieb.js).
   - Tempo: tudo anda por tick() (só com o jogo rodando), então a pausa segura a cena. Erro no meio: disputaQuebrou (jogo.js) volta para a
     disputa antiga do ponto em que estava.
   - DESEMPENHO: nenhum boneco, luz ou material novo; as câmeras são contas simples por quadro.
   - (9.5.0, pedido do Herick) A pilha da festa tem altura para cada corpo, a fileira se abraça por trás e o cobrador põe a bola com os pés atrás dela.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const t = (k, ...a) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s.replace(/([^.])\.\.(?!\.)/g, '$1.'); };
  const pick = (l) => l[Math.floor(Math.random() * l.length)], PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const TX = {
    // ---- (8.4.0) a comemoração do que aconteceu
    cSalva: X('{0} pegou a última', '{0} saved the last one', '{0} atajó el último', '{0} ha parato l’ultimo', '{0} a arrêté le dernier'), cTrave: X('Hoje a trave jogou com {0}', 'The post was on {0}’s side today', 'Hoy el palo jugó con {0}', 'Oggi il palo ha giocato con {0}', 'Aujourd’hui, le poteau a joué avec {0}'), cFora: X('{0} nem precisou pular', '{0} didn’t even have to dive', '{0} ni tuvo que volar', '{0} non ha dovuto nemmeno tuffarsi', '{0} n’a même pas eu à plonger'),
    cGol: X('{0} bateu e saiu correndo', '{0} scored and just kept running', '{0} pateó y salió corriendo', '{0} ha segnato ed è corso via', '{0} a marqué et il est parti en courant|{0} a marqué et elle est partie en courant'), cReis: X('{1} defesas: o time inteiro se curva para {0}', '{1} saves: the whole team bows to {0}', '{1} atajadas: todo el equipo se inclina ante {0}', '{1} parate: tutta la squadra si inchina a {0}', '{1} arrêts : toute l’équipe s’incline devant {0}'),
    cErro: X('{0} errou a sua. O time não esqueceu de {0}', '{0} missed. The team didn’t forget {0}', '{0} falló el suyo. El equipo no se olvidó de {0}', '{0} ha sbagliato il suo. La squadra non ha dimenticato {0}', '{0} a raté le sien. L’équipe n’a pas oublié {0}'), cVoce: X('Você errou a sua. O time não esqueceu de você', 'You missed yours. The team didn’t forget you', 'Fallaste el tuyo. El equipo no se olvidó de ti', 'Hai sbagliato il tuo. La squadra non ti ha dimenticato', 'Tu as raté le tien. L’équipe ne t’a pas oublié|Tu as raté le tien. L’équipe ne t’a pas oubliée'),
    // ---- a conversa
    zero: X('Ninguém conseguiu fazer gol. Agora é um de cada vez, com calma.', 'Nobody managed to score. Now it’s one at a time, calmly.', 'Nadie pudo hacer un gol. Ahora es uno a la vez, con calma.', 'Nessuno è riuscito a segnare. Adesso uno alla volta, con calma.', 'Personne n’a réussi à marquer. Maintenant, un par un, calmement.'),
    buscou: X('Vocês foram buscar esse empate. Quem busca um empate desses bate pênalti de cabeça erguida.', 'You fought back for that draw. Whoever does that takes penalties with their head up.', 'Ustedes fueron a buscar ese empate. Quien hace eso patea el penal con la frente en alto.', 'Siete andati a prendervi questo pareggio. Chi lo fa tira i rigori a testa alta.', 'Vous êtes allés chercher ce nul. Quand on fait ça, on tire son penalty la tête haute.'),
    cedeu: X('Esqueçam o gol que a gente tomou. Ele já foi. Agora começa outro jogo.', 'Forget the goal we conceded. It’s gone. A new game starts now.', 'Olvídense del gol que nos hicieron. Ya fue. Ahora empieza otro partido.', 'Dimenticate il gol che abbiamo preso. È passato. Adesso comincia un’altra partita.', 'Oubliez le but encaissé. C’est du passé. Un autre match commence.'),
    fim: X('É uma final e vai ser decidida ali. Ninguém aqui chegou por sorte.', 'It’s a final and it’ll be decided right there. Nobody here got this far by luck.', 'Es una final y se va a decidir ahí. Nadie aquí llegó por suerte.', 'È una finale e si decide lì. Qui nessuno è arrivato per fortuna.', 'C’est une finale et elle va se jouer là-bas. Personne ici n’est arrivé par chance.'),
    comum: X('Acabou a correria. Agora é cabeça no lugar e pé firme.', 'The running is over. Now it’s a clear head and a steady foot.', 'Se acabó el correr. Ahora es cabeza fría y pie firme.', 'Finita la corsa. Adesso testa lucida e piede fermo.', 'Fini de courir. Maintenant, tête froide et pied sûr.'),
    qual: X('{0}, você vai bater. Qual cobrança você quer?', '{0}, you’re taking one. Which kick do you want?', '{0}, vas a patear. ¿Qué penal quieres?', '{0}, tu tiri. Quale rigore vuoi?', '{0}, tu vas tirer. Quel tir tu veux ?'),
    qualGol: X('{0}, você já fez o seu hoje. Qual cobrança você quer?', '{0}, you’ve already scored today. Which kick do you want?', '{0}, hoy ya hiciste el tuyo. ¿Qué penal quieres?', '{0}, oggi hai già segnato. Quale rigore vuoi?', '{0}, tu as déjà marqué aujourd’hui. Quel tir tu veux ?'),
    qualLista: X('Estou fechando a lista. {0}, me diz qual é a sua.', 'I’m closing the list. {0}, tell me which one is yours.', 'Estoy cerrando la lista. {0}, dime cuál es el tuyo.', 'Sto chiudendo la lista. {0}, dimmi qual è il tuo.', 'Je boucle la liste. {0}, dis-moi lequel est le tien.'),
    o1: X('1ª: eu abro', '1st: I’ll open', '1.º: yo abro', '1º: apro io', '1er : j’ouvre'), o2: X('2ª cobrança', '2nd kick', '2.º penal', '2º rigore', '2e tir'), o3: X('3ª cobrança', '3rd kick', '3.er penal', '3º rigore', '3e tir'),
    o4: X('4ª cobrança', '4th kick', '4.º penal', '4º rigore', '4e tir'), o5: X('5ª: a decisiva', '5th: the decider', '5.º: el decisivo', '5º: il decisivo', '5e : le décisif'), o6: X('Prefiro não bater', 'I’d rather not', 'Prefiero no patear', 'Preferisco non tirare', 'Je préfère ne pas tirer'),
    r1: X('Gostei. Quem abre dá o tom. Respira fundo e bate.', 'I like it. Whoever opens sets the tone. Breathe and strike it.', 'Me gusta. Quien abre marca el tono. Respira hondo y patea.', 'Mi piace. Chi apre dà il tono. Respira e tira.', 'Ça me plaît. Celui qui ouvre donne le ton. Respire et tire.'),
    r2: X('Fechado. {0} abre e você vem logo depois.', 'Deal. {0} opens and you’re right after.', 'Hecho. {0} abre y tú vienes enseguida.', 'Affare fatto. {0} apre e tu vieni subito dopo.', 'Marché conclu. {0} ouvre et tu suis juste après.'),
    r3: X('Boa. É no meio da lista que a disputa costuma virar.', 'Good. The middle of the list is where a shootout usually turns.', 'Bien. En la mitad de la lista es donde la tanda suele cambiar.', 'Bene. È a metà lista che di solito gira tutto.', 'Bien. C’est au milieu de la liste que la séance bascule souvent.'),
    r4: X('A quarta pesa mais do que parece. Eu confio em você.', 'The fourth weighs more than it looks. I trust you.', 'El cuarto pesa más de lo que parece. Confío en ti.', 'Il quarto pesa più di quanto sembri. Mi fido di te.', 'Le quatrième pèse plus qu’il n’y paraît. Je te fais confiance.'),
    r5: X('A quinta é de quem aguenta o barulho. Ela é sua.', 'The fifth is for whoever can take the noise. It’s yours.', 'El quinto es de quien aguanta el ruido. Es tuyo.', 'Il quinto è di chi regge il rumore. È tuo.', 'Le cinquième, c’est pour qui supporte le bruit. Il est à toi.'),
    r6: X('Obrigado por falar. Você fica por último, só se a lista chegar em você.', 'Thanks for telling me. You go last, only if the list gets to you.', 'Gracias por decirlo. Vas al final, solo si la lista llega a ti.', 'Grazie per avermelo detto. Vai per ultimo, solo se la lista arriva a te.|Grazie per avermelo detto. Vai per ultima, solo se la lista arriva a te.', 'Merci de me le dire. Tu passes en dernier, seulement si la liste arrive jusqu’à toi.'),
    lista: X('A ordem é esta: {0}.', 'This is the order: {0}.', 'El orden es este: {0}.', 'L’ordine è questo: {0}.', 'Voici l’ordre : {0}.'),
    g1: X('Façam os de vocês. Pelo menos um deles eu busco.', 'You score yours. I’ll get to at least one of theirs.', 'Hagan los suyos. Al menos uno de ellos lo saco yo.', 'Voi segnate i vostri. Almeno uno dei loro lo prendo io.', 'Marquez les vôtres. J’en sors au moins un des leurs.'), g2: X('Eu vi como eles batem. Deixem comigo.', 'I’ve seen how they take them. Leave it to me.', 'Ya vi cómo patean. Déjenmelo a mí.', 'Ho visto come tirano. Lasciate fare a me.', 'J’ai vu comment ils tirent. Laissez-moi faire.'),
    g3: X('Batam sem medo de errar. Lá atrás eu seguro.', 'Take them without fear. I’ll hold it down back there.', 'Pateen sin miedo a fallar. Allá atrás aguanto yo.', 'Tirate senza paura di sbagliare. Dietro ci penso io.', 'Tirez sans peur de rater. Derrière, je tiens la baraque.'),
    // ---- (8.14.0) você no gol: a conversa e a mensagem
    gkPerg: X('{0}, o gol é seu. Pega um e a gente faz o resto. Vai bater também?', '{0}, the goal is yours. Save one and we’ll do the rest. Taking a kick too?', '{0}, el arco es tuyo. Ataja uno y nosotros hacemos el resto. ¿También vas a patear?', '{0}, la porta è tua. Parane uno e al resto pensiamo noi. Tiri anche tu?', '{0}, le but est à toi. Arrêtes-en un et on fait le reste. Tu tires aussi ?'),
    gkPerg2: X('{0}, hoje eles vão olhar para você antes de olhar para a bola. Quer bater um também?', '{0}, today they’ll look at you before they look at the ball. Want to take one too?', '{0}, hoy te van a mirar a ti antes que a la pelota. ¿Quieres patear uno también?', '{0}, oggi guarderanno te prima del pallone. Vuoi tirarne uno anche tu?', '{0}, aujourd’hui ils te regarderont avant de regarder le ballon. Tu veux en tirer un aussi ?'),
    gkO1: X('Só defender', 'Just save them', 'Solo atajar', 'Solo parare', 'Seulement arrêter'), gkO2: X('Defender e bater a 5ª', 'Save and take the 5th', 'Atajar y patear el 5.º', 'Parare e tirare il 5º', 'Arrêter et tirer le 5e'), gkO3: X('Defender e abrir a série', 'Save and take the 1st', 'Atajar y abrir la serie', 'Parare e aprire la serie', 'Arrêter et ouvrir la série'),
    gkR1: X('Perfeito. Olha o pé de apoio, espera o quanto der e vai com tudo.', 'Perfect. Watch the standing foot, wait as long as you can and go all in.', 'Perfecto. Mira el pie de apoyo, espera todo lo que puedas y ve con todo.', 'Perfetto. Guarda il piede d’appoggio, aspetta più che puoi e vai deciso.|Perfetto. Guarda il piede d’appoggio, aspetta più che puoi e vai decisa.', 'Parfait. Regarde le pied d’appui, attends le plus possible et vas-y à fond.'),
    gkR2: X('Goleiro na quinta. Eles não vão dormir hoje. Fechado.', 'The keeper on the fifth. They won’t sleep tonight. Deal.', 'El arquero en el quinto. Hoy no duermen. Hecho.|La arquera en el quinto. Hoy no duermen. Hecho.', 'Il portiere sul quinto. Stanotte non dormono. Affare fatto.', 'Le gardien sur le cinquième. Ils n’en dormiront pas. Marché conclu.|La gardienne sur la cinquième. Ils n’en dormiront pas. Marché conclu.'),
    gkR3: X('Quem abre dá o tom, e você ainda volta para o gol na sequência. Gostei.', 'Whoever opens sets the tone, and then you’re straight back in goal. I like it.', 'Quien abre marca el tono, y enseguida vuelves al arco. Me gusta.', 'Chi apre dà il tono, e subito dopo torni in porta. Mi piace.', 'Celui qui ouvre donne le ton, et ensuite tu retournes au but. Ça me plaît.'),
    mGk0: X('Você foi em todas. Pênalti é assim: às vezes a mão chega e a bola não quer.', 'You went for every one. That’s penalties: sometimes the hand gets there and the ball refuses.', 'Fuiste a todas. El penal es así: a veces la mano llega y la pelota no quiere.', 'Sei andato su tutti. I rigori sono così: a volte la mano arriva e il pallone non vuole.|Sei andata su tutti. I rigori sono così: a volte la mano arriva e il pallone non vuole.', 'Tu es allé sur tous. C’est ça, les penaltys : parfois la main arrive et le ballon refuse.|Tu es allée sur tous. C’est ça, les penaltys : parfois la main arrive et le ballon refuse.'),
    mGk1: X('Você pegou o seu e a gente fez a nossa parte. É assim que goleiro ganha vaga.', 'You saved yours and we did our part. That’s how a keeper earns a spot.', 'Atajaste el tuyo y nosotros hicimos nuestra parte. Así un arquero se gana el puesto.', 'Ne hai parato uno e noi abbiamo fatto la nostra parte. È così che un portiere si prende il posto.', 'Tu as arrêté le tien et on a fait notre part. C’est comme ça qu’un gardien gagne sa place.'),
    mGkN: X('Pegou {0}. Eu vou contar essa disputa para os meus netos e você vai estar nela.', 'You saved {0}. I’ll tell my grandkids about this shootout, and you’ll be in the story.', 'Atajaste {0}. Les voy a contar esta tanda a mis nietos y tú vas a estar en ella.', 'Ne hai parati {0}. Racconterò questa serie ai miei nipoti e tu ci sarai.', 'Tu en as arrêté {0}. Je raconterai cette séance à mes petits-enfants et tu y seras.'),
    // ---- a disputa
    comeca: X('{0} COMEÇA', '{0} KICK FIRST', 'EMPIEZA {0}', 'COMINCIA {0}', '{0} COMMENCE'), nesima: X('{0}ª cobrança', 'Kick {0}', 'Penal {0}', 'Rigore {0}', 'Tir n° {0}'), alternada: X('Morte súbita', 'Sudden death', 'Muerte súbita', 'A oltranza', 'Mort subite'),
    vence: X('Se fizer, acabou', 'Score and it’s over', 'Si lo hace, se acaba', 'Se segna, è finita', 'S’il marque, c’est fini'), precisa: X('Precisa fazer', 'Must score', 'Tiene que hacerlo', 'Deve segnare', 'Il faut marquer'), depois: X('Depois do erro de {0}', 'After {0}’s miss', 'Después del fallo de {0}', 'Dopo l’errore di {0}', 'Après le raté de {0}'),
    quinta: X('A última da série', 'The last of the five', 'El último de la serie', 'L’ultimo della serie', 'Le dernier de la série'), sua: X('SUA COBRANÇA', 'YOUR KICK', 'TU PENAL', 'IL TUO RIGORE', 'TON TIR'), pegou: X('{0} já pegou {1}', '{0} has saved {1}', '{0} ya atajó {1}', '{0} ne ha parati {1}', '{0} en a déjà arrêté {1}'),
    rGol: X('GOL!', 'GOAL!', '¡GOL!', 'GOL!', 'BUT !'), rDef: X('DEFENDEU!', 'SAVED!', '¡ATAJÓ!', 'PARATO!', 'ARRÊTÉ !'), rTrave: X('NA TRAVE!', 'OFF THE POST!', '¡AL PALO!', 'PALO!', 'SUR LE POTEAU !'), rFora: X('PARA FORA!', 'WIDE!', '¡AFUERA!', 'FUORI!', 'À CÔTÉ !'),
    paredao: X('PAREDÃO!', 'THE WALL!', '¡MURALLA!', 'MURO!', 'LE MUR !'), paredaoSub: X('{0} pegou {1} pênaltis', '{0} saved {1} penalties', '{0} atajó {1} penales', '{0} ha parato {1} rigori', '{0} a arrêté {1} penaltys'),
    // ---- depois do jogo (a mensagem do técnico)
    mFez: X('Você pediu a {0}ª cobrança e fez. Eu guardo quem pede e entrega.', 'You asked for kick {0} and scored it. I remember those who ask and deliver.', 'Pediste el penal {0} y lo hiciste. Yo me acuerdo de quien pide y cumple.', 'Hai chiesto il rigore {0} e l’hai segnato. Mi ricordo di chi chiede e mantiene.', 'Tu as demandé le tir n° {0} et tu l’as marqué. Je retiens ceux qui demandent et qui assurent.'),
    mDecidiu: X('Aquela última cobrança tinha o peso do estádio inteiro e você bateu como se fosse treino.', 'That last kick carried the weight of the whole stadium and you hit it like it was training.', 'Ese último penal pesaba como todo el estadio y lo pateaste como en un entrenamiento.', 'Quell’ultimo rigore pesava quanto tutto lo stadio e l’hai tirato come in allenamento.', 'Ce dernier tir avait le poids de tout le stade et tu l’as frappé comme à l’entraînement.'),
    mErrou: X('Só erra pênalti quem tem coragem de bater. Amanhã a gente treina de novo.', 'Only those brave enough to take one can miss. We train again tomorrow.', 'Solo falla un penal quien se anima a patearlo. Mañana entrenamos de nuevo.', 'Sbaglia un rigore solo chi ha il coraggio di tirarlo. Domani ci alleniamo di nuovo.', 'Seul celui qui ose tirer peut rater. Demain, on s’entraîne à nouveau.'),
    mLista: X('Você não queria bater, a lista chegou em você e você foi lá e fez. Isso eu não esqueço.', 'You didn’t want to take one, the list got to you and you stepped up and scored. I won’t forget that.', 'No querías patear, la lista llegó a ti, fuiste y lo hiciste. Eso no lo olvido.', 'Non volevi tirare, la lista è arrivata a te, sei andato e hai segnato. Questo non lo dimentico.|Non volevi tirare, la lista è arrivata a te, sei andata e hai segnato. Questo non lo dimentico.', 'Tu ne voulais pas tirer, la liste est arrivée jusqu’à toi, tu y es allé et tu as marqué. Je ne l’oublie pas.|Tu ne voulais pas tirer, la liste est arrivée jusqu’à toi, tu y es allée et tu as marqué. Je ne l’oublie pas.'),
    mNao: X('Hoje você preferiu não bater e eu respeitei. Na próxima eu quero o seu nome na lista.', 'You chose not to take one today and I respected it. Next time I want your name on the list.', 'Hoy preferiste no patear y lo respeté. La próxima quiero tu nombre en la lista.', 'Oggi hai preferito non tirare e l’ho rispettato. La prossima volta voglio il tuo nome in lista.', 'Aujourd’hui tu as préféré ne pas tirer et je l’ai respecté. La prochaine fois, je veux ton nom sur la liste.'),
  };

  // ================================================================== AS POSES (o formato das cenas do jogo.js: POSES_CENA)
  const CINT = { aLz: 0.05, aLx: 1.12, cLx: -2.0, aRz: 0.05, aRx: -1.12, cRx: 2.0 }, MAOSCAB = { aLz: 2.991, aLx: 0.366, cLx: -0.811, cL: 0.209, aRz: 2.991, aRx: -0.366, cRx: 0.811, cR: 0.209 };
  const EL = Corpo.ik(-1, [-0.28, 1.04, -0.78], [-1, -0.3, -0.4]).slice(), ED = Corpo.ik(1, [-0.28, 1.2, 0.78], [-1, -0.3, 0.4]).slice();   // (9.5.0) os braços da fileira: as mãos nas costas do vizinho
  const NOVAS = {
    pnLinha: (T, p, F) => { const b = sin(T * 0.9 + p.id * 0.4) * 0.03; return Object.assign({ roll: b, cab: -0.05 + sin(T * 0.7 + p.id) * 0.05 }, F.e ? { aLz: EL[0], aLx: EL[1], cLx: EL[2], cL: EL[3] } : { aLz: 0.05, aLx: 1.12, cLx: -2.0 }, F.d ? { aRz: ED[0], aRx: ED[1], cRx: ED[2], cR: ED[3] } : { aRz: 0.05, aRx: -1.12, cRx: 2.0 }); },   // abraçado nos vizinhos (na ponta: a mão na cintura); (9.5.0) o braço passa por TRÁS das costas do vizinho, um mais alto que o outro (antes a mão ficava dentro do tronco dele)
    pnPula: (T, p) => { const f = T * 7.2 + p.id * 0.9; return { y: Math.abs(sin(f)) * 0.3, aLz: 2.75 + sin(f) * 0.2, aRz: 2.75 - sin(f) * 0.2, aLx: 0.35, aRx: -0.35, cab: 0.12 }; },
    pnMaos: (T, p) => Object.assign({ lean: 0.05, cab: -0.12 + sin(T * 1.1 + p.id) * 0.06 }, MAOSCAB),
    pnRosto: (T) => ({ lean: -0.2, aLz: 1.35, aLx: -0.34, cL: 1.75, aRz: 1.35, aRx: 0.34, cR: 1.75, cab: -0.32 + sin(T * 1.2) * 0.03 }),
    pnBaixa: (T, p) => ({ lean: -0.16, aLz: 0.02, aRz: 0.02, aLx: 0.08, aRx: -0.08, cab: -0.55 + sin(T * 0.9 + p.id) * 0.04 }),
    pnReza: (T) => ({ y: -0.34, lean: -0.08, lLz: 0.07, lRz: 0.07, jL: -1.9, jR: -1.9, aLz: 0.95, aLx: -0.36, cL: 1.25, aRz: 0.95, aRx: 0.36, cR: 1.25, cab: -0.42 + sin(T * 1.3) * 0.03 }),
    pnPunho: (T, p) => { const f = Math.max(0, sin(T * 6 + p.id)); return { lean: 0.04, aLz: 0.7, aLx: 0.3, cL: 1.5, aRz: 1.1 + f * 0.8, aRx: -0.15, cR: 1.9 - f * 0.5, lLz: 0.18, lRz: -0.12, cab: 0.1 }; },
    pnGrita: (T) => ({ lean: 0.12, aLz: 0.35, aLx: 1.05, cL: 0.9, aRz: 0.35, aRx: -1.05, cR: 0.9, lLz: 0.22, lRz: -0.18, cab: 0.24 + sin(T * 13) * 0.02 }),   // peito aberto, punhos fechados, gritando
    pnResp: (T) => Object.assign({ lean: 0.03 + sin(T * 2.1) * 0.035, cab: -0.08 + sin(T * 2.1) * 0.07 }, CINT),                                       // respira fundo antes de bater
    pnColoca: (T) => ({ y: 0.3, lean: -1.08, lLz: 1.16, lRz: 1.36, jL: -0.2, jR: -0.45, aLz: 1.0, aRz: 1.0, aLx: -0.2, aRx: 0.2, cab: 0.15 }),    // pondo a bola na marca (9.5.0) os pés atrás da bola e no chão, as mãos dos dois lados dela (ela ficava dentro das canelas)
    // o goleiro
    pnBase: (T) => { const l = sin(T * 1.7) * 0.05; return { y: -0.07, lean: -0.24, roll: l, lLz: 0.42, lRz: 0.42, jL: -0.62, jR: -0.62, aLz: 0.75, aLx: 0.62, cL: 0.45, aRz: 0.75, aRx: -0.62, cR: 0.45, cab: 0.14 }; },
    pnLuvas: (T) => { const c = 0.66 + Math.max(0, sin(T * 9)) * 0.12; return { aLz: 1.25, aLx: -c, aRz: 1.25, aRx: c, lean: -0.06, cab: 0.02 }; },
    pnAsas: (T) => { const f = Math.abs(sin(T * 3.1)); return { y: f * 0.24, lLx: 0.12, lRx: -0.12, aLz: 0.05, aLx: 1.45 + f * 0.25, aRz: 0.05, aRx: -1.45 - f * 0.25, cab: 0.06 }; },   // braços abertos, pulando na linha: parece maior
    pnCanto: (T, p, F) => { const s = F.v ? 1 : -1, k = Math.min(1, T / 0.35); return s > 0 ? { aRz: 0.1, aRx: -1.5 * k, aLz: 0.05, aLx: 1.12, cLx: -2.0, cab: 0.05 } : { aLz: 0.1, aLx: 1.5 * k, aRz: 0.05, aRx: -1.12, cRx: 2.0, cab: 0.05 }; },   // aponta o canto: "é aqui que você vai bater"
    pnTrave: (T) => { const u = (T % 1.7) / 0.8, f = u < 1 ? sin(u * PI) : 0; return { y: f * 0.42, aLz: 2.1 + f * 0.85, aRz: 2.1 + f * 0.85, aLx: 0.1, aRx: -0.1, jL: -0.5 * f, jR: -0.5 * f, lLz: 0.25 * f, lRz: 0.25 * f, cab: 0.3 }; },   // pula e bate a mão no travessão
    pnDedo: (T) => ({ lean: 0.05, aLz: 0.05, aLx: 1.12, cLx: -2.0, aRz: 1.62, aRx: 0.02, cR: 0.1 + Math.max(0, sin(T * 5)) * 0.18, cab: 0.06 }),        // apontando para quem veio comemorar
    // a festa do goleiro
    pnAr: (T, p, F) => { const v = sin(T * 5) * 0.12; return { pit: 1.45, aLz: 0.2, aLx: 1.5 + v, aRz: 0.2, aRx: -1.5 - v, lLz: 0.1 + v, lRz: 0.1 - v, lLx: 0.18, lRx: -0.18, cab: 0.1 }; },
    pnJoga: (T, p, F) => { const k = F.k ? F.k() : 0; return { y: -0.1 * (1 - k), aLz: 1.75 + k * 1.15, aRz: 1.75 + k * 1.15, aLx: 0.12, aRx: -0.12, cL: 0.35 * (1 - k), cR: 0.35 * (1 - k), lLz: 0.35 * (1 - k), lRz: 0.35 * (1 - k), jL: -0.6 * (1 - k), jR: -0.6 * (1 - k), cab: 0.28 }; },
    pnApl: (T, p) => { const c = 0.66 + Math.max(0, sin(T * 14 + p.id)) * 0.1; return { aLz: 1.25, aLx: -c, aRz: 1.25, aRx: c, cab: 0.03 }; },
  };
  for (const k of Object.keys(NOVAS)) POSES_CENA[k] = NOVAS[k];
  const CELEB_PEN = ['soco', 'joelhada', 'peito', 'ouvido', 'rugido', 'ceu', 'numeroUm', 'bracosAbertos', 'silencio', 'deslizeCampeao', 'estatua', 'aviao'], CELEB_GK = ['soco', 'rugido', 'peito', 'numeroUm', 'calma'];

  // ================================================================== O RELÓGIO E AS CÂMERAS
  let C = null, P = null, esperas = [], ficha = 0, camFn = null, camT = 0, movs = [], pulou = false, vigia = 0;
  let TI = null;                                                         // (8.4.0) titulo.js: o palco e as poses novas da comemoração
  const GX = () => HALF_L, SX = () => HALF_L - PEN_SPOT;                  // a linha do gol e a marca (sempre no lado +x)
  function ligar() {
    esperas = []; movs = []; camFn = null; pulou = false; ficha++;
    C = G.penCine = { cam: null, T: 0, pular, tick };
    if (!vigia) vigia = setInterval(() => { if (C && (G.state === 'menu' || G.state === 'end' || G.penCine !== C)) limpar(); if (!C) { clearInterval(vigia); vigia = 0; } }, 600);   // saiu da partida pelo menu de pausa no meio da disputa: o painel não fica na tela do mapa
  }
  function limpar() { esperas = []; movs = []; camFn = null; ficha++; if (C && G.penCine === C) G.penCine = null; C = null; P = null; painel(true); document.body.classList.remove('pnDisputa'); leg(''); }
  function tick(dt, rdt) {
    if (!C || G.penCine !== C) return;
    C.T += rdt; camT += rdt;
    for (const m of movs.slice()) if (m.fn(m.lento ? dt : rdt) === false) movs.splice(movs.indexOf(m), 1);
    if (P && P.tarja && !document.body.classList.contains('cine')) setLetterbox(true); if (P && P.tarja && !G.espectador && $('skipBtn').hidden) $('skipBtn').hidden = false;   // (o motor tira a tarja quando a bola volta a rolar)
    if (P && P.quadro) P.quadro(dt, rdt);
    C.cam = camFn ? camFn(camT, rdt) : null;
    for (const e of esperas.slice()) { e.t -= rdt; if (e.t <= 0 || (e.fn && e.fn()) || (pulou && !e.firme)) { esperas.splice(esperas.indexOf(e), 1); e.ok(); } }
  }
  const espera = (s, fn, firme) => new Promise((ok) => { if (pulou && !firme) { ok(); return; } esperas.push({ t: s, fn, firme, ok }); });
  function pular() { if (typeof Dialogo !== 'undefined' && Dialogo.aberto()) return; pulou = true; if (P && P.tarja && G.state === 'play') { P.rapido = true; G.rampa = null; G.timeScale = G.targetScale = 1; } }   // (no meio da batida: a bola anda no tempo normal e as reações não passam)
  const camera_ = (fn) => { camFn = fn; camT = 0; if (C) C.cam = fn ? fn(0, 0) : null; };
  const mover = (fn, lento) => { const m = { fn, lento }; movs.push(m); return m; };
  // anda/corre até um ponto; devolve a Promise de quando chega. o: { v, para: ângulo no fim, bola: leva a bola nas mãos }
  function ir(p, x, z, o) {
    o = o || {}; const v0 = o.v || 1.6; p.fim = null; p.scripted = true; let fim = null; const pr = new Promise((ok) => { fim = ok; });
    if (p._mv) movs.splice(movs.indexOf(p._mv), 1);
    p._mv = mover((dt) => {
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), v = Math.min(v0, Math.max(0.5, d * 3));
      if (d < 0.05) { p.vx = p.vz = 0; if (o.para != null) { p.angle = turnToward(p.angle, o.para, 6 * dt); if (Math.abs(wrapAngle(p.angle - o.para)) > 0.05) return true; } p._mv = null; fim(); return false; }
      const s = Math.min(d, v * dt); p.x += dx / d * s; p.z += dz / d * s; p.vx = dx / d * v; p.vz = dz / d * v; p.anim += v * 2.6 * dt; p.angle = turnToward(p.angle, Math.atan2(dz, dx), 9 * dt);
      if (o.bola) porBolaNaMao(p); return true;
    });
    return pr;
  }
  function parar(p) { if (p._mv) { const i = movs.indexOf(p._mv); if (i >= 0) movs.splice(i, 1); p._mv = null; } p.vx = p.vz = 0; }
  function porBolaNaMao(p) { p.carry = true; attachBall(p); ball.vx = ball.vy = ball.vz = 0; }
  const pose = (p, k, o) => { parar(p); p.carry = false; p.lamento = null; p.lamentoK = 0; p.celeb = null; p.fim = Object.assign({ tipo: 'cena', pose: k, t0: C ? C.T : 0 }, o || {}); };
  const celebra = (p, nome, ang) => { parar(p); limparParaCena(p); p.angle = ang; p.fim = { tipo: 'celeb', nome, t0: 0, ct: 0, ang, depois: { tipo: 'cena', pose: 'pnPunho' } }; };
  // o ângulo livre para filmar alguém: ninguém entre a câmera e ele, ninguém colado na lente, dentro das placas
  function livre(q, o) {
    const pref = o.pref, d0 = o.dist || 3.4; let best = null; const outros = players.filter((p) => !p.out && !(o.com || []).includes(p) && p !== q).concat(tecnicos.map((k) => ({ x: k.mesh.raiz.position.x, z: k.mesh.raiz.position.z, tec: k })).filter((k) => k.tec !== q && k.tec !== o.tec));
    for (const m of [1, 1.15, 0.9]) for (const f of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.25, -1.25]) {
      const a = pref + f, d = d0 * m, px = q.x + cos(a) * d, pz = q.z + sin(a) * d; let n = Math.abs(f) * 0.9 + Math.abs(m - 1);
      if (Math.abs(px) > BOARD_X - 0.7 || pz > BOARD_Z - 0.7 || pz < -(BOARD_ZN - 0.7)) n += 8;
      for (const k of outros) { const l = Math.hypot(k.x - px, k.z - pz); if (l < 1.0) n += 6; const vx = q.x - px, vz = q.z - pz, L2 = vx * vx + vz * vz, u = ((k.x - px) * vx + (k.z - pz) * vz) / L2; if (u > 0.05 && u < 0.92 && Math.hypot(k.x - px - vx * u, k.z - pz - vz * u) < 0.6) n += 3; }
      if (!best || n < best[0]) best = [n, a, d];
    }
    return best;
  }
  // a câmera em alguém: de frente, chegando devagar. o: { pref, dist, alt, ty, gira }
  function foco(q, o) {
    o = o || {}; const [, a, d] = livre(q, { pref: (o.pref != null ? o.pref : q.angle) + (o.lado == null ? 0.35 : o.lado), dist: o.dist, com: o.com }); const g = o.gira || 0.05, ap = o.aproxima == null ? 0.12 : o.aproxima; let x = q.x, z = q.z;
    return (T, rdt) => { const k = rdt ? 1 - Math.exp(-rdt * 6) : 1; x = lerp(x, q.x, k); z = lerp(z, q.z, k); const an = a + T * g, dd = d * (1 - Math.min(0.2, T * ap / 2)); return { px: x + cos(an) * dd, py: o.alt || 1.55, pz: z + sin(an) * dd, tx: x, ty: o.ty == null ? 1.1 : o.ty, tz: z }; };
  }

  // ================================================================== O PAINEL (no alto, dentro da faixa preta) E A LEGENDA
  let elP = null, elL = null, cssOk = false;
  function montarTela() {
    const R = document.getElementById('raizJogo') || document.body;
    if (!cssOk) {
      cssOk = true; const st = document.createElement('style'); st.id = 'penaltisCss';
      st.textContent = 'body.pnDisputa #score,body.pnDisputa #radar,body.pnDisputa #penPainel,body.pnDisputa #stamina,body.pnDisputa #tatAviso,body.pnDisputa #camBtn{display:none!important}' +
        '#pnPainel{position:absolute;z-index:6;top:calc(5px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:5px 12px;background:var(--panel);border:2px solid var(--line);font:700 13px/1 var(--font-display);color:#fff;white-space:nowrap;pointer-events:none}' +
        '#pnPainel[hidden],#pnLeg[hidden]{display:none}#pnPainel b{font-size:19px;color:var(--flood);min-width:1.1ch;text-align:center}#pnPainel .bs{display:flex;gap:4px}#pnPainel i{width:12px;height:12px;box-sizing:border-box;border-radius:50%;background:#2c3850;border:2px solid #54627e}#pnPainel i.g{background:#4cd964;border-color:#4cd964}#pnPainel i.e{background:#ff3b30;border-color:#ff3b30}#pnPainel i.v{border-color:var(--flood);animation:pnVez .8s steps(2) infinite}@keyframes pnVez{50%{opacity:.35}}' +
        '#pnLeg{position:absolute;z-index:6;left:calc(16px + env(safe-area-inset-left,0px));bottom:calc(5px + env(safe-area-inset-bottom,0px));max-width:62%;pointer-events:none;font-family:var(--font-display);text-shadow:2px 2px 0 #000}#pnLeg .a{font-size:15px;color:#fff;font-weight:700;line-height:1.15}#pnLeg .b{font-size:11px;color:var(--flood);line-height:1.2;margin-top:2px}#pnLeg .b.q{color:#ff8a5c}';
      document.head.appendChild(st);
    }
    if (!elP || !elP.isConnected) { elP = document.createElement('div'); elP.id = 'pnPainel'; elP.hidden = true; R.appendChild(elP); }
    if (!elL || !elL.isConnected) { elL = document.createElement('div'); elL.id = 'pnLeg'; elL.hidden = true; R.appendChild(elL); }
  }
  function painel(some) {
    if (some || !P) { if (elP) elP.hidden = true; return; }
    const n = Math.max(P.cob[0].length, P.cob[1].length), base = Math.max(0, (penaltisDecididos() || P.cob[0].length !== P.cob[1].length ? n : n + 1) - 5);   // na morte súbita: as 5 últimas
    const bolas = (k) => { let h = ''; for (let i = base; i < base + 5; i++) { const r = P.cob[k][i]; h += '<i class="' + (r === undefined ? (k === P.vez && i === P.cob[k].length && !P.acabou ? 'v' : '') : r ? 'g' : 'e') + '"></i>'; } return '<span class="bs">' + h + '</span>'; };
    const sg = (k) => '<span>' + esc_(PARTIDA.timesObj[k].sigla || '') + '</span>', gs = (k) => '<b>' + P.cob[k].filter(Boolean).length + '</b>';
    elP.innerHTML = sg(0) + bolas(0) + gs(0) + gs(1) + bolas(1) + sg(1); elP.hidden = false;
  }
  const esc_ = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function leg(a, b, quente) { if (!elL) return; elL.hidden = !a; if (a) elL.innerHTML = '<div class="a">' + esc_(a) + '</div>' + (b ? '<div class="b' + (quente ? ' q' : '') + '">' + esc_(b) + '</div>' : ''); }
  const nome = (p) => (p.voce ? (PARTIDA.usuario && PARTIDA.usuario.nome) || nomeDe(p) : p.name);

  // o jogo parado, só com a cena (ninguém pega a bola, nenhuma IA)
  function modoCena() {
    G.state = 'fim'; G.fimModo = 'pen'; G.fimT = 0; G.fimIni = 0; G.fimTom = 1e9; G.fimDur = 1e9; G.fimTomadas = []; G.fimBanner = 'modo'; G.fimPula = false; G.fimFase = -1;
    G.kick = null; G.corrida = null; G.sp = null; G.possession = null; hideKickUI(); G.timeScale = G.targetScale = 1; G.rampa = null;
    G.fimRef = G.fimRef && P && P.juiz ? P.juiz : { x: referee.x, z: referee.z, angle: referee.angle }; setLetterbox(true); $('skipBtn').hidden = false; $('cineLabel').textContent = '';
  }

  // ================================================================== A CONVERSA (antes da disputa)
  function contexto() {
    const L = G.golsLog || [], u = L[L.length - 1], f = String((PARTIDA.competicao || {}).fase || '');
    if (/final/i.test(f) && !/semi|quarta|oitava|quarter/i.test(f)) return 'fim'; if (!G.score[0] && !G.score[1]) return 'zero'; if (u) return u.time === 0 ? 'buscou' : 'cedeu'; return 'comum';
  }
  const souGk = () => !!user && !G.espectador && user.role === 'GK' && typeof gkVoce === 'function' && gkVoce();   // (8.14.0)
  const comHistoria = () => typeof Historia !== 'undefined' && Historia.emPartida();
  async function conversa() {
    G.penOrdem = null; G.penInfo = null; if (G.espectador || !user || user.out || G.pulando) return;
    montarTela(); ligar(); const eu = ficha; P = null; modoCena(); $('skipBtn').hidden = true; Cena.entrar();   // (o Pular daqui é o da cena)
    try {
      const time = user.team, L = TEAMS[time].filter((p) => !p.out && !p.red), gk = L.find((p) => p.role === 'GK'), tec = tecnicos.find((k) => k.team === time) || null, s = time === 0 ? -1 : 1;
      const cx = s * clamp(HALF_L * 0.16, 4, 8), cz = -(HALF_W - clamp(HALF_W * 0.3, 3.6, 9));
      for (const p of players) if (!p.out) { limparParaCena(p); if (p.team !== time) { p.x = -s * (HALF_L * 0.3 + (p.id % 4) * 1.4); p.z = cz + 1.5 + (p.id % 5) * 1.2; p.angle = PI / 2; pose(p, 'agua'); } }
      // a roda aberta: quem fala de costas para a lateral, você na frente dele, os outros em meia-lua atrás de você (o lado +x fica livre: é de lá que a câmera filma o técnico e você)
      const outros = L.filter((p) => p !== user && p !== gk).sort((a, b) => a.id - b.id), porta = tec ? null : outros.shift();
      const F = tec ? tec : porta, fx = cx, fz = cz;
      if (tec) tec.cena = { x: fx, z: fz, ang: 1.95, acao: 'fala' }; else { porta.x = fx; porta.z = fz; porta.angle = 1.95; pose(porta, 'conversa'); }
      user.x = cx - 1.35; user.z = cz + 1.2; user.angle = -0.73; pose(user, 'pnResp');
      const roda = outros.concat(gk ? [gk] : []), n = roda.length;
      roda.forEach((p, i) => { const a = lerp(1.62, 3.75, n > 1 ? i / (n - 1) : 0.5), rr = 3.3 + (i % 2) * 0.95; p.x = cx + cos(a) * rr; p.z = cz + sin(a) * rr + 0.2;    p.angle = Math.atan2(cz - p.z, cx - p.x); pose(p, ['pnResp', 'agua', 'roda', 'pnResp', 'agua'][i % 5] === 'roda' ? 'pnResp' : ['pnResp', 'agua'][i % 2], { garrafa: i % 2 === 1 }); });
      const alvoF = tec ? { x: fx, z: fz, angle: PI / 2 } : porta, nomeF = tec ? tec.nome : porta.name, voz = tec ? (/^(Dona|Doña|Ms\.|Madame|Frau|Signora) /.test(tec.nome || '') ? 0 : 1) : 3;
      const doTec = () => { const a = 1.25; camera_((T) => ({ px: fx + cos(a + T * 0.015) * 3.1, py: 1.55, pz: fz + sin(a + T * 0.015) * 3.1, tx: fx - 0.35, ty: 0.92, tz: fz + 0.25 })); };
      const deVoce = () => { const a = -0.16; camera_((T) => ({ px: user.x + cos(a - T * 0.005) * 4.2, py: 1.6, pz: user.z + sin(a - T * 0.005) * 4.2, tx: user.x + 0.2, ty: 0.5, tz: user.z - 0.25 })); };   // (mira baixa: o rosto fica acima da caixa das opções)
      const geral = () => camera_((T) => ({ px: cx + 5.2 - T * 0.12, py: 2.3, pz: cz - 2.6 + T * 0.05, tx: cx, ty: 0.95, tz: cz + 1.5 }));
      const falar = async (quem, txt, cam, acao) => { if (Cena.pulando || ficha !== eu) return; if (quem === 'T' && tec) tec.cena.acao = acao || 'fala'; cam(); await Dialogo.mostrar([txt], { nome: quem === 'T' ? nomeF : gk.name, voz: quem === 'T' ? voz : 2 }); };
      showBanner('', 0, 0.1); geral(); await espera(1.5);
      await falar('T', t(TX[contexto()]), doTec);
      if (comHistoria() && souGk()) {                                         // (8.14.0) você no gol: defender é certo; bater também é escolha sua
        await falar('T', t(pick([TX.gkPerg, TX.gkPerg2]), nome(user)), doTec, 'aponta'); Dialogo.esconder(); deVoce(); if (tec) tec.cena.acao = 'cruzados';
        const i = await Escolha.mostrar(t(TX.sua), [TX.gkO1, TX.gkO2, TX.gkO3].map((k) => t(k))); if (ficha !== eu) return;
        G.penOrdem = i === 1 ? 5 : i === 2 ? 1 : 99; G.penInfo = { gk: true, ordem: i === 1 ? 5 : i === 2 ? 1 : 0, recusou: false, bateu: false, fez: false, decidiu: false }; if (i !== 0 && PARTIDA.usuario && PARTIDA.usuario.cobra) try { Mariposa.mostrar('tecnico'); } catch (er) { /* sem o aviso */ } await espera(0.4); await falar('T', t([TX.gkR1, TX.gkR2, TX.gkR3][i]), doTec, 'aplaude');
      } else if (comHistoria()) {
        const fez = (G.stats && G.stats.gols | 0) > 0; await falar('T', t(fez ? TX.qualGol : pick([TX.qual, TX.qualLista]), nome(user)), doTec, 'aponta');
        Dialogo.esconder(); deVoce(); if (tec) tec.cena.acao = 'cruzados';
        const i = await Escolha.mostrar(t(TX.sua), [TX.o1, TX.o2, TX.o3, TX.o4, TX.o5, TX.o6].map((k) => t(k)), { grade: true }); if (ficha !== eu) return;
        G.penInfo = { ordem: i < 5 ? i + 1 : 0, recusou: i === 5, bateu: false, fez: false, decidiu: false }; G.penOrdem = i < 5 ? i + 1 : 99; if (PARTIDA.usuario && PARTIDA.usuario.cobra) try { Mariposa.mostrar('tecnico'); } catch (er) { /* sem o aviso */ }   // (8.16.0) ele lembra do que você pediu (fechar)
        const ord = ordem(time); await espera(0.5);
        await falar('T', t([TX.r1, TX.r2, TX.r3, TX.r4, TX.r5, TX.r6][i], nome(ord[0])), doTec, i === 5 ? 'cintura' : 'aplaude');
      }
      const ord = ordem(time).slice(0, 5); await falar('T', t(TX.lista, ord.map((p, i) => (i + 1) + ' ' + nome(p)).join(', ')), geral, 'fala');
      if (gk && gk !== user) { gk.x = cx + 2.3; gk.z = cz + 1.1; gk.angle = 1.75; pose(gk, 'pnLuvas'); await falar('G', t(pick([TX.g1, TX.g2, TX.g3])), () => camera_((T) => ({ px: gk.x + 0.75 - T * 0.03, py: 1.5, pz: gk.z + 2.75, tx: gk.x, ty: 0.95, tz: gk.z }))); }
      Dialogo.esconder(); if (!Cena.pulando) { for (const p of L) if (p !== porta) pose(p, 'pnApl'); if (tec) tec.cena.acao = 'aplaude'; geral(); await espera(1.3); }
    } catch (e) { console.error('[Pênaltis] conversa:', e); } finally {
      Cena.sair(); try { Dialogo.esconder(); } catch (e) { /* nada */ }
      if (ficha === eu) { for (const k of tecnicos) k.cena = null; for (const p of players) p.fim = null; G.penCine = null; C = null; for (const m of ATLETAS) if (m.garrafa) m.garrafa.visible = false; }
    }
  }
  // a mesma conta do iniciarPenaltis (jogo.js), para o técnico ler a lista certa
  function ordem(team) {
    const L = TEAMS[team].filter((p) => !p.out && p.role !== 'GK'), W = { FWD: 0, MID: 1, DEF: 2 }; L.sort((a, b) => W[a.role] - W[b.role]);
    if (team === 0 && souGk()) { if (G.penOrdem > 0 && G.penOrdem <= 5) L.splice(clamp(G.penOrdem - 1, 0, L.length), 0, user); return L; }
    if (team === 0 && !G.espectador && L.includes(user)) { L.splice(L.indexOf(user), 1); L.splice(clamp((G.penOrdem || PARTIDA.usuario.ordemPenalti || 1) - 1, 0, L.length), 0, user); } return L;
  }

  // ================================================================== A DISPUTA
  // o que está em jogo nesta cobrança
  function situacao(k) {
    const a = P.cob[k], b = P.cob[1 - k], ga = a.filter(Boolean).length, gb = b.filter(Boolean).length, n = a.length + 1, morte = n > 5;
    const decide = (gol) => { const g = ga + (gol ? 1 : 0), ra = Math.max(0, 5 - n), rb = Math.max(0, 5 - b.length); if (morte) return b.length === n && g !== gb; return g > gb + rb || gb > g + ra; };
    const vence = decide(true) && ga + 1 > gb, perde = decide(false) && ga < gb + (morte ? 1 : 0), ant = P.ultimo, erro = ant && !ant.gol ? ant : null;
    let nivel = 0, txt = '', q = false; const gk = goleiro(1 - k), df = P.defesas[1 - k];
    if (vence) { nivel = 2; txt = t(TX.vence); q = true; } else if (perde) { nivel = 2; txt = t(TX.precisa); q = true; } else if (morte) { nivel = 1; txt = t(TX.alternada); q = true; } else if (n === 5) { nivel = 1; txt = t(TX.quinta); } else if (df >= 2 && gk) { nivel = 1; txt = t(TX.pegou, gk.name, df); } else if (erro) { nivel = 1; txt = t(TX.depois, erro.nome); }
    return { n, nivel, txt, quente: q, vence, perde, morte, erro };
  }
  const goleiro = (k) => TEAMS[k].find((p) => p.role === 'GK' && !p.out);
  // os dois times abraçados no meio-campo, os goleiros, o juiz
  function arrumarLinha(menos, humor) {
    for (const k of [0, 1]) {
      const L = TEAMS[k].filter((p) => !p.out && p.role !== 'GK' && !menos.includes(p)).sort((a, b) => a.id - b.id), s = k === 0 ? 1 : -1, i0 = L.indexOf(user); if (i0 > 1) { L.splice(i0, 1); L.splice(1, 0, user); }
      const passo = Math.min(0.94, (HALF_W - 3) / Math.max(1, L.length));
      L.forEach((p, i) => { parar(p); limparParaCena(p); p.x = -0.2; p.z = s * (1.5 + i * passo); p.angle = 0; const mais = i + 1 < L.length, menosZ = i > 0; pose(p, 'pnLinha', { t0: 0, e: s > 0 ? menosZ : mais, d: s > 0 ? mais : menosZ }); });
      P.linha[k] = L;
    }
    if (humor) for (const k of [0, 1]) reagirLinha(k, humor[k]);
  }
  // quem espera reage: 1 feliz · -1 triste · 0 tenso
  function reagirLinha(k, h) {
    const L = P.linha[k] || [], base = C.T; L.forEach((p, i) => { if (!p.fim) return; const r = ((p.id * 37) % 10) / 10;
      if (h > 0) { p.fim = { tipo: 'cena', pose: r < 0.7 ? 'pnPula' : 'pnPunho', t0: base - r }; } else if (h < 0) p.fim = { tipo: 'cena', pose: r < 0.45 ? 'pnMaos' : r < 0.75 ? 'pnBaixa' : 'pnRosto', t0: base }; else if (r > 0.72 && L.length > 4) p.fim = { tipo: 'cena', pose: r > 0.86 ? 'pnReza' : 'pnMaos', t0: base }; });
    soltarBracos(L);
  }
  // quem ficou sem o vizinho abraçado (ele se soltou) baixa o braço daquele lado
  function soltarBracos(L) { L.forEach((p, i) => { if (!p.fim || p.fim.pose !== 'pnLinha') return; const s = p.team === 0 ? 1 : -1, ok = (q) => !!q && q.fim && q.fim.pose === 'pnLinha'; const maisZ = L[i + (s > 0 ? 1 : -1)], menosZ = L[i - (s > 0 ? 1 : -1)]; p.fim.d = ok(maisZ); p.fim.e = ok(menosZ); }); }
  function arrumarGoleiros(k) {                                           // k: o time que cobra
    const d = goleiro(1 - k), f = goleiro(k);
    if (d) { parar(d); limparParaCena(d); Object.assign(d, { x: GX() - 0.55, z: 0, angle: PI, defPose: null, levanta: null, fall: 0, falling: false, stun: 0, penZona: null, penPulou: false, controlCd: 0, hold: 0, caidoComBola: 0 }); pose(d, 'pnBase', { t0: 0 }); }
    if (f) { parar(f); limparParaCena(f); Object.assign(f, { x: GX() - 1.2, z: -(GOAL_HALF + Math.min(6.5, HALF_W - GOAL_HALF - 1.5)), angle: PI * 0.72, levanta: null, fall: 0, falling: false, stun: 0, defPose: null }); pose(f, 'pnResp', { t0: 0 }); }
  }

  async function disputa() {
    if (!TI) Fases.carregar('titulo').then(async (m) => { await m.preparar(); TI = m; }, (e) => console.warn('[Pênaltis] titulo.js:', e)); P = G.pen; Object.assign(P, { linha: [[], []], defesas: [0, 0], ultimo: null, quadro: null, res: null, tarja: true, acabou: false, feitos: [] });
    montarTela(); document.body.classList.add('pnDisputa'); ligar(); const eu = ficha, vivo = () => ficha === eu && G.pen === P && P.dirigida;
    if (!G.penInfo && souGk()) G.penInfo = { gk: true, ordem: 0, recusou: false, bateu: false, fez: false, decidiu: false, auto: !comHistoria() };
    if (!G.penInfo && !G.espectador && user && !user.out) G.penInfo = { ordem: clamp((PARTIDA.usuario.ordemPenalti || 1), 1, 11), recusou: false, bateu: false, fez: false, decidiu: false, auto: true };
    P.juiz = { x: GX() - BOX.depth * ESC - 0.5, z: Math.min(8, HALF_W - 2), angle: -0.9 }; aplicarLado(P.vez === 0 ? 1 : -1); modoCena(); arrumarLinha([]); arrumarGoleiros(P.vez); porBola(); painel();
    try {
      // a abertura: a linha dos dois times abraçados, e quem começa
      showBanner(t(TX.comeca, PARTIDA.timesObj[P.vez].sigla || nomeDoTime(P.vez)), P.vez, 2.6); crowd.cantar(PARTIDA.mandante | 0, 5);
      const meu = !G.espectador && user && !user.out ? user : P.linha[0][0]; const zs = meu ? meu.z : 2;
      camera_((T) => ({ px: 6.4 - T * 0.25, py: 1.7, pz: zs - 3.2 + T * 0.55, tx: 0, ty: 1.02, tz: zs + 0.6 + T * 0.35 })); await espera(2.6);
      while (vivo()) {
        await cobranca(vivo); if (!vivo()) return;
        if (penaltisDecididos()) break; P.vez = 1 - P.vez;
      }
      P.acabou = true; painel(); await espera(0.5, null, true); if (!vivo()) return;
      const I = G.penInfo; if (I) { const g = P.cob.map((c) => c.filter(Boolean).length); I.venceu = g[0] > g[1]; I.placar = g; I.defesasNosso = P.defesas[0]; I.defesasDeles = P.defesas[1]; }
      const fim = P; C = null; P = null; elP.hidden = false; leg(''); esperas = []; movs = []; ficha++; G.pen = fim; encerrarPenaltis();
    } catch (e) { if (!vivo()) return; console.error('[Pênaltis]', e); disputaQuebrou(); }
  }
  function porBola() { Object.assign(ball, { x: SX(), y: CONFIG.BALL_R, z: 0, vx: 0, vy: 0, vz: 0, spinSide: 0, spinVert: 0, hidden: false, isShot: false, penalti: false, lastKicker: null, saiuPorFora: false }); }

  async function cobranca(vivo) {
    const k = P.vez, fila = P.ordem[k], c = fila[P.idx[k] % fila.length]; P.idx[k]++; const s = situacao(k), gk = goleiro(1 - k), minha = c === user && !G.espectador, nivel = Math.max(s.nivel, minha ? 1 : 0);
    P.cobrador = c; P.chutou = false; P.fase = 'cobrando'; P.res = null; P.tipo = null; P.quadro = null;   // (quem pulou as reações já cai na próxima batida)
    aplicarLado(k === 0 ? 1 : -1); modoCena(); arrumarLinha([c]); arrumarGoleiros(k); porBola(); painel();
    const lance = s.morte ? t(TX.alternada) : t(TX.nesima, s.n), quem = minha ? t(TX.sua) : nome(c); leg(quem + ' · ' + lance, s.txt === lance ? '' : s.txt, s.quente);
    // ---- 1) A CHEGADA
    parar(c); limparParaCena(c); const comum = nivel === 0 && Math.random() < 0.72, L = P.linha[k], sz = k === 0 ? 1 : -1;
    if (!comum) {
      const z0 = sz * 1.5; c.x = 0.9; c.z = z0 - sz * 0.2; c.angle = 0; ball.hidden = true;
      if (L[0]) pose(L[0], 'pnApl'); soltarBracos(L); ir(c, 9, z0 * 0.4, { v: nivel === 2 ? 1.45 : 1.8 });
      const zc = sz * -1.9; camera_((T) => ({ px: c.x + 3.3 - T * 0.12, py: 1.5, pz: c.z + zc * (1 - T * 0.08), tx: c.x - 0.1, ty: 1.08, tz: c.z + sz * 0.15 })); await espera(nivel === 2 ? 3.0 : 2.3); if (!vivo()) return;
      if (nivel === 2 || (gk && P.defesas[1 - k] > 0) || Math.random() < 0.4) {                                            // o goleiro na linha
        const ps = pick(['pnAsas', 'pnLuvas', 'pnCanto', 'pnTrave', 'pnDedo']); if (gk) { pose(gk, ps, { v: Math.random() < 0.5 }); const ld = Math.random() < 0.5 ? 1 : -1; camera_((T) => ({ px: gk.x - 3.5 + T * 0.35, py: 1.15, pz: ld * (1.5 - T * 0.12), tx: gk.x, ty: 1.2, tz: 0 })); await espera(nivel === 2 ? 2.2 : 1.6); if (!vivo()) return; }
      }
    }
    // chega na marca com a bola nas mãos, põe no chão e recua
    ball.hidden = false; parar(c); c.fim = null; c.x = SX() - (comum ? 2.1 : 3.0); c.z = 0.2; c.angle = 0; porBolaNaMao(c); if (gk) pose(gk, 'pnBase', { t0: 0 });
    const lado = Math.random() < 0.5 ? 1 : -1; camera_((T) => ({ px: SX() + 2.7 - T * 0.12, py: 0.85 + T * 0.05, pz: lado * (2.0 - T * 0.1), tx: SX() - 0.8, ty: 0.85, tz: 0 }));
    await Promise.race([ir(c, SX() - 0.62, 0, { v: 2.1, bola: true }), espera(1.9)]); if (!vivo()) return;
    parar(c); c.carry = false; c.x = SX() - 1.08; c.z = 0; c.angle = 0; porBola(); pose(c, 'pnColoca'); await espera(comum ? 0.35 : 0.65); if (!vivo()) return;
    if (nivel === 2 && !minha) { pose(c, 'pnResp'); camera_((T) => ({ px: c.x + 1.95 - T * 0.1, py: 1.5, pz: lado * -0.7, tx: c.x, ty: 1.34, tz: 0 })); await espera(1.7); if (!vivo()) return; }
    await bater(c, gk, k, s, nivel, minha, vivo); if (!vivo()) return;
    await reacoes(c, gk, k, s, nivel, minha, vivo);
  }

  // ---- 2) A BATIDA: a escolha (a sua), a corrida em dois ângulos, a bola em câmera lenta em outro e o resultado
  async function bater(c, gk, k, s, nivel, minha, vivo) {
    parar(c); c.fim = null; c.carry = false; pulou = false; P.rapido = false; const lenta = (v) => { G.timeScale = G.targetScale = P.rapido ? 1 : v; }; const spot = { x: SX(), z: 0 }; porBola();
    for (const p of players) if (!p.out && p !== c && p !== gk) p.scripted = true;
    if (gk) { gk.fim = null; gk.scripted = false; gk.x = GX() - 0.55; gk.z = 0; gk.angle = PI; gk.vx = gk.vz = 0; }
    G.forcaCobrador = c; G.fimModo = null; startRestart('penalti', k, spot, 'disputa'); G.forcaCobrador = null;
    const S = G.sp; if (!S) throw new Error('sem bola parada'); c.x = S.stand.x; c.z = S.stand.z; c.angle = 0; startSetPieceWait(); $('toast').className = ''; Som.apito(0.35);
    for (const p of players) if (!p.out && p !== c && p !== gk) p.scripted = true;
    const K = gk && gk === user && souGk() && window.Goleiro && !minha ? window.Goleiro : null;   // (8.14.0) quem defende é você: a câmera, o tempo e os botões são os do goleiro.js
    const at = 3.3, ld = 1.25; let solto = false; if (minha && c.role === 'GK') c.comPe = true;
    if (minha) {
      c.bolaFixa = { x: spot.x, z: 0, atras: at, lado: ld }; P.tarja = false; c.x = spot.x - at; c.z = -ld; camera_(null); snapCamera(); setLetterbox(false); $('skipBtn').hidden = true; leg('');   /* (9.5.0) ele já no lugar da corrida e a câmera junto: por um instante as costas dele tapavam o gol */
      for (;;) {                                                             // você mira, dá a força e o efeito, como sempre
        await espera(1e9, () => !!G.corrida || (G.state === 'play' && !G.kick && G.possession === c) || !!P.res || G.pen !== P, true); if (!vivo()) return;
        if (G.corrida || P.res) break; c.bolaFixa = { x: spot.x, z: 0, atras: at, lado: ld }; c.x = spot.x - at; c.z = -ld; c.setPiece = 'penalti'; startKick('shot'); await espera(0.1, null, true);   // cancelou (a finta): volta para a mira
      }
      P.tarja = true; setLetterbox(true);
    } else { c.scripted = true; c.bolaFixa = { x: spot.x, z: 0 }; c.x = spot.x - at; c.z = -ld * (0.7 + Math.random() * 0.5); c.angle = Math.atan2(-c.z, at); c.vx = c.vz = 0; }
    // a corrida: ângulo 1 de frente, baixo; ângulo 2 de lado, no pé e na bola
    const forte = nivel > 0, l2 = Math.random() < 0.5 ? 1 : -1, frente = (T) => ({ px: spot.x + 3.4, py: 1.05, pz: l2 * 1.5, tx: lerp(c.x, spot.x, 0.25), ty: 1.0, tz: c.z * 0.7 }), pe = () => ({ px: spot.x - 0.15, py: 0.42, pz: 2.9, tx: spot.x - 0.35 + (c.x - spot.x) * 0.2, ty: 0.5, tz: 0 });
    const tras = (T) => ({ px: spot.x - 7.2 + T * 0.4, py: 2.1, pz: 1.4, tx: GX(), ty: 1.1, tz: 0 }); const cam1 = forte ? frente : pick([frente, tras]);
    if (K) { P.tarja = false; setLetterbox(false); $('skipBtn').hidden = true; leg(''); K.penPrepara(c); camera_(() => K.camera() || { px: GX() + 5, py: 3.5, pz: 0, tx: GX() - 6, ty: 0.8, tz: 0 }); C.cut = true; await espera(0.7); if (!vivo()) return; K.mostrarDica(); await espera(nivel === 2 ? 2.0 : 1.6); if (!vivo()) return; }
    else camera_(cam1); if (K) { /* já esperou */ } else if (!minha && forte) await espera(0.8); else if (!minha) await espera(0.45); if (!vivo()) return;
    if (!K) lenta(forte ? 0.42 : 0.72); let corte = false; const inicio = C.T;
    const dist = () => Math.hypot(c.x - spot.x, c.z - spot.z);
    if (!minha) {
      let v = 1.3; const vMax = 5.2 + Math.random() * 0.9, para = Math.random() < (forte ? 0.22 : 0.1), alvo = { x: spot.x - 0.55, z: -0.12 }; let parou = 0, balanco = false;
      const m = mover((dt) => {
        const dx = alvo.x - c.x, dz = alvo.z - c.z, d = Math.hypot(dx, dz); if (para && d < 1.25 && parou < 0.32) { parou += dt; v = Math.max(1.0, v - dt * 14); } else v = Math.min(vMax, v + dt * 9);   // a paradinha
        const st = Math.min(d, v * dt); if (d > 0.001) { c.x += dx / d * st; c.z += dz / d * st; } c.vx = d > 0 ? dx / d * v : 0; c.vz = d > 0 ? dz / d * v : 0; c.anim += v * 2.6 * dt; c.angle = turnToward(c.angle, d > 0.5 ? Math.atan2(dz, dx) : 0, 10 * dt);
        if (!balanco && (d - st) / Math.max(1, v) < 0.19) { balanco = true; c.kickT = 0.35; }
        if (d - st < 0.05) { const kt = c.kickT; c.bolaFixa = null; if (K) K.penChuta(c); else chuteIA(c, s, nivel); if (kt > 0) c.kickT = kt; solto = true; return false; } return true;
      }, true); void m;
    }
    await espera(6, () => { if (!K && !corte && forte && dist() < 2.15) { corte = true; lenta(0.3); camera_(pe); } return solto || P.chutou || (ball.lastKicker === c && Math.hypot(ball.vx, ball.vz) > 3 && !G.possession) || !!P.res; }, true); if (!vivo()) return;
    P.chutou = true; if (minha && G.penInfo) G.penInfo.bateu = true; c.scripted = true; c.bolaFixa = null;
    // quem bateu termina o passo e para (não corre atrás da bola)
    let vv = 3.2; mover((dt) => { if (P.res && C.T - P.res.T > 0.9) return false; vv = Math.max(0, vv - dt * 5.5); c.x += cos(c.angle) * vv * dt; c.z += sin(c.angle) * vv * dt; c.vx = cos(c.angle) * vv; c.vz = sin(c.angle) * vv; c.anim += vv * 2.6 * dt; return true; }, true);
    // a bola em câmera lenta, em outro ângulo
    if (!K) { lenta(nivel === 2 || minha ? 0.17 : forte ? 0.24 : 0.42); vooDaBola(nivel, minha); } const t0 = G.time; let tocou = false, vxA = ball.vx;
    P.quadro = () => {
      if (P.res) return; const dG = ball.lastKicker === gk || G.possession === gk; if (dG) tocou = true; if (!dG && vxA > 6 && ball.vx < 1) P.poste = true; vxA = ball.vx;
      const volta = ball.vx < -0.6 && G.time - t0 > 0.12, morreu = Math.hypot(ball.vx, ball.vz) < 0.8 && G.time - t0 > 0.3;
      if ((G.possession && G.possession.role === 'GK') || (volta && ball.x < GX() - 0.6) || morreu || G.time - t0 > 3) registrarCobranca(false);
    };
    await espera(14, () => !!P.res, true); if (!vivo()) return; if (!P.res) registrarCobranca(false);
    if (K) { P.tarja = true; if (K.emDefesa()) K.limpar(); G.rampa = null; }
    P.quadro = null; P.res.T = C.T; const gol = P.res.gol, tipo = gol ? 'gol' : tocou ? 'defesa' : P.poste ? 'trave' : 'fora'; P.poste = false; P.tipo = tipo; P.ultimo = { gol, nome: nome(c), time: k, tipo }; P.feitos.push({ p: c, time: k, gol, tipo }); if (tipo === 'defesa') P.defesas[1 - k]++;
    if (minha && G.penInfo) { G.penInfo.fez = gol; G.penInfo.tipo = tipo; G.penInfo.n = s.n; G.penInfo.decidiu = gol ? s.vence : s.perde; }
    painel(); const bom = gol === (k === 0); showBanner(t({ gol: TX.rGol, defesa: TX.rDef, trave: TX.rTrave, fora: TX.rFora }[tipo]), bom ? 0 : 1, 1.15, true); if (tipo === 'trave') Torcida.fora(k); if (gk) gk.olhaT = 0.6;
    reagirLinha(k, gol ? 1 : -1); reagirLinha(1 - k, gol ? -1 : 1);
    await espera(P.rapido ? 0.7 : forte ? 0.85 : 0.45, null, P.rapido || !!s.vence || !!s.perde); if (!vivo()) return; G.rampa = null; G.targetScale = 1; await espera(forte ? 0.55 : 0.35); void inicio;
  }
  // as câmeras do voo: cada cobrança usa uma combinação (as comuns, uma só)
  function vooDaBola(nivel, minha) {
    const sx = SX(), gx = GX(), l = Math.random() < 0.5 ? 1 : -1, zF = clamp((ball.vz / Math.max(1, ball.vx)) * PEN_SPOT, -GOAL_HALF - 0.8, GOAL_HALF + 0.8), zs = Math.sign(zF) || l, G1 = goleiro(1 - P.vez), sg = G1 ? Math.sign(Math.abs(G1.diveVZ || 0) > 0.3 && G1.diveT > 0 ? G1.diveVZ : (G1.penZona && G1.penZona.lado) || 0) : 0, zt = sg ? -sg : zs;   // zt: o lado oposto ao mergulho (o goleiro caindo em cima da lente tapava a bola)
    const atras = () => ({ px: ball.x - 2.9 - 1.4 * clamp(1 - (ball.x - sx) / 4.5, 0, 1), py: ball.y + 0.75, pz: ball.z * 0.75 + l * (0.9 + 2.4 * clamp(1 - (ball.x - sx) / 4.5, 0, 1)), tx: ball.x + 5, ty: ball.y * 0.8 + 0.25, tz: ball.z * 1.05 }), lado = () => ({ px: Math.min(ball.x + 2.0, gx - 1.3), py: 1.05, pz: l * Math.max(4.6, G1 ? G1.z * l + 2.8 : 0), tx: Math.min(ball.x + 1.1, gx - 0.8), ty: Math.max(0.75, ball.y), tz: ball.z * 0.8 }),
      rede = () => ({ px: gx + 1.55, py: 1.55, pz: zs * -(GOAL_HALF - 1.0), tx: Math.min(ball.x, gx - 0.4), ty: Math.max(0.8, ball.y * 0.8 + 0.2), tz: ball.z * 0.8 }), trave = () => ({ px: gx - 1.0, py: 1.95, pz: zt * (GOAL_HALF + 2.9), tx: ball.x, ty: Math.max(0.6, ball.y), tz: ball.z });
    const F = nivel === 2 || minha ? pick([[atras, trave], [atras, rede], [lado, rede], [rede, trave]]) : nivel === 1 ? pick([[atras, trave], [lado], [rede], [lado, trave]]) : [pick([atras, lado, trave])];
    const passa = sx + PEN_SPOT * 0.46, gk = goleiro(1 - P.vez); P.trocouCam = false; let ant = null, qual = 0;
    camera_((T, rdt) => {                                                  // (o alvo não foge com a bola que espirrou: fica no gol, com o goleiro no quadro)
      if (F.length > 1 && ball.x > passa) P.trocouCam = true; const i = P.trocouCam ? 1 : 0, c = F[i](T); if (P.res) { if (gk && P.tipo === 'defesa') { c.tx = lerp(c.tx, gk.x, 0.6); c.tz = lerp(c.tz, gk.z, 0.6); c.ty = 0.8; } if (F[i] === atras && ant) { c.px = ant.px; c.py = ant.py; c.pz = ant.pz; } }
      c.tx = clamp(c.tx, gx - 9, gx + 2); c.tz = clamp(c.tz, -GOAL_HALF - 1.6, GOAL_HALF + 1.6); if (ant && i === qual) { const k = 1 - Math.exp(-(rdt || 0) * (P.res ? 3.5 : 14)); c.tx = lerp(ant.tx, c.tx, k); c.ty = lerp(ant.ty, c.ty, k); c.tz = lerp(ant.tz, c.tz, k); } qual = i; ant = c; return c;
    });
  }
  // como a IA bate: escolhe o jeito (rasteiro no canto, no alto, meia altura, forte no meio, cavadinha) e às vezes erra (mais com pressão)
  function chuteIA(c, s, nivel) {
    const gx = GX(), hab = clamp(fh(c, 'chute'), 0.6, 1.3), ruim = Math.random() < clamp(0.055 + nivel * 0.035 + (1 - hab) * 0.1, 0.02, 0.2), r = Math.random(), ld = Math.random() < 0.5 ? -1 : 1, H = CONFIG.GOAL_H; let tz, ty, sp, cav = false;
    if (r < 0.36) { tz = ld * rand(GOAL_HALF - 1.2, GOAL_HALF - 0.4); ty = rand(0.2, 0.5); sp = rand(22, 26); } else if (r < 0.6) { tz = ld * rand(GOAL_HALF - 1.3, GOAL_HALF - 0.5); ty = rand(H * 0.6, H * 0.84); sp = rand(20.5, 24); } else if (r < 0.86) { tz = ld * rand(GOAL_HALF - 1.4, GOAL_HALF - 0.5); ty = rand(0.7, 1.35); sp = rand(21, 26); } else if (r < 0.95 || nivel === 2) { tz = rand(-0.5, 0.5); ty = rand(1.1, 1.8); sp = rand(24, 28); } else { tz = rand(-0.4, 0.4); ty = rand(1.1, 1.7); sp = 11; cav = true; }
    if (ruim && !cav) { const q = Math.random(); if (q < 0.45) ty = H + rand(0.25, 1.1); else if (q < 0.8) tz = ld * (GOAL_HALF + rand(0.3, 1.0)); else { tz = ld * (GOAL_HALF - 0.02); ty = rand(0.4, 1.6); } }
    const dx = gx - ball.x, dz = tz - ball.z, D = Math.hypot(dx, dz) || 1, T0 = D / sp, vy = (ty - ball.y + 0.5 * CONFIG.GRAVITY * T0 * T0) / T0; c.angle = Math.atan2(dz, dx); kickBall(c, dx / D * sp, vy, dz / D * sp); ball.isShot = true; ball.cavadinha = cav; ball.distChute = 0;
  }

  // ---- 3) AS REAÇÕES
  async function reacoes(c, gk, k, s, nivel, minha, vivo) {
    const tipo = P.tipo, gol = tipo === 'gol', acabou = penaltisDecididos(); if (acabou) return;                          // decidiu: a festa vem logo depois
    pulou = !!P.rapido; leg(''); modoCena(); G.targetScale = 1; const paraCa = Math.atan2(-c.z, -c.x) + rand(-0.35, 0.35);
    // o goleiro levanta sozinho do mergulho (o motor cuida); a bola fica onde parou
    const paredao = tipo === 'defesa' && P.defesas[1 - k] >= 3;
    if (gol) { celebra(c, pick(CELEB_PEN), paraCa); if (gk && !(gk.fall > 0) && !(gk.diveT > 0) && !gk.levanta) pose(gk, pick(['pnBaixa', 'pnResp'])); } else { limparParaCena(c); c.angle = tipo === 'defesa' || Math.random() < 0.5 ? c.angle : PI; pose(c, pick(['ajoelhado', 'pnMaos', 'pnRosto', 'pnMaos'])); }
    const noCobrador = async (d) => { camera_(foco(c, { dist: gol ? 3.9 : 3.1, alt: gol ? 1.6 : c.fim && c.fim.pose === 'ajoelhado' ? 1.25 : 1.5, ty: c.fim && c.fim.pose === 'ajoelhado' ? 0.75 : 1.08, lado: Math.random() < 0.5 ? 0.45 : -0.45 })); await espera(d); };
    const noGoleiro = async (d) => { if (!gk) return; await espera(1.3, () => !(gk.fall > 0) && !(gk.diveT > 0) && !gk.levanta && !gk.falling); if (!vivo()) return; ball.x = Math.min(ball.x, GX() - 1.4); if (c.x > GX() - 14) { c.x = SX() - 6; c.z = gk.z > 0 ? -5 : 5; }   // (o cobrador sai da frente da lente: na quadra a marca é perto do gol)
      const a = Math.atan2(-gk.z * 0.4, -1); if (Math.random() < 0.55) celebra(gk, pick(CELEB_GK), a); else { gk.angle = a; pose(gk, pick(['pnGrita', 'pnPunho', 'pnDedo'])); } camera_(foco(gk, { pref: a, dist: 3.4, alt: 1.45, lado: 0.4 })); await espera(d); };
    const naLinha = async (time, d) => { const L = P.linha[time]; if (!L.length) return; const m = L.includes(user) && !G.espectador ? user : L[Math.min(2, L.length - 1)], l = Math.random() < 0.5 ? 1 : -1; camera_((T) => ({ px: 4.9 - T * 0.2, py: 1.55, pz: m.z + l * (1.6 - T * 0.2), tx: 0, ty: 1.05, tz: m.z + l * 0.2 })); await espera(d); };
    if (paredao) { await cenaParedao(gk, 1 - k, vivo); return; }
    if (tipo === 'defesa') { if (nivel > 0 || Math.random() < 0.35) await noCobrador(1.7); if (!vivo()) return; await noGoleiro(nivel > 0 ? 2.1 : 1.7); if (!vivo()) return; if (nivel > 0) await naLinha(1 - k, 1.6); return; }
    await noCobrador(gol ? 1.9 : 2.0); if (!vivo()) return; if (nivel > 0 || Math.random() < 0.3) await naLinha(gol || Math.random() < 0.5 ? k : 1 - k, 1.6);
  }
  // a terceira defesa (ou mais): ele de braços abertos, a câmera em volta, a linha do time dele apontando para ele e a torcida
  async function cenaParedao(gk, time, vivo) {
    const n = P.defesas[time]; Epico.mostrar(t(TX.paredao), t(TX.paredaoSub, gk.name, n), n > 3 ? 3 : 2); await espera(1.4, () => !(gk.fall > 0) && !(gk.diveT > 0) && !gk.levanta && !gk.falling); if (!vivo()) return;
    parar(gk); limparParaCena(gk); gk.angle = PI; pose(gk, 'pnGrita'); ball.x = GX() - 1.2; ball.z = gk.z > 0 ? -2.6 : 2.6; ball.y = CONFIG.BALL_R; ball.vx = ball.vy = ball.vz = 0; crowd.comemorar(time); crowd.cantar(time, 6); Torcida.gol(time, true); let a = -0.9;
    camera_((T, rdt) => { a += (rdt || 0) * 0.55; return { px: gk.x - cos(a) * 3.3, py: 0.95 + T * 0.12, pz: gk.z + sin(a) * 3.3, tx: gk.x, ty: 1.18, tz: gk.z }; }); await espera(4.0); if (!vivo()) return;
    const L = P.linha[time]; L.forEach((p, i) => pose(p, i % 3 === 1 ? 'pnDedo' : 'pnPula', { t0: C.T - i * 0.13 })); const m = L[Math.min(2, L.length - 1)]; if (m) { camera_((T) => ({ px: 5.4 - T * 0.3, py: 1.5, pz: m.z + 1.4, tx: 0, ty: 1.1, tz: m.z })); await espera(1.9); if (!vivo()) return; }
    pose(gk, 'pnDedo'); camera_((T) => ({ px: gk.x - 2.3, py: 1.5, pz: gk.z + 0.8, tx: gk.x, ty: 1.3, tz: gk.z })); await espera(1.5);
  }

  // ================================================================== O FINAL: quem ganhou, quem perdeu, e VOCÊ (feliz ou triste)
  // 1) o herói (quem fez a última ou o goleiro que pegou) · 2) o time saindo da linha correndo · 3) o abraço em volta dele, ou o goleiro
  // jogado para o alto (3 defesas ou mais) · 4) quem errou, com um companheiro do lado · 5) você · 6) o plano do fim (feliz ou triste)
  function festa(venc, ultimo) {
    const n = ultimo.defesas[venc], np = ultimo.defesas[1 - venc], vivoP = (p) => !p.out && !p.red, gkV = goleiro(venc), gkP = goleiro(1 - venc), uc = ultimo.cobrador && vivoP(ultimo.cobrador) ? ultimo.cobrador : null;
    const especial = n >= 3 && !!gkV, H = especial ? gkV : ultimo.time === venc && ultimo.gol && uc ? uc : gkV || TEAMS[venc].find(vivoP), errou = ultimo.time !== venc && !ultimo.gol ? uc : null; if (!H) throw new Error('sem herói');
    montarTela(); ligar(); const eu = ficha; modoCena(); G.fimRef = { x: 4, z: HALF_W - 2.5, angle: -PI / 2 };   // (o juiz perto da área ficava na frente da câmera da festa)
    const W = TEAMS[venc].filter((p) => vivoP(p) && p !== H), Lz = TEAMS[1 - venc].filter(vivoP), eGol = H === gkV, meu = user && vivoP(user) && !G.espectador ? user : null, ganhei = !!meu && meu.team === venc;
    crowd.comemorar(venc); Torcida.gol(venc); Torcida.festa(venc); if (PARTIDA.fogos && ESTADIO_A && venc === PARTIDA.mandante && window.EstadiosA && window.EstadiosA.fogos) try { window.EstadiosA.fogos({ dur: 10, ritmo: 2.4 }); } catch (e) { /* sem fogos */ }
    showBanner(Tf('{0} VENCE NOS PÊNALTIS', PARTIDA.timesObj[venc].sigla), venc, 2.6);
    for (const p of players) if (!p.out) { parar(p); p.scripted = true; if (p !== H && !(p.fall > 0) && !(p.diveT > 0) && !p.levanta) limparParaCena(p); }
    const noMeio = Lz.filter((p) => p !== errou && p !== gkP); noMeio.forEach((p, i) => { p.x = -1.5 + (i % 3) * 1.1; p.z = (venc === 0 ? -1 : 1) * (2 + i * 1.5); p.angle = (i % 4) * 0.5 - 0.6; p.fim = null; const q = i % 5; if (q === 1 || q === 3) { p.lamento = q === 1 ? 'sentado' : 'deitado'; p.lamentoAtraso = 0.1 + i * 0.12; } else pose(p, ['pnMaos', '', 'pnRosto', '', 'pnBaixa'][q], { t0: 0 }); });
    for (const k of tecnicos) k.cena = { x: k.mesh.raiz.position.x, z: k.z, ang: Math.atan2(-k.z, -k.mesh.raiz.position.x), acao: k.team === venc ? 'comemora' : 'cabeca' };
    if (errou) { errou.x = SX() - 0.6; errou.z = 0; errou.angle = 0; pose(errou, 'ajoelhado'); }
    if (gkP && gkP !== uc) { if (np >= 3 && !eGol) { /* o goleiro que pegou 3 e perdeu: a cena dele vem adiante */ } if (!(gkP.fall > 0) && !(gkP.diveT > 0) && !gkP.levanta) pose(gkP, pick(['ajoelhado', 'pnBaixa'])); }
    const cenas = async () => {
      const vivo = () => ficha === eu && G.state === 'fim' && !!C && G.penCine === C;
      const nova = TI ? await comemoraNova(venc, ultimo, H, W, vivo).catch((e) => { console.error('[Pênaltis] comemoração:', e); soltaVS(); return null; }) : null; if (!vivo()) { soltaVS(); return; }   // (8.4.0) o que aconteceu decide a comemoração
      const c = { x: SX() - 4, z: 0 };
      if (!nova) {
      // 1) o herói
      const h1 = Math.random() < 0.5 ? 1 : -1; camera_((T) => ({ px: (eGol ? clamp(H.x, GX() - 9, GX() - 2.4) : H.x) - 3.7 + T * 0.3, py: 1.15 + T * 0.08, pz: H.z + h1 * 1.5, tx: H.x, ty: 1.1, tz: H.z })); await espera(1.6, () => !(H.fall > 0) && !(H.diveT > 0) && !H.levanta && !H.falling, true); if (!vivo()) return; limparParaCena(H); if (eGol) H.x = clamp(H.x, GX() - 9, GX() - 2.4); H.z = clamp(H.z, -3, 3); H.angle = PI; if (eGol) { ball.x = GX() - 1.2; ball.z = H.z > 0 ? -2.4 : 2.4; ball.y = CONFIG.BALL_R; ball.vx = ball.vz = ball.vy = 0; }
      if (errou && Math.hypot(H.x - errou.x, H.z - errou.z) < 3) errou.x -= 2; if (especial || Math.random() < 0.5) pose(H, 'pnGrita'); else celebra(H, pick(eGol ? CELEB_GK : CELEB_PEN), PI);
      camT = 0; await espera(2.1); if (!vivo()) return;
      // 2) o time sai da linha correndo para ele (a câmera na frente, baixa, recuando)
      const alvo = { x: H.x, z: H.z }; W.forEach((p, i) => { parar(p); p.fim = null; p.x = 3 - (i % 3) * 1.4 + (p.id % 3) * 0.5; p.z = (i - (W.length - 1) / 2) * 1.35; p.angle = 0; p._v = 5.4 + (p.id % 4) * 0.45; ir(p, SX() - 6, p.z * 0.45, { v: p._v }); });
      const frente = () => { let m = -99; for (const p of W) if (p.x > m) m = p.x; return m; }; if (W.length) { const z0 = meu && W.includes(meu) ? meu.z * 0.7 : 0; camera_(() => ({ px: frente() + 4.6, py: 1.15, pz: z0 + 1.1, tx: frente() - 2, ty: 1.05, tz: z0 * 0.8 })); await espera(2.3); if (!vivo()) return; }
      movs = []; for (const p of W) { p._mv = null; p.vx = p.vz = 0; }
      c.x = Math.min(alvo.x - 2.5, SX() - 4);
      if (especial) await jogarParaOAlto(H, W, c, n, vivo); else await abraco(H, W, c, vivo); if (!vivo()) return;
      }
      // 4) quem errou (ou o goleiro que pegou 3 e perdeu mesmo assim), e o companheiro que chega
      const triste = np >= 3 && gkP ? gkP : errou || (meu && !ganhei ? null : gkP || Lz[0]);
      if (triste) {
        const ps = triste === gkP && np >= 3 ? 'ajoelhado' : pick(['ajoelhado', 'pnRosto', 'ajoelhado']); triste.lamento = null; parar(triste); limparParaCena(triste); triste.x = Math.min(GX() - 1.6, SX() + (triste === gkP ? 5 : 4)); triste.z = triste === gkP ? 0.4 : 0; if (Math.hypot(triste.x - c.x, triste.z - c.z) < 4.5) triste.x = Math.min(GX() - 1.5, c.x + 5); triste.angle = PI * 0.9; pose(triste, ps);
        const am = np >= 3 && triste === gkP && meu && !ganhei && meu !== triste ? meu : Lz.find((p) => p !== triste && p !== meu && p.role !== 'GK'), baixo = ps === 'ajoelhado'; if (am) { am.lamento = null; limparParaCena(am); am.x = triste.x - 0.2; am.z = triste.z + 3.2; ir(am, triste.x - 0.12, triste.z + 0.92, { v: 1.9, para: -PI / 2 }).then(() => { if (vivo()) pose(am, 'consola'); }); }
        camera_((T) => ({ px: triste.x - 3.6 + T * 0.12, py: 1.35, pz: triste.z + 0.5, tx: triste.x, ty: baixo ? 0.85 : 1.05, tz: triste.z + 0.3 })); await espera(3.0); if (!vivo()) return;
      }
      // 5) você
      if (meu && meu !== H) {
        const x = c.x - 9, z = -3.5; parar(meu); limparParaCena(meu); meu.x = x; meu.z = z; meu.angle = PI;
        if (ganhei && TI) await voceNova(meu, W, vivo); else if (ganhei) {                                                       // pulando abraçado com um companheiro, a festa atrás
          const am = W.find((p) => p !== meu && p.role !== 'GK'); if (am) { parar(am); limparParaCena(am); am.x = x; am.z = z + 0.95; am.angle = PI; pose(am, 'pnPula', { t0: C.T }); } pose(meu, pick(['pnPula', 'pnGrita', 'pnPunho']), { t0: C.T });
          camera_((T) => ({ px: x - 3.5 + T * 0.25, py: 1.3 + T * 0.05, pz: z - 0.5, tx: x, ty: 1.12, tz: z + 0.35 })); await espera(2.8);
        } else {                                                            // sozinho, a festa dos outros desfocada lá atrás
          const ps = meu === errou ? 'pnRosto' : pick(['pnMaos', 'pnRosto', 'ajoelhado', 'pnBaixa']); pose(meu, ps, { t0: C.T }); camera_((T) => ({ px: x - 3.7 + T * 0.3, py: ps === 'ajoelhado' ? 1.1 : 1.4, pz: z - 1.0, tx: x, ty: ps === 'ajoelhado' ? 0.8 : 1.05, tz: z + 0.2 })); await espera(3.2);
        }
        if (!vivo()) return;
      }
      // 6) o fim: o time campeão de frente, na linha, de braços para cima (ou, se você perdeu, os seus caídos na frente e a festa deles lá no fundo)
      showBanner(PARTIDA.timesObj[0].sigla + '  ' + G.penaltisPlacar[0] + ' x ' + G.penaltisPlacar[1] + '  ' + PARTIDA.timesObj[1].sigla, venc, 2.8, true);
      if (TI && (!meu || ganhei) && await finalNovo(venc, H, W, vivo).catch((e) => { console.error('[Pênaltis] final novo:', e); soltaVS(); return null; })) { /* a última cena é com a torcida */ } else if (!meu || ganhei) {
        const T_ = [H].concat(W), m = T_.length; movs = []; T_.sort((a, b) => a.id - b.id); T_.splice(T_.indexOf(H), 1); T_.splice(Math.floor(m / 2), 0, H); T_.forEach((p, i) => { parar(p); limparParaCena(p); p.x = c.x + (i - (m - 1) / 2) * 0.98; p.z = p === H ? 0.5 : (i % 2) * 0.35; p.angle = PI / 2; pose(p, p === H ? 'pnGrita' : i % 3 === 1 ? 'pnPunho' : 'pnPula', { t0: C.T - i * 0.13 }); });
        camera_((T) => ({ px: c.x - 1.4 + T * 0.45, py: 1.45 + T * 0.25, pz: 6.8 + T * 0.45, tx: c.x, ty: 1.1, tz: 0 })); await espera(3.0);
      } else {
        const Q = Lz.filter((p) => p !== meu).slice(0, 4); meu.x = c.x - 13; meu.z = 0.4; meu.angle = 0.1; pose(meu, 'pnMaos', { t0: C.T }); Q.forEach((p, i) => { parar(p); limparParaCena(p); p.x = c.x - 12.4 - (i % 2) * 1.2; p.z = [-1.6, 2.3, -3.5, 4.3][i]; p.angle = [0.5, -0.4, 0.9, -0.8][i]; p.fim = null; if (i % 2) pose(p, 'pnBaixa', { t0: 0 }); else { p.lamento = 'sentado'; p.lamentoAtraso = 0; } });
        camera_((T) => ({ px: c.x - 18.2 - T * 0.3, py: 2.1 + T * 0.15, pz: 1.2, tx: c.x - 8, ty: 1.0, tz: 0 })); await espera(3.4);
      }
    };
    cenas().catch((e) => console.error('[Pênaltis] final:', e)).then(() => { if (ficha !== eu) return; sairDaFesta(); });
  }
  function sairDaFesta() { for (const p of players) { parar(p); p.fim = null; p.lamento = null; p.lamentoK = 0; p.celeb = null; p.scripted = false; } for (const k of tecnicos) k.cena = null; G.penCine = null; C = null; esperas = []; movs = []; ficha++; painel(true); document.body.classList.remove('pnDisputa'); G.fimModo = 'posPen'; G.state = 'fim'; terminarCenaFinal(); }
  // ================================================================== (8.4.0, pedido do Herick) A COMEMORAÇÃO DO QUE ACONTECEU
  //   "As celebrações, quando a gente celebra com o goleiro nos pênaltis ou com o time nos pênaltis, ela ser mais adequada para as coisas que estão
  //   acontecendo." Quem decide a cena é a última cobrança: 'gol' o batedor corre para a torcida, escorrega de joelhos e o time cai por cima · 'defesa' o goleiro
  //   levanta, corre e termina nos ombros · 'trave' ele abraça e beija a trave · 'fora' ele cai de joelhos e aponta para o céu · 3 defesas ou mais: o time se
  //   curva e joga ele para o alto. Se alguém do time campeão errou a sua, o herói vai buscar essa pessoa. São os jogadores da partida, com as poses do
  //   vestiario.js e do titulo.js; no fim, cada um volta para o motor.
  let vsC = null;
  function afasta() { const L = players.filter((p) => !p.out && p.mesh); for (let n = 0; n < 6; n++) for (let i = 0; i < L.length; i++) for (let k = i + 1; k < L.length; k++) { const a = L[i], b = L[k]; let dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d >= 0.95) continue; if (d < 0.02) { dx = 1; dz = 0; d = 1; } const q = (0.95 - Math.min(d, Math.hypot(b.x - a.x, b.z - a.z))) / 2 + 0.01; a.x -= dx / d * q; a.z -= dz / d * q; b.x += dx / d * q; b.z += dz / d * q; } }   // (9.5.0) acabou a pilha ou os ombros: ninguém fica no mesmo lugar do outro nas cenas seguintes
  function soltaVS() { if (!vsC) return; const C0 = vsC; vsC = null; GANCHO_RENDER = null; G.torcidaCena = null; for (const a of C0.S.atores) if (a.p) { a.p.x = a.x; a.p.z = a.z; a.p.angle = a.ang; } afasta(); C0.S.fechar(); for (const p of players) if (!p.out && p.mesh) p.mesh.raiz.visible = true; for (const k of tecnicos) k.mesh.raiz.visible = true; }
  function kDe(venc, H, W) { const u = (PARTIDA.uniformes || [])[venc] || PARTIDA.timesObj[venc].uniforme, h = window.Multidao.hexDe, cores = [u.camisa, u.listra], cs = cores.map(h), b = (p) => ({ m: p.mesh, p, j: p.dados || {}, gk: p.role === 'GK' }), k = tecnicos.find((q) => q.team === venc); return { jogo: 1, s: venc === 0 ? -1 : 1, zc: 0, zb: HALF_W, peso: 2, cores, cs, papel: cs.concat([0xf4f4f0]), taca: { visible: false, parent: null }, emblema: u.emblema, voce: b(H), outros: W.map(b), gk: null, adv: [], tec: k && k.mesh, medalhas: [], o: {} }; }
  // roda uma cena no lugar da câmera e das poses do motor; o corte é seco (a anterior só é solta quando a próxima já está pronta)
  function rodaVS(C1, vivo) {
    const ant = vsC; if (ant) soltaVS(); C1.time = -1; for (const a of C1.S.atores) { const p = players.find((q) => q.mesh === a.m); if (p) { a.p = p; C1.time = p.team; parar(p); p.fim = null; p.lamento = null; } } vsC = C1; scene.add(C1.S.g); G.torcidaCena = 1; let T = 0, fim = false;
    return new Promise((ok) => { GANCHO_RENDER = (rdt) => { if (G.state !== 'paused') T += Math.min(0.05, rdt || 0); const tt = Math.min(T, C1.dur), ts = C1.tempo ? C1.tempo(tt) : tt; try { C1.S.quadro(ts); if (C1.quadro) C1.quadro(ts); C1.cam(tt); for (const p of players) if (!p.out && p.mesh && !C1.S.usados.has(p.mesh)) p.mesh.raiz.visible = p.team !== C1.time && Math.hypot(p.x - camera.position.x, p.z - camera.position.z) > 6.5; ball.mesh.visible = !C1.semBola; } catch (e) { if (!fim) { fim = true; console.error('[Pênaltis] cena:', e); ok(); } return; } if (!fim && (T >= C1.dur || pulou || !vivo())) { fim = true; ok(); } }; });
  }
  async function comemoraNova(venc, ultimo, H, W, vivo) {
    const campo = TI._t.campo, abre = TI._t.abre, tipo = ultimo.tipo || (P && P.ultimo && P.ultimo.tipo) || (ultimo.gol ? 'gol' : 'defesa'), n = ultimo.defesas[venc], gx = GX(), sx = SX(), K = kDe(venc, H, W); K.s = 1; const A0 = PI, A = (p) => ({ m: p.mesh }); const u = (p) => (p === user && !G.espectador && !!user);
    const rot = (S, L, x, z, r0, vel, t0, poses) => L.map((p, i) => { const a = ((i + 0.5) / L.length - 0.5) * PI * 1.42, R = 7 + (i * 5 % 4) * 1.2, r = r0 + (i % 2) * 0.55, q = S.at(A(p), Math.min(x + cos(a) * R * 0.5 - 5, x - 1.4), z + sin(a) * R, 0), c = q.anda(t0 + (i % 4) * 0.1, [[x + cos(a) * r, z + sin(a) * r]], vel + (i % 3) * 0.3, a + PI, poses[i % poses.length]); abre(q, t0 + 0.2, c - 0.35); q.chega = c; q.a0 = a; return q; });
    ball.x = gx - 0.9; ball.z = 2.6; ball.y = CONFIG.BALL_R; ball.vx = ball.vy = ball.vz = 0; let C1 = null, tx = '';
    if (n >= 3 && H.role === 'GK') {                                        // o goleiro da noite: a reverência e depois para o alto
      const S = campo(K), g = S.at(A(H), gx - 4.2, 0, A0), L = W.slice(0, 9); g.faz(-1, 'ajoelhaCeu'); g.faz(1.7, 'cintura', A0); g.faz(4.2, 'ceu', A0); L.forEach((p, i) => { const f = i % 5 - 2 + (i > 4 ? 0.5 : 0), l = i > 4 ? 1 : 0, a = S.at(A(p), gx - 13 - l * 1.4, f * 1.5, 0), c = a.anda(1.35 + (i % 3) * 0.08, [[gx - 7.0 - l * 1.25, f * 1.2]], 4.4, 0, 'reverencia'); a.faz(Math.max(c + 0.1, 2.0), 'reverencia', 0); a.faz(5.0 + (i % 3) * 0.1, 'vibra', 0); }); S.pronto(); tx = t(TX.cReis, nome(H), n);
      C1 = { S, dur: 6.0, cam: S.planos([[1.75, (k) => [gx - 7.4 + k * 0.4, 0.8, 1.7, gx - 4.2, 1.05, 0]], [6.0, (k) => [gx - 1.6 + k * 0.3, 2.1 + k * 0.5, 2.0 - k * 0.8, gx - 7, 0.75, -0.2]]]) }; leg(tx); await rodaVS(C1, vivo); if (!vivo()) return 1; pulou = false; const K2 = kDe(venc, H, W); K2.tec = null; K2.peso = 1; K2.zc = 0; leg(''); await rodaVS(TI._t.FESTA.alto(K2), vivo);
    } else if (tipo === 'gol' && H.role !== 'GK') {                          // quem bateu corre para o lado da torcida e o time cai por cima
      const S = campo(K), l = H.z >= 0 ? 1 : -1, zf = l * Math.min(HALF_W - 6.2, 13.5), x1 = sx - 7, d = Math.hypot(x1 - sx, zf), v = 5.8, h = S.at(A(H), sx - 0.4, 0, A0), an = Math.atan2(zf, x1 - sx), c = h.anda(0.35, [[x1, zf]], v, an, 'deslizaJoelho'), fx = cos(an), fz = sin(an); h.faz(-1, 'ajoelhaCeu'); h.atos.sort((a, b) => a.t0 - b.t0); abre(h, 0.6, c); h.move = (tt) => { const q = 3.2 * (1 - Math.pow(1 - clamp((tt - c) / 1.1, 0, 1), 2)); return [fx * q, 0, fz * q]; }; const px = x1 + fx * 3.2, pz = zf + fz * 3.2, TB = c + 1.25;
      h.faz(TB + 0.25, 'peixinho', an); h.preso = true; const loc = (u, w) => [px + u * fx - w * fz, pz + u * fz + w * fx], PILHA = [[-0.55, 0.03 * l, -l * PI / 2, 0.35, [-0.55, 1.5 * l]], [0.09, -0.03 * l, l * PI / 2, 0.35, [0.09, -1.5 * l], [-1.9, -1.0 * l]], [-0.62, 0, 0, 0.72, [-2.0, 0]]]; let tz = TB + 0.3;   // (9.5.0) A PILHA: dois atravessados nas costas dele e um por cima, cada corpo com a sua altura (antes os cinco caíam no mesmo ponto, um dentro do outro). [onde o quadril cai, o giro, a altura, de onde pula, por onde passa]
      W.slice(0, 10).forEach((p, i) => {
        const a = S.at(A(p), sx - 17 - (i % 3) * 1.3, l * (1 + i * 0.9), 0), V = PILHA[i];
        if (V) { const O = loc(V[4][0], V[4][1]), giro = an + V[2], c2 = a.anda(1.05 + i * 0.1, (V[5] ? [loc(V[5][0], V[5][1])] : []).concat([O]), 6.6 + (i === 1 ? 1.0 : 0), giro, 'vibra'), tq = tz = Math.max(tz + 0.26, c2 + 0.1), Q = loc(V[0], V[1]); abre(a, 0.8, c2 - 0.3); a.faz(tq, 'peixinho', giro); a.preso = (tt) => tt >= tq; a.semSombra = (tt) => tt > tq; a.move = (tt) => { const q = clamp((tt - tq) / 0.42, 0, 1); return [(Q[0] - O[0]) * q, tt < tq ? 0 : V[3] * q + sin(q * PI) * 0.7, (Q[1] - O[1]) * q]; }; return; }
        const al = an + PI + (i - 6) * 0.5, r = 2.0 + (i % 2) * 0.6, c2 = a.anda(0.9 + (i % 4) * 0.1, [[px + cos(al) * r, pz + sin(al) * r]], 6.0 + (i % 3) * 0.35, al + PI, ['vibra', 'grito', 'vibra', 'danca2'][i % 4]); abre(a, 0.8, c2 - 0.3); }); S.pronto(); tx = t(TX.cGol, nome(H)); const F = TB + 3.6;
      C1 = { S, dur: F, cam: S.planos([[c - 0.3, (k, tt) => { const q = clamp((tt - 0.35) * v, 0, d); return [sx - 0.4 + (x1 - sx) / d * q - 3.4, 1.05, zf / d * q + l * 3.4, sx - 0.4 + (x1 - sx) / d * q, 1.1, zf / d * q]; }], [TB + 0.2, (k) => [px - 1.2 + k * 0.5, 0.62 + k * 0.1, pz + l * (4.0 - k * 0.5), px + 0.2, 0.95, pz - l * 1.2]], [F, (k) => [px - 4.6 + k * 1.6, 1.7 + k * 0.7, pz + l * (2.4 - k * 0.4), px, 0.8, pz]]]) }; leg(tx); await rodaVS(C1, vivo);
    } else {                                                                 // o goleiro: a defesa, a trave ou a bola para fora; depois o time chega e ele termina nos ombros
      const S = campo(K), g = S.at(A(H), gx - 1.9, 0, A0), T1 = 2.7, mx = sx - 4.5; if (tipo === 'trave') { const zt = -GOAL_HALF + 0.42; g.atos[0].x = gx - 0.12; g.atos[0].z = zt; g.atos[0].ang = g.atos[0].ang0 = -PI / 2; g.faz(-1, 'abracaTrave'); } else if (tipo === 'fora') { g.faz(-1, 'maosCabeca2'); g.faz(0.7, 'ajoelhaRosto'); g.faz(1.8, 'ajoelhaCeu'); } else { g.faz(-1, 'deslizaJoelho'); g.faz(1.0, 'grito', A0); }
      const c = g.anda(T1, [[gx - 3.2, tipo === 'trave' ? -1.4 : 0], [mx, 0]], 5.0, A0, 'ceu'); abre(g, T1 + 0.3, c); const TO = c + 1.7, R = rot(S, W.slice(0, 10), mx, 0, 1.1, 5.2, T1 + 0.1, ['pulaJunto', 'vibra', 'tapa', 'pulaJunto']), F0 = R[Math.floor(R.length / 2)]; if (F0) { F0.atos.push({ t0: TO, x: mx, z: 0.14, ang0: A0, ang: A0, pose: 'ombros' }); F0.preso = (tt) => tt >= TO; g.atos.push({ t0: TO, x: mx, z: 0, ang0: A0, ang: A0, pose: 'nosOmbros' }); g.levado = { a: F0, de: TO }; } S.pronto(); tx = t(tipo === 'trave' ? TX.cTrave : tipo === 'fora' ? TX.cFora : TX.cSalva, nome(H)); const F = TO + 3.0;
      C1 = { S, dur: F, cam: S.planos([[T1 + 0.05, tipo === 'trave' ? (k) => [gx - 2.5 + k * 0.3, 1.3, -GOAL_HALF - 1.5, gx - 0.1, 1.32, -GOAL_HALF + 0.3] : (k) => [gx - 5.6 + k * 0.8, 0.85, 1.7 - k * 0.4, gx - 1.9, 1.02, 0]], [TO, (k, tt) => { const x = clamp(gx - 1.9 - (tt - T1) * 5.0, mx, gx); return [x - 1.4 - k * 1.2, 1.5 + k * 1.5, 5.0 + k * 0.8, x - 1.2 * (1 - k), 1.0, 0]; }], [F, (k) => [mx - 4.8 + k * 0.4, 0.9 + k * 0.4, 2.2 - k * 2.4, mx, 1.7, 0]]]) }; leg(tx); await rodaVS(C1, vivo);
    }
    if (!vivo()) return 1; pulou = false; leg('');
    // quem errou a sua no time campeão: ninguém comemora sem essa pessoa
    const er = (ultimo.feitos || (P && P.feitos) || []).filter((f) => f.time === venc && !f.gol && f.p && f.p !== H && !f.p.out).map((f) => f.p)[0];
    if (er) { const S = campo(K), x = 2.5, e = S.at(A(er), x, 0.2, 0), h = S.at(A(H), x + 8.2, 1.2, PI), L = W.filter((p) => p !== er).slice(0, 5); e.faz(-1, 'tapaRosto'); e.faz(1.6, 'ajoelhaRosto'); const c = h.anda(0.2, [[x + 1.3, 0.2]], 3.3, PI, 'agacha'); h.anda(c + 1.2, [[x + 0.7, 0.2]], 1.6, PI, 'abraca'); e.faz(c + 1.3, 'abraca', 0); L.forEach((p, i) => { const a = [0.45, 1.05, 1.7, 2.3, 2.95][i], q = S.at(A(p), x + 7.5 + i, (i - 2) * 2.2, PI); q.anda(c - 0.2 + i * 0.16, [[x + 0.3 + cos(a) * 1.35, 0.45 + sin(a) * 1.0]], 4.2, Math.atan2(-sin(a), -cos(a)), ['tapa', 'palmas', 'tapa', 'vibra', 'palmas'][i]); }); S.pronto(); const F = c + 3.6; leg(u(er) ? t(TX.cVoce) : t(TX.cErro, nome(er))); await rodaVS({ S, dur: F, semBola: 1, cam: S.planos([[c + 0.9, (k) => [x + 2.9 - k * 0.5, 1.15, -3.1 + k * 0.5, x + 0.5, 0.95, 0.2]], [F, (k) => [x - 1.6 + k * 0.5, 1.55, -3.3 + k * 0.3, x + 0.3, 1.2, 0.2]]]) }, vivo); if (!vivo()) return 1; pulou = false; leg(''); }
    soltaVS(); return 1;
  }
  // você, no meio dos seus: agarrado com um companheiro, os outros chegando
  async function voceNova(meu, W, vivo) { const K = kDe(meu.team, meu, W.filter((p) => p !== meu)), S = TI._t.campo(K), L = W.filter((p) => p !== meu && p.role !== 'GK').slice(0, 5), x = 0, a = S.at({ m: meu.mesh }, x, 0, 0), b = L[0] && S.at({ m: L[0].mesh }, x + 0.66, 0, PI); a.faz(-1, 'pulaJunto'); if (b) b.faz(-1, 'pulaJunto'); a.faz(2.0, 'ceu', -PI / 2); if (b) b.faz(2.0, 'vibra', -PI / 2); L.slice(1).forEach((p, i) => { const q = S.at({ m: p.mesh }, x + [-5, 5.6, -3.4, 4.2][i], [2.2, 2.6, 4.6, 4.8][i], i % 2 ? PI : 0); q.anda(0.1 + i * 0.22, [[x + [-0.95, 1.55, -0.2, 0.9][i], [0.55, 0.6, 1.15, 1.2][i]]], 3.6, -PI / 2, ['vibra', 'grito', 'danca2', 'vibra'][i]); }); S.pronto(); K.s = 1; pulou = false; await rodaVS({ S, dur: 3.8, cam: S.planos([[2.0, (k) => [x + 1.7 - k * 0.5, 1.45, -K.s * 2.9, x + 0.33, 1.3, 0]], [3.8, (k) => [x + 0.2, 0.95 + k * 0.1, -K.s * (3.1 + k * 0.4), x + 0.25, 1.35, 0.2]]]) }, vivo); soltaVS(); }
  // a última cena é de quem ganhou com a torcida: a corrida, o mergulho ou a palma junto com a arquibancada
  async function finalNovo(venc, H, W, vivo) { const K = kDe(venc, H, W), id = TI._t.sorteia('penFim', ['corrida', 'peixinho', 'palmas'], 1); pulou = false; await rodaVS(id === 'corrida' ? TI._t.APITO.corrida(K) : TI._t.FESTA[id](K), vivo); if (vivo()) { const f = vsC; GANCHO_RENDER = null; vsC = f; soltaVS(); } return 1; }
  // o abraço: todos em volta do herói, pulando
  async function abraco(H, W, c, vivo) {
    parar(H); limparParaCena(H); H.x = c.x; H.z = c.z; H.angle = PI; pose(H, 'pnGrita'); const n1 = Math.min(6, W.length), resto = W.length - n1;
    W.forEach((p, i) => { const d1 = i < n1, a = d1 ? (i + 0.5) / n1 * PI * 2 : (i - n1 + 0.25) / Math.max(1, resto) * PI * 2, rr = d1 ? 1.05 : 1.95; limparParaCena(p); p.x = c.x + cos(a) * (rr + 1.3); p.z = c.z + sin(a) * (rr + 1.3); p.angle = a + PI; ir(p, c.x + cos(a) * rr, c.z + sin(a) * rr, { v: 3.4 }).then(() => { if (vivo()) pose(p, 'pnPula', { t0: C.T - (i % 3) * 0.1 }); }); });
    let a0 = PI * 0.8; camera_((T, rdt) => { a0 += (rdt || 0) * 0.22; return { px: c.x + cos(a0) * 5.6, py: 3.7, pz: c.z + sin(a0) * 5.6, tx: c.x, ty: 1.05, tz: c.z }; }); await espera(3.4);
  }
  // o goleiro do jogo: jogado para o alto pelos companheiros
  async function jogarParaOAlto(H, W, m, n, vivo) {
    Epico.mostrar(t(TX.paredao), t(TX.paredaoSub, H.name, n), 3); const J = W.slice(0, Math.min(8, W.length)); let ciclo = 0; const per = 1.35, fase = () => (ciclo % per) / per, alt = () => { const u = fase(); return u < 0.78 ? sin(u / 0.78 * PI) : 0; };
    J.forEach((p, i) => { const a = (i + 0.5) / J.length * PI * 2; limparParaCena(p); p.x = m.x + cos(a) * 1.12; p.z = m.z + sin(a) * 1.12; p.angle = a + PI; pose(p, 'pnJoga', { k: () => { const u = fase(); return u < 0.12 ? u / 0.12 : u < 0.62 ? 1 : u < 0.8 ? 1 - (u - 0.62) / 0.18 * 0.6 : 0.4 - (u - 0.8) / 0.2 * 0.4; } }); });
    W.slice(J.length).forEach((p, i) => { const a = (i % 2 ? -1 : 1) * (0.25 + Math.floor(i / 2) * 0.5); limparParaCena(p); p.x = m.x + cos(a) * 2.7; p.z = m.z + sin(a) * 2.7; p.angle = a + PI; pose(p, 'pnPula', { t0: C.T }); });
    parar(H); limparParaCena(H); H.x = m.x; H.z = m.z; H.angle = 0; pose(H, 'pnAr', { pivo: 0.95, alto: 1.05 }); mover((dt) => { if (!H.fim || H.fim.pose !== 'pnAr') return false; ciclo += dt; H.fim.alto = 1.05 + alt() * 1.15; return true; });
    let a0 = 2.4; camera_((T, rdt) => { a0 += (rdt || 0) * 0.26; return { px: m.x + cos(a0) * 6.2, py: 1.7, pz: m.z + sin(a0) * 6.2, tx: m.x, ty: 1.75, tz: m.z }; }); await espera(5.2); if (!vivo()) return;
    camera_((T) => ({ px: m.x - 3.4, py: 5.6 - T * 0.3, pz: m.z - 2.6, tx: m.x, ty: 1.4, tz: m.z })); await espera(2.4); if (!vivo()) return;
    parar(H); limparParaCena(H); H.angle = PI; H.x = m.x - 0.4; pose(H, 'pnGrita'); J.forEach((p, i) => { const a = lerp(-1.75, 1.75, J.length > 1 ? i / (J.length - 1) : 0.5); p.x = m.x + cos(a) * 1.35 + 0.2; p.z = m.z + sin(a) * 1.7; p.angle = Math.atan2(H.z - p.z, H.x - p.x); pose(p, i % 2 ? 'pnDedo' : 'pnPula', { t0: C.T }); });   // de volta ao chão, os companheiros apontando para ele
    camera_((T) => ({ px: H.x - 3.4 + T * 0.2, py: 1.35, pz: H.z - 0.8, tx: H.x, ty: 1.15, tz: H.z })); await espera(2.2);
  }

  // ================================================================== DEPOIS DO JOGO: { conf, txt } para a confiança e a mensagem do técnico
  function fechar(D) {
    if (!D || D.auto) return null; if (D.gk) { const n = D.defesasNosso | 0, b = D.bateu ? (D.fez ? 1 : -1) : 0; return { conf: (n ? 1 + n : 0) + (D.venceu && n ? 1 : 0) + b, txt: n >= 2 ? t(TX.mGkN, n) : n ? t(TX.mGk1) : t(TX.mGk0) }; }   // (8.14.0)
 if (D.recusou && !D.bateu) return { conf: -2, txt: t(TX.mNao) }; if (!D.bateu) return null; if (D.recusou) return D.fez ? { conf: 1, txt: t(TX.mLista) } : { conf: 0, txt: t(TX.mErrou) };
    if (D.fez) return { conf: 2 + (D.decidiu || D.ordem === 5 ? 2 : 0), txt: D.decidiu ? t(TX.mDecidiu) : t(TX.mFez, D.n || D.ordem) }; return { conf: -1, txt: t(TX.mErrou) };
  }
  window.FutebolJS.registrarFase({ id: 'penaltis', nome: 'A disputa de pênaltis', nucleoMinimo: '9.5.0', iniciar: async () => {}, conversa, disputa, festa, fechar, limpar, _t: { TX, situacao, teste: (m) => { TI = m; }, estado: () => ({ P, C, ficha, esperas: esperas.length, pulou }) } });
})();
