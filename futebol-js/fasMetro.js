/* =====================================================================
   FUTEBOL JS · fasMetro.js · (8.0.15) O FÃ QUE RECONHECE O JOGADOR NOS LUGARES DA CIDADE GRANDE
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'fasMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.fas): entrou(nome, R) ao entrar num lugar, tick(dt) e saiu().
   - Pedido do Herick: indo aos lugares (loja, salão, academia, restaurante, concessionária, imobiliária, hospital, lojinha do píer),
     de vez em quando alguém que está lá reconhece o jogador e começa uma cena: pede autógrafo, foto, um vídeo... 10 variações (FAS),
     cada uma com o seu jeito de pedir, de agradecer e de ficar chateado.
   - A CENA: o fã aparece num canto livre da sala (como quem já estava lá), leva um susto ("!" no balão em cima da cabeça), vem até
     o jogador, as duas falas dele, a escolha (atender / agora não), a ação (assinar, a selfie com flash, acenar para o vídeo do
     celular, o abraço e a foto, assinar a camisa do clube) e a despedida; depois ele sai pela porta.
     Atender: +popularidade no clube (o mesmo peso do autógrafo da chegada ao estádio). Dispensar: um pouco menos.
   - QUANDO: a partir de 2,5 s depois de entrar, com o jogador livre; 22% por entrada, no máximo uma cena por dia; nunca no 1º dia na
     cidade grande, nem com o jogador sem clube. As já vistas esperam as outras saírem antes de voltar (metro.fas.vistos).
   - Quem foi junto (companhia.js) fica parado onde está durante a cena (M.comp.prender).
   DESEMPENHO: um boneco a mais só durante a cena (descartado na saída), o celular e o papel são caixas pequenas presas na mão.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const cot = (b, ax, az) => { try { usarCotovelo(b, ax, az); } catch (e) { /* sem cotovelo */ } };
  const CHANCE = 0.22, ESPERA = 2.5;
  // (a academia fica de fora: a grade de andar não conhece as catracas e o balcão, e o fã parava dentro da catraca — revisor de cenas)
  // (o hospital também: a cadeira de rodas e as macas não estão na grade e o fã parava encostado nelas)
  const LUGARES = { mtLoja: 1, mtSalao: 1, mtRest: 1, mtConc: 1, mtImob: 1, mtPesca: 1, mtTatu: 1, mtJoia: 1, mtCassino: 1, mtEsporte: 1 };   // (8.0.49) a loja de esportes   // (8.0.44) o cassino: também dá para ser reconhecido lá dentro
  //   // (8.0.32) o estúdio de tatuagem e a loja de acessórios

  const TX = {
    fa: X('Fã', 'Fan', 'Fan', 'Tifoso', 'Fan'),
    oQue: X('O que você faz?', 'What do you do?', '¿Qué haces?', 'Cosa fai?', 'Que fais-tu ?'),
    sim: X('Claro, vamos lá!', 'Sure, let’s do it!', '¡Claro, vamos!', 'Certo, facciamolo!', 'Bien sûr, allons-y !'),
    simS: X('+ popularidade no clube', '+ popularity at the club', '+ popularidad en el club', '+ popolarità nel club', '+ popularité au club'),
    nao: X('Agora não dá, desculpa|Agora não dá, desculpa', 'Not now, sorry|Not now, sorry', 'Ahora no puedo, perdón|Ahora no puedo, perdón', 'Adesso non posso, scusa|Adesso non posso, scusa', 'Pas maintenant, désolé|Pas maintenant, désolée'),
    jogSim: X('Claro! É um prazer.', 'Of course! It’s a pleasure.', '¡Claro! Es un placer.', 'Certo! È un piacere.', 'Bien sûr ! Avec plaisir.'),
    jogNao: X('Hoje eu tô com pressa, me desculpa. Fica pra próxima?|Hoje eu tô com pressa, me desculpa. Fica pra próxima?', 'I’m in a hurry today, sorry. Next time?|I’m in a hurry today, sorry. Next time?', 'Hoy estoy apurado, perdóname. ¿La próxima?|Hoy estoy apurada, perdóname. ¿La próxima?', 'Oggi vado di fretta, scusami. La prossima volta?|Oggi vado di fretta, scusami. La prossima volta?', 'Je suis pressé aujourd’hui, désolé. La prochaine fois ?|Je suis pressée aujourd’hui, désolée. La prochaine fois ?'),
    susto: X('Não acredito!', 'No way!', '¡No lo puedo creer!', 'Non ci credo!', 'C’est pas vrai !'),
  };
  // as 10 variações. tipo: aut (papel), camisa (a camisa do clube), foto (selfie), video (o celular apontado), abraco (abraço e foto)
  //   quem: fem, idade ('a' adulto, 'i' idoso) · l1/l2: as duas falas · ok: o agradecimento · nao: quando o jogador dispensa
  //   {0} = o nome do jogador · {1} = o adversário do último jogo (só na 'gol')
  const FAS = [
    { id: 'guardanapo', tipo: 'aut', fem: false, idade: 'a',
      l1: X('Espera... você é o {0}? É você mesmo!|Espera... você é a {0}? É você mesma!', 'Wait... are you {0}? It’s really you!|Wait... are you {0}? It’s really you!', 'Espera... ¿eres {0}? ¡Eres tú de verdad!|Espera... ¿eres {0}? ¡Eres tú de verdad!', 'Aspetta... sei {0}? Sei proprio tu!|Aspetta... sei {0}? Sei proprio tu!', 'Attends... tu es {0} ? C’est vraiment toi !|Attends... tu es {0} ? C’est vraiment toi !'),
      l2: X('Assina esse guardanapo pra mim? É o único papel que eu tenho!', 'Will you sign this napkin for me? It’s the only paper I’ve got!', '¿Me firmas esta servilleta? ¡Es el único papel que tengo!', 'Mi firmi questo tovagliolo? È l’unica carta che ho!', 'Tu me signes cette serviette ? C’est le seul papier que j’ai !'),
      ok: X('Vou emoldurar! Um guardanapo emoldurado, imagina.', 'I’m framing it! A framed napkin, imagine that.', '¡La voy a enmarcar! Una servilleta enmarcada, imagínate.', 'Lo incornicio! Un tovagliolo incorniciato, pensa un po’.', 'Je vais l’encadrer ! Une serviette encadrée, tu imagines.'),
      nao: X('Ah... tudo bem. Eu entendo. Boa sorte no próximo jogo!', 'Oh... that’s okay. I understand. Good luck next match!', 'Ah... está bien. Entiendo. ¡Suerte en el próximo partido!', 'Ah... va bene. Capisco. In bocca al lupo per la prossima partita!', 'Ah... d’accord. Je comprends. Bonne chance pour le prochain match !') },
    { id: 'selfie', tipo: 'foto', fem: true, idade: 'a',
      l1: X('Gente, gente! É o {0}! Ai, meu coração!|Gente, gente! É a {0}! Ai, meu coração!', 'Oh my gosh! It’s {0}! My heart!|Oh my gosh! It’s {0}! My heart!', '¡Ay, ay! ¡Es {0}! ¡Mi corazón!|¡Ay, ay! ¡Es {0}! ¡Mi corazón!', 'Oddio, oddio! È {0}! Il mio cuore!|Oddio, oddio! È {0}! Il mio cuore!', 'Oh là là ! C’est {0} ! Mon cœur !|Oh là là ! C’est {0} ! Mon cœur !'),
      l2: X('Tira uma selfie comigo? Minha mãe não vai acreditar.', 'Will you take a selfie with me? My mom won’t believe it.', '¿Te sacas una selfie conmigo? Mi mamá no lo va a creer.', 'Ti fai un selfie con me? Mia madre non ci crederà.', 'Tu fais un selfie avec moi ? Ma mère ne va pas me croire.'),
      ok: X('Ficou perfeita! Já é meu papel de parede.', 'It came out perfect! It’s already my wallpaper.', '¡Salió perfecta! Ya es mi fondo de pantalla.', 'È venuta perfetta! È già il mio sfondo.', 'Elle est parfaite ! C’est déjà mon fond d’écran.'),
      nao: X('Poxa... tá bom. Mas eu continuo torcendo, viu?', 'Aw... okay. But I’m still rooting for you, alright?', 'Uf... bueno. Pero sigo alentándote, ¿eh?', 'Uffa... va bene. Ma continuo a fare il tifo, eh?', 'Oh... bon. Mais je continue à te soutenir, hein ?') },
    { id: 'camisa', tipo: 'camisa', fem: false, idade: 'a',
      l1: X('Eu saí de casa com a camisa do time e dei de cara com você. Isso é sinal!', 'I left home in the club shirt and ran right into you. It’s a sign!', 'Salí de casa con la camiseta del club y me topé contigo. ¡Es una señal!', 'Sono uscito di casa con la maglia della squadra e ti ho incontrato. È un segno!', 'Je suis sorti avec le maillot du club et je tombe sur toi. C’est un signe !'),
      l2: X('Assina aqui nas costas? Bem em cima do número!', 'Will you sign the back? Right over the number!', '¿Me firmas en la espalda? ¡Justo encima del número!', 'Me la firmi sulla schiena? Proprio sopra il numero!', 'Tu signes dans le dos ? Juste au-dessus du numéro !'),
      ok: X('Essa camisa nunca mais vai pra máquina de lavar. Nunca!', 'This shirt is never going in the washing machine again. Never!', '¡Esta camiseta nunca más va al lavarropas! ¡Nunca!', 'Questa maglia non finirà mai più in lavatrice. Mai!', 'Ce maillot ne passera plus jamais à la machine. Jamais !'),
      nao: X('Tá bom, tá bom. Eu volto no estádio e tento lá!', 'Okay, okay. I’ll try again at the stadium!', 'Está bien, está bien. ¡Lo intento de nuevo en el estadio!', 'Va bene, va bene. Ci riprovo allo stadio!', 'D’accord, d’accord. Je retente au stade !') },
    { id: 'timido', tipo: 'aut', fem: true, idade: 'a',
      l1: X('Desculpa incomodar... você é o {0}, né? Eu tava criando coragem faz cinco minutos.|Desculpa incomodar... você é a {0}, né? Eu tava criando coragem faz cinco minutos.', 'Sorry to bother you... you’re {0}, right? I’ve been working up the courage for five minutes.|Sorry to bother you... you’re {0}, right? I’ve been working up the courage for five minutes.', 'Perdón que te moleste... eres {0}, ¿no? Hace cinco minutos que juntaba coraje.|Perdón que te moleste... eres {0}, ¿no? Hace cinco minutos que juntaba coraje.', 'Scusa il disturbo... sei {0}, vero? Sono cinque minuti che mi faccio coraggio.|Scusa il disturbo... sei {0}, vero? Sono cinque minuti che mi faccio coraggio.', 'Désolée de te déranger... tu es {0}, c’est ça ? Ça fait cinq minutes que je prends mon courage à deux mains.|Désolée de te déranger... tu es {0}, c’est ça ? Ça fait cinq minutes que je prends mon courage à deux mains.'),
      l2: X('Pode assinar meu caderno? Só se não for atrapalhar...', 'Could you sign my notebook? Only if it’s no trouble...', '¿Puedes firmar mi cuaderno? Solo si no es molestia...', 'Puoi firmare il mio quaderno? Solo se non disturbo...', 'Tu peux signer mon carnet ? Seulement si ça ne dérange pas...'),
      ok: X('Obrigada! Obrigada mesmo! Ai, eu tô tremendo.', 'Thank you! Thank you so much! Oh, I’m shaking.', '¡Gracias! ¡De verdad, gracias! Ay, estoy temblando.', 'Grazie! Grazie davvero! Oddio, sto tremando.', 'Merci ! Merci vraiment ! Oh, je tremble.'),
      nao: X('Não, imagina, desculpa eu. Bom dia pra você!', 'No, no, my bad. Have a good day!', 'No, nada, perdón yo. ¡Que tengas buen día!', 'No, figurati, scusami tu. Buona giornata!', 'Non, non, c’est moi qui m’excuse. Bonne journée !') },
    { id: 'video', tipo: 'video', fem: false, idade: 'a',
      l1: X('Meu irmão é seu fã número um. Número um mesmo, tem pôster e tudo.', 'My brother is your number one fan. Truly number one, posters and everything.', 'Mi hermano es tu fan número uno. Número uno de verdad, tiene póster y todo.', 'Mio fratello è il tuo fan numero uno. Numero uno davvero, ha il poster e tutto.', 'Mon frère est ton fan numéro un. Vraiment numéro un, il a des posters et tout.'),
      l2: X('Grava um "alô" pra ele? Só um tchauzinho pro celular!', 'Will you record a "hi" for him? Just a little wave to the phone!', '¿Le grabas un "hola"? ¡Solo un saludito al celular!', 'Gli registri un "ciao"? Solo un salutino al telefono!', 'Tu lui enregistres un « coucou » ? Juste un petit signe au téléphone !'),
      ok: X('Ele vai surtar! Vai assistir umas mil vezes.', 'He’s going to freak out! He’ll watch it a thousand times.', '¡Se va a volver loco! Lo va a ver mil veces.', 'Impazzirà! Lo guarderà mille volte.', 'Il va devenir fou ! Il va le regarder mille fois.'),
      nao: X('Ah, beleza. Eu conto pra ele que vi você, pelo menos.|Ah, beleza. Eu conto pra ele que vi você, pelo menos.', 'Ah, alright. At least I’ll tell him I saw you.|Ah, alright. At least I’ll tell him I saw you.', 'Ah, bueno. Al menos le cuento que te vi.|Ah, bueno. Al menos le cuento que te vi.', 'Ah, va bene. Almeno gli racconto che ti ho visto.|Ah, va bene. Almeno gli racconto che ti ho visto.', 'Ah, d’accord. Au moins, je lui dirai que je t’ai vu.|Ah, d’accord. Au moins, je lui dirai que je t’ai vue.') },
    { id: 'vovo', tipo: 'foto', fem: true, idade: 'i',
      l1: X('Meu filho, você não é aquele jogador da televisão?|Minha filha, você não é aquela jogadora da televisão?', 'Dear, aren’t you that player from the television?|Dear, aren’t you that player from the television?', 'Hijo, ¿no eres ese jugador de la televisión?|Hija, ¿no eres esa jugadora de la televisión?', 'Figliolo, non sei quel giocatore della televisione?|Figliola, non sei quella giocatrice della televisione?', 'Mon petit, tu n’es pas ce joueur de la télévision ?|Ma petite, tu n’es pas cette joueuse de la télévision ?'),
      l2: X('Meu neto tem seu pôster no quarto. Tira uma foto com essa velhinha?', 'My grandson has your poster in his room. Will you take a photo with this old lady?', 'Mi nieto tiene tu póster en el cuarto. ¿Te sacas una foto con esta viejita?', 'Mio nipote ha il tuo poster in camera. Fai una foto con questa vecchietta?', 'Mon petit-fils a ton poster dans sa chambre. Tu fais une photo avec la vieille dame ?'),
      ok: X('Que gentileza! Vou mostrar pro meu neto no almoço de domingo.', 'How kind! I’ll show my grandson at Sunday lunch.', '¡Qué amabilidad! Se la voy a mostrar a mi nieto en el almuerzo del domingo.', 'Che gentilezza! La mostrerò a mio nipote al pranzo della domenica.', 'Comme c’est gentil ! Je vais la montrer à mon petit-fils au déjeuner du dimanche.'),
      nao: X('Tá certo, tá certo. Vai com Deus, viu?', 'Alright, alright. Go with God, okay?', 'Está bien, está bien. Ve con Dios, ¿eh?', 'Va bene, va bene. Vai con Dio, eh?', 'D’accord, d’accord. Que Dieu te garde, hein ?') },
    { id: 'rival', tipo: 'aut', fem: false, idade: 'a',
      l1: X('Eu torço pro rival, tá? Não vou mentir. Mas reconheço craque quando vejo.', 'I support the rivals, okay? Not going to lie. But I know a star when I see one.', 'Yo soy hincha del rival, ¿eh? No voy a mentir. Pero reconozco a un crack cuando lo veo.', 'Io tifo per i rivali, eh? Non mentirò. Ma riconosco un campione quando lo vedo.', 'Je supporte le rival, hein ? Je ne vais pas mentir. Mais je reconnais une star quand j’en vois une.'),
      l2: X('Assina aqui? Eu escondo do grupo da torcida.', 'Will you sign here? I’ll hide it from my supporters’ group.', '¿Me firmas acá? Lo escondo del grupo de la hinchada.', 'Me lo firmi qui? Lo nascondo al gruppo della curva.', 'Tu signes ici ? Je le cacherai à mon groupe de supporters.'),
      ok: X('Valeu! No clássico eu vou torcer contra, mas com respeito.', 'Thanks! In the derby I’ll root against you, but respectfully.', '¡Gracias! En el clásico voy a hinchar en contra, pero con respeto.', 'Grazie! Nel derby tiferò contro, ma con rispetto.', 'Merci ! Au derby, je serai contre toi, mais avec respect.'),
      nao: X('Haha, justo! Rival não merece mesmo. Até o clássico!', 'Haha, fair enough! A rival doesn’t deserve it anyway. See you at the derby!', '¡Jaja, justo! Un rival no se lo merece. ¡Nos vemos en el clásico!', 'Haha, giusto! Un rivale non se lo merita. Ci vediamo al derby!', 'Haha, c’est de bonne guerre ! Un rival ne le mérite pas. À bientôt au derby !') },
    { id: 'gol', tipo: 'foto', fem: false, idade: 'a',
      l1: X('Aquele jogo contra o {1}! Eu tava no estádio, gritei até ficar sem voz.', 'That match against {1}! I was at the stadium, I screamed until I lost my voice.', '¡Ese partido contra {1}! Estaba en el estadio, grité hasta quedarme sin voz.', 'Quella partita contro il {1}! Ero allo stadio, ho urlato fino a perdere la voce.', 'Ce match contre {1} ! J’étais au stade, j’ai crié jusqu’à perdre ma voix.'),
      l2: X('Tira uma foto comigo? Pra provar que eu conheci você!|Tira uma foto comigo? Pra provar que eu conheci você!', 'Will you take a photo with me? To prove I met you!|Will you take a photo with me? To prove I met you!', '¿Te sacas una foto conmigo? ¡Para probar que te conocí!|¿Te sacas una foto conmigo? ¡Para probar que te conocí!', 'Fai una foto con me? Per dimostrare che ti ho conosciuto!|Fai una foto con me? Per dimostrare che ti ho conosciuto!', 'Tu fais une photo avec moi ? Pour prouver que je t’ai rencontré !|Tu fais une photo avec moi ? Pour prouver que je t’ai rencontrée !'),
      ok: X('Agora ninguém duvida! Valeu, craque!', 'Now nobody will doubt me! Thanks, star!', '¡Ahora nadie duda! ¡Gracias, crack!', 'Adesso nessuno ci dubita! Grazie, campione!', 'Maintenant, personne ne doutera ! Merci, la star !'),
      nao: X('Tranquilo. Mas aquele jogo eu nunca vou esquecer!', 'No worries. But I’ll never forget that match!', 'Tranquilo. ¡Pero ese partido no lo voy a olvidar nunca!', 'Tranquillo. Ma quella partita non la dimenticherò mai!', 'Pas de souci. Mais ce match, je ne l’oublierai jamais !') },
    { id: 'cracha', tipo: 'aut', fem: true, idade: 'a',
      l1: X('Psiu! Eu trabalho aqui, não posso largar o posto... mas é você!', 'Psst! I work here, I can’t leave my station... but it’s you!', '¡Psst! Trabajo aquí, no puedo dejar mi puesto... ¡pero eres tú!', 'Psst! Lavoro qui, non posso lasciare il posto... ma sei tu!', 'Psst ! Je travaille ici, je ne peux pas quitter mon poste... mais c’est toi !'),
      l2: X('Assina rapidinho no verso do meu crachá? O chefe não pode ver!', 'Quickly sign the back of my badge? The boss can’t see!', '¿Me firmas rapidito atrás de la credencial? ¡El jefe no puede ver!', 'Mi firmi veloce dietro il badge? Il capo non deve vedere!', 'Tu signes vite fait au dos de mon badge ? Le patron ne doit pas voir !'),
      ok: X('Pronto, guardado! Melhor crachá da empresa.', 'Done, tucked away! Best badge in the company.', '¡Listo, guardado! La mejor credencial de la empresa.', 'Fatto, nascosto! Il miglior badge dell’azienda.', 'Voilà, rangé ! Le meilleur badge de la boîte.'),
      nao: X('Entendi, entendi. Eu volto pro trabalho então. Bom passeio!', 'Got it, got it. Back to work for me then. Enjoy your visit!', 'Entendido, entendido. Vuelvo al trabajo entonces. ¡Buen paseo!', 'Capito, capito. Torno al lavoro allora. Buona passeggiata!', 'Compris, compris. Je retourne au travail alors. Bonne visite !') },
    { id: 'abraco', tipo: 'abraco', fem: true, idade: 'a',
      l1: X('Não acredito, não acredito! Eu acompanho você desde o primeiro jogo profissional!', 'I can’t believe it, I can’t believe it! I’ve followed you since your first professional match!', '¡No lo puedo creer, no lo puedo creer! ¡Te sigo desde tu primer partido profesional!', 'Non ci credo, non ci credo! Ti seguo dalla tua prima partita da professionista!', 'C’est pas vrai, c’est pas vrai ! Je te suis depuis ton premier match pro !'),
      l2: X('Posso te dar um abraço? E uma foto? Desculpa, eu tô emocionada!', 'Can I give you a hug? And a photo? Sorry, I’m emotional!', '¿Te puedo dar un abrazo? ¿Y una foto? ¡Perdón, estoy emocionada!', 'Posso abbracciarti? E una foto? Scusa, sono emozionata!', 'Je peux te faire un câlin ? Et une photo ? Désolée, je suis émue !'),
      ok: X('Esse foi o melhor dia do meu ano. Sério!', 'That was the best day of my year. Seriously!', 'Este fue el mejor día de mi año. ¡En serio!', 'Questo è stato il giorno più bello del mio anno. Sul serio!', 'C’était le plus beau jour de mon année. Sérieux !'),
      nao: X('Tá bom... eu espero o próximo encontro, então!', 'Okay... I’ll wait for next time, then!', 'Bueno... ¡espero el próximo encuentro, entonces!', 'Va bene... aspetto il prossimo incontro, allora!', 'D’accord... j’attendrai la prochaine fois, alors !') },
  ];

  function criar(C) {
    // C = { api, M, t, dd, mt, info, SB, card, acao, gravar }
    const api = C.api, S = () => api.S();
    const V = { pend: null, A: null, R: null, nav: null, rota: null, cena: false, objs: [], poseJ: null, ocultos: [], tQuadro: 0 };
    const fmt = (k, ...a) => { let s = C.t(k); a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };
    const nomeJ = () => { try { return api.nomeJog ? api.nomeJog() : (PERSONAGEM && PERSONAGEM.nome) || ''; } catch (e) { return ''; } };
    const ultimoJogo = () => { try { const sb = C.SB(), R = sb && sb.resenha ? sb.resenha() : null; return R && R.hist && R.hist.length ? R.hist[R.hist.length - 1] : null; } catch (e) { return null; } };

    function entrou(nome, R) {
      V.pend = null; if (!LUGARES[nome] || !R || !R.lim) return;
      const d = C.dd(), m = C.mt(), I = C.info(); if (!I || !I.contratado || !m.ativa) return;
      const F = (m.fas = m.fas || { dia: 0, vistos: [], d0: d.dia }); if (F.d0 == null) F.d0 = d.dia;
      if (F.dia === d.dia || d.dia === F.d0 || C.M.forcaFa === false) return;                      // uma por dia; nunca no 1º dia
      if (!C.M.forcaFa && Math.random() >= CHANCE) return;
      V.pend = { nome, R, t: ESPERA };
    }
    // (o lugar foi desmontado no meio da cena: solta tudo na hora; a cena que estava esperando um cartão fica sem efeito)
    function saiu() { V.pend = null; if (V.cena) { V.cena = false; V.morta = true; try { api.camCena(null); } catch (e) { /* nada */ } if (C.M.comp && C.M.comp.prender) C.M.comp.prender(false); } limpar(); }
    function sortear() {
      const m = C.mt(), F = m.fas, ult = ultimoJogo(), temGol = !!(ult && ult.adv && ult.nos > ult.eles);
      const mdo = !!(C.SB() && C.SB().mdoAtivo && C.SB().mdoAtivo()); let L = FAS.filter((f) => (f.id !== 'gol' || temGol) && (!f.mdo || mdo)); if (mdo && Math.random() < 0.6 && L.some((f) => f.mdo && F.vistos.indexOf(f.id) < 0)) L = L.filter((f) => f.mdo);   // (8.5.2) o melhor do mundo tem fãs próprios
      if (typeof C.M.forcaFa === 'string') { const f = L.find((x) => x.id === C.M.forcaFa); if (f) return { f, adv: ult ? ult.adv : '' }; }
      const novas = L.filter((f) => F.vistos.indexOf(f.id) < 0); if (novas.length) L = novas; else F.vistos = [];
      return { f: L[Math.floor(Math.random() * L.length)], adv: ult ? ult.adv : '' };
    }
    // o boneco do fã: adulto ou idoso, as cores do clube na 'camisa'
    function criarFa(f) {
      const I = C.info(), uni = (I && I.time && I.time.uni) || ['#c8352b', '#f2f2ee'], seed = 1200 + Math.floor(Math.random() * 600), ap = api.apFixa(seed, f.fem ? 'F' : 'M');
      if (f.idade === 'i') ap.cabelo = '#d8d8d4';
      const cores = f.tipo === 'camisa' ? [uni[0], '#1c1c1f', uni[1] || '#f2f2ee', '#f2f2ee'] : null, roupa = f.tipo === 'camisa' ? 0 : seed % 20;
      const A = api.criarNPCFixo(ap, f.fem, roupa, cores || [['#2a64b8', '#c8352b', '#3a7a5a', '#e8742a', '#7a4ab0'][seed % 5], '#2a2a2e', '#f2f2ee', '#f2f2ee']);
      A.vel = 1.35; A.tipo = 'faMetro'; const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.faMetro = { A, nome: C.t(TX.fa), voz: f.fem ? 0 : 3 }; return A;
    }
    // um objeto na mão (preso no antebraço, com o cotovelo ligado): saindo da mão, nunca escondido dentro dela (revisor de cenas)
    //   cel: em pé, saindo do punho · papel / caderno: apoiado em cima da mão · camisa: dobrada, cor de contraste · caneta: ponta para baixo
    function naMao(A, tipo, lado) {
      const G = new api.Geo(), I = C.info(), uni = (I && I.time && I.time.uni) || ['#c8352b', '#f2f2ee'];
      let y = -0.4;
      if (tipo === 'cel') { G.box(0.03, 0.16, 0.085, '#1c1c1f', 0, 0, 0); G.box(0.004, 0.13, 0.07, '#7ab0e8', 0.017, 0, 0); y = -0.39; }
      else if (tipo === 'camisa') G.box(0.07, 0.3, 0.26, uni[1] && uni[1] !== uni[0] ? uni[1] : '#f4f4ec', 0, 0, 0);
      else if (tipo === 'caneta') { G.box(0.018, 0.14, 0.018, '#1c1c1f', 0, 0, 0); G.box(0.02, 0.03, 0.02, '#f2c230', 0, 0.06, 0); y = -0.4; }
      else { G.box(0.09, 0.26, 0.2, '#ffffff', 0, 0, 0); G.box(0.094, 0.07, 0.14, '#3a5a8a', 0, 0.06, 0); y = -0.5; }   // um bloquinho (visível de qualquer lado)
      const o = G.malha(api.MAT), b = lado === 'E' ? A.m.bracoE : A.m.bracoD; cot(b, 0.001, 0.001); (b.cotovelo || b).add(o); o.position.set(0.05, b.cotovelo ? y : y - 0.28, 0); V.objs.push(o); return o;
    }
    // o bloquinho na frente da barriga, no meio do corpo (como o caderno da tímida: do lado da câmera, nunca entre os dois corpos)
    function naBarriga(A) { const G = new api.Geo(); G.box(0.05, 0.26, 0.2, '#ffffff', 0, 0, 0); G.box(0.054, 0.07, 0.14, '#3a5a8a', 0, 0.06, 0); const o = G.malha(api.MAT); A.m.corpo.add(o); o.position.set(0.24, 0.98, 0); o.rotation.z = -0.5; V.objs.push(o); return o; }
    function soltarObj() { for (const o of V.objs) { if (o.parent) o.parent.remove(o); try { o.geometry.dispose(); } catch (e) { /* nada */ } } V.objs = []; }
    // os frequentadores entre a câmera e os dois (ou colados neles) somem durante a cena (como o limparQuadro da academia)
    function limparQuadro() {
      const s = S(), c = s.camCena, A = V.A, J = s.jog; if (!c || typeof c !== 'object' || !A || !s.npcs) return;
      const comp = C.M.comp && C.M.comp.ator && C.M.comp.ator(), mx = (A.x + J.x) / 2, mz = (A.z + J.z) / 2, vx = mx - c.px, vz = mz - c.pz, n2 = vx * vx + vz * vz || 1;
      for (const a of s.npcs) {
        if (!a || a === A || a === J || a === comp || !a.m || !s.meus.has(a.m)) continue;
        const t = ((a.x - c.px) * vx + (a.z - c.pz) * vz) / n2, px = c.px + vx * t, pz = c.pz + vz * t, d = Math.hypot(a.x - px, a.z - pz);
        const tapa = (t > -0.05 && t < 1.05 && d < 0.8) || Math.hypot(a.x - c.px, a.z - c.pz) < 1.3 || Math.hypot(a.x - A.x, a.z - A.z) < 0.75 || Math.hypot(a.x - J.x, a.z - J.z) < 0.75;
        if (tapa) { s.meus.delete(a.m); if (a.blob) a.blob.visible = false; V.ocultos.push(a); }
      }
    }
    function mostrarOcultos() { const s = S(); for (const a of V.ocultos) { if (s && s.meus && a.m && a.m.raiz && a.m.raiz.parent && !a.oculto) { s.meus.add(a.m); if (a.blob) a.blob.visible = true; } } V.ocultos = []; }
    function cam(c) { api.camCena(c); limparQuadro(); }
    function limpar() {
      soltarObj(); mostrarOcultos(); const s = S(), J = s && s.jog; if (J && V.poseJ && J.poseFn === V.poseJ) { J.poseFn = null; pose(J, null); } V.poseJ = null;
      if (V.A) { try { api.descartarPessoa(V.A); } catch (e) { /* já saiu */ } } V.A = null; V.rota = null;
      if (s && s.falantesExtra) delete s.falantesExtra.faMetro;
    }
    // andar até um ponto pela grade do companhia.js, contornando o jogador (bloq) (devolve quando chega; desiste em 6 s)
    function ir(A, x, z, evita) {
      return new Promise((res) => {
        const J = S().jog, r = V.nav ? V.nav.caminho(A.x, A.z, x, z, evita ? { x: J.x, z: J.z, r: 0.75 } : null) || V.nav.caminho(A.x, A.z, x, z) : null; V.rota = r && r.length ? r : [{ x, z }]; V.fimIr = res; V.tIr = 6;
      });
    }
    function passo(dt) {
      const A = V.A; if (!A || !V.rota) { if (A) A.andando = false; return; }
      V.tIr -= dt; const p = V.rota[0], dx = p.x - A.x, dz = p.z - A.z, d = Math.hypot(dx, dz), st = (A.vel || 1.3) * dt;
      if (d <= st || V.tIr <= 0) { if (V.tIr <= 0) { const q = V.rota[V.rota.length - 1]; A.x = q.x; A.z = q.z; V.rota = []; } else { A.x = p.x; A.z = p.z; V.rota.shift(); } }
      else { A.x += dx / d * st; A.z += dz / d * st; A.yaw = A.yawAlvo = yawPara(dx, dz); }
      A.andando = V.rota.length > 0;
      if (!V.rota.length) { V.rota = null; A.andando = false; const f = V.fimIr; V.fimIr = null; if (f) f(); }
    }
    const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
    const olhar = (A, B) => { A.yaw = A.yawAlvo = yawPara(B.x - A.x, B.z - A.z); };   // vira na hora (o boneco de fora não gira sozinho até o yawAlvo)
    // a câmera não pode nascer dentro de um móvel nem ter parede/vidro colado na frente (os primeiros 1,4 m do caminho até o alvo)
    function camLivre(px, pz, tx, tz) {
      const col = (V.R && V.R.col) || [], dentro = (x, z) => col.some((b) => x > b.x0 - 0.15 && x < b.x1 + 0.15 && z > b.z0 - 0.15 && z < b.z1 + 0.15);
      if (col.some((b) => px > b.x0 - 0.5 && px < b.x1 + 0.5 && pz > b.z0 - 0.5 && pz < b.z1 + 0.5)) return false;   // (a câmera longe meio metro de qualquer móvel: o encosto de um banco tapava a tela)
      const dx = tx - px, dz = tz - pz, L = Math.hypot(dx, dz) || 1;
      for (let k = 0.1; k < Math.min(1.4, L - 0.5); k += 0.2) if (dentro(px + dx / L * k, pz + dz / L * k)) return false;
      return true;
    }
    function dentroSala(px, pz) { const L = V.R.lim; return { px: clamp(px, L.x0 + 0.4, L.x1 - 0.4), pz: clamp(pz, L.z0 + 0.4, L.z1 - 0.4) }; }
    // a câmera de lado para os dois, a dist do meio (troca de lado e chega mais perto se a primeira opção for bloqueada)
    function camDois(A, J, dist, alt, minPerto) {
      const mx = (A.x + J.x) / 2, mz = (A.z + J.z) / 2, dx = A.x - J.x, dz = A.z - J.z, n = Math.hypot(dx, dz) || 1, L = V.R.lim, nx = -dz / n, nz = dx / n;
      let best = null;
      for (const k of [1, 0.8, 0.62]) for (const sg of [1, -1]) {
        const px0 = mx + nx * sg * dist * k, pz0 = mz + nz * sg * dist * k, fora = Math.max(0, L.x0 + 0.4 - px0, px0 - L.x1 + 0.4) + Math.max(0, L.z0 + 0.4 - pz0, pz0 - L.z1 + 0.4), q = dentroSala(px0, pz0);
        const perto = Math.min(Math.hypot(q.px - A.x, q.pz - A.z), Math.hypot(q.px - J.x, q.pz - J.z)), cq = Math.abs(((q.px - mx) * dx + (q.pz - mz) * dz) / ((Math.hypot(q.px - mx, q.pz - mz) || 1) * n)), nota = fora * 3 + (camLivre(q.px, q.pz, mx, mz) ? 0 : 5) + (1 - k) + (perto < (minPerto || 1.4) ? 8 : 0) + (cq > 0.6 ? 4 : 0) + (atras(A, J, q) ? 6 : 0) + (atras(J, A, q) ? 6 : 0);   /* (atrás de um dos dois: mesmo aberto em três quartos, só a nuca aparecia) */   // (a parede empurrou a câmera para cima de um dos dois: outra opção)
        if (!best || nota < best.nota) best = { q, nota };
      }
      cam({ px: best.q.px, py: alt || 1.75, pz: best.q.pz, tx: mx, ty: 1.25, tz: mz });
    }
    // a conversa: de lado com os dois em três quartos; se a câmera caiu atrás do fã (sala apertada), por cima do ombro do jogador
    function camConversa(A, J) { camDois(A, J, 3.6, 1.8); tresQuartos(A, J); const c = S().camCena; if (c && typeof c === 'object' && atras(A, J, { px: c.px, pz: c.pz })) { olhar(A, J); olhar(J, A); camIni(A, J); } }
    // a câmera q fica atrás de P (que olha para Q)? ângulo entre P→Q e P→câmera maior que 110 graus
    function atras(P, Q, q) { const ax = Q.x - P.x, az = Q.z - P.z, bx = q.px - P.x, bz = q.pz - P.z; return (ax * bx + az * bz) / ((Math.hypot(ax, az) * Math.hypot(bx, bz)) || 1) < -0.34; }
    // o 1º plano: por trás do jogador (um pouco de lado), olhando o fã que vem; ele nunca passa colado na câmera
    function camIni(A, J) {
      const dx = A.x - J.x, dz = A.z - J.z, n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n;
      for (const [tr, la] of [[3.0, 1.1], [3.0, -1.1], [2.3, 1.2], [2.3, -1.2]]) {   // (a 3 m: a cabeça do jogador não toma a tela)
        const q = dentroSala(J.x - ux * tr - uz * la, J.z - uz * tr + ux * la);
        if (Math.hypot(q.px - J.x, q.pz - J.z) > 1.9 && camLivre(q.px, q.pz, A.x, A.z)) { cam({ px: q.px, py: 2.3, pz: q.pz, tx: (A.x + J.x * 2) / 3, ty: 1.2, tz: (A.z + J.z * 2) / 3 }); return; }
      }
      camDois(A, J, 3.4, 2.0);
    }
    // a camisa: de lado e um pouco à frente do fã (que está de costas para o jogador): o rosto do jogador aparece por cima do ombro dele
    function camCostas(A, J) {
      const dx = A.x - J.x, dz = A.z - J.z, n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n, mx = (A.x + J.x) / 2, mz = (A.z + J.z) / 2;
      for (const sg of [1, -1]) { const q = dentroSala(mx - uz * sg * 2.6 + ux * 1.4, mz + ux * sg * 2.6 + uz * 1.4); if (Math.min(Math.hypot(q.px - A.x, q.pz - A.z), Math.hypot(q.px - J.x, q.pz - J.z)) > 1.4 && camLivre(q.px, q.pz, mx, mz)) { cam({ px: q.px, py: 1.75, pz: q.pz, tx: mx, ty: 1.25, tz: mz }); return; } }
      camDois(A, J, 3.0, 1.75);
    }
    // a camisa: o fã de costas para o jogador e aberto para a câmera (as costas da camisa aparecem); o jogador de três quartos atrás dele
    function costasParaCamera(A, J) {   // (o fã de costas para a câmera; o jogador 0,3 m atrás dele e 0,62 m de lado: a mão sobre o número aparece, e ninguém tapa ninguém)
      const c = S().camCena; if (!c || typeof c !== 'object') { A.yaw = A.yawAlvo = yawPara(A.x - J.x, A.z - J.z); olhar(J, A); return; }
      const ux = A.x - c.px, uz = A.z - c.pz, n = Math.hypot(ux, uz) || 1, fx = ux / n, fz = uz / n, sx = -fz, sz = fx, sg = ((J.x - A.x) * sx + (J.z - A.z) * sz) >= 0 ? 1 : -1;
      J.x = A.x - fx * 0.3 + sx * sg * 0.62; J.z = A.z - fz * 0.3 + sz * sg * 0.62; A.yaw = A.yawAlvo = yawPara(fx, fz); olhar(J, A); cam({ px: c.px, py: 2.1, pz: c.pz, tx: (A.x + J.x) / 2, ty: 1.15, tz: (A.z + J.z) / 2 });
    }
    // o abraço: por cima do ombro do fã, com o rosto do jogador aparecendo (como no presente do par)
    function camOmbro(A, J) {
      const dx = A.x - J.x, dz = A.z - J.z, n = Math.hypot(dx, dz) || 1, ux = dx / n, uz = dz / n;
      for (const [tr, la] of [[2.2, 1.3], [2.2, -1.3], [1.8, 1.5], [1.8, -1.5]]) {   // (bem de lado: o rosto do jogador aparece ao lado da cabeça do fã)
        const q = dentroSala(A.x + ux * tr - uz * la, A.z + uz * tr + ux * la);
        if (Math.hypot(q.px - A.x, q.pz - A.z) > 1.7 && camLivre(q.px, q.pz, J.x, J.z)) { cam({ px: q.px, py: 1.85, pz: q.pz, tx: J.x, ty: 1.45, tz: J.z }); return; }
      }
      camDois(A, J, 2.8, 1.75);
    }
    // a saída: a porta, ou um ponto ao lado dela quando o jogador está em cima do tapete (o fã some ali, sem encostar nele)
    function saidaLivre(R, J) {
      const sd = R.saida || R.entrada || { x: J.x, z: J.z + 3 }; if (Math.hypot(sd.x - J.x, sd.z - J.z) > 1.3) return sd;
      const cand = [[1.4, 0], [-1.4, 0], [1.4, -0.8], [-1.4, -0.8], [0, -1.6]].map(([a, b]) => (V.nav ? V.nav.pontoLivre(sd.x + a, sd.z + b) : null) || { x: sd.x + a, z: sd.z + b });
      return cand.reduce((a, c) => (Math.hypot(c.x - J.x, c.z - J.z) > Math.hypot(a.x - J.x, a.z - J.z) ? c : a));
    }
    // os dois de três quartos para a câmera (um de frente para o outro, mas abertos 0,6 rad para o lado dela: os dois rostos aparecem)
    function tresQuartos(A, J) {
      const c = S().camCena; if (!c || typeof c !== 'object') return;
      const abre = (P, Q) => { const a = yawPara(Q.x - P.x, Q.z - P.z), b = yawPara(c.px - P.x, c.pz - P.z); let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; P.yaw = P.yawAlvo = a + clamp(d, -0.6, 0.6); };
      abre(A, J); abre(J, A);
    }
    // as poses (por cima da pose normal: poseFn). A.tFa = o relógio das poses (o do jogador anda no tick)
    const POSE = {
      segura: (A, m) => { m.bracoE.rotation.set(0.25, 0, 0.35); m.bracoD.rotation.set(-0.25, 0, 0.35); cot(m.bracoE, -0.6, 1.1); cot(m.bracoD, 0.6, 1.1); },   // as duas mãos segurando o bloquinho na frente da barriga
      papel: (A, m) => { m.bracoD.rotation.set(-0.1, 0, 0.25); cot(m.bracoD, 0.001, 1.25); },                       // o papel na altura do peito, entre os dois
      assina: (A, m) => { const k = Math.sin((A.tFa || 0) * 14) * 0.06; m.bracoD.rotation.set(-0.12 + k, 0, 0.8); cot(m.bracoD, 0.001, 0.8 + k); },   // a caneta em cima do papel
      selfieD: (A, m) => { m.bracoD.rotation.set(-0.45, 0, 2.3); cot(m.bracoD, 0.001, 0.7); },                        // o braço de fora (o lado longe do jogador) para cima
      selfieE: (A, m) => { m.bracoE.rotation.set(0.45, 0, 2.3); cot(m.bracoE, 0.001, 0.7); },
      ombroE: (A, m) => { m.bracoE.rotation.set(1.2, 0, -0.25); cot(m.bracoE, 0, 0); },                              // por trás do ombro de quem está do lado esquerdo
      ombroD: (A, m) => { m.bracoD.rotation.set(-1.2, 0, -0.25); cot(m.bracoD, 0, 0); },
      celFrente: (A, m) => { m.bracoD.rotation.set(-0.05, 0, 1.35); cot(m.bracoD, 0.001, 0.5); },
      acena: (A, m) => { const k = Math.sin((A.tFa || 0) * 9) * 0.35; m.bracoD.rotation.set(-0.4 + k, 0, 2.7); cot(m.bracoD, 0, 0.3); },
      abracoAlto: (A, m) => { m.bracoE.rotation.set(0.7, 0, 1.48); m.bracoD.rotation.set(-0.7, 0, 1.48); cot(m.bracoE, -1.4, 0); cot(m.bracoD, 1.4, 0); },   // a mesma conta do abraço do presente (cenasMetro.js)
      abracoBaixo: (A, m) => { m.bracoE.rotation.set(0.4, 0, 1.05); m.bracoD.rotation.set(-0.4, 0, 1.05); cot(m.bracoE, -1.4, 0); cot(m.bracoD, 1.4, 0); },
      triste: (A, m) => { if (typeof usarCabeca === 'function') usarCabeca(m, -0.25); },
    };
    function pose(A, nome) { A.poseFn = nome ? POSE[nome] : null; if (!nome && A.m) { for (const b of [A.m.bracoE, A.m.bracoD]) { b.rotation.set(0, 0, 0); cot(b, 0, 0); } try { usarCabeca(A.m, 0); } catch (e) { /* nada */ } } }
    function poseJog(nome) { const J = S().jog; V.poseJ = nome ? POSE[nome] : null; pose(J, nome); J.poseFn = V.poseJ; }
    function flash() {
      try { if (typeof Som !== 'undefined' && Som.flash) Som.flash(0.1); } catch (e) { /* sem som */ }
      const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0;z-index:30;background:#fff;opacity:.85;pointer-events:none;transition:opacity .35s'; (document.getElementById('raizJogo') || document.body).appendChild(el);
      requestAnimationFrame(() => { el.style.opacity = '0'; }); setTimeout(() => el.remove(), 420);
    }
    // chega até d do jogador, do lado em que está (a grade escolhe um ponto livre)
    async function chegar(A, J, d) {
      const dx = A.x - J.x, dz = A.z - J.z, n = Math.hypot(dx, dz) || 1, x = J.x + dx / n * d, z = J.z + dz / n * d;
      const q = V.nav ? V.nav.pontoLivre(x, z) || { x, z } : { x, z };
      if (Math.hypot(q.x - J.x, q.z - J.z) < d - 0.15) { q.x = x; q.z = z; }   // (o ponto livre caiu em cima do jogador: vai no ponto certo)
      await Promise.race([ir(A, q.x, q.z), esperar(2500)]); olhar(A, J); olhar(J, A);
    }

    async function cena(R) {
      const s = S(), J = s.jog, m = C.mt(), d = C.dd(), { f, adv } = sortear(), nj = nomeJ();
      m.fas.dia = d.dia; m.fas.vistos.push(f.id); if (m.fas.vistos.length > 9) m.fas.vistos.shift();
      const idc = V.idCena = (V.idCena || 0) + 1; V.R = R; V.cena = true; V.morta = false; try { V.nav = C.M.comp && C.M.comp.navPara ? C.M.comp.navPara(R) : null; } catch (e) { V.nav = null; }
      const comp = C.M.comp && C.M.comp.ator && C.M.comp.ator(); if (comp) C.M.comp.prender(true);
      const viva = () => V.cena && !V.morta && V.idCena === idc;
      try {
        // de onde ele vem: um canto livre a 3 a 5 m (como quem já estava lá), senão a entrada
        let ini = null; for (let k = 0; k < 14 && !ini; k++) { const a = Math.random() * 6.283, r = rnd(3, 5), x = J.x + Math.cos(a) * r, z = J.z + Math.sin(a) * r, L = R.lim; if (x < L.x0 + 0.6 || x > L.x1 - 0.6 || z < L.z0 + 0.6 || z > L.z1 - 0.6) continue; if (V.nav && !V.nav.livre(x, z)) continue; if (V.nav && !V.nav.caminho(x, z, J.x, J.z)) continue; ini = { x, z }; }
        if (!ini) ini = R.entrada ? { x: R.entrada.x, z: R.entrada.z } : { x: J.x + 2, z: J.z + 2 };
        const A = V.A = criarFa(f); A.x = ini.x; A.z = ini.z; olhar(A, J); olhar(J, A);
        camIni(A, J); await esperar(350);
        if (api.balao) api.balao(A, C.t(TX.fa), C.t(TX.susto), { seg: 1.6, gesto: true }); await esperar(900);
        await chegar(A, J, 1.15); if (api.calarBalao) api.calarBalao(); if (!viva()) return;   // vem até 1,15 m do jogador
        camConversa(A, J);
        setTimeout(() => { if (V.A) V.dbg = { A: [A.x, A.z, A.yaw], J: [J.x, J.z, J.yaw], cam: S().camCena }; }, 600);   // (para os testes)
        await api.fala('faMetro', fmt(f.l1, nj, adv)); await api.fala('faMetro', fmt(f.l2, nj, adv)); try { Dialogo.esconder(); } catch (e) { /* nada */ }
        const r = await C.card({ tit: C.t(TX.oQue), ops: [{ t: C.t(TX.sim), sub: C.t(TX.simS), pri: true }, { t: C.t(TX.nao) }] });
        if (!viva()) return;
        const sb = C.SB();
        if (r === 0) {
          await api.fala('jog', C.t(TX.jogSim)); try { Dialogo.esconder(); } catch (e) { /* nada */ }
          await acao(f, A, J); if (!viva()) return;
          await chegar(A, J, 1.1); camConversa(A, J);   // (um passo para trás antes de agradecer: os rostos não se tapam)                                    // (depois da selfie a câmera volta para os dois de lado: ninguém tapa ninguém)
          await api.fala('faMetro', fmt(f.ok, nj, adv)); try { Dialogo.esconder(); } catch (e) { /* nada */ }
          if (sb && sb.popFa) sb.popFa(1);
        } else {
          await api.fala('jog', C.t(TX.jogNao)); pose(A, 'triste'); await api.fala('faMetro', fmt(f.nao, nj, adv)); try { Dialogo.esconder(); } catch (e) { /* nada */ }
          if (sb && sb.popFa) sb.popFa(-1);
        }
        try { C.gravar && C.gravar(); } catch (e) { /* nada */ }
        // a despedida: sai pela porta, contornando o jogador (a câmera solta)
        pose(A, null); poseJog(null); soltarObj(); api.camCena(null); mostrarOcultos();
        const sd = saidaLivre(R, J); await Promise.race([ir(A, sd.x, sd.z, true), esperar(5000)]);
      } finally {
        if (!V.morta && V.idCena === idc) { api.camCena(null); if (api.calarBalao) api.calarBalao(); limpar(); V.cena = false; if (comp && C.M.comp) C.M.comp.prender(false); }
      }
    }
    async function acao(f, A, J) {
      if (f.tipo === 'aut') {                                                         // o fã chega mais perto e segura o papel entre os dois; o jogador assina com a caneta
        await chegar(A, J, 0.78); camIni(A, J); naBarriga(A); pose(A, 'segura'); await esperar(600);
        naMao(J, 'caneta'); poseJog('assina'); await esperar(1800); poseJog(null); soltarObj(); naBarriga(A); await esperar(500); pose(A, null); soltarObj(); return;
      }
      if (f.tipo === 'camisa') {                                                      // vira de costas e o jogador assina em cima do número
        await chegar(A, J, 0.9); { const dx = A.x - J.x, dz = A.z - J.z, n = Math.hypot(dx, dz) || 1; A.x = J.x + dx / n * 0.45; A.z = J.z + dz / n * 0.45; A.yaw = A.yawAlvo = yawPara(dx, dz); olhar(J, A); } camDois(A, J, 2.8, 1.6, 1.8); await esperar(700);   // de costas para o jogador, a 0,45 m; a câmera de lado mostra a mão nas costas
        naMao(J, 'caneta'); poseJog('assina'); await esperar(1900); poseJog(null); soltarObj(); olhar(A, J); await esperar(450); return;
      }
      if (f.tipo === 'video') {
        camDois(A, J, 4.2, 1.8); tresQuartos(A, J); naMao(A, 'cel'); pose(A, 'celFrente'); await esperar(500); poseJog('acena'); await esperar(2200); poseJog(null); pose(A, null); soltarObj(); return;
      }
      if (f.tipo === 'abraco') {                                                      // o abraço de verdade: a 0,56 m (ABRACO_D da cidade), o fã por cima dos ombros
        await chegar(A, J, 0.56); camDois(A, J, 3.4, 2.2, 2.0); pose(A, 'abracoAlto'); poseJog('abracoBaixo'); await esperar(1600); pose(A, null); poseJog(null); await esperar(250);
      }
      // a foto: lado a lado (0,45 m), de frente para a câmera; o fã ergue o braço de FORA com o celular e o jogador põe o braço por trás do ombro dele
      const dx = A.x - J.x, dz = A.z - J.z, n = Math.hypot(dx, dz) || 1, L = V.R.lim, nx = -dz / n, nz = dx / n;
      const lado = { x: J.x + dx / n * 0.45, z: J.z + dz / n * 0.45 }; await Promise.race([ir(A, lado.x, lado.z), esperar(2000)]); A.x = lado.x; A.z = lado.z;
      // a câmera da foto: de frente para os dois, a 2,4 m (ou 1,9 m), do lado que cabe na sala sem móvel na frente e longe dos dois (uma câmera
      //   espremida contra a parede ficava dentro dos rostos — revisor de cenas)
      const mx = (A.x + J.x) / 2, mz = (A.z + J.z) / 2; let cx = null, cz = null;
      for (const dd of [2.4, 1.9]) for (const sg of [1, -1]) { if (cx != null) break; const q = dentroSala(mx + nx * sg * dd, mz + nz * sg * dd); if (Math.min(Math.hypot(q.px - A.x, q.pz - A.z), Math.hypot(q.px - J.x, q.pz - J.z)) > 1.5 && camLivre(q.px, q.pz, mx, mz)) { cx = q.px; cz = q.pz; } }
      if (cx == null) { for (const sg of [1, -1]) { const q = dentroSala(mx + nx * sg * 2.4, mz + nz * sg * 2.4), dd = Math.min(Math.hypot(q.px - A.x, q.pz - A.z), Math.hypot(q.px - J.x, q.pz - J.z)); if (cx == null || dd > Math.min(Math.hypot(cx - A.x, cz - A.z), Math.hypot(cx - J.x, cz - J.z))) { cx = q.px; cz = q.pz; } } }
      const y = yawPara(cx - (A.x + J.x) / 2, cz - (A.z + J.z) / 2); A.yaw = A.yawAlvo = y; J.yaw = J.yawAlvo = y; await esperar(350);
      cam({ px: cx, py: 1.65, pz: cz, tx: (A.x + J.x) / 2, ty: 1.35, tz: (A.z + J.z) / 2 });
      const sx = Math.cos(y) * (A.z - J.z) - (-Math.sin(y)) * (A.x - J.x); V.ladoFa = sx;   // de que lado do jogador o fã ficou (> 0: à direita dele)
      naMao(A, 'cel', sx > 0 ? 'D' : 'E'); pose(A, sx > 0 ? 'selfieD' : 'selfieE'); poseJog(sx > 0 ? 'ombroD' : 'ombroE'); await esperar(900); flash(); await esperar(700);
      pose(A, null); poseJog(null); soltarObj(); olhar(A, J); olhar(J, A); await esperar(300);
    }
    function tick(dt) {
      if (V.A) { V.A.tFa = (V.A.tFa || 0) + dt; passo(dt); }
      const s = S(); if (s && s.jog && V.poseJ) s.jog.tFa = (s.jog.tFa || 0) + dt;   // (o relógio das poses do jogador: assinar, acenar)
      if (V.cena && (V.tQuadro -= dt) <= 0) { V.tQuadro = 0.5; limparQuadro(); }      // quem entra no quadro no meio da cena também some
      const P = V.pend; if (!P || V.cena) return;
      if (!s || s.modo !== 'livre' || C.M.ocupado || !s.dentro || s.dentro.nome !== P.nome) { if (s && s.dentro && s.dentro.nome !== P.nome) V.pend = null; return; }
      if ((P.t -= dt) > 0) return;
      V.pend = null; C.acao(() => cena(P.R))();
    }
    try { Fases.carregar('mdoReacoes').then((R) => { if (R && R.FAS) for (const f of R.FAS) if (!FAS.some((q) => q.id === f.id)) FAS.push(f); }, () => {}); } catch (e) { /* sem eles */ }   // (8.5.2)
    return { entrou, saiu, tick, _V: V, _FAS: FAS, _cena: cena };
  }

  window.FutebolJS.registrarFase({ id: 'fasMetro', nome: 'O fã que reconhece o jogador', nucleoMinimo: '8.0.15', iniciar: async () => {}, criar });
})();
