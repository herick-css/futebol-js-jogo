/* =====================================================================
   FUTEBOL JS · barbearia.js · A BARBEARIA DO TONINHO (arquivo SEPARADO, como academia.js e cinema.js)
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'barbearia' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     A cidade (cidade.js) baixa em segundo plano e chama criar(api) (api = apiBarbearia() da cidade). O prédio fica entre a quadra
     de futsal e a pizzaria (porta em x −19, na calçada sul) e o interior vem do interiores.js (R.barbearia).
   - (8.1.2, pedido do Herick) O MOVIMENTO: clientes entram, sentam no banco de espera, cortam o cabelo com o Toninho (que trabalha de
     verdade, com a tesoura e o pente), pagam e saem pela mesma porta. Com alguém na cadeira ele está ocupado: o jogador espera e é o
     próximo (tickFluxo, esperarVez, chamarJogador). Ao entrar já tem gente; no máximo 3 clientes, e um lugar do banco sempre livre.
   - Lá dentro quem atende é o TONINHO, o barbeiro. Falando com ele, o jogador SENTA na cadeira de corte (que gira para a sala) e escolhe
     vendo o corte nele mesmo (como no guarda-roupa). Três seções:
       Padrão ......... os cortes do criador de personagem, PRECO_PADRAO (50 fakes) cada;
       Meus cortes .... os que já são dele (o do criador e os que comprou): trocar é de graça;
       Especiais ...... os cortes do cosmeticos.js (CORTES_ESPECIAIS, com o preço de cada um).
     E o mesmo para BARBA E BIGODE (só personagem masculino): Padrão (os do criador, 50), Minhas barbas e Especiais (BARBAS_ESPECIAIS,
     ainda vazia). Dá para escolher corte e barba na mesma sentada (paga a soma).
     Desistiu: o corte de antes volta e o jogador diz uma das falas de DESISTIR.
   - A CENA DO CORTE tem 3 partes: o Toninho corta do lado · a câmera pisca · corta atrás · pisca (aqui o corte novo já entra) ·
     o Toninho fica na frente da câmera cortando e sai da frente: aparece o corte novo, sem outro corte de câmera.
   - A tesoura (mão direita) e o pente (mão esquerda) ficam NA FRENTE da mão, encostando na pontinha (presos no antebraço).
   - MÚSICA TEMA (punk rock leve, sintetizado): toca enquanto o jogador está lá dentro.
   - O visual fica no personagem: aparencia.estilo / aparencia.barba (e estiloNome / barbaNome quando é especial, para achar pelo nome).
   - (7.6.21) O HORÁRIO é o da agenda do Toninho (toninho.js): aberta só com ele lá dentro (fechada na segunda e no domingo, almoço
     das 12h às 13h na terça, quinta e sexta, quarta até as 13h, sábado das 8h às 16h). Sem o toninho.js, das 8h às 20h.
   - (7.6.21) A ABA PREMIUM (cabelo e barba): os 15 cortes e as 15 barbas/bigodes do cosmeticos.js que o Toninho aprende com os corações
     (toninho.js: 40 corações os cortes, 75 as barbas). Antes disso aparecem bloqueados. O DESCONTO dos corações (10%, 20%, 30%) vale em
     tudo. "Conversar" no menu dele (o papo do toninho.js). Depois da cena 100 o Dentinho trabalha aqui (varre perto da segunda cadeira).
     Nas cenas 30 e 60 (ao entrar com os corações) o barbearia.js não põe o Toninho nem a música: quem monta a cena é o toninho.js.
   - Salva em historia.cidade: barbearia = { conheceu, cortes: [cortes que já são dele], barbas: [barbas que já são dele], original (o corte do criador) }.
   ===================================================================== */
