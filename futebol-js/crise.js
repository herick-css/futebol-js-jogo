/* =====================================================================
   FUTEBOL JS · crise.js · (9.11.0, pedido do Herick) O NAMORO QUE ESFRIA: A CONVERSA SÉRIA, O TÉRMINO E A RECONQUISTA
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'crise' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem cria é o relacoes.js, que
     empresta o palco (emCasa, naRua), as falas de cada um (PES) e o fim do namoro (aplicarFim). Vale para qualquer par OFICIAL, dos 16 anos em diante.
   - O PEDIDO: "Término por grosseria ou poucos corações: com avisos antes (fica frio, conversa séria com chance de consertar, só então termina);
     reconquista possível, difícil e uma vez só."
   - AS FASES (dados.rel.cr = { id, f, dia, ate, alvo, gp }):
       1. FRIO: menos de 25 corações ou 3 grosserias em 7 dias. Um cartão avisa e as falas do par ficam curtas. Passa sozinho com 40 corações e 3 dias sem grosseria.
       2. PRAZO: 4 dias depois (ou antes, se piorar) o par chama para conversar. Pedir desculpas: 12 dias para chegar aos corações combinados; pedir um tempo: 7 dias;
          responder mal: acaba ali. No prazo, a primeira grosseria avisa e a segunda acaba com tudo.
       3. O FIM: a conversa, a mala e a porta. Sem traição, então não fica frio para sempre (quem era casado fica, como em todo divórcio: relacoes.js).
   - A RECONQUISTA (dados.rel.ex[id].cr): 30 dias depois, sem namorar ninguém, com 45 corações e 10 dias sem grosseria com a pessoa, na cidadezinha. Três perguntas;
     uma resposta errada quase acaba com a chance. Só uma tentativa na vida com cada um.
   - SALVA também dados.rel.gr = { id: [dias das grosserias] } (as 8 últimas). Save antigo, sem os campos, abre: tudo nasce vazio.
   - DESEMPENHO: uma conta por dia; nada por quadro.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const pick = (l) => l[Math.floor(Math.random() * l.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const FRIO = 25, BOM = 40, RQ = 45;

  // {0} = o par (nos cartões) ou o jogador (nas falas do par). "masc|fem" marca só o gênero do JOGADOR: as falas do par não dizem o gênero dele
  const TX = {
    frio: X('{0} anda distante: responde curto e muda de assunto. Carinho e tempo junto ainda resolvem. Grosseria, não.', '{0} has been distant: short answers, changing the subject. Affection and time together can still fix it. Rudeness won’t.', '{0} está distante: responde corto y cambia de tema. El cariño y el tiempo juntos todavía lo arreglan. La grosería, no.', '{0} è distante: risponde a monosillabi e cambia discorso. Affetto e tempo insieme possono ancora sistemare tutto. La maleducazione no.', '{0} prend ses distances : réponses courtes, changements de sujet. De l’affection et du temps ensemble peuvent encore arranger les choses. Pas la grossièreté.'),
    passou: X('{0} voltou a puxar conversa. O que estava estranho entre vocês passou.', '{0} is chatty again. Whatever was off between you has passed.', '{0} volvió a sacar conversación. Lo raro que había entre ustedes ya pasó.', '{0} ha ripreso a chiacchierare. Quello che non andava tra voi è passato.', '{0} relance la conversation. Le malaise entre vous est passé.'),
    linhas: [X('Oi.', 'Hi.', 'Hola.', 'Ciao.', 'Salut.'), X('Oi. Eu estou sem assunto hoje.', 'Hi. I don’t have much to say today.', 'Hola. Hoy no tengo tema.', 'Ciao. Oggi non ho molto da dire.', 'Salut. Je n’ai pas grand-chose à dire aujourd’hui.'), X('Não é nada. É só o meu jeito hoje.', 'It’s nothing. It’s just how I am today.', 'No es nada. Es que hoy estoy así.', 'Non è niente. Oggi sono così.', 'Ce n’est rien. Je suis comme ça aujourd’hui.'),
      X('Eu vou ficar um pouco no meu canto.', 'I’ll keep to myself for a bit.', 'Me voy a quedar un rato en mi rincón.', 'Me ne sto un po’ per conto mio.', 'Je vais rester un peu de mon côté.'), X('Hoje eu queria ficar na minha.', 'I’d like to be on my own today.', 'Hoy quería estar en lo mío.', 'Oggi vorrei starmene per conto mio.', 'Aujourd’hui, j’aimerais rester dans mon coin.'), X('Agora não é uma boa hora.', 'Now’s not a good time.', 'Ahora no es buen momento.', 'Adesso non è un buon momento.', 'Ce n’est pas le bon moment.')],
    msgC: X('Preciso falar uma coisa com você em casa hoje. Com calma.', 'I need to talk to you at home today. Calmly.', 'Necesito hablar contigo en casa hoy. Con calma.', 'Oggi a casa devo parlarti di una cosa. Con calma.', 'J’ai quelque chose à te dire à la maison aujourd’hui. Calmement.'),
    msg: X('Posso te ver hoje? Eu preciso falar uma coisa, com calma.', 'Can I see you today? I need to tell you something, calmly.', '¿Puedo verte hoy? Necesito decirte algo, con calma.', 'Posso vederti oggi? Devo dirti una cosa, con calma.', 'Je peux te voir aujourd’hui ? J’ai quelque chose à te dire, calmement.'),
    // a conversa séria: {1} = quantas grosserias
    abre: [X('Eu não quero brigar. Eu quero entender.', 'I don’t want to fight. I want to understand.', 'No quiero pelear. Quiero entender.', 'Non voglio litigare. Voglio capire.', 'Je ne veux pas me disputer. Je veux comprendre.'), X('Eu ensaiei isso o dia inteiro e esqueci tudo. Então vai sem ensaio.', 'I rehearsed this all day and forgot everything. So here goes, unrehearsed.', 'Ensayé esto todo el día y se me olvidó todo. Va sin ensayo.', 'L’ho provato tutto il giorno e ho dimenticato tutto. Quindi vado a braccio.', 'J’ai répété toute la journée et j’ai tout oublié. Alors tant pis, j’improvise.'), X('Hoje eu preciso que você escute até o fim.', 'Today I need you to listen to the end.', 'Hoy necesito que escuches hasta el final.', 'Oggi ho bisogno che tu ascolti fino in fondo.', 'Aujourd’hui, j’ai besoin que tu écoutes jusqu’au bout.')],
    porGr: X('Você me respondeu mal {1} vezes nesses dias. Eu contei, e odeio ter contado.', 'You’ve snapped at me {1} times lately. I counted, and I hate that I did.', 'Me respondiste mal {1} veces en estos días. Las conté, y odio haberlas contado.', 'In questi giorni mi hai risposto male {1} volte. Le ho contate, e odio averlo fatto.', 'Tu m’as mal répondu {1} fois ces jours-ci. J’ai compté, et je déteste avoir compté.'),
    porPo: X('A gente está junto, mas parece longe. Eu sinto a sua falta, e você está aqui.', 'We’re together, but it feels far apart. I miss you, and you’re right here.', 'Estamos juntos, pero parece que estuviéramos lejos. Te extraño, y estás aquí.', 'Stiamo insieme, ma sembriamo lontani. Mi manchi, e sei qui.', 'On est ensemble, mais on dirait qu’on est loin. Tu me manques, et tu es là.'),
    gosto: X('Eu gosto de você, {0}. Mas eu não vou ficar onde eu incomodo.', 'I like you, {0}. But I won’t stay where I’m a bother.', 'Te quiero, {0}. Pero no me voy a quedar donde molesto.', 'Ti voglio bene, {0}. Ma non resto dove do fastidio.', 'Je tiens à toi, {0}. Mais je ne resterai pas là où je dérange.'),
    o0: X('Você tem razão. Eu vou cuidar melhor da gente.', 'You’re right. I’ll take better care of us.', 'Tienes razón. Voy a cuidarnos mejor.', 'Hai ragione. Avrò più cura di noi.', 'Tu as raison. Je vais mieux prendre soin de nous.'), o1: X('A minha cabeça está só no futebol. Me dá um tempo.', 'My head’s been all football. Give me some time.', 'Tengo la cabeza solo en el fútbol. Dame un tiempo.', 'Ho la testa solo sul calcio. Dammi un po’ di tempo.', 'Je n’ai que le foot en tête. Laisse-moi un peu de temps.'), o2: X('Lá vem você reclamar de novo.', 'There you go complaining again.', 'Ya vienes a quejarte otra vez.', 'Eccoti di nuovo a lamentarti.', 'Et voilà, encore des reproches.'),
    r0: X('Eu queria ouvir isso. Agora eu quero ver.', 'I wanted to hear that. Now I want to see it.', 'Quería escuchar eso. Ahora quiero verlo.', 'Volevo sentirlo. Adesso voglio vederlo.', 'Je voulais entendre ça. Maintenant, je veux le voir.'), r1: X('Eu te dou. Mas é um tempo curto, {0}.', 'You’ll have it. But it’s a short time, {0}.', 'Te lo doy. Pero es un tiempo corto, {0}.', 'Te lo do. Ma è poco tempo, {0}.', 'Je te le laisse. Mais pas longtemps, {0}.'), r2: X('De todas as respostas, você escolheu essa.', 'Of all the answers, you picked that one.', 'De todas las respuestas, elegiste esa.', 'Di tutte le risposte, hai scelto questa.', 'De toutes les réponses, tu as choisi celle-là.'),
    prazoT: X('Uma chance', 'One chance', 'Una oportunidad', 'Una possibilità', 'Une chance'),
    prazo: X('Até {1}, chegue a {2} corações com {0} e não seja grosso. Encontro, presente e conversa ajudam.|Até {1}, chegue a {2} corações com {0} e não seja grossa. Encontro, presente e conversa ajudam.', 'By {1}, reach {2} hearts with {0} and don’t be rude. Dates, gifts and talking help.', 'Hasta el {1}, llega a {2} corazones con {0} y no seas grosero. Citas, regalos y charlas ayudan.|Hasta el {1}, llega a {2} corazones con {0} y no seas grosera. Citas, regalos y charlas ayudan.', 'Entro il {1}, arriva a {2} cuori con {0} e non essere sgarbato. Appuntamenti, regali e chiacchiere aiutano.|Entro il {1}, arriva a {2} cuori con {0} e non essere sgarbata. Appuntamenti, regali e chiacchiere aiutano.', 'D’ici le {1}, atteins {2} cœurs avec {0} et ne sois pas désagréable. Rendez-vous, cadeaux et discussions aident.'),
    ultima: X('Aquela resposta doeu em {0}. Mais uma grosseria e acaba tudo.', 'That answer hurt {0}. One more like it and it’s over.', 'Esa respuesta le dolió a {0}. Una grosería más y se acaba todo.', 'Quella risposta ha fatto male a {0}. Un’altra così e finisce tutto.', 'Cette réponse a blessé {0}. Encore une comme ça et c’est fini.'),
    salvo: X('{0}: "Eu vi a diferença. Eu fico."', '{0}: "I saw the difference. I’m staying."', '{0}: "Vi la diferencia. Me quedo."', '{0}: "Ho visto la differenza. Resto."', '{0} : « J’ai vu la différence. Je reste. »'),
    // o fim
    f0: X('O tempo que eu te dei acabou, {0}. Eu esperei até o último dia.', 'The time I gave you is up, {0}. I waited until the last day.', 'El tiempo que te di se acabó, {0}. Esperé hasta el último día.', 'Il tempo che ti ho dato è finito, {0}. Ho aspettato fino all’ultimo giorno.', 'Le temps que je t’avais laissé est écoulé, {0}. J’ai attendu jusqu’au dernier jour.'), f1: X('Eu te pedi uma coisa só: cuidado comigo. Nem agora você conseguiu.', 'I asked you for just one thing: to be gentle with me. You couldn’t even do it now.', 'Te pedí una sola cosa: que me cuidaras. Ni ahora pudiste.', 'Ti ho chiesto una cosa sola: avere cura di me. Nemmeno adesso ci sei riuscito.|Ti ho chiesto una cosa sola: avere cura di me. Nemmeno adesso ci sei riuscita.', 'Je ne t’ai demandé qu’une chose : faire attention à moi. Même maintenant, tu n’as pas pu.'),
    rFica: X('Eu fiquei, {0}. Fiquei esse tempo todo. Agora eu preciso ir.', 'I did stay, {0}. All this time. Now I need to go.', 'Me quedé, {0}. Todo este tiempo. Ahora necesito irme.', 'Io ho aspettato, {0}. Per tutto questo tempo. Adesso devo andare.', 'J’ai attendu, {0}. Tout ce temps. Maintenant, il faut que je m’en aille.'),
    fimM: X('{0} voltou para a cidadezinha e para a rotina de antes.', '{0} went back to the small town and the old routine.', '{0} volvió al pueblo y a la rutina de antes.', '{0} è di nuovo in paese, alla vita di prima.', '{0} a retrouvé la petite ville et sa routine d’avant.'), fimV: X('{0} voltou para a rotina de antes.', '{0} went back to the old routine.', '{0} volvió a su rutina de antes.', '{0} è di nuovo alla vita di prima.', '{0} a retrouvé sa routine d’avant.'),
    fimR: X('Um dia talvez dê para tentar de novo. Com tempo, respeito e uma chance só.', 'One day you may get to try again. With time, respect and a single chance.', 'Quizás un día se pueda intentar de nuevo. Con tiempo, respeto y una sola oportunidad.', 'Un giorno forse si potrà riprovare. Con tempo, rispetto e una sola possibilità.', 'Un jour, peut-être, vous pourrez réessayer. Avec du temps, du respect et une seule chance.'),
    // a reconquista
    rqT: X('Você e {0}', 'You and {0}', 'Tú y {0}', 'Tu e {0}', '{0} et toi'), rqQ: X('Vocês voltaram a se dar bem. Quer pedir para tentar de novo? Só existe uma chance.', 'You two are on good terms again. Do you want to ask to try again? There’s only one chance.', 'Volvieron a llevarse bien. ¿Quieres pedir que lo intenten de nuevo? Solo hay una oportunidad.', 'Siete di nuovo in buoni rapporti. Vuoi chiedere di riprovarci? C’è una sola possibilità.', 'Vous vous entendez bien à nouveau. Tu veux proposer de réessayer ? Il n’y a qu’une seule chance.'),
    rqS: X('Pedir uma chance', 'Ask for a chance', 'Pedir una oportunidad', 'Chiedere una possibilità', 'Demander une chance'), rqN: X('Ainda não', 'Not yet', 'Todavía no', 'Non ancora', 'Pas encore'),
    rqA: X('Eu queria te pedir uma chance. Uma só.', 'I wanted to ask you for a chance. Just one.', 'Quería pedirte una oportunidad. Una sola.', 'Volevo chiederti una possibilità. Una sola.', 'Je voulais te demander une chance. Une seule.'),
    P: [
      [X('Por que agora?', 'Why now?', '¿Por qué ahora?', 'Perché adesso?', 'Pourquoi maintenant ?'), X('Porque agora eu entendo por que você foi embora.', 'Because now I understand why you left.', 'Porque ahora entiendo por qué te fuiste.', 'Perché adesso capisco come mai è finita.', 'Parce que maintenant, je comprends ton départ.'), X('Porque eu cansei de ficar sem ninguém.', 'Because I’m tired of being alone.', 'Porque me cansé de estar sin nadie.', 'Perché sono stufo di non avere nessuno.|Perché sono stufa di non avere nessuno.', 'Parce que j’en ai assez de n’avoir personne.'), X('Porque você também está sem ninguém.', 'Because you’re single too.', 'Porque tú tampoco tienes a nadie.', 'Perché anche tu non hai nessuno.', 'Parce que toi non plus, tu n’as personne.')],
      [X('Doeu bastante, {0}. O que mudou em você?', 'It hurt a lot, {0}. What’s changed in you?', 'Dolió mucho, {0}. ¿Qué cambió en ti?', 'Ha fatto molto male, {0}. Cos’è cambiato in te?', 'Ça a fait très mal, {0}. Qu’est-ce qui a changé en toi ?'), X('Eu parei de descontar em quem está do meu lado.', 'I stopped taking things out on whoever is next to me.', 'Dejé de desquitarme con quien está a mi lado.', 'Ho smesso di sfogarmi su chi mi sta accanto.', 'J’ai arrêté de passer mes nerfs sur ceux qui sont à côté de moi.'), X('A minha carreira. Agora eu sou mais conhecido.|A minha carreira. Agora eu sou mais conhecida.', 'My career. I’m better known now.', 'Mi carrera. Ahora soy más conocido.|Mi carrera. Ahora soy más conocida.', 'La mia carriera. Adesso sono più famoso.|La mia carriera. Adesso sono più famosa.', 'Ma carrière. Je suis plus connu maintenant.|Ma carrière. Je suis plus connue maintenant.'), X('Nada. Achei que você é que tinha mudado.', 'Nothing. I thought you were the one who’d changed.', 'Nada. Pensé que habías cambiado tú.', 'Niente. Credevo che a cambiare fossi tu.', 'Rien. Je croyais que c’était toi qui avais changé.')],
      [X('E se eu disser que preciso ir devagar?', 'What if I say I need to take it slow?', '¿Y si te digo que necesito ir despacio?', 'E se ti dico che ho bisogno di andare piano?', 'Et si je te dis que j’ai besoin d’y aller doucement ?'), X('Então a gente vai devagar. No seu tempo.', 'Then we’ll go slow. At your pace.', 'Entonces vamos despacio. A tu tiempo.', 'Allora andiamo piano. Con i tuoi tempi.', 'Alors on ira doucement. À ton rythme.'), X('Devagar quanto? Eu preciso saber.', 'How slow? I need to know.', '¿Qué tan despacio? Necesito saberlo.', 'Piano quanto? Devo saperlo.', 'Doucement comment ? J’ai besoin de savoir.'), X('Aí eu já não sei se vale a pena.', 'Then I’m not sure it’s worth it.', 'Entonces ya no sé si vale la pena.', 'Allora non so se ne vale la pena.', 'Alors là, je ne sais plus si ça vaut le coup.')],
    ],
    certo: X('Hum. Isso eu não esperava ouvir.', 'Hm. I didn’t expect to hear that.', 'Mmm. Eso no lo esperaba.', 'Mh. Questo non me lo aspettavo.', 'Hum. Je ne m’attendais pas à ça.'), erra: X('Entendi.', 'I see.', 'Entiendo.', 'Capisco.', 'Je vois.'),
    sim: X('Tá. A gente começa de novo. Do começo, {0}. Sem pressa.', 'Okay. We start again. From the beginning, {0}. No rush.', 'Está bien. Empezamos de nuevo. Desde el principio, {0}. Sin apuro.', 'Va bene. Ricominciamo. Dall’inizio, {0}. Senza fretta.', 'D’accord. On recommence. Du début, {0}. Sans se presser.'), nao: X('Eu gosto de conversar com você. Mas voltar, não. Fica bem, {0}.', 'I like talking to you. But getting back together, no. Take care, {0}.', 'Me gusta hablar contigo. Pero volver, no. Que estés bien, {0}.', 'Mi piace parlare con te. Ma tornare insieme, no. Stammi bene, {0}.', 'J’aime parler avec toi. Mais se remettre ensemble, non. Prends soin de toi, {0}.'),
    simT: X('Vocês estão namorando de novo.', 'You’re dating again.', 'Están de novios otra vez.', 'State di nuovo insieme.', 'Vous êtes de nouveau en couple.'), naoT: X('{0} não quis voltar. A amizade continua.', '{0} didn’t want to get back together. The friendship goes on.', '{0} no quiso volver. La amistad sigue.', '{0} non ha voluto tornare con te. L’amicizia resta.', '{0} n’a pas voulu reprendre. L’amitié continue.'),
  };

  // K: o que o relacoes.js empresta
  function criar(K) {
    const { t, T_, R, hoje, gravar, eu, oficial, nam, defNam, nomeDe, feminino, amz, somar, esp, card, emCasa, naRua, falaDe, POSE, PES, calar, esperar, leg, aplicarFim, avisosFim, pergunta, mari } = K, RT = K.TX;
    let pend = null;                                                     // { t: 'frio' | 'passou' | 'seria' | 'salvo' | 'fim' | 'ultima' | 'volta', id } : o que falta mostrar (não vai para o save: a conta do dia refaz)
    const gr = (id) => { const r = R(); r.gr = r.gr || {}; return r.gr[id] || (r.gr[id] = []); }, nGr = (id, d) => gr(id).filter((x) => x > hoje() - d).length;
    // uma grosseria com qualquer pessoa (cidade.js: grosseria; casaVida.js: a conversa em casa)
    function grosseria(id) {
      if (!PES[id]) return; const r = R(), g = gr(id), o = oficial(); g.push(hoje()); while (g.length > 8) g.shift();
      if (o && o.id === id && r.cr && r.cr.id === id && r.cr.f === 2) { r.cr.gp = (r.cr.gp | 0) + 1; pend = { t: r.cr.gp > 1 ? 'fim' : 'ultima', id }; }
      gravar();
    }
    // a conta do dia
    function dia() {
      const r = R(), h = hoje(), o = oficial(); if (!o) { r.cr = null; return volta(); }
      if (r.cr && r.cr.id !== o.id) r.cr = null; if (pend && !['salvo', 'passou', 'ultima'].includes(pend.t)) pend = null; const v = amz(o.id), c = r.cr;   // o aviso que não coube ontem só vale se a conta de hoje confirmar
      if (!c) { if (o.dias >= 4 && ((v < FRIO && h - (r.crOk == null ? -99 : r.crOk) >= 14) || nGr(o.id, 7) >= 3)) { r.cr = { id: o.id, f: 1, dia: h }; pend = { t: 'frio', id: o.id }; } return; }
      if (c.f === 1) {
        if (!c.av && v >= BOM && !nGr(o.id, 3)) { r.cr = null; return; }
        if (!c.av) { pend = { t: 'frio', id: o.id }; return; }            // (o aviso vem sempre antes da conversa séria)
        const calmo = !nGr(o.id, 3); if (calmo && (v >= BOM || (v >= FRIO && h - c.dia >= 10))) { r.cr = null; r.crOk = h; pend = { t: 'passou', id: o.id }; return; }
        const piorou = v < 5 || gr(o.id).filter((x) => x > c.dia).length >= 2; if ((h - c.dia >= 4 && (v < FRIO || !calmo)) || (piorou && h > c.dia)) pend = { t: 'seria', id: o.id }; return;
      }
      if ((c.gp | 0) > 1) pend = { t: 'fim', id: o.id }; else if (v >= c.alvo && !nGr(o.id, 3)) { if (h >= c.dia + 3) { r.cr = null; r.crOk = h; pend = { t: 'salvo', id: o.id }; } } else if (h > c.ate) pend = { t: 'fim', id: o.id };
    }
    function volta() {                                                   // a reconquista: só na cidadezinha, onde a pessoa mora
      const r = R(), h = hoje(); if (K.grande() || pend || oficial()) return; const id = Object.keys(r.ex).find((k) => { const e = r.ex[k]; return e && e.cr && !e.frio && !e.rq && h - e.dia >= 30 && h >= (e.rqE | 0) && amz(k) >= RQ && !nGr(k, 10); }); if (id) pend = { t: 'volta', id };
    }
    const linha = (id) => { const c = R().cr; if (!c || c.id !== id || c.vz === hoje()) return null; c.vz = hoje(); return t(pick(TX.linhas)); };   // a fala curta, uma vez por dia
    const falta = () => { const c = R().cr; return c && c.f === 2 ? c.ate : null; };   // o pulo de dias para no fim do prazo

    // ---------------------------------------------------------------- AS CENAS
    const palco = (o, fn) => (K.grande() ? emCasa : naRua)(o, fn);
    async function seria(o) {
      const r = R(), n = eu(), g = nGr(o.id, 10); await card({ tit: t(RT.noCelular, o.nome), txt: t(o.mora ? TX.msgC : TX.msg), ops: [{ t: T_(o.mora || K.grande() ? RT.irCasa : RT.irEla), pri: true }] }); let fim = false, e = 0;
      await palco(o, async (st) => {
        const par = (x, p) => falaDe(st, 'par', x, p); st.dupla(); await esperar(700); await par(t(pick(TX.abre)), POSE.cruzados); await par(g >= 2 ? t(TX.porGr, n, g) : t(TX.porPo), POSE.triste);
        st.rosto(); await par(t(TX.gosto, n), POSE.gesto); calar(); st.dupla(); e = await Escolha.mostrar('', [t(TX.o0), t(TX.o1), t(TX.o2)]); if (!(e >= 0 && e <= 2)) e = 1; calar();
        await falaDe(st, 'jog', t([TX.o0, TX.o1, TX.o2][e]), e === 0 ? POSE.triste : POSE.gesto); await par(t([TX.r0, TX.r1, TX.r2][e], n), e === 2 ? POSE.cruzados : POSE.triste); calar();
        if (e === 2) { grosseria(o.id); fim = true; await despedida(st, false); }
      });
      if (fim || e === 2) { await acabou(o); return; }
      const v = amz(o.id), alvo = clamp(Math.min(BOM, v + (e === 0 ? 14 : 10)), 10, BOM); if (e === 0) { somar(o.id, 3); esp('humilde', 1.5, 'ouviu quem namora'); }
      r.cr = { id: o.id, f: 2, dia: hoje(), ate: hoje() + (e === 0 ? 12 : 7), alvo, gp: 0 }; mari('lembra', o.id); gravar(); await card({ tit: T_(TX.prazoT), txt: t(TX.prazo, o.nome, typeof Calendario !== 'undefined' ? Calendario.comAno(K.dd(), r.cr.ate) : K.dataDe(r.cr.ate), alvo) });
    }
    // o fim dentro da cena: o que vocês viveram, a resposta, a mala e a porta (abre: com a frase do prazo)
    async function despedida(st, abre) {
      const o = st.o, P = PES[o.id], n = eu(), c = R().cr || {}, f = K.familia(), bb = f.bebe && f.bebe.par === o.id ? f.bebe : (f.filhos || []).find((c) => c.par === o.id) || null, par = (x, p) => falaDe(st, 'par', x, p);
      st.dupla(); if (abre) { await esperar(700); await par(t((c.gp | 0) > 1 ? TX.f1 : TX.f0, n), POSE.triste); } st.rosto(); await par(t(P.rel, n), POSE.rosto); calar(); st.dupla(); if (bb) await par(t(RT.fBebe, bb.nome || ''), POSE.triste);
      await par(t(o.casado ? RT.fDivorcio : o.mora ? RT.fMora : RT.fNamoro, n), POSE.cruzados); if (o.mora || o.casado) await par(t(P.volta, n), POSE.nada);
      const e = await Escolha.mostrar('', [t(RT.oFica), t(RT.oVai), t(RT.oNada)]); calar(); if (e < 2) await falaDe(st, 'jog', t(e === 0 ? RT.oFica : RT.oVai), POSE.triste); await par(t([TX.rFica, RT.rVai, RT.rNada][e] || RT.rNada, n), POSE.triste); calar();
      if (st.casa && o.mora) { await K.api.preto(true, 420); st.leg(t(RT.lMala, o.nome)); await esperar(1900); st.leg(''); st.A.poseFn = POSE.nada; await K.api.preto(false, 420); }
      await st.sairPorta(); calar(); await esperar(500); if (st.casa) { await K.api.preto(true, 380); st.sumir(); await K.api.preto(false, 420); } st.leg(t(st.casa ? RT.lPorta : RT.lRua, o.nome)); await st.sozinho(); st.leg('');
    }
    async function acabou(o) {
      const r = R(), res = aplicarFim(o, false), x = r.ex[o.id]; r.cr = null; const usou = !!(r.usou && r.usou[o.id]); if (x) { if (!usou) x.cr = 1; if (!x.frio) K.api.Amizade.definir(o.id, -5); } gravar();   // (quem já voltou uma vez não volta de novo)
      await avisosFim(o, res, false, t(o.mora ? TX.fimM : TX.fimV, o.nome) + (!x || x.frio || usou ? '' : '\n' + t(TX.fimR)));
    }
    async function fim(o) { await card({ tit: t(RT.noCelular, o.nome), txt: t(o.mora ? TX.msgC : TX.msg), ops: [{ t: T_(o.mora || K.grande() ? RT.irCasa : RT.irEla), pri: true }] }); await palco(o, (st) => despedida(st, true)); if (oficial() && oficial().id === o.id) await acabou(o); }
    async function reconquista(id) {
      const r = R(), x = r.ex[id], n = eu(), nm = nomeDe(id), i = await card({ tit: t(TX.rqT, nm), txt: t(TX.rqQ), ops: [{ t: T_(TX.rqS), pri: true }, { t: T_(TX.rqN) }] }); if (i !== 0) { x.rqE = hoje() + 7; gravar(); return; }
      x.rq = 1; gravar(); let ok = false, pts = 0;                         // (a chance é gasta agora: fechar o jogo no meio não dá outra)
      await naRua({ id, nome: nm, fem: feminino(id), mora: false, casado: false }, async (st) => {
        const par = (q, p) => falaDe(st, 'par', q, p); st.dupla(); await esperar(600); await falaDe(st, 'jog', t(TX.rqA), POSE.gesto);
        for (const Q of TX.P) {
          await par(t(Q[0], n), POSE.cruzados); const L = [1, 2, 3].sort(() => Math.random() - 0.5), e = await Escolha.mostrar('', L.map((q) => t(Q[q]))); calar(); const c = L[e] || 3; await falaDe(st, 'jog', t(Q[c]), c === 1 ? POSE.triste : POSE.gesto); if (c === 1) pts++; await par(t(c === 1 ? TX.certo : TX.erra), c === 1 ? POSE.nada : POSE.cruzados);
        }
        const p = K.forca() || clamp(0.5 + (amz(id) - RQ) / 110, 0.5, 0.9) - (pts === 3 ? 0 : pts === 2 ? 0.4 : 1); ok = Math.random() < p; st.rosto(); await par(t(ok ? TX.sim : TX.nao, n), ok ? POSE.gesto : POSE.triste); calar();
      });
      if (ok) { const d = K.dd(), q = id === 'lucia' ? null : d[id]; delete r.ex[id]; if (q) q.fechou = false; else d.luciaFechou = false; defNam(id, { dia: hoje(), volta: 1 }); somar(id, 10); r.usou = Object.assign(r.usou || {}, { [id]: 1 }); esp('confiante', 3, 'reconquistou quem ama'); mari('lembra', id); } else somar(id, -10);
      gravar(); await card({ tit: t(TX.rqT, nm), txt: t(ok ? TX.simT : TX.naoT, nm) });
    }
    // o que está esperando (relacoes.js: rodarPend). Devolve true quando algo rodou
    const tem = () => !!pend;
    async function rodar() {
      const q = pend; if (!q) return false; pend = null; const o = oficial(), nm = nomeDe(q.id); if (q.t === 'volta') { if (o || K.grande() || !R().ex[q.id]) return false; await reconquista(q.id); return true; }
      if (!o || o.id !== q.id) return false;
      if (q.t === 'seria') { await seria(o); return true; } if (q.t === 'fim') { await fim(o); return true; }
      const tx = { frio: TX.frio, passou: TX.passou, ultima: TX.ultima, salvo: TX.salvo }[q.t]; if (q.t === 'frio' && R().cr) { R().cr.av = 1; R().cr.dia = hoje(); } if (q.t === 'salvo') somar(o.id, 5); if (q.t === 'passou' || q.t === 'salvo') esp('tranquilo', 1.5, 'o namoro voltou ao normal'); gravar(); await card({ tit: nm, txt: t(tx, nm) }); return true;
    }
    return { grosseria, dia, volta, linha, falta, tem, rodar, _t: { TX, seria, fim, reconquista, por: (p) => { pend = p; }, get pend() { return pend; } } };
  }
  window.FutebolJS.registrarFase({ id: 'crise', nome: 'O namoro que esfria', nucleoMinimo: '9.11.0', iniciar: async () => {}, criar, _tx: TX });
})();
