/* =====================================================================================================================
   FUTEBOL JS · casaVida.js · (8.0.50, pedido do Herick) A CASA DO JOGADOR COM VIDA: o que dá para FAZER em casa
   - Registrado com FutebolJS.registrarFase({ id: 'casaVida' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.casaV): construirCasa chama montar(B, CV) com os pontos de cada uma das quatro casas (CV: a estante, o
     guarda-roupa, a TV, a mesa da festa, o chuveiro, a banheira e a piscina da mini-mansão); a geladeira, o banho e a cama do metropole
     passam por aqui (geladeira(), banho(tipo), cama(dormir)); o "Falar" com quem mora junto vira conversar(); o tick e o eventoMapa
     cuidam da festa marcada, da surpresa e da imprensa.
   - A ESTANTE DE TROFÉUS: os títulos da carreira inteira (serieb.js metroApi.trofeus: as ligas e as copas em qualquer clube), os da
     seleção (metro.trofeusSel, gravados pelo selecaoMetro.js) e os torneios amadores da cidadezinha (dados.carreira). A estante 3D da
     casa mostra quantos troféus ele tem de verdade (nTrofeus); na quitinete do clube eles ainda estão na caixa da mudança.
   - A GELADEIRA: o que ele come reflete a saúde (Espectros 'saudavel': saudável come leve, não saudável come besteira) e os 5 pratos de
     quem mora junto (a Lúcia: bolo e café; a Carla: pizzaria; o Cadu: peixe; o João: os petiscos do bar; a Rosa: comida caseira; a Júlia:
     a marmita de atleta). Prato do par: um coração por dia.
   - O BANHO: o chuveiro (as três primeiras casas) e a BANHEIRA (a mini-mansão), sozinho ou com quem mora junto (vem se a relação está boa:
     50 corações ou mais e sem briga no dia). A PISCINA da mini-mansão: sozinho ou junto; nadar NÃO tira a necessidade de banho: a
     fumacinha fica azul (dados.precisaBanho = 'cloro') e ele diz que está com cheiro de cloro.
   - A TV: o sofá de frente para a TV de verdade da sala, 5 canais com o programa passando na tela (canvas), quem mora junto senta junto
     (às vezes) e comenta. Passa uma hora.
   - A CAMA: deitar primeiro; deitado: levantar, dormir ou chamar quem mora junto. Vindo: dormir juntos, namorar (o cobertor sobe, os
     corações; pula para o dia seguinte e de manhã ele comenta que a noite foi boa: metro.noiteBoa) ou levantar ("Por que você me chamou
     para deitar se você ia levantar?!": -2 corações e não deita de novo no mesmo dia: metro.camaNao).
   - O GUARDA-ROUPA: trocar a própria roupa (as que já são dele) ou a de quem mora junto (as que ela/ele ganhou de presente): o mesmo painel
     das lojas (roupasMetro.js armario), com quem troca de pé na frente do guarda-roupa.
   - A FESTA: marcada na mesa da sala (hoje, amanhã ou depois, às 20h), os convidados escolhidos pelo grupo do Zap Zap (a lista do
     lazerMetro.js) até o tamanho da casa (3, 5, 7 e 10). Na hora, com ele em casa, a cena própria de cada casa (4 planos); sem ele, os
     convidados batem na porta e ficam chateados. 20% de chance de a imprensa perguntar da "farra" no dia seguinte (3 perguntas, cada
     uma com a reação para as 4 respostas). Salva metro.festa = { dia, h, conv, feita } e metro.festaImp.
   - A SURPRESA: chegando em casa, às vezes (a cada 4 dias ou mais, 30%, com 40 corações) quem mora junto vem com um presente: roupa da
     loja ou chuteira premium (80% preço médio, 15% caro, 5% raro) ou um prato dela/dele que melhora um atributo nos próximos 3 jogos
     (Espectros.buff com jogos: 3). Salva metro.surpDia.
   - A CONVERSA: o que ela/ele diz (falasPar.js) e a resposta do jogador (carinhosa, neutra ou grossa), com a reação de cada um e os
     corações (+2, +1, -4); (8.0.53) as conversas de verdade vêm do conversasCasa.js: 20 por pessoa, duas por dia (metro.papoPar, metro.convCasa).
   - Depois da festa ele vai direto para a cama (dormirNoite): sem isso o aviso de "já é tarde" do metropole fechava a casa às 01:30.
     A câmera da festa procura um ponto livre da casa (grade do casaPar), sem parede no meio e longe dos corpos (camPara).
   - (8.0.58) A FAMÍLIA (familia.js): o "Namorar" de noivos ou casados chama M.fam.namorou (o 1%), o "Falar" passa antes pelo M.fam.aoConversar
     (o pedido de casamento com 200 corações e o anel, o planejamento da festa) e o _k empresta a cena, a câmera e os corações para as cenas
     de lá (o pedido, o anúncio da gravidez, a adoção, o bebê no colo e no berço).
   DESEMPENHO: nenhuma malha fica na casa; as cenas usam sprites (corações, vapor, respingos, as luzes da festa no chão) que saem no fim,
     nenhuma luz nova (não recompila material) e os convidados são bonecos temporários (M.temp, soltos no fim da cena).
   - (8.1.10) A visita do bar entra nas mesmas cenas (pes(p) = as respostas dela; p.romance() = conta como caso; amigo recusa a cama e o banho). O filme agora
     pergunta se chama ou se assiste sozinho. Quem vem para a cama é visto pela vista da casa, não pela câmera da cama (passava com a cabeça na lente).
   - (8.4.22) cenas e falas da Violeta, do Índigo e do Breno em casa.
   ===================================================================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const pick = (L) => L[Math.floor(Math.random() * L.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
  X('Copa Estadual', 'State Cup', 'Copa Estatal', 'Coppa Statale', 'Coupe d’État'); X('Copa Regional', 'Regional Cup', 'Copa Regional', 'Coppa Regionale', 'Coupe régionale');   // (os nomes curtos da estante: serieb.js trofeus)

  const TX = {
    // ---- os alvos da casa
    aTrof: X('Ver os troféus', 'See the trophies', 'Ver los trofeos', 'Guarda i trofei', 'Voir les trophées'), aTrofCx: X('Troféus (na caixa da mudança)', 'Trophies (in the moving box)', 'Trofeos (en la caja de la mudanza)', 'Trofei (nello scatolone del trasloco)', 'Trophées (dans le carton du déménagement)'),
    aGuarda: X('Guarda-roupa', 'Wardrobe', 'Armario', 'Armadio', 'Armoire'), aTv: X('Assistir TV', 'Watch TV', 'Ver la tele', 'Guarda la TV', 'Regarder la télé'), aFesta: X('Dar uma festa', 'Throw a party', 'Hacer una fiesta', 'Dare una festa', 'Faire une fête'),
    aFestaM: X('Festa marcada', 'Party planned', 'Fiesta organizada', 'Festa in programma', 'Fête prévue'), aBanheira: X('Banheira', 'Bathtub', 'Bañera', 'Vasca', 'Baignoire'), aPiscina: X('Piscina', 'Pool', 'Piscina', 'Piscina', 'Piscine'),
    // ---- a estante
    trofTit: X('ESTANTE DE TROFÉUS', 'TROPHY SHELF', 'VITRINA DE TROFEOS', 'BACHECA DEI TROFEI', 'VITRINE DES TROPHÉES'), fechar: X('FECHAR', 'CLOSE', 'CERRAR', 'CHIUDI', 'FERMER'),
    trofN: X('{0} troféus', '{0} trophies', '{0} trofeos', '{0} trofei', '{0} trophées'), trofN1: X('1 troféu', '1 trophy', '1 trofeo', '1 trofeo', '1 trophée'),
    trofVazio: X('Nenhum troféu ainda. A estante está esperando o primeiro.', 'No trophies yet. The shelf is waiting for the first one.', 'Ningún trofeo todavía. La vitrina espera el primero.', 'Ancora nessun trofeo. La bacheca aspetta il primo.', 'Aucun trophée pour l’instant. La vitrine attend le premier.'),
    trofCx: X('Os troféus ainda estão na caixa da mudança. Um dia eles ganham uma estante.', 'The trophies are still in the moving box. One day they’ll get a shelf.', 'Los trofeos siguen en la caja de la mudanza. Algún día tendrán una vitrina.', 'I trofei sono ancora nello scatolone del trasloco. Un giorno avranno una bacheca.', 'Les trophées sont encore dans le carton du déménagement. Un jour, ils auront une vitrine.'),
    trofTemp: X('Temporada {0} · {1}', 'Season {0} · {1}', 'Temporada {0} · {1}', 'Stagione {0} · {1}', 'Saison {0} · {1}'), trofSel: X('Seleção · {0} · {1}', 'National team · {0} · {1}', 'Selección · {0} · {1}', 'Nazionale · {0} · {1}', 'Sélection · {0} · {1}'),
    trofAm: X('Futebol amador da cidadezinha', 'Amateur football back home', 'Fútbol amateur del pueblo', 'Calcio amatoriale del paesino', 'Foot amateur du village'), trofSin: X('Torneio do Sintético', 'Turf Tournament', 'Torneo del Sintético', 'Torneo del Sintetico', 'Tournoi du Synthétique'),
    trofFut: X('Torneio de Futsal', 'Futsal Tournament', 'Torneo de Futsal', 'Torneo di Futsal', 'Tournoi de futsal'), trofVezes: X('{0} vezes campeão|{0} vezes campeã', '{0}-time champion|{0}-time champion', '{0} veces campeón|{0} veces campeona', '{0} volte campione|{0} volte campionessa', '{0} fois champion|{0} fois championne'),
    trofJog: [X('Cada um desses tem uma história.', 'Every one of these has a story.', 'Cada uno de estos tiene una historia.', 'Ognuno di questi ha una storia.', 'Chacun d’eux a une histoire.'), X('Ainda cabe mais coisa nessa estante.', 'There’s still room on this shelf.', 'Todavía entra más en esta vitrina.', 'C’è ancora posto in questa bacheca.', 'Il reste de la place sur cette vitrine.'),
      X('Quando a coisa aperta, eu olho para eles.', 'When things get tough, I look at these.', 'Cuando la cosa se pone difícil, los miro.', 'Quando le cose si fanno dure, li guardo.', 'Quand ça se complique, je les regarde.')],
    // ---- a geladeira
    gelTit: X('Geladeira', 'Fridge', 'Heladera', 'Frigorifero', 'Frigo'), gelMeu: X('O que tem para você', 'What’s there for you', 'Lo que hay para ti', 'Cosa c’è per te', 'Ce qu’il y a pour toi'), gelPar: X('Os pratos de {0}', '{0}’s dishes', 'Los platos de {0}', 'I piatti di {0}', 'Les plats de {0}'),
    gelFechar: X('Fechar a geladeira', 'Close the fridge', 'Cerrar la heladera', 'Chiudi il frigo', 'Fermer le frigo'), gelSaud: X('Você anda se cuidando: a geladeira acompanha.', 'You’ve been taking care of yourself: the fridge shows it.', 'Te estás cuidando: la heladera lo acompaña.', 'Ti stai prendendo cura di te: il frigo ti segue.', 'Tu prends soin de toi : le frigo suit.'),
    gelRuim: X('Os seus hábitos andam ruins: a geladeira é a prova.', 'Your habits have been bad: the fridge is the proof.', 'Tus hábitos andan mal: la heladera es la prueba.', 'Le tue abitudini sono pessime: il frigo ne è la prova.', 'Tes habitudes sont mauvaises : le frigo en est la preuve.'),
    comeuLeve: X('{0}. Leve e gostoso, o corpo agradece.', '{0}. Light and tasty, your body thanks you.', '{0}. Liviano y rico, el cuerpo lo agradece.', '{0}. Leggero e buono, il corpo ringrazia.', '{0}. Léger et bon, le corps te remercie.'),
    comeuPesado: X('{0}. Matou a fome, mas pesou.', '{0}. It killed the hunger, but it sits heavy.', '{0}. Mató el hambre, pero cayó pesado.', '{0}. La fame è passata, ma è pesante.', '{0}. Ça cale, mais c’est lourd.'),
    comeuPar: X('{0}. Tem o tempero de {1}.', '{0}. It has {1}’s touch.', '{0}. Tiene el toque de {1}.', '{0}. Ha il tocco di {1}.', '{0}. Ça a la touche de {1}.'),
    // ---- o banho, a banheira e a piscina
    banhoTit: X('Banho', 'Shower', 'Ducha', 'Doccia', 'Douche'), banhoSo: X('Tomar banho sozinho|Tomar banho sozinha', 'Shower alone|Shower alone', 'Ducharse solo|Ducharse sola', 'Fare la doccia da solo|Fare la doccia da sola', 'Se doucher seul|Se doucher seule'),
    tvSo: X('Assistir sozinho|Assistir sozinha', 'Watch alone', 'Mirar solo|Mirar sola', 'Guardare da solo|Guardare da sola', 'Regarder seul|Regarder seule'), banheiraSo: X('Banheira sozinho|Banheira sozinha', 'Bath alone|Bath alone', 'Bañera solo|Bañera sola', 'Vasca da solo|Vasca da sola', 'Bain seul|Bain seule'), chamar: X('Chamar {0}', 'Call {0}', 'Llamar a {0}', 'Chiama {0}', 'Appeler {0}'),
    cancelar: X('Cancelar', 'Cancel', 'Cancelar', 'Annulla', 'Annuler'), banhoOk: X('Banho tomado. Pronto para o que vier.|Banho tomado. Pronta para o que vier.', 'Showered. Ready for whatever comes.|Showered. Ready for whatever comes.', 'Bañado. Listo para lo que venga.|Bañada. Lista para lo que venga.', 'Doccia fatta. Pronto a tutto.|Doccia fatta. Pronta a tutto.', 'Douche prise. Prêt pour la suite.|Douche prise. Prête pour la suite.'),
    lVapor: X('O vapor toma conta do banheiro.', 'Steam fills the bathroom.', 'El vapor llena el baño.', 'Il vapore riempie il bagno.', 'La vapeur envahit la salle de bain.'), lJuntos: X('Os dois abraçados debaixo do chuveiro, a água morna caindo.', 'The two of you hugging under the shower, warm water pouring down.', 'Los dos abrazados bajo la ducha, cae el agua tibia.', 'Voi due abbracciati sotto la doccia, scende l’acqua tiepida.', 'Tous les deux enlacés sous la douche, l’eau tiède qui coule.'),
    lEspuma: X('Espuma até o pescoço. O mundo lá fora pode esperar.', 'Foam up to your neck. The world outside can wait.', 'Espuma hasta el cuello. El mundo de afuera puede esperar.', 'Schiuma fino al collo. Il mondo fuori può aspettare.', 'De la mousse jusqu’au cou. Le monde dehors peut attendre.'),
    lEspuma2: X('Os dois na banheira, rindo da espuma no nariz.', 'The two of you in the tub, laughing at the foam on your noses.', 'Los dos en la bañera, riéndose de la espuma en la nariz.', 'Voi due nella vasca, a ridere della schiuma sul naso.', 'Tous les deux dans la baignoire, à rire de la mousse sur le nez.'),
    pisSo: X('Nadar sozinho|Nadar sozinha', 'Swim alone|Swim alone', 'Nadar solo|Nadar sola', 'Nuotare da solo|Nuotare da sola', 'Nager seul|Nager seule'), lPis: X('Água fresca e céu aberto. Uma volta, duas, dez.', 'Cool water, open sky. One lap, two, ten.', 'Agua fresca y cielo abierto. Una vuelta, dos, diez.', 'Acqua fresca e cielo aperto. Una vasca, due, dieci.', 'Eau fraîche et ciel ouvert. Une longueur, deux, dix.'),
    lPisN: X('A piscina iluminada, a cidade acesa lá fora.', 'The pool lit up, the city glowing outside.', 'La piscina iluminada, la ciudad encendida afuera.', 'La piscina illuminata, la città accesa là fuori.', 'La piscine éclairée, la ville allumée au loin.'),
    lPis2: X('{0} joga água em você e sai nadando, rindo.', '{0} splashes you and swims off, laughing.', '{0} te tira agua y se va nadando, riéndose.', '{0} ti schizza e se ne va nuotando, ridendo.', '{0} t’éclabousse et s’éloigne en nageant, en riant.'),
    cloro: X('Estou com cheiro de cloro agora. Deveria tomar um banho.', 'I smell like chlorine now. I should take a shower.', 'Ahora tengo olor a cloro. Debería darme una ducha.', 'Adesso puzzo di cloro. Dovrei farmi una doccia.', 'Je sens le chlore maintenant. Je devrais prendre une douche.'),
    // ---- a cama
    naCama: X('Na cama', 'In bed', 'En la cama', 'A letto', 'Au lit'), deitar: X('Deitar', 'Lie down', 'Acostarse', 'Sdraiarsi', 'S’allonger'), levantar: X('Levantar', 'Get up', 'Levantarse', 'Alzarsi', 'Se lever'), dormir: X('Dormir', 'Sleep', 'Dormir', 'Dormire', 'Dormir'),
    dormirJ: X('Dormir juntos', 'Sleep together', 'Dormir juntos', 'Dormire insieme', 'Dormir ensemble'), namorar: X('Namorar', 'Get cozy', 'Acurrucarse', 'Coccolarsi', 'Se câliner'), sairCama: X('Sair da cama', 'Get out of bed', 'Salir de la cama', 'Uscire dal letto', 'Sortir du lit'),
    camaTxt: X('Até a próxima manhã, se dormir agora.', 'Until next morning, if you sleep now.', 'Hasta la próxima mañana, si duermes ahora.', 'Fino a domattina, se dormi adesso.', 'Jusqu’au lendemain matin, si tu dors maintenant.'),
    camaPar: X('{0} deita do seu lado.', '{0} lies down next to you.', '{0} se acuesta a tu lado.', '{0} si stende accanto a te.', '{0} vient s’allonger à côté de toi.'),
    porQue: X('Por que você me chamou para deitar se você ia levantar?!', 'Why did you call me to bed if you were going to get up?!', '¿Por qué me llamaste a acostarme si te ibas a levantar?!', 'Perché mi hai chiamato a letto se poi ti alzavi?!', 'Pourquoi tu m’as fait venir au lit si tu allais te lever ?!'),
    deNovo: X('Não, não. Hoje eu não deito de novo.', 'No, no. I’m not lying down again today.', 'No, no. Hoy no me acuesto de nuevo.', 'No, no. Oggi non mi sdraio di nuovo.', 'Non, non. Je ne me recouche pas aujourd’hui.'),
    lJuntosC: X('Vocês dormem abraçados.', 'You fall asleep in each other’s arms.', 'Se duermen abrazados.', 'Vi addormentate abbracciati.', 'Vous vous endormez enlacés.'), lNamora: X('O cobertor sobe. O resto fica entre vocês dois.', 'The blanket goes up. The rest stays between you two.', 'La manta sube. El resto queda entre ustedes dos.', 'La coperta sale. Il resto resta tra voi due.', 'La couverture remonte. Le reste reste entre vous deux.'),
    noiteBoa: X('Aquela noite ontem foi muito boa...', 'Last night was really good...', 'Anoche estuvo muy buena...', 'Ieri sera è stata davvero bella...', 'Hier soir, c’était vraiment bien...'),
    // ---- a TV
    tvTit: X('O que assistir?', 'What to watch?', '¿Qué miramos?', 'Cosa guardiamo?', 'On regarde quoi ?'), tvFim: X('Uma hora de sofá. A cabeça descansou.', 'An hour on the sofa. Your head got a rest.', 'Una hora de sillón. La cabeza descansó.', 'Un’ora di divano. La testa si è riposata.', 'Une heure de canapé. La tête s’est reposée.'),
    canal: [X('Futebol ao vivo', 'Live football', 'Fútbol en vivo', 'Calcio in diretta', 'Foot en direct'), X('Novela das nove', 'The nine o’clock soap', 'La novela de las nueve', 'La telenovela delle nove', 'Le feuilleton de 21 h'), X('Desenho animado', 'Cartoons', 'Dibujos animados', 'Cartoni animati', 'Dessins animés'), X('Jornal da noite', 'Evening news', 'Noticiero de la noche', 'Telegiornale della sera', 'Journal du soir'), X('Filme de ação', 'Action movie', 'Película de acción', 'Film d’azione', 'Film d’action')],
    lCanal: [X('Um clássico de outra liga. Você analisa cada lance.', 'A derby from another league. You study every move.', 'Un clásico de otra liga. Analizas cada jugada.', 'Un derby di un altro campionato. Studi ogni azione.', 'Un classique d’un autre championnat. Tu analyses chaque action.'),
      X('A vilã descobriu o segredo. Ninguém pisca.', 'The villain found out the secret. Nobody blinks.', 'La villana descubrió el secreto. Nadie parpadea.', 'La cattiva ha scoperto il segreto. Nessuno batte ciglio.', 'La méchante a découvert le secret. Personne ne cligne des yeux.'),
      X('O coelho de sempre enganando o caçador de sempre.', 'The same old rabbit fooling the same old hunter.', 'El conejo de siempre engañando al cazador de siempre.', 'Il solito coniglio che frega il solito cacciatore.', 'Le lapin de toujours qui trompe le chasseur de toujours.'),
      X('Trânsito, chuva amanhã e o resultado da rodada.', 'Traffic, rain tomorrow and the round’s results.', 'Tráfico, lluvia mañana y los resultados de la fecha.', 'Traffico, pioggia domani e i risultati della giornata.', 'Bouchons, pluie demain et les résultats de la journée.'),
      X('Explosão, perseguição e um herói que nunca suja a camisa.', 'Explosions, chases and a hero who never gets his shirt dirty.', 'Explosiones, persecuciones y un héroe que nunca se ensucia la camisa.', 'Esplosioni, inseguimenti e un eroe che non si sporca mai la camicia.', 'Explosions, poursuites et un héros qui ne salit jamais sa chemise.')],
    // ---- o guarda-roupa
    gTit: X('Guarda-roupa', 'Wardrobe', 'Armario', 'Armadio', 'Armoire'), gEu: X('Trocar a minha roupa', 'Change my clothes', 'Cambiar mi ropa', 'Cambiare i miei vestiti', 'Changer mes vêtements'), gPar: X('Trocar a roupa de {0}', 'Change {0}’s clothes', 'Cambiar la ropa de {0}', 'Cambiare i vestiti di {0}', 'Changer les vêtements de {0}'),
    gSem: X('O guarda-roupa ainda está arrumando as coisas. Tente de novo em um instante.', 'The wardrobe is still being sorted. Try again in a moment.', 'El armario todavía se está ordenando. Prueba de nuevo en un momento.', 'L’armadio si sta ancora sistemando. Riprova tra un attimo.', 'L’armoire est encore en rangement. Réessaie dans un instant.'),
    // ---- a festa
    fTit: X('Festa em casa', 'House party', 'Fiesta en casa', 'Festa in casa', 'Fête à la maison'), fQuando: X('Quando vai ser a festa? Cabem até {0} convidados nesta casa.', 'When is the party? This house fits up to {0} guests.', '¿Cuándo es la fiesta? En esta casa entran hasta {0} invitados.', 'Quando sarà la festa? In questa casa stanno fino a {0} invitati.', 'C’est quand, la fête ? Cette maison accueille jusqu’à {0} invités.'),
    fHoje: X('Hoje às {0}', 'Today at {0}', 'Hoy a las {0}', 'Oggi alle {0}', 'Aujourd’hui à {0}'), fAmanha: X('Amanhã às {0}', 'Tomorrow at {0}', 'Mañana a las {0}', 'Domani alle {0}', 'Demain à {0}'), fDepois: X('Depois de amanhã às {0}', 'The day after tomorrow at {0}', 'Pasado mañana a las {0}', 'Dopodomani alle {0}', 'Après-demain à {0}'),
    camaFesta: X('Hoje tem festa aqui às {0}. Melhor não dormir agora.', 'There’s a party here today at {0}. Better not sleep now.', 'Hoy hay fiesta aquí a las {0}. Mejor no dormir ahora.', 'Oggi c’è una festa qui alle {0}. Meglio non dormire adesso.', 'Il y a une fête ici aujourd’hui à {0}. Mieux vaut ne pas dormir maintenant.'),
    fResto: X('Só vem quem você chamar.', 'Only the people you invite will come.', 'Solo viene quien invites.', 'Viene solo chi inviti.', 'Seuls ceux que tu invites viendront.'),
    fSel: X('Quem vai para a festa? (até {0})', 'Who’s coming to the party? (up to {0})', '¿Quién va a la fiesta? (hasta {0})', 'Chi viene alla festa? (fino a {0})', 'Qui vient à la fête ? (jusqu’à {0})'), fNome: X('Festa', 'Party', 'Fiesta', 'Festa', 'Fête'),
    fMarcada: X('Festa marcada: {0}. {1} convidados confirmados no grupo.', 'Party planned: {0}. {1} guests confirmed in the group.', 'Fiesta organizada: {0}. {1} invitados confirmados en el grupo.', 'Festa in programma: {0}. {1} invitati confermati nel gruppo.', 'Fête prévue : {0}. {1} invités confirmés dans le groupe.'),
    fJa: X('Já tem festa marcada: {0}.', 'There’s already a party planned: {0}.', 'Ya hay una fiesta organizada: {0}.', 'C’è già una festa in programma: {0}.', 'Une fête est déjà prévue : {0}.'), fDesm: X('Desmarcar a festa', 'Call off the party', 'Cancelar la fiesta', 'Annullare la festa', 'Annuler la fête'), fManter: X('Manter', 'Keep it', 'Mantener', 'Mantenere', 'Garder'),
    fDesmOk: X('Festa desmarcada. O grupo recebeu o aviso, e teve gente que ficou chateada.', 'Party called off. The group got the message, and some people were upset.', 'Fiesta cancelada. El grupo recibió el aviso y hubo gente que se enojó.', 'Festa annullata. Il gruppo ha ricevuto l’avviso, e qualcuno ci è rimasto male.', 'Fête annulée. Le groupe a reçu le message, et certains étaient déçus.'),
    fDia: X('dia {0} às {1}', 'day {0} at {1}', 'día {0} a las {1}', 'giorno {0} alle {1}', 'jour {0} à {1}'), fJogo: X('Atenção: no dia seguinte tem jogo.', 'Heads up: there’s a match the next day.', 'Ojo: al día siguiente hay partido.', 'Attenzione: il giorno dopo c’è la partita.', 'Attention : il y a un match le lendemain.'),
    fMinha: [X('Festa lá em casa {0}, às {1}! Tragam a animação.', 'Party at my place {0}, at {1}! Bring the energy.', '¡Fiesta en mi casa {0}, a las {1}! Traigan las ganas.', 'Festa a casa mia {0}, alle {1}! Portate l’allegria.', 'Fête chez moi {0}, à {1} ! Ramenez l’ambiance.'), X('Galera, {0} às {1} é festa lá em casa. Ninguém falta!', 'Everyone, {0} at {1} it’s party time at my place. No excuses!', 'Gente, {0} a las {1} hay fiesta en casa. ¡Que nadie falte!', 'Ragazzi, {0} alle {1} si fa festa da me. Nessuno manchi!', 'Les amis, {0} à {1}, c’est la fête chez moi. Personne ne manque !')],
    fQ: [X('hoje', 'today', 'hoy', 'oggi', 'aujourd’hui'), X('amanhã', 'tomorrow', 'mañana', 'domani', 'demain'), X('depois de amanhã', 'the day after tomorrow', 'pasado mañana', 'dopodomani', 'après-demain')],
    fResp: [X('Tô dentro!', 'I’m in!', '¡Me sumo!', 'Ci sono!', 'J’en suis !'), X('Levo o refrigerante!', 'I’ll bring the soda!', '¡Llevo la gaseosa!', 'Porto io le bibite!', 'J’apporte les sodas !'), X('Já separei a roupa.', 'Outfit already picked.', 'Ya elegí la ropa.', 'Ho già scelto cosa mettermi.', 'J’ai déjà choisi ma tenue.'), X('Vai ter pizza?', 'Will there be pizza?', '¿Va a haber pizza?', 'Ci sarà la pizza?', 'Il y aura de la pizza ?'),
      X('Chego cedo para ajudar.', 'I’ll come early to help.', 'Llego temprano para ayudar.', 'Arrivo presto per aiutare.', 'J’arrive tôt pour aider.'), X('Bora! Faz tempo que eu não danço.', 'Let’s go! I haven’t danced in ages.', '¡Vamos! Hace mucho que no bailo.', 'Andiamo! È da tanto che non ballo.', 'Allez ! Ça fait longtemps que je n’ai pas dansé.'), X('Posso levar a caixa de som?', 'Can I bring the speaker?', '¿Puedo llevar el parlante?', 'Posso portare la cassa?', 'Je peux apporter l’enceinte ?'), X('Confirmadíssimo.', 'Totally confirmed.', 'Confirmadísimo.', 'Confermatissimo.', 'Archi confirmé.')],
    fPerdeu: X('Os convidados da festa bateram na sua porta e ninguém atendeu. O grupo do Zap Zap ficou cheio de reclamação.', 'Your party guests knocked on your door and nobody answered. The Zap Zap group filled up with complaints.', 'Los invitados de la fiesta tocaron tu puerta y nadie abrió. El grupo de Zap Zap se llenó de quejas.', 'Gli invitati alla festa hanno bussato alla tua porta e nessuno ha aperto. Il gruppo di Zap Zap si è riempito di lamentele.', 'Tes invités ont frappé à ta porte et personne n’a ouvert. Le groupe Zap Zap s’est rempli de reproches.'),
    fChegam: X('A campainha toca. Os convidados chegaram.', 'The doorbell rings. The guests are here.', 'Suena el timbre. Llegaron los invitados.', 'Suona il campanello. Sono arrivati gli invitati.', 'La sonnette retentit. Les invités sont là.'),
    fFim: X('A festa acaba de madrugada. A casa vai precisar de uma faxina.', 'The party ends in the small hours. The house is going to need a cleanup.', 'La fiesta termina de madrugada. La casa va a necesitar una limpieza.', 'La festa finisce all’alba. La casa avrà bisogno di una pulizia.', 'La fête se termine au petit matin. La maison va avoir besoin d’un ménage.'),
    fCasa: [
      [X('Na quitinete, cada um chega com uma coisa: pizza, refrigerante e uma caixa de som.', 'In the tiny studio, everyone brings something: pizza, soda and a speaker.', 'En el monoambiente, cada uno llega con algo: pizza, gaseosa y un parlante.', 'Nel monolocale ognuno porta qualcosa: pizza, bibite e una cassa.', 'Dans le studio, chacun apporte quelque chose : pizza, sodas et une enceinte.'),
        X('Gente sentada nas caixas da mudança. Ninguém reclama do aperto.', 'People sitting on the moving boxes. Nobody minds the squeeze.', 'Gente sentada en las cajas de la mudanza. Nadie se queja del apretón.', 'Gente seduta sugli scatoloni del trasloco. Nessuno si lamenta dello spazio.', 'Des gens assis sur les cartons du déménagement. Personne ne se plaint du manque de place.'),
        X('Pum, pum, pum: o vizinho bate na parede. Todo mundo fala baixo por um minuto inteiro.', 'Bang, bang, bang: the neighbour knocks on the wall. Everyone whispers for a whole minute.', 'Pum, pum, pum: el vecino golpea la pared. Todos hablan bajito un minuto entero.', 'Bum, bum, bum: il vicino batte sul muro. Tutti parlano piano per un minuto intero.', 'Boum, boum, boum : le voisin tape au mur. Tout le monde chuchote pendant une minute entière.'),
        X('A pizza acabou no chão da sala, entre risadas.', 'The pizza ends up on the living room floor, amid laughter.', 'La pizza terminó en el piso de la sala, entre risas.', 'La pizza è finita sul pavimento del soggiorno, tra le risate.', 'La pizza finit par terre dans le salon, au milieu des rires.')],
      [X('O apartamento enche. O janelão vira a melhor vista da cidade.', 'The flat fills up. The big window becomes the best view in town.', 'El departamento se llena. El ventanal se vuelve la mejor vista de la ciudad.', 'L’appartamento si riempie. La vetrata diventa la vista migliore della città.', 'L’appartement se remplit. La grande baie devient la meilleure vue de la ville.'),
        X('Karaokê no sofá: o microfone passa de mão em mão, e ninguém acerta o tom.', 'Karaoke on the sofa: the mic goes hand to hand, and nobody hits a note.', 'Karaoke en el sillón: el micrófono pasa de mano en mano y nadie afina.', 'Karaoke sul divano: il microfono passa di mano in mano e nessuno è intonato.', 'Karaoké sur le canapé : le micro passe de main en main, et personne ne chante juste.'),
        X('Um brinde no balcão americano. Ao que vem pela frente!', 'A toast at the kitchen counter. To what’s ahead!', 'Un brindis en la barra. ¡Por lo que viene!', 'Un brindisi sul bancone. A quello che verrà!', 'Un toast au comptoir. À ce qui nous attend !'),
        X('A cidade lá fora piscando, a sala cheia de amigos.', 'The city blinking outside, the room full of friends.', 'La ciudad parpadeando afuera, la sala llena de amigos.', 'La città che brilla là fuori, la sala piena di amici.', 'La ville qui scintille dehors, le salon plein d’amis.')],
      [X('A festa vai para o quintal. A churrasqueira já está acesa.', 'The party moves to the yard. The grill is already lit.', 'La fiesta se va al patio. La parrilla ya está encendida.', 'La festa si sposta in giardino. La griglia è già accesa.', 'La fête passe au jardin. Le barbecue est déjà allumé.'),
        X('Cheiro de churrasco e fumaça subindo. Sempre tem alguém dando palpite no ponto da carne.', 'The smell of barbecue, smoke rising. There’s always someone with an opinion on the meat.', 'Olor a asado y humo subiendo. Siempre hay alguien opinando del punto de la carne.', 'Profumo di grigliata e fumo che sale. C’è sempre qualcuno che dice la sua sulla cottura.', 'Odeur de grillades et fumée qui monte. Il y a toujours quelqu’un pour juger la cuisson.'),
        X('Pelada no golzinho do quintal. Ninguém sabe o placar, todo mundo jura que ganhou.', 'A kickabout at the little goal in the yard. Nobody knows the score, everyone swears they won.', 'Picadito en el arquito del patio. Nadie sabe el resultado, todos juran que ganaron.', 'Partitella nella porticina del giardino. Nessuno sa il punteggio, tutti giurano di aver vinto.', 'Petit match dans le mini-but du jardin. Personne ne connaît le score, tout le monde jure avoir gagné.'),
        X('A roda de conversa na mesa de fora vai até tarde.', 'The chat around the outside table goes on late.', 'La ronda de charla en la mesa de afuera sigue hasta tarde.', 'Le chiacchiere al tavolo fuori vanno avanti fino a tardi.', 'La discussion autour de la table du jardin dure jusque tard.')],
      [X('Na mansão, o portão não para de abrir. As luzes coloridas tomam a sala.', 'At the mansion, the gate keeps opening. Colored lights take over the room.', 'En la mansión, el portón no para de abrirse. Las luces de colores invaden la sala.', 'Nella villa il cancello non smette di aprirsi. Le luci colorate invadono la sala.', 'À la villa, le portail ne cesse de s’ouvrir. Les lumières colorées envahissent le salon.'),
        X('Um amigo assume a música. A pista de dança é a sala inteira.', 'A friend takes over the music. The whole room is the dance floor.', 'Un amigo se encarga de la música. La pista de baile es toda la sala.', 'Un amico prende in mano la musica. La pista da ballo è tutta la sala.', 'Un ami prend la musique en main. Tout le salon devient la piste de danse.'),
        X('Alguém pula na piscina de roupa. Depois todo mundo pula.', 'Someone jumps into the pool fully clothed. Then everyone does.', 'Alguien se tira a la piscina con ropa. Después se tiran todos.', 'Qualcuno si tuffa in piscina vestito. Poi si tuffano tutti.', 'Quelqu’un saute tout habillé dans la piscine. Puis tout le monde suit.'),
        X('Confete, música alta e a cidade inteira sabendo onde é a festa.', 'Confetti, loud music and the whole city knowing where the party is.', 'Papelitos, música fuerte y toda la ciudad sabiendo dónde es la fiesta.', 'Coriandoli, musica alta e tutta la città che sa dov’è la festa.', 'Confettis, musique à fond et toute la ville qui sait où est la fête.')],
    ],
    // ---- a imprensa da festa
    iTit: X('Imprensa na porta', 'Press at the door', 'Prensa en la puerta', 'Stampa alla porta', 'La presse à la porte'), iTxt: X('Repórteres estão na frente da sua casa. Querem falar da festa de ontem.', 'Reporters are outside your house. They want to talk about last night’s party.', 'Hay periodistas frente a tu casa. Quieren hablar de la fiesta de anoche.', 'Ci sono dei giornalisti davanti a casa tua. Vogliono parlare della festa di ieri sera.', 'Des journalistes sont devant chez toi. Ils veulent parler de la fête d’hier soir.'),
    iAtender: X('Atender a imprensa', 'Talk to the press', 'Atender a la prensa', 'Parlare con la stampa', 'Répondre à la presse'), iFugir: X('Sair pelos fundos', 'Slip out the back', 'Salir por atrás', 'Uscire dal retro', 'Sortir par l’arrière'),
    iFugiu: X('Você saiu pelos fundos. As manchetes falam da "farra" assim mesmo.|Você saiu pelos fundos. As manchetes falam da "farra" assim mesmo.', 'You slipped out the back. The headlines talk about the "partying" anyway.|You slipped out the back. The headlines talk about the "partying" anyway.', 'Saliste por atrás. Los titulares hablan de la "juerga" igual.|Saliste por atrás. Los titulares hablan de la "juerga" igual.', 'Sei uscito dal retro. I titoli parlano della "baldoria" lo stesso.|Sei uscita dal retro. I titoli parlano della "baldoria" lo stesso.', 'Tu es sorti par l’arrière. Les gros titres parlent quand même de la « fiesta ».|Tu es sortie par l’arrière. Les gros titres parlent quand même de la « fiesta ».'),
    // ---- a surpresa
    sTit: X('Surpresa!', 'Surprise!', '¡Sorpresa!', 'Sorpresa!', 'Surprise !'), sRoupa: X('{0} te deu: {1}. Já está no seu guarda-roupa.', '{0} gave you: {1}. It’s already in your wardrobe.', '{0} te regaló: {1}. Ya está en tu armario.', '{0} ti ha regalato: {1}. È già nel tuo armadio.', '{0} t’a offert : {1}. C’est déjà dans ton armoire.'),
    sChut: X('{0} te deu a chuteira {1}. Você já calçou.', '{0} gave you the {1} boots. You’ve already put them on.', '{0} te regaló los botines {1}. Ya te los pusiste.', '{0} ti ha regalato gli scarpini {1}. Li hai già messi.', '{0} t’a offert les crampons {1}. Tu les as déjà chaussés.'),
    sComida: X('{0} preparou: {1}. {2} nos próximos 3 jogos.', '{0} made you: {1}. {2} for the next 3 matches.', '{0} preparó: {1}. {2} en los próximos 3 partidos.', '{0} ha preparato: {1}. {2} nelle prossime 3 partite.', '{0} t’a préparé : {1}. {2} pour les 3 prochains matchs.'),
    sCaro: X('Um presente caro! Dá para ver que foi escolhido com cuidado.', 'An expensive gift! You can tell it was picked with care.', '¡Un regalo caro! Se nota que fue elegido con cuidado.', 'Un regalo costoso! Si vede che è stato scelto con cura.', 'Un cadeau cher ! On voit qu’il a été choisi avec soin.'),
    sRaro: X('Um presente raríssimo. Quanto será que custou?', 'A very rare gift. How much could it have cost?', 'Un regalo rarísimo. ¿Cuánto habrá costado?', 'Un regalo rarissimo. Chissà quanto è costato?', 'Un cadeau très rare. Combien ça a pu coûter ?'),
    sBuffTxt: X('+{0}% de {1}', '+{0}% {1}', '+{0}% de {1}', '+{0}% di {1}', '+{0} % de {1}'), sObrig: [X('Obrigado! Você é demais.|Obrigada! Você é demais.', 'Thank you! You’re amazing.|Thank you! You’re amazing.', '¡Gracias! Eres lo máximo.|¡Gracias! Eres lo máximo.', 'Grazie! Sei fantastico.|Grazie! Sei fantastica.', 'Merci ! Tu es génial.|Merci ! Tu es géniale.'),
      X('Não acredito! Eu amei.', 'I can’t believe it! I love it.', '¡No lo puedo creer! Me encantó.', 'Non ci credo! Lo adoro.', 'Je n’y crois pas ! J’adore.'), X('Você sempre sabe o que eu gosto.', 'You always know what I like.', 'Siempre sabes lo que me gusta.', 'Sai sempre cosa mi piace.', 'Tu sais toujours ce que j’aime.')],
    atr: { chute: X('chute', 'shooting', 'remate', 'tiro', 'tir'), finalizacao: X('finalização', 'finishing', 'definición', 'finalizzazione', 'finition'), forca: X('força', 'strength', 'fuerza', 'forza', 'force'), velocidade: X('velocidade', 'speed', 'velocidad', 'velocità', 'vitesse'),
      resistencia: X('resistência', 'stamina', 'resistencia', 'resistenza', 'endurance'), passe: X('passe', 'passing', 'pase', 'passaggio', 'passe'), drible: X('drible', 'dribbling', 'regate', 'dribbling', 'dribble'), recuperacao: X('recuperação', 'recovery', 'recuperación', 'recupero', 'récupération') },
    // ---- a conversa: as respostas do jogador
    responder: X('Responder', 'Reply', 'Responder', 'Rispondi', 'Répondre'),
    resp: {
      carinho: [X('Adoro conversar com você.', 'I love talking to you.', 'Me encanta hablar contigo.', 'Adoro parlare con te.', 'J’adore parler avec toi.'), X('Você sempre melhora o meu dia.', 'You always make my day better.', 'Siempre me mejoras el día.', 'Mi migliori sempre la giornata.', 'Tu illumines toujours ma journée.'), X('Conta mais, eu quero ouvir.', 'Tell me more, I want to hear it.', 'Cuéntame más, quiero escucharte.', 'Raccontami di più, voglio sentire.', 'Raconte-moi, je veux entendre.')],
      neutro: [X('Hum, entendi.', 'Hmm, I see.', 'Mmm, entiendo.', 'Mm, capisco.', 'Hum, je vois.'), X('É mesmo?', 'Really?', '¿En serio?', 'Davvero?', 'Ah bon ?'), X('Faz sentido.', 'Makes sense.', 'Tiene sentido.', 'Ha senso.', 'Ça se tient.')],
      grosso: [X('Tá, tanto faz.', 'Yeah, whatever.', 'Ya, me da igual.', 'Sì, fa lo stesso.', 'Ouais, peu importe.'), X('Agora não, tô cansado.|Agora não, tô cansada.', 'Not now, I’m tired.|Not now, I’m tired.', 'Ahora no, estoy cansado.|Ahora no, estoy cansada.', 'Non ora, sono stanco.|Non ora, sono stanca.', 'Pas maintenant, je suis fatigué.|Pas maintenant, je suis fatiguée.'), X('Você fala demais, sabia?', 'You talk too much, you know?', 'Hablas demasiado, ¿sabías?', 'Parli troppo, lo sai?', 'Tu parles trop, tu sais ?')],
    },
  };
  // ---- o que eu como (pela saúde: Espectros 'saudavel')
  const COMIDA = {
    leve: [X('Salada de frango grelhado', 'Grilled chicken salad', 'Ensalada de pollo a la plancha', 'Insalata di pollo alla griglia', 'Salade de poulet grillé'), X('Iogurte com frutas e granola', 'Yogurt with fruit and granola', 'Yogur con frutas y granola', 'Yogurt con frutta e granola', 'Yaourt aux fruits et granola'),
      X('Sanduíche natural', 'Fresh sandwich', 'Sándwich natural', 'Panino leggero', 'Sandwich frais'), X('Omelete de legumes', 'Vegetable omelette', 'Omelette de verduras', 'Frittata di verdure', 'Omelette aux légumes')],
    pesado: [X('Pizza fria de ontem', 'Cold pizza from yesterday', 'Pizza fría de ayer', 'Pizza fredda di ieri', 'Pizza froide d’hier'), X('Miojo de madrugada', 'Late-night instant noodles', 'Fideos instantáneos de madrugada', 'Noodles istantanei di notte', 'Nouilles instantanées de minuit'),
      X('Salgadinho com refrigerante', 'Chips and soda', 'Papitas con gaseosa', 'Patatine e bibita', 'Chips et soda'), X('Hambúrguer congelado', 'Frozen burger', 'Hamburguesa congelada', 'Hamburger surgelato', 'Burger surgelé')],
  };
  // ---- quem mora junto: os 5 pratos, o que diz em cada cena, os presentes de comida e a reação a cada resposta
  const PES = {
    lucia: {
      pratos: [X('Bolo de cenoura com cobertura de chocolate', 'Carrot cake with chocolate frosting', 'Torta de zanahoria con cobertura de chocolate', 'Torta di carote con glassa al cioccolato', 'Gâteau aux carottes glaçage chocolat'), X('Café com leite e pão de queijo', 'Milky coffee and cheese bread', 'Café con leche y pan de queso', 'Caffellatte e pane al formaggio', 'Café au lait et pain au fromage'),
        X('Bolo de fubá da vó', 'Grandma’s cornmeal cake', 'Bizcocho de maíz de la abuela', 'Torta di mais della nonna', 'Gâteau de maïs de mamie'), X('Torta de banana com canela', 'Banana and cinnamon pie', 'Tarta de banana con canela', 'Torta di banana e cannella', 'Tarte banane cannelle'), X('Brigadeiro de colher', 'Spoon brigadeiro', 'Brigadeiro de cuchara', 'Brigadeiro al cucchiaio', 'Brigadeiro à la cuillère')],
      comeu: X('Guardei o pedaço maior pra você. Não conta pro Grão.', 'I saved you the biggest piece. Don’t tell Grão.', 'Te guardé el pedazo más grande. No le digas a Grão.', 'Ti ho tenuto il pezzo più grande. Non dirlo a Grão.', 'Je t’ai gardé le plus gros morceau. Ne le dis pas à Grão.'),
      recusa: [X('Hoje não... ainda estou chateada com você.', 'Not today... I’m still upset with you.', 'Hoy no... todavía estoy enojada contigo.', 'Oggi no... sono ancora arrabbiata con te.', 'Pas aujourd’hui... je t’en veux encore.'), X('Agora não. Vem conversar comigo primeiro.', 'Not now. Come talk to me first.', 'Ahora no. Ven a hablar conmigo primero.', 'Non adesso. Vieni a parlarmi prima.', 'Pas maintenant. Viens me parler d’abord.')],
      deita: X('Pronto. Aqui é quentinho.', 'There. It’s cozy here.', 'Listo. Aquí está calentito.', 'Ecco. Qui si sta al calduccio.', 'Voilà. C’est tout chaud ici.'),
      banho: X('Espera, deixa eu prender o cabelo!', 'Wait, let me tie my hair up!', '¡Espera, déjame atarme el pelo!', 'Aspetta, mi lego i capelli!', 'Attends, je m’attache les cheveux !'),
      tv: [X('Pode deitar a cabeça no meu colo.', 'You can rest your head on my lap.', 'Puedes apoyar la cabeza en mi regazo.', 'Puoi appoggiare la testa sulle mie gambe.', 'Tu peux poser ta tête sur mes genoux.'), X('O Grão adora quando a gente assiste junto.', 'Grão loves it when we watch together.', 'A Grão le encanta cuando miramos juntos.', 'Grão adora quando guardiamo insieme.', 'Grão adore quand on regarde ensemble.')],
      roupa: X('Ficou bonita? Fala a verdade!', 'Does it look nice? Tell me the truth!', '¿Quedó linda? ¡Di la verdad!', 'Sta bene? Dimmi la verità!', 'Ça me va ? Dis-moi la vérité !'),
      surp: X('Fecha os olhos... pronto, abre! Eu fiz uma surpresa pra você.', 'Close your eyes... okay, open! I made you a surprise.', 'Cierra los ojos... ¡listo, ábrelos! Te hice una sorpresa.', 'Chiudi gli occhi... ecco, aprili! Ti ho fatto una sorpresa.', 'Ferme les yeux... voilà, ouvre ! Je t’ai fait une surprise.'),
      comida: [{ n: X('Bolo da sorte da Lúcia', 'Lúcia’s lucky cake', 'Torta de la suerte de Lúcia', 'La torta portafortuna di Lúcia', 'Le gâteau porte-bonheur de Lúcia'), atr: 'chute' }, { n: X('Pão de queijo de véspera de jogo', 'Pre-match cheese bread', 'Pan de queso de víspera de partido', 'Pane al formaggio della vigilia', 'Pain au fromage d’avant-match'), atr: 'resistencia' }],
      rea: { carinho: [X('Ai, para... você me deixa toda boba.', 'Oh, stop... you make me all silly.', 'Ay, basta... me dejas toda boba.', 'Dai, smettila... mi fai diventare tutta scema.', 'Oh, arrête... tu me rends toute bête.'), X('Eu também. Muito.', 'Me too. So much.', 'Yo también. Mucho.', 'Anch’io. Tantissimo.', 'Moi aussi. Tellement.')],
        neutro: [X('Hum... tá bom.', 'Hmm... okay.', 'Mmm... está bien.', 'Mm... va bene.', 'Hum... d’accord.'), X('Você está meio distante hoje.|Você está meio distante hoje.', 'You seem a bit distant today.|You seem a bit distant today.', 'Estás medio distante hoy.|Estás medio distante hoy.', 'Sei un po’ distante oggi.|Sei un po’ distante oggi.', 'Tu as l’air un peu distant aujourd’hui.|Tu as l’air un peu distante aujourd’hui.')],
        grosso: [X('Nossa. Tá bom. Esquece que eu falei.', 'Wow. Fine. Forget I said anything.', 'Vaya. Está bien. Olvida lo que dije.', 'Wow. Va bene. Dimentica quello che ho detto.', 'Ouah. D’accord. Oublie ce que j’ai dit.'), X('Eu só queria conversar com você...', 'I just wanted to talk to you...', 'Solo quería hablar contigo...', 'Volevo solo parlare con te...', 'Je voulais juste parler avec toi...')] },
    },
    julia: {
      pratos: [X('Frango grelhado com batata-doce', 'Grilled chicken with sweet potato', 'Pollo a la plancha con batata', 'Pollo alla griglia con patate dolci', 'Poulet grillé et patate douce'), X('Omelete de claras', 'Egg-white omelette', 'Omelette de claras', 'Frittata di albumi', 'Omelette de blancs d’œufs'),
        X('Vitamina de banana com aveia', 'Banana and oat smoothie', 'Licuado de banana con avena', 'Frullato di banana e avena', 'Smoothie banane-avoine'), X('Salada de quinoa', 'Quinoa salad', 'Ensalada de quinoa', 'Insalata di quinoa', 'Salade de quinoa'), X('Tapioca de queijo branco', 'Tapioca crepe with white cheese', 'Tapioca de queso blanco', 'Tapioca al formaggio bianco', 'Tapioca au fromage blanc')],
      comeu: X('Isso aí: proteína e carboidrato na hora certa.', 'That’s it: protein and carbs at the right time.', 'Eso es: proteína y carbohidrato a la hora justa.', 'Così: proteine e carboidrati al momento giusto.', 'C’est ça : protéines et glucides au bon moment.'),
      recusa: [X('Não. Você sabe o que fez.', 'No. You know what you did.', 'No. Sabes lo que hiciste.', 'No. Sai cosa hai fatto.', 'Non. Tu sais ce que tu as fait.'), X('Hoje eu passo. Amanhã a gente vê.', 'I’ll pass today. We’ll see tomorrow.', 'Hoy paso. Mañana vemos.', 'Oggi passo. Domani vediamo.', 'Je passe pour aujourd’hui. On verra demain.')],
      deita: X('Mas amanhã às seis tem corrida, hein.', 'But there’s a run at six tomorrow, okay?', 'Pero mañana a las seis hay carrera, ¿eh?', 'Ma domani alle sei si corre, eh.', 'Mais demain à six heures, on court, hein.'),
      banho: X('Aposto que eu chego primeiro!', 'Bet I get there first!', '¡Apuesto a que llego primero!', 'Scommetto che arrivo prima io!', 'Je parie que j’arrive la première !'),
      tv: [X('Olha a postura desse lateral. Errado.', 'Look at that full-back’s positioning. Wrong.', 'Mira la postura de ese lateral. Mal.', 'Guarda la postura di quel terzino. Sbagliata.', 'Regarde le placement de ce latéral. Mauvais.'), X('Intervalo: dez flexões. Vai.', 'Break: ten push-ups. Go.', 'Corte: diez flexiones. Dale.', 'Pausa: dieci flessioni. Vai.', 'Pause : dix pompes. Vas-y.')],
      roupa: X('Confortável. Dá para correr com isso? Então aprovo.', 'Comfortable. Can I run in it? Then it’s approved.', 'Cómoda. ¿Se puede correr con esto? Entonces la apruebo.', 'Comodo. Ci si può correre? Allora approvo.', 'Confortable. On peut courir avec ? Alors j’approuve.'),
      surp: X('Treino bom merece prêmio. Toma, é pra você.', 'Good training deserves a reward. Here, it’s for you.', 'Un buen entrenamiento merece premio. Toma, es para ti.', 'Un buon allenamento merita un premio. Tieni, è per te.', 'Un bon entraînement mérite une récompense. Tiens, c’est pour toi.'),
      comida: [{ n: X('Marmita de atleta da Júlia', 'Júlia’s athlete lunchbox', 'Vianda de atleta de Júlia', 'La schiscetta da atleta di Júlia', 'La gamelle d’athlète de Júlia'), atr: 'resistencia' }, { n: X('Vitamina turbo de beterraba', 'Turbo beetroot smoothie', 'Licuado turbo de remolacha', 'Frullato turbo alla barbabietola', 'Smoothie turbo à la betterave'), atr: 'velocidade' }],
      rea: { carinho: [X('Para com isso... tá bom, eu gostei.', 'Stop it... okay, I liked that.', 'Basta... bueno, me gustó.', 'Smettila... va bene, mi è piaciuto.', 'Arrête... bon, j’ai aimé.'), X('Você é o meu melhor parceiro de treino.|Você é a minha melhor parceira de treino.', 'You’re my best training partner.|You’re my best training partner.', 'Eres mi mejor compañero de entrenamiento.|Eres mi mejor compañera de entrenamiento.', 'Sei il mio miglior compagno di allenamento.|Sei la mia migliore compagna di allenamento.', 'Tu es mon meilleur partenaire d’entraînement.|Tu es ma meilleure partenaire d’entraînement.')],
        neutro: [X('Hum. Tá.', 'Hmm. Okay.', 'Mmm. Bueno.', 'Mm. Ok.', 'Hum. D’accord.'), X('Fala mais que isso, vai.', 'Say more than that, come on.', 'Di algo más, dale.', 'Dì qualcosa di più, dai.', 'Dis-en un peu plus, allez.')],
        grosso: [X('Beleza. Vou correr sozinha, então.', 'Fine. I’ll run alone, then.', 'Bueno. Voy a correr sola, entonces.', 'Va bene. Allora corro da sola.', 'D’accord. Je vais courir seule, alors.'), X('Esse tom aí não vai funcionar comigo.', 'That tone isn’t going to work with me.', 'Ese tono no va a funcionar conmigo.', 'Quel tono con me non funziona.', 'Ce ton-là ne marchera pas avec moi.')] },
    },
    carla: {
      pratos: [X('Pizza margherita', 'Margherita pizza', 'Pizza margarita', 'Pizza margherita', 'Pizza margherita'), X('Pizza de calabresa', 'Pepperoni pizza', 'Pizza de longaniza', 'Pizza alla salsiccia piccante', 'Pizza au saucisson piquant'),
        X('Pizza portuguesa', 'Portuguese pizza', 'Pizza portuguesa', 'Pizza portoghese', 'Pizza portugaise'), X('Pizza quatro queijos', 'Four cheese pizza', 'Pizza cuatro quesos', 'Pizza ai quattro formaggi', 'Pizza quatre fromages'), X('Pizza doce de chocolate', 'Chocolate dessert pizza', 'Pizza dulce de chocolate', 'Pizza dolce al cioccolato', 'Pizza sucrée au chocolat')],
      comeu: X('Esquenta no forno, não no micro-ondas. Eu vou saber.', 'Heat it in the oven, not the microwave. I’ll know.', 'Caliéntala en el horno, no en el microondas. Me voy a enterar.', 'Scaldala nel forno, non nel microonde. Lo saprò.', 'Réchauffe-la au four, pas au micro-ondes. Je le saurai.'),
      recusa: [X('Nem vem. Ainda estou de cara virada com você.', 'Don’t even. I’m still giving you the cold shoulder.', 'Ni lo intentes. Todavía estoy enojada contigo.', 'Neanche per sogno. Ce l’ho ancora con te.', 'N’y pense même pas. Je te boude encore.'), X('Hoje não. Pede desculpa direito primeiro.', 'Not today. Apologize properly first.', 'Hoy no. Primero pide perdón como corresponde.', 'Oggi no. Prima chiedi scusa come si deve.', 'Pas aujourd’hui. Excuse-toi correctement d’abord.')],
      deita: X('Chega pra lá, que esse lado é meu.', 'Scoot over, this side is mine.', 'Córrete, que este lado es mío.', 'Spostati, questo lato è mio.', 'Pousse-toi, ce côté-là est à moi.'),
      banho: X('Só se eu escolher a temperatura da água.', 'Only if I pick the water temperature.', 'Solo si yo elijo la temperatura del agua.', 'Solo se scelgo io la temperatura dell’acqua.', 'Seulement si c’est moi qui choisis la température de l’eau.'),
      tv: [X('Esse cozinheiro da TV queima tudo. Eu faria melhor.', 'That TV chef burns everything. I’d do better.', 'Ese cocinero de la tele quema todo. Yo lo haría mejor.', 'Quel cuoco in TV brucia tutto. Farei meglio io.', 'Ce chef à la télé brûle tout. Je ferais mieux.'), X('Me passa o controle. Não, o outro.', 'Pass me the remote. No, the other one.', 'Pásame el control. No, el otro.', 'Passami il telecomando. No, l’altro.', 'Passe-moi la télécommande. Non, l’autre.')],
      roupa: X('Ficou bom. Não vou elogiar duas vezes.', 'It looks good. I won’t say it twice.', 'Quedó bien. No lo voy a decir dos veces.', 'Sta bene. Non lo ripeterò due volte.', 'Ça me va. Je ne le dirai pas deux fois.'),
      surp: X('Não faz essa cara. É só um presente. Toma.', 'Don’t make that face. It’s just a gift. Here.', 'No pongas esa cara. Es solo un regalo. Toma.', 'Non fare quella faccia. È solo un regalo. Tieni.', 'Ne fais pas cette tête. C’est juste un cadeau. Tiens.'),
      comida: [{ n: X('Calzone do artilheiro', 'The striker’s calzone', 'Calzone del goleador', 'Il calzone del bomber', 'Le calzone du buteur'), atr: 'finalizacao' }, { n: X('Pizza de campeão da Carla', 'Carla’s champion pizza', 'Pizza de campeón de Carla', 'La pizza da campioni di Carla', 'La pizza de champion de Carla'), atr: 'forca' }],
      rea: { carinho: [X('Tá bom, tá bom. Eu também gosto de você. Satisfeito?|Tá bom, tá bom. Eu também gosto de você. Satisfeita?', 'Fine, fine. I like you too. Happy?|Fine, fine. I like you too. Happy?', 'Bueno, bueno. Yo también te quiero. ¿Contento?|Bueno, bueno. Yo también te quiero. ¿Contenta?', 'Va bene, va bene. Anche tu mi piaci. Contento?|Va bene, va bene. Anche tu mi piaci. Contenta?', 'D’accord, d’accord. Je t’aime bien aussi. Content ?|D’accord, d’accord. Je t’aime bien aussi. Contente ?'), X('Olha só. Hoje acordou romântico.|Olha só. Hoje acordou romântica.', 'Look at you. Woke up romantic today.|Look at you. Woke up romantic today.', 'Mira nomás. Hoy amaneciste romántico.|Mira nomás. Hoy amaneciste romántica.', 'Guarda un po’. Oggi ti sei svegliato romantico.|Guarda un po’. Oggi ti sei svegliata romantica.', 'Regarde-moi ça. Réveillé romantique aujourd’hui.|Regarde-moi ça. Réveillée romantique aujourd’hui.')],
        neutro: [X('Ótimo. Conversa animada.', 'Great. Lively chat.', 'Genial. Qué charla animada.', 'Ottimo. Conversazione vivace.', 'Super. Discussion animée.'), X('Tá bom, então.', 'Okay, then.', 'Bueno, entonces.', 'Va bene, allora.', 'Bon, d’accord.')],
        grosso: [X('Ah, é assim? Então pode fazer a sua própria pizza.|Ah, é assim? Então pode fazer a sua própria pizza.', 'Oh, it’s like that? Then make your own pizza.|Oh, it’s like that? Then make your own pizza.', '¿Ah, sí? Entonces hazte tu propia pizza.|¿Ah, sí? Entonces hazte tu propia pizza.', 'Ah, è così? Allora la pizza fattela da solo.|Ah, è così? Allora la pizza fattela da sola.', 'Ah, c’est comme ça ? Alors fais ta pizza toi-même.|Ah, c’est comme ça ? Alors fais ta pizza toi-même.'), X('Fala assim de novo e você dorme no sofá.', 'Talk like that again and you sleep on the sofa.', 'Habla así de nuevo y duermes en el sillón.', 'Parla così di nuovo e dormi sul divano.', 'Parle encore comme ça et tu dors sur le canapé.')] },
    },
    rosa: {
      pratos: [X('Canja de galinha', 'Chicken and rice soup', 'Sopa de pollo con arroz', 'Brodo di pollo con riso', 'Bouillon de poulet au riz'), X('Sopa de legumes', 'Vegetable soup', 'Sopa de verduras', 'Minestra di verdure', 'Soupe de légumes'),
        X('Arroz, feijão e bife acebolado', 'Rice, beans and steak with onions', 'Arroz, frijoles y bife encebollado', 'Riso, fagioli e bistecca con cipolle', 'Riz, haricots et steak aux oignons'), X('Salada colorida com ovo', 'Colorful salad with egg', 'Ensalada colorida con huevo', 'Insalata colorata con uovo', 'Salade colorée à l’œuf'), X('Suco verde de couve', 'Green kale juice', 'Jugo verde de col', 'Succo verde di cavolo', 'Jus vert au chou kale')],
      comeu: X('Come tudo, viu? Saco vazio não para em pé.', 'Eat it all, okay? An empty sack can’t stand up.', 'Cómete todo, ¿eh? Bolsa vacía no se sostiene.', 'Mangia tutto, eh? Il sacco vuoto non sta in piedi.', 'Mange tout, hein ? Sac vide ne tient pas debout.'),
      recusa: [X('Hoje não, meu bem. Ainda estou magoada.|Hoje não, meu bem. Ainda estou magoada.', 'Not today, dear. I’m still hurt.|Not today, dear. I’m still hurt.', 'Hoy no, querido. Todavía estoy dolida.|Hoy no, querida. Todavía estoy dolida.', 'Oggi no, tesoro. Sono ancora ferita.|Oggi no, tesoro. Sono ancora ferita.', 'Pas aujourd’hui, mon cœur. Je suis encore blessée.|Pas aujourd’hui, mon cœur. Je suis encore blessée.'), X('Não adianta me chamar agora, não.', 'There’s no point calling me now.', 'No sirve que me llames ahora.', 'È inutile che mi chiami adesso.', 'Ça ne sert à rien de m’appeler maintenant.')],
      deita: X('Deixa eu te contar o que a vizinha fez hoje...', 'Let me tell you what the neighbour did today...', 'Déjame contarte lo que hizo la vecina hoy...', 'Lascia che ti racconti cosa ha fatto la vicina oggi...', 'Laisse-moi te raconter ce que la voisine a fait aujourd’hui...'),
      banho: X('Ai, que delícia! Vou pegar as toalhas.', 'Oh, how lovely! I’ll get the towels.', '¡Ay, qué rico! Voy a buscar las toallas.', 'Che bello! Vado a prendere gli asciugamani.', 'Oh, quel bonheur ! Je vais chercher les serviettes.'),
      tv: [X('Eu sabia que ela era a vilã! Eu falei!', 'I knew she was the villain! I said so!', '¡Sabía que ella era la villana! ¡Lo dije!', 'Lo sapevo che era lei la cattiva! L’avevo detto!', 'Je savais que c’était elle, la méchante ! Je l’avais dit !'), X('Aumenta, aumenta! É agora que ela conta tudo!', 'Turn it up, turn it up! She’s about to tell everything!', '¡Sube, sube! ¡Ahora cuenta todo!', 'Alza, alza! Adesso racconta tutto!', 'Monte, monte ! C’est maintenant qu’elle avoue tout !')],
      roupa: X('Ai, que chique! Amanhã todo mundo do prédio vai comentar.', 'Oh, how chic! Tomorrow the whole building will be talking.', '¡Ay, qué elegante! Mañana todo el edificio va a comentar.', 'Che chic! Domani tutto il palazzo ne parlerà.', 'Oh, que c’est chic ! Demain tout l’immeuble va en parler.'),
      surp: X('Eu vi isso e lembrei de você na hora! Toma, é seu.', 'I saw this and thought of you right away! Here, it’s yours.', '¡Vi esto y me acordé de ti enseguida! Toma, es tuyo.', 'L’ho visto e ho pensato subito a te! Tieni, è tuo.', 'J’ai vu ça et j’ai tout de suite pensé à toi ! Tiens, c’est à toi.'),
      comida: [{ n: X('Sopa da enfermeira Rosa', 'Nurse Rosa’s soup', 'La sopa de la enfermera Rosa', 'La zuppa dell’infermiera Rosa', 'La soupe de l’infirmière Rosa'), atr: 'recuperacao' }, { n: X('Suco verde turbinado', 'Supercharged green juice', 'Jugo verde turbo', 'Succo verde potenziato', 'Jus vert boosté'), atr: 'velocidade' }],
      rea: { carinho: [X('Ai, meu coração! Vem cá que eu te dou um abraço.', 'Oh, my heart! Come here, let me hug you.', '¡Ay, mi corazón! Ven que te doy un abrazo.', 'Oh, il mio cuore! Vieni qui che ti abbraccio.', 'Oh, mon cœur ! Viens que je te serre dans mes bras.'), X('Você é a melhor coisa que me aconteceu.', 'You’re the best thing that ever happened to me.', 'Eres lo mejor que me pasó.', 'Sei la cosa più bella che mi sia capitata.', 'Tu es ce qui m’est arrivé de mieux.')],
        neutro: [X('Hum. Só isso?', 'Hmm. That’s it?', 'Mmm. ¿Nada más?', 'Mm. Tutto qui?', 'Hum. C’est tout ?'), X('Você não está prestando atenção, né?', 'You’re not paying attention, are you?', 'No me estás prestando atención, ¿no?', 'Non mi stai ascoltando, vero?', 'Tu ne m’écoutes pas, hein ?')],
        grosso: [X('Nossa, que grosseria. Nem parece você.', 'Wow, how rude. That’s not like you.', 'Vaya, qué grosería. Ni pareces tú.', 'Accidenti, che maleducazione. Non sembri tu.', 'Ouah, quelle grossièreté. Ça ne te ressemble pas.'), X('Tudo bem. Vou ligar para a minha irmã, que me escuta.', 'Fine. I’ll call my sister, she listens to me.', 'Está bien. Voy a llamar a mi hermana, que me escucha.', 'Va bene. Chiamo mia sorella, lei mi ascolta.', 'D’accord. Je vais appeler ma sœur, elle m’écoute, elle.')] },
    },
    joao: {
      pratos: [X('Pastel de carne do bar', 'Beef pastel from the bar', 'Empanada de carne del bar', 'Pastel di carne del bar', 'Pastel à la viande du bar'), X('Espetinho de frango', 'Chicken skewer', 'Brochette de pollo', 'Spiedino di pollo', 'Brochette de poulet'),
        X('Batata frita com queijo', 'Cheese fries', 'Papas fritas con queso', 'Patatine con formaggio', 'Frites au fromage'), X('Bolinho de bacalhau', 'Codfish fritters', 'Buñuelos de bacalao', 'Frittelle di baccalà', 'Beignets de morue'), X('Caldinho de feijão', 'Bean broth', 'Caldito de frijoles', 'Brodino di fagioli', 'Petit bouillon de haricots')],
      comeu: X('E ele ataca o pastel! Que finalização!|E ela ataca o pastel! Que finalização!', 'And there goes the pastel! What a finish!|And there goes the pastel! What a finish!', '¡Y va por la empanada! ¡Qué definición!|¡Y va por la empanada! ¡Qué definición!', 'E attacca il pastel! Che finalizzazione!|E attacca il pastel! Che finalizzazione!', 'Et il attaque le pastel ! Quelle finition !|Et elle attaque le pastel ! Quelle finition !'),
      recusa: [X('Hoje não, ouvinte. O João está fora do ar.', 'Not today, listener. João is off the air.', 'Hoy no, oyente. João está fuera del aire.', 'Oggi no, ascoltatore. João è fuori onda.', 'Pas aujourd’hui, cher auditeur. João n’est plus à l’antenne.'), X('Depois do que você fez? Nem pensar.', 'After what you did? No way.', '¿Después de lo que hiciste? Ni loco.', 'Dopo quello che hai fatto? Neanche per sogno.', 'Après ce que tu as fait ? Pas question.')],
      deita: X('E ele se deita! A torcida vai ao delírio!', 'And he lies down! The crowd goes wild!', '¡Y se acuesta! ¡La hinchada enloquece!', 'E si sdraia! Il pubblico va in delirio!', 'Et il s’allonge ! La foule est en délire !'),
      banho: X('Atenção: o banho mais esperado do campeonato!', 'Attention: the most awaited bath of the season!', 'Atención: ¡el baño más esperado del campeonato!', 'Attenzione: il bagno più atteso del campionato!', 'Attention : le bain le plus attendu de la saison !'),
      tv: [X('Esse narrador não sabe nada. Eu narraria esse lance assim...', 'This commentator knows nothing. I’d call that move like this...', 'Este relator no sabe nada. Yo relataría esa jugada así...', 'Questo telecronista non sa niente. Io l’azione la racconterei così...', 'Ce commentateur n’y connaît rien. Moi, je commenterais l’action comme ça...'), X('Abaixa o volume, que eu narro daqui.', 'Turn the volume down, I’ll call it from here.', 'Baja el volumen, que yo relato desde acá.', 'Abbassa il volume, la racconto io da qui.', 'Baisse le son, je commente d’ici.')],
      roupa: X('Visual de quem vai apresentar o jornal esportivo!', 'Looking like the host of the sports show!', '¡Pinta de conductor del noticiero deportivo!', 'Look da conduttore del telegiornale sportivo!', 'Un look de présentateur du journal des sports !'),
      surp: X('Plantão especial: eu tenho um presente pra você!', 'Special bulletin: I have a gift for you!', 'Boletín especial: ¡tengo un regalo para ti!', 'Edizione speciale: ho un regalo per te!', 'Flash spécial : j’ai un cadeau pour toi !'),
      comida: [{ n: X('Pastel do narrador', 'The commentator’s pastel', 'La empanada del relator', 'Il pastel del telecronista', 'Le pastel du commentateur'), atr: 'passe' }, { n: X('Espetinho de gala do bar', 'The bar’s special skewer', 'La brochette especial del bar', 'Lo spiedino speciale del bar', 'La brochette spéciale du bar'), atr: 'drible' }],
      rea: { carinho: [X('E o coração do João vai à loucura, ouvinte!', 'And João’s heart goes wild, listener!', '¡Y el corazón de João enloquece, oyente!', 'E il cuore di João impazzisce, ascoltatore!', 'Et le cœur de João s’emballe, chers auditeurs !'), X('Gol de placa. Esse você marcou bonito.', 'What a goal. You scored that one beautifully.', 'Golazo. Ese lo metiste lindo.', 'Gol da cineteca. Questo l’hai segnato bene.', 'But d’anthologie. Celui-là, tu l’as bien marqué.')],
        neutro: [X('Um zero a zero sem emoção, ouvinte.', 'A dull nil-nil, listener.', 'Un cero a cero sin emoción, oyente.', 'Uno zero a zero senza emozioni, ascoltatore.', 'Un zéro-zéro sans émotion, chers auditeurs.'), X('Tá. Bola para a frente.', 'Okay. Moving on.', 'Bueno. Pelota para adelante.', 'Va bene. Palla avanti.', 'D’accord. On passe à autre chose.')],
        grosso: [X('Cartão vermelho direto. Que entrada feia.', 'Straight red card. What a nasty tackle.', 'Roja directa. Qué entrada fea.', 'Cartellino rosso diretto. Che brutta entrata.', 'Carton rouge direct. Quel vilain tacle.'), X('Desligando o microfone. Boa noite.', 'Switching off the mic. Good night.', 'Apagando el micrófono. Buenas noches.', 'Spengo il microfono. Buonanotte.', 'Je coupe le micro. Bonne nuit.')] },
    },
    cadu: {
      pratos: [X('Tambaqui assado', 'Roasted tambaqui', 'Tambaquí asado', 'Tambaqui arrosto', 'Tambaqui rôti'), X('Caldeirada de peixe', 'Fish stew', 'Guiso de pescado', 'Zuppa di pesce', 'Bouillabaisse du fleuve'),
        X('Peixe frito com farofa', 'Fried fish with toasted manioc flour', 'Pescado frito con farofa', 'Pesce fritto con farofa', 'Poisson frit et farofa'), X('Moqueca de peixe', 'Fish moqueca', 'Moqueca de pescado', 'Moqueca di pesce', 'Moqueca de poisson'), X('Filé de tilápia grelhado', 'Grilled tilapia fillet', 'Filete de tilapia a la plancha', 'Filetto di tilapia alla griglia', 'Filet de tilapia grillé')],
      comeu: X('Esse eu pesquei no sábado. Anotei o peso: dois quilos e meio.', 'I caught this one on Saturday. I wrote down the weight: two and a half kilos.', 'Este lo pesqué el sábado. Anoté el peso: dos kilos y medio.', 'Questo l’ho pescato sabato. Ho segnato il peso: due chili e mezzo.', 'Celui-là, je l’ai pêché samedi. J’ai noté le poids : deux kilos et demi.'),
      recusa: [X('Eu... prefiro ficar aqui hoje.', 'I... would rather stay here today.', 'Yo... prefiero quedarme aquí hoy.', 'Io... oggi preferisco restare qui.', 'Je... préfère rester ici aujourd’hui.'), X('Desculpa. Ainda estou pensando no que você disse.', 'Sorry. I’m still thinking about what you said.', 'Perdón. Todavía estoy pensando en lo que dijiste.', 'Scusa. Sto ancora pensando a quello che hai detto.', 'Pardon. Je pense encore à ce que tu as dit.')],
      deita: X('Já coloquei o despertador. Duas vezes, para garantir.', 'I already set the alarm. Twice, just in case.', 'Ya puse el despertador. Dos veces, por las dudas.', 'Ho già messo la sveglia. Due volte, per sicurezza.', 'J’ai déjà mis le réveil. Deux fois, pour être sûr.'),
      banho: X('Tá. Mas eu levo a toalha dobrada.', 'Okay. But I’m bringing the towel folded.', 'Bueno. Pero llevo la toalla doblada.', 'Va bene. Ma porto l’asciugamano piegato.', 'D’accord. Mais j’apporte la serviette pliée.'),
      tv: [X('Esse documentário de pesca é o melhor da semana.', 'This fishing documentary is the best of the week.', 'Este documental de pesca es lo mejor de la semana.', 'Questo documentario sulla pesca è il migliore della settimana.', 'Ce documentaire sur la pêche est le meilleur de la semaine.'), X('Fiz uma planilha com os episódios. Quer ver depois?', 'I made a spreadsheet of the episodes. Want to see it later?', 'Hice una planilla con los episodios. ¿Quieres verla después?', 'Ho fatto un foglio con gli episodi. Vuoi vederlo dopo?', 'J’ai fait un tableau des épisodes. Tu veux le voir après ?')],
      roupa: X('Eu... gostei. Acho que combina comigo.', 'I... like it. I think it suits me.', 'Yo... me gustó. Creo que me queda.', 'Io... mi piace. Credo che mi stia bene.', 'Je... j’aime bien. Je crois que ça me va.'),
      surp: X('Eu... comprei uma coisa. Pesquisei bastante antes. Toma.', 'I... bought something. I researched a lot first. Here.', 'Yo... compré algo. Investigué mucho antes. Toma.', 'Io... ho comprato una cosa. Ho fatto molte ricerche prima. Tieni.', 'Je... j’ai acheté un truc. J’ai beaucoup comparé avant. Tiens.'),
      comida: [{ n: X('Tambaqui na brasa do Cadu', 'Cadu’s charcoal tambaqui', 'Tambaquí a la brasa de Cadu', 'Il tambaqui alla brace di Cadu', 'Le tambaqui à la braise de Cadu'), atr: 'velocidade' }, { n: X('Caldo de piranha de domingo', 'Sunday piranha broth', 'Caldo de piraña del domingo', 'Brodo di piranha della domenica', 'Bouillon de piranha du dimanche'), atr: 'resistencia' }],
      rea: { carinho: [X('Eu... não sei o que dizer. Obrigado.', 'I... don’t know what to say. Thanks.', 'Yo... no sé qué decir. Gracias.', 'Io... non so cosa dire. Grazie.', 'Je... ne sais pas quoi dire. Merci.'), X('Vou anotar isso para nunca esquecer.', 'I’m writing that down so I never forget it.', 'Voy a anotarlo para no olvidarlo nunca.', 'Me lo segno per non dimenticarlo mai.', 'Je vais le noter pour ne jamais l’oublier.')],
        neutro: [X('Ah. Tá certo.', 'Oh. Right.', 'Ah. Está bien.', 'Ah. Giusto.', 'Ah. D’accord.'), X('Hum. Era só isso que eu queria contar.', 'Hmm. That was all I wanted to say.', 'Mmm. Era solo eso lo que quería contar.', 'Mm. Era solo questo che volevo dire.', 'Hum. C’était tout ce que je voulais dire.')],
        grosso: [X('Desculpa por incomodar.', 'Sorry for bothering you.', 'Perdón por molestar.', 'Scusa il disturbo.', 'Désolé de te déranger.'), X('Tá. Eu vou lá para o quarto.', 'Okay. I’ll go to the bedroom.', 'Bueno. Me voy al cuarto.', 'Va bene. Vado in camera.', 'D’accord. Je vais dans la chambre.')] },
    },
    violeta: {
      pratos: [X('Macarrão com molho preto de alho', 'Pasta with black garlic sauce', 'Pasta con salsa de ajo negro', 'Pasta con salsa all’aglio nero', 'Pâtes à l’ail noir'), X('Bolo de cenoura da Dona Clarice', 'Dona Clarice’s carrot cake', 'Pastel de zanahoria de Doña Clarice', 'Torta di carote della signora Clarice', 'Gâteau à la carotte de Dona Clarice'), X('Feijão preto com couve', 'Black beans with collard greens', 'Frijoles negros con col', 'Fagioli neri con cavolo', 'Haricots noirs au chou'), X('Torrada com geleia de uva', 'Toast with grape jelly', 'Tostadas con mermelada de uva', 'Pane tostato con confettura d’uva', 'Tartines à la gelée de raisin'), X('Sopa de abóbora em cumbuca de caveira', 'Pumpkin soup in a skull bowl', 'Sopa de calabaza en cuenco de calavera', 'Zuppa di zucca in ciotola a teschio', 'Soupe de potiron dans un bol tête de mort')],
      comeu: X('A minha mãe mandou a receita com correção em vermelho. Segui tudo, até a vírgula.', 'My mom sent the recipe with corrections in red. I followed it to the comma.', 'Mi mamá mandó la receta con correcciones en rojo. Seguí hasta las comas.', 'Mia madre ha mandato la ricetta corretta in rosso. L’ho seguita fino alla virgola.', 'Ma mère a envoyé la recette corrigée en rouge. J’ai tout suivi, même les virgules.'),
      recusa: [X('Hoje eu estou de preto por dentro também. Depois.', 'Today I’m wearing black on the inside too. Later.', 'Hoy estoy de negro por dentro también. Después.', 'Oggi sono in nero anche dentro. Dopo.', 'Aujourd’hui, je suis en noir à l’intérieur aussi. Plus tard.'), X('Ainda não. Eu perdoo devagar, mas perdoo inteiro.', 'Not yet. I forgive slowly, but completely.', 'Todavía no. Perdono lento, pero entero.', 'Non ancora. Perdono piano, ma per intero.', 'Pas encore. Je pardonne lentement, mais en entier.')],
      deita: X('Chega para lá, que morcego dorme de cabeça para baixo, mas eu não.', 'Move over. Bats sleep upside down, I don’t.', 'Hazte a un lado: los murciélagos duermen cabeza abajo, yo no.', 'Fatti più in là: i pipistrelli dormono a testa in giù, io no.', 'Pousse-toi : les chauves-souris dorment la tête en bas, pas moi.'),
      banho: X('Só se eu puder cantar a única música que eu sei.', 'Only if I get to sing the one song I know.', 'Solo si puedo cantar la única canción que sé.', 'Solo se posso cantare l’unica canzone che so.', 'Seulement si je peux chanter la seule chanson que je connais.'),
      tv: [X('Torce para o monstro comigo. Ele não tem ninguém.', 'Root for the monster with me. He’s got nobody.', 'Alienta al monstruo conmigo. No tiene a nadie.', 'Tifa per il mostro con me. Non ha nessuno.', 'Soutiens le monstre avec moi. Il n’a personne.'), X('Se eu me assustar, finge que foi você.|Se eu me assustar, finge que foi você.', 'If I get scared, pretend it was you.|If I get scared, pretend it was you.', 'Si me asusto, finge que fuiste tú.|Si me asusto, finge que fuiste tú.', 'Se mi spavento, fai finta che sia stato tu.|Se mi spavento, fai finta che sia stata tu.', 'Si je sursaute, fais comme si c’était toi.|Si je sursaute, fais comme si c’était toi.')],
      roupa: X('Tem cor! Você quer me matar? ...Tá, ficou lindo. Não conta para ninguém.', 'It has color! Are you trying to kill me? ...Okay, it’s lovely. Tell no one.', '¡Tiene color! ¿Me quieres matar? ...Bueno, quedó lindo. No lo cuentes.', 'Ha un colore! Vuoi uccidermi? ...Va bene, è bello. Non dirlo a nessuno.', 'Il y a de la couleur ! Tu veux ma mort ? ...Bon, c’est beau. Ne le dis à personne.'),
      surp: X('Fecha o olho e abre a mão. Não é aranha. Dessa vez.', 'Close your eyes and open your hand. It’s not a spider. This time.', 'Cierra los ojos y abre la mano. No es una araña. Esta vez.', 'Chiudi gli occhi e apri la mano. Non è un ragno. Stavolta.', 'Ferme les yeux et ouvre la main. Ce n’est pas une araignée. Cette fois.'),
      comida: [{ n: X('Bolo de cobertura preta da Violeta', 'Violet’s black-frosted cake', 'Pastel de cobertura negra de Violeta', 'Torta con glassa nera di Viola', 'Gâteau au glaçage noir de Violette'), atr: 'drible' }, { n: X('Sopa de abóbora da meia-noite', 'Midnight pumpkin soup', 'Sopa de calabaza de medianoche', 'Zuppa di zucca di mezzanotte', 'Soupe de potiron de minuit'), atr: 'recuperacao' }],
      rea: { carinho: [X('Para, que eu borro o delineador. ...Continua, vai.', 'Stop, my eyeliner will run. ...Okay, go on.', 'Para, que se me corre el delineador. ...Bueno, sigue.', 'Smettila, mi cola l’eyeliner. ...Va bene, continua.', 'Arrête, mon eye-liner va couler. ...Bon, continue.'), X('Isso eu vou desenhar. Com data e hora.', 'I’m going to draw that. With date and time.', 'Esto lo voy a dibujar. Con fecha y hora.', 'Questo lo disegno. Con data e ora.', 'Ça, je vais le dessiner. Avec la date et l’heure.')],
        neutro: [X('Resposta morna. Eu aceito, mas anoto.', 'Lukewarm answer. I’ll take it, but I’m noting it.', 'Respuesta tibia. La acepto, pero la anoto.', 'Risposta tiepida. L’accetto, ma me la segno.', 'Réponse tiède. J’accepte, mais je note.'), X('Tá. O Osvaldo teria dito algo melhor.', 'Okay. Osvaldo would’ve said something better.', 'Bueno. Osvaldo habría dicho algo mejor.', 'Va bene. Osvaldo avrebbe detto di meglio.', 'D’accord. Osvaldo aurait trouvé mieux.')],
        grosso: [X('Essa doeu mais que agulha, e olha que eu entendo do assunto.', 'That hurt more than a needle, and I’d know.', 'Eso dolió más que la aguja, y yo sé del tema.', 'Questa fa più male dell’ago, e me ne intendo.', 'Ça fait plus mal que l’aiguille, et je m’y connais.'), X('Vou para o outro cômodo ficar séria. Vai ser estranho para todo mundo.', 'I’m going to the other room to be serious. It’ll be weird for everyone.', 'Me voy al otro cuarto a estar seria. Va a ser raro para todos.', 'Vado di là a fare la seria. Sarà strano per tutti.', 'Je vais dans l’autre pièce être sérieuse. Ce sera bizarre pour tout le monde.')] },
    },
    indigo: {
      pratos: [X('Risoto de limão-siciliano', 'Lemon risotto', 'Risotto de limón', 'Risotto al limone', 'Risotto au citron'), X('Quiche de alho-poró', 'Leek quiche', 'Quiche de puerro', 'Quiche ai porri', 'Quiche aux poireaux'), X('Peixe em papelote', 'Fish en papillote', 'Pescado en papillote', 'Pesce al cartoccio', 'Poisson en papillote'), X('Creme de mandioquinha', 'Creamed root vegetable soup', 'Crema de arracacha', 'Crema di radici', 'Velouté de panais'), X('Pera assada com canela', 'Baked pear with cinnamon', 'Pera asada con canela', 'Pera al forno con cannella', 'Poire rôtie à la cannelle')],
      comeu: X('Cozinhar é modelagem com fogo. Hoje o molde deu certo.', 'Cooking is pattern-making with fire. Today the pattern worked.', 'Cocinar es hacer moldes con fuego. Hoy el molde salió bien.', 'Cucinare è fare cartamodelli col fuoco. Oggi è venuto bene.', 'Cuisiner, c’est du patronage avec du feu. Aujourd’hui, le patron était bon.'),
      recusa: [X('Hoje não. Estou com um ponto solto e preciso descobrir onde.', 'Not today. I have a loose stitch and need to find where.', 'Hoy no. Tengo un punto suelto y debo descubrir dónde.', 'Oggi no. Ho un punto allentato e devo capire dove.', 'Pas aujourd’hui. J’ai un point défait et je dois trouver où.'), X('Prefiro a poltrona. Não é castigo, é distância.', 'I’d rather have the armchair. It’s not punishment, it’s distance.', 'Prefiero el sillón. No es castigo, es distancia.', 'Preferisco la poltrona. Non è una punizione, è distanza.', 'Je préfère le fauteuil. Ce n’est pas une punition, c’est une distance.')],
      deita: X('O lençol é de algodão egípcio. Eu avisei que ia ser difícil levantar.', 'The sheets are Egyptian cotton. I warned you getting up would be hard.', 'La sábana es de algodón egipcio. Avisé que sería difícil levantarse.', 'Le lenzuola sono di cotone egiziano. Avevo avvisato che alzarsi sarebbe stato difficile.', 'Les draps sont en coton égyptien. J’avais prévenu : dur de se lever.'),
      banho: X('Um momento. Vou dobrar a camisa primeiro. Não olhe assim.', 'One moment. I’ll fold the shirt first. Don’t look at me like that.', 'Un momento. Primero doblo la camisa. No me mires así.', 'Un momento. Prima piego la camicia. Non guardarmi così.', 'Un instant. Je plie d’abord la chemise. Ne me regarde pas comme ça.'),
      tv: [X('Esse figurino é dos anos trinta. O filme se passa nos cinquenta. Eu sofro em silêncio.', 'That costume is from the thirties. The film’s set in the fifties. I suffer in silence.', 'Ese vestuario es de los treinta. La película es de los cincuenta. Sufro en silencio.', 'Quel costume è degli anni Trenta. Il film è ambientato nei Cinquanta. Soffro in silenzio.', 'Ce costume date des années trente. Le film se passe dans les années cinquante. Je souffre en silence.'), X('Encosta aqui. Esse ombro foi feito sob medida.', 'Lean here. This shoulder was made to measure.', 'Apóyate aquí. Este hombro está hecho a medida.', 'Appoggiati qui. Questa spalla è fatta su misura.', 'Appuie-toi là. Cette épaule est faite sur mesure.')],
      roupa: X('Você escolheu isso para mim? O caimento... Você andou prestando atenção.|Você escolheu isso para mim? O caimento... Você andou prestando atenção.', 'You chose this for me? The drape... You’ve been paying attention.|You chose this for me? The drape... You’ve been paying attention.', '¿Elegiste esto para mí? La caída... Estuviste prestando atención.|¿Elegiste esto para mí? La caída... Estuviste prestando atención.', 'L’hai scelto per me? La vestibilità... Sei stato attento.|L’hai scelto per me? La vestibilità... Sei stata attenta.', 'Tu as choisi ça pour moi ? Le tombé... Tu as été attentif.|Tu as choisi ça pour moi ? Le tombé... Tu as été attentive.'),
      surp: X('Fiz uma peça só. Para uma pessoa só. Vire de costas, eu ajudo com a manga.', 'I made just one piece. For just one person. Turn around, I’ll help with the sleeve.', 'Hice una sola pieza. Para una sola persona. Date vuelta, te ayudo con la manga.', 'Ho fatto un solo capo. Per una sola persona. Girati, ti aiuto con la manica.', 'J’ai fait une seule pièce. Pour une seule personne. Tourne-toi, je t’aide pour la manche.'),
      comida: [{ n: X('Risoto da véspera do Índigo', 'Indigo’s match-eve risotto', 'Risotto de víspera de Índigo', 'Risotto della vigilia di Indaco', 'Risotto de veille de match d’Indigo'), atr: 'passe' }, { n: X('Creme de mandioquinha de domingo', 'Sunday root vegetable soup', 'Crema de arracacha de domingo', 'Crema di radici della domenica', 'Velouté de panais du dimanche'), atr: 'resistencia' }],
      rea: { carinho: [X('Que frase bem cortada. Vou guardar no bolso de dentro.', 'What a well-cut phrase. I’ll keep it in my inside pocket.', 'Qué frase tan bien cortada. La guardo en el bolsillo interior.', 'Che frase ben tagliata. La tengo nella tasca interna.', 'Quelle phrase bien coupée. Je la garde dans ma poche intérieure.'), X('...Dois centímetros mais alto. Você fez isso comigo.', '...Two centimeters taller. You did that to me.', '...Dos centímetros más alto. Me lo hiciste tú.', '...Due centimetri più alto. Merito tuo.', '...Deux centimètres de plus. C’est toi qui m’as fait ça.')],
        neutro: [X('Entendo. Um tom neutro também tem a sua função.', 'I see. A neutral tone has its purpose too.', 'Entiendo. Un tono neutro también tiene su función.', 'Capisco. Anche un tono neutro ha la sua funzione.', 'Je vois. Un ton neutre a aussi sa fonction.'), X('Muito bem. Volto ao meu livro.', 'Very well. Back to my book.', 'Muy bien. Vuelvo a mi libro.', 'Molto bene. Torno al mio libro.', 'Très bien. Je retourne à mon livre.')],
        grosso: [X('Isso rasgou. E não foi na costura.', 'That tore. And not along the seam.', 'Eso se rasgó. Y no fue en la costura.', 'Questo ha strappato. E non sulla cucitura.', 'Ça a déchiré. Et pas sur la couture.'), X('Vou passar uma camisa. Dez, talvez.', 'I’m going to iron a shirt. Ten, perhaps.', 'Voy a planchar una camisa. Diez, quizá.', 'Vado a stirare una camicia. Dieci, forse.', 'Je vais repasser une chemise. Dix, peut-être.')] },
    },
    breno: {
      pratos: [X('Costela de seis horas', 'Six-hour ribs', 'Costilla de seis horas', 'Costine di sei ore', 'Côtes de six heures'), X('Frango com batata-doce, agora com tempero', 'Chicken and sweet potato, now with seasoning', 'Pollo con batata, ahora con condimento', 'Pollo e patate dolci, ora con le spezie', 'Poulet et patate douce, avec des épices cette fois'), X('Hambúrguer na brasa', 'Grilled burger', 'Hamburguesa a la brasa', 'Hamburger alla brace', 'Burger au barbecue'), X('Omelete de seis ovos', 'Six-egg omelet', 'Omelette de seis huevos', 'Frittata di sei uova', 'Omelette de six œufs'), X('Panqueca de banana com aveia', 'Banana oat pancakes', 'Panqueques de banana y avena', 'Pancake di banana e avena', 'Pancakes banane et avoine')],
      comeu: X('Descobri o sal. E o alho. Onde é que eu estava nos últimos trinta anos?', 'I discovered salt. And garlic. Where was I for the last thirty years?', 'Descubrí la sal. Y el ajo. ¿Dónde estuve los últimos treinta años?', 'Ho scoperto il sale. E l’aglio. Dov’ero negli ultimi trent’anni?', 'J’ai découvert le sel. Et l’ail. J’étais où ces trente dernières années ?'),
      recusa: [X('Hoje eu prefiro ficar quieto. Não é pose. É que doeu mesmo.', 'I’d rather be quiet today. It’s not an act. It really hurt.', 'Hoy prefiero estar callado. No es pose. Es que dolió.', 'Oggi preferisco stare zitto. Non è una posa. Mi ha fatto male davvero.', 'Aujourd’hui je préfère me taire. Ce n’est pas une pose. Ça m’a vraiment fait mal.'), X('Me dá um tempo. Eu volto. Eu sempre avisava que não volto, mas eu volto.', 'Give me a while. I’ll come back. I used to say I never do, but I do.', 'Dame un rato. Vuelvo. Antes decía que no vuelvo, pero vuelvo.', 'Dammi un po’ di tempo. Torno. Prima dicevo che non torno, ma torno.', 'Laisse-moi un moment. Je reviens. Avant je disais que non, mais je reviens.')],
      deita: X('Quer o lado da parede? Pode ficar. Eu guardo a porta. Instinto de cowboy.', 'Want the wall side? Take it. I’ll guard the door. Cowboy instinct.', '¿Quieres el lado de la pared? Tuyo. Yo cuido la puerta. Instinto de cowboy.', 'Vuoi il lato del muro? Prendilo. Io guardo la porta. Istinto da cowboy.', 'Tu veux le côté du mur ? Prends-le. Je garde la porte. Instinct de cow-boy.'),
      banho: X('Banho gelado faz bem para a recuperação. ...Tá, quente. Quente é melhor. Eu menti a vida toda.', 'Cold showers are good for recovery. ...Fine, hot. Hot’s better. I lied my whole life.', 'La ducha fría ayuda a recuperar. ...Bueno, caliente. Mejor. Mentí toda la vida.', 'La doccia fredda aiuta il recupero. ...Ok, calda. Meglio. Ho mentito tutta la vita.', 'La douche froide, c’est bon pour la récup. ...Bon, chaude. C’est mieux. J’ai menti toute ma vie.'),
      tv: [X('"Poeira e Honra 2". Agora ele volta para casa no fim. Eu chorei no cinema. Duas vezes.', '“Dust and Honor 2.” This time he comes home in the end. I cried in the theater. Twice.', '"Polvo y Honor 2". Ahora vuelve a casa al final. Lloré en el cine. Dos veces.', '“Polvere e Onore 2”. Stavolta alla fine torna a casa. Ho pianto al cinema. Due volte.', '« Poussière et Honneur 2 ». Cette fois il rentre à la fin. J’ai pleuré au ciné. Deux fois.'), X('Põe o que você quiser. Até aquela da novela. Eu quero saber se a Marília descobre.', 'Put on whatever you like. Even the soap. I want to know if Marília finds out.', 'Pon lo que quieras. Hasta la novela. Quiero saber si Marília se entera.', 'Metti quello che vuoi. Anche la soap. Voglio sapere se Marília lo scopre.', 'Mets ce que tu veux. Même la série. Je veux savoir si Marília découvre tout.')],
      roupa: X('Ficou bom? Marca o ombro? ...Não importa, você que me deu. Ficou bom.', 'Does it look good? Does it show my shoulders? ...Never mind, it’s from you. It looks good.', '¿Quedó bien? ¿Marca el hombro? ...No importa, me lo diste tú. Quedó bien.', 'Sta bene? Si vedono le spalle? ...Non importa, me l’hai dato tu. Sta bene.', 'Ça va ? Ça marque les épaules ? ...Peu importe, c’est toi qui me l’as offert. C’est parfait.'),
      surp: X('Comprei uma coisa. Sem pesquisar custo-benefício. Vi e pensei em você. Só isso.', 'I bought something. No cost-benefit research. I saw it and thought of you. That’s all.', 'Compré algo. Sin mirar costo-beneficio. Lo vi y pensé en ti. Solo eso.', 'Ho comprato una cosa. Senza guardare costi e benefici. L’ho vista e ho pensato a te. Tutto qui.', 'J’ai acheté un truc. Sans comparer les prix. Je l’ai vu et j’ai pensé à toi. C’est tout.'),
      comida: [{ n: X('Vitamina de véspera do Breno', 'Breno’s match-eve shake', 'Batido de víspera de Breno', 'Frullato della vigilia di Breno', 'Shake de veille de match de Breno'), atr: 'forca' }, { n: X('Costela de domingo do Breno', 'Breno’s Sunday ribs', 'Costilla de domingo de Breno', 'Costine della domenica di Breno', 'Côtes du dimanche de Breno'), atr: 'recuperacao' }],
      rea: { carinho: [X('Ei... pera. Deixa eu guardar essa. Aqui dentro, que não tem senha.', 'Hey... wait. Let me save that one. In here, no password.', 'Ey... espera. Déjame guardar esa. Aquí adentro, sin contraseña.', 'Ehi... aspetta. Questa la salvo. Qui dentro, senza password.', 'Hé... attends. Je garde ça. Là-dedans, sans mot de passe.'), X('Eu tinha uma frase de efeito para isso. Esqueci. Obrigado.', 'I had a one-liner for this. I forgot it. Thank you.', 'Tenía una frase para esto. Se me olvidó. Gracias.', 'Avevo una frase a effetto. L’ho dimenticata. Grazie.', 'J’avais une phrase choc pour ça. Oubliée. Merci.')],
        neutro: [X('Beleza. Mercado de lado. Acontece.', 'Okay. Flat market. It happens.', 'Bueno. Mercado lateral. Pasa.', 'Va bene. Mercato laterale. Succede.', 'D’accord. Marché plat. Ça arrive.'), X('Tranquilo. Depois a gente fala melhor.', 'No worries. We’ll talk later.', 'Tranquila. Después hablamos mejor.', 'Tranquilla. Poi ne parliamo meglio.', 'Tranquille. On en reparlera.')],
        grosso: [X('Eita. Essa entrou sem defesa.', 'Ouch. That one got past my guard.', 'Uf. Esa entró sin defensa.', 'Accidenti. Questa è entrata senza difesa.', 'Aïe. Celle-là est passée sous ma garde.'), X('Eu vou lavar a Morena. Às dez da noite, sim.', 'I’m going to wash Morena. At ten at night, yes.', 'Voy a lavar a Morena. A las diez de la noche, sí.', 'Vado a lavare Morena. Alle dieci di sera, sì.', 'Je vais laver Morena. À dix heures du soir, oui.')] },
    },
  };
  // ---- (a imprensa da festa: 20% de chance no dia seguinte) as perguntas, as 4 respostas e a reação a cada uma (imprensa.js: rea)
  const SITS = [
    { id: 'casa_festa1', quando: 'casa_festa', direto: true, q: X('Os vizinhos reclamaram do barulho de uma festa na sua casa ontem. Foi uma farra e tanto?', 'Your neighbours complained about the noise from a party at your place last night. Quite the bash?', 'Los vecinos se quejaron del ruido de una fiesta en tu casa anoche. ¿Fue una juerga tremenda?', 'I vicini si sono lamentati del rumore di una festa a casa tua ieri sera. Una bella baldoria?', 'Les voisins se sont plaints du bruit d’une fête chez toi hier soir. Une sacrée fiesta ?'),
      r: [X('Foi um encontro com os amigos. Se incomodamos alguém, peço desculpas aos vizinhos.', 'It was a get-together with friends. If we bothered anyone, I apologize to the neighbours.', 'Fue un encuentro con amigos. Si molestamos a alguien, pido disculpas a los vecinos.', 'Era una serata con gli amici. Se abbiamo disturbato qualcuno, chiedo scusa ai vicini.', 'C’était une soirée entre amis. Si on a dérangé quelqu’un, je m’excuse auprès des voisins.'),
        X('Foi só uma festa entre amigos. Acabou e todo mundo foi para casa.', 'Just a party with friends. It ended and everyone went home.', 'Fue solo una fiesta entre amigos. Terminó y todos se fueron a casa.', 'Solo una festa tra amici. È finita e tutti sono tornati a casa.', 'Juste une fête entre amis. Elle s’est terminée et tout le monde est rentré.'),
        X('Na minha casa eu faço o que eu quiser. Vizinho que se acostume.', 'In my house I do what I want. The neighbours can get used to it.', 'En mi casa hago lo que quiero. Que los vecinos se acostumbren.', 'A casa mia faccio quello che voglio. I vicini si abituino.', 'Chez moi, je fais ce que je veux. Les voisins n’ont qu’à s’habituer.'),
        X('Farra? Vocês não viram nada ainda. A próxima vai ser maior.', 'A bash? You haven’t seen anything yet. The next one will be bigger.', '¿Juerga? Todavía no vieron nada. La próxima va a ser más grande.', 'Baldoria? Non avete ancora visto niente. La prossima sarà più grande.', 'Une fiesta ? Vous n’avez encore rien vu. La prochaine sera plus grosse.')],
      rea: [X('Pedido de desculpas anotado. Os vizinhos devem gostar de ouvir isso.', 'Apology noted. The neighbours will be glad to hear it.', 'Disculpa anotada. A los vecinos les va a gustar escucharlo.', 'Scuse annotate. Ai vicini farà piacere sentirlo.', 'Excuses notées. Les voisins seront contents de l’entendre.'),
        X('Uma festa normal, então. Vamos ver se para por aí.', 'A normal party, then. Let’s see if it stays that way.', 'Una fiesta normal, entonces. Veremos si queda ahí.', 'Una festa normale, allora. Vediamo se finisce lì.', 'Une fête normale, donc. On verra si ça s’arrête là.'),
        X('Essa resposta não vai acalmar o condomínio.', 'That answer won’t calm the building down.', 'Esa respuesta no va a calmar al edificio.', 'Questa risposta non calmerà il condominio.', 'Cette réponse ne va pas calmer l’immeuble.'),
        X('Uma promessa de festa maior. O clube vai adorar ler isso.', 'A promise of a bigger party. The club will love reading that.', 'La promesa de una fiesta más grande. Al club le va a encantar leerlo.', 'La promessa di una festa più grande. Il club adorerà leggerlo.', 'La promesse d’une fête plus grosse. Le club va adorer lire ça.')] },
    { id: 'casa_festa2', quando: 'casa_festa', direto: true, q: X('Festa em casa na véspera de jogo. O torcedor pode ficar tranquilo com a sua preparação?', 'A house party the night before a match. Can the fans relax about your preparation?', 'Fiesta en casa la víspera del partido. ¿El hincha puede quedarse tranquilo con tu preparación?', 'Festa in casa alla vigilia della partita. I tifosi possono stare tranquilli sulla tua preparazione?', 'Une fête à la maison la veille d’un match. Les supporters peuvent-ils être tranquilles sur ta préparation ?'),
      r: [X('A cobrança é justa. Vou mostrar em campo que estou preparado.|A cobrança é justa. Vou mostrar em campo que estou preparada.', 'The criticism is fair. I’ll show on the pitch that I’m ready.|The criticism is fair. I’ll show on the pitch that I’m ready.', 'La crítica es justa. Voy a demostrar en la cancha que estoy preparado.|La crítica es justa. Voy a demostrar en la cancha que estoy preparada.', 'La critica è giusta. Dimostrerò in campo che sono pronto.|La critica è giusta. Dimostrerò in campo che sono pronta.', 'La critique est juste. Je montrerai sur le terrain que je suis prêt.|La critique est juste. Je montrerai sur le terrain que je suis prête.'),
        X('Foi tranquilo, acabou cedo. Dormi bem e estou focado no jogo.|Foi tranquilo, acabou cedo. Dormi bem e estou focada no jogo.', 'It was calm, it ended early. I slept well and I’m focused on the match.|It was calm, it ended early. I slept well and I’m focused on the match.', 'Fue tranquilo, terminó temprano. Dormí bien y estoy concentrado en el partido.|Fue tranquilo, terminó temprano. Dormí bien y estoy concentrada en el partido.', 'È stata tranquilla, è finita presto. Ho dormito bene e sono concentrato sulla partita.|È stata tranquilla, è finita presto. Ho dormito bene e sono concentrata sulla partita.', 'C’était calme, ça s’est fini tôt. J’ai bien dormi et je suis concentré sur le match.|C’était calme, ça s’est fini tôt. J’ai bien dormi et je suis concentrée sur le match.'),
        X('A minha preparação é problema meu. Quem joga sou eu.|A minha preparação é problema meu. Quem joga sou eu.', 'My preparation is my business. I’m the one who plays.|My preparation is my business. I’m the one who plays.', 'Mi preparación es problema mío. El que juega soy yo.|Mi preparación es problema mío. La que juega soy yo.', 'La mia preparazione è affar mio. Sono io che gioco.|La mia preparazione è affar mio. Sono io che gioco.', 'Ma préparation, c’est mon affaire. C’est moi qui joue.|Ma préparation, c’est mon affaire. C’est moi qui joue.'),
        X('Eu jogo melhor de ressaca do que muita gente descansada.', 'I play better hungover than plenty of people well rested.', 'Juego mejor con resaca que mucha gente descansada.', 'Gioco meglio con i postumi che tanta gente riposata.', 'Je joue mieux avec la gueule de bois que beaucoup de gens reposés.')],
      rea: [X('Então o recado vai ser dado em campo. Vamos cobrar.', 'So the answer will come on the pitch. We’ll hold you to it.', 'Entonces la respuesta será en la cancha. Vamos a exigir.', 'Allora la risposta arriverà in campo. Ti terremo d’occhio.', 'Alors la réponse viendra sur le terrain. On va surveiller.'),
        X('Se o rendimento for bom, ninguém lembra da festa.', 'If you perform well, nobody will remember the party.', 'Si el rendimiento es bueno, nadie se acuerda de la fiesta.', 'Se il rendimento è buono, nessuno ricorderà la festa.', 'Si tu performes, personne ne se souviendra de la fête.'),
        X('O torcedor que paga o ingresso talvez discorde.', 'The fan who pays for the ticket might disagree.', 'El hincha que paga la entrada quizás no esté de acuerdo.', 'Il tifoso che paga il biglietto forse non è d’accordo.', 'Le supporter qui paie son billet n’est peut-être pas d’accord.'),
        X('De ressaca? Essa frase vai parar na mesa do técnico.', 'Hungover? That line is going straight to the coach’s desk.', '¿Con resaca? Esa frase va a llegar a la mesa del técnico.', 'Con i postumi? Questa frase finirà sulla scrivania del mister.', 'Avec la gueule de bois ? Cette phrase va finir sur le bureau du coach.')] },
    { id: 'casa_festa3', quando: 'casa_festa', direto: true, q: X('Fotos da festa na sua casa estão circulando nas redes. Isso não atrapalha a sua imagem de atleta?', 'Photos of the party at your place are all over social media. Doesn’t that hurt your image as an athlete?', 'Las fotos de la fiesta en tu casa circulan por las redes. ¿Eso no perjudica tu imagen de atleta?', 'Le foto della festa a casa tua girano sui social. Non danneggia la tua immagine da atleta?', 'Les photos de la fête chez toi circulent sur les réseaux. Ça ne nuit pas à ton image d’athlète ?'),
      r: [X('Atleta também tem amigos. Mas vou tomar mais cuidado com o que aparece.|Atleta também tem amigos. Mas vou tomar mais cuidado com o que aparece.', 'Athletes have friends too. But I’ll be more careful about what gets out.|Athletes have friends too. But I’ll be more careful about what gets out.', 'Los atletas también tienen amigos. Pero voy a cuidar más lo que se ve.|Los atletas también tienen amigos. Pero voy a cuidar más lo que se ve.', 'Anche gli atleti hanno amici. Ma starò più attento a cosa si vede.|Anche gli atleti hanno amici. Ma starò più attenta a cosa si vede.', 'Les athlètes ont aussi des amis. Mais je ferai plus attention à ce qui circule.|Les athlètes ont aussi des amis. Mais je ferai plus attention à ce qui circule.'),
        X('Foi uma noite com os amigos. Não tem nada demais nas fotos.', 'It was a night with friends. There’s nothing in those photos.', 'Fue una noche con amigos. No hay nada raro en las fotos.', 'È stata una serata con gli amici. Nelle foto non c’è niente di strano.', 'C’était une soirée entre amis. Il n’y a rien de grave sur ces photos.'),
        X('Quem posta foto da casa dos outros é que tem que se explicar.', 'Whoever posts photos of someone else’s home should be the one explaining.', 'El que publica fotos de la casa ajena es el que tiene que explicarse.', 'Chi pubblica le foto della casa degli altri deve spiegarsi lui.', 'C’est celui qui publie des photos de chez les autres qui doit s’expliquer.'),
        X('Imagem? A minha imagem está ótima. Podem postar mais.', 'Image? My image is great. Post more.', '¿Imagen? Mi imagen está buenísima. Pueden publicar más.', 'Immagine? La mia immagine è ottima. Pubblicatene altre.', 'Mon image ? Elle est excellente. Vous pouvez en publier d’autres.')],
      rea: [X('Uma resposta madura. Os patrocinadores agradecem.', 'A mature answer. The sponsors will appreciate it.', 'Una respuesta madura. Los patrocinadores lo agradecen.', 'Una risposta matura. Gli sponsor ringraziano.', 'Une réponse mature. Les sponsors apprécieront.'),
        X('Se não tem nada demais, a história morre amanhã.', 'If there’s nothing to it, the story dies tomorrow.', 'Si no hay nada raro, la historia muere mañana.', 'Se non c’è niente, la storia muore domani.', 'S’il n’y a rien, l’histoire meurt demain.'),
        X('Culpar quem postou não apaga as fotos.', 'Blaming whoever posted them won’t delete the photos.', 'Culpar a quien las publicó no borra las fotos.', 'Dare la colpa a chi le ha pubblicate non cancella le foto.', 'Accuser celui qui les a publiées n’efface pas les photos.'),
        X('A diretoria certamente vai ter algo a dizer sobre isso.', 'The board will certainly have something to say about that.', 'La directiva seguramente va a tener algo que decir.', 'La dirigenza avrà sicuramente qualcosa da dire.', 'La direction aura sûrement quelque chose à dire là-dessus.')] },
  ];

  // ================================================================================================= o motor
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const CAP_FESTA = [3, 5, 7, 10];                                       // quantos convidados cabem: a quitinete, o apartamento, a casa com quintal, a mini-mansão
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const braco = (b, z, x, c) => { if (!b) return; b.rotation.z = z; b.rotation.x = x; if (typeof usarCotovelo === 'function') usarCotovelo(b, 0, c || 0); };
  const agora = () => performance.now() / 1000;
  // as poses das cenas (A._fs: a fase de cada um, para ninguém dançar igual)
  const POSE = {
    danca: (A, m) => { const k = agora() * 4 + (A._fs || 0); braco(m.bracoE, 2.1 + Math.sin(k) * 0.6, -0.25, 0.6); braco(m.bracoD, 2.1 + Math.sin(k + Math.PI) * 0.6, 0.25, 0.6); if (m.corpo) m.corpo.rotation.z = Math.sin(k * 0.5) * 0.08; },
    brinde: (A, m) => { braco(m.bracoD, 2.5, 0.15, 0.4); braco(m.bracoE, 0.25, -0.1, 0.3); },
    mic: (A, m) => { const k = agora() * 2 + (A._fs || 0); braco(m.bracoD, 1.55, 0.45, 1.9); braco(m.bracoE, 0.9 + Math.sin(k) * 0.45, -0.4, 0.5); },
    palma: (A, m) => { const k = Math.sin(agora() * 7 + (A._fs || 0)) * 0.12; braco(m.bracoE, 1.1, -0.6 - k, 1.2); braco(m.bracoD, 1.1, 0.6 + k, 1.2); },
    conversa: (A, m) => { const k = agora() * 1.6 + (A._fs || 0); braco(m.bracoD, 0.7 + Math.max(0, Math.sin(k)) * 0.6, 0.2, 0.9); braco(m.bracoE, 0.15, -0.1, 0.2); },
    nada: (A, m) => { braco(m.bracoE, 0.12, -0.05, 0.2); braco(m.bracoD, 0.12, 0.05, 0.2); },
    abraco: (A, m) => { const ax = 0.4 + Math.sin(agora() * 1.4 + (A._fs || 0)) * 0.03; m.bracoE.rotation.set(ax, 0, 1.3); m.bracoD.rotation.set(-ax, 0, 1.3); if (typeof usarCotovelo === 'function') { usarCotovelo(m.bracoE, -1.4, 0); usarCotovelo(m.bracoD, 1.4, 0); } },   // (8.0.53) o banho a dois no chuveiro: abraçados (os antebraços dobram para dentro, como no cenasMetro)
    nado: (A, m) => { const k = agora() * 3 + (A._fs || 0); braco(m.bracoE, 1.6 + Math.sin(k) * 1.3, -0.3, 0.2); braco(m.bracoD, 1.6 + Math.sin(k + Math.PI) * 1.3, 0.3, 0.2); },
    come: (A, m) => { const k = agora() * 2.5; braco(m.bracoD, 1.2 + Math.max(0, Math.sin(k)) * 0.9, 0.3, 1.6); braco(m.bracoE, 0.6, -0.3, 0.8); },
    shh: (A, m) => { braco(m.bracoD, 1.45, 0.4, 2.1); braco(m.bracoE, 0.15, -0.1, 0.2); },
    churras: (A, m) => { const k = agora() * 3; braco(m.bracoD, 1.0 + Math.sin(k) * 0.15, 0.2, 0.8); braco(m.bracoE, 0.9, -0.2, 0.9); },
    tv: (A, m) => { braco(m.bracoE, 0.32, -0.06, 1.15); braco(m.bracoD, 0.32, 0.06, 1.15); },   // (8.0.53) as mãos no colo: antes os braços abriam para o lado e entravam em quem estava do lado
    banho: (A, m) => { braco(m.bracoE, 0.9, -0.5, 1.0); braco(m.bracoD, 0.9, 0.5, 1.0); },
    dormir: (A, m, r) => { if (!r) return; r.rotation.z = Math.PI / 2; r.position.y = 0.57; if (m.pernaE) m.pernaE.rotation.z = 0; if (m.pernaD) m.pernaD.rotation.z = 0; if (typeof usarJoelhos === 'function') usarJoelhos(m, 0, 0); if (m.corpo) m.corpo.rotation.z = 0; for (const b of [m.bracoE, m.bracoD]) braco(b, 0.06, 0, 0); if (m.cabecaLigada && typeof usarCabeca === 'function') usarCabeca(m, 0); },   // (o deitado do dormir do metropole.js)
    acena: (A, m) => { const k = Math.sin(agora() * 6 + (A._fs || 0)) * 0.35; braco(m.bracoD, 2.7, 0.2 + k, 0.3); braco(m.bracoE, 0.15, -0.1, 0.2); },
  };
  const CORES_ROUPA = [['#3fb7b0', '#2a3a5a', '#f2f2ee', '#1c1c1f'], ['#f2c230', '#3a3a40', '#f2f2ee', '#3a3a40'], ['#e86a9a', '#2a2a2e', '#f4f4ec', '#1c1c1f'], ['#4f9a3f', '#8a6a4a', '#f2f2ee', '#3a3a40'], ['#c8352b', '#2a3a5a', '#f4f4ec', '#1c1c1f'], ['#7a4fb0', '#3a3a40', '#f2f2ee', '#2a2a2e'], ['#e8742a', '#1c1c1f', '#f4f4ec', '#3a3a40'], ['#f4f4f0', '#3f7ab0', '#2a3a5a', '#1c1c1f']];

  function criar(C) {
    const api = C.api, M = C.M, S = api.S, dd = C.dd, mt = C.mt, gravar = C.gravar;
    const T = (k) => (C.T ? C.T(k) : k);
    const fmt = (s, ...a) => { let o = String(s); if (o.indexOf('|') >= 0) { const q = o.split('|'); o = fem() ? (q[1] || q[0]) : q[0]; } a.forEach((v, i) => { o = o.split('{' + i + '}').join(String(v)); }); return o; };
    const t = (k, ...a) => fmt(T(k), ...a);
    const esperar = (ms) => api.esperar(ms);
    const CP = () => M.casaPar || null;
    const par = () => { try { return C.parCasa(); } catch (e) { return null; } };
    const PA = () => { const cp = CP(); return cp && cp.ator ? cp.ator() : null; };
    const parAqui = () => { const p = par(), cp = CP(), s = S(); return p && cp && cp.disponivel && cp.disponivel() && s.falantesExtra && s.falantesExtra.mtPar && PA() ? p : null; };   // em casa, de pé ou deitada (nem no trabalho, nem saindo)
    const pes = (p) => (p && p.pes) || PES[p && p.id] || PES.lucia;          // (8.1.10) a visita traz as falas dela (barMetro.js)
    const femDe = (p) => (p && p.vis ? !!p.fem : !!p && !NPC_HOMEM[p.id]);
    const amz = (id) => { if (id === 'visita') return 100; try { return api.Amizade.valor(id); } catch (e) { return 0; } };
    const somar = (id, n) => { if (id === 'visita') { if (M.visita) M.visita.somar(n); return; } try { api.Amizade.somar(id, n); } catch (e) { /* nada */ } };
    const hoje = () => dd().dia | 0;
    const bem = (p) => amz(p.id) >= 50 && mt().parBriga !== hoje();      // a relação boa: 50 corações e sem briga hoje
    const umaVez = (k) => { const m = mt(); m.cvDia = m.cvDia || {}; if (m.cvDia[k] === hoje()) return false; m.cvDia[k] = hoje(); return true; };
    const falar = async (quem, txt) => { if (!txt) return; try { await api.fala(quem, txt); } catch (e) { /* sem fala */ } };
    const calar = () => { try { Dialogo.esconder(); } catch (e) { /* nada */ } };
    const limparFalas = () => { calar(); try { if (api.calarBalao) api.calarBalao(); } catch (e) { /* nada */ } };   // (8.0.50, revisor) a fala da chegada ou o balão da ação anterior não ficam por cima da próxima
    const leg = (s) => { try { C.legenda(s || ''); } catch (e) { /* nada */ } };
    const R = () => S().dentro, J = () => S().jog;
    const lim = () => (R() && R().lim) || { x0: -50, x1: 50, z0: -50, z1: 50 };
    const den = (x, z) => { const L = lim(); return [clamp(x, L.x0 + 0.25, L.x1 - 0.25), clamp(z, L.z0 + 0.25, L.z1 - 0.25)]; };
    const cam = (px, py, pz, tx, ty, tz) => { const [x, z] = den(px, pz); try { api.camCena({ px: x, py, pz: z, tx, ty, tz }); } catch (e) { /* nada */ } };
    // a câmera que olha (x, z) vindo do meio da casa: dist metros, na altura alt; lado < 0 deixa a pessoa à esquerda do quadro (o painel fica à direita)
    function camVer(x, z, ty, dist, alt, lado) {
      const L = lim(), cx = (L.x0 + L.x1) / 2, cz = (L.z0 + L.z1) / 2; let dx = cx - x, dz = cz - z; const n = Math.hypot(dx, dz) || 1; dx /= n; dz /= n;
      const px = x + dx * dist, pz = z + dz * dist, lx = -dz, lz = dx, k = lado || 0;
      cam(px, alt, pz, x + lx * k, ty, z + lz * k);
    }
    const passar = (h) => { try { C.passar(h); } catch (e) { /* nada */ } };
    const esp = (k, n, motivo) => { try { Espectros.mover(k, n, motivo); } catch (e) { /* nada */ } };
    const nav = () => { const cp = CP(); return cp && cp.nav ? cp.nav() : null; };
    const livre = (x, z) => { const n = nav(); const q = n && n.pontoLivre ? n.pontoLivre(x, z) : null; return q || { x, z }; };

    // ---- quem: pôr de pé, sentar, deitar (o boneco do jogador e o de quem mora junto)
    function zerar(A) { if (!A) return; A.poseFn = null; A.sentado = false; A.assento = 0; A.y = 0; A.deitado = false; A.rota = null; A.andando = false; A.correndo = false; if (A.m && A.m.raiz) A.m.raiz.rotation.z = 0; if (A.m && A.m.corpo) { A.m.corpo.rotation.x = 0; A.m.corpo.rotation.z = 0; } if (A.m) for (const b of [A.m.bracoE, A.m.bracoD]) if (b) { b.rotation.set(0, 0, 0); if (typeof usarCotovelo === 'function') usarCotovelo(b, 0, 0); } }
    function dePe(A, x, z, yaw, pose) { zerar(A); try { C.emPe(A, x, z, yaw); } catch (e) { A.x = x; A.z = z; A.yaw = A.yawAlvo = yaw; } A.poseFn = pose || null; }
    function senta(A, x, z, h, yaw, pose) { zerar(A); try { C.sentarEm(A, x, z, h, yaw); } catch (e) { /* nada */ } A.poseFn = pose || POSE.nada; }
    const ver = (A, on) => { if (A && A.m && A.m.raiz) A.m.raiz.visible = !!on; if (A && A.blob) A.blob.visible = !!on; };
    async function trazerPar(x, z, vel) {
      const A = PA(), cp = CP(); if (!A || !cp) return; cp.prender(true); zerar(A); A.tipo = 'cena';
      const n = nav(); let rota = n && n.caminho ? n.caminho(A.x, A.z, x, z) : null; if (!rota || !rota.length) rota = [{ x, z }];
      try { await api.andar(A, rota.map((p) => [p.x, p.z]), vel || 1.4); } catch (e) { /* chegou como deu */ }
      A.x = x; A.z = z; A.andando = false;
    }
    // (8.0.53, pedido do Herick) O BANHO E A PISCINA DE VERDADE: no banho os dois ficam só de pele com a TARJA pixelada na frente (a mesma
    //   do banho da Fase 2, estilo The Sims); na piscina, de roupa de banho (a peça íntima colorida: sunga, biquíni). O boneco é refeito
    //   (api.refazerJogador / C.refazerPar) e volta ao normal no fim da cena, mesmo se ela for pulada.
    const COR_BANHO = { M: ['#1e5aa8', '#c8202e', '#1f8a5a', '#2a2e36'], F: ['#e04a6a', '#2a98d4', '#f2c230', '#8a4ac8'] };
    const TJ = { L: [], tex: null, k: 0 };
    function texMosaico(pele) {
      const n = parseInt(String(pele || '#e3b592').slice(1), 16) || 0xe3b592, cv = document.createElement('canvas'); cv.width = cv.height = 6; const g = cv.getContext('2d');
      for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { const f = 0.72 + Math.random() * 0.5, cz = Math.random() < 0.28 ? 0.55 : 0, v = (c) => Math.max(0, Math.min(255, Math.round(c * f * (1 - cz) + 140 * cz))); g.fillStyle = 'rgb(' + v((n >> 16) & 255) + ',' + v((n >> 8) & 255) + ',' + v(n & 255) + ')'; g.fillRect(x, y, 1, 1); }
      const tx = new THREE.CanvasTexture(cv); tx.magFilter = THREE.NearestFilter; tx.minFilter = THREE.NearestFilter; return tx;
    }
    function tarja(A) {                                                    // o quadrado pixelado na frente (Sprite: sempre virado para a câmera, por cima de tudo)
      if (!A || !A.m || !A.m.corpo) return; const pele = (A.opt && A.opt.pele) || '#e3b592', ts = [texMosaico(pele), texMosaico(pele), texMosaico(pele)];
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: ts[0], depthTest: false, depthWrite: false })); const fe = A === J() ? fem() : femDe(par()); if (fe) { sp.scale.set(0.5, 0.9, 1); sp.position.set(0, 0.82, 0.05); } else { sp.scale.set(0.5, 0.5, 1); sp.position.set(0, 0.62, 0.05); } sp.renderOrder = 30; A.m.corpo.add(sp); TJ.L.push({ sp, ts });   // (ela: do peito ao quadril; ele: só o quadril)   (8.1.4: este comando estava dentro do comentário)
    }
    function tirarTarjas() { for (const q of TJ.L) { if (q.sp.parent) q.sp.parent.remove(q.sp); q.sp.material.dispose(); for (const t of q.ts) t.dispose(); } TJ.L = []; }
    function tickTarjas(dt) { if (!TJ.L.length) return; TJ.k += dt; if (TJ.k < 0.11) return; TJ.k = 0; for (const q of TJ.L) { q.sp.material.map = q.ts[Math.floor(Math.random() * q.ts.length)]; q.sp.material.needsUpdate = true; } }
    const corBanho = (fe) => pick(COR_BANHO[fe ? 'F' : 'M']);
    function trajarJ(modo) {                                               // modo: 'nu', 'banho' (roupa de banho) ou null (a roupa de sempre)
      try { if (!modo) api.refazerJogador(); else api.refazerJogador({ roupa: modo === 'nu' ? { nu: true } : { intima: true, cor: corBanho(fem()) } }); } catch (e) { console.warn('[Casa] roupa do banho:', e); }
    }
    function trajarPar(modo) {                                             // devolve o ator novo (o boneco é trocado)
      const p = par(); if (!p || !C.refazerPar) return PA(); const fe = femDe(p);
      try { const A2 = C.refazerPar(modo === 'nu' ? { nu: true } : modo ? { intima: true, cor: corBanho(fe) } : null); if (A2) { const cp = CP(); if (cp && cp.trocarAtor) cp.trocarAtor(A2); return A2; } } catch (e) { console.warn('[Casa] roupa do banho dela:', e); }
      return PA();
    }
    const soltarPar = () => { const cp = CP(); if (cp && cp.prender) { try { cp.prender(false); } catch (e) { /* nada */ } } };

    // ---- os efeitos (sprites: coração, vapor, gota, confete; e os focos de luz no chão da festa). Nada fica na casa depois.
    const FX = { L: [], tex: {}, focos: [] };
    function texDe(k) {
      if (FX.tex[k]) return FX.tex[k];
      const cv = document.createElement('canvas'), N = k === 'vapor' || k === 'foco' ? 32 : 8; cv.width = cv.height = N; const g = cv.getContext('2d');
      if (k === 'coracao') { g.fillStyle = '#ff6fa8'; for (const [x, y, w] of [[1, 1, 2], [5, 1, 2], [0, 2, 8], [0, 3, 8], [1, 4, 6], [2, 5, 4], [3, 6, 2]]) g.fillRect(x, y, w, 1); g.fillStyle = '#ffd0e4'; g.fillRect(1, 2, 1, 1); }
      else if (k === 'gota') { g.fillStyle = '#e8f8ff'; g.fillRect(2, 1, 4, 6); g.fillRect(1, 2, 6, 4); }
      else if (k === 'confete') { g.fillStyle = '#ffffff'; g.fillRect(1, 2, 6, 4); }
      else { const gr = g.createRadialGradient(N / 2, N / 2, 1, N / 2, N / 2, N / 2); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, N, N); }
      const tx = new THREE.CanvasTexture(cv); tx.magFilter = THREE.NearestFilter; FX.tex[k] = tx; return tx;
    }
    function emitir(k, x, y, z, o) {
      const Rr = R(); if (!Rr || !Rr.grupo || typeof THREE === 'undefined') return; o = o || {};
      if (FX.L.length > 90) return;                                       // (teto: o celular não sente)
      const mat = new THREE.SpriteMaterial({ map: texDe(k), transparent: true, depthWrite: false, color: o.cor != null ? o.cor : 0xffffff, opacity: o.op != null ? o.op : 1 });
      const sp = new THREE.Sprite(mat), s = o.s || 0.18; sp.position.set(x, y, z); sp.scale.set(s, s, s); Rr.grupo.add(sp);
      FX.L.push({ sp, vx: o.vx || 0, vy: o.vy != null ? o.vy : 0.4, vz: o.vz || 0, g: o.g || 0, v: o.v || 1.6, v0: o.v || 1.6, s, cresce: o.cresce || 0, op: o.op != null ? o.op : 1 });
    }
    function focos(on, cx, cz, rr) {                                      // os focos coloridos da festa: círculos no chão girando (sem luz nova)
      for (const f of FX.focos) { if (f.parent) f.parent.remove(f); f.material.dispose(); f.geometry.dispose(); } FX.focos = [];
      const Rr = R(); if (!on || !Rr || !Rr.grupo) return;
      [0xff4fa0, 0x4fd8ff, 0xffd84f, 0x7aff6a, 0xb47aff].forEach((cor, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: texDe('foco'), color: cor, transparent: true, depthWrite: false, opacity: 0.55, blending: THREE.AdditiveBlending })); m.rotation.x = -Math.PI / 2; m.position.set(cx, 0.03, cz); m.userData = { i, cx, cz, rr }; Rr.grupo.add(m); FX.focos.push(m); });
    }
    function tickFX(dt) {
      tickTarjas(dt);
      for (let i = FX.L.length - 1; i >= 0; i--) {
        const p = FX.L[i]; p.v -= dt; if (p.v <= 0) { if (p.sp.parent) p.sp.parent.remove(p.sp); p.sp.material.dispose(); FX.L.splice(i, 1); continue; }
        p.vy -= p.g * dt; p.sp.position.x += p.vx * dt; p.sp.position.y += p.vy * dt; p.sp.position.z += p.vz * dt; const k = p.v / p.v0; p.sp.material.opacity = p.op * Math.min(1, k * 2); if (p.cresce) { const s = p.s * (1 + (1 - k) * p.cresce); p.sp.scale.set(s, s, s); }
      }
      const tt = agora(); for (const f of FX.focos) { const u = f.userData, a = tt * 0.9 + u.i * 1.26; f.position.x = u.cx + Math.cos(a) * u.rr * (0.4 + 0.6 * Math.abs(Math.sin(tt * 0.5 + u.i))); f.position.z = u.cz + Math.sin(a * 1.3) * u.rr * 0.7; }
    }
    function limparFX() { tirarTarjas(); for (const p of FX.L) { if (p.sp.parent) p.sp.parent.remove(p.sp); p.sp.material.dispose(); } FX.L = []; focos(false); for (const o of FX.extra || []) { if (o.parent) o.parent.remove(o); try { o.geometry.dispose(); o.material.dispose(); } catch (e) { /* nada */ } } FX.extra = []; }
    function caixa3d(w, h, d, cor, x, y, z) {                              // uma peça temporária da cena (a espuma, a caixa de pizza): sai com o limparFX
      const Rr = R(); if (!Rr || !Rr.grupo) return null; const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: cor })); m.position.set(x, y + h / 2, z); Rr.grupo.add(m); (FX.extra = FX.extra || []).push(m); return m;
    }
    // o que roda a cada quadro durante uma cena (as poses que andam, as gotas da piscina)
    const ANIM = [];
    function tick(dt) {
      if (M.lugar !== 'mtCasa') return; tickFX(dt);
      for (const f of ANIM) { try { f(dt); } catch (e) { /* nada */ } }
      vigiar(dt);
    }
    // ---- uma CENA: Pular funciona (Cena.rodar), a rotina de casa fica parada (M.selCena) e tudo volta no fim, com erro ou sem
    async function cena(fn) {
      M.selCena = true; let ok = false; limparFalas(); try { const g = CP() && CP().grao; if (g && g.pausar) { const jj = J(); g.pausar(true, jj.x, jj.z, 3.0); } } catch (e) { /* sem gato */ } try { if (M.ev && M.ev.casaPausar) { const jj = J(); M.ev.casaPausar(true, jj.x, jj.z, 3.0); } } catch (e) { /* sem bicho */ }   // (8.0.57) o bicho adotado também   // (8.0.53) o Grão para e sai de perto da cena
      try { if (typeof Cena !== 'undefined' && Cena.rodar) await Cena.rodar(fn); else await fn(); ok = true; }
      catch (e) { console.warn('[Casa] cena:', e); }
      finally { ANIM.length = 0; limparFX(); leg(''); calar(); try { api.camCena(null); } catch (e) { /* nada */ } M.selCena = false; try { const g = CP() && CP().grao; if (g && g.pausar) g.pausar(false); } catch (e) { /* sem gato */ } try { if (M.ev && M.ev.casaPausar) M.ev.casaPausar(false); } catch (e) { /* sem bicho */ } }
      return ok;
    }

    // ================================================================================================= A ESTANTE DE TROFÉUS
    function listaTrofeus() {
      const L = []; let sb = null; try { sb = C.SB && C.SB(); } catch (e) { sb = null; }
      try { for (const x of (sb && sb.trofeus ? sb.trofeus() : [])) L.push({ k: x.c === 'mdo' ? 'mdo' : x.c === 'luva' ? 'luva' : x.c === 'A' || x.c === 'B' ? 'liga' : x.c === 'lib' || x.c === 'sul' || x.c === 'cha' || x.c === 'eur' || x.c === 'con' || x.c === 'cn' || x.c === 'ic' || x.c === 'mc' ? 'cont' : 'copa', nome: x.nome, sub: x.c === 'mdo' || x.ano ? (x.ano || x.n) + (x.clube ? ' · ' + x.clube : '') : t(TX.trofTemp, x.n, x.clube), cor: x.cor }); } catch (e) { console.warn('[Casa] troféus do clube:', e); }
      for (const x of mt().trofeusSel || []) L.push({ k: 'sel', nome: T(x.nome), sub: t(TX.trofSel, x.sel || '', x.ano || ''), cor: '#f2c230' });
      const car = dd().carreira || {};
      for (const [id, nm] of [['sintetico', TX.trofSin], ['futsal', TX.trofFut]]) { const n = car[id] && car[id].titulos | 0; if (n > 0) L.push({ k: 'am', nome: T(nm), sub: T(TX.trofAm) + ' · ' + t(TX.trofVezes, n), cor: '#8a9098', n }); }
      return L;
    }
    const nTrofeus = () => { try { return listaTrofeus().reduce((a, x) => a + (x.n || 1), 0); } catch (e) { return 0; } };
    function iconeTrofeu(k, cor) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g = cv.getContext('2d'), p = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); };
      const OU = '#f2c230', OE = '#b8861a', PR = '#c9ced4';
      if (k === 'am') { p('#2a64b8', 6, 0, 4, 6); p(PR, 4, 6, 8, 8); p('#f4f4f0', 6, 8, 4, 4); p('#8a9098', 4, 13, 8, 1); }
      else if (k === 'mdo') { p('#ffe07a', 5, 0, 6, 1); p(OU, 4, 1, 8, 6); p('#ffe07a', 5, 2, 3, 2); p('#ffe07a', 9, 4, 2, 2); p(OE, 4, 6, 8, 1); p(OU, 5, 7, 2, 2); p(OU, 9, 7, 2, 2); p(OE, 7, 8, 2, 3); p(OU, 6, 10, 4, 1); p('#1b1d24', 3, 11, 10, 5); p(OU, 3, 13, 10, 1); }   // (8.5.2) a Bola do Mundo
      else if (k === 'luva') { for (const [x, y] of [[4, 3], [6, 1], [8, 1], [10, 2]]) p(OU, x, y, 1, 6); p(OU, 4, 6, 8, 5); p(OU, 2, 6, 2, 2); p(OU, 3, 7, 2, 3); p(OE, 5, 8, 6, 1); p(OE, 4, 11, 8, 1); p('#2a2a2e', 3, 12, 10, 4); p(OU, 4, 13, 8, 1); }   // (8.14.0) a luva de ouro
      else if (k === 'sel') { p(OU, 5, 1, 6, 7); p('#4f9a3f', 6, 3, 4, 3); p(OE, 7, 8, 2, 3); p(OU, 4, 11, 8, 2); p('#4f9a3f', 4, 13, 8, 2); }
      else if (k === 'cont') { p(OU, 3, 0, 10, 2); p(OU, 4, 2, 8, 6); p(OE, 4, 7, 8, 1); p(OU, 7, 8, 2, 4); p(OU, 5, 12, 6, 1); p('#2a2a2e', 4, 13, 8, 3); }
      else if (k === 'copa') { p(OU, 4, 1, 8, 6); p(OU, 1, 2, 3, 1); p(OU, 1, 3, 1, 3); p(OU, 12, 2, 3, 1); p(OU, 14, 3, 1, 3); p(OE, 5, 6, 6, 1); p(OU, 7, 7, 2, 4); p('#2a2a2e', 4, 11, 8, 4); p(cor || '#c8202e', 5, 12, 6, 2); }
      else { p(OU, 3, 1, 10, 7); p(OE, 3, 7, 10, 1); p(OU, 6, 8, 4, 3); p('#2a2a2e', 3, 11, 10, 4); p(cor || '#c8202e', 4, 12, 8, 2); }
      if (k !== 'luva') p('#fff8c0', 5, 2, 1, 2); return cv;
    }
    function cssCasa() {
      if (document.getElementById('cvCss')) return; const st = document.createElement('style'); st.id = 'cvCss';
      st.textContent = '#cvTrof{position:absolute;inset:0;z-index:155;display:flex;align-items:center;justify-content:center;padding:calc(8px + env(safe-area-inset-top,0px)) max(8px,env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(8px,env(safe-area-inset-left,0px));box-sizing:border-box;background:rgba(8,12,20,.55);pointer-events:auto}'
        + '#cvTrof .cx{display:flex;flex-direction:column;width:min(100%,560px);max-height:100%;min-height:0;background:#14202e;border:2px solid #f2c230;box-shadow:0 4px 0 rgba(0,0,0,.5);color:#f4f4ec;font:600 12px/1.3 var(--font-body,sans-serif)}'
        + '#cvTrof .tp{flex:none;display:flex;align-items:center;gap:8px;padding:6px 10px;border-bottom:2px solid #2c4460}#cvTrof h3{flex:1;min-width:0;margin:0;font:700 13px/1.15 var(--font-display,monospace);letter-spacing:.06em;color:#f2c230;overflow-wrap:anywhere}#cvTrof .n{flex:none;color:#d8dee6}'
        + '#cvTrof .lista{flex:1 1 auto;min-height:0;overflow-y:auto;padding:6px 10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px}#cvTrof .it{display:flex;align-items:center;gap:8px;padding:5px 6px;background:#1c2c40;border:2px solid #2c4460;min-width:0}'
        + '#cvTrof .it canvas{flex:none;width:32px;height:32px;image-rendering:pixelated}#cvTrof .it div{min-width:0;display:flex;flex-direction:column}#cvTrof .it b{font-weight:700;overflow-wrap:anywhere}#cvTrof .it span{color:#aeb8c4;font-size:11px;overflow-wrap:anywhere}#cvTrof .vazio{grid-column:1/-1;padding:14px 4px;color:#d8dee6}'
        + '#cvTrof .pe{flex:none;display:flex;justify-content:flex-end;padding:6px 10px;border-top:2px solid #2c4460}#cvTrof button{min-height:44px;min-width:96px;padding:4px 14px;font:700 12px/1 var(--font-display,monospace);background:#f2c230;color:#14202e;border:2px solid #b88a10;cursor:pointer}';
      document.head.appendChild(st);
    }
    async function trofeus() {
      limparFalas();
      const Rr = R(), cv = (Rr && Rr.mtCasaV) || {}, o = cv.trofeu || {}, j = J(), L = listaTrofeus(), nv = cv.nv | 0, n = L.reduce((a, x) => a + (x.n || 1), 0);
      if (o.olho) { j.yawAlvo = yawPara(o.olho[0] - j.x, o.olho[2] - j.z); cam(o.olho[0] + (o.fx || 0) * 1.6 + (o.lx || 0) * 0.5, o.olho[1] + 0.35, o.olho[2] + (o.fz || 0) * 1.6 + (o.lz || 0) * 0.5, o.olho[0], o.olho[1], o.olho[2]); }
      cssCasa(); const raiz = (C.raiz && C.raiz()) || document.getElementById('raizJogo') || document.body;
      await new Promise((fim) => {
        const el = document.createElement('div'); el.id = 'cvTrof'; el.setAttribute('role', 'dialog');
        el.innerHTML = '<div class="cx"><div class="tp"><h3></h3><span class="n"></span></div><div class="lista"></div><div class="pe"><button type="button"></button></div></div>';
        el.querySelector('h3').textContent = T(TX.trofTit); el.querySelector('.n').textContent = n === 1 ? T(TX.trofN1) : t(TX.trofN, n);
        const lista = el.querySelector('.lista');
        if (!L.length || nv === 0) { const v = document.createElement('div'); v.className = 'vazio'; v.textContent = nv === 0 && L.length ? T(TX.trofCx) : T(TX.trofVazio); lista.appendChild(v); }
        for (const x of L) { const it = document.createElement('div'); it.className = 'it'; it.appendChild(iconeTrofeu(x.k, x.cor)); const d = document.createElement('div'), b = document.createElement('b'), s2 = document.createElement('span'); b.textContent = x.nome; s2.textContent = x.sub; d.append(b, s2); it.appendChild(d); lista.appendChild(it); }
        const bt = el.querySelector('button'); bt.textContent = T(TX.fechar);
        const sai = () => { document.removeEventListener('keydown', tecla); el.remove(); fim(); }, tecla = (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); sai(); } };
        bt.onclick = () => { try { api.som(); } catch (e) { /* nada */ } sai(); }; document.addEventListener('keydown', tecla); raiz.appendChild(el);
      });
      try { api.camCena(null); } catch (e) { /* nada */ }
      if (n) { try { api.balao(j, '', t(pick(TX.trofJog)), {}); } catch (e) { /* nada */ } }
    }

    // ================================================================================================= A GELADEIRA
    async function geladeira() {
      limparFalas();
      const p = M.visita ? null : par(), d = dd(); let saud = 0; try { saud = Espectros.valor('saudavel'); } catch (e) { saud = 0; }
      const leve = saud >= 0, ops = [{ t: T(TX.gelMeu), sub: T(leve ? TX.gelSaud : TX.gelRuim), pri: true }]; if (p) ops.push({ t: t(TX.gelPar, p.nome) }); ops.push({ t: T(TX.gelFechar) });
      const r = await C.card({ tit: T(TX.gelTit), ops }); if (r < 0 || r >= ops.length - 1) return;
      const doPar = r === 1 && !!p, L = doPar ? pes(p).pratos : leve ? COMIDA.leve : COMIDA.pesado;
      const r2 = await C.card({ tit: doPar ? t(TX.gelPar, p.nome) : T(TX.gelMeu), ops: L.map((k) => ({ t: T(k) })).concat([{ t: T(TX.cancelar) }]) }); if (r2 < 0 || r2 >= L.length) return;
      const nome = T(L[r2]), j = J(), x0 = j.x, z0 = j.z, y0 = j.yaw;
      await cena(async () => {
        j.poseFn = POSE.come; camVer(x0, z0, 1.1, 2.4, 1.7, 0); { const L = lim(); olhar(j, (L.x0 + L.x1) / 2, (L.z0 + L.z1) / 2); } await esperar(1800);
        if (doPar && parAqui()) { await falar('mtPar', t(pes(p).comeu)); calar(); }
      });
      zerar(j); dePe(j, x0, z0, y0);
      d.fome = Math.max(0, (d.fome || 0) - 1); d.comidas = (d.comidas || 0) + 1; d.comeuDia = d.dia;
      if (doPar || leve) { d.comeuSaudavelDia = d.dia; esp('saudavel', doPar ? 1 : 2, 'comeu em casa'); } else esp('saudavel', -2, 'besteira da geladeira');
      if (doPar && umaVez('prato|' + p.id)) somar(p.id, 1);
      passar(0.25); gravar();
      await C.avisoCard(doPar ? t(TX.comeuPar, nome, p.nome) : t(leve ? TX.comeuLeve : TX.comeuPesado, nome), T(TX.gelTit));
    }

    // ================================================================================================= O BANHO (chuveiro e banheira) E A PISCINA
    async function convidar(tit, so, amigoVai) {                                    // devolve null (cancelou), false (sozinho) ou o par (vem junto)
      const p = parAqui(), ops = [{ t: t(so), pri: true }]; if (p) ops.push({ t: t(TX.chamar, p.nome) }); ops.push({ t: T(TX.cancelar) });
      const r = await C.card({ tit: T(tit), ops }); if (r < 0 || r >= ops.length - 1) return null; if (r === 0) return false;
      if (!bem(p) || (p.amigo && !amigoVai)) { const A = PA(); if (A && !A.deitado) A.yawAlvo = yawPara(J().x - A.x, J().z - A.z); await falar('mtPar', t(pick(pes(p).recusa))); calar(); return null; }
      await falar('mtPar', t(pes(p).banho)); calar(); return p;
    }
    async function banho(tipo) {
      const cv = (R() && R().mtCasaV) || {}, ban = tipo === 'banheira' ? cv.banheira : null, ch = cv.chuveiro;
      const quem = await convidar(tipo === 'banheira' ? TX.aBanheira : TX.banhoTit, tipo === 'banheira' ? TX.banheiraSo : TX.banhoSo); if (quem === null) return;
      const j = J(), x0 = j.x, z0 = j.z, y0 = j.yaw; let A = quem ? PA() : null; const pA = A ? { x: A.x, z: A.z, yaw: A.yaw } : null;
      await cena(async () => {
        await api.preto(true, 300);
        trajarJ('nu'); if (A) { CP().prender(true); A = trajarPar('nu'); A.tipo = 'cena'; }   // (8.0.53, pedido do Herick) só de pele, com a tarja na frente
        if (ban) {                                                          // a banheira: sentados dentro, a espuma até o peito
          const bx = ban.x, bz = ban.z, w = ban.w || 2.0, dz = ban.d || 0.95;
          if (A) { CP().prender(true); senta(j, bx - w * 0.22, bz, 0.22, LESTE, POSE.banho); senta(A, bx + w * 0.22, bz, 0.22, OESTE, POSE.banho); } else senta(j, bx, bz, 0.22, SUL, POSE.banho);
          tarja(j); if (A) tarja(A);
          caixa3d(w - 0.2, 0.1, dz - 0.2, 0xf4f8fc, bx, 0.44, bz); for (let i = 0; i < 9; i++) caixa3d(0.18, 0.08, 0.18, 0xffffff, bx + rnd(-w / 2 + 0.25, w / 2 - 0.25), 0.52, bz + rnd(-dz / 2 + 0.2, dz / 2 - 0.2));
          cam(bx + 0.6, 1.7, bz + 2.3, bx, 0.75, bz); leg(T(A ? TX.lEspuma2 : TX.lEspuma));
          ANIM.push(() => { if (Math.random() < 0.08) emitir('vapor', bx + rnd(-0.8, 0.8), 0.7, bz + rnd(-0.3, 0.3), { s: 0.45, vy: 0.3, v: 2, op: 0.4, cresce: 1 }); if (A && Math.random() < 0.05) emitir('coracao', bx + rnd(-0.4, 0.4), 1.25, bz, { s: 0.16, vy: 0.35, v: 1.6 }); });
        } else {                                                            // o chuveiro: a porta do banheiro e o vapor saindo
          const sx = ch ? ch.x : j.x, sz = ch ? ch.z : j.z;   // (8.0.53, pedido do Herick) a cena no banheiro: os dois abraçados debaixo d'água (antes a câmera só mostrava a porta e o vapor)
          if (A) { dePe(j, sx - 0.2, sz, LESTE, POSE.abraco); dePe(A, sx + 0.2, sz, OESTE, POSE.abraco); A._fs = 0.8; } else dePe(j, sx, sz, NORTE);
          tarja(j); if (A) tarja(A);
          cam(sx + 1.1, 3.4, sz + 2.5, sx, 0.95, sz); leg(T(A ? TX.lJuntos : TX.lVapor));   // (de cima, por cima da parede do banheiro: o Herick preferiu este ângulo, a parede esconde mais e deixa a cena implícita)
          ANIM.push(() => { if (Math.random() < 0.5) emitir('gota', sx + rnd(-0.35, 0.35), 2.2, sz + rnd(-0.25, 0.25), { s: 0.05, vy: -3.2, g: 2, v: 0.6, op: 0.8 }); if (Math.random() < 0.14) emitir('vapor', sx + rnd(-0.5, 0.5), 1.2, sz + rnd(-0.4, 0.4), { s: 0.55, vy: 0.4, v: 2.2, op: 0.4, cresce: 1.2 }); if (A && Math.random() < 0.05) emitir('coracao', sx + rnd(-0.3, 0.3), 1.9, sz, { s: 0.16, vy: 0.3, v: 1.8 }); });
        }
        await api.preto(false, 350); await esperar(A ? 4200 : 3000);
        await api.preto(true, 350);
      });
      tirarTarjas(); trajarJ(null); if (A) A = trajarPar(null);   // (a roupa de sempre volta, mesmo com a cena pulada)
      ver(j, true); dePe(j, x0, z0, y0); if (A) { ver(A, true); dePe(A, pA.x, pA.z, pA.yaw); soltarPar(); }
      const d = dd(); d.precisaBanho = false; passar(A ? 0.5 : 0.3); if (A && umaVez('banho|' + quem.id)) somar(quem.id, 2); if (A && quem.vis) quem.romance(); gravar();
      await api.preto(false, 350); await C.avisoCard(t(TX.banhoOk), T(tipo === 'banheira' ? TX.aBanheira : TX.banhoTit));
    }
    async function piscina() {
      const cv = (R() && R().mtCasaV) || {}, P0 = cv.piscina; if (!P0) return;
      const quem = await convidar(TX.aPiscina, TX.pisSo, true); if (quem === null) return;
      const j = J(), x0 = j.x, z0 = j.z, y0 = j.yaw, h = dd().hora, noite = h >= 18.6 || h < 5.6; let A = quem ? PA() : null; const pA = A ? { x: A.x, z: A.z, yaw: A.yaw } : null;
      const px = P0.x, pz = P0.z, Y = -0.8;
      await cena(async () => {
        await api.preto(true, 300);
        trajarJ('banho'); if (A) { CP().prender(true); A = trajarPar('banho'); A.tipo = 'cena'; }   // (8.0.53, pedido do Herick) de roupa de banho
        const zc = pz - 0.75; dePe(j, px + 0.6, zc, NORTE, POSE.nado); j.y = Y; if (A) { dePe(A, px - 0.2, zc - 0.5, SUL, POSE.nado); A.y = Y; A._fs = 1.7; }   // (as raias: a boia fica na ponta de baixo, a escada na borda de dentro)
        const t0 = agora();
        ANIM.push(() => {
          const k = agora() - t0; j.y = Y; j.z = zc - Math.sin(k * 0.6) * 1.0; j.yaw = j.yawAlvo = Math.cos(k * 0.6) >= 0 ? NORTE : SUL;
          if (A) { A.y = Y; A.z = zc - 0.5 + Math.sin(k * 0.6 + 1) * 0.9; A.yaw = A.yawAlvo = Math.cos(k * 0.6 + 1) >= 0 ? SUL : NORTE; }
          if (Math.random() < 0.35) { const Q = Math.random() < 0.5 || !A ? j : A; emitir('gota', Q.x + rnd(-0.3, 0.3), 0.2, Q.z + rnd(-0.3, 0.3), { s: 0.06, vy: rnd(0.8, 1.4), g: 4, vx: rnd(-0.4, 0.4), vz: rnd(-0.4, 0.4), v: 0.6 }); }
          if (A && Math.random() < 0.03) emitir('coracao', A.x, 1.1, A.z, { s: 0.15, vy: 0.3, v: 1.5 });
        });
        cam(px - P0.w / 2 - 0.8, 2.1, pz + 2.6, px, 0.1, pz - 0.6); leg(T(noite ? TX.lPisN : TX.lPis));
        await api.preto(false, 350); await esperar(3200);
        if (A) { leg(t(TX.lPis2, quem.nome)); for (let i = 0; i < 14; i++) emitir('gota', A.x + rnd(-0.4, 0.4), 0.3, A.z + rnd(-0.4, 0.4), { s: 0.07, vy: rnd(1, 1.8), g: 4, vx: rnd(-0.6, 0.6), vz: rnd(-0.6, 0.6), v: 0.7 }); await esperar(2600); }
        await api.preto(true, 350);
      });
      trajarJ(null); if (A) A = trajarPar(null);   // (a roupa de sempre volta)
      j.y = 0; dePe(j, x0, z0, y0); if (A) { A.y = 0; dePe(A, pA.x, pA.z, pA.yaw); soltarPar(); }
      const d = dd(); d.precisaBanho = 'cloro'; d.ultFisico = d.dia; passar(1); esp('ativo', 1.5, 'nadou na piscina'); esp('tranquilo', 1, 'nadou na piscina'); if (A && umaVez('piscina|' + quem.id)) somar(quem.id, 2); gravar();
      await api.preto(false, 350);
      await falar('jog', T(TX.cloro)); calar();
    }

    // ================================================================================================= A TV (o sofá de verdade, de frente para a TV de verdade)
    function programa(tela, canal) {
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 72; const g = cv.getContext('2d');
      const tex = new THREE.CanvasTexture(cv); tex.magFilter = THREE.NearestFilter; const mat0 = tela.material; tela.material = new THREE.MeshBasicMaterial({ map: tex });
      const p = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }; let tt = 0;
      function pintar(dt) {
        tt += dt || 0;
        if (canal === 0) { p('#3f8a3a', 0, 0, 128, 72); for (let i = 0; i < 128; i += 16) p('#47963f', i, 0, 8, 72); p('#e8f0e8', 4, 4, 120, 1); p('#e8f0e8', 4, 67, 120, 1); p('#e8f0e8', 64, 4, 1, 64); p('#1c1c1f', 2, 2, 30, 8); p('#ff3040', 4, 4, Math.floor(tt * 2) % 2 ? 4 : 0, 4); p('#f4f4ec', 10, 4, 4, 4); p('#f4f4ec', 20, 4, 4, 4);
          for (let i = 0; i < 6; i++) { const a = tt * 0.7 + i; p(i < 3 ? '#c8202e' : '#2a64b8', 20 + i * 16 + Math.sin(a) * 10, 20 + (i % 3) * 14 + Math.cos(a * 1.3) * 6, 3, 5); } p('#f4f4f0', 64 + Math.sin(tt * 1.1) * 40, 36 + Math.cos(tt * 1.7) * 16, 2, 2); }
        else if (canal === 1) { p('#6a4a5a', 0, 0, 128, 72); p('#8a6a5a', 0, 48, 128, 24); p('#c9a043', 100, 8, 20, 30); const z = 1 + Math.sin(tt * 0.4) * 0.08; p('#f0c8a0', 30 * z, 20, 18, 22); p('#3a2a1a', 28 * z, 16, 22, 8); p('#d8a07a', 74 / z, 22, 18, 22); p('#1c1c1f', 72 / z, 18, 22, 7); p('#c8202e', 30 * z, 42, 20, 30); p('#2a3a5a', 72 / z, 44, 22, 28); if (Math.floor(tt) % 4 === 3) p('rgba(255,255,255,0.18)', 0, 0, 128, 72); }
        else if (canal === 2) { p('#7ad0f4', 0, 0, 128, 72); p('#5aa848', 0, 52, 128, 20); p('#f2d860', 104, 6, 14, 14); const pu = Math.abs(Math.sin(tt * 3)) * 10, x = (tt * 30) % 150 - 20; p('#f4f4f0', x, 34 - pu, 10, 14); p('#f4f4f0', x + 2, 24 - pu, 2, 10); p('#f4f4f0', x + 6, 24 - pu, 2, 10); p('#e86a9a', x + 3, 38 - pu, 4, 2); p('#8a5a2a', x - 34, 32, 12, 20); p('#3f6a3a', x - 36, 28, 16, 6); }
        else if (canal === 3) { p('#1c2c4a', 0, 0, 128, 72); p('#2a64b8', 0, 0, 128, 10); p('#5a3a24', 10, 46, 70, 26); p('#f0c8a0', 36, 22, 14, 16); p('#3a2a1a', 34, 18, 18, 6); p('#2a3a5a', 30, 38, 26, 10); p('#e8ecf0', 84, 16, 38, 26); p('#f2c230', 90, 20, 10, 10); p('#c9ced4', 102, 26, 14, 8); p('#c8202e', 0, 62, 128, 10); for (let i = 0; i < 6; i++) p('#f4f4f0', ((i * 30 - tt * 25) % 160 + 160) % 160 - 20, 65, 16, 3); }
        else { p('#0e1428', 0, 0, 128, 72); for (let i = 0; i < 7; i++) p('#24304a', i * 19, 18 + (i * 7) % 16, 16, 60); for (let i = 0; i < 20; i++) p('#f2d860', (i * 37) % 128, 22 + (i * 13) % 30, 2, 2); p('#3a3a40', 0, 58, 128, 14); const x = (tt * 60) % 170 - 30; p('#c8202e', x, 50, 22, 8); p('#1c1c1f', x + 3, 57, 4, 4); p('#1c1c1f', x + 15, 57, 4, 4); if (Math.floor(tt * 1.5) % 5 === 4) { p('#ffd060', 60, 20, 30, 24); p('#ff7a2a', 66, 26, 18, 14); } }
        tex.needsUpdate = true;
      }
      pintar(0); return { pintar, fim: () => { try { tela.material.dispose(); tex.dispose(); } catch (e) { /* nada */ } tela.material = mat0; } };
    }
    async function assistirTV(chamado) {
      const Rr = R(), tela = Rr && Rr.mtTV; if (!tela) return;
      const r = await C.card({ tit: T(TX.tvTit), ops: TX.canal.map((k, i) => ({ t: T(k), pri: i === 0 })).concat([{ t: T(TX.cancelar) }]) }); if (r < 0 || r >= TX.canal.length) return;
      // o sofá de frente para a TV (a lógica da cena da convocação: os dois lugares do meio)
      const tvp = tela.getWorldPosition ? tela.getWorldPosition(new THREE.Vector3()) : tela.position;
      const sofa = (S().assentos || []).filter((a) => a.tipo === 'sofa' && a.fx * (tvp.x - a.x) + a.fz * (tvp.z - a.z) > 1.0 && !(a.ocupado && a.ocupado !== PA()));
      if (!sofa.length) return;
      const f = [sofa[0].fx, sofa[0].fz], sd = [-f[1], f[0]], u = (a) => sd[0] * (a.x - tvp.x) + sd[1] * (a.z - tvp.z), ls = sofa.filter((a) => a.fx === f[0] && a.fz === f[1]).sort((a, b) => u(a) - u(b));
      let i0 = 0, mel = 1e9; for (let i = 0; i + 1 < ls.length; i++) { const v = Math.abs(u(ls[i]) + u(ls[i + 1])); if (v < mel) { mel = v; i0 = i; } }
      const qEu = ls[i0], qPar = ls[i0 + 1] || null, yaw = Math.atan2(-f[1], f[0]), p = parAqui(); let vem = !!chamado; if (p && qPar && bem(p) && !chamado) { const r2 = await C.card({ tit: T(TX.canal[r]), ops: [{ t: t(TX.chamar, p.nome), pri: true }, { t: t(TX.tvSo) }] }); if (r2 < 0) return; vem = r2 === 0; }   // (8.1.10) chamar para assistir junto (quem mora com ele ou a visita)
      const A = p && qPar && bem(p) && vem ? PA() : null, pA = A ? { x: A.x, z: A.z, yaw: A.yaw } : null;
      const j = J(), x0 = j.x, z0 = j.z, y0 = j.yaw, mid = A ? { x: (qEu.x + qPar.x) / 2, z: (qEu.z + qPar.z) / 2 } : { x: qEu.x, z: qEu.z }, dTv = Math.hypot(tvp.x - mid.x, tvp.z - mid.z);
      const pt = (b, a, l) => ({ x: b.x + f[0] * a + sd[0] * l, z: b.z + f[1] * a + sd[1] * l });
      let prog = null;
      await cena(async () => {
        await api.preto(true, 280);
        const ab = A ? 0.12 : 0, sEu = pt(qEu, 0, -ab), sPar = qPar ? pt(qPar, 0, ab) : null;   // (8.0.53, bug do Herick: "pouco espaço no sofá") os dois um pouco mais para as pontas: os ombros não se encostam
        if (A) { CP().prender(true); senta(A, sPar.x, sPar.z, qPar.h || 0.46, yaw, POSE.tv); qPar.ocupado = A; }
        senta(j, sEu.x, sEu.z, qEu.h || 0.46, yaw, POSE.tv); prog = programa(tela, r); ANIM.push((dt) => prog.pintar(dt));
        { const c = pt(mid, Math.min(1.6, dTv - 0.5), 0.9); cam(c.x, 1.75, c.z, mid.x, 0.8, mid.z); } leg(T(TX.lCanal[r]));
        await api.preto(false, 350); await esperar(3200);
        { const c = pt(mid, -0.9, 0.45); cam(c.x, 1.6, c.z, tvp.x, tvp.y - 0.05, tvp.z); } await esperar(3200);
        if (A) { const c = pt(mid, 2.0, 0.3); cam(c.x, 1.3, c.z, mid.x, 0.95, mid.z); try { api.balao(A, p.nome, t(pick(pes(p).tv)), {}); } catch (e) { /* nada */ } await esperar(3400); }
        await api.preto(true, 300);
      });
      if (prog) prog.fim(); dePe(j, x0, z0, y0); if (A) { if (qPar.ocupado === A) qPar.ocupado = null; dePe(A, pA.x, pA.z, pA.yaw); soltarPar(); }
      passar(1); esp('tranquilo', 1, 'viu TV em casa'); if (A && umaVez('tv|' + p.id)) somar(p.id, 1); gravar();
      await api.preto(false, 350); try { api.balao(j, '', T(TX.tvFim), {}); } catch (e) { /* nada */ }
    }

    // ================================================================================================= O GUARDA-ROUPA
    async function guardaRoupa() {
      limparFalas();
      const cv = (R() && R().mtCasaV) || {}, G = cv.guarda; if (!G) return;
      if (!M.roupas || !M.roupas.armario) { await C.avisoCard(T(TX.gSem)); return; }
      const p = parAqui(), ops = [{ t: T(TX.gEu), pri: true }]; if (p && !p.vis) ops.push({ t: t(TX.gPar, p.nome) }); ops.push({ t: T(TX.cancelar) });
      const r = await C.card({ tit: T(TX.gTit), ops }); if (r < 0 || r >= ops.length - 1) return;
      const j = J(), x0 = j.x, z0 = j.z, y0 = j.yaw, dele = r === 1 && !!p, A = dele ? PA() : null;
      const cx = G.x + (G.fx || 1) * 1.9, cz = G.z + 1.1, yv = yawPara(cx - G.x, cz - G.z);
      M.selCena = true;
      try {
        if (dele) {
          const ponto = livre(G.x, G.z); await trazerPar(ponto.x, ponto.z, 1.4);
          const Ab = PA(); Ab.yaw = Ab.yawAlvo = yv; const q = livre(G.x + (G.fx || 1) * 1.0, G.z + 0.9); dePe(j, q.x, q.z, yawPara(Ab.x - q.x, Ab.z - q.z));
          olhar(Ab, (lim().x0 + lim().x1) / 2, (lim().z0 + lim().z1) / 2); camVer(Ab.x, Ab.z, 1.0, 2.4, 1.6, -1.0);
          await M.roupas.armario({ par: p, refazer: (prova) => { let N = null; try { N = C.refazerPar(prova); } catch (e) { N = null; } if (N) { CP().trocarAtor(N); N.yaw = N.yawAlvo = yv; N.tipo = 'cena'; } return N; } });
          await falar('mtPar', t(pes(p).roupa)); calar();
        } else {
          const ponto = livre(G.x, G.z), Ap = PA(); if (Ap && !Ap.deitado && !Ap.sentado && Math.hypot(Ap.x - ponto.x, Ap.z - ponto.z) < 1.3) { const q = livre(ponto.x + (cx - ponto.x) * 0.7, ponto.z + (cz - ponto.z) * 0.7 + 1.0); Ap.x = q.x; Ap.z = q.z; }   // (8.0.50) quem mora junto não fica parado na frente do guarda-roupa tapando o jogador
          dePe(j, ponto.x, ponto.z, yv); olhar(j, (lim().x0 + lim().x1) / 2, (lim().z0 + lim().z1) / 2);
          camVer(ponto.x, ponto.z, 1.0, 2.4, 1.6, -1.0);
          await M.roupas.armario({});
        }
      } catch (e) { console.warn('[Casa] guarda-roupa:', e); }
      finally { try { api.camCena(null); } catch (e) { /* nada */ } M.selCena = false; if (dele) soltarPar(); dePe(j, x0, z0, y0); gravar(); }
    }

    // ================================================================================================= A CAMA
    function cobJ(on) {                                                   // o cobertor do lado dele (o mesmo do dormir do metropole.js)
      const s = S(), cb = s.dentro && s.dentro.mtCamaJog; if (!cb) return;
      if (on && !cb.cob && s.dentro.grupo) { const G = new api.Geo(), cor = cb.cor || '#e8e0cc', W = cb.w || 1.1; G.box(W, 0.48, 0.7, cor, 0, 0, -0.4); G.box(W, 0.45, 0.8, cor, 0, 0, 0.3); G.box(W + 0.02, 0.05, 0.16, '#f4f2ec', 0, 0.47, -0.68); cb.cob = G.malha(api.MAT); cb.cob.position.set(cb.xc != null ? cb.xc : cb.x, 0.48, cb.z - 0.65); s.dentro.grupo.add(cb.cob); }
      if (cb.cob) cb.cob.visible = !!on;
    }
    function deitarJ(cb) { const j = J(); zerar(j); j.x = cb.x; j.z = cb.z; j.yaw = j.yawAlvo = SUL; j.sentado = true; j.assento = 0.5; j.poseFn = C.poseDormir || POSE.dormir; }
    function camCama() {
      const s = S(), cb = s.dentro.mtCamaJog, K = s.dentro.mtCasaPar || {}, cx = cb.xc != null && K.cobX != null ? (cb.xc + K.cobX) / 2 : cb.x, cz = cb.z - 1.0;
      cam(cx + 1.4, 2.6, cz + 2.9, cx, 0.45, cz - 0.1);
    }
    async function dormirNoite(antes) {                                    // a noite (o dormirAgora do metropole: o relógio, o sono, a gravação)
      await api.preto(true, 500); try { C.dormirAgora(); } catch (e) { console.warn('[Casa] dormir:', e); }
      cobJ(false); const cp = CP(); if (cp && cp._P && cp._P.preso) soltarPar(); const j = J(); zerar(j); dePe(j, antes.x, antes.z, antes.yaw);
      await esperar(400); try { api.camCena(null); } catch (e) { /* nada */ } await api.preto(false, 500);
      try { if (dd().sono && dd().sono.tarde && M.avisoSonoTarde) await M.avisoSonoTarde(); } catch (e) { /* nada */ }   // (8.1.1) depois do jogo tarde: acordou às 9h, sem prejuízo
    }
    async function cama(dormirVelho) {
      const s = S(), Rr = R(), cb = Rr && Rr.mtCamaJog, j = J(); if (!cb || !j) return dormirVelho ? dormirVelho() : null;
      const antes = { x: j.x, z: j.z, yaw: j.yaw }; let dormiu = false, noiteBoa = false;
      M.selCena = true;
      try {
        await api.preto(true, 260); deitarJ(cb); camCama(); await api.preto(false, 260);
        limparFalas(); let recusou = false;
        const festaHoje = () => { const f = festaPend(); return !!(f && f.dia === hoje() && dd().hora < 22.5); };   // (8.0.50, revisor) dormir antes da festa fazia ela contar como perdida
        for (let volta = 0; volta < 6 && !dormiu; volta++) {
          const p = parAqui(), A = p ? PA() : null, junto = !!(A && A.deitado), chamada = junto && mt().camaVeio === hoje();   // (dormindo pela rotina, ela/ele só divide a cama: nada de namorar quem está dormindo)
          const ops = junto ? (chamada ? [{ t: T(TX.dormirJ), pri: true }, { t: T(TX.namorar) }, { t: T(TX.sairCama) }] : [{ t: T(TX.dormirJ), pri: true }, { t: T(TX.levantar) }]) : [{ t: T(TX.dormir), pri: true }].concat(p && !recusou ? [{ t: t(TX.chamar, p.nome) }] : []).concat([{ t: T(TX.levantar) }]);
          const r = await C.card({ tit: T(TX.naCama), txt: junto ? t(TX.camaPar, p.nome) : T(TX.camaTxt), ops });
          if (r < 0 || r === ops.length - 1) {                             // levantar
            if (chamada) { await falar('mtPar', T(TX.porQue)); calar(); somar(p.id, -2); mt().camaNao = hoje(); mt().camaVeio = null; soltarPar(); }   // (pedido do Herick: ela/ele veio e ele levanta: -2 corações e não deita de novo hoje)
            break;
          }
          if (r === 0 || (junto && chamada && r === 1)) { if (festaHoje()) { const f = festaPend(); await C.avisoCard(t(TX.camaFesta, C.hh ? C.hh(f.h) : f.h + 'h'), T(TX.naCama)); continue; } }
          if (!junto && r === 0) { await dormirNoite(antes); if (M.visita) M.visita.acordou(); dormiu = true; break; }
          if (junto) {
            if (r === 0 || !chamada) { if (mt().parBriga !== hoje() && umaVez('dormirJ|' + p.id)) somar(p.id, 1); leg(T(TX.lJuntosC)); cobJ(true); for (let i = 0; i < 4; i++) emitir('coracao', cb.x + rnd(0.1, 0.8), 1.0, cb.z - 1.2, { s: 0.15, vy: 0.3, v: 1.8 }); await esperar(1800); leg(''); }
            else {
              await cena(async () => {
                cobJ(true); leg(T(TX.lNamora)); ANIM.push(() => { if (Math.random() < 0.2) emitir('coracao', cb.x + rnd(0, 1.0), 0.95, cb.z - rnd(0.6, 1.4), { s: rnd(0.12, 0.2), vy: rnd(0.3, 0.5), v: 2 }); });
                await esperar(3600); leg('');
              });
              camCama(); if (umaVez('namorar|' + p.id)) somar(p.id, 3); mt().noiteBoa = hoje() + 1; noiteBoa = true;
              if (p.vis) { p.romance(); if (p.namorou) p.namorou(); } else try { if (M.fam && M.fam.namorou) M.fam.namorou(p); } catch (e) { console.warn('[Casa] família:', e); }   // (8.0.58) noivos ou casados: o 1% (a gravidez ou, com o mesmo gênero, o pedido de adoção: familia.js)
            }
            await dormirNoite(antes); if (p.vis) p.acordou(); dormiu = true; break;
          }
          // chamar quem mora junto
          if (mt().camaNao === hoje()) { await falar('mtPar', T(TX.deNovo)); calar(); continue; }
          if (!bem(p) || p.amigo) { await falar('mtPar', t(pick(pes(p).recusa))); calar(); recusou = true; continue; }
          const K = Rr.mtCasaPar || {}; if (!K.cama) continue;
          const pt0 = livre(K.cama[0] + 0.55, K.cama[1] + 0.9); try { api.camCena(null); S().cam.snap = true; } catch (e) { /* a câmera da cama mesmo */ } await trazerPar(pt0.x, pt0.z, 1.4);   // (8.1.10) a vista da casa enquanto a pessoa vem: na câmera da cama ela passava com a cabeça na frente da lente
          CP().deitar(); mt().camaVeio = hoje(); camCama();
          await falar('mtPar', t(pes(p).deita)); calar();
        }
      } catch (e) { console.warn('[Casa] cama:', e); }
      finally {
        M.selCena = false; leg('');
        if (!dormiu) { const cp = CP(); if (cp && cp._P && cp._P.preso) { try { soltarPar(); } catch (e) { /* nada */ } } await api.preto(true, 220); cobJ(false); const j2 = J(); zerar(j2); dePe(j2, antes.x, antes.z, antes.yaw); try { api.camCena(null); } catch (e) { /* nada */ } await api.preto(false, 240); }
        gravar();
      }
      if (noiteBoa) { await esperar(300); await falar('jog', T(TX.noiteBoa)); calar(); }
    }

    // ================================================================================================= A FESTA
    const festaPend = () => { const f = mt().festa; return f && !f.feita ? f : null; };
    const quandoTxt = (f) => { const k = f.dia - hoje(), h = C.hh ? C.hh(f.h) : f.h + 'h'; return k >= 0 && k <= 2 ? t([TX.fHoje, TX.fAmanha, TX.fDepois][k], h).toLowerCase() : t(TX.fDia, f.dia, h); };   // (8.0.50) "hoje às 20:00" em vez de "dia 13"
    const LZ = () => (M.lazer && M.lazer._fns ? M.lazer._fns : null);
    async function marcarFesta() {
      const m = mt(), d = dd(), nv = clamp(m.casa | 0, 0, 3), cap = CAP_FESTA[nv], f0 = festaPend();
      if (f0) {
        const r = await C.card({ tit: T(TX.fTit), txt: t(TX.fJa, quandoTxt(f0)), ops: [{ t: T(TX.fManter), pri: true }, { t: T(TX.fDesm) }] });
        if (r === 1) { for (const c of f0.conv || []) if (c.tipo === 'amigo') somar(c.id, -1); m.festa = null; gravar(); await C.avisoCard(T(TX.fDesmOk), T(TX.fTit)); }
        return;
      }
      const lz = LZ(); if (!lz || !lz.selecionar || !lz.zapConvite) { await C.avisoCard(T(TX.gSem)); return; }
      const H = 20, dias = []; if (d.hora < H - 0.5) dias.push(0); dias.push(1, 2);
      const r = await C.card({ tit: T(TX.fTit), txt: t(TX.fQuando, cap), ops: dias.map((k, i) => ({ t: t([TX.fHoje, TX.fAmanha, TX.fDepois][k], C.hh ? C.hh(H) : H + 'h'), pri: i === 0 })).concat([{ t: T(TX.cancelar) }]) });
      if (r < 0 || r >= dias.length) return; const k = dias[r], dia = (d.dia | 0) + k;
      try { if (M.lazer.TX) M.lazer.TX.festa = TX.fNome; } catch (e) { /* nada */ }   // (o nome do grupo do Zap Zap: o lazerMetro.js procura TX[tipo])
      const pp = par(), esc = await lz.selecionar('festa', H, { max: cap, tit: t(TX.fSel, cap), sem: pp ? [pp.id] : [], resto: T(TX.fResto) }); if (!esc || !esc.length) return;
      const minha = t(pick(TX.fMinha), T(TX.fQ[k]), C.hh ? C.hh(H) : H + 'h');
      try { await lz.zapConvite('festa', H, esc, { minha, fala: () => T(pick(TX.fResp)) }); } catch (e) { console.warn('[Casa] convite:', e); }
      let vespera = false; try { const I = C.info && C.info(); vespera = !!(I && I.jogo && I.jogo.dia === dia + 1); } catch (e) { vespera = false; }
      m.festa = { dia, h: H, vespera, conv: esc.map((c) => ({ tipo: c.tipo, id: c.id, nome: c.nome, sem: c.c && c.c.sem != null ? c.c.sem : null, f: c.c ? !!c.c.f : null })) };
      gravar(); await C.avisoCard(t(TX.fMarcada, quandoTxt(m.festa), esc.length) + (vespera ? '\n' + T(TX.fJogo) : ''), T(TX.fTit));
    }
    function boneco(c) {                                                    // um convidado: a aparência de amigo (lazerMetro.js apAmigo) ou do contato
      const lz = LZ(); let ap = null, f = false;
      try { if (c.tipo === 'amigo' && lz && lz.apAmigo) { ap = lz.apAmigo(c.id); f = !!(lz.NIVEL_AMIGO && lz.NIVEL_AMIGO[c.id] && lz.NIVEL_AMIGO[c.id].f); } } catch (e) { ap = null; }
      if (!ap && c.tipo === 'jog' && c.sem != null) { f = !!c.f; ap = aparenciaDoJogador(c.sem, f ? 'F' : 'M'); }   // (8.1.5) o colega de time com a cara dele
      if (!ap) { f = c.f == null ? Math.random() < 0.4 : !!c.f; ap = api.apFixa(c.sem != null ? c.sem : (C.semDe ? C.semDe('festa|' + c.nome) : 7), f ? 'F' : 'M'); }
      const A = api.criarNPCFixo(ap, f, 1, pick(CORES_ROUPA)); A.tipo = 'cena'; A._fs = Math.random() * 6; M.temp.push(A); return A;
    }
    // pontos livres numa roda em volta de (cx, cz): ninguém em cima de ninguém nem dentro de móvel
    function roda(cx, cz, n, r0) {
      const out = []; let r = r0 || 0.9;
      for (let i = 0; i < n; i++) {
        let q = null;
        for (let tent = 0; tent < 12 && !q; tent++) { const a = (i / n) * Math.PI * 2 + tent * 0.5, rr = r + (tent > 5 ? 0.5 : 0); const c = livre(cx + Math.cos(a) * rr, cz + Math.sin(a) * rr); if (out.every((o) => Math.hypot(o.x - c.x, o.z - c.z) > 0.7)) q = c; }
        out.push(q || livre(cx + rnd(-1.5, 1.5), cz + rnd(-1.5, 1.5)));
      }
      return out;
    }
    const olhar = (A, x, z) => { A.yaw = A.yawAlvo = yawPara(x - A.x, z - A.z); };
    function arrumar(L, cx, cz, r0, pose) { const P = roda(cx, cz, L.length, r0); L.forEach((A, i) => { dePe(A, P[i].x, P[i].z, 0, typeof pose === 'function' && pose.length === 0 ? pose() : pose); olhar(A, cx, cz); }); }
    async function rodarFesta() {
      const m = mt(), f = festaPend(); if (!f) return; f.feita = true; gravar();
      const Rr = R(), cv = (Rr && Rr.mtCasaV) || {}, nv = clamp(cv.nv != null ? cv.nv : m.casa | 0, 0, 3), j = J(), p = parAqui(), A0 = p ? PA() : null;
      const x0 = j.x, z0 = j.z, y0 = j.yaw, conv = (f.conv || []).slice(0, CAP_FESTA[nv]);
      const sc = cv.sala || { x: (lim().x0 + lim().x1) / 2, z: (lim().z0 + lim().z1) / 2 }, e = (Rr && (Rr.entrada || Rr.saida)) || sc;
      const LEG = TX.fCasa[nv], maos = []; let gente = [];
      const camPisc = (P0) => cam(P0.x - P0.w / 2 - 0.8, 2.6, P0.z + P0.d / 2 + 0.4, P0.x - 0.3, 0.1, P0.z - 0.4);   // (8.0.50, revisor) a piscina da festa vista do deque, como na cena da piscina
      const camPara = (cx, cz, dist) => {   // (8.0.50) a câmera da festa: um ponto livre da casa (sem parede no meio, longe de qualquer corpo), o mais longe possível da roda, alto, olhando para baixo
        const n = nav(), L = lim(), povo = gente.concat([j]).concat(A0 ? [A0] : []).filter((A) => A && A.visible !== false);
        if (povo.length) { let mx = 0, mz = 0; for (const A of povo) { mx += A.x / povo.length; mz += A.z / povo.length; } cx = (cx + mx) / 2; cz = (cz + mz) / 2; }   // (mira entre quem está na cena e o ponto dela: a churrasqueira, a piscina, as caixas)
        const ok = (x, z) => x > L.x0 + 0.2 && x < L.x1 - 0.2 && z > L.z0 + 0.2 && z < L.z1 - 0.2 && (!n || !n.livre || n.livre(x, z));
        let best = null, bs = -1;
        for (const [folga, semGente] of [[1.3, true], [1.0, true], [1.3, false], [1.0, false], [0.75, false]]) { if (best) break; for (const d of [3.6, 3.1, 2.6, 2.1]) for (let a = 0; a < 16; a++) {
          const an = (a / 16) * Math.PI * 2, px = cx + Math.cos(an) * d, pz = cz + Math.sin(an) * d; if (!ok(px, pz)) continue;
          if (povo.some((A) => Math.hypot(A.x - px, A.z - pz) < folga)) continue;
          let vis = true; for (let u = 0.08; u < 1 && vis; u += 0.08) { const qx = px + (cx - px) * u, qz = pz + (cz - pz) * u; if (Math.hypot(qx - cx, qz - cz) < 1.1) break; if (!ok(qx, qz) || (semGente && povo.some((A) => Math.hypot(A.x - qx, A.z - qz) < 0.4))) vis = false; }   // (ninguém entre a câmera e a roda)
          if (!vis) continue; const sc = d + (Math.sin(an) > 0 ? 0.3 : 0); if (sc > bs) { bs = sc; best = [px, pz, d]; }   // (um pouco de preferência para o lado de baixo da tela, de onde o jogo é visto)
          } }
        if (!best) { cam(cx, 4.2, cz + 1.3, cx, 0.4, cz); return; }   // (sem ponto bom: de cima, que nunca fica dentro de uma cabeça)
        cam(best[0], best[2] > 2.8 ? 2.5 : 2.25, best[1], cx, 0.85, cz);
      };
      await cena(async () => {
        await api.preto(true, 400);
        gente = conv.map(boneco); if (A0) { CP().prender(true); zerar(A0); }
        const todos = () => gente.concat(A0 ? [A0] : []);
        // 1 · a chegada (pela porta / o portão)
        const ent = livre(e.x, e.z - 1.0); dePe(j, ent.x, ent.z, NORTE, POSE.acena); if (A0) dePe(A0, ent.x + 0.7, ent.z, NORTE, POSE.acena);
        const P1 = roda(ent.x, ent.z - 1.4, gente.length, 0.7); gente.forEach((A, i) => { dePe(A, P1[i].x, P1[i].z, 0, i % 2 ? POSE.acena : POSE.conversa); olhar(A, ent.x, ent.z); });
        if (nv === 0) { const itens = [[0.36, 0.05, 0.36, 0xd8b070], [0.12, 0.3, 0.12, 0xc8202e], [0.3, 0.22, 0.2, 0x2a2e36]]; gente.slice(0, 3).forEach((A, i) => { const [w, h, d0, cor] = itens[i], f = [Math.cos(A.yaw), -Math.sin(A.yaw)]; maos.push(caixa3d(w, h, d0, cor, A.x + f[0] * 0.28, 0.95, A.z + f[1] * 0.28)); A.poseFn = POSE.brinde; }); }   // (8.0.50, revisor) a legenda fala da pizza, do refrigerante e da caixa de som
        if (nv === 3) focos(true, ent.x, ent.z - 1.4, 1.2);
        cam(ent.x + 0.6, 3.0, ent.z - 3.8, ent.x, 0.9, ent.z - 0.9); leg(T(TX.fChegam) + '\n' + T(LEG[0])); await api.preto(false, 400); await esperar(3600);   // (8.0.50, revisor) a chegada vista de dentro da casa, alta, de frente para a porta
        // 2 · o momento da casa
        await api.preto(true, 260); for (const o of maos) if (o && o.parent) o.parent.remove(o);   // (o que veio na mão fica fora do quadro depois da chegada)
        if (nv === 0) { const cx = cv.caixas || [], s0 = cx.slice(0, Math.min(cx.length, gente.length)); s0.forEach(([x, z, h], i) => senta(gente[i], x, z, h, yawPara(sc.x - x, sc.z - z), POSE.conversa)); arrumar(gente.slice(s0.length).concat([j]).concat(A0 ? [A0] : []), sc.x, sc.z, 0.8, POSE.conversa); const mc = s0.length ? s0.reduce((a, q) => [a[0] + q[0] / s0.length, a[1] + q[1] / s0.length], [0, 0]) : [sc.x, sc.z]; camPara(mc[0], mc[1], 2.6, 2.2); }
        else if (nv === 1) { const sofa = (S().assentos || []).filter((a) => a.tipo === 'sofa' && !a.ocupado), q = sofa.slice(0, Math.max(0, gente.length - 1)); q.forEach((a, i) => senta(gente[i], a.x, a.z, a.h || 0.46, Math.atan2(-a.fz, a.fx), POSE.palma)); const resto = gente.slice(q.length); arrumar(resto, sc.x, sc.z, 0.7, POSE.mic); dePe(j, sc.x - 0.6, sc.z + 0.9, 0, POSE.palma); olhar(j, sc.x, sc.z); if (A0) { dePe(A0, sc.x + 0.6, sc.z + 0.9, 0, POSE.palma); olhar(A0, sc.x, sc.z); } camPara(sc.x, sc.z, 2.8, 2.1, -1); }
        else if (nv === 2) { const Q = cv.quintal || sc, ch = Q.churr || [Q.x, Q.z]; arrumar(todos().concat([j]), ch[0] - 1.0, ch[1] + 0.9, 1.0, POSE.conversa); gente[0] && (gente[0].poseFn = POSE.churras); ANIM.push(() => { if (Math.random() < 0.3) emitir('vapor', ch[0] + rnd(-0.2, 0.2), 1.6, ch[1] + rnd(-0.2, 0.2), { s: 0.4, vy: 0.5, v: 2, op: 0.35, cresce: 1.2, cor: 0xb8bcc4 }); }); camPara(ch[0] - 1.0, ch[1] + 0.9, 3.0, 2.4, -1); }
        else { const P0 = cv.piscina || sc, n = Math.min(3, gente.length); for (let i = 0; i < n; i++) { dePe(gente[i], P0.x + rnd(-0.6, 0.6), P0.z - 1.2 + i * 1.1, i % 2 ? NORTE : SUL, POSE.nado); gente[i].y = -0.8; } arrumar(gente.slice(n).concat([j]).concat(A0 ? [A0] : []), P0.x - P0.w / 2 - 1.0, P0.z - 0.9, 0.9, POSE.palma);
          ANIM.push(() => { for (let i = 0; i < n; i++) { gente[i].y = -0.8; if (Math.random() < 0.12) emitir('gota', gente[i].x + rnd(-0.3, 0.3), 0.2, gente[i].z, { s: 0.06, vy: rnd(0.8, 1.4), g: 4, vx: rnd(-0.4, 0.4), vz: rnd(-0.4, 0.4), v: 0.6 }); } }); camPisc(P0); }
        leg(T(LEG[nv === 3 ? 2 : 1])); await api.preto(false, 300); await esperar(3800);   // (8.0.50) na mansão o 2º plano é a piscina
        // 3 · a pista: todo mundo dançando (na mansão com os focos coloridos)
        await api.preto(true, 260); for (const A of gente) A.y = 0; ANIM.length = 0;
        if (nv === 0) { arrumar(todos().concat([j]), sc.x, sc.z, 0.8, POSE.shh); camPara(sc.x, sc.z, 2.4, 2.0); leg(T(LEG[2])); for (let i = 0; i < 3; i++) setTimeout(() => { try { if (typeof Som !== 'undefined' && Som.quique) Som.quique(0.8); } catch (er) { /* nada */ } }, 300 + i * 260); }
        else if (nv === 1) { const b = cv.balcao || sc; arrumar(todos().concat([j]), b.x, b.z + 0.9, 0.85, POSE.brinde); camPara(b.x, b.z + 0.9, 2.6, 2.1); leg(T(LEG[2])); }
        else if (nv === 2) { const Q = cv.quintal || sc, g0 = Q.gol || [Q.x, Q.z]; arrumar(todos().concat([j]), g0[0], g0[1] - 1.3, 1.1, POSE.palma); { const k0 = gente[0] || j, bx = (k0.x + g0[0]) / 2, bz = (k0.z + g0[1] - 1.3) / 2, b = caixa3d(0.2, 0.2, 0.2, 0xf4f4f0, bx, 0, bz); ANIM.push(() => { if (b) { b.position.y = 0.1 + Math.abs(Math.sin(agora() * 5)) * 0.35; b.rotation.y += 0.08; } }); } camPara(g0[0], g0[1] - 1.3, 3.0, 2.3); leg(T(LEG[2])); }
        else { arrumar(todos().concat([j]), sc.x, sc.z, 1.0, POSE.danca); focos(true, sc.x, sc.z, 1.4); camPara(sc.x, sc.z, 3.0, 2.5); leg(T(LEG[1])); }
        await api.preto(false, 300); await esperar(3600);
        // 4 · o fim da noite
        await api.preto(true, 260); focos(false);
        if (nv === 3) { const P0 = cv.piscina || sc; for (let i = 0; i < Math.min(4, gente.length); i++) { dePe(gente[i], P0.x + rnd(-0.6, 0.6), P0.z - 1.5 + i * 0.9, NORTE, POSE.nado); gente[i].y = -0.8; } arrumar(gente.slice(4).concat([j]).concat(A0 ? [A0] : []), P0.x - P0.w / 2 - 1.0, P0.z - 0.9, 0.9, POSE.palma); ANIM.push(() => { for (let i = 0; i < Math.min(4, gente.length); i++) gente[i].y = -0.8; if (Math.random() < 0.3) emitir('confete', P0.x + rnd(-1.5, 1.5), 2.4, P0.z + rnd(-2, 2), { s: 0.08, vy: -0.6, v: 2.5, cor: pick([0xff4fa0, 0x4fd8ff, 0xffd84f, 0x7aff6a]) }); }); camPisc(P0); leg(T(LEG[3])); }
        else if (nv === 0) { const cxP = sc.x, czP = sc.z; caixa3d(0.42, 0.04, 0.42, 0xd8b070, cxP, 0, czP); caixa3d(0.3, 0.02, 0.3, 0xe8742a, cxP, 0.04, czP); const P = roda(cxP, czP, todos().length + 1, 0.75); todos().concat([j]).forEach((A, i) => { senta(A, P[i].x, P[i].z, 0.06, yawPara(cxP - P[i].x, czP - P[i].z), POSE.come); }); camPara(cxP, czP, 2.2, 2.0); leg(T(LEG[3])); }
        else { const c2 = nv === 1 ? (cv.janela || sc) : (cv.quintal && cv.quintal.mesa ? { x: cv.quintal.mesa[0], z: cv.quintal.mesa[1] } : sc); arrumar(todos().concat([j]), c2.x, c2.z + 0.4, 0.9, POSE.conversa); camPara(c2.x, c2.z + 0.4, 2.8, 2.1); leg(T(LEG[3])); }
        await api.preto(false, 300); await esperar(3600);
        await api.preto(true, 400);
      });
      try { C.soltarTemp(); } catch (e) { /* nada */ }
      j.y = 0; dePe(j, x0, z0, y0); if (A0) { A0.y = 0; soltarPar(); }
      // as consequências: corações com quem veio, a saúde, a disciplina (véspera de jogo), a madrugada e a imprensa
      const seguida = hoje() - (m.festaUlt == null ? -99 : m.festaUlt) < 5; m.festaUlt = hoje();   // (8.0.50, revisor) festa todo dia não vira fábrica de corações
      for (const c of conv) if (c.tipo === 'amigo') somar(c.id, seguida ? 1 : 3); if (p) somar(p.id, seguida ? 1 : 2);
      esp('saudavel', -3, 'festa em casa'); esp('tranquilo', 2, 'festa com os amigos'); if (f.vespera) esp('disciplinado', -4, 'festa na véspera de jogo');
      const d = dd(); passar(Math.max(0.5, 25.5 - (d.hora || 20)));
      if (Math.random() < 0.2) m.festaImp = { dia: dd().dia | 0, vespera: !!f.vespera }; m.festa = null; gravar();
      await api.preto(false, 400); await C.avisoCard(T(TX.fFim), T(TX.fTit)); await dormirNoite({ x: x0, z: z0, yaw: y0 });   // (8.0.50) depois da festa, cama: sem isso o aviso de "já é tarde" do metropole fechava a casa às 01:30
    }
    // a festa que ele perdeu (não estava em casa na hora): os convidados ficam chateados
    async function festaPerdida() {
      const m = mt(), f = festaPend(), d = dd(); if (!f) return false;
      if (!((d.dia | 0) > f.dia || ((d.dia | 0) === f.dia && d.hora >= 22.5))) return false;
      for (const c of f.conv || []) if (c.tipo === 'amigo') somar(c.id, -2); m.festa = null; gravar();
      await C.avisoCard(T(TX.fPerdeu), T(TX.fTit)); return true;
    }
    // a imprensa da "farra" (no mapa, no dia seguinte, depois das 8h)
    async function imprensaFesta() {
      const m = mt(), e = m.festaImp, d = dd(); if (!e || (d.dia | 0) < e.dia || d.hora < 8) return false;
      m.festaImp = null; gravar();
      const r = await C.card({ tit: T(TX.iTit), txt: T(TX.iTxt), ops: [{ t: T(TX.iAtender), pri: true }, { t: T(TX.iFugir) }] });
      if (r !== 0) { esp('tranquilo', -3, 'fugiu da imprensa'); esp('confiante', -2, 'fugiu da imprensa'); gravar(); await C.avisoCard(t(TX.iFugiu), T(TX.iTit)); return true; }
      const sb = C.SB && C.SB(); if (!sb || !sb.entrevistaExtra) return true;
      const ids = [e.vespera ? 'casa_festa2' : 'casa_festa1', 'casa_festa3'];
      try { await api.preto(true, 400); await C.fechar(); await sb.entrevistaExtra(SITS, ids, 'zonaMista'); } catch (er) { console.warn('[Casa] entrevista:', er); }
      passar(0.5); gravar(); M.ocupado = false; await C.abrirMapa(); M.ocupado = true;
      return true;
    }
    async function eventoMapa() { if (await festaPerdida()) return true; if (await imprensaFesta()) return true; return false; }

    // ================================================================================================= A SURPRESA de quem mora junto
    const V = { tentou: false };
    function podeSurpresa() {
      const m = mt(), p = parAqui(), A = PA(); if (!p || p.vis || !A || A.deitado || A.sentado && A.assento > 0.7) return false;
      if (hoje() - (m.surpDia == null ? -99 : m.surpDia) < 4) return false; if (amz(p.id) < 40 || m.parBriga === hoje()) return false;
      const h = dd().hora; return h >= 7 && h < 22.5;
    }
    const meioPreco = (L, tier) => { const n = L.length; if (!n) return null; const a = tier === 'raro' ? Math.floor(n * 0.9) : tier === 'caro' ? Math.floor(n * 0.6) : 0, b = tier === 'raro' ? n : tier === 'caro' ? Math.max(a + 1, Math.floor(n * 0.9)) : Math.max(1, Math.floor(n * 0.6)); return L[a + Math.floor(Math.random() * Math.max(1, b - a))]; };
    function iconeChuteira(c) { const cv = document.createElement('canvas'); cv.width = 24; cv.height = 16; const g = cv.getContext('2d'), p = (cor, x, y, w, h) => { g.fillStyle = cor; g.fillRect(x, y, w, h); }; p('#0c1420', 2, 3, 13, 9); p('#0c1420', 2, 8, 21, 6); p(c.base, 3, 4, 11, 8); p(c.base, 3, 9, 19, 4); p(c.det, 6, 6, 8, 2); p(c.det, 10, 10, 9, 1); p(c.sola || '#2a2a2e', 3, 12, 19, 1); for (let i = 0; i < 4; i++) p('#c9ced4', 5 + i * 5, 13, 2, 1); return cv; }
    function iconePrato(cor) { const cv = document.createElement('canvas'); cv.width = 24; cv.height = 16; const g = cv.getContext('2d'), p = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }; p('#0c1420', 1, 9, 22, 6); p('#f4f4f0', 2, 10, 20, 4); p('#c9ced4', 4, 13, 16, 1); p(cor, 6, 4, 12, 7); p('#fff2b0', 8, 5, 3, 2); p('#d8e0e8', 10, 0, 1, 3); p('#d8e0e8', 13, 1, 1, 3); return cv; }
    const ampliar = (cv, w) => { cv.style.cssText = 'display:block;margin:4px auto 6px;width:' + w + 'px;height:auto;image-rendering:pixelated'; return cv; };
    function sortearPresente(p) {
      const x = Math.random(), tier = x < 0.8 ? 'medio' : x < 0.95 ? 'caro' : 'raro', d = dd(), tipos = [];
      const RM = M.roupas, f = fem();
      let roupas = []; try { if (RM && RM.roupas) { const tem = RM.minhas ? RM.minhas() : []; roupas = RM.roupas(f).filter((R0) => R0 && R0.loja && !R0.time && !tem.includes(R0.n)).sort((a, b) => (a.preco | 0) - (b.preco | 0)); } } catch (e) { roupas = []; }
      let chut = []; try { const D = d.chuteiras || {}, tem = D.tem || []; chut = (typeof CHUTEIRAS !== 'undefined' ? CHUTEIRAS : []).filter((c) => c.loja && !tem.includes(c.nome)).sort((a, b) => (a.preco | 0) - (b.preco | 0)); } catch (e) { chut = []; }
      if (roupas.length) tipos.push(['roupa', 40]); if (chut.length) tipos.push(['chuteira', 25]); tipos.push(['comida', 35]);
      let v = Math.random() * tipos.reduce((a, q) => a + q[1], 0), tipo = 'comida'; for (const [k, w] of tipos) { v -= w; if (v <= 0) { tipo = k; break; } }
      const nota = tier === 'raro' ? '\n' + T(TX.sRaro) : tier === 'caro' ? '\n' + T(TX.sCaro) : '';
      if (tipo === 'roupa') { const R0 = meioPreco(roupas, tier); return { tela: ampliar((() => { const c = document.createElement('canvas'); c.width = 40; c.height = 48; try { c.getContext('2d').drawImage(RM.iconeRoupa(R0), 0, 0); } catch (e) { /* nada */ } return c; })(), 80), txt: t(TX.sRoupa, p.nome, T(R0.n)) + nota, aplicar: () => { const tem = RM.minhas(); if (!tem.includes(R0.n)) tem.push(R0.n); RM.gravarF2({ roupasLoja: tem }); } }; }
      if (tipo === 'chuteira') { const c = meioPreco(chut, tier); return { tela: ampliar(iconeChuteira(c), 96), txt: t(TX.sChut, p.nome, T(c.nome)) + nota, aplicar: () => {
        const D = d.chuteiras || (d.chuteiras = { tem: [], usando: null }); D.tem = D.tem || []; if (!D.tem.includes(c.nome)) D.tem.push(c.nome);
        try { const ap = PERSONAGEM.aparencia || (PERSONAGEM.aparencia = {}), i = CHUTEIRAS.indexOf(c); if (D.original == null) { const a0 = ap.chuteira, c0 = CHUTEIRAS[a0]; D.original = a0 == null ? -1 : c0 && !c0.loja ? a0 : 0; } if (i >= 0) { ap.chuteira = i; ap.chuteiraNome = c.nome; D.usando = c.nome; } api.refazerJogador(); } catch (e) { /* nada */ } } }; }
      const Lc = pes(p).comida, cm = pick(Lc), pct = tier === 'raro' ? 80 : tier === 'caro' ? 50 : 30, ef = t(TX.sBuffTxt, pct, T(TX.atr[cm.atr]));
      return { tela: ampliar(iconePrato(pick(['#c8552b', '#e8b040', '#8a4a2a', '#4f9a3f'])), 96), txt: t(TX.sComida, p.nome, T(cm.n), ef) + nota, aplicar: () => { try { Espectros.buff({ nome: T(cm.n), atr: { [cm.atr]: pct / 100 }, dia: hoje(), ate: hoje() + 60, jogos: 3, txt: ef }); } catch (e) { console.warn('[Casa] efeito do presente:', e); } } };
    }
    async function surpresa() {
      const p = parAqui(); if (!p) return; const m = mt(), j = J(); m.surpDia = hoje(); gravar();
      M.selCena = true;
      try {
        const alvo = livre(j.x + Math.cos(j.yaw) * 0.95, j.z - Math.sin(j.yaw) * 0.95); await trazerPar(alvo.x, alvo.z, 1.5);
        const A = PA(); olhar(A, j.x, j.z); olhar(j, A.x, A.z); A.poseFn = POSE.palma;
        const mx = (A.x + j.x) / 2, mz = (A.z + j.z) / 2, sx = -(A.z - j.z), sz = A.x - j.x, n = Math.hypot(sx, sz) || 1; cam(mx + sx / n * 2.2, 1.55, mz + sz / n * 2.2, mx, 1.15, mz);
        await falar('mtPar', t(pes(p).surp)); calar(); A.poseFn = null;
        const g = sortearPresente(p); try { g.aplicar(); } catch (e) { console.warn('[Casa] presente:', e); } gravar();
        await C.card({ tit: T(TX.sTit), tela: g.tela, txt: g.txt });
        await falar('jog', t(pick(TX.sObrig))); calar(); somar(p.id, 1);
      } catch (e) { console.warn('[Casa] surpresa:', e); }
      finally { try { api.camCena(null); } catch (e) { /* nada */ } M.selCena = false; soltarPar(); }
    }
    // a cada quadro em casa: a festa na hora (com ele em casa) e a surpresa logo depois de chegar
    function vigiar() {
      const s = S(); if (s.modo !== 'livre' || M.ocupado || M.selCena) return;
      const f = festaPend(), d = dd();
      if (f && (d.dia | 0) === f.dia && d.hora >= f.h - 0.05 && d.hora < 22.5 && C.acao) { C.acao(rodarFesta)(); return; }
      const cp = CP(), P = cp && cp._P; if (!V.tentou && P && P.tEnt > 2.5 && P.tEnt < 14 && C.acao) { V.tentou = true; if (podeSurpresa() && Math.random() < 0.3) C.acao(surpresa)(); }
    }

    // ================================================================================================= A CONVERSA (o "Falar" com quem mora junto)
    // (8.0.53, pedido do Herick: "o Falar está SUPER vago") AS CONVERSAS DE VERDADE (conversasCasa.js): 20 por pessoa, cada uma com as
    //   suas três respostas e a reação a cada resposta; duas por dia, como na cidadezinha (depois disso ela/ele só puxa um assunto solto,
    //   sem resposta). As últimas 10 não se repetem (metro.convCasa[id]). Fechar sem responder não conta nem mexe nos corações.
    let CC = null; try { Fases.carregar('conversasCasa').then((m) => { CC = m || null; }, () => {}); } catch (e) { /* sem o arquivo: o jeito antigo */ }
    // (9.11.0, pedido do Herick) QUEM MORA JUNTO COMENTA O BICHO ADOTADO: a primeira vez para cada bicho, com duas respostas; depois, um caso curto a cada 6 dias ou mais. metro.bichoFala = { id do par: { v: [bichos já comentados], d: o dia, n } }
    let BI = null; try { Fases.carregar('bichos').then((m) => { BI = m || null; }, () => {}); } catch (e) { /* sem os bichos */ }
    const XB = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
    const BIX = {
      cao: [XB('{0} já sabe a hora em que você chega. Fica ali, olhando para a porta.', '{0} already knows what time you get home. Just sits there staring at the door.', '{0} ya sabe a qué hora llegas. Se sienta a mirar la puerta.', '{0} sa già a che ora arrivi. Sta lì a guardare la porta.', '{0} connaît déjà l’heure de ton retour. Toujours là, à fixer la porte.'), XB('Eu falei "não" para {0} dez vezes hoje. {0} achou que era o nome.', 'I said "no" to {0} ten times today. {0} thought it was a name.', 'Hoy le dije "no" a {0} diez veces. {0} creyó que era su nombre.', 'Oggi ho detto "no" a {0} dieci volte. {0} ha creduto che fosse il suo nome.', 'J’ai dit « non » à {0} dix fois aujourd’hui. {0} a cru que c’était son nom.')],
      gato: [XB('{0} dormiu na sua camisa. Eu não tive coragem de tirar.', '{0} fell asleep on your shirt. I didn’t have the heart to move it.', '{0} se durmió sobre tu camiseta. No tuve corazón para moverla.', '{0} ha dormito sulla tua maglia. Non ho avuto il coraggio di toglierla.', '{0} a dormi sur ton maillot. Je n’ai pas eu le cœur de l’enlever.'), XB('{0} me olhou por cinco minutos sem piscar. Acho que eu perdi.', '{0} stared at me for five minutes without blinking. I think I lost.', '{0} me miró cinco minutos sin pestañear. Creo que perdí.', '{0} mi ha fissato cinque minuti senza battere ciglio. Credo di aver perso.', '{0} m’a regardé pendant cinq minutes sans cligner. Je crois que j’ai perdu.')],
      tudo: [XB('Comprei um brinquedo para {0}. {0} preferiu a caixa.', 'I bought {0} a toy. {0} preferred the box.', 'Le compré un juguete a {0}. {0} prefirió la caja.', 'Ho comprato un giocattolo a {0}. {0} ha preferito la scatola.', 'J’ai acheté un jouet pour {0}. {0} a préféré le carton.'), XB('Com {0} a casa tem mais pelo e menos silêncio.', 'With {0} around there’s more fur and less silence.', 'Con {0} en casa hay más pelo y menos silencio.', 'Con {0} in casa ci sono più peli e meno silenzio.', 'Avec {0}, il y a plus de poils et moins de silence.')],
      novo: XB('Então quer dizer que agora somos nós e {0}. Quem dá a comida de manhã?', 'So now it’s us and {0}. Who’s on breakfast duty?', 'O sea que ahora somos nosotros y {0}. ¿Quién le da de comer por la mañana?', 'Quindi adesso siamo noi e {0}. Chi pensa alla pappa del mattino?', 'Alors maintenant, c’est nous et {0}. Qui s’occupe de la gamelle le matin ?'),
      r: [XB('Eu dou. E você dá o carinho.', 'I will. You handle the cuddles.', 'Yo. Y tú le das los mimos.', 'Io. Tu pensi alle coccole.', 'Moi. Et toi, les câlins.'), XB('A gente reveza. Um dia cada um.', 'We’ll take turns. One day each.', 'Nos turnamos. Un día cada uno.', 'Facciamo a turno. Un giorno a testa.', 'Chacun son tour. Un jour sur deux.')],
      rea: [XB('Fechado. Eu fiquei com a parte boa.', 'Deal. I got the good part.', 'Trato hecho. Me quedé con la mejor parte.', 'Affare fatto. A me la parte bella.', 'Marché conclu. J’ai eu la bonne part.'), XB('Combinado. Vou colar um papel na geladeira, senão {0} come duas vezes.', 'Agreed. I’ll put a note on the fridge, or {0} will eat twice.', 'De acuerdo. Pego un papel en la heladera, si no {0} come dos veces.', 'D’accordo. Metto un biglietto sul frigo, sennò {0} mangia due volte.', 'D’accord. Je mets un mot sur le frigo, sinon {0} mangera deux fois.')],
    };
    async function falarDoBicho(p) {
      if (!BI || !BI.lista) return false; const L = BI.lista(api.S().dados).filter((b) => b && b.nome); if (!L.length) return false;
      const m = mt(), F = (m.bichoFala = m.bichoFala || {}), q = (F[p.id] = F[p.id] || { v: [], d: -9, n: 0 }), ch = (b) => b.id || b.nome, novo0 = L.filter((b) => !q.v.includes(ch(b))), novo = novo0.find((b) => hoje() - (b.desde | 0) <= 10); if (q.d === hoje()) return false; if (!novo) for (const b of novo0) q.v.push(ch(b));   // bicho antigo não é novidade: vai direto para os casos curtos
      if (novo) {
        await falar('mtPar', t(BIX.novo, novo.nome)); calar(); const e = await Escolha.mostrar('', BIX.r.map((x) => t(x))), i = e === 1 ? 1 : 0; calar(); await falar('jog', t(BIX.r[i])); await falar('mtPar', t(BIX.rea[i], novo.nome)); calar(); q.v.push(ch(novo)); q.d = hoje(); somar(p.id, 1); gravar(); return true;
      }
      if (hoje() - q.d < 6 || Math.random() < 0.5) return false; const b = pick(L), R = BI.RACA && (BI.RACA[b.raca] || (typeof BI.RACA === 'function' ? BI.RACA(b.raca) : null)), X0 = (BIX[R && R.esp] || []).concat(BIX.tudo); q.n = (q.n | 0) + 1; q.d = hoje(); await falar('mtPar', t(X0[q.n % X0.length], b.nome)); calar(); gravar(); return true;
    }
    async function conversar() {
      const p = par(); if (!p) return;
      try { if (M.fam && M.fam.aoConversar && await M.fam.aoConversar(p)) return; } catch (e) { console.warn('[Casa] família:', e); }   // (8.0.58) com 200 corações e o anel: o pedido; noivos: o planejamento do casamento (familia.js)
      try { if (api.relOrigem && await api.relOrigem(p.id, 'mtPar')) return; } catch (e) { console.warn('[Casa] origem:', e); }   // (8.1.8) quem começou como amante lembra disso de vez em quando (relacoes.js)
      const m = mt(); if (!m.papoPar || m.papoPar.dia !== hoje()) m.papoPar = { dia: hoje(), n: 0 };
      const A = PA(), j = J(); if (A && !A.deitado && !A.sentado) olhar(A, j.x, j.z); if (A) olhar(j, A.x, A.z);
      try { const RL = api.S().rel, fr = RL && RL.frieza ? RL.frieza(p.id) : null; if (fr) { await falar('mtPar', fr); m.friaHoje = hoje(); } } catch (e) { /* sem as relações */ }   // (9.11.0) o par que está distante
      try { if (m.friaHoje !== hoje() && await falarDoBicho(p)) return; } catch (e) { console.warn('[Casa] bicho:', e); }   // (9.11.0) o bicho que veio morar com vocês
      const L = CC && CC.CONV ? CC.CONV[p.id] || CC.CONV.lucia : null;
      if (!L || m.papoPar.n >= 2) {                                         // o dia de conversa acabou: só o assunto solto (o de antes, sem resposta)
        let ln = ''; try { ln = M.falasPar ? M.falasPar.conversar(p.id, { voltou: CP() && CP().voltou ? CP().voltou() : null }) : ''; } catch (e) { ln = ''; }
        await falar('mtPar', ln || t(pick(pes(p).tv))); calar(); return;
      }
      const us = (m.convCasa = m.convCasa || {})[p.id] = (m.convCasa[p.id] || []).filter((q) => q < L.length), livres = L.map((_, i) => i).filter((i) => !us.includes(i));
      const i = pick(livres.length ? livres : L.map((_, q) => q)), cv = L[i];
      await falar('mtPar', t(cv.q)); calar();
      const r = await C.card({ tit: T(TX.responder), txt: p.nome + ': ' + t(cv.q), ops: cv.r.map((x, q) => ({ t: t(x), pri: q === 0 })).concat(api.relTermina && api.relTermina() ? [{ t: api.relTxt() }] : []) });
      if (r === 3) { const RL = api.S().rel; if (RL) await RL.terminarEmCasa(); return; }   // (8.1.8) terminar por conta própria: a conversa, a mala e a porta
      if (!(r >= 0 && r <= 2)) return;                                     // fechou sem responder: nada muda
      await falar('mtPar', t(cv.rea[r])); calar();
      us.push(i); while (us.length > 10) us.shift(); m.papoPar.n++;
      if (r === 2) { try { const RL = api.S().rel; if (RL && RL.grosseria) RL.grosseria(p.id); } catch (e) { /* sem as relações */ } somar(p.id, -4); m.parBriga = hoje(); esp('humilde', -1.5, 'grosso com quem mora junto'); esp('tranquilo', -1, 'grosso com quem mora junto'); try { api.mariposa('lembra', p.id); } catch (e) { /* sem o aviso */ } }   // (a briga: hoje ela/ele não vem para a cama nem para o banho)
      else somar(p.id, r === 0 ? 2 : 1);
      gravar();
    }

    // ================================================================================================= o que o metropole.js chama
    function montar(B, CV) {
      if (!B || !CV) return; B.R.mtCasaV = CV; const nv = CV.nv | 0;
      if (CV.trofeu) B.ac(CV.trofeu.x, CV.trofeu.z, 0.95, () => T(nv === 0 ? TX.aTrofCx : TX.aTrof), trofeus);
      if (CV.guarda) B.ac(CV.guarda.ax != null ? CV.guarda.ax : CV.guarda.x, CV.guarda.z, 0.95, () => T(TX.aGuarda), guardaRoupa);
      if (CV.tv) B.ac(CV.tv.x, CV.tv.z, 0.95, () => T(TX.aTv), assistirTV);
      if (CV.festa) B.ac(CV.festa.x, CV.festa.z, 1.0, () => T(festaPend() ? TX.aFestaM : TX.aFesta), marcarFesta);
      if (CV.piscina) B.ac(CV.piscina.x - CV.piscina.w / 2 - 0.5, CV.piscina.z + 0.9, 1.1, () => T(TX.aPiscina), piscina);
    }
    function entrou() { V.tentou = false; }
    function saiu() { ANIM.length = 0; limparFX(); }
    return { montar, nTrofeus, listaTrofeus, geladeira, banho: (tipo) => banho(tipo || 'chuveiro'), cama, conversar, tick, eventoMapa, entrou, saiu, piscina, assistirTV, guardaRoupa, trofeus, marcarFesta, rodarFesta, surpresa, _sortear: sortearPresente, _TX: TX, _PES: PES, _SITS: SITS,
      // (8.0.58) O KIT DAS CENAS EM CASA para o familia.js (o pedido, o anúncio, a adoção, o berço): a mesma cena, câmera, quem mora junto e os corações
      _k: { cena, cam, camVer, dePe, senta, zerar, emitir, trazerPar, PA, parAqui, livre, nav, J, R, lim, CP, POSE } };
  }

  window.FutebolJS.registrarFase({ id: 'casaVida', nome: 'A casa do jogador com vida', nucleoMinimo: '8.0.50', iniciar: async () => {}, criar, _tx: TX });
})();