(function () {
  'use strict';

  const PRECO_PADRAO = 50;
  // os especiais à venda (nome igual ao do cosmeticos.js) e o preço em fakes
  const CORTES_ESPECIAIS = [
    { nome: 'Cascão', preco: 500 }, { nome: 'Nevou', preco: 250 }, { nome: 'Platinado disfarçado', preco: 300 }, { nome: 'Reflexo', preco: 280 },
    { nome: 'Risco duplo', preco: 150 }, { nome: 'Raio', preco: 220 }, { nome: 'Estrela', preco: 220 }, { nome: 'Tribal', preco: 260 },
    { nome: 'Três riscos', preco: 180 }, { nome: 'Desenho em V', preco: 200 }, { nome: 'Moicano espetado', preco: 260 }, { nome: 'Falso moicano', preco: 180 },
    { nome: 'Moicano vermelho', preco: 350 }, { nome: 'Na régua', preco: 150 }, { nome: 'Black disfarçado', preco: 240 }, { nome: 'Flat top', preco: 260 },
    { nome: 'Black moicano', preco: 280 }, { nome: 'Twist', preco: 300 }, { nome: 'Nudred', preco: 280 }, { nome: 'Dread disfarçado', preco: 380 },
    { nome: 'Trança nagô', preco: 400 }, { nome: 'Samurai', preco: 260 }, { nome: 'Mullet disfarçado', preco: 220 }, { nome: 'Crop francês', preco: 200 },
    { nome: 'Corte César', preco: 150 }, { nome: 'Surfista', preco: 240 }, { nome: 'Espetado', preco: 220 }, { nome: 'Cacheado disfarçado', preco: 240 },
    { nome: 'Lambido', preco: 180 }, { nome: 'Cogumelo', preco: 200 },
  ];
  // cortes que saíram da loja (e o que custaram): quem tinha recebe os fakes de volta, e quem estava com um deles volta para o corte de antes
  const RETIRADOS = { 'Maicaninho 2': 200, 'Cabelinho 3': 300 };
  // as barbas e bigodes especiais (cosmeticos.js, grupo 'barba' ou 'bigode'): ainda não tem nenhuma pronta. Um cosmético fora das tabelas sai por PRECO_ESPECIAL
  const BARBAS_ESPECIAIS = [];
  // (7.6.21) os PREMIUM do Toninho (nome igual ao do cosmeticos.js): só aparecem liberados depois do aviso dele (toninho.js)
  const CORTES_PREMIUM = [
    { nome: 'Topete clássico', preco: 420 }, { nome: 'Pompadour brilhante', preco: 480 }, { nome: 'Ondas 360', preco: 520 }, { nome: 'Cachos definidos', preco: 460 },
    { nome: 'Black com risco', preco: 440 }, { nome: 'Man bun', preco: 400 }, { nome: 'Franja texturizada', preco: 380 }, { nome: 'Ondulado esvoaçante', preco: 450 },
    { nome: 'Slick back', preco: 420 }, { nome: 'Mechas californianas', preco: 620 }, { nome: 'Rabo baixo elegante', preco: 430 }, { nome: 'Tranças boxeadoras', preco: 560 },
    { nome: 'Bob assimétrico', preco: 470 }, { nome: 'Coque bailarina', preco: 410 }, { nome: 'Ondas Hollywood', preco: 590 },
  ];
  const BARBAS_PREMIUM = [
    { nome: 'Barba lenhador', preco: 380 }, { nome: 'Barba viking', preco: 480 }, { nome: 'Barba degradê', preco: 340 }, { nome: 'Barba âncora', preco: 320 },
    { nome: 'Barba Balbo', preco: 340 }, { nome: 'Barba Ducktail', preco: 400 }, { nome: 'Barba Garibaldi', preco: 420 }, { nome: 'Barba imperial', preco: 300 },
    { nome: 'Costeletas ligadas', preco: 360 }, { nome: 'Barba navalhada', preco: 440 },
    { nome: 'Bigode handlebar', preco: 300 }, { nome: 'Bigode imperial', preco: 280 }, { nome: 'Bigode chevron', preco: 260 }, { nome: 'Bigode ferradura', preco: 320 }, { nome: 'Bigode Dalí', preco: 360 },
  ];
  const PRECO_ESPECIAL = 200;
  const NO_QUADRO = ['Degradê com risco', 'Topete'];               // o quadro na parede mostra só ALGUNS: estes do padrão e os 2 primeiros especiais
  const H_ABRE = 8, H_FECHA = 20;

  // ------------------------------------------------------------------ textos (pt → en, es, it, fr)
  const TRAD = {
    'Toninho': ['Toninho', 'Toninho', 'Toninho', 'Toninho'],
    // os cortes especiais
    'Cascão': ['Cascão', 'Cascão', 'Cascão', 'Cascão'], 'Nevou': ['Snowfall', 'Nevada', 'Nevicata', 'Neige'],
    'Platinado disfarçado': ['Platinum fade', 'Platinado degradado', 'Platino sfumato', 'Platine dégradé'], 'Reflexo': ['Highlights', 'Reflejos', 'Colpi di sole', 'Mèches'],
    'Risco duplo': ['Double line', 'Raya doble', 'Doppia riga', 'Double raie'], 'Raio': ['Lightning bolt', 'Rayo', 'Fulmine', 'Éclair'],
    'Estrela': ['Star', 'Estrella', 'Stella', 'Étoile'], 'Tribal': ['Tribal', 'Tribal', 'Tribale', 'Tribal'],
    'Três riscos': ['Three lines', 'Tres rayas', 'Tre righe', 'Trois raies'], 'Desenho em V': ['V design', 'Diseño en V', 'Disegno a V', 'Motif en V'],
    'Moicano espetado': ['Spiked mohawk', 'Mohicano de pinchos', 'Moicano a punte', 'Iroquoise à pointes'], 'Falso moicano': ['Faux hawk', 'Falso mohicano', 'Finto moicano', 'Fausse iroquoise'],
    'Moicano vermelho': ['Red mohawk', 'Mohicano rojo', 'Moicano rosso', 'Iroquoise rouge'], 'Na régua': ['Sharp line-up', 'Contorno perfecto', 'Contorno preciso', 'Contour net'],
    'Black disfarçado': ['Afro fade', 'Afro degradado', 'Afro sfumato', 'Afro dégradé'], 'Flat top': ['Flat top', 'Flat top', 'Flat top', 'Flat top'],
    'Black moicano': ['Afro mohawk', 'Mohicano afro', 'Moicano afro', 'Iroquoise afro'], 'Twist': ['Twists', 'Twists', 'Twist', 'Twists'],
    'Nudred': ['Sponge twists', 'Rizos esponja', 'Ricci a spugna', 'Boucles éponge'], 'Dread disfarçado': ['Dreads with fade', 'Rastas con degradado', 'Dread sfumati', 'Dreads dégradés'],
    'Trança nagô': ['Cornrows', 'Trenzas de raíz', 'Treccine afro', 'Tresses collées'], 'Samurai': ['Samurai', 'Samurái', 'Samurai', 'Samouraï'],
    'Mullet disfarçado': ['Mullet fade', 'Mullet degradado', 'Mullet sfumato', 'Mulet dégradé'], 'Crop francês': ['French crop', 'Crop francés', 'Crop francese', 'Crop à la française'],
    'Corte César': ['Caesar cut', 'Corte César', 'Taglio Cesare', 'Coupe César'], 'Surfista': ['Surfer', 'Surfista', 'Surfista', 'Surfeur'],
    'Espetado': ['Spiky', 'De punta', 'A punte', 'En pointes'], 'Cacheado disfarçado': ['Curly fade', 'Rizado degradado', 'Ricci sfumati', 'Bouclé dégradé'],
    'Lambido': ['Slicked side part', 'Engominado', 'Leccato', 'Gominé'], 'Cogumelo': ['Mushroom', 'Champiñón', 'Fungo', 'Champignon'],
    'Falar com o Toninho': ['Talk to Toninho', 'Hablar con Toninho', 'Parla con Toninho', 'Parler à Toninho'],
    'Fala, chefe! Bem-vindo à Barbearia do Toninho.': ['Hey, boss! Welcome to Toninho’s Barbershop.', '¡Hola, jefe! Bienvenido a la Barbería de Toninho.', 'Ciao, capo! Benvenuto dal Barbiere Toninho.', 'Salut, chef ! Bienvenue au salon de Toninho.'],
    'Aqui a navalha é afiada e o papo é de graça.': ['Here the razor is sharp and the chat is free.', 'Aquí la navaja está afilada y la charla es gratis.', 'Qui il rasoio è affilato e le chiacchiere sono gratis.', 'Ici, le rasoir est affûté et la causette est gratuite.'],
    'Senta aí que a gente escolhe com calma.': ['Have a seat, we’ll pick it out together, no rush.', 'Siéntate, que elegimos con calma.', 'Siediti, scegliamo con calma.', 'Assieds-toi, on choisit tranquillement.'],
    'Opa! Senta aí que hoje tem corte bom.': ['Hey! Take a seat, we’ve got good cuts today.', '¡Hola! Siéntate, que hoy hay buenos cortes.', 'Ehi! Siediti, oggi ci sono bei tagli.', 'Salut ! Assieds-toi, aujourd’hui il y a de belles coupes.'],
    'Voltou! Vai dar um tapa no visual?': ['You’re back! Going to freshen up the look?', '¡Volviste! ¿Vas a darle un toque al look?', 'Sei tornato! Diamo una sistemata al look?', 'Te revoilà ! On rafraîchit la coupe ?'],
    'Chega mais, a cadeira tá livre!': ['Come on in, the chair’s free!', '¡Acércate, la silla está libre!', 'Vieni, la sedia è libera!', 'Approche, le fauteuil est libre !'],
    'Barbearia do Toninho': ['Toninho’s Barbershop', 'Barbería de Toninho', 'Barbiere Toninho', 'Salon de Toninho'],
    'Padrão': ['Standard', 'Estándar', 'Standard', 'Classique'],
    'Meus cortes': ['My cuts', 'Mis cortes', 'I miei tagli', 'Mes coupes'],
    'Especiais': ['Special', 'Especiales', 'Speciali', 'Spéciales'],
    'atual': ['current', 'actual', 'attuale', 'actuelle'],
    'seu': ['yours', 'tuyo', 'tuo', 'à toi'],
    '{0} fakes': ['{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'],
    'Você tem {0} fakes': ['You have {0} fakes', 'Tienes {0} fakes', 'Hai {0} fakes', 'Tu as {0} fakes'],
    'Cortar · {0} fakes': ['Cut · {0} fakes', 'Cortar · {0} fakes', 'Taglia · {0} fakes', 'Couper · {0} fakes'],
    'Cortar · grátis': ['Cut · free', 'Cortar · gratis', 'Taglia · gratis', 'Couper · gratuit'],
    'Desistir': ['Never mind', 'Desistir', 'Lascia stare', 'Laisser tomber'],
    'Esse é o seu corte agora.': ['That’s your cut right now.', 'Ese es tu corte ahora.', 'È il tuo taglio adesso.', 'C’est ta coupe actuelle.'],
    'Faltam {0} fakes para esse corte.': ['You need {0} more fakes for this cut.', 'Te faltan {0} fakes para este corte.', 'Ti mancano {0} fakes per questo taglio.', 'Il te manque {0} fakes pour cette coupe.'],
    'Toque num corte para ver como fica.': ['Tap a cut to see how it looks.', 'Toca un corte para ver cómo queda.', 'Tocca un taglio per vedere come sta.', 'Touche une coupe pour voir le résultat.'],
    'Os especiais ainda estão chegando. Volta daqui a pouco!': ['The special cuts are still on their way. Come back soon!', 'Los especiales todavía están llegando. ¡Vuelve en un rato!', 'Gli speciali stanno ancora arrivando. Torna tra poco!', 'Les spéciales arrivent bientôt. Reviens tout à l’heure !'],
    'Pensando bem, acho melhor eu pesquisar uns cortes antes.': ['On second thought, I’d better look up some cuts first.', 'Pensándolo bien, mejor investigo unos cortes antes.', 'Ripensandoci, è meglio che prima cerchi qualche taglio.', 'Tout bien réfléchi, je ferais mieux de chercher quelques coupes avant.'],
    'Hmm... vou dar uma olhada em umas fotos e depois eu volto.': ['Hmm... I’ll check out some photos and come back later.', 'Mmm... voy a mirar unas fotos y después vuelvo.', 'Mmm... guardo qualche foto e poi torno.', 'Hmm... je vais regarder quelques photos et je reviens.'],
    'Sabe de uma coisa? Vou pensar mais um pouco antes de mexer no cabelo.': ['You know what? I’ll think a bit more before touching my hair.', '¿Sabes qué? Lo voy a pensar un poco más antes de tocarme el pelo.', 'Sai una cosa? Ci penso ancora un po’ prima di toccare i capelli.', 'Tu sais quoi ? Je vais réfléchir encore un peu avant de toucher à mes cheveux.'],
    'Acho que hoje não. Deixa eu ver umas referências primeiro.': ['Maybe not today. Let me find some references first.', 'Creo que hoy no. Déjame ver unas referencias primero.', 'Forse oggi no. Prima voglio vedere qualche riferimento.', 'Pas aujourd’hui, je crois. Je vais d’abord chercher des idées.'],
    'Melhor não arriscar. Vou pesquisar uns estilos e volto outro dia.': ['Better not risk it. I’ll research some styles and come back another day.', 'Mejor no arriesgar. Voy a buscar unos estilos y vuelvo otro día.', 'Meglio non rischiare. Cerco qualche stile e torno un altro giorno.', 'Mieux vaut ne pas prendre de risque. Je vais chercher des styles et je reviendrai.'],
    'Tranquilo, chefe. A cadeira tá aqui quando quiser.': ['No worries, boss. The chair’s here whenever you want.', 'Tranquilo, jefe. La silla está aquí cuando quieras.', 'Tranquillo, capo. La sedia è qui quando vuoi.', 'Pas de souci, chef. Le fauteuil est là quand tu veux.'],
    'De boa! Pesquisa aí e volta que eu deixo na régua.': ['All good! Do your research and come back, I’ll make it sharp.', '¡Tranqui! Investiga y vuelve, que te lo dejo perfecto.', 'Tranquillo! Fai le tue ricerche e torna, te lo sistemo alla perfezione.', 'Tranquille ! Cherche un peu et reviens, je te ferai ça nickel.'],
    'Fechou! Bora pro trampo.': ['Deal! Let’s get to work.', '¡Hecho! Vamos al trabajo.', 'Fatto! Al lavoro.', 'Ça marche ! Au boulot.'],
    'Pronto! Ficou na régua.': ['Done! Sharp as a ruler.', '¡Listo! Quedó perfecto.', 'Fatto! Preciso al millimetro.', 'Voilà ! Nickel.'],
    'Olha esse espelho, chefe. Tá outro homem!': ['Look in that mirror, boss. You’re a new man!', 'Mira ese espejo, jefe. ¡Eres otro!', 'Guarda lo specchio, capo. Sei un altro!', 'Regarde-toi dans le miroir, chef. Tu es un autre homme !'],
    'Olha esse espelho. Tá outra pessoa!': ['Look in that mirror. You’re a new person!', 'Mira ese espejo. ¡Eres otra persona!', 'Guarda lo specchio. Sei un’altra persona!', 'Regarde-toi dans le miroir. Tu es quelqu’un d’autre !'],
    'Ficou brabo!': ['Looks awesome!', '¡Quedó brutal!', 'È venuto fortissimo!', 'C’est trop stylé !'],
    'Caramba, ficou muito bom!': ['Wow, that looks really good!', '¡Caramba, quedó muy bien!', 'Caspita, è venuto benissimo!', 'Waouh, c’est vraiment réussi !'],
    'Corte novo: {0}': ['New cut: {0}', 'Corte nuevo: {0}', 'Taglio nuovo: {0}', 'Nouvelle coupe : {0}'],
    'CORTES': ['CUTS', 'CORTES', 'TAGLI', 'COUPES'],
    'Cabelo': ['Hair', 'Pelo', 'Capelli', 'Cheveux'],
    'Tirar a barba': ['Shave it off', 'Afeitarse', 'Radersi', 'Se raser'], 'grátis': ['free', 'gratis', 'gratis', 'gratuit'], 'Barba feita!': ['Clean shave!', '¡Afeitado listo!', 'Rasatura fatta!', 'Rasage terminé !'], 'Rosto liso. Dá para mudar o corte também.': ['Smooth face. You can change the cut too.', 'Cara lisa. También puedes cambiar el corte.', 'Viso liscio. Puoi cambiare anche il taglio.', 'Visage lisse. Tu peux aussi changer la coupe.'],   // (8.4.2)
    'Barba e bigode': ['Beard & mustache', 'Barba y bigote', 'Barba e baffi', 'Barbe et moustache'],
    'Minhas barbas': ['My beards', 'Mis barbas', 'Le mie barbe', 'Mes barbes'],
    'Barba': ['Beard', 'Barba', 'Barba', 'Barbe'],
    'Só bigodinho': ['Mustache only', 'Solo bigotito', 'Solo baffetti', 'Juste une moustache'],
    'Toque numa barba para ver como fica.': ['Tap a beard to see how it looks.', 'Toca una barba para ver cómo queda.', 'Tocca una barba per vedere come sta.', 'Touche une barbe pour voir le résultat.'],
    'Essa é a sua barba agora.': ['That’s your beard right now.', 'Esa es tu barba ahora.', 'È la tua barba adesso.', 'C’est ta barbe actuelle.'],
    'Faltam {0} fakes para esse visual.': ['You need {0} more fakes for this look.', 'Te faltan {0} fakes para este look.', 'Ti mancano {0} fakes per questo look.', 'Il te manque {0} fakes pour ce look.'],
    'Barba nova: {0}': ['New beard: {0}', 'Barba nueva: {0}', 'Barba nuova: {0}', 'Nouvelle barbe : {0}'],
    // (7.6.16) a barba antes do presente e o giro da cadeira
    'A barba ainda está crescendo! Ela só aparece quando a história chegar no presente.': ['Your beard is still growing! It only shows up once the story reaches the present.', '¡La barba todavía está creciendo! Solo aparece cuando la historia llega al presente.', 'La barba sta ancora crescendo! Compare solo quando la storia arriva al presente.', 'La barbe pousse encore ! Elle n’apparaît que lorsque l’histoire arrive au présent.'],
    'Ainda não tem barba pra fazer, chefe. Volta daqui a uns anos!': ['No beard to trim yet, boss. Come back in a few years!', 'Todavía no hay barba para hacer, jefe. ¡Vuelve en unos años!', 'Non c’è ancora barba da fare, capo. Torna tra qualche anno!', 'Pas encore de barbe à tailler, chef. Reviens dans quelques années !'],
    'Girar a cadeira': ['Spin the chair', 'Girar la silla', 'Gira la poltrona', 'Tourner le fauteuil'],
    'Arraste para girar': ['Drag to spin', 'Arrastra para girar', 'Trascina per girare', 'Fais glisser pour tourner'],
    'Girar para a esquerda': ['Spin left', 'Girar a la izquierda', 'Gira a sinistra', 'Tourner à gauche'],
    'Girar para a direita': ['Spin right', 'Girar a la derecha', 'Gira a destra', 'Tourner à droite'],
    'E MAIS...': ['AND MORE...', 'Y MÁS...', 'E ALTRI...', 'ET PLUS...'],
  };
  Object.assign(TRAD, {
    // (7.6.21) os cortes premium
    'Topete clássico': ['Classic quiff', 'Tupé clásico', 'Ciuffo classico', 'Banane classique'], 'Pompadour brilhante': ['Glossy pompadour', 'Pompadour brillante', 'Pompadour lucido', 'Pompadour brillant'],
    'Ondas 360': ['360 waves', 'Ondas 360', 'Onde 360', '360 waves'], 'Cachos definidos': ['Defined curls', 'Rizos definidos', 'Ricci definiti', 'Boucles définies'],
    'Black com risco': ['Afro with a part line', 'Afro con raya', 'Afro con riga', 'Afro avec raie'], 'Man bun': ['Man bun', 'Moño masculino', 'Chignon da uomo', 'Chignon homme'],
    'Franja texturizada': ['Textured fringe', 'Flequillo texturizado', 'Frangia sfilata', 'Frange texturisée'], 'Ondulado esvoaçante': ['Flowing waves', 'Ondulado al viento', 'Mosso al vento', 'Ondulé aérien'],
    'Slick back': ['Slick back', 'Peinado hacia atrás', 'Tirati indietro', 'Plaqué en arrière'], 'Mechas californianas': ['Balayage highlights', 'Mechas californianas', 'Meches californiane', 'Mèches californiennes'],
    'Rabo baixo elegante': ['Sleek low ponytail', 'Coleta baja elegante', 'Coda bassa elegante', 'Queue basse élégante'], 'Tranças boxeadoras': ['Boxer braids', 'Trenzas boxeadoras', 'Trecce da boxeur', 'Tresses boxeuses'],
    'Bob assimétrico': ['Asymmetric bob', 'Bob asimétrico', 'Caschetto asimmetrico', 'Carré asymétrique'], 'Coque bailarina': ['Ballerina bun', 'Moño de bailarina', 'Chignon da ballerina', 'Chignon de danseuse'],
    'Ondas Hollywood': ['Hollywood waves', 'Ondas Hollywood', 'Onde Hollywood', 'Ondulations Hollywood'],
    // (7.6.21) as barbas e bigodes premium
    'Barba lenhador': ['Lumberjack beard', 'Barba de leñador', 'Barba da boscaiolo', 'Barbe de bûcheron'], 'Barba viking': ['Viking beard', 'Barba vikinga', 'Barba vichinga', 'Barbe viking'],
    'Barba degradê': ['Faded beard', 'Barba degradada', 'Barba sfumata', 'Barbe dégradée'], 'Barba âncora': ['Anchor beard', 'Barba ancla', 'Barba ad ancora', 'Barbe ancre'],
    'Barba Balbo': ['Balbo beard', 'Barba Balbo', 'Barba Balbo', 'Barbe Balbo'], 'Barba Ducktail': ['Ducktail beard', 'Barba Ducktail', 'Barba Ducktail', 'Barbe Ducktail'],
    'Barba Garibaldi': ['Garibaldi beard', 'Barba Garibaldi', 'Barba Garibaldi', 'Barbe Garibaldi'], 'Barba imperial': ['Imperial beard', 'Barba imperial', 'Barba imperiale', 'Barbe impériale'],
    'Costeletas ligadas': ['Friendly mutton chops', 'Patillas unidas', 'Basette unite', 'Favoris reliés'], 'Barba navalhada': ['Razor-lined beard', 'Barba perfilada a navaja', 'Barba rifinita a rasoio', 'Barbe taillée au rasoir'],
    'Bigode handlebar': ['Handlebar mustache', 'Bigote manubrio', 'Baffi a manubrio', 'Moustache en guidon'], 'Bigode imperial': ['Imperial mustache', 'Bigote imperial', 'Baffi imperiali', 'Moustache impériale'],
    'Bigode chevron': ['Chevron mustache', 'Bigote chevron', 'Baffi chevron', 'Moustache chevron'], 'Bigode ferradura': ['Horseshoe mustache', 'Bigote herradura', 'Baffi a ferro di cavallo', 'Moustache en fer à cheval'],
    'Bigode Dalí': ['Dalí mustache', 'Bigote Dalí', 'Baffi alla Dalí', 'Moustache à la Dalí'],
    // (7.6.21) a interface nova
    'Premium': ['Premium', 'Premium', 'Premium', 'Premium'],
    'bloqueado': ['locked', 'bloqueado', 'bloccato', 'verrouillé'],
    'O Toninho ainda está treinando esses cortes no manequim. Fica mais amigo dele!': ['Toninho is still practicing these cuts on his mannequin. Get closer to him!', 'Toninho todavía está practicando estos cortes en el maniquí. ¡Hazte más amigo de él!', 'Toninho sta ancora provando questi tagli sul manichino. Diventa più suo amico!', 'Toninho s’entraîne encore à ces coupes sur son mannequin. Rapproche-toi de lui !'],
    'O Toninho ainda está treinando essas barbas. Fica mais amigo dele!': ['Toninho is still practicing these beards. Get closer to him!', 'Toninho todavía está practicando estas barbas. ¡Hazte más amigo de él!', 'Toninho sta ancora provando queste barbe. Diventa più suo amico!', 'Toninho s’entraîne encore à ces barbes. Rapproche-toi de lui !'],
    'Desconto de amigo: {0}%': ['Friend discount: {0}%', 'Descuento de amigo: {0}%', 'Sconto amico: {0}%', 'Remise d’ami : {0} %'],
    'Conversar': ['Chat', 'Conversar', 'Chiacchierare', 'Discuter'],
    'Falar com o Dentinho': ['Talk to Dentinho', 'Hablar con Dentinho', 'Parla con Dentinho', 'Parler à Dentinho'],
    'Dentinho': ['Dentinho', 'Dentinho', 'Dentinho', 'Dentinho'],
    'Ih, chefe, já deu minha hora! Fechando aqui. Volta depois que eu te deixo na régua.': ['Oops, boss, my shift’s over! Closing up. Come back later and I’ll get you looking sharp.', 'Uy, jefe, ¡ya es mi hora! Estoy cerrando. Vuelve después y te dejo impecable.', 'Ops, capo, è la mia ora! Sto chiudendo. Torna più tardi che ti sistemo a puntino.', 'Oups, chef, c’est l’heure ! Je ferme. Reviens plus tard, je te ferai une coupe nickel.'],
    'Bora!': ['Let’s go!', '¡Vamos!', 'Andiamo!', 'C’est parti !'],
    'Espero que você corte melhor do que fala.': ['I hope you cut better than you talk.', 'Espero que cortes mejor de lo que hablas.', 'Spero che tu tagli meglio di come parli.', 'J’espère que tu coupes mieux que tu ne parles.'],
    'Ih, chegou azedo, hein, chefe? Senta aí que eu te dou um trato mesmo assim.': ['Whoa, someone’s grumpy today, boss. Have a seat, I’ll fix you up anyway.', 'Uy, llegaste amargado, ¿eh, jefe? Siéntate que igual te dejo bien.', 'Eh, arrivi acido, eh, capo? Siediti che ti sistemo lo stesso.', 'Oh là, t’es de mauvais poil, chef ? Assieds-toi, je m’occupe de toi quand même.'],
    'Agora não': ['Not now', 'Ahora no', 'Non adesso', 'Pas maintenant'],
  });
  Object.assign(TRAD, {   // (8.1.2) o movimento da barbearia
    'O que você quer fazer?': ['What do you want to do?', '¿Qué quieres hacer?', 'Cosa vuoi fare?', 'Que veux-tu faire ?'],
    'Opa, chefe! Tô com a tesoura na cabeça de outro aqui. Senta ali que o próximo é você.': ['Hey, boss! I’ve got my scissors on someone else’s head here. Have a seat, you’re next.', '¡Opa, jefe! Tengo la tijera en la cabeza de otro. Siéntate ahí que sigues tú.', 'Ehi, capo! Ho le forbici sulla testa di un altro. Siediti lì, il prossimo sei tu.', 'Oh, chef ! J’ai les ciseaux sur la tête d’un autre. Assieds-toi là, tu es le prochain.'],
    'Calma, chefe, se eu olhar pra você eu corto a orelha do homem. Espera ali um minutinho.': ['Easy, boss, if I look at you I’ll cut this one’s ear off. Wait there a minute.', 'Calma, jefe, si te miro le corto la oreja a este. Espera ahí un minutito.', 'Calma, capo, se ti guardo taglio un orecchio a questo qui. Aspetta lì un minutino.', 'Doucement, chef, si je te regarde je coupe l’oreille de celui-ci. Attends là une minute.'],
    'Esperar a minha vez': ['Wait for my turn', 'Esperar mi turno', 'Aspettare il mio turno', 'Attendre mon tour'],
    'Volto outra hora': ['I’ll come back later', 'Vuelvo en otro momento', 'Torno un’altra volta', 'Je repasserai'],
    'De boa! Mais tarde a fila anda.': ['No worries! The line moves later on.', '¡Tranquilo! Más tarde avanza la fila.', 'Tranquillo! Più tardi la fila scorre.', 'Pas de souci ! Plus tard, la file avance.'],
    'Próximo! Vem, chefe, a cadeira tá quentinha.': ['Next! Come on, boss, the chair’s warm.', '¡Siguiente! Ven, jefe, la silla está calentita.', 'Il prossimo! Vieni, capo, la sedia è calda.', 'Au suivant ! Viens, chef, le fauteuil est tout chaud.'],
    'Pronto, chefe. Na régua.': ['Done, boss. Sharp as a ruler.', 'Listo, jefe. Quedó impecable.', 'Fatto, capo. Preciso al millimetro.', 'Voilà, chef. Tiré au cordeau.'],
    'Próximo!': ['Next!', '¡Siguiente!', 'Il prossimo!', 'Au suivant !'],
    'Ó o talento! Cinquenta fakes, chefe.': ['Look at that talent! Fifty fakes, boss.', '¡Mira qué talento! Cincuenta fakes, jefe.', 'Guarda che talento! Cinquanta fakes, capo.', 'Admire le talent ! Cinquante fakes, chef.'],
    'Falar com quem está esperando': ['Talk to someone waiting', 'Hablar con quien está esperando', 'Parlare con chi aspetta', 'Parler à quelqu’un qui attend'],
    'Cliente': ['Customer', 'Cliente', 'Cliente', 'Client'],
    'Eu só vim aparar. Da última vez saí daqui com um raio na nuca.': ['I just came for a trim. Last time I left with a lightning bolt on my neck.', 'Solo vine a recortar. La última vez salí con un rayo en la nuca.', 'Sono venuto solo per una spuntata. L’ultima volta sono uscito con un fulmine sulla nuca.', 'Je viens juste pour égaliser. La dernière fois, je suis reparti avec un éclair sur la nuque.'],
    'O Toninho corta bem, mas não pergunta de futebol que a tesoura para no ar.': ['Toninho cuts well, but don’t ask about football or the scissors stop mid-air.', 'Toninho corta bien, pero no le preguntes de fútbol que la tijera se queda en el aire.', 'Toninho taglia bene, ma non chiedergli di calcio, che le forbici si fermano a mezz’aria.', 'Toninho coupe bien, mais ne parle pas de foot, sinon les ciseaux s’arrêtent en l’air.'],
    'Essa revista aqui é de quando eu tinha cabelo.': ['This magazine is from when I still had hair.', 'Esta revista es de cuando yo tenía pelo.', 'Questa rivista è di quando avevo i capelli.', 'Ce magazine date de l’époque où j’avais des cheveux.'],
    'Tem casamento sábado. A noiva mandou eu vir aqui, não foi convite.': ['There’s a wedding Saturday. The bride sent me here, and it wasn’t a suggestion.', 'Hay una boda el sábado. La novia me mandó aquí, y no fue una sugerencia.', 'C’è un matrimonio sabato. La sposa mi ha mandato qui, e non era un consiglio.', 'Il y a un mariage samedi. La mariée m’a envoyé ici, et ce n’était pas une suggestion.'],
    'Pode sentar, a conversa é de graça e a espera também.': ['Have a seat, the chat is free and so is the wait.', 'Siéntate, la charla es gratis y la espera también.', 'Siediti, le chiacchiere sono gratis e l’attesa pure.', 'Assieds-toi, la causette est gratuite et l’attente aussi.'],
    'Quarenta minutos de fila por um corte de cinco. E eu volto toda semana.': ['Forty minutes in line for a five-minute cut. And I come back every week.', 'Cuarenta minutos de fila por un corte de cinco. Y vuelvo todas las semanas.', 'Quaranta minuti di fila per un taglio di cinque. E torno ogni settimana.', 'Quarante minutes d’attente pour cinq de coupe. Et je reviens chaque semaine.'],
  });
  if (typeof I18N !== 'undefined') for (const k of Object.keys(TRAD)) if (!I18N[k]) I18N[k] = TRAD[k];
  const DESISTIR = ['Pensando bem, acho melhor eu pesquisar uns cortes antes.', 'Hmm... vou dar uma olhada em umas fotos e depois eu volto.', 'Sabe de uma coisa? Vou pensar mais um pouco antes de mexer no cabelo.', 'Acho que hoje não. Deixa eu ver umas referências primeiro.', 'Melhor não arriscar. Vou pesquisar uns estilos e volto outro dia.'];

  // ------------------------------------------------------------------ sons (WebAudio do jogo): a máquina zumbindo e a tesoura
  const audio = () => (typeof Som !== 'undefined' && Som.audio && !Som.mudo ? Som.audio : null);
  function maquina(seg) {
    const A = audio(); if (!A) return;
    try {
      const c = A.ctx, t = c.currentTime, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
      o.type = 'sawtooth'; o.frequency.value = 118; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.2;
      lfo.frequency.value = 7; lg.gain.value = 0.02; lfo.connect(lg); lg.connect(g.gain);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.08); g.gain.setValueAtTime(0.06, t + seg - 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + seg);
      o.connect(f); f.connect(g); g.connect(A.mestre); o.start(t); lfo.start(t); o.stop(t + seg + 0.05); lfo.stop(t + seg + 0.05);
    } catch (e) { /* sem som */ }
  }
  function tesoura() {
    const A = audio(); if (!A) return;
    try {
      const c = A.ctx, t = c.currentTime, n = Math.floor(c.sampleRate * 0.05), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      for (const dt of [0, 0.09]) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = 3200; g.gain.value = 0.18; s.connect(f); f.connect(g); g.connect(A.mestre); s.start(t + dt); }
    } catch (e) { /* sem som */ }
  }

  // ------------------------------------------------------------------ MÚSICA TEMA: punk rock leve (pop punk de skate), em Ré maior, 160 bpm.
  //   Bateria reta (bumbo no 1 e no 3, caixa no 2 e no 4, chimbal em colcheia), baixo em colcheia, power chords com distorção leve
  //   (abafadas, com a primeira de cada compasso aberta) e, a partir da 2ª volta, um solinho chiclete. 8 compassos: D A Bm G · Bm G D A.
  const MusicaBarb = (() => {
    let R = null;
    const PASSO = 60 / 160 / 2;
    const RAIZ = [38, 33, 35, 31, 35, 31, 38, 33];                 // Ré, Lá, Si, Sol · Si, Sol, Ré, Lá (o acorde de Si é menor: a quinta é a mesma)
    const SOLO = [[78, 0, 78, 76, 74, -1, 76, 78], [76, 0, 73, 0, 69, -1, -1, -1], [74, 0, 74, 76, 78, 0, 81, 0], [79, 0, 78, 76, 74, -1, -1, -1],
      [78, 0, 81, 0, 83, 0, 81, 78], [79, 0, 78, 79, 81, -1, -1, -1], [78, 0, 76, 74, 76, 0, 78, 0], [76, 0, -1, -1, 73, 0, 76, 0]];
    const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const curvaDist = (k) => { const n = 256, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } return c; };
    function osc(r, tipo, f, t, dur, vol, dest, ate) { const o = r.c.createOscillator(), g = r.c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.03); }
    function ruido(r, t, dur, vol, tipoF, freq, dest) { const s = r.c.createBufferSource(), f = r.c.createBiquadFilter(), g = r.c.createGain(); s.buffer = r.rb; f.type = tipoF; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.03); }
    function passo(r, p, t) {
      const ps = p % 8, cp = Math.floor(p / 8) % 8, raiz = RAIZ[cp], volta = Math.floor(p / 64);
      if (ps === 0 || ps === 4 || (ps === 5 && cp % 2)) { osc(r, 'sine', 140, t, 0.15, 0.8, r.bat, 45); }
      if (ps === 2 || ps === 6) { ruido(r, t, 0.15, 0.45, 'bandpass', 1800, r.bat); osc(r, 'triangle', 200, t, 0.07, 0.25, r.bat, 160); }
      ruido(r, t, ps === 7 && cp === 7 ? 0.25 : 0.04, ps % 2 ? 0.1 : 0.16, 'highpass', 7500, r.bat);
      if (p % 64 === 0 && p > 0) ruido(r, t, 1.4, 0.22, 'highpass', 5000, r.bat);
      const aberta = ps === 0; for (const [d, q] of [[0, 1], [7, 0.75], [12, 0.5]]) osc(r, 'sawtooth', hz(raiz + 12 + d), t, aberta ? PASSO * 1.8 : PASSO * 0.45, (aberta ? 0.11 : 0.08) * q, r.gt);
      osc(r, 'triangle', hz(raiz), t, PASSO * 0.85, 0.32, r.bx); osc(r, 'sawtooth', hz(raiz), t, PASSO * 0.6, 0.06, r.bx);
      if (volta >= 1) {
        const n = SOLO[cp][ps];
        if (n > 0) { let d = 1; while (ps + d < 8 && SOLO[cp][ps + d] === 0) d++; const o = r.c.createOscillator(), g = r.c.createGain(), dur = PASSO * d * 0.92; o.type = 'square'; o.frequency.setValueAtTime(hz(n), t);
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.045, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(r.ld); o.start(t); o.stop(t + dur + 0.03); }
      }
    }
    // (8.2.1) a música é gravada de 2 em 2 compassos (16 passos) e toca pronta (jogo.js: AudioJogo.fita); depois da introdução os 8 compassos se repetem. Antes
    //   era marcada passo a passo com 0,3 s de folga e um relógio de 25 ms: falhava sempre que a tela travava
    const guardado = new Map();
    const quieto = () => typeof Som === 'undefined' || Som.mudo || Som.mudoDe('geral') || Som.mudoDe('musica') || !Som.volume('musica') || !Som.volume('geral');
    function mesa(c, dst) {                                             // as peças por onde o som passa (uma por gravação)
      const r = { c, saida: dst };
      if (!RB || RB.sampleRate !== c.sampleRate) { RB = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = RB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } r.rb = RB;
      r.bat = c.createGain(); r.bat.gain.value = 0.8; r.bat.connect(r.saida);
      r.gt = c.createGain(); const ws = c.createWaveShaper(); ws.curve = curvaDist(9); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2300; r.gt.connect(ws); ws.connect(lp); lp.connect(r.saida);
      r.bx = c.createGain(); const lb = c.createBiquadFilter(); lb.type = 'lowpass'; lb.frequency.value = 700; r.bx.connect(lb); lb.connect(r.saida);
      r.ld = c.createGain(); const ll = c.createBiquadFilter(); ll.type = 'lowpass'; ll.frequency.value = 3000; r.ld.connect(ll); ll.connect(r.saida);
      return r;
    }
    let RB = null;
    function montar(A) {
      const c = A.ctx, r = { c, saida: c.createGain() };
      r.saida.gain.setValueAtTime(0.0001, c.currentTime); r.saida.gain.exponentialRampToValueAtTime(0.16, c.currentTime + 1.2); r.saida.connect(A.musica || A.mestre);
      r.fita = AudioJogo.fita({ ctx: c, saida: r.saida, quieto, un: PASSO * 16, cauda: 2, cache: guardado, plano: (i) => ({ n: 1, chave: i < 4 ? i : 4 + i % 4 }),
        gerar: (c2, dst, t0, i) => { const m = mesa(c2, dst); for (let p = 0; p < 16; p++) passo(m, i * 16 + p, t0 + p * PASSO); return PASSO * 16; } });
      return r;
    }
    return {
      tocar() { const A = audio(); if (!A || R) return; try { R = montar(A); } catch (e) { R = null; } },
      parar() {
        const r = R; if (!r) return; R = null; r.fita.parar(1);
        try { const t = r.c.currentTime; r.saida.gain.cancelScheduledValues(t); r.saida.gain.setValueAtTime(Math.max(0.0001, r.saida.gain.value), t); r.saida.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); } catch (e) { /* sem som */ }
        setTimeout(() => { try { r.saida.disconnect(); } catch (e) { /* já foi */ } }, 900);
      },
      tocando: () => !!R,
    };
  })();

  // ------------------------------------------------------------------ o painel da escolha (como o guarda-roupa da Fase 2: à direita, a tela livre para ver o corte)
  const CSS = `
#bbPainel { position: fixed; z-index: 12; top: 0; right: 0; bottom: 0; width: min(46vw, 400px); box-sizing: border-box; padding: calc(52px + env(safe-area-inset-top, 0px)) max(8px, env(safe-area-inset-right, 0px)) calc(8px + env(safe-area-inset-bottom, 0px)) 8px;
  display: flex; flex-direction: column; gap: 6px; --mx-ink: #2a1206; --mx-creme: #fff0c8; color: #fff0c8; background: linear-gradient(90deg, rgba(10,6,3,0), rgba(10,6,3,0.84) 14%); }
#bbPainel .bTit { margin: 0 0 0 14px; font: 700 15px/1.2 var(--font-display); letter-spacing: 0.1em; text-transform: uppercase; text-shadow: 0 2px 0 #2a1206; }
#bbPainel .bGrana { margin: 0 0 0 14px; font: 700 12px/1.2 var(--font-display); letter-spacing: 0.06em; color: #f2c230; }
#bbPainel .bAbas { display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px; margin-left: 14px; }
#bbPainel .bAbas .pxBtn { min-height: 30px; }
#bbPainel .bModo { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-left: 14px; }
#bbPainel .bModo .pxBtn { min-height: 30px; }
#bbPainel .bSub { margin: 8px 0 4px; font: 700 11px/1.2 var(--font-display); letter-spacing: 0.08em; text-transform: uppercase; color: #f0a020; }
#bbPainel .bCorpo { flex: 1 1 auto; min-height: 0; overflow-y: auto; margin-left: 14px; padding-right: 4px; }
#bbPainel .bGrade { display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px; }
#bbPainel .pxBtn { --p: var(--p2, 2px); height: auto; min-height: 38px; font-size: 11px; line-height: 1.15; padding: 3px 4px; white-space: normal; flex-direction: column; justify-content: center; }
#bbPainel .pxBtn small { display: block; font-size: 9px; opacity: 0.85; margin-top: 2px; }
#bbPainel .pxBtn.on { border-image-source: var(--sp-laranja); color: #fff; }
#bbPainel .pxBtn[disabled] { opacity: 0.5; }
#bbPainel .bVazio { margin: 12px 4px; font: 400 12px/1.4 system-ui, sans-serif; opacity: 0.85; }
#bbPainel .bMsg { margin: 0 0 0 14px; min-height: 15px; font: 400 12px/1.3 system-ui, sans-serif; color: #ffd27a; }
#bbPainel .bFim { margin-left: 14px; display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
/* (7.6.16) girar a cadeira: arrastar na parte livre da tela (onde está o jogador) ou os botões embaixo */
#bbArrasta { position: fixed; z-index: 11; left: 0; top: calc(52px + env(safe-area-inset-top, 0px)); bottom: calc(64px + env(safe-area-inset-bottom, 0px)); right: min(46vw, 400px); touch-action: none; cursor: grab; }
#bbGiro { position: fixed; z-index: 12; left: max(10px, env(safe-area-inset-left, 0px)); right: min(46vw, 400px); bottom: calc(10px + env(safe-area-inset-bottom, 0px)); display: flex; align-items: center; justify-content: center; gap: 8px; --mx-ink: #2a1206; color: #fff0c8; pointer-events: none; }
#bbGiro .pxBtn { --p: var(--p2, 2px); pointer-events: auto; width: 46px; min-width: 0; height: 40px; font-size: 16px; padding: 0; }
#bbGiro span { font: 700 11px/1.2 var(--font-display); letter-spacing: 0.06em; text-transform: uppercase; text-shadow: 0 2px 0 #2a1206; text-align: center; }`;
  function estilo() { if (document.getElementById('bbCss')) return; const st = document.createElement('style'); st.id = 'bbCss'; st.textContent = CSS; document.head.appendChild(st); }
  const escH = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function criar(api) {
    const S = api.S, T_ = (t) => T(t), Tf_ = (t, ...a) => Tf(t, ...a);
    // (7.6.16) a barba só existe no PRESENTE (depois da peneira "dois anos depois"); antes disso ela ainda está crescendo
    const presente = () => { const d = S() && S().dados; return !!(d && d.pro && d.pro.presente); };
    const M = { R: null, B: null, T: null, cortando: 0, fios: [], tTes: 0, quadro: null, tesoura: null, pente: null, cadeiraM: null, anim: null, cli: [], serv: null, vez: false, tProx: 20, folga: 0 };
    const dadosB = () => { const d = S().dados; d.barbearia = d.barbearia || { conheceu: false, cortes: [] }; d.barbearia.cortes = d.barbearia.cortes || []; d.barbearia.barbas = d.barbearia.barbas || []; return d.barbearia; };
    const hora = () => S().dados.hora;
    const TM = () => { const s = S(); return (s && s.toninhoMod) || null; };   // (7.6.21) o toninho.js (a agenda, os corações, as cenas)
    const aberto = () => { const t = TM(); if (t && t.barbeariaAberta) { try { return !!t.barbeariaAberta(); } catch (e) { /* cai no horário fixo */ } } return hora() >= H_ABRE && hora() < H_FECHA; };
    const rotuloFechada = () => { const t = TM(); if (t && t.rotuloFechada) { try { const r = t.rotuloFechada(); if (r) return r; } catch (e) { /* o de sempre */ } } return T_('Barbearia fechada. Abre às 8h.'); };
    const desconto = () => { const t = TM(); try { return t && t.desconto ? (t.desconto() || 0) : 0; } catch (e) { return 0; } };
    const liberado = (k) => { const t = TM(); try { return !!(t && t.liberado && t.liberado(k === 'barba' ? 'barbas' : 'cortes')); } catch (e) { return false; } };
    const aparencia = () => (PERSONAGEM.aparencia || (PERSONAGEM.aparencia = {}));
    const fem = () => PERSONAGEM.genero === 'F';
    const pk = (l) => l[Math.floor(Math.random() * l.length)];
    // os cortes à venda: { i (índice na lista do jogo), nome, preco, especial }
    // CABELO e BARBA com a mesma lógica: a lista do jogo, os preços especiais e a lista do que já é dele (pelo nome)
    //   padroes: os do criador (PRECO_PADRAO) · especiais: os cosméticos (preço da tabela; fora dela, PRECO_ESPECIAL) · meus: os que já são dele
    const precoT = (v) => { const p = api.precoAmizade ? api.precoAmizade('toninho', v) : v, d = desconto(); return d ? Math.max(1, Math.round(p * (1 - d))) : p; };   // amizade com o Toninho -25 ou menos: +25% · (7.6.21) os corações: −10/20/30%
    const tipoDe = (lista, tabela, donos, tabPrem) => {
      const ehPrem = (n) => tabPrem.some((x) => x.nome === n);
      const padroes = () => lista().map((c, i) => ({ i, nome: c.nome, preco: precoT(PRECO_PADRAO) })).filter((c) => !lista()[c.i].cosmetico);
      const especiais = () => lista().map((c, i) => ({ i, nome: c.nome })).filter((c) => lista()[c.i].cosmetico && !lista()[c.i].metro && !ehPrem(c.nome))   /* (8.0.10) os dos salões da cidade grande ficam lá */
        .map((c) => { const t = tabela.find((x) => x.nome === c.nome); return Object.assign(c, { preco: precoT(t ? t.preco : PRECO_ESPECIAL), ord: t ? tabela.indexOf(t) : 99 }); }).sort((a, b) => a.ord - b.ord);
      // (7.6.21) os premium do Toninho, na ordem da tabela (os do gênero do personagem primeiro)
      const premium = () => { const g = fem() ? 'F' : 'M', gn = (c) => { const x = lista()[c.i]; return !x.g || x.g === 'U' || x.g === g ? 0 : 1; };
        return lista().map((c, i) => ({ i, nome: c.nome })).filter((c) => lista()[c.i].cosmetico && !lista()[c.i].metro && ehPrem(c.nome))
          .map((c) => { const t = tabPrem.find((x) => x.nome === c.nome); return Object.assign(c, { preco: precoT(t.preco), ord: tabPrem.indexOf(t) + gn(c) * 100, premium: true }); }).sort((a, b) => a.ord - b.ord); };
      return { padroes, especiais, premium, donos, meus: () => padroes().concat(especiais(), premium()).filter((c) => donos().includes(c.nome)), nome: (i) => (lista()[i] ? lista()[i].nome : '') };
    };
    const TIPOS = {
      cabelo: tipoDe(() => ESTILOS_CABELO, CORTES_ESPECIAIS, () => dadosB().cortes, CORTES_PREMIUM),
      barba: tipoDe(() => ESTILOS_BARBA, BARBAS_ESPECIAIS, () => dadosB().barbas, BARBAS_PREMIUM),
    };
    const ehEspecial = (k, i) => { const l = k === 'barba' ? ESTILOS_BARBA : ESTILOS_CABELO; return !!(l[i] && l[i].cosmetico); };
    const especiais = () => TIPOS.cabelo.especiais();

    // ---------------------------------------------------------------- LÁ DENTRO: o Toninho, a cadeira que gira, o quadro e a música
    const acha = (lista, n) => Math.max(0, lista.findIndex((x) => x.nome === n));
    function entrou(R) {
      const s = S(), B = R.barbearia; if (!B) return;
      M.R = R; M.B = B; M.cortando = 0;
      const tm = TM(), naCena = !!(tm && ((tm.cenaNaBarbearia && tm.cenaNaBarbearia()) || (tm.reservarCenaBarbearia && tm.reservarCenaBarbearia())));   // (7.6.21) as cenas 30 e 60 do toninho.js: ao entrar com os corações, a barbearia sem o Toninho e sem música (o toninho.js monta)
      if (naCena) { montarCadeira(R, B); montarQuadro(R); M.T = null; return; }
      const ap = { pele: PELES_FITZ[3].cor, cabelo: CORES_CABELO[0].cor, estilo: acha(ESTILOS_CABELO, 'Degradê com risco'), rosto: acha(ROSTOS, 'Sorridente'), labio: 3, barba: acha(ESTILOS_BARBA, 'Cavanhaque com bigode'), corBarba: CORES_CABELO[0].cor };
      const A = api.criarNPCFixo(ap, false, 0, ['#f2f2ee', '#1c1c1f', '#2a3f66', '#1c1c1f']);
      A.tipo = 'parado'; A.x = B.toninho.x; A.z = B.toninho.z; A.yaw = A.yawAlvo = B.toninho.yaw; M.T = A;
      s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.toninho = { A, nome: T_('Toninho'), voz: 3 };
      // a tesoura e o pente: na FRENTE da mão, encostando na pontinha. Presos no antebraço (cotovelo), que é o que fica visível
      //   quando o braço dobra: a mão termina em y = −0,65 do ombro (−0,65 − cotovelo.y no antebraço).
      const naPonta = (braco, malha) => { const ant = braco.cotovelo || braco; malha.position.set(0, -0.65 - (braco.cotovelo ? braco.cotovelo.position.y : 0), 0); malha.visible = false; ant.add(malha); return malha; };
      const Gt = new api.Geo();
      Gt.box(0.075, 0.035, 0.035, '#1c1c1f', 0, -0.0175, 0);                          // as argolas encostadas na ponta da mão
      Gt.box(0.022, 0.17, 0.018, '#d8dde3', -0.014, -0.12, 0); Gt.box(0.022, 0.17, 0.018, '#aeb4bc', 0.014, -0.12, 0.004);   // as duas lâminas, para a frente
      M.tesoura = naPonta(A.m.bracoD, Gt.malha(api.MAT));
      const Gp = new api.Geo(); Gp.box(0.03, 0.15, 0.012, '#1c1c1f', 0, -0.075, 0); for (let k = 0; k < 5; k++) Gp.box(0.024, 0.008, 0.012, '#1c1c1f', 0.026, -0.02 - k * 0.026, 0);   // o pente
      M.pente = naPonta(A.m.bracoE, Gp.malha(api.MAT));
      montarCadeira(R, B);
      montarQuadro(R);
      montarDentinho(B);
      montarFluxo();                                                       // (8.1.2) os clientes
      try { if (typeof Musica !== 'undefined' && Musica.ceder) Musica.ceder('barbearia'); } catch (e) { /* sem música */ }
      MusicaBarb.tocar();
    }
    // a cadeira de corte (gira junto com quem está sentado) e o assento dela (reservado: só no corte)
    function montarCadeira(R, B) {
      const C = B.cadeira, Gc = new api.Geo();
      Gc.box(0.62, 0.06, 0.62, '#9aa0a8', 0, 0, 0); Gc.box(0.16, 0.36, 0.16, '#c9ced4', 0, 0.06, 0);
      Gc.box(0.6, 0.14, 0.58, '#8a1f24', 0, 0.42, 0); Gc.box(0.62, 0.05, 0.6, '#c9ced4', 0, 0.38, 0);
      Gc.box(0.58, 0.78, 0.12, '#8a1f24', 0, 0.56, 0.3); Gc.box(0.32, 0.2, 0.1, '#8a1f24', 0, 1.4, 0.31); Gc.box(0.05, 0.22, 0.05, '#c9ced4', 0, 1.3, 0.31);
      for (const sx of [-1, 1]) { Gc.box(0.08, 0.07, 0.48, '#1c1c1f', sx * 0.33, 0.78, 0.02); Gc.box(0.05, 0.22, 0.05, '#c9ced4', sx * 0.33, 0.56, 0.2); }
      Gc.box(0.5, 0.05, 0.16, '#c9ced4', 0, 0.16, -0.42); Gc.box(0.05, 0.3, 0.05, '#c9ced4', 0, 0.18, -0.3);
      M.cadeiraM = Gc.malha(api.MAT); M.cadeiraM.position.set(C.x, 0, C.z); R.grupo.add(M.cadeiraM);
      M.cadeira = api.assento(C.x, C.z, C.fx, C.fz, C.h, 'cadeira'); M.cadeira.ocupado = { reservado: true };
      girarCadeira(Math.PI / 2);
    }
    // (7.6.21) o DENTINHO ajudante (depois da cena 100 do toninho.js): varre perto da segunda cadeira
    function montarDentinho(B) {
      const tm = TM(); M.D = null;
      try { if (!tm || !tm.livre || !tm.livre() || !(tm.TO().livreDia < (S().dados.dia || 1))) return; } catch (e) { return; }
      const ap = tm.apDentinho(), R2 = tm.ROUPA_DENTINHO || [2, ['#7a7e86', '#1c1c1f', '#f2f2ee', '#f2f2ee']];
      ap.estilo = acha(ESTILOS_CABELO, 'Degradê com risco'); ap.barba = 0;
      const D = api.criarNPCFixo(ap, false, R2[0], R2[1]); D.tipo = 'parado'; D.x = 2.85; D.z = -1.15; D.y = 0; D.yaw = D.yawAlvo = Math.PI * 0.8; M.D = D;
      const Gv = new api.Geo(); Gv.box(0.03, 1.05, 0.03, '#8a5a2b', 0, -0.55, 0); Gv.box(0.26, 0.08, 0.06, '#c8352b', 0, -1.1, 0); for (let k = 0; k < 6; k++) Gv.box(0.02, 0.07, 0.02, '#f2c230', -0.11 + k * 0.044, -1.17, 0);
      const ant = D.m.bracoD.cotovelo || D.m.bracoD, vas = Gv.malha(api.MAT); vas.position.set(0, -0.65 - (D.m.bracoD.cotovelo ? D.m.bracoD.cotovelo.position.y : 0), 0); ant.add(vas); D.vassoura = vas;
      const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.dentinho = { A: D, nome: T_('Dentinho'), voz: 2 };
    }
    // a cadeira olhando para yaw (o mesmo jeito de contar do jogador: π/2 = norte, para o espelho; −π/2 = sul, para a sala)
    function girarCadeira(yaw) { if (M.cadeiraM) M.cadeiraM.rotation.y = yaw - Math.PI / 2; if (M.cadeira) { M.cadeira.yaw = yaw; M.cadeira.fx = Math.cos(yaw); M.cadeira.fz = -Math.sin(yaw); } }
    // o quadro da parede: só ALGUNS cortes (NO_QUADRO + os 2 primeiros especiais) e um "e mais..."
    function montarQuadro(R) {
      const lista = NO_QUADRO.filter((n) => ESTILOS_CABELO.some((c) => !c.cosmetico && c.nome === n)).map((n) => ({ nome: n, preco: PRECO_PADRAO })).concat(especiais().slice(0, 2));
      const W = 1.7, H = 0.62 + 0.3 * lista.length, q = M.B.quadro;
      const tex = api.guardar(api.texCanvas(170, Math.round(H * 100), (g, w, h) => {
        g.fillStyle = '#1f2a22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
        g.fillStyle = '#f2c230'; g.font = 'bold 15px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(T_('CORTES'), w / 2, 22);
        g.font = 'bold 12px monospace'; g.fillStyle = '#f4efe2';
        lista.forEach((c, i) => { const y = 50 + i * 30; g.textAlign = 'left'; g.fillText(c.nome, 12, y); g.textAlign = 'right'; g.fillText(String(c.preco), w - 12, y); });
        g.textAlign = 'center'; g.fillStyle = '#c9a24a'; g.fillText(T_('E MAIS...'), w / 2, 50 + lista.length * 30);
      }, false));
      const m = new THREE.Mesh(api.guardar(new THREE.PlaneGeometry(W, H)), api.guardar(new THREE.MeshLambertMaterial({ map: tex })));
      m.position.set(q.x, 1.25 + H / 2, q.z + 0.02); R.grupo.add(m); M.quadro = m;
    }
    function saiu() {
      const s = S();
      MusicaBarb.parar(); fecharPainel();
      try { if (typeof Musica !== 'undefined' && Musica.retomar) Musica.retomar('barbearia'); } catch (e) { /* sem música */ }
      soltarFluxo(); M.cortando = 0; M.anim = null; for (const f of M.fios) if (f.m.parent) f.m.parent.remove(f.m); M.fios = [];
      M.R = null; M.B = null; M.T = null; M.quadro = null; M.tesoura = null; M.pente = null; M.cadeira = null; M.cadeiraM = null;
      if (s && s.falantesExtra) { delete s.falantesExtra.toninho; delete s.falantesExtra.dentinho; delete s.falantesExtra.clienteBarb; }
      M.D = null;
    }
    const dentro = () => { const s = S(); return !!(s && s.dentro && s.dentro.nome === 'barbearia' && M.B); };

    function alvos(v) {
      if (!dentro() || M.cortando || M.ocupado) return;
      if (M.D && !M.D.fala) v.push({ x: M.D.x, z: M.D.z, r: 1.5, txt: T_('Falar com o Dentinho'), fn: falarComDentinho, y: 2.3 });
      if (!M.T) return;
      for (const c of M.cli) if (c.fase === 'espera' && !c.A.fala) v.push({ x: c.A.x, z: c.A.z, r: 1.3, txt: T_('Falar com quem está esperando'), fn: () => papoCliente(c), y: 1.9 });
      v.push({ x: M.T.x, z: M.T.z, r: 1.7, txt: T_('Falar com o Toninho'), fn: () => falarComToninho(), y: 2.3, pri: !M.vez });
    }
    async function falarComDentinho() {
      const D = M.D, J = S().jog, tm = TM(); if (!D || !tm) return;
      D.fala = true; M.ocupado = true; D.yawAlvo = Math.atan2(-(J.z - D.z), J.x - D.x);
      try { await api.fala('dentinho', tm.falaDentinho()); } catch (e) { console.warn(e); } finally { Dialogo.esconder(); D.fala = false; M.ocupado = false; }
    }

    // ---------------------------------------------------------------- senta e ESCOLHE (preview no próprio jogador): cabelo e barba
    // ---------------------------------------------------------------- (8.1.2, pedido do Herick) O MOVIMENTO: OS CLIENTES DO TONINHO
    //   Entram pela porta, sentam no banco de espera (três lugares; um fica sempre livre), vão um de cada vez para a cadeira, o Toninho
    //   corta (do lado e por trás, com a mesma animação do corte do jogador), o cabelo novo aparece, eles pagam e saem pela mesma porta.
    //   Ao entrar já tem gente (é o meio do dia): quase sempre alguém na cadeira e até dois esperando. Com o Toninho cortando ele está
    //   OCUPADO: o jogador espera a vez (sentado no banco ou de pé) e é o próximo da cadeira. M.cli = [{ A, fase, lugar, ap, t }], M.serv = o da
    //   cadeira. Perto de fechar ninguém mais entra; nas cenas 30 e 60 (sem o Toninho) não tem movimento.
    const TON_LADO = () => ({ x: M.B.cadeira.x + 0.94, z: M.B.cadeira.z - 0.05, yaw: Math.PI }), TON_TRAS = () => ({ x: M.B.cadeira.x + 0.05, z: M.B.cadeira.z + 0.95, yaw: Math.PI / 2 });
    const bancos = () => (S().assentos || []).filter((a) => Math.abs(a.x + 4.45) < 0.12);
    const portaB = () => { const e = M.R.entrada || { x: 0, z: 3 }; return { x: e.x, z: e.z }; };
    // o jogador parado na frente da porta: quem entra ou sai desvia dele
    const desvioX = () => { const J = S().jog, P = portaB(); return Math.hypot(J.x - P.x, J.z - P.z) < 1.6 && Math.abs(J.x - P.x) < 0.75 ? P.x + (J.x > P.x ? -0.85 : 0.85) : P.x; };
    const ESTILOS_NOVOS = ['Raspado', 'Curto', 'Degradê com risco', 'Topete', 'Militar'];
    function novoCli() {
      const f = Math.random() < 0.22, ap = api.apFixa ? api.apFixa(20000 + Math.floor(Math.random() * 70000), f ? 'F' : 'M') : null; if (!ap) return null;
      const cor = pk([['#2a64b8', '#2a2a2e'], ['#c8352b', '#3a4a5a'], ['#f4f4ec', '#4a6fa5'], ['#3a7a5a', '#2a2a2e'], ['#e8a33a', '#3a3a5a'], ['#7a7e86', '#1c1c1f']]), roupa = f ? 1 : 0, cores = [cor[0], cor[1], '#f2f2ee', '#f2f2ee'];
      const A = api.criarNPCFixo(ap, f, roupa, cores); A.tipo = 'cena'; A.y = 0; A.vel = 1.15; return { A, f, ap, roupa, cores, fase: 'novo', lugar: null, t: 0 };
    }
    function sentarCli(c, a) { const A = c.A; A.rota = null; A.andando = false; A.sentado = true; A.assento = a.h; A.x = a.x; A.z = a.z; A.yaw = A.yawAlvo = a.yaw; a.ocupado = A; c.lugar = a; c.fase = 'espera'; c.t = 0; }
    function naCadeira(c) {
      const C = M.cadeira, A = c.A; if (c.lugar) { c.lugar.ocupado = null; c.lugar = null; } girarCadeira(Math.PI / 2);
      A.rota = null; A.andando = false; A.sentado = true; A.assento = C.h; A.x = C.x; A.z = C.z; A.y = 0; A.yaw = A.yawAlvo = Math.PI / 2; C.ocupado = A; c.fase = 'corte'; c.t = 0; M.serv = c; M.serv.passo = 0;
    }
    function posToninho(q) { const T = M.T; T.tipo = 'cena'; T.rota = null; T.andando = false; T.x = q.x; T.z = q.z; T.yaw = T.yawAlvo = q.yaw; }
    function montarFluxo() {
      M.cli = []; M.serv = null; M.vez = false; M.tProx = 12 + Math.random() * 18; if (!M.T || !aberto()) return;
      const L = bancos().slice().sort(() => Math.random() - 0.5), n = Math.floor(Math.random() * 2.4);
      for (let i = 0; i < n && i < L.length - 1; i++) { const c = novoCli(); if (!c) break; sentarCli(c, L[i]); M.cli.push(c); }
      if (Math.random() < 0.7) { const c = novoCli(); if (c) { naCadeira(c); c.t = Math.random() * 12; M.cli.push(c); posToninho(TON_LADO()); c.passo = 1; c.corta = true; pegarFerramentas(c); } }
    }
    function soltarFluxo() { for (const c of M.cli || []) { if (c.lugar) c.lugar.ocupado = null; try { api.descartarPessoa(c.A); } catch (e) { /* já saiu */ } } M.cli = []; M.serv = null; M.vez = false; }
    function pegarFerramentas(c) { const C = M.B.cadeira; M.cab = { x: C.x, y: 1.3, z: C.z }; M.corFio = c.ap.cabelo || '#1C140F'; mostrarFerramentas(true); }
    const ir = (A, pts, v) => { A.tipo = 'cena'; A.sentado = false; api.andar(A, pts, v || 1.15); };
    const parou = (c, lim) => { const A = c.A || c; return !A.rota || !A.rota.length || c.t > lim; };
    const tonLivre = () => !M.serv && !M.ocupado && !M.cortando;
    function balao(txt, A, nome) { try { if (api.balao && S().modo === 'livre') api.balao(A, nome, T_(txt), { seg: 2.8 }); } catch (e) { /* sem balão */ } }
    // o corte terminou: o mesmo cliente com o cabelo novo, em pé do lado oeste da cadeira
    function cabeloNovo(c) {
      const A0 = c.A; try {
        const nomes = ESTILOS_NOVOS.map((n) => ESTILOS_CABELO.findIndex((x) => x.nome === n)).filter((i) => i >= 0 && i !== c.ap.estilo);
        if (!c.f && nomes.length) { c.ap = Object.assign({}, c.ap, { estilo: pk(nomes) }); delete c.ap.estiloNome; if (Math.random() < 0.5) c.ap.barba = 0; }
        const N = api.criarNPCFixo(c.ap, c.f, c.roupa, c.cores); N.tipo = 'cena'; N.vel = 1.15; api.descartarPessoa(A0); c.A = N;
      } catch (e) { c.A = A0; }
      const C = M.B.cadeira, A = c.A; A.sentado = false; A.y = 0; A.x = C.x - 0.95; A.z = C.z + 0.25; A.yaw = A.yawAlvo = 0;
    }
    function tickFluxo(dt) {
      if (!M.cli || !M.T) return; const s = S(), T = M.T, C = M.B.cadeira, P = portaB();
      if (s.modo !== 'livre' && !M.ocupado && !M.serv) return;             // uma cena de outro arquivo: ninguém novo se mexe
      // quem chega
      if ((M.tProx -= dt) <= 0) {
        M.tProx = 22 + Math.random() * 30; const L = bancos().filter((a) => !a.ocupado && !(s.jog.sentado && Math.hypot(s.jog.x - a.x, s.jog.z - a.z) < 0.4));
        if (aberto() && s.modo === 'livre' && L.length >= 2 && M.cli.filter((c) => c.fase !== 'sai').length < 3) { const c = novoCli(); if (c) { const a = pk(L); a.ocupado = c.A; c.lugar = a; c.fase = 'entra'; c.A.x = P.x; c.A.z = P.z; c.A.yaw = c.A.yawAlvo = Math.PI / 2; const dx = desvioX(); c.A.x = dx; ir(c.A, [[dx, P.z - 1.4], [-3.4, a.z], [-3.95, a.z]]); M.cli.push(c); } }
      }
      for (const c of M.cli.slice()) {
        c.t += dt; const A = c.A;
        if (c.fase === 'entra' && parou(c, 9)) sentarCli(c, c.lugar);
        else if (c.fase === 'vai' && parou(c, 9)) naCadeira(c);
        else if (c.fase === 'sai' && parou(c, 12)) { try { api.descartarPessoa(A); } catch (e) { /* já saiu */ } M.cli.splice(M.cli.indexOf(c), 1); }
        else if (c.fase === 'paga' && c.t > 2.6) { c.fase = 'sai'; c.t = 0; const dx = desvioX(); ir(A, [[-3.0, -1.0], [-1.2, 0.2], [dx, P.z - 1.4], [dx, P.z + 0.1]]); if (M.serv === c) M.serv = null; }
      }
      // a cadeira e o Toninho
      const c = M.serv;
      if (c && c.fase === 'corte') {
        if (c.passo === 0) { const q = TON_LADO(); T.tipo = 'cena'; if (!c.foi) { c.foi = true; c.t = 0; ir(T, [[q.x + 0.2, q.z + 0.5], [q.x, q.z]], 1.4); } else if (parou({ A: T, t: c.t }, 5)) { posToninho(q); c.passo = 1; c.t = 0; c.corta = true; pegarFerramentas(c); if (s.modo === 'livre') maquina(1.4); } }
        else if (c.passo === 1 && c.t > 13) { c.passo = 2; c.t = 0; c.corta = false; const q = TON_TRAS(); ir(T, [[q.x + 0.95, q.z], [q.x, q.z]], 1.3); }
        else if (c.passo === 2 && parou({ A: T, t: c.t }, 4)) { posToninho(TON_TRAS()); c.passo = 3; c.t = 0; c.corta = true; if (s.modo === 'livre') tesoura(); }
        else if (c.passo === 3 && c.t > 11) {
          c.passo = 4; c.t = 0; c.corta = false; mostrarFerramentas(false); for (const f of M.fios) if (f.m.parent) f.m.parent.remove(f.m); M.fios = [];
          M.cadeira.ocupado = { reservado: true }; cabeloNovo(c); c.fase = 'paga'; c.t = 0; const q = M.B.toninho; ir(T, [[C.x + 0.9, C.z + 0.95], [q.x - 0.9, q.z + 0.3]], 1.3); T.voltar = 1.4;
          balao(Math.random() < 0.5 ? 'Pronto, chefe. Na régua.' : 'Ó o talento! Cinquenta fakes, chefe.', T, T_('Toninho'));
        }
      }
      if (T.voltar != null && !M.ocupado && !(M.serv && M.serv.corta)) { T.voltar -= dt; if (T.voltar <= 0 && (!T.rota || !T.rota.length)) { T.voltar = null; if (!M.serv || M.serv.fase !== 'corte') { const q = M.B.toninho; T.yawAlvo = q.yaw; } } }
      // o próximo: o jogador, se está esperando a vez; senão quem está há mais tempo no banco
      if (tonLivre() && s.modo === 'livre') {
        if (M.vez) { M.vez = false; chamarJogador(); return; }
        const L = M.cli.filter((q) => q.fase === 'espera').sort((a, b) => b.t - a.t), prox = L[0]; M.folga = (M.folga || 0) + dt;
        const conversando = Math.hypot(s.jog.x - T.x, s.jog.z - T.z) < 2.2;   // o jogador chegou perto: o Toninho espera ele falar
        if (prox && prox.t > 3 && M.folga > (conversando ? 9 : 2.5)) { M.folga = 0; prox.fase = 'vai'; prox.t = 0; M.serv = prox; if (prox.lugar) { prox.lugar.ocupado = null; } balao('Próximo!', T, T_('Toninho')); const A = prox.A; A.x = -3.95; ir(A, [[-3.5, A.z], [-3.15, -0.9], [-3.0, -2.2]]); prox.lugar = null; }
      } else M.folga = 0;
    }
    async function papoCliente(c) {
      const s = S(), A = c.A; if (!A || A.fala) return; A.fala = true; s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.clienteBarb = { A, nome: T_('Cliente'), voz: c.f ? 0 : 3 };
      const L = ['Eu só vim aparar. Da última vez saí daqui com um raio na nuca.', 'O Toninho corta bem, mas não pergunta de futebol que a tesoura para no ar.', 'Essa revista aqui é de quando eu tinha cabelo.', 'Tem casamento sábado. A noiva mandou eu vir aqui, não foi convite.', 'Pode sentar, a conversa é de graça e a espera também.', 'Quarenta minutos de fila por um corte de cinco. E eu volto toda semana.'];
      M.papoI = ((M.papoI == null ? Math.floor(Math.random() * L.length) : M.papoI) + 1) % L.length;
      try { await api.fala('clienteBarb', T_(L[M.papoI])); } finally { A.fala = false; Dialogo.esconder(); }
    }
    // o Toninho ocupado: esperar (sentado, se tiver lugar) ou voltar outra hora
    async function esperarVez() {
      const s = S(), J = s.jog;
      await api.fala('toninho', T_(pk(['Opa, chefe! Tô com a tesoura na cabeça de outro aqui. Senta ali que o próximo é você.', 'Calma, chefe, se eu olhar pra você eu corto a orelha do homem. Espera ali um minutinho.'])));
      const r = await Escolha.mostrar(T_('O que você quer fazer?'), [T_('Esperar a minha vez'), T_('Volto outra hora')]); Dialogo.esconder();
      if (r !== 0) { M.vez = false; await api.fala('toninho', T_('De boa! Mais tarde a fila anda.')); Dialogo.esconder(); return; }
      M.vez = true;
      const a = bancos().find((q) => !q.ocupado); if (!a) return;
      await api.preto(true, 220); J.rota = null; J.andando = J.correndo = false; J.sentado = true; J.assento = a.h; J.x = a.x; J.z = a.z; J.y = 0; J.yaw = J.yawAlvo = a.yaw; a.ocupado = J; s.sentadoEm = a; s.cam.snap = true; await api.preto(false, 220);
    }
    async function chamarJogador() {
      const s = S(), J = s.jog; if (M.ocupado) return; s.modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ }
      try { if (J.sentado) api.levantar(); await falarComToninho(true); } catch (e) { console.warn('[Barbearia] a vez do jogador:', e); }
      finally { const q = S(); if (q && q.ativo && q.modo === 'cena') api.liberar(); }
    }
    async function falarComToninho(vez) {
      if (M.serv && vez !== true) return esperarVez();                    // (8.1.2) tem alguém na cadeira (ou indo para ela)
      const s = S(), J = s.jog, A = M.T, b = dadosB(), ap = aparencia(); M.vez = false;
      A.yawAlvo = Math.atan2(-(J.z - A.z), J.x - A.x); M.ocupado = true;
      try {
        if (!b.conheceu) {
          await api.fala('toninho', T_('Fala, chefe! Bem-vindo à Barbearia do Toninho.'));
          await api.fala('toninho', T_('Aqui a navalha é afiada e o papo é de graça.'));
          b.conheceu = true;
        } else {
          const ab = api.falaAmizade ? api.falaAmizade('toninho') : null;
          if (ab && ab.est === 'corte') { if (ab.l) await api.fala('toninho', ab.l); Dialogo.esconder(); return; }   // -80: o Toninho não perde mais tempo com você
          if (!aberto()) { await api.fala('toninho', T_('Ih, chefe, já deu minha hora! Fechando aqui. Volta depois que eu te deixo na régua.')); Dialogo.esconder(); return; }   // (7.6.21) a hora dele sair (o almoço, o fim do dia)
          let fl = null; const tm = TM(); if (!(ab && ab.est === 'neg') && tm && tm.falaNaBarbearia) { try { fl = tm.falaNaBarbearia(); } catch (e) { fl = null; } }   // (7.6.21) o aviso dos corações ou uma reativa
          await api.fala('toninho', vez === true ? T_('Próximo! Vem, chefe, a cadeira tá quentinha.') : fl || (ab && ab.l ? ab.l : T_(pk(['Opa! Senta aí que hoje tem corte bom.', 'Voltou! Vai dar um tapa no visual?', 'Chega mais, a cadeira tá livre!']))));
          if (api.checarAtendimento && await api.checarAtendimento('toninho', 'toninho')) { Dialogo.esconder(); return; }   // -50: não corta mais o seu cabelo
        }
        const q = T_('Senta aí que a gente escolhe com calma.');
        await api.fala('toninho', q);
        const tmP = TM(), comPapo = !!(tmP && tmP.papo), opsB = [T_('Bora!'), T_('Espero que você corte melhor do que fala.')].concat(comPapo ? [T_('Conversar')] : [], [T_('Agora não')]);
        let rg = await Escolha.mostrar(q, opsB);   // a grosseria (−5 e arrogância)
        if (comPapo && rg === 2) { Dialogo.esconder(); await tmP.papo(); Dialogo.esconder(); return; }   // (7.6.21) o papo do toninho.js (+2, duas vezes por dia)
        if (comPapo && rg === 3) rg = 2;
        if (rg === 2) { await api.fala('toninho', T_(pk(['Tranquilo, chefe. A cadeira tá aqui quando quiser.', 'De boa! Pesquisa aí e volta que eu deixo na régua.']))); Dialogo.esconder(); return; }
        if (rg === 1) { await api.falaGrossa('toninho', 'toninho', T_('Espero que você corte melhor do que fala.'), (typeof Tg === 'function' ? Tg : T_)('Ih, chegou azedo, hein, chefe? Senta aí que eu te dou um trato mesmo assim.')); }
        Dialogo.esconder();
        // o corte e a barba de agora (os do criador) já são dele
        const antes = { cabelo: ap.estilo | 0, barba: ap.barba | 0 };
        for (const k of ['cabelo', 'barba']) { const n = TIPOS[k].nome(antes[k]), l = TIPOS[k].donos(); if (n && !l.includes(n)) l.push(n); }
        if (b.original == null && !ehEspecial('cabelo', antes.cabelo)) b.original = antes.cabelo;
        await sentarParaEscolher();
        const sel = await painel(antes);
        if (!sel) {                                                       // desistiu: volta o visual de antes
          if ((ap.estilo | 0) !== antes.cabelo || (ap.barba | 0) !== antes.barba) vestirLook(antes);
          fecharPainel();
          await api.fala('jog', T_(pk(DESISTIR)));
          await api.fala('toninho', T_(pk(['Tranquilo, chefe. A cadeira tá aqui quando quiser.', 'De boa! Pesquisa aí e volta que eu deixo na régua.'])));
          Dialogo.esconder(); await levantar();
          return;
        }
        // paga o que ainda não era dele; o visual de antes volta para a cena (o novo só entra na 3ª parte)
        let total = 0;
        for (const k of ['cabelo', 'barba']) { const c = sel[k]; if (c && c.i !== antes[k] && !TIPOS[k].donos().includes(c.nome)) { total += c.preco; TIPOS[k].donos().push(c.nome); } }
        if (total > 0) { const d = s.dados; d.fakes -= total; if (d.devInfinito && d.fakes < 0) d.fakes = 0; api.somDinheiro(); api.mostrarDinheiro(false); api.gastoNaTela(total); if (api.papoAmizade) api.papoAmizade('toninho', 2); }
        fecharPainel();
        await api.fala('toninho', T_('Fechou! Bora pro trampo.')); Dialogo.esconder();
        const depois = { cabelo: sel.cabelo ? sel.cabelo.i : antes.cabelo, barba: sel.barba ? sel.barba.i : antes.barba };
        const avisos = [];
        if (depois.cabelo !== antes.cabelo) avisos.push(Tf_('Corte novo: {0}', T_(TIPOS.cabelo.nome(depois.cabelo))));
        if (depois.barba !== antes.barba) avisos.push(depois.barba === 0 ? T_('Barba feita!') : Tf_('Barba nova: {0}', T_(TIPOS.barba.nome(depois.barba))));
        await cenaDoCorte(antes, depois, avisos.join(' · '));
      } catch (e) { console.error(e); fecharPainel(); }
      finally { Dialogo.esconder(); M.ocupado = false; if (M.T && M.B && !M.cortando) { M.T.tipo = 'parado'; M.T.yawAlvo = M.B.toninho.yaw; } api.gravar(s.dados.ponto || 'chegada'); }
    }
    // põe o visual { cabelo, barba } (índices) no jogador e refaz o boneco; especial guarda também o nome (para achar de novo)
    function vestirLook(v) {
      const ap = aparencia();
      if (v.cabelo != null) { ap.estilo = v.cabelo; if (ehEspecial('cabelo', v.cabelo)) ap.estiloNome = TIPOS.cabelo.nome(v.cabelo); else delete ap.estiloNome; }
      if (v.barba != null) { ap.barba = v.barba; if (ehEspecial('barba', v.barba)) ap.barbaNome = TIPOS.barba.nome(v.barba); else delete ap.barbaNome; }
      try { api.refazerJogador(); } catch (e) { console.error(e); }
    }
    const camEscolha = () => { const C = M.B.cadeira; api.camCena({ px: C.x + 0.4, py: 1.78, pz: C.z + 2.85, tx: C.x + 0.7, ty: 1.42, tz: C.z }); };   // de frente; o jogador fica à esquerda (o painel ocupa a direita)
    async function sentarParaEscolher() {
      const s = S(), J = s.jog, A = M.T, C = M.cadeira, B = M.B;
      await api.preto(true, 300);
      girarCadeira(-Math.PI / 2);                                         // de frente para a sala
      C.ocupado = J; J.sentado = true; J.assento = C.h; J.x = C.x; J.z = C.z; J.yaw = J.yawAlvo = C.yaw; J.y = 0; J.andando = J.correndo = false; s.sentadoEm = C;
      A.x = B.cadeira.x + 1.05; A.z = B.cadeira.z + 0.35; A.yaw = A.yawAlvo = Math.atan2(-(J.z - A.z), J.x - A.x);
      camEscolha();
      await api.preto(false, 300);
    }
    async function levantar() {
      const s = S(), J = s.jog, A = M.T, C = M.cadeira, B = M.B;
      await api.preto(true, 280);
      api.levantar(); C.ocupado = { reservado: true }; girarCadeira(Math.PI / 2);
      J.x = B.cadeira.x + 0.9; J.z = B.cadeira.z + 1.15; J.y = 0; J.yaw = J.yawAlvo = -Math.PI / 2;
      A.tipo = 'parado'; A.rota = null; A.x = B.toninho.x; A.z = B.toninho.z; A.yaw = A.yawAlvo = B.toninho.yaw;
      api.camCena(null); s.cam.snap = true;
      await api.preto(false, 280);
    }
    // o PAINEL: Cabelo | Barba (barba só para personagem masculino) e três abas em cada; tocar num item já mostra no jogador.
    //   Dá para escolher corte E barba na mesma sentada (paga a soma). Resolve com { cabelo, barba } (o que mudou) ou null (desistiu).
    function fecharPainel() { for (const id of ['bbPainel', 'bbGiro', 'bbArrasta']) { const el = document.getElementById(id); if (el) el.remove(); } pararGiro(); }
    // (7.6.16) GIRAR A CADEIRA durante a escolha: o jogador gira junto (dá para ver o corte de lado e a nuca). Arrastar a tela ou os
    //   botões ◀ ▶ (45° por toque, suave). Ao fechar o painel a cadeira volta de frente para a sala.
    const BASE_CAD = -Math.PI / 2;
    function aplicarGiro(a) { girarCadeira(BASE_CAD + a); const J = S().jog; if (J && J.sentado && M.cadeira) { J.yaw = J.yawAlvo = M.cadeira.yaw; } }
    function pararGiro() { if (M.giro) { cancelAnimationFrame(M.giro.raf); M.giro = null; aplicarGiro(0); } }
    function montarGiro() {
      pararGiro();
      const G = M.giro = { ang: 0, alvo: 0, raf: 0, arr: null };
      const ar = document.createElement('div'); ar.id = 'bbArrasta'; ar.setAttribute('aria-label', T_('Arraste para girar'));
      const gi = document.createElement('div'); gi.id = 'bbGiro';
      gi.innerHTML = '<button type="button" class="pxBtn" data-g="-1" aria-label="' + escH(T_('Girar para a esquerda')) + '">◀</button><span>' + escH(T_('Girar a cadeira')) + '</span><button type="button" class="pxBtn" data-g="1" aria-label="' + escH(T_('Girar para a direita')) + '">▶</button>';
      const raiz = document.getElementById('raizJogo') || document.body; raiz.appendChild(ar); raiz.appendChild(gi);
      gi.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (typeof Som !== 'undefined' && Som.clique) Som.clique(); G.alvo = Math.round(G.alvo / (Math.PI / 4)) * (Math.PI / 4) + Number(b.dataset.g) * Math.PI / 4; };
      ar.addEventListener('pointerdown', (e) => { G.arr = { x: e.clientX, a: G.ang }; try { ar.setPointerCapture(e.pointerId); } catch (er) { /* ok */ } ar.style.cursor = 'grabbing'; });
      ar.addEventListener('pointermove', (e) => { if (!G.arr) return; G.ang = G.alvo = G.arr.a + (e.clientX - G.arr.x) * 0.012; });
      const solta = () => { G.arr = null; ar.style.cursor = 'grab'; }; ar.addEventListener('pointerup', solta); ar.addEventListener('pointercancel', solta);
      const passo = () => { if (M.giro !== G) return; if (!G.arr) G.ang += (G.alvo - G.ang) * 0.18; aplicarGiro(G.ang); G.raf = requestAnimationFrame(passo); };
      G.raf = requestAnimationFrame(passo);
    }
    function painel(antes) {
      estilo();
      return new Promise((fim) => {
        const s = S(), el = document.createElement('div'); el.id = 'bbPainel';
        (document.getElementById('raizJogo') || document.body).appendChild(el);
        const comBarba = !fem();
        montarGiro();
        let modo = 'cabelo', aba = 'padrao', msg = T_('Toque num corte para ver como fica.');
        const sel = { cabelo: null, barba: null };
        const lista = () => { const Tp = TIPOS[modo]; return aba === 'padrao' ? Tp.padroes() : aba === 'meus' ? Tp.meus() : aba === 'premium' ? Tp.premium() : Tp.especiais(); };
        const travado = () => aba === 'premium' && !liberado(modo);   // (7.6.21) o Toninho ainda não aprendeu
        const custo = (k) => { const c = sel[k]; return c && c.i !== antes[k] && !TIPOS[k].donos().includes(c.nome) ? c.preco : 0; };
        const muda = () => ['cabelo', 'barba'].some((k) => sel[k] && sel[k].i !== antes[k]);
        const botao = (c) => {
          const Tp = TIPOS[modo], rot = c.i === antes[modo] ? T_('atual') : Tp.donos().includes(c.nome) ? T_('seu') : Tf_('{0} fakes', c.preco), on = sel[modo] ? sel[modo].i === c.i : c.i === antes[modo];
          if (c.premium && !liberado(modo) && !Tp.donos().includes(c.nome)) return '<button type="button" class="pxBtn" disabled>' + escH(T_(c.nome)) + '<small>' + escH(T_('bloqueado')) + '</small></button>';
          return '<button type="button" class="pxBtn' + (on ? ' on' : '') + '" data-i="' + c.i + '">' + escH(T_(c.nome)) + '<small>' + escH(rot) + '</small></button>';
        };
        const render = (manter) => {
          const ant = el.querySelector('.bCorpo'), sc = manter && ant ? ant.scrollTop : 0, L = lista();
          let corpo;
          if (modo === 'barba' && !presente()) corpo = '<p class="bVazio">' + escH(T_('A barba ainda está crescendo! Ela só aparece quando a história chegar no presente.')) + '</p>';   // (7.6.16) antes do presente não tem barba para fazer
          else if (!L.length) corpo = '<p class="bVazio">' + escH(aba === 'especiais' ? T_('Os especiais ainda estão chegando. Volta daqui a pouco!') : '') + '</p>';
          else if (modo === 'barba' && aba !== 'especiais') {                // (as premium também: barba e bigode separados)                // barba e bigodinho separados (como no criador)
            corpo = [['barba', 'Barba'], ['bigode', 'Só bigodinho']].map(([g, n]) => { const sub = L.filter((c) => (ESTILOS_BARBA[c.i].grupo || 'barba') === g); return sub.length ? '<p class="bSub">' + escH(T_(n)) + '</p><div class="bGrade">' + sub.map(botao).join('') + '</div>' : ''; }).join('');
          } else corpo = '<div class="bGrade">' + L.map(botao).join('') + '</div>';
          if (travado() && L.length) corpo = '<p class="bVazio">' + escH(T_(modo === 'barba' ? 'O Toninho ainda está treinando essas barbas. Fica mais amigo dele!' : 'O Toninho ainda está treinando esses cortes no manequim. Fica mais amigo dele!')) + '</p>' + corpo;
          if (comBarba && presente() && antes.barba > 0 && ESTILOS_BARBA[0]) { const bT = '<button type="button" class="pxBtn bTira' + (sel.barba && sel.barba.i === 0 ? ' on' : '') + '" data-tira="1">' + escH(T_('Tirar a barba')) + '<small>' + escH(T_('grátis')) + '</small></button>', G0 = '<div class="bGrade">'; corpo = corpo.includes(G0) ? corpo.replace(G0, () => G0 + bT) : bT + corpo; }   // (8.4.2, pedido do Herick) em todas as abas, dos cortes e das barbas
          const dc = Math.round(desconto() * 100);
          const p = custo('cabelo') + custo('barba');
          el.innerHTML = '<p class="bTit">' + escH(T_('Barbearia do Toninho')) + '</p><p class="bGrana">' + escH(Tf_('Você tem {0} fakes', s.dados.fakes)) + (dc ? ' · ' + escH(Tf_('Desconto de amigo: {0}%', dc)) : '') + '</p>'
            + (comBarba ? '<div class="bModo">' + [['cabelo', 'Cabelo'], ['barba', 'Barba e bigode']].map(([k, n]) => '<button type="button" class="pxBtn' + (modo === k ? ' on' : '') + '" data-modo="' + k + '">' + escH(T_(n)) + '</button>').join('') + '</div>' : '')
            + (modo === 'barba' && !presente() ? '' : '<div class="bAbas">' + [['padrao', 'Padrão'], ['meus', modo === 'barba' ? 'Minhas barbas' : 'Meus cortes'], ['especiais', 'Especiais'], ['premium', 'Premium']].map(([k, n]) => '<button type="button" class="pxBtn' + (aba === k ? ' on' : '') + '" data-aba="' + k + '">' + escH(T_(n)) + '</button>').join('') + '</div>')
            + '<div class="bCorpo">' + corpo + '</div>'
            + '<p class="bMsg">' + escH(msg) + '</p>'
            + '<div class="bFim"><button type="button" class="pxBtn" data-fim="nao">' + escH(T_('Desistir')) + '</button><button type="button" class="pxBtn pxPrim" data-fim="sim"' + (muda() ? '' : ' disabled') + '>' + escH(p ? Tf_('Cortar · {0} fakes', p) : T_('Cortar · grátis')) + '</button></div>';
          const dep = el.querySelector('.bCorpo'); if (dep) dep.scrollTop = sc;
        };
        render(false);
        el.onclick = (e) => {
          const bt = e.target.closest('button'); if (!bt || bt.disabled) return;
          if (typeof Som !== 'undefined' && Som.clique) Som.clique();
          if (bt.dataset.modo) { modo = bt.dataset.modo; aba = 'padrao'; msg = modo === 'barba' ? (presente() ? T_('Toque numa barba para ver como fica.') : T_('Ainda não tem barba pra fazer, chefe. Volta daqui a uns anos!')) : T_('Toque num corte para ver como fica.'); render(false); return; }
          if (bt.dataset.aba) { aba = bt.dataset.aba; render(false); return; }
          if (bt.dataset.tira) { const de = sel.barba && sel.barba.i === 0; sel.barba = de ? null : { i: 0, nome: TIPOS.barba.nome(0), preco: 0 }; vestirLook({ barba: de ? antes.barba : 0 }); msg = de ? '' : T_('Rosto liso. Dá para mudar o corte também.'); render(true); return; }   // (8.4.2) toque de novo: desfaz
          if (bt.dataset.fim === 'nao') { el.onclick = null; fim(null); return; }
          if (bt.dataset.fim === 'sim') {
            const p = custo('cabelo') + custo('barba'), d = s.dados;
            if (p > 0 && !d.devInfinito && d.fakes < p) { msg = Tf_('Faltam {0} fakes para esse visual.', p - d.fakes); render(true); return; }
            el.onclick = null; fim({ cabelo: sel.cabelo, barba: sel.barba }); return;
          }
          if (bt.dataset.i != null) {
            const i = Number(bt.dataset.i), c = lista().find((x) => x.i === i) || null; if (!c) return;
            sel[modo] = c; vestirLook({ [modo]: c.i });
            msg = c.i === antes[modo] ? T_(modo === 'barba' ? 'Essa é a sua barba agora.' : 'Esse é o seu corte agora.') : '';
            render(true);
          }
        };
      });
    }

    // ---------------------------------------------------------------- A CENA DO CORTE (3 partes)
    //   1) do lado · pisca · 2) atrás · pisca (o visual novo entra aqui) · 3) o Toninho na frente da câmera, corta e sai da frente
    async function cenaDoCorte(antes, depois, aviso) {
      const s = S(), J = s.jog, A = M.T, B = M.B, C = B.cadeira, ap = aparencia();
      const pisca = async (ms, entre) => { await api.preto(true, ms); entre(); await api.preto(false, ms); };
      const soBarba = depois.cabelo === antes.cabelo;
      M.cab = { x: C.x, y: soBarba ? 1.18 : 1.3, z: C.z }; M.corFio = (soBarba ? (ap.corBarba || ap.cabelo) : ap.cabelo) || '#1C140F';
      // de volta o visual de antes e a cadeira para o espelho; 1ª parte: do lado
      await pisca(260, () => {
        vestirLook(antes); girarCadeira(Math.PI / 2); J.yaw = J.yawAlvo = Math.PI / 2;
        A.tipo = 'cena'; A.x = C.x + 0.94; A.z = C.z - 0.05; A.yaw = A.yawAlvo = Math.PI;      // do lado leste, virado para ele
        api.camCena({ px: C.x - 1.65, py: 1.68, pz: C.z - 1.25, tx: C.x + 0.3, ty: 1.32, tz: C.z + 0.05 });   // de frente e de lado: o rosto dele e o Toninho atrás, à direita
        M.cortando = 1; M.tCorte = 0; mostrarFerramentas(true);
      });
      maquina(2.2); await api.esperar(2400);
      // 2ª parte: atrás (por cima do encosto)
      await pisca(130, () => {
        A.x = C.x + 0.05; A.z = C.z + 0.9; A.yaw = A.yawAlvo = Math.PI / 2;                    // atrás, virado para a nuca
        api.camCena({ px: C.x + 1.9, py: 1.85, pz: C.z + 1.55, tx: C.x - 0.05, ty: 1.3, tz: C.z + 0.35 });
        M.cortando = 2;
      });
      tesoura(); await api.esperar(600); tesoura(); await api.esperar(550); tesoura(); await api.esperar(650); tesoura(); await api.esperar(500);
      // 3ª parte: o visual novo já está nele; a cadeira vira para a sala e o Toninho fica NA FRENTE da câmera
      await pisca(130, () => {
        vestirLook(depois); girarCadeira(-Math.PI / 2); J.yaw = J.yawAlvo = -Math.PI / 2;
        A.x = C.x + 0.02; A.z = C.z + 0.95; A.yaw = A.yawAlvo = Math.PI / 2;                   // de costas para a câmera, tapando o rosto
        api.camCena({ px: C.x + 0.12, py: 1.62, pz: C.z + 2.85, tx: C.x + 0.05, ty: 1.4, tz: C.z });
        M.cortando = 3; for (const f of M.fios) if (f.m.parent) f.m.parent.remove(f.m); M.fios = [];
      });
      for (let k = 0; k < 5; k++) { tesoura(); await api.esperar(380); }
      // ele sai da frente (andando) e para do lado, olhando o resultado
      M.cortando = 0; mostrarFerramentas(false);
      await Promise.race([api.andar(A, [[C.x + 0.75, C.z + 1.05], [C.x + 1.05, C.z + 0.55]], 1.6), api.esperar(1600)]);
      A.rota = null; A.andando = false; A.yawAlvo = Math.atan2(-(J.z - A.z), J.x - A.x);
      if (typeof Som !== 'undefined' && Som.clique) Som.clique();
      if (aviso) api.aviso(aviso);
      await api.esperar(900);
      await api.fala('toninho', T_('Pronto! Ficou na régua.'));
      await api.fala('toninho', T_(fem() ? 'Olha esse espelho. Tá outra pessoa!' : 'Olha esse espelho, chefe. Tá outro homem!'));
      await api.fala('jog', T_(pk(['Ficou brabo!', 'Caramba, ficou muito bom!'])));
      Dialogo.esconder(); api.aviso('');
      for (const f of M.fios) if (f.m.parent) f.m.parent.remove(f.m); M.fios = [];
      await levantar();
    }
    function mostrarFerramentas(v) { if (M.tesoura) M.tesoura.visible = v; if (M.pente) M.pente.visible = v; }

    // ---------------------------------------------------------------- a cada quadro: os braços do Toninho cortando e o cabelo caindo
    //   O boneco olha para +x: levantar o braço para a FRENTE é girar em z (positivo); o cotovelo dobra o antebraço para cima (az).
    function acertarRetirados() {
      const s = S(); if (!s || !s.dados) return false;
      const b = dadosB(), ap = aparencia(); let volta = 0;
      b.cortes = b.cortes.filter((n) => { if (RETIRADOS[n] == null) return true; volta += RETIRADOS[n]; return false; });
      const usava = ap.corteRetirado || (ap.estiloNome && RETIRADOS[ap.estiloNome] != null);
      if (usava) { ap.estilo = b.original != null ? b.original : 0; delete ap.estiloNome; delete ap.corteRetirado; try { api.refazerJogador(); } catch (e) { console.error(e); } }
      if (volta > 0) { s.dados.fakes += volta; try { api.somDinheiro(); api.ganhoNaTela(volta); api.mostrarDinheiro(true); } catch (e) { /* sem efeito na tela */ } }
      return true;
    }
    function tick(dt) {
      M.tRet = (M.tRet || 0) - dt; if (M.tRet <= 0) { M.tRet = 2; acertarRetirados(); }   // (de 2 em 2 s: vale para qualquer save carregado)
      if (!dentro()) return;
      const D = M.D; if (D && D.m && !D.fala) { M.tV = (M.tV || 0) + dt; const m = D.m; m.bracoD.rotation.z = 0.55 + Math.sin(M.tV * 3.2) * 0.22; m.bracoD.rotation.x = 0.25; if (typeof usarCotovelo === 'function') usarCotovelo(m.bracoD, 0, 0.5); m.bracoE.rotation.z = 0.5 + Math.sin(M.tV * 3.2) * 0.18; m.bracoE.rotation.x = -0.15; if (typeof usarCotovelo === 'function') usarCotovelo(m.bracoE, 0, 0.9); }   // (7.6.21) varrendo
      else if (D && D.m && D.fala && D.vassoura) { /* parado, conversando */ }
      const A = M.T; if (!A || !A.m) return;
      try { tickFluxo(dt); } catch (e) { if (!M.erroFl) { M.erroFl = true; console.warn('[Barbearia] clientes:', e); } }   // (8.1.2)
      if (M.cortando || (M.serv && M.serv.corta)) {
        M.tCorte = (M.tCorte || 0) + dt; const t = M.tCorte, m = A.m, alto = (M.cortando === 2 || (!M.cortando && M.serv && M.serv.passo === 3)) ? 0.12 : 0.1;
        m.bracoD.rotation.z = 1.05 + alto + Math.sin(t * 2.2) * 0.08; m.bracoD.rotation.x = -0.18;                         // a tesoura na altura da cabeça
        m.bracoE.rotation.z = 0.95 + alto + Math.sin(t * 1.7 + 1) * 0.06; m.bracoE.rotation.x = 0.22;                      // o pente segurando a mecha
        if (typeof usarCotovelo === 'function') { usarCotovelo(m.bracoD, 0.12, 0.75 + Math.abs(Math.sin(t * 11)) * 0.12); usarCotovelo(m.bracoE, -0.12, 0.7); }
        if (M.tesoura) M.tesoura.rotation.x = Math.sin(t * 22) * 0.12;   // abre e fecha
        M.tTes -= dt;
        if (M.tTes <= 0 && M.fios.length < 70) {                          // um fio de cabelo caindo da cabeça
          M.tTes = 0.06;
          const g = new THREE.Mesh(M.geoFio || (M.geoFio = api.guardar(new THREE.BoxGeometry(0.035, 0.012, 0.012))), M.matFio || (M.matFio = api.guardar(new THREE.MeshLambertMaterial({ color: M.corFio }))));
          M.matFio.color.set(M.corFio);
          g.position.set(M.cab.x + (Math.random() - 0.5) * 0.36, M.cab.y + 0.1 + Math.random() * 0.12, M.cab.z + (Math.random() - 0.5) * 0.36); g.rotation.set(Math.random() * 3, Math.random() * 3, 0);
          S().grupo.add(g); M.fios.push({ m: g, vy: -0.2 - Math.random() * 0.4, vx: (Math.random() - 0.5) * 0.3, vz: (Math.random() - 0.5) * 0.3 });
        }
      }
      for (const f of M.fios) {
        if (f.m.position.y <= 0.012) continue;
        f.vy -= 2.5 * dt; f.m.position.x += f.vx * dt; f.m.position.z += f.vz * dt; f.m.position.y = Math.max(0.006, f.m.position.y + f.vy * dt); f.m.rotation.z += dt * 4;
        const dx = f.m.position.x - M.cab.x, dz = f.m.position.z - M.cab.z;                       // não atravessa o corpo: escorrega por fora dos ombros
        if (f.m.position.y < 1.15 && f.m.position.y > 0.3 && Math.hypot(dx, dz) < 0.34) { const k = 0.34 / (Math.hypot(dx, dz) || 1); f.m.position.x = M.cab.x + dx * k; f.m.position.z = M.cab.z + dz * k; }
      }
    }

    return { entrou, saiu, alvos, tick, aberto, rotuloFechada, CORTES_ESPECIAIS, BARBAS_ESPECIAIS, CORTES_PREMIUM, BARBAS_PREMIUM, PRECO_PADRAO, _M: M, _fns: { falarComToninho, cenaDoCorte, painel, vestirLook, sentarParaEscolher, levantar, tickFluxo, novoCli, montarFluxo, soltarFluxo, Musica: MusicaBarb, TIPOS } };
  }

  window.FutebolJS.registrarFase({ id: 'barbearia', nome: 'Barbearia', nucleoMinimo: '6.6.12', iniciar: async () => {}, criar });
})();
