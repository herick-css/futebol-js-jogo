/* =====================================================================
   FUTEBOL JS · hospitalMetro.js · (8.0.3) O HOSPITAL DA CIDADE GRANDE
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'hospitalMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js: o ponto "Hospital" do mapa abre o lugar 'mtHosp' (construir) e o governo dele pergunta a fome().
   - POR QUE EXISTE: morando na cidade grande, a fome (dias sem comer) levava ao hospital DA CIDADEZINHA (cidade.js: desmaio), com a
     cidadezinha montada por cima do mapa. Agora, longe da cidadezinha (cidade.js: longeAgora), quem cuida é este arquivo:
       · 2 dias sem comer: um aviso por dia (avisar). 3 dias, ou 12 h acordado no segundo dia: INTERNAÇÃO (internar): ele acorda na
         enfermaria daqui, 3 h no soro, -25 em Saudável, -5 em Confiante e 3 dias desnutrido (as mesmas contas do cidade.js).
   - O QUE TEM LÁ DENTRO (a base é o hospital da cidadezinha, interiores.js): a RECEPÇÃO (a ficha médica do cidade.js), a CLÍNICA
     (a Dra. Helena: consulta de graça, diz o que mais pede cuidado), a ENFERMARIA (duas macas com cortina, soro e monitor; o
     enfermeiro Davi aplica o SORO COM VITAMINAS: 300 fakes, 1h30, um por dia, conta como alimentação do dia, +10 em Saudável se
     estiver negativo e um dia a menos de desnutrição), a FARMÁCIA (os mesmos remédios e o mesmo painel do cidade.js), a CANTINA
     (comida saudável: quem acordou do desmaio come ali mesmo), a sala de espera com a TV (dicas de saúde) e o bebedouro.
   - A planta tem 22 x 15 m com três cantos recortados (nordeste, sudoeste e sudeste): o contorno não é um retângulo, como nas casas.
     Camera ao sul: as placas penduradas e os remédios do expositor ficam virados para o sul (ou na diagonal).
   - (8.0.58) A CLÍNICA também é onde a jogadora descobre a gravidez (o ultrassom com a Dra. Helena) e a ENFERMARIA é a maternidade (o
     parto): as duas cenas são do familia.js, que monta as peças por cima e devolve o lugar como estava.
   - C (o que vem do metropole.js): { api, M, mt, dd, t, card, avisoCard, pagar, semGrana, passar, gravar, sala, pronto, pxl, PISO, K,
     fechar, info }.
   - Salva em dados (os campos do cidade.js: soroDia, diasSemComer, desnutridoAte, desmaios, avisoFomeDia) e em dados.metro
     (soroVit: o dia do último soro com vitaminas; hospTV: a dica da vez).
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const PRECO_SORO = 300, H_SORO = 1.5;
  const PRATOS = [['hSopa', 35], ['hSand', 30], ['hFrutas', 25]];
  const TX = {
    // as placas
    pRecep: X('RECEPÇÃO', 'RECEPTION', 'RECEPCIÓN', 'ACCETTAZIONE', 'ACCUEIL'), pEnf: X('ENFERMARIA', 'WARD', 'ENFERMERÍA', 'INFERMERIA', 'INFIRMERIE'), pClin: X('CLÍNICA', 'CLINIC', 'CLÍNICA', 'AMBULATORIO', 'CLINIQUE'),
    pFarm: X('FARMÁCIA', 'PHARMACY', 'FARMACIA', 'FARMACIA', 'PHARMACIE'), pCant: X('CANTINA', 'CAFETERIA', 'CAFETERÍA', 'MENSA', 'CAFÉTÉRIA'), pNome: X('HOSPITAL CENTRAL', 'CENTRAL HOSPITAL', 'HOSPITAL CENTRAL', 'OSPEDALE CENTRALE', 'HÔPITAL CENTRAL'),
    // quem trabalha lá e as ações
    nRecep: X('Recepcionista', 'Receptionist', 'Recepcionista', 'Receptionist', 'Réceptionniste'), aRecep: X('Ver a ficha médica', 'See your medical record', 'Ver la ficha médica', 'Vedi la cartella clinica', 'Voir le dossier médical'),
    nMed: X('Dra. Helena', 'Dr. Helena', 'Dra. Helena', 'Dott.ssa Helena', 'Dre Helena'), aMed: X('Consulta com a médica', 'See the doctor', 'Consulta con la médica', 'Visita dalla dottoressa', 'Consulter la médecin'),
    nEnf: X('Enfermeiro Davi', 'Nurse Davi', 'Enfermero Davi', 'Infermiere Davi', 'Infirmier Davi'), aEnf: X('Soro com vitaminas', 'Vitamin drip', 'Suero con vitaminas', 'Flebo di vitamine', 'Perfusion de vitamines'),
    nFarm: X('Farmacêutico Renato', 'Pharmacist Renato', 'Farmacéutico Renato', 'Farmacista Renato', 'Pharmacien Renato'), aFarm: X('Comprar remédios', 'Buy medicine', 'Comprar medicamentos', 'Compra medicine', 'Acheter des médicaments'),
    nCant: X('Atendente da cantina', 'Cafeteria attendant', 'Encargada de la cafetería', 'Addetta alla mensa', 'Employée de la cafétéria'), aCant: X('Cantina do hospital', 'Hospital cafeteria', 'Cafetería del hospital', 'Mensa dell’ospedale', 'Cafétéria de l’hôpital'),
    nPac: X('Torcedor', 'Fan', 'Hincha', 'Tifoso', 'Supporter'), aPac: X('Falar com o torcedor', 'Talk to the fan', 'Hablar con el hincha', 'Parla con il tifoso', 'Parler au supporter'),
    aTV: X('Ver a TV', 'Watch the TV', 'Ver la tele', 'Guarda la TV', 'Regarder la télé'), aAgua: X('Beber água', 'Drink water', 'Beber agua', 'Bevi acqua', 'Boire de l’eau'),
    // a recepção
    recepOi: X('Hospital Central, bom dia. A sua ficha fica aqui comigo: vou abrir.', 'Central Hospital, hello. I keep your record here: let me open it.', 'Hospital Central, buenos días. Tu ficha está aquí conmigo: la abro.', 'Ospedale Centrale, buongiorno. La tua cartella è qui: la apro.', 'Hôpital Central, bonjour. Ton dossier est ici : je l’ouvre.'),
    // a consulta
    cOi: X('Senta aí. Vamos ver como você está.', 'Have a seat. Let’s see how you are doing.', 'Siéntate. Vamos a ver cómo estás.', 'Siediti. Vediamo come stai.', 'Assieds-toi. Voyons comment tu vas.'),
    cFome: X('Dias sem comer: {0}. Isso derruba qualquer atleta. Coma hoje, antes de treinar.', 'Days without eating: {0}. That brings any athlete down. Eat today, before training.', 'Días sin comer: {0}. Eso tumba a cualquier atleta. Come hoy, antes de entrenar.', 'Giorni senza mangiare: {0}. Questo abbatte qualsiasi atleta. Mangia oggi, prima di allenarti.', 'Jours sans manger : {0}. Ça met n’importe quel athlète à terre. Mange aujourd’hui, avant l’entraînement.'),
    cDesn: X('Você ainda está desnutrido: menos força, velocidade e fôlego até o corpo se recuperar. O soro com vitaminas da enfermaria encurta isso em um dia.|Você ainda está desnutrida: menos força, velocidade e fôlego até o corpo se recuperar. O soro com vitaminas da enfermaria encurta isso em um dia.',
      'You are still undernourished: less strength, speed and stamina until your body recovers. The vitamin drip in the ward shortens that by a day.|You are still undernourished: less strength, speed and stamina until your body recovers. The vitamin drip in the ward shortens that by a day.',
      'Sigues desnutrido: menos fuerza, velocidad y aire hasta que el cuerpo se recupere. El suero con vitaminas de la enfermería lo acorta un día.|Sigues desnutrida: menos fuerza, velocidad y aire hasta que el cuerpo se recupere. El suero con vitaminas de la enfermería lo acorta un día.',
      'Sei ancora denutrito: meno forza, velocità e fiato finché il corpo non recupera. La flebo di vitamine in infermeria accorcia tutto di un giorno.|Sei ancora denutrita: meno forza, velocità e fiato finché il corpo non recupera. La flebo di vitamine in infermeria accorcia tutto di un giorno.',
      'Tu es encore dénutri : moins de force, de vitesse et de souffle tant que le corps ne récupère pas. La perfusion de vitamines de l’infirmerie raccourcit ça d’un jour.|Tu es encore dénutrie : moins de force, de vitesse et de souffle tant que le corps ne récupère pas. La perfusion de vitamines de l’infirmerie raccourcit ça d’un jour.'),
    c_saudavel: X('A sua saúde está baixa. O polivitamínico da farmácia ajuda a sair do buraco, mas o que resolve é comer direito todo dia.', 'Your health is low. The multivitamin at the pharmacy helps you out of the hole, but eating right every day is what fixes it.', 'Tu salud está baja. El multivitamínico de la farmacia ayuda a salir del pozo, pero lo que resuelve es comer bien todos los días.', 'La tua salute è bassa. Il multivitaminico della farmacia aiuta a uscirne, ma ciò che risolve è mangiare bene ogni giorno.', 'Ta santé est basse. Le multivitaminé de la pharmacie aide à remonter, mais c’est bien manger chaque jour qui règle le problème.'),
    c_ativo: X('O corpo anda parado demais. Treine todos os dias; o ginseng da farmácia dá um empurrão.', 'Your body has been idle for too long. Train every day; the ginseng at the pharmacy gives you a push.', 'El cuerpo anda demasiado parado. Entrena todos los días; el ginseng de la farmacia da un empujón.', 'Il corpo è fermo da troppo. Allenati ogni giorno; il ginseng della farmacia dà una spinta.', 'Le corps reste trop au repos. Entraîne-toi tous les jours ; le ginseng de la pharmacie donne un coup de pouce.'),
    c_tranquilo: X('A cabeça anda agitada demais. O calmante de maracujá da farmácia ajuda, e uma noite bem dormida também.', 'Your mind has been too restless. The passionflower calmer at the pharmacy helps, and so does a good night’s sleep.', 'La cabeza anda demasiado agitada. El calmante de pasiflora de la farmacia ayuda, y una noche bien dormida también.', 'La testa è troppo agitata. Il calmante alla passiflora della farmacia aiuta, e anche una notte di buon sonno.', 'La tête est trop agitée. Le calmant à la passiflore de la pharmacie aide, et une bonne nuit de sommeil aussi.'),
    c_disciplinado: X('A sua rotina está bagunçada. Durma cedo; a melatonina da farmácia ajuda a acertar o relógio.', 'Your routine is a mess. Go to bed early; the melatonin at the pharmacy helps reset your clock.', 'Tu rutina está desordenada. Duerme temprano; la melatonina de la farmacia ayuda a ajustar el reloj.', 'La tua routine è in disordine. Vai a letto presto; la melatonina della farmacia aiuta a regolare l’orologio.', 'Ta routine est en désordre. Couche-toi tôt ; la mélatonine de la pharmacie aide à régler l’horloge.'),
    c_confiante: X('A confiança está baixa. O ginkgo da farmácia ajuda no foco, e jogar bem resolve o resto.', 'Your confidence is low. The ginkgo at the pharmacy helps with focus, and playing well takes care of the rest.', 'La confianza está baja. El ginkgo de la farmacia ayuda con el foco, y jugar bien resuelve el resto.', 'La fiducia è bassa. Il ginkgo della farmacia aiuta la concentrazione, e giocare bene fa il resto.', 'La confiance est basse. Le ginkgo de la pharmacie aide à se concentrer, et bien jouer règle le reste.'),
    cBem: X('Está tudo em ordem. Continue comendo bem, treinando e dormindo cedo.', 'Everything is in order. Keep eating well, training and going to bed early.', 'Todo está en orden. Sigue comiendo bien, entrenando y durmiendo temprano.', 'È tutto in ordine. Continua a mangiare bene, allenarti e andare a letto presto.', 'Tout est en ordre. Continue à bien manger, à t’entraîner et à te coucher tôt.'),
    cFim: X('Qualquer coisa, a enfermaria aplica o soro e a farmácia fica logo ali.', 'If you need anything, the ward gives the drip and the pharmacy is right there.', 'Cualquier cosa, la enfermería pone el suero y la farmacia está ahí mismo.', 'Per qualsiasi cosa, l’infermeria fa la flebo e la farmacia è lì accanto.', 'Au besoin, l’infirmerie pose la perfusion et la pharmacie est juste là.'),
    // o soro
    soroTxt: X('Uma hora e meia na poltrona, {0} fakes. Conta como a alimentação de hoje, melhora a saúde se ela estiver baixa e encurta a desnutrição em um dia. Um por dia.', 'An hour and a half in the chair, {0} fakes. It counts as today’s food, improves your health if it is low and shortens undernourishment by a day. One per day.', 'Una hora y media en el sillón, {0} fakes. Cuenta como la comida de hoy, mejora la salud si está baja y acorta la desnutrición un día. Uno por día.', 'Un’ora e mezza in poltrona, {0} fakes. Conta come il pasto di oggi, migliora la salute se è bassa e accorcia la denutrizione di un giorno. Una al giorno.', 'Une heure et demie dans le fauteuil, {0} fakes. Ça compte comme le repas du jour, améliore la santé si elle est basse et raccourcit la dénutrition d’un jour. Une par jour.'),
    soroIr: X('Tomar o soro', 'Take the drip', 'Tomar el suero', 'Fai la flebo', 'Prendre la perfusion'),
    soroJa: X('Você já tomou o soro hoje. É um por dia.', 'You already had the drip today. It is one per day.', 'Ya tomaste el suero hoy. Es uno por día.', 'Hai già fatto la flebo oggi. È una al giorno.', 'Tu as déjà eu la perfusion aujourd’hui. C’est une par jour.'),
    soroNao: X('Você está bem. Soro é para quem precisa: coma direito e nem vai lembrar que a enfermaria existe.', 'You are fine. The drip is for those who need it: eat right and you won’t even remember the ward exists.', 'Estás bien. El suero es para quien lo necesita: come bien y ni te acordarás de la enfermería.', 'Stai bene. La flebo è per chi ne ha bisogno: mangia bene e non ti ricorderai nemmeno dell’infermeria.', 'Tu vas bien. La perfusion est pour ceux qui en ont besoin : mange bien et tu oublieras l’infirmerie.'),
    soroOk: X('Soro aplicado. O corpo agradece.', 'Drip done. Your body thanks you.', 'Suero aplicado. El cuerpo lo agradece.', 'Flebo fatta. Il corpo ringrazia.', 'Perfusion faite. Le corps te remercie.'),
    soroSaude: X('Saudável: +{0}.', 'Healthy: +{0}.', 'Saludable: +{0}.', 'In salute: +{0}.', 'En bonne santé : +{0}.'),
    soroDesn: X('Desnutrição: um dia a menos.', 'Undernourishment: one day less.', 'Desnutrición: un día menos.', 'Denutrizione: un giorno in meno.', 'Dénutrition : un jour de moins.'),
    soroCurou: X('Desnutrição: acabou.', 'Undernourishment: over.', 'Desnutrición: terminó.', 'Denutrizione: finita.', 'Dénutrition : terminée.'),
    // a farmácia
    fOi: X('Aqui tem remédio para quando a saúde ou a cabeça estão em baixa. Cada um custa {0} fakes e só faz efeito se aquilo estiver ruim mesmo.', 'Here we have medicine for when your health or your head are low. Each costs {0} fakes and only works if that is really bad.', 'Aquí hay medicamentos para cuando la salud o la cabeza andan bajas. Cada uno cuesta {0} fakes y solo hace efecto si eso está mal de verdad.', 'Qui ci sono medicine per quando la salute o la testa sono giù. Ognuna costa {0} fakes e funziona solo se quella cosa va male davvero.', 'Ici, il y a des médicaments pour quand la santé ou le moral sont bas. Chacun coûte {0} fakes et n’agit que si ça va vraiment mal.'),
    fOi2: X('De volta? Vamos ver do que você precisa.', 'Back again? Let’s see what you need.', '¿De vuelta? Vamos a ver qué necesitas.', 'Di nuovo qui? Vediamo cosa ti serve.', 'De retour ? Voyons ce qu’il te faut.'),
    fFim1: X('Tome direitinho. Remédio ajuda, mas o que resolve é dormir, comer e treinar direito.', 'Take it properly. Medicine helps, but what fixes it is sleeping, eating and training right.', 'Tómalo bien. El medicamento ayuda, pero lo que resuelve es dormir, comer y entrenar bien.', 'Prendila per bene. La medicina aiuta, ma ciò che risolve è dormire, mangiare e allenarsi bene.', 'Prends-le comme il faut. Le médicament aide, mais ce qui règle tout, c’est bien dormir, manger et s’entraîner.'),
    fFim0: X('Qualquer coisa, é só voltar.', 'If you need anything, just come back.', 'Cualquier cosa, vuelve cuando quieras.', 'Per qualsiasi cosa, torna pure.', 'Au besoin, reviens quand tu veux.'),
    // a cantina
    cantQ: X('Comida leve e saudável. Você tem {0} fakes.', 'Light, healthy food. You have {0} fakes.', 'Comida ligera y saludable. Tienes {0} fakes.', 'Cibo leggero e sano. Hai {0} fakes.', 'Repas légers et sains. Tu as {0} fakes.'),
    fichaSub: X('A recepção confere como você está.', 'Reception checks how you are doing.', 'La recepción revisa cómo estás.', 'L’accettazione controlla come stai.', 'L’accueil vérifie comment tu vas.'),
    hSopa: X('Sopa de legumes', 'Vegetable soup', 'Sopa de verduras', 'Zuppa di verdure', 'Soupe de légumes'), hSand: X('Sanduíche natural com suco', 'Fresh sandwich with juice', 'Sándwich natural con jugo', 'Panino fresco con succo', 'Sandwich frais avec jus'), hFrutas: X('Salada de frutas', 'Fruit salad', 'Ensalada de frutas', 'Macedonia', 'Salade de fruits'),
    fakes: X('{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'), cancelar: X('Cancelar', 'Cancel', 'Cancelar', 'Annulla', 'Annuler'),
    comeu: X('Você comeu: {0}. Comida de verdade, do jeito que a doutora manda.', 'You ate: {0}. Real food, just as the doctor ordered.', 'Comiste: {0}. Comida de verdad, como manda la doctora.', 'Hai mangiato: {0}. Cibo vero, come dice la dottoressa.', 'Tu as mangé : {0}. De la vraie nourriture, comme le veut la médecin.'),
    // a TV, o bebedouro e o torcedor
    tvTit: X('Na TV: Saúde em Campo', 'On TV: Health on the Pitch', 'En la tele: Salud en la Cancha', 'In TV: Salute in Campo', 'À la télé : Santé sur le Terrain'),
    tv0: X('Quem pula refeição perde força, velocidade e fôlego no jogo. Três refeições por dia.', 'Skip meals and you lose strength, speed and stamina in the match. Three meals a day.', 'Quien se salta comidas pierde fuerza, velocidad y aire en el partido. Tres comidas al día.', 'Chi salta i pasti perde forza, velocità e fiato in partita. Tre pasti al giorno.', 'Sauter des repas, c’est perdre force, vitesse et souffle en match. Trois repas par jour.'),
    tv1: X('Três dias sem comer e o corpo apaga: a pessoa acorda no hospital e passa dias mais fraca.', 'Three days without eating and the body shuts down: you wake up in hospital and spend days weaker.', 'Tres días sin comer y el cuerpo se apaga: la persona despierta en el hospital y pasa días más débil.', 'Tre giorni senza mangiare e il corpo si spegne: ci si sveglia in ospedale e si resta deboli per giorni.', 'Trois jours sans manger et le corps lâche : on se réveille à l’hôpital, affaibli pour des jours.'),
    tv2: X('Dormir cedo recupera o corpo. O sono também é treino.', 'Going to bed early restores the body. Sleep is training too.', 'Dormir temprano recupera el cuerpo. El sueño también es entrenamiento.', 'Andare a letto presto recupera il corpo. Anche il sonno è allenamento.', 'Se coucher tôt répare le corps. Le sommeil aussi, c’est de l’entraînement.'),
    tv3: X('Remédio tira do buraco. Quem mantém você bem é o hábito: comer, treinar e dormir.', 'Medicine gets you out of the hole. Habits keep you well: eating, training and sleeping.', 'El medicamento te saca del pozo. Lo que te mantiene bien es el hábito: comer, entrenar y dormir.', 'La medicina ti tira fuori dal buco. A tenerti bene è l’abitudine: mangiare, allenarsi e dormire.', 'Le médicament te sort du trou. Ce qui te garde en forme, c’est l’habitude : manger, s’entraîner et dormir.'),
    agua: X('Água gelada. Hidratar também faz parte do treino.', 'Cold water. Staying hydrated is part of training too.', 'Agua fría. Hidratarse también es parte del entrenamiento.', 'Acqua fresca. Idratarsi fa parte dell’allenamento.', 'De l’eau fraîche. S’hydrater fait aussi partie de l’entraînement.'),
    pac0: X('Espera aí... você joga no {0}! Até no hospital eu encontro craque.', 'Hold on... you play for {0}! Even in hospital I run into a star.', 'Espera... ¡tú juegas en el {0}! Hasta en el hospital me encuentro con un crack.', 'Aspetta... tu giochi nel {0}! Perfino in ospedale incontro un campione.', 'Attends... tu joues au {0} ! Même à l’hôpital je croise une star.'),
    pac1: X('Torci o pé na pelada, tentando imitar um drible seu. Não conta para ninguém.', 'I twisted my ankle in a kickabout, trying to copy one of your dribbles. Don’t tell anyone.', 'Me torcí el pie en la cascarita, intentando imitar una gambeta tuya. No se lo cuentes a nadie.', 'Mi sono storto la caviglia a calcetto, provando a copiare un tuo dribbling. Non dirlo a nessuno.', 'Je me suis tordu la cheville au foot entre amis, en voulant copier un de tes dribbles. Ne le dis à personne.'),
    // a fome longe da cidadezinha: o aviso e a internação
    fomeTit: X('Você está passando mal', 'You are feeling sick', 'Te sientes mal', 'Ti senti male', 'Tu te sens mal'),
    fomeTxt: X('Faz dois dias que você não come nada. Coma hoje: o refeitório do CT é por conta do clube e o restaurante fica no mapa. Mais um dia assim e você vai parar no hospital.', 'You have not eaten anything for two days. Eat today: the club canteen is free and the restaurant is on the map. One more day like this and you will end up in hospital.', 'Llevas dos días sin comer nada. Come hoy: el comedor del club es gratis y el restaurante está en el mapa. Un día más así y acabarás en el hospital.', 'Sono due giorni che non mangi niente. Mangia oggi: la mensa del club è gratis e il ristorante è sulla mappa. Ancora un giorno così e finirai in ospedale.', 'Ça fait deux jours que tu ne manges rien. Mange aujourd’hui : la cantine du club est gratuite et le restaurant est sur la carte. Encore un jour comme ça et tu finiras à l’hôpital.'),
    apagouTit: X('Tudo rodando...', 'Everything is spinning...', 'Todo da vueltas...', 'Gira tutto...', 'Tout tourne...'),
    apagouTxt: X('Faz dias que você não come. A vista escureceu e você caiu.|Faz dias que você não come. A vista escureceu e você caiu.', 'You have not eaten for days. Your vision went dark and you collapsed.|You have not eaten for days. Your vision went dark and you collapsed.', 'Llevas días sin comer. Se te nubló la vista y te caíste.|Llevas días sin comer. Se te nubló la vista y te caíste.', 'Sono giorni che non mangi. La vista si è oscurata e sei caduto.|Sono giorni che non mangi. La vista si è oscurata e sei caduta.', 'Ça fait des jours que tu ne manges pas. Ta vue s’est brouillée et tu es tombé.|Ça fait des jours que tu ne manges pas. Ta vue s’est brouillée et tu es tombée.'),
    i0: X('Onde... onde eu tô?', 'Where... where am I?', '¿Dónde... dónde estoy?', 'Dove... dove sono?', 'Où... où je suis ?'),
    i1: X('Calma. Você está no Hospital Central: desmaiou de fome e veio de ambulância.|Calma. Você está no Hospital Central: desmaiou de fome e veio de ambulância.', 'Easy. You are at Central Hospital: you fainted from hunger and came by ambulance.|Easy. You are at Central Hospital: you fainted from hunger and came by ambulance.', 'Tranquilo. Estás en el Hospital Central: te desmayaste de hambre y viniste en ambulancia.|Tranquila. Estás en el Hospital Central: te desmayaste de hambre y viniste en ambulancia.', 'Calma. Sei all’Ospedale Centrale: sei svenuto per la fame e sei arrivato in ambulanza.|Calma. Sei all’Ospedale Centrale: sei svenuta per la fame e sei arrivata in ambulanza.', 'Doucement. Tu es à l’Hôpital Central : tu t’es évanoui de faim et tu es venu en ambulance.|Doucement. Tu es à l’Hôpital Central : tu t’es évanouie de faim et tu es venue en ambulance.'),
    i2: X('A doutora Helena deixou você três horas no soro. Segurou por agora, mas você PRECISA comer direito.|A doutora Helena deixou você três horas no soro. Segurou por agora, mas você PRECISA comer direito.', 'Dr. Helena kept you on a drip for three hours. It held for now, but you NEED to eat properly.|Dr. Helena kept you on a drip for three hours. It held for now, but you NEED to eat properly.', 'La doctora Helena te dejó tres horas con suero. Aguantó por ahora, pero NECESITAS comer bien.|La doctora Helena te dejó tres horas con suero. Aguantó por ahora, pero NECESITAS comer bien.', 'La dottoressa Helena ti ha tenuto tre ore sotto flebo. Per ora ha retto, ma DEVI mangiare bene.|La dottoressa Helena ti ha tenuta tre ore sotto flebo. Per ora ha retto, ma DEVI mangiare bene.', 'La docteure Helena t’a gardé trois heures sous perfusion. Ça a tenu pour l’instant, mais tu DOIS bien manger.|La docteure Helena t’a gardée trois heures sous perfusion. Ça a tenu pour l’instant, mais tu DOIS bien manger.'),
    i3: X('Nos próximos 3 dias você vai jogar mais fraco: menos força, menos velocidade, menos fôlego e menos precisão.|Nos próximos 3 dias você vai jogar mais fraca: menos força, menos velocidade, menos fôlego e menos precisão.',
      'For the next 3 days you will play weaker: less strength, less speed, less stamina and less accuracy.|For the next 3 days you will play weaker: less strength, less speed, less stamina and less accuracy.',
      'Los próximos 3 días vas a jugar más débil: menos fuerza, menos velocidad, menos aire y menos precisión.|Los próximos 3 días vas a jugar más débil: menos fuerza, menos velocidad, menos aire y menos precisión.',
      'Nei prossimi 3 giorni giocherai più debole: meno forza, meno velocità, meno fiato e meno precisione.|Nei prossimi 3 giorni giocherai più debole: meno forza, meno velocità, meno fiato e meno precisione.',
      'Pendant les 3 prochains jours tu joueras plus faible : moins de force, de vitesse, de souffle et de précision.|Pendant les 3 prochains jours tu joueras plus faible : moins de force, de vitesse, de souffle et de précision.'),
    i4: X('A cantina fica aqui do lado e o soro com vitaminas ajuda a encurtar isso. Come hoje ainda.', 'The cafeteria is right next door and the vitamin drip helps shorten that. Eat today.', 'La cafetería está aquí al lado y el suero con vitaminas ayuda a acortarlo. Come hoy mismo.', 'La mensa è qui accanto e la flebo di vitamine aiuta ad accorciare i tempi. Mangia oggi stesso.', 'La cafétéria est juste à côté et la perfusion de vitamines aide à raccourcir ça. Mange dès aujourd’hui.'),
    i5: X('Pode deixar. Vou comer agora mesmo.', 'Count on it. I’ll eat right now.', 'Tranquilo. Voy a comer ahora mismo.', 'Tranquillo. Mangio subito.', 'Compte sur moi. Je vais manger tout de suite.'),
  };
  // onde ele acorda (ao lado da segunda maca) e onde fica o enfermeiro (na ponta da cortina, entre as duas macas)
  const LEITO = { x: -9.3, z: -3.6 }, POSTO = { x: -7.5, z: -4.25 };   // (entre a cortina e a segunda maca: ao sul da cortina, senão ela tapa o boneco)

  function criar(C) {
    const { api, M, mt, dd, t, card, avisoCard, pagar, semGrana, passar, gravar } = C;
    const fala = async (quem, txt) => { await api.fala(quem, txt); };
    const calar = () => { try { Dialogo.esconder(); } catch (e) { /* nada */ } };
    const andarHora = (h) => { try { api.tickHorario(h / api.H_POR_S); } catch (e) { passar(h); } };
    const valor = (e) => { try { return Espectros.valor(e); } catch (er) { return 0; } };
    const desnutrido = () => (dd().desnutridoAte | 0) >= (dd().dia | 0);

    // ---------------------------------------------------------------- a FOME longe da cidadezinha (o governo do metropole.js pergunta)
    //   '' (nada), 'aviso' (2 dias sem comer: um aviso por dia) ou 'interna' (3 dias, ou 12 h acordado depois do aviso)
    function fome() {
      const d = dd(), n = d.diasSemComer | 0; if (n < 2 || d.comeuDia === d.dia || d.soroDia === d.dia) return '';
      if (n >= 3) return 'interna';
      if (d.avisoFomeDia !== d.dia) return 'aviso';
      const ac = typeof d.acordouHora === 'number' ? d.acordouHora : 7;
      return ((d.hora - ac) + 24) % 24 >= 12 ? 'interna' : '';
    }
    async function avisar() { const d = dd(); d.avisoFomeDia = d.dia; try { await api.mariposa('corpo'); } catch (e) { /* nada */ } await avisoCard(t(TX.fomeTxt), t(TX.fomeTit)); gravar(); }   // (a mariposa primeiro: a legenda dela passava por cima do cartão)
    // a INTERNAÇÃO: tela preta, o lugar vira o hospital e ele acorda ao lado da maca (quem chama já segurou o M.ocupado)
    async function internar() {
      const s = api.S(); s.modo = 'cena'; api.UI().ctl.hidden = true;
      try { await api.mariposa('corpo'); } catch (e) { /* nada */ }
      await avisoCard(t(TX.apagouTxt), t(TX.apagouTit));
      await api.preto(true, 900);
      { const d0 = dd(); d0.soroDia = d0.dia; d0.diasSemComer = 0; d0.avisoFomeDia = d0.dia; }   // já conta: se o lugar não abrir, a internação não fica repetindo
      await C.fechar();
      s.manterPreto = true;
      try { await api.entrarEm({ nome: 'mtHosp', x: s.jog.x - 0.4, z: s.jog.z, sai: 0 }); } finally { s.manterPreto = false; }
      if (!s.dentro || s.dentro.nome !== 'mtHosp') { try { await api.preto(false, 300); } catch (e) { /* nada */ } return false; }
      passar(3);                                                        // umas 3 h no soro
      const d = dd(), m = mt(), J = s.jog, E = s.falantesExtra && s.falantesExtra.mtEnf ? s.falantesExtra.mtEnf.A : null;
      d.soroDia = d.dia; d.diasSemComer = 0; d.desmaios = (d.desmaios | 0) + 1; d.desnutridoAte = d.dia + 2; d.avisoFomeDia = d.dia; m.onde = 'hosp';
      try { Espectros.mover('saudavel', -25, 'desmaiou de fome'); Espectros.mover('confiante', -5, 'desmaiou'); Espectros.condicao('desnutrido', true); } catch (e) { /* ok */ }
      J.x = LEITO.x; J.z = LEITO.z; J.y = 0; J.sentado = false; J.andando = false; J.yaw = J.yawAlvo = Math.atan2(-(POSTO.z - J.z), POSTO.x - J.x);
      if (E) E.yaw = E.yawAlvo = Math.atan2(-(J.z - E.z), J.x - E.x);
      try { s.cam.snap = true; } catch (e) { /* nada */ }
      await api.preto(false, 900);
      try {
        await fala('jog', t(TX.i0)); await fala('mtEnf', t(TX.i1)); await fala('mtEnf', t(TX.i2)); await fala('mtEnf', t(TX.i3)); await fala('mtEnf', t(TX.i4)); await fala('jog', t(TX.i5));
      } catch (e) { console.warn('[Hospital] internação:', e); }
      calar(); if (E) E.yaw = E.yawAlvo = LESTE;
      gravar(); api.liberar(); try { api.mostrarDinheiro(false); } catch (e) { /* nada */ }
      return true;
    }

    // ---------------------------------------------------------------- os atendimentos
    async function ficha() { await fala('mtRecep', t(TX.recepOi)); calar(); try { api.abrirFicha(t(TX.fichaSub)); } catch (e) { console.warn('[Hospital] ficha:', e); } }
    async function consulta() {
      try { if (M && M.fam && M.fam.consultaHosp && await M.fam.consultaHosp()) return; } catch (e) { console.warn('[Hospital] família:', e); }   // (8.0.58) a jogadora com os enjoos: a consulta vira o ultrassom (familia.js)
      const d = dd(); await fala('mtMed', t(TX.cOi));
      let disse = false;
      if ((d.diasSemComer | 0) >= 1) { await fala('mtMed', t(TX.cFome, d.diasSemComer | 0)); disse = true; }
      if (desnutrido()) { await fala('mtMed', t(TX.cDesn)); disse = true; }
      let pior = null, pv = -20; for (const e of ['saudavel', 'ativo', 'tranquilo', 'disciplinado', 'confiante']) { const v = valor(e); if (v <= pv) { pv = v - 0.01; pior = e; } }   // só o que está ruim de verdade (de -20 para baixo)
      if (pior) { await fala('mtMed', t(TX['c_' + pior])); disse = true; }
      await fala('mtMed', t(disse ? TX.cFim : TX.cBem)); calar();
    }
    async function soro() {
      const d = dd(), m = mt();
      if (m.soroVit === d.dia) { await fala('mtEnf', t(TX.soroJa)); calar(); return; }
      const sv = valor('saudavel'), precisa = desnutrido() || (d.diasSemComer | 0) >= 1 || sv < 0;
      if (!precisa) { await fala('mtEnf', t(TX.soroNao)); calar(); return; }
      const r = await card({ tit: t(TX.aEnf), txt: t(TX.soroTxt, PRECO_SORO), ops: [{ t: t(TX.soroIr), sub: t(TX.fakes, PRECO_SORO), pri: true }, { t: t(TX.cancelar) }] });
      if (r !== 0) return; if (!pagar(PRECO_SORO)) return semGrana();
      try { api.gastoNaTela(PRECO_SORO); api.mostrarDinheiro(false); } catch (e) { /* nada */ }
      await api.preto(true, 400);
      const linhas = [t(TX.soroOk)];
      m.soroVit = d.dia; d.soroDia = d.dia; d.avisoFomeDia = d.dia;
      if (sv < 0) { const sobe = Math.min(10, -sv); try { Espectros.mover('saudavel', sobe, 'soro com vitaminas'); } catch (e) { /* ok */ } linhas.push(t(TX.soroSaude, Math.round(sobe))); }
      if (desnutrido()) { d.desnutridoAte = (d.desnutridoAte | 0) - 1; const ainda = desnutrido(); try { Espectros.condicao('desnutrido', ainda); } catch (e) { /* ok */ } linhas.push(t(ainda ? TX.soroDesn : TX.soroCurou)); }
      { const J = api.S().jog; J.x = -5.7; J.z = -5.7; J.yaw = J.yawAlvo = SUL; J.sentado = false; }   // ele sai da poltrona do soro
      andarHora(H_SORO); if (dd().soroDia !== dd().dia) dd().soroDia = dd().dia;   // (se a meia-noite passou no meio, vale para o dia novo)
      await api.esperar(600); await api.preto(false, 400); gravar();
      await avisoCard(linhas.join('\n'), t(TX.aEnf));
    }
    async function farmacia() {
      const d = dd();
      await fala('mtFarm', d.conheceFarmaMt ? t(TX.fOi2) : t(TX.fOi, api.PRECO_REMEDIO || 500)); d.conheceFarmaMt = true; calar();
      let tomou = 0; try { tomou = await api.painelFarmacia(); } catch (e) { console.warn('[Hospital] farmácia:', e); }
      await fala('mtFarm', t(tomou ? TX.fFim1 : TX.fFim0)); calar();
    }
    async function cantina() {
      const d = dd(), r = await card({ tit: t(TX.aCant), txt: t(TX.cantQ, d.fakes | 0), ops: PRATOS.map(([k, p]) => ({ t: t(TX[k]), sub: t(TX.fakes, p) })).concat([{ t: t(TX.cancelar) }]) });
      if (r < 0 || r >= PRATOS.length) return; const [k, p] = PRATOS[r]; if (!pagar(p)) return semGrana();
      try { api.gastoNaTela(p); api.mostrarDinheiro(false); } catch (e) { /* nada */ }
      d.fome = Math.max(0, (d.fome || 0) - 1); d.comidas = (d.comidas || 0) + 1; d.comeuDia = d.dia; d.comeuSaudavelDia = d.dia;
      try { Espectros.mover('saudavel', 2, 'comeu na cantina do hospital'); } catch (e) { /* ok */ }
      andarHora(0.5); gravar();
      await avisoCard(t(TX.comeu, t(TX[k])));
    }
    async function tv() { const m = mt(), i = (m.hospTV | 0) % 4; m.hospTV = i + 1; await avisoCard(t(TX['tv' + i]), t(TX.tvTit)); }
    async function torcedor() { const I = C.info(), nome = (I && I.time && I.time.nome) || 'clube', m = mt(); m.hospPac = ((m.hospPac | 0) + 1) % 2; await fala('mtPac', m.hospPac ? t(TX.pac0, nome) : t(TX.pac1)); calar(); }

    // ---------------------------------------------------------------- o LUGAR (22 x 15, três cantos recortados; a câmera olha do sul)
    function construir(A) {
      const k = C.K(), pxl = C.pxl, d = dd(), noite = d.hora >= 18.6 || d.hora < 5.6, nt = (c, f) => (noite ? k.mistura(c, '#0a1020', f == null ? 0.26 : f) : c);
      const AZ = '#2f6f9a', VD = '#1f9a4d', TL = '#1f8a8a', BR = '#f4f6f8', LJ = '#e8742a', CZ = '#c9ced4', PRETO = '#1c1c1f';   // azul: recepção e clínica · verde: farmácia · verde-azulado: enfermaria · laranja: cantina
      const PB = nt('#b4cfdf'), PA = nt('#e6ecf0'), FR = nt(AZ);
      const B = C.sala(A, { W: 22, D: 15, H: 3.2, fundo: 0x0c1218, dist: 8.8, baixo: PB, alto: PA, friso: FR, porta: '#7aa2bd', capacho: AZ, piso: C.PISO.lajota(nt('#bfcbd4'), nt('#a6b5c0')) }), { x0, x1, z0, z1 } = B;
      const bx = (w, h, dp, c, x, y, z) => B.box(w, h, dp, c, x, y, z), bq = (x, z, w, dp) => B.bloq(x, z, w, dp), dc = (o) => B.decal(o);
      // ---- o CONTORNO: três cantos saem (nordeste, sudoeste e, menor, sudeste). No sul a parede de dentro do recorte é baixa (não tapa a sala)
      const ESC = '#141a22', CAPA = '#0f131b';
      const recorte = (canto, w, dp) => {
        const ex = canto[1] === 'E' ? 1 : -1, norte = canto[0] === 'N', cx = ex > 0 ? x1 - w / 2 : x0 + w / 2, cz = norte ? z0 + dp / 2 : z1 - dp / 2, xi = ex > 0 ? x1 - w : x0 + w, zi = norte ? z0 + dp : z1 - dp, H2 = B.H;
        if (norte) {
          bx(w + 0.06, H2 + 0.08, dp + 0.06, ESC, cx + ex * 0.03, 0, cz - 0.03); bx(w, 1.0, 0.07, PB, cx, 0, zi + 0.035); bx(w, H2 - 1.0, 0.07, PA, cx, 1.0, zi + 0.035); bx(w, 0.04, 0.09, FR, cx, 0.98, zi + 0.045); bx(w, 0.1, 0.09, FR, cx, 0, zi + 0.045);
          bx(0.07, 1.0, dp, PB, xi - ex * 0.035, 0, cz); bx(0.07, H2 - 1.0, dp, PA, xi - ex * 0.035, 1.0, cz); bx(0.09, 0.04, dp, FR, xi - ex * 0.045, 0.98, cz); bx(0.09, 0.1, dp, FR, xi - ex * 0.045, 0, cz);
        } else {
          bx(w + 0.02, 0.03, dp + 0.02, ESC, cx + ex * 0.01, 0, cz + 0.01); bx(0.1, H2 + 0.06, dp + 0.04, CAPA, ex > 0 ? x1 - 0.03 : x0 + 0.03, 0, cz + 0.02); bx(0.1, 1.18, dp, CAPA, xi + ex * 0.06, 0, cz);
          bx(0.07, 1.0, dp, PB, xi - ex * 0.035, 0, cz); bx(0.07, 0.18, dp, PA, xi - ex * 0.035, 1.0, cz); bx(0.2, 0.05, dp, FR, xi + ex * 0.03, 1.18, cz); bx(0.09, 0.1, dp, FR, xi - ex * 0.045, 0, cz); bx(w, 0.12, 0.08, FR, cx, 0, zi + 0.04);
        }
        bq(cx, cz, w + 0.1, dp + 0.1);
      };
      recorte('NE', 3.0, 2.4); recorte('SO', 3.4, 2.8); recorte('SE', 2.4, 2.0);
      // ---- as meias paredes (brancas, com o topo na cor da ala) e as placas penduradas (viradas para o sul)
      const murX = (x, a, b2, cor) => { if (b2 - a < 0.1) return; bx(0.14, 1.1, b2 - a, nt('#dfe7ec'), x, 0, (a + b2) / 2); bx(0.18, 0.08, b2 - a, cor, x, 1.1, (a + b2) / 2); bq(x, (a + b2) / 2, 0.16, b2 - a); };
      const murZ = (z, a, b2, cor) => { if (b2 - a < 0.1) return; bx(b2 - a, 1.1, 0.14, nt('#dfe7ec'), (a + b2) / 2, 0, z); bx(b2 - a, 0.08, 0.18, cor, (a + b2) / 2, 1.1, z); bq((a + b2) / 2, z, b2 - a, 0.16); };
      const placa = (chave, cor, x, y, z, w, cruz, emPe) => {
        bx(w, 0.42, 0.05, cor, x, y, z); for (const sx of [-1, 1]) { if (emPe) bx(0.05, y, 0.05, CZ, x + sx * (w / 2 - 0.15), 0, z - 0.03); else bx(0.02, B.H - y - 0.42, 0.02, CZ, x + sx * (w / 2 - 0.15), y + 0.42, z); }
        dc({ x, y: y + 0.21, z: z + 0.03, w: w - 0.04, h: 0.38, ry: 0, ppm: 64, d: (g, W, H) => { pxl(g, cor, 0, 0, W, H); pxl(g, '#f4f6f8', 0, 0, W, 1); pxl(g, '#f4f6f8', 0, H - 1, W, 1); if (cruz) { pxl(g, '#f4f6f8', 5, H / 2 - 3, 15, 6); pxl(g, '#f4f6f8', 10, H / 2 - 8, 6, 16); } k.texto(g, t(TX[chave]), W / 2 + (cruz ? 9 : 0), H / 2 + 1, Math.round(H * 0.62), '#f4f6f8'); } });
      };
      const faixa = (xa, za, xb, zb, cor) => { const w = Math.abs(xb - xa) + 0.12, h = Math.abs(zb - za) + 0.12; dc({ x: (xa + xb) / 2, y: 0.011, z: (za + zb) / 2, w, h, ry: 0, plano: 'h', ppm: 8, d: (g, W, H) => pxl(g, nt(cor, 0.2), 0, 0, W, H) }); };
      const tinta = (x, z, w, h, a, b2) => dc({ x, y: 0.009, z, w, h, ry: 0, plano: 'h', ppm: 8, d: (g, W, H) => { pxl(g, nt(a), 0, 0, W, H); if (b2) for (let y = 0; y < H; y += 8) for (let x2 = (y / 8) % 2 ? 0 : 8; x2 < W; x2 += 16) pxl(g, nt(b2), x2, y, 8, 8); } });
      const cadeiraEsp = (x, z) => { k.cadeira(B, x, z, NORTE, '#3a8ac8', '#4a9ad8'); B.sentar(x, z, 0, -1, 0.5); };

      // ================================ A ENFERMARIA (noroeste): duas macas com a cortina no meio, o soro, os monitores e a poltrona do soro
      murX(-4.6, z0, -0.6, TL); murX(-4.6, 0.9, 1.6, TL); murZ(1.6, x0, -4.6, TL);
      tinta(-7.8, -2.95, 6.2, 8.9, '#a3c2ac', '#acc8b5');
      placa('pEnf', TL, -7.8, 2.25, 1.6, 2.6);
      for (const mz of [-5.7, -2.6]) {
        bx(2.0, 0.12, 0.85, '#9ec7dd', -9.7, 0.5, mz); bx(2.0, 0.06, 0.85, '#f4f4f0', -9.7, 0.62, mz); bx(0.75, 0.05, 0.87, '#7ab8d8', -9.05, 0.68, mz); bx(0.45, 0.1, 0.6, '#ffffff', -10.42, 0.68, mz);
        bx(0.06, 0.62, 0.9, CZ, -10.73, 0.4, mz); for (const [sx, sz] of [[-0.9, -0.36], [0.9, -0.36], [-0.9, 0.36], [0.9, 0.36]]) bx(0.06, 0.5, 0.06, '#8c9199', -9.7 + sx, 0, mz + sz);
        bq(-9.7, mz, 2.06, 0.9);
        bx(0.3, 0.04, 0.3, '#8c9199', -10.6, 0, mz - 0.64); bx(0.04, 1.75, 0.04, CZ, -10.6, 0.04, mz - 0.64); bx(0.24, 0.3, 0.06, '#d8f0ff', -10.6, 1.48, mz - 0.64); bx(0.02, 0.62, 0.02, '#d8f0ff', -10.46, 0.88, mz - 0.6);   // o soro
        bx(0.08, 0.36, 0.5, PRETO, x0 + 0.06, 1.35, mz); bx(0.02, 0.26, 0.4, '#1f5a34', x0 + 0.11, 1.4, mz); bx(0.02, 0.03, 0.3, '#9dffb0', x0 + 0.12, 1.52, mz); bx(0.02, 0.03, 0.12, '#f2c230', x0 + 0.12, 1.44, mz - 0.08);   // o monitor
      }
      bx(2.5, 1.7, 0.04, '#dff1f8', -9.65, 0.15, -4.25); for (let i = 0; i < 6; i++) bx(0.02, 1.7, 0.05, '#c3e2ee', -10.7 + i * 0.42, 0.15, -4.25); bx(2.6, 0.04, 0.06, CZ, -9.65, 1.86, -4.25); for (const sx of [-1.25, 1.25]) bx(0.03, B.H - 1.9, 0.03, CZ, -9.65 + sx, 1.9, -4.25); bq(-9.65, -4.25, 2.5, 0.15);   // a cortina
      bx(0.5, 0.8, 0.7, '#e8eef4', -6.9, 0.1, -5.5); bx(0.54, 0.04, 0.74, VD, -6.9, 0.9, -5.5); for (const [sx, sz] of [[-0.2, -0.3], [0.2, -0.3], [-0.2, 0.3], [0.2, 0.3]]) bx(0.06, 0.1, 0.06, PRETO, -6.9 + sx, 0, -5.5 + sz);
      for (let i = 0; i < 4; i++) bx(0.1, 0.14 + (i % 2) * 0.05, 0.1, ['#c8352b', '#3a64b8', '#f2c230', '#ffffff'][i], -7.02 + (i % 2) * 0.22, 0.94, -5.7 + Math.floor(i / 2) * 0.3); bq(-6.9, -5.5, 0.54, 0.74);   // o carrinho de medicação
      bx(0.84, 0.36, 0.8, '#3a8ac8', -5.7, 0.1, -6.6); bx(0.84, 0.78, 0.16, '#3a8ac8', -5.7, 0.46, -7.06); for (const sx of [-0.42, 0.42]) bx(0.12, 0.24, 0.8, '#2f6f9a', -5.7 + sx, 0.46, -6.6); bx(0.7, 0.1, 0.7, PRETO, -5.7, 0, -6.6); bq(-5.7, -6.7, 0.96, 0.98); B.sentar(-5.7, -6.5, 0, 1, 0.5);   // a poltrona do soro
      bx(0.3, 0.04, 0.3, '#8c9199', -6.5, 0, -7.0); bx(0.04, 1.75, 0.04, CZ, -6.5, 0.04, -7.0); bx(0.24, 0.3, 0.06, '#ffe9a8', -6.5, 1.48, -7.0); bx(0.02, 0.6, 0.02, '#ffe9a8', -6.36, 0.9, -6.96); bq(-6.5, -7.0, 0.3, 0.3);   // o soro amarelo (as vitaminas)
      bx(1.2, 1.8, 0.4, '#e8eef4', -8.2, 0, z0 + 0.24); bx(0.02, 1.7, 0.02, CZ, -8.2, 0.05, z0 + 0.45); for (const sx of [-0.1, 0.1]) bx(0.03, 0.2, 0.03, '#8c9199', -8.2 + sx, 0.9, z0 + 0.46); bx(0.5, 0.36, 0.02, '#f4f6f8', -8.2, 1.3, z0 + 0.45); bx(0.3, 0.08, 0.02, VD, -8.2, 1.44, z0 + 0.46); bx(0.08, 0.3, 0.02, VD, -8.2, 1.33, z0 + 0.46); bq(-8.2, z0 + 0.24, 1.22, 0.44);   // o armário de curativos (a cruz verde)
      bx(0.5, 0.85, 0.5, '#e8eef2', -5.0, 0, -2.6); bx(0.54, 0.05, 0.54, CZ, -5.0, 0.85, -2.6); bx(0.3, 0.04, 0.3, '#f4f4f0', -5.0, 0.88, -2.6); bx(0.04, 0.2, 0.04, CZ, -4.84, 0.9, -2.6); bq(-5.0, -2.6, 0.54, 0.54);   // a pia
      k.cadeira(B, -9.9, -1.5, NORTE, '#3a8ac8', '#4a9ad8'); B.sentar(-9.9, -1.5, 0, -1, 0.5);                       // a cadeira do acompanhante
      bx(1.8, 0.95, 0.6, '#e8eef4', -7.6, 0, 0.95); bx(1.9, 0.05, 0.7, TL, -7.6, 0.95, 0.95); bx(0.5, 0.36, 0.05, PRETO, -8.1, 1.07, 1.1); bx(0.14, 0.08, 0.1, PRETO, -8.1, 1.0, 1.1); for (let i = 0; i < 3; i++) { bx(0.24, 0.02, 0.32, '#8a6a4a', -7.6 + i * 0.34, 1.0, 0.9); bx(0.2, 0.02, 0.26, '#ffffff', -7.6 + i * 0.34, 1.02, 0.92); } bq(-7.6, 0.95, 1.9, 0.7);   // o posto de enfermagem (o monitor e as pranchetas)
      bx(0.34, 0.5, 0.34, '#e8eef4', -5.1, 0, 1.25); bx(0.36, 0.04, 0.36, '#c8352b', -5.1, 0.5, 1.25); bq(-5.1, 1.25, 0.36, 0.36);   // a lixeira hospitalar
      k.janela(B, 'O', -0.4, 1.7, { y0: 1.0, h: 1.1, moldura: '#f2f2ee' });
      k.quadro(B, 'N', -6.6, 2.1, 0.8, 0.6, (g, w, h) => { pxl(g, '#ffffff', 0, 0, w, h); pxl(g, AZ, 0, 0, w, 5); pxl(g, '#9ec7dd', w * 0.2, h * 0.4, w * 0.2, h * 0.36); pxl(g, '#f2c9a0', w * 0.5, h * 0.36, w * 0.14, h * 0.4); pxl(g, '#f2c9a0', w * 0.68, h * 0.36, w * 0.14, h * 0.4); pxl(g, '#7ab8e8', w * 0.52, h * 0.82, w * 0.3, 2); }, { moldura: CZ, ppm: 44 });   // "lave as mãos"
      B.npc({ id: 'mtEnf', seed: 842, fem: false, x: POSTO.x, z: POSTO.z, yaw: LESTE, cores: ['#bfe3d2', '#2f7a5a', '#f4f6f8', '#2f7a5a'], nome: t(TX.nEnf), voz: 1, ax: -6.3, az: -4.25, txt: TX.aEnf, fn: soro });

      // ================================ A CLÍNICA (nordeste): a mesa da doutora, a cadeira, a maca de exame, a balança e o quadro de letras
      murX(4.6, z0, -3.6, AZ); murX(4.6, -2.2, -1.4, AZ); murZ(-1.4, 4.6, x1, AZ);
      tinta(6.3, -4.45, 3.2, 5.9, '#9eb6ca', '#a9bed0'); tinta(9.4, -3.25, 3.0, 3.5, '#9eb6ca', '#a9bed0');
      placa('pClin', AZ, 7.8, 2.25, -1.4, 2.2);
      bx(1.6, 0.05, 0.8, '#c9a878', 6.3, 0.72, -6.0); bx(1.5, 0.72, 0.06, '#8a6a4a', 6.3, 0, -5.66); for (const sx of [-0.74, 0.74]) bx(0.06, 0.72, 0.74, '#8a6a4a', 6.3 + sx, 0, -6.0);
      bx(0.5, 0.36, 0.05, PRETO, 5.85, 0.84, -6.15); bx(0.14, 0.08, 0.1, PRETO, 5.85, 0.77, -6.15); bx(0.4, 0.02, 0.16, '#3a3a3e', 5.85, 0.77, -6.4 + 0.5); bx(0.3, 0.02, 0.22, '#ffffff', 6.75, 0.77, -5.95); bx(0.04, 0.12, 0.04, AZ, 6.95, 0.77, -6.2); bq(6.3, -6.0, 1.62, 0.82);
      k.cadeira(B, 6.3, -4.85, NORTE, '#3a8ac8', '#4a9ad8');
      bx(0.8, 0.12, 1.9, '#9ec7dd', 10.4, 0.55, -3.1); bx(0.74, 0.02, 1.6, '#ffffff', 10.4, 0.67, -3.0); bx(0.6, 0.1, 0.4, '#ffffff', 10.4, 0.69, -3.82); for (const [sx, sz] of [[-0.34, -0.88], [0.34, -0.88], [-0.34, 0.88], [0.34, 0.88]]) bx(0.06, 0.55, 0.06, '#8c9199', 10.4 + sx, 0, -3.1 + sz); bq(10.4, -3.1, 0.84, 1.94);   // a maca de exame
      bx(0.4, 0.2, 0.3, CZ, 9.7, 0, -2.5); bq(9.7, -2.5, 0.4, 0.3);                                                  // o degrau
      bx(0.56, 0.1, 0.56, '#e8eef4', 8.9, 0, -4.5); bx(0.42, 0.02, 0.4, PRETO, 8.9, 0.1, -4.46); bx(0.08, 1.2, 0.08, '#8c9199', 8.9, 0.1, -4.74); bx(0.4, 0.26, 0.1, '#e8eef4', 8.9, 1.3, -4.74); bx(0.3, 0.14, 0.02, PRETO, 8.9, 1.36, -4.68); bx(0.1, 0.03, 0.02, '#c8352b', 8.94, 1.42, -4.67); bx(0.03, 0.5, 0.03, CZ, 9.12, 1.56, -4.76); bx(0.22, 0.03, 0.14, CZ, 9.02, 2.03, -4.7); bq(8.9, -4.56, 0.5, 0.58);   // a balança com a régua
      dc({ x: 9.9, y: 1.78, z: -5.02, w: 0.56, h: 0.84, ry: 0, ppm: 44, d: (g, w, h) => { pxl(g, '#ffffff', 0, 0, w, h); pxl(g, PRETO, 0, 0, w, 1); pxl(g, PRETO, 0, h - 1, w, 1); pxl(g, PRETO, 0, 0, 1, h); pxl(g, PRETO, w - 1, 0, 1, h); let y = 4; for (const [n, s] of [[1, 8], [2, 6], [3, 4], [4, 3], [6, 2]]) { for (let i = 0; i < n; i++) pxl(g, PRETO, Math.round(w / 2 - (n * s * 1.6) / 2 + i * s * 1.6), y, s, s); y += s + 3; } } });   // as letras do exame de vista
      bx(0.5, 1.3, 0.9, CZ, 7.7, 0, -6.95); for (let i = 0; i < 3; i++) { bx(0.02, 0.36, 0.8, '#aeb4bc', 7.44, 0.08 + i * 0.42, -6.95); bx(0.03, 0.04, 0.2, '#6a7078', 7.42, 0.3 + i * 0.42, -6.95); } bq(7.7, -6.95, 0.52, 0.92);   // o arquivo
      for (const [c, cor] of [[5.2, '#f4ecd8'], [7.0, '#f4ecd8']]) k.quadro(B, 'N', c, 2.1, 0.6, 0.44, (g, w, h) => { pxl(g, cor, 0, 0, w, h); pxl(g, '#8a6a4a', 4, 5, w - 8, 2); for (let i = 0; i < 3; i++) pxl(g, '#b0a890', 6, 10 + i * 3, w - 12, 1); pxl(g, '#c8352b', w - 9, h - 8, 5, 5); }, { moldura: '#8a6a4a', ppm: 44 });   // os diplomas
      k.planta(B, 10.5, -1.82, 1.1);
      B.npc({ id: 'mtMed', seed: 857, fem: true, x: 6.3, z: -6.95, yaw: SUL, cores: ['#f4f6f8', '#2f6f9a', '#f4f6f8', '#2f6f9a'], nome: t(TX.nMed), voz: 0, ax: 6.3, az: -4.2, txt: TX.aMed, fn: consulta });

      // ================================ A RECEPÇÃO (norte, no meio): o balcão, a recepcionista, o arquivo, a TV e o nome do hospital
      bx(4.2, 1.0, 0.7, '#e8eef4', 0, 0, -5.6); bx(4.3, 0.05, 0.8, AZ, 0, 1.0, -5.6); bx(4.2, 0.12, 0.02, AZ, 0, 0.4, -5.24); bx(0.5, 0.36, 0.05, PRETO, -1.0, 1.12, -5.78); bx(0.14, 0.08, 0.1, PRETO, -1.0, 1.05, -5.78); bx(0.4, 0.02, 0.16, '#3a3a3e', -1.0, 1.05, -5.55);
      bx(0.3, 0.14, 0.22, '#ffffff', 1.3, 1.05, -5.5); bx(0.12, 0.1, 0.12, '#f2c230', 0.6, 1.05, -5.4); bq(0, -5.6, 4.3, 0.8);
      bx(1.0, 1.6, 0.35, CZ, -1.7, 0, z0 + 0.22); for (let i = 0; i < 4; i++) bx(0.92, 0.02, 0.02, '#8c9199', -1.7, 0.36 + i * 0.36, z0 + 0.4); bq(-1.7, z0 + 0.22, 1.02, 0.4);
      k.quadro(B, 'N', 0.4, 2.62, 2.4, 0.4, (g, w, h) => { pxl(g, AZ, 0, 0, w, h); k.texto(g, t(TX.pRecep), w / 2, h / 2 + 1, Math.round(h * 0.62), '#f4f6f8'); }, { ppm: 44 });
      k.quadro(B, 'N', -3.2, 2.2, 1.5, 0.9, (g, w, h) => { pxl(g, '#ffffff', 0, 0, w, h); pxl(g, AZ, 5, 5, h - 10, h - 10); const q = h - 10; pxl(g, '#ffffff', 5 + q * 0.22, 5 + q * 0.18, q * 0.16, q * 0.64); pxl(g, '#ffffff', 5 + q * 0.62, 5 + q * 0.18, q * 0.16, q * 0.64); pxl(g, '#ffffff', 5 + q * 0.22, 5 + q * 0.42, q * 0.56, q * 0.16); const p = t(TX.pNome).split(' '); k.texto(g, p[0], h + (w - h) / 2, h * 0.36, Math.round(h * 0.2), AZ); k.texto(g, p.slice(1).join(' '), h + (w - h) / 2, h * 0.66, Math.round(h * 0.2), AZ); }, { moldura: CZ, ppm: 44 });   // o nome do hospital
      k.quadro(B, 'N', 3.2, 2.05, 1.5, 0.85, (g, w, h) => { pxl(g, '#3a8ac8', 0, 0, w, h); pxl(g, '#58a848', 0, h * 0.62, w, h * 0.38); pxl(g, '#f4f6f8', w * 0.1, h * 0.14, w * 0.5, 4); pxl(g, '#c8352b', w * 0.66, h * 0.3, 10, 9); pxl(g, '#1f9a4d', w * 0.7, h * 0.22, 3, 5); pxl(g, '#f2c230', w * 0.2, h * 0.4, 8, 8); pxl(g, '#f4f6f8', w * 0.16, h * 0.74, w * 0.68, 2); pxl(g, '#14202e', 0, h - 7, w, 7); pxl(g, '#f4f6f8', 4, h - 5, w * 0.5, 2); }, { moldura: PRETO, ppm: 40 });   // a TV (o programa de saúde)
      k.planta(B, -3.9, -6.95, 1.2); k.planta(B, 4.1, -6.95, 1.2);
      for (const sx of [-1, 1]) { const za = sx < 0 ? -7.06 : -7.48; bx(0.1, 0.9, -6.0 - za, '#e8eef4', sx * 2.1, 0, (za - 6.0) / 2); bx(0.14, 0.05, -6.0 - za, AZ, sx * 2.1, 0.9, (za - 6.0) / 2); bq(sx * 2.1, -6.75, 0.12, 1.5); }
      B.npc({ id: 'mtRecep', seed: 831, fem: true, x: 0.3, z: -6.6, yaw: SUL, cores: ['#9ec7dd', '#2f6f9a', '#f4f6f8', '#2f6f9a'], nome: t(TX.nRecep), voz: 0, ax: 0, az: -4.6, txt: TX.aRecep, fn: ficha });
      B.ac(2.9, -4.4, 1.1, TX.aTV, tv);

      // ================================ A SALA DE ESPERA (no meio): as cadeiras viradas para a TV e as faixas no chão que levam a cada ala
      for (const z of [0.6, 2.4]) for (const x of [-3.3, -2.5, -1.7, 1.7, 2.5, 3.3]) { if (x === 1.7 && z === 2.4) k.cadeira(B, x, z, NORTE, '#3a8ac8', '#4a9ad8'); else cadeiraEsp(x, z); }
      // (8.0.44) pedido do Herick: o vaivém dos pacientes e acompanhantes (o motor é o do roupasMetro.js): a recepção, a espera, a farmácia e a cantina; de madrugada, quase ninguém
      B.R.mtFluxo = { vit: 'hosp', porta: { x: 0, z: z1 - 0.8 }, semSacola: true, lot: (h) => (h >= 7 && h < 21 ? 3 : h >= 5 && h < 23 ? 2 : 1), pontos: { recep: { x: 1.0, z: -4.6, yaw: NORTE }, esp0: { x: -3.3, z: 0.6, yaw: NORTE, senta: 0.5 }, esp1: { x: 3.3, z: 0.6, yaw: NORTE, senta: 0.5 }, esp2: { x: -2.5, z: 2.4, yaw: NORTE, senta: 0.5 }, esp3: { x: 2.5, z: 0.6, yaw: NORTE, senta: 0.5 },
        farm: { x: 6.3, z: 0.9, yaw: LESTE }, cant: { x: -8.4, z: 4.1, yaw: OESTE }, tv: { x: -0.9, z: -1.4, yaw: NORTE } } };
      for (const z of [-5.0, -4.2, -3.4, -2.6]) { k.cadeira(B, -4.2, z, LESTE, '#3a8ac8', '#4a9ad8'); B.sentar(-4.2, z, 1, 0, 0.5); }   // encostadas na meia parede da enfermaria
      for (const z of [-6.4, -5.6, -4.8]) { k.cadeira(B, 4.2, z, OESTE, '#3a8ac8', '#4a9ad8'); B.sentar(4.2, z, -1, 0, 0.5); }             // e na da clínica (o vão da porta fica livre)
      k.quadro(B, 'N', 1.95, 2.08, 0.5, 0.34, (g, w, h) => { pxl(g, '#14202e', 0, 0, w, h); k.texto(g, 'A27', w / 2, h / 2 + 1, Math.round(h * 0.6), '#ff6a4a'); }, { moldura: PRETO, ppm: 44 });   // o painel de senhas
      k.tapete(B, 2.6, -2.0, 1.7, 1.3, (g, w, h) => { pxl(g, '#f2c230', 0, 0, w, h); for (let i = 0; i < 4; i++) pxl(g, ['#c8352b', '#3a8ac8', '#4f9a3f', '#e8742a'][i], 3 + (i % 2) * (w / 2), 3 + Math.floor(i / 2) * (h / 2), w / 2 - 6, h / 2 - 6); }, 20);   // o cantinho das crianças
      bx(0.6, 0.36, 0.6, '#f4f0e8', 2.6, 0, -2.0); for (let i = 0; i < 5; i++) bx(0.14, 0.14, 0.14, ['#c8352b', '#3a8ac8', '#f2c230', '#4f9a3f', '#7a4fb0'][i], 2.42 + (i % 3) * 0.17, 0.36 + (i > 2 ? 0.14 : 0), -2.08 + (i % 2) * 0.16); for (const sx of [-0.55, 0.55]) { bx(0.26, 0.22, 0.26, sx < 0 ? '#c8352b' : '#3a8ac8', 2.6 + sx, 0, -1.6); bq(2.6 + sx, -1.6, 0.26, 0.26); } bq(2.6, -2.0, 0.62, 0.62);
      bx(0.5, 0.42, 0.5, '#e8eef4', 4.05, 0, 1.5); bx(0.3, 0.03, 0.22, '#c8352b', 4.0, 0.42, 1.45); bx(0.24, 0.03, 0.2, '#3a8ac8', 4.12, 0.45, 1.58); bq(4.05, 1.5, 0.5, 0.5);   // a mesinha das revistas
      faixa(-0.3, 7.0, -0.3, -4.4, AZ); faixa(0.3, 7.0, 0.3, 5.7, VD); faixa(0.3, 5.7, 6.2, 5.7, VD); faixa(6.2, 5.7, 6.2, 2.0, VD); faixa(-0.3, 0.15, -4.4, 0.15, TL); faixa(-0.3, 5.2, -5.4, 5.2, LJ);
      B.npc({ id: 'mtPac', seed: 866, fem: false, x: 1.7, z: 2.4, senta: 0.5, yaw: NORTE, cores: ['#c8352b', '#2a3a4a', '#f4f6f8', '#3a3a40'], nome: t(TX.nPac), voz: 2, ax: 0.75, az: 2.4, txt: TX.aPac, fn: torcedor });

      // ================================ A FARMÁCIA (leste): o balcão com o expositor dos remédios, o farmacêutico e as prateleiras
      tinta(7.8, 2.0, 6.2, 6.6, '#a3c2ac', '#acc8b5');
      placa('pFarm', VD, 8.9, 2.25, 5.38, 2.4, true);
      bx(0.8, 1.0, 3.6, BR, 7.4, 0, 1.9); bx(0.9, 0.05, 3.7, VD, 7.4, 1.0, 1.9); bx(0.02, 0.9, 3.6, VD, 6.99, 0.05, 1.9);
      bx(0.1, 0.9, 1.4, BR, 7.75, 0, -0.62); bx(0.14, 0.05, 1.4, VD, 7.75, 0.9, -0.62); bq(7.75, -0.62, 0.12, 1.4); bx(2.7, 0.9, 0.1, BR, 9.15, 0, 4.2); bx(2.7, 0.05, 0.14, VD, 9.15, 0.9, 4.2); bq(9.15, 4.2, 2.7, 0.12); bx(0.4, 0.3, 0.4, '#2a2a2e', 7.5, 1.05, 3.3); bx(0.3, 0.16, 0.04, '#9dffb0', 7.5, 1.22, 3.08); bq(7.4, 1.9, 0.9, 3.7);
      bx(0.3, 0.05, 2.9, '#d8f0ff', 7.2, 1.05, 1.5); bx(0.04, 0.5, 2.9, '#c3e2ee', 7.36, 1.05, 1.5);                    // a base e o fundo de acrílico do expositor
      try { const L = A.remedios ? A.remedios.lista : []; L.forEach((Rm, i) => dc({ x: 7.14, y: 1.36, z: 0.34 + (i + 0.5) * (2.6 / L.length), w: 0.46, h: 0.46, ry: -Math.PI / 4, ppm: 44, d: (g, w, h) => { g.save(); g.scale(w / 20, h / 20); A.remedios.desenhar(g, 0, 0, Rm.id); g.restore(); } })); } catch (e) { /* sem o expositor */ }
      for (let n = 0; n < 4; n++) { const y = 0.35 + n * 0.55; bx(0.42, 0.04, 4.2, '#f4f4ec', 10.72, y, 1.9); for (let i = 0; i < 11; i++) { const cor = ['#c8352b', '#3a64b8', '#f2c230', '#1f9a4d', '#ffffff', '#e8742a', '#7a4fb0', '#3fb7b0'][(i * 3 + n * 5) % 8]; bx(0.28, 0.2 + ((i + n) % 3) * 0.05, 0.26, cor, 10.72, y + 0.04, 0.05 + i * 0.37); } }
      bx(0.06, 2.3, 4.3, '#e8eef4', 10.94, 0, 1.9); bq(10.72, 1.9, 0.5, 4.3);
      k.quadro(B, 'L', -0.75, 2.2, 0.8, 0.8, (g, w, h) => { pxl(g, '#ffffff', 0, 0, w, h); pxl(g, VD, w * 0.38, h * 0.12, w * 0.24, h * 0.76); pxl(g, VD, w * 0.12, h * 0.38, w * 0.76, h * 0.24); }, { ppm: 40 });   // a cruz verde
      bx(0.4, 0.9, 0.4, CZ, 8.0, 0, 6.95); bx(0.34, 0.06, 0.34, '#8a9098', 8.0, 0.9, 6.95); bx(0.04, 0.08, 0.04, '#5a6068', 8.06, 0.96, 6.95); k.prisma(B, 8.0, 6.95, 0.15, 0.96, 1.3, '#5aa8e8', 8); k.prisma(B, 8.0, 6.95, 0.07, 1.3, 1.38, '#3a7ac0', 6); bx(0.42, 0.24, 0.02, '#3a8ac8', 8.0, 0.5, 6.74); bq(8.0, 6.95, 0.42, 0.42);   // o bebedouro
      B.npc({ id: 'mtFarm', seed: 874, fem: false, x: 8.7, z: 1.9, yaw: OESTE, cores: ['#f4f6f8', '#1f6a3d', '#f4f6f8', '#1f6a3d'], nome: t(TX.nFarm), voz: 1, ax: 6.2, az: 1.9, txt: TX.aFarm, fn: farmacia });
      B.ac(8.0, 6.1, 1.0, TX.aAgua, () => avisoCard(t(TX.agua)));

      // ================================ A CANTINA (sudoeste): o balcão com a vitrine, a geladeira dos sucos, as mesas e o quadro do cardápio
      tinta(-7.8, 3.18, 6.2, 2.85, '#d3c2a9', '#c5a274'); tinta(-6.1, 6.0, 2.8, 2.8, '#d3c2a9', '#c5a274');
      placa('pCant', LJ, -9.2, 1.0, 4.66, 2.2, false, true);
      bx(0.7, 1.0, 2.0, '#f4ecd8', -9.5, 0, 3.15); bx(0.8, 0.05, 2.1, LJ, -9.5, 1.0, 3.15); bx(0.02, 0.2, 1.7, '#cfe8f4', -9.16, 1.05, 3.15); for (const sz of [-0.86, 0.86]) bx(0.42, 0.2, 0.02, '#cfe8f4', -9.36, 1.05, 3.15 + sz);
      for (let i = 0; i < 4; i++) { bx(0.3, 0.05, 0.34, CZ, -9.4, 1.05, 2.5 + i * 0.43); bx(0.24, 0.08, 0.26, ['#e8742a', '#c8352b', '#f2c230', '#4f9a3f'][i], -9.4, 1.1, 2.5 + i * 0.43); } bq(-9.5, 3.15, 0.8, 2.1);
      bx(0.6, 1.8, 0.5, '#dfe6ec', -10.6, 0, 1.98); bx(0.5, 1.4, 0.03, '#7ab8e8', -10.6, 0.3, 2.24); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) bx(0.1, 0.24, 0.05, ['#e8742a', '#f2c230', '#4f9a3f'][j], -10.76 + j * 0.16, 0.4 + i * 0.44, 2.285); bq(-10.6, 1.98, 0.62, 0.52);
      for (const [mx, mz] of [[-6.4, 3.2], [-6.1, 6.0]]) { k.mesaRedonda(B, mx, mz, 0.42, '#f4f0e8'); bx(0.14, 0.1, 0.14, '#4f9a3f', mx, 0.76, mz); for (const sd of [-1, 1]) { k.cadeira(B, mx + sd * 0.74, mz, sd > 0 ? OESTE : LESTE, LJ, '#f4f0e8'); B.sentar(mx + sd * 0.74, mz, -sd, 0, 0.5); } }
      k.quadro(B, 'O', 3.15, 2.1, 1.3, 0.7, (g, w, h) => { pxl(g, '#24402c', 0, 0, w, h); for (let i = 0; i < 3; i++) { pxl(g, ['#e8742a', '#f2c230', '#c8352b'][i], 6, 6 + i * (h - 10) / 3, 5, 5); pxl(g, '#dfe8e0', 15, 8 + i * (h - 10) / 3, w * 0.5, 1); pxl(g, '#f2c230', w - 14, 8 + i * (h - 10) / 3, 8, 1); } }, { moldura: '#6a4428', ppm: 44 });
      k.planta(B, -5.0, 7.0, 1.1);
      B.npc({ id: 'mtCant', seed: 883, fem: true, x: -10.4, z: 3.15, yaw: LESTE, cores: [LJ, '#2a2a2e', '#f4f4f0', '#f4f4f0'], nome: t(TX.nCant), voz: 0, ax: -8.5, az: 3.15, txt: TX.aCant, fn: cantina });

      // ================================ A ENTRADA: a cadeira de rodas, o totem de álcool em gel e as plantas
      bx(0.5, 0.06, 0.5, '#3a8ac8', -2.2, 0.45, 6.6); bx(0.5, 0.5, 0.06, '#3a8ac8', -2.2, 0.51, 6.86); for (const sx of [-0.31, 0.31]) { bx(0.05, 0.64, 0.3, PRETO, -2.2 + sx, 0, 6.74); bx(0.05, 0.3, 0.64, PRETO, -2.2 + sx, 0.17, 6.74); bx(0.05, 0.5, 0.5, PRETO, -2.2 + sx, 0.07, 6.74); bx(0.06, 0.34, 0.34, CZ, -2.2 + sx, 0.15, 6.74); bx(0.04, 0.04, 0.5, CZ, -2.2 + sx * 0.87, 0.7, 6.62); bx(0.05, 0.16, 0.16, PRETO, -2.2 + sx * 0.8, 0, 6.3); bx(0.04, 0.04, 0.16, CZ, -2.2 + sx * 0.8, 1.0, 6.94); } bx(0.5, 0.04, 0.2, CZ, -2.2, 0.12, 6.3); bq(-2.2, 6.6, 0.7, 0.8);
      bx(0.3, 0.04, 0.3, '#8c9199', 1.5, 0, 6.6); bx(0.08, 1.05, 0.08, CZ, 1.5, 0.04, 6.6); bx(0.2, 0.3, 0.16, '#e8eef4', 1.5, 1.05, 6.6); bx(0.1, 0.1, 0.06, '#9ec7dd', 1.5, 1.12, 6.7); bq(1.5, 6.6, 0.3, 0.3);
      k.planta(B, 4.3, 6.95, 1.2); k.planta(B, -7.1, 4.2, 1.0);
      k.luz(B, 0xf4f8ff, 0.26, 16, -5, 2.9, 0.5); k.luz(B, 0xf4f8ff, 0.26, 16, 5, 2.9, 0.5);
      return C.pronto(B);
    }
    return { construir, fome, avisar, internar, _f: { soro, consulta, cantina, farmacia, ficha, tv }, PRECO_SORO };
  }

  window.FutebolJS.registrarFase({ id: 'hospitalMetro', nome: 'Hospital da cidade grande', nucleoMinimo: '8.0.3', iniciar: async () => {}, criar, _tx: TX });
})();
