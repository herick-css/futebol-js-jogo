/* =====================================================================
   FUTEBOL JS · fimdesemana.js · (7.6.12) O FIM DE SEMANA DA LÚCIA (arquivo SEPARADO, como pagode.js / namoro.js)
   ---------------------------------------------------------------------
   - Sábado e domingo o café NÃO abre (cidade.js: cafeAberto). A rotina dela sai direto da hora (como a da semana):
       · 6h30–7h45: acorda e vai a pé para a ACADEMIA (roupa de treino) · 7h45–10h15: treina lá dentro (academia.js põe ela num
         colchonete fazendo abdominal) · volta para casa.
       · SÁBADO 13h30: sai de casa com a cesta e vai para o gramado do outro lado da rua de terra (em frente à casa dela). Estende o
         PANINHO DE PIQUENIQUE, monta o CAVALETE e passa a tarde revezando entre PINTAR (em pé, pincel na mão direita e a paleta na
         esquerda) e COMER no paninho (sentada no chão). 17h30 guarda tudo e volta para casa.
       · DOMINGO: depois da academia fica em casa (a rotina lá dentro é do namoro.js: deitada no sofá, almoço, brincar com o Grão,
         treinar bolos, café da tarde, série, dormir às 22h30).
   - AS 10 PINTURAS: cada sábado ela pinta um quadro (o do 1º sábado, o do 2º...). A tela vai aparecendo AOS POUCOS: primeiro o
     esboço a lápis, depois as camadas de tinta na ordem em que um pintor faria (o fundo, depois as coisas, depois os detalhes),
     só enquanto ela está pintando. Os quadros prontos vão para a parede da casa dela (namoro.js: a galeria).
   - Conversar com ela nesses dias: falas próprias de cada momento (indo para a academia, voltando, lá dentro, montando o piquenique,
     pintando — reage ao quadro e a quanto dele já está pronto — e comendo). As de dentro de casa também moram aqui (namoro.js chama).
   O cidade.js chama: criar(api) uma vez por cidade aberta; tick(dt) todo quadro; alvos(v) na rua; limpar() quando a cidade fecha.
   ===================================================================== */
