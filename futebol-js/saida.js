/* =====================================================================================================================
   FUTEBOL JS · saida.js · (8.0.46, pedido do Herick) PEDIR PARA SAIR DO CLUBE: AS CONVERSAS COM O TÉCNICO E A DESPEDIDA
   - Registrado com FutebolJS.registrarFase({ id: 'saida' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o serieb.js, que guarda o estado (pro.saida) e as regras. Aqui ficam as FALAS e a CENA.
   - conversa(tipo, K): as falas da cena do técnico (a do banco de reservas, serieb.js cenaTecnico). K = { tec(linhas), eu(linhas),
     escolher(titulo, opções), nome, femT (técnica mulher), pct (o aumento oferecido), clube }. Devolve o que foi decidido:
       'pedir'      ele pede para sair. Sem peso no time: o técnico avisa que não segura ('sai'). Importante (confiança alta, capitão,
                    gols, nota): o técnico aconselha a ficar e oferece o aumento de K.pct% ('fica' ou 'sai', pela escolha).
       'emprestimo' depois do pedido ele faltou a jogo ou parou de treinar: o técnico diz que sabe o motivo, que ele vai ser
                    emprestado e depois liberado ('emprestimo').
       'renovacao'  ele recusou a renovação e não assinou com ninguém: o técnico tira a faixa e avisa do banco ('ok').
       'ficou'      a janela passou e ele continuou depois de pedir para sair ('ok').
   - cena(o): A DESPEDIDA no estádio do clube que ele deixa (o.cfg vai para o montarPartida, como a apresentação). Quatro planos, de 18
     a 20 s, com PULAR: a entrada no gramado, os companheiros e o técnico, a faixa da torcida e a saída. o.tom decide tudo:
       'bem'   saiu em bons termos: aplausos, dois companheiros de cabeça baixa, a faixa de agradecimento, ele acena e se curva
       'raiva' forçou a saída: braços cruzados, gente de costas, a faixa da torcida cobrando, ele sai sozinho pelo túnel
       'frio'  o desempenho foi ruim: poucos aplaudem, a arquibancada quieta, ele vai embora de cabeça baixa
     Quem chama monta a tela antes (sairParaPartida) e desmonta depois (voltarDaPartida); a cena termina com a tela preta.
   - Os bonecos, as poses de base e a câmera são os do festa.js (_fns), como na apresentação. Nada é salvo aqui.
   ===================================================================================================================== */
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const T = (s) => (typeof window.T === 'function' ? window.T(s) : s);
  const fmt = (s, ...a) => a.reduce((r, v, i) => r.split('{' + i + '}').join(String(v)), s);
  const ehF = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const G2 = (k) => { const p = T(k).split('|'); return p.length > 1 && ehF() ? p[1] : p[0]; };            // "masculino|feminino"

  const TX = {
    // ---- o pedido
    p1: X('{0}, posso falar um minuto? Eu quero sair do clube na próxima janela.', '{0}, can I have a minute? I want to leave the club in the next window.', '{0}, ¿puedo hablar un minuto? Quiero irme del club en el próximo mercado.', '{0}, posso parlarle un minuto? Voglio lasciare il club alla prossima finestra.', '{0}, je peux vous parler une minute ? Je veux quitter le club au prochain mercato.'),
    // importante: o técnico aconselha a ficar
    f1: X('Sair? Agora? Senta aqui. Você é a peça que faz esse time funcionar.', 'Leave? Now? Sit down. You are the piece that makes this team work.', '¿Irte? ¿Ahora? Siéntate. Eres la pieza que hace funcionar a este equipo.', 'Andartene? Adesso? Siediti. Sei il pezzo che fa girare questa squadra.', 'Partir ? Maintenant ? Assieds-toi. Tu es la pièce qui fait tourner cette équipe.'),
    f2cap: X('Você usa a faixa. O grupo olha para você antes de olhar para mim.', 'You wear the armband. The group looks at you before it looks at me.', 'Llevas el brazalete. El grupo te mira a ti antes que a mí.', 'Porti la fascia. Il gruppo guarda te prima di guardare me.', 'Tu portes le brassard. Le groupe te regarde avant de me regarder.'),
    f2gol: X('Com os seus gols e as suas notas, clube nenhum deixa você sair de graça. E eu também não quero.', 'With your goals and ratings no club lets you walk away. And I do not want it either.', 'Con tus goles y tus notas, ningún club te deja ir gratis. Y yo tampoco quiero.', 'Con i tuoi gol e i tuoi voti nessun club ti lascia andare gratis. E nemmeno io lo voglio.', 'Avec tes buts et tes notes, aucun club ne te laisse filer. Et moi non plus.'),
    f3: X('Eu já falei com a diretoria: se você ficar, o seu salário sobe {0}%. Hoje mesmo.', 'I already spoke to the board: if you stay, your salary goes up {0}%. Today.', 'Ya hablé con la directiva: si te quedas, tu sueldo sube un {0}%. Hoy mismo.', 'Ho già parlato con la dirigenza: se resti, il tuo stipendio sale del {0}%. Oggi stesso.', 'J’ai déjà parlé à la direction : si tu restes, ton salaire augmente de {0} %. Dès aujourd’hui.'),
    f4: X('Pensa bem. Lá fora você recomeça do banco. Aqui o time é seu.', 'Think it over. Out there you start again from the bench. Here the team is yours.', 'Piénsalo bien. Afuera vuelves a empezar desde el banco. Aquí el equipo es tuyo.', 'Pensaci bene. Altrove riparti dalla panchina. Qui la squadra è tua.', 'Réfléchis bien. Ailleurs tu repars du banc. Ici l’équipe est à toi.'),
    qFica: X('O técnico pede que você fique', 'The coach asks you to stay', 'El técnico te pide que te quedes', 'Il mister ti chiede di restare', 'Le coach te demande de rester'),
    oFica: X('Ficar (salário +{0}%)', 'Stay (salary +{0}%)', 'Quedarse (sueldo +{0}%)', 'Restare (stipendio +{0}%)', 'Rester (salaire +{0} %)'),
    oSai: X('Manter o pedido de saída', 'Keep the request to leave', 'Mantener el pedido de salida', 'Confermare la richiesta di cessione', 'Maintenir la demande de départ'),
    fica1: X('Tá certo. Eu fico. Obrigado por brigar por mim.', 'All right. I am staying. Thanks for fighting for me.', 'Está bien. Me quedo. Gracias por pelear por mí.', 'Va bene. Resto. Grazie per aver lottato per me.', 'D’accord. Je reste. Merci de vous être battu pour moi.'),
    fica2: X('Era isso que eu queria ouvir. Agora volta lá e joga a sua bola.', 'That is what I wanted to hear. Now go back out there and play your game.', 'Eso quería escuchar. Ahora vuelve ahí y juega tu fútbol.', 'Era quello che volevo sentire. Ora torna là fuori e gioca il tuo calcio.', 'C’est ce que je voulais entendre. Maintenant retourne là-bas et joue ton football.'),
    sai1: X('Eu agradeço, de verdade. Mas a minha cabeça já está em outro lugar.', 'I am grateful, truly. But my head is already somewhere else.', 'Lo agradezco, de verdad. Pero mi cabeza ya está en otro lado.', 'La ringrazio, davvero. Ma la mia testa è già altrove.', 'Je vous remercie, vraiment. Mais ma tête est déjà ailleurs.'),
    sai2: X('Então eu aviso a diretoria. Na janela, se chegar proposta, ninguém segura você.', 'Then I will tell the board. In the window, if an offer comes, nobody holds you.', 'Entonces aviso a la directiva. En el mercado, si llega una oferta, nadie te retiene.', 'Allora avviso la dirigenza. Alla finestra, se arriva un’offerta, nessuno ti trattiene.', 'Alors je préviens la direction. Au mercato, si une offre arrive, personne ne te retient.'),
    sai3: X('Até lá você veste essa camisa e treina como todo mundo. Combinado?', 'Until then you wear this shirt and train like everyone else. Deal?', 'Hasta entonces vistes esta camiseta y entrenas como todos. ¿Trato hecho?', 'Fino ad allora indossi questa maglia e ti alleni come tutti. D’accordo?', 'D’ici là tu portes ce maillot et tu t’entraînes comme tout le monde. Entendu ?'),
    // sem peso: o técnico não segura
    n1: X('Entendi. Eu não vou segurar quem não quer estar aqui.', 'Understood. I will not hold anyone who does not want to be here.', 'Entendido. No voy a retener a quien no quiere estar aquí.', 'Capito. Non trattengo chi non vuole stare qui.', 'Compris. Je ne retiens pas quelqu’un qui ne veut pas être ici.'),
    n1b: X('Para ser sincero, com o que você vem jogando, eu nem vou discutir.', 'To be honest, with how you have been playing, I will not even argue.', 'Para ser sincero, con lo que vienes jugando, ni voy a discutir.', 'A essere sincero, per come stai giocando, non discuto nemmeno.', 'Pour être honnête, vu ce que tu joues en ce moment, je ne vais même pas discuter.'),
    n2: X('Vou levar o seu pedido à diretoria. Na próxima janela, se chegar proposta, a gente libera.', 'I will take your request to the board. In the next window, if an offer comes, we let you go.', 'Voy a llevar tu pedido a la directiva. En el próximo mercado, si llega una oferta, te liberamos.', 'Porto la tua richiesta alla dirigenza. Alla prossima finestra, se arriva un’offerta, ti lasciamo andare.', 'Je transmets ta demande à la direction. Au prochain mercato, si une offre arrive, on te libère.'),
    n3: X('Só te peço uma coisa: até lá, profissionalismo. Quem falta a jogo ou a treino paga caro.', 'I ask one thing: until then, professionalism. Whoever skips a match or training pays dearly.', 'Solo te pido una cosa: hasta entonces, profesionalismo. Quien falta a un partido o a un entrenamiento lo paga caro.', 'Ti chiedo una cosa sola: fino ad allora, professionalità. Chi salta una partita o un allenamento la paga cara.', 'Je te demande une seule chose : d’ici là, du professionnalisme. Celui qui sèche un match ou un entraînement le paie cher.'),
    n4: X('Pode deixar. Até o último dia eu jogo sério.', 'You have my word. I play seriously until the last day.', 'Cuenta con eso. Hasta el último día juego en serio.', 'Ci conti. Fino all’ultimo giorno gioco sul serio.', 'Comptez sur moi. Jusqu’au dernier jour, je joue sérieusement.'),
    // o empréstimo (ele forçou)
    e1: X('{0}, entra e fecha a porta.', '{0}, come in and close the door.', '{0}, entra y cierra la puerta.', '{0}, entra e chiudi la porta.', '{0}, entre et ferme la porte.'),
    e2j: X('Você pediu para sair e, desde então, faltou a jogo. Eu sei muito bem por quê.', 'You asked to leave and since then you have missed matches. I know very well why.', 'Pediste irte y, desde entonces, faltaste a partidos. Sé muy bien por qué.', 'Hai chiesto di andartene e da allora hai saltato delle partite. So benissimo perché.', 'Tu as demandé à partir et, depuis, tu as manqué des matchs. Je sais très bien pourquoi.'),
    e2t: X('Você pediu para sair e, desde então, não aparece para treinar. Eu sei muito bem por quê.', 'You asked to leave and since then you do not show up for training. I know very well why.', 'Pediste irte y, desde entonces, no apareces a entrenar. Sé muy bien por qué.', 'Hai chiesto di andartene e da allora non ti presenti agli allenamenti. So benissimo perché.', 'Tu as demandé à partir et, depuis, tu ne viens plus t’entraîner. Je sais très bien pourquoi.'),
    e3: X('Você quer forçar a saída. Conseguiu. Só que não do jeito que imaginava.', 'You want to force your way out. You got it. Just not the way you imagined.', 'Quieres forzar tu salida. Lo lograste. Solo que no como imaginabas.', 'Vuoi forzare la cessione. Ci sei riuscito. Solo non come immaginavi.|Vuoi forzare la cessione. Ci sei riuscita. Solo non come immaginavi.', 'Tu veux forcer ton départ. C’est réussi. Mais pas comme tu l’imaginais.'),
    e4: X('A diretoria decidiu: você vai ser emprestado até a próxima janela. Depois disso, está liberado.', 'The board has decided: you are going out on loan until the next window. After that, you are released.', 'La directiva decidió: te vas cedido hasta el próximo mercado. Después de eso, quedas libre.', 'La dirigenza ha deciso: vai in prestito fino alla prossima finestra. Dopo, sei svincolato.|La dirigenza ha deciso: vai in prestito fino alla prossima finestra. Dopo, sei svincolata.', 'La direction a tranché : tu pars en prêt jusqu’au prochain mercato. Ensuite, tu es libre.'),
    e5: X('Os clubes interessados estão na mesa. Escolhe um e arruma o seu armário.', 'The interested clubs are on the table. Pick one and clear out your locker.', 'Los clubes interesados están sobre la mesa. Elige uno y vacía tu casillero.', 'I club interessati sono sul tavolo. Scegline uno e svuota l’armadietto.', 'Les clubs intéressés sont sur la table. Choisis-en un et vide ton casier.'),
    e6: X('...Tá bom. Se é assim, é assim.', '...Fine. If that is how it is.', '...Está bien. Si es así, es así.', '...Va bene. Se è così, è così.', '...D’accord. Si c’est comme ça.'),
    // recusou a renovação e ficou
    r1: X('Você recusou a renovação e não assinou com ninguém. A diretoria ficou sem entender, e eu também.', 'You refused the renewal and signed with nobody. The board did not understand, and neither did I.', 'Rechazaste la renovación y no firmaste con nadie. La directiva no lo entendió, y yo tampoco.', 'Hai rifiutato il rinnovo e non hai firmato con nessuno. La dirigenza non ha capito, e nemmeno io.', 'Tu as refusé la prolongation et tu n’as signé nulle part. La direction n’a pas compris, et moi non plus.'),
    r2: X('O clube estendeu o seu vínculo por seis meses, com o salário 10% menor. É o que o regulamento permite.', 'The club extended your deal for six months, on 10% lower pay. It is what the rules allow.', 'El club extendió tu vínculo por seis meses, con el sueldo un 10% menor. Es lo que permite el reglamento.', 'Il club ha prolungato il tuo contratto di sei mesi, con lo stipendio più basso del 10%. È quello che consente il regolamento.', 'Le club a prolongé ton contrat de six mois, avec un salaire inférieur de 10 %. C’est ce que le règlement permet.'),
    r3cap: X('E a faixa de capitão volta para a minha gaveta. Capitão é quem quer ficar.', 'And the captain’s armband goes back in my drawer. A captain is someone who wants to stay.', 'Y el brazalete de capitán vuelve a mi cajón. Capitán es quien quiere quedarse.', 'E la fascia di capitano torna nel mio cassetto. Capitano è chi vuole restare.', 'Et le brassard de capitaine retourne dans mon tiroir. Un capitaine, c’est quelqu’un qui veut rester.'),
    r3: X('Você vai ter que reconquistar o seu lugar. Começa do banco.', 'You will have to win your place back. You start on the bench.', 'Vas a tener que reconquistar tu lugar. Empiezas en el banco.', 'Dovrai riconquistarti il posto. Parti dalla panchina.', 'Tu vas devoir regagner ta place. Tu commences sur le banc.'),
    r4: X('Entendido. Eu mostro em campo.', 'Understood. I will show it on the pitch.', 'Entendido. Lo demuestro en la cancha.', 'Capito. Lo dimostro in campo.', 'Compris. Je le montrerai sur le terrain.'),
    // a janela passou e ele ficou
    k1: X('A janela fechou e você continua aqui. Para mim, o assunto da saída acabou.', 'The window closed and you are still here. For me, the talk about leaving is over.', 'El mercado cerró y sigues aquí. Para mí, el tema de la salida terminó.', 'La finestra si è chiusa e sei ancora qui. Per me, il discorso della cessione è finito.', 'Le mercato est fermé et tu es toujours là. Pour moi, le sujet du départ est clos.'),
    k2: X('Cabeça aqui dentro. A torcida demora mais do que eu para esquecer.', 'Head in here. The fans take longer than I do to forget.', 'La cabeza aquí adentro. La hinchada tarda más que yo en olvidar.', 'Testa qui dentro. I tifosi ci mettono più di me a dimenticare.', 'La tête ici. Les supporters mettent plus de temps que moi à oublier.'),
    k3: X('Combinado. Vou recuperar a confiança de todo mundo.', 'Deal. I will win everyone’s trust back.', 'Trato hecho. Voy a recuperar la confianza de todos.', 'D’accordo. Riconquisterò la fiducia di tutti.', 'Entendu. Je vais regagner la confiance de tout le monde.'),
    // ---- a despedida (as legendas e as faixas)
    d1: X('O último dia de {0} no {1}', 'The last day of {0} at {1}', 'El último día de {0} en {1}', 'L’ultimo giorno di {0} al {1}', 'Le dernier jour de {0} à {1}'),
    d2bem: X('Os companheiros aplaudem. Vai fazer falta.', 'The teammates applaud. You will be missed.', 'Los compañeros aplauden. Se te va a extrañar.', 'I compagni applaudono. Mancherai.', 'Les coéquipiers applaudissent. Tu vas manquer.'),
    d2raiva: X('Ninguém estende a mão. O grupo não perdoou a saída forçada.', 'Nobody offers a hand. The group has not forgiven the forced exit.', 'Nadie tiende la mano. El grupo no perdonó la salida forzada.', 'Nessuno tende la mano. Il gruppo non ha perdonato l’addio forzato.', 'Personne ne tend la main. Le groupe n’a pas pardonné le départ forcé.'),
    d2frio: X('Poucos se despedem. O futebol aqui ficou devendo.', 'Few say goodbye. The football here fell short.', 'Pocos se despiden. El fútbol aquí quedó en deuda.', 'In pochi salutano. Il calcio qui è rimasto in debito.', 'Peu de gens disent au revoir. Le football, ici, est resté en dessous.'),
    d3bem: X('A torcida se despede de pé.', 'The fans say goodbye on their feet.', 'La hinchada se despide de pie.', 'I tifosi salutano in piedi.', 'Les supporters disent au revoir debout.'),
    d3raiva: X('A arquibancada cobra. A faixa diz tudo.', 'The stands are angry. The banner says it all.', 'La tribuna reclama. La bandera lo dice todo.', 'La curva contesta. Lo striscione dice tutto.', 'Les tribunes grondent. La banderole dit tout.'),
    d3frio: X('A arquibancada assiste em silêncio.', 'The stands watch in silence.', 'La tribuna mira en silencio.', 'Gli spalti guardano in silenzio.', 'Les tribunes regardent en silence.'),
    d4bem: X('Obrigado por tudo, {0}.', 'Thank you for everything, {0}.', 'Gracias por todo, {0}.', 'Grazie di tutto, {0}.', 'Merci pour tout, {0}.'),
    d4raiva: X('{0} sai pelo túnel sem olhar para trás.', '{0} leaves through the tunnel without looking back.', '{0} sale por el túnel sin mirar atrás.', '{0} esce dal tunnel senza voltarsi.', '{0} sort par le tunnel sans se retourner.'),
    d4frio: X('{0} vai embora de cabeça baixa.', '{0} leaves with head down.', '{0} se va con la cabeza baja.', '{0} se ne va a testa bassa.', '{0} s’en va la tête basse.'),
    fxBem: X('OBRIGADO, {0}!', 'THANK YOU, {0}!', '¡GRACIAS, {0}!', 'GRAZIE, {0}!', 'MERCI, {0} !'),
    fxRaiva: X('A CAMISA FICA. VOCÊ VAI.', 'THE SHIRT STAYS. YOU GO.', 'LA CAMISETA SE QUEDA. TÚ TE VAS.', 'LA MAGLIA RESTA. TU VAI.', 'LE MAILLOT RESTE. TOI, TU PARS.'),
    fxFrio: X('BOA SORTE, {0}.', 'GOOD LUCK, {0}.', 'SUERTE, {0}.', 'BUONA FORTUNA, {0}.', 'BONNE CHANCE, {0}.'),
    // (8.0.48, pedido do Herick) o pedido de EMPRÉSTIMO feito pelo jogador (menu do clube: Negociar)
    m1: X('{0}, eu queria pedir um empréstimo para outro clube. Preciso de mais minutos em campo.', '{0}, I would like to ask for a loan to another club. I need more minutes on the pitch.', '{0}, quería pedir una cesión a otro club. Necesito más minutos en la cancha.', '{0}, vorrei chiedere un prestito a un altro club. Ho bisogno di più minuti in campo.', '{0}, je voudrais demander un prêt dans un autre club. J’ai besoin de plus de minutes sur le terrain.'),
    mN1: X('Empréstimo? Você é peça deste time. Eu não abro mão de você agora.', 'A loan? You are a key part of this team. I am not giving you up now.', '¿Una cesión? Eres pieza de este equipo. No te suelto ahora.', 'Un prestito? Sei un pezzo di questa squadra. Non ti lascio andare adesso.', 'Un prêt ? Tu es une pièce de cette équipe. Je ne te lâche pas maintenant.'),
    mN2: X('Se a questão é espaço, ele se ganha no treino. A resposta é não.', 'If it is about space, you earn it in training. The answer is no.', 'Si el tema es el lugar, se gana en el entrenamiento. La respuesta es no.', 'Se il problema è lo spazio, si conquista in allenamento. La risposta è no.', 'Si c’est une question de place, elle se gagne à l’entraînement. La réponse est non.'),
    mN3: X('Entendi. Vou continuar trabalhando.', 'Understood. I will keep working.', 'Entendido. Voy a seguir trabajando.', 'Capito. Continuerò a lavorare.', 'Compris. Je vais continuer à travailler.'),
    mS1: X('Eu entendo. A concorrência aqui está grande e você precisa de jogo.', 'I understand. Competition here is tough and you need games.', 'Lo entiendo. La competencia aquí es grande y necesitas partidos.', 'Capisco. Qui la concorrenza è tanta e tu hai bisogno di giocare.', 'Je comprends. La concurrence est forte ici et tu as besoin de jouer.'),
    mS2: X('Falei com a diretoria: três clubes recebem você até a próxima janela, com 80% do salário.', 'I spoke to the board: three clubs will take you until the next window, on 80% of your salary.', 'Hablé con la directiva: tres clubes te reciben hasta el próximo mercado, con el 80% del sueldo.', 'Ho parlato con la dirigenza: tre club ti prendono fino alla prossima finestra, con l’80% dello stipendio.', 'J’ai parlé à la direction : trois clubs te prennent jusqu’au prochain mercato, avec 80 % du salaire.'),
    mQ: X('O que você responde?', 'What do you answer?', '¿Qué respondes?', 'Cosa rispondi?', 'Que réponds-tu ?'),
    mO1: X('Aceitar o empréstimo', 'Accept the loan', 'Aceptar la cesión', 'Accettare il prestito', 'Accepter le prêt'),
    mO2: X('Pensar melhor e ficar', 'Think it over and stay', 'Pensarlo mejor y quedarme', 'Pensarci meglio e restare', 'Y réfléchir et rester'),
    mA1: X('Aceito. Obrigado por liberar.', 'I accept. Thank you for letting me go.', 'Acepto. Gracias por dejarme ir.', 'Accetto. Grazie per avermi lasciato andare.', 'J’accepte. Merci de me laisser partir.'),
    mA2: X('Vai, joga e volta maior. A gente se fala na janela.', 'Go, play and come back bigger. We will talk in the window.', 'Ve, juega y vuelve más grande. Hablamos en el mercado.', 'Vai, gioca e torna più grande. Ci sentiamo alla finestra.', 'Va, joue et reviens plus grand. On se parle au mercato.'),
    mD1: X('Vou pensar melhor. Por enquanto eu fico.', 'I will think it over. For now I am staying.', 'Lo voy a pensar mejor. Por ahora me quedo.', 'Ci penso meglio. Per ora resto.', 'Je vais y réfléchir. Pour l’instant, je reste.'),
    mD2: X('Tudo bem. A porta continua aberta.', 'All right. The door stays open.', 'Está bien. La puerta sigue abierta.', 'Va bene. La porta resta aperta.', 'Très bien. La porte reste ouverte.'),
    pular: X('Pular', 'Skip', 'Saltar', 'Salta', 'Passer'),
  };

  // ============================================================================================ AS CONVERSAS COM O TÉCNICO
  async function conversa(tipo, K) {
    const prof = T(K.femT ? X('Professora', 'Coach', 'Profe', 'Mister', 'Coach') : X('Professor', 'Coach', 'Profe', 'Mister', 'Coach'));
    if (tipo === 'pedir') {
      await K.eu([fmt(T(TX.p1), prof)]);
      if (K.pct > 0) {
        await K.tec([T(TX.f1), T(K.capitao ? TX.f2cap : TX.f2gol), fmt(T(TX.f3), K.pct), T(TX.f4)]);
        const i = await K.escolher(T(TX.qFica), [fmt(T(TX.oFica), K.pct), T(TX.oSai)]);
        try { Mariposa.mostrar('historia'); } catch (er) { /* sem o aviso */ }   // (8.16.0) ficar (com aumento) ou sair mexe na carreira
        if (i === 0) { await K.eu([T(TX.fica1)]); await K.tec([T(TX.fica2)]); return 'fica'; }
        await K.eu([T(TX.sai1)]); await K.tec([T(TX.sai2), T(TX.sai3)]); return 'sai';
      }
      await K.tec([T(K.fraco ? TX.n1b : TX.n1), T(TX.n2), T(TX.n3)]); await K.eu([T(TX.n4)]); return 'sai';
    }
    if (tipo === 'pedirEmp') {                                         // (8.0.48) 'nao' = o técnico negou; 'emprestimo' = aceitou a oferta; 'desistiu' = preferiu ficar
      await K.eu([fmt(T(TX.m1), prof)]);
      if (K.nega) { await K.tec([T(TX.mN1), T(TX.mN2)]); await K.eu([T(TX.mN3)]); return 'nao'; }
      await K.tec([T(TX.mS1), T(TX.mS2)]);
      const i = await K.escolher(T(TX.mQ), [T(TX.mO1), T(TX.mO2)]);
      if (i === 0) try { Mariposa.mostrar('historia'); } catch (er) { /* sem o aviso */ }
      if (i === 0) { await K.eu([T(TX.mA1)]); await K.tec([T(TX.mA2)]); return 'emprestimo'; }
      await K.eu([T(TX.mD1)]); await K.tec([T(TX.mD2)]); return 'desistiu';
    }
    if (tipo === 'emprestimo') { await K.tec([fmt(T(TX.e1), K.nome), T(K.faltou ? TX.e2j : TX.e2t), G2(TX.e3), G2(TX.e4), T(TX.e5)]); await K.eu([T(TX.e6)]); return 'emprestimo'; }
    if (tipo === 'renovacao') { await K.tec([T(TX.r1), T(TX.r2), T(K.capitao ? TX.r3cap : TX.r3)].concat(K.capitao ? [T(TX.r3)] : [])); await K.eu([T(TX.r4)]); return 'ok'; }
    if (tipo === 'ficou') { await K.tec([T(TX.k1), T(TX.k2)]); await K.eu([T(TX.k3)]); return 'ok'; }
    return null;
  }

  // ============================================================================================ A DESPEDIDA NO ESTÁDIO
  function faixa(txt, fundo, borda, letra) {
    const c = document.createElement('canvas'); c.width = 640; c.height = 72; const g = c.getContext('2d');
    g.fillStyle = fundo; g.fillRect(0, 0, 640, 72); g.fillStyle = borda; g.fillRect(0, 0, 640, 6); g.fillRect(0, 66, 640, 6);
    g.fillStyle = letra; g.textAlign = 'center'; g.textBaseline = 'middle'; let px = 40; g.font = 'bold ' + px + 'px monospace';
    while (g.measureText(txt).width > 616 && px > 14) { px -= 2; g.font = 'bold ' + px + 'px monospace'; }   // a frase inteira cabe na faixa em qualquer idioma
    g.fillText(txt, 320, 37);
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter;
    return new THREE.Mesh(new THREE.PlaneGeometry(8.8, 0.99), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }));
  }
  // as poses que o festa.js não tem (aplicadas por cima da pose de pé)
  function poseExtra(A, t) {
    const m = A.m, f = t * 2 + A.fase, e = A.extra;
    if (e === 'cruzado') { m.bracoE.rotation.z = 0.62; m.bracoD.rotation.z = 0.62; m.bracoE.rotation.x = -0.5; m.bracoD.rotation.x = 0.5; usarCotovelo(m.bracoE, 0, 1.75); usarCotovelo(m.bracoD, 0, 1.75); usarCabeca(m, 0.08); }
    else if (e === 'triste') { usarCabeca(m, -0.5); m.corpo.rotation.z = 0.07; m.bracoE.rotation.z = 0.05; m.bracoD.rotation.z = 0.05 + Math.sin(f * 0.8) * 0.02; }
    else if (e === 'enxuga') { usarCabeca(m, -0.35); m.bracoD.rotation.z = 1.25; m.bracoD.rotation.x = 0.35; usarCotovelo(m.bracoD, 0, 2.0 + Math.sin(f * 1.6) * 0.08); }
    else if (e === 'aponta') { m.bracoD.rotation.z = 1.5 + Math.sin(f * 6) * 0.12; m.corpo.rotation.z = -0.1; usarCabeca(m, 0.1); }
    else if (e === 'curva') { const k = Math.max(0, Math.min(1, (t - (A.tExtra || 0)) / 0.8)), v = Math.sin(Math.min(1, k) * Math.PI * (t - (A.tExtra || 0) > 1.6 ? 0.5 : 0.5)); m.corpo.rotation.z = 0.5 * v; usarCabeca(m, -0.3 * v); m.bracoE.rotation.z = -0.15; m.bracoD.rotation.z = -0.15; }
    else if (e === 'cabisbaixo') { usarCabeca(m, -0.5); m.corpo.rotation.z = 0.1; }
  }
  async function cena(o) {
    const F = (await Fases.carregar('festa'))._fns, io = o.io, L = [], extras = [], tom = o.tom === 'raiva' || o.tom === 'frio' ? o.tom : 'bem';
    const semApitoAntes = window.__semApito; window.__semApito = true;
    try { montarPartida(o.cfg); kickoff(0); } finally { window.__semApito = semApitoAntes; window.__apitoPendente = false; }
    G.kickoffPending = null; G.state = 'menu'; snapCamera();
    const voltaHud = F.esconderHudPartida(); try { setLetterbox(true); } catch (e) { /* nada */ }
    const s = -1, HL = HALF_L, HW = HALF_W, zA = s * (HW + 4);               // a arquibancada principal fica do lado z negativo
    const hex = (c) => (typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c);
    const u = o.uni, ag = { camisa: u.calcao && u.calcao !== u.camisa ? hex(u.calcao) : '#23262d', listra: u.camisa, gola: u.camisa, calcao: '#23262d', meia: '#23262d', sola: '#111111', emblema: u.emblema, peito: null };
    const eu = F.jogador(L, ag, Object.assign({}, o.jog, { numero: '', nomeCamisa: '', manga: 1 })); F.pintarCoxas(eu.m, '#23262d');
    const ap = (i, g) => (typeof gerarAparencia === 'function' ? gerarAparencia(5200 + i * 53, g || 'M') : {});
    const colegas = [0, 1, 2, 3, 4, 5].map((i) => F.jogador(L, u, Object.assign({ numero: [4, 8, 10, 5, 7, 3][i] }, ap(i, o.genero === 'F' ? 'F' : 'M'))));
    const tec = F.deTerno(L, Object.assign({ genero: o.tecF ? 'F' : 'M' }, o.tec || ap(9, o.tecF ? 'F' : 'M')), '#1f2a44');
    const meus = new Set(L.map((A) => A.m));
    const esconde = (A, nao) => { A.m.raiz.visible = !nao; if (nao) meus.delete(A.m); else meus.add(A.m); };
    const p0 = (A, x, z, yaw, pose, extra) => { A.x = x; A.z = z; A.y = 0; A.yaw = A.olha = yaw; A.rota = null; A.pose = pose || 'pe'; A.extra = extra || null; A.tExtra = performance.now() / 1000; };
    for (const A of L) esconde(A, true);
    let plano = null, t0 = performance.now(), pular = false;
    const quadro = (rdt) => {
      const t = performance.now() / 1000, dt = Math.min(0.05, rdt || 0.016);
      F.esconderJogo(meus);
      for (const A of L) { if (!A.m.raiz.visible) continue; A.dy = 0; F.poseAtor(A, t, dt); if (A.extra && !(A.rota && A.rota.length)) poseExtra(A, t); else if (A.extra === 'cabisbaixo') { usarCabeca(A.m, -0.5); } }
      if (plano) { const k = (performance.now() - t0) / 1000 / (plano.dur || 1); if (typeof plano.fn === 'function') plano.fn(k); else F.cameraPlano(plano, k); }
    };
    const corta = (c) => { plano = c; t0 = performance.now(); };
    GANCHO_RENDER = quadro;
    const leg = document.createElement('div'); leg.id = 'sdLegenda';
    leg.style.cssText = 'position:fixed;left:50%;bottom:calc(13 * var(--avh, 1vh) + 10px);transform:translateX(-50%);z-index:60;max-width:86vw;padding:6px 14px;background:rgba(10,12,16,.72);color:#f4f4ec;font:700 15px/1.3 var(--font-display,monospace);letter-spacing:.04em;text-align:center;border-radius:4px;pointer-events:none';
    leg.hidden = true; (document.getElementById('raizJogo') || document.body).appendChild(leg);
    const legenda = (txt) => { leg.textContent = txt || ''; leg.hidden = !txt; };
    const btP = document.createElement('button'); btP.type = 'button'; btP.className = 'pxBtn'; btP.id = 'sdPular'; btP.textContent = T(TX.pular);
    btP.style.cssText = 'position:fixed;right:14px;left:auto;width:auto;top:calc(13 * var(--avh, 1vh) + 10px);z-index:61;padding:6px 14px';
    btP.onclick = () => { pular = true; try { io.preto(true, 160); } catch (e) { /* nada */ } }; (document.getElementById('raizJogo') || document.body).appendChild(btP);
    const espera = async (ms) => { const fim = performance.now() + ms; while (!pular && performance.now() < fim) await io.esperar(Math.min(80, fim - performance.now())); };
    const NOME = String(o.jog.nome || '').toUpperCase(), PARA_CAM = Math.atan2(1, 0), PARA_TORC = Math.atan2(-1, 0), LESTE = 0, OESTE = Math.PI;
    G.torcidaCena = tom === 'bem' ? 0.55 : tom === 'raiva' ? 0.35 : 0.12;
    try {
      // ------------------------------------------------------------------ 1 a entrada no gramado
      esconde(eu, false); p0(eu, -13, 1.5, LESTE, 'pe', tom === 'bem' ? null : 'cabisbaixo'); eu.rota = [[-2.2, 0]]; eu.vel = 1.9;
      corta({ p: [-12, 8.5, 17], p2: [-5, 4.2, 11], t: [-9, 1, 1], t2: [-3, 1.2, 0], dur: 4.6 }); legenda(fmt(T(TX.d1), o.jog.nome, o.clube.nome));
      await io.preto(false, 500); await espera(4300);
      // ------------------------------------------------------------------ 2 os companheiros e o técnico
      if (!pular) {
        await io.preto(true, 220);
        p0(eu, -1.9, 0, LESTE, tom === 'bem' ? 'acena' : 'pe', tom === 'bem' ? null : tom === 'raiva' ? 'cabisbaixo' : 'triste');
        const lug = [[1.7, -1.5], [1.7, 0], [1.7, 1.5], [3.0, -0.75], [3.0, 0.75], [3.0, 2.2]];
        const jeito = { bem: [['palmas'], ['palmas'], ['pe', 'enxuga'], ['palmas'], ['pe', 'triste'], ['acena']],
          raiva: [['pe', 'cruzado'], ['pe', 'aponta'], ['pe', 'cruzado'], ['pe', null, 1], ['pe', 'cruzado'], ['pe', null, 1]],
          frio: [['pe', 'cruzado'], ['palmas'], ['pe'], ['pe', 'cruzado'], ['pe'], ['pe', null, 1]] }[tom];
        colegas.forEach((A, i) => { esconde(A, false); p0(A, lug[i][0], lug[i][1], jeito[i][2] ? LESTE + (i % 2 ? 0.5 : -0.5) : OESTE, jeito[i][0], jeito[i][1] || null); });
        esconde(tec, false); p0(tec, 0.2, -2.3, tom === 'raiva' ? PARA_TORC : Math.atan2(2.3, -2.1), tom === 'bem' ? 'palmas' : 'pe', tom === 'bem' ? null : 'cruzado');
        corta({ p: [-3.6, 1.7, 7.4], p2: [-1.2, 1.55, 6.3], t: [0.2, 1.2, 0], t2: [0.6, 1.2, 0], dur: 5.2 }); legenda(T(tom === 'bem' ? TX.d2bem : tom === 'raiva' ? TX.d2raiva : TX.d2frio));
        await io.preto(false, 300); await espera(4900);
      }
      // ------------------------------------------------------------------ 3 a torcida e a faixa
      if (!pular) {
        await io.preto(true, 220);
        for (const A of L) esconde(A, true);
        const fx = tom === 'bem' ? faixa(fmt(T(TX.fxBem), NOME), hex(u.camisa) || '#c8352b', '#f2f2ee', '#f2f2ee') : tom === 'raiva' ? faixa(T(TX.fxRaiva), '#16171b', '#c8352b', '#f2f2ee') : faixa(fmt(T(TX.fxFrio), NOME), '#3a3f4a', '#8a8f98', '#e8e8e2');
        fx.position.set(0, 4.2, zA); fx.lookAt(0, 4.2, 0); scene.add(fx); extras.push(fx);
        if (tom === 'bem') { try { if (typeof bandeirasDaTorcida === 'function') { const band = bandeirasDaTorcida(0, (x, z) => z * s > HW && Math.abs(x) < 30, { x: 0, z: zA }, 12, 1); if (band) { scene.add(band.grupo); extras.push(band.grupo); } } } catch (e) { /* sem bandeiras */ } try { crowd.comemorar(0); } catch (e) { /* nada */ } }
        corta({ p: [-7, 2.6, s * (HW - 9)], p2: [6, 3.2, s * (HW - 9)], t: [-1, 4.3, zA], t2: [1, 4.3, zA], dur: 4.6 }); legenda(T(tom === 'bem' ? TX.d3bem : tom === 'raiva' ? TX.d3raiva : TX.d3frio));
        await io.preto(false, 300); await espera(4300);
      }
      // ------------------------------------------------------------------ 4 a saída
      if (!pular) {
        await io.preto(true, 220);
        esconde(eu, false);
        if (tom === 'bem') {
          p0(eu, 0, 0, PARA_TORC, 'acena'); try { crowd.comemorar(0); } catch (e) { /* nada */ }
          corta({ p: [1.4, 1.5, 4.2], p2: [0.5, 2.1, 5.6], t: [0, 1.5, 0], t2: [0, 2.8, zA], dur: 4.8 }); legenda(fmt(T(TX.d4bem), o.clube.nome));
          await io.preto(false, 300); await espera(2300); eu.pose = 'pe'; eu.extra = 'curva'; eu.tExtra = performance.now() / 1000; await espera(2300);
        } else {
          p0(eu, 1, 0.5, OESTE, 'pe', 'cabisbaixo'); eu.rota = [[-HL + 6, 2]]; eu.vel = 1.5;
          colegas.slice(0, 3).forEach((A, i) => { esconde(A, false); p0(A, 4 + i * 1.3, -2.5 - i * 0.4, tom === 'raiva' ? LESTE - 0.4 : OESTE + 0.3, 'pe', tom === 'raiva' ? 'cruzado' : null); });
          corta({ p: [7.5, 1.6, 4.2], p2: [6.5, 2.0, 5.0], t: [0, 1.2, 0.6], t2: [-6, 1.1, 1.4], dur: 4.8 }); legenda(fmt(T(tom === 'raiva' ? TX.d4raiva : TX.d4frio), o.jog.nome));
          await io.preto(false, 300); await espera(4600);
        }
        await io.preto(true, 500); legenda('');
      }
    } finally {
      try { await io.preto(true, pular ? 0 : 200); } catch (e) { /* nada */ }
      GANCHO_RENDER = null; G.torcidaCena = null; try { setLetterbox(false); } catch (e) { /* nada */ } voltaHud();
      leg.remove(); btP.remove();
      for (const e of extras) { try { scene.remove(e); } catch (er) { /* nada */ } F.descartar(e); }
      for (const A of L) { ATLETAS.delete(A.m); F.descartar(A.m.raiz); }
    }
    return { tom, pulou: pular };
  }
  window.FutebolJS.registrarFase({ id: 'saida', nome: 'Pedir para sair do clube', nucleoMinimo: '8.0.46', iniciar: async () => {}, cena, conversa, _tx: TX });
})();
