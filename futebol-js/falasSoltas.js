/* =====================================================================================================================
   falasSoltas.js — AS FRASES SOLTAS DOS FIGURANTES (8.1.10, pedido do Herick)
   - "Crie uma lista com 300 frases soltas (...) que só considera onde ele está, se uma coisa aconteceu ou o que ele está fazendo."
     São 300 frases (e mais 17 da pensão e da prisão, 8.1.11) nos 5 idiomas, separadas por LUGAR (lago, cafeteria, bar, cassino...), pelo que ele FAZ (jogando pedrinha, fumando,
     dançando, comendo, correndo, na foto) e pelo que ACONTECEU (o jogador passou por dentro dele, o último jogo, a chuva, a hora).
   - AS REGRAS DELE: cada figurante tem 20% de chance de falar (CHANCE), uma vez por encontro (o sorteio só se repete ESPERA segundos
     depois); só UM balão solto por vez na tela, e o próximo só nasce depois que o atual saiu. Quem o jogador levou (a companhia, a
     visita, quem mora junto) não entra nessa conta: fala no balão dele (#cpFala), e este aqui usa outro (#cpSolta).
   - QUEM É FIGURANTE: quem não tem nome (ninguém em falantesExtra, ou com nome genérico: Cliente, Torcedor) e não tem rotina própria.
     Funcionário, personagem e colega de time não soltam frase. As falas são neutras para quem fala (servem para homem e mulher); a
     forma "ele|ela" de algumas é a do JOGADOR.
   - Quem chama: cidade.js (criar uma vez; tick no laço da cidade). Vale na cidadezinha, dentro dos lugares e nos lugares da cidade
     grande. Um terço das frases da cidade grande é própria do país do clube, na língua de lá
     (paisMetro.js: SOLTAS, 40 de cada um dos 10 países); na cidadezinha, algumas são as do Brasil.
   - Só com o jogo livre (sem conversa, cena, cartão ou painel); o balão sai na hora quando um deles abre.
   - Não salva nada. Desempenho: 4 contas por segundo sobre a lista de quem está perto; nenhum objeto 3D novo.
   ===================================================================================================================== */
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const FRASES = {
    rua: [   // andando pela cidadezinha (22)
      X('Essa rua já foi mais calma.', 'This street used to be quieter.', 'Esta calle era más tranquila.', 'Questa via era più tranquilla.', 'Cette rue était plus calme avant.'),
      X('Tem gente que joga lixo no chão. Não entendo.', 'Some people drop litter on the ground. I don’t get it.', 'Hay gente que tira basura al suelo. No lo entiendo.', 'C’è gente che butta le cartacce per terra. Non capisco.', 'Il y a des gens qui jettent par terre. Je ne comprends pas.'),
      X('Será que eu tranquei a porta de casa?', 'Did I lock my front door?', '¿Habré cerrado con llave la puerta de casa?', 'Avrò chiuso a chiave la porta di casa?', 'Est-ce que j’ai bien fermé la porte à clé ?'),
      X('Hoje é dia de resolver tudo a pé.', 'Today I’m running all my errands on foot.', 'Hoy toca hacer todo a pie.', 'Oggi faccio tutte le commissioni a piedi.', 'Aujourd’hui, je fais tout à pied.'),
      X('O ônibus passou e nem parou. De novo.', 'The bus drove past without stopping. Again.', 'El autobús pasó y ni paró. Otra vez.', 'L’autobus è passato senza fermarsi. Di nuovo.', 'Le bus est passé sans s’arrêter. Encore.'),
      X('Todo mundo se conhece aqui. Até demais.', 'Everybody knows everybody here. Too well.', 'Aquí todos se conocen. Demasiado.', 'Qui si conoscono tutti. Anche troppo.', 'Ici, tout le monde se connaît. Un peu trop.'),
      X('Esse sapato novo está me matando.', 'These new shoes are killing me.', 'Estos zapatos nuevos me están matando.', 'Queste scarpe nuove mi stanno uccidendo.', 'Ces chaussures neuves me font un mal de chien.'),
      X('Saí para comprar uma coisa e esqueci qual.', 'I went out to buy something and forgot what.', 'Salí a comprar algo y olvidé qué era.', 'Sono fuori per comprare qualcosa e ho scordato cosa.', 'Je suis là pour acheter un truc et j’ai oublié quoi.'),
      X('O cachorro da esquina latiu a noite inteira.', 'The dog on the corner barked all night.', 'El perro de la esquina ladró toda la noche.', 'Il cane all’angolo ha abbaiato tutta la notte.', 'Le chien du coin a aboyé toute la nuit.'),
      X('Vou por aqui que tem mais sombra.', 'I’ll go this way, there’s more shade.', 'Voy por aquí, que hay más sombra.', 'Passo di qua, c’è più ombra.', 'Je passe par ici, il y a plus d’ombre.'),
      X('Bom mesmo é cidade onde dá para ir a pé em tudo.', 'The best towns are the ones you can walk everywhere in.', 'Lo mejor es una ciudad donde se va a pie a todo.', 'Il bello è una città dove si va a piedi ovunque.', 'Le mieux, c’est une ville où tout se fait à pied.'),
      X('Olha só, pintaram aquela fachada.', 'Look, they painted that storefront.', 'Mira, pintaron esa fachada.', 'Guarda, hanno ridipinto quella facciata.', 'Tiens, ils ont repeint cette façade.'),
      X('Cadê o meu celular? Ah, na minha mão.', 'Where’s my phone? Oh, in my hand.', '¿Y mi celular? Ah, en mi mano.', 'Dov’è il mio telefono? Ah, in mano.', 'Où est mon téléphone ? Ah, dans ma main.'),
      X('Preciso parar de deixar tudo para a última hora.', 'I have to stop leaving everything to the last minute.', 'Tengo que dejar de hacer todo a última hora.', 'Devo smetterla di fare tutto all’ultimo minuto.', 'Il faut que j’arrête de tout faire à la dernière minute.'),
      X('Se eu andar mais rápido, chego antes de fechar.', 'If I walk faster, I’ll get there before closing.', 'Si camino más rápido, llego antes de que cierren.', 'Se cammino più veloce arrivo prima che chiudano.', 'Si je marche plus vite, j’arrive avant la fermeture.'),
      X('Diz que vão asfaltar a outra rua. Só acredito vendo.', 'They say they’ll pave the other street. I’ll believe it when I see it.', 'Dicen que van a asfaltar la otra calle. Ver para creer.', 'Dicono che asfalteranno l’altra via. Ci credo quando lo vedo.', 'Il paraît qu’ils vont goudronner l’autre rue. J’attends de voir.'),
      X('Aquele gato me olhou como se me devesse dinheiro.', 'That cat looked at me like it owes me money.', 'Ese gato me miró como si me debiera dinero.', 'Quel gatto mi ha guardato come se mi dovesse dei soldi.', 'Ce chat m’a regardé comme s’il me devait de l’argent.'),
      X('Um passeio desses e a cabeça já melhora.', 'A walk like this and my head clears up.', 'Un paseo así y la cabeza ya mejora.', 'Una passeggiata così e la testa va già meglio.', 'Une balade comme ça et la tête va déjà mieux.'),
      X('A feira acabou e eu nem vi os tomates.', 'The market’s over and I never saw the tomatoes.', 'Se acabó la feria y ni vi los tomates.', 'Il mercato è finito e non ho visto neanche i pomodori.', 'Le marché est fini et je n’ai même pas vu les tomates.'),
      X('Alguém está fritando pastel. Estou sentindo daqui.', 'Someone’s frying pastries. I can smell it from here.', 'Alguien está friendo empanadas. Lo huelo desde aquí.', 'Qualcuno sta friggendo qualcosa. Lo sento da qui.', 'Quelqu’un fait de la friture. Je le sens d’ici.'),
      X('Domingo a cidade para. Hoje, nem tanto.', 'On Sundays this town stops. Today, not so much.', 'El domingo la ciudad se para. Hoy, no tanto.', 'La domenica la città si ferma. Oggi mica tanto.', 'Le dimanche, la ville s’arrête. Aujourd’hui, pas trop.'),
      X('Bicicleta na calçada é fogo, viu?', 'Bikes on the sidewalk, honestly.', 'Bicicletas en la acera, qué cosa.', 'Le bici sul marciapiede, roba da matti.', 'Des vélos sur le trottoir, franchement.'),
    ],
    lago: [   // na beira do lago (8)
      X('Esse lago fica mais bonito a cada dia.', 'This lake gets prettier every day.', 'Este lago está más bonito cada día.', 'Questo lago è più bello ogni giorno.', 'Ce lac est plus beau chaque jour.'),
      X('Dizem que tem um peixe enorme aí no fundo.', 'They say there’s a huge fish down there.', 'Dicen que hay un pez enorme ahí en el fondo.', 'Dicono che là sotto ci sia un pesce enorme.', 'On dit qu’il y a un poisson énorme au fond.'),
      X('Aqui é o único lugar em que eu esqueço das contas.', 'This is the only place where I forget my bills.', 'Este es el único lugar donde olvido las cuentas.', 'Questo è l’unico posto dove dimentico le bollette.', 'C’est le seul endroit où j’oublie mes factures.'),
      X('Não chega muito na beirada, que escorrega.', 'Don’t get too close to the edge, it’s slippery.', 'No te acerques mucho al borde, que resbala.', 'Non avvicinarti troppo alla riva, si scivola.', 'N’approche pas trop du bord, ça glisse.'),
      X('Ouviu? Foi um sapo. Ou foi o meu estômago.', 'Hear that? It was a frog. Or my stomach.', '¿Oíste? Fue un sapo. O mi estómago.', 'Hai sentito? Era una rana. O il mio stomaco.', 'Tu as entendu ? Une grenouille. Ou mon ventre.'),
      X('Uma volta no lago por dia e o médico me elogia.', 'One lap around the lake a day and my doctor praises me.', 'Una vuelta al lago al día y el médico me felicita.', 'Un giro del lago al giorno e il medico mi fa i complimenti.', 'Un tour du lac par jour et mon médecin me félicite.'),
      X('Trouxe pão para os patos. Cadê os patos?', 'I brought bread for the ducks. Where are the ducks?', 'Traje pan para los patos. ¿Y los patos?', 'Ho portato il pane per le anatre. E le anatre?', 'J’ai apporté du pain pour les canards. Où sont-ils ?'),
      X('O vento daqui é diferente. Sente só.', 'The breeze is different here. Just feel it.', 'El viento de aquí es distinto. Siéntelo.', 'Il vento qui è diverso. Senti che roba.', 'Le vent est différent ici. Sens-moi ça.'),
    ],
    pedra: [   // jogando pedrinha no lago (12)
      X('Três pulos! Quem viu? Ninguém viu?', 'Three skips! Who saw that? Nobody?', '¡Tres saltos! ¿Quién lo vio? ¿Nadie?', 'Tre rimbalzi! Chi l’ha visto? Nessuno?', 'Trois ricochets ! Qui a vu ? Personne ?'),
      X('Essa afundou direto. Pedra ruim.', 'That one sank right away. Bad stone.', 'Esa se hundió directo. Piedra mala.', 'Quella è affondata subito. Sasso scarso.', 'Celle-là a coulé direct. Mauvais caillou.'),
      X('O segredo é a pedra chata.', 'The secret is a flat stone.', 'El secreto es la piedra plana.', 'Il segreto è il sasso piatto.', 'Le secret, c’est le caillou plat.'),
      X('Agora vai. Agora vai. Não foi.', 'Here it goes. Here it goes. It didn’t.', 'Ahora sí. Ahora sí. No fue.', 'Adesso ci siamo. Ci siamo. Niente.', 'Cette fois, c’est bon. C’est bon. Raté.'),
      X('Meu recorde é sete. Pode perguntar por aí.', 'My record is seven. Ask around.', 'Mi récord es siete. Pregunta por ahí.', 'Il mio record è sette. Chiedi in giro.', 'Mon record, c’est sept. Demande autour de toi.'),
      X('Desculpa, peixe!', 'Sorry, fish!', '¡Perdón, pez!', 'Scusa, pesce!', 'Pardon, poisson !'),
      X('É tudo no pulso. Repara.', 'It’s all in the wrist. Watch.', 'Todo está en la muñeca. Fíjate.', 'Sta tutto nel polso. Guarda.', 'Tout est dans le poignet. Regarde.'),
      X('Cada pedra dessa é um problema que eu jogo fora.', 'Every stone is a problem I throw away.', 'Cada piedra es un problema que tiro.', 'Ogni sasso è un problema che butto via.', 'Chaque caillou, c’est un souci que je jette.'),
      X('Quer tentar? Tem pedra para todo mundo.', 'Want to try? Plenty of stones for everyone.', '¿Quieres probar? Hay piedras para todos.', 'Vuoi provare? Ci sono sassi per tutti.', 'Tu veux essayer ? Il y a des cailloux pour tous.'),
      X('Quase chegou do outro lado. Na minha cabeça.', 'It almost reached the other side. In my head.', 'Casi llegó al otro lado. En mi cabeza.', 'È quasi arrivato dall’altra parte. Nella mia testa.', 'Il a presque traversé. Dans ma tête.'),
      X('Joguei torto. Foi o vento.', 'Bad throw. It was the wind.', 'Tiré torcido. Fue el viento.', 'Lancio storto. È stato il vento.', 'Lancer de travers. C’est le vent.'),
      X('Só mais uma e eu vou embora. Já disse isso dez vezes.', 'One more and I’m leaving. I’ve said that ten times.', 'Una más y me voy. Ya lo dije diez veces.', 'Ancora uno e vado. L’ho già detto dieci volte.', 'Encore un et je m’en vais. Je l’ai déjà dit dix fois.'),
    ],
    foto: [   // tirando foto (7)
      X('Espera, saí de olho fechado.', 'Wait, my eyes were closed.', 'Espera, salí con los ojos cerrados.', 'Aspetta, ho gli occhi chiusi.', 'Attends, j’ai les yeux fermés.'),
      X('Essa luz está perfeita. Ninguém se mexe.', 'This light is perfect. Nobody move.', 'Esta luz está perfecta. Que nadie se mueva.', 'Questa luce è perfetta. Nessuno si muova.', 'Cette lumière est parfaite. Personne ne bouge.'),
      X('Vou postar essa. Depois do filtro, claro.', 'I’m posting this one. After a filter, of course.', 'Voy a subir esta. Con filtro, claro.', 'Questa la pubblico. Dopo il filtro, ovvio.', 'Je publie celle-ci. Après le filtre, bien sûr.'),
      X('Tirei quarenta e não gostei de nenhuma.', 'I took forty and like none of them.', 'Saqué cuarenta y no me gustó ninguna.', 'Ne ho fatte quaranta e non me ne piace una.', 'J’en ai pris quarante et aucune ne me plaît.'),
      X('Sai do fundo, por favor! Brincadeira. Mais ou menos.', 'Get out of the background, please! Kidding. Sort of.', '¡Sal del fondo, por favor! Broma. Más o menos.', 'Esci dallo sfondo, per favore! Scherzo. Più o meno.', 'Sors du champ, s’il te plaît ! Je plaisante. Un peu.'),
      X('Acabou a memória. Logo agora.', 'Out of storage. Right now, of course.', 'Sin memoria. Justo ahora.', 'Memoria piena. Proprio adesso.', 'Plus de mémoire. Pile maintenant.'),
      X('Minha mãe vai pedir essa foto no grupo da família.', 'My mom will want this one in the family chat.', 'Mi mamá va a pedir esta foto en el grupo familiar.', 'Mia madre vorrà questa foto nel gruppo di famiglia.', 'Ma mère va réclamer cette photo dans le groupe familial.'),
    ],
    papo: [   // dois conversando na rua (10)
      X('Não conta para ninguém, mas...', 'Don’t tell anyone, but...', 'No se lo cuentes a nadie, pero...', 'Non dirlo a nessuno, ma...', 'Ne le répète à personne, mais...'),
      X('E aí ele falou aquilo na frente de todo mundo!', 'And then he said that in front of everybody!', '¡Y entonces dijo eso delante de todos!', 'E poi l’ha detto davanti a tutti!', 'Et là, il a dit ça devant tout le monde !'),
      X('Eu não sou de fofoca. Só repasso.', 'I don’t gossip. I just pass it on.', 'No soy de chismes. Solo los paso.', 'Non faccio pettegolezzi. Li inoltro.', 'Je ne fais pas de ragots. Je transmets.'),
      X('Para, eu não acredito nisso.', 'Stop, I don’t believe it.', 'Para, no me lo creo.', 'Dai, non ci credo.', 'Arrête, je n’y crois pas.'),
      X('Marcamos esse café faz três meses.', 'We’ve been planning this coffee for three months.', 'Llevamos tres meses quedando para este café.', 'È da tre mesi che dobbiamo prendere questo caffè.', 'Ça fait trois mois qu’on doit prendre ce café.'),
      X('Depois eu te conto o resto. Tem gente ouvindo.', 'I’ll tell you the rest later. People are listening.', 'Luego te cuento el resto. Hay gente escuchando.', 'Il resto te lo dico dopo. C’è gente che ascolta.', 'Je te raconte la suite plus tard. On nous écoute.'),
      X('Você também achou estranho, né?', 'You found it weird too, right?', 'A ti también te pareció raro, ¿no?', 'Anche a te è sembrato strano, vero?', 'Toi aussi, tu as trouvé ça bizarre, non ?'),
      X('Falei que ia chover e ninguém me ouviu.', 'I said it would rain and nobody listened.', 'Dije que iba a llover y nadie me escuchó.', 'Avevo detto che pioveva e nessuno mi ha ascoltato.', 'J’avais dit qu’il pleuvrait et personne n’a écouté.'),
      X('Meu vizinho comprou uma bateria. Uma bateria!', 'My neighbor bought a drum kit. A drum kit!', 'Mi vecino se compró una batería. ¡Una batería!', 'Il mio vicino ha comprato una batteria. Una batteria!', 'Mon voisin a acheté une batterie. Une batterie !'),
      X('Se eu contar a metade, você não dorme.', 'If I tell you half of it, you won’t sleep.', 'Si te cuento la mitad, no duermes.', 'Se ti racconto metà, non dormi.', 'Si je t’en raconte la moitié, tu ne dors plus.'),
    ],
    banco: [   // sentado num banco (7)
      X('Sentei só um minutinho. Faz meia hora.', 'I sat down for a minute. Half an hour ago.', 'Me senté un minutito. Hace media hora.', 'Volevo sedermi un minuto. Mezz’ora fa.', 'Je voulais m’asseoir une minute. Il y a une demi-heure.'),
      X('Daqui dá para ver a vida de todo mundo.', 'From here you can watch everyone’s life.', 'Desde aquí se ve la vida de todos.', 'Da qui si vede la vita di tutti.', 'D’ici, on voit la vie de tout le monde.'),
      X('Minhas pernas mandaram um abraço.', 'My legs say thanks.', 'Mis piernas mandan saludos.', 'Le mie gambe ringraziano.', 'Mes jambes te remercient.'),
      X('Esse banco tem o formato certinho de mim.', 'This bench is shaped exactly like me.', 'Este banco tiene justo mi forma.', 'Questa panchina ha proprio la mia forma.', 'Ce banc a pile ma forme.'),
      X('Pode sentar, tem lugar.', 'Have a seat, there’s room.', 'Siéntate, hay sitio.', 'Siediti pure, c’è posto.', 'Assieds-toi, il y a de la place.'),
      X('Descansar também é compromisso.', 'Resting is an appointment too.', 'Descansar también es un compromiso.', 'Anche riposare è un impegno.', 'Se reposer, c’est aussi un rendez-vous.'),
      X('Um dia sem pressa. Que luxo.', 'A day without rushing. What a luxury.', 'Un día sin prisa. Qué lujo.', 'Un giorno senza fretta. Che lusso.', 'Une journée sans se presser. Quel luxe.'),
    ],
    correndo: [   // correndo na rua (8)
      X('Só mais... uma... volta...', 'Just one... more... lap...', 'Solo una... vuelta... más...', 'Ancora... un... giro...', 'Encore... un... tour...'),
      X('Quem inventou correr por gosto?', 'Who invented running for fun?', '¿Quién inventó correr por gusto?', 'Chi ha inventato la corsa per piacere?', 'Qui a inventé la course pour le plaisir ?'),
      X('Dá licença que eu perco o ritmo!', 'Coming through, I’ll lose my pace!', '¡Permiso, que pierdo el ritmo!', 'Permesso, che perdo il ritmo!', 'Pardon, je vais perdre le rythme !'),
      X('Meu relógio disse que eu morri no quilômetro dois.', 'My watch says I died at kilometer two.', 'Mi reloj dice que morí en el kilómetro dos.', 'Il mio orologio dice che ho smesso di vivere al secondo chilometro.', 'Ma montre dit que j’ai lâché au kilomètre deux.'),
      X('Se eu parar agora, não volto mais.', 'If I stop now, I’ll never start again.', 'Si paro ahora, no vuelvo a arrancar.', 'Se mi fermo adesso, non riparto più.', 'Si je m’arrête maintenant, je ne repars plus.'),
      X('Bora! Corre junto!', 'Come on! Run with me!', '¡Vamos! ¡Corre conmigo!', 'Dai! Corri con me!', 'Allez ! Cours avec moi !'),
      X('Hoje o fôlego veio.', 'My lungs showed up today.', 'Hoy sí hay aire.', 'Oggi il fiato c’è.', 'Aujourd’hui, j’ai du souffle.'),
      X('Corri de manhã e agora de novo. É a promessa.', 'I ran this morning and now again. I made a promise.', 'Corrí por la mañana y ahora otra vez. Es una promesa.', 'Ho corso stamattina e adesso di nuovo. È una promessa.', 'J’ai couru ce matin et je remets ça. C’est une promesse.'),
    ],
    bola: [   // na roda de bola (quadra ou sintético) (6)
      X('Toca, toca! Estou livre!', 'Pass it, pass it! I’m open!', '¡Pásala, pásala! ¡Voy libre!', 'Passa, passa! Ci sono!', 'Passe, passe ! Je suis seul !'),
      X('Falta! Ninguém viu isso?', 'Foul! Nobody saw that?', '¡Falta! ¿Nadie lo vio?', 'Fallo! Nessuno l’ha visto?', 'Faute ! Personne n’a vu ça ?'),
      X('Quem fizer o próximo gol ganha!', 'Next goal wins!', '¡El próximo gol gana!', 'Chi segna adesso vince!', 'Prochain but gagnant !'),
      X('Entra aí, falta um!', 'Jump in, we’re one short!', '¡Entra, falta uno!', 'Entra, ne manca uno!', 'Viens, il en manque un !'),
      X('Hoje a bola não quer nada comigo.', 'The ball wants nothing to do with me today.', 'Hoy el balón no quiere nada conmigo.', 'Oggi la palla non vuole saperne di me.', 'Aujourd’hui, le ballon ne veut pas de moi.'),
      X('Se cair na rua, quem chutou busca.', 'If it goes in the street, whoever kicked it gets it.', 'Si cae a la calle, la busca quien la pateó.', 'Se finisce in strada, la prende chi l’ha calciata.', 'S’il part dans la rue, celui qui a tiré va le chercher.'),
    ],
    chuva: [   // na rua, com chuva (8)
      X('Esqueci o guarda-chuva. Clássico.', 'I forgot my umbrella. Classic.', 'Olvidé el paraguas. Clásico.', 'Ho dimenticato l’ombrello. Classico.', 'J’ai oublié mon parapluie. Classique.'),
      X('Lavei a roupa hoje. Só podia.', 'I did the laundry today. Of course.', 'Hoy lavé la ropa. Tenía que ser.', 'Oggi ho fatto il bucato. Ovviamente.', 'J’ai fait la lessive aujourd’hui. Évidemment.'),
      X('O jornal disse que ia fazer sol!', 'The forecast said sun!', '¡El noticiero dijo que haría sol!', 'Le previsioni dicevano sole!', 'La météo annonçait du soleil !'),
      X('Corre que vai apertar!', 'Run, it’s about to pour!', '¡Corre, que va a apretar!', 'Corri, che aumenta!', 'Cours, ça va tomber plus fort !'),
      X('Minha meia já era.', 'My socks are done for.', 'Mis calcetines ya fueron.', 'I miei calzini sono andati.', 'Mes chaussettes sont fichues.'),
      X('Pelo menos as plantas estão felizes.', 'At least the plants are happy.', 'Al menos las plantas están contentas.', 'Almeno le piante sono contente.', 'Au moins, les plantes sont contentes.'),
      X('Cuidado com a poça!', 'Watch out for the puddle!', '¡Cuidado con el charco!', 'Attento alla pozzanghera!|Attenta alla pozzanghera!', 'Attention à la flaque !'),
      X('Chuva assim pede sofá e cobertor.', 'Rain like this calls for a couch and a blanket.', 'Esta lluvia pide sofá y manta.', 'Pioggia così chiama divano e coperta.', 'Une pluie pareille, ça appelle canapé et couverture.'),
    ],
    noite: [   // de noite (6)
      X('De noite essa rua parece outra.', 'At night this place looks different.', 'De noche esto parece otro lugar.', 'Di notte qui sembra un altro posto.', 'La nuit, on dirait un autre endroit.'),
      X('Já era para eu estar na cama.', 'I should be in bed already.', 'Ya debería estar en la cama.', 'A quest’ora dovrei essere a letto.', 'Je devrais déjà être au lit.'),
      X('Que lua, hein?', 'What a moon, huh?', 'Qué luna, ¿eh?', 'Che luna, eh?', 'Quelle lune, hein ?'),
      X('Amanhã eu acordo cedo. É o que eu digo sempre.', 'I’ll wake up early tomorrow. I always say that.', 'Mañana madrugo. Siempre digo lo mismo.', 'Domani mi alzo presto. Lo dico sempre.', 'Demain, je me lève tôt. Je dis toujours ça.'),
      X('A essa hora só tem gente boa na rua. Ou perdida.', 'At this hour it’s only good people out. Or lost ones.', 'A esta hora solo hay gente buena. O perdida.', 'A quest’ora in giro c’è solo brava gente. O gente persa.', 'À cette heure, il n’y a que des gens bien. Ou perdus.'),
      X('Esfriou, né?', 'It got cold, right?', 'Refrescó, ¿no?', 'Ha rinfrescato, eh?', 'Ça s’est rafraîchi, non ?'),
    ],
    manha: [   // de manhã cedo (4)
      X('Antes do café eu não respondo por mim.', 'Before coffee, I’m not responsible for myself.', 'Antes del café no respondo por mí.', 'Prima del caffè non rispondo di me.', 'Avant le café, je ne réponds de rien.'),
      X('Dormi quatro horas. Estou uma beleza. Mentira.', 'Four hours of sleep. I feel great. Lie.', 'Dormí cuatro horas. Todo genial. Mentira.', 'Quattro ore di sonno. Tutto benissimo. Bugia.', 'Quatre heures de sommeil. Tout va bien. Mensonge.'),
      X('Manhã assim dá vontade de começar tudo de novo.', 'A morning like this makes you want to start over.', 'Una mañana así da ganas de empezar de nuevo.', 'Una mattina così fa venir voglia di ricominciare.', 'Un matin pareil donne envie de tout recommencer.'),
      X('O despertador tocou e eu ganhei a discussão.', 'The alarm rang and I won the argument.', 'Sonó el despertador y gané la discusión.', 'È suonata la sveglia e ho vinto io la discussione.', 'Le réveil a sonné et j’ai gagné la dispute.'),
    ],
    casa: [   // na frente das casas (10)
      X('Chegar em casa é a melhor parte do dia.', 'Getting home is the best part of the day.', 'Llegar a casa es lo mejor del día.', 'Tornare a casa è il momento migliore della giornata.', 'Rentrer à la maison, c’est le meilleur moment.'),
      X('Essa casa tem um jardim que é um capricho.', 'That house has a lovely little garden.', 'Esa casa tiene un jardín precioso.', 'Quella casa ha un giardino curatissimo.', 'Cette maison a un jardin très soigné.'),
      X('Sinto cheiro de bolo. De qual casa é?', 'I smell cake. Which house is it?', 'Huele a pastel. ¿De qué casa es?', 'Sento profumo di torta. Da quale casa viene?', 'Ça sent le gâteau. De quelle maison ça vient ?'),
      X('Se eu ganhar na loteria, compro essa casa aí.', 'If I win the lottery, I’m buying that house.', 'Si gano la lotería, compro esa casa.', 'Se vinco alla lotteria, compro quella casa.', 'Si je gagne au loto, j’achète cette maison.'),
      X('A louça está me esperando em casa. Vou devagar.', 'The dishes are waiting at home. I’ll walk slowly.', 'Los platos me esperan en casa. Voy despacio.', 'A casa mi aspettano i piatti. Vado piano.', 'La vaisselle m’attend à la maison. J’y vais lentement.'),
      X('Quem deixou a luz da varanda acesa?', 'Who left the porch light on?', '¿Quién dejó encendida la luz del porche?', 'Chi ha lasciato accesa la luce della veranda?', 'Qui a laissé la lumière du porche allumée ?'),
      X('Tem visita em casa. Por isso estou aqui fora.', 'There are guests at home. That’s why I’m out here.', 'Hay visitas en casa. Por eso estoy aquí afuera.', 'Ho ospiti a casa. Per questo sono qui fuori.', 'Il y a des invités chez moi. C’est pour ça que je suis dehors.'),
      X('Meu sofá está me chamando. Escuta.', 'My couch is calling me. Listen.', 'Mi sofá me está llamando. Escucha.', 'Il mio divano mi chiama. Ascolta.', 'Mon canapé m’appelle. Écoute.'),
      X('Vizinho bom vale mais que alarme.', 'A good neighbor beats any alarm.', 'Un buen vecino vale más que una alarma.', 'Un buon vicino vale più di un allarme.', 'Un bon voisin vaut mieux qu’une alarme.'),
      X('Três cadeados no portão e a janela aberta. Parabéns para mim.', 'Three locks on the gate and the window open. Well done me.', 'Tres candados en el portón y la ventana abierta. Bravo.', 'Tre lucchetti al cancello e la finestra aperta. Complimenti a me.', 'Trois cadenas au portail et la fenêtre ouverte. Bravo.'),
    ],
    cafe: [   // cafeteria (6)
      X('Mais um café e eu começo a ver sons.', 'One more coffee and I’ll start seeing sounds.', 'Un café más y empiezo a ver sonidos.', 'Un altro caffè e comincio a vedere i suoni.', 'Encore un café et je vois les sons.'),
      X('O bolo daqui devia ser proibido.', 'The cake here should be illegal.', 'El pastel de aquí debería estar prohibido.', 'La torta di qui dovrebbe essere vietata.', 'Le gâteau d’ici devrait être interdit.'),
      X('Vim trabalhar aqui. Até agora só comi.', 'I came here to work. So far I’ve only eaten.', 'Vine a trabajar aquí. Hasta ahora solo comí.', 'Ho portato il lavoro qui. Finora ho solo mangiato.', 'Je suis là pour travailler. Pour l’instant, j’ai juste mangé.'),
      X('Sem açúcar. Estou tentando ser gente grande.', 'No sugar. I’m trying to be a grown-up.', 'Sin azúcar. Intento ser una persona adulta.', 'Senza zucchero. Provo a fare la persona adulta.', 'Sans sucre. J’essaie de jouer les adultes.'),
      X('Que cheirinho bom de pão.', 'That fresh bread smell.', 'Qué rico huele a pan.', 'Che buon profumo di pane.', 'Quelle bonne odeur de pain.'),
      X('Essa mesa da janela é disputada.', 'Everyone fights for that window table.', 'Esa mesa de la ventana es muy disputada.', 'Quel tavolo alla finestra è molto conteso.', 'Cette table près de la fenêtre est très demandée.'),
    ],
    mercado: [   // supermercado (7)
      X('Vim comprar pão e já enchi o carrinho.', 'I came for bread and filled the cart.', 'Vine por pan y ya llené el carrito.', 'Sono qui per il pane e ho riempito il carrello.', 'Je venais pour du pain et mon chariot est plein.'),
      X('Quanto? Por um abacate?', 'How much? For an avocado?', '¿Cuánto? ¿Por un aguacate?', 'Quanto? Per un avocado?', 'Combien ? Pour un avocat ?'),
      X('Fiz a lista. A lista ficou em casa.', 'I made a list. The list is at home.', 'Hice la lista. La lista se quedó en casa.', 'Ho fatto la lista. La lista è rimasta a casa.', 'J’ai fait une liste. Elle est restée à la maison.'),
      X('A outra fila sempre anda mais rápido.', 'The other line always moves faster.', 'La otra fila siempre avanza más rápido.', 'L’altra fila va sempre più veloce.', 'L’autre file avance toujours plus vite.'),
      X('Compras com fome é um erro. Olha isso.', 'Shopping hungry is a mistake. Look at this.', 'Comprar con hambre es un error. Mira esto.', 'Fare la spesa con la fame è un errore. Guarda qui.', 'Faire les courses le ventre vide, c’est une erreur. Regarde.'),
      X('Esse aqui está na promoção ou a etiqueta é velha?', 'Is this on sale or is the tag old?', '¿Esto está en oferta o la etiqueta es vieja?', 'È in offerta o il cartellino è vecchio?', 'C’est en promo ou l’étiquette est vieille ?'),
      X('Mudaram tudo de lugar de novo!', 'They moved everything around again!', '¡Cambiaron todo de lugar otra vez!', 'Hanno spostato tutto un’altra volta!', 'Ils ont encore tout changé de place !'),
    ],
    hospital: [   // os dois hospitais (7)
      X('Hospital é o lugar onde o relógio anda para trás.', 'In a hospital the clock runs backwards.', 'En un hospital el reloj va para atrás.', 'In ospedale l’orologio va all’indietro.', 'À l’hôpital, l’horloge recule.'),
      X('É só rotina. Eu acho.', 'It’s just a checkup. I think.', 'Es solo rutina. Creo.', 'È solo un controllo. Credo.', 'C’est juste un contrôle. Je crois.'),
      X('Já chamaram a senha trinta e dois?', 'Did they call number thirty-two yet?', '¿Ya llamaron al treinta y dos?', 'Hanno già chiamato il trentadue?', 'Ils ont déjà appelé le trente-deux ?'),
      X('Tenho mais medo da agulha que da doença.', 'I’m more scared of the needle than the illness.', 'Me da más miedo la aguja que la enfermedad.', 'Ho più paura dell’ago che della malattia.', 'J’ai plus peur de l’aiguille que de la maladie.'),
      X('Aqui o povo cuida bem da gente.', 'They take good care of people here.', 'Aquí cuidan bien de la gente.', 'Qui si prendono cura della gente.', 'Ici, on s’occupe bien des gens.'),
      X('Pesquisei o sintoma na internet. Péssima ideia.', 'I looked up my symptom online. Terrible idea.', 'Busqué el síntoma en internet. Pésima idea.', 'Ho cercato il sintomo su internet. Pessima idea.', 'J’ai cherché mon symptôme sur internet. Très mauvaise idée.'),
      X('Melhoras para quem precisar.', 'Get well soon, whoever needs it.', 'Que se mejore quien lo necesite.', 'Buona guarigione a chi ne ha bisogno.', 'Bon rétablissement à ceux qui en ont besoin.'),
    ],
    bar: [   // os dois bares (10)
      X('Só uma e eu vou embora. Foi o que eu disse às sete.', 'Just one and I’m leaving. That’s what I said at seven.', 'Solo una y me voy. Eso dije a las siete.', 'Solo una e vado. L’ho detto alle sette.', 'Juste une et je m’en vais. J’ai dit ça à sept heures.'),
      X('Quem escolheu essa música merece um prêmio.', 'Whoever picked this song deserves an award.', 'Quien eligió esta canción merece un premio.', 'Chi ha scelto questa canzone merita un premio.', 'Celui qui a choisi cette musique mérite un prix.'),
      X('Quem dirige não bebe. Hoje eu vim a pé.', 'If you drive, don’t drink. I walked today.', 'Si conduces, no bebas. Hoy vine a pie.', 'Chi guida non beve. Oggi sono a piedi.', 'Celui qui conduit ne boit pas. Moi, je suis à pied.'),
      X('Amanhã eu me arrependo. Hoje, não.', 'I’ll regret it tomorrow. Not today.', 'Mañana me arrepiento. Hoy no.', 'Domani me ne pento. Oggi no.', 'Demain, je regretterai. Pas ce soir.'),
      X('Fala mais alto, eu não ouvi nada!', 'Speak up, I can’t hear a thing!', '¡Habla más alto, no oigo nada!', 'Parla più forte, non sento niente!', 'Parle plus fort, je n’entends rien !'),
      X('Segunda-feira eu começo a dieta.', 'I’m starting my diet on Monday.', 'El lunes empiezo la dieta.', 'Lunedì comincio la dieta.', 'Lundi, je commence le régime.'),
      X('Um brinde a quem veio!', 'A toast to everyone who came!', '¡Un brindis por los que vinieron!', 'Un brindisi a chi c’è!', 'Un toast à ceux qui sont là !'),
      X('Esse balcão já ouviu cada história...', 'The stories this counter has heard...', 'Las historias que ha oído esta barra...', 'Le storie che ha sentito questo bancone...', 'Ce comptoir en a entendu, des histoires...'),
      X('Alguém viu a minha carteira? Ah, achei.', 'Has anyone seen my wallet? Oh, found it.', '¿Alguien vio mi cartera? Ah, la encontré.', 'Qualcuno ha visto il mio portafoglio? Ah, trovato.', 'Quelqu’un a vu mon portefeuille ? Ah, trouvé.'),
      X('Hoje a casa está boa.', 'Good crowd tonight.', 'Hoy hay buen ambiente.', 'Stasera c’è bella gente.', 'Bonne ambiance ce soir.'),
    ],
    fumando: [   // na área de fumantes do bar (10)
      X('É o último. Dessa vez é sério.', 'It’s my last one. I mean it this time.', 'Es el último. Esta vez va en serio.', 'È l’ultima. Stavolta sul serio.', 'C’est la dernière. Cette fois, c’est vrai.'),
      X('Eu preciso largar isso.', 'I need to quit this.', 'Tengo que dejar esto.', 'Devo smettere con questa roba.', 'Il faut que j’arrête ça.'),
      X('A fumaça está indo para aí? Foi mal.', 'Is the smoke going your way? My bad.', '¿Te llega el humo? Perdón.', 'Ti arriva il fumo? Scusa.', 'La fumée te gêne ? Pardon, hein.'),
      X('Aqui fora dá para ouvir os pensamentos.', 'Out here you can hear yourself think.', 'Aquí afuera uno puede oír sus pensamientos.', 'Qui fuori si sentono i propri pensieri.', 'Dehors, on s’entend penser.'),
      X('Não começa com isso, tá? Fica o conselho.', 'Don’t ever start this, okay? Friendly advice.', 'No empieces con esto, ¿sí? Es un consejo.', 'Non iniziare mai, ok? È un consiglio.', 'Ne commence jamais, d’accord ? C’est un conseil.'),
      X('Meu médico não pode saber disso.', 'My doctor can’t know about this.', 'Mi médico no puede enterarse de esto.', 'Il mio medico non deve saperlo.', 'Mon médecin ne doit pas le savoir.'),
      X('Alguém tem fogo?', 'Anyone got a light?', '¿Alguien tiene fuego?', 'Qualcuno ha da accendere?', 'Quelqu’un a du feu ?'),
      X('Subo dois degraus e já falta ar. Será por quê?', 'Two steps up and I’m out of breath. Wonder why.', 'Subo dos escalones y me falta el aire. ¿Por qué será?', 'Due gradini e mi manca il fiato. Chissà perché.', 'Deux marches et je n’ai plus de souffle. Va savoir pourquoi.'),
      X('Vim aqui fora por causa do barulho. E disto aqui.', 'I came out because of the noise. And this.', 'Salí por el ruido. Y por esto.', 'Qui fuori per il rumore. E per questa.', 'Je suis dehors à cause du bruit. Et de ça.'),
      X('Atleta não fuma, né? Faz muito bem.', 'Athletes don’t smoke, right? Good call.', 'Los atletas no fuman, ¿no? Muy bien hecho.', 'Gli atleti non fumano, vero? Fanno benissimo.', 'Les sportifs ne fument pas, hein ? Ils ont bien raison.'),
    ],
    danca: [   // dançando (10)
      X('Essa é a minha música!', 'This is my song!', '¡Esta es mi canción!', 'Questa è la mia canzone!', 'C’est ma chanson !'),
      X('Não repara nos meus pés!', 'Don’t look at my feet!', '¡No mires mis pies!', 'Non guardarmi i piedi!', 'Ne regarde pas mes pieds !'),
      X('Aprendi esse passo ontem. Dá para notar?', 'I learned this move yesterday. Can you tell?', 'Aprendí este paso ayer. ¿Se nota?', 'Ho imparato questo passo ieri. Si vede?', 'J’ai appris ce pas hier. Ça se voit ?'),
      X('Vem para a pista!', 'Come to the dance floor!', '¡Ven a la pista!', 'Vieni in pista!', 'Viens sur la piste !'),
      X('Amanhã eu não ando, mas hoje eu danço.', 'I won’t walk tomorrow, but tonight I dance.', 'Mañana no camino, pero hoy bailo.', 'Domani non cammino, ma stasera ballo.', 'Demain je ne marche plus, mais ce soir je danse.'),
      X('Dançar resolve metade dos meus problemas.', 'Dancing solves half my problems.', 'Bailar resuelve la mitad de mis problemas.', 'Ballare risolve metà dei miei problemi.', 'Danser règle la moitié de mes problèmes.'),
      X('Olha o espaço! Eu giro!', 'Give me room! I spin!', '¡Cuidado, que giro!', 'Fate spazio! Io giro!', 'De la place ! Je tourne !'),
      X('Sem vergonha nenhuma. É assim que se dança.', 'No shame at all. That’s how you dance.', 'Sin nada de vergüenza. Así se baila.', 'Senza nessuna vergogna. Si balla così.', 'Sans aucune honte. C’est comme ça qu’on danse.'),
      X('Mais uma! Aumenta o som!', 'One more! Turn it up!', '¡Otra! ¡Sube el volumen!', 'Ancora una! Alza il volume!', 'Encore une ! Monte le son !'),
      X('O ritmo eu tenho. Falta a coordenação.', 'I’ve got rhythm. It’s coordination I’m missing.', 'Ritmo tengo. Me falta la coordinación.', 'Il ritmo ce l’ho. Manca la coordinazione.', 'Le rythme, je l’ai. C’est la coordination qui manque.'),
    ],
    sinuca: [   // olhando a sinuca (4)
      X('Essa era fácil. Eu que quis dificultar.', 'That was easy. I just made it interesting.', 'Esa era fácil. Yo quise complicarla.', 'Quella era facile. L’ho complicata io.', 'Celle-là était facile. C’est moi qui ai compliqué.'),
      X('Bola sete, canto. Anota aí.', 'Seven ball, corner. Write it down.', 'Bola siete, esquina. Anótalo.', 'Palla sette, angolo. Segna.', 'Boule sept, dans le coin. Note bien.'),
      X('Quem perder paga a ficha.', 'Loser pays for the next game.', 'El que pierda paga la ficha.', 'Chi perde paga la partita.', 'Celui qui perd paie la partie.'),
      X('Essa mesa cai para a esquerda.', 'This table leans to the left.', 'Esta mesa cae hacia la izquierda.', 'Questo tavolo pende a sinistra.', 'Cette table penche à gauche.'),
    ],
    comer: [   // sentado para comer (12)
      X('Isso aqui está uma delícia.', 'This is delicious.', 'Esto está delicioso.', 'Questo è buonissimo.', 'C’est délicieux.'),
      X('Eu disse que não estava com fome. Eu menti.', 'I said I wasn’t hungry. I lied.', 'Dije que no tenía hambre. Mentí.', 'Ho detto che non avevo fame. Mentivo.', 'J’ai dit que je n’avais pas faim. J’ai menti.'),
      X('Será que dá para pedir a receita?', 'Do you think they’d give me the recipe?', '¿Me darán la receta?', 'Secondo te mi danno la ricetta?', 'Tu crois qu’ils donnent la recette ?'),
      X('Pedi a mesma coisa de sempre. Não me arrependo.', 'I ordered the usual. No regrets.', 'Pedí lo de siempre. No me arrepiento.', 'Ho ordinato il solito. Nessun rimpianto.', 'J’ai pris comme d’habitude. Aucun regret.'),
      X('O prato da outra mesa parece melhor que o meu.', 'The next table’s food looks better than mine.', 'El plato de la otra mesa se ve mejor que el mío.', 'Il piatto dell’altro tavolo sembra meglio del mio.', 'Le plat d’à côté a l’air meilleur que le mien.'),
      X('Guarda um espaço para a sobremesa.', 'Save some room for dessert.', 'Deja espacio para el postre.', 'Lascia spazio per il dolce.', 'Garde de la place pour le dessert.'),
      X('Está quente! Está muito quente!', 'It’s hot! It’s really hot!', '¡Está caliente! ¡Muy caliente!', 'Scotta! Scotta tanto!', 'C’est chaud ! C’est très chaud !'),
      X('Quem vai pagar a conta? Silêncio na mesa.', 'Who’s paying the bill? Total silence.', '¿Quién paga la cuenta? Silencio en la mesa.', 'Chi paga il conto? Silenzio al tavolo.', 'Qui paie l’addition ? Silence à table.'),
      X('Comida boa e gente boa. Precisa de mais o quê?', 'Good food, good people. What else do you need?', 'Buena comida y buena gente. ¿Qué más hace falta?', 'Buon cibo e bella gente. Che altro serve?', 'Bonne table et bonnes gens. Que demander de plus ?'),
      X('O garçom sumiu ou é impressão minha?', 'Did the waiter vanish or is it just me?', '¿Desapareció el mesero o me lo parece?', 'Il cameriere è sparito o è una mia impressione?', 'Le serveur a disparu ou c’est moi ?'),
      X('Tiro foto do prato ou como logo? Já comi.', 'Photo of the plate or eat it now? Too late.', '¿Foto del plato o me lo como ya? Ya me lo comí.', 'Foto al piatto o mangio subito? Già mangiato.', 'Photo du plat ou je mange ? Trop tard, mangé.'),
      X('Eu dividiria, mas está bom demais.', 'I’d share, but it’s too good.', 'Lo compartiría, pero está demasiado bueno.', 'Lo dividerei, ma è troppo buono.', 'Je partagerais bien, mais c’est trop bon.'),
    ],
    academia: [   // as duas academias (12)
      X('Faltam duas. Faltam sempre duas.', 'Two more. It’s always two more.', 'Faltan dos. Siempre faltan dos.', 'Ne mancano due. Ne mancano sempre due.', 'Encore deux. Toujours encore deux.'),
      X('Ontem foi perna. Hoje eu desci a escada de costas.', 'Yesterday was leg day. Today I took the stairs backwards.', 'Ayer tocó pierna. Hoy bajé la escalera de espaldas.', 'Ieri gambe. Oggi ho sceso le scale all’indietro.', 'Hier, les jambes. Ce matin, l’escalier à reculons.'),
      X('Vai usar esse aparelho? Pode ir, eu espero.', 'Using this machine? Go ahead, I’ll wait.', '¿Vas a usar esta máquina? Adelante, espero.', 'Usi questa macchina? Vai pure, aspetto.', 'Tu prends cette machine ? Vas-y, j’attends.'),
      X('Paguei o ano inteiro. Vim três vezes.', 'I paid for the whole year. I’ve been here three times.', 'Pagué el año entero. Vine tres veces.', 'Ho pagato tutto l’anno. Questa è la terza volta.', 'J’ai payé l’année entière. C’est ma troisième séance.'),
      X('Quem não guarda o peso não devia ganhar músculo.', 'People who don’t rerack weights shouldn’t grow muscle.', 'Quien no guarda las pesas no debería ganar músculo.', 'Chi non rimette a posto i pesi non dovrebbe fare muscoli.', 'Ceux qui ne rangent pas les poids ne méritent pas de muscles.'),
      X('Água. Preciso de água.', 'Water. I need water.', 'Agua. Necesito agua.', 'Acqua. Mi serve acqua.', 'De l’eau. Il me faut de l’eau.'),
      X('Bora, mais uma série!', 'Come on, one more set!', '¡Vamos, otra serie!', 'Dai, un’altra serie!', 'Allez, encore une série !'),
      X('Meu espelho e eu fizemos as pazes.', 'My mirror and I made peace.', 'Mi espejo y yo hicimos las paces.', 'Io e lo specchio abbiamo fatto pace.', 'Mon miroir et moi, on a fait la paix.'),
      X('Aumentei cinco quilos na barra. Nos dois sentidos.', 'I went up five kilos. On the bar, and elsewhere.', 'Subí cinco kilos. En la barra y fuera de ella.', 'Ho messo cinque chili. Sul bilanciere e altrove.', 'J’ai pris cinq kilos. Sur la barre, et ailleurs.'),
      X('Sem dor, sem... não, com dor mesmo.', 'No pain, no... no, it’s just pain.', 'Sin dolor no hay... no, solo hay dolor.', 'Senza dolore non c’è... no, c’è solo dolore.', 'Sans douleur, pas de... non, juste de la douleur.'),
      X('Cuidado com as costas, hein. Postura!', 'Watch your back. Posture!', 'Cuida la espalda. ¡Postura!', 'Occhio alla schiena. Postura!', 'Attention au dos. La posture !'),
      X('Treino bom é o que a gente faz.', 'The best workout is the one you actually do.', 'El mejor entreno es el que se hace.', 'Il miglior allenamento è quello che fai.', 'Le meilleur entraînement, c’est celui qu’on fait.'),
    ],
    cabelo: [   // barbearia e salão (7)
      X('Só as pontinhas. Ouviu? Só as pontinhas.', 'Just the ends. Okay? Just the ends.', 'Solo las puntas. ¿Sí? Solo las puntas.', 'Solo le punte. Capito? Solo le punte.', 'Juste les pointes. D’accord ? Juste les pointes.'),
      X('Mostrei a foto e saiu outra coisa.', 'I showed a photo and got something else.', 'Mostré la foto y salió otra cosa.', 'Ho mostrato la foto ed è uscita un’altra cosa.', 'J’ai montré la photo et j’ai eu autre chose.'),
      X('Cabelo cresce. É o que eu digo para mim.', 'Hair grows back. That’s what I tell myself.', 'El pelo crece. Eso me digo.', 'I capelli ricrescono. Me lo ripeto.', 'Les cheveux, ça repousse. C’est ce que je me dis.'),
      X('Aqui a gente fica sabendo de tudo antes do jornal.', 'You hear everything here before the news does.', 'Aquí uno se entera de todo antes que el periódico.', 'Qui si sa tutto prima del giornale.', 'Ici, on sait tout avant le journal.'),
      X('Mudar o cabelo muda o dia.', 'A new haircut changes your day.', 'Cambiar el pelo cambia el día.', 'Cambiare i capelli cambia la giornata.', 'Changer de coupe, ça change la journée.'),
      X('Falta muita gente na minha frente?', 'Are there many people ahead of me?', '¿Hay mucha gente antes que yo?', 'C’è molta gente prima di me?', 'Il y a beaucoup de monde avant moi ?'),
      X('Será que eu pinto? Não. Será?', 'Should I dye it? No. Should I?', '¿Me lo tiño? No. ¿O sí?', 'E se li tingo? No. E se sì?', 'Et si je les teignais ? Non. Et si ?'),
    ],
    cinema: [   // cinema (5)
      X('Shhh! Vai começar!', 'Shhh! It’s starting!', '¡Shhh! ¡Ya empieza!', 'Shhh! Sta per iniziare!', 'Chut ! Ça commence !'),
      X('Acabou a pipoca e nem apagaram a luz.', 'The popcorn’s gone and the lights aren’t even off.', 'Se acabó el maíz y ni apagaron la luz.', 'I popcorn sono finiti e le luci sono ancora accese.', 'Plus de pop-corn et la lumière est encore allumée.'),
      X('Se contar o final, eu mudo de lugar.', 'Spoil the ending and I’m changing seats.', 'Si me cuentas el final, me cambio de sitio.', 'Se mi racconti il finale, cambio posto.', 'Si tu racontes la fin, je change de place.'),
      X('Eu não chorei. Foi o sal da pipoca.', 'I wasn’t crying. It was the popcorn salt.', 'No lloré. Fue la sal de las palomitas.', 'Non piangevo. Era il sale dei popcorn.', 'Je ne pleurais pas. C’était le sel du pop-corn.'),
      X('Desliga o celular, por favor.', 'Turn off your phone, please.', 'Apaga el celular, por favor.', 'Spegni il telefono, per favore.', 'Éteins ton téléphone, s’il te plaît.'),
    ],
    loja: [   // lojas (8)
      X('Só estou olhando. Mentira, vou levar.', 'Just looking. Actually, I’m buying it.', 'Solo estoy mirando. Mentira, me lo llevo.', 'Do solo un’occhiata. Bugia, lo prendo.', 'Je regarde juste. Non, je le prends.'),
      X('Será que tem do meu tamanho?', 'Do they have it in my size?', '¿Habrá de mi talla?', 'Ci sarà la mia taglia?', 'Il y a ma taille, tu crois ?'),
      X('Isso combina com o quê? Com tudo, vai.', 'What does this go with? Everything, sure.', '¿Con qué combina esto? Con todo, dale.', 'Con cosa si abbina? Con tutto, dai.', 'Ça va avec quoi ? Avec tout, allez.'),
      X('Vi mais barato em outro lugar. Eu acho.', 'I saw it cheaper somewhere else. I think.', 'Lo vi más barato en otro lado. Creo.', 'L’ho visto a meno da un’altra parte. Credo.', 'Je l’ai vu moins cher ailleurs. Je crois.'),
      X('Meu cartão está pedindo para eu sair daqui.', 'My card is begging me to leave.', 'Mi tarjeta me pide que me vaya.', 'La mia carta mi chiede di andarmene.', 'Ma carte me supplie de sortir d’ici.'),
      X('É presente. Presente de mim para mim.', 'It’s a gift. From me to me.', 'Es un regalo. De mí para mí.', 'È un regalo. Da me a me.', 'C’est un cadeau. De moi à moi.'),
      X('Bonito é. Preciso? Não. Vou levar? Vou.', 'Nice, yes. Do I need it? No. Am I taking it? Yes.', 'Bonito, sí. ¿Lo necesito? No. ¿Me lo llevo? Sí.', 'Bello, sì. Mi serve? No. Lo prendo? Sì.', 'Joli, oui. Utile ? Non. Je le prends ? Oui.'),
      X('Espera a liquidação, eu disse. Ninguém esperou.', 'Wait for the sale, I said. Nobody waited.', 'Esperen las rebajas, dije. Nadie esperó.', 'Aspettiamo i saldi, dicevo. Nessuno ha aspettato.', 'Attendons les soldes, je disais. Personne n’a attendu.'),
    ],
    grande: [   // em qualquer lugar da cidade grande (16)
      X('Cidade grande é assim: todo mundo com pressa.', 'Big city life: everyone’s in a hurry.', 'La ciudad grande es así: todos con prisa.', 'La grande città è così: tutti di fretta.', 'La grande ville, c’est ça : tout le monde est pressé.'),
      X('Levei uma hora para andar três quadras.', 'It took me an hour to go three blocks.', 'Tardé una hora en hacer tres cuadras.', 'Ci ho messo un’ora per tre isolati.', 'J’ai mis une heure pour trois rues.'),
      X('O trânsito hoje está de chorar.', 'Traffic today is a nightmare.', 'El tráfico hoy está para llorar.', 'Il traffico oggi fa piangere.', 'La circulation aujourd’hui, c’est à pleurer.'),
      X('Moro aqui faz dez anos e ainda me perco.', 'Ten years living here and I still get lost.', 'Llevo diez años aquí y todavía me pierdo.', 'Vivo qui da dieci anni e mi perdo ancora.', 'Dix ans que je vis ici et je me perds encore.'),
      X('O aluguel subiu de novo. Que novidade.', 'Rent went up again. What a surprise.', 'Subió el alquiler otra vez. Qué novedad.', 'L’affitto è salito di nuovo. Che novità.', 'Le loyer a encore augmenté. Quelle surprise.'),
      X('Aqui a gente encontra de tudo. Menos vaga.', 'You can find anything here. Except parking.', 'Aquí se encuentra de todo. Menos estacionamiento.', 'Qui si trova di tutto. Tranne il parcheggio.', 'Ici, on trouve de tout. Sauf une place de parking.'),
      X('De vez em quando sinto falta de cidade pequena.', 'Sometimes I miss living in a small town.', 'A veces extraño la ciudad pequeña.', 'Ogni tanto mi manca la cittadina.', 'Parfois, la petite ville me manque.'),
      X('Reunião às nove, às dez e às onze. Socorro.', 'Meetings at nine, ten and eleven. Help.', 'Reunión a las nueve, a las diez y a las once. Socorro.', 'Riunioni alle nove, alle dieci e alle undici. Aiuto.', 'Réunions à neuf, dix et onze heures. Au secours.'),
      X('Abriu um lugar novo toda semana e fechou outro.', 'Every week one place opens and another closes.', 'Cada semana abre un lugar y cierra otro.', 'Ogni settimana apre un posto e ne chiude un altro.', 'Chaque semaine, un endroit ouvre et un autre ferme.'),
      X('Meu fone é a minha paz.', 'My headphones are my peace.', 'Mis audífonos son mi paz.', 'Le mie cuffie sono la mia pace.', 'Mon casque, c’est ma paix.'),
      X('Já vi gente famosa por aqui. Juro.', 'I’ve seen famous people around here. I swear.', 'He visto gente famosa por aquí. Lo juro.', 'Ho visto gente famosa da queste parti. Giuro.', 'J’ai déjà vu des célébrités par ici. Je te jure.'),
      X('Dez mensagens do trabalho. Eu não vi nada.', 'Ten messages from work. I saw nothing.', 'Diez mensajes del trabajo. No vi nada.', 'Dieci messaggi dal lavoro. Io non ho visto niente.', 'Dix messages du boulot. Je n’ai rien vu.'),
      X('O elevador do meu prédio quebrou. Moro no doze.', 'My building’s elevator broke. I live on the twelfth.', 'Se rompió el ascensor de mi edificio. Vivo en el doce.', 'L’ascensore del mio palazzo è rotto. Abito al dodicesimo.', 'L’ascenseur de mon immeuble est en panne. J’habite au douzième.'),
      X('A cidade não dorme. Eu também não.', 'The city never sleeps. Neither do I.', 'La ciudad no duerme. Yo tampoco.', 'La città non dorme. Neanche io.', 'La ville ne dort pas. Moi non plus.'),
      X('Vou me mudar para o campo. Digo isso todo mês.', 'I’m moving to the countryside. I say it every month.', 'Me mudo al campo. Lo digo cada mes.', 'Mi trasferisco in campagna. Lo dico ogni mese.', 'Je pars vivre à la campagne. Je le dis tous les mois.'),
      X('Em dia de jogo não se anda nessa cidade.', 'On match days you can’t move in this city.', 'En día de partido no se puede andar por esta ciudad.', 'Nei giorni di partita in questa città non ci si muove.', 'Les jours de match, impossible de circuler ici.'),
    ],
    tatu: [   // estúdio de tatuagem (5)
      X('Dói muito? Pode falar a verdade.', 'Does it hurt a lot? Tell me the truth.', '¿Duele mucho? Dime la verdad.', 'Fa tanto male? Dimmi la verità.', 'Ça fait mal ? Dis-moi la vérité.'),
      X('Quero algo pequeno. Só nas costas inteiras.', 'I want something small. Just my whole back.', 'Quiero algo pequeño. Solo toda la espalda.', 'Voglio qualcosa di piccolo. Solo tutta la schiena.', 'Je veux un truc petit. Juste tout le dos.'),
      X('Nome de ex, nunca mais.', 'An ex’s name, never again.', 'Nombre de ex, nunca más.', 'Il nome di un ex, mai più.', 'Le prénom d’un ex, plus jamais.'),
      X('Minha avó vai ter um treco quando vir.', 'My grandma will freak out when she sees it.', 'A mi abuela le va a dar algo cuando lo vea.', 'A mia nonna verrà un colpo quando lo vedrà.', 'Ma grand-mère va faire une attaque en voyant ça.'),
      X('Vim marcar. Marcar o dia, calma.', 'I came to book. Just book it, easy.', 'Vine a pedir turno. Solo turno, calma.', 'Voglio prenotare. Solo prenotare, calma.', 'Je viens prendre rendez-vous. Juste rendez-vous, du calme.'),
    ],
    joia: [   // joalheria (4)
      X('Pode tirar do vidro? Só para eu sofrer de perto.', 'Can you take it out? I want to suffer up close.', '¿Lo saca del vidrio? Quiero sufrir de cerca.', 'Può toglierlo dalla vetrina? Voglio soffrire da vicino.', 'Vous pouvez le sortir ? Je veux souffrir de près.'),
      X('É ouro mesmo ou só brilha?', 'Is it real gold or just shiny?', '¿Es oro de verdad o solo brilla?', 'È oro vero o brilla e basta?', 'C’est du vrai or ou ça brille juste ?'),
      X('Vou pedir alguém em casamento. Não posso errar.', 'I’m going to propose. I can’t get it wrong.', 'Voy a pedir matrimonio. No puedo fallar.', 'Sto per fare una proposta di matrimonio. Non posso sbagliare.', 'Je vais faire ma demande. Pas le droit à l’erreur.'),
      X('O preço está sem a etiqueta. Mau sinal.', 'There’s no price tag. Bad sign.', 'No tiene etiqueta con el precio. Mala señal.', 'Manca il cartellino del prezzo. Brutto segno.', 'Il n’y a pas de prix. Mauvais signe.'),
    ],
    carro: [   // concessionária (5)
      X('Esse aí custa mais que a minha casa.', 'That one costs more than my house.', 'Ese cuesta más que mi casa.', 'Quella costa più di casa mia.', 'Celle-là coûte plus que ma maison.'),
      X('Só sentar no banco já é um passeio.', 'Just sitting in it is a ride.', 'Solo sentarse ya es un paseo.', 'Già sedersi dentro è un giro.', 'Rien que s’asseoir dedans, c’est une balade.'),
      X('Bebe muito? O carro, digo.', 'Does it drink a lot? The car, I mean.', '¿Gasta mucho? El coche, digo.', 'Beve tanto? La macchina, intendo.', 'Elle consomme beaucoup ? La voiture, hein.'),
      X('Em quantas vezes? Tem mais vezes?', 'How many installments? Any more than that?', '¿En cuántas cuotas? ¿Hay más?', 'In quante rate? E di più?', 'En combien de fois ? Pas plus ?'),
      X('Cheiro de carro novo devia vir em vidro.', 'New car smell should come in a bottle.', 'El olor a coche nuevo debería venir en frasco.', 'Il profumo di auto nuova dovrebbe stare in un flacone.', 'L’odeur de voiture neuve devrait se vendre en flacon.'),
    ],
    imob: [   // imobiliária (4)
      X('Aconchegante quer dizer pequeno, né?', 'Cozy means small, right?', 'Acogedor quiere decir pequeño, ¿no?', 'Accogliente vuol dire piccolo, no?', 'Cosy, ça veut dire petit, non ?'),
      X('Tem vista para quê? Para a parede do vizinho.', 'A view of what? The neighbor’s wall.', '¿Vista a qué? A la pared del vecino.', 'Vista su cosa? Sul muro del vicino.', 'Vue sur quoi ? Sur le mur du voisin.'),
      X('Três meses procurando apartamento. Três.', 'Three months looking for an apartment. Three.', 'Tres meses buscando departamento. Tres.', 'Tre mesi che cerco casa. Tre.', 'Trois mois que je cherche un appart. Trois.'),
      X('Aceita cachorro? Ele é educado. Mais que eu.', 'Are dogs allowed? Mine has manners. More than me.', '¿Aceptan perros? Es educado. Más que yo.', 'Accettano cani? Il mio è educato. Più di me.', 'Les chiens sont acceptés ? Le mien est poli. Plus que moi.'),
    ],
    cassino: [   // cassino (6)
      X('Vermelho. Eu falei vermelho. Por que eu joguei no preto?', 'Red. I said red. Why did I play black?', 'Rojo. Dije rojo. ¿Por qué jugué al negro?', 'Rosso. Avevo detto rosso. Perché ho puntato sul nero?', 'Rouge. J’avais dit rouge. Pourquoi j’ai joué noir ?'),
      X('A casa sempre ganha. Eu vim ajudar.', 'The house always wins. I came to help.', 'La casa siempre gana. Vine a ayudar.', 'Il banco vince sempre. Io do una mano.', 'La maison gagne toujours. Je suis là pour l’aider.'),
      X('Trouxe um limite e vou respeitar. Dessa vez vou.', 'I set a limit and I’ll stick to it. This time I will.', 'Traje un límite y lo voy a respetar. Esta vez sí.', 'Ho un limite e lo rispetto. Stavolta sì.', 'J’ai fixé une limite et je m’y tiens. Cette fois, oui.'),
      X('Essa máquina está quase. Está quase faz uma hora.', 'This machine is almost there. It has been for an hour.', 'Esta máquina está a punto. Lleva una hora a punto.', 'Questa macchina ci è quasi. Da un’ora.', 'Cette machine y est presque. Depuis une heure.'),
      X('Perdeu, parou. É a única regra que presta.', 'Lose once, stop. It’s the only rule that works.', 'Perdiste, paraste. Es la única regla que sirve.', 'Se perdi, smetti. È l’unica regola che funziona.', 'Tu perds, tu arrêtes. La seule règle qui vaille.'),
      X('Vim pelo show. As fichas são coincidência.', 'I came for the show. The chips are a coincidence.', 'Vine por el show. Las fichas son coincidencia.', 'Sono qui per lo spettacolo. Le fiches sono un caso.', 'Je suis là pour le spectacle. Les jetons, un hasard.'),
    ],
    boliche: [   // boliche (5)
      X('A canaleta e eu somos íntimos.', 'The gutter and I are close friends.', 'La canaleta y yo somos íntimos.', 'Io e la canaletta siamo grandi amici.', 'La gouttière et moi, on est très proches.'),
      X('Strike! Ah, não. Quase.', 'Strike! Oh, no. Almost.', '¡Strike! Ah, no. Casi.', 'Strike! Ah, no. Quasi.', 'Strike ! Ah, non. Presque.'),
      X('Esse sapato já foi de quantas pessoas?', 'How many people have worn these shoes?', '¿De cuántas personas fueron estos zapatos?', 'Quante persone hanno messo queste scarpe?', 'Ces chaussures ont servi à combien de personnes ?'),
      X('A bola está pesada ou eu estou sem almoço?', 'Is the ball heavy or did I skip lunch?', '¿La bola pesa o es que no almorcé?', 'È pesante la palla o ho saltato il pranzo?', 'La boule est lourde ou j’ai sauté le déjeuner ?'),
      X('Quem ganhar escolhe a pizza.', 'Winner picks the pizza.', 'El que gane elige la pizza.', 'Chi vince sceglie la pizza.', 'Le gagnant choisit la pizza.'),
    ],
    reclama: [   // o jogador passou por dentro dele: reclama (14)
      X('Ei! Olha por onde anda!', 'Hey! Watch where you’re going!', '¡Oye! ¡Mira por dónde vas!', 'Ehi! Guarda dove vai!', 'Hé ! Regarde où tu vas !'),
      X('A rua é larga, sabia?', 'There’s plenty of room, you know?', 'Hay espacio de sobra, ¿sabes?', 'C’è tanto spazio, sai?', 'Il y a de la place, tu sais ?'),
      X('Meu pé! Meu pé!', 'My foot! My foot!', '¡Mi pie! ¡Mi pie!', 'Il mio piede! Il mio piede!', 'Mon pied ! Mon pied !'),
      X('Que pressa é essa?', 'What’s the rush?', '¿Qué prisa es esa?', 'Che fretta c’è?', 'C’est quoi, cette hâte ?'),
      X('Opa! Eu não sou porta, não!', 'Whoa! I’m not a door!', '¡Epa! ¡Que no soy una puerta!', 'Ehi! Non sono mica una porta!', 'Oh ! Je ne suis pas une porte !'),
      X('Pedir licença é de graça.', 'Saying excuse me is free.', 'Pedir permiso es gratis.', 'Chiedere permesso è gratis.', 'Dire pardon, c’est gratuit.'),
      X('Isso foi cartão amarelo!', 'That’s a yellow card!', '¡Eso es tarjeta amarilla!', 'Questo è cartellino giallo!', 'Ça, c’est carton jaune !'),
      X('Ai! Foi no ombro bom.', 'Ow! That was my good shoulder.', '¡Ay! Era mi hombro bueno.', 'Ahi! Era la spalla buona.', 'Aïe ! C’était ma bonne épaule.'),
      X('Atravessou por dentro de mim, foi isso?', 'Did you just walk right through me?', '¿Me acabas de atravesar?', 'Mi sei appena passato attraverso?|Mi sei appena passata attraverso?', 'Tu viens de me passer à travers, là ?'),
      X('Quase derrubou tudo que eu tinha na mão!', 'You almost knocked everything out of my hands!', '¡Casi me tiras todo lo que llevaba!', 'Quasi mi facevi cadere tutto di mano!', 'Tu as failli tout me faire tomber des mains !'),
      X('Calma aí, que não é final de campeonato.', 'Easy, this isn’t the cup final.', 'Calma, que no es la final del campeonato.', 'Calma, non è la finale del campionato.', 'Doucement, ce n’est pas la finale.'),
      X('De novo? Você tem alguma coisa contra mim?', 'Again? Do you have something against me?', '¿Otra vez? ¿Tienes algo contra mí?', 'Ancora? Ce l’hai con me?', 'Encore ? Tu as quelque chose contre moi ?'),
      X('Hoje já é a terceira pessoa que me empurra.', 'You’re the third person to shove me today.', 'Hoy ya me empujaron tres personas.', 'Oggi mi hanno già spinto in tre.', 'C’est la troisième fois qu’on me bouscule aujourd’hui.'),
      X('Se fosse no campo, eu caía e pedia falta.', 'On the pitch I’d go down and ask for a foul.', 'En la cancha me tiraba y pedía falta.', 'In campo mi buttavo e chiedevo fallo.', 'Sur un terrain, je tombais et je réclamais la faute.'),
    ],
    desculpa: [   // o jogador passou por dentro dele: pede desculpa (12)
      X('Desculpa! Nem te vi aí.', 'Sorry! Didn’t see you there.', '¡Perdón! No te vi.', 'Scusa! Non ti avevo visto.|Scusa! Non ti avevo vista.', 'Pardon ! Je ne t’avais pas vu.|Pardon ! Je ne t’avais pas vue.'),
      X('Opa, foi mal. Culpa minha.', 'Oops, my bad.', 'Uy, perdón. Fue culpa mía.', 'Ops, scusa. Colpa mia.', 'Oups, pardon. C’est ma faute.'),
      X('Perdão, eu estava com a cabeça longe.', 'Sorry, my mind was somewhere else.', 'Perdón, tenía la cabeza en otro lado.', 'Scusa, avevo la testa altrove.', 'Pardon, j’avais la tête ailleurs.'),
      X('Machucou? Desculpa mesmo.', 'Did that hurt? I’m really sorry.', '¿Te hiciste daño? Perdón, de verdad.', 'Ti sei fatto male? Scusa davvero.|Ti sei fatta male? Scusa davvero.', 'Ça va, pas de mal ? Vraiment, pardon.'),
      X('Vai você. Não, vai você. Tá, eu vou.', 'You go. No, you go. Okay, I’ll go.', 'Pasa tú. No, pasa tú. Bueno, paso yo.', 'Vai tu. No, vai tu. Va bene, vado io.', 'Vas-y. Non, vas-y. Bon, j’y vais.'),
      X('Licença, desculpa, já saí da frente.', 'Excuse me, sorry, I’m out of your way.', 'Permiso, perdón, ya me quito.', 'Permesso, scusa, mi tolgo subito.', 'Pardon, excuse-moi, je me pousse.'),
      X('Foi sem querer, juro!', 'It was an accident, I swear!', '¡Fue sin querer, lo juro!', 'Non l’ho fatto apposta, giuro!', 'Je n’ai pas fait exprès, promis !'),
      X('Estava olhando o celular. Erro meu.', 'I was looking at my phone. My mistake.', 'Estaba mirando el celular. Error mío.', 'Guardavo il telefono. Errore mio.', 'Je regardais mon téléphone. Mon erreur.'),
      X('Nossa, que susto. Desculpa!', 'Wow, you scared me. Sorry!', 'Uy, qué susto. ¡Perdón!', 'Oddio, che spavento. Scusa!', 'Oh là, quelle frayeur. Pardon !'),
      X('Tranquilo, acontece. Eu também não vi.', 'No worries, it happens. I didn’t see you either.', 'Tranqui, pasa. Yo tampoco te vi.', 'Figurati, capita. Neanch’io guardavo.', 'Pas grave, ça arrive. Je ne regardais pas non plus.'),
      X('Dançamos, foi? Desculpa o pisão.', 'Were we dancing? Sorry I stepped on you.', '¿Estábamos bailando? Perdón por el pisotón.', 'Stavamo ballando? Scusa per il pestone.', 'On dansait, là ? Pardon pour ton pied.'),
      X('Eu devia andar com buzina. Desculpa.', 'I should carry a horn. Sorry.', 'Debería llevar bocina. Perdón.', 'Dovrei girare con il clacson. Scusa.', 'Je devrais avoir un klaxon. Pardon.'),
    ],
    vitoria: [   // o último jogo foi vitória (7)
      X('Que vitória foi aquela! Eu perdi a voz.', 'What a win! I lost my voice.', '¡Qué victoria! Me quedé sin voz.', 'Che vittoria! Ho perso la voce.', 'Quelle victoire ! Je n’ai plus de voix.'),
      X('Ganhamos! Eu digo ganhamos porque gritei muito.', 'We won! I say we because I yelled a lot.', '¡Ganamos! Digo ganamos porque grité mucho.', 'Abbiamo vinto! Dico abbiamo perché ho urlato tanto.', 'On a gagné ! Je dis on, parce que j’ai beaucoup crié.'),
      X('Vi o jogo com o meu pai. Ele até chorou.', 'I watched the match with my dad. He even cried.', 'Vi el partido con mi papá. Hasta lloró.', 'Ho visto la partita con mio padre. Ha pure pianto.', 'J’ai vu le match avec mon père. Il a même pleuré.'),
      X('Jogando assim, ninguém segura.', 'Playing like that, nobody can stop us.', 'Jugando así, no nos para nadie.', 'Giocando così, non ci ferma nessuno.', 'En jouant comme ça, personne ne nous arrête.'),
      X('Hoje eu vim trabalhar sorrindo por causa do jogo.', 'I went to work smiling because of the match.', 'Hoy trabajé sonriendo por el partido.', 'Oggi ho lavorato col sorriso per via della partita.', 'J’ai travaillé avec le sourire grâce au match.'),
      X('O meu vizinho torce para o outro. Que dia bonito.', 'My neighbor supports the other team. What a beautiful day.', 'Mi vecino es del otro equipo. Qué día tan bonito.', 'Il mio vicino tifa per gli altri. Che bella giornata.', 'Mon voisin est supporter des autres. Quelle belle journée.'),
      X('Guarda essa vitória, que o próximo é mais difícil.', 'Enjoy that win, the next one is harder.', 'Guarda esa victoria, que el próximo es más difícil.', 'Goditi questa vittoria, la prossima è più dura.', 'Savoure cette victoire, le prochain sera plus dur.'),
    ],
    derrota: [   // o último jogo foi derrota (7)
      X('Nem me fala do último jogo.', 'Don’t even mention the last match.', 'Ni me hables del último partido.', 'Non parlarmi dell’ultima partita.', 'Ne me parle pas du dernier match.'),
      X('Perder faz parte. Mas dói, viu?', 'Losing is part of it. But it hurts.', 'Perder es parte del juego. Pero duele.', 'Perdere fa parte del gioco. Ma fa male.', 'Perdre, ça fait partie du jeu. Mais ça fait mal.'),
      X('Eu desliguei a TV antes do fim.', 'I turned the TV off before the end.', 'Apagué la tele antes del final.', 'Ho spento la TV prima della fine.', 'J’ai éteint la télé avant la fin.'),
      X('Cabeça erguida. O próximo é nosso.', 'Heads up. The next one is ours.', 'Cabeza arriba. El próximo es nuestro.', 'Testa alta. La prossima è nostra.', 'La tête haute. Le prochain est pour nous.'),
      X('Aquele jogo me tirou até a fome.', 'That match even killed my appetite.', 'Ese partido me quitó hasta el hambre.', 'Quella partita mi ha tolto perfino la fame.', 'Ce match m’a même coupé l’appétit.'),
      X('Faltou capricho no último jogo. Só isso que eu digo.', 'The last match lacked care. That’s all I’ll say.', 'Faltó esmero en el último partido. Solo digo eso.', 'Nell’ultima partita è mancata la cura. Dico solo questo.', 'Le dernier match manquait d’application. Je n’en dis pas plus.'),
      X('Eu continuo torcendo. Fazer o quê?', 'I’m still a fan. What can you do?', 'Sigo alentando. ¿Qué le voy a hacer?', 'Continuo a tifare. Che ci vuoi fare?', 'Je reste supporter. Que veux-tu ?'),
    ],
    empate: [   // o último jogo foi empate (3)
      X('Empate tem gosto de quê? De nada.', 'What does a draw taste like? Nothing.', '¿A qué sabe un empate? A nada.', 'Che sapore ha un pareggio? Nessuno.', 'Un nul, ça a quel goût ? Aucun.'),
      X('Um ponto é um ponto. Eu repito isso até acreditar.', 'A point is a point. I repeat it until I believe it.', 'Un punto es un punto. Lo repito hasta creérmelo.', 'Un punto è un punto. Lo ripeto finché ci credo.', 'Un point, c’est un point. Je le répète pour y croire.'),
      X('Dava para ganhar aquele jogo, hein.', 'That match was there to be won.', 'Ese partido se podía ganar, ¿eh?', 'Quella partita si poteva vincere, eh.', 'Ce match était gagnable, hein.'),
    ],
    fama: [   // reconhece o jogador ({0} = o nome dele); só na carreira profissional (6)
      X('Espera, é {0}? Não vou olhar. Olhei.', 'Wait, is that {0}? I won’t look. I looked.', 'Espera, ¿es {0}? No voy a mirar. Miré.', 'Aspetta, è {0}? Non guardo. Ho guardato.', 'Attends, c’est {0} ? Je ne regarde pas. J’ai regardé.'),
      X('Ninguém vai acreditar que eu vi {0} aqui.', 'Nobody will believe I saw {0} here.', 'Nadie me va a creer que vi a {0} aquí.', 'Nessuno crederà che ho visto {0} qui.', 'Personne ne croira que j’ai vu {0} ici.'),
      X('Meu sobrinho tem o seu pôster no quarto.', 'My nephew has your poster in his room.', 'Mi sobrino tiene tu póster en su cuarto.', 'Mio nipote ha il tuo poster in camera.', 'Mon neveu a ton poster dans sa chambre.'),
      X('Na TV parece mais alto.|Na TV parece mais alta.', 'You look taller on TV.', 'En la tele te ves más alto.|En la tele te ves más alta.', 'In TV sembri più alto.|In TV sembri più alta.', 'À la télé, tu as l’air plus grand.|À la télé, tu as l’air plus grande.'),
      X('Boa sorte no próximo jogo!', 'Good luck in the next match!', '¡Suerte en el próximo partido!', 'In bocca al lupo per la prossima partita!', 'Bonne chance pour le prochain match !'),
      X('Não vou pedir foto. Só queria dizer que vi você.', 'I won’t ask for a photo. I just wanted to say hi.', 'No voy a pedir foto. Solo quería saludar.', 'Non chiedo la foto. Volevo solo salutare.', 'Je ne demande pas de photo. Je voulais juste dire bonjour.'),
    ],
    pensao: [   // (8.1.11) o filho e a pensão no jornal (8)
      X('Vi no jornal. Coitada da criança.', 'I saw it in the paper. Poor kid.', 'Lo vi en el diario. Pobre criatura.', 'L’ho letto sul giornale. Povero bambino.', 'Je l’ai lu dans le journal. Pauvre gosse.'),
      X('Fazer gol é fácil. Trocar fralda é que é.', 'Scoring is easy. Changing diapers, now that’s hard.', 'Hacer goles es fácil. Cambiar pañales, eso sí.', 'Segnare è facile. Cambiare i pannolini, quello sì.', 'Marquer, c’est facile. Changer des couches, c’est autre chose.'),
      X('Paga a pensão, craque!', 'Pay your child support, superstar!', '¡Paga la pensión, crack!', 'Paga gli assegni, campione!', 'Paie ta pension, champion !'),
      X('Meu pai também sumia no dia 10.', 'My dad disappeared on the 10th too.', 'Mi papá también desaparecía el día 10.', 'Anche mio padre spariva il giorno 10.', 'Mon père aussi disparaissait le 10 du mois.'),
      X('Ele joga bem. Só isso que eu vou dizer.', 'He plays well. That’s all I’ll say.', 'Juega bien. Es lo único que voy a decir.', 'Gioca bene. Dico solo questo.', 'Il joue bien. Je n’en dirai pas plus.'),
      X('Não olha agora. É ele. O da pensão.', 'Don’t look now. It’s him. The child support guy.', 'No mires ahora. Es él. El de la pensión.', 'Non guardare adesso. È lui. Quello degli assegni.', 'Ne regarde pas. C’est lui. Celui de la pension.'),
      X('Será que ele conhece o próprio filho?', 'I wonder if he’s even met his own child.', '¿Conocerá a su propio hijo?', 'Chissà se conosce suo figlio.', 'Je me demande s’il connaît son propre enfant.'),
      X('Tomara que ele se acerte. Pela criança.', 'I hope he sorts himself out. For the child.', 'Ojalá se arregle. Por la criatura.', 'Spero che si metta a posto. Per il bambino.', 'J’espère qu’il va se reprendre. Pour l’enfant.'),
    ],
    crime: [   // (8.1.15) a investigação, a blitz e a prisão por outros crimes, crimesMetro.js (8)
      X('Não olha agora. Tem um processo passando.', 'Don’t look now. There goes a lawsuit.', 'No mires ahora. Ahí va un expediente.', 'Non guardare adesso. Sta passando un processo.', 'Ne regarde pas maintenant. Il y a un procès qui passe.'),
      X('Eu li no jornal. Li duas vezes.', 'I read it in the paper. Twice.', 'Lo leí en el diario. Dos veces.', 'L’ho letto sul giornale. Due volte.', 'Je l’ai lu dans le journal. Deux fois.'),
      X('Com o salário que ganha, ainda foi inventar.', 'With that salary, and still had to get clever.', 'Con el sueldo que gana, y todavía se puso a inventar.', 'Con quello stipendio, e doveva pure inventarsene una.', 'Avec ce salaire, et il a fallu inventer autre chose.'),
      X('Pede autógrafo rápido. Antes da audiência.', 'Get the autograph quick. Before the hearing.', 'Pide el autógrafo rápido. Antes de la audiencia.', 'Chiedi l’autografo in fretta. Prima dell’udienza.', 'Demande vite l’autographe. Avant l’audience.'),
      X('Todo mundo merece defesa. A nossa zaga também merecia.', 'Everyone deserves a defense. So did our team.', 'Todos merecen defensa. Nuestro equipo también.', 'Tutti meritano una difesa. Anche la nostra squadra.', 'Tout le monde mérite une défense. Notre équipe aussi.'),
      X('Meu cunhado fez igual. Hoje vende seguro.', 'My brother-in-law did the same. He sells insurance now.', 'Mi cuñado hizo lo mismo. Hoy vende seguros.', 'Mio cognato ha fatto uguale. Ora vende assicurazioni.', 'Mon beau-frère a fait pareil. Il vend des assurances, maintenant.'),
      X('Se aparecer uma viatura, eu não vi nada.', 'If a police car shows up, I saw nothing.', 'Si aparece una patrulla, yo no vi nada.', 'Se arriva una volante, io non ho visto niente.', 'Si une voiture de police arrive, je n’ai rien vu.'),
      X('Dizem que confessou. Dizem que não. Eu digo que vai chover.', 'Some say there was a confession. Some say no. I say it’ll rain.', 'Dicen que confesó. Dicen que no. Yo digo que va a llover.', 'Dicono che ha confessato. Dicono di no. Io dico che piove.', 'On dit qu’il y a eu des aveux. On dit que non. Moi je dis qu’il va pleuvoir.'),
    ],
    cadeia: [   // (8.1.11) depois da prisão (9)
      X('Olha quem saiu.', 'Look who’s out.', 'Mira quién salió.', 'Guarda chi è uscito.', 'Regarde qui est sorti.'),
      X('Esse não estava preso?', 'Wasn’t he in jail?', '¿Ese no estaba preso?', 'Quello non era in carcere?', 'Il n’était pas en prison, lui ?'),
      X('Segura a bolsa. Brincadeira. Segura mesmo assim.', 'Hold your bag. Kidding. Hold it anyway.', 'Agarra la cartera. Broma. Agárrala igual.', 'Tieni la borsa. Scherzo. Tienila lo stesso.', 'Tiens ton sac. Je plaisante. Tiens-le quand même.'),
      X('Dois anos. A criança já deve estar falando.', 'Two years. The kid must be talking by now.', 'Dos años. La criatura ya debe hablar.', 'Due anni. Il bambino ormai parlerà.', 'Deux ans. Le petit doit déjà parler.'),
      X('Eu tinha a camisa dele. Virou pano de chão.', 'I had his shirt. It’s a mop now.', 'Tenía su camiseta. Ahora es un trapo.', 'Avevo la sua maglia. Adesso è uno straccio.', 'J’avais son maillot. Il sert de serpillière.'),
      X('Série B agora, né? A vida dá voltas.', 'Série B now, huh? Life turns.', 'Ahora en la Serie B, ¿no? La vida da vueltas.', 'Serie B adesso, eh? La vita gira.', 'En Série B maintenant, hein ? La vie tourne.'),
      X('Todo mundo erra. Uns erram mais caro.', 'Everyone makes mistakes. Some cost more.', 'Todos se equivocan. A algunos les sale más caro.', 'Tutti sbagliano. A qualcuno costa di più.', 'Tout le monde se trompe. Pour certains, ça coûte plus cher.'),
      X('Ainda sabe chutar ou enferrujou?', 'Can he still shoot or is he rusty?', '¿Todavía sabe patear o se oxidó?', 'Sa ancora calciare o si è arrugginito?', 'Il sait encore tirer ou il est rouillé ?'),
      X('Pelo menos ele cumpriu. Tem gente que nem isso.', 'At least he served his time. Some don’t even do that.', 'Al menos cumplió. Hay quien ni eso.', 'Almeno ha scontato la pena. C’è chi neanche quello.', 'Au moins, il a purgé sa peine. Certains, même pas.'),
    ],
  };
  const CHANCE = 0.2, ESPERA = 45, PERTO = 7.5, PERTO_IN = 11, FOLGA = 3.5, DO_PAIS = 0.35;             // a chance de cada um · segundos até ele poder ser sorteado de novo · metros (na rua e lá dentro) · pausa entre um balão e outro · quanto das frases é a própria do país
  // o lugar (o nome do interior) e as listas dele
  const LUGAR = { cafeteria: 'cafe', supermercado: 'mercado', hospital: 'hospital', bar: 'bar', pizzaria: 'comer', restaurante: 'comer', academia: 'academia', barbearia: 'cabelo', cinema: 'cinema', esportiva: 'loja',
    mtRest: 'comer', mtLoja: 'loja', mtEsporte: 'loja', mtPesca: 'grande', mtSalao: 'cabelo', mtTatu: 'tatu', mtJoia: 'joia', mtConc: 'carro', mtImob: 'imob', mtHosp: 'hospital', mtBar: 'bar', mtNoite: 'bar', mtAcademia: 'academia', mtBoliche: 'boliche', mtCassino: 'cassino' };
  const SO_SENTADO = { comer: 1 };                                      // frase de quem está à mesa
  const FORA = /^(parado|morador|valdemar|luciaRua|rua|joao|acadNPC|pescaNPC|ctv|vaga|equipe\w*)$/;   // funcionário, personagem com rotina e colega de time
  const PAINEIS = '#cvMapa, #cvCard, .iv, #mtCard, #pmP, #imP, #imCena, #rmP, #amMini, #rtP, #cenaPular';

  function criar(C) {
    try { Fases.carregar('mdoReacoes').then((R) => { if (R && R.SOLTAS) FRASES.mdo = R.SOLTAS; }, () => {}); } catch (e) { /* sem elas */ }   // (8.5.2) o que a rua fala do melhor do mundo
    // C = { api, S, balao (o segundo balão: mostrar, calar, falando), principal (quem fala no balão das conversas), naTela(A), lago(x, z), casas() }
    const S = C.S, L = { chance: CHANCE, t: 0, prox: 2, sacos: {}, ult: '', atual: null };
    const T_ = (k) => { const s = String(C.api.T(k)); if (s.indexOf('|') < 0) return s; const q = s.split('|'); return typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F' ? q[1] : q[0]; };   // "ele|ela": o jogador
    const metro = () => { const s = S(); return (s.metro && s.metro._M) || null; };
    const painel = () => { for (const el of document.querySelectorAll(PAINEIS)) if (el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden') return true; const d = document.getElementById('dialogo'); return !!(d && !d.hidden); };
    const livre = () => { const s = S(); return !!s && s.modo === 'livre' && !(metro() && metro().ocupado); };
    // quem o jogador levou, quem mora com ele e a visita: não são figurantes
    const eDele = (m, A) => { try { return !!(m && m.ator && m.ator() === A); } catch (e) { return false; } };
    const daGente = (A) => { const M = metro(); return A === S().jog || !!(M && (eDele(M.comp, A) || eDele(M.casaPar, A))); };
    const generico = (nome) => !nome || nome === T_('Cliente') || nome === T_('Torcedor');
    function figurante(A, donos) {
      if (!A || A.oculto || A.deitado || A.subst || A.rotina || A.rtId <= -2 || daGente(A)) return false;   // rtId <= -2: o garçom
      const mt = S().dentro && /^mt/.test(S().dentro.nome || '');
      if (!mt && FORA.test(A.tipo || '')) return false; if (mt && (A.tipo === 'ctv' || A.tipo === 'acadNPC')) return false;
      const d = donos.get(A); return d === undefined || generico(d);
    }
    // ---- o que ele está fazendo, onde está e o que aconteceu: cada lista com um peso
    const conversando = (A) => (S().conversas || []).some((q) => q.a === A || q.b === A);
    function acao(A) {
      const a = A.ativ && A.ativ.fase !== 'vai' && A.ativ.tipo, b = A.br && A.br.fase !== 'indo' && A.br.tipo, M = metro();
      if (a === 'pedra') return 'pedra'; if (a === 'foto') return 'foto';
      if (A.dest && A.dest.tipo === 'bola' && A.dest.fase === 'joga') return 'bola';
      if (b === 'danca' || A.tipo === 'pagode' || (M && M.bar && M.bar._L && (M.bar._L.bal || []).some((q) => q.A === A))) return 'danca';
      if (b === 'fumo') return 'fumando'; if (b === 'olha') return 'sinuca';
      if (!S().dentro) { if (A.correndo || A.esporte) return 'correndo'; if (conversando(A)) return 'papo'; if (A.sentado) return 'banco'; }
      return '';
    }
    function ultimo() {                                                    // o último jogo oficial (até 4 dias): 'vitoria', 'derrota', 'empate' ou ''
      const d = S().dados, pro = d.pro, h = pro && pro.clube && pro.hist && pro.hist.length ? pro.hist[pro.hist.length - 1] : (d.varzea && d.varzea.ult) || null;
      if (!h || h.nos == null || (h.dia != null && d.dia - h.dia > 4)) return ''; return h.nos > h.eles ? 'vitoria' : h.nos < h.eles ? 'derrota' : 'empate';
    }
    function listas(A) {
      const s = S(), nome = s.dentro ? s.dentro.nome || '' : '', mt = /^mt/.test(nome), h = s.dados.hora, r = [], por = (k, p) => { if (k && FRASES[k]) r.push([k, p]); };
      const ac = acao(A); por(ac, 6);
      if (s.dentro) {
        const k = LUGAR[nome]; if (!k) return []; if (!SO_SENTADO[k] || A.sentado) por(k, 5); if (nome === 'cafeteria' && A.sentado) por('comer', 2);
        if (mt) por('grande', 2);
      } else {
        if (s.clima && s.clima.molhado) return [['chuva', 1]];
        const lago = C.lago(A.x, A.z), casa = (C.casas() || []).some((q) => Math.hypot(q.x - A.x, q.z - A.z) < 8);
        if (lago) por('lago', 4); if (casa && !ac) por('casa', 4); por('rua', ac ? 1 : 3); if (h >= 20 || h < 5) por('noite', 2); if (h >= 5 && h < 9.5) por('manha', 2);
      }
      try { const P = metro() && metro().pen, e = P ? P.escandalo() : ''; por(e === 'cad' ? 'cadeia' : e ? 'pensao' : '', e === 'cad' ? 4 : 3); } catch (er) { /* sem a pensão */ }   // (8.1.11) o escândalo recente na boca do povo
      try { const Q = metro() && metro().cri; if (Q && Q.naBoca()) por('crime', 3.5); } catch (er) { /* sem os crimes */ }   // (8.1.15)
      try { if (mt && metro().mdoAtivo && metro().mdoAtivo()) por('mdo', 4); } catch (er) { /* nada */ }   // (8.5.2) o melhor do mundo passando
      por(ultimo(), 1.5); if (s.dados.pro && s.dados.pro.clube && s.dados.pro.presente) por('fama', 1);
      return r;
    }
    // uma frase da lista, sem repetir até a lista acabar
    function daBolsa(k, lista) { let q = L.sacos[k]; if (!q || !q.length) { q = L.sacos[k] = lista.slice(); for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } } return q.pop(); }
    const tirar = (k) => daBolsa(k, FRASES[k]);
    const sortearLista = (l) => { let n = Math.random() * l.reduce((a, q) => a + q[1], 0); for (const q of l) if ((n -= q[1]) <= 0) return q[0]; return l[0][0]; };
    function falar(A, k) {
      let txt = ''; const M = metro(), mt = /^mt/.test((S().dentro || {}).nome || ''), P = M && M.pais;
      const doPais = mt ? P && P.soltas && P.soltas() : P && P._dados && typeof Idioma !== 'undefined' && Idioma.atual === 'pt' ? P._dados.SOLTAS.BR : null;   // na cidadezinha: as do Brasil
      const FS = window.FutebolJS._festasMetro, daFesta = mt ? FS && FS.soltas && FS.soltas() : (S().rasga && Math.random() < 0.5 && S().rasga.soltas()) || (S().festasVila && S().festasVila.soltas()), hw = !mt && k !== 'reclama' && k !== 'desculpa' && S().halloween && Math.random() < 0.6 ? S().halloween.frase(A) : null;   // (8.11.0) nos dias de festa: as do feriado do país (festasMetro.js) ou as da cidadezinha (festasVila.js)
      if (hw) txt = hw;                                                  // (8.13.0) no dia do Halloween: a fantasia do jogador e a de quem fala (halloween.js)
      else if (daFesta && daFesta.length && k !== 'reclama' && k !== 'desculpa' && Math.random() < 0.34) txt = T_(daBolsa('festa|' + daFesta[0], daFesta));
      else if (doPais && doPais.length && k !== 'reclama' && k !== 'desculpa' && Math.random() < (mt ? DO_PAIS : DO_PAIS / 2)) txt = daBolsa('pais|' + (mt ? P.atual().pais : 'BR'), doPais);   // a frase própria do país, na língua do lugar
      else txt = T_(tirar(k)).split('{0}').join(typeof PERSONAGEM !== 'undefined' ? PERSONAGEM.apelido || PERSONAGEM.nome || '' : '');
      L.ult = txt; L.atual = { A, k, txt };
      const parado = !A.andando && !A.poseFn && !A.ativ && !A.br && !A.sentado && !conversando(A);
      C.balao.mostrar(A, '', txt, { gesto: parado, parar: () => !livre() || A.oculto || painel() });
      if (k === 'reclama' || k === 'desculpa') { const J = S().jog; if (!A.sentado) A.yawAlvo = Math.atan2(-(J.z - A.z), J.x - A.x); }
    }
    function tick(dt) {
      L.t += dt; if ((L.prox -= dt) > 0) return; L.prox = 0.25; const s = S(); if (!s || !s.jog || !s.npcs || !livre()) return;
      const J = s.jog, ocupada = C.balao.falando() || (C.principal() && !daGente(C.principal()));   // um figurante já está falando
      if (ocupada) { L.fim = L.t; for (const A of s.npcs) A._slB = A.esbarrao > 0.05; return; }   // (o esbarrão durante um balão não fica na fila)
      const donos = new Map(); for (const k in s.falantesExtra || {}) { const f = s.falantesExtra[k]; if (f && f.A) donos.set(f.A, f.nome || ''); }
      const pode = (A) => (!s.meus || s.meus.has(A.m)) && figurante(A, donos) && C.naTela(A); let melhor = null, bd = s.dentro ? PERTO_IN : PERTO;
      for (const A of s.npcs) {
        const d = Math.hypot(A.x - J.x, A.z - J.z), bate = A.esbarrao > 0.05, novo = bate && !A._slB; A._slB = bate;
        if (novo && d < 0.95 && pode(A)) {                               // passou por dentro dele: o sorteio do esbarrão é na hora
          if (Math.random() < L.chance && !painel()) { A._slT = L.t + ESPERA; falar(A, Math.random() < 0.55 ? 'reclama' : 'desculpa'); return; } continue;
        }
        if (d < bd && L.t - (L.fim == null ? -99 : L.fim) > FOLGA && !(A._slT > L.t) && pode(A)) { melhor = A; bd = d; }
      }
      if (!melhor) return; melhor._slT = L.t + ESPERA; L.prox = 0.9;      // um sorteio por vez: o mais perto que ainda não foi sorteado
      if (Math.random() >= L.chance || painel()) return; const l = listas(melhor); if (l.length) falar(melhor, sortearLista(l));
    }
    return { tick, _C: C, _L: L, _FRASES: FRASES, _fns: { listas, acao, figurante, falar, ultimo } };
  }

  window.FutebolJS.registrarFase({ id: 'falasSoltas', nome: 'As frases soltas dos figurantes', nucleoMinimo: '8.0.4', iniciar: async () => {}, criar });
})();