(function () {
  'use strict';

  // ------------------------------------------------------------------ textos (pt → en, es, it, fr)
  const TRAD = {
    'Falar com a Lúcia': ['Talk to Lúcia', 'Hablar con Lúcia', 'Parla con Lúcia', 'Parler à Lúcia'],
    'Conversar': ['Chat', 'Conversar', 'Chiacchierare', 'Discuter'],
    'Chamar para sair': ['Ask her out', 'Invitarla a salir', 'Chiederle di uscire', 'L’inviter à sortir'],
    'Convidar para jogar': ['Invite to play', 'Invitar a jugar', 'Invitare a giocare', 'Inviter à jouer'],
    'Tchau': ['Bye', 'Chao', 'Ciao', 'Salut'],
    'O que você quer conversar?': ['What do you want to talk about?', '¿De qué quieres hablar?', 'Di cosa vuoi parlare?', 'De quoi tu veux parler ?'],
    'Hoje já conversamos bastante! Amanhã tem mais, tá?': ['We’ve talked a lot today! More tomorrow, okay?', '¡Hoy ya hablamos bastante! Mañana hay más, ¿sí?', 'Oggi abbiamo già parlato tanto! Domani ancora, ok?', 'On a déjà bien discuté aujourd’hui ! Demain on remet ça, d’accord ?'],
    '...Oi.': ['...Hi.', '...Hola.', '...Ciao.', '...Salut.'],
    // ---- indo para a academia / voltando / lá dentro
    'Bom dia, {0}! Fim de semana é dia de academia. Tô indo lá treinar!': ['Good morning, {0}! Weekends are gym days. I’m on my way to train!', '¡Buen día, {0}! El fin de semana es día de gimnasio. ¡Voy a entrenar!', 'Buongiorno, {0}! Il weekend è giorno di palestra. Sto andando ad allenarmi!', 'Bonjour, {0} ! Le week-end, c’est salle de sport. J’y vais m’entraîner !'],
    'Oi! Não dá pra parar muito, senão eu perco o embalo até a academia, haha.': ['Hi! I can’t stop for long or I’ll lose my momentum before the gym, haha.', '¡Hola! No puedo parar mucho, si no pierdo el impulso hasta el gimnasio, jaja.', 'Ciao! Non posso fermarmi tanto, sennò perdo lo slancio prima della palestra, haha.', 'Salut ! Je ne peux pas m’arrêter longtemps, sinon je perds mon élan avant la salle, haha.'],
    'Ufa! Treino pago. Agora é banho e descanso.': ['Phew! Workout done. Now a shower and some rest.', '¡Uf! Entrenamiento hecho. Ahora ducha y descanso.', 'Uff! Allenamento fatto. Ora doccia e riposo.', 'Ouf ! Séance terminée. Maintenant douche et repos.'],
    'Oi, {0}! Tô morta... a Fernanda pegou pesado hoje.': ['Hi, {0}! I’m dead... Fernanda went hard on me today.', '¡Hola, {0}! Estoy muerta... Fernanda se pasó hoy.', 'Ciao, {0}! Sono distrutta... Fernanda oggi ci è andata pesante.', 'Salut, {0} ! Je suis morte... Fernanda ne m’a pas épargnée aujourd’hui.'],
    'Oi, {0}! Me ajuda a contar: ...trinta e um, trinta e dois... pronto, perdi a conta!': ['Hi, {0}! Help me count: ...thirty-one, thirty-two... there, I lost count!', '¡Hola, {0}! Ayúdame a contar: ...treinta y uno, treinta y dos... ¡listo, perdí la cuenta!', 'Ciao, {0}! Aiutami a contare: ...trentuno, trentadue... ecco, ho perso il conto!', 'Salut, {0} ! Aide-moi à compter : ...trente et un, trente-deux... voilà, j’ai perdu le compte !'],
    'Fim de semana é o único tempo que eu tenho pra cuidar de mim. Na semana o café não deixa!': ['The weekend is the only time I have to take care of myself. During the week the café doesn’t let me!', 'El fin de semana es el único tiempo que tengo para cuidarme. ¡Entre semana el café no me deja!', 'Il weekend è l’unico tempo che ho per prendermi cura di me. In settimana il bar non me lo permette!', 'Le week-end, c’est le seul moment où je prends soin de moi. En semaine, le café ne me laisse pas le temps !'],
    'Sabia que a Fernanda me chama de "a moça do café que nunca falta"? Você treina também?': ['Did you know Fernanda calls me "the café girl who never skips"? Do you work out too?', '¿Sabías que Fernanda me llama "la chica del café que nunca falta"? ¿Tú también entrenas?', 'Lo sai che Fernanda mi chiama "la ragazza del bar che non salta mai"? Ti alleni anche tu?', 'Tu savais que Fernanda m’appelle "la fille du café qui ne rate jamais" ? Tu t’entraînes aussi ?'],
    'Treino sim, quando dá!': ['I do, when I can!', '¡Sí, cuando puedo!', 'Sì, quando posso!', 'Oui, quand je peux !'],
    'Então me chama um dia que eu vou junto!': ['Then call me one day and I’ll come along!', '¡Entonces avísame un día y voy contigo!', 'Allora chiamami un giorno e vengo con te!', 'Alors préviens-moi un jour et je viens avec toi !'],
    'Prefiro jogar bola.': ['I’d rather play football.', 'Prefiero jugar a la pelota.', 'Preferisco giocare a pallone.', 'Je préfère jouer au foot.'],
    'Bola também é treino! Mas abdominal eu duvido que você aguente, haha.': ['Football is training too! But I doubt you could handle the sit-ups, haha.', '¡La pelota también es entrenamiento! Pero dudo que aguantes los abdominales, jaja.', 'Anche il pallone è allenamento! Ma dubito che reggeresti gli addominali, haha.', 'Le foot aussi, c’est de l’entraînement ! Mais les abdos, je doute que tu tiennes, haha.'],
    'Academia é coisa de gente fútil.': ['The gym is for shallow people.', 'El gimnasio es cosa de gente superficial.', 'La palestra è roba da gente superficiale.', 'La salle de sport, c’est pour les gens superficiels.'],
    'Ah... pra mim é saúde. Mas tudo bem.': ['Oh... for me it’s about health. But okay.', 'Ah... para mí es salud. Pero está bien.', 'Ah... per me è salute. Ma va bene.', 'Ah... pour moi c’est la santé. Mais bon.'],
    'Sábado eu treino de manhã e pinto à tarde. Domingo é dia de ficar em casa com o Grão. É a minha semana perfeita.': ['On Saturdays I train in the morning and paint in the afternoon. Sunday is for staying home with Grão. It’s my perfect week.', 'Los sábados entreno por la mañana y pinto por la tarde. El domingo es para quedarme en casa con Grão. Es mi semana perfecta.', 'Il sabato mi alleno la mattina e dipingo il pomeriggio. La domenica sto a casa con Grão. È la mia settimana perfetta.', 'Le samedi, je m’entraîne le matin et je peins l’après-midi. Le dimanche, je reste à la maison avec Grão. C’est ma semaine parfaite.'],
    'Parece uma rotina ótima.': ['Sounds like a great routine.', 'Parece una rutina genial.', 'Sembra una routine fantastica.', 'Ça a l’air d’être une super routine.'],
    'É sim! Depois de cinco dias de café, eu mereço, né?': ['It is! After five days at the café, I deserve it, right?', '¡Sí! Después de cinco días de café, me lo merezco, ¿no?', 'Sì! Dopo cinque giorni al bar, me lo merito, no?', 'Oui ! Après cinq jours au café, je le mérite, non ?'],
    'Você pinta?': ['You paint?', '¿Pintas?', 'Dipingi?', 'Tu peins ?'],
    'Pinto! Passa lá de tarde, no gramado em frente à minha casa. Mas não ri dos meus quadros, hein?': ['I do! Come by in the afternoon, on the grass across from my house. But don’t laugh at my paintings, okay?', '¡Sí! Pasa por la tarde, en el césped frente a mi casa. Pero no te rías de mis cuadros, ¿eh?', 'Sì! Passa nel pomeriggio, sul prato davanti a casa mia. Ma non ridere dei miei quadri, eh?', 'Oui ! Passe l’après-midi, sur la pelouse en face de chez moi. Mais ne te moque pas de mes tableaux, hein ?'],
    'Que vida mais sem graça.': ['What a boring life.', 'Qué vida más aburrida.', 'Che vita noiosa.', 'Quelle vie ennuyeuse.'],
    'Sem graça pra você, né. Eu gosto.': ['Boring for you, maybe. I like it.', 'Aburrida para ti, ¿no? A mí me gusta.', 'Noiosa per te, magari. A me piace.', 'Ennuyeuse pour toi, peut-être. Moi, j’aime bien.'],
    'Domingo de manhã a academia fica vazia. Só eu, a Fernanda e o barulho da esteira.': ['On Sunday mornings the gym is empty. Just me, Fernanda and the sound of the treadmill.', 'Los domingos por la mañana el gimnasio está vacío. Solo yo, Fernanda y el ruido de la cinta.', 'La domenica mattina la palestra è vuota. Solo io, Fernanda e il rumore del tapis roulant.', 'Le dimanche matin, la salle est vide. Juste moi, Fernanda et le bruit du tapis.'],
    'Melhor assim, sem fila nos aparelhos!': ['Better that way, no lines for the machines!', '¡Mejor así, sin fila en las máquinas!', 'Meglio così, niente fila agli attrezzi!', 'C’est mieux, pas de queue aux machines !'],
    'Exatamente! O supino é todo meu, haha.': ['Exactly! The bench press is all mine, haha.', '¡Exacto! El press de banca es todo mío, jaja.', 'Esatto! La panca è tutta mia, haha.', 'Exactement ! Le développé couché est tout à moi, haha.'],
    'Você não cansa?': ['Don’t you get tired?', '¿No te cansas?', 'Non ti stanchi?', 'Tu ne te fatigues pas ?'],
    'Canso, mas depois do treino eu fico com o dia inteiro leve.': ['I do, but after a workout my whole day feels lighter.', 'Sí, pero después de entrenar el día entero se me hace ligero.', 'Sì, ma dopo l’allenamento tutta la giornata è più leggera.', 'Si, mais après la séance toute ma journée est plus légère.'],
    'E daí?': ['So what?', '¿Y qué?', 'E allora?', 'Et alors ?'],
    'Nada, ué. Só tava contando.': ['Nothing. I was just telling you.', 'Nada. Solo te contaba.', 'Niente. Te lo stavo solo dicendo.', 'Rien. Je racontais, c’est tout.'],
    // ---- o piquenique: montando / guardando / comendo
    'Ah, você me pegou montando o meu cantinho! Todo sábado à tarde eu venho pintar aqui.': ['Oh, you caught me setting up my little spot! Every Saturday afternoon I come here to paint.', '¡Ah, me pillaste armando mi rinconcito! Todos los sábados por la tarde vengo a pintar aquí.', 'Ah, mi hai beccata mentre sistemo il mio angolino! Ogni sabato pomeriggio vengo qui a dipingere.', 'Ah, tu m’as surprise en train d’installer mon petit coin ! Chaque samedi après-midi, je viens peindre ici.'],
    'Já tá na hora de guardar tudo... a luz do fim de tarde é a mais bonita, mas some rapidinho.': ['It’s already time to pack up... the late-afternoon light is the prettiest, but it goes fast.', 'Ya es hora de guardar todo... la luz del atardecer es la más bonita, pero se va rapidito.', 'È già ora di mettere via tutto... la luce del tardo pomeriggio è la più bella, ma sparisce in fretta.', 'C’est déjà l’heure de tout ranger... la lumière de fin d’après-midi est la plus belle, mais elle file vite.'],
    'Oi! Pausa pro lanche. Quer um pedaço de bolo? Eu trouxe a mais.': ['Hi! Snack break. Want a piece of cake? I brought extra.', '¡Hola! Pausa para merendar. ¿Quieres un trozo de bizcocho? Traje de más.', 'Ciao! Pausa merenda. Vuoi un pezzo di torta? Ne ho portata in più.', 'Salut ! Pause goûter. Tu veux un bout de gâteau ? J’en ai apporté en plus.'],
    'Pintar dá uma fome! Sanduíche natural e suco de laranja: o lanche oficial do sábado.': ['Painting makes me hungry! A chicken sandwich and orange juice: the official Saturday snack.', '¡Pintar da hambre! Sándwich natural y jugo de naranja: la merienda oficial del sábado.', 'Dipingere fa venire fame! Panino e succo d’arancia: la merenda ufficiale del sabato.', 'Peindre, ça donne faim ! Sandwich et jus d’orange : le goûter officiel du samedi.'],
    'O bolo de hoje é de fubá, receita da vó. Você gosta?': ['Today’s cake is cornmeal, grandma’s recipe. Do you like it?', 'El bizcocho de hoy es de maíz, receta de la abuela. ¿Te gusta?', 'La torta di oggi è di farina di mais, ricetta della nonna. Ti piace?', 'Le gâteau du jour est à la semoule de maïs, la recette de mamie. Tu aimes ?'],
    'Adoro bolo de fubá!': ['I love cornmeal cake!', '¡Me encanta el bizcocho de maíz!', 'Adoro la torta di mais!', 'J’adore le gâteau de maïs !'],
    'Então pega um pedaço, vai! ...Gostou? Nem precisa falar, tá na sua cara.': ['Then grab a piece! ...Like it? You don’t have to say it, it’s all over your face.', '¡Entonces agarra un trozo! ...¿Te gustó? No hace falta que lo digas, se te nota en la cara.', 'Allora prendine un pezzo! ...Ti piace? Non serve dirlo, ce l’hai scritto in faccia.', 'Alors prends-en un bout ! ...Ça te plaît ? Pas besoin de le dire, ça se voit sur ta tête.'],
    'Prefiro de chocolate.': ['I prefer chocolate.', 'Prefiero de chocolate.', 'Preferisco al cioccolato.', 'Je préfère au chocolat.'],
    'Anotado! Semana que vem eu trago de chocolate.': ['Noted! Next week I’ll bring chocolate.', '¡Anotado! La semana que viene traigo de chocolate.', 'Segnato! La settimana prossima la porto al cioccolato.', 'C’est noté ! La semaine prochaine, j’apporte du chocolat.'],
    'Fubá é comida de vó.': ['Cornmeal is grandma food.', 'El maíz es comida de abuela.', 'La farina di mais è roba da nonna.', 'Le maïs, c’est un truc de mamie.'],
    'E é a melhor comida que existe. Hunf.': ['And it’s the best food there is. Hmph.', 'Y es la mejor comida que existe. Hmpf.', 'Ed è il cibo migliore che esista. Hmpf.', 'Et c’est la meilleure nourriture qui existe. Pff.'],
    'Às vezes eu fico só olhando o céu daqui. Aquela nuvem ali parece um gato!': ['Sometimes I just stare at the sky from here. That cloud over there looks like a cat!', 'A veces me quedo mirando el cielo desde aquí. ¡Esa nube parece un gato!', 'A volte resto solo a guardare il cielo da qui. Quella nuvola sembra un gatto!', 'Parfois je regarde juste le ciel d’ici. Ce nuage là-bas ressemble à un chat !'],
    'Parece mesmo! Um gato gordo.': ['It really does! A fat cat.', '¡Es verdad! Un gato gordo.', 'È vero! Un gatto grasso.', 'C’est vrai ! Un gros chat.'],
    'Gordo igual o Grão depois da ração, haha!': ['Fat like Grão after his food, haha!', '¡Gordo como Grão después de la comida, jaja!', 'Grasso come Grão dopo la pappa, haha!', 'Gros comme Grão après ses croquettes, haha !'],
    'Pra mim parece um coração.': ['To me it looks like a heart.', 'A mí me parece un corazón.', 'A me sembra un cuore.', 'Moi, j’y vois un cœur.'],
    'U-um coração? É... parece um pouquinho.': ['A-a heart? Well... it kind of does.', '¿U-un corazón? Bueno... se parece un poquito.', 'U-un cuore? Beh... un pochino sì.', 'U-un cœur ? Bon... un petit peu.'],
    'Parece uma nuvem. Só isso.': ['It looks like a cloud. That’s all.', 'Parece una nube. Nada más.', 'Sembra una nuvola. Tutto qui.', 'Ça ressemble à un nuage. C’est tout.'],
    'Que sem graça você.': ['You’re no fun.', 'Qué aburrido eres.', 'Che noioso che sei.', 'Tu n’es pas drôle.'],
    'Eu trago lanche porque, quando começo a pintar, esqueço de voltar pra casa até escurecer.': ['I bring snacks because once I start painting, I forget to go home until it gets dark.', 'Traigo merienda porque, cuando empiezo a pintar, me olvido de volver a casa hasta que oscurece.', 'Porto la merenda perché, quando inizio a dipingere, dimentico di tornare a casa finché non fa buio.', 'J’apporte à manger parce que, quand je commence à peindre, j’oublie de rentrer avant la nuit.'],
    'Isso é paixão de verdade.': ['That’s real passion.', 'Eso es pasión de verdad.', 'Questa è vera passione.', 'Ça, c’est de la vraie passion.'],
    'É sim. Pintar me deixa calma de um jeito que nada mais deixa.': ['It is. Painting calms me like nothing else does.', 'Sí. Pintar me calma como nada más.', 'Sì. Dipingere mi calma come nient’altro.', 'Oui. Peindre me calme comme rien d’autre.'],
    'Seu sanduíche parece ótimo.': ['Your sandwich looks great.', 'Tu sándwich se ve genial.', 'Il tuo panino sembra ottimo.', 'Ton sandwich a l’air super.'],
    'É natural de frango! Da próxima vez eu faço um pra você, se quiser.': ['It’s chicken! Next time I’ll make you one, if you want.', '¡Es de pollo! La próxima vez te hago uno, si quieres.', 'È al pollo! La prossima volta te ne preparo uno, se vuoi.', 'C’est au poulet ! La prochaine fois je t’en fais un, si tu veux.'],
    'Que vida parada.': ['What a dull life.', 'Qué vida más quieta.', 'Che vita ferma.', 'Quelle vie plate.'],
    'Calma não é parada. É diferente.': ['Calm isn’t dull. It’s different.', 'Tranquila no es quieta. Es distinto.', 'Calma non vuol dire ferma. È diverso.', 'Calme, ce n’est pas plat. C’est différent.'],
    // ---- pintando: o quanto já está pronto
    'Shh... só terminando essa pincelada. Pronto! Oi, {0}!': ['Shh... just finishing this brushstroke. There! Hi, {0}!', 'Shh... solo termino esta pincelada. ¡Listo! ¡Hola, {0}!', 'Shh... sto solo finendo questa pennellata. Fatto! Ciao, {0}!', 'Chut... je finis juste ce coup de pinceau. Voilà ! Salut, {0} !'],
    'Ainda tô no começo... por enquanto é só esboço e umas manchas.': ['I’m still at the beginning... for now it’s just a sketch and a few patches.', 'Todavía estoy al principio... por ahora es solo boceto y unas manchas.', 'Sono ancora all’inizio... per ora è solo uno schizzo e qualche macchia.', 'Je n’en suis qu’au début... pour l’instant c’est juste une esquisse et des taches.'],
    'Tá começando a ganhar forma, né? Ainda falta muita coisa.': ['It’s starting to take shape, right? There’s still a lot left.', 'Está empezando a tomar forma, ¿no? Todavía falta mucho.', 'Sta iniziando a prendere forma, vero? Manca ancora tanto.', 'Ça commence à prendre forme, non ? Il reste encore beaucoup.'],
    'Falta só o detalhe final! Hoje ele fica pronto.': ['Just the final touches left! It’ll be done today.', '¡Solo falta el detalle final! Hoy queda listo.', 'Manca solo il dettaglio finale! Oggi è pronto.', 'Il ne manque que la touche finale ! Il sera fini aujourd’hui.'],
    'Pronto! Mais um pra parede lá de casa.': ['Done! One more for my wall at home.', '¡Listo! Uno más para la pared de casa.', 'Fatto! Un altro per la parete di casa.', 'Fini ! Un de plus pour le mur de la maison.'],
    // ---- as 10 pinturas (o que ela conta de cada uma e o papo)
    'Esse é o lago no fim de tarde. O laranja do céu fica refletido na água... é difícil acertar essa cor.': ['This is the lake at the end of the afternoon. The orange of the sky reflects on the water... it’s hard to get that color right.', 'Este es el lago al atardecer. El naranja del cielo se refleja en el agua... es difícil acertar ese color.', 'Questo è il lago al tramonto. L’arancione del cielo si riflette sull’acqua... è difficile azzeccare quel colore.', 'C’est le lac en fin d’après-midi. L’orange du ciel se reflète dans l’eau... c’est dur de trouver la bonne couleur.'],
    'As cores estão lindas.': ['The colors are beautiful.', 'Los colores son preciosos.', 'I colori sono bellissimi.', 'Les couleurs sont magnifiques.'],
    'Obrigada! Eu misturei laranja com um pouquinho de rosa, que nem o céu de verdade.': ['Thank you! I mixed orange with a little pink, just like the real sky.', '¡Gracias! Mezclé naranja con un poquito de rosa, como el cielo de verdad.', 'Grazie! Ho mescolato l’arancione con un po’ di rosa, come il cielo vero.', 'Merci ! J’ai mélangé de l’orange avec un peu de rose, comme le vrai ciel.'],
    'Dá pra ver até o píer!': ['You can even see the pier!', '¡Hasta se ve el muelle!', 'Si vede perfino il pontile!', 'On voit même le ponton !'],
    'Você reparou! O píer é o meu cantinho preferido do lago.': ['You noticed! The pier is my favorite spot at the lake.', '¡Te diste cuenta! El muelle es mi rincón favorito del lago.', 'L’hai notato! Il pontile è il mio angolo preferito del lago.', 'Tu l’as remarqué ! Le ponton, c’est mon coin préféré du lac.'],
    'Parece desenho de criança.': ['Looks like a kid’s drawing.', 'Parece dibujo de niño.', 'Sembra un disegno di un bambino.', 'On dirait un dessin d’enfant.'],
    '...Eu pinto por prazer, tá? Não pra ser avaliada.': ['...I paint for fun, okay? Not to be graded.', '...Pinto por placer, ¿sí? No para que me evalúen.', '...Dipingo per piacere, ok? Non per essere giudicata.', '...Je peins pour le plaisir, d’accord ? Pas pour être notée.'],
    'Tô pintando o café! O toldo listrado, a vitrine... quero pendurar esse lá dentro, atrás do balcão.': ['I’m painting the café! The striped awning, the window... I want to hang this one inside, behind the counter.', '¡Estoy pintando el café! El toldo de rayas, la vitrina... quiero colgarlo adentro, detrás del mostrador.', 'Sto dipingendo il bar! La tenda a righe, la vetrina... voglio appenderlo dentro, dietro al bancone.', 'Je peins le café ! Le store rayé, la vitrine... je veux l’accrocher à l’intérieur, derrière le comptoir.'],
    'Vai ficar perfeito no balcão.': ['It’ll look perfect at the counter.', 'Va a quedar perfecto en el mostrador.', 'Starà benissimo al bancone.', 'Il sera parfait au comptoir.'],
    'Né? Os clientes vão reconhecer na hora!': ['Right? The customers will recognize it right away!', '¿Verdad? ¡Los clientes lo van a reconocer enseguida!', 'Vero? I clienti lo riconosceranno subito!', 'Hein ? Les clients vont le reconnaître tout de suite !'],
    'Você não cansa do café nem no sábado?': ['You don’t get tired of the café even on Saturday?', '¿No te cansas del café ni el sábado?', 'Non ti stanchi del bar nemmeno il sabato?', 'Tu ne te lasses pas du café, même le samedi ?'],
    'Haha, é... acho que o café mora em mim.': ['Haha, yeah... I guess the café lives in me.', 'Jaja, sí... creo que el café vive en mí.', 'Haha, già... credo che il bar viva dentro di me.', 'Haha, ouais... je crois que le café vit en moi.'],
    'Pintar o lugar onde você trabalha? Que falta de criatividade.': ['Painting the place where you work? How unimaginative.', '¿Pintar el lugar donde trabajas? Qué falta de creatividad.', 'Dipingere il posto dove lavori? Che mancanza di fantasia.', 'Peindre l’endroit où tu travailles ? Quel manque d’imagination.'],
    'Hunf. Eu gosto do meu café, tá?': ['Hmph. I like my café, okay?', 'Hmpf. Me gusta mi café, ¿sí?', 'Hmpf. Mi piace il mio bar, ok?', 'Pff. J’aime mon café, d’accord ?'],
    'Adivinha quem é! O Grão dormindo na caminha rosa. Ele nem sabe que tá posando, haha.': ['Guess who it is! Grão sleeping on his pink bed. He doesn’t even know he’s posing, haha.', '¡Adivina quién es! Grão durmiendo en su camita rosa. Ni sabe que está posando, jaja.', 'Indovina chi è! Grão che dorme nella cuccia rosa. Non sa nemmeno di stare posando, haha.', 'Devine qui c’est ! Grão qui dort dans son panier rose. Il ne sait même pas qu’il pose, haha.'],
    'É a cara dele!': ['That’s totally him!', '¡Es igualito a él!', 'È proprio lui!', 'C’est tout lui !'],
    'Né?! Até a listrinha das costas eu pus.': ['Right?! I even put in the little stripes on his back.', '¡¿Verdad?! Hasta le puse las rayitas de la espalda.', 'Vero?! Ho messo perfino le righine sulla schiena.', 'Hein ?! J’ai même mis les petites rayures du dos.'],
    'Ele deve ser um ótimo modelo.': ['He must be a great model.', 'Debe de ser un modelo genial.', 'Dev’essere un modello perfetto.', 'Il doit être un super modèle.'],
    'O melhor! Ele dorme dezesseis horas por dia, nunca se mexe.': ['The best! He sleeps sixteen hours a day, never moves.', '¡El mejor! Duerme dieciséis horas al día, nunca se mueve.', 'Il migliore! Dorme sedici ore al giorno, non si muove mai.', 'Le meilleur ! Il dort seize heures par jour, il ne bouge jamais.'],
    'Mais um quadro de gato? Que clichê.': ['Another cat painting? What a cliché.', '¿Otro cuadro de gato? Qué cliché.', 'Un altro quadro di gatti? Che cliché.', 'Encore un tableau de chat ? Quel cliché.'],
    'Gato nunca é clichê. Hunf.': ['Cats are never a cliché. Hmph.', 'Un gato nunca es cliché. Hmpf.', 'Un gatto non è mai un cliché. Hmpf.', 'Un chat, ce n’est jamais un cliché. Pff.'],
    'Girassóis no vaso, igual tinha na mesa da minha vó. Toda vez que eu pinto um, eu lembro dela.': ['Sunflowers in a vase, like the ones on my grandma’s table. Every time I paint one, I remember her.', 'Girasoles en el florero, como los que había en la mesa de mi abuela. Cada vez que pinto uno, me acuerdo de ella.', 'Girasoli nel vaso, come quelli sul tavolo di mia nonna. Ogni volta che ne dipingo uno, penso a lei.', 'Des tournesols dans un vase, comme sur la table de ma grand-mère. Chaque fois que j’en peins un, je pense à elle.'],
    'Que homenagem bonita.': ['What a lovely tribute.', 'Qué homenaje tan bonito.', 'Che bell’omaggio.', 'Quel bel hommage.'],
    'Ela dizia que girassol é flor de gente teimosa, que sempre procura o sol.': ['She used to say sunflowers are for stubborn people, who always look for the sun.', 'Decía que el girasol es flor de gente terca, que siempre busca el sol.', 'Diceva che il girasole è il fiore delle persone testarde, che cercano sempre il sole.', 'Elle disait que le tournesol est la fleur des têtus, qui cherchent toujours le soleil.'],
    'Você também planta flores?': ['Do you grow flowers too?', '¿También plantas flores?', 'Coltivi anche i fiori?', 'Tu fais pousser des fleurs aussi ?'],
    'Tento! Mas o Grão come as folhas. Então eu pinto, que ele não alcança.': ['I try! But Grão eats the leaves. So I paint them instead, he can’t reach those.', '¡Lo intento! Pero Grão se come las hojas. Así que las pinto, ahí no llega.', 'Ci provo! Ma Grão mangia le foglie. Allora li dipingo, lì non ci arriva.', 'J’essaie ! Mais Grão mange les feuilles. Alors je les peins, là il ne les atteint pas.'],
    'Girassol? Que coisa mais brega.': ['Sunflowers? How tacky.', '¿Girasoles? Qué cursi.', 'Girasoli? Che pacchiano.', 'Des tournesols ? Que c’est ringard.'],
    'Era a flor preferida da minha vó... mas tudo bem.': ['It was my grandma’s favorite flower... but okay.', 'Era la flor favorita de mi abuela... pero está bien.', 'Era il fiore preferito di mia nonna... ma va bene.', 'C’était la fleur préférée de ma grand-mère... mais bon.'],
    'A praça com a bandeira lá no alto. Quando eu era pequena, achava que o mastro tocava as nuvens.': ['The square with the flag way up high. When I was little, I thought the pole touched the clouds.', 'La plaza con la bandera allá arriba. Cuando era pequeña, creía que el mástil tocaba las nubes.', 'La piazza con la bandiera lassù. Da piccola pensavo che l’asta toccasse le nuvole.', 'La place avec le drapeau tout en haut. Petite, je croyais que le mât touchait les nuages.'],
    'Ainda parece que toca!': ['It still looks like it does!', '¡Todavía parece que las toca!', 'Sembra ancora che le tocchi!', 'On dirait encore qu’il les touche !'],
    'Né? Algumas coisas não mudam.': ['Right? Some things never change.', '¿Verdad? Algunas cosas no cambian.', 'Vero? Certe cose non cambiano.', 'Hein ? Il y a des choses qui ne changent pas.'],
    'Você cresceu aqui?': ['Did you grow up here?', '¿Creciste aquí?', 'Sei cresciuta qui?', 'Tu as grandi ici ?'],
    'A vida inteira! Conheço cada banco daquela praça.': ['My whole life! I know every bench in that square.', '¡Toda la vida! Conozco cada banco de esa plaza.', 'Tutta la vita! Conosco ogni panchina di quella piazza.', 'Toute ma vie ! Je connais chaque banc de cette place.'],
    'Essa praça é feia demais pra virar quadro.': ['That square is too ugly to be a painting.', 'Esa plaza es demasiado fea para un cuadro.', 'Quella piazza è troppo brutta per diventare un quadro.', 'Cette place est trop moche pour un tableau.'],
    'Feia? Ah... cada um vê de um jeito, né.': ['Ugly? Oh... everyone sees things differently, I guess.', '¿Fea? Ah... cada uno ve a su manera.', 'Brutta? Ah... ognuno vede a modo suo.', 'Moche ? Ah... chacun voit les choses à sa façon.'],
    'A serra lá do norte da cidade. Eu nunca subi até o alto... um dia eu vou, e pinto a cidade lá de cima.': ['The mountains north of town. I’ve never climbed to the top... one day I will, and I’ll paint the town from up there.', 'La sierra del norte de la ciudad. Nunca subí hasta arriba... un día voy a ir y pintar la ciudad desde allá.', 'Le montagne a nord della città. Non sono mai salita in cima... un giorno ci andrò e dipingerò la città da lassù.', 'La montagne au nord de la ville. Je ne suis jamais montée au sommet... un jour j’irai, et je peindrai la ville de là-haut.'],
    'Se for, me chama!': ['If you go, call me!', '¡Si vas, avísame!', 'Se ci vai, chiamami!', 'Si tu y vas, préviens-moi !'],
    'Combinado! Eu levo o lanche e você carrega o cavalete, haha.': ['Deal! I’ll bring the snacks and you carry the easel, haha.', '¡Trato hecho! Yo llevo la merienda y tú cargas el caballete, jaja.', 'Affare fatto! Io porto la merenda e tu porti il cavalletto, haha.', 'Marché conclu ! J’apporte le goûter et toi tu portes le chevalet, haha.'],
    'Parece um lugar calmo.': ['It looks like a calm place.', 'Parece un lugar tranquilo.', 'Sembra un posto tranquillo.', 'Ça a l’air d’un endroit calme.'],
    'Deve ser. Daqui de baixo, pelo menos, parece.': ['It must be. From down here, at least, it looks like it.', 'Debe de serlo. Desde aquí abajo, al menos, lo parece.', 'Dev’esserlo. Da quaggiù, almeno, sembra.', 'Ça doit l’être. D’ici en bas, en tout cas, ça en a l’air.'],
    'Morro é tudo igual.': ['Hills all look the same.', 'Los cerros son todos iguales.', 'Le colline sono tutte uguali.', 'Les collines, c’est toutes pareil.'],
    'Não é não. Mas tudo bem.': ['No, they don’t. But okay.', 'No lo son. Pero está bien.', 'Non è vero. Ma va bene.', 'Non, pas du tout. Mais bon.'],
    'Uma noite estrelada em cima dos telhados. Eu pinto de dia imaginando a noite, acredita?': ['A starry night over the rooftops. I paint in the daytime imagining the night, can you believe it?', 'Una noche estrellada sobre los tejados. Pinto de día imaginando la noche, ¿lo puedes creer?', 'Una notte stellata sopra i tetti. Dipingo di giorno immaginando la notte, ci credi?', 'Une nuit étoilée au-dessus des toits. Je peins le jour en imaginant la nuit, tu y crois ?'],
    'E acertou em cheio!': ['And you nailed it!', '¡Y acertaste de lleno!', 'E ci hai preso in pieno!', 'Et c’est réussi !'],
    'Ai, para... mas fiquei feliz.': ['Oh, stop... but that made me happy.', 'Ay, para... pero me alegró.', 'Dai, smettila... però mi ha fatto piacere.', 'Arrête... mais ça me fait plaisir.'],
    'Por que não pinta de noite?': ['Why don’t you paint at night?', '¿Por qué no pintas de noche?', 'Perché non dipingi di notte?', 'Pourquoi tu ne peins pas la nuit ?'],
    'Porque eu tenho medo do escuro! ...Não conta pra ninguém.': ['Because I’m afraid of the dark! ...Don’t tell anyone.', '¡Porque le tengo miedo a la oscuridad! ...No se lo cuentes a nadie.', 'Perché ho paura del buio! ...Non dirlo a nessuno.', 'Parce que j’ai peur du noir ! ...Ne le dis à personne.'],
    'Tem estrela demais, não é assim de verdade.': ['There are too many stars, it’s not like that for real.', 'Hay demasiadas estrellas, no es así de verdad.', 'Ci sono troppe stelle, non è così davvero.', 'Il y a trop d’étoiles, ce n’est pas comme ça en vrai.'],
    'É assim na minha cabeça, tá?': ['It’s like that in my head, okay?', 'Es así en mi cabeza, ¿sí?', 'È così nella mia testa, ok?', 'C’est comme ça dans ma tête, d’accord ?'],
    'Um cappuccino com coração na espuma. O meu preferido! Agora ele vai durar pra sempre, haha.': ['A cappuccino with a heart in the foam. My favorite! Now it’ll last forever, haha.', 'Un capuchino con un corazón en la espuma. ¡Mi favorito! Ahora va a durar para siempre, jaja.', 'Un cappuccino con un cuore nella schiuma. Il mio preferito! Ora durerà per sempre, haha.', 'Un cappuccino avec un cœur dans la mousse. Mon préféré ! Maintenant il va durer pour toujours, haha.'],
    'Deu até vontade de tomar um.': ['Now I really want one.', 'Hasta me dieron ganas de tomar uno.', 'Mi è venuta voglia di berne uno.', 'Ça me donne envie d’en boire un.'],
    'Segunda-feira, no café, o primeiro é por minha conta!': ['Monday, at the café, the first one’s on me!', '¡El lunes, en el café, el primero corre por mi cuenta!', 'Lunedì, al bar, il primo lo offro io!', 'Lundi, au café, le premier est pour moi !'],
    'Você desenha coração no café de todo mundo?': ['Do you draw a heart in everyone’s coffee?', '¿Dibujas un corazón en el café de todo el mundo?', 'Disegni un cuore nel caffè di tutti?', 'Tu dessines un cœur dans le café de tout le monde ?'],
    'S-só de quem eu gosto... quer dizer, de cliente especial! Haha.': ['O-only for people I like... I mean, special customers! Haha.', 'S-solo de quien me gusta... digo, ¡de clientes especiales! Jaja.', 'S-solo di chi mi piace... cioè, dei clienti speciali! Haha.', 'S-seulement pour ceux que j’aime bien... enfin, les clients spéciaux ! Haha.'],
    'Café de novo? Você só pensa nisso.': ['Coffee again? That’s all you think about.', '¿Café otra vez? Solo piensas en eso.', 'Ancora caffè? Pensi solo a quello.', 'Encore du café ? Tu ne penses qu’à ça.'],
    '...É. Acho que sim.': ['...Yeah. I guess so.', '...Sí. Supongo.', '...Già. Credo di sì.', '...Ouais. Je suppose.'],
    'A casa da minha vó, onde eu moro. A porta azul, a janela da sala... é o meu lugar no mundo.': ['My grandma’s house, where I live. The blue door, the living room window... it’s my place in the world.', 'La casa de mi abuela, donde vivo. La puerta azul, la ventana de la sala... es mi lugar en el mundo.', 'La casa di mia nonna, dove abito. La porta blu, la finestra del salotto... è il mio posto nel mondo.', 'La maison de ma grand-mère, où j’habite. La porte bleue, la fenêtre du salon... c’est ma place dans le monde.'],
    'Vai ficar lindo na sua sala.': ['It’ll look beautiful in your living room.', 'Va a quedar precioso en tu sala.', 'Starà benissimo nel tuo salotto.', 'Il sera magnifique dans ton salon.'],
    'Eu ia pendurar justamente na parede da sala! Você me lê, hein?': ['I was going to hang it right on the living room wall! You read me well, huh?', '¡Justo lo iba a colgar en la pared de la sala! Me lees la mente, ¿eh?', 'Lo volevo appendere proprio nel salotto! Mi leggi nel pensiero, eh?', 'J’allais justement l’accrocher au mur du salon ! Tu lis dans mes pensées, hein ?'],
    'Você sente falta dela morando lá?': ['Do you miss her, living there?', '¿La extrañas viviendo ahí?', 'Ti manca, vivendo lì?', 'Elle te manque, à vivre là-bas ?'],
    'Sinto. Mas a casa ainda tem o cheiro dela, então é como se ela estivesse.': ['I do. But the house still smells like her, so it’s like she’s there.', 'Sí. Pero la casa todavía tiene su olor, así que es como si estuviera.', 'Sì. Ma la casa ha ancora il suo profumo, quindi è come se ci fosse.', 'Oui. Mais la maison a encore son odeur, alors c’est comme si elle était là.'],
    'Pintar a própria casa? Que preguiça de ideia.': ['Painting your own house? What a lazy idea.', '¿Pintar tu propia casa? Qué idea más perezosa.', 'Dipingere casa propria? Che idea pigra.', 'Peindre sa propre maison ? Quelle idée paresseuse.'],
    'Hunf... é importante pra mim.': ['Hmph... it matters to me.', 'Hmpf... es importante para mí.', 'Hmpf... è importante per me.', 'Pff... c’est important pour moi.'],
    'Tá... você me pegou. Esse aqui é você, jogando bola no sintético. Eu fiz de memória!': ['Okay... you caught me. This one is you, playing football on the turf pitch. I did it from memory!', 'Vale... me pillaste. Este eres tú, jugando a la pelota en la cancha sintética. ¡Lo hice de memoria!', 'Ok... mi hai beccata. Questo sei tu, che giochi a pallone sul sintetico. L’ho fatto a memoria!', 'Bon... tu m’as eue. Ça, c’est toi, en train de jouer au foot sur le synthétique. Je l’ai fait de mémoire !'],
    'Eu? Sério?! Ficou incrível.': ['Me? Really?! It looks amazing.', '¿Yo? ¡¿En serio?! Quedó increíble.', 'Io? Davvero?! È venuto benissimo.', 'Moi ? Sérieux ?! Il est incroyable.'],
    'Ai, que vergonha... mas que bom que você gostou.': ['Oh, how embarrassing... but I’m glad you like it.', 'Ay, qué vergüenza... pero qué bueno que te gustó.', 'Che vergogna... ma sono contenta che ti piaccia.', 'Oh, la honte... mais je suis contente que ça te plaise.'],
    'Você me observa jogando, é?': ['So you watch me play, huh?', '¿Me miras jugar, eh?', 'Mi guardi giocare, eh?', 'Tu me regardes jouer, hein ?'],
    'E-eu? Imagina! Só... às vezes. Haha.': ['M-me? No way! Just... sometimes. Haha.', '¿Y-yo? ¡Para nada! Solo... a veces. Jaja.', 'I-io? Figurati! Solo... ogni tanto. Haha.', 'M-moi ? Pas du tout ! Juste... parfois. Haha.'],
    'Ficou nada a ver comigo.': ['It looks nothing like me.', 'No se parece nada a mí.', 'Non mi somiglia per niente.', 'Ça ne me ressemble pas du tout.'],
    '...Eu tentei, tá?': ['...I tried, okay?', '...Lo intenté, ¿sí?', '...Ci ho provato, ok?', '...J’ai essayé, d’accord ?'],
    'É alguém jogando bola no sintético. Às vezes eu vejo o racha de longe e fico com vontade de pintar.': ['It’s someone playing football on the turf pitch. Sometimes I watch the pickup game from afar and feel like painting it.', 'Es alguien jugando a la pelota en la cancha sintética. A veces veo el partido de lejos y me dan ganas de pintarlo.', 'È qualcuno che gioca a pallone sul sintetico. A volte guardo la partitella da lontano e mi viene voglia di dipingerla.', 'C’est quelqu’un qui joue au foot sur le synthétique. Parfois je regarde le match de loin et j’ai envie de le peindre.'],
    'Combina com a cidade.': ['It suits the town.', 'Combina con la ciudad.', 'Si addice alla città.', 'Ça va bien avec la ville.'],
    'Né? Bola é o que mais tem aqui.': ['Right? Football is everywhere here.', '¿Verdad? Pelota es lo que más hay aquí.', 'Vero? Qui il pallone è ovunque.', 'Hein ? Le foot, il y en a partout ici.'],
    'Coloca um gol no fundo!': ['Put a goal in the background!', '¡Pon un arco al fondo!', 'Metti una porta sullo sfondo!', 'Mets un but au fond !'],
    'Boa ideia! Eu ia esquecer da trave.': ['Good idea! I was going to forget the goalpost.', '¡Buena idea! Me iba a olvidar del arco.', 'Buona idea! Stavo per dimenticare la porta.', 'Bonne idée ! J’allais oublier les poteaux.'],
    'Futebol pintado? Ninguém quer ver isso.': ['A painting of football? Nobody wants to see that.', '¿Fútbol pintado? Nadie quiere ver eso.', 'Calcio dipinto? Nessuno vuole vederlo.', 'Du foot en peinture ? Personne ne veut voir ça.'],
    'Eu quero, ué.': ['I do.', 'Yo sí quiero.', 'Io sì.', 'Moi, si.'],
    // ---- dentro de casa (namoro.js chama conversarLucia com o momento)
    'Oi, {0}! Entra, fica à vontade. Só não pisa no rabo do Grão, haha.': ['Hi, {0}! Come in, make yourself at home. Just don’t step on Grão’s tail, haha.', '¡Hola, {0}! Pasa, ponte cómodo. Solo no le pises la cola a Grão, jaja.', 'Ciao, {0}! Entra, fai come a casa tua. Solo non pestare la coda a Grão, haha.', 'Salut, {0} ! Entre, fais comme chez toi. Juste, ne marche pas sur la queue de Grão, haha.'],
    'Oi, {0}! Entra, fica à vontade! Só não pisa no rabo do Grão, haha.': ['Hi, {0}! Come in, make yourself at home. Just don’t step on Grão’s tail, haha.', '¡Hola, {0}! Pasa, ponte cómoda. Solo no le pises la cola a Grão, jaja.', 'Ciao, {0}! Entra, fai come a casa tua. Solo non pestare la coda a Grão, haha.', 'Salut, {0} ! Entre, fais comme chez toi. Juste, ne marche pas sur la queue de Grão, haha.'],
    'Oi, amor! Que surpresa boa. Entra!': ['Hi, love! What a nice surprise. Come in!', '¡Hola, amor! Qué linda sorpresa. ¡Pasa!', 'Ciao, amore! Che bella sorpresa. Entra!', 'Salut, mon amour ! Quelle bonne surprise. Entre !'],
    'Domingo é dia de sofá. Não me julga, haha.': ['Sunday is couch day. Don’t judge me, haha.', 'El domingo es día de sofá. No me juzgues, jaja.', 'La domenica è giorno da divano. Non giudicarmi, haha.', 'Le dimanche, c’est canapé. Ne me juge pas, haha.'],
    'Depois da academia eu desabo aqui. O Grão adora, ele vem deitar em cima de mim.': ['After the gym I collapse here. Grão loves it, he comes to lie on top of me.', 'Después del gimnasio me desplomo aquí. A Grão le encanta, viene a echarse encima de mí.', 'Dopo la palestra crollo qui. A Grão piace, viene a sdraiarsi sopra di me.', 'Après la salle, je m’écroule ici. Grão adore, il vient se coucher sur moi.'],
    'Tô fazendo o almoço! Arroz, feijão e uma farofinha. Simples, mas é comida de casa.': ['I’m making lunch! Rice, beans and a little farofa. Simple, but it’s home cooking.', '¡Estoy haciendo el almuerzo! Arroz, porotos y una farofita. Sencillo, pero es comida casera.', 'Sto preparando il pranzo! Riso, fagioli e un po’ di farofa. Semplice, ma è cucina di casa.', 'Je prépare le déjeuner ! Riz, haricots et un peu de farofa. Simple, mais c’est fait maison.'],
    'Hmm, tá cheiroso!': ['Mmm, it smells good!', '¡Mmm, huele rico!', 'Mmm, che profumo!', 'Mmm, ça sent bon !'],
    'Né? Se quiser, tem pra dois. Eu sempre faço a mais por costume.': ['Right? If you want, there’s enough for two. I always make extra out of habit.', '¿Verdad? Si quieres, hay para dos. Siempre hago de más por costumbre.', 'Vero? Se vuoi, ce n’è per due. Ne faccio sempre di più per abitudine.', 'Hein ? Si tu veux, il y en a pour deux. J’en fais toujours plus par habitude.'],
    'Comendo sozinha? Que triste.': ['Eating alone? How sad.', '¿Comiendo sola? Qué triste.', 'Mangi da sola? Che tristezza.', 'Tu manges seule ? C’est triste.'],
    'Sozinha não, com o Grão. E agora com você, né?': ['Not alone, with Grão. And now with you, right?', 'Sola no, con Grão. Y ahora contigo, ¿no?', 'Non da sola, con Grão. E ora con te, no?', 'Pas seule, avec Grão. Et maintenant avec toi, non ?'],
    'Olha ele! Ele fica doido com esse brinquedo de pena.': ['Look at him! He goes crazy for this feather toy.', '¡Míralo! Se vuelve loco con este juguete de plumas.', 'Guardalo! Impazzisce per questo gioco con le piume.', 'Regarde-le ! Il devient fou avec ce jouet à plumes.'],
    'Ele pula alto, hein!': ['He jumps high, huh!', '¡Salta alto, eh!', 'Salta in alto, eh!', 'Il saute haut, hein !'],
    'Ele é um atleta! Igualzinho a você na bola, haha.': ['He’s an athlete! Just like you with the ball, haha.', '¡Es un atleta! Igualito a ti con la pelota, jaja.', 'È un atleta! Proprio come te col pallone, haha.', 'C’est un athlète ! Comme toi avec le ballon, haha.'],
    'Brincar com gato é perda de tempo.': ['Playing with a cat is a waste of time.', 'Jugar con un gato es una pérdida de tiempo.', 'Giocare col gatto è una perdita di tempo.', 'Jouer avec un chat, c’est une perte de temps.'],
    'Pra mim é o melhor tempo da semana. Hunf.': ['For me it’s the best time of the week. Hmph.', 'Para mí es el mejor rato de la semana. Hmpf.', 'Per me è il momento migliore della settimana. Hmpf.', 'Pour moi, c’est le meilleur moment de la semaine. Pff.'],
    'Tô treinando bolo pra vender no café! Essa é a terceira tentativa de bolo de laranja hoje.': ['I’m practicing cakes to sell at the café! This is my third attempt at orange cake today.', '¡Estoy practicando bizcochos para vender en el café! Este es el tercer intento de bizcocho de naranja hoy.', 'Sto provando le torte da vendere al bar! È il terzo tentativo di torta all’arancia oggi.', 'Je m’entraîne à faire des gâteaux pour le café ! C’est ma troisième tentative de gâteau à l’orange aujourd’hui.'],
    'E as duas primeiras?': ['And the first two?', '¿Y los dos primeros?', 'E le prime due?', 'Et les deux premières ?'],
    'Uma solou, a outra o Grão lambeu a cobertura. Essa vai dar certo!': ['One sank, the other got its frosting licked by Grão. This one will work!', 'Uno se hundió, al otro Grão le lamió la cobertura. ¡Este va a salir bien!', 'Una si è afflosciata, all’altra Grão ha leccato la glassa. Questa riuscirà!', 'L’un s’est effondré, l’autre, Grão a léché le glaçage. Celui-là va marcher !'],
    'Posso provar quando sair do forno?': ['Can I taste it when it comes out of the oven?', '¿Puedo probarlo cuando salga del horno?', 'Posso assaggiarla quando esce dal forno?', 'Je peux goûter quand il sort du four ?'],
    'Pode! Você vai ser o meu juiz oficial.': ['You can! You’ll be my official judge.', '¡Sí! Vas a ser mi juez oficial.', 'Sì! Sarai il mio giudice ufficiale.', 'Oui ! Tu seras mon juge officiel.'],
    'Pode! Você vai ser a minha juíza oficial.': ['You can! You’ll be my official judge.', '¡Sí! Vas a ser mi jueza oficial.', 'Sì! Sarai la mia giudice ufficiale.', 'Oui ! Tu seras mon juge officiel.'],
    'Três bolos no mesmo dia? Que exagero.': ['Three cakes in one day? That’s overkill.', '¿Tres bizcochos en un día? Qué exagerada.', 'Tre torte in un giorno? Che esagerazione.', 'Trois gâteaux dans la même journée ? Quelle exagération.'],
    'Exagero é chamar de exagero. Confeitaria é treino, igual futebol.': ['What’s overkill is calling it overkill. Baking is practice, just like football.', 'Exagerado es llamarlo exagero. La repostería es entrenamiento, igual que el fútbol.', 'Esagerato è chiamarla esagerazione. La pasticceria è allenamento, come il calcio.', 'Ce qui est exagéré, c’est de dire ça. La pâtisserie, c’est de l’entraînement, comme le foot.'],
    'Hora do café da tarde! Às três da tarde a casa inteira tinha cheiro de café, no tempo da minha vó.': ['Afternoon coffee time! In my grandma’s day, at three o’clock the whole house smelled of coffee.', '¡Hora del café de la tarde! En los tiempos de mi abuela, a las tres la casa entera olía a café.', 'Ora del caffè del pomeriggio! Ai tempi di mia nonna, alle tre tutta la casa profumava di caffè.', 'L’heure du café de l’après-midi ! Du temps de ma grand-mère, à trois heures, toute la maison sentait le café.'],
    'Tô vendo uma série de confeitaria. Eles fazem cada bolo que parece escultura!': ['I’m watching a baking show. They make cakes that look like sculptures!', 'Estoy viendo una serie de repostería. ¡Hacen cada bizcocho que parece escultura!', 'Sto guardando una serie di pasticceria. Fanno torte che sembrano sculture!', 'Je regarde une émission de pâtisserie. Ils font des gâteaux qui ressemblent à des sculptures !'],
    'Posso ver um com você?': ['Can I watch one with you?', '¿Puedo ver uno contigo?', 'Posso guardarne uno con te?', 'Je peux en regarder un avec toi ?'],
    'Hehe, pode! Mas o Grão já escolheu: ele quer o seu lugar no sofá.': ['Hehe, sure! But Grão already chose: he wants your spot on the couch.', 'Jeje, ¡claro! Pero Grão ya eligió: quiere tu lugar en el sofá.', 'Hehe, certo! Ma Grão ha già scelto: vuole il tuo posto sul divano.', 'Hihi, bien sûr ! Mais Grão a déjà choisi : il veut ta place sur le canapé.'],
    'Você devia participar de uma dessas!': ['You should be on one of those!', '¡Deberías participar en una de esas!', 'Dovresti partecipare a una di quelle!', 'Tu devrais participer à une de ces émissions !'],
    'Eu?! Eu ia ficar tão nervosa que ia queimar até a água, haha.': ['Me?! I’d get so nervous I’d burn even the water, haha.', '¡¿Yo?! Me pondría tan nerviosa que quemaría hasta el agua, jaja.', 'Io?! Sarei così nervosa da bruciare anche l’acqua, haha.', 'Moi ?! Je serais tellement stressée que je ferais brûler même l’eau, haha.'],
    'Que cheiro bom de café!': ['What a lovely smell of coffee!', '¡Qué rico olor a café!', 'Che buon profumo di caffè!', 'Ça sent bon le café !'],
    'Quer uma xícara? Passado no coador de pano, igual ela fazia.': ['Want a cup? Made with a cloth filter, just like she used to.', '¿Quieres una taza? Colado en filtro de tela, como lo hacía ella.', 'Ne vuoi una tazza? Fatto col filtro di stoffa, come faceva lei.', 'Tu en veux une tasse ? Passé au filtre en tissu, comme elle le faisait.'],
    'Ela devia ser incrível.': ['She must have been amazing.', 'Debía de ser increíble.', 'Doveva essere fantastica.', 'Elle devait être incroyable.'],
    'Era. Às vezes eu ainda passo café às três só pra sentir que ela tá por perto.': ['She was. Sometimes I still make coffee at three just to feel she’s close.', 'Lo era. A veces todavía hago café a las tres solo para sentir que está cerca.', 'Lo era. A volte faccio ancora il caffè alle tre solo per sentirla vicina.', 'Oui. Parfois je fais encore du café à trois heures juste pour la sentir près de moi.'],
    'Então senta aí e me faz companhia enquanto eu como!': ['Then sit down and keep me company while I eat!', '¡Entonces siéntate y hazme compañía mientras como!', 'Allora siediti e fammi compagnia mentre mangio!', 'Alors assieds-toi et tiens-moi compagnie pendant que je mange !'],
    'Quer ajuda?': ['Need a hand?', '¿Quieres ayuda?', 'Vuoi una mano?', 'Tu veux de l’aide ?'],
    'Já tô acabando! Mas obrigada, viu?': ['I’m almost done! But thank you, really.', '¡Ya casi termino! Pero gracias, ¿eh?', 'Ho quasi finito! Ma grazie, eh.', 'J’ai presque fini ! Mais merci, hein.'],
    'Série de bolo? Que coisa chata.': ['A baking show? How boring.', '¿Serie de bizcochos? Qué aburrido.', 'Una serie di torte? Che noia.', 'Une émission de gâteaux ? Quel ennui.'],
    'Chata é essa sua cara. Brincadeira... mas é legal, tá?': ['What’s boring is that face of yours. Just kidding... but it’s cool, okay?', 'Aburrida es esa cara tuya. Es broma... pero está bueno, ¿sí?', 'Noiosa è quella faccia. Scherzo... ma è bella, ok?', 'Ce qui est ennuyeux, c’est ta tête. Je rigole... mais c’est sympa, d’accord ?'],
    "Já jantei, obrigado!": ["I already ate, thanks!", "¡Ya cené, gracias!", "Ho già cenato, grazie!", "J’ai déjà dîné, merci !"],
    "Já jantei, obrigada!": ["I already ate, thanks!", "¡Ya cené, gracias!", "Ho già cenato, grazie!", "J’ai déjà dîné, merci !"],
    "Você já jantou? Quer um pouco?": ["Have you had dinner yet? Want some?", "¿Ya cenaste? ¿Quieres un poco?", "Hai già cenato? Ne vuoi un po’?", "Tu as déjà dîné ? Tu en veux un peu ?"],
    "Tô fazendo a janta! Hoje é sopinha de legumes, levinha pra dormir bem.": ["I’m making dinner! Vegetable soup tonight, nice and light for a good night’s sleep.", "¡Estoy haciendo la cena! Hoy es sopita de verduras, ligerita para dormir bien.", "Sto preparando la cena! Stasera minestra di verdure, leggera per dormire bene.", "Je prépare le dîner ! Ce soir, soupe de légumes, toute légère pour bien dormir."],
    "Que cheiro bom!": ["Smells so good!", "¡Qué rico huele!", "Che profumino!", "Ça sent bon !"],
    "Quer um pratinho? Sopa de noite é um abraço em forma de comida.": ["Want a bowl? Soup at night is a hug in the shape of food.", "¿Quieres un platito? La sopa de noche es un abrazo en forma de comida.", "Ne vuoi un piatto? La minestra la sera è un abbraccio sotto forma di cibo.", "Tu en veux une assiette ? La soupe du soir, c’est un câlin en forme de nourriture."],
    "Sopa? Isso é comida de doente.": ["Soup? That’s sick people’s food.", "¿Sopa? Eso es comida de enfermo.", "Minestra? È roba da malati.", "De la soupe ? C’est de la nourriture de malade."],
    "Hunf. Sopa é ótima, tá? Você que não sabe o que é bom.": ["Hmph. Soup is great, okay? You just don’t know what’s good.", "Hmpf. La sopa es buenísima, ¿vale? Tú no sabes lo que es bueno.", "Uff. La minestra è ottima, va bene? Sei tu che non sai cosa è buono.", "Hmpf. La soupe, c’est super, d’accord ? C’est toi qui ne sais pas ce qui est bon."],
    "Guardando as frutas da feira. Banana na fruteira, laranja na geladeira... e a margarida já tá na mesa!": ["Putting away the fruit from the market. Bananas in the bowl, oranges in the fridge... and the daisy is already on the table!", "Guardando las frutas de la feria. Plátanos en el frutero, naranjas en la nevera... ¡y la margarita ya está en la mesa!", "Metto via la frutta del mercato. Banane nel cesto, arance in frigo... e la margherita è già sul tavolo!", "Je range les fruits du marché. Les bananes dans la corbeille, les oranges au frigo... et la marguerite est déjà sur la table !"],
    "Ficou linda na mesa.": ["It looks lovely on the table.", "Quedó preciosa en la mesa.", "Sta benissimo sul tavolo.", "Elle est très jolie sur la table."],
    "Né? A casa fica outra com uma florzinha.": ["Right? A little flower changes the whole house.", "¿Verdad? La casa cambia con una florcita.", "Vero? Con un fiorellino la casa è un’altra.", "Hein ? Une petite fleur, et la maison change complètement."],
    "A Dona Neide te deu banana a mais de novo?": ["Did Mrs. Neide give you an extra banana again?", "¿Doña Neide te dio un plátano de más otra vez?", "La signora Neide ti ha dato di nuovo una banana in più?", "Mme Neide t’a encore donné une banane en plus ?"],
    "Deu! Ela diz que quem trabalha em café precisa de energia. Eu não discuto com a Dona Neide, haha.": ["She did! She says people who work in a café need energy. I don’t argue with Mrs. Neide, haha.", "¡Sí! Dice que quien trabaja en un café necesita energía. Yo no discuto con Doña Neide, jaja.", "Sì! Dice che chi lavora in un caffè ha bisogno di energia. Io con la signora Neide non discuto, haha.", "Oui ! Elle dit que quand on travaille dans un café, il faut de l’énergie. Je ne discute pas avec Mme Neide, haha."],
    "Que perda de tempo arrumar fruta.": ["What a waste of time, putting fruit away.", "Qué pérdida de tiempo guardar fruta.", "Che perdita di tempo mettere a posto la frutta.", "Quelle perte de temps de ranger des fruits."],
    "Perda de tempo é fruta estragando na sacola. Hunf.": ["A waste is fruit going bad in the bag. Hmph.", "Pérdida de tiempo es la fruta pudriéndose en la bolsa. Hmpf.", "Perdita di tempo è la frutta che marcisce nella borsa. Uff.", "Ce qui est du gaspillage, c’est des fruits qui pourrissent dans le sac. Hmpf."],
    "Oi! Tô fazendo uma sopinha pra janta. A noite pede, né?": ["Hi! I’m making a little soup for dinner. The evening calls for it, right?", "¡Hola! Estoy haciendo una sopita para cenar. La noche lo pide, ¿no?", "Ciao! Sto facendo una minestrina per cena. La sera ci vuole, no?", "Salut ! Je fais une petite soupe pour le dîner. Le soir, ça s’impose, non ?"],
    "Cheguei da feira agorinha! Tô guardando as frutas.": ["I just got back from the market! I’m putting the fruit away.", "¡Acabo de llegar de la feria! Estoy guardando las frutas.", "Sono appena tornata dal mercato! Sto mettendo via la frutta.", "Je viens de rentrer du marché ! Je range les fruits."],
    // (7.6.12) a feira de domingo à noite
    "Eu venho na feira de noite porque de manhã tem a academia. E à noite é mais calminho, dá pra conversar com os feirantes.": ["I come to the market at night because the gym takes my mornings. And at night it’s calmer, I can chat with the vendors.", "Vengo a la feria de noche porque por la mañana tengo el gimnasio. Y de noche está más tranquilo, se puede charlar con los feriantes.", "Vengo al mercato di sera perché la mattina c’è la palestra. E la sera è più tranquillo, si può chiacchierare con i venditori.", "Je viens au marché le soir parce que le matin il y a la salle de sport. Et le soir c’est plus calme, on peut discuter avec les marchands."],
    "Faz sentido, é mais tranquilo mesmo.": ["Makes sense, it really is calmer.", "Tiene sentido, es más tranquilo de verdad.", "Ha senso, è davvero più tranquillo.", "Ça se comprend, c’est vraiment plus calme."],
    "Né? E o Seu Tião sempre tem uma história nova pra contar.": ["Right? And Mr. Tião always has a new story to tell.", "¿Verdad? Y Don Tião siempre tiene una historia nueva para contar.", "Vero? E il signor Tião ha sempre una storia nuova da raccontare.", "Hein ? Et M. Tião a toujours une nouvelle histoire à raconter."],
    "Mas o pastel de queijo já acabou...": ["But the cheese pastel is already gone...", "Pero el pastel de queso ya se acabó...", "Ma il pastel al formaggio è già finito...", "Mais le pastel au fromage est déjà épuisé..."],
    "Acabou mesmo, ele voa antes das nove! Eu fico com o de palmito.": ["It is, it flies off before nine! I’ll have the heart of palm one.", "¡Se acabó, vuela antes de las nueve! Yo me quedo con el de palmito.", "Già, vola via prima delle nove! Io prendo quello al cuore di palma.", "Eh oui, il s’envole avant neuf heures ! Moi je prends celui au cœur de palmier."],
    "Feira é coisa de gente velha.": ["Markets are for old people.", "La feria es cosa de viejos.", "Il mercato è roba da vecchi.", "Le marché, c’est un truc de vieux."],
    "Então eu sou velha com orgulho. Hunf.": ["Then I’m old and proud of it. Hmph.", "Entonces soy vieja con orgullo. Hmpf.", "Allora sono vecchia e fiera di esserlo. Uff.", "Alors je suis vieille et fière de l’être. Hmpf."],
    "Toda semana eu levo uma margarida. Ela fica na mesa da sala até murchar, e aí já é domingo de novo.": ["Every week I take a daisy home. It stays on the living-room table until it wilts, and by then it’s Sunday again.", "Cada semana me llevo una margarita. Se queda en la mesa de la sala hasta marchitarse, y para entonces ya es domingo otra vez.", "Ogni settimana prendo una margherita. Resta sul tavolo del soggiorno finché appassisce, e allora è di nuovo domenica.", "Chaque semaine je prends une marguerite. Elle reste sur la table du salon jusqu’à ce qu’elle fane, et là c’est déjà dimanche à nouveau."],
    "Que costume bonito.": ["What a lovely habit.", "Qué costumbre tan bonita.", "Che bella abitudine.", "Quelle jolie habitude."],
    "Foi a minha vó que começou. Ela dizia que casa com flor é casa cuidada.": ["My grandma started it. She used to say a house with flowers is a house that’s cared for.", "Lo empezó mi abuela. Decía que una casa con flores es una casa cuidada.", "L’ha cominciato mia nonna. Diceva che una casa con i fiori è una casa curata.", "C’est ma grand-mère qui a commencé. Elle disait qu’une maison avec des fleurs est une maison soignée."],
    "Por que margarida?": ["Why a daisy?", "¿Por qué margarita?", "Perché una margherita?", "Pourquoi une marguerite ?"],
    "É simples, alegre e dura bastante. Meio que nem eu, né? Haha.": ["It’s simple, cheerful and lasts a long time. Kind of like me, right? Haha.", "Es sencilla, alegre y dura bastante. Un poco como yo, ¿no? Jaja.", "È semplice, allegra e dura tanto. Un po’ come me, no? Haha.", "Elle est simple, joyeuse et elle dure longtemps. Un peu comme moi, non ? Haha."],
    "Gastar dinheiro com flor? Que desperdício.": ["Spending money on flowers? What a waste.", "¿Gastar dinero en flores? Qué desperdicio.", "Spendere soldi in fiori? Che spreco.", "Dépenser de l’argent pour des fleurs ? Quel gaspillage."],
    "Não é desperdício quando te deixa feliz a semana inteira.": ["It’s not a waste when it makes you happy all week.", "No es desperdicio si te hace feliz toda la semana.", "Non è uno spreco se ti rende felice tutta la settimana.", "Ce n’est pas du gaspillage quand ça rend heureux toute la semaine."],
    "Você já provou a tapioca de coco da Dona Socorro? É a melhor coisa dessa feira.": ["Have you tried Mrs. Socorro’s coconut tapioca? It’s the best thing at this market.", "¿Ya probaste la tapioca de coco de Doña Socorro? Es lo mejor de esta feria.", "Hai già assaggiato la tapioca al cocco della signora Socorro? È la cosa più buona di questo mercato.", "Tu as déjà goûté la tapioca à la noix de coco de Mme Socorro ? C’est ce qu’il y a de meilleur sur ce marché."],
    "Vou provar agora!": ["I’ll try it right now!", "¡La voy a probar ahora!", "La assaggio subito!", "Je vais goûter tout de suite !"],
    "Depois me conta! Se não gostar, eu como o resto, haha.": ["Tell me after! If you don’t like it, I’ll eat the rest, haha.", "¡Después me cuentas! Si no te gusta, me como el resto, jaja.", "Poi mi dici! Se non ti piace, mangio io il resto, haha.", "Tu me diras ! Si tu n’aimes pas, je mange le reste, haha."],
    "Eu sou mais o caldo de cana.": ["I’m more of a sugarcane juice person.", "Yo prefiero el jugo de caña.", "Io preferisco il succo di canna.", "Moi, je préfère le jus de canne."],
    "Com limão? Aí sim, você tem bom gosto.": ["With lime? Now that’s good taste.", "¿Con limón? Eso sí, tienes buen gusto.", "Con il lime? Ecco, hai buon gusto.", "Avec du citron vert ? Là, tu as bon goût."],
    "Comida de feira é tudo igual.": ["Market food is all the same.", "La comida de feria es toda igual.", "Il cibo del mercato è tutto uguale.", "La nourriture du marché, c’est partout pareil."],
    "Igual nada! Cada barraca tem uma mão diferente.": ["No way! Every stall has its own touch.", "¡Nada de igual! Cada puesto tiene su propia mano.", "Macché uguale! Ogni banco ha il suo tocco.", "Pas du tout ! Chaque stand a sa propre main."],
    "Oi, {0}! Tô indo na feira antes que feche. Domingo à noite é a hora mais gostosa de lá.": ["Hi, {0}! I’m heading to the market before it closes. Sunday night is the nicest time there.", "¡Hola, {0}! Voy a la feria antes de que cierre. El domingo a la noche es el mejor momento.", "Ciao, {0}! Vado al mercato prima che chiuda. La domenica sera è il momento più bello.", "Salut, {0} ! Je vais au marché avant qu’il ferme. Le dimanche soir, c’est le meilleur moment."],
    "Oi! Vou buscar a minha margarida da semana na barraca da Dona Zefa.": ["Hi! I’m getting my daisy of the week at Mrs. Zefa’s stall.", "¡Hola! Voy a buscar mi margarita de la semana al puesto de Doña Zefa.", "Ciao! Vado a prendere la mia margherita della settimana al banco della signora Zefa.", "Salut ! Je vais chercher ma marguerite de la semaine au stand de Mme Zefa."],
    "Olha, {0}! A Dona Zefa sempre separa a margarida mais bonita pra mim.": ["Look, {0}! Mrs. Zefa always saves the prettiest daisy for me.", "¡Mira, {0}! Doña Zefa siempre me guarda la margarita más bonita.", "Guarda, {0}! La signora Zefa mi tiene sempre da parte la margherita più bella.", "Regarde, {0} ! Mme Zefa me garde toujours la plus belle marguerite."],
    "Oi! Escolhendo a florzinha da semana... no fim eu sempre levo a margarida, haha.": ["Hi! Picking the flower of the week... in the end I always take the daisy, haha.", "¡Hola! Eligiendo la florcita de la semana... al final siempre me llevo la margarita, jaja.", "Ciao! Scelgo il fiorellino della settimana... alla fine prendo sempre la margherita, haha.", "Salut ! Je choisis la petite fleur de la semaine... à la fin je prends toujours la marguerite, haha."],
    "Agora as frutas! Laranja pro suco e banana pro lanche da semana.": ["Now the fruit! Oranges for juice and bananas for this week’s snacks.", "¡Ahora las frutas! Naranja para el jugo y plátano para la merienda de la semana.", "Ora la frutta! Arance per la spremuta e banane per gli spuntini della settimana.", "Maintenant les fruits ! Des oranges pour le jus et des bananes pour les goûters de la semaine."],
    "A Dona Neide sempre me dá uma banana a mais. Acho que eu tenho cara de quem precisa, haha.": ["Mrs. Neide always gives me an extra banana. I guess I look like I need it, haha.", "Doña Neide siempre me da un plátano de más. Creo que tengo cara de necesitarlo, jaja.", "La signora Neide mi dà sempre una banana in più. Forse ho l’aria di averne bisogno, haha.", "Mme Neide me donne toujours une banane en plus. Je dois avoir l’air d’en avoir besoin, haha."],
    "Laranja, banana e maçã... pronto, a semana tá abastecida!": ["Oranges, bananas and apples... done, the week is stocked!", "Naranja, plátano y manzana... ¡listo, la semana está abastecida!", "Arance, banane e mele... fatto, la settimana è rifornita!", "Oranges, bananes et pommes... voilà, la semaine est approvisionnée !"],
    "Missão cumprida: margarida e frutas! Agora é casa, banho e série.": ["Mission accomplished: daisy and fruit! Now it’s home, a shower and my show.", "¡Misión cumplida: margarita y frutas! Ahora a casa, ducha y serie.", "Missione compiuta: margherita e frutta! Ora casa, doccia e serie.", "Mission accomplie : marguerite et fruits ! Maintenant, maison, douche et série."],
    "Oi, {0}! Tô voltando pra casa. A sacola tá pesada, mas a florzinha compensa.": ["Hi, {0}! I’m heading home. The bag is heavy, but the little flower makes up for it.", "¡Hola, {0}! Vuelvo a casa. La bolsa pesa, pero la florcita lo compensa.", "Ciao, {0}! Sto tornando a casa. La borsa è pesante, ma il fiorellino ne vale la pena.", "Salut, {0} ! Je rentre à la maison. Le sac est lourd, mais la petite fleur compense."],
    "Vou dar um pulo na feira antes que feche! Vou fechar a casa, tá? Se quiser, me encontra lá na praça.": ["I’m popping over to the market before it closes! I’m locking up, okay? If you want, meet me at the square.", "¡Voy a dar una vuelta por la feria antes de que cierre! Voy a cerrar la casa, ¿sí? Si quieres, me encuentras en la plaza.", "Faccio un salto al mercato prima che chiuda! Chiudo casa, va bene? Se vuoi, ci vediamo in piazza.", "Je file au marché avant qu’il ferme ! Je ferme la maison, d’accord ? Si tu veux, retrouve-moi sur la place."],
    'Já tá ficando tarde... arrumando a cozinha antes de dormir.': ['It’s getting late... tidying up the kitchen before bed.', 'Ya se está haciendo tarde... ordenando la cocina antes de dormir.', 'Si sta facendo tardi... sistemo la cucina prima di dormire.', 'Il se fait tard... je range la cuisine avant d’aller dormir.'],
    'Você já almoçou? Tá servido?': ['Have you had lunch? Care to join?', '¿Ya almorzaste? ¿Quieres?', 'Hai già pranzato? Ne vuoi?', 'Tu as déjà déjeuné ? Tu en veux ?'],
    'Tô sim, obrigado!': ['Yes, thanks!', '¡Sí, gracias!', 'Sì, grazie!', 'Oui, merci !'],
    'Tô sim, obrigada!': ['Yes, thanks!', '¡Sí, gracias!', 'Sì, grazie!', 'Oui, merci !'],
    'Já são quase dez e meia... vou dormir, {0}. Boa noite! Fecha a porta quando sair?': ['It’s almost ten thirty... I’m going to bed, {0}. Good night! Close the door when you leave?', 'Ya son casi las diez y media... me voy a dormir, {0}. ¡Buenas noches! ¿Cierras la puerta al salir?', 'Sono quasi le dieci e mezza... vado a dormire, {0}. Buonanotte! Chiudi la porta quando esci?', 'Il est presque dix heures et demie... je vais dormir, {0}. Bonne nuit ! Tu fermes la porte en sortant ?'],
    'Boa noite, Lúcia!': ['Good night, Lúcia!', '¡Buenas noches, Lúcia!', 'Buonanotte, Lúcia!', 'Bonne nuit, Lúcia !'],
    // ---- a porta da casa dela (cidade.js chama)
    'Entrar na casa da Lúcia': ['Go into Lúcia’s house', 'Entrar en la casa de Lúcia', 'Entrare in casa di Lúcia', 'Entrer chez Lúcia'],
    'Você ainda não é tão próximo da Lúcia para entrar na casa dela.': ['You’re not close enough to Lúcia yet to go into her house.', 'Todavía no eres tan cercano a Lúcia como para entrar en su casa.', 'Non sei ancora abbastanza vicino a Lúcia per entrare in casa sua.', 'Tu n’es pas encore assez proche de Lúcia pour entrer chez elle.'],
    'Você ainda não é tão próxima da Lúcia para entrar na casa dela.': ['You’re not close enough to Lúcia yet to go into her house.', 'Todavía no eres tan cercana a Lúcia como para entrar en su casa.', 'Non sei ancora abbastanza vicina a Lúcia per entrare in casa sua.', 'Tu n’es pas encore assez proche de Lúcia pour entrer chez elle.'],
    'A Lúcia não está em casa agora.': ['Lúcia isn’t home right now.', 'Lúcia no está en casa ahora.', 'Lúcia non è in casa adesso.', 'Lúcia n’est pas chez elle pour le moment.'],
    'A Lúcia já está dormindo. Melhor não incomodar.': ['Lúcia is already asleep. Better not disturb her.', 'Lúcia ya está durmiendo. Mejor no molestar.', 'Lúcia sta già dormendo. Meglio non disturbare.', 'Lúcia dort déjà. Mieux vaut ne pas la déranger.'],
    'A Lúcia está se arrumando para o encontro!': ['Lúcia is getting ready for your date!', '¡Lúcia se está arreglando para la cita!', 'Lúcia si sta preparando per l’appuntamento!', 'Lúcia se prépare pour le rendez-vous !'],
    'Casa da Lúcia': ['Lúcia’s house', 'Casa de Lúcia', 'Casa di Lúcia', 'Maison de Lúcia'],
  };
  if (typeof I18N !== 'undefined') for (const k of Object.keys(TRAD)) if (!I18N[k]) I18N[k] = TRAD[k];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const G2 = (m, f) => T(fem() ? f : m);

  // ================================================================== AS 10 PINTURAS (pixel art 40 × 30, pintadas em camadas)
  const PW = 40, PH = 30;
  const hx = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const mistura = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  function pintor(semente) {
    const cor = new Array(PW * PH).fill(null), cam = new Array(PW * PH).fill(0); let L = 0, s = semente | 0;
    const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    const px = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= PW || y >= PH) return; const i = y * PW + x; cor[i] = c; cam[i] = L; };
    const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
    const elipse = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) px(x, y, c); } };
    const ceu = (y0, y1, c0, c1) => { for (let y = y0; y < y1; y++) { const k = (y - y0) / Math.max(1, y1 - y0 - 1); for (let x = 0; x < PW; x++) px(x, y, mistura(c0, c1, clamp(k + (((x + y) % 2) ? 0.04 : -0.04), 0, 1))); } };
    const linha = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 1; for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); };
    const tri = (x0, y0, x1, y1, x2, y2, c) => { const mnx = Math.floor(Math.min(x0, x1, x2)), mxx = Math.ceil(Math.max(x0, x1, x2)), mny = Math.floor(Math.min(y0, y1, y2)), mxy = Math.ceil(Math.max(y0, y1, y2)), ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
      for (let y = mny; y <= mxy; y++) for (let x = mnx; x <= mxx; x++) { const X = x + 0.5, Y = y + 0.5, a = ((x1 - X) * (y2 - Y) - (x2 - X) * (y1 - Y)) / ar, b = ((x2 - X) * (y0 - Y) - (x0 - X) * (y2 - Y)) / ar; if (a >= 0 && b >= 0 && a + b <= 1) px(x, y, c); } };
    const camada = () => { L++; };
    return { px, rect, elipse, ceu, linha, tri, camada, rnd, cor, cam };
  }
  const PINTURAS = [
    { id: 'lago', d(p) {                                                   // o lago no fim de tarde, com o píer
      p.ceu(0, 15, '#e8735a', '#f7d28a'); p.camada(); p.elipse(28, 12, 3.2, 3.2, '#fff0b0'); p.camada();
      for (let x = 0; x < PW; x++) { const h = 13 + Math.round(Math.sin(x * 0.45) * 1.2 + Math.sin(x * 0.17) * 0.8); p.rect(x, h, 1, 16 - h, '#3f6a3a'); } p.camada();
      for (let y = 15; y < PH; y++) for (let x = 0; x < PW; x++) p.px(x, y, mistura('#5a7fb0', '#2f4f7a', (y - 15) / 15 + (((x + y) % 3) ? 0 : 0.05)));
      p.camada(); for (let y = 16; y < 27; y += 2) { const w = 5 - (y - 16) / 3; p.rect(28 - w / 2 + ((y / 2) % 2), y, Math.max(1, w), 1, '#f7c07a'); }
      p.camada(); p.rect(3, 20, 17, 1, '#7a4a24'); p.rect(3, 21, 17, 1, '#5b3a1a'); for (const x of [4, 9, 14, 19]) p.rect(x, 22, 1, 3, '#4a2a12');
      p.camada(); p.px(10, 19, '#2a1206'); p.px(10, 18, '#2a1206'); p.px(16, 19, '#2a1206'); } },
    { id: 'cafe', d(p) {                                                   // a cafeteria: toldo listrado, vitrine, porta
      p.ceu(0, 8, '#8fc8ee', '#cfe8f6'); p.camada(); p.rect(3, 6, 34, 22, '#f2e2c4'); p.rect(0, 27, PW, 3, '#bdb6a8'); p.camada();
      for (let x = 3; x < 37; x++) p.rect(x, 11, 1, 3, Math.floor((x - 3) / 2) % 2 ? '#f4efe2' : '#c8352b'); for (let x = 3; x < 37; x += 2) p.px(x, 14, '#c8352b');
      p.camada(); p.rect(6, 16, 9, 9, '#5b3a22'); p.rect(7, 17, 7, 7, '#bfe0f0'); p.rect(17, 16, 7, 11, '#6a4428'); p.rect(18, 17, 5, 4, '#bfe0f0'); p.rect(26, 16, 9, 9, '#5b3a22'); p.rect(27, 17, 7, 7, '#bfe0f0');
      p.camada(); p.rect(12, 6, 16, 4, '#6a4428'); for (const [x, y] of [[14, 7], [14, 8], [15, 7], [15, 8], [17, 7], [17, 8], [18, 7], [19, 8], [21, 7], [21, 8], [22, 7], [24, 7], [24, 8], [25, 7], [25, 8]]) p.px(x, y, '#f2c230');
      p.camada(); p.rect(9, 21, 3, 2, '#f4f4ec'); p.px(10, 20, '#e8e8e0'); p.rect(29, 21, 3, 2, '#e8892a'); p.px(30, 20, '#3a2012'); p.px(22, 22, '#f2c230'); } },
    { id: 'grao', d(p) {                                                   // o Grão dormindo na caminha rosa
      p.rect(0, 0, PW, 22, '#f4e2b8'); p.rect(0, 22, PW, 8, '#c9a27a'); p.camada();
      p.elipse(20, 22, 13, 5.2, '#c8556a'); p.elipse(20, 21.5, 10.5, 3.6, '#f4c8d8'); p.camada();
      p.elipse(21, 19, 8, 3.8, '#4a2f1f'); p.elipse(13.5, 18.2, 3.6, 3.2, '#4a2f1f'); p.camada();
      p.px(11, 15, '#4a2f1f'); p.px(12, 15, '#4a2f1f'); p.px(15, 15, '#4a2f1f'); p.px(16, 15, '#4a2f1f'); p.px(11, 14, '#4a2f1f'); p.px(16, 14, '#4a2f1f'); p.px(12, 15, '#e89aa8'); p.px(15, 15, '#e89aa8');
      for (const x of [18, 21, 24]) p.rect(x, 16, 1, 2, '#5c3a26'); p.linha(28, 20, 31, 22, '#5c3a26'); p.linha(31, 22, 26, 23, '#5c3a26'); p.elipse(19, 21, 5, 1.2, '#c99a6a');
      p.camada(); p.rect(12, 18, 2, 1, '#101010'); p.rect(15, 18, 2, 1, '#101010'); p.px(14, 19, '#e89aa8');
      p.camada(); for (const [x, y] of [[27, 8], [28, 8], [29, 8], [28, 9], [27, 10], [28, 10], [29, 10], [32, 4], [33, 4], [33, 5], [32, 6], [33, 6]]) p.px(x, y, '#9a8a7a'); } },
    { id: 'girassois', d(p) {                                              // girassóis no vaso, na mesa da avó
      p.ceu(0, 22, '#d8e8ec', '#c8dce2'); p.rect(0, 22, PW, 8, '#8a5a2b'); p.rect(0, 22, PW, 1, '#6a4422'); p.camada();
      p.rect(16, 15, 8, 8, '#9fc0c8'); p.rect(17, 14, 6, 1, '#9fc0c8'); p.rect(16, 15, 2, 8, '#bcd6dc'); p.camada();
      p.linha(19, 15, 12, 7, '#4f8a3a'); p.linha(20, 15, 20, 4, '#4f8a3a'); p.linha(21, 15, 28, 8, '#4f8a3a'); p.elipse(16, 11, 2, 1, '#5f9a44'); p.elipse(24, 12, 2, 1, '#5f9a44'); p.camada();
      for (const [x, y] of [[12, 7], [20, 4], [28, 8]]) { p.elipse(x, y, 3.4, 3.4, '#f2c230'); p.elipse(x, y, 2.6, 2.6, '#f7d24a'); } p.camada();
      for (const [x, y] of [[12, 7], [20, 4], [28, 8]]) { p.elipse(x, y, 1.4, 1.4, '#6a3a1a'); p.px(x - 1, y - 1, '#8a5a2a'); } } },
    { id: 'praca', d(p) {                                                  // a praça com o mastro e a bandeira
      p.ceu(0, 18, '#8fc8ee', '#e2f2fa'); p.camada(); p.rect(0, 18, PW, 12, '#6fae4a'); p.tri(14, 30, 26, 30, 20, 18, '#d8c39a'); p.camada();
      for (const [x, y] of [[5, 16], [35, 15], [9, 17]]) { p.rect(x - 0.5, y, 1, 4, '#5b3a22'); p.elipse(x, y - 2, 3.4, 3, '#3f7a33'); } p.camada();
      p.rect(19, 2, 1, 19, '#d8d8d0'); p.rect(18, 20, 3, 2, '#cfc4a6'); p.camada(); p.rect(20, 3, 8, 5, '#1f7a4d'); p.tri(21, 5.5, 24, 3.6, 27, 5.5, '#f2c230'); p.tri(21, 5.5, 24, 7.4, 27, 5.5, '#f2c230'); p.elipse(24, 5.5, 1.3, 1.3, '#2a3f66');
      p.camada(); p.rect(6, 24, 5, 1, '#8a5a2b'); p.rect(29, 24, 5, 1, '#8a5a2b'); p.px(6, 25, '#5b3a22'); p.px(10, 25, '#5b3a22'); p.px(29, 25, '#5b3a22'); p.px(33, 25, '#5b3a22'); } },
    { id: 'serra', d(p) {                                                  // a serra ao longe, os campos
      p.ceu(0, 16, '#9fc8ea', '#eef6fa'); p.camada(); p.elipse(9, 5, 4, 1.5, '#ffffff'); p.elipse(30, 7, 5, 1.6, '#ffffff'); p.camada();
      p.tri(-4, 17, 12, 5, 24, 17, '#7a8fb0'); p.tri(14, 17, 28, 3, 44, 17, '#6f84a6'); p.camada(); p.tri(-2, 20, 8, 11, 20, 20, '#4f7a4a'); p.tri(16, 20, 30, 10, 42, 20, '#5a8a4a'); p.camada();
      for (let y = 20; y < PH; y++) p.rect(0, y, PW, 1, (Math.floor((y - 20) / 2) % 2) ? '#9ac46a' : '#c8d46a'); p.camada();
      p.rect(25, 21, 5, 3, '#f4efe2'); p.tri(24.5, 21, 27.5, 19, 30.5, 21, '#b5552e'); p.px(27, 22, '#3a5f8a'); } },
    { id: 'noite', d(p) {                                                  // a noite estrelada em cima dos telhados
      p.ceu(0, 22, '#0f1a3a', '#2a3f66'); p.camada(); for (let i = 0; i < 26; i++) p.px(p.rnd() * PW, p.rnd() * 18, i % 4 ? '#fff6c8' : '#ffffff'); p.camada();
      p.elipse(30, 6, 3.4, 3.4, '#f4efc8'); p.px(29, 5, '#d8d2a8'); p.px(31, 7, '#d8d2a8'); p.camada();
      p.rect(0, 22, PW, 8, '#1a1a24'); p.tri(0, 22, 6, 17, 12, 22, '#1a1a24'); p.tri(10, 22, 17, 16, 24, 22, '#1a1a24'); p.tri(22, 22, 29, 18, 36, 22, '#1a1a24'); p.rect(33, 16, 2, 5, '#1a1a24');
      p.camada(); for (const [x, y] of [[4, 24], [8, 25], [15, 23], [19, 26], [27, 24], [31, 25], [36, 23]]) p.rect(x, y, 2, 2, '#f2c230'); } },
    { id: 'cappuccino', d(p) {                                             // o cappuccino com coração na espuma
      p.rect(0, 0, PW, PH, '#c9a27a'); for (let y = 0; y < PH; y += 4) p.rect(0, y, PW, 1, '#b8916a'); p.camada();
      p.elipse(20, 22, 15, 4.6, '#f4f4ec'); p.elipse(20, 22, 12, 3.4, '#e4e4dc'); p.camada();
      p.rect(9, 12, 22, 10, '#f4f4ec'); p.elipse(20, 21.5, 11, 2.5, '#f4f4ec'); p.elipse(32, 16, 3, 3.2, '#f4f4ec'); p.elipse(32, 16, 1.5, 1.8, '#c9a27a'); p.camada();
      p.elipse(20, 12, 11, 3, '#e8e8e0'); p.elipse(20, 12, 10, 2.4, '#c89a5a'); p.camada();
      p.elipse(18.6, 11.6, 1.6, 1.1, '#f7efe0'); p.elipse(21.4, 11.6, 1.6, 1.1, '#f7efe0'); p.tri(17, 12, 23, 12, 20, 14, '#f7efe0'); p.camada();
      for (const [x0, h] of [[15, 6], [20, 7], [25, 5]]) for (let k = 0; k < h; k++) p.px(x0 + (k % 2), 8 - k, '#ffffff'); } },
    { id: 'casa', d(p) {                                                   // a casa da avó (a dela): azul clarinho, porta azul
      p.ceu(0, 20, '#8fc8ee', '#d8eef8'); p.camada(); p.rect(0, 24, PW, 6, '#6fae4a'); p.rect(0, 26, PW, 4, '#c9a06a'); p.camada();
      p.rect(8, 12, 22, 13, '#cfe3f2'); p.tri(6, 12, 19, 4, 32, 12, '#b5552e'); p.camada(); p.rect(12, 16, 4, 9, '#3a5f8a'); p.px(15, 20, '#f2c230');
      p.rect(20, 15, 7, 5, '#f4efe2'); p.rect(21, 16, 5, 3, '#1e2c4a'); p.rect(20, 15, 1, 5, '#c8556a'); p.rect(26, 15, 1, 5, '#c8556a'); p.camada();
      p.rect(34, 15, 2, 10, '#5b3a22'); p.elipse(35, 12, 4.2, 4.6, '#3f7a33'); p.camada(); p.rect(22, 18, 2, 1, '#4a2f1f'); p.px(22, 17, '#4a2f1f'); p.px(23, 17, '#4a2f1f'); } },
    { id: 'bola', d(p) {                                                   // alguém jogando bola no sintético, no fim de tarde
      p.ceu(0, 12, '#f2a65a', '#f7d8a0'); p.camada(); for (let y = 12; y < PH; y++) p.rect(0, y, PW, 1, (Math.floor((y - 12) / 3) % 2) ? '#4f9a3f' : '#5aa84a'); p.camada();
      p.rect(0, 20, PW, 1, '#e8f2e0'); p.rect(31, 9, 1, 7, '#f4f4ec'); p.rect(38, 9, 1, 7, '#f4f4ec'); p.rect(31, 9, 8, 1, '#f4f4ec'); for (let y = 10; y < 16; y += 2) p.rect(32, y, 6, 1, '#cfd8c8'); p.camada();
      p.elipse(14, 13, 1.8, 1.8, '#c98e65'); p.rect(12, 15, 4, 5, '#3a64b8'); p.rect(12, 20, 4, 2, '#1c1c1f'); p.linha(13, 22, 11, 26, '#c98e65'); p.linha(15, 22, 19, 24, '#c98e65'); p.linha(12, 16, 9, 19, '#c98e65'); p.linha(16, 16, 19, 18, '#c98e65');
      p.camada(); p.rect(12, 11, 4, 2, '#2a1a10'); p.elipse(21, 24.5, 1.4, 1.4, '#f4f4ec'); p.px(21, 24, '#1c1c1f'); p.camada(); for (const x of [22, 24, 26]) p.px(x, 25, '#e8f2e0'); } },
  ];
  // a pintura i pronta: cores (null = tela) e a ORDEM em que os pixels aparecem (camada por camada; dentro dela, embaralhado)
  const CACHE = {};
  function gerarPintura(i) {
    i = ((i % 10) + 10) % 10; if (CACHE[i]) return CACHE[i];
    const p = pintor(7919 * (i + 3)); PINTURAS[i].d(p);
    const idx = []; for (let k = 0; k < PW * PH; k++) if (p.cor[k]) idx.push(k);
    const r = {}; let s = 1234 + i * 77; const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    for (const k of idx) r[k] = rnd();
    idx.sort((a, b) => p.cam[a] - p.cam[b] || r[a] - r[b]);
    // o esboço a lápis: as bordas entre cores diferentes
    const borda = new Array(PW * PH).fill(false);
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const k = y * PW + x, c = p.cor[k]; if (!c) continue; for (const [dx, dy] of [[1, 0], [0, 1]]) { const xx = x + dx, yy = y + dy; if (xx < PW && yy < PH && p.cor[yy * PW + xx] !== c && Math.abs(p.cam[yy * PW + xx] - p.cam[k]) > 0) borda[k] = true; } }
    return (CACHE[i] = { i, id: PINTURAS[i].id, cor: p.cor, ordem: idx, borda });
  }
  // desenha num canvas 40 × 30: progresso 0..1 (o esboço aparece assim que ela começa)
  function desenharPintura(g, i, prog, x0, y0) {
    const P = gerarPintura(i), n = Math.round(clamp(prog, 0, 1) * P.ordem.length), vis = new Uint8Array(PW * PH);
    for (let k = 0; k < n; k++) vis[P.ordem[k]] = 1;
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      const k = y * PW + x; g.fillStyle = vis[k] ? P.cor[k] : prog > 0 && P.borda[k] ? '#cfc6b4' : '#f6f2e8'; g.fillRect((x0 || 0) + x, (y0 || 0) + y, 1, 1);
    }
    return n;
  }
  // quantos sábados já passaram (o 1º sábado é o dia 6) e qual quadro sai em cada um
  const SAB0 = 6;
  const numSabado = (dia) => Math.floor((dia - SAB0) / 7);                // 0 = o 1º sábado; −1 = antes dele
  function prontas(dia, h) {                                               // quantos quadros já estão na parede (no máximo 10)
    const n = numSabado(dia), ds = ((dia - 1) % 7 + 7) % 7;
    if (n < 0) return 0;
    const hoje = ds === 5 ? (h >= H_GUARDA ? 1 : 0) : 1;                  // no sábado, o de hoje só entra depois que ela guarda as coisas
    return Math.min(10, n + hoje);
  }

  // ================================================================== a AGENDA dela no fim de semana (a posição sai da hora)
  const H_ACORDA = 6.5, H_ACAD_CHEGA = 7.75, H_ACAD_SAI = 10.25, H_PIQ_SAI = 13.5, H_GUARDA = 17.45, H_PIQ_FIM = 17.55, H_DORME = 22.5;
  const MONTA = 0.08, P_DUR = 0.5, E_DUR = 0.3, TRANS = 0.035;
  // (7.6.12) o domingo à noite: às 19h ela sai para a FEIRA DA PRAÇA (feira.js): a margarida da semana na barraca da Dona Zefa, as frutas
  //   na da Dona Neide, e volta para casa com a flor e a sacola (o resto da noite é em casa: a série, a cozinha e dormir às 22h30)
  const H_FEIRA_SAI = 19.0, F_FLORES = 0.24, F_TROCA = 0.1, F_FRUTAS = 0.24;
  // o piquenique: o paninho, o cavalete e onde ela fica (no gramado em frente à casa dela, do outro lado da rua de terra)
  const PIQ = { pano: { x: 6.45, z: 31.2, w: 1.8, d: 1.4 }, cav: { x: 4.45, z: 31.0 }, pinta: { x: 5.08, z: 31.5 }, come: { x: 6.2, z: 31.0 }, monta: { x: 6.05, z: 32.3 }, montaCav: { x: 5.1, z: 31.75 } };

  function criar(api) {
    const S = api.S, fala = api.fala;
    const M = { A: null, roupa: null, props: null, tex: null, texN: -1, texI: -1, ultimoCtx: null, circ: null, cvTela: null };
    const d = () => S().dados;
    const dia = () => d().dia || 1;
    const ds = () => api.diaSemana();

    // ---- as rotas (calculadas uma vez)
    function rotaAcad() { return M.rAcad || (M.rAcad = api.rotaCasaPorta('alves', 'academia', api.VEL_LUCIA)); }
    function rotaPiq() {
      if (M.rPiq) return M.rPiq;
      const C = api.casaAlves(); if (!C) return null;
      const s = C.porta ? C.porta.s : -1;
      const pts = [{ x: C.x, z: C.z - s * 0.9 }, { x: C.x, z: C.z + s * 0.25 }, { x: C.sx, z: C.sz }, { x: 5.0, z: 38.2 }, { x: 5.6, z: 33.2 }, { x: PIQ.monta.x, z: PIQ.monta.z }];
      return (M.rPiq = api.rotaDePontos(pts, api.VEL_LUCIA));
    }
    // os trechos da tarde: [ini, fim, 'P' (pintar) | 'E' (comer)]
    function segmentos() {
      const R = rotaPiq(); if (!R) return null;
      if (M.segs) return M.segs;
      const t0 = H_PIQ_SAI + R.dur + MONTA, L = []; let t = t0, k = 0;
      while (t < H_GUARDA - 0.05) { const tipo = k % 2 ? 'E' : 'P', f = Math.min(H_GUARDA, t + (tipo === 'P' ? P_DUR : E_DUR)); L.push([t, f, tipo]); t = f; k++; }
      if (L.length && L[L.length - 1][1] < H_GUARDA) L[L.length - 1][1] = H_GUARDA;
      return (M.segs = L);
    }
    const totalPintura = () => (segmentos() || []).filter((s) => s[2] === 'P').reduce((a, s) => a + (s[1] - s[0] - TRANS), 0);
    function progressoHoje(h) {
      const L = segmentos(); if (!L) return 0; let p = 0;
      for (const [a, b, tp] of L) { if (tp !== 'P' || h <= a + TRANS) continue; p += Math.min(h, b) - (a + TRANS); }
      return clamp(p / (totalPintura() || 1), 0, 1);
    }
    const sabado = () => ds() === 5, domingo = () => ds() === 6;
    // ---- (7.6.12) a feira: as duas barracas (a frente delas, onde o freguês para, no meio entre os dois lugares dos fregueses) e as rotas
    function rotaFeira() {
      if (M.rFeira !== undefined) return M.rFeira;
      const C = api.PRACA_C; if (!C || !api.rotaCasaPonto || !api.casaAlves()) return null;
      const zc = C.z - 7.25, fz = C.z - 9.7 + 1.7, flores = { x: C.x + 7.7, z: fz }, frutas = { x: C.x + 3.7, z: fz };
      const ents = [{ E: { x: C.x + 10.4, z: C.z - 1.6 }, I: { x: C.x + 10.4, z: zc } }, { E: { x: C.x + 0.9, z: zc }, I: { x: C.x + 2.2, z: zc } }];
      let ida = null, volta = null;
      // o ATALHO: em vez de dar a volta no quarteirão pela rede (uns 175 m), ela corta pelo gramado da rua de terra e passa no vão entre os
      //   dois prédios (x ≈ 12) até a calçada da avenida; daí segue a rede até a feira. Só vale se nada da colisão estiver no caminho.
      const Cs = api.casaAlves(), col = (S() && S().col) || [];
      const livre = (pts) => { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.4); for (let j = 0; j <= n; j++) { const x = a.x + (b.x - a.x) * j / n, z = a.z + (b.z - a.z) * j / n; if (col.some((r) => x > r.x0 - 0.35 && x < r.x1 + 0.35 && z > r.z0 - 0.35 && z < r.z1 + 0.35)) return false; } } return true; };
      const atalho = [{ x: Cs.x, z: Cs.z }, { x: Cs.sx, z: Cs.sz }, { x: Cs.sx + 1.5, z: 38.6 }, { x: 12.0, z: 36.4 }, { x: 12.0, z: 9.2 }];
      const okAtalho = livre(atalho.slice(1));
      for (const en of ents) {
        let b = null;
        if (okAtalho) { let r = null; try { r = api.rotaGente(12.0, 9.2, en.E.x, en.E.z); } catch (e) { r = null; } if (r) b = { pts: atalho.concat(r.map((q) => ({ x: q.x, z: q.z }))) }; }
        if (!b) { try { b = api.rotaCasaPonto('alves', en.E.x, en.E.z, api.VEL_LUCIA); } catch (e) { b = null; } } if (!b) continue;
        const i = api.rotaDePontos(b.pts.concat([en.E, en.I, { x: flores.x, z: zc }, flores]), api.VEL_LUCIA);
        const v = api.rotaDePontos([frutas, { x: frutas.x, z: zc }, en.I, en.E].concat(b.pts.slice().reverse()), api.VEL_LUCIA);
        if (!ida || i.L < ida.L) ida = i; if (!volta || v.L < volta.L) volta = v;
      }
      const troca = api.rotaDePontos([flores, { x: flores.x, z: zc }, { x: frutas.x, z: zc }, frutas], 1.1);
      return (M.rFeira = ida && volta ? { ida, volta, troca, flores, frutas } : null);
    }
    // as horas da ida à feira hoje (null: hoje não tem — não é domingo, ou tem encontro)
    function horasFeira() {
      if (!domingo() || encontroHoje()) return null;
      const F = rotaFeira(); if (!F) return null;
      const t1 = H_FEIRA_SAI + F.ida.dur, t2 = t1 + F_FLORES, t3 = t2 + F_TROCA, t4 = t3 + F_FRUTAS;
      return { sai: H_FEIRA_SAI, t1, t2, t3, t4, volta: t4 + F.volta.dur, F };
    }
    // o estado dela agora: { onde, ativ, k, R, ida, seg }
    function estado(h) {
      h = h == null ? d().hora : h;
      if (!api.fimDeSemana()) return null;
      if (h < H_ACORDA || h >= H_DORME) return { onde: 'dorme' };
      const RA = rotaAcad(), dA = RA ? RA.dur : 0.6, sai = H_ACAD_CHEGA - dA;
      if (h < sai) return { onde: 'casa', ativ: 'manha' };
      if (RA && h < H_ACAD_CHEGA) return { onde: 'rua', ativ: 'acadIda', R: RA, k: (h - sai) / dA, ida: true, roupa: 'treino' };
      if (h < H_ACAD_SAI) return { onde: 'academia', ativ: 'academia', roupa: 'treino' };
      if (RA && h < H_ACAD_SAI + dA) return { onde: 'rua', ativ: 'acadVolta', R: RA, k: 1 - (h - H_ACAD_SAI) / dA, ida: false, roupa: 'treino' };
      const HF = h >= H_FEIRA_SAI ? horasFeira() : null;
      if (HF && h < HF.volta) {
        const F = HF.F;
        if (h < HF.t1) return { onde: 'rua', ativ: 'feiraIda', R: F.ida, k: (h - HF.sai) / F.ida.dur, ida: true, roupa: 'pique' };
        if (h < HF.t2) return { onde: 'feira', ativ: 'flores', k: (h - HF.t1) / F_FLORES, roupa: 'pique' };
        if (h < HF.t3) return { onde: 'feira', ativ: 'troca', k: (h - HF.t2) / F_TROCA, roupa: 'pique' };
        if (h < HF.t4) return { onde: 'feira', ativ: 'frutas', k: (h - HF.t3) / F_FRUTAS, roupa: 'pique' };
        return { onde: 'rua', ativ: 'feiraVolta', R: F.volta, k: (h - HF.t4) / F.volta.dur, ida: true, roupa: 'pique' };
      }
      if (sabado() && !encontroHoje()) {
        const RP = rotaPiq(), dP = RP ? RP.dur : 0.2, chega = H_PIQ_SAI + dP;
        if (h < H_PIQ_SAI) return { onde: 'casa', ativ: 'casa' };
        if (RP && h < chega) return { onde: 'rua', ativ: 'piqIda', R: RP, k: (h - H_PIQ_SAI) / dP, ida: true, roupa: 'pique' };
        if (h < chega + MONTA) return { onde: 'piq', ativ: 'monta', k: (h - chega) / MONTA, roupa: 'pique' };
        if (h < H_GUARDA) { const seg = (segmentos() || []).find((s) => h >= s[0] && h < s[1]) || [chega + MONTA, H_GUARDA, 'P']; return { onde: 'piq', ativ: seg[2] === 'P' ? 'pinta' : 'come', seg, roupa: 'pique' }; }
        if (h < H_PIQ_FIM) return { onde: 'piq', ativ: 'guarda', k: (h - H_GUARDA) / (H_PIQ_FIM - H_GUARDA), roupa: 'pique' };
        if (RP && h < H_PIQ_FIM + dP) return { onde: 'rua', ativ: 'piqVolta', R: RP, k: 1 - (h - H_PIQ_FIM) / dP, ida: false, roupa: 'pique' };
      }
      return { onde: 'casa', ativ: 'casa' };
    }
    // o encontro de domingo (ou o de hoje, qualquer que seja): ela está se arrumando / fora
    function encontroHoje() { const E = api.encontroMarcado && api.encontroMarcado(); return !!(E && E.dia === dia()); }   // (8.0.12) mesmo depois de começar (feito): senão, no domingo às 19h, a feira punha uma segunda Lúcia na rua durante o encontro
    // ---- para a porta da casa (cidade.js) e para o namoro.js: ela está em casa e acordada agora?
    //   null = em casa · 'dorme' · 'fora' · 'encontro'
    function luciaEmCasa() {
      const h = d().hora, E = api.encontroMarcado && api.encontroMarcado();
      if (E && !E.feito && E.dia === dia() && h >= (E.hora || 19) - 1 && h < (E.hora || 19) + 3) return 'encontro';
      if (h < H_ACORDA || h >= H_DORME) return 'dorme';
      if (api.fimDeSemana()) { const e = estado(h); return e && e.onde === 'casa' && e.ativ !== 'manha' ? null : 'fora'; }
      // na semana: de manhã ela já saiu cedo; volta do café às 17h (no dia do jogo combinado, bem depois)
      const R = api.rotaLucia && api.rotaLucia(), dur = R ? R.dur : 0.6;
      if (api.luciaJogaHoje && api.luciaJogaHoje()) return h >= api.horaDoFutebol() + 2.6 ? null : 'fora';
      return h >= api.luciaSai() + dur + 0.1 ? null : 'fora';
    }

    // ---- o boneco dela (a roupa muda: treino / piquenique). Tipo próprio: só a pose fica com a cidade
    const ROUPAS = { treino: [18, ['#f4a6c0', '#1c1c1f', '#f2f2ee']], pique: [13, ['#f2c230', '#d8c39a', '#f2f2ee', '#e8742a']] };
    function ator(roupa, cena) {
      if (M.A && M.roupa === roupa) return M.A; if (M.A && !cena && !M.A.oculto && !S().dentro && S().modo !== 'cena' && api.noQuadro && api.noQuadro(M.A.x, M.A.z, 70)) return M.A;   // (8.18.0) não troca de roupa à vista
      if (M.A) { soltarProps(M.A); M.A.pnFim = true; api.descartarPessoa(M.A); M.A = null; }
      const R = ROUPAS[roupa] || ROUPAS.pique, A = api.criarNPCFixo(api.apLucia(), true, R[0], R[1]);
      A.tipo = 'luciaFds'; A.rotina = true; A.vel = api.VEL_LUCIA; M.A = A; M.roupa = roupa; api.sumirV(A);
      return A;
    }
    function registrarFala(A) { const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.lucia = { A, nome: T('Lúcia Alves'), voz: 0 }; }
    function some() { const A = M.A; if (A && !A.oculto) { api.sumirV(A); A.andando = false; A.sentado = false; A.chao = false; A.poseFn = null; A.gesto = null; A.comendo = 0; soltarProps(A); } }

    // ---- o PINCEL e a PALETA (na ponta das mãos), o SANDUÍCHE
    function naPonta(A, lado, obj) { const b = lado === 'E' ? A.m.bracoE : A.m.bracoD, ant = b.cotovelo || b; obj.position.set(0, -0.65 - (b.cotovelo ? b.cotovelo.position.y : 0), 0); ant.add(obj); return obj; }
    function soltarProps(A) { for (const k of ['pincel', 'paleta', 'lanche', 'flor', 'sacola']) { const o = A[k]; if (o && o.parent) o.parent.remove(o); A[k] = null; } }
    function pincel() { const G = new api.Geo(); G.box(0.22, 0.016, 0.016, '#8a5a2b', 0.06, 0, 0); G.box(0.03, 0.022, 0.022, '#c9ced4', 0.18, 0, 0); G.box(0.035, 0.018, 0.018, '#c8352b', 0.21, 0, 0); return G.malha(api.MAT); }
    function paleta() {
      const G = new api.Geo(); G.box(0.2, 0.012, 0.15, '#d8b07a', 0.05, 0, 0);
      for (const [x, z, c] of [[0.0, -0.04, '#c8352b'], [0.05, -0.05, '#f2c230'], [0.1, -0.03, '#3a64b8'], [0.12, 0.02, '#4f9a3f'], [0.03, 0.04, '#f4f4ec']]) G.box(0.028, 0.008, 0.028, c, x, 0.01, z);
      return G.malha(api.MAT);
    }
    // (7.6.12) a margarida (na mão esquerda, de pé) e a sacola de pano com as frutas (pendurada na direita)
    function margarida() {                                               // o cabo no X da mão (como o pincel): com o antebraço erguido, fica de pé
      const G = new api.Geo(); G.box(0.3, 0.016, 0.016, '#3f8a3a', 0.1, -0.008, 0); G.box(0.03, 0.06, 0.012, '#4f9a3f', 0.05, 0.0, 0);
      const x = 0.26; G.box(0.026, 0.11, 0.11, '#f8f8f0', x, -0.055, 0); G.box(0.02, 0.15, 0.05, '#f8f8f0', x, -0.075, 0); G.box(0.02, 0.05, 0.15, '#f8f8f0', x, -0.025, 0); G.box(0.034, 0.045, 0.045, '#f2c230', x + 0.01, -0.0225, 0);
      return G.malha(api.MAT);
    }
    function sacola() {                                                  // pendurada: as alças na mão, o corpo logo abaixo (o y da caixa é a base)
      const G = new api.Geo(); G.box(0.016, 0.09, 0.016, '#c8b38a', 0, -0.09, -0.05); G.box(0.016, 0.09, 0.016, '#c8b38a', 0, -0.09, 0.05);
      G.box(0.16, 0.2, 0.22, '#e8dcc0', 0, -0.28, 0); G.box(0.162, 0.05, 0.222, '#3f9a4a', 0, -0.23, 0);
      G.box(0.06, 0.06, 0.06, '#f2a030', 0.02, -0.11, -0.05); G.box(0.055, 0.055, 0.055, '#c8352b', -0.03, -0.11, 0.05); G.box(0.035, 0.1, 0.035, '#f2d040', 0.0, -0.11, 0.0);
      return G.malha(api.MAT);
    }
    // escolhendo na barraca: a direita aponta as coisas de vez em quando (sem a sacola), a cabeça acompanha; a esquerda com a flor perto do peito
    function poseCompra(A, m) {
      const t = A.t || 0, ap = A.sacola ? 0 : Math.max(0, Math.sin(t * 0.9)) ;
      m.bracoD.rotation.z = A.sacola ? 0.12 : 0.2 + 0.95 * ap; m.bracoD.rotation.x = 0.05; usarCotovelo(m.bracoD, 0, A.sacola ? 0.1 : 0.25 + 0.25 * ap);
      if (A.flor) { m.bracoE.rotation.z = 0.55; m.bracoE.rotation.x = -0.12; usarCotovelo(m.bracoE, 0, 1.25); }
      if (m.cabecaLigada) { usarCabeca(m, -0.06 + 0.05 * Math.sin(t * 1.7)); m.cabeca.rotation.y = 0.18 * Math.sin(t * 0.45); }
    }
    // andando com as compras: a flor perto do peito (o antebraço ligado, senão a flor some com ele) e a sacola balançando na direita
    function poseCarrega(A, m) {
      if (A.flor) { m.bracoE.rotation.z = 0.42; m.bracoE.rotation.x = -0.1; usarCotovelo(m.bracoE, 0, 1.15); }
      if (A.sacola) { m.bracoD.rotation.z *= 0.35; m.bracoD.rotation.x = 0.12; usarCotovelo(m.bracoD, 0, 0.08); }
    }
    // (7.6.14) o sanduíche na ponta dos dedos (antes ficava dentro do cubo da mão): para fora dela, entrando só 1,5 cm
    function sanduiche() { const G = new api.Geo(); G.box(0.11, 0.025, 0.08, '#e8c88a', 0, 0.1, 0); G.box(0.11, 0.012, 0.082, '#6cae3e', 0, 0.122, 0); G.box(0.11, 0.025, 0.08, '#e8c88a', 0, 0.135, 0); const m = G.malha(api.MAT); m.position.y = -0.1 - 0.045; const g = new THREE.Group(); g.add(m); return g; }
    // a pose de pintar (por cima do poseAtor): a direita no quadro, mexendo o pincel; a esquerda com a paleta na frente da barriga.
    //   De vez em quando ela dá um passinho para trás para olhar (a cabeça inclina).
    function posePintar(A, m) {
      const t = A.t || 0, s = Math.sin(t * 3.1), c = Math.cos(t * 2.3), olha = Math.sin(t * 0.37) > 0.82;
      m.bracoD.rotation.z = olha ? 0.5 : 1.42 + s * 0.13; m.bracoD.rotation.x = olha ? 0.15 : -0.12 + c * 0.12; usarCotovelo(m.bracoD, 0, olha ? 0.5 : 0.32 + Math.abs(s) * 0.18);
      m.bracoE.rotation.z = 0.62; m.bracoE.rotation.x = 0.32; usarCotovelo(m.bracoE, 0, 1.5);
      if (A.paleta) { A.paleta.rotation.z = -(0.62 + 1.5); A.paleta.rotation.x = -0.32; }
      if (A.pincel) A.pincel.rotation.z = olha ? -0.6 : -0.9;
      if (m.cabecaLigada) { usarCabeca(m, olha ? 0.05 : -0.08); m.cabeca.rotation.y = olha ? 0.25 : 0; }
    }
    // abaixada, ajeitando o pano / o cavalete
    function poseArruma(A, m) { const t = A.t || 0; m.bracoD.rotation.z = 0.75 + Math.sin(t * 4) * 0.1; m.bracoE.rotation.z = 0.7; m.bracoD.rotation.x = 0.15; m.bracoE.rotation.x = -0.15; usarCotovelo(m.bracoD, 0, 0.2); usarCotovelo(m.bracoE, 0, 0.2); m.corpo.rotation.z = -0.32; usarJoelhos(m, -0.25, -0.25); }

    // ---- os objetos do piquenique: o paninho xadrez (com a cesta, o bolo, as frutas, o suco) e o cavalete com a tela
    function texPano() {
      const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g = cv.getContext('2d');
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const a = Math.floor(x / 2) % 2, b = Math.floor(y / 2) % 2; g.fillStyle = a && b ? '#a8202a' : a || b ? '#d8505a' : '#f6efe4'; g.fillRect(x, y, 1, 1); }
      const t = new THREE.CanvasTexture(cv); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.4, 1.9); return api.guardar(t);
    }
    function montarProps() {
      if (M.props) return M.props;
      const s = S(), g = new THREE.Group(), pano = new THREE.Group(), cav = new THREE.Group();
      // o paninho e o que está em cima dele (tudo escala junto quando ela estende/recolhe)
      const pm = new THREE.Mesh(api.guardar(new THREE.PlaneGeometry(PIQ.pano.w, PIQ.pano.d)), api.guardar(new THREE.MeshLambertMaterial({ map: texPano() }))); pm.rotation.x = -Math.PI / 2; pm.position.y = 0.012; pano.add(pm);
      const G = new api.Geo();
      G.box(0.4, 0.2, 0.28, '#c9a06a', 0.55, 0.012, -0.35); G.box(0.42, 0.03, 0.3, '#a8804a', 0.55, 0.2, -0.35); G.box(0.03, 0.16, 0.03, '#8a6a3a', 0.4, 0.23, -0.35); G.box(0.03, 0.16, 0.03, '#8a6a3a', 0.7, 0.23, -0.35); G.box(0.33, 0.03, 0.03, '#8a6a3a', 0.55, 0.38, -0.35);   // a cesta
      G.box(0.3, 0.012, 0.3, '#f4f4ec', -0.05, 0.014, -0.1); G.box(0.18, 0.08, 0.12, '#f2c86a', -0.05, 0.026, -0.1); G.box(0.182, 0.012, 0.122, '#e8a83a', -0.05, 0.106, -0.1);   // o prato com o bolo de fubá
      G.box(0.07, 0.22, 0.07, '#f2a030', 0.3, 0.012, 0.25); G.box(0.04, 0.04, 0.04, '#f4f4ec', 0.3, 0.232, 0.25);   // o suco de laranja
      G.box(0.07, 0.07, 0.07, '#c8352b', -0.45, 0.012, 0.3); G.box(0.07, 0.07, 0.07, '#6cae3e', -0.36, 0.012, 0.36); G.box(0.012, 0.03, 0.012, '#5b3a22', -0.45, 0.082, 0.3);   // as frutas
      G.box(0.12, 0.18, 0.12, '#3a64b8', -0.55, 0.012, -0.4); G.box(0.13, 0.04, 0.13, '#c9ced4', -0.55, 0.19, -0.4);   // a garrafa térmica
      pano.add(G.malha(api.MAT)); pano.position.set(PIQ.pano.x, api.altura(PIQ.pano.x, PIQ.pano.z), PIQ.pano.z); g.add(pano);
      // o cavalete: três pernas de madeira, o apoio e a tela (com a textura da pintura, virada para o sul: para quem vem pela rua)
      const Gc = new api.Geo(), MAD = '#9a6a3a';
      const matMad = api.guardar(new THREE.MeshLambertMaterial({ color: MAD }));
      const perna = (x0, z0, x1, z1, h) => { const m = new THREE.Mesh(api.guardar(new THREE.BoxGeometry(0.035, h, 0.035)), matMad); m.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); m.rotation.z = Math.atan2(x0 - x1, h); m.rotation.x = -Math.atan2(z0 - z1, h); cav.add(m); };
      perna(-0.32, 0.14, -0.12, 0.02, 1.75); perna(0.32, 0.14, 0.12, 0.02, 1.75); perna(0, -0.42, 0, -0.04, 1.62);
      Gc.box(0.82, 0.04, 0.09, MAD, 0, 0.98, 0.07); Gc.box(0.8, 0.58, 0.035, '#e8e0cc', 0, 1.02, 0.045); Gc.box(0.1, 0.04, 0.04, MAD, 0, 1.6, 0.05);
      cav.add(Gc.malha(api.MAT));
      const cvt = document.createElement('canvas'); cvt.width = PW; cvt.height = PH; M.cvTela = cvt;
      const tx = new THREE.CanvasTexture(cvt); tx.magFilter = tx.minFilter = THREE.NearestFilter; tx.generateMipmaps = false; M.tex = api.guardar(tx); M.texN = -1; M.texI = -1;
      const tela = new THREE.Mesh(api.guardar(new THREE.PlaneGeometry(0.76, 0.54)), api.guardar(new THREE.MeshLambertMaterial({ map: M.tex }))); tela.position.set(0, 1.31, 0.065); cav.add(tela);
      cav.position.set(PIQ.cav.x, api.altura(PIQ.cav.x, PIQ.cav.z), PIQ.cav.z); cav.rotation.y = 0.42; g.add(cav);
      s.grupo.add(g); g.visible = false;
      return (M.props = { g, pano, cav, tela });
    }
    function tirarProps() { const P = M.props; if (!P) return; if (P.g.parent) P.g.parent.remove(P.g); M.props = null; tirarCirc(); }
    function tirarCirc() { const s = S(); if (M.circ && s && s.circ) { const i = s.circ.indexOf(M.circ); if (i >= 0) s.circ.splice(i, 1); } M.circ = null; }
    // a tela: o quadro de hoje (o número do sábado) até onde ela já pintou
    function atualizarTela(i, prog) {
      if (!M.cvTela) return;
      const P = gerarPintura(i), n = Math.round(clamp(prog, 0, 1) * P.ordem.length);
      if (n === M.texN && i === M.texI) return;
      const g = M.cvTela.getContext('2d'); desenharPintura(g, i, prog); M.texN = n; M.texI = i; M.tex.needsUpdate = true;
    }
    const quadroDeHoje = () => Math.max(0, numSabado(dia())) % 10;

    // ================================================================ todo quadro (a Lúcia de fim de semana na rua e o piquenique)
    function tick(dt) {
      const s = S(); if (!s || !s.dados) return;
      if (s.dados.luciaConheceu && !(s.dados.casasConhecidas || {}).alves) api.revelarCasaNPC('alves');   // conhecendo a Lúcia, a casa dela aparece no mapa
      if (s.dentro) { if (M.A) M.A.andando = false; return; }
      const e = estado();
      if (!e || e.onde !== 'feira') soltarLugarBanca();
      // os objetos do piquenique (só no sábado à tarde)
      if (e && e.onde === 'piq') {
        const P = montarProps(); P.g.visible = true;
        let kp = 1, kc = 1;
        if (e.ativ === 'monta') { kp = clamp(e.k / 0.5, 0, 1); kc = clamp((e.k - 0.5) / 0.5, 0, 1); }
        if (e.ativ === 'guarda') { kc = clamp(1 - e.k / 0.5, 0, 1); kp = clamp(1 - (e.k - 0.5) / 0.5, 0, 1); }
        P.pano.scale.setScalar(Math.max(0.001, 0.15 + 0.85 * kp)); P.pano.visible = kp > 0.01;
        P.cav.scale.set(1, Math.max(0.001, kc), 1); P.cav.visible = kc > 0.01;
        if (kc > 0.5 && !M.circ) { M.circ = { x: PIQ.cav.x, z: PIQ.cav.z - 0.1, r: 0.42 }; s.circ.push(M.circ); } else if (kc <= 0.5 && M.circ) tirarCirc();
        atualizarTela(quadroDeHoje(), progressoHoje(s.dados.hora));
      } else if (M.props) tirarProps();
      if (!e || e.onde === 'casa' || e.onde === 'dorme' || e.onde === 'academia') { some(); return; }
      const A = ator(e.roupa || 'pique');
      if (A.fala) { A.andando = false; return; }                      // conversando: fica parada
      A.ctx = e.ativ;
      if (e.onde === 'rua') {
        A.sentado = false; A.chao = false; A.poseFn = null; A.gesto = null; A.comendo = 0;
        if (e.ativ === 'feiraVolta') { for (const k of ['pincel', 'paleta', 'lanche']) if (A[k]) { if (A[k].parent) A[k].parent.remove(A[k]); A[k] = null; } segurarCompras(A, true, true); A.poseFn = poseCarrega; } else soltarProps(A);
        const p = A.oculto ? api.pontoNaRota(e.R, e.k) : api.pontoComDesvio(A, e.R, e.k, e.ida, api.VEL_LUCIA, dt);
        if (A.oculto) { api.surgirV(A, p.x, p.z, p.yaw); A.atrasoM = 0; A.offDJ = 0; registrarFala(A); }
        A.x = p.x; A.z = p.z; A.yawAlvo = e.ida ? p.yaw : p.yaw + Math.PI; A.andando = true; A.correndo = !!p.pressa; A.vel = api.VEL_LUCIA * (p.pressa ? 1.4 : 1);
        return;
      }
      // (7.6.12) na feira: para na frente da barraca de flores, passa pelo corredor até a das frutas e escolhe
      if (e.onde === 'feira') {
        const F = rotaFeira(); if (!F) { some(); return; }
        if (e.ativ === 'troca') soltarLugarBanca();
        A.sentado = false; A.chao = false; A.comendo = 0; A.gesto = null;
        if (e.ativ === 'troca') {
          const p = api.pontoNaRota(F.troca, clamp(e.k, 0, 1));
          if (A.oculto) { api.surgirV(A, p.x, p.z, p.yaw); registrarFala(A); }
          else if (Math.hypot(p.x - A.x, p.z - A.z) > 2) { A.x = p.x; A.z = p.z; }
          A.poseFn = poseCarrega; A.x = p.x; A.z = p.z; A.yawAlvo = p.yaw; A.andando = true; A.correndo = false; A.vel = 1.1; segurarCompras(A, true, false); return;
        }
        const alvo = lugarNaBanca(A, e.ativ) || (e.ativ === 'flores' ? F.flores : F.frutas);
        if (A.oculto) { api.surgirV(A, alvo.x, alvo.z, yawPara(0, -1)); registrarFala(A); }
        else if (Math.hypot(alvo.x - A.x, alvo.z - A.z) > 2) { A.x = alvo.x; A.z = alvo.z; A.yaw = A.yawAlvo = yawPara(0, -1); }   // o relógio pulou: já está lá
        segurarCompras(A, e.ativ === 'frutas' || e.k > 0.6, e.ativ === 'frutas' && e.k > 0.7);
        if (!irPara(A, alvo, dt, () => { A.yawAlvo = yawPara(0, -1); A.poseFn = poseCompra; }) && (A.flor || A.sacola)) A.poseFn = poseCarrega;
        return;
      }
      // no piquenique
      if (A.oculto) { api.surgirV(A, PIQ.monta.x, PIQ.monta.z, Math.PI / 2); registrarFala(A); }
      if (e.ativ === 'monta' || e.ativ === 'guarda') {
        const noPano = e.ativ === 'monta' ? e.k < 0.5 : e.k >= 0.5, alvo = noPano ? PIQ.monta : PIQ.montaCav;
        irPara(A, alvo, dt, () => { A.yawAlvo = noPano ? Math.PI / 2 : yawPara(PIQ.cav.x - A.x, PIQ.cav.z - A.z); A.poseFn = poseArruma; });
        A.sentado = false; A.chao = false; A.comendo = 0; soltarProps(A);
        return;
      }
      const [a] = e.seg, h = s.dados.hora, chegando = h < a + TRANS;
      if (e.ativ === 'pinta') {
        if (A.sentado) { A.sentado = false; A.chao = false; A.comendo = 0; A.x = PIQ.come.x; A.z = PIQ.come.z; }
        if (A.lanche) { if (A.lanche.parent) A.lanche.parent.remove(A.lanche); A.lanche = null; }
        irPara(A, PIQ.pinta, dt, () => {
          A.yawAlvo = yawPara(PIQ.cav.x - PIQ.pinta.x, PIQ.cav.z - PIQ.pinta.z);
          if (!A.pincel) A.pincel = naPonta(A, 'D', pincel()); if (!A.paleta) A.paleta = naPonta(A, 'E', paleta());
          A.poseFn = posePintar;
        }, chegando);
      } else {
        if (A.pincel || A.paleta) { for (const k of ['pincel', 'paleta']) { if (A[k] && A[k].parent) A[k].parent.remove(A[k]); A[k] = null; } }
        if (A.sentado) { A.comendo = Math.sin((A.t || 0) * 0.5) > -0.2 ? 1 : 0; return; }
        irPara(A, PIQ.come, dt, () => {
          A.poseFn = null; A.sentado = true; A.chao = true; A.assento = 0.17; A.x = PIQ.come.x; A.z = PIQ.come.z; A.yaw = A.yawAlvo = -Math.PI / 2; A.andando = false;
          if (!A.lanche) A.lanche = naPonta(A, 'D', sanduiche()); A.comendo = 1;
        }, chegando);
      }
    }
    // o lugar dela na frente da barraca: pega um dos dois lugares de freguês da feira.js (que fica reservado, e nenhum freguês para ali
    //   enquanto ela escolhe); sem lugar livre, fica no meio dos dois
    function lugarNaBanca(A, ativ) {
      if (M.lugarB && M.lugarB.ativ === ativ) return M.lugarB.q;
      soltarLugarBanca();
      const fe = S().feira, ev = fe && fe._P && fe._P.ev; if (!ev || !ev.spots) return null;
      const id = ativ === 'flores' ? 'flores' : 'frutas', L = ev.spots.filter((q) => q.V && q.V.B && q.V.B.id === id);
      const q = L.find((q2) => !q2.dono); if (!q) return null;
      q.dono = { A, estado: 'lucia' }; M.lugarB = { ativ, q: { x: q.x, z: q.z }, spot: q };
      return M.lugarB.q;
    }
    function soltarLugarBanca() { const L = M.lugarB; if (!L) return; if (L.spot && L.spot.dono && L.spot.dono.estado === 'lucia') L.spot.dono = null; M.lugarB = null; }
    function segurarCompras(A, flor, sac) {
      if (flor && !A.flor) A.flor = naPonta(A, 'E', margarida()); else if (!flor && A.flor) { if (A.flor.parent) A.flor.parent.remove(A.flor); A.flor = null; }
      if (sac && !A.sacola) A.sacola = naPonta(A, 'D', sacola()); else if (!sac && A.sacola) { if (A.sacola.parent) A.sacola.parent.remove(A.sacola); A.sacola = null; }
    }
    // anda até o ponto (no gramado, sem rede) e chama "chegou" — ou já está lá
    function irPara(A, p, dt, chegou, devagar) {
      const dx = p.x - A.x, dz = p.z - A.z, dd = Math.hypot(dx, dz), v = 1.1 * dt;
      if (dd <= Math.max(v, 0.03)) { A.x = p.x; A.z = p.z; A.andando = false; chegou(); return true; }
      A.poseFn = null; A.x += dx / dd * v; A.z += dz / dd * v; A.yawAlvo = yawPara(dx, dz); A.andando = true; A.correndo = false; A.vel = 1.1;
      void devagar; return false;
    }

    // ================================================================ CONVERSAR com ela (rua, piquenique, academia, casa)
    function alvos(v) {
      const s = S(), A = M.A; if (!A || A.oculto || s.dentro || A.fala) return;
      v.push({ x: A.x, z: A.z, r: 2.1, txt: T('Falar com a Lúcia'), fn: () => conversarLucia(A.ctx || 'pinta', A), y: 2.7, pri: true });
    }
    const PAPOS = {
      academia: [
        { p: 'Sabia que a Fernanda me chama de "a moça do café que nunca falta"? Você treina também?', ops: [['Treino sim, quando dá!', 'Então me chama um dia que eu vou junto!'], ['Prefiro jogar bola.', 'Bola também é treino! Mas abdominal eu duvido que você aguente, haha.']], c: ['Academia é coisa de gente fútil.', 'Ah... pra mim é saúde. Mas tudo bem.'] },
        { p: 'Sábado eu treino de manhã e pinto à tarde. Domingo é dia de ficar em casa com o Grão. É a minha semana perfeita.', ops: [['Parece uma rotina ótima.', 'É sim! Depois de cinco dias de café, eu mereço, né?'], ['Você pinta?', 'Pinto! Passa lá de tarde, no gramado em frente à minha casa. Mas não ri dos meus quadros, hein?']], c: ['Que vida mais sem graça.', 'Sem graça pra você, né. Eu gosto.'] },
        { p: 'Domingo de manhã a academia fica vazia. Só eu, a Fernanda e o barulho da esteira.', ops: [['Melhor assim, sem fila nos aparelhos!', 'Exatamente! O supino é todo meu, haha.'], ['Você não cansa?', 'Canso, mas depois do treino eu fico com o dia inteiro leve.']], c: ['E daí?', 'Nada, ué. Só tava contando.'] },
      ],
      come: [
        { p: 'O bolo de hoje é de fubá, receita da vó. Você gosta?', ops: [['Adoro bolo de fubá!', 'Então pega um pedaço, vai! ...Gostou? Nem precisa falar, tá na sua cara.'], ['Prefiro de chocolate.', 'Anotado! Semana que vem eu trago de chocolate.']], c: ['Fubá é comida de vó.', 'E é a melhor comida que existe. Hunf.'] },
        { p: 'Às vezes eu fico só olhando o céu daqui. Aquela nuvem ali parece um gato!', ops: [['Parece mesmo! Um gato gordo.', 'Gordo igual o Grão depois da ração, haha!'], ['Pra mim parece um coração.', 'U-um coração? É... parece um pouquinho.']], c: ['Parece uma nuvem. Só isso.', 'Que sem graça você.'] },
        { p: 'Eu trago lanche porque, quando começo a pintar, esqueço de voltar pra casa até escurecer.', ops: [['Isso é paixão de verdade.', 'É sim. Pintar me deixa calma de um jeito que nada mais deixa.'], ['Seu sanduíche parece ótimo.', 'É natural de frango! Da próxima vez eu faço um pra você, se quiser.']], c: ['Que vida parada.', 'Calma não é parada. É diferente.'] },
      ],
      // um papo para cada quadro (o 10º muda com a amizade: com 60 ela confessa que é o jogador)
      pinta: [
        { p: 'Esse é o lago no fim de tarde. O laranja do céu fica refletido na água... é difícil acertar essa cor.', ops: [['As cores estão lindas.', 'Obrigada! Eu misturei laranja com um pouquinho de rosa, que nem o céu de verdade.'], ['Dá pra ver até o píer!', 'Você reparou! O píer é o meu cantinho preferido do lago.']], c: ['Parece desenho de criança.', '...Eu pinto por prazer, tá? Não pra ser avaliada.'] },
        { p: 'Tô pintando o café! O toldo listrado, a vitrine... quero pendurar esse lá dentro, atrás do balcão.', ops: [['Vai ficar perfeito no balcão.', 'Né? Os clientes vão reconhecer na hora!'], ['Você não cansa do café nem no sábado?', 'Haha, é... acho que o café mora em mim.']], c: ['Pintar o lugar onde você trabalha? Que falta de criatividade.', 'Hunf. Eu gosto do meu café, tá?'] },
        { p: 'Adivinha quem é! O Grão dormindo na caminha rosa. Ele nem sabe que tá posando, haha.', ops: [['É a cara dele!', 'Né?! Até a listrinha das costas eu pus.'], ['Ele deve ser um ótimo modelo.', 'O melhor! Ele dorme dezesseis horas por dia, nunca se mexe.']], c: ['Mais um quadro de gato? Que clichê.', 'Gato nunca é clichê. Hunf.'] },
        { p: 'Girassóis no vaso, igual tinha na mesa da minha vó. Toda vez que eu pinto um, eu lembro dela.', ops: [['Que homenagem bonita.', 'Ela dizia que girassol é flor de gente teimosa, que sempre procura o sol.'], ['Você também planta flores?', 'Tento! Mas o Grão come as folhas. Então eu pinto, que ele não alcança.']], c: ['Girassol? Que coisa mais brega.', 'Era a flor preferida da minha vó... mas tudo bem.'] },
        { p: 'A praça com a bandeira lá no alto. Quando eu era pequena, achava que o mastro tocava as nuvens.', ops: [['Ainda parece que toca!', 'Né? Algumas coisas não mudam.'], ['Você cresceu aqui?', 'A vida inteira! Conheço cada banco daquela praça.']], c: ['Essa praça é feia demais pra virar quadro.', 'Feia? Ah... cada um vê de um jeito, né.'] },
        { p: 'A serra lá do norte da cidade. Eu nunca subi até o alto... um dia eu vou, e pinto a cidade lá de cima.', ops: [['Se for, me chama!', 'Combinado! Eu levo o lanche e você carrega o cavalete, haha.'], ['Parece um lugar calmo.', 'Deve ser. Daqui de baixo, pelo menos, parece.']], c: ['Morro é tudo igual.', 'Não é não. Mas tudo bem.'] },
        { p: 'Uma noite estrelada em cima dos telhados. Eu pinto de dia imaginando a noite, acredita?', ops: [['E acertou em cheio!', 'Ai, para... mas fiquei feliz.'], ['Por que não pinta de noite?', 'Porque eu tenho medo do escuro! ...Não conta pra ninguém.']], c: ['Tem estrela demais, não é assim de verdade.', 'É assim na minha cabeça, tá?'] },
        { p: 'Um cappuccino com coração na espuma. O meu preferido! Agora ele vai durar pra sempre, haha.', ops: [['Deu até vontade de tomar um.', 'Segunda-feira, no café, o primeiro é por minha conta!'], ['Você desenha coração no café de todo mundo?', 'S-só de quem eu gosto... quer dizer, de cliente especial! Haha.']], c: ['Café de novo? Você só pensa nisso.', '...É. Acho que sim.'] },
        { p: 'A casa da minha vó, onde eu moro. A porta azul, a janela da sala... é o meu lugar no mundo.', ops: [['Vai ficar lindo na sua sala.', 'Eu ia pendurar justamente na parede da sala! Você me lê, hein?'], ['Você sente falta dela morando lá?', 'Sinto. Mas a casa ainda tem o cheiro dela, então é como se ela estivesse.']], c: ['Pintar a própria casa? Que preguiça de ideia.', 'Hunf... é importante pra mim.'] },
        { p: 'É alguém jogando bola no sintético. Às vezes eu vejo o racha de longe e fico com vontade de pintar.', ops: [['Combina com a cidade.', 'Né? Bola é o que mais tem aqui.'], ['Coloca um gol no fundo!', 'Boa ideia! Eu ia esquecer da trave.']], c: ['Futebol pintado? Ninguém quer ver isso.', 'Eu quero, ué.'],
          perto: { p: 'Tá... você me pegou. Esse aqui é você, jogando bola no sintético. Eu fiz de memória!', ops: [['Eu? Sério?! Ficou incrível.', 'Ai, que vergonha... mas que bom que você gostou.'], ['Você me observa jogando, é?', 'E-eu? Imagina! Só... às vezes. Haha.']], c: ['Ficou nada a ver comigo.', '...Eu tentei, tá?'] } },
      ],
      // dentro de casa (namoro.js): um por momento do dia
      sofa: [{ p: 'Depois da academia eu desabo aqui. O Grão adora, ele vem deitar em cima de mim.', ops: [['Parece uma rotina ótima.', 'É sim! Depois de cinco dias de café, eu mereço, né?'], ['Ele deve ser um ótimo modelo.', 'O melhor! Ele dorme dezesseis horas por dia, nunca se mexe.']], c: ['Que vida parada.', 'Calma não é parada. É diferente.'] }],
      cozinha: [{ p: 'Tô fazendo o almoço! Arroz, feijão e uma farofinha. Simples, mas é comida de casa.', ops: [['Hmm, tá cheiroso!', 'Né? Se quiser, tem pra dois. Eu sempre faço a mais por costume.']], c: ['Comendo sozinha? Que triste.', 'Sozinha não, com o Grão. E agora com você, né?'] }],
      // (7.6.12) de noite: a janta, a sopa e (no domingo) as compras da feira
      janta: [{ p: 'Você já jantou? Quer um pouco?', ops: [['Já jantei, obrigado!|Já jantei, obrigada!', 'Então senta aí e me faz companhia enquanto eu como!']], c: ['Comendo sozinha? Que triste.', 'Sozinha não, com o Grão. E agora com você, né?'] }],
      cozinhaJanta: [{ p: 'Tô fazendo a janta! Hoje é sopinha de legumes, levinha pra dormir bem.', ops: [['Que cheiro bom!', 'Quer um pratinho? Sopa de noite é um abraço em forma de comida.']], c: ['Sopa? Isso é comida de doente.', 'Hunf. Sopa é ótima, tá? Você que não sabe o que é bom.'] }],
      cozinhaFeira: [{ p: 'Guardando as frutas da feira. Banana na fruteira, laranja na geladeira... e a margarida já tá na mesa!', ops: [['Ficou linda na mesa.', 'Né? A casa fica outra com uma florzinha.'], ['A Dona Neide te deu banana a mais de novo?', 'Deu! Ela diz que quem trabalha em café precisa de energia. Eu não discuto com a Dona Neide, haha.']], c: ['Que perda de tempo arrumar fruta.', 'Perda de tempo é fruta estragando na sacola. Hunf.'] }],
      mesa: [{ p: 'Você já almoçou? Tá servido?', ops: [['Tô sim, obrigado!|Tô sim, obrigada!', 'Então senta aí e me faz companhia enquanto eu como!']], c: ['Comendo sozinha? Que triste.', 'Sozinha não, com o Grão. E agora com você, né?'] }],
      brinca: [{ p: 'Olha ele! Ele fica doido com esse brinquedo de pena.', ops: [['Ele pula alto, hein!', 'Ele é um atleta! Igualzinho a você na bola, haha.']], c: ['Brincar com gato é perda de tempo.', 'Pra mim é o melhor tempo da semana. Hunf.'] }],
      bolos: [{ p: 'Tô treinando bolo pra vender no café! Essa é a terceira tentativa de bolo de laranja hoje.', ops: [['E as duas primeiras?', 'Uma solou, a outra o Grão lambeu a cobertura. Essa vai dar certo!'], ['Posso provar quando sair do forno?', 'Pode! Você vai ser o meu juiz oficial.|Pode! Você vai ser a minha juíza oficial.']], c: ['Três bolos no mesmo dia? Que exagero.', 'Exagero é chamar de exagero. Confeitaria é treino, igual futebol.'] }],
      cafeTarde: [{ p: 'Hora do café da tarde! Às três da tarde a casa inteira tinha cheiro de café, no tempo da minha vó.', ops: [['Que cheiro bom de café!', 'Quer uma xícara? Passado no coador de pano, igual ela fazia.'], ['Ela devia ser incrível.', 'Era. Às vezes eu ainda passo café às três só pra sentir que ela tá por perto.']], c: ['Café de novo? Você só pensa nisso.', '...É. Acho que sim.'] }],
      serie: [{ p: 'Tô vendo uma série de confeitaria. Eles fazem cada bolo que parece escultura!', ops: [['Posso ver um com você?', 'Hehe, pode! Mas o Grão já escolheu: ele quer o seu lugar no sofá.'], ['Você devia participar de uma dessas!', 'Eu?! Eu ia ficar tão nervosa que ia queimar até a água, haha.']], c: ['Série de bolo? Que coisa chata.', 'Chata é essa sua cara. Brincadeira... mas é legal, tá?'] }],
      feira: [
        { p: 'Eu venho na feira de noite porque de manhã tem a academia. E à noite é mais calminho, dá pra conversar com os feirantes.', ops: [['Faz sentido, é mais tranquilo mesmo.', 'Né? E o Seu Tião sempre tem uma história nova pra contar.'], ['Mas o pastel de queijo já acabou...', 'Acabou mesmo, ele voa antes das nove! Eu fico com o de palmito.']], c: ['Feira é coisa de gente velha.', 'Então eu sou velha com orgulho. Hunf.'] },
        { p: 'Toda semana eu levo uma margarida. Ela fica na mesa da sala até murchar, e aí já é domingo de novo.', ops: [['Que costume bonito.', 'Foi a minha vó que começou. Ela dizia que casa com flor é casa cuidada.'], ['Por que margarida?', 'É simples, alegre e dura bastante. Meio que nem eu, né? Haha.']], c: ['Gastar dinheiro com flor? Que desperdício.', 'Não é desperdício quando te deixa feliz a semana inteira.'] },
        { p: 'Você já provou a tapioca de coco da Dona Socorro? É a melhor coisa dessa feira.', ops: [['Vou provar agora!', 'Depois me conta! Se não gostar, eu como o resto, haha.'], ['Eu sou mais o caldo de cana.', 'Com limão? Aí sim, você tem bom gosto.']], c: ['Comida de feira é tudo igual.', 'Igual nada! Cada barraca tem uma mão diferente.'] },
      ],
      arruma: [{ p: 'Já tá ficando tarde... arrumando a cozinha antes de dormir.', ops: [['Quer ajuda?', 'Já tô acabando! Mas obrigada, viu?']], c: ['E daí?', 'Nada, ué. Só tava contando.'] }],
    };
    // a 1ª fala de cada momento (o "oi" que reage ao que ela está fazendo)
    const OI = {
      acadIda: ['Bom dia, {0}! Fim de semana é dia de academia. Tô indo lá treinar!', 'Oi! Não dá pra parar muito, senão eu perco o embalo até a academia, haha.'],
      acadVolta: ['Ufa! Treino pago. Agora é banho e descanso.', 'Oi, {0}! Tô morta... a Fernanda pegou pesado hoje.'],
      academia: ['Oi, {0}! Me ajuda a contar: ...trinta e um, trinta e dois... pronto, perdi a conta!', 'Fim de semana é o único tempo que eu tenho pra cuidar de mim. Na semana o café não deixa!'],
      monta: ['Ah, você me pegou montando o meu cantinho! Todo sábado à tarde eu venho pintar aqui.'],
      guarda: ['Já tá na hora de guardar tudo... a luz do fim de tarde é a mais bonita, mas some rapidinho.'],
      piqIda: ['Ah, você me pegou montando o meu cantinho! Todo sábado à tarde eu venho pintar aqui.'],
      piqVolta: ['Já tá na hora de guardar tudo... a luz do fim de tarde é a mais bonita, mas some rapidinho.'],
      come: ['Oi! Pausa pro lanche. Quer um pedaço de bolo? Eu trouxe a mais.', 'Pintar dá uma fome! Sanduíche natural e suco de laranja: o lanche oficial do sábado.'],
      pinta: ['Shh... só terminando essa pincelada. Pronto! Oi, {0}!'],
      sofa: ['Domingo é dia de sofá. Não me julga, haha.'], cozinha: ['Tô fazendo o almoço! Arroz, feijão e uma farofinha. Simples, mas é comida de casa.'],
      mesa: ['Você já almoçou? Tá servido?'], janta: ['Você já jantou? Quer um pouco?'],
      cozinhaJanta: ['Oi! Tô fazendo uma sopinha pra janta. A noite pede, né?'], cozinhaFeira: ['Cheguei da feira agorinha! Tô guardando as frutas.'], brinca: ['Olha ele! Ele fica doido com esse brinquedo de pena.'],
      bolos: ['Tô treinando bolo pra vender no café! Essa é a terceira tentativa de bolo de laranja hoje.'],
      cafeTarde: ['Hora do café da tarde! Às três da tarde a casa inteira tinha cheiro de café, no tempo da minha vó.'],
      feiraIda: ['Oi, {0}! Tô indo na feira antes que feche. Domingo à noite é a hora mais gostosa de lá.', 'Oi! Vou buscar a minha margarida da semana na barraca da Dona Zefa.'],
      flores: ['Olha, {0}! A Dona Zefa sempre separa a margarida mais bonita pra mim.', 'Oi! Escolhendo a florzinha da semana... no fim eu sempre levo a margarida, haha.'],
      troca: ['Agora as frutas! Laranja pro suco e banana pro lanche da semana.'],
      frutas: ['A Dona Neide sempre me dá uma banana a mais. Acho que eu tenho cara de quem precisa, haha.', 'Laranja, banana e maçã... pronto, a semana tá abastecida!'],
      feiraVolta: ['Missão cumprida: margarida e frutas! Agora é casa, banho e série.', 'Oi, {0}! Tô voltando pra casa. A sacola tá pesada, mas a florzinha compensa.'],
      serie: ['Tô vendo uma série de confeitaria. Eles fazem cada bolo que parece escultura!'], arruma: ['Já tá ficando tarde... arrumando a cozinha antes de dormir.'],
    };
    const POOL = { acadIda: 'academia', acadVolta: 'academia', academia: 'academia', monta: 'come', guarda: 'come', piqIda: 'come', piqVolta: 'come', come: 'come', pinta: 'pinta',
      janta: 'janta', cozinhaJanta: 'cozinhaJanta', cozinhaFeira: 'cozinhaFeira', feiraIda: 'feira', flores: 'feira', troca: 'feira', frutas: 'feira', feiraVolta: 'feira', sofa: 'sofa', cozinha: 'cozinha', mesa: 'mesa', brinca: 'brinca', bolos: 'bolos', cafeTarde: 'cafeTarde', serie: 'serie', arruma: 'arruma' };
    const tx = (k) => { const i = String(k).indexOf('|'); return i < 0 ? T(k) : T(fem() ? k.slice(i + 1) : k.slice(0, i)); };
    function estagioQuadro() { const p = progressoHoje(d().hora); return p < 0.35 ? 'Ainda tô no começo... por enquanto é só esboço e umas manchas.' : p < 0.8 ? 'Tá começando a ganhar forma, né? Ainda falta muita coisa.' : p < 0.999 ? 'Falta só o detalhe final! Hoje ele fica pronto.' : 'Pronto! Mais um pra parede lá de casa.'; }
    // conversar: o "oi" do momento, e o menu (conversar sobre o momento, chamar para sair, convidar para jogar)
    async function conversarLucia(ctx, A) {
      const s = S(), dd = s.dados, J = s.jog;
      A = A || M.A; if (!A) return;
      { const hh = dd.hora, HF = horasFeira();                         // (7.6.12) de noite, a cozinha e a mesa são da janta (e das compras da feira)
        if (ctx === 'cozinha' && hh >= 17) ctx = HF && hh >= HF.volta ? 'cozinhaFeira' : 'cozinhaJanta';
        else if (ctx === 'mesa' && hh >= 17) ctx = 'janta'; }
      registrarFala(A); A.fala = true;
      const virou = !A.sentado && !A.deitado && ctx !== 'pinta' && !A.naoVira;
      if (virou) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
      J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
      const posAntes = A.poseFn; if (ctx === 'pinta') A.poseFn = null;
      try {
        if (!dd.luciaConheceu && api.apresentacaoLucia) { await api.apresentacaoLucia(); Dialogo.esconder(); }
        const ab = api.falaAmizade('lucia');
        if (ab && ab.est === 'corte') { if (ab.l) await fala('lucia', ab.l); return; }
        if (dd.luciaBrava) { await fala('lucia', T('...Oi.')); return; }
        // o "oi" do momento (um por momento por dia; depois, a linha da amizade)
        const chave = dd.dia + ':' + ctx, vistos = dd.luciaOiFds || (dd.luciaOiFds = {});
        if (ab && ab.l) await fala('lucia', ab.l);
        else if (vistos[chave] == null && OI[ctx]) { const L = OI[ctx]; vistos[chave] = 1; for (const k of Object.keys(vistos)) if (!k.startsWith(dd.dia + ':')) delete vistos[k]; await fala('lucia', Tf(L[dd.dia % L.length], api.nomeJog())); }
        if (ctx === 'pinta') await fala('lucia', T(estagioQuadro()));
        const ops = [['papo', T('Conversar')]];
        if (api.Amizade.valor('lucia') >= 50 && !(api.encontroMarcado && api.encontroMarcado()) && !dd.luciaFechou && api.chamarLuciaSair && api.relPode('lucia')) ops.push(['sair', T('Chamar para sair')]);   // (8.1.8) namorando outra pessoa, ela pergunta (relacoes.js)
        if (dd.namorando && api.relTermina()) ops.push(['terminar', api.relTxt()]);
        if (api.jogosMistos && api.jogosMistos().length) ops.push(['jogar', T('Convidar para jogar')]);
        if (api.opcoesExtra) api.opcoesExtra('lucia', ops);                // (8.11.0)
        ops.push(['tchau', T('Tchau')]);
        const r = await Escolha.mostrar(T('O que você quer conversar?'), ops.map((o) => o[1])); Dialogo.esconder();
        const op = (ops[r] || [])[0];
        if (op === 'terminar') { await api.relTerminar('lucia'); return; }   // (8.1.8)
        if (api.opExtra && await api.opExtra(op, 'lucia', A)) return;
        if (op === 'papo') await papo(ctx);
        else if (op === 'sair') await api.chamarLuciaSair();
        else if (op === 'jogar') await api.convidarLuciaJogar();
      } finally {
        Dialogo.esconder(); A.fala = false; if (ctx === 'pinta') A.poseFn = posAntes;
        if (virou && ctx === 'pinta') A.yawAlvo = yawPara(PIQ.cav.x - A.x, PIQ.cav.z - A.z);
        api.gravar(dd.ponto || 'chegada');
      }
    }
    // o papo do momento: 2 por dia (o mesmo contador do café)
    async function papo(ctx) {
      const dd = d(), hoje = dd.dia || 1;
      const P = dd.luciaPapoDia && dd.luciaPapoDia.dia === hoje ? dd.luciaPapoDia : (dd.luciaPapoDia = { dia: hoje, n: 0, usados: [] });
      if (P.n >= 2) { await fala('lucia', T('Hoje já conversamos bastante! Amanhã tem mais, tá?')); return; }
      P.n++;
      let Q;
      if (POOL[ctx] === 'pinta') { const q = PAPOS.pinta[quadroDeHoje()]; Q = q.perto && api.Amizade.valor('lucia') >= 60 ? q.perto : q; }
      else { const L = PAPOS[POOL[ctx]] || PAPOS.come, us = dd.luciaPapoFds || (dd.luciaPapoFds = {}), i = (us[ctx] | 0) % L.length; us[ctx] = (us[ctx] | 0) + 1; Q = L[i]; }
      await fala('lucia', T(Q.p));
      const r = await Escolha.mostrar(T(Q.p), Q.ops.map((o) => tx(o[0])).concat([T(Q.c[0])]));
      if (r === Q.ops.length) { await api.falaGrossa('lucia', 'lucia', T(Q.c[0]), T(Q.c[1])); return; }
      const R = Q.ops[r] || Q.ops[0]; await fala('jog', tx(R[0])); await fala('lucia', tx(R[1]));
      api.Amizade.somar('lucia', 2);
    }
    function limpar() { soltarLugarBanca(); tirarProps(); if (M.A) { try { api.descartarPessoa(M.A); } catch (e) { /* nada */ } } M.A = null; M.roupa = null; }
    return { tick, alvos, estado, luciaEmCasa, horasFeira, conversarLucia, prontas: () => prontas(dia(), d().hora), desenharPintura, gerarPintura, quadroDeHoje, progressoHoje, limpar, _M: M, PIQ };
  }

  window.FutebolJS.registrarFase({ id: 'fimdesemana', nome: 'Fim de semana', nucleoMinimo: '7.5.9', iniciar: async () => {}, criar, gerarPintura, desenharPintura, PINTURAS, PW, PH });
})();
