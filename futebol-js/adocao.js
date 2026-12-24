/* =====================================================================
   FUTEBOL JS · adocao.js · (8.6.0, pedido do Herick) A ADOÇÃO NA VETERINÁRIA: 6 CACHORROS E 6 GATOS
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'adocao' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem cria: o cidade.js (S.adocao). Quem abre: o mural da veterinária da cidadezinha (bairroInt.js), a Quitéria e a filha dela na conversa
     (bairroGente.js) e o balcão da clínica da cidade grande (o ponto 'vet' do mapa, lugar 'mtVet', montado aqui por construirMetro).
   - O PEDIDO: "Adicione a opção de adotar algum animal na veterinária. Coloque 6 opções de gato e 6 de cachorro. Coloque o limite para uma
     adoção na cidadezinha e 3 na cidade grande. Mas o pet, se ele for adotado na cidadezinha, ele vai junto para a cidade grande. Então já
     conta como um espaço, só pode adotar outros 2. No caso do Grão, que ele vai junto com a Lúcia, ele não conta. É extra."
   - A TELA: o bicho escolhido aparece de verdade na sala, do lado esquerdo, se mexendo; à direita, as abas, os seis retratos, a história
     dele e os botões. Cada um dos doze é um indivíduo (idade, jeito): quem já foi adotado fica marcado e não volta.
   - O NOME é ele quem escreve (como na rua, 8.2.4); vem escrito o nome que a clínica usa, e dá para trocar.
   - DEPOIS: a cena curta (ele agacha, o bicho faz festa, a fala de quem cuida e a dele). Na cidadezinha o bicho mora no quarto dele (o
     fase2.js chama noQuarto: caminha, pote, vida própria e um carinho por dia); na cidade grande, na casa (eventosRua.js: casaEntrar).
   - SALVA: dados.bichos (bichos.js: lista, limite, cabe, adotar) e dados.adotados = { id: dia }.
   DESEMPENHO: um bicho por vez na sala; trocar de bicho solta a malha anterior. O relógio próprio só existe com a tela aberta.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const yawPara = (dx, dz) => Math.atan2(-dz, dx), SUL = -Math.PI / 2;

  // ------------------------------------------------------------------ OS DOZE (id, raça, nome da ficha, idade em anos, a história)
  const DOZE = [
    { id: 'pipoca', raca: 'caramelo', n: 'Pipoca', a: 2, h: X('Dorme de barriga para cima e ronca. Chegou andando atrás do carteiro e nunca mais foi embora.', 'Sleeps belly up and snores. Followed the mail carrier in and never left.', 'Duerme panza arriba y ronca. Llegó siguiendo al cartero y nunca más se fue.', 'Dorme a pancia in su e russa. È arrivata seguendo il postino e non se n’è più andata.', 'Dort sur le dos et ronfle. Est arrivée derrière le facteur et n’est jamais repartie.') },
    { id: 'trilho', raca: 'salsicha', n: 'Trilho', a: 5, h: X('Acha qualquer coisa enterrada, menos o que ele mesmo enterrou. Tem medo de escada.', 'Finds anything buried except what he buried himself. Afraid of stairs.', 'Encuentra todo lo enterrado, menos lo que enterró él. Le teme a las escaleras.', 'Trova tutto ciò che è sepolto, tranne quello che ha sepolto lui. Ha paura delle scale.', 'Trouve tout ce qui est enterré, sauf ce qu’il a enterré lui-même. Il a peur des escaliers.') },
    { id: 'bolota', raca: 'pug', n: 'Bolota', a: 3, h: X('Ronca acordado. Corre três metros, deita e espera os aplausos.', 'Snores while awake. Runs three meters, lies down and waits for applause.', 'Ronca despierto. Corre tres metros, se acuesta y espera los aplausos.', 'Russa da sveglio. Corre tre metri, si sdraia e aspetta gli applausi.', 'Ronfle éveillé. Court trois mètres, se couche et attend les applaudissements.') },
    { id: 'zagueiro', raca: 'husky', n: 'Zagueiro', a: 4, h: X('Não deixa ninguém passar pela porta. Conversa uivando e detesta ficar sozinho.', 'Lets nobody through the door. Talks by howling and hates being alone.', 'No deja pasar a nadie por la puerta. Conversa aullando y odia estar solo.', 'Non lascia passare nessuno dalla porta. Parla ululando e odia restare solo.', 'Ne laisse passer personne à la porte. Parle en hurlant et déteste la solitude.') },
    { id: 'algodao', raca: 'poodle', n: 'Algodão', a: 8, h: X('Já foi de uma senhora que tocava piano. Senta do lado de quem está triste, sem ninguém pedir.', 'Belonged to a lady who played the piano. Sits by whoever is sad, unasked.', 'Fue de una señora que tocaba el piano. Se sienta junto a quien está triste, sin que se lo pidan.', 'Era di una signora che suonava il piano. Si siede accanto a chi è triste, senza che glielo chiedano.', 'Il était à une dame qui jouait du piano. S’assoit près de qui est triste, sans qu’on demande.') },
    { id: 'girassol', raca: 'golden', n: 'Girassol', a: 1, h: X('Traz tudo de volta: sapato, galho, correspondência. Menos a bola. A bola é dela.', 'Brings everything back: shoes, sticks, the mail. Except the ball. The ball is hers.', 'Lo trae todo de vuelta: zapatos, ramas, cartas. Menos la pelota. La pelota es suya.', 'Riporta tutto: scarpe, rami, la posta. Tranne la palla. La palla è sua.', 'Rapporte tout : chaussures, bâtons, courrier. Sauf le ballon. Le ballon est à elle.') },
    { id: 'juiz', raca: 'frajola', n: 'Juiz', a: 3, h: X('De preto e branco, para na frente de quem erra e olha feio. Nunca voltou atrás numa decisão.', 'In black and white, he stops in front of whoever messes up and glares. Never reversed a call.', 'De blanco y negro, se planta frente a quien se equivoca y mira feo. Nunca cambió una decisión.', 'In bianco e nero, si piazza davanti a chi sbaglia e guarda male. Mai cambiata una decisione.', 'En noir et blanc, il se plante devant qui se trompe et le fixe. N’a jamais changé une décision.') },
    { id: 'fofoca', raca: 'siames', n: 'Fofoca', a: 4, h: X('Mia uma frase inteira e espera a resposta. Se você não responder, ela repete mais alto.', 'Meows a whole sentence and waits for an answer. If you don’t reply, she repeats it louder.', 'Maúlla una frase entera y espera la respuesta. Si no contestas, la repite más alto.', 'Miagola una frase intera e aspetta la risposta. Se non rispondi, la ripete più forte.', 'Miaule une phrase entière et attend la réponse. Sans réponse, elle répète plus fort.') },
    { id: 'cenoura', raca: 'laranja', n: 'Cenoura', a: 1, h: X('Abre porta de armário. Já foi achado dentro do saco de ração, dormindo, sem arrependimento.', 'Opens cupboard doors. Once found asleep inside the kibble bag, no regrets.', 'Abre puertas de armario. Lo hallaron dormido en la bolsa de alimento, sin arrepentirse.', 'Apre le ante degli armadi. Trovato a dormire nel sacco di crocchette, senza rimorsi.', 'Ouvre les placards. Retrouvé endormi dans le sac de croquettes, sans remords.') },
    { id: 'meianoite', raca: 'pretinho', n: 'Meia-Noite', a: 2, h: X('Some no escuro e só aparecem os olhos. Ninguém quis por superstição. Azar de quem não quis.', 'Vanishes in the dark, only the eyes show. Nobody wanted him out of superstition. Their bad luck.', 'Desaparece en la oscuridad y solo se ven los ojos. Nadie lo quiso por superstición. Mala suerte la de ellos.', 'Sparisce nel buio e si vedono solo gli occhi. Nessuno l’ha voluto per superstizione. Peggio per loro.', 'Disparaît dans le noir, on ne voit que ses yeux. Refusé par superstition. Tant pis pour eux.') },
    { id: 'mimi', raca: 'persa', n: 'Dona Mimi', a: 9, h: X('Procura uma casa calma e uma janela com sol. Aceita carinho das duas às três.', 'Wants a quiet home and a sunny window. Accepts cuddles from two to three.', 'Busca una casa tranquila y una ventana con sol. Acepta mimos de dos a tres.', 'Cerca una casa tranquilla e una finestra al sole. Accetta coccole dalle due alle tre.', 'Cherche une maison calme et une fenêtre au soleil. Câlins acceptés de deux à trois heures.') },
    { id: 'aquarela', raca: 'tricolor', n: 'Aquarela', a: 2, h: X('Veio numa caixa de tintas, na chuva. Pisa no papel molhado e deixa a pegada como se fosse assinatura.', 'Came in a paint box, in the rain. Steps on wet paper and leaves her print like a signature.', 'Llegó en una caja de pinturas, bajo la lluvia. Pisa el papel mojado y deja la huella como una firma.', 'È arrivata in una scatola di colori, sotto la pioggia. Lascia l’impronta sul foglio come una firma.', 'Arrivée dans une boîte de peinture, sous la pluie. Elle laisse son empreinte comme une signature.') },
  ];
  const TX = {
    tit: X('Adoção', 'Adoption', 'Adopción', 'Adozione', 'Adoption'), caes: X('Cachorros', 'Dogs', 'Perros', 'Cani', 'Chiens'), gatos: X('Gatos', 'Cats', 'Gatos', 'Gatti', 'Chats'),
    vagas: X('Em casa: {0} de {1}', 'At home: {0} of {1}', 'En casa: {0} de {1}', 'A casa: {0} di {1}', 'À la maison : {0} sur {1}'),
    regra1: X('No seu quarto cabe 1. Na cidade grande, até 3, contando este.', 'Your room fits 1. In the big city, up to 3, this one included.', 'En tu cuarto cabe 1. En la gran ciudad, hasta 3, contando este.', 'In camera tua ne entra 1. Nella grande città fino a 3, questo compreso.', 'Ta chambre en accueille 1. Dans la grande ville, jusqu’à 3, celui-ci compris.'),
    regra3: X('Até 3 em casa. Quem veio da cidadezinha já conta.', 'Up to 3 at home. The one from your hometown counts.', 'Hasta 3 en casa. El que vino del pueblo ya cuenta.', 'Fino a 3 a casa. Quello arrivato dal paesino conta.', 'Jusqu’à 3 à la maison. Celui de la petite ville compte.'),
    cheio1: X('Seu quarto já tem morador. Na cidade grande cabem mais 2.', 'Your room is already taken. The big city has space for 2 more.', 'Tu cuarto ya tiene inquilino. En la gran ciudad caben 2 más.', 'La tua camera ha già un inquilino. Nella grande città ne entrano altri 2.', 'Ta chambre est déjà prise. Dans la grande ville, il y a de la place pour 2 autres.'),
    cheio3: X('A casa está completa: 3 de 3.', 'Your home is full: 3 of 3.', 'La casa está completa: 3 de 3.', 'La casa è al completo: 3 di 3.', 'La maison est complète : 3 sur 3.'),
    anos: X('{0} anos', '{0} years old', '{0} años', '{0} anni', '{0} ans'), ano: X('1 ano', '1 year old', '1 año', '1 anno', '1 an'),
    adotar: X('Adotar', 'Adopt', 'Adoptar', 'Adotta', 'Adopter'), voltar: X('Voltar', 'Back', 'Volver', 'Indietro', 'Retour'), ja: X('Já tem casa', 'Has a home', 'Ya tiene casa', 'Ha già una casa', 'A déjà une maison'),
    gratis: X('Com as vacinas em dia. Adotar não custa nada.', 'Vaccines up to date. Adopting is free.', 'Con las vacunas al día. Adoptar no cuesta nada.', 'Vaccini in regola. Adottare non costa nulla.', 'Vaccins à jour. L’adoption est gratuite.'),
    nome: X('Qual vai ser o nome?', 'What will the name be?', '¿Qué nombre le pones?', 'Che nome gli dai?', 'Quel sera son nom ?'), escreva: X('Escreva o nome', 'Type the name', 'Escribe el nombre', 'Scrivi il nome', 'Écris le nom'), ok: X('Pronto', 'Done', 'Listo', 'Fatto', 'C’est bon'),
    jog1: X('Oi, {0}. Vamos para casa?', 'Hi, {0}. Shall we go home?', 'Hola, {0}. ¿Vamos a casa?', 'Ciao, {0}. Andiamo a casa?', 'Salut, {0}. On rentre à la maison ?'),
    foi1: X('{0} agora mora com você. A caminha está no seu quarto.', '{0} lives with you now. The bed is in your room.', '{0} ahora vive contigo. La camita está en tu cuarto.', '{0} ora vive con te. La cuccia è in camera tua.', '{0} vit avec toi maintenant. Son panier est dans ta chambre.'),
    foi3: X('{0} agora mora com você. A caminha está na sua casa.', '{0} lives with you now. The bed is at your place.', '{0} ahora vive contigo. La camita está en tu casa.', '{0} ora vive con te. La cuccia è a casa tua.', '{0} vit avec toi maintenant. Son panier est chez toi.'),
    carinho: X('Carinho em {0}', 'Pet {0}', 'Mimos a {0}', 'Coccole a {0}', 'Câlins à {0}'), gostou: X('{0} encostou a cabeça na sua mão.', '{0} pressed its head against your hand.', '{0} apoyó la cabeza en tu mano.', '{0} ha appoggiato la testa sulla tua mano.', '{0} a posé la tête contre ta main.'),
    jaFoi: X('{0} já ganhou carinho hoje, mas aceita mais um pouco.', '{0} already got cuddles today but accepts a few more.', '{0} ya recibió mimos hoy, pero acepta un poco más.', '{0} ha già avuto le coccole oggi, ma ne accetta ancora.', '{0} a déjà eu ses câlins, mais en accepte encore un peu.'),
    clinica: X('Clínica Pata Amiga', 'Friendly Paw Clinic', 'Clínica Pata Amiga', 'Clinica Zampa Amica', 'Clinique Patte Amie'), atender: X('Falar com a veterinária', 'Talk to the vet', 'Hablar con la veterinaria', 'Parla con la veterinaria', 'Parler à la vétérinaire'),
    ver: X('Ver quem está para adoção', 'See who is up for adoption', 'Ver quién está en adopción', 'Guarda chi è in adozione', 'Voir qui est à adopter'),
    doc1: X('Bem-vindo à Pata Amiga. Aqui ninguém escolhe sozinho: eles também olham para você.|Bem-vinda à Pata Amiga. Aqui ninguém escolhe sozinho: eles também olham para você.', 'Welcome to Friendly Paw. Nobody chooses alone here: they look at you too.|Welcome to Friendly Paw. Nobody chooses alone here: they look at you too.', 'Bienvenido a Pata Amiga. Aquí nadie elige solo: ellos también te miran.|Bienvenida a Pata Amiga. Aquí nadie elige solo: ellos también te miran.', 'Benvenuto a Zampa Amica. Qui nessuno sceglie da solo: anche loro guardano te.|Benvenuta a Zampa Amica. Qui nessuno sceglie da solo: anche loro guardano te.', 'Bienvenue à Patte Amie. Ici, personne ne choisit seul : eux aussi te regardent.|Bienvenue à Patte Amie. Ici, personne ne choisit seul : eux aussi te regardent.'),
    doc2: X('A Quitéria, da sua cidade, manda os bichos dela para cá quando faltam casas por lá. Conheço cada um pela ficha.', 'Quitéria, from your hometown, sends her animals here when homes run short there. I know each one by their file.', 'Quitéria, de tu pueblo, manda sus animales aquí cuando faltan casas allá. Conozco a cada uno por su ficha.', 'Quitéria, del tuo paesino, manda qui i suoi animali quando lì mancano le case. Li conosco tutti dalla scheda.', 'Quitéria, de ta ville, envoie ses animaux ici quand les maisons manquent là-bas. Je connais chacun par sa fiche.'),
    doc3: X('Fez boa escolha. Ou melhor: {0} fez.', 'Good choice. Or rather: {0} made one.', 'Buena elección. O mejor dicho: {0} eligió bien.', 'Bella scelta. Anzi: ha scelto bene {0}.', 'Bon choix. Ou plutôt : {0} a bien choisi.'),
  };
  const CSS = '#adPain{position:absolute;right:0;top:0;bottom:0;width:58%;z-index:62;display:flex;flex-direction:column;gap:6px;padding:8px 12px 8px;box-sizing:border-box;background:#1a2f26;border-left:3px solid #5aa884;color:#f4f4ec;font:600 13px/1.3 var(--font-body,sans-serif);touch-action:none}' +
    '#adPain *{box-sizing:border-box}#adPain .tp{flex:none;display:flex;align-items:center;gap:8px}#adPain h3{margin:0;font:700 17px/1.1 var(--font-title,var(--font-body,sans-serif));flex:1 1 auto;min-width:0}#adPain .vg{flex:none;font-weight:700;color:#bfe6cf}' +
    '#adPain .ab{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:6px}#adPain button{font:700 14px/1.15 var(--font-body,sans-serif);color:#f4f4ec;background:#28483a;border:2px solid #3f7a5e;border-radius:4px;min-height:44px;padding:4px 8px;touch-action:none;cursor:pointer}' +
    '#adPain .ab button{min-height:36px}#adPain button.on{background:#f2c230;border-color:#fff1b0;color:#1c1810}#adPain .gr{flex:none;display:grid;grid-template-columns:repeat(6,1fr);gap:6px}#adPain .gr button{padding:3px 1px;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:58px;min-width:0}' +
    '#adPain .gr canvas{width:40px;height:36px;image-rendering:pixelated;display:block}#adPain .gr span{font-size:11px;line-height:1.05;overflow-wrap:anywhere;text-align:center}#adPain .gr button.foi{opacity:.42}' +
    '#adPain .fi{flex:1 1 auto;min-height:0;overflow-y:auto;touch-action:pan-y;font-size:14px}#adPain .fi b{font-size:16px;color:#fff1b0}#adPain .fi p{margin:3px 0 0}#adPain .fi .ob{color:#bfe6cf;font-size:12.5px}#adPain .pe{flex:none;display:flex;gap:8px}#adPain .pe button{flex:1 1 0}#adPain .pe .ad{background:#c8443a;border-color:#ffb0a0;flex:1.6 1 0}#adPain .pe .ad:disabled{background:#3a4a42;border-color:#55665d;color:#aebbb3}' +
    '#adNome{position:absolute;inset:0;z-index:63;display:flex;align-items:center;justify-content:center;background:rgba(8,16,12,.6)}#adNome .cx{width:min(420px,86%);background:#1a2f26;border:3px solid #5aa884;border-radius:6px;padding:12px;color:#f4f4ec;box-sizing:border-box}#adNome h3{margin:0 0 8px;font:700 17px/1.2 var(--font-body,sans-serif)}' +
    '#adNome .l{display:flex;gap:8px}#adNome input{flex:1 1 auto;min-width:0;min-height:44px;font:700 16px/1.2 var(--font-body,sans-serif);padding:6px 10px;background:#0c1a14;color:#f4f4ec;border:2px solid #3f7a5e;box-sizing:border-box;-webkit-user-select:text;user-select:text}#adNome button{flex:none;min-height:44px;min-width:78px;font:700 14px/1.1 var(--font-body,sans-serif);color:#f4f4ec;background:#28483a;border:2px solid #3f7a5e;border-radius:4px;touch-action:none}#adNome .pri{background:#c8443a;border-color:#ffb0a0}#adNome button:disabled{opacity:.5}';

  // o retrato da ficha: a cabeça em pixel art, com as cores e a orelha da raça
  function retrato(R) {
    const c = document.createElement('canvas'); c.width = 20; c.height = 18; const g = c.getContext('2d'), C = R.cor, p = (k, x, y, w, h) => { g.fillStyle = k; g.fillRect(x, y, w, h); }, cao = R.esp === 'cao', or = C.orelha || C.ponta || C.pelo;
    if (R.orelha === 'gato' || R.orelha === 'pe') { for (const x of [3, 14]) { p(or, x, 2, 3, 5); p(or, x + (x < 9 ? 0 : 1), 1, 2, 2); p(R.orelha === 'pe' ? C.claro : C.rosa, x + 1, 4, 1, 3); } }
    p(C.pelo, 4, 5, 12, 10); p(C.pelo, 5, 4, 10, 12);
    if (R.orelha === 'caida') { p(or, 2, 5, 3, R.id === 'pug' ? 5 : 9); p(or, 15, 5, 3, R.id === 'pug' ? 5 : 9); } if (R.orelha === 'meia') { p(or, 3, 2, 3, 4); p(C.pelo2, 2, 4, 3, 3); p(or, 14, 2, 3, 4); p(C.pelo2, 15, 4, 3, 3); }
    if (R.extra === 'manchas') { p(C.m1, 4, 4, 6, 5); p(C.m2, 11, 4, 5, 5); } if (R.extra === 'mascara') { p(C.claro, 5, 9, 10, 7); p(C.claro, 6, 6, 2, 2); p(C.claro, 12, 6, 2, 2); } if (R.extra === 'peito') p(C.claro, 8, 7, 4, 8);
    if (R.extra === 'pontas') p(C.ponta, 6, 8, 8, 7); if (R.extra === 'cachos') { p(C.claro, 5, 1, 10, 4); p(C.claro, 1, 6, 4, 8); p(C.claro, 15, 6, 4, 8); } if (R.extra === 'pelo') { p(C.claro, 3, 10, 14, 6); p(C.pelo, 6, 8, 8, 5); } if (R.id === 'laranja') { p(C.pelo2, 9, 4, 2, 3); p(C.pelo2, 6, 4, 1, 2); p(C.pelo2, 13, 4, 1, 2); }
    if (cao) { p(C.focinho || C.claro, 7, 10, 6, 5); p(C.rosa, 9, 10, 2, 2); p(C.lingua, 9, 14, 2, 2); } else { p(R.extra === 'pontas' ? C.ponta : C.claro, 8, 11, 4, 3); p(C.rosa, 9, 11, 2, 1); p(C.bigode, 2, 12, 4, 1); p(C.bigode, 14, 12, 4, 1); }
    for (const x of [6, 12]) { p(C.olho, x, 7, 2, 3); p(C.pupila, x + (cao ? 0 : 0.5), 8, 1, 2); } return c;
  }

  function criar(api) {
    const S = () => (typeof api.S === 'function' ? api.S() : api.S), dd = () => S().dados;
    const T = (k) => window.T(k), fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
    const t = (k, ...a) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? q[1] || q[0] : q[0]; } a.forEach((v, i) => { s = s.split('{' + i + '}').join(v); }); return s; };
    let BI = null; const bichos = async () => BI || (BI = await Fases.carregar('bichos').catch(() => null)); bichos();
    const raiz = () => document.getElementById('raizJogo') || document.body, esperar = (ms) => (api.esperar ? api.esperar(ms) : new Promise((ok) => setTimeout(ok, ms)));
    const M = { mostra: null, pain: null, raf: 0 };
    const foi = (id) => !!((dd().adotados || {})[id]);
    function estilo() { if (document.getElementById('adCss')) return; const e = document.createElement('style'); e.id = 'adCss'; e.textContent = CSS; document.head.appendChild(e); }

    // ------------------------------------------------------------------ o bicho da vez, na sala
    const naGaiola = (id) => { const c = window.FutebolJS._canil || {}; for (const k of Object.keys(c)) c[k].visible = k !== id && !foi(k); };   // (8.9.1) quem veio para o tapete não está também na gaiola; quem ganhou casa não volta
    function tirarMostra() { const Q = M.mostra; M.mostra = null; naGaiola(null); if (!Q) return; for (const o of [Q.G.raiz, Q.G.sombra]) if (o.parent) o.parent.remove(o); for (const o of Q.lixo) try { o.dispose(); } catch (e) { /* nada */ } }
    function mostrar(B, q, L) { tirarMostra(); const s = S(), g = (s.dentro && s.dentro.grupo) || s.grupo, lixo = [], G = B.criarModelo((o) => { lixo.push(o); return o; }, q.raca); naGaiola(q.id); G.x = L.x; G.y = L.y || 0; G.sombraY = G.y; G.z = L.z; G.yaw = L.yaw == null ? SUL + 0.5 : L.yaw; G.estado = 'senta'; g.add(G.raiz, G.sombra); B.pose(G, 0.016); M.mostra = { G, lixo, t: 0, i: 0, yaw: G.yaw }; const k = G.esc < 1.3 ? 0.58 : G.esc < 1.7 ? 0.8 : 1, c = L.cam; api.camCena({ px: L.x + (c.px - L.x) * k, py: L.y + (c.py - L.y) * k, pz: L.z + (c.pz - L.z) * k, tx: L.x + (c.tx - L.x) * k, ty: L.y + 0.16 + (c.ty - L.y - 0.16) * k, tz: c.tz, fixo: true }); }   // o gato é pequeno: a câmera chega perto
    function relogio(B) { let ant = performance.now(); const passo = (n) => { if (!M.raf) return; const dt = Math.min(0.05, (n - ant) / 1000); ant = n; const Q = M.mostra; if (Q) { Q.t += dt; if (!Q.solto) { if (Q.t > 3) { Q.t = 0; const E = Q.G.cao ? ['senta', 'abana', 'deita', 'abana'] : ['senta', 'esfrega', 'deita', 'estica']; Q.i = (Q.i + 1) % E.length; Q.G.estado = E[Q.i]; Q.G.tEst = 0; } Q.G.tEst = (Q.G.tEst || 0) + dt * 0.8; Q.G.yaw = Q.yaw + Math.sin(performance.now() / 1700) * 0.35; } B.mover(Q.G, dt); B.pose(Q.G, dt); } M.raf = requestAnimationFrame(passo); }; M.raf = requestAnimationFrame(passo); }
    function parar() { if (M.raf) cancelAnimationFrame(M.raf); M.raf = 0; tirarMostra(); }

    // ------------------------------------------------------------------ o nome
    function pedirNome(atual) {
      return new Promise((ok) => {
        const el = document.createElement('div'); el.id = 'adNome'; el.innerHTML = '<div class="cx"><h3></h3><div class="l"><input type="text" maxlength="16" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="done"><button type="button" class="pri"></button><button type="button"></button></div></div>';
        const inp = el.querySelector('input'), bs = el.querySelectorAll('button'); el.querySelector('h3').textContent = T(TX.nome); inp.placeholder = T(TX.escreva); inp.setAttribute('aria-label', T(TX.escreva)); inp.value = atual || ''; bs[0].textContent = T(TX.ok); bs[1].textContent = T(TX.voltar);
        const limpo = () => { const v = (inp.value || '').replace(/[^\p{L}\p{M}\p{Nd} .'’\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16); bs[0].disabled = !/[\p{L}\p{Nd}]/u.test(v); return bs[0].disabled ? '' : v.charAt(0).toUpperCase() + v.slice(1); };
        const fim = (v) => { document.removeEventListener('keydown', tec, true); try { inp.blur(); } catch (e) { /* nada */ } el.remove(); ok(v); };
        const tec = (e) => { e.stopPropagation(); if (e.isComposing) return; if (e.key === 'Escape') { e.preventDefault(); fim(''); } else if (e.key === 'Enter') { e.preventDefault(); const v = limpo(); if (document.activeElement === bs[1]) fim(''); else if (v) fim(v); } };   // as teclas ficam na caixa: não andam nem abrem menu
        inp.oninput = limpo; bs[0].onclick = () => { const v = limpo(); if (v) fim(v); }; bs[1].onclick = () => fim(''); document.addEventListener('keydown', tec, true); limpo(); raiz().appendChild(el); setTimeout(() => { try { inp.focus(); inp.select(); } catch (e) { /* nada */ } }, 60);
      });
    }

    // ------------------------------------------------------------------ a tela: devolve { q, nome } ou null
    function painel(B, L) {
      return new Promise((ok) => {
        estilo(); const d = dd(), el = document.createElement('div'); el.id = 'adPain'; M.pain = el; let aba = 0, sel = null;
        el.innerHTML = '<div class="tp"><h3></h3><span class="vg"></span></div><div class="ab"><button type="button"></button><button type="button"></button></div><div class="gr"></div><div class="fi"></div><div class="pe"><button type="button" class="ad"></button><button type="button" class="vo"></button></div>';
        const $ = (c) => el.querySelector(c), abas = el.querySelectorAll('.ab button'), n = B.lista(d).length, lim = B.limite(d), cabe = n < lim; $('h3').textContent = T(TX.tit); $('.vg').textContent = t(TX.vagas, n, Math.max(lim, n)); abas[0].textContent = T(TX.caes); abas[1].textContent = T(TX.gatos); $('.ad').textContent = T(TX.adotar); $('.vo').textContent = T(TX.voltar);
        const fim = (r) => { document.removeEventListener('keydown', tec, true); el.remove(); M.pain = null; ok(r); };
        const escolher = (q) => { sel = q; mostrar(B, q, L); B.Sons.voz(M.mostra.G); for (const b of $('.gr').children) b.classList.toggle('on', b.dataset.id === q.id); const R = B.RACA[q.raca], f = $('.fi'); f.textContent = ''; const l1 = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p'), o = document.createElement('p'); b.textContent = q.n; l1.append(b, ' · ' + T(R.nome) + ' · ' + (q.a === 1 ? T(TX.ano) : t(TX.anos, q.a))); p.textContent = T(q.h); o.className = 'ob'; o.textContent = foi(q.id) ? T(TX.ja) : cabe ? T(TX.gratis) + ' ' + T(B.naGrande(d) ? TX.regra3 : TX.regra1) : T(lim > 1 ? TX.cheio3 : TX.cheio1); f.append(l1, p, o); f.scrollTop = 0; $('.ad').disabled = !cabe || foi(q.id); };
        const abrirAba = (k) => { aba = k; abas.forEach((b, i) => b.classList.toggle('on', i === k)); const g = $('.gr'); g.textContent = ''; const LQ = DOZE.filter((q) => (B.RACA[q.raca].esp === 'cao') === (k === 0)); for (const q of LQ) { const b = document.createElement('button'), s = document.createElement('span'); b.type = 'button'; b.dataset.id = q.id; s.textContent = q.n; b.append(retrato(B.RACA[q.raca]), s); if (foi(q.id)) b.classList.add('foi'); b.onclick = () => escolher(q); g.append(b); } escolher(LQ.find((q) => !foi(q.id)) || LQ[0]); };
        const tec = (e) => { if (document.getElementById('adNome')) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fim(null); } };
        abas[0].onclick = () => abrirAba(0); abas[1].onclick = () => abrirAba(1); $('.vo').onclick = () => fim(null);
        $('.ad').onclick = async () => { if (!sel || $('.ad').disabled) return; const nm = await pedirNome(sel.n); if (nm) fim({ q: sel, nome: nm }); };
        document.addEventListener('keydown', tec, true); raiz().appendChild(el); abrirAba(0); void aba;
      });
    }

    // ------------------------------------------------------------------ do mural ao "vamos para casa": L = { x, y, z, cam, jog: { x, z }, camF } na sala; dizer(texto) = quem cuida (opcional)
    async function abrir(L, dizer) {
      const B = await bichos(); if (!B || M.pain) return null; const s = S(), J = s.jog, ant = { x: J.x, z: J.z, yaw: J.yaw }; let r = null;
      try {
        api.camCena(L.cam); relogio(B); r = await painel(B, L); if (!r) return null;
        await api.preto(true, 350); const Q = M.mostra, G = Q.G; Q.solto = true; J.x = L.jog.x; J.z = L.jog.z; J.andando = false; J.rota = null; J.yaw = J.yawAlvo = yawPara(L.x - J.x, L.z - J.z); G.yaw = yawPara(J.x - L.x, J.z - L.z) + Math.PI / 2; G.estado = G.cao ? 'abana' : 'senta';
        const grande = B.RACA[r.q.raca].grande; if (!grande) { J.sentado = true; J.assento = 0.3; } J.gesto = 'estende'; api.camCena(L.camF); await api.preto(false, 350); B.Sons.voz(G);
        const d = dd(), b = B.adotar(d, { raca: r.q.raca, nome: r.nome, id: r.q.id, onde: B.naGrande(d) ? 'metro' : 'vila' }); (d.adotados || (d.adotados = {}))[r.q.id] = Math.max(1, d.dia | 0); api.gravar(d.ponto || 'chegada'); void b;
        try { if (api.coracoes) api.coracoes(G.x, G.y + 0.45 + 0.25 * G.esc, G.z); } catch (e) { /* nada */ }
        await esperar(1500); G.estado = G.cao ? 'abana' : 'esfrega'; await api.fala('jog', t(TX.jog1, r.nome)); if (dizer) await dizer(r); try { Dialogo.esconder(); } catch (e) { /* nada */ } J.gesto = null; await esperar(500);
        try { Espectros.mover('tranquilo', 3, 'adoção'); Espectros.mover('humilde', 2, 'adoção'); } catch (e) { /* nada */ }
        await api.preto(true, 350); return r;
      } finally { J.sentado = false; J.gesto = null; parar(); if (M.pain) { M.pain.remove(); M.pain = null; } const nm = document.getElementById('adNome'); if (nm) nm.remove(); J.x = ant.x; J.z = ant.z; J.yaw = J.yawAlvo = ant.yaw; try { api.camCena(null); } catch (e) { /* nada */ } if (r) { await api.preto(false, 350); const tx = t(B.naGrande(dd()) ? TX.foi3 : TX.foi1, r.nome); if (api.recado) api.recado(tx); else api.aviso(tx); } }
    }

    // ================================================================ A CLÍNICA DA CIDADE GRANDE (12 x 8): o ponto 'vet' do mapa
    //   C = { K, sala, pronto, PISO } do metropole.js. O bicho da vez aparece no tapete da adoção (oeste).
    const LM = { x: -3.7, y: 0.02, z: 0.5, cam: { px: -2.6, py: 1.25, pz: 3.3, tx: -2.55, ty: 0.42, tz: 0.5, fixo: true }, jog: { x: -2.85, z: 0.55 }, camF: { px: -3.2, py: 1.5, pz: 3.5, tx: -3.25, ty: 0.55, tz: 0.4, fixo: true } };
    //   (8.9.1, pedido do Herick) A SALA REFEITA com as peças do veterinarias.js: o canil com os bichos da adoção no fundo, a recepção com os preços, as
    //   raças e o horário, o consultório a nordeste, a loja a sudoeste, a espera a leste e o banho e tosa a sudeste. As placas na língua do jogo ou do país.
    function construirMetro(A, C) {
      const k = C.K(), VD = '#2a7a74', LJ = '#e88a3a', B = C.sala(A, { W: 12, D: 8, fundo: 0x12181a, dist: 7.0, baixo: '#86b8b0', alto: '#f0e8da', friso: VD, porta: VD, capacho: VD, piso: C.PISO.lajota('#c8bca8', '#ab9f8a') }), { x0, x1, z0, z1 } = B;
      const V = window.FutebolJS._vets.pecas(k, B, { T, d: dd(), DOZE, retrato, cor: VD, cor2: LJ }), AC = V.AC, NORTE = Math.PI / 2;
      V.piso(3.1, x1, z0, -0.95, '#c6d6d2', '#a2b8b4', 20, 0.8); V.piso(3.75, x1, 2.75, z1, '#8fb0b4', '#7a9aa0', 14, 0.6);
      // o canil e o canto da adoção: o tapete da pata e as fotos de quem já ganhou casa
      V.canil(x0 + 0.08, -1.92, 3, 5); V.tapete(LM.x, LM.z, 1.2); V.fotos('O', -1.28, 1.7);
      // a recepção: o balcão e a parede das informações
      V.balcao(1.4, z0 + 1.75, 2.7, '#e8dcc6', LJ); V.placa('N', 1.05, 2.42, 3.0, 0.42, TX.clinica, VD, '#fff6e0', { px: 14 }); V.precos('N', -1.08, 1.6); V.racas('N', 0.72, 1.62); V.relogio('N', 2.32, 1.95); V.horario('N', 2.32, 1.38, true);
      // o consultório: a mesa de exame, o raio-x, a bancada, as vacinas, o soro e o paciente
      V.exame(4.35, -2.05); V.raiox('N', 4.25, 1.75); V.diploma('N', 3.25, 1.75); V.bancada(z0 + 0.15, -1.3); V.vacinas(x1 - 0.36, -0.9); V.soro(3.45, -3.55); V.recupera(4.3, -3.5, 'pug');
      // a loja: a ração, os brinquedos e as coleiras
      V.racao('O', 2.05, 2.2); V.placa('O', 2.05, 2.2, 1.7, 0.32, V.PL.racao, LJ); V.brinquedos(-4.55, 3.55); V.coleiras('O', 0.3, 1.7);
      // a espera e o banho e tosa; a balança, a água e a torre do gato da casa
      for (let i = 0; i < 3; i++) { k.cadeira(B, x1 - 0.45, 0.05 + i * 0.85, Math.PI, VD, '#7fbab2'); B.sentar(x1 - 0.45, 0.05 + i * 0.85, -1, 0, 0.5); } V.revistas(4.25, 0.9, 0.6, 0.95); V.calendario('L', 0.35, 1.7); V.procura('L', 1.75, 1.65); V.bebedouro(3.2, -0.55);
      V.banho(4.75, 3.45); V.xampus(x1 - 0.17, 3.35, 0.96); V.placa('L', 3.35, 2.25, 1.1, 0.3, V.PL.banhoT, VD); V.balanca(2.45, 2.55); V.arranhador(-1.6, 3.5, 'frajola'); k.planta(B, x0 + 0.4, z1 - 0.4, 1.25, VD); k.planta(B, 1.3, z1 - 0.4, 1.1, LJ); V.soltar();
      const atende = async () => { const d = dd(), f = (x) => api.fala('mtAt', x); await f(t(d.adVet ? TX.doc2 : TX.doc1)); d.adVet = 1; try { Dialogo.esconder(); } catch (e) { /* nada */ } await abrir(LM, (r) => f(t(TX.doc3, r.nome))); };
      B.npc({ id: 'mtAt', seed: 731, fem: true, x: 1.6, z: z0 + 1.0, yaw: SUL, cores: ['#f4f4f0', '#2a8a84', '#f2994a', '#f4f4f0'], nome: X('Dra. Iara', 'Dr. Iara', 'Dra. Iara', 'Dott.ssa Iara', 'Dre Iara'), voz: 0, ax: 1.6, az: z0 + 2.75, txt: TX.atender, fn: atende });
      let nAv = 0; const diz = (tx) => { const n = ++nAv; api.aviso(tx); setTimeout(() => { if (n === nAv) try { api.aviso(''); } catch (e) { /* saiu */ } }, 4200); };
      const ver = (x, z, r, q) => B.ac(x, z, r, AC[q], async () => { diz(q === 'gatos' || q === 'caes' ? V.carinho(q) : V.dito(q)); });
      B.ac(LM.x, 1.75, 1.1, TX.ver, () => abrir(LM, null)); ver(-5.0, -2.5, 0.9, 'caes'); ver(-2.9, -2.5, 0.9, 'gatos'); ver(x0 + 0.95, -1.28, 0.7, 'fotos'); ver(-4.4, 2.75, 0.75, 'brinq'); ver(4.4, -1.2, 0.7, 'raiox'); ver(2.45, 2.4, 0.75, 'balanca'); ver(3.65, 2.75, 0.75, 'banho'); ver(4.95, 0.45, 0.6, 'vacinas'); ver(4.95, 1.6, 0.6, 'procura');
      k.luz(B, 0xfff0dc, 0.4, 13, -2.6, 2.4, 0.6); k.luz(B, 0xfaf4ec, 0.38, 12, 2.8, 2.4, 0.2);
      B.R.mtFluxo = { vit: 'cas', porta: { x: 0, z: z1 - 0.9 }, semSacola: true, lot: () => 2, pontos: { fichas: { x: 0.35, z: z0 + 2.8, yaw: NORTE }, racao: { x: x0 + 1.05, z: 1.75, yaw: Math.PI }, retratos: { x: -3.95, z: z0 + 1.55, yaw: NORTE }, cad: { x: x1 - 0.45, z: 0.9, yaw: Math.PI, senta: 0.5 } } };
      return C.pronto(B);
    }

    return { abrir, bichos, foi, DOZE, construirMetro, LM, sair: parar, _M: M, _tx: TX, _retrato: retrato };
  }

  // ================================================================ O BICHO NO QUARTO DA CIDADEZINHA (quem chama: fase2.js)
  //   Q = { grupo, livre(x, z), lim: { x0, x1, z0, z1 }, jog, modo(), hora(), dados (o save da cidade), gravar(dados), cama: { x, z, lado }, toast(txt), esperar }
  async function noQuarto(Q) {
    const B = await Fases.carregar('bichos').catch(() => null); if (!B || !Q.dados || B.naGrande(Q.dados)) return null; const b = B.lista(Q.dados)[0]; if (!b) return null;
    const lixo = [], guardar = (o) => { lixo.push(o); return o; }, T = (k) => window.T(k), t = (k, v) => T(k).split('{0}').join(v), esp = B.RACA[b.raca] || B.RACAS[0], G = B.criarModelo(guardar, b.raca), g = new THREE.Group();
    const cx = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(guardar(new THREE.BoxGeometry(w, h, d)), guardar(new THREE.MeshLambertMaterial({ color: c }))); m.position.set(x, y + h / 2, z); g.add(m); }, w = 0.5 + 0.22 * Math.min(1.4, esp.esc), P = Q.cama, px = P.x + P.lado * (w / 2 + 0.22);
    cx(w, 0.08, w * 0.8, esp.esp === 'cao' ? '#4a6aa8' : '#c87a3a', P.x, 0.016, P.z); cx(w - 0.12, 0.05, w * 0.8 - 0.12, '#f4ead8', P.x, 0.05, P.z); cx(0.2, 0.05, 0.2, '#e8742a', px, 0.016, P.z + 0.1); cx(0.14, 0.02, 0.14, '#8a5a2b', px, 0.06, P.z + 0.1);
    // a grade do quarto (20 cm), feita com o livre() da fase: os caminhos do bicho
    const c = 0.2, W = Math.ceil((Q.lim.x1 - Q.lim.x0) / c), H = Math.ceil((Q.lim.z1 - Q.lim.z0) / c), cx0 = (i) => Q.lim.x0 + (i + 0.5) * c, cz0 = (j) => Q.lim.z0 + (j + 0.5) * c, ok = new Uint8Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) ok[j * W + i] = Q.livre(cx0(i), cz0(j)) ? 1 : 0;
    const cel = (x, z) => [Math.max(0, Math.min(W - 1, Math.floor((x - Q.lim.x0) / c))), Math.max(0, Math.min(H - 1, Math.floor((z - Q.lim.z0) / c)))];
    const perto = (x, z) => { const [i0, j0] = cel(x, z); for (let r = 0; r < 8; r++) for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) if (i >= 0 && j >= 0 && i < W && j < H && ok[j * W + i] && Math.max(Math.abs(i - i0), Math.abs(j - j0)) === r) return [i, j]; return null; };
    const nav = { livre: (x, z) => { const [i, j] = cel(x, z); return !!ok[j * W + i]; }, pontoLivre: (x, z) => { const q = perto(x, z); return q ? { x: cx0(q[0]), z: cz0(q[1]) } : null; },
      caminho: (xa, za, xb, zb) => { const a = perto(xa, za), f = perto(xb, zb); if (!a || !f) return null; const ant = new Int32Array(W * H).fill(-1), ini = a[1] * W + a[0], fim = f[1] * W + f[0], F = [ini]; ant[ini] = ini; for (let k = 0; k < F.length && ant[fim] < 0; k++) { const q = F[k], i = q % W, j = (q - i) / W; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = i + di, z = j + dj, n = z * W + x; if (x < 0 || z < 0 || x >= W || z >= H || ant[n] >= 0 || !ok[n] || (di && dj && (!ok[j * W + x] || !ok[z * W + i]))) continue; ant[n] = q; F.push(n); } } if (ant[fim] < 0) return null; const L = []; for (let q = fim; q !== ini; q = ant[q]) L.push({ x: cx0(q % W), z: cz0(Math.floor(q / W)) }); return L.reverse(); } };
    const h0 = Q.hora(), Sf = { jog: Q.jog, get modo() { return Q.modo(); }, assentos: [] }, R = { mtBicho: { x: P.x, z: P.z, pote: { x: px, z: P.z + 0.1 }, lado: P.lado }, lim: Q.lim, assentos: [] };
    G.x = P.x; G.z = P.z; G.y = 0.08; G.sombraY = 0.07; G.yaw = SUL; G.estado = h0 >= 21 || h0 < 7 ? 'dorme' : 'deita'; g.add(G.raiz, G.sombra); Q.grupo.add(g); B.pose(G, 0.016);
    const V = B.casa({ api: {}, S: () => Sf, dd: () => ({ hora: Q.hora() }) }, R, G, nav);
    async function carinho() {
      const J = Q.jog, d = Q.dados, ja = b.carinho === (d.dia | 0); V.pausar(true); G.rota = null; G.pulo = null; J.yawAlvo = yawPara(G.x - J.x, G.z - J.z); G.yaw = yawPara(J.x - G.x, J.z - G.z); if (G.y > 0.2) { G.y = 0; G.sombraY = 0; } G.estado = G.cao ? 'abana' : 'esfrega'; B.Sons.voz(G);
      await Q.esperar(1700); G.estado = 'senta'; if (!ja) { b.carinho = d.dia | 0; Q.gravar(d); try { Espectros.mover('tranquilo', 1, 'carinho no bicho'); } catch (e) { /* nada */ } } Q.toast(t(ja ? TX.jaFoi : TX.gostou, b.nome)); V.pausar(false);
    }
    return { G, b, tick: (dt) => { try { V.tick(dt); } catch (e) { /* nada */ } }, alvo: () => (G.pulo ? null : { id: 'bicho', x: G.x, z: G.z, r: 1.1, alt: (G.y || 0) + 0.6 + 0.3 * esp.esc, txt: t(TX.carinho, b.nome), fn: carinho }), sair: () => { V.sair(); if (g.parent) g.parent.remove(g); for (const o of lixo) try { o.dispose(); } catch (e) { /* nada */ } } };
  }

  window.FutebolJS.registrarFase({ id: 'adocao', nome: 'A adoção na veterinária', nucleoMinimo: '8.6.0', iniciar: async () => {}, criar, noQuarto, DOZE, _tx: TX });
})();
