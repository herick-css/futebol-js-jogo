/* =====================================================================
   FUTEBOL JS · toninho.js · (7.6.21) O TONINHO, O BARBEIRO (arquivo SEPARADO, como cadu.js / rosa.js)
   ---------------------------------------------------------------------
   (8.2.3) as cenas de 30, 60 e 100 refeitas com o diretor (direcao.js): o vidro quebrado, a página da dívida rasgada, o corte no banco da praça.
     Quem entra na barbearia é visto do fundo, com a porta no meio do quadro (CAM_PORTA).
   (8.0.18) exporta ap (apToninho): na pelada do complexo da cidade grande (lazerMetro.js) ele joga com o rosto dele.
   O Toninho é o dono da Barbearia do Toninho: punk, brincalhão, chama todo mundo de "chefe". Tem um PASSADO: anos atrás fazia
   "corres" para o Bigode (agiota e receptador da região) e, quando largou, ficou uma dívida. Hoje ele só quer cortar cabelo — mas o
   Dentinho e o Careca, os cobradores, ainda aparecem. Conforme os corações sobem, ele vai saindo dessa (as três cenas).
   Ele NÃO é relacionável (sem encontro nem namoro): ele tem NAMORADA, a ISA, que mora na capital e vem de ônibus todo domingo.
   A ROTINA (uma agenda por dia; as caminhadas levam o tempo de verdade):
     · SEGUNDA (a barbearia fecha): casa (o manequim de treino) · banco da praça 16h–17h30 (videochamada com a Isa) · casa.
     · TERÇA, QUINTA e SEXTA: barbearia 8h45–12h · almoço no banquinho vermelho da calçada (12h–13h) · barbearia 13h–19h · casa.
     · QUARTA: barbearia 8h45–13h · casa (de tarde treina cortes no manequim).      · SÁBADO: barbearia 7h45–16h · casa.
     · DOMINGO (fechada): busca a Isa no ponto (o ônibus da linha desce 9h30) · piquenique na beira norte do lago · a feira da praça ·
       o banco da praça · o ponto de novo (ela sobe 19h15; a Júlia sobe no das 18h30) · casa.
     A barbearia só fica aberta com ele lá dentro (o barbearia.js pergunta barbeariaAberta() e rotuloFechada()).
   CORAÇÕES (Amizade 'toninho'): conversar (+2, duas por dia, na rua, em casa ou na barbearia), cortar o cabelo, as escolhas das cenas.
     Os AVISOS (só texto, na próxima conversa): 15 desconto de 10% · 40 os 15 CORTES PREMIUM · 50 desconto de 20% ·
       75 as 15 BARBAS E BIGODES PREMIUM · 85 desconto de 30% (os nomes ficam no cosmeticos.js; preços e abas no barbearia.js).
     As CENAS (7.6.21: SEM DIA NEM HORA MARCADA, nada cai em cima de jogo; uma por dia no máximo):
       30 A COBRANÇA: ao ENTRAR NA BARBEARIA aberta com 30 corações. O Dentinho e o Careca entram; ele manda o jogador ir embora.
       60 O ÚLTIMO SERVIÇO: ao entrar na barbearia aberta com 60 (depois da 30). Ele fecha a porta; o Dentinho quer que ele leve uma
           "encomenda" no ônibus da Isa, no domingo, para zerar a dívida.
       100 LIVRE: qualquer domingo à tarde, no banco da praça com a Isa (com 100, depois da 60; ele avisa numa conversa). O Bigode
           sumiu da cidade; o Dentinho vem sozinho, rasga a página da dívida e pede um corte para recomeçar. Depois disso o Dentinho
           trabalha na barbearia (varrendo, perto da segunda cadeira).
     Entre a cena 30 e a 100, na sexta de tarde, o Dentinho fica parado na calçada da frente olhando a barbearia.
   A CASA DELE (a [440, 600], do lado da avó da Júlia): dá para entrar com 50 corações, se ele estiver em casa e acordado. Lá dentro: o
     manequim de treino (ele corta e os fios caem), a guitarra, o sofá, a cozinha (com o pote das economias), a foto com a Isa e o pôster.
   A ISA: a primeira conversa com os dois juntos é a APRESENTAÇÃO (ela conversa um pouco); depois, poucas falas dela (seis), e
     o Toninho continua com as reativas.
   O cidade.js chama: criar(api) · tick(dt) · alvos(v) · alvosDentro(v) · entrou(nome, R) · saiu(nome) · construirCasa(apiInt) ·
     viagensLinha() · limpar(). O barbearia.js pergunta: barbeariaAberta() · rotuloFechada() · desconto() · liberado('cortes'|'barbas') ·
     falaNaBarbearia() · papo() · livre() · apDentinho() · cenaNaBarbearia() · reservarCenaBarbearia().
   Salva em historia.cidade (dados): toninho = { oi, isaOi, isaPapo, avisos: {}, cena30, cena60, pagou, cena100, cenaDia, dica100,
     livreDia, reage: {} }.
   - (8.4.22) o que o Toninho diz do namoro com a Violeta, o Índigo e o Breno.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const pk = (l) => l[Math.floor(Math.random() * l.length)];
  const acha = (lista, n) => Math.max(0, (lista || []).findIndex((x) => x.nome === n));
  const corC = (i, def) => (typeof CORES_CABELO !== 'undefined' && CORES_CABELO[i]) ? CORES_CABELO[i].cor : def;
  const pele = (i, def) => (typeof PELES_FITZ !== 'undefined' && PELES_FITZ[i]) ? PELES_FITZ[i].cor : def;
  const EC = () => (typeof ESTILOS_CABELO !== 'undefined' ? ESTILOS_CABELO : []), EB = () => (typeof ESTILOS_BARBA !== 'undefined' ? ESTILOS_BARBA : []), RO = () => (typeof ROSTOS !== 'undefined' ? ROSTOS : []);

  // ------------------------------------------------------------------ as aparências
  // o Toninho (a mesma do barbearia.js): degradê com risco, cavanhaque com bigode, sorridente
  function apToninho() { return { pele: pele(3, '#946042'), cabelo: corC(0, '#15100D'), estilo: acha(EC(), 'Degradê com risco'), rosto: acha(RO(), 'Sorridente'), labio: 3, barba: acha(EB(), 'Cavanhaque com bigode'), corBarba: corC(0, '#15100D') }; }
  // a Isa: loira dourada, cabelo longo liso, batom (a "patricinha")
  function apIsa() { return { pele: pele(1, '#e8c3a0'), cabelo: corC(14, '#D6AE5C'), estilo: acha(EC(), 'Ondulado solto'), rosto: acha(RO(), 'Batom vermelho'), labio: 1, barba: 0 }; }
  // os cobradores: o Dentinho (magrelo, boné e moletom) e o Careca (grandão, jaqueta)
  function apDentinho() { return { pele: pele(2, '#c99a6e'), cabelo: corC(1, '#3B2416'), estilo: acha(EC(), 'Raspado'), rosto: acha(RO(), 'Marrento'), labio: 2, barba: acha(EB(), 'Por fazer'), corBarba: corC(1, '#3B2416') }; }
  function apCareca() { return { pele: pele(4, '#7a4a2a'), cabelo: corC(0, '#15100D'), estilo: acha(EC(), 'Careca'), rosto: acha(RO(), 'Bravo'), labio: 4, barba: acha(EB(), 'Cheia'), corBarba: corC(0, '#15100D') }; }
  // as roupas: [modelo (fase2), cores]
  const ROUPAS = {
    trabalho: [1, ['#f2f2ee', '#1c1c1f', '#2a3f66', '#1c1c1f']],          // a camiseta branca e a calça preta (com o avental preto da barbearia)
    casual: [11, ['#1c1c1f', '#2a3f66', '#c8352b', '#c8352b']],             // a camiseta preta de banda e o jeans
    domingo: [6, ['#a82a2a', '#1c1c1f', '#f2f2ee', '#f2f2ee']],             // a camisa social vinho (domingo com a Isa)
    isa: [3, ['#f4a6c8', '#f2f2ee', '#e86a9a', '#e86a9a']],                  // a Isa: camiseta rosa e saia branca
    dentinho: [2, ['#7a7e86', '#1c1c1f', '#f2f2ee', '#f2f2ee']],
    careca: [5, ['#1c1c1f', '#2a2a30', '#c9a24a', '#c9a24a']],
  };
  const VEL_T = 1.65;

  // ------------------------------------------------------------------ os marcos dos corações
  //   avisos (só texto, na próxima conversa) e o que liberam na barbearia
  const MARCOS = [
    { k: 'd10', v: 15, desconto: 0.10 }, { k: 'cortes', v: 40 }, { k: 'd20', v: 50, desconto: 0.20 },
    { k: 'barbas', v: 75 }, { k: 'd30', v: 85, desconto: 0.30 },
  ];
  const LIMIAR_CASA = 50;

  const TX = {
    nome: X('Toninho', 'Toninho', 'Toninho', 'Toninho', 'Toninho'),
    isa: X('Isa', 'Isa', 'Isa', 'Isa', 'Isa'),
    dentinho: X('Dentinho', 'Dentinho', 'Dentinho', 'Dentinho', 'Dentinho'),
    careca: X('Careca', 'Baldie', 'Pelado', 'Pelato', 'Le Chauve'),
    falar: X('Falar com o Toninho', 'Talk to Toninho', 'Hablar con Toninho', 'Parla con Toninho', 'Parler à Toninho'),
    falarIsa: X('Falar com a Isa', 'Talk to Isa', 'Hablar con Isa', 'Parla con Isa', 'Parler à Isa'),
    falarDentinho: X('Falar com o Dentinho', 'Talk to Dentinho', 'Hablar con Dentinho', 'Parla con Dentinho', 'Parler à Dentinho'),
    conversar: X('Conversar', 'Chat', 'Conversar', 'Chiacchierare', 'Discuter'),
    tchau: X('Tchau', 'Bye', 'Chao', 'Ciao', 'Salut'),
    oQue: X('Fala, {0}! Manda.', 'Hey, {0}! Go ahead.', '¡Habla, {0}! Dime.', 'Dimmi, {0}! Vai.', 'Vas-y, {0} ! Je t’écoute.'),
    encontrar: X('Encontrar o Toninho', 'Meet Toninho', 'Encontrarte con Toninho', 'Incontrare Toninho', 'Retrouver Toninho'),
    bater: X('Bater na porta', 'Knock on the door', 'Tocar la puerta', 'Bussare alla porta', 'Frapper à la porte'),
    entrarCasa: X('Entrar na casa do Toninho', 'Go into Toninho’s house', 'Entrar en la casa de Toninho', 'Entrare in casa di Toninho', 'Entrer chez Toninho'),
    casaNome: X('Casa do Toninho', 'Toninho’s house', 'Casa de Toninho', 'Casa di Toninho', 'Maison de Toninho'),
    fechadaDia: X('Barbearia fechada hoje. Abre {0}, às {1}.', 'Barbershop closed today. Opens {0} at {1}.', 'Barbería cerrada hoy. Abre {0} a las {1}.', 'Barbiere chiuso oggi. Apre {0} alle {1}.', 'Salon fermé aujourd’hui. Ouvre {0} à {1}.'),
    fechadaAgora: X('Barbearia fechada. Abre às {0}.', 'Barbershop closed. Opens at {0}.', 'Barbería cerrada. Abre a las {0}.', 'Barbiere chiuso. Apre alle {0}.', 'Salon fermé. Ouvre à {0}.'),
    almoco: X('Fechado para o almoço. Volta às 13h.', 'Closed for lunch. Back at 1 PM.', 'Cerrado por almuerzo. Vuelve a las 13h.', 'Chiuso per pranzo. Riapre alle 13.', 'Fermé pour le déjeuner. Retour à 13 h.'),
    chegando: X('O Toninho já está chegando para abrir.', 'Toninho is on his way to open up.', 'Toninho ya viene a abrir.', 'Toninho sta arrivando ad aprire.', 'Toninho arrive pour ouvrir.'),
    amanha: X('amanhã', 'tomorrow', 'mañana', 'domani', 'demain'),
    hoje: X('hoje', 'today', 'hoy', 'oggi', 'aujourd’hui'),
  };
  const DIAS = [X('segunda', 'Monday', 'el lunes', 'lunedì', 'lundi'), X('terça', 'Tuesday', 'el martes', 'martedì', 'mardi'), X('quarta', 'Wednesday', 'el miércoles', 'mercoledì', 'mercredi'),
    X('quinta', 'Thursday', 'el jueves', 'giovedì', 'jeudi'), X('sexta', 'Friday', 'el viernes', 'venerdì', 'vendredi'), X('sábado', 'Saturday', 'el sábado', 'sabato', 'samedi'), X('domingo', 'Sunday', 'el domingo', 'domenica', 'dimanche')];
  const fmtH = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return mm ? hh + 'h' + String(mm).padStart(2, '0') : hh + 'h'; };

  // ------------------------------------------------------------------ AS FALAS
  // a primeira vez na rua (quem ainda não foi na barbearia)
  const PRIMEIRA = [
    X('Opa! Prazer, chefe. Eu sou o Toninho, da barbearia ali da avenida. Aparece lá que eu te deixo na régua.', 'Hey! Nice to meet you, boss. I’m Toninho, from the barbershop on the avenue. Drop by and I’ll get you looking sharp.', '¡Epa! Un gusto, jefe. Soy Toninho, el de la barbería de la avenida. Pásate y te dejo impecable.', 'Ehi! Piacere, capo. Sono Toninho, del barbiere sul viale. Passa e ti sistemo a puntino.', 'Salut ! Enchanté, chef. Moi, c’est Toninho, le barbier de l’avenue. Passe me voir, je te fais une coupe nickel.'),
  ];
  // o "oi" de cada lugar
  const OI = {
    anda: [X('Fala, chefe! Tô de passagem. E esse cabelo, hein? Quando quiser um trato, é só chegar.', 'Hey, boss! Just passing through. And that hair, huh? Whenever you want a trim, just drop in.', '¡Hola, jefe! Voy de paso. ¿Y ese pelo, eh? Cuando quieras un retoque, pásate.', 'Ehi, capo! Sono di passaggio. E quei capelli, eh? Quando vuoi una sistemata, basta passare.', 'Salut, chef ! Je ne fais que passer. Et ces cheveux, hein ? Quand tu veux une coupe, tu n’as qu’à venir.'),
      X('Opa! A navalha até descansa, o barbeiro é que não para.', 'Hey! The razor may rest, but the barber never stops.', '¡Epa! La navaja descansa, pero el barbero no para.', 'Ehi! Il rasoio riposa pure, è il barbiere che non si ferma.', 'Salut ! Le rasoir se repose, mais le barbier, lui, ne s’arrête jamais.')],
    almoco: [X('Hora do rango, chefe. Sanduíche de mortadela, o almoço dos campeões.', 'Lunchtime, boss. Bologna sandwich, the lunch of champions.', 'Hora de comer, jefe. Sándwich de mortadela, el almuerzo de los campeones.', 'Ora di pranzo, capo. Panino con la mortadella, il pranzo dei campioni.', 'C’est l’heure de manger, chef. Sandwich mortadelle, le déjeuner des champions.'),
      X('Almoço rapidinho, que às 13h a cadeira já tem fila.', 'Quick lunch, there’s a line for the chair at 1 PM.', 'Almuerzo rapidito, que a las 13h ya hay fila para la silla.', 'Pranzo veloce, che alle 13 c’è già la fila per la poltrona.', 'Déjeuner rapide, à 13 h il y a déjà la queue pour le fauteuil.')],
    video: [X('Tô falando com a Isa, chefe! Ela tá mandando oi. ...E perguntando se você é aquele cliente estiloso. Eu disse que sim.|Tô falando com a Isa, chefe! Ela tá mandando oi. ...E perguntando se você é aquela cliente estilosa. Eu disse que sim.', 'I’m on a call with Isa, boss! She says hi. ...And she’s asking if you’re that stylish client. I said yes.', '¡Estoy hablando con Isa, jefe! Te manda saludos. ...Y pregunta si eres ese cliente con estilo. Le dije que sí.|¡Estoy hablando con Isa, jefe! Te manda saludos. ...Y pregunta si eres esa clienta con estilo. Le dije que sí.', 'Sto parlando con Isa, capo! Ti saluta. ...E chiede se sei quel cliente con stile. Le ho detto di sì.|Sto parlando con Isa, capo! Ti saluta. ...E chiede se sei quella cliente con stile. Le ho detto di sì.', 'Je suis en appel avec Isa, chef ! Elle te dit bonjour. ...Et elle demande si tu es ce client stylé. J’ai dit oui.|Je suis en appel avec Isa, chef ! Elle te dit bonjour. ...Et elle demande si tu es cette cliente stylée. J’ai dit oui.')],
    pontoT: [X('Esperando a Isa, chefe. O ônibus da capital sempre atrasa, mas ela vale a espera.', 'Waiting for Isa, boss. The bus from the capital is always late, but she’s worth the wait.', 'Esperando a Isa, jefe. El colectivo de la capital siempre se atrasa, pero ella vale la espera.', 'Aspetto Isa, capo. L’autobus dalla capitale è sempre in ritardo, ma lei vale l’attesa.', 'J’attends Isa, chef. Le bus de la capitale est toujours en retard, mais elle vaut l’attente.')],
    pontoVolta: [X('A pior parte do domingo, chefe: o ônibus de volta.', 'The worst part of Sunday, boss: the bus back.', 'La peor parte del domingo, jefe: el colectivo de vuelta.', 'La parte peggiore della domenica, capo: l’autobus del ritorno.', 'Le pire moment du dimanche, chef : le bus du retour.')],
    portaB: [X('Fechando a casa, chefe. Hoje rendeu!', 'Closing up, boss. Good day today!', 'Cerrando el local, jefe. ¡Hoy rindió!', 'Chiudo bottega, capo. Oggi è andata bene!', 'Je ferme la boutique, chef. Belle journée !')],
    domingo: [X('Domingo é sagrado, chefe. É o dia da Isa.', 'Sunday is sacred, boss. It’s Isa’s day.', 'El domingo es sagrado, jefe. Es el día de Isa.', 'La domenica è sacra, capo. È il giorno di Isa.', 'Le dimanche, c’est sacré, chef. C’est le jour d’Isa.'),
      X('Ela sempre me arrasta pra feira. Eu carrego as sacolas, ela escolhe as flores. Divisão justa.', 'She always drags me to the market. I carry the bags, she picks the flowers. Fair deal.', 'Siempre me arrastra a la feria. Yo cargo las bolsas, ella elige las flores. Reparto justo.', 'Mi trascina sempre al mercato. Io porto le borse, lei sceglie i fiori. Divisione giusta.', 'Elle me traîne toujours au marché. Je porte les sacs, elle choisit les fleurs. Partage équitable.')],
  };
  // o humor do momento (a dívida): às vezes ele solta uma dessas no lugar do "oi"
  const OI_FASE = {
    devendo: [X('Tô bem, chefe. Só... de olho na rua, sabe? Coisa minha.', 'I’m fine, boss. Just... keeping an eye on the street, you know? My own business.', 'Estoy bien, jefe. Solo... atento a la calle, ¿sabes? Cosas mías.', 'Sto bene, capo. Solo... tengo d’occhio la strada, sai? Roba mia.', 'Ça va, chef. Je surveille juste la rue, tu vois ? Mes affaires.'),
      X('Se você vir um magrelo de boné rondando a barbearia, me avisa?', 'If you see a skinny guy in a cap hanging around the barbershop, will you tell me?', 'Si ves a un flaco de gorra rondando la barbería, ¿me avisas?', 'Se vedi uno magrolino col cappellino che gira attorno al negozio, mi avvisi?', 'Si tu vois un maigrichon en casquette traîner près du salon, tu me préviens ?')],
    quase: [X('Tô juntando cada centavo. Falta pouco pra eu ficar em paz.', 'I’m saving every penny. I’m close to being at peace.', 'Estoy juntando cada centavo. Falta poco para estar en paz.', 'Metto da parte ogni centesimo. Manca poco per stare in pace.', 'J’économise chaque centime. Il me manque peu pour être tranquille.'),
      X('Dormi mal de novo. Mas a navalha tá firme, pode confiar.', 'Slept badly again. But the razor’s steady, you can trust me.', 'Dormí mal otra vez. Pero la navaja está firme, confía.', 'Ho dormito male di nuovo. Ma il rasoio è fermo, fidati.', 'Encore mal dormi. Mais le rasoir est sûr, fais-moi confiance.')],
    livre: [X('Chefe, sabe o que é dormir sem medo? Agora eu sei.', 'Boss, you know what it’s like to sleep without fear? Now I do.', 'Jefe, ¿sabes lo que es dormir sin miedo? Ahora yo sí.', 'Capo, sai cosa vuol dire dormire senza paura? Adesso lo so.', 'Chef, tu sais ce que c’est, dormir sans peur ? Maintenant, moi oui.'),
      X('O Dentinho tá aprendendo a varrer direito. Já é um começo, haha.', 'Dentinho is learning to sweep properly. It’s a start, haha.', 'Dentinho está aprendiendo a barrer bien. Ya es un comienzo, jaja.', 'Dentinho sta imparando a spazzare come si deve. È un inizio, haha.', 'Dentinho apprend à balayer correctement. C’est un début, haha.')],
  };
  const P = (p, ops, c) => ({ p, ops, c });
  // os papos ("Conversar"): os de sempre (a Isa aparece em dois) e um de cada fase da dívida
  const PAPOS = {
    sempre: [
      P(X('Já te falei da Isa? Minha namorada. Ela mora na capital, faz faculdade de moda. A gente se vê todo domingo.', 'Have I told you about Isa? My girlfriend. She lives in the capital, studies fashion. We see each other every Sunday.', '¿Ya te hablé de Isa? Mi novia. Vive en la capital, estudia moda. Nos vemos todos los domingos.', 'Ti ho già parlato di Isa? La mia ragazza. Vive nella capitale, studia moda. Ci vediamo ogni domenica.', 'Je t’ai déjà parlé d’Isa ? Ma copine. Elle vit dans la capitale, elle fait des études de mode. On se voit tous les dimanches.'),
        [[X('Que legal! Como vocês se conheceram?', 'That’s great! How did you meet?', '¡Qué lindo! ¿Cómo se conocieron?', 'Che bello! Come vi siete conosciuti?', 'Trop bien ! Vous vous êtes rencontrés comment ?'), X('Ela entrou na barbearia por engano, procurando uma loja de esmalte. Saiu com a franja aparada e o meu telefone.', 'She walked into the barbershop by mistake, looking for a nail polish shop. She left with her bangs trimmed and my number.', 'Entró a la barbería por error, buscando una tienda de esmaltes. Salió con el flequillo recortado y mi teléfono.', 'È entrata nel negozio per sbaglio, cercando un negozio di smalti. È uscita con la frangia sistemata e il mio numero.', 'Elle est entrée au salon par erreur, en cherchant une boutique de vernis. Elle est repartie avec la frange coupée et mon numéro.')],
         [X('Namoro à distância deve ser difícil.', 'A long-distance relationship must be hard.', 'Un noviazgo a distancia debe ser difícil.', 'Una relazione a distanza dev’essere dura.', 'Une relation à distance, ça doit être dur.'), X('É. Mas o domingo compensa a semana inteira. E tem videochamada toda segunda.', 'It is. But Sunday makes up for the whole week. And there’s a video call every Monday.', 'Sí. Pero el domingo compensa toda la semana. Y hay videollamada todos los lunes.', 'Sì. Ma la domenica ripaga tutta la settimana. E c’è la videochiamata ogni lunedì.', 'Oui. Mais le dimanche rattrape toute la semaine. Et il y a l’appel vidéo tous les lundis.')]],
        [X('Ela sabe que você é barbeiro de cidade pequena?', 'Does she know you’re a small-town barber?', '¿Ella sabe que eres barbero de pueblo?', 'Lei sa che sei un barbiere di paese?', 'Elle sait que tu es barbier dans une petite ville ?'), X('...Sabe. E gosta. Diferente de umas pessoas aí.', '...She knows. And she likes it. Unlike some people.', '...Lo sabe. Y le gusta. No como otros.', '...Lo sa. E le piace. A differenza di qualcuno.', '...Elle le sait. Et elle aime ça. Pas comme certains.')]),
      P(X('Conhece o som que toca na barbearia? Fui eu que gravei, chefe. Eu tinha uma banda: Navalha Cega. Três shows e um vizinho bravo.', 'You know the music that plays in the barbershop? I recorded it, boss. I had a band: Blunt Razor. Three gigs and one angry neighbor.', '¿Conoces la música que suena en la barbería? La grabé yo, jefe. Tenía una banda: Navaja Ciega. Tres shows y un vecino enojado.', 'Conosci la musica che suona in negozio? L’ho registrata io, capo. Avevo una band: Rasoio Cieco. Tre concerti e un vicino arrabbiato.', 'Tu connais la musique qui passe au salon ? C’est moi qui l’ai enregistrée, chef. J’avais un groupe : Rasoir Émoussé. Trois concerts et un voisin furieux.'),
        [[X('Toca uma pra mim um dia!', 'Play one for me someday!', '¡Tócame una algún día!', 'Suonamene una, un giorno!', 'Joue-m’en une, un jour !'), X('Fechado! Mas você bate palma no final, mesmo se eu errar.', 'Deal! But you clap at the end, even if I mess up.', '¡Trato hecho! Pero aplaudes al final, aunque me equivoque.', 'Affare fatto! Ma alla fine applaudi, anche se sbaglio.', 'Marché conclu ! Mais tu applaudis à la fin, même si je me trompe.')],
         [X('Por que a banda acabou?', 'Why did the band break up?', '¿Por qué terminó la banda?', 'Perché la band si è sciolta?', 'Pourquoi le groupe s’est séparé ?'), X('O baterista virou pastor e o baixista sumiu no mundo. Sobrei eu e a guitarra.', 'The drummer became a preacher and the bassist vanished. It’s just me and the guitar now.', 'El baterista se hizo pastor y el bajista desapareció. Quedamos yo y la guitarra.', 'Il batterista è diventato pastore e il bassista è sparito. Siamo rimasti io e la chitarra.', 'Le batteur est devenu pasteur et le bassiste a disparu. Il ne reste que moi et la guitare.')]],
        [X('Ainda bem que acabou.', 'Good thing it ended.', 'Menos mal que terminó.', 'Meno male che è finita.', 'Heureusement que c’est fini.'), X('Hm. Cada um com seu gosto, chefe.', 'Hm. To each their own, boss.', 'Mm. Cada uno con su gusto, jefe.', 'Mh. De gustibus, capo.', 'Hm. Chacun ses goûts, chef.')]),
      P(X('Sabe por que barbeiro conversa tanto? Porque a navalha precisa de mão calma. E papo acalma.', 'You know why barbers talk so much? Because the razor needs a calm hand. And chatting keeps you calm.', '¿Sabes por qué los barberos hablan tanto? Porque la navaja necesita una mano tranquila. Y la charla calma.', 'Sai perché i barbieri parlano tanto? Perché il rasoio vuole una mano calma. E chiacchierare calma.', 'Tu sais pourquoi les barbiers parlent autant ? Parce que le rasoir a besoin d’une main calme. Et papoter, ça calme.'),
        [[X('Quem te ensinou a cortar?', 'Who taught you to cut hair?', '¿Quién te enseñó a cortar?', 'Chi ti ha insegnato a tagliare?', 'Qui t’a appris à couper ?'), X('Meu avô. Barbeiro de feira, cadeira de madeira. Ele dizia: "cabelo cresce, respeito não".', 'My grandpa. A market barber, with a wooden chair. He used to say: “hair grows back, respect doesn’t.”', 'Mi abuelo. Barbero de feria, con silla de madera. Decía: "el pelo crece, el respeto no".', 'Mio nonno. Barbiere di mercato, con la sedia di legno. Diceva: "i capelli ricrescono, il rispetto no".', 'Mon grand-père. Barbier de marché, avec une chaise en bois. Il disait : « les cheveux repoussent, le respect non ».')],
         [X('Faz sentido.', 'Makes sense.', 'Tiene sentido.', 'Ha senso.', 'Ça se tient.'), X('Faz, né? Inventei agora, mas faz.', 'It does, right? I just made it up, but it does.', 'Tiene, ¿no? Lo inventé ahora, pero tiene.', 'Vero? L’ho inventato adesso, ma ha senso.', 'Hein ? Je viens de l’inventer, mais ça se tient.')]],
        [X('Ou porque ninguém aguenta o silêncio com você.', 'Or because nobody can stand the silence with you.', 'O porque nadie aguanta el silencio contigo.', 'O perché nessuno sopporta il silenzio con te.', 'Ou parce que personne ne supporte le silence avec toi.'), X('Haha... essa doeu, chefe.', 'Haha... that one hurt, boss.', 'Jaja... esa dolió, jefe.', 'Haha... questa ha fatto male, capo.', 'Haha... celle-là fait mal, chef.')]),
      P(X('A Isa quer que eu me mude pra capital. Lá tem mais cliente, mais tudo. Mas essa barbearia é minha, sabe?', 'Isa wants me to move to the capital. More clients there, more everything. But this barbershop is mine, you know?', 'Isa quiere que me mude a la capital. Allá hay más clientes, más de todo. Pero esta barbería es mía, ¿sabes?', 'Isa vuole che mi trasferisca nella capitale. Lì ci sono più clienti, più tutto. Ma questo negozio è mio, capisci?', 'Isa veut que je déménage dans la capitale. Là-bas, il y a plus de clients, plus de tout. Mais ce salon, c’est le mien, tu vois ?'),
        [[X('Você podia abrir uma filial lá um dia.', 'You could open a second shop there someday.', 'Podrías abrir una sucursal allá algún día.', 'Potresti aprire una filiale lì, un giorno.', 'Tu pourrais ouvrir une succursale là-bas un jour.'), X('Filial! Olha o empresário. ...Mas não é má ideia, não.', 'A second shop! Look at the businessman. ...Not a bad idea, though.', '¡Sucursal! Mira el empresario. ...Pero no es mala idea.', 'Una filiale! Guarda l’imprenditore. ...Ma non è una cattiva idea.', 'Une succursale ! Regarde-moi l’homme d’affaires. ...Mais c’est pas bête.')],
         [X('Segue o coração.', 'Follow your heart.', 'Sigue tu corazón.', 'Segui il cuore.', 'Écoute ton cœur.'), X('O coração tá dividido: metade aqui, metade no ônibus de domingo.', 'My heart’s split: half here, half on the Sunday bus.', 'El corazón está dividido: mitad aquí, mitad en el colectivo del domingo.', 'Il cuore è diviso: metà qui, metà sull’autobus della domenica.', 'Mon cœur est partagé : moitié ici, moitié dans le bus du dimanche.')]],
        [X('Ela vai cansar de você antes.', 'She’ll get tired of you first.', 'Se va a cansar de ti antes.', 'Si stancherà di te prima.', 'Elle va se lasser de toi avant.'), X('Valeu pelo incentivo, chefe. De verdade.', 'Thanks for the encouragement, boss. Really.', 'Gracias por el apoyo, jefe. De verdad.', 'Grazie dell’incoraggiamento, capo. Davvero.', 'Merci pour l’encouragement, chef. Vraiment.')]),
    ],
    antes: P(X('Essa cidade é pequena, chefe. Todo mundo sabe de todo mundo. Às vezes isso é bom. Às vezes não.', 'This town is small, boss. Everybody knows everybody. Sometimes that’s good. Sometimes it isn’t.', 'Este pueblo es chico, jefe. Todos saben de todos. A veces eso es bueno. A veces no.', 'Questa città è piccola, capo. Tutti sanno tutto di tutti. A volte è un bene. A volte no.', 'Cette ville est petite, chef. Tout le monde sait tout sur tout le monde. Parfois c’est bien. Parfois non.'),
      [[X('Tá tudo bem com você?', 'Are you okay?', '¿Estás bien?', 'Va tutto bene?', 'Ça va, toi ?'), X('Tá. Coisa do passado, deixa pra lá. Meu avô dizia que passado é cabelo cortado: não cola de volta.', 'Yeah. Old stuff, let it go. My grandpa used to say the past is like cut hair: it doesn’t stick back on.', 'Sí. Cosas del pasado, déjalo. Mi abuelo decía que el pasado es como pelo cortado: no se vuelve a pegar.', 'Sì. Roba del passato, lascia stare. Mio nonno diceva che il passato è come i capelli tagliati: non si riattaccano.', 'Oui. Des vieilles histoires, laisse tomber. Mon grand-père disait que le passé, c’est comme des cheveux coupés : ça ne se recolle pas.')],
       [X('O que tem de ruim?', 'What’s bad about it?', '¿Qué tiene de malo?', 'Cosa c’è di male?', 'Qu’est-ce qui est mal ?'), X('Tem gente que não esquece o que você já foi. Mesmo quando você já mudou.', 'Some people never forget who you used to be. Even after you’ve changed.', 'Hay gente que no olvida lo que fuiste. Aunque ya hayas cambiado.', 'C’è gente che non dimentica chi eri. Anche quando sei già cambiato.', 'Il y a des gens qui n’oublient jamais qui tu étais. Même quand tu as changé.')]],
      [X('Deve ter culpa no cartório.', 'You must have skeletons in the closet.', 'Algo habrás hecho.', 'Qualche scheletro nell’armadio ce l’avrai.', 'Tu dois avoir des choses à te reprocher.'), X('...Todo mundo tem, chefe. A diferença é quem tenta limpar.', '...Everyone does, boss. The difference is who tries to clean up.', '...Todos tienen, jefe. La diferencia es quién intenta limpiar.', '...Ce li hanno tutti, capo. La differenza è chi prova a fare pulizia.', '...Tout le monde en a, chef. La différence, c’est qui essaie de faire le ménage.')]),
    devendo: P(X('Depois daquele dia na porta... valeu por não espalhar, chefe.', 'After that day at the door... thanks for not spreading it around, boss.', 'Después de aquel día en la puerta... gracias por no andar contándolo, jefe.', 'Dopo quel giorno sulla porta... grazie per non averlo raccontato in giro, capo.', 'Après ce jour-là, à la porte... merci de ne pas l’avoir raconté, chef.'),
      [[X('Quanto você ainda deve?', 'How much do you still owe?', '¿Cuánto debes todavía?', 'Quanto devi ancora?', 'Tu dois encore combien ?'), X('Mais do que eu queria e menos do que já foi. Tô pagando por semana, corte por corte.', 'More than I’d like and less than it was. I pay weekly, haircut by haircut.', 'Más de lo que quisiera y menos de lo que era. Pago por semana, corte a corte.', 'Più di quanto vorrei e meno di prima. Pago ogni settimana, taglio dopo taglio.', 'Plus que je voudrais et moins qu’avant. Je paie chaque semaine, coupe après coupe.')],
       [X('Se precisar, fala comigo.', 'If you need anything, talk to me.', 'Si necesitas algo, habla conmigo.', 'Se ti serve qualcosa, parlami.', 'Si tu as besoin, parle-moi.'), X('Você é gente boa, sabia? Mas isso eu tenho que resolver eu mesmo.', 'You’re good people, you know? But I have to sort this out myself.', 'Eres buena gente, ¿sabías? Pero esto tengo que resolverlo yo.', 'Sei una brava persona, sai? Ma questa devo risolverla da solo.', 'Tu es quelqu’un de bien, tu sais ? Mais ça, je dois le régler moi-même.')]],
      [X('Isso é problema seu.', 'That’s your problem.', 'Eso es problema tuyo.', 'È un problema tuo.', 'C’est ton problème.'), X('É. É sim.', 'Yeah. It is.', 'Sí. Lo es.', 'Già. Lo è.', 'Ouais. C’est vrai.')]),
    quase: P(X('Recusei o serviço. Eles não gostaram. Mas eu tô dormindo melhor, mesmo com medo.', 'I turned the job down. They didn’t like it. But I’m sleeping better, even though I’m scared.', 'Rechacé el trabajo. No les gustó. Pero estoy durmiendo mejor, aunque tenga miedo.', 'Ho rifiutato il lavoro. Non gli è piaciuto. Ma dormo meglio, anche se ho paura.', 'J’ai refusé le boulot. Ils n’ont pas aimé. Mais je dors mieux, même si j’ai peur.'),
      [[X('Você fez o certo.', 'You did the right thing.', 'Hiciste lo correcto.', 'Hai fatto la cosa giusta.', 'Tu as fait ce qu’il fallait.'), X('Eu sei. Pela primeira vez na vida, eu sei.', 'I know. For the first time in my life, I know.', 'Lo sé. Por primera vez en mi vida, lo sé.', 'Lo so. Per la prima volta nella vita, lo so.', 'Je sais. Pour la première fois de ma vie, je sais.')],
       [X('E se eles voltarem?', 'And if they come back?', '¿Y si vuelven?', 'E se tornano?', 'Et s’ils reviennent ?'), X('Aí eu abro a barbearia do mesmo jeito. Não vou mais fugir.', 'Then I’ll open the barbershop all the same. I’m done running.', 'Entonces abro la barbería igual. Ya no voy a huir.', 'Allora apro il negozio lo stesso. Non scappo più.', 'Alors j’ouvrirai le salon quand même. Je ne fuis plus.')]],
      [X('Devia ter pegado o dinheiro.', 'You should’ve taken the money.', 'Deberías haber agarrado la plata.', 'Dovevi prendere i soldi.', 'Tu aurais dû prendre l’argent.'), X('...Achei que você me conhecia melhor.', '...I thought you knew me better.', '...Pensé que me conocías mejor.', '...Pensavo che mi conoscessi meglio.', '...Je croyais que tu me connaissais mieux.')]),
    livre: P(X('Chefe, olha isso: a página da dívida, rasgada. Guardei o pedaço na carteira, pra lembrar.', 'Boss, look at this: the debt page, torn up. I kept the piece in my wallet, to remember.', 'Jefe, mira esto: la página de la deuda, rota. Guardé el pedazo en la billetera, para acordarme.', 'Capo, guarda: la pagina del debito, strappata. Ho tenuto il pezzo nel portafoglio, per ricordare.', 'Chef, regarde ça : la page de la dette, déchirée. J’ai gardé le morceau dans mon portefeuille, pour me souvenir.'),
      [[X('Você merece essa paz.', 'You deserve this peace.', 'Te mereces esta paz.', 'Ti meriti questa pace.', 'Tu mérites cette paix.'), X('A gente merece. Você tava lá.', 'We do. You were there.', 'Nos la merecemos. Tú estabas ahí.', 'Ce la meritiamo. Tu c’eri.', 'On la mérite. Tu étais là.')],
       [X('E o Dentinho?', 'And Dentinho?', '¿Y Dentinho?', 'E Dentinho?', 'Et Dentinho ?'), X('Varre mal, mas tá aprendendo a fazer o pezinho. Todo mundo merece uma segunda chance.', 'He sweeps badly, but he’s learning to do neck trims. Everyone deserves a second chance.', 'Barre mal, pero está aprendiendo a hacer la nuca. Todos merecen una segunda oportunidad.', 'Spazza male, ma sta imparando a fare la nuca. Tutti meritano una seconda possibilità.', 'Il balaie mal, mais il apprend à faire la nuque. Tout le monde mérite une seconde chance.')]],
      [X('Guardar isso é meio brega.', 'Keeping that is a bit cheesy.', 'Guardar eso es medio cursi.', 'Conservarlo è un po’ sdolcinato.', 'Garder ça, c’est un peu ringard.'), X('Pode ser. Mas é o meu brega.', 'Maybe. But it’s my cheesy.', 'Puede ser. Pero es mi cursilería.', 'Può darsi. Ma è il mio sdolcinato.', 'Peut-être. Mais c’est mon ringard à moi.')]),
  };
  // as reativas (o que está acontecendo na cidade; cada uma uma vez só)
  const REAGE = {
    corte: X('Olha esse corte! Obra minha, hein? Tá todo mundo na rua perguntando quem fez.', 'Look at that cut! My handiwork, huh? Everyone on the street is asking who did it.', '¡Mira ese corte! Obra mía, ¿eh? Toda la calle pregunta quién lo hizo.', 'Guarda che taglio! Opera mia, eh? Tutti per strada chiedono chi l’ha fatto.', 'Regarde-moi cette coupe ! C’est mon œuvre, hein ? Toute la rue demande qui l’a faite.'),
    cadu: X('Fui no quiosque do Cadu! O moleque montou um negócio de respeito. Comprei açaí e ainda saí com dica de pesca.', 'I went to Cadu’s kiosk! The kid built a serious business. Bought açaí and left with a fishing tip.', '¡Fui al quiosco de Cadu! El chico armó un negocio serio. Compré açaí y encima me llevé un consejo de pesca.', 'Sono stato al chiosco di Cadu! Il ragazzo ha messo su un’attività seria. Ho preso un açaí e pure un consiglio di pesca.', 'Je suis allé au kiosque de Cadu ! Le gamin a monté un vrai commerce. J’ai pris un açaí et je suis reparti avec un conseil de pêche.'),
    violeta: X('Vi o estúdio da Violeta! Ela me ofereceu uma tesoura no braço. Tô pensando. A minha mulher não tá.', 'I saw Violet’s studio! She offered me scissors on my arm. I’m thinking about it. My wife isn’t.', '¡Vi el estudio de Violeta! Me ofreció una tijera en el brazo. Lo estoy pensando. Mi mujer no.', 'Ho visto lo studio di Viola! Mi ha proposto una forbice sul braccio. Ci penso. Mia moglie no.', 'J’ai vu le studio de Violette ! Elle m’a proposé des ciseaux sur le bras. J’y réfléchis. Ma femme, non.'),
    indigo: X('Passei na loja do Índigo. Perguntei se tinha avental. Ele fez um com o meu nome bordado. Chorei na calçada.', 'I stopped by Indigo’s store. Asked if he had aprons. He made one with my name embroidered. I cried on the sidewalk.', 'Pasé por la tienda de Índigo. Pregunté si tenía delantal. Me hizo uno con mi nombre bordado. Lloré en la vereda.', 'Sono passato da Indaco. Ho chiesto un grembiule. Me ne ha fatto uno col mio nome ricamato. Ho pianto sul marciapiede.', 'Je suis passé chez Indigo. J’ai demandé un tablier. Il m’en a fait un avec mon nom brodé. J’ai pleuré sur le trottoir.'),
    breno: X('Fiz a aula do Breno! Descobri que a barbearia dá lucro e que eu gasto tudo em miniatura de navio. Chorei, mas de boa.', 'I took Breno’s class! Turns out the barbershop makes money and I spend it all on model ships. I cried, in a good way.', '¡Hice la clase de Breno! Descubrí que la barbería da ganancia y que gasto todo en barquitos a escala. Lloré, pero bien.', 'Ho fatto la lezione di Breno! La barberia rende e io spendo tutto in modellini di navi. Ho pianto, ma bene.', 'J’ai suivi le cours de Breno ! Le salon rapporte et je dépense tout en maquettes de bateaux. J’ai pleuré, mais ça va.'),
    carla: X('A Carla abriu a pizzaria dela! Ela aparou a franja comigo antes da inauguração, sabia?', 'Carla opened her own pizzeria! She had her bangs trimmed with me before the opening, you know?', '¡Carla abrió su pizzería! Se cortó el flequillo conmigo antes de la inauguración, ¿sabías?', 'Carla ha aperto la sua pizzeria! Si è fatta sistemare la frangia da me prima dell’inaugurazione, sai?', 'Carla a ouvert sa pizzeria ! Elle s’est fait couper la frange chez moi avant l’inauguration, tu savais ?'),
    namoro: X('Tô sabendo que você tá namorando, hein! Corte pra encontro eu faço com o dobro do capricho.', 'I hear you’re seeing someone, huh! Date-night cuts get double the care from me.', '¡Me enteré de que estás de novio, eh! A los cortes para una cita les pongo el doble de esmero.|¡Me enteré de que estás de novia, eh! A los cortes para una cita les pongo el doble de esmero.', 'Ho sentito che sei fidanzato, eh! Nei tagli da appuntamento ci metto il doppio della cura.|Ho sentito che sei fidanzata, eh! Nei tagli da appuntamento ci metto il doppio della cura.', 'Il paraît que tu es en couple, hein ! Les coupes pour un rendez-vous, je les soigne deux fois plus.'),
    presente: X('Dois anos, chefe! Você cresceu. Aparece lá que eu dou um trato digno de profissional.', 'Two years, boss! You’ve grown up. Come by and I’ll give you a pro-level makeover.', '¡Dos años, jefe! Creciste. Pásate y te dejo digno de profesional.', 'Due anni, capo! Sei cresciuto. Passa che ti sistemo da professionista.|Due anni, capo! Sei cresciuta. Passa che ti sistemo da professionista.', 'Deux ans, chef ! Tu as grandi. Passe me voir, je te fais une coupe de pro.'),
    racha: X('Vi o racha! Que vitória, chefe. Quem joga nesse nível tem que estar com o corte em dia.', 'I saw the pickup game! What a win, boss. Anyone playing at that level has to keep the haircut fresh.', '¡Vi el picado! Qué victoria, jefe. Quien juega a ese nivel tiene que tener el corte al día.', 'Ho visto la partitella! Che vittoria, capo. Chi gioca a quel livello deve avere il taglio sempre a posto.', 'J’ai vu le match ! Quelle victoire, chef. Quand on joue à ce niveau, il faut une coupe impeccable.'),
    chuva: X('Chuva é bom pra barbearia: o povo entra pra se esconder e sai com o cabelo cortado.', 'Rain is good for the barbershop: people come in to take cover and leave with a haircut.', 'La lluvia es buena para la barbería: la gente entra a refugiarse y sale con el pelo cortado.', 'La pioggia fa bene al negozio: la gente entra per ripararsi ed esce con i capelli tagliati.', 'La pluie, c’est bon pour le salon : les gens entrent pour s’abriter et ressortent coiffés.'),
  };
  // os AVISOS dos corações (só texto: o que muda na barbearia)
  const AVISO = {
    d10: X('Chefe, você já é de casa. A partir de hoje, 10% de desconto em tudo na barbearia. Não espalha, hein!', 'Boss, you’re family now. From today on, 10% off everything at the barbershop. Don’t spread it around!', 'Jefe, ya eres de la casa. Desde hoy, 10% de descuento en todo en la barbería. ¡No lo cuentes, eh!', 'Capo, ormai sei di casa. Da oggi, 10% di sconto su tutto al negozio. Non dirlo in giro, eh!', 'Chef, tu fais partie de la maison. À partir d’aujourd’hui, 10 % de remise sur tout au salon. Le dis à personne, hein !'),
    cortes: X('Passei as noites treinando no manequim lá de casa e aprendi uns cortes novos. Coisa fina: topete clássico, ondas 360, cachos definidos, tranças... Tá tudo na aba "Premium" da barbearia.', 'I spent nights practicing on the mannequin at home and learned some new cuts. Fancy stuff: classic quiff, 360 waves, defined curls, braids... It’s all in the barbershop’s “Premium” tab.', 'Pasé las noches practicando con el maniquí en casa y aprendí cortes nuevos. Cosa fina: tupé clásico, ondas 360, rizos definidos, trenzas... Está todo en la pestaña "Premium" de la barbería.', 'Ho passato le notti ad allenarmi sul manichino a casa e ho imparato tagli nuovi. Roba fine: ciuffo classico, onde 360, ricci definiti, trecce... È tutto nella scheda "Premium" del negozio.', 'J’ai passé des nuits à m’entraîner sur le mannequin à la maison et j’ai appris de nouvelles coupes. Du raffiné : banane classique, 360 waves, boucles définies, tresses... Tout est dans l’onglet « Premium » du salon.'),
    d20: X('Agora o desconto é de 20%. Você me ajudou mais do que imagina, chefe.', 'The discount is 20% now. You’ve helped me more than you know, boss.', 'Ahora el descuento es del 20%. Me ayudaste más de lo que imaginas, jefe.', 'Adesso lo sconto è del 20%. Mi hai aiutato più di quanto immagini, capo.', 'Maintenant, la remise est de 20 %. Tu m’as aidé plus que tu ne le crois, chef.'),
    barbas: X('Navalha nova, mão firme: agora eu faço barba de respeito. Lenhador, viking, bigode handlebar, Dalí... Olha a aba "Premium" na barba.', 'New razor, steady hand: now I do serious beards. Lumberjack, viking, handlebar mustache, Dalí... Check the “Premium” tab under beards.', 'Navaja nueva, mano firme: ahora hago barbas de respeto. Leñador, vikinga, bigote manubrio, Dalí... Mira la pestaña "Premium" en la barba.', 'Rasoio nuovo, mano ferma: adesso faccio barbe serie. Boscaiolo, vichinga, baffi a manubrio, Dalí... Guarda la scheda "Premium" della barba.', 'Nouveau rasoir, main sûre : maintenant je fais des barbes sérieuses. Bûcheron, viking, moustache guidon, Dalí... Regarde l’onglet « Premium » des barbes.'),
    d30: X('30% pra você. Desconto assim, só pra família. E você é família.', '30% off for you. A discount like that is just for family. And you’re family.', '30% para ti. Un descuento así es solo para la familia. Y tú eres familia.', '30% per te. Uno sconto così è solo per la famiglia. E tu sei di famiglia.', '30 % pour toi. Une remise pareille, c’est pour la famille. Et tu es de la famille.'),
  };
  // a ISA: a apresentação (a primeira vez com os dois juntos) e as falas dela depois
  const ISA = {
    t1: X('Chefe! Chega aqui. Essa é a Isa, minha namorada. Isa, esse é o {0}: cliente... e amigo.|Chefe! Chega aqui. Essa é a Isa, minha namorada. Isa, essa é a {0}: cliente... e amiga.', 'Boss! Come here. This is Isa, my girlfriend. Isa, this is {0}: a client... and a friend.', '¡Jefe! Ven. Esta es Isa, mi novia. Isa, este es {0}: cliente... y amigo.|¡Jefe! Ven. Esta es Isa, mi novia. Isa, esta es {0}: clienta... y amiga.', 'Capo! Vieni qui. Lei è Isa, la mia ragazza. Isa, lui è {0}: cliente... e amico.|Capo! Vieni qui. Lei è Isa, la mia ragazza. Isa, lei è {0}: cliente... e amica.', 'Chef ! Viens par là. Voici Isa, ma copine. Isa, voici {0} : client... et ami.|Chef ! Viens par là. Voici Isa, ma copine. Isa, voici {0} : cliente... et amie.'),
    i1: X('Aiii, então você é o famoso {0}! O Toni fala de você o tempo todo! Prazer, amore!|Aiii, então você é a famosa {0}! O Toni fala de você o tempo todo! Prazer, amore!', 'Ohhh, so you’re the famous {0}! Toni talks about you all the time! Nice to meet you, sweetie!', '¡Aaay, así que tú eres el famoso {0}! ¡Toni habla de ti todo el tiempo! ¡Un gusto, cariño!|¡Aaay, así que tú eres la famosa {0}! ¡Toni habla de ti todo el tiempo! ¡Un gusto, cariño!', 'Ooh, allora sei tu il famoso {0}! Toni parla di te in continuazione! Piacere, tesoro!|Ooh, allora sei tu la famosa {0}! Toni parla di te in continuazione! Piacere, tesoro!', 'Ooh, alors c’est toi, le fameux {0} ! Toni parle de toi tout le temps ! Enchantée, mon chou !|Ooh, alors c’est toi, la fameuse {0} ! Toni parle de toi tout le temps ! Enchantée, mon chou !'),
    i2: X('Você corta com ele? Fala a verdade: ele faz aquela cara de concentrado e põe a língua pra fora?', 'Do you get your hair cut by him? Be honest: does he make that focused face and stick his tongue out?', '¿Te cortas con él? Di la verdad: ¿pone esa cara de concentrado y saca la lengua?', 'Ti fai tagliare da lui? Di’ la verità: fa quella faccia concentrata e tira fuori la lingua?', 'Tu te fais couper chez lui ? Dis la vérité : il fait sa tête de concentration en tirant la langue ?'),
    o1: X('Faz sim, haha.', 'He does, haha.', 'Sí, jaja.', 'Sì, haha.', 'Oui, haha.'),
    r1: X('EU SABIA! Ele nega até a morte.', 'I KNEW IT! He denies it to the death.', '¡LO SABÍA! Lo niega a muerte.', 'LO SAPEVO! Lo nega fino alla morte.', 'JE LE SAVAIS ! Il le nie jusqu’à la mort.'),
    r1t: X('É técnica, Isa! Técnica!', 'It’s technique, Isa! Technique!', '¡Es técnica, Isa! ¡Técnica!', 'È tecnica, Isa! Tecnica!', 'C’est de la technique, Isa ! De la technique !'),
    o2: X('Nunca reparei.', 'Never noticed.', 'Nunca me fijé.', 'Non ci ho mai fatto caso.', 'Jamais remarqué.'),
    r2: X('Repara da próxima vez! É a coisa mais fofa do mundo.', 'Pay attention next time! It’s the cutest thing in the world.', '¡Fíjate la próxima vez! Es lo más tierno del mundo.', 'Facci caso la prossima volta! È la cosa più tenera del mondo.', 'Fais attention la prochaine fois ! C’est le truc le plus mignon du monde.'),
    o3: X('Ele corta bem, mas fala demais.', 'He cuts well, but he talks too much.', 'Corta bien, pero habla demasiado.', 'Taglia bene, ma parla troppo.', 'Il coupe bien, mais il parle trop.'),
    r3: X('Ah, mas fala coisa boa, né? ...Né, Toni?', 'Oh, but he says nice things, right? ...Right, Toni?', 'Ah, pero dice cosas lindas, ¿no? ...¿No, Toni?', 'Ah, ma dice cose belle, no? ...Vero, Toni?', 'Ah, mais il dit des choses gentilles, non ? ...Hein, Toni ?'),
    r3t: X('...Sempre, amor.', '...Always, love.', '...Siempre, amor.', '...Sempre, amore.', '...Toujours, mon amour.'),
    i3: X('Eu venho todo domingo. Se me vir por aí, vem dar oi! Prometo não falar só de skincare. Talvez.', 'I come every Sunday. If you see me around, come say hi! I promise not to talk only about skincare. Maybe.', 'Vengo todos los domingos. Si me ves por ahí, ¡ven a saludar! Prometo no hablar solo de skincare. Tal vez.', 'Vengo ogni domenica. Se mi vedi in giro, vieni a salutare! Prometto di non parlare solo di skincare. Forse.', 'Je viens tous les dimanches. Si tu me vois, viens dire bonjour ! Promis, je ne parlerai pas que de skincare. Peut-être.'),
    papos: [
      X('Sabia que eu faço faculdade de moda? Meu trabalho final vai ser sobre barbearias antigas. Adivinha quem é o modelo.', 'Did you know I study fashion? My final project is about old-school barbershops. Guess who the model is.', '¿Sabías que estudio moda? Mi trabajo final va a ser sobre barberías antiguas. Adivina quién es el modelo.', 'Lo sapevi che studio moda? La mia tesi sarà sui barbieri di una volta. Indovina chi è il modello.', 'Tu savais que je fais des études de mode ? Mon projet de fin d’études porte sur les barbiers à l’ancienne. Devine qui est le modèle.'),
      X('Comprei uma bolsa nova! Rosa, óbvio. O Toni disse que parece um bolo de aniversário. Eu entendi como elogio.', 'I bought a new bag! Pink, obviously. Toni said it looks like a birthday cake. I took it as a compliment.', '¡Me compré una cartera nueva! Rosa, obvio. Toni dijo que parece una torta de cumpleaños. Lo tomé como un cumplido.', 'Ho comprato una borsa nuova! Rosa, ovvio. Toni ha detto che sembra una torta di compleanno. L’ho preso come un complimento.', 'J’ai acheté un nouveau sac ! Rose, évidemment. Toni a dit qu’il ressemble à un gâteau d’anniversaire. Je l’ai pris comme un compliment.'),
      X('O ônibus da capital demora duas horas e meia. Eu faço a unha, assisto três vídeos e respondo todo mundo. É o meu spa sobre rodas.', 'The bus from the capital takes two and a half hours. I do my nails, watch three videos and reply to everyone. It’s my spa on wheels.', 'El colectivo de la capital tarda dos horas y media. Me hago las uñas, miro tres videos y respondo a todos. Es mi spa sobre ruedas.', 'L’autobus dalla capitale ci mette due ore e mezza. Mi faccio le unghie, guardo tre video e rispondo a tutti. È la mia spa su ruote.', 'Le bus de la capitale met deux heures et demie. Je me fais les ongles, je regarde trois vidéos et je réponds à tout le monde. C’est mon spa sur roues.'),
      X('Cuida dele pra mim durante a semana? Ele finge que é durão, mas chora em filme de cachorro.', 'Look after him for me during the week? He acts tough, but he cries at dog movies.', '¿Me lo cuidas durante la semana? Se hace el duro, pero llora con las películas de perros.', 'Me lo tieni d’occhio durante la settimana? Fa il duro, ma piange con i film di cani.', 'Tu veilles sur lui pour moi pendant la semaine ? Il fait le dur, mais il pleure devant les films de chiens.'),
      X('Tua pele tá ótima! Qual hidratante você usa? Não fala que é sabonete de coco, por favor.', 'Your skin looks great! Which moisturizer do you use? Please don’t say coconut soap.', '¡Tu piel está genial! ¿Qué crema usas? No me digas que jabón de coco, por favor.', 'La tua pelle è perfetta! Che crema usi? Non dirmi sapone al cocco, ti prego.', 'Ta peau est superbe ! Tu utilises quelle crème ? Ne me dis pas du savon à la noix de coco, s’il te plaît.'),
      X('O lago daqui é lindo, né? Na capital não tem isso. Tem trânsito. Muito trânsito.', 'The lake here is beautiful, isn’t it? We don’t have this in the capital. We have traffic. Lots of traffic.', 'El lago de aquí es hermoso, ¿no? En la capital no hay esto. Hay tráfico. Mucho tráfico.', 'Il lago di qui è bellissimo, vero? Nella capitale non c’è. C’è il traffico. Tanto traffico.', 'Le lac d’ici est magnifique, hein ? Dans la capitale, il n’y a pas ça. Il y a des bouchons. Beaucoup de bouchons.'),
    ],
    livre: X('Ele me contou tudo, sabia? Do passado. E que você ficou do lado dele. Obrigada, de verdade.', 'He told me everything, you know? About the past. And that you stood by him. Thank you, truly.', 'Me lo contó todo, ¿sabías? Lo del pasado. Y que tú estuviste de su lado. Gracias, de verdad.', 'Mi ha raccontato tutto, sai? Del passato. E che tu gli sei stato vicino. Grazie, davvero.|Mi ha raccontato tutto, sai? Del passato. E che tu gli sei stata vicina. Grazie, davvero.', 'Il m’a tout raconté, tu sais ? Le passé. Et que tu es resté à ses côtés. Merci, vraiment.|Il m’a tout raconté, tu sais ? Le passé. Et que tu es restée à ses côtés. Merci, vraiment.'),
    toni: X('Viu? Eu disse que ela era demais.', 'See? I told you she was amazing.', '¿Viste? Te dije que era genial.', 'Visto? Te l’avevo detto che era fantastica.', 'Tu vois ? Je t’avais dit qu’elle était géniale.'),
  };
  // o DENTINHO: rondando (entre as cenas) e, depois da cena 100, varrendo a barbearia
  const DENTINHO = {
    ronda: [X('Tá olhando o quê? Segue o teu caminho.', 'What are you looking at? Keep walking.', '¿Qué mirás? Sigue tu camino.', 'Che guardi? Vai per la tua strada.', 'Qu’est-ce que tu regardes ? Passe ton chemin.'),
      X('Fala pro teu amigo barbeiro que a gente tá de olho.', 'Tell your barber friend we’re watching.', 'Dile a tu amigo barbero que lo estamos vigilando.', 'Di’ al tuo amico barbiere che lo teniamo d’occhio.', 'Dis à ton ami barbier qu’on le surveille.')],
    barbearia: [X('Fala, chefe! Agora eu varro, haha. O Toninho disse que se eu varrer direito por um mês, ele me ensina a fazer o pezinho.', 'Hey, boss! I sweep now, haha. Toninho said if I sweep properly for a month, he’ll teach me to do neck trims.', '¡Hola, jefe! Ahora barro, jaja. Toninho dijo que si barro bien durante un mes, me enseña a hacer la nuca.', 'Ciao, capo! Adesso spazzo, haha. Toninho ha detto che se spazzo bene per un mese, mi insegna a fare la nuca.', 'Salut, chef ! Maintenant je balaie, haha. Toninho a dit que si je balaie bien pendant un mois, il m’apprend à faire la nuque.'),
      X('Nunca pensei que ia gostar de cheiro de talco.', 'Never thought I’d like the smell of talc.', 'Nunca pensé que me iba a gustar el olor a talco.', 'Non pensavo che mi sarebbe piaciuto l’odore del talco.', 'Je n’aurais jamais cru aimer l’odeur du talc.'),
      X('Valeu por aquele dia na praça. Você não precisava ter ficado.', 'Thanks for that day in the square. You didn’t have to stay.', 'Gracias por aquel día en la plaza. No tenías que quedarte.', 'Grazie per quel giorno in piazza. Non dovevi restare.', 'Merci pour ce jour-là, sur la place. Tu n’étais pas obligé de rester.|Merci pour ce jour-là, sur la place. Tu n’étais pas obligée de rester.')],
  };
  // em casa: o que ele diz em cada canto
  const OI_CASA = {
    manequim: X('Esse aqui é o Jorginho, o meu manequim. Já levou mais corte que eu. Hoje é dia de degradê navalhado.', 'This is Jorginho, my mannequin. He’s had more haircuts than me. Today’s a razor fade day.', 'Este es Jorginho, mi maniquí. Ya tuvo más cortes que yo. Hoy toca degradé a navaja.', 'Questo è Jorginho, il mio manichino. Ha avuto più tagli di me. Oggi si fa sfumatura col rasoio.', 'Voici Jorginho, mon mannequin. Il s’est fait couper plus de fois que moi. Aujourd’hui, dégradé au rasoir.'),
    guitarra: X('Ensaio da Navalha Cega... banda de um homem só. Repertório de três músicas, tudo sucesso.', 'Blunt Razor rehearsal... a one-man band. A repertoire of three songs, all hits.', 'Ensayo de Navaja Ciega... banda de un solo hombre. Repertorio de tres canciones, todas éxitos.', 'Prove dei Rasoio Cieco... band di un uomo solo. Repertorio di tre canzoni, tutti successi.', 'Répétition de Rasoir Émoussé... un groupe d’un seul homme. Un répertoire de trois chansons, que des tubes.'),
    sofa: X('Tô mandando foto do treino pra Isa. Ela dá nota. Hoje foi sete. Injusto.', 'I’m sending Isa a photo of my practice cut. She grades it. Today I got a seven. Unfair.', 'Le estoy mandando a Isa una foto del corte de práctica. Ella pone nota. Hoy fue un siete. Injusto.', 'Sto mandando a Isa la foto del taglio di prova. Lei dà il voto. Oggi sette. Ingiusto.', 'J’envoie à Isa une photo de ma coupe d’entraînement. Elle note. Aujourd’hui, sept. Injuste.'),
    cozinha: X('Miojo gourmet, chefe: com ovo e cheiro-verde. Jantar de campeão.', 'Gourmet instant noodles, boss: with egg and herbs. A champion’s dinner.', 'Fideos instantáneos gourmet, jefe: con huevo y perejil. Cena de campeón.', 'Noodles istantanei gourmet, capo: con uovo ed erbette. Cena da campioni.', 'Nouilles instantanées gourmet, chef : avec œuf et fines herbes. Un dîner de champion.'),
    cafe: X('Bom dia, chefe! Café preto e pão com manteiga. Barbeiro que se preza acorda cedo.', 'Morning, boss! Black coffee and bread with butter. A self-respecting barber gets up early.', '¡Buen día, jefe! Café negro y pan con manteca. Un barbero que se precie madruga.', 'Buongiorno, capo! Caffè nero e pane e burro. Un barbiere che si rispetti si alza presto.', 'Bonjour, chef ! Café noir et tartine beurrée. Un barbier qui se respecte se lève tôt.'),
  };

  function criar(api) {
    const S = api.S, fala = api.fala, esperar = api.esperar, andar = api.andar;
    const preto = async (v, ms) => { if (!v) await esperar(160); return api.preto(v, ms); };
    const H_DESCE = 9.5, H_SOBE = 19.25;                                  // a Isa: desce do ônibus das 9h30 e sobe no das 19h15 (a Júlia sobe no das 18h30)
    const M = { A: null, roupa: null, I: null, D: null, cena: false, props: [], luzes: [], ultMsg: 0, tAg: 0, rotas: {}, ocultos: [], eCache: null, agCache: null, casa: null, horCache: null };
    const dd = () => S().dados;
    const dia = () => dd().dia || 1;
    const ds = () => api.diaSemana();                                     // 0 = segunda ... 5 = sábado, 6 = domingo
    const dsDe = (n) => api.diaSemanaDe(n);
    const TO = () => { const d = dd(); return d.toninho || (d.toninho = { oi: false, isaOi: false, isaPapo: 0, avisos: {}, convite30: null, cena30: null, convite60: null, cena60: null, pagou: false, convite100: null, cena100: null, reage: {}, papo: {} }); };
    const nomeT = () => T(TX.nome);
    const tt = (k) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } return s.split('{0}').join(api.nomeJog()); };
    function registrarExtra(chave, A, nome, voz) { const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra[chave] = { A, nome, voz }; }
    const registrarFala = (A) => registrarExtra('toninho', A, nomeT(), 3);
    const registrarIsa = (A) => registrarExtra('isa', A, T(TX.isa), 1);
    const cam = (c) => api.camCena(c), Dr = () => S().dir;             // (8.2.3) Dr(): o diretor das cenas (direcao.js)
    const somarT = (n) => api.Amizade.somar('toninho', n);
    const valT = () => api.Amizade.valor('toninho');
    const gravar = () => api.gravar(dd().ponto || 'chegada');
    const colCidade = () => { const s = S(); return s.fora ? s.fora.col : s.col; };
    const grupoCidade = () => S().grupoCidade || S().grupo;
    const conheceu = () => { const b = dd().barbearia; return !!(b && b.conheceu); };
    // a FASE DA DÍVIDA: antes (nada ainda) · devendo (depois da cena 30) · quase (depois da 60) · livre (depois da 100)
    function faseD() { const t = TO(); return t.cena100 ? 'livre' : t.cena60 ? 'quase' : t.cena30 ? 'devendo' : 'antes'; }

    // ================================================================ AS FUNÇÕES DE CENA (as mesmas do Cadu)
    function comecar() { const s = S(), J = s.jog; s.modo = 'cena'; M.cena = true; if (s.dir) s.dir.abrir('toninho'); const U = api.UI(); if (U) U.ctl.hidden = true; api.aviso(''); J.andando = false; J.correndo = false; J.rota = null; if (J.sentado) api.levantar(); if (api.cenaNoLimpo) api.cenaNoLimpo(); }
    function terminar() { M.ultMsg = Math.max(M.ultMsg, performance.now() + 25000); M.cena = false; M.zona = null; M.fica = null; devolverOcultos(); { const Dr = S() && S().dir; if (Dr) Dr.fechar(); } cam(null); limparProps(); const s = S(); if (s && s.modo === 'cena') api.liberar(); }
    function zona(x, z, r) { M.zona = { x, z, r }; }
    function esconderZona() {
      const s = S(), Z = M.zona; if (!Z || !s) return;
      for (const A of s.npcs) { if (!A || A === M.A || A === M.I || A.tipo === 'cena' || A.oculto || (M.fica && M.fica.includes(A))) continue; if (Math.hypot(A.x - Z.x, A.z - Z.z) < Z.r && !M.ocultos.includes(A)) M.ocultos.push(A); }
      for (const A of M.ocultos) { s.meus.delete(A.m); if (A.blob) A.blob.visible = false; if (A.boneco) A.boneco.visible = false; }
    }
    function devolverOcultos() { const s = S(); if (s) for (const A of M.ocultos) if (!A.oculto && A.m) { s.meus.add(A.m); if (A.blob) A.blob.visible = true; } M.ocultos = []; }
    function prop(o, pai) { (pai || S().grupo).add(o); M.props.push(o); return o; }
    function luz(cor, f, alc, x, y, z) { const l = new THREE.PointLight(cor, f, alc); l.position.set(x, y, z); S().grupo.add(l); M.luzes.push(l); return l; }
    function limparProps() { for (const o of M.props) if (o.parent) o.parent.remove(o); for (const l of M.luzes) if (l.parent) l.parent.remove(l); M.props = []; M.luzes = []; }
    const chao = (A) => { A.y = api.altura(A.x, A.z); };
    function sentarEm(A, x, z, yaw, h, y) { A.sentado = true; A.x = x; A.z = z; A.y = y || 0; A.assento = h; A.yaw = A.yawAlvo = yaw; A.andando = false; A.correndo = false; A.rota = null; }
    function naPonta(A, lado, obj) { const b = lado === 'E' ? A.m.bracoE : A.m.bracoD, ant = b.cotovelo || b; obj.position.set(0, -0.65 - (b.cotovelo ? b.cotovelo.position.y : 0), 0); ant.add(obj); return obj; }
    function soltar(o) { if (o && o.parent) o.parent.remove(o); }
    function sentarA(A, a) { api.sentarAtor(A, a); A.y = 0; }
    const G = () => new api.Geo();
    const malha = (g) => g.malha(api.MAT);
    function grupoDe(g, y) { const m = malha(g); if (y) m.position.y = y; const gr = new THREE.Group(); gr.add(m); return gr; }
    function placaMesh(txt, fundo, cor, w, h) { const tex = api.guardar(api.texLetreiro(txt, fundo, cor, w, h)); return new THREE.Mesh(api.guardar(new THREE.PlaneGeometry(w, h)), api.guardar(new THREE.MeshLambertMaterial({ map: tex }))); }

    // ================================================================ OS OBJETOS
    function aventalEm(A) { const g = G(); g.box(0.05, 0.7, 0.46, '#1c1c1f', 0.17, 0.5, 0); g.box(0.02, 0.12, 0.16, '#c9ced4', 0.2, 0.72, 0.08); g.box(0.02, 0.06, 0.04, '#c8352b', 0.2, 0.84, -0.1); const m = malha(g); A.m.corpo.add(m); return m; }   // o avental preto com o pente no bolso
    function correnteEm(A) { const g = G(); g.box(0.04, 0.02, 0.02, '#c9ced4', 0.03, 0.62, 0.23); g.box(0.04, 0.02, 0.02, '#c9ced4', 0.08, 0.58, 0.24); g.box(0.04, 0.02, 0.02, '#c9ced4', 0.13, 0.55, 0.24); const m = malha(g); A.m.corpo.add(m); return m; }   // a correntinha da carteira (punk)
    function bolsaMesh() { const g = G(); g.box(0.2, 0.16, 0.07, '#f07ab0', 0, 0.06, 0); g.box(0.21, 0.02, 0.075, '#ffffff', 0, 0.2, 0); g.box(0.02, 0.16, 0.02, '#f4c2da', -0.07, 0.22, 0); g.box(0.02, 0.16, 0.02, '#f4c2da', 0.07, 0.22, 0); g.box(0.16, 0.02, 0.02, '#f4c2da', 0, 0.36, 0); return grupoDe(g, -0.46); }
    function floresMesh() { const g = G(); g.box(0.07, 0.22, 0.07, '#4f9a3f', 0, 0.04, 0); g.box(0.12, 0.08, 0.12, '#f4f4ec', 0, 0.05, 0); for (const [dx, dz, c] of [[-0.05, 0, '#e86a9a'], [0.05, 0.02, '#f2c230'], [0, -0.05, '#c8352b'], [0.01, 0.05, '#f4a6c8']]) g.box(0.07, 0.07, 0.07, c, dx, 0.26, dz); return grupoDe(g, -0.12); }
    function sacolaMesh() { const g = G(); g.box(0.26, 0.3, 0.14, '#e8d8b0', 0, -0.32, 0); g.box(0.04, 0.12, 0.02, '#c8a46a', 0, -0.06, 0); g.box(0.06, 0.08, 0.06, '#e8742a', -0.06, -0.12, 0); g.box(0.05, 0.1, 0.05, '#6cae3e', 0.06, -0.12, 0.02); return grupoDe(g); }
    function celularMesh() { const g = G(); g.box(0.08, 0.15, 0.015, '#1c1c1f', 0, 0, 0); g.box(0.07, 0.12, 0.017, '#7ab8e8', 0, 0.005, 0); return grupoDe(g, -0.02); }
    function lancheMesh() { const g = G(); g.box(0.15, 0.045, 0.1, '#e8b86a', 0, 0.1, 0); g.box(0.155, 0.03, 0.105, '#e88aa0', 0, 0.13, 0); g.box(0.15, 0.045, 0.1, '#e8b86a', 0, 0.16, 0); const m = malha(g); m.position.y = -0.18; const gr = new THREE.Group(); gr.add(m); return gr; }   // o sanduíche de mortadela
    function toalhaMesh() { const g = G(); g.box(1.9, 0.015, 1.3, '#c8352b', 0, 0, 0); for (let i = 0; i < 5; i++) g.box(1.9, 0.017, 0.1, '#f4f4ec', 0, 0, -0.52 + i * 0.26); for (let i = 0; i < 6; i++) g.box(0.1, 0.018, 1.3, '#f4f4ec', -0.8 + i * 0.32, 0, 0); g.box(0.36, 0.22, 0.24, '#c8a46a', 0.5, 0.015, -0.4); g.box(0.38, 0.04, 0.26, '#a8844a', 0.5, 0.235, -0.4); g.box(0.1, 0.16, 0.1, '#f2c230', 0.05, 0.015, -0.42); g.box(0.24, 0.02, 0.24, '#f4f4ec', -0.35, 0.015, -0.42); g.box(0.12, 0.04, 0.1, '#e86a9a', -0.35, 0.035, -0.42); return grupoDe(g); }   // a toalha xadrez, a cesta, o suco e o bolo
    function cadernoDividaMesh() { const g = G(); g.box(0.16, 0.025, 0.22, '#1c1c1f', 0, 0.1, 0); g.box(0.15, 0.027, 0.012, '#f4f4ec', 0.004, 0.1, 0.104); g.box(0.04, 0.028, 0.06, '#c8352b', -0.04, 0.1, -0.06); return grupoDe(g, -0.1); }
    function paginaMesh() { const g = G(); g.box(0.15, 0.004, 0.2, '#f4f0e0', 0, 0.1, 0); for (let i = 0; i < 5; i++) g.box(0.11, 0.006, 0.008, '#3a3a40', 0, 0.104, -0.07 + i * 0.035); g.box(0.05, 0.006, 0.02, '#c8352b', 0.03, 0.104, 0.08); return grupoDe(g, -0.1); }
    function envelopeMesh() { const g = G(); g.box(0.2, 0.03, 0.13, '#c8a46a', 0, 0.1, 0); g.box(0.2, 0.032, 0.02, '#a8844a', 0, 0.1, -0.03); return grupoDe(g, -0.1); }
    function caixaEncMesh() { const g = G(); g.box(0.5, 0.36, 0.38, '#8a6a3a', 0, 0, 0); g.box(0.52, 0.04, 0.06, '#c8a46a', 0, 0.36, 0); g.box(0.06, 0.04, 0.4, '#c8a46a', 0, 0.36, 0); g.box(0.2, 0.12, 0.01, '#f4f4ec', 0.08, 0.15, 0.195); return grupoDe(g); }
    function boneEm(A, cor) { const g = G(); g.box(0.54, 0.13, 0.55, cor || '#2a2a30', -0.02, 1.9, 0); g.box(0.24, 0.035, 0.42, cor || '#2a2a30', 0.34, 1.9, 0); const m = malha(g); A.m.corpo.add(m); return m; }
    function criarToninho(roupa) {
      const R = ROUPAS[roupa] || ROUPAS.casual, A = api.criarNPCFixo(apToninho(), false, R[0], R[1]);
      if (roupa === 'trabalho') aventalEm(A); else correnteEm(A);
      return A;
    }
    function criarIsa() { const R = ROUPAS.isa, A = api.criarNPCFixo(apIsa(), true, R[0], R[1]); A.bolsa = naPonta(A, 'E', bolsaMesh()); return A; }
    function criarDentinho(ronda) { const R = ROUPAS.dentinho, A = api.criarNPCFixo(apDentinho(), false, R[0], R[1]); if (ronda) boneEm(A, '#c8352b'); return A; }
    function criarCareca() { const R = ROUPAS.careca, A = api.criarNPCFixo(apCareca(), false, R[0], R[1], { escala: 1.18 }); return A; }

    // ================================================================ OS LUGARES
    function portaC() {
      const C = api.casaToninho ? api.casaToninho() : null; if (!C) return null; const s = C.porta ? C.porta.s : 1;
      return { C, s, dentro: { x: C.x, z: C.z - s * 0.9 }, porta: { x: C.x, z: C.z + s * 0.3 }, rua: { x: C.sx, z: C.sz + s * 0.9 } };
    }
    const PORTA = (nome) => (api.PORTAS || []).find((p) => p.nome === nome) || null;
    const bancoEm = (x, z) => { const L = S().bancos || []; return L.find((B) => Math.hypot(B.x - x, B.z - z) < 0.8 && B.lugares && B.lugares.length >= 2) || null; };
    const BANCO_VIDEO = [16.3, -20.6], BANCO_DOM = [-4.2, -20.6];
    const PIQ = { x: -62.0, z: 46.4 };                                      // a toalha do piquenique: na grama da beira norte do lago (de frente para a água)
    const RONDA = { x: -14.9, z: 6.25 };                                    // onde o Dentinho fica na sexta: no meio-fio, uns 3 m da porta da barbearia
    function lugar(id) {
      const Pc = portaC();
      if (id === 'casa') return Pc ? { x: Pc.dentro.x, z: Pc.dentro.z, casa: true } : null;
      if (id === 'barbearia' || id === 'barbNoite') { const P = PORTA('barbearia'); return P ? { x: P.x, z: P.z + 1.55, porta: P.nome, via: [{ x: P.x, z: P.z - 0.15 }] } : null; }   // entra pela porta (a fachada fica em z 10,4)
      if (id === 'portaB') { const P = PORTA('barbearia'); return P ? { x: P.x + 1.15, z: P.z - 1.35, yaw: yawPara(-0.6, 1) } : null; }   // na calçada, encostado do lado da porta
      if (id === 'almoco') { const P = PORTA('barbearia'); return P ? { x: P.x + 1.45, z: P.z + 1.2, yaw: Math.PI / 2, banquinho: true } : null; }   // o almoço rapidinho: no banquinho vermelho na calçada, do lado da porta
      if (id === 'video' || id === 'domB' || id === 'cenaP') { const p = id === 'video' ? BANCO_VIDEO : BANCO_DOM, B = bancoEm(p[0], p[1]); if (!B) return null; const a = B.lugares[0]; return { x: a.x + Math.cos(a.yaw) * 0.6, z: a.z - Math.sin(a.yaw) * 0.6, a, a2: B.lugares[1], B, yaw: a.yaw, banco: true }; }
      if (id === 'pontoT' || id === 'pontoV') { const P = api.PONTO || { x: -114.6, z: 9.0 }; return { x: P.x + 3.2, z: P.z - 0.6, yaw: yawPara(-1, -0.2), isa: { x: P.x + 2.35, z: P.z - 0.4, yaw: yawPara(1, -0.2) } }; }   // (a Júlia espera 2 m a oeste, no domingo à noite)
      if (id === 'feira') { const C = api.PRACA_C; return { x: C.x + 7.0, z: C.z - 6.0, yaw: yawPara(0.15, -1), isa: { x: C.x + 7.8, z: C.z - 6.05, yaw: yawPara(-0.5, -1) } }; }   // no vão da fileira da frente, olhando as flores da Dona Zefa
      if (id === 'piq') return { x: PIQ.x - 0.38, z: PIQ.z + 0.15, yaw: yawPara(0, 1), isa: { x: PIQ.x + 0.38, z: PIQ.z + 0.15, yaw: yawPara(0, 1) }, piq: true };
      return null;
    }

    // ================================================================ OS CAMINHOS (os mesmos do Cadu: reto, em L ou pela grade da cidade)
    function rotaEntre(a, b) {
      const k = a + '>' + b; if (M.rotas[k] !== undefined) return M.rotas[k];
      const A0 = lugar(a), B0 = lugar(b), Pc = portaC(); if (!A0 || !B0 || !S().rede || !Pc) return null;
      const fora = (id, L0) => id === 'casa' ? Pc.rua : L0.via ? L0.via[0] : L0.banco ? { x: L0.x, z: L0.z } : { x: L0.x, z: L0.z };
      const de = fora(a, A0), para = fora(b, B0);
      let pts = [];
      if (a === 'casa') pts.push(Pc.dentro, Pc.porta);
      else if (A0.via) pts.push({ x: A0.x, z: A0.z }, ...A0.via.slice().reverse());
      else pts.push({ x: A0.x, z: A0.z });
      pts.push({ x: de.x, z: de.z });
      const at = atalho(de, para);
      if (at) pts = pts.concat(at);
      else try { pts = pts.concat(api.rotaGente(de.x, de.z, para.x, para.z).map((p) => ({ x: p.x, z: p.z }))); } catch (e) { /* reta */ }
      pts.push({ x: para.x, z: para.z });
      if (b === 'casa') pts.push(Pc.porta, Pc.dentro);
      else if (B0.via) pts.push(...B0.via, { x: B0.x, z: B0.z });
      else pts.push({ x: B0.x, z: B0.z });
      const limpo = [pts[0]]; for (const p of pts.slice(1)) { const q = limpo[limpo.length - 1]; if (Math.hypot(p.x - q.x, p.z - q.z) > 0.05) limpo.push(p); }
      return (M.rotas[k] = api.rotaDePontos(limpo, VEL_T));
    }
    function segLivre(a, b) {
      const L = colCidade() || [], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.5));
      for (let i = 0; i <= n; i++) {
        const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n;
        for (const c of L) if (x > c.x0 - 0.45 && x < c.x1 + 0.45 && z > c.z0 - 0.45 && z < c.z1 + 0.45) return false;
        if (api.dentroLago && api.dentroLago(x, z, 1.2)) return false;
      }
      return true;
    }
    // a grade da cidade (a mesma conta do Cadu): guardada no S() para os dois usarem a mesma (240 x 160 = 38 mil células, uma vez)
    function grade() {
      if (M.grade) return M.grade;
      const X0 = -120, Z0 = -76, W = 240, H = 160, b = new Uint8Array(W * H);
      for (const c of colCidade() || []) for (let i = Math.max(0, Math.floor(c.x0 - 0.6 - X0)); i <= Math.min(W - 1, Math.floor(c.x1 + 0.6 - X0)); i++) for (let k = Math.max(0, Math.floor(c.z0 - 0.6 - Z0)); k <= Math.min(H - 1, Math.floor(c.z1 + 0.6 - Z0)); k++) b[k * W + i] = 1;
      if (api.dentroLago) for (let i = 0; i < W; i++) for (let k = 0; k < H; k++) if (api.dentroLago(X0 + i + 0.5, Z0 + k + 0.5, 1.4)) b[k * W + i] = 1;
      return (M.grade = { X0, Z0, W, H, b });
    }
    function atalho(de, para) {
      if (segLivre(de, para)) return [];
      for (const m of [{ x: de.x, z: para.z }, { x: para.x, z: de.z }]) if (segLivre(de, m) && segLivre(m, para)) return [m];
      const Gd = grade(), cel = (p) => { const i = Math.floor(p.x - Gd.X0), k = Math.floor(p.z - Gd.Z0); return (i < 0 || k < 0 || i >= Gd.W || k >= Gd.H) ? -1 : k * Gd.W + i; };
      const livre = (c) => c >= 0 && !Gd.b[c];
      const perto = (c0) => { if (c0 < 0) return -1; if (livre(c0)) return c0; const i0 = c0 % Gd.W, k0 = Math.floor(c0 / Gd.W); for (let r = 1; r < 4; r++) for (let di = -r; di <= r; di++) for (let dk = -r; dk <= r; dk++) { const i = i0 + di, k = k0 + dk; if (i >= 0 && k >= 0 && i < Gd.W && k < Gd.H && !Gd.b[k * Gd.W + i]) return k * Gd.W + i; } return -1; };
      const a = perto(cel(de)), z = perto(cel(para)); if (a < 0 || z < 0) return null;
      const ant = new Int32Array(Gd.W * Gd.H).fill(-1), fila = new Int32Array(Gd.W * Gd.H); let ini = 0, fim = 0; fila[fim++] = a; ant[a] = a;
      while (ini < fim) {
        const c = fila[ini++]; if (c === z) break; const i = c % Gd.W, k = Math.floor(c / Gd.W);
        for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const ni = i + di, nk = k + dk; if (ni < 0 || nk < 0 || ni >= Gd.W || nk >= Gd.H) continue; const n = nk * Gd.W + ni;
          if (ant[n] >= 0 || Gd.b[n]) continue; if (di && dk && (Gd.b[k * Gd.W + ni] || Gd.b[nk * Gd.W + i])) continue;
          ant[n] = c; fila[fim++] = n;
        }
      }
      if (ant[z] < 0) return null;
      const cm = []; for (let c = z; c !== a; c = ant[c]) cm.push({ x: Gd.X0 + (c % Gd.W) + 0.5, z: Gd.Z0 + Math.floor(c / Gd.W) + 0.5 }); cm.reverse();
      const out = []; let p0 = de, i = 0;
      while (i < cm.length) { let j = cm.length - 1; while (j > i && !segLivre(p0, cm[j])) j--; out.push(cm[j]); p0 = cm[j]; i = j + 1; }
      return out;
    }
    function zerarRotas() { M.rotas = {}; M.grade = null; M.eCache = null; M.agCache = null; M.horCache = null; }

    // ================================================================ A AGENDA (a posição sai da hora; as caminhadas levam o tempo de verdade)
    function dur(a, b) { if (a === b) return 0; const R = rotaEntre(a, b); return R ? R.dur : 0; }
    function agendaDoDia(n) {
      n = n == null ? dia() : n;
      const t = TO(), kc = chaveAg(n, t);
      if (M.agCache && M.agCache.k === kc) return M.agCache.R;
      const d = dsDe(n), L = [['casa', 0, 0]], R = { ini: 0, L, kc };
      const ult = () => L[L.length - 1];
      const fimDe = (e) => Math.max(e[1], e[2] + 0.25);
      function vai(id, chega, fica) {
        let a = ult(), pulou = false;
        if (a[0] === 'casa' && L.length > 1) { const p = L[L.length - 2], tSaiP = fimDe(p), tCasa = tSaiP + dur(p[0], 'casa'); if (chega - dur('casa', id) < tCasa + 0.4) { L.pop(); a = ult(); pulou = true; } }
        if (!pulou) a[1] = Math.max(a[1], chega - dur(a[0], id));
        else a[1] = Math.max(a[2] + 0.25, Math.min(a[1], chega - dur(a[0], id)));
        L.push([id, fica, fimDe(a) + dur(a[0], id)]);
      }
      const segue = (id, fica) => { const a = ult(); L.push([id, fica, fimDe(a) + dur(a[0], id)]); };
      if (d === 0) { vai('video', 16, 17.5); segue('casa', 24); }                                  // SEGUNDA (fechada): a videochamada com a Isa no banco
      else if (d === 1 || d === 3 || d === 4) {                                                   // TERÇA, QUINTA e SEXTA: com o almoço na praça
        vai('barbearia', 8.75, 12); segue('almoco', 12.85); segue('barbearia', 19); segue('casa', 24);
      } else if (d === 2) { vai('barbearia', 8.75, 13); segue('casa', 24); }                     // QUARTA: meio período
      else if (d === 5) {                                                                         // SÁBADO
        vai('barbearia', 7.75, 16); segue('casa', 24);
      } else {                                                                                    // DOMINGO: o dia da Isa
        vai('pontoT', 9.2, 9.75); segue('piq', 12.6); segue('feira', 14.9);
        segue('domB', 17.0); vai('pontoV', H_SOBE - 0.4, H_SOBE + 0.25); segue('casa', 24);
      }
      if (ult()[0] !== 'casa') segue('casa', 24);
      ult()[1] = Math.max(ult()[1], 24);
      return cache(n, R);
    }
    function chaveAg(n, t) { const v = (C) => (C ? C.dia : 0); return [n, M.agVer, t.cena30 ? 1 : 0, t.cena60 ? 1 : 0, t.cena100 ? 1 : 0, v(t.convite30), v(t.convite60), v(t.convite100)].join('|'); }
    function cache(n, R) { if (S().rede && portaC()) M.agCache = { k: R.kc, R }; return R; }
    M.agVer = 0;
    const mudouAgenda = () => { M.agVer++; M.eCache = null; M.horCache = null; };
    function estadoEm(n, h) {
      const Ag = agendaDoDia(n); let t = Ag.ini;
      for (let i = 0; i < Ag.L.length; i++) {
        const [id, ate] = Ag.L[i];
        if (i > 0) { const ant = Ag.L[i - 1][0]; if (ant !== id) { const R = rotaEntre(ant, id), du = R ? R.dur : 0; if (h < t + du) return { onde: 'anda', R, k: du ? (h - t) / du : 1, de: ant, para: id }; t += du; } }
        const fim = Math.max(ate, t + 0.25);
        if (h < fim) return { onde: id, desde: t, ate: fim, i };
        t = fim;
      }
      return { onde: 'casa' };
    }
    function estado(h) { return estadoEm(dia(), h == null ? dd().hora : h); }
    function estadoAgora() { const k = dia() + ':' + dd().hora + ':' + M.agVer; if (!M.eCache || M.eCache.k !== k) M.eCache = { k, e: estado() }; return M.eCache.e; }
    // as horas em que a barbearia fica aberta num dia (= ele lá dentro): [[abre, fecha], ...]
    function horariosBarb(n) {
      const Ag = agendaDoDia(n), out = []; let t = Ag.ini;
      for (let i = 0; i < Ag.L.length; i++) {
        const [id, ate] = Ag.L[i];
        if (i > 0) { const ant = Ag.L[i - 1][0]; if (ant !== id) t += dur(ant, id); }
        const fim = Math.max(ate, t + 0.25);
        if (id === 'barbearia') out.push([t, fim]);
        t = fim;
      }
      return out;
    }
    function roupaDe(e) {
      const o = e.onde === 'anda' ? (e.para === 'casa' ? e.de : e.para) : e.onde;
      if (o === 'barbearia' || o === 'almoco' || o === 'portaB' || o === 'barbNoite') return 'trabalho';
      if (dsDe(dia()) === 6) return 'domingo';
      return 'casual';
    }

    // ================================================================ o boneco dele (e o da Isa)
    function ator(roupa, cena) {
      if (M.A && M.roupa === roupa) return M.A; if (M.A && !cena && !M.A.oculto && !S().dentro && S().modo !== 'cena' && api.noQuadro && api.noQuadro(M.A.x, M.A.z, 70)) return M.A;   // (8.18.0) não troca de roupa à vista
      if (M.A) { largar(M.A); M.A.pnFim = true; api.descartarPessoa(M.A); M.A = null; }
      const A = criarToninho(roupa);
      A.tipo = 'toninhoRua'; A.rotina = true; A.vel = VEL_T; M.A = A; M.roupa = roupa; api.sumirV(A); A.ondeAtual = null;
      return A;
    }
    function largar(A) {
      if (!A) return;
      for (const k of ['lanche', 'cel', 'sacola', 'flores', 'caderno']) { if (A[k]) soltar(A[k]); A[k] = null; }
      if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null;
      A.sentado = false; A.chao = false; A.gesto = null; A.comendo = 0; A.poseFn = null;
      if (A.m && A.m.corpo) { A.m.corpo.rotation.y = 0; A.m.corpo.rotation.x = 0; A.m.corpo.rotation.z = 0; }
      if (A.m) { for (const b of [A.m.bracoE, A.m.bracoD]) if (b) { b.rotation.x = 0; b.rotation.z = 0; if (b.cotovelo) usarCotovelo(b, 0, 0); } if (A.m.pernaE) { A.m.pernaE.rotation.z = A.m.pernaD.rotation.z = 0; } }
    }
    function some() { const A = M.A; if (A && !A.oculto) { api.sumirV(A); A.andando = false; largar(A); A.ondeAtual = null; } someIsa(); }
    function atorIsa() { if (M.I) return M.I; const A = criarIsa(); A.tipo = 'isaRua'; A.rotina = true; A.vel = VEL_T; api.sumirV(A); A.ondeAtual = null; M.I = A; return A; }
    function someIsa() { const I = M.I; if (I && !I.oculto) { api.sumirV(I); I.andando = false; largar(I); I.ondeAtual = null; } }

    // ---- as poses (por cima do poseAtor)
    function poseColo(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.42; b.rotation.x = s * 0.06; usarCotovelo(b, 0, 0.8); } }
    function poseBracosCruzados(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.5; b.rotation.x = s * 0.32; usarCotovelo(b, 0, 1.55); } }
    // a videochamada: o celular na frente do rosto (braço direito), a outra mão gesticulando de vez em quando
    function poseVideo(A, m) { const t = (A.tC = (A.tC || 0) + 1 / 60); m.bracoD.rotation.z = 1.25; m.bracoD.rotation.x = 0.28; usarCotovelo(m.bracoD, 0, 1.55); const g = Math.max(0, Math.sin(t * 0.9)) * 0.5; m.bracoE.rotation.z = 0.4 + g; usarCotovelo(m.bracoE, 0, 0.8 + g); if (m.cabecaLigada) usarCabeca(m, -0.05); }
    // o celular baixo, olhando a tela (a Isa mandando foto)
    function poseCelular(A, m) { m.bracoD.rotation.z = 0.85; m.bracoD.rotation.x = 0.2; usarCotovelo(m.bracoD, 0, 1.2); m.bracoE.rotation.z = 0.75; m.bracoE.rotation.x = -0.2; usarCotovelo(m.bracoE, 0, 1.2); if (m.cabecaLigada) usarCabeca(m, -0.3); }
    // as mãos na cintura (esperando o ônibus, impaciente)
    function poseCintura(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.55; b.rotation.x = -s * 0.25; usarCotovelo(b, 0, 1.7); } }
    // de mão dada (o braço do lado do par, meio esticado para baixo)
    function poseMao(lado) { return (A, m) => { const b = lado === 'D' ? m.bracoD : m.bracoE; b.rotation.z = 0.12; b.rotation.x = (lado === 'D' ? 1 : -1) * 0.22; usarCotovelo(b, 0, 0.1); }; }
    // o corte no manequim (a mesma pose da barbearia: a tesoura na altura da cabeça e o pente segurando a mecha)
    function poseCorta(A, m) { const t = (A.tC = (A.tC || 0) + 1 / 60); m.bracoD.rotation.z = 1.15 + Math.sin(t * 2.2) * 0.08; m.bracoD.rotation.x = -0.18; m.bracoE.rotation.z = 1.05 + Math.sin(t * 1.7 + 1) * 0.06; m.bracoE.rotation.x = 0.22; usarCotovelo(m.bracoD, 0.12, 0.75 + Math.abs(Math.sin(t * 11)) * 0.12); usarCotovelo(m.bracoE, -0.12, 0.7); }
    // a guitarra no colo: a mão esquerda no braço do instrumento, a direita batendo nas cordas
    function poseGuitarra(A, m) { const t = (A.tC = (A.tC || 0) + 1 / 60); m.bracoE.rotation.z = 1.05; m.bracoE.rotation.x = -0.5; usarCotovelo(m.bracoE, 0, 0.9); m.bracoD.rotation.z = 0.62; m.bracoD.rotation.x = 0.3; usarCotovelo(m.bracoD, 0, 1.0 + Math.abs(Math.sin(t * 9)) * 0.28); if (m.cabecaLigada) usarCabeca(m, -0.18 + Math.sin(t * 4.5) * 0.06); }
    function poseMexe(A, m) { const t = (A.tC = (A.tC || 0) + 1 / 60); m.bracoD.rotation.z = 1.0 + Math.sin(t * 3.2) * 0.12; m.bracoD.rotation.x = Math.cos(t * 3.2) * 0.18; usarCotovelo(m.bracoD, 0, 1.0); m.bracoE.rotation.z = 0.55; usarCotovelo(m.bracoE, 0, 1.4); }
    // nervoso (as cenas): esfrega a nuca
    function poseNuca(A, m) { const t = (A.tC = (A.tC || 0) + 1 / 60); m.bracoD.rotation.z = 2.55; m.bracoD.rotation.x = 0.2 + Math.sin(t * 5) * 0.08; usarCotovelo(m.bracoD, 0, 2.0); m.bracoE.rotation.z = 0.15; usarCotovelo(m.bracoE, 0, 0.2); if (m.cabecaLigada) usarCabeca(m, -0.2); }
    // o Careca: os braços abertos, ameaçando · o Dentinho: as mãos no bolso do moletom
    function poseAmeaca(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.35; b.rotation.x = s * -0.35; usarCotovelo(b, 0, 0.5); } }
    function poseBolso(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.48; b.rotation.x = s * 0.18; usarCotovelo(b, 0, 1.25); } }
    function poseSegura(A, m) { m.bracoD.rotation.z = 0.95; m.bracoD.rotation.x = 0.1; usarCotovelo(m.bracoD, 0, 0.9); m.bracoE.rotation.z = 0.2; usarCotovelo(m.bracoE, 0, 0.2); }
    function poseAbraco(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.95; b.rotation.x = s * 0.12; usarCotovelo(b, 0, 1.25); } }   // (segurando o braço do outro: o abraço de lado)
    function poseAceno(A, m) { const t = (A.tC = (A.tC || 0) + 1 / 60); m.bracoD.rotation.z = 2.7; m.bracoD.rotation.x = Math.sin(t * 7) * 0.25; usarCotovelo(m.bracoD, 0, 0.5); m.bracoE.rotation.z = 0.15; usarCotovelo(m.bracoE, 0, 0.1); }

    // ================================================================ todo quadro
    function tick(dt) {
      const s = S(); if (!s || !s.dados) return;
      if (M.cena) { esconderZona(); return; }
      M.tAg -= dt;
      if (M.tAg <= 0) { M.tAg = 1; try { checarCompromissos(); } catch (e) { if (!M.erroC) { M.erroC = true; console.warn('[Toninho] compromissos:', e); } } }
      if (s.dentro) { if (M.A && !M.A.oculto) some(); someDentinho();
        if (M.reservaBarb && !M.cena && s.dentro.nome === 'barbearia' && s.modo === 'livre') { const k = M.reservaBarb; M.reservaBarb = null; M.cenaBarb = true; (k === '30' ? cena30 : cena60)().catch((e) => console.warn('[Toninho] cena ' + k + ':', e)); return; }   // (7.6.21) a cena ao entrar
        try { tickDentro(dt); } catch (e) { if (!M.erroD) { M.erroD = true; console.warn('[Toninho] casa:', e); } } return; }
      try { tickDentinho(dt); } catch (e) { if (!M.erroR) { M.erroR = true; console.warn('[Toninho] Dentinho:', e); } }
      const e = estadoAgora();
      if (M.banq && e.onde !== 'almoco') { soltar(M.banq); M.banq = null; }   // ele leva o banquinho para dentro
      if (M.toalha && e.onde !== 'piq') { const J = s.jog; if (Math.hypot(J.x - PIQ.x, J.z - PIQ.z) > 20 || !domingo()) tirarToalha(); }   // a toalha some longe da vista
      if (e.onde === 'casa' || e.onde === 'barbearia' || e.onde === 'barbNoite') { some(); return; }
      const A = ator(roupaDe(e)); A.ctx = e.onde === 'anda' ? 'anda' : e.onde;
      tickToninho(A, e, dt);
      try { tickIsa(A, e, dt); } catch (er) { if (!M.erroI) { M.erroI = true; console.warn('[Toninho] Isa:', er); } }
    }
    function tickToninho(A, e, dt) {
      const s = S();
      if (A.fala) { A.andando = false; return; }
      if (A.ondeAtual !== e.onde) { A.ondeAtual = e.onde; largar(A); chao(A); }
      const J = s.jog, perto = Math.hypot(J.x - A.x, J.z - A.z) < 3.2;
      if (e.onde === 'anda') {
        if (!e.R) { some(); return; }
        const p = A.oculto ? api.pontoNaRota(e.R, e.k) : api.pontoComDesvio(A, e.R, e.k, true, VEL_T, dt);
        if (A.oculto) { api.surgirV(A, p.x, p.z, p.yaw); A.atrasoM = 0; A.offDJ = 0; registrarFala(A); }
        A.x = p.x; A.z = p.z; A.yawAlvo = p.yaw; A.andando = true; A.correndo = !!p.pressa; A.vel = VEL_T; A.yawRota = p.yaw;
        const Pc = portaC(); if (Pc && Math.hypot(A.x - Pc.porta.x, A.z - Pc.porta.z) < 2.0) { try { api.portaCasa(Pc.C, 1.2); } catch (er) { /* sem porta */ } }
        for (const L0 of [lugar(e.de), lugar(e.para)]) if (L0 && L0.porta && Math.hypot(A.x - L0.x, A.z - L0.z) < 2.4) { try { api.abrirPorta(L0.porta, 1.0); } catch (er) { /* nada */ } }
        const chegaPorta = (id) => { const L0 = lugar(id); return L0 && L0.porta && Math.hypot(A.x - L0.x, A.z - L0.z) < 0.35; };
        if ((Pc && Math.hypot(A.x - Pc.dentro.x, A.z - Pc.dentro.z) < 0.45) || (e.k > 0.98 && chegaPorta(e.para)) || (e.k < 0.02 && chegaPorta(e.de))) { some(); return; }
        A.poseFn = isaJunto() && M.I && !M.I.oculto ? poseMao('D') : null;
        return;
      }
      const L0 = lugar(e.onde); if (!L0) { some(); return; }
      if (A.oculto) { api.surgirV(A, L0.x, L0.z, L0.yaw || 0); registrarFala(A); }
      const olhaJog = (yaw0) => (perto ? yawPara(J.x - A.x, J.z - A.z) : yaw0);
      if (L0.banco) {                                                     // o almoço, a videochamada, o domingo de tarde (o banco da praça)
        let a = L0.a; if (a && a.ocupado && a.ocupado !== A && e.onde === 'video' && L0.a2 && (!L0.a2.ocupado || L0.a2.ocupado === A)) a = L0.a2;   // (sozinho: qualquer lugar livre do banco)
        if (a && !A.sentado) { if (a.ocupado && a.ocupado !== A) { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(L0.yaw); A.poseFn = e.onde === 'video' && !perto ? poseVideo : null; if (e.onde === 'video' && !A.cel) A.cel = naPonta(A, 'D', celularMesh()); return; } sentarA(A, a); A.assentoUsado = a; a.ocupado = A; }
        if (e.onde === 'video') { if (!A.cel) A.cel = naPonta(A, 'D', celularMesh()); A.cel.visible = !perto; A.poseFn = perto ? null : poseVideo; }
        else A.poseFn = perto ? null : poseColo;
        return;
      }
      if (L0.banquinho) {                                                 // o almoço: o banquinho vermelho e o sanduíche
        if (!M.banq) { const g = G(); g.box(0.36, 0.04, 0.36, '#c8352b', 0, 0.42, 0); for (const [a, b] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) g.box(0.04, 0.42, 0.04, '#a82a2a', a, 0, b); M.banq = malha(g); M.banq.position.set(L0.x, api.altura(L0.x, L0.z), L0.z); grupoCidade().add(M.banq); }
        if (!A.sentado) sentarEm(A, L0.x, L0.z, L0.yaw, 0.46, api.altura(L0.x, L0.z));
        A.yawAlvo = L0.yaw; if (!A.lanche) A.lanche = naPonta(A, 'D', lancheMesh()); A.lanche.visible = !perto; A.comendo = perto ? 0 : (Math.sin((A.t || 0) * 0.45) > -0.3 ? 1 : 0); A.poseFn = null;
        return;
      }
      if (L0.piq) {                                                       // o piquenique: sentados na toalha
        if (!M.toalha) { M.toalha = toalhaMesh(); M.toalha.position.set(PIQ.x, api.altura(PIQ.x, PIQ.z) + 0.01, PIQ.z - 0.35); grupoCidade().add(M.toalha); }
        if (!A.sentado) { sentarEm(A, L0.x, L0.z, L0.yaw, 0.17, api.altura(L0.x, L0.z)); A.chao = true; }
        A.yawAlvo = L0.yaw; A.poseFn = poseColo; return;
      }
      A.x = L0.x; A.z = L0.z; chao(A); A.andando = false;
      if (e.onde === 'feira') { if (!A.sacola) A.sacola = naPonta(A, 'E', sacolaMesh()); A.yawAlvo = olhaJog(L0.yaw); A.poseFn = null; return; }
      if (e.onde === 'pontoT' || e.onde === 'pontoV') { A.yawAlvo = olhaJog(isaJunto() ? yawPara(L0.isa.x - A.x, L0.isa.z - A.z) : L0.yaw); A.poseFn = perto ? null : (isaJunto() ? null : (M.isaAceno ? poseAceno : poseCintura)); return; }
      if (e.onde === 'portaB') { A.yawAlvo = olhaJog(L0.yaw); A.poseFn = perto ? null : poseBracosCruzados; return; }
      A.yawAlvo = olhaJog(L0.yaw != null ? L0.yaw : A.yaw); A.poseFn = null;
    }
    function tirarToalha() { if (M.toalha) { soltar(M.toalha); M.toalha = null; } }

    // ================================================================ A ISA (o domingo): desce do ônibus das 9h30 e sobe no das 17h30
    
    const domingo = () => dsDe(dia()) === 6;
    // junto do Toninho agora? (o ônibus pode atrasar a chegada e adiantar a ida: M.isaD / M.isaS)
    function isaJunto() {
      if (!domingo()) return false; const n = dia(), h = dd().hora;
      if (M.isaS === n || h >= H_SOBE + 0.75) return false;
      return M.isaD === n || h >= H_DESCE + 0.35;
    }
    function viagensLinha() {
      if (!domingo() || !S().rede) return [];
      return [{ quem: 'isa', tipo: 'desce', h: H_DESCE }, { quem: 'isa', tipo: 'sobe', h: H_SOBE }];
    }
    function passoAte(A, alvo, dt, vel) {                                 // anda reto até o alvo (true: chegou) · o jogador na frente: espera
      const dx = alvo.x - A.x, dz = alvo.z - A.z, d = Math.hypot(dx, dz), J = S().jog;
      if (d < 0.08) { A.andando = false; return true; }
      const v = vel || VEL_T * 0.8, p = Math.min(d, v * dt), nx = A.x + dx / d * p, nz = A.z + dz / d * p;
      if (J && Math.hypot(J.x - nx, J.z - nz) < 0.55) { A.andando = false; return false; }
      A.x = nx; A.z = nz; A.y = api.altura(nx, nz); A.yawAlvo = yawPara(dx, dz); A.andando = true; A.correndo = false; A.vel = v;
      return false;
    }
    function tickIsa(A, e, dt) {
      if (!domingo()) { someIsa(); return; }
      const n = dia(), h = dd().hora, Lh = api.linha, L0p = lugar('pontoT');
      // ---- a CHEGADA (o ônibus das 9h30): dentro do ônibus até ele parar; aí desce pela porta e vem para o lado dele
      if (M.isaD !== n && !(h >= H_DESCE + 0.35)) {
        if (h < H_DESCE - 0.3 || !Lh || e.onde !== 'pontoT') { someIsa(); if (h >= H_DESCE && e.onde !== 'pontoT') M.isaD = n; return; }
        if (M.isaDescendo) {
          const I = M.I; if (!I || I.oculto) { M.isaDescendo = false; M.isaD = n; return; }
          if (I.fala) { I.andando = false; return; }
          if (passoAte(I, L0p.isa, dt)) { M.isaDescendo = false; M.isaD = n; I.yawAlvo = L0p.isa.yaw; }
          return;
        }
        const st = Lh.estado('isa', 'desce', H_DESCE);
        if (st === 'vem') { someIsa(); return; }
        if (st === 'parado') { const I = atorIsa(), D = Lh.porta(); api.surgirV(I, D.x, D.z, yawPara(L0p.isa.x - D.x, L0p.isa.z - D.z)); registrarIsa(I); I.ondeAtual = 'desce'; M.isaDescendo = true; Lh.feito('isa', 'desce', H_DESCE); return; }
        if (h >= H_DESCE) M.isaD = n; else { someIsa(); return; }
      }
      // ---- a IDA (o das 17h30): no ponto, quando a porta abre ela vai até lá e entra
      if (M.isaS === n) { someIsa(); if (e.onde === 'pontoV') M.isaAceno = h < H_SOBE + 0.3; else M.isaAceno = false; return; }
      if (M.isaEntrando || (e.onde === 'pontoV' && h >= H_SOBE - 0.45 && Lh)) {
        const st = Lh.estado('isa', 'sobe', H_SOBE), I = M.I;
        if (M.isaEntrando || st === 'parado') {
          if (!I || I.oculto) { M.isaEntrando = false; M.isaS = n; return; }
          Lh.esperando('isa', 'sobe', H_SOBE);
          if (!M.isaEntrando) { M.isaEntrando = true; largar(I); I.ondeAtual = 'sobe'; if (A) { A.poseFn = poseAceno; } }
          if (I.fala) { I.andando = false; return; }
          if (passoAte(I, Lh.porta(), dt)) { someIsa(); M.isaEntrando = false; M.isaS = n; Lh.feito('isa', 'sobe', H_SOBE); }
          return;
        }
        if (e.onde === 'pontoV' && I && !I.oculto && (st === 'vem' || st === null) && h < H_SOBE + 0.6) Lh.esperando('isa', 'sobe', H_SOBE);   // ela está no ponto: o ônibus ainda passa (mesmo atrasado, com o outro ônibus no caminho)
        else if ((st === 'feito' || st === 'foi' || st === null) && h >= H_SOBE + 0.05) { const vis = I && !I.oculto, J = S().jog; if (!vis || Math.hypot(J.x - I.x, J.z - I.z) > 25 || h >= H_SOBE + 0.6) { someIsa(); M.isaS = n; return; } }
      }
      if (!isaJunto() || !A || A.oculto) { someIsa(); return; }
      // ---- JUNTO DELE: andando do lado (um passo atrás, à direita) ou no lugar dela em cada parada
      const I = atorIsa(); I.ctx = e.onde === 'anda' ? 'anda' : e.onde;
      if (I.fala) { I.andando = false; return; }
      if (I.ondeAtual !== e.onde) { I.ondeAtual = e.onde; largar(I); }
      if (e.onde === 'anda') {
        const yaw = A.yawRota != null ? A.yawRota : A.yaw, ux = Math.cos(yaw), uz = -Math.sin(yaw), rx = uz, rz = -ux;   // (rx, rz): a direita de quem anda
        const x = A.x - ux * 0.25 + rx * 0.62, z = A.z - uz * 0.25 + rz * 0.62;
        if (I.oculto) { api.surgirV(I, x, z, yaw); registrarIsa(I); }
        I.x = x; I.z = z; chao(I); I.yawAlvo = yaw; I.andando = A.andando; I.correndo = false; I.vel = VEL_T;
        I.poseFn = poseMao('E'); return;
      }
      const L0 = lugar(e.onde); if (!L0) { someIsa(); return; }
      const J = S().jog, perto = Math.hypot(J.x - I.x, J.z - I.z) < 3.2;
      if (L0.banco) {
        const a = L0.a2; if (I.oculto) { api.surgirV(I, a ? a.x : L0.x + 0.6, a ? a.z : L0.z, L0.yaw); registrarIsa(I); }
        if (a && !I.sentado) { if (a.ocupado && a.ocupado !== I) { I.x = a.x + Math.cos(a.yaw) * 0.6; I.z = a.z - Math.sin(a.yaw) * 0.6; chao(I); I.andando = false; return; } sentarA(I, a); I.assentoUsado = a; a.ocupado = I; }
        I.poseFn = perto ? null : poseColo; return;
      }
      const p = L0.isa || { x: L0.x + 0.7, z: L0.z, yaw: L0.yaw };
      if (I.oculto) { api.surgirV(I, p.x, p.z, p.yaw); registrarIsa(I); }
      if (L0.piq) { if (!I.sentado) { sentarEm(I, p.x, p.z, p.yaw, 0.17, api.altura(p.x, p.z)); I.chao = true; } I.yawAlvo = p.yaw; I.poseFn = poseColo; return; }
      I.x = p.x; I.z = p.z; chao(I); I.andando = false;
      if (e.onde === 'feira' && !I.flores) I.flores = naPonta(I, 'D', floresMesh());
      I.yawAlvo = perto ? yawPara(J.x - I.x, J.z - I.z) : p.yaw; I.poseFn = null;
    }

    // ================================================================ O DENTINHO RONDANDO (sexta, 18h–19h, entre a cena 30 e a 100)
    function rondaAgora() { const f = faseD(), h = dd().hora; return (f === 'devendo' || f === 'quase') && dsDe(dia()) === 4 && h >= 17.9 && h < 19.2; }
    function someDentinho() { const D = M.D; if (D) { try { api.descartarPessoa(D); } catch (e) { /* nada */ } M.D = null; const s = S(); if (s && s.falantesExtra && s.falantesExtra.dentinho && s.falantesExtra.dentinho.A === D) delete s.falantesExtra.dentinho; } }
    function tickDentinho(dt) {
      const quer = rondaAgora(), J = S().jog, D = M.D;
      const longe = (x, z) => Math.hypot(J.x - x, J.z - z) > 22;
      if (!quer) { if (D && (longe(D.x, D.z) || dd().hora >= 19.6 || dsDe(dia()) !== 4)) someDentinho(); return; }   // vai embora longe da vista (ou de vez, mais tarde)
      if (!D) { if (!longe(RONDA.x, RONDA.z)) return; const V = criarDentinho(true); V.tipo = 'parado'; V.x = RONDA.x; V.z = RONDA.z; chao(V); V.yaw = V.yawAlvo = yawPara(-1, 0.85); V.poseFn = poseBolso; M.D = V; registrarExtra('dentinho', V, T(TX.dentinho), 2); return; }
      if (D.fala) return;
      const perto = Math.hypot(J.x - D.x, J.z - D.z) < 3.0; D.yawAlvo = perto ? yawPara(J.x - D.x, J.z - D.z) : yawPara(-1, 0.85);
    }

    // ================================================================ CONVERSAR
    function alvos(v) {
      const s = S(); if (M.cena || s.dentro) return;
      const t = TO(), h = dd().hora, Pc = portaC(), e = estadoAgora();
      if (Pc && (t.oi || conheceu())) v.push({ x: Pc.C.sx, z: Pc.C.sz, r: 1.3, txt: T(TX.entrarCasa), fn: entrarCasa, y: 2.8 });
      const D = M.D; if (D && !D.fala) v.push({ x: D.x, z: D.z, r: 1.8, txt: T(TX.falarDentinho), fn: () => falarRonda(D), y: 2.6 });
      const A = M.A; if (!A || A.oculto || A.fala) return;
      const I = M.I, comIsa = I && !I.oculto && !I.fala && isaJunto() && !M.isaEntrando && !M.isaDescendo;
      const yA = A.sentado ? 2.0 : 2.7;
      if (A.ctx === 'domB' && comIsa && pendente100() && h >= 15.1 && A.sentado) v.push({ x: A.x, z: A.z, r: 2.6, txt: T(TX.falar), fn: cena100, y: yA, pri: true });   // (7.6.21) a cena 100: qualquer domingo à tarde, no banco
      else v.push({ x: A.x, z: A.z, r: 2.1, txt: T(TX.falar), fn: () => conversar(A.ctx || 'anda', A), y: yA, pri: true });
      if (comIsa && t.isaOi) v.push({ x: I.x, z: I.z, r: 1.9, txt: T(TX.falarIsa), fn: () => conversarIsa(I), y: I.sentado ? 2.0 : 2.6, pri: true });
    }
    async function falarRonda(D) {
      const J = S().jog; D.fala = true; D.yawAlvo = yawPara(J.x - D.x, J.z - D.z);
      try { await fala('dentinho', tt(DENTINHO.ronda[(M.rondaI = ((M.rondaI | 0) + 1)) % 2])); } finally { Dialogo.esconder(); D.fala = false; }
    }
    const namorando = () => { const q = (f) => { try { return !!(api[f] && api[f]()); } catch (e) { return false; } }; return q('namorandoLucia') || q('namorandoJulia') || q('namorandoJoao') || q('namorandoCarla') || q('namorandoRosa') || ['cadu', 'violeta', 'indigo', 'breno', 'ravi', 'estela', 'helinho', 'naia', 'maite'].some((k) => dd()[k] && dd()[k].namorando); };
    // a fala REATIVA: o que está acontecendo na cidade (cada uma uma vez só)
    function reacao() {
      const t = TO(), d = dd(), R = t.reage || (t.reage = {}), n = dia();
      const fds = (q) => { try { return !!q(); } catch (e) { return false; } };
      const Bm = api.barbeariaMod ? api.barbeariaMod() : null, PREM = Bm ? (Bm.CORTES_PREMIUM || []).concat(Bm.BARBAS_PREMIUM || []).map((c) => c.nome) : [];
      const L = [
        ['corte', fds(() => { const b = d.barbearia; return b && (b.cortes || []).concat(b.barbas || []).some((c) => PREM.includes(c)); })],
        ['cadu', fds(() => d.cadu && d.cadu.cena100)],
        ['carla', fds(() => d.carla && d.carla.loja)],
        ['namoro', namorando()],
        ['presente', fds(() => d.pro && d.pro.presente)],
        ['racha', fds(() => { const p = (d.partidas || [])[d.partidas.length - 1]; return p && p.venceu && n - p.dia <= 1; })],
      ];
      for (const [k, cond] of L) if (cond && !R[k]) { R[k] = n; return tt(REAGE[k]); }
      if (S().clima && S().clima.estado === 'chuva' && R.chuva !== n) { R.chuva = n; return tt(REAGE.chuva); }
      return null;
    }
    // o "oi" de cada lugar (às vezes o humor da dívida no lugar dele)
    function oiAgora(ctx) {
      const f = faseD();
      if (OI_FASE[f] && Math.random() < 0.4) return tt(pk(OI_FASE[f]));
      const k = ctx === 'almoco' ? 'almoco' : ctx === 'video' ? 'video' : ctx === 'pontoT' ? 'pontoT' : ctx === 'pontoV' ? 'pontoVolta' : ctx === 'portaB' ? 'portaB' : (ctx === 'feira' || ctx === 'piq' || ctx === 'domB' || ctx === 'cenaP') ? 'domingo' : 'anda';
      return tt(pk(OI[k] || OI.anda));
    }
    // os AVISOS dos corações: o primeiro que ainda não foi dito (um por conversa)
    function avisoPendente() { const t = TO(), v = valT(); if (api.Amizade.estado('toninho') === 'neg' || api.Amizade.estado('toninho') === 'corte') return null; for (const m of MARCOS) if (v >= m.v && !(t.avisos || {})[m.k]) return m; return null; }
    const RECADO_AVISO = {
      desconto: X('Desconto de {1}% na Barbearia do Toninho!', '{1}% off at Toninho’s Barbershop!', '¡{1}% de descuento en la Barbería de Toninho!', 'Sconto del {1}% dal Barbiere Toninho!', '{1} % de remise au salon de Toninho !'),
      cortes: X('Novos cortes PREMIUM na barbearia!', 'New PREMIUM haircuts at the barbershop!', '¡Nuevos cortes PREMIUM en la barbería!', 'Nuovi tagli PREMIUM dal barbiere!', 'Nouvelles coupes PREMIUM au salon !'),
      barbas: X('Novas barbas e bigodes PREMIUM na barbearia!', 'New PREMIUM beards and mustaches at the barbershop!', '¡Nuevas barbas y bigotes PREMIUM en la barbería!', 'Nuove barbe e baffi PREMIUM dal barbiere!', 'Nouvelles barbes et moustaches PREMIUM au salon !'),
    };
    function recado(txt) { if (api.recado) api.recado(txt); else { api.aviso(txt); setTimeout(() => { if (S()) api.aviso(''); }, 2800); } }
    function marcarAviso(m) {
      const t = TO(); (t.avisos || (t.avisos = {}))[m.k] = dia(); gravar();
      recado(m.desconto ? T(RECADO_AVISO.desconto).split('{1}').join(String(Math.round(m.desconto * 100))) : T(RECADO_AVISO[m.k]));
      try { if (api.somDinheiro) api.somDinheiro(); } catch (e) { /* sem som */ }
    }
    // ctx: 'anda' | 'almoco' | 'video' | 'portaB' | 'pontoT' | 'pontoV' | 'feira' | 'piq' | 'domB' | 'cenaP' | 'casa' (lá dentro)
    async function conversar(ctx, A) {
      const s = S(), d = dd(), J = s.jog, t = TO();
      registrarFala(A); A.fala = true; A.andando = false;
      if (!A.sentado) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
      J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
      const poseAntes = A.poseFn; if (A.poseFn) A.poseFn = null;
      for (const k of ['lanche', 'cel']) if (A[k]) A[k].visible = false;
      const Ip = M.I && !M.I.oculto && !M.I.fala && ctx !== 'casa' ? M.I : null; if (Ip) { Ip.fala = true; Ip.andando = false; }   // (a Isa espera do lado)
      try {
        const I = M.I;
        if (ctx !== 'casa' && I && !I.oculto && isaJunto() && !t.isaOi && !M.isaEntrando && !M.isaDescendo && api.Amizade.estado('toninho') !== 'corte') { await apresentacao(A, I); return; }
        if (ctx !== 'casa' && !t.oi && !conheceu()) { for (const l of PRIMEIRA) await fala('toninho', tt(l)); t.oi = true; api.papoAmizade('toninho', 2); api.revelarCasaNPC('toninho'); gravar(); return; }
        if (!t.oi) { t.oi = true; api.revelarCasaNPC('toninho'); }
        const ab = api.falaAmizade('toninho');
        if (ab && ab.est === 'corte') { if (ab.l) await fala('toninho', ab.l); return; }
        const av = avisoPendente();
        if (av) { await fala('toninho', tt(AVISO[av.k])); marcarAviso(av); }
        else if (pendente100() && !t.dica100) { t.dica100 = dia(); await fala('toninho', tt(DICA100)); }   // (7.6.21) onde e quando é a cena 100
        else {
          const re = ab && ab.est === 'neg' ? null : reacao();
          if (ab && ab.l && ab.est !== 'amigo') await fala('toninho', ab.l);
          else if (re) await fala('toninho', re);
          else if (ctx === 'casa') { /* em casa o oi é o do canto dele (conversarCasa) */ }
          else { const vistos = d.toninhoOi || (d.toninhoOi = {}), k = dia() + ':' + ctx; for (const q of Object.keys(vistos)) if (!q.startsWith(dia() + ':')) delete vistos[q]; if (!vistos[k]) { vistos[k] = 1; await fala('toninho', oiAgora(ctx)); } else if (ab && ab.l) await fala('toninho', ab.l); else await fala('toninho', oiAgora(ctx)); }
        }
        const ops = [['papo', T(TX.conversar)]]; api.opcoesExtra('toninho', ops); ops.push(['tchau', T(TX.tchau)]);   // (8.11.0)
        const r = await Escolha.mostrar(tt(TX.oQue), ops.map((q) => q[1])); Dialogo.esconder();
        if ((ops[r] || [])[0] === 'papo') await papo(); else await api.opExtra((ops[r] || [])[0], 'toninho', A);
      } finally {
        Dialogo.esconder(); A.fala = false; if (Ip) Ip.fala = false; if (!M.cena && A.poseFn == null && poseAntes) A.poseFn = poseAntes;
        api.gravar(d.ponto || 'chegada');
      }
    }
    async function papo() {
      const t = TO(), us = t.papo || (t.papo = {}), f = faseD();
      if (await api.recusaPapo('toninho')) return;
      const L = [PAPOS[f]].concat(PAPOS.sempre);
      const i = (us[f] | 0) % L.length; us[f] = (us[f] | 0) + 1;
      const Q = L[i];
      await fala('toninho', tt(Q.p));
      const r = await Escolha.mostrar(tt(Q.p), Q.ops.map((q) => tt(q[0])).concat([tt(Q.c[0])]));
      if (r === Q.ops.length) { await api.falaGrossa('toninho', 'toninho', tt(Q.c[0]), tt(Q.c[1])); return; }
      const Rr = Q.ops[r] || Q.ops[0]; await fala('jog', tt(Rr[0])); await fala('toninho', tt(Rr[1]));
      api.papoAmizade('toninho', 2);
    }
    // ---- a ISA: a APRESENTAÇÃO (a primeira conversa com os dois juntos) e as falas dela
    async function apresentacao(A, I) {
      const t = TO(), J = S().jog;
      registrarIsa(I); I.fala = true; I.andando = false; const pI = I.poseFn; I.poseFn = null;
      if (!I.sentado) I.yawAlvo = yawPara(J.x - I.x, J.z - I.z);
      try {
        await fala('toninho', tt(ISA.t1));
        if (!A.sentado) A.yawAlvo = yawPara(I.x - A.x, I.z - A.z);
        await fala('isa', tt(ISA.i1));
        if (!A.sentado) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
        const q = tt(ISA.i2); await fala('isa', q);
        const ops = [tt(ISA.o1), tt(ISA.o2), tt(ISA.o3)];
        const r = await Escolha.mostrar(q, ops); await fala('jog', ops[r]);
        if (r === 0) { await fala('isa', tt(ISA.r1)); await fala('toninho', tt(ISA.r1t)); }
        else if (r === 1) await fala('isa', tt(ISA.r2));
        else { await fala('isa', tt(ISA.r3)); await fala('toninho', tt(ISA.r3t)); }
        await fala('isa', tt(ISA.i3));
        t.isaOi = true; t.oi = true; api.revelarCasaNPC('toninho'); api.papoAmizade('toninho', 2); gravar();
      } finally { Dialogo.esconder(); I.fala = false; if (I.poseFn == null) I.poseFn = pI; }
    }
    async function conversarIsa(I) {
      const t = TO(), J = S().jog; registrarIsa(I); I.fala = true; I.andando = false; const pI = I.poseFn; I.poseFn = null;
      const At = M.A && !M.A.oculto && !M.A.fala ? M.A : null; if (At) { At.fala = true; At.andando = false; }   // (o Toninho espera do lado)
      if (!I.sentado) I.yawAlvo = yawPara(J.x - I.x, J.z - I.z);
      J.yawAlvo = yawPara(I.x - J.x, I.z - J.z);
      try {
        if (faseD() === 'livre' && !t.isaLivre) { t.isaLivre = true; await fala('isa', tt(ISA.livre)); if (M.A && !M.A.oculto) { registrarFala(M.A); await fala('toninho', tt(ISA.toni)); } }
        else { const i = (t.isaPapo | 0) % ISA.papos.length; t.isaPapo = (t.isaPapo | 0) + 1; await fala('isa', tt(ISA.papos[i])); }
        gravar();
      } finally { Dialogo.esconder(); I.fala = false; if (At) At.fala = false; if (I.poseFn == null) I.poseFn = pI; }
    }

    // ================================================================ A BARBEARIA (o barbearia.js pergunta)
    //   aberta = ele está lá dentro pela agenda (sem o toninho.js, o barbearia.js volta para as 8h–20h)
    function barbeariaAberta() { try { return !M.cena && estadoAgora().onde === 'barbearia'; } catch (e) { return true; } }
    function rotuloFechada() {
      const n = dia(), h = dd().hora, k = n + ':' + Math.floor(h * 20) + ':' + M.agVer;
      if (M.horCache && M.horCache.k === k) return M.horCache.t;
      let txt = '';
      try {
        const e = estadoAgora(), ate = (x) => (x === 'almoco');
        if (e.onde === 'almoco' || (e.onde === 'anda' && (ate(e.de) || ate(e.para)))) txt = T(TX.almoco);
        else {
          const hoje = horariosBarb(n).find((p) => p[0] > h - 0.01);
          if (hoje) txt = hoje[0] - h < 0.35 && e.onde === 'anda' && e.para === 'barbearia' ? T(TX.chegando) : T(TX.fechadaAgora).split('{0}').join(fmtH(Math.ceil(hoje[0] * 12) / 12));
          else for (let k2 = 1; k2 <= 7; k2++) {
            const L = horariosBarb(n + k2); if (!L.length) continue;
            txt = T(TX.fechadaDia).split('{0}').join(k2 === 1 ? T(TX.amanha) : T(DIAS[dsDe(n + k2)])).split('{1}').join(fmtH(Math.ceil(L[0][0] * 12) / 12)); break;
          }
          agendaDoDia(n);                                                // (a agenda guardada volta a ser a de hoje)
        }
      } catch (er) { txt = ''; }
      if (!txt) txt = T(TX.fechadaAgora).split('{0}').join('9h');
      M.horCache = { k, t: txt }; return txt;
    }
    function desconto() { const t = TO(), v = valT(); let d = 0; for (const m of MARCOS) if (m.desconto && (t.avisos || {})[m.k] && v >= m.v) d = Math.max(d, m.desconto); return d; }
    function liberado(tipo) { return !!(TO().avisos || {})[tipo]; }
    // o "oi" da barbearia: o aviso dos corações (se tiver) ou uma reativa; null = a fala de sempre da barbearia
    function falaNaBarbearia() {
      const av = avisoPendente(); if (av) { marcarAviso(av); return tt(AVISO[av.k]); }
      const t0 = TO(); if (pendente100() && !t0.dica100) { t0.dica100 = dia(); return tt(DICA100); }   // (7.6.21)
      if (api.Amizade.estado('toninho') === 'neg') return null;
      const f = faseD(); if (f !== 'antes' && Math.random() < 0.35) return tt(pk(OI_FASE[f]));
      return Math.random() < 0.5 ? reacao() : null;
    }
    const livre = () => faseD() === 'livre';
    function falaDentinho() { const t = TO(), i = (t.dentI | 0) % DENTINHO.barbearia.length; t.dentI = (t.dentI | 0) + 1; return tt(DENTINHO.barbearia[i]); }
    const cenaNaBarbearia = () => !!M.cenaBarb;

    // ================================================================ (7.6.21) SEM HORA MARCADA
    //   As cenas 30 e 60 vêm ao ENTRAR NA BARBEARIA aberta (com ele lá) depois dos corações, como a confeitaria da Lúcia aos 100: o
    //   barbearia.js pergunta reservarCenaBarbearia() e, se tiver cena, monta a barbearia sem o Toninho e sem música; o tick começa a
    //   cena. A 100 é no domingo à tarde, no banco da praça com a Isa (qualquer domingo; ele avisa numa conversa quando chega a hora).
    //   Nenhum convite com dia e hora: nada cai em cima de jogo. Uma cena por dia, no máximo.
    const ehMissaoT = (t) => !!t && /Toninho/.test(t);
    function limparMissaoT() { const s = S(); if (ehMissaoT(s.missao)) { s.missao = ''; api.recolherMissao(); api.definirMarca(null); } }
    function checarCompromissos() { /* (7.6.21) sem convites: as cenas vêm na barbearia e no domingo */ }
    const podeCena = () => { const t = TO(), e = api.Amizade.estado('toninho'); return !M.cena && t.cenaDia !== dia() && e !== 'corte' && e !== 'neg'; };
    function cenaPendenteBarbearia() {
      const t = TO(), v = valT(); if (!podeCena() || !barbeariaAberta()) return null;
      if (!t.cena30 && v >= 30) return '30';
      if (t.cena30 && !t.cena60 && v >= 60) return '60';
      return null;
    }
    function reservarCenaBarbearia() { const k = cenaPendenteBarbearia(); M.reservaBarb = k; return !!k; }
    const pendente100 = () => { const t = TO(); return podeCena() && !!t.cena60 && !t.cena100 && valT() >= 100; };
    const DICA100 = X('Chefe... o Dentinho mandou mensagem. Diz que quer conversar comigo, sozinho, sem o Careca. Vai ser no domingo à tarde, no banco da praça, com a Isa do meu lado. Aparece lá? Qualquer domingo, eu espero ele lá.', 'Boss... Dentinho texted me. Says he wants to talk to me, alone, without Baldie. It’ll be on Sunday afternoon, at the square bench, with Isa by my side. Will you come? Any Sunday, I’ll wait for him there.', 'Jefe... Dentinho me escribió. Dice que quiere hablar conmigo, solo, sin el Pelado. Va a ser el domingo a la tarde, en el banco de la plaza, con Isa a mi lado. ¿Vienes? Cualquier domingo, lo espero ahí.', 'Capo... Dentinho mi ha scritto. Dice che vuole parlarmi, da solo, senza il Pelato. Sarà domenica pomeriggio, sulla panchina della piazza, con Isa accanto a me. Vieni? Una domenica qualsiasi, lo aspetto lì.', 'Chef... Dentinho m’a écrit. Il veut me parler, seul, sans le Chauve. Ce sera le dimanche après-midi, sur le banc de la place, avec Isa à côté de moi. Tu viendras ? N’importe quel dimanche, je l’attends là-bas.');

    // ================================================================ AS CENAS
    function toninhoDaCena(roupa) { const A = ator(roupa, true); if (A.oculto) api.surgirV(A, A.x || 0, A.z || 0, A.yaw || 0); registrarFala(A); largar(A); A.tipo = 'cena'; return A; }
    function zerarCabeca(A) { const m = A && A.m; if (m && m.cabeca) { m.cabeca.rotation.x = 0; m.cabeca.rotation.y = 0; m.cabeca.rotation.z = 0; if (m.cabecaLigada) usarCabeca(m, 0); } }
    function soltarCena(A, tipo) { if (!A) return; largar(A); zerarCabeca(A); A.tipo = tipo || 'toninhoRua'; A.ondeAtual = null; }
    function soltarJog() { const J = S().jog; J.gesto = null; J.poseFn = null; zerarCabeca(J); J.sentado = false; J.chao = false; J.comendo = 0; }
    const escolher = (titulo, ops) => Escolha.mostrar(titulo, ops);
    const extras = [];
    function extra(A, x, z, yaw, chave, nome, voz) { A.tipo = 'cena'; A.x = x; A.z = z; chao(A); A.yaw = A.yawAlvo = yaw; if (chave) registrarExtra(chave, A, nome, voz); extras.push(A); return A; }
    function tirarExtras() { const s = S(); for (const V of extras.splice(0)) { try { largar(V); api.descartarPessoa(V); } catch (e) { /* nada */ } } if (s && s.falantesExtra) for (const k of ['dentinho', 'careca']) delete s.falantesExtra[k]; }
    const olhar = (A, B) => { A.yawAlvo = yawPara(B.x - A.x, B.z - A.z); };
    const virar = (P, x, z) => { P.yaw = P.yawAlvo = yawPara(x - P.x, z - P.z); };
    const trapaca = (P, B, c, k) => virar(P, B.x * (1 - k) + c.px * k, B.z * (1 - k) + c.pz * k);   // olha para B, mas meio virado para a câmera (marcação de teatro)
    const CAM_PORTA = { px: -0.2, py: 1.95, pz: -3.15, tx: 0.1, ty: 1.05, tz: 2.4 };   // (8.2.3) do fundo da barbearia: os dois de costas na frente e a PORTA no meio do quadro (antes quem entrava aparecia pela borda, colado na câmera)
    const CAM_PORTA_ANT = { px: -0.15, py: 1.65, pz: 1.55, tx: -0.15, ty: 1.2, tz: -0.8 }; void CAM_PORTA_ANT;                   // entradas e saídas fora de quadro: o plano a dois, eles olhando a porta (ninguém passa colado na lente)
    const posJ = (x, z) => { const J = S().jog; J.x = x; J.z = z; chao(J); J.sentado = false; J.andando = false; J.rota = null; return J; };

    // ---- 30: A COBRANÇA (ao entrar na barbearia aberta com 30 corações): o Dentinho e o Careca entram; "vai embora, chefe, são perigosos"
    async function cena30() {
      if (M.cena) return; const t = TO(), s = S(), J = s.jog; comecar(); M.cenaBarb = true;
      let A = null, D = null, Cc = null, jSaiu = false;
      try {
        if (!s.dentro || s.dentro.nome !== 'barbearia') throw new Error('fora da barbearia');
        await preto(true, 250);
        A = criarToninho('trabalho'); A.tipo = 'cena'; registrarFala(A); extras.push(A);
        A.x = 0.6; A.z = -0.9; A.y = 0; posJ(0.0, 2.9); J.y = 0; J.yaw = J.yawAlvo = Math.PI / 2;   // (8.2.3) o jogador entra pela porta; o Toninho está varrendo
        const vas = new THREE.Group(), Gv = G(); Gv.box(0.035, 1.35, 0.035, '#a87844', 0, -0.95, 0); Gv.box(0.12, 0.16, 0.34, '#e8c050', 0, -1.1, 0); vas.add(malha(Gv)); Dr().naMao(A, 'D', vas, { rz: -0.35 }); const varre = (Q, m) => { const w = Math.sin((Q.t || 0) * 3.2); m.bracoD.rotation.z = 0.75; m.bracoD.rotation.x = 0.28 + w * 0.16; usarCotovelo(m.bracoD, 0, 0.35); m.bracoE.rotation.z = 0.85; m.bracoE.rotation.x = -0.45 + w * 0.12; usarCotovelo(m.bracoE, 0, 0.75); m.corpo.rotation.z = -0.1; usarCabeca(m, -0.2); }; A.poseFn = varre;
        const tres4 = () => { A.yaw = A.yawAlvo = yawPara(-0.75, 0.9); J.yaw = J.yawAlvo = yawPara(0.75, 0.9); };   // de 3/4: um para o outro e para a câmera
        A.yaw = A.yawAlvo = -Math.PI / 2 + 0.4;
        const CAM_2 = { px: -0.15, py: 1.65, pz: 1.55, tx: -0.15, ty: 1.2, tz: -0.8 }, CAM_W = { px: -1.6, py: 2.1, pz: 2.8, tx: 0.9, ty: 1.1, tz: -0.2 };
        cam({ px: -2.2, py: 2.2, pz: 2.5, tx: 0.3, ty: 0.95, tz: -0.4, para: { px: -1.7, py: 1.9, pz: 2.0, tx: 0.0, ty: 1.05, tz: -0.7 }, ms: 3600 }); const entraJ = andar(J, [[-0.9, -0.7]], 1.5);
        await preto(false, 600); await entraJ; A.poseFn = null; soltar(vas); tres4(); await esperar(350);
        await fala('toninho', tt(X('Opa, chefe! Que bom que é você. Hoje tá calmo, dá até pra conversar.', 'Hey, boss! Good thing it’s you. It’s quiet today, we can even talk.', '¡Epa, jefe! Qué bueno que eres tú. Hoy está tranquilo, hasta se puede charlar.', 'Ehi, capo! Meno male che sei tu. Oggi è tranquillo, si può pure parlare.', 'Salut, chef ! Heureusement que c’est toi. C’est calme aujourd’hui, on peut même discuter.')));
        A.poseFn = poseNuca;
        await fala('toninho', tt(X('Eu queria te contar uma parada antes que você ouvisse dos outros. Coisa do meu passado, que...', 'I wanted to tell you something before you heard it from someone else. Something from my past, that...', 'Quería contarte algo antes de que lo oyeras de otros. Algo de mi pasado, que...', 'Volevo raccontarti una cosa prima che la sentissi da altri. Una cosa del mio passato, che...', 'Je voulais te raconter un truc avant que tu l’apprennes par d’autres. Un truc de mon passé, qui...')));
        Dialogo.esconder();
        // os dois entram pela porta
        D = extra(criarDentinho(true), 0.0, 3.2, Math.PI / 2, 'dentinho', T(TX.dentinho), 2);
        Cc = extra(criarCareca(), 0.35, 3.5, Math.PI / 2, 'careca', T(TX.careca), 3);
        try { if (api.somPorta) api.somPorta(); } catch (e) { /* sem som */ }
        const chegam = Promise.all([andar(D, [[1.1, 2.0], [2.1, 0.1]], 1.0), esperar(500).then(() => andar(Cc, [[0.7, 2.2], [2.0, 1.15]], 0.95))]);
        cam(CAM_PORTA); await esperar(500); A.poseFn = null; olhar(A, D); olhar(J, D);
        await chegam; trapaca(D, A, CAM_W, 0.35); trapaca(Cc, A, CAM_W, 0.6); D.poseFn = poseBolso; Cc.poseFn = poseAmeaca; cam(CAM_W);
        await fala('toninho', tt(X('...Tarde demais.', '...Too late.', '...Demasiado tarde.', '...Troppo tardi.', '...Trop tard.')));
        Dr().plano('dois', A, J, { linhas: 1 }); tres4();
        const q = tt(X('Chefe, vai embora. Agora. Esses dois são perigosos, sério.', 'Boss, leave. Now. These two are dangerous, seriously.', 'Jefe, vete. Ahora. Estos dos son peligrosos, en serio.', 'Capo, vattene. Subito. Questi due sono pericolosi, sul serio.', 'Chef, va-t’en. Maintenant. Ces deux-là sont dangereux, sérieux.'));
        await fala('toninho', q);
        const ops = [tt(X('Eu fico. Não vou te deixar sozinho aqui.', 'I’m staying. I won’t leave you alone here.', 'Me quedo. No te voy a dejar solo aquí.', 'Resto. Non ti lascio da solo qui.', 'Je reste. Je ne vais pas te laisser seul ici.')),
          tt(X('Tá... eu espero ali no canto.', 'Okay... I’ll wait over in the corner.', 'Bueno... espero ahí en el rincón.', 'Va bene... aspetto lì nell’angolo.', 'D’accord... j’attends dans le coin.')),
          tt(X('Que rolo é esse que você arrumou? Me deixa fora disso.', 'What mess did you get yourself into? Leave me out of it.', '¿En qué lío te metiste? Déjame fuera de esto.', 'In che casino ti sei cacciato? Lasciami fuori.', 'C’est quoi, ce pétrin ? Laisse-moi en dehors de ça.'))];
        const r = await escolher(q, ops);
        if (r === 2) {
          await api.falaGrossa('toninho', 'toninho', ops[2], tt(X('...Então vai. É melhor assim mesmo.', '...Then go. It’s better that way anyway.', '...Entonces vete. Es mejor así.', '...Allora vai. Meglio così, comunque.', '...Alors va. C’est mieux comme ça, de toute façon.')));
          Dialogo.esconder(); cam({ px: 1.9, py: 2.0, pz: -1.6, tx: -0.3, ty: 1.1, tz: 2.6 });   // do fundo, do lado direito: ele sai pela porta
          await andar(J, [[-0.6, 1.6], [0.0, 3.1]], 1.6);                  // vai embora pela porta
          s.meus.delete(J.m); J.m.raiz.visible = false; jSaiu = true; cam(CAM_W);
          await fala('dentinho', tt(X('Até o cliente te largou, barbeiro.|Até a cliente te largou, barbeiro.', 'Even your client ditched you, barber.', 'Hasta el cliente te dejó, barbero.|Hasta la clienta te dejó, barbero.', 'Persino il cliente ti ha mollato, barbiere.|Persino la cliente ti ha mollato, barbiere.', 'Même ton client t’a lâché, barbier.|Même ta cliente t’a lâché, barbier.')));
          trapaca(Cc, A, CAM_W, 0.6); await fala('careca', tt(X('O Bigode mandou lembrar: fim do mês. Quatrocentos. Sem desculpa.', 'The Mustache says don’t forget: end of the month. Four hundred. No excuses.', 'El Bigote manda a recordar: a fin de mes. Cuatrocientos. Sin excusas.', 'Il Baffo ti ricorda: a fine mese. Quattrocento. Niente scuse.', 'La Moustache te rappelle : à la fin du mois. Quatre cents. Pas d’excuse.')));
          await fala('toninho', tt(X('Eu tô pagando. Todo mês. Fala pra ele.', 'I’m paying. Every month. Tell him.', 'Estoy pagando. Todos los meses. Díselo.', 'Sto pagando. Ogni mese. Diglielo.', 'Je paie. Chaque mois. Dis-le-lui.')));
          t.cena30 = 'grossa'; api.mariposa('lembra', 'toninho');
        } else {
          await fala('jog', ops[r]);
          if (r === 1) {
            Dialogo.esconder(); const ida = andar(J, [[-1.0, -1.5], [-0.35, -2.05]], 1.2);
            await fala('dentinho', tt(X('Olha só, o barbeiro tem amigo. Pode ir, pode ir. Não é com você.|Olha só, o barbeiro tem amiga. Pode ir, pode ir. Não é com você.', 'Well look, the barber has a friend. Go on, go on. This isn’t about you.', 'Mira, el barbero tiene amigos. Anda, anda. No es contigo.|Mira, el barbero tiene amiga. Anda, anda. No es contigo.', 'Guarda, il barbiere ha un amico. Vai pure, vai. Non è roba tua.|Guarda, il barbiere ha un’amica. Vai pure, vai. Non è roba tua.', 'Tiens, le barbier a un ami. Vas-y, vas-y. Ça ne te concerne pas.|Tiens, le barbier a une amie. Vas-y, vas-y. Ça ne te concerne pas.')));
            await ida; virar(J, A.x, A.z); somarT(2);
          } else {
            olhar(D, J);
            await fala('dentinho', tt(X('E você? É o quê dele? Segurança?', 'And you? What are you to him? Security?', '¿Y tú? ¿Qué eres de él? ¿Seguridad?', 'E tu? Cosa sei per lui? La guardia del corpo?', 'Et toi ? T’es quoi pour lui ? Son garde du corps ?')));
            await fala('toninho', tt(X('Cliente. Deixa ele fora disso, Dentinho.|Cliente. Deixa ela fora disso, Dentinho.', 'A client. Leave them out of this, Dentinho.', 'Cliente. Déjalo fuera de esto, Dentinho.|Clienta. Déjala fuera de esto, Dentinho.', 'Un cliente. Lascialo fuori, Dentinho.|Una cliente. Lasciala fuori, Dentinho.', 'Un client. Laisse-le en dehors de ça, Dentinho.|Une cliente. Laisse-la en dehors de ça, Dentinho.')));
            olhar(D, A); somarT(5);
          }
          trapaca(Cc, A, CAM_W, 0.6); await fala('careca', tt(X('O Bigode mandou lembrar: fim do mês. Quatrocentos. Sem desculpa.', 'The Mustache says don’t forget: end of the month. Four hundred. No excuses.', 'El Bigote manda a recordar: a fin de mes. Cuatrocientos. Sin excusas.', 'Il Baffo ti ricorda: a fine mese. Quattrocento. Niente scuse.', 'La Moustache te rappelle : à la fin du mois. Quatre cents. Pas d’excuse.')));
          // (8.2.3) a ameaça: ele pega um vidro de loção da prateleira, olha, e deixa cair no chão
          Dialogo.esconder(); { const vd = new THREE.Group(), Gg = G(); Gg.box(0.09, 0.2, 0.09, '#3a9ad8', 0, 0, 0); Gg.box(0.05, 0.05, 0.05, '#f4f4ec', 0, 0.2, 0); vd.add(malha(Gg)); D.poseFn = null; D.yawAlvo = 0; await andar(D, [[2.35, -0.2]], 1.0); D.yawAlvo = 0; const mostra = (Q, m) => { m.bracoD.rotation.z = 1.35; m.bracoD.rotation.x = 0.1; usarCotovelo(m.bracoD, 0, 0.7); }; D.poseFn = mostra; await esperar(420); prop(vd); const mD = () => [D.x + Math.cos(D.yaw) * 0.52, 1.18, D.z - Math.sin(D.yaw) * 0.52]; D.yawAlvo = yawPara(A.x - D.x, A.z - D.z); cam({ px: -0.35, py: 1.65, pz: 1.55, tx: 2.0, ty: 1.05, tz: -0.35, linhas: 2 }); await Dr().tween(500, () => { const q3 = mD(); vd.position.set(q3[0], q3[1], q3[2]); }); D.vd = vd; D.vdP = mD; }
          const segV = () => { if (!D.vd) return; const q3 = D.vdP(); D.vd.position.set(q3[0], q3[1], q3[2]); }; segV();
          await fala('dentinho', tt(X('Bonita a barbearia, hein. Seria uma pena um vidro quebrado.', 'Nice barbershop, huh. Would be a shame about a broken window.', 'Linda la barbería, eh. Sería una pena un vidrio roto.', 'Bello il negozio, eh. Sarebbe un peccato un vetro rotto.', 'Joli salon, hein. Ce serait dommage, une vitre cassée.')));
          Dialogo.esconder(); if (D.vd) { const vd = D.vd, q3 = [vd.position.x, vd.position.y, vd.position.z]; D.poseFn = (Q, m) => { m.bracoD.rotation.z = 1.35; m.bracoD.rotation.x = -0.15; usarCotovelo(m.bracoD, 0, 0.35); }; await Dr().tween(330, (k) => { vd.position.set(q3[0], q3[1] + (0.02 - q3[1]) * k * k, q3[2]); vd.rotation.z = k * 1.4; }, true); vd.visible = false; try { if (api.somPorta) api.somPorta(); } catch (e) { /* sem som */ }
            const cac = []; for (let i = 0; i < 16; i++) { const g = G(); g.box(0.03 + Math.random() * 0.05, 0.012, 0.03 + Math.random() * 0.05, i % 4 ? '#7ac0ec' : '#f4f4ec', 0, 0, 0); const m = prop(malha(g)); const a = Math.random() * 6.28, v = 0.25 + Math.random() * 0.75; cac.push([m, Math.cos(a) * v, Math.sin(a) * v, Math.random() * 6]); } await Dr().tween(520, (k) => { for (const [m, vx, vz, w] of cac) { m.position.set(q3[0] + vx * k, 0.012 + Math.sin(k * 3.14) * 0.22, q3[2] + vz * k); m.rotation.y = w + k * 5; } }); A.esbarrao = 0.35; J.esbarrao = 0.35; await esperar(500); D.poseFn = poseBolso; D.vd = null; }
          await fala('toninho', tt(X('Eu tô pagando, Dentinho. Todo mês. Fala pro Bigode que eu não sumi.', 'I’m paying, Dentinho. Every month. Tell the Mustache I haven’t disappeared.', 'Estoy pagando, Dentinho. Todos los meses. Dile al Bigote que no desaparecí.', 'Sto pagando, Dentinho. Ogni mese. Di’ al Baffo che non sono sparito.', 'Je paie, Dentinho. Chaque mois. Dis à la Moustache que je n’ai pas disparu.')));
        }
        // eles vão embora pela porta
        trapaca(Cc, A, CAM_W, 0.6); await fala('careca', tt(X('Sexta que vem a gente passa pra ver.', 'We’ll swing by next Friday to check.', 'El viernes que viene pasamos a ver.', 'Venerdì prossimo passiamo a controllare.', 'Vendredi prochain, on passe voir.')));
        Dialogo.esconder(); D.poseFn = null; Cc.poseFn = null; cam(CAM_PORTA);
        await Promise.all([andar(D, [[1.6, 2.2], [0.0, 3.2]], 1.3), andar(Cc, [[0.9, 2.3], [0.35, 3.5]], 1.3)]);
        for (const V of [D, Cc]) api.sumirV(V);
        if (t.cena30 !== 'grossa') {
          await Promise.all([andar(J, [[-0.9, -0.7]], 1.2), andar(A, [[0.6, -0.9]], 1.2)]); tres4(); cam({ px: -0.15, py: 1.65, pz: 1.95, tx: -0.15, ty: 1.15, tz: -0.8 }); Dr().atuar(A, 'maosrosto', 1700); await esperar(1500);   // (8.2.3) sem apagar a tela: ele esconde o rosto antes de falar
          A.poseFn = poseNuca;
          await fala('toninho', tt(X('...Desculpa por isso, chefe.', '...Sorry about that, boss.', '...Perdón por esto, jefe.', '...Scusa per questo, capo.', '...Désolé pour ça, chef.')));
          await fala('toninho', tt(X('Anos atrás eu fazia uns corres pro Bigode. Levava encomenda daqui pra lá, não perguntava o que era. Era dinheiro fácil.', 'Years ago I ran errands for the Mustache. Carried packages from here to there, never asked what was inside. Easy money.', 'Hace años hacía mandados para el Bigote. Llevaba encargos de acá para allá, no preguntaba qué eran. Plata fácil.', 'Anni fa facevo commissioni per il Baffo. Portavo pacchi di qua e di là, senza chiedere cosa fossero. Soldi facili.', 'Il y a des années, je faisais des courses pour la Moustache. Je portais des colis d’un endroit à l’autre, sans demander ce que c’était. De l’argent facile.')));
          await fala('toninho', tt(X('Quando eu larguei, ele disse que eu devia o "prejuízo". Desde então eu pago. A barbearia é a única coisa limpa que eu tenho. Ela e a Isa, minha namorada.', 'When I quit, he said I owed him for the “loss.” I’ve been paying ever since. The barbershop is the only clean thing I have. That and Isa, my girlfriend.', 'Cuando lo dejé, dijo que le debía el "perjuicio". Desde entonces pago. La barbería es lo único limpio que tengo. Eso e Isa, mi novia.', 'Quando ho smesso, ha detto che gli dovevo il "danno". Da allora pago. Il negozio è l’unica cosa pulita che ho. Quello e Isa, la mia ragazza.', 'Quand j’ai arrêté, il a dit que je lui devais le « préjudice ». Depuis, je paie. Le salon, c’est la seule chose propre que j’ai. Ça et Isa, ma copine.')));
          A.poseFn = null;
          const q2 = tt(X('A Isa nem sabe de tudo ainda. ...Você deve tá me achando um bandido agora, né?', 'Isa doesn’t even know all of it yet. ...You must think I’m a crook now, huh?', 'Isa ni siquiera sabe todo todavía. ...Debes pensar que soy un delincuente ahora, ¿no?', 'Isa non sa ancora tutto. ...Adesso mi starai prendendo per un delinquente, eh?', 'Isa ne sait même pas tout. ...Tu dois me prendre pour un voyou maintenant, hein ?'));
          await fala('toninho', q2);
          const o2 = [tt(X('Você saiu dessa. É isso que importa.', 'You got out of it. That’s what matters.', 'Saliste de eso. Es lo que importa.', 'Ne sei uscito. È questo che conta.', 'Tu t’en es sorti. C’est ce qui compte.')),
            tt(X('Você devia contar tudo pra Isa.', 'You should tell Isa everything.', 'Deberías contarle todo a Isa.', 'Dovresti raccontare tutto a Isa.', 'Tu devrais tout raconter à Isa.')),
            tt(X('Quem deve, paga. Simples assim.', 'If you owe, you pay. Simple as that.', 'El que debe, paga. Así de simple.', 'Chi deve, paga. Semplice.', 'Qui doit, paie. C’est aussi simple que ça.'))];
          const r2 = await escolher(q2, o2);
          if (r2 === 2) { await api.falaGrossa('toninho', 'toninho', o2[2], tt(X('...É. Eu sei. Por isso eu pago. Valeu pela visita, chefe.', '...Yeah. I know. That’s why I pay. Thanks for stopping by, boss.', '...Sí. Lo sé. Por eso pago. Gracias por la visita, jefe.', '...Già. Lo so. Per questo pago. Grazie della visita, capo.', '...Ouais. Je sais. C’est pour ça que je paie. Merci de la visite, chef.'))); t.cena30 = 'grossa'; api.mariposa('lembra', 'toninho'); }
          else {
            await fala('jog', o2[r2]);
            if (r2 === 0) { await fala('toninho', tt(X('...Saí. Agora só falta eles entenderem isso. Valeu, chefe. De coração.', '...I did. Now they just need to get it. Thanks, boss. From the heart.', '...Salí. Ahora solo falta que ellos lo entiendan. Gracias, jefe. De corazón.', '...Ne sono uscito. Adesso basta che lo capiscano loro. Grazie, capo. Di cuore.', '...Oui. Maintenant, il faut juste qu’ils le comprennent. Merci, chef. Du fond du cœur.'))); somarT(5); t.cena30 = r === 0 ? 'apoio' : 'neutro'; }
            else { await fala('toninho', tt(X('Eu vou contar. Quando eu tiver uma notícia boa pra dar junto. Ela merece isso.', 'I’ll tell her. When I have some good news to go with it. She deserves that.', 'Se lo voy a contar. Cuando tenga una buena noticia para darle junto. Se lo merece.', 'Glielo dirò. Quando avrò una bella notizia da darle insieme. Se lo merita.', 'Je vais lui dire. Quand j’aurai une bonne nouvelle à donner avec. Elle le mérite.'))); somarT(3); t.cena30 = 'neutro'; }
            api.mariposa('lembra', 'toninho');   // (8.16.0) ele fala disso com a Isa, no piquenique
          }
        }
        Dialogo.esconder(); await preto(true, 700);
      } catch (e) { console.error(e); try { Dialogo.esconder(); } catch (e2) { /* nada */ } }
      finally {
        if (!t.cena30) t.cena30 = 'feito';
        t.cenaDia = dia(); M.reservaBarb = null;
        if (jSaiu || !J.m.raiz.visible) { s.meus.add(J.m); J.m.raiz.visible = true; }
        tirarExtras(); soltarJog(); M.cenaBarb = false; gravar(); terminar();
        await sairDaBarbearia();
      }
    }
    // depois das cenas da barbearia o jogador sai para a calçada (a barbearia volta ao normal na próxima vez que ele entrar)
    async function sairDaBarbearia() {
      const s = S();
      if (s && s.dentro && s.dentro.nome === 'barbearia') { try { await api.sairDoLugar(); } catch (e) { console.warn('[Toninho] sair da barbearia:', e); } }
      try { await preto(false, 450); } catch (e) { /* nada */ }
    }

    // ---- 60: O ÚLTIMO SERVIÇO (ao entrar na barbearia aberta com 60 corações, depois da 30): ele fecha a porta; "leva essa caixa e a dívida acaba"
    async function cena60() {
      if (M.cena) return; const t = TO(), s = S(), J = s.jog; comecar(); M.cenaBarb = true;
      let A = null, D = null, caixa = null;
      try {
        if (!s.dentro || s.dentro.nome !== 'barbearia') throw new Error('fora da barbearia');
        await preto(true, 250);
        const B = s.dentro.barbearia || { cadeira: { x: -2, z: -2.4 }, toninho: { x: 1.05, z: -1.55 } };
        A = criarToninho('trabalho'); A.tipo = 'cena'; registrarFala(A); extras.push(A);
        A.x = 0.9; A.z = 1.7; A.y = 0; posJ(0.0, 2.9); J.y = 0; J.yaw = J.yawAlvo = Math.PI / 2;   // (8.2.3) ele espera perto da porta, olhando a rua
        const tres4 = () => { A.yaw = A.yawAlvo = yawPara(-0.75, 0.9); J.yaw = J.yawAlvo = yawPara(0.75, 0.9); };   // de 3/4, como na 30
        A.yaw = A.yawAlvo = -Math.PI / 2 - 0.4;
        luz(0xffc070, 0.5, 7, 0.3, 2.3, 0.2);   // o abajur do balcão
        const CAM_2 = { px: -0.15, py: 1.65, pz: 1.55, tx: -0.15, ty: 1.2, tz: -0.8 }, CAM_W = { px: -1.6, py: 2.1, pz: 2.8, tx: 0.9, ty: 1.1, tz: -0.2 }, CAM_D = { px: 1.15, py: 1.75, pz: 1.95, tx: 1.15, ty: 1.15, tz: -0.7 };
        cam(CAM_PORTA); const entraJ = andar(J, [[-0.4, 1.3]], 1.6);
        await preto(false, 800); await entraJ; olhar(J, A); olhar(A, J); await esperar(300);
        await fala('toninho', tt(X('Entra, chefe. Rápido. Fecha a porta atrás de você.', 'Come in, boss. Quick. Close the door behind you.', 'Entra, jefe. Rápido. Cierra la puerta detrás de ti.', 'Entra, capo. Svelto. Chiudi la porta dietro di te.', 'Entre, chef. Vite. Ferme la porte derrière toi.')));
        Dialogo.esconder(); await andar(A, [[0.25, 2.45]], 1.3); A.yawAlvo = -Math.PI / 2; Dr().atuar(A, 'aponta', 700); await esperar(700); const vJ = andar(J, [[-0.9, -0.7]], 1.3); await andar(A, [[0.6, -0.9]], 1.5); await vJ; tres4();   // tranca a porta e leva o jogador para o fundo
        A.poseFn = poseNuca;
        if (t.cena30 === 'grossa') await fala('toninho', tt(X('Você de novo... Olha, eu sei que você não quer rolo. Mas o Dentinho mandou mensagem: tá vindo aqui agora, "conversar". Fica só um pouco? Não é pra brigar. É pra eu não fazer besteira.', 'You again... Look, I know you don’t want trouble. But Dentinho texted: he’s coming here right now, to “talk.” Can you stay a bit? Not to fight. Just so I don’t do something stupid.', 'Tú otra vez... Mira, sé que no quieres líos. Pero Dentinho me escribió: viene para acá ahora, a "charlar". ¿Te quedas un rato? No es para pelear. Es para no hacer ninguna tontería.', 'Di nuovo tu... Senti, lo so che non vuoi casini. Ma Dentinho mi ha scritto: sta venendo qui adesso, a "parlare". Resti solo un po’? Non per litigare. Solo per non fare cavolate.', 'Encore toi... Écoute, je sais que tu ne veux pas d’histoires. Mais Dentinho m’a écrit : il vient ici maintenant, pour « discuter ». Tu restes juste un peu ? Pas pour se battre. Juste pour que je ne fasse pas de bêtise.')));
        else await fala('toninho', tt(X('Ainda bem que você apareceu. O Dentinho mandou mensagem: tá vindo aqui agora, "conversar". Fica comigo? Não é pra brigar, tá? É pra eu não fazer besteira.', 'Good thing you showed up. Dentinho texted: he’s coming here right now, to “talk.” Will you stay with me? Not to fight, okay? Just so I don’t do something stupid.', 'Menos mal que apareciste. Dentinho escribió: viene para acá ahora, a "charlar". ¿Te quedas conmigo? No es para pelear, ¿sí? Es para no hacer ninguna tontería.', 'Meno male che sei arrivato. Dentinho mi ha scritto: sta venendo qui adesso, a "parlare". Resti con me? Non per litigare, eh? Solo per non fare cavolate.|Meno male che sei arrivata. Dentinho mi ha scritto: sta venendo qui adesso, a "parlare". Resti con me? Non per litigare, eh? Solo per non fare cavolate.', 'Heureusement que tu es là. Dentinho m’a écrit : il vient ici maintenant, pour « discuter ». Tu restes avec moi ? Pas pour se battre, hein ? Juste pour que je ne fasse pas de bêtise.')));
        Dialogo.esconder(); A.poseFn = null;
        // toc, toc: o Dentinho entra sozinho, com a caixa
        try { if (api.somPorta) api.somPorta(); } catch (e) { /* sem som */ }
        await esperar(500);
        D = extra(criarDentinho(true), 0.0, 3.2, Math.PI / 2, 'dentinho', T(TX.dentinho), 2);
        D.caixa = naPonta(D, 'D', caixaEncMesh()); D.caixa.scale.setScalar(0.7); D.poseFn = poseSegura;
        olhar(A, D); olhar(J, D); cam(CAM_PORTA);   // do fundo, olhando a porta: ele entra sem passar na frente da câmera
        await andar(D, [[1.4, 2.2], [1.9, -0.25]], 1.1);
        trapaca(D, A, CAM_W, 0.35); cam(CAM_W);
        await fala('dentinho', tt(X('O Careca ficou no carro. Hoje é papo de negócio, Toninho.', 'Baldie stayed in the car. Tonight it’s business talk, Toninho.', 'El Pelado se quedó en el auto. Hoy es charla de negocios, Toninho.', 'Il Pelato è rimasto in macchina. Stasera si parla d’affari, Toninho.', 'Le Chauve est resté dans la voiture. Ce soir, on parle affaires, Toninho.')));
        trapaca(A, D, CAM_D, 0.45); trapaca(D, A, CAM_D, 0.45);   // (ele fica com a caixa nas mãos a cena toda)
        await fala('dentinho', tt(X('Proposta do Bigode: você leva essa caixa pra capital no domingo, no ônibus da tua namoradinha. Entrega, volta, e a dívida acaba. Zerou.', 'The Mustache’s offer: you take this box to the capital on Sunday, on your girlfriend’s bus. Deliver it, come back, and the debt is gone. Wiped clean.', 'Propuesta del Bigote: llevas esta caja a la capital el domingo, en el colectivo de tu noviecita. La entregas, vuelves, y la deuda se termina. Cero.', 'Proposta del Baffo: domenica porti questa scatola nella capitale, sull’autobus della tua fidanzatina. La consegni, torni, e il debito è chiuso. Azzerato.', 'Proposition de la Moustache : tu emmènes cette boîte dans la capitale dimanche, dans le bus de ta petite copine. Tu livres, tu reviens, et la dette est effacée. À zéro.')));
        await fala('toninho', tt(X('No ônibus da Isa? Tá maluco, Dentinho?', 'On Isa’s bus? Are you crazy, Dentinho?', '¿En el colectivo de Isa? ¿Estás loco, Dentinho?', 'Sull’autobus di Isa? Sei matto, Dentinho?', 'Dans le bus d’Isa ? T’es malade, Dentinho ?')));
        await fala('dentinho', tt(X('É uma caixa, Toninho. Você já levou mil dessas. Uma viagem e você tá livre.', 'It’s a box, Toninho. You’ve carried a thousand of these. One trip and you’re free.', 'Es una caja, Toninho. Ya llevaste mil de estas. Un viaje y quedas libre.', 'È una scatola, Toninho. Ne hai portate mille. Un viaggio e sei libero.', 'C’est une boîte, Toninho. T’en as porté mille. Un voyage et t’es libre.')));
        tres4(); A.poseFn = poseNuca; Dr().plano('dois', A, J, { linhas: 1 });
        const q = tt(X('Chefe... é a dívida inteira. Acabava no domingo.', 'Boss... it’s the whole debt. It would be over on Sunday.', 'Jefe... es toda la deuda. Se terminaba el domingo.', 'Capo... è tutto il debito. Finirebbe domenica.', 'Chef... c’est toute la dette. Ce serait fini dimanche.'));
        await fala('toninho', q);
        const temGrana = (dd().fakes | 0) >= 300 || !!dd().devInfinito;
        const ops = [['nao', tt(X('Não pega. Você não é mais isso.', 'Don’t take it. That’s not who you are anymore.', 'No la agarres. Ya no eres eso.', 'Non prenderla. Non sei più quello.', 'Ne la prends pas. Tu n’es plus ça.'))]];
        if (temGrana) ops.push(['paga', tt(X('E se eu pagar uma parte? Toma 300 fakes.', 'What if I pay part of it? Here, 300 fakes.', '¿Y si pago una parte? Toma, 300 fakes.', 'E se ne pago una parte? Tieni, 300 fakes.', 'Et si j’en paie une partie ? Tiens, 300 fakes.'))]);
        ops.push(['pega', tt(X('Pega logo. É só uma caixa.', 'Just take it. It’s only a box.', 'Agárrala ya. Es solo una caja.', 'Prendila e basta. È solo una scatola.', 'Prends-la. C’est juste une boîte.'))]);
        const r = await escolher(q, ops.map((o) => o[1])), op = (ops[r] || ops[0])[0];
        A.poseFn = null;
        if (op === 'pega') {
          await api.falaGrossa('toninho', 'toninho', ops[r][1], tt(X('...Não, chefe. Não é só uma caixa. Nunca é.', '...No, boss. It’s not just a box. It never is.', '...No, jefe. No es solo una caja. Nunca lo es.', '...No, capo. Non è solo una scatola. Non lo è mai.', '...Non, chef. Ce n’est pas juste une boîte. Ça ne l’est jamais.')));
          t.cena60 = 'grossa'; api.mariposa('lembra', 'toninho');
        } else {
          await fala('jog', ops[r][1]);
          if (op === 'paga') {
            const d = dd(); d.fakes = (d.fakes | 0) - 300; if (d.devInfinito && d.fakes < 0) d.fakes = 0; try { api.somDinheiro(); api.mostrarDinheiro(false); api.gastoNaTela(300); } catch (e) { /* sem hud */ }
            trapaca(D, J, CAM_2, 0.3);
            await fala('dentinho', tt(X('...Olha. Tem gente que gosta de você, barbeiro.', '...Look at that. Somebody actually likes you, barber.', '...Mira. Hay gente que te quiere, barbero.', '...Guarda. C’è gente che ti vuole bene, barbiere.', '...Regarde-moi ça. Y a des gens qui t’aiment bien, barbier.')));
            await fala('toninho', tt(X('Chefe, não precisava... Eu te devolvo cada centavo. Juro pela minha navalha.', 'Boss, you didn’t have to... I’ll pay back every cent. I swear on my razor.', 'Jefe, no hacía falta... Te devuelvo cada centavo. Lo juro por mi navaja.', 'Capo, non dovevi... Ti restituisco ogni centesimo. Lo giuro sul mio rasoio.', 'Chef, fallait pas... Je te rembourserai chaque centime. Je le jure sur mon rasoir.')));
            t.pagou = true; somarT(4); t.cena60 = 'pagou';
          } else { await fala('toninho', tt(X('...Não sou. Valeu, chefe.', '...I’m not. Thanks, boss.', '...No lo soy. Gracias, jefe.', '...Non lo sono. Grazie, capo.', '...Je ne le suis plus. Merci, chef.'))); somarT(6); t.cena60 = 'apoio'; }
        }
        trapaca(A, D, CAM_D, 0.45); trapaca(D, A, CAM_D, 0.45);
        await fala('toninho', tt(X('Leva a caixa, Dentinho. A resposta é não. Fala pro Bigode que o Toninho agora só corta cabelo.', 'Take the box, Dentinho. The answer is no. Tell the Mustache that Toninho only cuts hair now.', 'Llévate la caja, Dentinho. La respuesta es no. Dile al Bigote que Toninho ahora solo corta pelo.', 'Riprenditi la scatola, Dentinho. La risposta è no. Di’ al Baffo che Toninho adesso taglia solo capelli.', 'Reprends la boîte, Dentinho. C’est non. Dis à la Moustache que Toninho ne fait plus que couper des cheveux.')));
        await fala('dentinho', tt(X('O Bigode não vai gostar.', 'The Mustache isn’t going to like it.', 'Al Bigote no le va a gustar.', 'Al Baffo non piacerà.', 'La Moustache ne va pas aimer.')));
        D.yawAlvo = yawPara(B.cadeira.x - D.x, B.cadeira.z - D.z); await esperar(900); trapaca(D, A, CAM_D, 0.45);
        await fala('dentinho', tt(X('...Sabe que eu sempre quis um corte desses teus? Com o risquinho.', '...You know I always wanted one of your cuts? With the little line.', '...¿Sabes que siempre quise uno de tus cortes? Con la rayita.', '...Sai che ho sempre voluto uno dei tuoi tagli? Con la righina.', '...Tu sais que j’ai toujours voulu une de tes coupes ? Avec la petite raie.')));
        await fala('toninho', tt(X('Quando você sair dessa, a cadeira tá aqui.', 'When you get out of that life, the chair is right here.', 'Cuando salgas de eso, la silla está aquí.', 'Quando ne uscirai, la poltrona è qui.', 'Quand tu sortiras de tout ça, le fauteuil est là.')));
        Dialogo.esconder(); cam(CAM_PORTA);
        await andar(D, [[1.6, 2.2], [0.0, 3.2]], 1.2); api.sumirV(D);
        tres4(); void CAM_2; Dr().plano('dois', A, J, { linhas: 0 }); await esperar(700); Dr().atuar(A, 'viva', 1600); await esperar(1300);
        if (t.cena60 === 'grossa') await fala('toninho', tt(X('Você mandou eu pegar... e eu falei não. Sozinho. Eu RECUSEI.', 'You told me to take it... and I said no. On my own. I REFUSED.', 'Me dijiste que la agarrara... y dije que no. Solo. Me NEGUÉ.', 'Mi hai detto di prenderla... e ho detto di no. Da solo. Ho RIFIUTATO.', 'Tu m’as dit de la prendre... et j’ai dit non. Tout seul. J’ai REFUSÉ.')));
        else await fala('toninho', tt(X('Eu recusei. Eu RECUSEI, chefe! Há quanto tempo eu queria ter coragem de falar não pra eles...', 'I said no. I said NO, boss! I’ve wanted the guts to say no to them for so long...', '¡Dije que no. Dije que NO, jefe! Hace tanto que quería tener el valor de decirles que no...', 'Ho detto di no. Ho detto NO, capo! Da quanto volevo avere il coraggio di dirgli di no...', 'J’ai refusé. J’ai REFUSÉ, chef ! Ça fait si longtemps que je voulais avoir le courage de leur dire non...')));
        Dialogo.esconder(); await Dr().chegarPerto(A, J, 0.95, 1.1); Dr().plano('dois', A, J, { linhas: 1 }); A.gesto = J.gesto = 'tocaAqui'; A.t = J.t = 0; await esperar(1200); A.gesto = J.gesto = 'ri'; await esperar(700); A.gesto = J.gesto = null;
        await fala('toninho', tt(X('Agora é esperar a resposta deles. Mas hoje, pelo menos, eu durmo.', 'Now I wait for their answer. But tonight, at least, I’ll sleep.', 'Ahora toca esperar su respuesta. Pero hoy, por lo menos, duermo.', 'Ora aspetto la loro risposta. Ma stanotte, almeno, dormo.', 'Maintenant, j’attends leur réponse. Mais ce soir, au moins, je dors.')));
        Dialogo.esconder(); await preto(true, 700);
      } catch (e) { console.error(e); try { Dialogo.esconder(); } catch (e2) { /* nada */ } }
      finally {
        if (!t.cena60) t.cena60 = 'feito';
        if (caixa) soltar(caixa);
        t.cenaDia = dia(); M.reservaBarb = null;
        tirarExtras(); soltarJog(); M.cenaBarb = false; gravar();
        terminar();
        await sairDaBarbearia();
      }
    }

    // ---- 100: LIVRE (qualquer domingo à tarde, no banco da praça, com a Isa, depois da 60 e com 100 corações): o Bigode sumiu; o Dentinho rasga a página e pede um corte
    async function cena100() {
      if (M.cena) return; const t = TO(), s = S(), J = s.jog, L0 = lugar('domB'); comecar();
      const A = toninhoDaCena('domingo'); let I = null, D = null;
      try {
        if (!L0) throw new Error('sem banco');
        await preto(true, 600);
        const B = L0.B, a0 = L0.a, a1 = L0.a2; zona(B.x, B.z, 13);
        for (const a of [a0, a1]) if (a && a.ocupado && a.ocupado !== A) a.ocupado = null;
        I = atorIsa(); if (I.oculto) api.surgirV(I, a1.x, a1.z, a1.yaw); largar(I); I.tipo = 'cena'; registrarIsa(I);
        const fx = Math.cos(a0.yaw), fz = -Math.sin(a0.yaw);                      // para onde o banco olha
        const lx0 = a1.x - a0.x, lz0 = a1.z - a0.z, ln = Math.hypot(lx0, lz0) || 1, lx = lx0 / ln, lz = lz0 / ln;   // (lx, lz): ao longo do banco
        const em = (f, l) => ({ x: B.x + fx * f + lx * l, z: B.z + fz * f + lz * l });
        // os dois sentados no banco (como estavam), o jogador em pé do lado; eles levantam quando o Dentinho chega
        for (const [P, a] of [[A, a0], [I, a1]]) { P.poseFn = null; P.gesto = null; if (!P.sentado || Math.hypot(P.x - a.x, P.z - a.z) > 0.2) sentarA(P, a); else a.ocupado = P; }
        { const p = em(0.6, -1.35); posJ(p.x, p.z); } { const c = em(2.6, 0.4); virar(J, c.x, c.z); }
        const levantar = (P, a, f, l) => { if (a && a.ocupado === P) a.ocupado = null; P.sentado = false; P.chao = false; P.assento = 0; chao(P); return andar(P, [[em(f, l).x, em(f, l).z]], 0.9); };
        const pc = (f, l, y, tf, tl, ty) => { const a = em(f, l), b = em(tf, tl); return { px: a.x, py: y, pz: a.z, tx: b.x, ty, tz: b.z }; };
        const CAM_L = pc(4.0, 0, 1.85, 0.95, 0, 1.15), CAM_W = pc(4.7, -0.4, 2.1, 1.5, 1.1, 1.05);   // perpendicular à linha Toninho–Dentinho
        const CAM_B = pc(3.2, -0.2, 1.6, 0.2, 0.0, 0.85);                                                // os dois no banco
        const CAM_R = pc(0.15, 1.5, 1.75, 2.0, 2.05, 1.35);                                                // contraplano: por cima do ombro do trio, o rosto do Dentinho
        cam(CAM_B);
        await preto(false, 800); await esperar(300);
        await fala('toninho', tt(X('Você veio! Agora sim eu fico calmo. ...Mentira, mas fico menos nervoso.', 'You came! Now I can relax. ...Not true, but I’m less nervous.', '¡Viniste! Ahora sí me calmo. ...Mentira, pero estoy menos nervioso.', 'Sei venuto! Adesso sì che sono tranquillo. ...Bugia, ma sono meno nervoso.|Sei venuta! Adesso sì che sono tranquillo. ...Bugia, ma sono meno nervoso.', 'Tu es venu ! Maintenant je suis calme. ...C’est faux, mais je suis moins nerveux.|Tu es venue ! Maintenant je suis calme. ...C’est faux, mais je suis moins nerveux.')));
        if (!t.isaOi) { await fala('toninho', tt(X('Chefe, essa é a Isa. Minha namorada. Queria que vocês se conhecessem num dia melhor...', 'Boss, this is Isa. My girlfriend. I wish you two were meeting on a better day...', 'Jefe, esta es Isa. Mi novia. Ojalá se conocieran en un día mejor...', 'Capo, lei è Isa. La mia ragazza. Avrei voluto che vi conosceste in un giorno migliore...', 'Chef, voici Isa. Ma copine. J’aurais aimé que vous vous rencontriez un meilleur jour...'))); await fala('isa', tt(X('Oi! Ele fala de você o tempo todo. Prazer... mesmo nervosa.', 'Hi! He talks about you all the time. Nice to meet you... even if I’m nervous.', '¡Hola! Habla de ti todo el tiempo. Un gusto... aunque estoy nerviosa.', 'Ciao! Parla di te in continuazione. Piacere... anche se sono nervosa.', 'Coucou ! Il parle de toi tout le temps. Enchantée... même si je suis nerveuse.'))); t.isaOi = true; }
        else await fala('isa', tt(X('Oi, amore! Ele tá assim desde ontem. Roeu até a unha que eu fiz nele.', 'Hi, sweetie! He’s been like this since yesterday. He even chewed the nails I did for him.', '¡Hola, cariño! Está así desde ayer. Se comió hasta las uñas que le hice.', 'Ciao, tesoro! È così da ieri. Si è mangiato pure le unghie che gli avevo fatto.', 'Coucou, mon chou ! Il est comme ça depuis hier. Il a même rongé les ongles que je lui avais faits.')));
        await fala('toninho', tt(X('O Dentinho mandou mensagem: "preciso falar contigo, domingo, na praça". Sozinho, chefe. Sem o Careca.', 'Dentinho texted: “need to talk to you, Sunday, at the square.” Alone, boss. Without Baldie.', 'Dentinho escribió: "necesito hablar contigo, domingo, en la plaza". Solo, jefe. Sin el Pelado.', 'Dentinho ha scritto: "devo parlarti, domenica, in piazza". Da solo, capo. Senza il Pelato.', 'Dentinho a écrit : « faut que je te parle, dimanche, sur la place ». Seul, chef. Sans le Chauve.')));
        Dialogo.esconder();
        // o Dentinho chega sozinho, sem o boné
        const o0 = em(9, 7), ox = o0.x, oz = o0.z;   // (chega pelo lado leste, longe da câmera)
        D = extra(criarDentinho(false), ox, oz, 0, 'dentinho', T(TX.dentinho), 2); api.surgirV(D, D.x, D.z, yawPara(A.x - ox, A.z - oz));
        const alvoD = em(2.0, 2.2); cam(CAM_W);
        const vem = andar(D, [[alvoD.x, alvoD.z]], 1.1);
        await esperar(500);
        const sobe = Promise.all([levantar(A, a0, 0.95, 0), levantar(I, a1, 0.9, 0.85), andar(J, [[em(0.95, -0.95).x, em(0.95, -0.95).z]], 0.9)]);
        await esperar(400); olhar(A, D); olhar(I, D); olhar(J, D);
        await fala('isa', tt(X('Toni... é ele?', 'Toni... is that him?', 'Toni... ¿es él?', 'Toni... è lui?', 'Toni... c’est lui ?')));
        await fala('toninho', tt(X('É ele. Sem o boné, quase não reconheci. Fica do meu lado, amor.', 'It’s him. Without the cap I barely recognized him. Stay next to me, love.', 'Es él. Sin la gorra casi no lo reconozco. Quédate a mi lado, amor.', 'È lui. Senza il cappellino quasi non lo riconoscevo. Stammi accanto, amore.', 'C’est lui. Sans la casquette, je l’ai presque pas reconnu. Reste à côté de moi, mon amour.')));
        await vem; await sobe; olhar(D, A); olhar(A, D); olhar(I, D); olhar(J, D); D.poseFn = poseBolso;
        await fala('dentinho', tt(X('Relaxa, Toninho. Eu vim em paz. Sozinho, sem nada.', 'Relax, Toninho. I come in peace. Alone, nothing on me.', 'Tranquilo, Toninho. Vengo en paz. Solo, sin nada.', 'Tranquillo, Toninho. Vengo in pace. Da solo, niente di niente.', 'Du calme, Toninho. Je viens en paix. Seul, sans rien.')));
        await fala('dentinho', tt(X('O Bigode sumiu. Foi embora da cidade semana passada. Dizem que deve mais do que cobra. O Careca foi atrás dele.', 'The Mustache is gone. Left town last week. They say he owes more than he collects. Baldie went after him.', 'El Bigote desapareció. Se fue del pueblo la semana pasada. Dicen que debe más de lo que cobra. El Pelado se fue con él.', 'Il Baffo è sparito. Se n’è andato dalla città la settimana scorsa. Dicono che deve più di quanto incassa. Il Pelato gli è andato dietro.', 'La Moustache a disparu. Il a quitté la ville la semaine dernière. On dit qu’il doit plus qu’il ne réclame. Le Chauve l’a suivi.')));
        D.poseFn = null; D.caderno = naPonta(D, 'D', cadernoDividaMesh()); D.poseFn = poseSegura;
        await fala('dentinho', tt(X('Esse é o caderno dele. A tua página tá aqui. Pega.', 'This is his notebook. Your page is in here. Take it.', 'Este es su cuaderno. Tu página está aquí. Agárralo.', 'Questo è il suo quaderno. La tua pagina è qui. Prendilo.', 'C’est son carnet. Ta page est dedans. Prends.')));
        Dialogo.esconder(); Dr().plano('dois', A, D, { linhas: 0 }); await Dr().chegarPerto(D, A, 1.15, 1.0); await esperar(350); soltar(D.caderno); D.caderno = null; D.poseFn = null; A.caderno = naPonta(A, 'D', cadernoDividaMesh()); A.poseFn = poseSegura;   // (8.2.3) chega perto e entrega na mão
        await esperar(700);
        cam(pc(3.5, -0.2, 1.65, 0.95, 0.1, 1.15));
        soltar(A.caderno); A.caderno = naPonta(A, 'D', paginaMesh()); A.caderno.scale.setScalar(1.6);
        await fala('toninho', tt(X('"Toninho. Quatrocentos por mês. Sem prazo." ...Sem prazo.', '“Toninho. Four hundred a month. No end date.” ...No end date.', '"Toninho. Cuatrocientos por mes. Sin plazo." ...Sin plazo.', '"Toninho. Quattrocento al mese. Senza scadenza." ...Senza scadenza.', '« Toninho. Quatre cents par mois. Sans échéance. » ...Sans échéance.')));
        Dialogo.esconder();
        // rasga a página: os pedaços caem
        soltar(A.caderno); A.caderno = null; A.gesto = 'ri';
        const pedacos = []; for (let i = 0; i < 14; i++) { const g = G(); g.box(0.08 + Math.random() * 0.06, 0.006, 0.07 + Math.random() * 0.06, i % 3 ? '#f4f0e0' : '#e8dcc0', 0, 0, 0); const m = prop(malha(g), grupoCidade()); m.position.set(A.x + fx * 0.3, 1.25, A.z + fz * 0.3); m.rotation.set(Math.random() * 3, Math.random() * 3, 0); pedacos.push({ m, vx: (Math.random() - 0.5) * 0.9, vz: (Math.random() - 0.5) * 0.9 + 0.3, vy: 0.9 + Math.random() * 0.6 }); }
        const y0 = api.altura(A.x, A.z) + 0.01;
        for (let k = 0; k < 150; k++) { for (const p of pedacos) { if (p.m.position.y <= y0) continue; p.vy -= 0.035; p.vx *= 0.985; p.vz *= 0.985; p.m.position.x += p.vx / 60; p.m.position.z += p.vz / 60; p.m.position.y = Math.max(y0, p.m.position.y + p.vy / 60); p.m.rotation.z += 0.15; } await esperar(16); }
        A.gesto = null; A.poseFn = null;
        cam({ ...pc(4.2, -1.0, 1.65, 0.95, 0.4, 1.15), linhas: 3 }); await fala('isa', tt(X('Isso, Toni! Em pedacinhos!', 'That’s it, Toni! Into tiny pieces!', '¡Eso, Toni! ¡En pedacitos!', 'Così, Toni! A pezzettini!', 'C’est ça, Toni ! En mille morceaux !')));
        await fala('toninho', tt(X('...Acabou?', '...It’s over?', '...¿Se terminó?', '...È finita?', '...C’est fini ?')));
        await fala('dentinho', tt(X('Acabou. Pra você e pra mim.', 'It’s over. For you and for me.', 'Se terminó. Para ti y para mí.', 'È finita. Per te e per me.', 'C’est fini. Pour toi et pour moi.')));
        await fala('dentinho', tt(X('Toninho... aquele dia você falou que a cadeira tava lá quando eu saísse dessa. Eu saí. Tô sem nada, mas saí.', 'Toninho... that day you said the chair would be there when I got out. I got out. I’ve got nothing, but I’m out.', 'Toninho... aquel día dijiste que la silla estaría ahí cuando saliera de esto. Salí. No tengo nada, pero salí.', 'Toninho... quel giorno hai detto che la poltrona sarebbe stata lì quando ne fossi uscito. Ne sono uscito. Non ho niente, ma ne sono uscito.', 'Toninho... ce jour-là, tu as dit que le fauteuil serait là quand je m’en sortirais. Je m’en suis sorti. J’ai rien, mais je m’en suis sorti.')));
        { const c = em(4.0, 0); virar(A, J.x * 0.6 + c.x * 0.4, J.z * 0.6 + c.z * 0.4); } cam(CAM_L); await esperar(500);   // ele se vira para o jogador (de 3/4 para a câmera)
        const q = tt(X('(O Toninho olha pra você, como quem pergunta.)', '(Toninho looks at you, as if asking.)', '(Toninho te mira, como preguntando.)', '(Toninho ti guarda, come per chiedere.)', '(Toninho te regarde, comme pour te demander.)'));
        const ops = [tt(X('Dá uma chance pra ele, Toninho.', 'Give him a chance, Toninho.', 'Dale una oportunidad, Toninho.', 'Dagli una possibilità, Toninho.', 'Donne-lui une chance, Toninho.')),
          tt(X('A decisão é sua.', 'It’s your call.', 'La decisión es tuya.', 'La decisione è tua.', 'C’est ta décision.')),
          tt(X('Esse aí vai te roubar na primeira chance.', 'That guy will rob you first chance he gets.', 'Ese te va a robar a la primera oportunidad.', 'Quello ti deruberà alla prima occasione.', 'Celui-là va te voler à la première occasion.'))];
        const r = await escolher(q, ops);
        if (r === 2) { await api.falaGrossa('toninho', 'toninho', ops[2], tt(X('Talvez. Mas um dia alguém me deu uma chance também. ...Segunda, 9h, Dentinho. Começa varrendo.', 'Maybe. But someone gave me a chance once too. ...Monday, 9 AM, Dentinho. You start by sweeping.', 'Tal vez. Pero un día alguien también me dio una oportunidad. ...Lunes, 9h, Dentinho. Empiezas barriendo.', 'Forse. Ma un giorno qualcuno ha dato una possibilità anche a me. ...Lunedì, alle 9, Dentinho. Cominci spazzando.', 'Peut-être. Mais un jour, quelqu’un m’a donné une chance aussi. ...Lundi, 9 h, Dentinho. Tu commences par balayer.'))); t.cena100 = 'grossa'; }
        else {
          await fala('jog', ops[r]);
          if (r === 0) { await fala('toninho', tt(X('...Segunda-feira, 9h. Vassoura e pá. E se eu te pegar com coisa errada, Dentinho...', '...Monday, 9 AM. Broom and dustpan. And if I catch you doing anything shady, Dentinho...', '...Lunes, 9h. Escoba y pala. Y si te agarro en algo raro, Dentinho...', '...Lunedì, alle 9. Scopa e paletta. E se ti becco a fare qualcosa di storto, Dentinho...', '...Lundi, 9 h. Balai et pelle. Et si je te prends à faire un truc louche, Dentinho...'))); somarT(5); t.cena100 = 'apoio'; }
          else { await fala('toninho', tt(X('...Eu já fui ele. Segunda, 9h, Dentinho. Começa varrendo.', '...I used to be him. Monday, 9 AM, Dentinho. You start by sweeping.', '...Yo ya fui él. Lunes, 9h, Dentinho. Empiezas barriendo.', '...Io sono stato lui. Lunedì, alle 9, Dentinho. Cominci spazzando.', '...J’ai été lui. Lundi, 9 h, Dentinho. Tu commences par balayer.'))); somarT(3); t.cena100 = 'neutro'; }
        }
        olhar(A, D);
        await fala('dentinho', tt(X('Não vai se arrepender. ...E, Toninho? Um corte de presente? Pra recomeçar.', 'You won’t regret it. ...And, Toninho? A haircut on the house? To start over.', 'No te vas a arrepentir. ...¿Y, Toninho? ¿Un corte de regalo? Para empezar de nuevo.', 'Non te ne pentirai. ...E, Toninho? Un taglio in regalo? Per ricominciare.', 'Tu ne le regretteras pas. ...Et, Toninho ? Une coupe offerte ? Pour recommencer.')));
        void CAM_R; await fala('toninho', tt(X('Haha! Senta no banco. A maquininha de bolso vai comigo pra todo canto.', 'Haha! Sit on the bench. My pocket clippers go everywhere with me.', '¡Jaja! Siéntate en el banco. La maquinita de bolsillo va conmigo a todas partes.', 'Haha! Siediti sulla panchina. La macchinetta tascabile viene con me ovunque.', 'Haha ! Assieds-toi sur le banc. Ma tondeuse de poche me suit partout.')));
        Dialogo.esconder();
        // (8.2.3) o corte acontece na frente da câmera: o Dentinho senta, a maquininha passa e o cabelo cai; enquanto a Isa comenta, ele fica pronto
        await andar(D, [[a0.x + fx * 0.6, a0.z + fz * 0.6]], 1.3); await Dr().sentarNo(D, a0); { const p = { x: a0.x + fx * 0.25 - lx * 0.8, z: a0.z + fz * 0.25 - lz * 0.8 }; await andar(A, [[p.x, p.z]], 1.2); virar(A, D.x, D.z); }
        const mq = new THREE.Group(), Gm = G(); Gm.box(0.05, 0.18, 0.05, '#1c1c1f', 0, -0.08, 0); Gm.box(0.06, 0.04, 0.05, '#c9ced4', 0, -0.12, 0); mq.add(malha(Gm)); Dr().naMao(A, 'D', mq, { rz: 0.4 }); A.poseFn = (Q, m) => { const t = Q.t || 0; m.bracoD.rotation.z = 1.5 + Math.sin(t * 3) * 0.12; m.bracoD.rotation.x = 0.05 + Math.sin(t * 2.1) * 0.16; usarCotovelo(m.bracoD, 0, 0.35); m.bracoE.rotation.z = 1.25; m.bracoE.rotation.x = -0.1; usarCotovelo(m.bracoE, 0, 0.45); usarCabeca(m, -0.06); };
        cam({ px: D.x + fx * 3.3 + lx * 0.1, py: 1.6, pz: D.z + fz * 3.3 + lz * 0.1, tx: D.x, ty: 1.1, tz: D.z, linhas: 0 }); Dr().confete(D.x, 1.55, D.z, { n: 46, r: 0.35, cores: [0x3b2416, 0x2a1a10, 0x4a3020], ms: 2600 }); await esperar(2300); Dr().plano('perto', I, A, { linhas: 1 });
        await fala('isa', tt(X('Gente, ele leva máquina até pro piquenique. Isso é amor ou é obsessão?', 'Seriously, he brings clippers even to a picnic. Is that love or obsession?', 'Chicos, lleva la máquina hasta al pícnic. ¿Eso es amor u obsesión?', 'Ragazzi, si porta la macchinetta pure al picnic. È amore o ossessione?', 'Sérieux, il emporte sa tondeuse même au pique-nique. C’est de l’amour ou de l’obsession ?')));
        Dialogo.esconder(); soltar(mq); if (a0.ocupado === D) a0.ocupado = null;
        // o corte (enquanto a câmera está na Isa): o Dentinho volta com o degradê com risco, igual ao do Toninho
        try { const ap = apDentinho(); ap.estilo = acha(EC(), 'Degradê com risco'); ap.barba = 0; const R2 = ROUPAS.dentinho, D2 = api.criarNPCFixo(ap, false, R2[0], R2[1]); extra(D2, D.x, D.z, D.yaw, 'dentinho', T(TX.dentinho), 2); largar(D); api.descartarPessoa(D); extras.splice(extras.indexOf(D), 1); D = D2; } catch (e) { console.warn('[Toninho] corte do Dentinho:', e); }
        D.poseFn = null; sentarA(D, a0);                                                  // sentado no banco, com o corte novo
        const fa = (f, l) => ({ x: a0.x + fx * f + lx * l, z: a0.z + fz * f + lz * l });   // em volta do assento dele
        { const p = fa(0.35, -0.85); A.x = p.x; A.z = p.z; chao(A); } { const p = fa(0.4, 1.35); I.x = p.x; I.z = p.z; chao(I); } { const p = fa(1.1, -1.7); posJ(p.x, p.z); }
        { const c = fa(2.4, 0.15); virar(A, (c.x + D.x) / 2, (c.z + D.z) / 2); virar(I, (c.x + D.x) / 2, (c.z + D.z) / 2); virar(J, D.x, D.z); }
        { const a = fa(2.4, 0.15), b = fa(0, 0); cam({ px: a.x, py: 1.35, pz: a.z, tx: b.x, ty: 0.8, tz: b.z }); void a; cam({ px: fa(3.3, 0.35).x, py: 1.6, pz: fa(3.3, 0.35).z, tx: b.x, ty: 1.0, tz: b.z }); }
        Dr().confete(D.x, 1.9, D.z, { n: 40, r: 0.9 }); await esperar(500);
        await fala('dentinho', tt(X('...Caramba. Eu pareço gente.', '...Wow. I look like a real person.', '...Caramba. Parezco persona.', '...Accidenti. Sembro una persona per bene.', '...Waouh. J’ai l’air d’un vrai mec.')));
        await fala('toninho', tt(X('Você É gente, Dentinho. Segunda, 9h. Não atrasa.', 'You ARE a person, Dentinho. Monday, 9 AM. Don’t be late.', 'ERES persona, Dentinho. Lunes, 9h. No llegues tarde.', 'Tu SEI una persona per bene, Dentinho. Lunedì, alle 9. Non fare tardi.', 'T’ES un vrai mec, Dentinho. Lundi, 9 h. Sois pas en retard.')));
        Dialogo.esconder();
        await preto(true, 300);
        if (a0.ocupado === D) a0.ocupado = null; D.sentado = false; D.assento = 0; { const p = em(1.6, 1.6); D.x = p.x; D.z = p.z; chao(D); }
        { const p = em(0.95, 0); A.x = p.x; A.z = p.z; chao(A); } { const p = em(0.95, -0.95); posJ(p.x, p.z); }
        const vai = andar(D, [[ox, oz]], 1.3);
        // o abraço da Isa
        { const p = em(0.95, 0.62); I.x = p.x; I.z = p.z; chao(I); } { const c = em(3.0, 0.3); virar(A, c.x, c.z); } { const c = em(3.0, -0.4); virar(I, c.x, c.z); } I.poseFn = null; A.poseFn = null;   // juntinhos, os dois de 3/4 para a câmera
        cam(pc(3.4, 0.35, 1.7, 0.95, 0.35, 1.25));
        await preto(false, 350); await esperar(300);
        await fala('isa', tt(X('Agora você me conta TUDO. Desde o começo. Com detalhes.', 'Now you tell me EVERYTHING. From the beginning. With details.', 'Ahora me cuentas TODO. Desde el principio. Con detalles.', 'Adesso mi racconti TUTTO. Dall’inizio. Con i dettagli.', 'Maintenant tu me racontes TOUT. Depuis le début. Avec les détails.')));
        if (t.cena30 !== 'neutro') await fala('toninho', tt(X('Conto, amor. Tudo. E dessa vez com final bom.', 'I will, love. All of it. And this time it has a happy ending.', 'Te cuento, amor. Todo. Y esta vez con final feliz.', 'Te lo racconto, amore. Tutto. E stavolta con il lieto fine.', 'Je te raconte, mon amour. Tout. Et cette fois, ça finit bien.')));
        else await fala('toninho', tt(X('Conto, amor. Agora eu tenho a notícia boa pra dar junto.', 'I will, love. Now I have the good news to go with it.', 'Te cuento, amor. Ahora tengo la buena noticia para dar junto.', 'Te lo racconto, amore. Adesso ho la bella notizia da darti insieme.', 'Je te raconte, mon amour. Maintenant j’ai la bonne nouvelle qui va avec.')));
        I.poseFn = null; A.poseFn = null; { const c = em(4.0, -0.3); virar(A, (c.x + J.x) / 2, (c.z + J.z) / 2); } olhar(I, J);   // para o jogador, mas com o rosto para a câmera
        cam(CAM_L);
        if (t.cena30 === 'grossa' || t.cena60 === 'grossa') await fala('toninho', tt(X('Chefe. Valeu por ter vindo hoje. A gente nem sempre se entendeu, mas hoje você tava aqui. Sério.', 'Boss. Thanks for coming today. We didn’t always see eye to eye, but today you were here. Seriously.', 'Jefe. Gracias por venir hoy. No siempre nos entendimos, pero hoy estuviste aquí. En serio.', 'Capo. Grazie di essere venuto oggi. Non sempre siamo andati d’accordo, ma oggi c’eri. Sul serio.|Capo. Grazie di essere venuta oggi. Non sempre siamo andati d’accordo, ma oggi c’eri. Sul serio.', 'Chef. Merci d’être venu aujourd’hui. On ne s’est pas toujours entendus, mais aujourd’hui t’étais là. Sérieux.|Chef. Merci d’être venue aujourd’hui. On ne s’est pas toujours entendus, mais aujourd’hui t’étais là. Sérieux.')));
        else await fala('toninho', tt(X('Chefe. Obrigado. Por cada vez que você ficou. Sério.', 'Boss. Thank you. For every time you stayed. Seriously.', 'Jefe. Gracias. Por cada vez que te quedaste. En serio.', 'Capo. Grazie. Per ogni volta che sei rimasto. Sul serio.|Capo. Grazie. Per ogni volta che sei rimasta. Sul serio.', 'Chef. Merci. Pour chaque fois que tu es resté. Sérieux.|Chef. Merci. Pour chaque fois que tu es restée. Sérieux.')));
        await vai; api.sumirV(D);
        Dialogo.esconder(); await Dr().aperto(A, J, 1700); Dr().atuar(A, 'peito', 1500); await esperar(900); await preto(true, 700);   // (8.2.3) o aperto de mão
      } catch (e) { console.error(e); try { Dialogo.esconder(); } catch (e2) { /* nada */ } }
      finally {
        if (!t.cena100) t.cena100 = 'feito';
        t.livreDia = dia();
        tirarExtras(); soltarCena(A); if (I) soltarCena(I, 'isaRua'); some(); soltarJog();
        const L1 = lugar('domB'); if (L1 && L1.B) for (const a of L1.B.lugares) if (a.ocupado === J || a.ocupado === A || a.ocupado === I) a.ocupado = null;
        t.cenaDia = dia(); mudouAgenda(); gravar(); terminar(); await preto(false, 500);
      }
    }

    // ================================================================ A CASA DELE (por dentro): 7 x 6, sala, cozinha e o cantinho do treino
    //   Norte: o MANEQUIM de treino (o Jorginho) com o espelho, o pôster da Navalha Cega e a cozinha (balcão, fogão, geladeira e o pote
    //   das economias). Oeste: a porta do quarto. Leste: a foto com a Isa, o amplificador e o caixote de discos. No meio: o sofá (de
    //   frente para a câmera) com a guitarra no suporte, a mesinha e o tapete. Sudoeste: a mesinha de dois lugares. Sul: a porta.
    const CASA = {
      W: 7, D: 6, H: 2.7,
      cozinha: { x: 2.35, z: -2.12, yaw: Math.PI / 2, ap: { x: 2.0, z: -1.15 }, via: [{ x: -1.05, z: 0.9 }, { x: -1.05, z: -0.6 }] },   // (7.6.22) via: do hall para a cozinha dando a volta no sofá (antes ele atravessava o sofá)
      manequim: { x: -1.92, z: -2.05, yaw: Math.PI, ap: { x: -1.5, z: -1.15 } },
      sofa: { x: 0.13, z: 0.27, yaw: -Math.PI / 2, h: 0.46, ap: { x: 0.13, z: 1.75 } },
      guitarra: { x: 0.13, z: 0.27, yaw: -Math.PI / 2, h: 0.46, ap: { x: 0.13, z: 1.75 } },
      janta: { x: -2.95, z: 1.75, yaw: 0, h: 0.5, ap: { x: -2.95, z: 0.95 } },
      quarto: { x: -3.3, z: -0.4, ap: { x: -2.6, z: -0.4 } },
      hall: { x: -0.55, z: 1.95 },
    };
    // a rotina de casa de cada dia: [até que horas, atividade] (só vale nas horas em que a agenda diz que ele está em casa)
    const ROTINA_CASA = [
      [[7.0, 'dorme'], [8.0, 'cozinha'], [12.0, 'manequim'], [13.0, 'cozinha'], [13.6, 'janta'], [15.8, 'guitarra'], [19.4, 'manequim'], [20.1, 'cozinha'], [20.8, 'janta'], [22.8, 'sofa'], [24, 'dorme']],   // segunda (folga): treino de manhã e de noite
      [[7.2, 'dorme'], [8.4, 'cozinha'], [19.9, 'sofa'], [20.4, 'cozinha'], [21.0, 'janta'], [23.0, 'manequim'], [24, 'dorme']],                                                                  // terça
      [[7.2, 'dorme'], [8.4, 'cozinha'], [14.0, 'cozinha'], [14.6, 'janta'], [17.6, 'manequim'], [19.2, 'guitarra'], [19.9, 'cozinha'], [20.5, 'janta'], [22.6, 'sofa'], [24, 'dorme']],              // quarta: a tarde do treino
      [[7.2, 'dorme'], [8.4, 'cozinha'], [19.9, 'sofa'], [20.4, 'cozinha'], [21.0, 'janta'], [23.0, 'manequim'], [24, 'dorme']],                                                                  // quinta
      [[7.2, 'dorme'], [8.4, 'cozinha'], [20.0, 'cozinha'], [20.6, 'janta'], [23.2, 'guitarra'], [24, 'dorme']],                                                                                  // sexta: o ensaio
      [[6.3, 'dorme'], [7.4, 'cozinha'], [17.4, 'sofa'], [19.4, 'manequim'], [20.1, 'cozinha'], [20.7, 'janta'], [23.0, 'sofa'], [24, 'dorme']],                                                  // sábado
      [[7.0, 'dorme'], [8.4, 'cozinha'], [21.5, 'sofa'], [22.1, 'cozinha'], [22.7, 'janta'], [23.7, 'guitarra'], [24, 'dorme']],                                                                 // domingo: a noite depois da Isa
    ];
    function atividadeCasa(h) {
      h = h == null ? dd().hora : h;
      const e = estadoAgora(); if (e.onde !== 'casa') return null;
      const L = ROTINA_CASA[ds()] || ROTINA_CASA[0];
      for (const [ate, at] of L) if (h < ate) return at;
      return 'dorme';
    }
    function construirCasa(A) {
      const { Geo, MAT, guardar, texCanvas, texLetreiro } = A;
      const grupo = new THREE.Group(), Gc = new Geo(), W = CASA.W, D = CASA.D, H = CASA.H, x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2;
      const R = { grupo, col: [], colJog: [], pisos: [], assentos: [], pessoas: [], extras: [], ocl: [], fundo: 0x120e10, cam: { dist: 6.0, pitch: 0.82 } };
      R.lim = { x0: x0 + 0.35, x1: x1 - 0.35, z0: z0 + 0.35, z1: z1 - 0.35 };
      const bloq = (x, z, w, d) => R.col.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
      const sentar = (x, z, fx, fz, h, tipo) => R.assentos.push({ x, z, fx, fz, h, tipo: tipo || 'cadeira' }) - 1;
      const quadroP = (tex, w, h, x, y, z, ry) => { const m = new THREE.Mesh(guardar(new THREE.PlaneGeometry(w, h)), guardar(new THREE.MeshLambertMaterial({ map: tex }))); m.position.set(x, y, z); m.rotation.y = ry || 0; grupo.add(m); return m; };
      // o piso (taco escuro) e as paredes (grafite com meia parede vinho), o rodapé
      const tex = guardar(texCanvas(32, 32, (g, w, h) => { g.fillStyle = '#5a3a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#4e3224'; for (let i = 0; i < 4; i++) g.fillRect(i * 8, 0, 1, h); g.fillStyle = '#664434'; g.fillRect(2, 4, 4, 12); g.fillRect(18, 14, 4, 12); g.fillRect(10, 20, 4, 10); g.fillRect(26, 2, 4, 10); }));
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      const geo = guardar(new THREE.PlaneGeometry(W, D)), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W / 2.4, uv.getY(i) * D / 2.4);
      const piso = new THREE.Mesh(geo, guardar(new THREE.MeshLambertMaterial({ map: tex }))); piso.rotation.x = -Math.PI / 2; grupo.add(piso);
      const PAR = '#4a4a52', BAIXO = '#6a2a2e', HB = 1.0;
      for (const [y0, y1, c] of [[0, HB, BAIXO], [HB, H, PAR]]) {
        Gc.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], c, [0, 0, 1]); Gc.quad([x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1], c, [0, 0, -1]);
        Gc.quad([x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], c, [1, 0, 0]); Gc.quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], c, [-1, 0, 0]);
      }
      Gc.box(W - 0.1, 0.04, 0.04, '#1c1c1f', 0, HB, z0 + 0.03); Gc.box(0.04, 0.04, D - 0.1, '#1c1c1f', x0 + 0.03, HB, 0); Gc.box(0.04, 0.04, D - 0.1, '#1c1c1f', x1 - 0.03, HB, 0);
      // a porta de saída (sul) e o capacho
      const pz = z1 - 0.03;
      Gc.quad([0.62, 0, pz], [-0.62, 0, pz], [-0.62, 2.25, pz], [0.62, 2.25, pz], '#2a2a30', [0, 0, -1]); Gc.box(1.3, 0.02, 0.7, '#1c1c1f', 0, 0, z1 - 0.5); Gc.box(1.0, 0.022, 0.4, '#c8352b', 0, 0, z1 - 0.5);
      R.entrada = { x: 0, z: z1 - 1.3, yaw: Math.PI / 2 }; R.saida = { x: 0, z: z1 - 0.8 };
      // ---- o MANEQUIM de treino (noroeste): a base, o pé, a cabeça com cabelo e o espelho atrás; a bancadinha com as ferramentas
      const MQ = { x: -2.72, z: -2.05 };
      Gc.box(0.5, 0.05, 0.5, '#1c1c1f', MQ.x, 0, MQ.z); Gc.box(0.06, 1.18, 0.06, '#9aa0a6', MQ.x, 0.05, MQ.z); Gc.box(0.16, 0.12, 0.16, '#c99a6e', MQ.x, 1.23, MQ.z);   // a base, o pé e o pescoço
      Gc.box(0.34, 0.38, 0.3, '#d4a77c', MQ.x, 1.35, MQ.z); Gc.box(0.04, 0.05, 0.08, '#2a1a12', MQ.x + 0.17, 1.52, MQ.z - 0.07); Gc.box(0.04, 0.05, 0.08, '#2a1a12', MQ.x + 0.17, 1.52, MQ.z + 0.07);   // a cabeça (olhando para o leste, para ele)
      Gc.box(0.36, 0.1, 0.32, '#2a1a12', MQ.x - 0.01, 1.71, MQ.z); Gc.box(0.12, 0.26, 0.32, '#2a1a12', MQ.x - 0.12, 1.5, MQ.z);   // o cabelo (em cima e atrás): degradê pela metade
      bloq(MQ.x, MQ.z, 0.5, 0.5);
      Gc.box(0.05, 1.3, 0.9, '#c9ced4', x0 + 0.04, 0.95, MQ.z); Gc.box(0.03, 1.2, 0.8, '#9ac8e0', x0 + 0.07, 1.0, MQ.z);   // o espelho na parede oeste
      Gc.box(0.5, 0.78, 0.4, '#3a3a40', -2.6, 0, z0 + 0.22 + 0.9); bloq(-2.6, z0 + 1.12, 0.5, 0.42);   // a bancadinha (do lado, encostada)
      Gc.box(0.2, 0.06, 0.06, '#1c1c1f', -2.68, 0.79, z0 + 1.05); Gc.box(0.12, 0.02, 0.05, '#c9ced4', -2.5, 0.79, z0 + 1.18); Gc.box(0.08, 0.14, 0.08, '#3fb7b0', -2.75, 0.79, z0 + 1.2);   // a máquina, a tesoura e o borrifador
      // ---- o PÔSTER da Navalha Cega e o da turnê (norte, no meio)
      quadroP(guardar(texLetreiro('NAVALHA CEGA', '#1c1c1f', '#e8302a', 1.3, 0.26)), 1.3, 0.26, -0.7, 2.05, z0 + 0.03, 0);
      { const tp = guardar(texCanvas(24, 32, (g) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, 24, 32); g.fillStyle = '#1c1c1f'; g.fillRect(2, 2, 20, 6); g.fillRect(6, 12, 12, 12); g.fillStyle = '#f2c230'; g.fillRect(8, 15, 3, 3); g.fillRect(13, 15, 3, 3); g.fillRect(9, 20, 6, 2); g.fillStyle = '#e8302a'; g.fillRect(2, 27, 20, 3); }));
        quadroP(tp, 0.6, 0.8, -0.7, 1.4, z0 + 0.03, 0); quadroP(guardar(texCanvas(24, 32, (g) => { g.fillStyle = '#e86a9a'; g.fillRect(0, 0, 24, 32); g.fillStyle = '#1c1c1f'; for (let i = 0; i < 4; i++) g.fillRect(3, 4 + i * 7, 18, 3); g.fillStyle = '#f4f4ec'; g.fillRect(9, 12, 6, 8); })), 0.45, 0.6, 0.1, 1.45, z0 + 0.03, 0); }
      // ---- a COZINHA (nordeste): balcão com fogão e pia, armário em cima, a geladeira (com os ímãs) e o pote das economias
      Gc.box(2.1, 0.9, 0.6, '#2a2a30', 2.35, 0, z0 + 0.33); Gc.box(2.2, 0.05, 0.64, '#c9ced4', 2.35, 0.9, z0 + 0.35); bloq(2.35, z0 + 0.33, 2.1, 0.66);
      Gc.box(0.62, 0.02, 0.5, '#1c1c1f', 2.9, 0.95, z0 + 0.35); for (const [dx, dz] of [[-0.15, -0.1], [0.15, -0.1], [-0.15, 0.12], [0.15, 0.12]]) Gc.box(0.16, 0.012, 0.16, '#5a5a60', 2.9 + dx, 0.97, z0 + 0.35 + dz);
      Gc.box(0.2, 0.12, 0.2, '#c8352b', 2.78, 0.98, z0 + 0.25); Gc.box(0.5, 0.04, 0.4, '#9aa0a6', 1.95, 0.93, z0 + 0.35); Gc.box(0.04, 0.22, 0.04, '#9aa0a6', 1.95, 0.95, z0 + 0.12);
      Gc.box(2.0, 0.55, 0.35, '#1c1c1f', 2.35, 1.65, z0 + 0.19); for (let i = 0; i < 3; i++) Gc.box(0.04, 0.12, 0.02, '#c9ced4', 1.65 + i * 0.66, 1.8, z0 + 0.37);
      Gc.box(0.7, 1.78, 0.62, '#e8302a', 0.85, 0, z0 + 0.34); Gc.box(0.03, 0.35, 0.03, '#f4f4ec', 1.15, 0.9, z0 + 0.66); bloq(0.85, z0 + 0.34, 0.72, 0.64);   // a geladeira vermelha (retrô)
      for (const [x, y, c] of [[0.72, 1.35, '#f2c230'], [0.95, 1.2, '#1c1c1f'], [0.68, 1.05, '#3fb7b0']]) Gc.box(0.1, 0.1, 0.01, c, x, y, z0 + 0.655);
      const pote = new THREE.Group(); { const vid = new THREE.Mesh(guardar(new THREE.BoxGeometry(0.16, 0.22, 0.16)), guardar(new THREE.MeshLambertMaterial({ color: 0xcfe8f0, transparent: true, opacity: 0.45 }))); vid.position.y = 0.11; pote.add(vid); const Gm = new Geo(); Gm.box(0.13, 0.1, 0.13, '#d8b040', 0, 0.0, 0); Gm.box(0.17, 0.03, 0.17, '#9aa0a6', 0, 0.22, 0); pote.add(Gm.malha(MAT)); pote.position.set(1.6, 0.93, z0 + 0.42); grupo.add(pote); }
      // ---- o lado LESTE: a foto com a Isa, o amplificador, o caixote de discos e a planta
      { const tf = guardar(texCanvas(20, 16, (g) => { g.fillStyle = '#8ac8e8'; g.fillRect(0, 0, 20, 16); g.fillStyle = '#f4d070'; g.fillRect(0, 12, 20, 4); g.fillStyle = '#946042'; g.fillRect(4, 4, 4, 4); g.fillStyle = '#1c1c1f'; g.fillRect(4, 3, 4, 2); g.fillRect(4, 8, 4, 5); g.fillStyle = '#e8c3a0'; g.fillRect(12, 4, 4, 4); g.fillStyle = '#d6ae5c'; g.fillRect(11, 3, 6, 2); g.fillRect(11, 4, 1, 5); g.fillRect(16, 4, 1, 5); g.fillStyle = '#f4a6c8'; g.fillRect(12, 8, 4, 5); g.fillStyle = '#e8302a'; g.fillRect(9, 5, 2, 2); }));
        Gc.box(0.05, 0.6, 0.72, '#1c1c1f', x1 - 0.04, 1.3, -0.9); quadroP(tf, 0.62, 0.5, x1 - 0.075, 1.6, -0.9, -Math.PI / 2); }
      Gc.box(0.5, 0.55, 0.36, '#1c1c1f', 3.0, 0, 0.75); Gc.box(0.4, 0.38, 0.01, '#3a3a40', 2.82, 0.08, 0.75); Gc.box(0.03, 0.03, 0.3, '#f2c230', 2.76, 0.48, 0.75); bloq(3.0, 0.75, 0.52, 0.4);   // o amplificador
      Gc.box(0.55, 0.36, 0.55, '#8a6a3a', 3.0, 0, 2.2); for (let i = 0; i < 7; i++) Gc.box(0.48, 0.32, 0.015, ['#1c1c1f', '#c8352b', '#f2c230', '#2a3f66', '#e86a9a', '#1c1c1f', '#3fb7b0'][i], 3.0, 0.08, 2.0 + i * 0.06); bloq(3.0, 2.2, 0.57, 0.57);
      Gc.box(0.3, 0.32, 0.3, '#3a3a40', x1 - 0.4, 0, -2.0 + 0.0); Gc.box(0.46, 0.5, 0.46, '#4f8a3a', x1 - 0.4, 0.32, -2.0); void 0;   // (a planta fica atrás do balcão: enfeite)
      // ---- a porta do QUARTO (oeste)
      Gc.box(0.06, 2.12, 0.98, '#1c1c1f', x0 + 0.035, 0, CASA.quarto.z); Gc.box(0.04, 2.02, 0.86, '#3a3a40', x0 + 0.07, 0.04, CASA.quarto.z); Gc.box(0.05, 0.05, 0.05, '#c9ced4', x0 + 0.1, 1.0, CASA.quarto.z + 0.32);
      quadroP(guardar(texLetreiro('NÃO ENTRE', '#e8302a', '#f4f4ec', 0.5, 0.12)), 0.5, 0.12, x0 + 0.1, 1.7, CASA.quarto.z, Math.PI / 2);
      // ---- a SALA: o sofá preto (de frente para a câmera), a mesinha, o tapete xadrez e o suporte da guitarra
      const SX = 0.6;
      Gc.box(2.3, 0.3, 0.62, '#1c1c1f', SX, 0.06, 0.29); Gc.box(0.98, 0.1, 0.5, '#2a2a30', SX - 0.47, 0.36, 0.31); Gc.box(0.98, 0.1, 0.5, '#2a2a30', SX + 0.47, 0.36, 0.31);
      Gc.box(2.3, 0.62, 0.22, '#2a2a30', SX, 0.34, -0.04); for (const x of [SX - 1.08, SX + 1.08]) Gc.box(0.16, 0.6, 0.78, '#2a2a30', x, 0.06, 0.25); bloq(SX, 0.2, 2.4, 0.86);
      Gc.box(0.34, 0.3, 0.12, '#e8302a', SX + 0.75, 0.46, 0.12);   // a almofada vermelha
      Gc.box(2.6, 0.01, 1.8, '#1c1c1f', SX, 0.003, 1.15); for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) if ((i + k) % 2) Gc.box(0.42, 0.012, 0.42, '#f4f4ec', SX - 1.05 + i * 0.42, 0.004, 0.52 + k * 0.42);
      const MX = SX + 0.4;
      Gc.box(0.9, 0.04, 0.5, '#3a2a22', MX, 0.38, 1.2); for (const [dx, dz] of [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]]) Gc.box(0.05, 0.38, 0.05, '#1c1c1f', MX + dx, 0, 1.2 + dz); bloq(MX, 1.2, 0.92, 0.52);
      Gc.box(0.18, 0.02, 0.24, '#e86a9a', MX - 0.2, 0.42, 1.2); Gc.box(0.1, 0.08, 0.1, '#1c1c1f', MX + 0.25, 0.42, 1.25);   // a revista da Isa e a caneca
      // a guitarra no suporte (some quando ele toca)
      const guit = new THREE.Group(); { const Gg = new Geo(); Gg.box(0.12, 0.04, 0.12, '#1c1c1f', 0, 0, 0); Gg.box(0.03, 0.6, 0.03, '#1c1c1f', 0, 0.02, 0); Gg.box(0.36, 0.44, 0.08, '#e8302a', 0, 0.22, 0.05); Gg.box(0.1, 0.1, 0.085, '#1c1c1f', 0, 0.42, 0.05); Gg.box(0.06, 0.62, 0.05, '#3a2a22', 0, 0.66, 0.05); Gg.box(0.09, 0.12, 0.05, '#1c1c1f', 0, 1.28, 0.05); guit.add(Gg.malha(MAT)); }
      guit.position.set(2.05, 0, 0.3); grupo.add(guit); bloq(2.05, 0.3, 0.3, 0.3);
      // a MESINHA de dois lugares (sudoeste)
      const TX0 = -2.25, TZ = 1.75;
      const cil = (r, h, c, x, y, z) => { const m = new THREE.Mesh(guardar(new THREE.CylinderGeometry(r, r, h, 14)), guardar(new THREE.MeshLambertMaterial({ color: c }))); m.position.set(x, y + h / 2, z); grupo.add(m); return m; };
      cil(0.05, 0.7, '#1c1c1f', TX0, 0, TZ); cil(0.22, 0.03, '#1c1c1f', TX0, 0, TZ); cil(0.4, 0.04, '#c9ced4', TX0, 0.7, TZ); bloq(TX0, TZ, 0.82, 0.82);
      for (const [dx, yaw] of [[-0.7, 0], [0.7, Math.PI]]) { const cx = TX0 + dx, fx = Math.cos(yaw); Gc.box(0.4, 0.05, 0.4, '#e8302a', cx, 0.46, TZ); Gc.box(0.05, 0.5, 0.4, '#1c1c1f', cx - fx * 0.19, 0.5, TZ); for (const [a, b] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) Gc.box(0.04, 0.46, 0.04, '#9aa0a6', cx + a, 0, TZ + b); bloq(cx, TZ, 0.4, 0.4); }
      CASA.janta.x = TX0 - 0.7; CASA.janta.z = TZ; CASA.janta.ap = { x: TX0 - 0.7, z: TZ - 0.85 };
      const iJan = sentar(TX0 + 0.7, TZ, -1, 0, 0.5);                                // a cadeira de quem visita
      sentar(SX + 0.47, 0.31, 0, 1, 0.46, 'sofa');                                     // o lado do sofá de quem visita
      // a luz: o lustre e a luminária vermelha da sala
      { const l = new THREE.PointLight(0xffd0a0, 0.65, 7); l.position.set(0.3, 2.3, -0.4); grupo.add(l); const l2 = new THREE.PointLight(0xff8a8a, 0.3, 5); l2.position.set(-2.4, 2.0, -1.8); grupo.add(l2); }
      Gc.box(0.3, 0.06, 0.3, '#1c1c1f', 0.3, H - 0.06, -0.4); Gc.box(0.22, 0.18, 0.22, '#f4e2b8', 0.3, H - 0.26, -0.4);
      grupo.add(Gc.malha(MAT));
      R.casaToninho = { iJan, guit, pote, cabeca: { x: MQ.x, y: 1.7, z: MQ.z } };
      return R;
    }
    // ---- o Toninho lá dentro: a rotina de casa (anda entre os cantos pelo meio da sala)
    function toninhoDentro() { const A = criarToninho('casual'); A.tipo = 'toninhoCasa'; A.vel = 1.2; A.y = 0; registrarFala(A); return A; }   // (7.6.22) tipo próprio: com 'cena' o cidade.js zerava o andando a cada quadro e ele deslizava sem mexer as pernas
    // (7.6.22) o caminho entre dois cantos passa pelo hall; o canto que precisa contornar um móvel tem os pontos próprios (via, do hall até ele)
    function rotaCasa(P0, P1, fim) { const L = [P0.ap || P0].concat((P0.via || []).slice().reverse(), [CASA.hall], P1 ? (P1.via || []).concat([P1.ap || P1, P1]) : [], fim ? [fim] : []); return L.map((p) => ({ x: p.x, z: p.z })); }
    function irPara(A, at) {
      const P0 = CASA[A.at] || CASA.hall, P1 = CASA[at] || CASA.hall;
      A.rotaD = rotaCasa(P0, P1); A.indo = at;
      largarDentro(A);
    }
    function largarDentro(A) {
      for (const k of ['guitarra', 'cel', 'prato']) { if (A[k]) soltar(A[k]); A[k] = null; }
      const C = M.casa; if (C && C.R && C.R.casaToninho && C.R.casaToninho.guit) C.R.casaToninho.guit.visible = true;
      A.sentado = false; A.poseFn = null; A.comendo = 0; A.y = 0; A.cortando = false;
      if (A.m) for (const b of [A.m.bracoE, A.m.bracoD]) if (b) { b.rotation.x = 0; b.rotation.z = 0; if (b.cotovelo) usarCotovelo(b, 0, 0); }
    }
    function guitarraMesh() { const g = G(); g.box(0.08, 0.44, 0.36, '#e8302a', 0, 0, 0); g.box(0.085, 0.1, 0.1, '#1c1c1f', 0, 0.2, 0); g.box(0.05, 0.62, 0.06, '#3a2a22', 0, 0.55, 0); g.box(0.05, 0.12, 0.09, '#1c1c1f', 0, 0.9, 0); return malha(g); }
    function chegouEm(A, at) {
      const P = CASA[at]; A.at = at; A.indo = null; if (!P) return;
      if (at === 'dorme' || at === 'quarto' || at === 'sai') return;
      A.x = P.x; A.z = P.z; A.yaw = A.yawAlvo = P.yaw;
      if (P.h) { A.sentado = true; A.assento = P.h; A.y = 0; }
      if (at === 'sofa') { A.cel = naPonta(A, 'D', celularMesh()); A.poseFn = poseCelular; }
      else if (at === 'guitarra') { const g = guitarraMesh(); g.position.set(0.32, 0.72, 0.06); g.rotation.x = 0.0; g.rotation.z = -1.15; A.m.corpo.add(g); A.guitarra = g; const C = M.casa; if (C && C.R.casaToninho.guit) C.R.casaToninho.guit.visible = false; A.poseFn = poseGuitarra; }
      else if (at === 'manequim') { A.poseFn = poseCorta; A.cortando = true; }
      else if (at === 'cozinha') A.poseFn = poseMexe;
      else if (at === 'janta') { const g = G(); g.box(0.26, 0.02, 0.26, '#f4f4ec', 0, 0, 0); g.box(0.16, 0.05, 0.12, '#e8c070', 0, 0.02, 0); g.box(0.05, 0.03, 0.12, '#f2c230', 0.04, 0.05, 0); const m = malha(g); m.position.set(P.x + 0.32, 0.75, P.z); S().grupo.add(m); A.prato = m; A.comendo = 99; }
    }
    function passoDentro(A, alvo, dt) {
      const dx = alvo.x - A.x, dz = alvo.z - A.z, d = Math.hypot(dx, dz); if (d < 0.06) { A.andando = false; return true; }
      const v = Math.min(d, A.vel * dt), J = S().jog, nx = A.x + dx / d * v, nz = A.z + dz / d * v;
      if (A.passa > 0) A.passa -= dt;
      else if (Math.hypot(J.x - nx, J.z - nz) < 0.55 && Math.hypot(J.x - nx, J.z - nz) < Math.hypot(J.x - A.x, J.z - A.z)) { A.andando = false; A.espera = (A.espera || 0) + dt; A.yawAlvo = yawPara(dx, dz); if (A.espera < 1.4) return false; A.espera = 0; A.passa = 1.2; }   // esperou: passa de lado (pede licença)
      A.x = nx; A.z = nz; A.yawAlvo = yawPara(dx, dz); A.andando = true; return false;
    }
    // os fios caindo da cabeça do manequim (no máximo 36: os mais velhos voltam para cima)
    function fiosManequim(C, A, dt) {
      const K = C.R.casaToninho, F = C.fios || (C.fios = []);
      if (A && A.cortando && !A.fala) {
        C.tF = (C.tF || 0) - dt;
        if (C.tF <= 0) {
          C.tF = 0.22; let f = F.length < 36 ? null : F.shift();
          if (!f) { const m = new THREE.Mesh(C.geoF || (C.geoF = api.guardar(new THREE.BoxGeometry(0.03, 0.01, 0.01))), C.matF || (C.matF = api.guardar(new THREE.MeshLambertMaterial({ color: 0x2a1a12 })))); S().grupo.add(m); f = { m }; }
          f.m.position.set(K.cabeca.x + 0.1 + Math.random() * 0.08, K.cabeca.y - Math.random() * 0.1, K.cabeca.z + (Math.random() - 0.5) * 0.3); f.m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
          f.vy = -0.15 - Math.random() * 0.3; f.vx = Math.random() * 0.25; f.vz = (Math.random() - 0.5) * 0.25; F.push(f);
        }
      }
      for (const f of F) { if (f.m.position.y <= 0.008) continue; f.vy -= 2.5 * dt; f.m.position.x += f.vx * dt; f.m.position.z += f.vz * dt; f.m.position.y = Math.max(0.006, f.m.position.y + f.vy * dt); f.m.rotation.z += dt * 4; }
    }
    function entrou(nome, R) {
      if (nome !== 'casaToninho' || !R || !R.casaToninho) return;
      M.casa = { R, A: null, fios: [] };
      const K = R.casaToninho; if (K.pote) { const t = TO(); K.pote.scale.y = faseD() === 'livre' ? 1.0 : t.cena60 ? 0.6 : 0.35; }   // o pote das economias vai enchendo
      const at = atividadeCasa();
      if (at && at !== 'dorme') { const A = M.casa.A = toninhoDentro(); chegouEm(A, at); }
    }
    function saiu(nome) {
      if (nome === 'barbearia' && !M.cena) { M.reservaBarb = null; M.cenaBarb = false; }   // (7.6.21) saiu antes da cena começar
      if (nome && nome !== 'casaToninho') return;
      const C = M.casa; M.casa = null; if (!C) return;
      if (C.A) { try { largarDentro(C.A); api.descartarPessoa(C.A); } catch (e) { /* nada */ } }
      const s = S(); if (s && s.falantesExtra && s.falantesExtra.toninho && C.A && s.falantesExtra.toninho.A === C.A) delete s.falantesExtra.toninho;
    }
    function tickDentro(dt) {
      const s = S(), C = M.casa; if (!C || !s.dentro || s.dentro.nome !== 'casaToninho') return;
      fiosManequim(C, C.A, dt);
      if (M.cena) return;
      const A = C.A; if (!A) { const at = atividadeCasa(); if (at && at !== 'dorme') { C.A = toninhoDentro(); C.A.x = 0; C.A.z = CASA.hall.z + 0.7; C.A.at = 'hall'; irPara(C.A, at); } return; }   // chegou em casa com o jogador lá dentro
      if (A.fala) { A.andando = false; return; }
      const quer = atividadeCasa() || 'sai';
      if (A.indo) {
        const alvo = A.rotaD && A.rotaD[0];
        if (!alvo) { chegouEm(A, A.indo); return; }
        if (passoDentro(A, alvo, dt)) { A.rotaD.shift(); if (!A.rotaD.length) { const fim = A.indo; chegouEm(A, fim); if (fim === 'dorme' || fim === 'sai') { try { api.descartarPessoa(A); } catch (e) { /* nada */ } C.A = null; } } }
        return;
      }
      if (quer !== A.at) {
        if (quer === 'dorme') { A.rotaD = rotaCasa(CASA[A.at] || CASA.hall, CASA.quarto); A.indo = 'dorme'; largarDentro(A); return; }
        if (quer === 'sai') { const e = C.R.saida || { x: 0, z: 2.2 }; A.rotaD = rotaCasa(CASA[A.at] || CASA.hall, null, { x: e.x, z: e.z + 0.3 }); A.indo = 'sai'; largarDentro(A); return; }
        irPara(A, quer); return;
      }
      const J = s.jog, perto = Math.hypot(J.x - A.x, J.z - A.z) < 2.0;
      if (!A.sentado) A.yawAlvo = perto && A.at !== 'manequim' && A.at !== 'cozinha' ? yawPara(J.x - A.x, J.z - A.z) : (CASA[A.at] || {}).yaw || A.yaw;
    }
    function alvosDentro(v) {
      const s = S(), C = M.casa; if (!C || !s.dentro || s.dentro.nome !== 'casaToninho' || M.cena) return;
      const A = C.A; if (!A || A.fala || A.indo) return;
      v.push({ x: A.x, z: A.z, r: 1.9, txt: T(TX.falar), fn: () => conversarCasa(A), y: A.sentado ? 2.0 : 2.6, pri: true });
    }
    async function conversarCasa(A) {
      const d = dd(), k = dia() + ':casa:' + A.at, vistos = d.toninhoOi || (d.toninhoOi = {});
      const poseAntes = A.poseFn, cortava = A.cortando; A.fala = true; A.poseFn = null; A.cortando = false; if (A.cel) A.cel.visible = false; if (A.comendo) A.comendo = 0;
      try {
        const manha = A.at === 'cozinha' && dd().hora < 11, L0 = manha ? OI_CASA.cafe : OI_CASA[A.at === 'janta' ? 'cozinha' : A.at];
        if (!vistos[k] && L0) { vistos[k] = 1; registrarFala(A); const J = S().jog; if (!A.sentado) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); await fala('toninho', tt(L0)); }
        A.fala = false; await conversar('casa', A);
      } finally { A.fala = false; if (A.at && CASA[A.at] && !A.indo) { A.poseFn = poseAntes; A.cortando = cortava; if (A.cel) A.cel.visible = true; if (A.at === 'janta') A.comendo = 99; } }
    }
    // entrar na casa: com 50 corações ou mais, com ele em casa e acordado
    const portaCasa = () => { const C = api.casaToninho ? api.casaToninho() : null; return C ? { nome: 'casaToninho', x: C.sx, z: C.sz, sai: Math.atan2(-(C.sz - C.z), 0) } : null; };
    async function entrarCasa() {
      if (valT() < LIMIAR_CASA) { recado(tt(X('Você ainda não é tão próximo do Toninho para entrar na casa dele.|Você ainda não é tão próxima do Toninho para entrar na casa dele.', 'You’re not close enough to Toninho yet to go into his house.', 'Todavía no eres tan cercano a Toninho para entrar en su casa.|Todavía no eres tan cercana a Toninho para entrar en su casa.', 'Non sei ancora abbastanza vicino a Toninho per entrare in casa sua.|Non sei ancora abbastanza vicina a Toninho per entrare in casa sua.', 'Tu n’es pas encore assez proche de Toninho pour entrer chez lui.'))); return; }
      const e = estadoAgora(), at = atividadeCasa();
      if (at === 'dorme') { recado(tt(X('O Toninho já está dormindo. Melhor não incomodar.', 'Toninho is already asleep. Better not disturb him.', 'Toninho ya está durmiendo. Mejor no molestar.', 'Toninho sta già dormendo. Meglio non disturbarlo.', 'Toninho dort déjà. Mieux vaut ne pas le déranger.'))); return; }
      if (!at) {
        const o = e.onde === 'anda' ? e.para : e.onde;
        recado(o === 'barbearia' || o === 'almoco' || o === 'portaB' ? tt(X('O Toninho está na barbearia agora.', 'Toninho is at the barbershop right now.', 'Toninho está en la barbería ahora.', 'Toninho è al negozio adesso.', 'Toninho est au salon en ce moment.'))
          : domingo() ? tt(X('O Toninho saiu com a Isa. Domingo é o dia dela.', 'Toninho went out with Isa. Sunday is her day.', 'Toninho salió con Isa. El domingo es el día de ella.', 'Toninho è uscito con Isa. La domenica è il giorno di lei.', 'Toninho est sorti avec Isa. Le dimanche, c’est son jour à elle.'))
            : tt(X('O Toninho não está em casa agora.', 'Toninho isn’t home right now.', 'Toninho no está en casa ahora.', 'Toninho non è in casa adesso.', 'Toninho n’est pas chez lui en ce moment.')));
        return;
      }
      const P = portaCasa(); if (P) await api.entrarEm(P);
    }

    function limpar() {
      limparProps(); tirarExtras(); saiu(); tirarToalha(); someDentinho(); if (M.banq) { soltar(M.banq); M.banq = null; }
      for (const k of ['A', 'I']) if (M[k]) { try { largar(M[k]); api.descartarPessoa(M[k]); } catch (e) { /* nada */ } M[k] = null; }
      const s = S(); if (s && s.falantesExtra) for (const k of ['toninho', 'isa', 'dentinho', 'careca']) delete s.falantesExtra[k];
      M.roupa = null; M.cena = false; M.cenaBarb = false; M.reservaBarb = null; zerarRotas();
    }
    return { tick, alvos, alvosDentro, entrou, saiu, limpar, estado, agendaDoDia, lugar, rotaEntre, conversar, papo, faseD, TO, _M: M, _api: api,
      viagensLinha, construirCasa, atividadeCasa, isaJunto, ap: apToninho,   // (8.0.18) o rosto dele na pelada do complexo (lazerMetro.js)
      barbeariaAberta, rotuloFechada, desconto, liberado, falaNaBarbearia, livre, falaDentinho, cenaNaBarbearia, reservarCenaBarbearia, cenaPendenteBarbearia, apDentinho, ROUPA_DENTINHO: ROUPAS.dentinho,
      cenas: { cena30, cena60, cena100, apresentacao, conversarIsa, entrarCasa } };
  }

  window.FutebolJS.registrarFase({ id: 'toninho', nome: 'Toninho', nucleoMinimo: '7.6.18', iniciar: async () => {}, criar });
})();
