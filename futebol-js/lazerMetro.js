/* =====================================================================
   FUTEBOL JS · lazerMetro.js · (8.0.18) ATIVIDADES E ENTRETENIMENTO (a cidade grande) e A VIDA DOS COLEGAS DE TIME
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'lazerMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js: o ponto 'lazer' do mapa leva ao lugar 'mtLazer' (o saguão do complexo, montado aqui) e, depois de
     um jogo oficial bom, o lugar 'mtVest' (o vestiário do estádio) roda a cena do colega. C (o que vem do metropole.js):
     { api, M, T, t, dd, mt, info, SB, card, avisoCard, gravar, passar, receber, hh, sala, pronto, pxl, PISO, K, fechar, irPara,
       acao, emPe, sentarEm, semDe, raiz, avisoTV, poseNada, esconderJog, legenda, abrirMapa, desmontarHud, fundoCena, pagar, semGrana }.
   - (8.0.19, pedido do Herick) SEM SAGUÃO: tocar no ponto 'lazer' do mapa abre direto o cartão das atividades (escolher(), com o tempo
     de viagem no texto), depois o jeito de jogar (aleatório ou com o time formado: a lista e o Zap Zap acontecem ainda no mapa) e só
     então viaja; rodar(plano) joga e volta ao mapa, com o resultado por cima dele. O BOLICHE (bolicheMetro.js) entra no cartão.
     O saguão 'mtLazer' continua montável (o código das portas fica), mas o mapa não leva mais até ele.
   - (8.0.21) O BASQUETE abriu: Basquete no cartão das atividades (e, no saguão, a recepção e a porta) pergunta 3x3 (meia quadra, 3 contra 3, até 11 ou 21) ou 5x5 (quadra
     inteira, 2 tempos de 3 ou 5 min) e segue o fluxo da pelada (time aleatório, ou formar o time com amigos e contatos pelo Zap Zap,
     2 h depois). O JOGO fica no basqueteMetro.js (carregado na primeira vez: bq()); jogarBasquete monta os times (habDe: as habilidades
     do futebol viram as do basquete, com o jeito de cada amigo, BASQ_AMIGO; o jogador com a PRÁTICA de lazer.basq.xp), abre o ginásio
     sobre o mapa e devolve o resultado; resultadoBq mostra os pontos, o melhor em quadra e os corações. No Zap do basquete, as falas sem
     futebol (ZAP_BQ, ZAP_JOG_BQ_NOVO); na lista do time, o nível e o jeito de quadra (NOTA_BQ, nivelBq). Pela HUD do mapa, rodar(plano) joga e
     volta ao mapa (voltarMapa); pelo saguão, voltarAoComplexo(). O metropole.js chama tickBq(dt) a cada quadro (o basquete anda;
     tick(dt) segue sendo o do boliche). Salva em metro.lazer.basq = { jogos,
     v, d, pts, reb, ast, rec, xp }.
   - (8.0.42, pedido do Herick) O TÊNIS abriu: o jogo inteiro fica no tenisMetro.js (M.ten, carregado como o boliche): no cartão da QUADRA,
     Tênis chama M.ten.escolher() (simples ou duplas, com quem: sorteado agora ou até 3 pelo Zap Zap, o parceiro, o piso, o tamanho e o
     aluguel) e, depois da viagem, rodar(plano) chama M.ten.rodar(plano): a quadra sobre o mapa, a partida, o relógio, os corações e o
     resultado. O tickBq(dt) também anda o tênis. O tenisMetro.js recebe daqui (LZ) a lista, o Zap Zap, o jogadorAmigo e o apAmigo.
   - O COMPLEXO (o saguão): balcão da recepção com a Kátia, as portas pintadas de cada atividade e o painel com os horários.
     Na recepção: FUTSAL (6 x 6), SINTÉTICO (society, 6 x 6), VÁRZEA (7 x 7) e BASQUETE (8.0.21) jogáveis; o TÊNIS (8.0.42) também; o BOLICHE aparece como
     "em breve" se o arquivo não veio; o CINEMA paga para ver um anúncio (15 s = 30 fakes, 30 s = 100 fakes; o tempo do jogo não passa), como na cidadezinha.
   - AS PELADAS (só em dia SEM jogo do clube; o complexo fecha às 22h30):
       · TIME ALEATÓRIO: joga agora, com quem estiver por lá (todo mundo sorteado).
       · FORMAR TIME: a lista com duas abas. AMIGOS: quem tem 20 corações ou mais (o nível de cada um está em NIVEL_AMIGO: o Seu
         Valdemar é velho e vive no lanche, então é ruim; o Seu Alcimar foi goleiro profissional, é muito bom, mas cansa rápido).
         JOGADORES: os colegas de clube que passaram o contato no vestiário. O que faltar para fechar o time vem sorteado (nome,
         habilidades e aparência). Depois da escolha, a CENA DO ZAP ZAP: o jogador cria o grupo, manda o convite para 2 horas depois
         e cada convidado digita (1,5 a 2 s) e confirma do seu jeito (3 falas por pessoa; quem está trabalhando nessa hora tem outras
         3: fecha o lanche, a barbearia, o caixa...). Todo mundo aceita. O jogador espera no complexo e o jogo começa.
       · A PARTIDA: Casa (o nosso time) x Fora (um time sorteado, com nível, nomes e aparência sorteados). Sem nome de time.
         Conta na carreira (app Carreira: sintético, futsal e várzea) e mexe nas habilidades como as outras peladas.
       · DEPOIS: +3 corações com cada amigo que jogou (uma vez por dia por amigo), Ativo +2, Tranquilo +1, e o grupo comenta o
         resultado no Zap Zap (vitória, empate, derrota, os gols do jogador).
   - O VESTIÁRIO (depois de um jogo OFICIAL em que o jogador fez gol, deu assistência, ganhou jogando bem ou teve nota boa): 60% de
     chance, uma vez por dia. Um colega do elenco (de verdade: o mesmo nome e rosto do serieb.js), de uniforme ou sem camisa, vem
     elogiar. Responder TRANQUILO ("foi o time todo") faz ele passar o contato: "X foi adicionado aos seus contatos." Confiante:
     ele ri e fica por isso. Grosso: ele se afasta (e não volta a elogiar), Tranquilo e Humilde caem.
   - Desempenho: o saguão é uma sala só (1 Geo, atlas, 1 luz, ~45 malhas com a recepcionista); o vestiário, uma sala (1 Geo, atlas, 1
     luz, 2 bonecos). O Zap Zap é HTML (dentro do #raizJogo, que já é a área visível: nada passa da tela) e não roda nada por quadro.
   - Salva em historia.cidade (dados.metro): contatos: [{ k, nome, sem, pos, hab, cl, dia, est }] · lazer: { jogos, v, e, d, ult,
     amigos: { id: dia } } · vest: { dia, grossos: [k] }.
   - (8.0.50) selecionar(..., { sem, resto }): a festa em casa (casaVida.js) tira quem mora junto da lista e troca o aviso do sorteio.
   (8.1.1, pedidos do Herick) Fora do país só quem mora junto pode ser chamado (os amigos da cidadezinha não vêm). Quem mora junto e
     deixou o negócio com gerente (ou está fora do país) não aparece como "trabalhando". O cinema do complexo abre 24 h. O vestiário
     depois de 4 ou 5 gols: a conversa sempre acontece, com as falas próprias (VEST.muitos).
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pk = (l) => l[Math.floor(Math.random() * l.length)];
  const r1 = (v) => Math.round(v * 10) / 10;

  // ------------------------------------------------------------------ os textos da interface
  const TX = {
    lugar: X('Atividades e entretenimento', 'Activities and entertainment', 'Actividades y entretenimiento', 'Attività e intrattenimento', 'Activités et divertissement'),
    recep: X('Falar com a recepção', 'Talk to the front desk', 'Hablar con la recepción', 'Parla con la reception', 'Parler à l’accueil'),
    recepNome: X('Kátia, da recepção', 'Kátia, front desk', 'Kátia, de la recepción', 'Kátia, della reception', 'Kátia, de l’accueil'),
    quadraT: X('Quadra: futsal, basquete e tênis', 'Court: futsal, basketball and tennis', 'Cancha: fútbol sala, básquet y tenis', 'Campo: calcio a 5, basket e tennis', 'Terrain : futsal, basket et tennis'),
    campoT: X('Campinho: sintético e várzea', 'Local pitch: turf and Sunday league', 'Canchita: sintética y potrero', 'Campetto: sintetico e amatoriale', 'Petit terrain : synthétique et amateur'),
    oQue: X('O que você quer fazer?', 'What do you want to do?', '¿Qué quieres hacer?', 'Cosa vuoi fare?', 'Que veux-tu faire ?'),
    futsal: X('Futsal', 'Futsal', 'Fútbol sala', 'Calcio a 5', 'Futsal'), sintetico: X('Campo sintético', 'Turf pitch', 'Cancha sintética', 'Campo sintetico', 'Terrain synthétique'), varzea: X('Campo de várzea', 'Sunday league pitch', 'Potrero', 'Campetto', 'Terrain vague'),   // (8.0.18) 'Sintético' e 'Várzea' já são chaves do livre.js e do fase2.js, com outra tradução
    futsalS: X('Quadra, 6 contra 6', 'Court, 6 vs 6', 'Cancha, 6 contra 6', 'Campo coperto, 6 contro 6', 'Terrain, 6 contre 6'),
    sinteticoS: X('Society, 6 contra 6', 'Seven-a-side pitch, 6 vs 6', 'Fútbol 7, 6 contra 6', 'Calcio a 7, 6 contro 6', 'Foot à 7, 6 contre 6'),
    varzeaS: X('Campo de terra, 7 contra 7', 'Dirt pitch, 7 vs 7', 'Cancha de tierra, 7 contra 7', 'Campo in terra, 7 contro 7', 'Terrain en terre, 7 contre 7'),
    boliche: X('Boliche', 'Bowling', 'Bolos', 'Bowling', 'Bowling'), tenis: X('Tênis', 'Tennis', 'Tenis', 'Tennis', 'Tennis'), basquete: X('Basquete', 'Basketball', 'Baloncesto', 'Basket', 'Basket'),
    cinema: X('Cinema', 'Cinema', 'Cine', 'Cinema', 'Cinéma'), cinemaS: X('Ver um anúncio e ganhar fakes', 'Watch an ad and earn fakes', 'Ver un anuncio y ganar fakes', 'Guarda una pubblicità e guadagna fakes', 'Regarder une pub et gagner des fakes'),
    embreve: X('Em breve', 'Coming soon', 'Próximamente', 'Prossimamente', 'Bientôt'),
    sair: X('Nada, obrigado|Nada, obrigada', 'Nothing, thanks|Nothing, thanks', 'Nada, gracias|Nada, gracias', 'Niente, grazie|Niente, grazie', 'Rien, merci|Rien, merci'),
    jogoHoje: X('Hoje tem jogo do clube. As peladas ficam para um dia sem jogo.', 'There’s a club match today. Pickup games are for days without a match.', 'Hoy hay partido del club. Las pachangas quedan para un día sin partido.', 'Oggi c’è la partita del club. Le partitelle sono per i giorni senza partita.', 'Il y a un match du club aujourd’hui. Les matchs entre amis, c’est pour un jour sans match.'),
    jogoHojeC: X('Hoje tem jogo do clube', 'Club match today', 'Hoy juega el club', 'Oggi gioca il club', 'Match du club aujourd’hui'),
    fechadoAgora: X('O complexo está fechado. Abre às 6h e fecha às 22h30.', 'The complex is closed. It opens at 6 am and closes at 10:30 pm.', 'El complejo está cerrado. Abre a las 6 y cierra a las 22:30.', 'Il centro è chiuso. Apre alle 6 e chiude alle 22:30.', 'Le complexe est fermé. Il ouvre à 6 h et ferme à 22 h 30.'),
    tarde: X('Já é tarde para começar uma partida. O complexo fecha às 22h30.', 'It’s too late to start a match. The complex closes at 10:30 pm.', 'Ya es tarde para empezar un partido. El complejo cierra a las 22:30.', 'È tardi per iniziare una partita. Il centro chiude alle 22:30.', 'Il est trop tard pour commencer un match. Le complexe ferme à 22 h 30.'),
    como: X('Como você quer jogar?', 'How do you want to play?', '¿Cómo quieres jugar?', 'Come vuoi giocare?', 'Comment veux-tu jouer ?'),
    aleat: X('Jogar com um time aleatório', 'Play with a random team', 'Jugar con un equipo al azar', 'Gioca con una squadra a caso', 'Jouer avec une équipe au hasard'),
    aleatS: X('Agora, com quem estiver aqui', 'Now, with whoever is here', 'Ahora, con quien esté aquí', 'Adesso, con chi c’è', 'Maintenant, avec qui est là'),
    formar: X('Formar o meu time', 'Build my team', 'Armar mi equipo', 'Formare la mia squadra', 'Former mon équipe'),
    formarS: X('Chamar no Zap Zap: jogo às {0}', 'Invite on Zap Zap: match at {0}', 'Llamar por Zap Zap: partido a las {0}', 'Invita su Zap Zap: partita alle {0}', 'Inviter sur Zap Zap : match à {0}'),
    formarTarde: X('Para formar time, o jogo seria às {0}: tarde demais. Hoje só dá time aleatório.', 'To build a team, the match would be at {0}: too late. Today it’s random teams only.', 'Para armar equipo, el partido sería a las {0}: demasiado tarde. Hoy solo hay equipo al azar.', 'Per formare la squadra la partita sarebbe alle {0}: troppo tardi. Oggi solo squadra a caso.', 'Pour former une équipe, le match serait à {0} : trop tard. Aujourd’hui, seulement équipe au hasard.'),
    cancelar: X('Cancelar', 'Cancel', 'Cancelar', 'Annulla', 'Annuler'),
    tempo: X('Quanto tempo de jogo?', 'How long should the match be?', '¿Cuánto tiempo de partido?', 'Quanto dura la partita?', 'Combien de temps de jeu ?'),
    min5: X('5 minutos', '5 minutes', '5 minutos', '5 minuti', '5 minutes'), min3: X('3 minutos', '3 minutes', '3 minutos', '3 minuti', '3 minutes'),
    // a lista do time
    selTit: X('Formar o time: {0}', 'Build the team: {0}', 'Armar el equipo: {0}', 'Formare la squadra: {0}', 'Former l’équipe : {0}'),
    abaAmigos: X('Amigos', 'Friends', 'Amigos', 'Amici', 'Amis'), abaJog: X('Jogadores', 'Players', 'Jugadores', 'Giocatori', 'Joueurs'),
    vagas: X('{0} de {1} vagas', '{0} of {1} spots', '{0} de {1} lugares', '{0} di {1} posti', '{0} sur {1} places'),
    resto: X('O que faltar vem sorteado.', 'Any open spot is filled at random.', 'Lo que falte se completa al azar.', 'I posti liberi vengono sorteggiati.', 'Les places libres sont tirées au sort.'),
    nivel: X('Nível {0}', 'Level {0}', 'Nivel {0}', 'Livello {0}', 'Niveau {0}'),
    semAmigos: X('Ninguém com 20 corações ou mais ainda. Amizade se constrói conversando e passando tempo junto.', 'No one with 20 hearts or more yet. Friendship is built by talking and spending time together.', 'Todavía nadie con 20 corazones o más. La amistad se construye hablando y pasando tiempo juntos.', 'Ancora nessuno con 20 cuori o più. L’amicizia si costruisce parlando e passando tempo insieme.', 'Personne avec 20 cœurs ou plus pour l’instant. L’amitié se construit en parlant et en passant du temps ensemble.'),
    semJog: X('Nenhum colega de clube nos seus contatos ainda. Depois de um jogo bom, alguém do elenco pode vir falar com você no vestiário.', 'No teammates in your contacts yet. After a good match, someone from the squad may come talk to you in the dressing room.', 'Todavía no hay compañeros en tus contactos. Después de un buen partido, alguien del plantel puede venir a hablarte en el vestuario.', 'Ancora nessun compagno nei tuoi contatti. Dopo una bella partita, qualcuno della rosa può venire a parlarti nello spogliatoio.', 'Aucun coéquipier dans tes contacts pour l’instant. Après un bon match, quelqu’un de l’effectif peut venir te parler au vestiaire.'),
    chamar: X('Chamar no Zap Zap', 'Invite on Zap Zap', 'Llamar por Zap Zap', 'Invita su Zap Zap', 'Inviter sur Zap Zap'),
    escolhaUm: X('Escolha pelo menos uma pessoa', 'Pick at least one person', 'Elige al menos a una persona', 'Scegli almeno una persona', 'Choisis au moins une personne'),
    cheio: X('O time já está cheio.', 'The team is already full.', 'El equipo ya está completo.', 'La squadra è già al completo.', 'L’équipe est déjà complète.'),
    trabalha: X('Trabalhando nessa hora', 'Working at that time', 'Trabajando a esa hora', 'Al lavoro a quell’ora', 'Au travail à cette heure-là'),
    clubeDe: X('Colega de clube · {0}', 'Teammate · {0}', 'Compañero de club · {0}', 'Compagno di squadra · {0}', 'Coéquipier · {0}'),
    POS: { GK: X('goleiro', 'goalkeeper', 'portero', 'portiere', 'gardien'), DEF: X('defensor', 'defender', 'defensa', 'difensore', 'défenseur'), MID: X('meia', 'midfielder', 'centrocampista', 'centrocampista', 'milieu'), FWD: X('atacante', 'forward', 'delantero', 'attaccante', 'attaquant') },
    // o Zap Zap
    grupo: X('{0} às {1}', '{0} at {1}', '{0} a las {1}', '{0} alle {1}', '{0} à {1}'),
    criou: X('Você criou o grupo "{0}"', 'You created the group "{0}"', 'Creaste el grupo "{0}"', 'Hai creato il gruppo "{0}"', 'Tu as créé le groupe "{0}"'),
    adicionou: X('Você adicionou {0}', 'You added {0}', 'Añadiste a {0}', 'Hai aggiunto {0}', 'Tu as ajouté {0}'),
    voce: X('Você', 'You', 'Tú', 'Tu', 'Toi'), e: X(' e ', ' and ', ' y ', ' e ', ' et '),
    digitando: X('{0} está digitando...', '{0} is typing...', '{0} está escribiendo...', '{0} sta scrivendo...', '{0} écrit...'),
    mensagem: X('Mensagem', 'Message', 'Mensaje', 'Messaggio', 'Message'),
    enviar: X('Enviar', 'Send', 'Enviar', 'Invia', 'Envoyer'),
    pular: X('Pular', 'Skip', 'Saltar', 'Salta', 'Passer'),
    continuar: X('Continuar', 'Continue', 'Continuar', 'Continua', 'Continuer'),
    convite: [
      X('Fala, galera! Hoje tem {0} às {1}, aqui no complexo. Vocês estão convidados! Quem vem?', 'Hey everyone! There’s {0} today at {1}, here at the complex. You’re all invited! Who’s in?', '¡Hola, gente! Hoy hay {0} a las {1}, aquí en el complejo. ¡Están invitados! ¿Quién viene?', 'Ciao a tutti! Oggi c’è {0} alle {1}, qui al centro. Siete tutti invitati! Chi viene?', 'Salut tout le monde ! Aujourd’hui il y a {0} à {1}, ici au complexe. Vous êtes invités ! Qui vient ?'),
      X('Bora jogar? Vai ter {0} hoje às {1}, no complexo. Já reservei, só faltam vocês!', 'Wanna play? There’s {0} today at {1}, at the complex. Already booked, we just need you!', '¿Jugamos? Hay {0} hoy a las {1}, en el complejo. ¡Ya reservé, solo faltan ustedes!', 'Giochiamo? C’è {0} oggi alle {1}, al centro. Ho già prenotato, mancate solo voi!', 'On joue ? Il y a {0} aujourd’hui à {1}, au complexe. C’est réservé, il ne manque que vous !'),
      X('Galera, marquei {0} às {1} no complexo. Bora suar a camisa? Vocês estão convidados!', 'Guys, I booked {0} at {1} at the complex. Let’s break a sweat? You’re all invited!', 'Gente, reservé {0} a las {1} en el complejo. ¿Sudamos la camiseta? ¡Están invitados!', 'Ragazzi, ho prenotato {0} alle {1} al centro. Si suda? Siete tutti invitati!', 'Les amis, j’ai réservé {0} à {1} au complexe. On mouille le maillot ? Vous êtes invités !'),
    ],
    tipoMin: { basq3: X('um basquete 3x3', 'a 3x3 basketball game', 'un básquet 3x3', 'una partita di basket 3x3', 'un basket 3x3'), basq5: X('um basquete 5x5', 'a 5x5 basketball game', 'un básquet 5x5', 'una partita di basket 5x5', 'un basket 5x5'), futsal: X('um futsal', 'futsal', 'un fútbol sala', 'una partita di calcio a 5', 'un futsal'), sintetico: X('um racha no sintético', 'a game on the turf', 'una pachanga en la sintética', 'una partitella sul sintetico', 'un match sur le synthétique'), varzea: X('uma várzea', 'a dirt-pitch game', 'un partido en el potrero', 'una partita al campetto', 'un match sur le terrain vague') },
    marcado: X('Jogo marcado às {0}. Todo mundo confirmou.', 'Match set for {0}. Everyone confirmed.', 'Partido a las {0}. Todos confirmaron.', 'Partita fissata alle {0}. Tutti hanno confermato.', 'Match prévu à {0}. Tout le monde a confirmé.'),
    esperar: X('Esperar aqui ({0})', 'Wait here ({0})', 'Esperar aquí ({0})', 'Aspetta qui ({0})', 'Attendre ici ({0})'),
    casa: X('Casa', 'Home', 'Local', 'Casa', 'Domicile'), fora: X('Fora', 'Away', 'Visitante', 'Ospiti', 'Extérieur'),
    compNome: { futsal: X('Futsal no complexo', 'Futsal at the complex', 'Fútbol sala en el complejo', 'Calcio a 5 al centro', 'Futsal au complexe'), sintetico: X('Racha no sintético do complexo', 'Turf game at the complex', 'Pachanga en la sintética del complejo', 'Partitella sul sintetico del centro', 'Match sur le synthétique du complexe'), varzea: X('Várzea do complexo', 'Dirt-pitch game at the complex', 'Potrero del complejo', 'Campetto del centro', 'Terrain vague du complexe') },
    aviso: X('{0}: Casa x Fora!', '{0}: Home vs Away!', '{0}: ¡Local contra Visitante!', '{0}: Casa contro Ospiti!', '{0} : Domicile contre Extérieur !'),
    fim: X('Fim de jogo: Casa {0} x {1} Fora.', 'Full time: Home {0} x {1} Away.', 'Final: Local {0} x {1} Visitante.', 'Fine partita: Casa {0} x {1} Ospiti.', 'Fin du match : Domicile {0} x {1} Extérieur.'),
    fimGols: X('Você fez {0}.', 'You scored {0}.', 'Marcaste {0}.', 'Hai segnato {0}.', 'Tu as marqué {0}.'),
    gol1: X('1 gol', '1 goal', '1 gol', '1 gol', '1 but'), golN: X('{0} gols', '{0} goals', '{0} goles', '{0} gol', '{0} buts'),
    amizadeLinha: X('Jogar junto aproximou vocês: +{0} corações com {1}.', 'Playing together brought you closer: +{0} hearts with {1}.', 'Jugar juntos los acercó: +{0} corazones con {1}.', 'Giocare insieme vi ha avvicinato: +{0} cuori con {1}.', 'Jouer ensemble vous a rapprochés : +{0} cœurs avec {1}.'),
    // o cinema
    cineQ: X('Cinema do complexo: o "filme" é um anúncio, e o tempo do jogo não passa.', 'The complex cinema: the "movie" is an ad, and game time doesn’t pass.', 'Cine del complejo: la "película" es un anuncio y el tiempo del juego no pasa.', 'Cinema del centro: il "film" è una pubblicità e il tempo del gioco non passa.', 'Cinéma du complexe : le « film » est une pub, et le temps du jeu ne passe pas.'),
    cine15: X('Sessão de 15 s (+30 fakes)', '15 s session (+30 fakes)', 'Sesión de 15 s (+30 fakes)', 'Spettacolo da 15 s (+30 fakes)', 'Séance de 15 s (+30 fakes)'),
    cine30: X('Sessão de 30 s (+100 fakes)', '30 s session (+100 fakes)', 'Sesión de 30 s (+100 fakes)', 'Spettacolo da 30 s (+100 fakes)', 'Séance de 30 s (+100 fakes)'),
    cineAd: X('Assista até o fim para ganhar os fakes.', 'Watch to the end to earn the fakes.', 'Mira hasta el final para ganar los fakes.', 'Guarda fino alla fine per guadagnare i fakes.', 'Regarde jusqu’au bout pour gagner les fakes.'),
    cineOk: X('Você ganhou {0} fakes.', 'You earned {0} fakes.', 'Ganaste {0} fakes.', 'Hai guadagnato {0} fakes.', 'Tu as gagné {0} fakes.'),
    cineSem: X('Nenhum anúncio disponível agora. Tente de novo daqui a pouco.', 'No ad available right now. Try again in a bit.', 'No hay anuncios disponibles ahora. Inténtalo en un rato.', 'Nessuna pubblicità disponibile ora. Riprova tra poco.', 'Aucune pub disponible pour le moment. Réessaie dans un instant.'),
    // as placas das portas do saguão
    pFutsal: X('FUTSAL', 'FUTSAL', 'FÚTBOL SALA', 'CALCIO A 5', 'FUTSAL'), pSint: X('SINTÉTICO', 'TURF', 'SINTÉTICA', 'SINTETICO', 'SYNTHÉTIQUE'), pVarzea: X('VÁRZEA', 'DIRT PITCH', 'POTRERO', 'CAMPETTO', 'TERRAIN'),
    pBoliche: X('BOLICHE', 'BOWLING', 'BOLOS', 'BOWLING', 'BOWLING'), pBasq: X('BASQUETE', 'BASKETBALL', 'BALONCESTO', 'BASKET', 'BASKET'), pCine: X('CINEMA', 'CINEMA', 'CINE', 'CINEMA', 'CINÉMA'),
    pEmBreve: X('EM BREVE', 'SOON', 'PRONTO', 'PRESTO', 'BIENTÔT'),
    // o vestiário
    vestLeg: X('No vestiário, depois do jogo...', 'In the dressing room, after the match...', 'En el vestuario, después del partido...', 'Nello spogliatoio, dopo la partita...', 'Au vestiaire, après le match...'),
    contato: X('{0} foi adicionado aos seus contatos.', '{0} was added to your contacts.', '{0} fue añadido a tus contactos.', '{0} è stato aggiunto ai tuoi contatti.', '{0} a été ajouté à tes contacts.'),
    respQ: X('Responder', 'Reply', 'Responder', 'Rispondi', 'Répondre'),
    // (8.0.19) a escolha pela HUD, direto no mapa (sem o saguão com as portas)
    oQueViagem: X('{0}\nO que você quer fazer lá?', '{0}\nWhat do you want to do there?', '{0}\n¿Qué quieres hacer allí?', '{0}\nCosa vuoi fare lì?', '{0}\nQue veux-tu faire là-bas ?'),
    oQueAqui: X('Você já está no complexo. O que você quer fazer?', 'You’re already at the complex. What do you want to do?', 'Ya estás en el complejo. ¿Qué quieres hacer?', 'Sei già al centro. Cosa vuoi fare?', 'Tu es déjà au complexe. Que veux-tu faire ?'),
    irEsperar: X('Ir para o complexo e esperar lá (até as {0})', 'Go to the complex and wait there (until {0})', 'Ir al complejo y esperar allí (hasta las {0})', 'Andare al centro e aspettare lì (fino alle {0})', 'Aller au complexe et attendre là-bas (jusqu’à {0})'),
    bolicheS: X('Pista com 2 a 5 adversários', 'A lane with 2 to 5 opponents', 'Pista con 2 a 5 rivales', 'Pista con 2 a 5 avversari', 'Une piste avec 2 à 5 adversaires'),
    // (8.0.21) o BASQUETE (o jogo em si fica no basqueteMetro.js)
    basq3: X('Basquete 3x3', 'Basketball 3x3', 'Básquet 3x3', 'Basket 3x3', 'Basket 3x3'), basq3S: X('Meia quadra, 3 contra 3', 'Half court, 3 vs 3', 'Media cancha, 3 contra 3', 'Mezzo campo, 3 contro 3', 'Demi-terrain, 3 contre 3'),
    basq5: X('Basquete 5x5', 'Basketball 5x5', 'Básquet 5x5', 'Basket 5x5', 'Basket 5x5'), basq5S: X('Quadra inteira, 5 contra 5', 'Full court, 5 vs 5', 'Cancha completa, 5 contra 5', 'Campo intero, 5 contro 5', 'Terrain entier, 5 contre 5'),
    tenisS: X('Simples ou duplas', 'Singles or doubles', 'Individual o dobles', 'Singolare o doppio', 'Simple ou double'),   // (8.0.42)
    basqueteS: X('3x3 ou 5x5', '3x3 or 5x5', '3x3 o 5x5', '3x3 o 5x5', '3x3 ou 5x5'), bqQ: X('Qual jogo?', 'Which game?', '¿Qué partido?', 'Quale partita?', 'Quel match ?'),
    bqDur: X('Até quanto?', 'Play to?', '¿Hasta cuánto?', 'Fino a quanto?', 'Jusqu’à combien ?'), bqAte: X('Até {0} pontos', 'To {0} points', 'Hasta {0} puntos', 'Fino a {0} punti', 'En {0} points'),
    bqAteS: X('ou {0} minutos', 'or {0} minutes', 'o {0} minutos', 'o {0} minuti', 'ou {0} minutes'), bqTempos: X('2 tempos de {0} min', '2 halves of {0} min', '2 tiempos de {0} min', '2 tempi da {0} min', '2 mi-temps de {0} min'),
    bqEu: X('Você: pontos {0} · rebotes {1} · assistências {2}.', 'You: points {0} · rebounds {1} · assists {2}.', 'Tú: puntos {0} · rebotes {1} · asistencias {2}.', 'Tu: punti {0} · rimbalzi {1} · assist {2}.', 'Toi : points {0} · rebonds {1} · passes décisives {2}.'),   // (8.0.21) sem plural errado com 1
    bqMvp: X('Melhor em quadra: {0}.', 'Player of the game: {0}.', 'Mejor de la cancha: {0}.', 'Migliore in campo: {0}.', 'Meilleur joueur : {0}.'),
    bqMvpEu: X('Melhor em quadra: você!', 'Player of the game: you!', 'Mejor de la cancha: ¡tú!', 'Migliore in campo: tu!', 'Meilleur joueur : toi !'),
    bqPratica: X('A prática apareceu: seu arremesso e seu drible estão melhores.', 'Practice pays off: your shooting and ball handling got better.', 'La práctica se nota: tu tiro y tu dribling mejoraron.', 'La pratica si vede: tiro e palleggio sono migliorati.', 'L’entraînement paie : ton tir et ton dribble se sont améliorés.'),
    bqAbandono: X('Você saiu no meio da partida.|Você saiu no meio da partida.', 'You left in the middle of the game.|You left in the middle of the game.', 'Te fuiste en medio del partido.|Te fuiste en medio del partido.', 'Sei uscito a metà partita.|Sei uscita a metà partita.', 'Tu es parti en plein match.|Tu es partie en plein match.'),
    carregando: X('Carregando…', 'Loading…', 'Cargando…', 'Caricamento…', 'Chargement…'),
    bqSem: X('A quadra de basquete não abriu agora. Tente de novo daqui a pouco.', 'The basketball court didn’t open right now. Try again in a bit.', 'La cancha de básquet no abrió ahora. Inténtalo en un rato.', 'Il campo da basket ora non si è aperto. Riprova tra poco.', 'Le terrain de basket ne s’est pas ouvert. Réessaie dans un instant.'),
  };

  // ------------------------------------------------------------------ OS AMIGOS (quem tem coração no cidade.js: COM_CORACAO)
  //   nome: como aparece no grupo · f: mulher · alvo: o nível (1 a 10) · pos: onde ele joga melhor · d: o que muda das habilidades
  //   (somado ao alvo, depois preso entre 1 e 10) · nota: a linha da lista. Quem tem emprego tem trab: [[dias da semana (0 = segunda), de, até]]
  const NIVEL_AMIGO = {
    val: { nome: 'Seu Valdemar', alvo: 2.6, pos: 'DEF', d: { velocidade: -1.6, resistencia: -1.8, recuperacao: -1.2, drible: -0.8, forca: 1.4, chute: 0.6 },
      nota: X('Já tem idade e vive no lanche: chuta forte, mas não corre', 'Getting on in years and lives at the snack bar: kicks hard, but doesn’t run', 'Ya tiene sus años y vive en el puesto: patea fuerte, pero no corre', 'Ha i suoi anni e vive in paninoteca: tira forte, ma non corre', 'Il a de l’âge et vit au snack : frappe fort, mais ne court pas'),
      trab: [[[1, 2, 3, 4], 8, 20], [[0], 9.5, 20], [[5], 9.25, 14], [[5], 17, 20]] },
    vizinho: { nome: 'Seu Alcimar', alvo: 7.6, pos: 'GK', d: { goleiro: 2.2, defesa: 1.0, resistencia: -4.6, recuperacao: -3.2, velocidade: -3.0, passe: 0.4 },
      nota: X('Ex-goleiro profissional: muito bom, mas cansa rápido', 'Former pro goalkeeper: very good, but tires quickly', 'Ex portero profesional: muy bueno, pero se cansa rápido', 'Ex portiere professionista: bravissimo, ma si stanca presto', 'Ancien gardien pro : très bon, mais se fatigue vite') },
    joao: { nome: 'João', alvo: 5.0, pos: 'FWD', d: { finalizacao: 0.6, chute: 0.4, desarme: -0.8 },
      nota: X('Animado, gosta de finalizar', 'Lively, loves to shoot', 'Animado, le gusta definir', 'Entusiasta, ama tirare in porta', 'Enthousiaste, adore frapper au but') },
    lucia: { nome: 'Lúcia', f: true, alvo: 4.2, pos: 'MID', d: { passe: 0.8, forca: -0.8, chute: -0.4 },
      nota: X('Joga leve e toca a bola certinho', 'Plays light and passes neatly', 'Juega liviana y pasa bien la pelota', 'Gioca leggera e passa la palla con cura', 'Joue léger et passe proprement'),
      trab: [[[0, 1, 2, 3, 4], 7.83, 17]] },
    julia: { nome: 'Júlia', f: true, alvo: 6.8, pos: 'MID', d: { velocidade: 1.2, resistencia: 1.6, drible: 0.8, goleiro: -3 },
      nota: X('Atleta: rápida e não cansa', 'An athlete: fast and tireless', 'Atleta: rápida y no se cansa', 'Atleta: veloce e instancabile', 'Athlète : rapide et infatigable') },
    cadu: { nome: 'Cadu', alvo: 5.0, pos: 'GK', d: { goleiro: 1.4, defesa: 0.4, drible: -1.0, finalizacao: -1.0 },
      nota: X('Tímido, mas seguro no gol', 'Shy, but reliable in goal', 'Tímido, pero seguro en el arco', 'Timido, ma sicuro in porta', 'Timide, mais solide dans les buts'),
      trab: [[[0, 1, 2, 3, 4], 7.75, 15]] },
    toninho: { nome: 'Toninho', alvo: 4.0, pos: 'DEF', d: { forca: 1.2, desarme: 0.8, passe: -0.8, efeito: -0.6 },
      nota: X('Raçudo: chega forte na dividida', 'Gritty: goes in hard on tackles', 'Aguerrido: va fuerte a cada pelota', 'Grintoso: entra duro in ogni contrasto', 'Accrocheur : va fort dans les duels'),
      trab: [[[1, 3, 4], 8.75, 19], [[2], 8.75, 13], [[5], 7.75, 16]] },
    carla: { nome: 'Carla', f: true, alvo: 3.2, pos: 'MID', d: { resistencia: -1.6, recuperacao: -1.0, passe: 0.6, efeito: 0.6 },
      nota: X('Cansada do forno, mas tem um toque bonito', 'Tired from the oven, but has a lovely touch', 'Cansada del horno, pero tiene un toque lindo', 'Stanca dal forno, ma ha un bel tocco', 'Fatiguée par le four, mais a une jolie touche'),
      trab: [[[2, 3, 4, 5, 6], 16.75, 24]] },
    rosa: { nome: 'Rosa', f: true, alvo: 3.0, pos: 'MID', d: { velocidade: -0.8, resistencia: -0.6, passe: 0.4 },
      nota: X('Falante, joga se os pés deixarem', 'Chatty, plays if her feet allow', 'Habladora, juega si los pies la dejan', 'Chiacchierona, gioca se i piedi glielo permettono', 'Bavarde, joue si ses pieds le permettent'),
      trab: [[[0, 1, 2, 3, 4, 5], 7.83, 15]] },
  };
  const ORDEM_AMIGOS = ['vizinho', 'julia', 'joao', 'cadu', 'lucia', 'toninho', 'carla', 'rosa', 'val'];

  // as confirmações no Zap Zap: 3 do jeito de cada um e, para quem trabalha nessa hora, 3 do trabalho. {0} = o nome do jogador, {1} = a hora
  const ZAP = {
    val: { ok: [
      X('Futebol? Com esse joelho? Tô dentro, mas ninguém me dá carrinho!', 'Football? With this knee? I’m in, but nobody slide-tackles me!', '¿Fútbol? ¿Con esta rodilla? Me apunto, ¡pero nadie me barre!', 'Calcio? Con questo ginocchio? Ci sto, ma niente scivolate su di me!', 'Du foot ? Avec ce genou ? J’en suis, mais personne ne me tacle !'),
      X('Vou, {0}. Mas se eu cansar, fico no gol reclamando do juiz.', 'I’ll come, {0}. But if I get tired, I’ll stay in goal complaining about the ref.', 'Voy, {0}. Pero si me canso, me quedo en el arco quejándome del árbitro.', 'Vengo, {0}. Ma se mi stanco, sto in porta a lamentarmi dell’arbitro.', 'Je viens, {0}. Mais si je fatigue, je reste dans les buts à râler contre l’arbitre.'),
      X('Às {1}? Tô lá. Levo um sanduíche pro intervalo, que eu não sou de ferro.', 'At {1}? I’ll be there. I’m bringing a sandwich for half-time, I’m not made of iron.', '¿A las {1}? Allí estaré. Llevo un sándwich para el descanso, que no soy de hierro.', 'Alle {1}? Ci sono. Porto un panino per l’intervallo, non sono di ferro.', 'À {1} ? J’y serai. J’apporte un sandwich pour la mi-temps, je ne suis pas en fer.')],
      trab: [
      X('Vou fechar o lanche aqui. Os clientes que esperem, que hoje tem bola!', 'I’m closing the snack bar. The customers can wait, there’s football today!', 'Cierro el puesto. Que esperen los clientes, ¡hoy hay fútbol!', 'Chiudo la paninoteca. I clienti aspetteranno, oggi si gioca!', 'Je ferme le snack. Les clients attendront, aujourd’hui il y a foot !'),
      X('Tô na chapa ainda, mas desligo o fogo e vou. Guarda um lugar na zaga pra mim.', 'Still at the grill, but I’ll turn it off and come. Save me a spot at the back.', 'Todavía estoy en la plancha, pero apago el fuego y voy. Guárdenme un lugar atrás.', 'Sono ancora alla piastra, ma spengo e vengo. Tenetemi un posto in difesa.', 'Je suis encore au grill, mais j’éteins et j’arrive. Gardez-moi une place en défense.'),
      X('Baixei a porta do lanche! Hoje o podrão espera. Às {1} eu tô lá.', 'Snack bar shutters down! Today the burgers can wait. I’ll be there at {1}.', '¡Bajé la persiana del puesto! Hoy las hamburguesas esperan. A las {1} estoy.', 'Ho abbassato la saracinesca! Oggi i panini aspettano. Alle {1} ci sono.', 'Rideau baissé au snack ! Aujourd’hui les burgers attendront. À {1} j’y suis.')] },
    vizinho: { ok: [
      X('Separa as luvas que o Gato Seco vai.', 'Get the gloves ready, Gato Seco is coming.', 'Prepara los guantes, que el Gato Seco va.', 'Prepara i guanti, arriva il Gato Seco.', 'Sortez les gants, Gato Seco arrive.'),
      X('Às {1}? Tô lá. Fecho o gol, mas não me peçam pra correr.', 'At {1}? I’m there. I’ll shut the goal, but don’t ask me to run.', '¿A las {1}? Allí estoy. Cierro el arco, pero no me pidan que corra.', 'Alle {1}? Ci sono. Chiudo la porta, ma non chiedetemi di correre.', 'À {1} ? J’y suis. Je ferme la cage, mais ne me demandez pas de courir.'),
      X('Faz tempo que eu não pego numa bola, {0}. Conta comigo.', 'It’s been a while since I touched a ball, {0}. Count me in.', 'Hace tiempo que no toco una pelota, {0}. Cuenta conmigo.', 'È da tanto che non tocco un pallone, {0}. Contate su di me.', 'Ça fait longtemps que je n’ai pas touché un ballon, {0}. Compte sur moi.')] },
    joao: { ok: [
      X('E ATENÇÃO: João Pinha confirmado para o grande jogo das {1}!', 'AND ATTENTION: João Pinha confirmed for the big {1} match!', 'Y ATENCIÓN: ¡João Pinha confirmado para el gran partido de las {1}!', 'E ATTENZIONE: João Pinha confermato per la grande partita delle {1}!', 'ET ATTENTION : João Pinha confirmé pour le grand match de {1} !'),
      X('Vou! E se eu fizer gol, eu mesmo narro. Gooool do Pinha!', 'I’m in! And if I score, I’ll call it myself. Goooal by Pinha!', '¡Voy! Y si hago un gol, lo narro yo. ¡Goool de Pinha!', 'Vengo! E se segno, lo racconto io. Goool di Pinha!', 'Je viens ! Et si je marque, je commente moi-même. Buuut de Pinha !'),
      X('Fala, {0}! Tá marcado. Já tô aquecendo a voz e as canelas.', 'Hey, {0}! It’s on. Already warming up my voice and my shins.', '¡Hola, {0}! Hecho. Ya estoy calentando la voz y las canillas.', 'Ciao, {0}! Fissato. Sto già scaldando la voce e gli stinchi.', 'Salut, {0} ! C’est noté. Je chauffe déjà ma voix et mes tibias.')] },
    lucia: { ok: [
      X('Eba! Tô dentro! Levo água pra todo mundo.', 'Yay! I’m in! I’ll bring water for everyone.', '¡Bien! ¡Me apunto! Llevo agua para todos.', 'Evviva! Ci sto! Porto l’acqua per tutti.', 'Youpi ! J’en suis ! J’apporte de l’eau pour tout le monde.'),
      X('Vou sim, {0}! Só não me deixa no gol, por favor.', 'I’m coming, {0}! Just don’t put me in goal, please.', '¡Claro que voy, {0}! Solo no me pongas en el arco, por favor.', 'Vengo, {0}! Solo non mettetemi in porta, per favore.', 'Je viens, {0} ! Mais ne me mets pas dans les buts, s’il te plaît.'),
      X('Às {1}? Combinado! Vou de tênis novo.', 'At {1}? Deal! I’m wearing my new sneakers.', '¿A las {1}? ¡Trato hecho! Voy con zapatillas nuevas.', 'Alle {1}? Affare fatto! Metto le scarpe nuove.', 'À {1} ? Ça marche ! Je mets mes baskets neuves.')],
      trab: [
      X('Tô no caixa da cafeteria, mas fecho tudo certinho e vou!', 'I’m at the café register, but I’ll close up properly and come!', 'Estoy en la caja de la cafetería, ¡pero cierro todo bien y voy!', 'Sono alla cassa del bar, ma chiudo tutto per bene e vengo!', 'Je suis à la caisse du café, mais je ferme tout comme il faut et j’arrive !'),
      X('Ainda tô no trabalho, mas peço pra sair um pouquinho antes. Vou!', 'Still at work, but I’ll ask to leave a bit early. I’m coming!', 'Todavía estoy en el trabajo, pero pido salir un poquito antes. ¡Voy!', 'Sono ancora al lavoro, ma chiedo di uscire un po’ prima. Vengo!', 'Je suis encore au travail, mais je demande à partir un peu plus tôt. J’arrive !'),
      X('Fecho o café e corro pra aí. Me espera pra começar!', 'I’ll close the café and run over. Wait for me to start!', 'Cierro el café y corro para allá. ¡Espérenme para empezar!', 'Chiudo il bar e corro lì. Aspettatemi per iniziare!', 'Je ferme le café et je file. Attendez-moi pour commencer !')] },
    julia: { ok: [
      X('Bora! Já vou aquecendo. Ninguém me segura na ponta.', 'Let’s go! Warming up already. Nobody stops me on the wing.', '¡Vamos! Ya voy calentando. Nadie me para por la banda.', 'Andiamo! Mi sto già scaldando. Nessuno mi ferma sulla fascia.', 'C’est parti ! Je m’échauffe déjà. Personne ne m’arrête sur l’aile.'),
      X('Tô dentro, {0}! Hoje eu quero ver você suar.', 'I’m in, {0}! Today I want to see you sweat.', '¡Me apunto, {0}! Hoy te quiero ver sudar.', 'Ci sto, {0}! Oggi voglio vederti sudare.', 'J’en suis, {0} ! Aujourd’hui je veux te voir transpirer.'),
      X('Às {1}? Perfeito. Vou correndo até aí, conta como aquecimento.', 'At {1}? Perfect. I’ll jog over, it counts as a warm-up.', '¿A las {1}? Perfecto. Voy corriendo, cuenta como calentamiento.', 'Alle {1}? Perfetto. Vengo di corsa, vale come riscaldamento.', 'À {1} ? Parfait. J’y vais en courant, ça compte comme échauffement.')] },
    cadu: { ok: [
      X('Eu vou, sim. Posso ir no gol, se ninguém quiser.', 'I’ll come. I can play in goal if nobody wants to.', 'Sí, voy. Puedo ir al arco si nadie quiere.', 'Vengo, sì. Posso andare in porta se nessuno vuole.', 'Je viens. Je peux aller dans les buts si personne ne veut.'),
      X('Obrigado por me chamar, {0}. Vou estar lá às {1} em ponto.', 'Thanks for inviting me, {0}. I’ll be there at {1} sharp.', 'Gracias por invitarme, {0}. Estaré allí a las {1} en punto.', 'Grazie dell’invito, {0}. Sarò lì alle {1} in punto.', 'Merci de m’inviter, {0}. Je serai là à {1} pile.'),
      X('Confirmado. Anotei no caderno: {1}, complexo.', 'Confirmed. I wrote it in my notebook: {1}, the complex.', 'Confirmado. Lo anoté en el cuaderno: {1}, el complejo.', 'Confermato. L’ho scritto sul quaderno: {1}, il centro.', 'Confirmé. Je l’ai noté dans mon carnet : {1}, le complexe.')],
      trab: [
      X('Tô no mercado com meu pai, mas falo com ele. Eu vou, sim.', 'I’m at the market with my dad, but I’ll talk to him. I’ll be there.', 'Estoy en el mercado con mi papá, pero hablo con él. Sí, voy.', 'Sono al mercato con mio padre, ma gli parlo. Vengo, sì.', 'Je suis au marché avec mon père, mais je lui en parle. Je viens.'),
      X('Ainda tô no caixa. Meu pai disse que fecha pra mim hoje. Vou!', 'Still at the register. My dad said he’ll close for me today. I’m coming!', 'Todavía estoy en la caja. Mi papá dijo que hoy cierra por mí. ¡Voy!', 'Sono ancora alla cassa. Mio padre ha detto che oggi chiude lui. Vengo!', 'Je suis encore à la caisse. Mon père a dit qu’il fermait pour moi aujourd’hui. J’arrive !'),
      X('Termino de arrumar as prateleiras e vou. Chego às {1}.', 'I’ll finish stocking the shelves and come. I’ll be there at {1}.', 'Termino de ordenar los estantes y voy. Llego a las {1}.', 'Finisco di sistemare gli scaffali e vengo. Arrivo alle {1}.', 'Je finis de ranger les rayons et j’arrive. Je serai là à {1}.')] },
    toninho: { ok: [
      X('Fechado, chefe! Vou de degradê na régua pra assustar a zaga.', 'Deal, boss! Fresh sharp fade, ready to scare the defense.', '¡Hecho, jefe! Voy con un degradado recién hecho para asustar a la defensa.', 'Affare fatto, capo! Arrivo con una sfumatura fresca per spaventare la difesa.', 'Marché conclu, chef ! J’arrive avec un dégradé tout frais pour effrayer la défense.'),
      X('Tô dentro, chefe. Só não reclama se eu chegar chegando.', 'I’m in, boss. Just don’t complain if I go in hard.', 'Me apunto, jefe. No te quejes si entro fuerte.', 'Ci sto, capo. Non lamentarti se entro duro.', 'J’en suis, chef. Ne te plains pas si je rentre dans le tas.'),
      X('Às {1}? Pode contar, chefe. Punk também joga bola.', 'At {1}? Count on me, boss. Punks play football too.', '¿A las {1}? Cuenta conmigo, jefe. Los punks también juegan.', 'Alle {1}? Conta su di me, capo. Anche i punk giocano a calcio.', 'À {1} ? Compte sur moi, chef. Les punks jouent aussi au foot.')],
      trab: [
      X('Fecho a barbearia aqui, chefe. O último cliente vai sair com meio corte!', 'I’m closing the barbershop, boss. The last customer leaves with half a haircut!', 'Cierro la barbería, jefe. ¡El último cliente sale con medio corte!', 'Chiudo la barberia, capo. L’ultimo cliente esce con mezzo taglio!', 'Je ferme le salon, chef. Le dernier client part avec une demi-coupe !'),
      X('Tô com a máquina na mão ainda, chefe. Termino esse degradê e vou.', 'Still holding the clippers, boss. I’ll finish this fade and come.', 'Todavía tengo la máquina en la mano, jefe. Termino este degradado y voy.', 'Ho ancora la macchinetta in mano, capo. Finisco questa sfumatura e vengo.', 'J’ai encore la tondeuse en main, chef. Je finis ce dégradé et j’arrive.'),
      X('Placa de fechado na porta, chefe! Hoje é bola.', 'Closed sign on the door, boss! Today it’s football.', '¡Cartel de cerrado en la puerta, jefe! Hoy toca fútbol.', 'Cartello chiuso sulla porta, capo! Oggi si gioca.', 'Panneau fermé sur la porte, chef ! Aujourd’hui c’est foot.')] },
    carla: { ok: [
      X('Tô moída, mas uma bola eu topo. Vou.', 'I’m wiped out, but I’m up for a game. I’ll come.', 'Estoy molida, pero un partido me lo juego. Voy.', 'Sono distrutta, ma una partita la faccio. Vengo.', 'Je suis crevée, mais un match, je suis partante. Je viens.'),
      X('Às {1}? Pode ser. Faz bem sair um pouco de casa.', 'At {1}? Sure. It’s good to get out of the house a bit.', '¿A las {1}? Puede ser. Hace bien salir un poco de casa.', 'Alle {1}? Va bene. Fa bene uscire un po’ di casa.', 'À {1} ? Pourquoi pas. Ça fait du bien de sortir un peu.'),
      X('Vou, {0}. Valeu por lembrar de mim.', 'I’ll come, {0}. Thanks for thinking of me.', 'Voy, {0}. Gracias por acordarte de mí.', 'Vengo, {0}. Grazie per avermi pensata.', 'Je viens, {0}. Merci d’avoir pensé à moi.')],
      trab: [
      X('Tô no forno, mas peço pra alguém segurar aqui. Eu vou.', 'I’m at the oven, but I’ll ask someone to cover for me. I’ll come.', 'Estoy en el horno, pero pido que alguien me cubra. Voy.', 'Sono al forno, ma chiedo a qualcuno di sostituirmi. Vengo.', 'Je suis au four, mais je demande à quelqu’un de me remplacer. Je viens.'),
      X('Tiro a última pizza e saio. Chego meio cheirando a orégano.', 'I’ll take out the last pizza and leave. I’ll show up smelling of oregano.', 'Saco la última pizza y salgo. Llego oliendo a orégano.', 'Sforno l’ultima pizza ed esco. Arrivo che profumo di origano.', 'Je sors la dernière pizza et j’y vais. J’arriverai en sentant l’origan.'),
      X('Tô no trabalho ainda, mas troco o turno. Pode contar comigo.', 'Still at work, but I’ll swap my shift. You can count on me.', 'Todavía estoy en el trabajo, pero cambio el turno. Cuenta conmigo.', 'Sono ancora al lavoro, ma cambio turno. Puoi contare su di me.', 'Je suis encore au travail, mais j’échange mon service. Tu peux compter sur moi.')] },
    rosa: { ok: [
      X('Gente, eu vou! Já sabia que ia ter jogo, viu? Só não reparem nos meus pés.', 'Guys, I’m coming! I knew there’d be a game, you know? Just don’t look at my feet.', '¡Gente, voy! Ya sabía que iba a haber partido, ¿eh? Solo no miren mis pies.', 'Ragazzi, vengo! Lo sapevo che ci sarebbe stata una partita, eh? Non guardate i miei piedi.', 'Les amis, je viens ! Je savais qu’il y aurait un match, hein ? Ne regardez pas mes pieds.'),
      X('Ai, {0}, que delícia! Vou sim, e levo minha prima se deixar.', 'Oh, {0}, how lovely! I’m coming, and I’ll bring my cousin if that’s ok.', 'Ay, {0}, ¡qué lindo! Voy, y llevo a mi prima si se puede.', 'Ah, {0}, che bello! Vengo, e porto mia cugina se si può.', 'Oh, {0}, trop bien ! Je viens, et j’amène ma cousine si c’est possible.'),
      X('Às {1}? Marcado! Vou de joelheira, que eu me conheço.', 'At {1}? Booked! I’m wearing knee pads, I know myself.', '¿A las {1}? ¡Anotado! Voy con rodilleras, que me conozco.', 'Alle {1}? Segnato! Metto le ginocchiere, mi conosco.', 'À {1} ? C’est noté ! Je mets des genouillères, je me connais.')],
      trab: [
      X('Tô no caixa, mas saio a tempo. Corro direto do trabalho pro jogo!', 'I’m at the register, but I’ll get out in time. Straight from work to the game!', 'Estoy en la caja, pero salgo a tiempo. ¡Directo del trabajo al partido!', 'Sono alla cassa, ma esco in tempo. Dritta dal lavoro alla partita!', 'Je suis à la caisse, mais je sors à temps. Direct du travail au match !'),
      X('Ainda tô trabalhando, mas peço pra sair mais cedo. Não perco por nada!', 'Still working, but I’ll ask to leave early. I wouldn’t miss it for anything!', 'Todavía estoy trabajando, pero pido salir antes. ¡No me lo pierdo por nada!', 'Sto ancora lavorando, ma chiedo di uscire prima. Non me lo perdo per niente!', 'Je travaille encore, mais je demande à partir plus tôt. Je ne raterai ça pour rien au monde !'),
      X('Fecho o turno e vou. Meus pés vão reclamar, mas eles reclamam de tudo.', 'I’ll finish my shift and come. My feet will complain, but they complain about everything.', 'Termino el turno y voy. Mis pies se van a quejar, pero se quejan de todo.', 'Finisco il turno e vengo. I piedi si lamenteranno, ma si lamentano di tutto.', 'Je finis mon service et j’arrive. Mes pieds vont râler, mais ils râlent pour tout.')] },
  };
  // (8.0.18) os outros trabalhos (vêm da agenda de cada um: ver trabalhando): o seu Valdemar na obra da reforma, a Rosa no hospital (ou no
  //   espaço de cuidados dela) e o Cadu no quiosque (ou no mercado que ganhou na cidade grande)
  ZAP.val.obra = [
    X('Tô aqui na obra do lanche, no meio do cimento. Lavo a mão e vou!', 'I’m at the snack bar renovation, covered in cement. I’ll wash my hands and come!', 'Estoy en la obra del puesto, lleno de cemento. ¡Me lavo las manos y voy!', 'Sono al cantiere della paninoteca, pieno di cemento. Mi lavo le mani e arrivo!', 'Je suis sur le chantier du snack, plein de ciment. Je me lave les mains et j’arrive !'),
    X('O pedreiro que se vire sozinho hoje. Às {1} eu tô lá.', 'The builder can manage alone today. I’ll be there at {1}.', 'Que el albañil se arregle solo hoy. A las {1} estoy.', 'Oggi il muratore se la cava da solo. Alle {1} ci sono.', 'Le maçon se débrouillera seul aujourd’hui. À {1} j’y suis.'),
    X('Larguei a obra, {0}. Lanche novo pode esperar, futebol não.', 'Dropped the renovation, {0}. The new snack bar can wait, football can’t.', 'Dejé la obra, {0}. El puesto nuevo puede esperar, el fútbol no.', 'Ho lasciato il cantiere, {0}. La paninoteca nuova può aspettare, il calcio no.', 'J’ai lâché le chantier, {0}. Le nouveau snack peut attendre, le foot non.')];
  ZAP.rosa.cuida = [
    X('Tô atendendo, gente, mas passo o paciente pra colega e vou!', 'I’m with a patient, guys, but I’ll hand over to a colleague and come!', 'Estoy atendiendo, gente, ¡pero le paso el paciente a una colega y voy!', 'Sto visitando, ragazzi, ma passo il paziente a una collega e vengo!', 'Je suis avec un patient, mais je passe le relais à une collègue et j’arrive !'),
    X('Termino esse atendimento e vou direto. Se alguém se machucar, eu cuido!', 'I’ll finish this appointment and go straight there. If anyone gets hurt, I’ve got it!', 'Termino esta consulta y voy directo. ¡Si alguien se lastima, yo me encargo!', 'Finisco questa visita e vengo dritta lì. Se qualcuno si fa male, ci penso io!', 'Je finis ce soin et j’y vais direct. Si quelqu’un se blesse, je m’en occupe !'),
    X('Ainda tô de jaleco, mas às {1} eu tô aí. Meus pés que lutem!', 'Still in my scrubs, but I’ll be there at {1}. My feet will have to cope!', 'Todavía con la bata, pero a las {1} estoy. ¡Que mis pies aguanten!', 'Ho ancora il camice, ma alle {1} sono lì. I miei piedi si arrangeranno!', 'Encore en blouse, mais à {1} j’y suis. Mes pieds se débrouilleront !')];
  ZAP.cadu.dono = [
    X('Tô atendendo aqui, mas hoje eu fecho mais cedo. E-eu vou, sim.', 'I’m serving customers, but I’ll close early today. I-I’m coming, yes.', 'Estoy atendiendo, pero hoy cierro más temprano. S-sí, voy.', 'Sto servendo i clienti, ma oggi chiudo prima. S-sì, vengo.', 'Je sers des clients, mais je ferme plus tôt aujourd’hui. J-je viens, oui.'),
    X('Baixo a porta e vou. Chego às {1}.', 'I’ll pull the shutter down and come. I’ll be there at {1}.', 'Bajo la persiana y voy. Llego a las {1}.', 'Abbasso la serranda e vengo. Arrivo alle {1}.', 'Je baisse le rideau et je viens. J’arrive à {1}.'),
    X('Vendo o último salgado e vou. Obrigado por chamar, {0}.', 'I’ll sell the last snack and come. Thanks for inviting me, {0}.', 'Vendo el último bocado y voy. Gracias por invitarme, {0}.', 'Vendo l’ultimo snack e vengo. Grazie dell’invito, {0}.', 'Je vends le dernier en-cas et j’arrive. Merci de m’inviter, {0}.')];
  // (8.0.18) o Seu Alcimar antes da cena dos 60 (o jogador ainda não sabe que ele foi goleiro profissional): nem a nota nem o apelido
  const VIZ_ANTES = X('Separa um lugar no gol pra mim. Correr eu já não corro.', 'Save me a spot in goal. I don’t do running anymore.', 'Guárdenme un lugar en el arco. Correr ya no corro.', 'Tenetemi un posto in porta. Correre, ormai, non corro più.', 'Gardez-moi une place dans les buts. Courir, je ne cours plus.');
  const NOTA_VIZ_ANTES = X('Já tem idade, mas parece entender de gol', 'Getting on in years, but seems to know about goalkeeping', 'Ya tiene sus años, pero parece saber del arco', 'Ha i suoi anni, ma sembra capire di porta', 'Il a de l’âge, mais semble s’y connaître dans les buts');
  const NOTA_CADU = X('Tímido; no gol, melhora a cada jogo', 'Shy; in goal, he improves every game', 'Tímido; en el arco, mejora cada partido', 'Timido; in porta migliora a ogni partita', 'Timide ; dans les buts, il progresse à chaque match');
  // os colegas de clube: o jeito sai da semente (animado, tranquilo ou zoeiro)
  const ZAP_JOG = [
    [X('Bora demais! Tô dentro, {0}!', 'Absolutely! I’m in, {0}!', '¡Vamos! ¡Me apunto, {0}!', 'Assolutamente! Ci sto, {0}!', 'Carrément ! J’en suis, {0} !'),
      X('Opa! Chego cedo pra aquecer.', 'Nice! I’ll get there early to warm up.', '¡Opa! Llego temprano para calentar.', 'Bene! Arrivo presto per scaldarmi.', 'Top ! J’arrive tôt pour m’échauffer.'),
      X('Fechou! Já separei a chuteira.', 'Done! Boots already packed.', '¡Hecho! Ya preparé los botines.', 'Fatto! Ho già preparato le scarpe.', 'Ça marche ! J’ai déjà sorti les crampons.')],
    [X('Beleza, tô lá às {1}.', 'Sure, I’ll be there at {1}.', 'Bien, estoy allí a las {1}.', 'Va bene, sono lì alle {1}.', 'Ok, j’y serai à {1}.'),
      X('Combinado. Até mais tarde.', 'Deal. See you later.', 'Hecho. Hasta luego.', 'D’accordo. A dopo.', 'Entendu. À plus tard.'),
      X('Pode contar comigo, {0}.', 'Count me in, {0}.', 'Cuenta conmigo, {0}.', 'Conta su di me, {0}.', 'Compte sur moi, {0}.')],
    [X('Vou só pra te ver errando gol, {0}.', 'I’m only coming to watch you miss, {0}.', 'Voy solo para verte errar goles, {0}.', 'Vengo solo per vederti sbagliare gol, {0}.', 'Je viens juste pour te voir rater, {0}.'),
      X('Leva a bola que eu levo o talento.', 'You bring the ball, I’ll bring the talent.', 'Tú lleva la pelota, que yo llevo el talento.', 'Tu porta il pallone, io porto il talento.', 'Toi tu apportes le ballon, moi le talent.'),
      X('Se perder, a resenha é por sua conta!', 'If we lose, the drinks are on you!', '¡Si perdemos, la charla la pagas tú!', 'Se perdiamo, il dopo partita lo offri tu!', 'Si on perd, l’après-match est pour toi !')],
  ];
  // (8.0.21) no BASQUETE as confirmações sem o futebol (luva, gol, zaga, chuteira): o que servia continua o mesmo
  const ZAP_BQ = {
    val: [X('Basquete? Eu mal alcanço a prateleira do lanche! Mas vou.', 'Basketball? I can barely reach the top shelf at the snack bar! But I’m in.', '¿Básquet? ¡Apenas llego al estante del puesto! Pero voy.', 'Basket? Arrivo a malapena allo scaffale della paninoteca! Ma vengo.', 'Du basket ? J’atteins à peine l’étagère du snack ! Mais je viens.'),
      X('Vou, {0}. Só não me peçam pra pular.', 'I’m coming, {0}. Just don’t ask me to jump.', 'Voy, {0}. Solo no me pidan que salte.', 'Vengo, {0}. Basta che non mi chiediate di saltare.', 'Je viens, {0}. Mais me demandez pas de sauter.'), 2],
    vizinho: [X('Às {1}? Tô lá. Pegar a bola eu sei, o resto a gente vê.', 'At {1}? I’m there. Catching I can do, we’ll see about the rest.', '¿A las {1}? Allí estoy. Agarrar la pelota sé, lo demás ya veremos.', 'Alle {1}? Ci sono. Prendere la palla lo so fare, il resto si vedrà.', 'À {1} ? J’y suis. Attraper le ballon, je sais faire, le reste on verra.'),
      X('Basquete, é? Vou, mas me deixa perto da cesta que eu não corro.', 'Basketball, huh? I’ll come, but keep me near the basket, I don’t run.', '¿Básquet? Voy, pero déjenme cerca del aro, que no corro.', 'Basket, eh? Vengo, ma tenetemi vicino al canestro, che non corro.', 'Du basket ? Je viens, mais laissez-moi près du panier, je cours pas.'), 2],
    joao: [0, X('Vou! E se eu fizer cesta, eu mesmo narro. Cesta do Pinha!', 'I’m in! And if I score, I’ll call it myself. Bucket by Pinha!', '¡Voy! Y si encesto, lo narro yo. ¡Canasta de Pinha!', 'Vengo! E se faccio canestro, lo racconto io. Canestro di Pinha!', 'Je viens ! Et si je marque, je commente moi-même. Panier de Pinha !'), 2],
    lucia: [0, X('Vou sim, {0}! Só não me põe pra marcar o mais alto, por favor.', 'I’m coming, {0}! Just don’t make me guard the tallest one, please.', '¡Voy, {0}! Solo no me pongas a marcar al más alto, por favor.', 'Vengo, {0}! Solo non farmi marcare il più alto, per favore.', 'Je viens, {0} ! Mais me fais pas défendre sur le plus grand, s’il te plaît.'), 2],
    julia: [X('Bora! Já vou aquecendo. Hoje eu pego todos os rebotes!', 'Let’s go! Warming up already. Today I’m grabbing every rebound!', '¡Vamos! Ya voy calentando. ¡Hoy agarro todos los rebotes!', 'Forza! Mi sto già scaldando. Oggi prendo tutti i rimbalzi!', 'Allez ! Je m’échauffe déjà. Aujourd’hui, je prends tous les rebonds !'), 1, 2],
    cadu: [X('Eu vou, sim. Mas eu nunca acertei uma cesta na vida...', 'I’ll come, yes. But I’ve never made a basket in my life...', 'Voy, sí. Pero nunca metí una canasta en mi vida...', 'Vengo, sì. Ma non ho mai fatto un canestro in vita mia...', 'Je viens, oui. Mais j’ai jamais marqué un panier de ma vie...'), 1, 2],
    toninho: [X('Fechado, chefe! Vou de degradê na régua pra assustar o garrafão.', 'Deal, boss! Fresh sharp fade, ready to scare the paint.', '¡Hecho, jefe! Voy con un degradado recién hecho para asustar la pintura.', 'Affare fatto, capo! Arrivo con una sfumatura fresca per spaventare l’area.', 'Marché conclu, chef ! J’arrive avec un dégradé tout frais pour faire peur dans la raquette.'), 1, X('Às {1}? Pode contar, chefe. Punk também enterra.', 'At {1}? Count on me, boss. Punks dunk too.', '¿A las {1}? Cuenta conmigo, jefe. Los punks también clavan.', 'Alle {1}? Conta su di me, capo. Anche i punk schiacciano.', 'À {1} ? Compte sur moi, chef. Les punks aussi font des dunks.')],   // (8.0.21) o Z.ok[2] dizia futebol em en/it/fr
    carla: [0, 1, 2], rosa: [0, 1, 2],
  };
  // (8.0.21, revisores) as falas de TRABALHO no basquete: as que falavam de futebol (em alguma língua) trocam; o número é a do futebol que serve
  const ZAP_BQ_TRAB = {
    val: { trab: [X('Vou fechar o lanche aqui. Os clientes que esperem, que hoje tem basquete!', 'I’m closing the snack bar. The customers can wait, there’s basketball today!', 'Cierro el puesto. Que esperen los clientes, ¡hoy hay básquet!', 'Chiudo la paninoteca. I clienti aspetteranno, oggi c’è basket!', 'Je ferme le snack. Les clients attendront, aujourd’hui il y a basket !'), 2],
      obra: [0, 1, X('Larguei a obra, {0}. Lanche novo pode esperar, basquete não.', 'Dropped the renovation, {0}. The new snack bar can wait, basketball can’t.', 'Dejé la obra, {0}. El puesto nuevo puede esperar, el básquet no.', 'Ho lasciato il cantiere, {0}. La paninoteca nuova può aspettare, il basket no.', 'J’ai lâché le chantier, {0}. Le nouveau snack peut attendre, le basket non.')] },
    toninho: { trab: [0, 1, X('Placa de fechado na porta, chefe! Hoje é quadra.', 'Closed sign on the door, boss! Today it’s the court.', '¡Cartel de cerrado en la puerta, jefe! Hoy toca cancha.', 'Cartello chiuso sulla porta, capo! Oggi si va al campetto.', 'Panneau fermé sur la porte, chef ! Aujourd’hui, c’est le terrain.')] },
  };
  const ZAP_JOG_BQ_NOVO = [X('Fechou! Já separei o tênis de quadra.', 'Done! Court shoes already packed.', '¡Hecho! Ya preparé las zapatillas.', 'Fatto! Ho già preparato le scarpe da basket.', 'C’est bon ! J’ai déjà préparé mes baskets.'),
    X('Vou só pra te ver errando arremesso, {0}.', 'I’m only coming to watch you brick shots, {0}.', 'Voy solo para verte fallar tiros, {0}.', 'Vengo solo per vederti sbagliare i tiri, {0}.', 'Je viens juste pour te voir rater tes tirs, {0}.')];
  // (8.0.21) a linha de cada amigo na lista do basquete (o jeito dele na quadra)
  const NOTA_BQ = {
    val: X('Lento e não pula, mas passa bem', 'Slow and can’t jump, but passes well', 'Lento y no salta, pero pasa bien', 'Lento e non salta, ma passa bene', 'Lent et ne saute pas, mais passe bien'),
    vizinho: X('Mãos de ouro perto da cesta; cansa rápido', 'Golden hands near the basket; tires quickly', 'Manos de oro cerca del aro; se cansa rápido', 'Mani d’oro sotto canestro; si stanca presto', 'Des mains en or près du panier ; fatigue vite'),
    joao: X('Gosta de arremessar de longe', 'Loves shooting from deep', 'Le gusta tirar de lejos', 'Ama tirare da lontano', 'Adore tirer de loin'),
    lucia: X('Toca a bola certinho', 'Moves the ball neatly', 'Mueve la pelota con prolijidad', 'Fa girare la palla con cura', 'Fait tourner le ballon proprement'),
    julia: X('Atleta: corre, pula e pega rebote', 'Athlete: runs, jumps and rebounds', 'Atleta: corre, salta y rebotea', 'Atleta: corre, salta e prende rimbalzi', 'Athlète : court, saute et prend les rebonds'),
    cadu: X('Tímido; boas mãos, arremesso torto', 'Shy; good hands, crooked shot', 'Tímido; buenas manos, tiro torcido', 'Timido; buone mani, tiro storto', 'Timide ; bonnes mains, tir de travers'),
    toninho: X('Raçudo na defesa (faz falta à beça)', 'Gritty on defense (fouls a lot)', 'Aguerrido en defensa (hace muchas faltas)', 'Grintoso in difesa (fa tanti falli)', 'Accrocheur en défense (fait beaucoup de fautes)'),
    carla: X('Mão boa, pouco fôlego', 'Good touch, little stamina', 'Buena mano, poco aliento', 'Buona mano, poco fiato', 'Bonne main, peu de souffle'),
    rosa: X('Joga leve, se os pés deixarem', 'Plays light, if her feet allow', 'Juega liviana, si los pies la dejan', 'Gioca leggera, se i piedi glielo permettono', 'Joue léger, si ses pieds le permettent'),
  };
  const POS_BQ = [X('Que cestas, {0}!', 'What buckets, {0}!', '¡Qué canastas, {0}!', 'Che canestri, {0}!', 'Quels paniers, {0} !'),
    X('{0} acertou tudo hoje. Tava com a mão quente!', '{0} hit everything today. Hot hand!', '{0} metió todo hoy. ¡Mano caliente!', '{0} oggi ha segnato tutto. Mano calda!', '{0} a tout mis aujourd’hui. Main chaude !'),
    X('Me ensina esse arremesso, {0}!', 'Teach me that shot, {0}!', '¡Enséñame ese tiro, {0}!', 'Insegnami quel tiro, {0}!', 'Apprends-moi ce tir, {0} !')];
  // o grupo depois do jogo (até 3 falas, de quem jogou)
  const POS_JOGO = {
    v: [X('Que jogo! Ganhamos!', 'What a game! We won!', '¡Qué partido! ¡Ganamos!', 'Che partita! Abbiamo vinto!', 'Quel match ! On a gagné !'),
      X('Vitória! Semana que vem tem mais, hein?', 'Victory! More next week, right?', '¡Victoria! La semana que viene hay más, ¿eh?', 'Vittoria! La settimana prossima si rifà, eh?', 'Victoire ! On remet ça la semaine prochaine ?'),
      X('Time da Casa imbatível. Os outros vão querer revanche.', 'The Home team is unbeatable. The others will want a rematch.', 'El equipo Local es imbatible. Los otros van a querer la revancha.', 'La squadra di Casa è imbattibile. Gli altri vorranno la rivincita.', 'L’équipe à domicile est imbattable. Les autres vont vouloir leur revanche.'),
      X('Ganhamos e ainda deu pra rir. Melhor programa da semana.', 'We won and had a laugh. Best outing of the week.', 'Ganamos y encima nos reímos. El mejor plan de la semana.', 'Abbiamo vinto e ci siamo pure divertiti. Il miglior programma della settimana.', 'On a gagné et on a bien rigolé. Meilleur moment de la semaine.')],
    e: [X('Empate justo. Ninguém saiu triste.', 'A fair draw. Nobody left sad.', 'Empate justo. Nadie se fue triste.', 'Pareggio giusto. Nessuno è uscito triste.', 'Match nul mérité. Personne n’est reparti triste.'),
      X('Empatou, mas a gente merecia mais. Próxima é nossa!', 'A draw, but we deserved more. Next one is ours!', 'Empate, pero merecíamos más. ¡El próximo es nuestro!', 'Pareggio, ma meritavamo di più. La prossima è nostra!', 'Match nul, mais on méritait mieux. Le prochain est pour nous !'),
      X('Deu empate, mas que jogo bom de jogar.', 'It was a draw, but such a fun game to play.', 'Fue empate, pero qué lindo partido para jugar.', 'È finita pari, ma che bella partita da giocare.', 'Match nul, mais quel plaisir de jouer.')],
    d: [X('Perdemos, mas valeu a resenha.', 'We lost, but the hangout was worth it.', 'Perdimos, pero valió la charla.', 'Abbiamo perso, ma ne è valsa la pena.', 'On a perdu, mais ça valait le coup.'),
      X('Eles tinham uns caras bons, hein? Semana que vem a gente devolve.', 'They had some good players, huh? Next week we get it back.', 'Tenían unos buenos jugadores, ¿eh? La semana que viene se la devolvemos.', 'Avevano dei giocatori bravi, eh? La settimana prossima ci rifacciamo.', 'Ils avaient des bons joueurs, hein ? La semaine prochaine on se rattrape.'),
      X('Derrota dói, mas eu volto. Marca outro!', 'Losing hurts, but I’ll be back. Set up another one!', 'Perder duele, pero vuelvo. ¡Organiza otro!', 'Perdere fa male, ma torno. Organizzane un’altra!', 'Perdre, ça fait mal, mais je reviens. Organise-en un autre !'),
      X('Faltou um pouco de sorte. Mas foi divertido demais.', 'We lacked a bit of luck. But it was so much fun.', 'Faltó un poco de suerte. Pero fue muy divertido.', 'Ci è mancata un po’ di fortuna. Ma è stato divertentissimo.', 'Il nous a manqué un peu de chance. Mais c’était trop drôle.')],
    gols: [X('E que golaço o seu, {0}!', 'And what a goal from you, {0}!', '¡Y qué golazo el tuyo, {0}!', 'E che gol il tuo, {0}!', 'Et quel but de ta part, {0} !'),
      X('{0} jogando muito! Profissional é outro nível.', '{0} playing great! A pro is a different level.', '¡{0} jugando muchísimo! Un profesional es otro nivel.', '{0} gioca alla grande! Un professionista è un’altra cosa.', '{0} joue trop bien ! Un pro, c’est un autre niveau.'),
      X('Deixa eu pegar umas dicas com você, {0}. Que finalização!', 'Let me get some tips from you, {0}. What finishing!', 'Pásame unos consejos, {0}. ¡Qué definición!', 'Dammi qualche consiglio, {0}. Che finalizzazione!', 'Donne-moi quelques conseils, {0}. Quelle finition !')],
  };

  // ------------------------------------------------------------------ O VESTIÁRIO: o colega elogia ({0} = o jogador, {1} = o adversário)
  const VEST = {
    muitos: [X('{0}, você fez {2} gols hoje! Eu nunca vi isso de perto. Assina a minha camisa?', '{0}, you scored {2} goals today! I’ve never seen that up close. Will you sign my shirt?', '{0}, ¡hiciste {2} goles hoy! Nunca vi eso de cerca. ¿Me firmas la camiseta?', '{0}, oggi hai fatto {2} gol! Non l’avevo mai visto da vicino. Mi firmi la maglia?', '{0}, tu as marqué {2} buts aujourd’hui ! Je n’avais jamais vu ça de près. Tu me signes le maillot ?'),   // (8.1.1, pedido do Herick) 4 e 5 gols
      X('{2} gols, {0}! O vestiário vai falar disso a semana inteira. E o {1} vai ter pesadelo.', '{2} goals, {0}! The dressing room will talk about this all week. And {1} will have nightmares.', '¡{2} goles, {0}! El vestuario va a hablar de esto toda la semana. Y {1} va a tener pesadillas.', '{2} gol, {0}! Lo spogliatoio ne parlerà per tutta la settimana. E il {1} avrà gli incubi.', '{2} buts, {0} ! Le vestiaire va en parler toute la semaine. Et {1} va faire des cauchemars.'),
      X('Eu parei de comemorar no {2}º gol. Fiquei só rindo. Que noite, {0}.', 'I stopped celebrating at goal number {2}. I was just laughing. What a night, {0}.', 'Dejé de festejar en el gol {2}. Me quedé riéndome. Qué noche, {0}.', 'Ho smesso di esultare al gol numero {2}. Ridevo e basta. Che serata, {0}.', 'J’ai arrêté de fêter au but numéro {2}. Je riais, c’est tout. Quelle soirée, {0}.')],
    gol: [X('Que gol, {0}! Contra o {1}, ainda por cima. Tava guardado esse, hein?', 'What a goal, {0}! Against {1}, no less. You were saving that one, huh?', '¡Qué gol, {0}! Contra el {1}, encima. Lo tenías guardado, ¿eh?', 'Che gol, {0}! Contro il {1}, per giunta. Te lo tenevi in serbo, eh?', 'Quel but, {0} ! Contre {1}, en plus. Tu le gardais en réserve, hein ?'),
      X('Ô, {0}! Aquele gol mudou o jogo. A torcida foi à loucura.', 'Hey, {0}! That goal changed the game. The fans went crazy.', '¡Eh, {0}! Ese gol cambió el partido. La hinchada se volvió loca.', 'Ehi, {0}! Quel gol ha cambiato la partita. I tifosi sono impazziti.', 'Hé, {0} ! Ce but a changé le match. Les supporters sont devenus fous.'),
      X('Eu tava do lado quando você chutou. Sabia que ia entrar.', 'I was right next to you when you shot. I knew it was going in.', 'Estaba al lado cuando pateaste. Sabía que iba a entrar.', 'Ero lì accanto quando hai tirato. Sapevo che sarebbe entrato.', 'J’étais juste à côté quand tu as frappé. Je savais que ça allait rentrer.'),
      X('Gol de quem joga com fome, {0}. Gostei de ver.', 'That’s the goal of someone hungry, {0}. Loved to see it.', 'Gol de quien juega con hambre, {0}. Me gustó verlo.', 'Gol di chi gioca con fame, {0}. Mi è piaciuto.', 'Un but de quelqu’un qui a faim, {0}. J’ai adoré.')],
    ass: [X('Que passe, {0}! Era só empurrar pra dentro.', 'What a pass, {0}! All I had to do was tap it in.', '¡Qué pase, {0}! Solo había que empujarla.', 'Che passaggio, {0}! Bastava spingerla dentro.', 'Quelle passe, {0} ! Il n’y avait plus qu’à pousser.'),
      X('Você viu o espaço antes de todo mundo. Assistência de craque.', 'You saw the space before anyone else. A star’s assist.', 'Viste el espacio antes que todos. Asistencia de crack.', 'Hai visto lo spazio prima di tutti. Assist da campione.', 'Tu as vu l’espace avant tout le monde. Une passe de crack.'),
      X('Aquela bola que você deu contra o {1}... coisa linda, {0}.', 'That ball you played against {1}... beautiful, {0}.', 'Esa pelota que diste contra el {1}... hermosa, {0}.', 'Quel pallone che hai dato contro il {1}... bellissimo, {0}.', 'Ce ballon que tu as donné contre {1}... magnifique, {0}.')],
    bem: [X('Jogou demais hoje, {0}. Segurou o time quando apertou.', 'You played great today, {0}. You held the team together when it got tough.', 'Jugaste muchísimo hoy, {0}. Sostuviste al equipo cuando apretó.', 'Hai giocato benissimo oggi, {0}. Hai tenuto su la squadra quando serviva.', 'Tu as super bien joué aujourd’hui, {0}. Tu as tenu l’équipe quand ça chauffait.'),
      X('Que partida, {0}! Ganhar do {1} assim não é pra qualquer um.', 'What a match, {0}! Beating {1} like that isn’t for everyone.', '¡Qué partido, {0}! Ganarle al {1} así no es para cualquiera.', 'Che partita, {0}! Battere il {1} così non è da tutti.', 'Quel match, {0} ! Battre {1} comme ça, ce n’est pas donné à tout le monde.'),
      X('Corri do seu lado o jogo inteiro. Você não parou um minuto.|Corri do seu lado o jogo inteiro. Você não parou um minuto.', 'I ran next to you the whole game. You didn’t stop for a minute.|I ran next to you the whole game. You didn’t stop for a minute.', 'Corrí a tu lado todo el partido. No paraste ni un minuto.|Corrí a tu lado todo el partido. No paraste ni un minuto.', 'Ho corso al tuo fianco tutta la partita. Non ti sei fermato un minuto.|Ho corso al tuo fianco tutta la partita. Non ti sei fermata un minuto.', 'J’ai couru à côté de toi tout le match. Tu ne t’es pas arrêté une minute.|J’ai couru à côté de toi tout le match. Tu ne t’es pas arrêtée une minute.')],
    resp: [X('Valeu, mano! Foi o time todo hoje.', 'Thanks, man! It was the whole team today.', '¡Gracias, hermano! Hoy fue todo el equipo.', 'Grazie, fratello! Oggi è stata tutta la squadra.', 'Merci, mon pote ! Aujourd’hui c’était toute l’équipe.'),
      X('Eu sei. Hoje eu tava inspirado.|Eu sei. Hoje eu tava inspirada.', 'I know. I was inspired today.|I know. I was inspired today.', 'Lo sé. Hoy estaba inspirado.|Lo sé. Hoy estaba inspirada.', 'Lo so. Oggi ero ispirato.|Lo so. Oggi ero ispirata.', 'Je sais. J’étais inspiré aujourd’hui.|Je sais. J’étais inspirée aujourd’hui.'),
      X('Tô cansado. Me deixa quieto.|Tô cansada. Me deixa quieta.', 'I’m tired. Leave me alone.|I’m tired. Leave me alone.', 'Estoy cansado. Déjame tranquilo.|Estoy cansada. Déjame tranquila.', 'Sono stanco. Lasciami in pace.|Sono stanca. Lasciami in pace.', 'Je suis fatigué. Laisse-moi tranquille.|Je suis fatiguée. Laisse-moi tranquille.')],
    calmo: [X('Gostei de você, {0}. Humilde e joga muito.', 'I like you, {0}. Humble and plays great.', 'Me caes bien, {0}. Humilde y juega mucho.', 'Mi piaci, {0}. Umile e gioca benissimo.', 'Je t’aime bien, {0}. Humble et très fort.'),
      X('É assim que se fala. Time grande é time unido.', 'That’s the spirit. A big team is a united team.', 'Así se habla. Equipo grande es equipo unido.', 'Così si parla. Una grande squadra è una squadra unita.', 'C’est comme ça qu’on parle. Une grande équipe, c’est une équipe soudée.')],
    contato: X('Se quiser me chamar para algum rolê, só dar um toque.', 'If you ever want to hang out, just give me a shout.', 'Si quieres invitarme a algún plan, solo avísame.', 'Se vuoi chiamarmi per uscire, fammi un fischio.', 'Si tu veux qu’on se fasse un truc, fais-moi signe.'),
    jaTem: X('E bora marcar um futebol qualquer dia, hein? Tô no seu Zap.', 'And let’s set up a game some day, huh? I’m on your Zap.', 'Y a ver si organizamos un partido un día de estos, ¿eh? Estoy en tu Zap.', 'E organizziamo una partita uno di questi giorni, eh? Sono nel tuo Zap.', 'Et on se fait un match un de ces jours, hein ? Je suis dans ton Zap.'),
    conf: [X('Humildade zero, hein? Mas jogou, não vou mentir.', 'Zero humility, huh? But you did play well, I won’t lie.', 'Cero humildad, ¿eh? Pero jugaste, no voy a mentir.', 'Umiltà zero, eh? Ma hai giocato, non mento.', 'Zéro humilité, hein ? Mais tu as bien joué, je ne vais pas mentir.'),
      X('Haha, convencido! Mas tá certo, hoje foi seu dia.|Haha, convencida! Mas tá certo, hoje foi seu dia.', 'Haha, cocky! But fair enough, today was your day.|Haha, cocky! But fair enough, today was your day.', '¡Jaja, creído! Pero bueno, hoy fue tu día.|¡Jaja, creída! Pero bueno, hoy fue tu día.', 'Ahah, presuntuoso! Ma è vero, oggi era la tua giornata.|Ahah, presuntuosa! Ma è vero, oggi era la tua giornata.', 'Haha, prétentieux ! Mais c’est vrai, c’était ton jour.|Haha, prétentieuse ! Mais c’est vrai, c’était ton jour.')],
    grosso: [X('Beleza... só quis elogiar.', 'Alright... I just wanted to say well done.', 'Bueno... solo quería felicitarte.', 'Va bene... volevo solo farti i complimenti.', 'D’accord... je voulais juste te féliciter.'),
      X('Nossa. Tá bom, não incomodo mais.', 'Wow. Fine, I won’t bother you again.', 'Vaya. Está bien, no molesto más.', 'Accidenti. Va bene, non disturbo più.', 'Ouah. D’accord, je ne te dérange plus.')],
  };

  // ------------------------------------------------------------------ os nomes de quem vem sorteado (a pelada: apelidos de quadra)
  const NOMES_M = ['Juninho', 'Carlão', 'Dudu', 'Fabinho', 'Tiago', 'Rafinha', 'Gui', 'Bruninho', 'Leléu', 'Marcão', 'Pedrinho', 'Vini', 'Biel', 'Netinho', 'Caio', 'Diego', 'Renan', 'Igor', 'Kaká', 'Zé',
    'Lucão', 'Dedé', 'Thiaguinho', 'Wesley', 'Alemão', 'Paulinho', 'Russo', 'Nando', 'Beto', 'Cadinho', 'Tchê', 'Mineiro', 'Baiano', 'Gaúcho', 'Danilo', 'Edu', 'Fofão', 'Jorginho', 'Marquinhos', 'Toddy'];
  const NOMES_F = ['Bruna', 'Mel', 'Paty', 'Dani', 'Lia', 'Carol', 'Nina', 'Duda', 'Gabi', 'Rafa', 'Ju', 'Bia', 'Manu', 'Lari', 'Sofia', 'Vivi', 'Tati', 'Keké'];
  const HABS = ['defesa', 'desarme', 'forca', 'resistencia', 'recuperacao', 'velocidade', 'chute', 'efeito', 'passe', 'cruzamento', 'drible', 'dominio', 'cabeceio', 'finalizacao', 'goleiro'];
  const VIES = { GK: { goleiro: 2.4, defesa: 0.4, drible: -1.6, finalizacao: -2.2, chute: -0.8 }, DEF: { defesa: 1, desarme: 1, cabeceio: 0.8, finalizacao: -0.8, goleiro: -4 },
    MID: { passe: 1, drible: 0.8, resistencia: 0.6, goleiro: -4 }, FWD: { finalizacao: 1.2, chute: 1, velocidade: 0.6, desarme: -1, goleiro: -4 } };
  const rndDe = (sem) => { let a = sem >>> 0 || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };
  function gerarHab(alvo, pos, sem, d) {
    const r = rndDe(sem), V = VIES[pos] || {}, h = {};
    for (const n of HABS) h[n] = r1(clamp(alvo + (V[n] || 0) + ((d && d[n]) || 0) + (r() - 0.5) * 1.4, 1, 10));
    return h;
  }
  const mediaDe = (h, pos) => { const L = pos === 'GK' ? ['goleiro', 'defesa'] : pos === 'DEF' ? ['defesa', 'desarme', 'forca', 'cabeceio'] : pos === 'MID' ? ['passe', 'drible', 'dominio', 'resistencia'] : ['finalizacao', 'chute', 'velocidade', 'drible']; return r1(L.reduce((a, k) => a + (h[k] || 5), 0) / L.length); };
  // os uniformes da pelada (o colete da casa e o de fora)
  const UNI_CASA = { camisa: '#f2c230', listra: '#1c1c1f', gola: '#1c1c1f', calcao: '#1c1c1f', meia: '#f2c230', sola: '#1c1c1f', goleiro: '#2a64b8' };
  const UNI_FORA = { camisa: '#2a64b8', listra: '#f4f4f0', gola: '#f4f4f0', calcao: '#f4f4f0', meia: '#2a64b8', sola: '#f4f4f0', goleiro: '#1f9e5c' };
  const CAMPO = { futsal: 'futsal', sintetico: 'society', varzea: 'varzeaCidade' };
  const VAGAS = { futsal: 6, sintetico: 6, varzea: 7, basq3: 3, basq5: 5 };   // (8.0.21) basq3/basq5: o basquete                   // quantos em campo de cada lado (com o goleiro): o motor (CAMPOS do jogo.js)
  const H_FECHA = 22.5, H_ABRE = 6, ULTIMO_JOGO = 21.5;                    // o complexo abre às 6h, fecha às 22h30; o último jogo começa até as 21h30

  function criar(C) {
    const api = C.api, S = api.S, dd = C.dd, T = C.T, t = C.t, M = { ocup: false, R: null, vest: null, sel: null, zap: null };
    const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
    const nomeJog = () => { let n = ''; try { n = api.nomeJog ? api.nomeJog() : ''; } catch (e) { n = ''; } return n || (typeof PERSONAGEM !== 'undefined' && (PERSONAGEM.apelido || PERSONAGEM.nome)) || T(TX.voce); };   // (8.0.45) o nome vem da cidade, como no resto do jogo (o colega do vestiário chamava o jogador de "Eu")
    const fmt = (s, ...a) => { let o = String(s); if (o.indexOf('|') >= 0) { const q = o.split('|'); o = fem() ? (q[1] || q[0]) : q[0]; } a.forEach((v, i) => { o = o.split('{' + i + '}').join(String(v)); }); return o; };
    const tt = (k, ...a) => fmt(T(k), ...a);
    const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const lz = () => { const m = C.mt(); return (m.lazer = m.lazer || { jogos: 0, v: 0, e: 0, d: 0, ult: null, amigos: {} }); };
    const contatos = () => { const m = C.mt(); return (m.contatos = m.contatos || []); };
    const vestD = () => { const m = C.mt(); return (m.vest = m.vest || { dia: -1, grossos: [] }); };
    const diaSemanaDe = (dia) => ((((dia || 1) - 1) % 7) + 7) % 7;      // 0 = segunda (o mesmo do cidade.js)
    const hJogoFormado = () => Math.floor(dd().hora * 6 + 0.001) / 6 + 2;   // 2 h depois da hora que o relógio mostra (ele arredonda para baixo, de 10 em 10 min)
    const temJogoHoje = () => { const I = C.info(), J = I && I.jogo; return !!(J && J.dia === dd().dia); };

    // ---------------------------------------------------------------- quem pode ser chamado
    function nomeAmigo(id) { return NIVEL_AMIGO[id] ? T(NIVEL_AMIGO[id].nome) : id; }   // (o 'Seu' do Valdemar e do Alcimar tem tradução no valdemar.js / vizinho.js)
    const revelouViz = () => { const a = dd().alcimar; return !!(a && a.cena60); };   // o jogador só sabe que ele foi profissional depois da cena dos 60
    function habDoCadu() { try { const md = S().caduMod; if (md && md.habCadu) return md.habCadu((dd().cadu || {}).jogos | 0); } catch (e) { /* nada */ } return null; }   // (o mesmo do cadu.js: péssimo no começo, melhora a cada jogo)
    function notaAmigo(id) { return id === 'vizinho' && !revelouViz() ? NOTA_VIZ_ANTES : id === 'cadu' ? NOTA_CADU : NIVEL_AMIGO[id].nota; }
    function nivelAmigo(id) { const h = id === 'cadu' ? habDoCadu() : null; return h ? h.goleiro : NIVEL_AMIGO[id].alvo; }
    function amigos() {
      const A = api.Amizade, d = dd(), out = [], fora = (() => { try { const I = C.info(); return !!(I && I.fora); } catch (e) { return false; } })(), par = (C.mt() || {}).parceiro;
      for (const id of ORDEM_AMIGOS) {
        if (fora && par !== id) continue;                                 // (8.1.1, pedido do Herick) fora do país, quem mora na cidadezinha não vem (só quem mora junto)
        let v = -999; try { v = A.valor(id); if (A.cortado && A.cortado(id)) v = -999; } catch (e) { continue; }
        if (v < 20) continue;
        if (id === 'vizinho' && !(d.alcimar && d.alcimar.oi)) continue;   // o Seu Alcimar só depois de se apresentar
        out.push({ id, k: 'a:' + id, nome: nomeAmigo(id), f: !!NIVEL_AMIGO[id].f, nivel: NIVEL_AMIGO[id], cor: v });
      }
      return out;
    }
    // (8.0.18) trabalhando na hora h? Devolve qual conjunto de falas usar ('trab', 'obra', 'cuida', 'dono') ou null. Vem da agenda de verdade:
    //   quem ganhou o negócio na cidade grande, o horário do casaPar.js; os outros, a agendaDoDia do módulo de cada um; a tabela trab é a reserva.
    const MOD_AG = { val: 'valMod', rosa: 'rosaMod', cadu: 'caduMod', carla: 'carlaMod', toninho: 'toninhoMod' };
    const LUG_TRAB = { val: { lanche: 'trab', obra: 'obra' }, rosa: { mercado: 'trab', hospital: 'cuida' }, cadu: { mercado: 'trab', quiosque: 'dono' }, carla: { pizzaria: 'trab', loja: 'trab' }, toninho: { barbearia: 'trab' } };
    const DONO = { cadu: 'dono', rosa: 'cuida', lucia: 'trab', carla: 'trab' };
    function trabalhando(id, h) {
      const d = dd();
      try { const CP = C.M && C.M.casaPar, W = CP && CP.trabalho ? CP.trabalho(id) : null; if (W && W.presente && CP._ausencia) return CP._ausencia(id, d.dia, h) ? DONO[id] || 'trab' : null;
        if (CP && CP.trabalho && !W && (C.mt() || {}).parceiro === id) return null; } catch (e) { /* segue */ }   // (8.1.1, bug do Herick) quem mora junto e deixou o negócio com um gerente (ou está fora do país) não está trabalhando
      const md = MOD_AG[id] ? S()[MOD_AG[id]] : null;
      if (md && md.agendaDoDia) {
        try {
          const Ag = md.agendaDoDia(d.dia), LT = LUG_TRAB[id];
          if (Ag && Ag.L) for (let i = 0; i < Ag.L.length; i++) {
            const q = Ag.L[i], k = LT[q[0]]; if (!k) continue;
            const ini = q[2] != null ? q[2] : i ? Ag.L[i - 1][1] : Ag.ini || 0;   // (o 3º campo é a abertura ou a chegada; sem ele, o fim do trecho anterior)
            if (h >= ini - 0.5 && h < q[1]) return k;                            // (até meia hora antes de entrar já conta: está indo trabalhar)
          }
          if (Ag && Ag.L) return null;                                      // (agenda null: o dia de sempre, que a tabela cobre; é o lanche do seu Valdemar de terça a sexta)
        } catch (e) { /* a tabela */ }
      }
      const N = NIVEL_AMIGO[id]; if (!N || !N.trab) return null; const ds = diaSemanaDe(d.dia);
      return N.trab.some(([dias, a, b]) => dias.includes(ds) && h >= a - 0.5 && h < b) ? 'trab' : null;
    }
    function apAmigo(id) {
      const s = S();
      try {
        if (id === 'lucia' && api.apLucia) return api.apLucia();
        if (id === 'julia' && api.apJulia) return api.apJulia();
        if (id === 'joao' && api.apJoao) return api.apJoao();
        if (id === 'val' && api.apValdemar) return api.apValdemar();
        const md = s[(id === 'vizinho' ? 'viz' : id) + 'Mod']; if (md && md.ap) return md.ap();
      } catch (e) { /* o genérico */ }
      return api.apFixa(C.semDe('lz|' + id), NIVEL_AMIGO[id] && NIVEL_AMIGO[id].f ? 'F' : 'M');
    }
    function jogadorAmigo(id) {
      const N = NIVEL_AMIGO[id], sem = C.semDe('lzhab|' + id), hc = id === 'cadu' ? habDoCadu() : null;
      return Object.assign({ nome: nomeAmigo(id), genero: N.f ? 'F' : 'M', pos: N.pos }, apAmigo(id), { hab: hc ? Object.assign({}, hc) : gerarHab(N.alvo, N.pos, sem, N.d) });
    }
    function jogadorContato(c) {
      let ap = {}; try { ap = aparenciaDoJogador(c.sem, 'M') || {}; } catch (e) { ap = api.apFixa(c.sem % 9000, 'M'); }
      return Object.assign({ nome: c.nome, genero: 'M', pos: c.pos }, ap, { hab: Object.assign({}, c.hab) });
    }
    function jogadorSorteado(rnd, usados, alvo, pos) {
      const f = rnd() < 0.22, G = M.pais && M.pais.atual() && M.pais.atual().fora ? M.pais.gente() : null, L = G ? (f ? G.f : G.m) : f ? NOMES_F : NOMES_M; let nome = L[Math.floor(rnd() * L.length)];   // (8.1.2) fora do Brasil, gente de lá
      for (let i = 0; i < 12 && usados.has(nome); i++) nome = L[Math.floor(rnd() * L.length)];
      if (usados.has(nome)) nome = nome + ' ' + (2 + Math.floor(rnd() * 8)); usados.add(nome);
      const sem = Math.floor(rnd() * 9e8) + 7;
      return Object.assign({ nome, genero: f ? 'F' : 'M', pos }, api.apFixa(sem % 9000 + 11, f ? 'F' : 'M'), { hab: gerarHab(clamp(alvo + (rnd() - 0.5) * 1.6, 2, 9), pos, sem) });
    }

    // ---------------------------------------------------------------- a configuração da partida (o motor: Historia.partida)
    function cfgPartida(tipo, meus, duracao) {
      const N = VAGAS[tipo], rnd = rndDe((Date.now() ^ (dd().dia * 7919)) >>> 0), usados = new Set(meus.map((j) => j.nome));
      usados.add(nomeJog());
      // o nosso time: quem foi chamado e o que faltar sorteado (nível de pelada, 3,5 a 6,5); quem é goleiro vai primeiro (o 1º do elenco vai para o gol)
      const nossos = meus.slice(0, N - 1), gi = nossos.findIndex((j) => j.pos === 'GK'), POS_L = ['DEF', 'MID', 'FWD', 'MID', 'DEF', 'FWD'];
      if (gi > 0) nossos.unshift(nossos.splice(gi, 1)[0]);
      else if (gi < 0 && nossos.length < N - 1) nossos.unshift(jogadorSorteado(rnd, usados, 3.5 + rnd() * 3, 'GK'));   // (8.0.18) ninguém chamado é goleiro: vem um sorteado para o gol
      else if (gi < 0 && nossos.length) { let b = 0; nossos.forEach((j, i) => { if (((j.hab && j.hab.goleiro) || 0) > ((nossos[b].hab && nossos[b].hab.goleiro) || 0)) b = i; }); if (b > 0) nossos.unshift(nossos.splice(b, 1)[0]); }   // (time cheio: o melhor no gol)
      while (nossos.length < N - 1) nossos.push(jogadorSorteado(rnd, usados, 3.5 + rnd() * 3, POS_L[nossos.length % POS_L.length]));
      // o outro time: tudo sorteado, com um nível do time (3,5 a 7,5)
      const nv = 3.5 + rnd() * 4, deles = [];
      for (let i = 0; i < N; i++) deles.push(jogadorSorteado(rnd, usados, nv, i === 0 ? 'GK' : POS_L[(i - 1) % POS_L.length]));
      const tecAp = api.apFixa(C.semDe('lz-tec') % 9000 + 3, 'M'), tec = { nome: ' ', aparencia: { pele: tecAp.pele, cabelo: tecAp.cabelo, estilo: tecAp.estilo, roupa: '#222222' } };
      const t0 = { id: 'lz_casa', nome: T(TX.casa), sigla: 'CAS', forca: 50, popularidade: 0.1, formacao: '4-4-2', tatica: 'tikitaka', uniforme: UNI_CASA, uniforme2: UNI_FORA,
        emblema: { forma: 'circulo', cor1: '#f2c230', cor2: '#1c1c1f', letras: 'C' }, tecnico: tec, elenco: nossos };
      const t1 = { id: 'lz_fora', nome: T(TX.fora), sigla: 'FOR', forca: Math.round(nv * 10), popularidade: 0.1, formacao: '4-4-2', tatica: 'tikitaka', uniforme: UNI_FORA, uniforme2: UNI_CASA,
        emblema: { forma: 'circulo', cor1: '#2a64b8', cor2: '#f4f4f0', letras: 'F' }, tecnico: tec, elenco: deles };
      const eu = { nome: nomeJog(), posicao: (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.posicaoHist) || 'FWD', numero: typeof PERSONAGEM !== 'undefined' ? PERSONAGEM.numero : 10, aparencia: api.aparenciaNaPartida() };
      let hc = { horario: 'dia', clima: 'seco' }; try { hc = api.horarioClimaPartida(); } catch (e) { /* o padrão */ }
      return { campo: CAMPO[tipo], times: [t0, t1], mandante: 0, competicao: { tipo: 'amistoso', nome: T(TX.compNome[tipo]), rodada: 0, fase: '', mataMata: false, jogo: 'unico', placarIda: null },
        dificuldade: 'normal', clima: hc.clima, gramado: 'baixo', horario: hc.horario, duracao, usuario: eu, atributos: api.atributosJogador(), taticas: [null, null], formacoes: [null, null] };
    }
    async function jogar(tipo, convidados) {
      const r0 = await C.card({ tit: T(TX.tempo), ops: [{ t: T(TX.min5), pri: true }, { t: T(TX.min3) }] });
      const duracao = r0 === 1 ? 180 : 300, meus = convidados.map((c) => (c.tipo === 'amigo' ? jogadorAmigo(c.id) : jogadorContato(c.c)));
      const cfg = cfgPartida(tipo, meus, duracao);
      await api.preto(true, 600); await C.fechar();
      api.sairParaPartida();
      let r = null;
      try { r = await Historia.partida({ cfg, aviso: tt(TX.aviso, T(TX.compNome[tipo])), aoPronto: () => api.preto(false, 800) }); } catch (e) { console.error(e); try { Historia.abortar(); } catch (e2) { /* nada */ } }
      await api.preto(true, 800);
      try { api.voltarDaPartida(); } catch (e) { /* nada */ }
      try { Historia.confirmarResultado(); } catch (e) { /* nada */ }
      try { if (r) api.registrarCarreira(tipo === 'sintetico' ? 'sintetico' : tipo === 'futsal' ? 'futsal' : 'varzea', r); } catch (e) { console.warn('[Complexo] carreira:', e); }
      const d = dd(), L = lz(), pl = (r && r.placar) || [0, 0], res = !r ? null : r.venceu ? 'v' : pl[0] === pl[1] ? 'e' : 'd';
      if (res) { L.jogos = (L.jogos | 0) + 1; L[res] = (L[res] | 0) + 1; L.ult = { dia: d.dia, tipo, pl: pl.slice(), g: r.gols | 0 }; }
      C.passar(1); d.precisaBanho = true;
      if (r) try { Espectros.mover('ativo', 2, 'pelada no complexo'); Espectros.mover('tranquilo', 1, 'pelada com os amigos'); } catch (e) { /* sem espectros */ }
      const ganhos = [];
      if (r) for (const c of convidados) if (c.tipo === 'amigo' && L.amigos[c.id] !== d.dia) { L.amigos[c.id] = d.dia; try { api.Amizade.somar(c.id, 3, false); ganhos.push(c.nome); } catch (e) { /* nada */ } }
      C.gravar();
      if (!M.semSaguao) await C.irPara('mtLazer');                       // (8.0.19) pela HUD do mapa: quem chamou volta ao mapa
      return { r, res, pl, ganhos };
    }

    // ---------------------------------------------------------------- a recepção (a Kátia) e as portas
    async function hub() {
      { const h = dd().hora; if (h >= H_FECHA || h < H_ABRE) { await C.avisoCard(T(TX.fechadoAgora), T(TX.lugar)); return; } }   // (8.0.18) depois das 22h30 a recepção fecha (só as portas da pelada olhavam isso)
      const hoje = temJogoHoje(), sub = (k) => (hoje ? T(TX.jogoHojeC) : T(TX[k]));
      const ops = [{ t: T(TX.futsal), sub: sub('futsalS'), off: hoje }, { t: T(TX.sintetico), sub: sub('sinteticoS'), off: hoje }, { t: T(TX.varzea), sub: sub('varzeaS'), off: hoje },
        { t: T(TX.cinema), sub: T(TX.cinemaS) }, { t: T(TX.boliche), sub: T(TX.embreve), off: true }, { t: T(TX.tenis), sub: !M.ten ? T(TX.embreve) : sub('tenisS'), off: !M.ten || hoje }, { t: T(TX.basquete), sub: sub('basqueteS'), off: hoje }, { t: fmt(T(TX.sair)) }];   // (8.0.21) o basquete abriu; (8.0.42) o tênis também
      const r = await C.card({ tit: T(TX.oQue), ops });
      if (r === 0) return pelada('futsal'); if (r === 1) return pelada('sintetico'); if (r === 2) return pelada('varzea'); if (r === 3) return cinema(); if (r === 5 && M.ten) { const pl = await M.ten.escolher(); if (pl) await M.ten.rodar(pl); return; } if (r === 6) return basquete();   // (8.0.42) o tênis
    }
    async function emBreve(k) { await C.avisoCard(T(TX.embreve), T(TX[k])); }
    // (8.0.19, pedido do Herick) A ESCOLHA PELA HUD: tocar no ponto do mapa já abre a lista das atividades (e o jeito de jogar) e só
    //   depois viaja. Nada de saguão com portas. escolher() roda no mapa e devolve o plano (ou null: cancelou, nada de viagem);
    //   rodar(plano) roda depois da viagem (a tela preta) e termina de volta no mapa, com o resultado por cima dele.
    async function escolher(txtViagem, grupo) {
      const h = dd().hora; if (h >= H_FECHA || h < H_ABRE) { await C.avisoCard(T(TX.fechadoAgora), T(TX.lugar)); return null; }
      const hoje = temJogoHoje(), sub = (k) => (hoje ? T(TX.jogoHojeC) : T(TX[k])), bol = M.bol || null;
      // (8.0.27, pedido do Herick) cada ponto do mapa com as atividades dele: a QUADRA (futsal, basquete, tênis), o CAMPINHO (sintético,
      //   várzea) e o prédio do BOLICHE. O cinema ganhou ponto próprio (a sala do cinema.js) e saiu daqui.
      const txtG = txtViagem ? tt(TX.oQueViagem, txtViagem) : T(TX.oQueAqui);
      if (grupo === 'quadra') {
        const r = await C.card({ tit: T(TX.quadraT), txt: txtG, ops: [{ t: T(TX.futsal), sub: sub('futsalS'), off: hoje }, { t: T(TX.basquete), sub: sub('basqueteS'), off: hoje }, { t: T(TX.tenis), sub: !M.ten ? T(TX.embreve) : sub('tenisS'), off: !M.ten || hoje }, { t: T(TX.cancelar) }] });   // (8.0.42) o tênis abriu (tenisMetro.js)
        if (r === 0) return planoPelada('futsal');
        if (r === 1) { const tb = await modoBq(); return tb ? planoPelada(tb) : null; }
        if (r === 2 && M.ten) return M.ten.escolher();
        return null;
      }
      if (grupo === 'campo') {
        const r = await C.card({ tit: T(TX.campoT), txt: txtG, ops: [{ t: T(TX.sintetico), sub: sub('sinteticoS'), off: hoje }, { t: T(TX.varzea), sub: sub('varzeaS'), off: hoje }, { t: T(TX.cancelar) }] });
        if (r === 0) return planoPelada('sintetico'); if (r === 1) return planoPelada('varzea');
        return null;
      }
      if (grupo === 'lazer') {
        if (!bol) { await C.avisoCard(T(TX.embreve), T(TX.boliche)); return null; }
        if (hoje) { await C.avisoCard(T(TX.jogoHoje), T(TX.boliche)); return null; }
        const r = await C.card({ tit: T(TX.boliche), txt: txtG + '\n\n' + T(TX.bolicheS), ops: [{ t: T(TX.boliche), sub: T(TX.bolicheS), pri: true }, { t: T(TX.cancelar) }] }); if (r !== 0) return null;
        const pl = await bol.escolher(); return pl ? Object.assign({ tipo: 'boliche' }, pl) : null;
      }
      const ops = [{ t: T(TX.futsal), sub: sub('futsalS'), off: hoje }, { t: T(TX.sintetico), sub: sub('sinteticoS'), off: hoje }, { t: T(TX.varzea), sub: sub('varzeaS'), off: hoje },
        { t: T(TX.boliche), sub: !bol ? T(TX.embreve) : hoje ? T(TX.jogoHojeC) : T(TX.bolicheS), off: !bol || hoje }, { t: T(TX.cinema), sub: T(TX.cinemaS) }, { t: T(TX.tenis), sub: !M.ten ? T(TX.embreve) : sub('tenisS'), off: !M.ten || hoje }, { t: T(TX.basquete), sub: sub('basqueteS'), off: hoje }, { t: T(TX.cancelar) }];   // (8.0.21) o basquete abriu; (8.0.42) o tênis
      const r = await C.card({ tit: T(TX.lugar), txt: txtViagem ? tt(TX.oQueViagem, txtViagem) : T(TX.oQueAqui), ops });
      if (r >= 0 && r <= 2) { const tipo = ['futsal', 'sintetico', 'varzea'][r]; const pl = await planoPelada(tipo); return pl; }
      if (r === 3 && bol) { const pl = await bol.escolher(); return pl ? Object.assign({ tipo: 'boliche' }, pl) : null; }
      if (r === 4) return { tipo: 'cinema' };
      if (r === 5 && M.ten) return M.ten.escolher();                     // (8.0.42) o tênis
      if (r === 6) { const tb = await modoBq(); return tb ? planoPelada(tb) : null; }   // (8.0.21) 3x3 ou 5x5, depois o mesmo jeito de jogar da pelada
      return null;
    }
    async function planoPelada(tipo) {
      const d = dd();
      if (temJogoHoje()) { await C.avisoCard(T(TX.jogoHoje), T(TX[tipo])); return null; }
      if (d.hora > ULTIMO_JOGO || d.hora < H_ABRE) { await C.avisoCard(T(TX.tarde), T(TX[tipo])); return null; }
      const hj = hJogoFormado(), daFormar = hj <= ULTIMO_JOGO, tv = (tvNaHora(d.hora) || (daFormar && tvNaHora(hj))) && C.avisoTV ? C.avisoTV(d.dia) : '';
      const r = await C.card({ tit: T(TX[tipo]) + ' · ' + T(TX[tipo + 'S']), txt: T(TX.como) + (daFormar ? '' : '\n\n' + tt(TX.formarTarde, C.hh(hj))) + tv,
        ops: [{ t: T(TX.aleat), sub: T(TX.aleatS), pri: true }, { t: T(TX.formar), sub: tt(TX.formarS, C.hh(hj)), off: !daFormar }, { t: T(TX.cancelar) }] });
      if (r === 0) return { tipo, esc: [], hj: 0 };
      if (r !== 1) return null;
      const esc = await selecionar(tipo, hj); if (!esc || !esc.length) return null;
      S().modo = 'cena'; await zapConvite(tipo, hj, esc);
      await C.card({ tit: tt(TX.marcado, C.hh(hj)), ops: [{ t: tt(TX.irEsperar, C.hh(hj)), pri: true }] });   // (o convite já foi: a viagem é obrigatória)
      return { tipo, esc, hj };
    }
    // depois da viagem (a tela está preta e o mapa escondido): a atividade e a volta ao mapa
    async function voltarMapa() { try { await C.fechar(); } catch (e) { /* nada */ } if (C.abrirMapa) await C.abrirMapa(); if (C.M) C.M.ocupado = true; }   // (o mapa abriu, mas ainda vêm o resultado e os cartões: o tocarPonto libera no fim)
    async function rodar(pl) {
      M.semSaguao = true;
      try {
        if (pl.tipo === 'cinema') { await voltarMapa(); await cinema(); return; }
        if (pl.tipo === 'boliche') { if (M.bol) await M.bol.rodar(pl); else await voltarMapa(); return; }
        if (pl.tipo === 'tenis') { if (M.ten) await M.ten.rodar(pl); else await voltarMapa(); return; }   // (8.0.42) o tênis (tenisMetro.js): a quadra, a partida e o resultado
        if (pl.esc.length) { await api.preto(true, 300); C.passar(Math.max(0, pl.hj - dd().hora)); await esperar(400); }   // o time formado: espera no complexo até a hora marcada (a tela preta cobre)
        const bqT = bqTipo(pl.tipo), out = await (bqT ? jogarBasquete : jogar)(pl.tipo, pl.esc);   // (8.0.21) o basquete
        await voltarMapa();
        await (bqT ? resultadoBq : resultado)(out, pl.tipo, pl.esc, pl.hj);
      } finally { M.semSaguao = false; }
    }
    async function cinema() {
      const r = await C.card({ tit: T(TX.cinema),   /* (8.1.1) o cinema abre 24 horas (sem a trava de horário) */ txt: T(TX.cineQ), ops: [{ t: T(TX.cine15), pri: true }, { t: T(TX.cine30) }, { t: T(TX.cancelar) }] });
      if (r !== 0 && r !== 1) return; const seg = r === 0 ? 15 : 30, v = r === 0 ? 30 : 100;
      let ok = false; try { ok = await Anuncios.filme(seg, { nome: 'complexo-' + seg, tit: T(TX.cinema), txt: T(TX.cineAd), fim: tt(TX.cineOk, v) }); } catch (e) { console.warn('[Complexo] anúncio:', e); }
      if (!ok) { await C.avisoCard(T(TX.cineSem), T(TX.cinema)); return; }
      C.receber(v); C.gravar(); await C.avisoCard(tt(TX.cineOk, v), T(TX.cinema));
    }
    // ---------------------------------------------------------------- a pelada: aleatória ou com o time formado
    function tvNaHora(h0) {                                             // o programa de TV marcado para hoje cai entre h0 e h0 + 1 (a pelada)?
      try { const mk = C.SB() && C.SB().tv ? C.SB().tv.estado().marcado : null; return !!(mk && mk.dia === dd().dia && mk.h < h0 + 1 && mk.h + 1.5 > h0); } catch (e) { return false; }
    }
    async function pelada(tipo) {
      const d = dd();
      if (temJogoHoje()) { await C.avisoCard(T(TX.jogoHoje), T(TX[tipo])); return; }
      if (d.hora > ULTIMO_JOGO || d.hora < H_ABRE) { await C.avisoCard(T(TX.tarde), T(TX[tipo])); return; }
      const hj = hJogoFormado(), daFormar = hj <= ULTIMO_JOGO, tv = (tvNaHora(d.hora) || (daFormar && tvNaHora(hj))) && C.avisoTV ? C.avisoTV(d.dia) : '';   // (8.0.18) o aviso do programa de TV vai no texto (no botão estourava) e só se o jogo cai na hora dele
      const r = await C.card({ tit: T(TX[tipo]) + ' · ' + T(TX[tipo + 'S']), txt: T(TX.como) + (daFormar ? '' : '\n\n' + tt(TX.formarTarde, C.hh(hj))) + tv,
        ops: [{ t: T(TX.aleat), sub: T(TX.aleatS), pri: true }, { t: T(TX.formar), sub: tt(TX.formarS, C.hh(hj)), off: !daFormar }, { t: T(TX.cancelar) }] });
      const jg = bqTipo(tipo) ? jogarBasquete : jogar, rs = bqTipo(tipo) ? resultadoBq : resultado;   // (8.0.21) o basquete
      if (r === 0) { const out = await jg(tipo, []); await rs(out, tipo, [], 0); return; }
      if (r !== 1) return;
      const esc = await selecionar(tipo, hj); if (!esc || !esc.length) return;
      S().modo = 'cena';
      await zapConvite(tipo, hj, esc);
      const r2 = await C.card({ tit: tt(TX.marcado, C.hh(hj)), ops: [{ t: tt(TX.esperar, '2h'), pri: true }] });
      void r2;
      await api.preto(true, 500); C.passar(Math.max(0, hj - dd().hora)); await esperar(400);   // espera no complexo até a hora marcada (a tela preta cobre)
      const out = await jg(tipo, esc);
      await rs(out, tipo, esc, hj);
    }
    async function resultado(out, tipo, esc, hj) {
      S().modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ }   // (o irPara liberou o joystick: some sob o Zap e o cartão)
      if (!out || !out.r) { try { await api.preto(false, 300); } catch (e) { /* nada */ } return; }
      if (esc.length) await zapDepois(tipo, out, esc, hj);
      const g = out.r.gols | 0, linhas = [tt(TX.fim, out.pl[0], out.pl[1])];
      if (g) linhas.push(tt(TX.fimGols, g === 1 ? T(TX.gol1) : tt(TX.golN, g)));
      if (out.ganhos.length) linhas.push(tt(TX.amizadeLinha, 3, out.ganhos.length === 1 ? out.ganhos[0] : out.ganhos.slice(0, -1).join(', ') + T(TX.e) + out.ganhos[out.ganhos.length - 1]));
      await C.avisoCard(linhas.join('\n'), T(TX[tipo]));
    }

    // ---------------------------------------------------------------- (8.0.21) O BASQUETE: o time, a partida (basqueteMetro.js) e o resultado
    //   A partida roda numa cena sobre o MAPA (como a marina): o saguão fecha, o mapa abre sem a HUD dele e o ginásio é montado por cima.
    //   No fim: pela HUD do mapa (M.semSaguao), o rodar() volta ao mapa; pelo saguão, voltarAoComplexo().
    // (8.0.24) um texto no meio do preto (o carregamento das atividades); vazio tira
    function textoNoPreto(txt) { try { const p = api.UI().preto; if (!txt) { const e = p.querySelector('.lzCarr'); if (e) e.remove(); return; } let e = p.querySelector('.lzCarr'); if (!e) { e = document.createElement('div'); e.className = 'lzCarr'; e.style.cssText = 'font:700 14px/1.2 var(--font-display,monospace);letter-spacing:.08em;color:#f4f4ec;opacity:.85'; p.appendChild(e); } e.textContent = txt; } catch (e) { /* sem HUD */ } }
    async function voltarAoComplexo() { await C.irPara('mtLazer'); if (C.M) C.M.ocupado = false; }   // (8.0.21) a quadra travou o M.ocupado: o saguão solta
    let BQ = null, BQm = null;
    async function bq() {
      if (BQ) return BQ; BQm = await Fases.carregar('basqueteMetro'); if (!BQm || !BQm.criar) throw new Error('basqueteMetro.js não veio');
      BQ = BQm.criar({ api, M: C.M, raiz: C.raiz, card: C.card, avisoCard: C.avisoCard, dd, fundoCena: C.fundoCena, fem, nomeEu: nomeJog });
      return BQ;
    }
    async function modoBq() {                                           // 3x3 ou 5x5 (ou null: cancelou)
      const hoje = temJogoHoje(); try { await bq(); } catch (e) { console.warn('[Complexo] basquete:', e); }   // (já carrega o jogo: a lista do time mostra o nível de quadra)
      const r = await C.card({ tit: T(TX.basquete), txt: T(TX.bqQ), ops: [{ t: T(TX.basq3), sub: hoje ? T(TX.jogoHojeC) : T(TX.basq3S), pri: true, off: hoje }, { t: T(TX.basq5), sub: hoje ? T(TX.jogoHojeC) : T(TX.basq5S), off: hoje }, { t: T(TX.cancelar) }] });
      return r === 0 ? 'basq3' : r === 1 ? 'basq5' : null;
    }
    async function basquete() { const tb = await modoBq(); if (tb) return pelada(tb); }   // (o saguão: a recepção e a porta)
    // cada jogador do basquete: a aparência, as habilidades do basquete (habDe: as do futebol + o jeito do amigo) e a altura
    function nivelBq(id) { const j = jogadorAmigo(id), b = BQm.habDe(j.hab, BQm.BASQ_AMIGO[id]); return Math.round((b.arr + b.pas + b.dri + b.def + b.sal + b.vel) / 6 * 10) / 10; }
    function jogBq(j, o) { return Object.assign({ nome: j.nome, ap: j, b: BQm.habDe(j.hab, o.extra), esc: o.esc || 1.06 + Math.random() * 0.08 }, o); }
    async function jogarBasquete(tipo, convidados) {
      const modo = tipo === 'basq3' ? 3 : 5, N = VAGAS[tipo];
      const r0 = await C.card({ tit: T(modo === 3 ? TX.bqDur : TX.tempo), ops: modo === 3 ? [{ t: tt(TX.bqAte, 11), sub: tt(TX.bqAteS, 6), pri: true }, { t: tt(TX.bqAte, 21), sub: tt(TX.bqAteS, 10) }] : [{ t: tt(TX.bqTempos, 3), pri: true }, { t: tt(TX.bqTempos, 5) }] });
      const longo = r0 === 1, alvo = modo === 3 ? (longo ? 21 : 11) : 0, tempo = modo === 3 ? (longo ? 600 : 360) : (longo ? 300 : 180);
      try { await bq(); } catch (e) { console.warn('[Complexo] basquete:', e); await C.avisoCard(T(TX.bqSem), T(TX[tipo])); return null; }
      const L = lz(), Bq = L.basq || (L.basq = { jogos: 0, v: 0, d: 0, pts: 0, reb: 0, ast: 0, rec: 0, xp: 0 }), xp = Bq.xp | 0;
      const rnd = rndDe((Date.now() ^ (dd().dia * 7919)) >>> 0), usados = new Set([nomeJog()]);
      // o jogador: os atributos dele + a prática do basquete (cada partida ajuda um pouco, até um limite)
      let apEu = {}; try { apEu = api.aparenciaNaPartida() || {}; } catch (e) { apEu = {}; } if (!apEu.pele) apEu = Object.assign(api.apFixa(77, fem() ? 'F' : 'M'), apEu);
      const eu = { nome: nomeJog(), ap: apEu, b: BQm.habDe(api.atributosJogador(), { arr: Math.min(1.2, xp * 0.06), dri: Math.min(0.8, xp * 0.04) }), eu: true, num: (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.numero) || 10, esc: 1.08 };
      const casa = [eu];
      for (const c of convidados.slice(0, N - 1)) {
        if (c.tipo === 'amigo') { const j = jogadorAmigo(c.id); usados.add(j.nome); casa.push(jogBq(j, { amigo: c.id, extra: BQm.BASQ_AMIGO[c.id], est: C.semDe(c.id) % 3, esc: c.id === 'val' ? 1.0 : c.id === 'vizinho' ? 1.1 : undefined })); }
        else { const j = jogadorContato(c.c); usados.add(j.nome); casa.push(jogBq(j, { est: c.c && c.c.est != null ? c.c.est % 3 : C.semDe(j.nome) % 3, fom: C.semDe(j.nome + 'f') % 5 === 0 })); }
      }
      const sorteado = (nv) => { const j = jogadorSorteado(rnd, usados, nv, 'MID'); return jogBq(j, { est: Math.floor(rnd() * 3), fom: rnd() < 0.18 }); };
      while (casa.length < N) casa.push(sorteado(3.5 + rnd() * 3));
      const nv = 3.5 + rnd() * 4, fora = []; for (let i = 0; i < N; i++) fora.push(sorteado(nv));
      const cfg = { modo, tempo, alvo, nomes: [T(TX.casa), T(TX.fora)], casa, fora };
      // (8.0.24, pedido do Herick) o mapa NÃO aparece entre o cartão e a quadra: ele abre por baixo do preto (manterPreto) e o
      //   "Carregando…" fica no preto até a quadra montar (a partida tira o texto e acende a tela)
      const s0 = S(); await api.preto(true, 500); textoNoPreto(T(TX.carregando)); await C.fechar();
      s0.manterPreto = true; try { await C.abrirMapa(); } finally { s0.manterPreto = false; } try { C.desmontarHud(); } catch (e) { /* ok */ }
      if (C.M) C.M.ocupado = true; cfg.aoPronto = () => textoNoPreto('');                                         // (8.0.21) o abrirMapa libera: na quadra, o governo da metrópole e os botões do mapa esperam (a volta libera)
      let r = null; try { r = await BQ.partida(cfg); } catch (e) { console.warn('[Complexo] basquete:', e); try { BQ.limpar(); } catch (e2) { /* nada */ } }
      const d = dd(), jogou = !!(r && !r.abandonou), pl = r ? r.placar : [0, 0], res = !r ? null : r.venceu ? 'v' : 'd';
      let pratica = false;
      if (r) { L.jogos = (L.jogos | 0) + 1; L.ult = { dia: d.dia, tipo, pl: pl.slice(), g: 0 }; if (res) L[res] = (L[res] | 0) + 1;
        Bq.jogos++; if (r.venceu) Bq.v++; else Bq.d++; if (r.eu) { Bq.pts += r.eu.pts; Bq.reb += r.eu.reb; Bq.ast += r.eu.ast; Bq.rec = Math.max(Bq.rec | 0, r.eu.pts); }
        if (jogou) { Bq.xp = xp + 1; pratica = [3, 6, 10, 15, 20].indexOf(Bq.xp) >= 0; } }
      C.passar(1); d.precisaBanho = true;
      if (jogou) try { Espectros.mover('ativo', 2, 'basquete no complexo'); Espectros.mover('tranquilo', 1, 'basquete com os amigos'); if (r.est[r.mvp] && r.est[r.mvp].eu) Espectros.mover('confiante', 1, 'melhor em quadra'); } catch (e) { /* sem espectros */ }
      const ganhos = [];
      if (jogou) for (const c of convidados) if (c.tipo === 'amigo' && L.amigos[c.id] !== d.dia) { L.amigos[c.id] = d.dia; try { api.Amizade.somar(c.id, 3, false); ganhos.push(c.nome); } catch (e) { /* nada */ } }
      C.gravar();
      if (!M.semSaguao) await voltarAoComplexo();                         // pela HUD do mapa, o rodar() volta ao mapa
      return { r, res, pl, ganhos, bq: true, pratica };
    }
    async function resultadoBq(out, tipo, esc, hj) {
      S().modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ }
      if (!out || !out.r) { try { await api.preto(false, 300); } catch (e) { /* nada */ } return; }
      const r = out.r;
      if (esc.length && !r.abandonou) await zapDepois(tipo, out, esc, hj);
      const linhas = [tt(TX.fim, out.pl[0], out.pl[1])];
      if (r.abandonou) linhas.push(fmt(T(TX.bqAbandono)));
      if (r.eu) linhas.push(tt(TX.bqEu, r.eu.pts, r.eu.reb, r.eu.ast));
      const mv = r.est[r.mvp]; if (mv && !r.abandonou) linhas.push(mv.eu ? T(TX.bqMvpEu) : tt(TX.bqMvp, mv.nome));
      if (out.pratica) linhas.push(T(TX.bqPratica));
      if (out.ganhos.length) linhas.push(tt(TX.amizadeLinha, 3, out.ganhos.length === 1 ? out.ganhos[0] : out.ganhos.slice(0, -1).join(', ') + T(TX.e) + out.ganhos[out.ganhos.length - 1]));
      await C.avisoCard(linhas.join('\n'), T(TX[tipo]));
    }
    function tickBq(dt) { if (BQ) BQ.tick(dt); if (M.ten) M.ten.tick(dt); }   // (8.0.42) a quadra de tênis também é uma cena sobre o mapa

    // ---------------------------------------------------------------- A LISTA PARA FORMAR O TIME (abas Amigos / Jogadores)
    function css() {
      if (document.getElementById('lzCss')) return;
      const st = document.createElement('style'); st.id = 'lzCss';
      st.textContent = ''
        // a lista: mesmo visual dos cartões da cidade grande (#mtCard)
        + '#lzSel{position:fixed;inset:0;z-index:23;display:flex;align-items:center;justify-content:center;background:rgba(8,10,16,.62);box-sizing:border-box;padding:calc(8px + env(safe-area-inset-top,0px)) max(10px,env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(10px,env(safe-area-inset-left,0px))}'
        + '#lzSel .lzCx{background:#14202e;border:3px solid #f2c230;color:#f4f4ec;width:min(520px,100%);max-height:100%;box-sizing:border-box;padding:10px 12px;display:flex;flex-direction:column;gap:8px;box-shadow:0 6px 0 rgba(0,0,0,.45);min-height:0}'
        + '#lzSel h3{margin:0;font:700 14px/1.2 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;color:#f2c230}'
        + '#lzSel .lzAbas{display:flex;gap:6px}#lzSel .lzAbas button{flex:1;font:700 12px/1 var(--font-display,monospace);padding:8px 6px;background:#22344a;color:#cfd8e2;border:2px solid #2e4a66;cursor:pointer}'
        + '#lzSel .lzAbas button.lzOn{background:#f2c230;color:#14202e;border-color:#f2c230}'
        + '#lzSel .lzLista{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:5px;padding-right:2px}'
        + '#lzSel .lzIt{display:flex;align-items:center;gap:8px;text-align:left;background:#1b2b3d;border:2px solid #2e4a66;color:#f4f4ec;padding:6px 8px;cursor:pointer;font:600 12px/1.25 var(--font-body,sans-serif);min-height:44px;box-sizing:border-box}'
        + '#lzSel .lzIt.lzOn{border-color:#5ad06a;background:#1e3a2a}#lzSel .lzIt .lzCk{flex:0 0 18px;height:18px;border:2px solid #8aa0b4;box-sizing:border-box}#lzSel .lzIt.lzOn .lzCk{background:#5ad06a;border-color:#5ad06a}'
        + '#lzSel .lzIt b{display:block;font-size:13px}#lzSel .lzIt small{display:block;color:#b8c6d4;font-weight:500}#lzSel .lzIt .lzNv{margin-left:auto;flex:0 0 auto;font:700 11px/1 var(--font-display,monospace);color:#f2c230;text-align:right}'
        + '#lzSel .lzIt .lzTb{color:#f2a030}#lzSel .lzVazio{color:#b8c6d4;font:500 12px/1.4 var(--font-body,sans-serif);padding:6px 2px}'
        + '#lzSel .lzPe{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#lzSel .lzPe .lzCnt{font:600 12px/1.3 var(--font-body,sans-serif);color:#cfd8e2;flex:1 1 140px}'
        + '#lzSel .lzPe button{font:700 13px/1 var(--font-display,monospace);padding:10px 12px;min-height:44px;border:2px solid #f2c230;background:#14202e;color:#f4f4ec;cursor:pointer}#lzSel .lzPe button.lzPri{background:#f2c230;color:#14202e}#lzSel .lzPe button:disabled{opacity:.45;cursor:default}'
        // o Zap Zap: o "celular" ocupa a área visível inteira (o #raizJogo já é a parte visível da tela); nada passa da tela
        + '#lzZap{position:fixed;inset:0;z-index:23;display:flex;justify-content:center;background:rgba(4,8,6,.72);box-sizing:border-box;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}'
        + '#lzZap .lzTel{width:min(560px,100%);height:100%;display:flex;flex-direction:column;background:#ece5dd;min-height:0;box-shadow:0 0 0 2px #0b3d22}'
        + '#lzZap .lzTop{flex:0 0 auto;display:flex;align-items:center;gap:8px;background:#0f6b3c;color:#fff;padding:6px 8px;min-height:44px;box-sizing:border-box}'
        + '#lzZap .lzTop canvas{width:30px;height:30px;image-rendering:pixelated;background:#16a34a;border-radius:50%;flex:0 0 auto}'
        + '#lzZap .lzTop .lzNm{flex:1;min-width:0}#lzZap .lzTop .lzNm b{display:block;font:700 14px/1.2 var(--font-body,sans-serif);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
        + '#lzZap .lzTop .lzNm small{display:block;font:500 11px/1.2 var(--font-body,sans-serif);color:#cdeedb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
        + '#lzZap .lzTop button{flex:0 0 auto;font:700 12px/1 var(--font-display,monospace);padding:8px 12px;min-height:44px;background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.4);cursor:pointer}'
        + '#lzZap .lzMsgs{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:8px 10px;display:flex;flex-direction:column;gap:5px}'
        + '#lzZap .lzSys{align-self:center;max-width:90%;background:#fff3c4;color:#5a4a1a;font:500 11px/1.3 var(--font-body,sans-serif);padding:4px 8px;border-radius:6px;text-align:center}'
        + '#lzZap .lzB{max-width:82%;padding:5px 8px 4px;border-radius:7px;font:500 13px/1.32 var(--font-body,sans-serif);color:#1c1c1f;box-shadow:0 1px 0 rgba(0,0,0,.15);word-wrap:break-word;overflow-wrap:anywhere}'
        + '#lzZap .lzB.lzEu{align-self:flex-end;background:#d4f5c4}#lzZap .lzB.lzEle{align-self:flex-start;background:#fff}#lzZap .lzB .lzQ{display:block;font-weight:700;font-size:12px;margin-bottom:1px}'
        + '#lzZap .lzB .lzH{display:block;text-align:right;font-size:10px;color:#55625a;margin-top:1px}#lzZap .lzB.lzDig{color:#6a7a70;font-style:italic}'
        + '#lzZap .lzBar{flex:0 0 auto;display:flex;gap:6px;align-items:center;padding:6px 8px;background:#f0f0f0;min-height:44px;box-sizing:border-box}'
        + '#lzZap .lzBar .lzIn{flex:1;min-width:0;background:#fff;border-radius:18px;padding:8px 12px;font:500 13px/1.25 var(--font-body,sans-serif);color:#1c1c1f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
        + '#lzZap .lzBar .lzIn.lzVz{color:#9aa4a0}#lzZap .lzBar button{flex:0 0 auto;font:700 13px/1 var(--font-display,monospace);padding:10px 14px;min-height:44px;border:0;border-radius:22px;background:#0f6b3c;color:#fff;cursor:pointer}'
        + '#lzZap .lzBar button.lzFim{background:#f2c230;color:#14202e}#lzZap .lzBar button:disabled{opacity:.45;cursor:default}';
      document.head.appendChild(st);
    }
    // devolve a lista escolhida ([{ tipo: 'amigo'|'jog', id, nome, c }]) ou null
    function selecionar(tipo, hj, o) {   // (8.0.19) o = { max, tit, nivel(amigo), nivelC(contato), nota(amigo), resto }: o boliche usa a mesma lista; (8.0.50) sem = ids que não aparecem (a festa em casa tira quem mora junto)
      css(); fecharSel(); o = o || {};
      return new Promise((ok) => {
        const max = o.max || VAGAS[tipo] - 1, escolhidos = new Map(), A = amigos().filter((a) => !(o.sem || []).includes(a.id)), J = contatos().slice().sort((a, b) => (b.dia | 0) - (a.dia | 0));
        let aba = A.length || !J.length ? 'a' : 'j';
        const el = document.createElement('div'); el.id = 'lzSel';
        el.innerHTML = '<div class="lzCx" role="dialog" aria-modal="true"><h3></h3><div class="lzAbas"><button type="button" data-a="a"></button><button type="button" data-a="j"></button></div><div class="lzLista"></div><div class="lzPe"><span class="lzCnt"></span><button type="button" class="lzNao"></button><button type="button" class="lzPri lzSim"></button></div></div>';
        const q = (s) => el.querySelector(s), lista = q('.lzLista');
        q('h3').textContent = o.tit || tt(TX.selTit, T(TX[tipo]));
        q('[data-a="a"]').textContent = T(TX.abaAmigos) + ' (' + A.length + ')'; q('[data-a="j"]').textContent = T(TX.abaJog) + ' (' + J.length + ')';
        q('.lzNao').textContent = T(TX.cancelar); q('.lzSim').textContent = T(TX.chamar);
        const pintar = () => {
          for (const b of el.querySelectorAll('.lzAbas button')) b.classList.toggle('lzOn', b.dataset.a === aba);
          lista.textContent = '';
          const itens = aba === 'a' ? A.map((a) => ({ k: a.k, tipo: 'amigo', id: a.id, nome: a.nome, nv: o.nivel ? o.nivel(a) : bqTipo(tipo) && BQm ? nivelBq(a.id) : nivelAmigo(a.id), l2: o.nota ? o.nota(a) : T(bqTipo(tipo) && NOTA_BQ[a.id] ? NOTA_BQ[a.id] : notaAmigo(a.id)), tb: !!trabalhando(a.id, hj) }))   // (8.0.21) no basquete, o nível e o jeito de quadra
            : J.map((c) => ({ k: 'j:' + c.k, tipo: 'jog', id: c.k, nome: c.nome, nv: o.nivelC ? o.nivelC(c) : mediaDe(c.hab, c.pos), l2: tt(TX.clubeDe, c.cl || '') + ' · ' + T(TX.POS[c.pos] || TX.POS.MID), c }));
          if (!itens.length) { const v = document.createElement('div'); v.className = 'lzVazio'; v.textContent = T(aba === 'a' ? TX.semAmigos : TX.semJog); lista.appendChild(v); }
          for (const it of itens) {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'lzIt' + (escolhidos.has(it.k) ? ' lzOn' : ''); b.setAttribute('aria-pressed', escolhidos.has(it.k) ? 'true' : 'false');
            const ck = document.createElement('span'); ck.className = 'lzCk'; b.appendChild(ck);
            const tx = document.createElement('span'); const bb = document.createElement('b'); bb.textContent = it.nome; const sm = document.createElement('small'); sm.textContent = it.l2; tx.appendChild(bb); tx.appendChild(sm);
            if (it.tb) { const s2 = document.createElement('small'); s2.className = 'lzTb'; s2.textContent = T(TX.trabalha); tx.appendChild(s2); }
            b.appendChild(tx); const nv = document.createElement('span'); nv.className = 'lzNv'; nv.textContent = tt(TX.nivel, Math.round(it.nv)); b.appendChild(nv);
            b.onclick = () => { try { api.som(); } catch (e) { /* sem som */ } if (escolhidos.has(it.k)) escolhidos.delete(it.k); else if (escolhidos.size < max) escolhidos.set(it.k, it); else { cont(true); return; } pintar(); };
            lista.appendChild(b);
          }
          cont(false);
        };
        const cont = (cheio) => { q('.lzCnt').textContent = cheio ? T(TX.cheio) : tt(TX.vagas, escolhidos.size, max) + '. ' + (escolhidos.size < max ? o.resto || T(TX.resto) : ''); const s = q('.lzSim'); s.disabled = !escolhidos.size; s.title = escolhidos.size ? '' : T(TX.escolhaUm); };
        for (const b of el.querySelectorAll('.lzAbas button')) b.onclick = () => { aba = b.dataset.a; pintar(); lista.scrollTop = 0; };
        const fim = (v) => { el.remove(); M.sel = null; ok(v); };
        q('.lzNao').onclick = () => fim(null);
        q('.lzSim').onclick = () => { if (!escolhidos.size) return; fim([...escolhidos.values()].map((it) => ({ tipo: it.tipo, id: it.id, nome: it.nome, c: it.c || null }))); };
        M.sel = { el, fim };
        C.raiz().appendChild(el); pintar();
      });
    }
    function fecharSel() { if (M.sel) { const f = M.sel.fim; M.sel = null; try { f(null); } catch (e) { /* nada */ } } }

    // ---------------------------------------------------------------- A CENA DO ZAP ZAP (HTML: o celular na tela inteira visível)
    //   Sem trava: o botão Pular mostra tudo na hora; o Continuar aparece no fim; qualquer erro fecha a cena e segue o jogo.
    function zapAbrir(grupo, membros) {
      css(); zapFechar();
      const el = document.createElement('div'); el.id = 'lzZap';
      el.innerHTML = '<div class="lzTel" role="dialog" aria-modal="true"><div class="lzTop"><canvas width="32" height="32"></canvas><div class="lzNm"><b></b><small></small></div><button type="button" class="lzPul"></button></div>'
        + '<div class="lzMsgs" aria-live="polite"></div><div class="lzBar"><div class="lzIn lzVz"></div><button type="button" class="lzEnv"></button></div></div>';
      const q = (s) => el.querySelector(s);
      try { const c = Marcas.icone('zapzap', 1); q('canvas').getContext('2d').drawImage(c, 0, 0); } catch (e) { /* sem ícone */ }
      q('.lzNm b').textContent = grupo; q('.lzNm small').textContent = membros; q('.lzPul').textContent = T(TX.pular);
      q('.lzIn').textContent = T(TX.mensagem); q('.lzEnv').textContent = T(TX.enviar); q('.lzEnv').disabled = true;
      const Z = { el, q, membros, pulou: false, vivo: true, acordar: null };
      q('.lzPul').onclick = () => { Z.pulou = true; if (Z.acordar) { const a = Z.acordar; Z.acordar = null; a(); } };
      const ms = q('.lzMsgs'); ms.addEventListener('scroll', () => { Z.noFim = ms.scrollHeight - ms.scrollTop - ms.clientHeight < 40; }, { passive: true });
      try { Z.ro = new ResizeObserver(() => zRolar(Z)); Z.ro.observe(ms); } catch (e) { /* sem ResizeObserver */ }   // girou ou a barra do Safari mudou: volta ao fim
      C.raiz().appendChild(el); M.zap = Z; return Z;
    }
    function zapFechar() { const Z = M.zap; M.zap = null; if (Z) { Z.vivo = false; try { if (Z.ro) Z.ro.disconnect(); } catch (e) { /* nada */ } if (Z.acordar) { const a = Z.acordar; Z.acordar = null; a(); } Z.el.remove(); } }
    // espera ms, mas acorda na hora se o jogador apertar Pular
    const zEsperar = (Z, ms) => (Z.pulou || !Z.vivo ? Promise.resolve() : new Promise((ok) => { const id = setTimeout(() => { Z.acordar = null; ok(); }, ms); Z.acordar = () => { clearTimeout(id); ok(); }; }));
    const zRolar = (Z, forcar) => { const m = Z.q('.lzMsgs'); if (forcar || Z.noFim !== false) m.scrollTop = m.scrollHeight; };   // (só desce se o jogador não subiu para ler)
    function zSys(Z, txt) { const d = document.createElement('div'); d.className = 'lzSys'; d.textContent = txt; Z.q('.lzMsgs').appendChild(d); zRolar(Z); }
    function zBalao(Z, eu, quem, txt, cor) {
      const b = document.createElement('div'); b.className = 'lzB ' + (eu ? 'lzEu' : 'lzEle');
      if (!eu) { const n = document.createElement('span'); n.className = 'lzQ'; n.textContent = quem; n.style.color = cor || '#0f6b3c'; b.appendChild(n); }
      b.appendChild(document.createTextNode(txt)); const h = document.createElement('span'); h.className = 'lzH'; h.textContent = C.hh(dd().hora); b.appendChild(h);
      Z.q('.lzMsgs').appendChild(b); zRolar(Z); try { api.som(); } catch (e) { /* sem som */ } return b;
    }
    const CORES_ZAP = ['#c8352b', '#2a64b8', '#7a4fb0', '#b0601a', '#187058', '#a0306a', '#5a6a1a'];
    // o jogador digita no campo e manda; depois, um por vez: "fulano está digitando..." (1,5 a 2 s) e a resposta
    async function zapRodar(Z, minha, falas) {
      const inp = Z.q('.lzIn'), env = Z.q('.lzEnv');
      try {
        if (minha) {
          inp.classList.remove('lzVz'); inp.textContent = '';
          const passos = Z.pulou ? 1 : 22;
          for (let i = 1; i <= passos && Z.vivo; i++) { const k = Math.ceil(minha.length * i / passos); inp.textContent = (k > 34 ? '…' : '') + minha.slice(Math.max(0, k - 34), k); if (i < passos) await zEsperar(Z, 45); }
          inp.textContent = (minha.length > 34 ? '…' : '') + minha.slice(-34); env.disabled = false; await zEsperar(Z, 350);
          inp.textContent = T(TX.mensagem); inp.classList.add('lzVz'); env.disabled = true; if (Z.vivo) zBalao(Z, true, '', minha);
        }
        for (let i = 0; i < falas.length && Z.vivo; i++) {
          const f = falas[i], cor = CORES_ZAP[i % CORES_ZAP.length];
          await zEsperar(Z, 450);
          if (!Z.vivo) break;
          const sub = Z.q('.lzNm small'); sub.textContent = tt(TX.digitando, f.nome);
          const dig = document.createElement('div'); dig.className = 'lzB lzEle lzDig'; dig.textContent = tt(TX.digitando, f.nome); Z.q('.lzMsgs').appendChild(dig); zRolar(Z);
          await zEsperar(Z, 1500 + Math.random() * 500);
          dig.remove(); sub.textContent = Z.membros; if (Z.vivo) zBalao(Z, false, f.nome, f.txt, cor);
        }
      } catch (e) { console.warn('[Complexo] Zap Zap:', e); }
      if (!Z.vivo) return;
      // o fim: o botão do campo vira "Continuar" (e o Pular some)
      Z.q('.lzPul').hidden = true; env.disabled = false; env.textContent = T(TX.continuar); env.classList.add('lzFim'); inp.textContent = ''; inp.classList.add('lzVz');
      await new Promise((ok) => { env.onclick = () => { env.onclick = null; ok(); }; Z.acordar = ok; });
    }
    function membrosTxt(nomes) { const L = [T(TX.voce)].concat(nomes); return L.length <= 1 ? L[0] : L.slice(0, -1).join(', ') + T(TX.e) + L[L.length - 1]; }
    function falaConvidado(c, hj, i) {
      const nome = nomeJog(), hora = C.hh(hj);
      if (c.tipo === 'amigo') {
        const Z = ZAP[c.id], k = trabalhando(c.id, hj); let lista = (k && Z[k]) || (k && Z.trab) || Z.ok;
        const bqz = bqTipo(tipoZap), deZ = (L, q) => (typeof q === 'number' ? L[q] : q);
        if (c.id === 'vizinho' && !revelouViz()) lista = bqz ? [ZAP_BQ.vizinho[1], Z.ok[2]] : [VIZ_ANTES, Z.ok[1], Z.ok[2]];   // (Z.ok[0] é o "Gato Seco"; (8.0.21) no basquete, nada de gol nem de pegar a bola)
        else if (bqz && lista === Z.ok && ZAP_BQ[c.id]) lista = ZAP_BQ[c.id].map((q) => deZ(Z.ok, q));   // (8.0.21) basquete: sem luva, gol nem zaga
        else if (bqz && lista !== Z.ok && ZAP_BQ_TRAB[c.id]) { const kk = lista === Z.trab ? 'trab' : k, tb = ZAP_BQ_TRAB[c.id][kk]; if (tb) lista = tb.map((q) => deZ(lista, q)); }   // (8.0.21) o trabalho, sem futebol
        return fmt(T(pk(lista)), nome, hora);
      }
      const est = (c.c && c.c.est != null ? c.c.est : C.semDe(c.nome)) % 3, k2 = (C.semDe(c.nome + dd().dia) + i) % 3; let L2 = ZAP_JOG[est];
      if (bqTipo(tipoZap) && est !== 1) L2 = est === 0 ? [L2[0], L2[1], ZAP_JOG_BQ_NOVO[0]] : [ZAP_JOG_BQ_NOVO[1], L2[1], L2[2]];   // (8.0.21) sem chuteira nem gol
      return fmt(T(L2[k2]), nome, hora);
    }
    let tipoZap = '';                                                   // (8.0.21) a atividade do convite (o basquete troca algumas falas)
    const bqTipo = (t) => t === 'basq3' || t === 'basq5';
    async function zapConvite(tipo, hj, esc, o) {   // (8.0.19) o = { minha, fala(c, hj, i) }: o convite do boliche
      tipoZap = tipo; o = o || {}; const grupo = tt(TX.grupo, T(TX[tipo]), C.hh(hj)), nomes = esc.map((c) => c.nome);
      S().modo = 'cena'; const Z = zapAbrir(grupo, membrosTxt(nomes));   // (cena: as mensagens do clube esperam)
      try {
        zSys(Z, tt(TX.criou, grupo)); zSys(Z, tt(TX.adicionou, nomes.length <= 1 ? nomes[0] : nomes.slice(0, -1).join(', ') + T(TX.e) + nomes[nomes.length - 1]));
        const minha = o.minha || tt(pk(TX.convite), T(TX.tipoMin[tipo]), C.hh(hj));
        await zapRodar(Z, minha, esc.map((c, i) => ({ nome: c.nome, txt: o.fala ? o.fala(c, hj, i) : falaConvidado(c, hj, i) })));
      } finally { zapFechar(); }
    }
    async function zapDepois(tipo, out, esc, hj) {
      const quem = esc.slice().sort(() => Math.random() - 0.5).slice(0, Math.min(3, esc.length)), res = out.res || 'e', usadas = new Set(), falas = [];
      quem.forEach((c, i) => {
        const fez = out.bq ? !!(out.r.eu && out.r.eu.pts >= 8) : (out.r.gols | 0) > 0, L = i === 1 && fez ? (out.bq ? POS_BQ : POS_JOGO.gols) : POS_JOGO[res]; let k = pk(L); for (let n = 0; n < 6 && usadas.has(k); n++) k = pk(L); usadas.add(k);   // (8.0.21) no basquete, quem fez 8 pontos ou mais
        falas.push({ nome: c.nome, txt: fmt(T(k), nomeJog()) });
      });
      const grupo = tt(TX.grupo, T(TX[tipo]), C.hh(hj)), Z = zapAbrir(grupo, membrosTxt(esc.map((c) => c.nome)));
      try { zSys(Z, tt(TX.fim, out.pl[0], out.pl[1])); await zapRodar(Z, '', falas); } finally { zapFechar(); }
    }

    // ---------------------------------------------------------------- OS LUGARES: o saguão do complexo (mtLazer) e o vestiário do estádio (mtVest)
    const tem = (nome) => nome === 'mtLazer' || nome === 'mtVest' || (nome === 'mtBoliche' && !!M.bol);   // (8.0.19) o boliche (bolicheMetro.js)
    const PORTAS = [['futsal', 'pFutsal', '#1f8a4d'], ['sintetico', 'pSint', '#3a9a3a'], ['varzea', 'pVarzea', '#8a5a2b'], ['cinema', 'pCine', '#a8202e'], ['boliche', 'pBoliche', '#6a3fa0'], ['tenis', 'pTenis', '#d8742a'], ['basquete', 'pBasq', '#b8521a']];
    const placa = (pl) => (pl === 'pTenis' ? T(TX.tenis).toUpperCase() : T(TX[pl]));   // (a chave 'TÊNIS' é da loja de calçados: lojasMetro.js)
    function construir(nome, A) {
      const k = C.K(); if (!k) return null;
      if (nome === 'mtBoliche') return M.bol ? M.bol.construir(A, k) : null;
      return nome === 'mtVest' ? construirVest(A, k) : construirSaguao(A, k);
    }
    // o nome em duas linhas (a palavra mais perto do meio quebra a linha)
    function duasLinhas(txt) { const P = String(txt).split(' '); if (P.length < 2) return [txt, '']; let best = 1, dm = 1e9; for (let i = 1; i < P.length; i++) { const a = P.slice(0, i).join(' ').length, b2 = P.slice(i).join(' ').length, d2 = Math.abs(a - b2); if (d2 < dm) { dm = d2; best = i; } } return [P.slice(0, best).join(' '), P.slice(best).join(' ')]; }
    function construirSaguao(A, k) {
      const pxl = C.pxl, d = dd(), noite = d.hora >= 18.6 || d.hora < 5.6, nt = (c, f) => (noite ? k.mistura(c, '#0a1020', f == null ? 0.22 : f) : c);
      const B = C.sala(A, { W: 12, D: 7, H: 3.0, fundo: 0x0e1218, dist: 7.6, baixo: nt('#2a64b8'), alto: nt('#f0ece4'), friso: '#f2c230', porta: '#1c1c1f', capacho: '#2a64b8', piso: C.PISO.lajota(nt('#d8dce0'), nt('#bcc2c8')) }), { x0, x1, z0, z1 } = B;
      const bx = (w, h, dp, c, x, y, z) => B.box(w, h, dp, c, x, y, z);
      // as PORTAS das atividades na parede norte: a porta pintada, o batente, a placa com o nome e a faixa "EM BREVE" nas que ainda não abriram
      PORTAS.forEach(([id, pl, cor], i) => {
        const x = -4.65 + i * 1.55, breve = id === 'boliche' || (id === 'tenis' && !M.ten);   // (8.0.21) a porta do basquete abriu; (8.0.42) a do tênis também
        bx(1.18, 2.12, 0.05, '#3a3a40', x, 0, z0 + 0.03); bx(1.04, 2.04, 0.06, nt(cor), x, 0, z0 + 0.05); bx(0.06, 0.06, 0.05, '#f4f4f0', x + 0.38, 1.0, z0 + 0.09);
        k.quadro(B, 'N', x, 2.45, 1.46, 0.34, (g, w, h) => { pxl(g, '#1c1c1f', 0, 0, w, h); pxl(g, cor, 0, h - 3, w, 3); k.texto(g, placa(pl), w / 2, h / 2 - 1, Math.floor(h * 0.52), '#f4f4f0'); }, { ppm: 64 });
        if (breve) B.decal({ x, y: 1.25, z: z0 + 0.095, w: 1.0, h: 0.3, ry: 0, ppm: 64, d: (g, w, h) => { pxl(g, '#f2c230', 0, 0, w, h); for (let q = 0; q < w; q += 8) pxl(g, '#1c1c1f', q, 0, 4, 2); k.texto(g, T(TX.pEmBreve), w / 2, h / 2 + 1, Math.floor(h * 0.5), '#1c1c1f'); } });
        if (id === 'cinema') bx(1.3, 0.08, 0.3, '#f2c230', x, 2.14, z0 + 0.16);   // a marquise do cinema
        B.ac(x, z0 + 1.05, 0.8, TX[id], breve ? () => emBreve(id) : id === 'cinema' ? cinema : id === 'basquete' ? basquete : id === 'tenis' ? async () => { const pl = await M.ten.escolher(); if (pl) await M.ten.rodar(pl); } : () => pelada(id));
      });
      // a RECEPÇÃO (oeste): o balcão em L com o computador e o vaso, a Kátia atrás
      bx(0.62, 1.04, 2.2, nt('#1c2a3a'), x0 + 1.5, 0, 1.0); bx(0.72, 0.05, 2.3, '#f2c230', x0 + 1.5, 1.04, 1.0); bx(1.3, 1.04, 0.5, nt('#1c2a3a'), x0 + 0.98, 0, 2.35); bx(1.36, 0.05, 0.6, '#f2c230', x0 + 0.98, 1.04, 2.35);
      bx(0.06, 0.3, 0.42, '#2a2a2e', x0 + 1.7, 1.09, 0.7); bx(0.02, 0.24, 0.36, '#5ab8e8', x0 + 1.66, 1.12, 0.7); bx(0.22, 0.04, 0.3, '#2a2a2e', x0 + 1.35, 1.09, 0.7);   // (a tela virada para a Kátia)
      B.bloq(x0 + 1.5, 1.0, 0.64, 2.24); B.bloq(x0 + 0.98, 2.35, 1.32, 0.52);
      k.quadro(B, 'O', 1.0, 2.25, 1.9, 0.5, (g, w, h) => { pxl(g, '#2a64b8', 0, 0, w, h); pxl(g, '#f2c230', 0, h - 3, w, 3); const L2 = duasLinhas(T(TX.lugar).toUpperCase()); k.texto(g, L2[0], w / 2, h * 0.3, Math.floor(h * 0.3), '#f4f4f0'); k.texto(g, L2[1], w / 2, h * 0.66, Math.floor(h * 0.3), '#f4f4f0'); }, { ppm: 80 });
      B.npc({ id: 'lzRecep', seed: 431, fem: true, x: x0 + 0.75, z: 1.0, yaw: LESTE, cores: ['#2a64b8', '#1c1c1f', '#f4f4f0', '#3a3a40'], nome: T(TX.recepNome), fn: hub, txt: TX.recep, ax: x0 + 2.35, az: 1.0 });
      // o canto leste: o painel com os horários, os bancos de espera, a máquina de bebidas e as plantas
      k.quadro(B, 'L', -0.6, 1.75, 1.6, 1.0, (g, w, h) => {
        pxl(g, '#1c1c1f', 0, 0, w, h); pxl(g, '#f2c230', 0, 0, w, 4); k.texto(g, '06:00 - 22:30', w / 2, 14, 9, '#f2c230');
        PORTAS.forEach(([id, pl, cor], i) => { const y = 22 + i * 5.6; pxl(g, cor, 6, y - 2, 4, 4); k.texto(g, placa(pl), 14, y, 5, '#f4f4f0', 'left'); });
      }, { moldura: '#3a3a40', ppm: 48 });
      for (const bz of [0.6, 2.0]) { bx(0.5, 0.42, 1.3, '#8a5a2b', x1 - 0.55, 0, bz); bx(0.08, 0.5, 1.3, '#6a4428', x1 - 0.3, 0.42, bz); B.bloq(x1 - 0.5, bz, 0.6, 1.32); B.sentar(x1 - 0.6, bz, -1, 0, 0.46, 'banco'); }
      bx(0.5, 1.8, 0.6, '#c8202e', x1 - 0.3, 0, -1.9); bx(0.36, 0.9, 0.02, '#1c2a3a', x1 - 0.32, 0.7, -1.59); bx(0.1, 0.3, 0.02, '#f4f4f0', x1 - 0.15, 0.3, -1.59); B.bloq(x1 - 0.3, -1.9, 0.52, 0.62);   // (8.0.18) a máquina encostada no canto, fora da frente da última porta
      k.planta(B, x1 - 0.5, z1 - 0.6, 1.2); k.planta(B, x0 + 0.5, z1 - 0.6, 1.2);
      k.tapete(B, 0, 0.9, 3.2, 1.6, (g, w, h) => { pxl(g, nt('#2a64b8'), 0, 0, w, h); pxl(g, '#f2c230', 2, 2, w - 4, 2); pxl(g, '#f2c230', 2, h - 4, w - 4, 2); const L2 = duasLinhas(T(TX.lugar).toUpperCase()); k.texto(g, L2[0], w / 2, h * 0.36, Math.floor(h * 0.17), '#f4f4f0'); k.texto(g, L2[1], w / 2, h * 0.64, Math.floor(h * 0.17), '#f4f4f0'); }, 48);
      k.luz(B, 0xfff4e0, noite ? 0.6 : 0.45, 12, 0, 2.7, 0.3);
      return C.pronto(B);
    }
    function numClube() { try { const sb = api.serieb && api.serieb(); if (sb && sb._fns && sb._fns.numJ) return sb._fns.numJ(); } catch (e) { /* nada */ } return (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.numero) || 10; }   // (8.0.18) o número do clube (serieb.js numJ, desde a 8.0.17), não o favorito
    function corClube() { let U = null; try { const tm = C.SB() && C.SB().timeTreino ? C.SB().timeTreino() : null; U = tm && tm.uniforme; } catch (e) { U = null; } return U || { camisa: '#c8202e', listra: '#f4f4f0', gola: '#f4f4f0', calcao: '#f4f4f0', meia: '#c8202e', sola: '#f4f4f0' }; }
    function construirVest(A, k) {
      const pxl = C.pxl, U = corClube(), c1 = U.camisa, c2 = U.listra || '#f4f4f0';
      const B = C.sala(A, { W: 8, D: 6, H: 3.6, fundo: 0x0c1014, dist: 6.0, baixo: k.escuro(c1), alto: '#e8eef2', friso: c2, porta: '#3a3a40', capacho: c1, piso: C.PISO.lajota('#c9ced4', '#aeb5bc') }), { x0, x1, z0, z1 } = B;
      const bx = (w, h, dp, c, x, y, z) => B.box(w, h, dp, c, x, y, z);
      // os armários (parede norte) nas cores do clube, com a plaquinha do número; o do jogador com a camisa pendurada
      for (let i = 0; i < 12; i++) {
        const lx = x0 + 0.5 + i * 0.6, cor = i % 2 ? k.escuro(c1) : c1;
        bx(0.56, 1.95, 0.42, cor, lx, 0, z0 + 0.22); bx(0.44, 0.02, 0.02, '#1c1c1f', lx, 1.72, z0 + 0.44); bx(0.44, 0.02, 0.02, '#1c1c1f', lx, 1.64, z0 + 0.44); bx(0.04, 0.12, 0.02, '#c9ced4', lx + 0.2, 0.95, z0 + 0.44);
        B.decal({ x: lx, y: 1.45, z: z0 + 0.445, w: 0.2, h: 0.1, ry: 0, ppm: 64, d: (g, w, h) => { pxl(g, '#f4f4f0', 0, 0, w, h); k.texto(g, String(i + 2), w / 2, h / 2 + 1, Math.floor(h * 0.8), '#1c1c1f'); } });
      }
      B.bloq(0, z0 + 0.22, B.W - 0.6, 0.46);
      // a camisa do clube pendurada no armário do meio (o número do jogador)
      const num = numClube();
      const cn = typeof corTextoSobre === 'function' ? corTextoSobre(c1) : c2, cb = cn;   // (8.0.18) contorno e número na cor que aparece sobre a camisa (clube branco ou preto)
      B.decal({ x: -1.7, y: 1.08, z: z0 + 0.46, w: 0.5, h: 0.54, ry: 0, ppm: 64, d: (g, w, h) => { pxl(g, cb, 5, 0, w - 10, h); pxl(g, cb, 0, 2, w, 10); pxl(g, c1, 7, 2, w - 14, h - 4); pxl(g, c1, 2, 4, w - 4, 6); pxl(g, c2, 7, 2, w - 14, 2); k.texto(g, String(num), w / 2, h / 2 + 3, Math.floor(h * 0.4), cn); } });
      // os bancos de madeira (o do meio é onde o jogador senta) e as toalhas
      for (const [bxx, bz, L] of [[0, -1.45, 4.6], [x1 - 0.55, 1.0, 2.2]]) {
        const lado = bz > 0; if (lado) { bx(0.4, 0.06, L, '#9a6a3a', bxx, 0.42, bz); for (const dz of [-L / 2 + 0.2, L / 2 - 0.2]) bx(0.34, 0.42, 0.08, '#6a4428', bxx, 0, bz + dz); B.bloq(bxx, bz, 0.42, L); }
        else { bx(L, 0.06, 0.4, '#9a6a3a', bxx, 0.42, bz); for (const dx of [-L / 2 + 0.2, L / 2 - 0.2]) bx(0.08, 0.42, 0.34, '#6a4428', bxx + dx, 0, bz); B.bloq(bxx, bz, L, 0.42); }
      }
      for (const [tx2, c] of [[-1.9, '#f4f4f0'], [1.3, c1], [1.9, '#f4f4f0']]) bx(0.32, 0.05, 0.26, c, tx2, 0.48, -1.45);
      bx(0.5, 0.36, 0.34, '#1c1c1f', 0.9, 0.48, -1.5); bx(0.5, 0.06, 0.34, c1, 0.9, 0.84, -1.5);   // a bolsa do clube em cima do banco
      // o quadro de tática (oeste) e o escudo no piso
      k.quadro(B, 'O', -0.2, 1.6, 1.8, 1.0, (g, w, h) => {
        pxl(g, '#f4f6f8', 0, 0, w, h); pxl(g, '#2a8a4a', 6, 6, w - 12, h - 12); pxl(g, '#f4f4f0', w / 2, 6, 1, h - 12); pxl(g, '#f4f4f0', 6, h / 2, w - 12, 1);
        for (const [x, y] of [[0.3, 0.3], [0.3, 0.7], [0.55, 0.5], [0.72, 0.25], [0.72, 0.75]]) pxl(g, '#c8202e', Math.floor(w * x) - 2, Math.floor(h * y) - 2, 4, 4);
        for (const [x, y] of [[0.2, 0.5], [0.45, 0.3], [0.45, 0.7]]) pxl(g, '#1c1c1f', Math.floor(w * x) - 2, Math.floor(h * y) - 2, 4, 4);
      }, { moldura: '#c9ced4', ppm: 40 });
      k.tapete(B, 0, 0.6, 1.4, 1.4, (g, w, h) => { const r = Math.min(w, h) / 2 - 2; g.fillStyle = c1; g.beginPath(); g.arc(w / 2, h / 2, r, 0, Math.PI * 2); g.fill(); g.fillStyle = c2; g.beginPath(); g.arc(w / 2, h / 2, r * 0.62, 0, Math.PI * 2); g.fill(); g.fillStyle = c1; g.fillRect(w / 2 - r * 0.3, h / 2 - r * 0.3, r * 0.6, r * 0.6); }, 28);
      // os chuveiros (leste, ao fundo) e o cesto
      for (let i = 0; i < 2; i++) { const cx = x1 - 0.55, cz = -2.3 + i * 1.0; bx(0.9, 0.04, 0.9, '#bcdcea', cx, 0, cz); bx(0.05, 2.0, 0.9, '#9cc8dc', cx - 0.47, 0, cz); bx(0.1, 0.1, 0.1, '#c9ced4', cx + 0.3, 2.0, cz); }
      B.bloq(x1 - 0.55, -1.8, 0.95, 2.0);
      bx(0.42, 0.5, 0.42, '#5a6a7a', x0 + 0.5, 0, 1.9); bx(0.36, 0.1, 0.36, '#f4f4f0', x0 + 0.5, 0.5, 1.9); B.bloq(x0 + 0.5, 1.9, 0.44, 0.44);
      k.luz(B, 0xf4f8ff, 0.5, 9, 0, 2.8, -0.4); k.luz(B, 0xfff0dc, 0.22, 5, 0, 2.2, 1.6);   // (2 luzes: a do teto e a da frente do banco, para os rostos)
      return C.pronto(B);
    }

    // ---------------------------------------------------------------- o uniforme: troca o boneco de um NPC pelo jogador de uniforme (ou sem camisa)
    function vestir(A, ap, U, num, nomeCam, semCamisa, f) {
      const velho = A.m, pai = velho.raiz.parent, s = S();
      const opt = Object.assign({ camisa: U.camisa, listra: U.listra || U.camisa, gola: U.gola || U.listra || U.camisa, calcao: U.calcao || '#f4f4f0', meia: U.meia || U.camisa, sola: U.sola || '#1c1c1f',
        corTexto: typeof corTextoSobre === 'function' ? corTextoSobre(U.camisa) : '#F2F2EE', numero: String(num || ''), nome: ' ', fundoNome: 'rgba(0,0,0,0)', manga: 0, meiao: 1, labio: 3, cabecao: 1.08, escala: 0.9 }, ap, { semCamisa: !!semCamisa, top: semCamisa && f ? '#1b1d22' : null });
      if (semCamisa && opt.pele) { opt.camisa = opt.gola = opt.listra = opt.pele; delete opt.modelo; }   // sem camisa: as mangas e a gola (cor da camisa) viram pele; o peito vem do atlas (semCamisa)
      const m = makeAthlete(opt); if (m.etiqueta) m.etiqueta.visible = false; if (m.sombra) m.sombra.visible = false; m.novo = 1;
      m.raiz.position.copy(velho.raiz.position); m.raiz.rotation.copy(velho.raiz.rotation);
      if (pai) { pai.add(m.raiz); pai.remove(velho.raiz); }
      try { if (s.meus) { s.meus.delete(velho); s.meus.add(m); } if (typeof ATLETAS !== 'undefined') ATLETAS.delete(velho); } catch (e) { /* nada */ }
      velho.raiz.traverse((o) => { if (o.geometry && (typeof SHADOW_GEO === 'undefined' || o.geometry !== SHADOW_GEO)) o.geometry.dispose(); const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const q of ms) if (q && (typeof MAT === 'undefined' || q !== MAT) && (typeof MAT_CORES === 'undefined' || q !== MAT_CORES) && (typeof SHADOW_MAT === 'undefined' || q !== SHADOW_MAT)) { if (q.map) q.map.dispose(); q.dispose(); } });
      A.m = m; A.opt = opt; return A;
    }

    // ---------------------------------------------------------------- A CENA DO VESTIÁRIO (depois do jogo oficial)
    //   o metropole.js chama depoisDoJogo(res) com a tela preta, antes de abrir o mapa. Monta o vestiário, põe o jogador de
    //   uniforme sentado no banco e o colega (do elenco de verdade) vem falar. Tudo some no fim (o saiu limpa os bonecos).
    function motivo(res) {
      if (!res || res.semJogo || res.expulso || !(res.min > 0)) return null;
      if ((res.gols | 0) >= 4) return 'muitos'; if ((res.gols | 0) > 0) return 'gol'; if ((res.ass | 0) > 0) return 'ass';   // (8.1.1) 4 ou 5 gols: o colega fala disso
      if ((res.venceu && res.nota >= 7) || res.nota >= 7.5) return 'bem';
      return null;
    }
    function colegaParaCena() {
      let tm = null; try { tm = C.SB() && C.SB().timeTreino ? C.SB().timeTreino() : null; } catch (e) { tm = null; }
      if (!tm || !tm.elenco || !tm.elenco.length) return null;
      const V = vestD(), ja = new Set(contatos().map((c) => c.k)), cand = tm.elenco.map((j, i) => Object.assign({ _i: i }, j)).filter((j) => j.nome && !V.grossos.includes(tm.id + '|' + j.nome));
      if (!cand.length) return null;
      const novos = cand.filter((j) => !ja.has(tm.id + '|' + j.nome)), L = novos.length && Math.random() < 0.85 ? novos : cand;
      return { j: L[Math.floor(Math.random() * L.length)], tm };
    }
    async function depoisDoJogo(res, forcar) {
      const mot = motivo(res), V = vestD(), d = dd();
      if (!mot && !forcar) return false;
      if (!forcar && (V.dia === d.dia || (mot !== 'muitos' && Math.random() >= 0.6))) return false;   // (8.1.1) depois de 4 ou 5 gols a conversa sempre acontece
      const cg = colegaParaCena(); if (!cg) return false;
      V.dia = d.dia;
      let adv = ''; try { const h = C.SB().resenha().hist; adv = (h[h.length - 1] || {}).adv || ''; } catch (e) { adv = ''; }
      M.vest = { cg, mot: mot || 'bem', adv, gols: (res && res.gols) | 0, venceu: !!(res && res.venceu), semCamisa: forcar && forcar.semCamisa != null ? !!forcar.semCamisa : Math.random() < 0.5, U: corClube() };   // (forcar: os testes)
      const s = S();
      try {
        s.manterPreto = true;
        await api.entrarEm({ nome: 'mtVest', x: s.jog.x - 0.4, z: s.jog.z, sai: 0 });
        s.manterPreto = false;
        if (!s.dentro || s.dentro.nome !== 'mtVest' || !M.vest || !M.vest.eu) return false;
        await cenaVest();
      } catch (e) { console.warn('[Complexo] vestiário:', e); }
      finally {
        s.manterPreto = false; C.legenda('');
        try { Dialogo.esconder(); } catch (e) { /* nada */ }
        try { await api.preto(true, 400); } catch (e) { /* nada */ }
        try { api.camCena(null); } catch (e) { /* nada */ }
        try { api.esconderHud(false); } catch (e) { /* nada */ }         // (8.0.18) devolve o que a cena escondeu (o mapa esconde de novo do jeito dele)
        try { if (s.dentro && s.dentro.nome === 'mtVest') await C.fechar(); } catch (e) { /* nada */ }
        M.vest = null;
      }
      return true;
    }
    // monta os dois bonecos ainda com a tela preta (o entrou do metropole chama aqui)
    function entrou(nome, R) {
      if (nome === 'mtBoliche') { if (M.bol) M.bol.entrou(R); return; }
      M.R = R;
      if (nome !== 'mtVest' || !M.vest) return;
      const s = S(), Vs = M.vest, U = Vs.U, j = Vs.cg.j, pnum = numClube();
      let apJ = {}; try { apJ = api.aparenciaNaPartida() || {}; } catch (e) { apJ = {}; }
      if (!apJ.pele || !apJ.cabelo) apJ = Object.assign(api.apFixa(77, fem() ? 'F' : 'M'), apJ);   // (um save sem personagem montado: um rosto padrão)
      M.atores = [];   // (8.0.18) cada boneco entra na lista assim que nasce: o saiu descarta mesmo se algo falhar no meio
      const eu = api.criarNPCFixo(apJ, fem(), 1, [U.camisa, U.calcao || '#f4f4f0', U.listra || '#f4f4f0', '#1c1c1f']); eu.tipo = 'lzVest'; M.atores.push(eu);
      vestir(eu, apJ, U, pnum, '', false, fem());
      C.sentarEm(eu, -0.45, -1.45, 0.48, SUL);
      const apC = {}; for (const kk of ['pele', 'cabelo', 'estilo', 'rosto', 'labio', 'barba', 'corBarba', 'enfeites']) if (j[kk] != null) apC[kk] = j[kk];
      const col = api.criarNPCFixo(apC, false, 1, [U.camisa, U.calcao || '#f4f4f0', U.listra || '#f4f4f0', '#1c1c1f']); col.tipo = 'cena'; M.atores.push(col);   // ('cena': o passoCena do cidade.js leva ele pela rota do api.andar, com as pernas andando)
      const nC = j.numero || [2, 3, 4, 5, 6, 7, 8, 11, 13, 14, 15, 16, 17, 18, 19][(j._i | 0) % 15];
      vestir(col, apC, U, nC === pnum ? nC + 10 : nC, '', Vs.semCamisa, false);
      C.emPe(col, 2.6, -0.6, OESTE);
      s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.lzEu = { A: eu, nome: nomeJog(), voz: typeof PERSONAGEM !== 'undefined' && typeof PERSONAGEM.voz === 'number' ? PERSONAGEM.voz : 2 };
      s.falantesExtra.lzCol = { A: col, nome: j.nome, voz: 1 + (C.semDe(j.nome) % 3) };
      Vs.eu = eu; Vs.col = col; C.esconderJog(true);
    }
    async function cenaVest() {
      const Vs = M.vest, eu = Vs.eu, col = Vs.col, j = Vs.cg.j, tm = Vs.cg.tm, nome = nomeJog(), s = S();
      s.modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ }
      const olhar = (A, B2) => { A.yawAlvo = Math.atan2(-(B2.z - A.z), B2.x - A.x); };
      C.esconderJog(true);                                               // (o entrarEm põe o jogador de volta na porta: some de novo)
      try { api.esconderHud(true); } catch (e) { /* nada */ }            // (8.0.18) sem a barra de data e dinheiro na cena (o abrirMapa devolve)
      api.camCena({ px: -1.3, py: 2.1, pz: 2.4, tx: 0.3, ty: 0.9, tz: -1.0 });   // (8.0.18) do lado oeste: o colega chega sem tampar o jogador
      C.legenda(T(TX.vestLeg)); await api.preto(false, 500);
      await api.andar(col, [[0.45, -0.5]], 1.1);
      C.legenda(''); olhar(col, eu); olhar(eu, col); await esperar(300);
      // ele fala (por cima do ombro do jogador)
      api.camCena({ px: -1.55, py: 1.6, pz: 1.1, tx: 0.35, ty: 1.02, tz: -0.75 });   // (8.0.45, defeito visto pelo Herick) a câmera ficava a 85 cm, atrás da cabeça do jogador (o cabelo tapava a tela): agora vem da frente, de lado, com os dois no quadro acima da caixa de fala
      const LV = VEST[Vs.mot].filter((k) => (Vs.adv || k.indexOf('{1}') < 0) && (Vs.venceu || k.indexOf('Ganhar') < 0));   // (sem o adversário: as que não usam o nome; sem vitória: nada de "ganhar do...")
      await api.fala('lzCol', fmt(T(pk(LV.length ? LV : VEST[Vs.mot])), nome, Vs.adv, Vs.gols | 0));   // (8.1.1) {2}: os gols
      // o jogador responde (de frente para ele)
      // ele senta do lado do jogador; os dois, de frente para a câmera, meio virados um para o outro
      C.sentarEm(col, 0.35, -1.45, 0.48, SUL - 0.5); eu.yaw = eu.yawAlvo = SUL + 0.5;
      const DUPLA = { px: -0.05, py: 1.25, pz: 1.05, tx: -0.05, ty: 1.0, tz: -1.45 };
      api.camCena(DUPLA);
      let r = -1; try { r = await Escolha.mostrar(T(TX.respQ), VEST.resp.map((k) => fmt(T(k)))); } catch (e) { r = 0; }
      try { Dialogo.esconder(); } catch (e) { /* nada */ }
      if (r < 0) r = 0;
      await api.fala('lzEu', fmt(T(VEST.resp[r])));
      api.camCena(DUPLA);
      const chave = tm.id + '|' + j.nome, V = vestD();
      if (r === 0) {
        try { Espectros.mover('tranquilo', 1, 'elogio no vestiário'); Espectros.mover('humilde', 1, 'elogio no vestiário'); } catch (e) { /* nada */ }
        await api.fala('lzCol', fmt(T(pk(VEST.calmo)), nome));
        const ja = contatos().some((c) => c.k === chave);
        if (ja) await api.fala('lzCol', fmt(T(VEST.jaTem), nome));
        else {
          await api.fala('lzCol', fmt(T(VEST.contato), nome));
          contatos().push({ k: chave, nome: j.nome, sem: j.semente | 0, pos: j.pos || 'MID', hab: Object.assign({}, j.hab || {}), cl: tm.nome || '', dia: dd().dia, est: C.semDe(j.nome) % 3 });
          try { Dialogo.esconder(); } catch (e) { /* nada */ }
          try { api.som(); } catch (e) { /* nada */ }
          C.legenda(tt(TX.contato, j.nome)); await esperar(2400); C.legenda('');
        }
      } else if (r === 1) {
        try { Espectros.mover('confiante', 1, 'elogio no vestiário'); Espectros.mover('humilde', -1, 'elogio no vestiário'); } catch (e) { /* nada */ }
        await api.fala('lzCol', fmt(T(pk(VEST.conf)), nome));
      } else {
        try { Espectros.mover('tranquilo', -1, 'grosso no vestiário'); Espectros.mover('humilde', -1, 'grosso no vestiário'); } catch (e) { /* nada */ }
        await api.fala('lzCol', fmt(T(pk(VEST.grosso)), nome));
        if (!V.grossos.includes(chave)) V.grossos.push(chave);
        try { Dialogo.esconder(); } catch (e) { /* nada */ }
        api.camCena({ px: 1.5, py: 2.1, pz: 2.5, tx: 0.6, ty: 0.9, tz: -0.6 });
        C.emPe(col, 0.35, -1.05, LESTE); col.tipo = 'cena'; col.poseFn = null;   // levanta e vai embora
        api.andar(col, [[1.6, -0.6], [3.0, -0.35]], 1.2).catch(() => {}); await esperar(1300);   // (8.0.18) ele vai saindo e a tela escurece (o finally) antes de ele parar
      }
      try { Dialogo.esconder(); } catch (e) { /* nada */ }
      C.gravar(); await esperar(400);
    }
    function saiu(nome) {
      const s = S();
      if (nome === 'mtBoliche') { if (M.bol) M.bol.saiu(); return; }
      if (nome === 'mtVest') { if (s.falantesExtra) { delete s.falantesExtra.lzEu; delete s.falantesExtra.lzCol; } for (const A of M.atores || []) { try { api.descartarPessoa(A); } catch (e) { /* já saiu */ } } M.atores = null; C.esconderJog(false); }
      if (M.R && (nome === 'mtLazer' || nome === 'mtVest')) M.R = null;
    }
    function limpar() { fecharSel(); zapFechar(); M.vest = null; M.R = null; if (M.bol && M.bol.limpar) { try { M.bol.limpar(); } catch (e) { /* nada */ } } try { if (BQ) BQ.limpar(); } catch (e) { /* nada */ } if (M.ten && M.ten.limpar) { try { M.ten.limpar(); } catch (e) { /* nada */ } } }   // (8.0.21) e o basquete; (8.0.42) e o tênis

    // (8.0.19) o boliche (bolicheMetro.js): a sala, a física, a partida contra 2 a 5 e as outras pistas
    try { Fases.carregar('tenisMetro').then((tm) => { if (tm && tm.criar) M.ten = tm.criar({ C, api, LZ: { textoNoPreto, selecionar, zapConvite, zapAbrir, zapRodar, zSys, zapFechar, membrosTxt, trabalhando, apAmigo, voltarMapa, lz, hJogoFormado, NIVEL_AMIGO, jogadorAmigo } }); }, (e) => console.warn('[Complexo] tenisMetro.js não veio:', e)); } catch (e) { console.warn('[Complexo] sem o tênis:', e); }   // (8.0.42) o tênis
    try { Fases.carregar('bolicheMetro').then((bm) => { if (bm && bm.criar) M.bol = bm.criar({ C, api, LZ: { textoNoPreto, carregando: () => T(TX.carregando), selecionar, zapConvite, zapAbrir, zapRodar, zSys, zapFechar, membrosTxt, trabalhando, apAmigo, voltarMapa, lz, hJogoFormado, NIVEL_AMIGO } }); }, (e) => console.warn('[Complexo] bolicheMetro.js não veio:', e)); } catch (e) { console.warn('[Complexo] sem o boliche:', e); }
    return { tem, construir, entrou, saiu, limpar, hub, escolher, rodar, tick: (dt) => { if (M.bol && M.bol.tick) M.bol.tick(dt); }, tickBq, depoisDoJogo, TX, _M: M, _fns: { vestir, corClube, numClube, nomeJog, basquete, jogarBasquete, bq, modoBq, amigos, contatos, trabalhando, cfgPartida, selecionar, zapConvite, zapDepois, apAmigo, nomeAmigo, voltarMapa, zapAbrir, zapFechar, zapRodar, zSys, membrosTxt, pelada, cinema, jogar, motivo, NIVEL_AMIGO, ZAP, VEST } };
  }

  window.FutebolJS.registrarFase({ id: 'lazerMetro', nome: 'Atividades e entretenimento', nucleoMinimo: '8.0.3', iniciar: async () => {}, criar });
})();
