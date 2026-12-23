/* =====================================================================
   FUTEBOL JS · redesSociais.js · (8.0.57, pedido do Herick) A REPERCUSSÃO NAS REDES: POSTS E MANCHETES
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'redesSociais' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o serieb.js: a fila de mensagens (M.filaMsg, tipo 'redes') mostra o feed quando ele está livre, na cidadezinha ou no
     mapa da cidade grande. Quem põe na fila: o jogo (registrarJogo), a entrevista (aplicarImprensa), a falta ao jogo (fecharVaga),
     a falta ao programa de TV (tv.faltou), as campanhas (famaMetro.js) e os eventos de rua (eventosRua.js), pelo SB().redes(ctx).
   - O PEDIDO: "mostrar de vez em quando manchetes em jornais ou mensagens em redes sociais após um jogo/entrevista/decisão/falta do
     jogador nos lugares convidados... Crie 100 reações dessas e faça elas serem modulares, para parecer que tem muito mais. Uma
     variação que podem seguir, mas ter uma estrutura definida. Ex: Nome do jogador + na partida contra o + nome do adversário + foi
     muito + desempenho. Achei f#0@. (Use gírias, acrônimos, reduções... vocabulário de internet)."
   - A ESTRUTURA: 100 bases (POSTS: 86 posts de torcedor e de página; MANCHETES: 14 manchetes de jornal e de portal), cada uma com o
     gatilho (g), o detalhe (s) e o tom (+1, 0, -1). Os espaços: {0} o jogador, {1} o clube, {2} o adversário, {3} o placar ("2 x 1",
     sempre do nosso lado), {4} a nota, {5} os gols (ou as assistências), {6} o extra (o nome do bicho, do programa, da campanha).
     Cada post ainda ganha, sorteados: uma ABERTURA ("mds", "aff"...) e um FECHO ("tlgd", "achei f#d@", "devolve o salário"...) do
     tom dele, uma hashtag (montada com o nome do jogador e do clube ou uma das prontas), o autor (nome + sufixo do @), o avatar em
     pixel e os números (curtidas e compartilhamentos, pela quantidade de seguidores). Uma base vira dezenas de posts diferentes.
     A gíria é de cada idioma (pt: mds, tlgd, pprt, kkkk; en: fr, iykyk, goated, mid; es: posta, flasheé, jaja; it: raga, boh, ahah;
     fr: mdr, jsp, dinguerie), não tradução palavra por palavra.
   - O FEED (feed): 1 a 3 cartões, um de cada vez, no centro da área do jogo (dentro do #raizJogo, o tamanho pelo contêiner). Toque
     passa; sozinho passa em 5,5 s; PULAR (e Esc) fecha tudo. A faixa de cima é fixa (flex: none) com o botão de pular.
   - Sem save próprio: quem guarda o "tom" da semana (para a pergunta da entrevista sobre as redes) é o serieb.js (pro.redes).
   - Desempenho: só DOM e um canvas 10 x 10 por avatar, criados na hora e removidos ao fechar. Nada roda por quadro.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const pick = (l) => l[Math.floor(Math.random() * l.length)];
  const P_ = (g, s, tom, k) => ({ g, s, tom, k });
  const M_ = (g, s, tom, h, l) => ({ g, s, tom, h, l, man: true });

  // ================================================================ AS 86 BASES DE POST
  const POSTS = [
    // ---------------- JOGO · vitória (6)
    P_('jogo', 'vitoria', 1, X('{0} jogou MUITO contra o {2}. {3} e eu tô rindo à toa', '{0} went OFF vs {2}. {3} and I can’t stop smiling', '{0} la rompió contra {2}. {3} y no puedo dejar de sonreír', '{0} ha spaccato contro il {2}. {3} e rido da solo', '{0} a tout cassé contre {2}. {3} et je souris comme un idiot')),
    P_('jogo', 'vitoria', 1, X('{3} no {2}! O {1} tá voando e {0} é o motor disso', '{3} over {2}! {1} are flying and {0} is the engine', '¡{3} a {2}! {1} está volando y {0} es el motor', '{3} al {2}! Il {1} vola e {0} è il motore', '{3} contre {2} ! {1} s’envole et {0} est le moteur')),
    P_('jogo', 'vitoria', 1, X('quem duvidou de {0} tá quietinho hoje né', 'everyone who doubted {0} is real quiet today huh', 'los que dudaron de {0} hoy están calladitos eh', 'chi dubitava di {0} oggi sta zitto eh', 'ceux qui doutaient de {0} sont bien silencieux aujourd’hui hein')),
    P_('jogo', 'vitoria', 1, X('vitória do {1} com {0} resolvendo e eu sem voz. perfeito', '{1} win with {0} taking over, and I’ve got no voice left. perfect', 'gana {1} con {0} resolviendo y yo sin voz. perfecto', 'vince il {1} con {0} che risolve tutto e io senza voce. perfetto', 'victoire de {1} avec {0} qui règle tout et moi sans voix. parfait')),
    P_('jogo', 'vitoria', 1, X('o {2} veio achando que ia passear. tomou {3} e voltou pra casa pensativo', '{2} came in thinking it’d be a stroll. took a {3} and went home thinking about life', '{2} vino pensando que iba a pasear. se comió un {3} y volvió pensativo', 'il {2} pensava di fare una passeggiata. ha preso un {3} ed è tornato a casa pensieroso', '{2} pensait faire une promenade. il a pris un {3} et il est rentré pensif')),
    P_('jogo', 'vitoria', 1, X('o {1} ganhou e a torcida já tá cantando o nome de {0}', '{1} won and the fans are already chanting {0}’s name', 'ganó {1} y la hinchada ya canta el nombre de {0}', 'il {1} ha vinto e la curva canta già il nome di {0}', '{1} a gagné et les supporters chantent déjà le nom de {0}')),
    // ---------------- JOGO · nota alta (5)
    P_('jogo', 'nota', 1, X('nota {4} pra {0}?? achei pouco, pprt', '{0} only got a {4}?? lowballed fr', '¿un {4} para {0}?? poco, posta', '{4} a {0}?? poco, giuro', '{4} pour {0} ?? c’est trop peu, franchement')),
    P_('jogo', 'nota', 1, X('{0} hoje: passe, drible, raça. tlgd o nível', '{0} today: passing, dribbling, heart. you know the level', '{0} hoy: pase, gambeta, garra. ya sabés el nivel', '{0} oggi: passaggi, dribbling, grinta. sai il livello', '{0} aujourd’hui : passes, dribbles, mental. tu connais le niveau')),
    P_('jogo', 'nota', 1, X('alguém avisa a seleção que {0} existe', 'someone tell the national team {0} exists', 'que alguien le avise a la selección que {0} existe', 'qualcuno dica alla nazionale che {0} esiste', 'quelqu’un peut prévenir la sélection que {0} existe')),
    P_('jogo', 'nota', 1, X('assisti o jogo só pra ver {0} e valeu cada minuto', 'watched the game just for {0} and it was worth every minute', 'vi el partido solo por {0} y valió cada minuto', 'ho guardato la partita solo per {0} e ne è valsa ogni minuto', 'j’ai regardé le match juste pour {0} et ça valait chaque minute')),
    P_('jogo', 'nota', 1, X('{0} jogando no modo fácil contra o {2}', '{0} playing on easy mode vs {2}', '{0} jugando en modo fácil contra {2}', '{0} che gioca in modalità facile contro il {2}', '{0} qui joue en mode facile contre {2}')),
    // ---------------- JOGO · gol (5)
    P_('jogo', 'gol', 1, X('GOOOL DE {0}! gritei tanto que o vizinho bateu na parede kkkk', 'GOAAAL {0}! screamed so loud my neighbor banged on the wall lol', '¡GOOOL DE {0}! grité tanto que el vecino golpeó la pared jajaja', 'GOOOL DI {0}! ho urlato così tanto che il vicino ha bussato al muro ahah', 'BUUUT DE {0} ! j’ai crié si fort que le voisin a tapé au mur mdr')),
    P_('jogo', 'gol', 1, X('{0} faz e o {1} respira. obrigado, entidade', '{0} scores and {1} can breathe. thank you, deity', '{0} la mete y {1} respira. gracias, entidad', '{0} segna e il {1} respira. grazie, divinità', '{0} marque et {1} respire. merci, l’entité')),
    P_('jogo', 'gol', 1, X('esse gol de {0} eu vou contar pros meus netos', 'I’m telling my grandkids about that {0} goal', 'este gol de {0} se lo voy a contar a mis nietos', 'questo gol di {0} lo racconterò ai miei nipoti', 'ce but de {0}, je le raconterai à mes petits-enfants')),
    P_('jogo', 'gol', 1, X('o goleiro do {2} até agora procurando a bola', '{2}’s keeper is still looking for the ball', 'el arquero de {2} todavía está buscando la pelota', 'il portiere del {2} sta ancora cercando il pallone', 'le gardien de {2} cherche encore le ballon')),
    P_('jogo', 'gol', 1, X('{0} marcou, eu chorei, o grupo da família explodiu', '{0} scored, I cried, the family group chat exploded', '{0} marcó, lloré y el grupo de la familia explotó', '{0} ha segnato, ho pianto, il gruppo di famiglia è esploso', '{0} a marqué, j’ai pleuré, le groupe de la famille a explosé')),
    // ---------------- JOGO · hat-trick (3)
    P_('jogo', 'hat', 1, X('HAT-TRICK DE {0}!!! {5} gols, tô sem palavras, só grito', '{0} HAT-TRICK!!! {5} goals, no words, just screaming', '¡¡¡HAT-TRICK DE {0}!!! {5} goles, sin palabras, solo grito', 'TRIPLETTA DI {0}!!! {5} gol, senza parole, solo urla', 'TRIPLÉ DE {0} !!! {5} buts, pas de mots, juste des cris')),
    P_('jogo', 'hat', 1, X('{0} leva a bola do jogo pra casa hoje. merecido demais', '{0} takes the match ball home today. so deserved', '{0} se lleva la pelota del partido a casa. re merecido', '{0} oggi porta a casa il pallone. strameritato', '{0} repart avec le ballon du match. tellement mérité')),
    P_('jogo', 'hat', 1, X('{5} gols de {0} no {2}. o {2} vai ter pesadelo hoje', '{5} goals from {0} vs {2}. {2} will have nightmares tonight', '{5} goles de {0} a {2}. {2} va a tener pesadillas esta noche', '{5} gol di {0} al {2}. il {2} stanotte avrà gli incubi', '{5} buts de {0} contre {2}. {2} va faire des cauchemars cette nuit')),
    // ---------------- (8.1.1) JOGO · quatro gols (3) e cinco gols (3)
    P_('jogo', 'poker', 1, X('QUATRO GOLS DE {0}. QUATRO. eu precisei contar duas vezes', 'FOUR GOALS FROM {0}. FOUR. I had to count twice', 'CUATRO GOLES DE {0}. CUATRO. tuve que contar dos veces', 'QUATTRO GOL DI {0}. QUATTRO. ho dovuto contarli due volte', 'QUATRE BUTS DE {0}. QUATRE. j’ai dû compter deux fois')),
    P_('jogo', 'poker', 1, X('o {2} entrou em campo e {0} fez um treino de finalização em cima deles', '{2} took the field and {0} turned it into finishing practice', '{2} salió a la cancha y {0} hizo un entrenamiento de definición encima de ellos', 'il {2} è sceso in campo e {0} ci ha fatto allenamento al tiro', '{2} est entré sur le terrain et {0} en a fait une séance de finition')),
    P_('jogo', 'poker', 1, X('alguém avisa o goleiro do {2} que já pode ir pra casa', 'someone tell {2}’s keeper he can go home now', 'alguien avísele al arquero de {2} que ya se puede ir a su casa', 'qualcuno dica al portiere del {2} che può andare a casa', 'quelqu’un peut dire au gardien de {2} qu’il peut rentrer chez lui')),
    P_('jogo', 'manita', 1, X('CINCO GOLS. MANITA DE {0}. a internet não tá preparada pra isso', 'FIVE GOALS. {0} SCORED FIVE. the internet is not ready for this', 'CINCO GOLES. MANITA DE {0}. internet no está preparada para esto', 'CINQUE GOL. MANITA DI {0}. internet non è pronta per questo', 'CINQ BUTS. MANITA DE {0}. internet n’est pas prêt pour ça')),
    P_('jogo', 'manita', 1, X('{0} contra o {2}: uma mão inteira de gols. guarda esse dia', '{0} vs {2}: a whole hand of goals. save this date', '{0} contra {2}: una mano entera de goles. guarden este día', '{0} contro il {2}: una mano intera di gol. segnatevi questo giorno', '{0} contre {2} : une main entière de buts. retenez cette date')),
    P_('jogo', 'manita', 1, X('meu pai disse que nunca viu isso no estádio. ele tem 70 anos', 'my dad says he never saw this at a stadium. he’s 70', 'mi papá dice que nunca vio esto en una cancha. tiene 70 años', 'mio papà dice che non l’ha mai visto allo stadio. ha 70 anni', 'mon père dit qu’il n’a jamais vu ça au stade. il a 70 ans')),
    // ---------------- JOGO · golaço (3)
    P_('jogo', 'golaco', 1, X('QUE GOLAÇO DE {0} MDS. já vi umas 40 vezes', 'WHAT A GOAL BY {0} OMG. already watched it like 40 times', 'QUÉ GOLAZO DE {0} DIOS. ya lo vi como 40 veces', 'CHE GOLAZO DI {0} MAMMA MIA. l’ho già visto tipo 40 volte', 'QUEL GOLAZO DE {0} OMG. déjà vu genre 40 fois')),
    P_('jogo', 'golaco', 1, X('esse gol de {0} merece prêmio de mais bonito do ano, pprt', '{0}’s goal deserves goal of the year, no cap', 'el gol de {0} merece premio al más lindo del año, posta', 'il gol di {0} merita il premio di gol dell’anno, davvero', 'le but de {0} mérite le prix du plus beau but de l’année, frérot')),
    P_('jogo', 'golaco', 1, X('{0} pintou um quadro naquele gol. arte pura', '{0} painted a masterpiece with that goal. pure art', '{0} pintó un cuadro con ese gol. arte puro', '{0} ha dipinto un quadro con quel gol. arte pura', '{0} a peint un tableau sur ce but. de l’art pur')),
    // ---------------- JOGO · assistência (3)
    P_('jogo', 'assist', 1, X('{0} não marcou mas serviu todo mundo. garçom de luxo', '{0} didn’t score but fed everyone. luxury waiter', '{0} no marcó pero sirvió a todos. mozo de lujo', '{0} non ha segnato ma ha servito tutti. assist da campione', '{0} n’a pas marqué mais a distribué des caviars')),
    P_('jogo', 'assist', 1, X('o passe de {0} foi tão bom que até eu fazia o gol', '{0}’s pass was so good even I would’ve scored', 'el pase de {0} fue tan bueno que hasta yo la metía', 'il passaggio di {0} era così bello che segnavo pure io', 'la passe de {0} était si belle que même moi j’aurais marqué')),
    P_('jogo', 'assist', 1, X('visão de jogo de {0} hoje: absurda', '{0}’s vision today: unreal', 'la visión de juego de {0} hoy: absurda', 'la visione di gioco di {0} oggi: assurda', 'la vision de jeu de {0} aujourd’hui : irréelle')),
    // ---------------- JOGO · derrota (5)
    P_('jogo', 'derrota', -1, X('perder pro {2} assim? {3}? sem condições', 'losing to {2} like that? {3}? unacceptable', '¿perder así con {2}? ¿{3}? impresentable', 'perdere così col {2}? {3}? inaccettabile', 'perdre comme ça contre {2} ? {3} ? inadmissible')),
    P_('jogo', 'derrota', -1, X('{0} sumiu em campo hoje. alguém tem notícias?', '{0} vanished on the pitch today. anyone got news?', '{0} desapareció hoy en la cancha. ¿alguien sabe algo?', '{0} oggi in campo? non si è visto nulla', '{0} a disparu du terrain aujourd’hui. quelqu’un a des nouvelles ?')),
    P_('jogo', 'derrota', -1, X('o {1} perdeu e {0} tava passeando. vergonha', '{1} lost and {0} was out there sightseeing. embarrassing', '{1} perdió y {0} paseaba por la cancha. vergüenza', 'il {1} ha perso e {0} faceva una passeggiata. vergogna', '{1} a perdu et {0} se baladait. la honte')),
    P_('jogo', 'derrota', -1, X('tô de luto. {3} pro {2}. não falem comigo hoje', 'in mourning. {3} vs {2}. don’t talk to me today', 'estoy de luto. {3} con {2}. no me hablen hoy', 'sono in lutto. {3} col {2}. oggi non parlatemi', 'je suis en deuil. {3} contre {2}. me parlez pas aujourd’hui')),
    P_('jogo', 'derrota', -1, X('a culpa não é só de {0}, mas que ajudou, ajudou', 'it’s not all on {0}, but it sure didn’t help', 'la culpa no es solo de {0}, pero ayudar, no ayudó', 'la colpa non è solo di {0}, ma di certo non ha aiutato', 'c’est pas que la faute de {0}, mais ça a pas aidé')),
    // ---------------- JOGO · nota baixa (5)
    P_('jogo', 'notaBaixa', -1, X('nota {4} foi generosa demais pra {0} hoje', 'a {4} was way too generous for {0} today', 'el {4} fue demasiado generoso para {0} hoy', '{4} è stato fin troppo generoso per {0} oggi', '{4}, c’était beaucoup trop généreux pour {0} aujourd’hui')),
    P_('jogo', 'notaBaixa', -1, X('{0} jogou de pantufa hoje? mds', 'was {0} playing in slippers today? smh', '¿{0} jugó en pantuflas hoy? por favor', '{0} oggi giocava in pantofole? mamma mia', '{0} jouait en chaussons aujourd’hui ? sérieux')),
    P_('jogo', 'notaBaixa', -1, X('errou passe, perdeu dividida, reclamou do juiz. o combo de {0} hoje', 'missed passes, lost duels, moaned at the ref. {0}’s combo today', 'erró pases, perdió duelos, se quejó del árbitro. el combo de {0} hoy', 'passaggi sbagliati, contrasti persi, proteste con l’arbitro. la combo di {0} oggi', 'passes ratées, duels perdus, râlerie sur l’arbitre. le combo de {0} aujourd’hui')),
    P_('jogo', 'notaBaixa', -1, X('{0} precisa de umas férias. ou de um treino. ou dos dois', '{0} needs a vacation. or a training session. or both', '{0} necesita vacaciones. o un entrenamiento. o las dos cosas', '{0} ha bisogno di ferie. o di un allenamento. o di entrambi', '{0} a besoin de vacances. ou d’un entraînement. ou des deux')),
    P_('jogo', 'notaBaixa', -1, X('mid. {0} hoje foi mid demais', 'mid. {0} was so mid today', 'flojito. {0} hoy: nivel cero', 'mediocre. {0} oggi proprio mediocre', 'bof. {0} aujourd’hui, c’était bof de chez bof')),
    // ---------------- JOGO · gols perdidos (2)
    P_('jogo', 'semGol', -1, X('{0} perdeu gol que até minha vó fazia', '{0} missed a chance my grandma would’ve buried', '{0} erró un gol que hasta mi abuela metía', '{0} ha sbagliato un gol che segnava pure mia nonna', '{0} a raté un but que même ma grand-mère aurait mis')),
    P_('jogo', 'semGol', -1, X('chuta, {0}! não, pera, chuta PRO GOL', 'shoot, {0}! no wait, shoot AT THE GOAL', '¡patea, {0}! no, esperá, patea AL ARCO', 'tira, {0}! no aspetta, tira IN PORTA', 'tire, {0} ! non attends, tire DANS LE BUT')),
    // ---------------- JOGO · expulsão (3)
    P_('jogo', 'expulso', -1, X('{0} tomou vermelho e o {1} ficou com um a menos. obrigado por nada', '{0} saw red and {1} went down to ten. thanks for nothing', '{0} vio la roja y {1} se quedó con uno menos. gracias por nada', '{0} ha preso il rosso e il {1} è rimasto in dieci. grazie di niente', '{0} a pris un rouge et {1} a fini à dix. merci pour rien')),
    P_('jogo', 'expulso', -1, X('cartão vermelho, {0}? sério? cabeça quente não ganha jogo', 'a red card, {0}? really? hotheads don’t win games', '¿roja, {0}? ¿en serio? con la cabeza caliente no se gana', 'rosso, {0}? davvero? la testa calda non vince le partite', 'un rouge, {0} ? sérieux ? la tête chaude, ça gagne pas de matchs')),
    P_('jogo', 'expulso', -1, X('{0} saindo de campo xingando o juiz. clipe pronto pro meme', '{0} walking off cussing at the ref. meme material', '{0} saliendo de la cancha insultando al árbitro. material de meme', '{0} lascia il campo insultando l’arbitro. materiale da meme', '{0} quitte le terrain en insultant l’arbitre. du pain béni pour les memes')),
    // ---------------- JOGO · empate (2) e banco (2)
    P_('jogo', 'empate', 0, X('{3} com o {2}. nem fede nem cheira', '{3} with {2}. meh', '{3} con {2}. ni fu ni fa', '{3} col {2}. né carne né pesce', '{3} contre {2}. ni chaud ni froid')),
    P_('jogo', 'empate', 0, X('empate com gosto de derrota. ou de vitória? sei lá, não entendi nada', 'a draw that tastes like a loss. or a win? idk anymore', 'empate con sabor a derrota. ¿o a victoria? ya no sé nada', 'pareggio che sa di sconfitta. o di vittoria? boh', 'un nul qui a un goût de défaite. ou de victoire ? jsp')),
    P_('jogo', 'banco', -1, X('por que {0} não jogou hoje? técnico explica aí', 'why didn’t {0} play today? coach, explain', '¿por qué no jugó {0} hoy? que explique el técnico', 'perché oggi {0} non ha giocato? il mister spieghi', 'pourquoi {0} n’a pas joué aujourd’hui ? le coach s’explique')),
    P_('jogo', 'banco', -1, X('{0} no banco e o time sem ideia. coincidência? acho que não', '{0} on the bench and the team out of ideas. coincidence? I think not', '{0} en el banco y el equipo sin ideas. ¿casualidad? no creo', '{0} in panchina e la squadra senza idee. coincidenza? non credo', '{0} sur le banc et l’équipe sans idées. coïncidence ? je crois pas')),
    // ---------------- ENTREVISTA (12)
    P_('entrevista', 'humilde', 1, X('{0} na entrevista: humildade e pé no chão. ídolo', '{0} in the interview: humble, grounded, no fluff. icon', '{0} en la entrevista: humildad y los pies en la tierra. ídolo', '{0} nell’intervista: umiltà e piedi per terra. idolo', '{0} en interview : humilité et les pieds sur terre. une idole')),
    P_('entrevista', 'humilde', 1, X('a resposta de {0} pro repórter... é por isso que eu torço', '{0}’s answer to the reporter... this is why I support this club', 'la respuesta de {0} al periodista... por esto soy hincha', 'la risposta di {0} al giornalista... ecco perché tifo', 'la réponse de {0} au journaliste... c’est pour ça que je supporte')),
    P_('entrevista', 'humilde', 1, X('ninguém: / {0}: "o mérito é do grupo". respeito', 'nobody: / {0}: "credit goes to the team". respect', 'nadie: / {0}: "el mérito es del grupo". respeto', 'nessuno: / {0}: "il merito è del gruppo". rispetto', 'personne : / {0} : "le mérite revient au groupe". respect')),
    P_('entrevista', 'tranquilo', 1, X('{0} falando com calma depois do jogo. maturidade é isso', '{0} so calm after the game. that’s maturity', '{0} hablando con calma después del partido. eso es madurez', '{0} parla con calma dopo la partita. questa è maturità', '{0} parle calmement après le match. c’est ça, la maturité')),
    P_('entrevista', 'tranquilo', 1, X('entrevista de {0} sem polêmica nenhuma. o pessoal do meme ficou triste kkk', '{0}’s interview had zero drama. the meme accounts are crying lol', 'entrevista de {0} sin ninguna polémica. los de los memes lloran jaja', 'intervista di {0} senza nessuna polemica. le pagine di meme piangono ahah', 'interview de {0} sans aucune polémique. les comptes de memes pleurent mdr')),
    P_('entrevista', 'tranquilo', 1, X('papo reto de {0} na zona mista. curti', '{0} keeping it real in the mixed zone. liked that', '{0} habló claro en la zona mixta. me gustó', '{0} ha parlato chiaro in zona mista. mi è piaciuto', '{0} a parlé cash en zone mixte. j’ai bien aimé')),
    P_('entrevista', 'problematico', -1, X('{0} cutucando o repórter? vai dar ruim isso aí', '{0} throwing shade at the reporter? this is gonna go badly', '¿{0} pinchando al periodista? esto va a terminar mal', '{0} che punzecchia il giornalista? finirà male', '{0} qui chambre le journaliste ? ça va mal finir')),
    P_('entrevista', 'problematico', -1, X('a resposta atravessada de {0} já virou print em tudo que é grupo', '{0}’s snappy answer is already screenshotted in every group chat', 'la respuesta cortante de {0} ya es captura en todos los grupos', 'la risposta storta di {0} è già screenshot in tutti i gruppi', 'la réponse sèche de {0} tourne déjà en capture dans tous les groupes')),
    P_('entrevista', 'problematico', -1, X('{0}, fala menos e joga mais, por favor', '{0}, talk less and play more, please', '{0}, hablá menos y jugá más, por favor', '{0}, parla meno e gioca di più, per favore', '{0}, parle moins et joue plus, s’il te plaît')),
    P_('entrevista', 'bocal', -1, X('{0} falou ISSO na entrevista?? kkkkkkk acabou a carreira', '{0} said THAT in the interview?? lmaooo career over', '¿{0} dijo ESO en la entrevista?? jajajaja se terminó la carrera', '{0} ha detto QUESTO nell’intervista?? ahahah carriera finita', '{0} a dit ÇA en interview ?? ptdrrr carrière terminée')),
    P_('entrevista', 'bocal', -1, X('a arrogância de {0} tá maior que o estádio', '{0}’s ego is bigger than the stadium', 'el ego de {0} es más grande que el estadio', 'l’ego di {0} è più grande dello stadio', 'l’ego de {0} est plus grand que le stade')),
    P_('entrevista', 'bocal', -1, X('assessoria de {0}, cadê vocês? socorro', '{0}’s PR team, where are you? help', 'prensa de {0}, ¿dónde están? auxilio', 'ufficio stampa di {0}, dove siete? aiuto', 'les communicants de {0}, vous êtes où ? à l’aide')),
    // ---------------- FALTA (6): ao jogo e ao programa de TV ({6} = o programa)
    P_('falta', 'jogo', -1, X('{0} faltou ao jogo contra o {2}?? alguém explica', '{0} skipped the game vs {2}?? someone explain', '¿{0} faltó al partido contra {2}?? que alguien explique', '{0} ha saltato la partita contro il {2}?? qualcuno spieghi', '{0} a séché le match contre {2} ?? quelqu’un explique')),
    P_('falta', 'jogo', -1, X('o {1} precisando de reforço e nem sinal de {0}. que fase', '{1} needed backup and no sign of {0}. what a time', '{1} necesitaba refuerzos y {0} ni apareció. qué momento', 'il {1} aveva bisogno e di {0} nessuna traccia. che periodo', '{1} avait besoin de renfort et aucune trace de {0}. quelle époque')),
    P_('falta', 'jogo', -1, X('faltar jogo é falta de respeito com a torcida, {0}', 'skipping a game is disrespectful to the fans, {0}', 'faltar a un partido es una falta de respeto a la hinchada, {0}', 'saltare una partita è una mancanza di rispetto verso i tifosi, {0}', 'sécher un match, c’est manquer de respect aux supporters, {0}')),
    P_('falta', 'jogo', -1, X('sem {0} o {1} fez {3}. coincidência?', 'no {0}, and {1} went {3}. coincidence?', 'sin {0}, {1} hizo {3}. ¿casualidad?', 'senza {0} il {1} fa {3}. coincidenza?', 'pas de {0} et {1} fait {3}. coïncidence ?')),
    P_('falta', 'tv', -1, X('a produção do {6} esperando {0} até agora kkkk', 'the {6} crew is still waiting for {0} lol', 'la producción de {6} sigue esperando a {0} jaja', 'la produzione di {6} aspetta ancora {0} ahah', 'la prod de {6} attend encore {0} mdr')),
    P_('falta', 'tv', -1, X('deu bolo no {6}, {0}? feio hein', 'you ghosted {6}, {0}? not a good look', '¿plantaste a {6}, {0}? feo eh', 'hai dato buca a {6}, {0}? brutto eh', 'tu as posé un lapin à {6}, {0} ? pas ouf')),
    // ---------------- DECISÃO (4): as campanhas ({6} = o pedido)
    P_('decisao', '*', 1, X('{0} topou ajudar: {6}. tem caráter', '{0} stepped up: {6}. real character', '{0} se sumó: {6}. tiene códigos', '{0} ha detto sì: {6}. che carattere', '{0} a dit oui : {6}. ça, c’est la classe')),
    P_('decisao', '*', 1, X('mais uma atitude boa de {0}. fora de campo também é craque', 'another good move from {0}. a star off the pitch too', 'otra buena actitud de {0}. crack fuera de la cancha también', 'un altro bel gesto di {0}. fuoriclasse anche fuori dal campo', 'encore un beau geste de {0}. crack en dehors du terrain aussi')),
    P_('decisao', '*', -1, X('{0} disse não pra {6}. decepção', '{0} said no to {6}. disappointing', '{0} le dijo que no a {6}. decepción', '{0} ha detto no a {6}. delusione', '{0} a dit non à {6}. déception')),
    P_('decisao', '*', -1, X('a fama subiu pra cabeça de {0}? tá parecendo', 'is the fame getting to {0}’s head? looks like it', '¿la fama se le subió a la cabeza a {0}? parece', 'la fama ha dato alla testa a {0}? sembra di sì', 'la célébrité monte à la tête de {0} ? on dirait')),
    // ---------------- A VIDA PESSOAL (8.1.8, relacoes.js): {6} = com quem saiu (no fim, o ex)
    P_('ev', 'rel_bar', -1, X('gente a foto de {0} com {6} no bar... e em casa, tá sabendo?', 'guys the photo of {0} with {6} at the bar... and at home, do they know?', 'gente la foto de {0} con {6} en el bar... ¿y en casa saben?', 'raga la foto di {0} con {6} al bar... e a casa lo sanno?', 'les gens la photo de {0} avec {6} au bar... et à la maison, on sait ?')),
    P_('ev', 'rel_bar', -1, X('{0} marcando fora de casa de novo kkkk', '{0} scoring away from home again lol', '{0} metiendo goles de visitante otra vez jaja', '{0} segna di nuovo in trasferta ahah', '{0} marque encore à l’extérieur mdr')),
    P_('ev', 'rel_bar', -1, X('não é da minha conta mas eu li a matéria inteira sobre {0}', 'none of my business but I read the whole article about {0}', 'no es asunto mío pero leí toda la nota sobre {0}', 'non sono affari miei ma ho letto tutto l’articolo su {0}', 'ça me regarde pas mais j’ai lu tout l’article sur {0}')),
    P_('ev', 'rel_cid', -1, X('vida dupla de {0} com {6}? isso é roteiro de série', '{0}’s double life with {6}? this is a TV script', '¿doble vida de {0} con {6}? esto es guion de serie', 'doppia vita di {0} con {6}? sembra una serie tv', 'double vie de {0} avec {6} ? on dirait une série')),
    P_('ev', 'rel_cid', -1, X('{0} dribla melhor em casa do que em campo, pelo visto', '{0} dribbles better at home than on the pitch, apparently', '{0} gambetea mejor en casa que en la cancha, parece', '{0} dribbla meglio a casa che in campo, a quanto pare', '{0} dribble mieux à la maison que sur le terrain, on dirait')),
    P_('ev', 'rel_cid', -1, X('eu só queria saber de futebol e agora eu sei o nome de {6}', 'I just wanted football news and now I know {6}’s name', 'yo solo quería fútbol y ahora sé el nombre de {6}', 'volevo solo notizie di calcio e ora so il nome di {6}', 'je voulais juste du foot et maintenant je connais le nom de {6}')),
    P_('ev', 'rel_ac', -1, X('bebeu, dirigiu e bateu com {6} no carro. isso não é fofoca, é crime, {0}', 'drank, drove and crashed with {6} in the car. that’s not gossip, that’s a crime, {0}', 'bebió, manejó y chocó con {6} en el auto. eso no es chisme, es delito, {0}', 'ha bevuto, guidato e sbattuto con {6} in macchina. non è gossip, è un reato, {0}', 'bu, conduit et accidenté avec {6} à bord. c’est pas un potin, c’est un délit, {0}')),
    P_('ev', 'rel_ac', -1, X('força pra {6}. {0} vai ter que responder por isso', 'get well soon {6}. {0} has to answer for this', 'fuerza {6}. {0} va a tener que responder por esto', 'forza {6}. {0} dovrà risponderne', 'courage à {6}. {0} devra en répondre')),
    P_('ev', 'rel_solto', 1, X('{0} e {6}? eu apoio esse casal', '{0} and {6}? I ship it', '¿{0} y {6}? apoyo esa pareja', '{0} e {6}? io li sostengo', '{0} et {6} ? je valide ce couple')),
    P_('ev', 'rel_solto', 1, X('{0} é solteiro, gente, deixa viver|{0} é solteira, gente, deixa viver', '{0} is single, people, let them live', '{0} es soltero, gente, dejen vivir|{0} es soltera, gente, dejen vivir', '{0} è single, lasciatelo vivere|{0} è single, lasciatela vivere', '{0} est célibataire, laissez vivre')),
    P_('ev', 'rel_fim', -1, X('{6} foi embora e fez muito bem', '{6} left and good for them', '{6} se fue e hizo muy bien', '{6} ha fatto le valigie, giusto così', '{6} a fait ses valises et a bien fait')),
    P_('ev', 'rel_fim', -1, X('fim de {0} e {6}. eu não acredito mais no amor', '{0} and {6} are over. I don’t believe in love anymore', 'terminaron {0} y {6}. ya no creo en el amor', 'finita tra {0} e {6}. non credo più all’amore', '{0} et {6}, c’est fini. je ne crois plus à l’amour')),
    P_('ev', 'rel_fim', -1, X('agora {0} só tem o futebol pra cuidar. cuida direito', 'now {0} only has football to take care of. take good care of it', 'ahora {0} solo tiene el fútbol para cuidar. que lo cuide', 'ora {0} ha solo il calcio da curare. lo curi bene', 'maintenant {0} n’a plus que le foot à soigner. qu’il en prenne soin|maintenant {0} n’a plus que le foot à soigner. qu’elle en prenne soin')),
    // ---------------- EVENTOS DE RUA (20): um bom e um ruim de cada ({6} = o nome do bicho ou do fã)
    P_('ev', 'adocao', 1, X('{0} adotou um bichinho de rua e deu o nome de {6}. chorei', '{0} adopted a street pet and named it {6}. I’m crying', '{0} adoptó un animalito de la calle y le puso {6}. lloré', '{0} ha adottato un randagio e l’ha chiamato {6}. piango', '{0} a adopté un animal des rues et l’a appelé {6}. je pleure')),
    P_('ev', 'adocao', -1, X('viram {0} passando reto por um bichinho abandonado. podia ter ajudado né', 'people saw {0} walk right past an abandoned pet. could’ve helped tbh', 'vieron a {0} pasar de largo de un animalito abandonado. podía haber ayudado', 'hanno visto {0} tirare dritto davanti a un randagio. poteva aiutare', 'on a vu {0} passer à côté d’un animal abandonné. aurait pu aider franchement')),
    P_('ev', 'esmola', 1, X('{0} parou na rua pra ajudar quem precisava. sem câmera, sem marketing', '{0} stopped on the street to help someone in need. no cameras, no PR', '{0} frenó en la calle para ayudar a alguien que lo necesitaba. sin cámaras, sin marketing', '{0} che si ferma per strada ad aiutare chi ha bisogno. niente telecamere, niente marketing', '{0} qui s’arrête dans la rue pour aider quelqu’un dans le besoin. sans caméra, sans com')),
    P_('ev', 'esmola', -1, X('ganha milhões e não deu nem um trocado. {0}, né', 'makes millions and couldn’t spare a dime. classic {0}', 'gana millones y no dio ni una moneda. típico de {0}', 'guadagna milioni e non ha dato neanche una moneta. tipico di {0}', 'gagne des millions et a pas lâché une pièce. typique de {0}')),
    P_('ev', 'carona', 1, X('{0} deu carona pra um desconhecido com o carro quebrado. tem como não gostar?', '{0} gave a stranger with a broken-down car a ride. how can you not love that?', '{0} llevó a un desconocido con el auto roto. ¿cómo no bancar eso?', '{0} ha dato un passaggio a uno sconosciuto con l’auto in panne. come fai a non apprezzare?', '{0} a pris en stop un inconnu en panne. comment ne pas kiffer ?')),
    P_('ev', 'carona', -1, X('carro quebrado na pista e {0} passou buzinando. classe zero', 'car broken down on the road and {0} drove by honking. zero class', 'auto roto en la ruta y {0} pasó tocando bocina. cero clase', 'auto in panne sulla strada e {0} tira dritto suonando il clacson. classe zero', 'voiture en panne sur la route et {0} passe en klaxonnant. zéro classe')),
    P_('ev', 'hospital', 1, X('{0} visitou {6} no hospital. o sorriso no vídeo... não tô bem', '{0} visited {6} in the hospital. that smile in the video... I’m not okay', '{0} visitó a {6} en el hospital. esa sonrisa en el video... no estoy bien', '{0} ha visitato {6} in ospedale. quel sorriso nel video... non sto bene', '{0} a rendu visite à {6} à l’hôpital. ce sourire dans la vidéo... ça va pas')),
    P_('ev', 'hospital', -1, X('{6} pediu pra conhecer {0} e não teve resposta. triste demais', '{6} asked to meet {0} and got no answer. so sad', '{6} pidió conocer a {0} y no tuvo respuesta. tristísimo', '{6} ha chiesto di conoscere {0} e nessuna risposta. tristissimo', '{6} a demandé à rencontrer {0} et aucune réponse. trop triste')),
    P_('ev', 'criancas', 1, X('{0} parou pra bater bola com a molecada na rua. o futebol é isso', '{0} stopped to kick a ball with the kids on the street. this is football', '{0} frenó a patear con los pibes en la calle. eso es el fútbol', '{0} che si ferma a palleggiare coi ragazzini in strada. il calcio è questo', '{0} qui s’arrête jouer avec les gamins dans la rue. le foot, c’est ça')),
    P_('ev', 'criancas', -1, X('a molecada chamou {0} pra jogar e levou um vácuo. feio', 'the kids asked {0} to play and got left on read. ugly', 'los pibes invitaron a {0} a jugar y los ignoró. feo', 'i ragazzini hanno chiamato {0} a giocare e sono stati ignorati. brutto', 'les gamins ont invité {0} à jouer et se sont pris un vent. pas cool')),
    P_('ev', 'rival', 1, X('torcedor do {2} provocou {0} e ganhou um autógrafo de presente. classe', 'a {2} fan trash-talked {0} and got an autograph instead. class', 'un hincha de {2} provocó a {0} y se llevó un autógrafo de regalo. clase', 'un tifoso del {2} ha provocato {0} e ha ricevuto un autografo in regalo. classe', 'un supporter de {2} a chambré {0} et a reçu un autographe en cadeau. la classe')),
    P_('ev', 'rival', -1, X('{0} bateu boca com torcedor do {2} na rua. vídeo já tá rodando', '{0} got into it with a {2} fan on the street. the video’s already going around', '{0} discutió con un hincha de {2} en la calle. el video ya circula', '{0} ha litigato con un tifoso del {2} per strada. il video gira già', 'embrouille entre {0} et un supporter de {2} dans la rue. la vidéo tourne déjà')),
    P_('ev', 'idosa', 1, X('{0} carregando as sacolas de uma senhora pela rua. aposto que a vó ensinou', '{0} carrying an old lady’s grocery bags down the street. grandma raised them right', '{0} cargando las bolsas de una señora por la calle. la abuela le enseñó bien, seguro', '{0} che porta le borse della spesa a una signora. educazione da nonna, sicuro', '{0} qui porte les courses d’une mamie dans la rue. éducation de grand-mère, c’est sûr')),
    P_('ev', 'idosa', -1, X('a senhora pediu ajuda e {0} fingiu que tava no celular. vi tudo', 'the old lady asked for help and {0} pretended to be on the phone. saw it all', 'la señora pidió ayuda y {0} fingió estar con el celular. lo vi todo', 'la signora ha chiesto aiuto e {0} ha fatto finta di stare al telefono. ho visto tutto', 'la dame a demandé de l’aide et {0} a fait semblant d’être au téléphone. j’ai tout vu')),
    P_('ev', 'musico', 1, X('{0} cantando junto com músico de rua. afinação zero, carisma mil', '{0} singing along with a street musician. pitch: zero. charisma: a thousand', '{0} cantando con un músico callejero. afinación cero, carisma mil', '{0} che canta con un musicista di strada. intonazione zero, carisma mille', '{0} qui chante avec un musicien de rue. justesse zéro, charisme mille')),
    P_('ev', 'musico', -1, X('músico de rua tocando o hino do {1} e {0} nem olhou. mó vacilo', 'a street musician played {1}’s anthem and {0} didn’t even look. big L', 'un músico callejero tocaba el himno de {1} y {0} ni miró. qué papelón', 'un musicista di strada suonava l’inno del {1} e {0} non ha nemmeno guardato. che figuraccia', 'un musicien de rue jouait l’hymne de {1} et {0} a même pas regardé. la boulette')),
    P_('ev', 'youtuber', 1, X('o youtuber tentou pegadinha com {0} e saiu o vídeo mais engraçado da semana kkkk', 'a youtuber tried pranking {0} and it became the funniest video of the week lol', 'un youtuber le quiso hacer una broma a {0} y salió el video más gracioso de la semana jaja', 'uno youtuber ha fatto uno scherzo a {0} ed è uscito il video più divertente della settimana ahah', 'un youtubeur a piégé {0} et c’est devenu la vidéo la plus drôle de la semaine mdr')),
    P_('ev', 'youtuber', -1, X('{0} tomou o celular da mão do youtuber. o corte viralizou e não foi pelo motivo bom', '{0} snatched the youtuber’s phone. the clip went viral and not in a good way', '{0} le sacó el celular de la mano al youtuber. el clip se viralizó y no por algo bueno', '{0} ha strappato il telefono allo youtuber. la clip è virale e non per un buon motivo', '{0} a arraché le téléphone du youtubeur. l’extrait a fait le buzz, et pas en bien')),
    P_('ev', 'motoboy', 1, X('motoboy caiu na avenida e quem parou pra socorrer? {0}. respeito máximo', 'a delivery rider went down on the avenue and who stopped to help? {0}. max respect', 'se cayó un repartidor en la avenida y ¿quién paró a ayudar? {0}. respeto máximo', 'un rider è caduto sul viale e chi si è fermato ad aiutare? {0}. massimo rispetto', 'un livreur est tombé sur l’avenue et qui s’est arrêté pour aider ? {0}. respect max')),
    P_('ev', 'motoboy', -1, X('o motoboy no chão e {0} passou direto. qual era a pressa?', 'the rider was on the ground and {0} kept going. in a rush for what?', 'el repartidor en el piso y {0} siguió de largo. ¿qué tanto apuro?', 'il rider a terra e {0} ha tirato dritto. tutta questa fretta per cosa?', 'le livreur par terre et {0} a continué sa route. c’était quoi l’urgence ?')),
    // ---------------- (8.1.2) OS ACONTECIMENTOS DA SÉRIE B (vidaB.js)
    P_('ev', 'b_radio', 1, X('{0} cantou o jingle da Rádio da Cidade e eu não consigo mais tirar da cabeça', '{0} sang the Town Radio jingle and now it’s stuck in my head', '{0} cantó el jingle de la Radio del Pueblo y ya no me lo saco de la cabeza', '{0} ha cantato il jingle della Radio del Paese e ora non mi esce più dalla testa', '{0} a chanté le jingle de la Radio de la Ville et je l’ai dans la tête')),
    P_('ev', 'b_rifa', 1, X('comprei 12 números da rifa da igrejinha por causa da camisa de {0}. minha mãe quer a chaleira', 'bought 12 raffle tickets at the little church because of {0}’s shirt. my mom wants the kettle', 'compré 12 números de la rifa de la iglesita por la camiseta de {0}. mi mamá quiere la tetera', 'ho comprato 12 biglietti della lotteria della chiesetta per la maglia di {0}. mia madre vuole il bollitore', 'j’ai pris 12 numéros à la tombola de la petite église pour le maillot de {0}. ma mère veut la bouilloire')),
    P_('ev', 'b_menino', 1, X('meu filho não tira a camisa pintada de guache desde que encontrou {0}. já tem três dias', 'my son hasn’t taken off his painted shirt since he met {0}. it’s been three days', 'mi hijo no se saca la camiseta pintada desde que se cruzó con {0}. ya van tres días', 'mio figlio non si toglie la maglia dipinta da quando ha incontrato {0}. sono tre giorni', 'mon fils n’enlève plus son maillot peint depuis sa rencontre avec {0}. ça fait trois jours')),
    P_('ev', 'b_pelada', 1, X('{0} jogando pelada no campinho de terra em dia de folga. o clube sabe disso? kkkk', '{0} playing a kickabout on the dirt pitch on a day off. does the club know? lol', '{0} jugando en la canchita de tierra en su día libre. ¿el club lo sabe? jaja', '{0} che gioca al campetto nel giorno libero. il club lo sa? ahah', '{0} qui joue sur le petit terrain en terre un jour de repos. le club est au courant ? mdr')),
    P_('ev', 'b_salario', 1, X('{0} foi cobrar o salário atrasado dos meninos da base. isso sim é camisa pesada', '{0} went to demand the youth players’ late pay. that’s what leadership looks like', '{0} fue a reclamar los sueldos atrasados de los juveniles. eso sí es liderazgo', '{0} è andato a chiedere gli stipendi arretrati dei ragazzi. questo è essere leader|{0} è andata a chiedere gli stipendi arretrati dei ragazzi. questo è essere leader', '{0} est allé réclamer les salaires en retard des jeunes. ça, c’est du leadership|{0} est allée réclamer les salaires en retard des jeunes. ça, c’est du leadership')),
    P_('ev', 'b_som', 1, X('passou o carro de som vendendo ovo e jogo do {1} na voz de {0}. comprei os dois', 'the sound car went by selling eggs and {1} tickets in {0}’s voice. I bought both', 'pasó el auto con altavoz vendiendo huevos y partido de {1} con la voz de {0}. compré los dos', 'è passata la macchina con l’altoparlante: uova e partita del {1} con la voce di {0}. ho comprato entrambi', 'la voiture à haut-parleur vendait des œufs et le match de {1} avec la voix de {0}. j’ai pris les deux')),
    P_('ev', 'b_escola', 1, X('{0} foi na escola falar de tabuada. minha filha fez a lição sem eu mandar. milagre', '{0} went to the school to talk about times tables. my daughter did her homework unprompted. a miracle', '{0} fue a la escuela a hablar de las tablas. mi hija hizo la tarea sin que se lo pidiera. un milagro', '{0} è andato a scuola a parlare di tabelline. mia figlia ha fatto i compiti da sola. miracolo|{0} è andata a scuola a parlare di tabelline. mia figlia ha fatto i compiti da sola. miracolo', '{0} est passé à l’école parler des tables. ma fille a fait ses devoirs sans qu’on lui demande. un miracle|{0} est passée à l’école parler des tables. ma fille a fait ses devoirs sans qu’on lui demande. un miracle')),
    P_('ev', 'b_colchao', 1, X('peguei o ônibus atrás da foto de {0} com um travesseiro. comecei o dia rindo', 'my bus had {0}’s photo with a pillow on the back. started the day laughing', 'me tocó el autobús con la foto de {0} y una almohada. empecé el día riendo', 'il mio autobus aveva dietro la foto di {0} con un cuscino. ho iniziato la giornata ridendo', 'mon bus avait la photo de {0} avec un oreiller à l’arrière. j’ai commencé la journée en riant')),
    P_('ev', 'b_cobranca', 1, X('o torcedor foi cobrar {0} na rua e saiu com ingresso na mão. é assim que se faz', 'a fan went to confront {0} on the street and left with a ticket. that’s how it’s done', 'un hincha fue a reclamarle a {0} en la calle y se fue con una entrada. así se hace', 'un tifoso ha contestato {0} per strada ed è tornato a casa con un biglietto. così si fa', 'un supporter est allé râler sur {0} dans la rue et est reparti avec un billet. c’est comme ça qu’on fait')),
    P_('ev', 'b_cobranca', -1, X('{0} mandou o torcedor calçar a chuteira. cinco horas de ônibus pra ouvir isso', '{0} told a fan to put the boots on himself. five hours on a bus to hear that', '{0} mandó al hincha a ponerse los botines. cinco horas de autobús para oír eso', '{0} ha detto al tifoso di mettersi gli scarpini. cinque ore di autobus per sentire questo', '{0} a dit au supporter de mettre les crampons. cinq heures de bus pour entendre ça')),
    P_('ev', 'b_pao', 1, X('{0} dividiu o pão doce com a rua inteira depois da vitória. até eu que torço contra comi', '{0} shared the sweet bread with the whole street after the win. even I, a rival fan, had some', '{0} compartió el pan dulce con toda la calle tras la victoria. hasta yo, que soy del rival, comí', '{0} ha diviso il pane dolce con tutta la strada dopo la vittoria. l’ho mangiato anch’io, che tifo contro', '{0} a partagé la brioche avec toute la rue après la victoire. même moi, supporter adverse, j’en ai mangé')),
  ];
  // ================================================================ AS 14 MANCHETES (h: o título · l: a linha fina)
  const MANCHETES = [
    M_('jogo', 'vitoria', 1, X('{0} brilha e {1} vence o {2}', '{0} shines as {1} beat {2}', '{0} brilla y {1} vence a {2}', '{0} brilla e il {1} batte il {2}', '{0} brille et {1} bat {2}'),
      X('Placar de {3} com atuação de nota {4}.', '{3} final score, with a {4}-rated display.', 'Marcador de {3} con una actuación de {4}.', 'Risultato di {3} con una prestazione da {4}.', 'Score de {3} avec une prestation notée {4}.')),
    M_('jogo', 'hat', 1, X('Noite de {0}: {5} gols contra o {2}', '{0}’s night: {5} goals against {2}', 'Noche de {0}: {5} goles contra {2}', 'Serata di {0}: {5} gol contro il {2}', 'Soirée de {0} : {5} buts contre {2}'),
      X('O {1} fez {3} e a bola do jogo tem dono.', '{1} won {3} and the match ball has an owner.', '{1} hizo {3} y la pelota del partido tiene dueño.', 'Il {1} fa {3} e il pallone della partita ha un padrone.', '{1} s’impose {3} et le ballon du match a un propriétaire.')),
    M_('jogo', 'poker', 1, X('{0} faz quatro e atropela o {2}', '{0} scores four and flattens {2}', '{0} hace cuatro y arrolla a {2}', '{0} ne fa quattro e travolge il {2}', '{0} en met quatre et écrase {2}'),   // (8.1.1)
      X('Placar de {3}: o atacante fez o que quis e saiu aplaudido de pé.', 'Final score {3}: the striker did as he pleased and left to a standing ovation.', 'Marcador de {3}: hizo lo que quiso y salió ovacionado.', 'Risultato di {3}: ha fatto quello che voleva ed è uscito tra gli applausi.', 'Score de {3} : il a fait ce qu’il voulait et est sorti sous les applaudissements.')),
    M_('jogo', 'manita', 1, X('Noite histórica: {0} marca cinco contra o {2}', 'Historic night: {0} scores five against {2}', 'Noche histórica: {0} marca cinco contra {2}', 'Serata storica: {0} ne segna cinque al {2}', 'Soirée historique : {0} marque cinq buts contre {2}'),   // (8.1.1)
      X('Cinco gols num jogo só, placar de {3}. Feito raríssimo no futebol profissional.', 'Five goals in a single game, {3} final score. A very rare feat in pro football.', 'Cinco goles en un solo partido, {3}. Una hazaña rarísima en el fútbol profesional.', 'Cinque gol in una sola partita, {3}. Un’impresa rarissima nel calcio professionistico.', 'Cinq buts en un seul match, {3}. Un exploit très rare chez les pros.')),
    M_('jogo', 'gol', 1, X('Gol de {0} decide para o {1}', '{0} goal settles it for {1}', 'Gol de {0} define para {1}', 'Gol di {0} decide per il {1}', 'Un but de {0} fait la différence pour {1}'),
      X('{3} contra o {2}, com a torcida em festa.', '{3} against {2}, with the fans partying.', '{3} contra {2}, con la hinchada de fiesta.', '{3} contro il {2}, con i tifosi in festa.', '{3} contre {2}, les supporters en fête.')),
    M_('jogo', 'nota', 1, X('Atuação de {0} é a melhor em campo contra o {2}', '{0}’s display the best on the pitch against {2}', 'La actuación de {0}, la mejor en cancha ante {2}', 'Quella di {0} la prestazione migliore contro il {2}', 'La prestation de {0}, la meilleure du match contre {2}'),
      X('Nota {4} e elogios até do técnico adversário.', 'A {4} rating and praise even from the opposing coach.', 'Nota {4} y elogios hasta del técnico rival.', 'Voto {4} e complimenti perfino dall’allenatore avversario.', 'Note de {4} et des éloges même du coach adverse.')),
    M_('jogo', 'derrota', -1, X('{1} tropeça diante do {2}', '{1} stumble against {2}', '{1} tropieza ante {2}', 'Il {1} inciampa contro il {2}', '{1} trébuche face à {2}'),
      X('Derrota por {3} e atuação apagada de {0}.', 'A {3} loss and a quiet day for {0}.', 'Derrota por {3} y una actuación gris de {0}.', 'Sconfitta per {3} e prestazione opaca di {0}.', 'Défaite {3} et un match terne de {0}.')),
    M_('jogo', 'expulso', -1, X('Vermelho para {0} complica o {1}', 'Red card for {0} hurts {1}', 'La roja a {0} complica a {1}', 'Il rosso a {0} complica il {1}', 'Le rouge de {0} complique la tâche de {1}'),
      X('Com um a menos, o time saiu de campo com {3}.', 'Down to ten, the team finished at {3}.', 'Con uno menos, el equipo terminó {3}.', 'In dieci, la squadra ha chiuso sul {3}.', 'À dix, l’équipe a terminé sur un {3}.')),
    M_('jogo', 'notaBaixa', -1, X('Torcida cobra {0} após noite ruim', 'Fans turn on {0} after a bad night', 'La hinchada le exige a {0} tras una mala noche', 'I tifosi contestano {0} dopo una brutta serata', 'Les supporters s’en prennent à {0} après une mauvaise soirée'),
      X('Nota {4} no jogo contra o {2}.', 'A {4} rating in the game against {2}.', 'Nota {4} en el partido contra {2}.', 'Voto {4} nella partita contro il {2}.', 'Note de {4} lors du match contre {2}.')),
    M_('entrevista', 'problematico', -1, X('Declaração de {0} gera polêmica', '{0}’s comments spark controversy', 'Declaraciones de {0} generan polémica', 'Le parole di {0} scatenano polemiche', 'Les propos de {0} font polémique'),
      X('A fala na entrevista repercute entre torcedores e rivais.', 'The interview remarks are echoing among fans and rivals.', 'La frase de la entrevista resuena entre hinchas y rivales.', 'La frase dell’intervista rimbalza tra tifosi e rivali.', 'La phrase de l’interview fait réagir supporters et rivaux.')),
    M_('entrevista', 'bocal', -1, X('Fala de {0} irrita torcida do {2}', '{0}’s words anger {2} fans', 'Los dichos de {0} enojan a la hinchada de {2}', 'Le parole di {0} irritano i tifosi del {2}', 'Les mots de {0} irritent les supporters de {2}'),
      X('Clube evita comentar; redes sociais fervem.', 'The club declined to comment; social media is on fire.', 'El club evita comentar; las redes arden.', 'Il club non commenta; i social ribollono.', 'Le club refuse de commenter ; les réseaux s’enflamment.')),
    M_('entrevista', 'humilde', 1, X('{0} divide os méritos com o grupo', '{0} shares the credit with the squad', '{0} reparte el mérito con el grupo', '{0} divide i meriti con il gruppo', '{0} partage les mérites avec le groupe'),
      X('Postura na entrevista agrada a torcida do {1}.', 'The interview attitude wins over {1}’s fans.', 'La postura en la entrevista conquista a la hinchada de {1}.', 'L’atteggiamento nell’intervista piace ai tifosi del {1}.', 'L’attitude en interview plaît aux supporters de {1}.')),
    M_('falta', 'jogo', -1, X('Ausência de {0} vira mistério no {1}', '{0}’s absence becomes a mystery at {1}', 'La ausencia de {0} se vuelve un misterio en {1}', 'L’assenza di {0} diventa un mistero al {1}', 'L’absence de {0} devient un mystère à {1}'),
      X('Sem aviso, o time enfrentou o {2} e fez {3}.', 'With no warning, the team faced {2} and went {3}.', 'Sin aviso, el equipo enfrentó a {2} e hizo {3}.', 'Senza preavviso, la squadra ha affrontato il {2} facendo {3}.', 'Sans prévenir, l’équipe a affronté {2} et fait {3}.')),
    M_('falta', 'tv', -1, X('{0} falta a programa e produção reclama', '{0} skips a TV show and the producers complain', '{0} falta a un programa y la producción se queja', '{0} salta un programma e la produzione protesta', '{0} rate une émission et la production râle'),
      X('O {6} preparou o cenário e esperou em vão.', '{6} had the set ready and waited in vain.', '{6} preparó el estudio y esperó en vano.', '{6} aveva preparato lo studio e ha aspettato invano.', '{6} avait préparé le plateau et a attendu en vain.')),
    M_('ev', 'rel_bar', -1, X('{0} é flagrado com {6} na saída de um bar', '{0} caught with {6} leaving a bar', '{0} es captado con {6} a la salida de un bar', '{0} sorpreso con {6} all’uscita di un bar', '{0} surpris avec {6} à la sortie d’un bar'),
      X('As imagens circularam a noite toda entre torcedores do {1}.', 'The pictures went around {1} fans all night.', 'Las imágenes circularon toda la noche entre hinchas de {1}.', 'Le immagini hanno girato tutta la notte tra i tifosi del {1}.', 'Les images ont circulé toute la nuit chez les supporters de {1}.')),
    M_('ev', 'rel_cid', -1, X('Romance escondido de {0} com {6} vem à tona', '{0}’s hidden romance with {6} comes to light', 'Sale a la luz el romance oculto de {0} con {6}', 'Viene a galla la storia nascosta di {0} con {6}', 'La romance cachée de {0} avec {6} éclate au grand jour'),
      X('Gente próxima diz que o caso não é de hoje.', 'People close to them say it’s been going on for a while.', 'Gente cercana dice que no es de ahora.', 'Persone vicine dicono che non è cosa di oggi.', 'Des proches disent que ça ne date pas d’hier.')),
    M_('ev', 'rel_ac', -1, X('{0} bate o carro depois de beber; {6} vai para o hospital', '{0} crashes after drinking; {6} taken to hospital', '{0} choca después de beber; {6} termina en el hospital', '{0} fa un incidente dopo aver bevuto; {6} in ospedale', '{0} a un accident après avoir bu ; {6} à l’hôpital'),
      X('O {1} afirma que vai apurar o caso internamente.', '{1} says it will investigate internally.', '{1} afirma que investigará el caso internamente.', 'Il {1} annuncia un’indagine interna.', '{1} annonce une enquête interne.')),
    M_('ev', 'rel_fim', -1, X('{0} e {6} se separam', '{0} and {6} split up', '{0} y {6} se separan', '{0} e {6} si separano', '{0} et {6} se séparent'),
      X('Nenhum dos dois quis falar com a reportagem.', 'Neither wanted to talk to our reporters.', 'Ninguno de los dos quiso hablar con la prensa.', 'Nessuno dei due ha voluto parlare con la redazione.', 'Aucun des deux n’a voulu parler à la rédaction.')),
    M_('ev', '*', 1, X('Gesto de {0} fora de campo emociona', '{0}’s gesture off the pitch moves fans', 'El gesto de {0} fuera de la cancha emociona', 'Il gesto di {0} fuori dal campo commuove', 'Le geste de {0} en dehors du terrain émeut'),
      X('Vídeo gravado por quem passava já soma milhares de visualizações.', 'A bystander’s video already has thousands of views.', 'El video de un transeúnte ya suma miles de reproducciones.', 'Il video di un passante ha già migliaia di visualizzazioni.', 'La vidéo d’un passant cumule déjà des milliers de vues.')),
    M_('ev', '*', -1, X('Atitude de {0} na rua divide opiniões', '{0}’s behavior on the street divides opinion', 'La actitud de {0} en la calle divide opiniones', 'L’atteggiamento di {0} per strada divide', 'L’attitude de {0} dans la rue divise'),
      X('Torcedores pedem mais empatia a quem veste a camisa do {1}.', 'Fans ask for more empathy from whoever wears {1}’s shirt.', 'Los hinchas piden más empatía a quien viste la camiseta de {1}.', 'I tifosi chiedono più empatia a chi veste la maglia del {1}.', 'Les supporters demandent plus d’empathie à qui porte le maillot de {1}.')),
  ];
  // ================================================================ AS PEÇAS QUE SE COMBINAM (abertura, fecho, hashtag)
  const ABRE = {
    1: [X('MANO', 'BRO', 'HERMANO', 'RAGA', 'FRÈRE'), X('gente do céu', 'y’all', 'gente', 'ragazzi', 'les gars'), X('não tô bem', 'i’m not ok', 'no estoy bien', 'non sto bene', 'ça va pas'),
      X('alguém me segura', 'someone hold me', 'que alguien me sostenga', 'tenetemi', 'retenez-moi'), X('mds', 'omg', 'dios mío', 'madonna', 'oh là là'), X('socorro', 'help', 'auxilio', 'aiuto', 'au secours')],
    '-1': [X('aff', 'ugh', 'uf', 'uffa', 'pff'), X('sério isso?', 'seriously?', '¿en serio?', 'sul serio?', 'sérieux ?'), X('de novo não', 'not again', 'otra vez no', 'di nuovo no', 'pas encore'),
      X('que fase, viu', 'what a time to be alive', 'qué momento, eh', 'che periodo, eh', 'quelle époque, hein'), X('pqp', 'wtf', 'qué bronca', 'porca miseria', 'la galère'), X('tô passado', 'i’m stunned', 'estoy en shock', 'sono sconvolto', 'je suis choqué')],
  };
  const FECHA = {
    1: [X('kkkkkkk', 'lmaooo', 'jajajaja', 'ahahahah', 'mdrrr'), X('tlgd', 'iykyk', 'ya sabés', 'lo sai', 'tu connais'), X('brabo demais', 'goated', 'un crack', 'fenomenale', 'masterclass'),
      X('respeita', 'respect', 'respeten', 'rispetto', 'respect total'), X('o hype é real', 'the hype is real', 'el hype es real', 'l’hype è reale', 'la hype est réelle'), X('achei f#d@', 'fkn insane', 'flasheé mal', 'pazzesco', 'dinguerie')],
    '-1': [X('vergonha', 'embarrassing', 'vergüenza', 'che vergogna', 'la honte totale'), X('devolve o salário', 'give the salary back', 'devolvé la plata', 'restituisci lo stipendio', 'rends le salaire'), X('zzz', 'zzz', 'zzz', 'zzz', 'zzz'),
      X('deleta', 'delete this', 'borrá todo', 'cancella', 'supprime'), X('aceita que dói menos', 'cope', 'aceptalo y duele menos', 'fattene una ragione', 'accepte, ça fait moins mal'), X('mó vacilo', 'smh', 'mal ahí', 'che schifo', 'c’est chaud')],
    0: [X('sei lá', 'idk', 'ni idea', 'boh', 'jsp'), X('segue o jogo', 'moving on', 'sigue el partido', 'si va avanti', 'on continue'), X('é o que tem', 'it is what it is', 'es lo que hay', 'è quel che è', 'c’est comme ça')],
  };
  const TAGS = {
    1: [X('#Brabo', '#Goated', '#Crack', '#Fenomeno', '#Masterclass'), X('#VaiQueVai', '#LetsGo', '#VamosQueVamos', '#Forza', '#Allez'), X('#Resenha', '#MatchDay', '#Futbol', '#Calcio', '#Foot')],
    '-1': [X('#FaseRuim', '#RoughPatch', '#MalaRacha', '#Crisi', '#LaCrise'), X('#Acorda', '#WakeUp', '#Despierten', '#Svegliatevi', '#Réveillez'), X('#Cobrança', '#Accountability', '#Exigencia', '#Pretendiamo', '#Exigence')],
    0: [X('#Futebol', '#Football', '#Fútbol', '#PalloneTV', '#FootballFR')],
  };
  const TX = {
    tit: X('REDES SOCIAIS', 'SOCIAL MEDIA', 'REDES SOCIALES', 'SOCIAL', 'RÉSEAUX SOCIAUX'),
    pular: X('Pular', 'Skip', 'Saltar', 'Salta', 'Passer'),
    dica: X('Toque para continuar', 'Tap to continue', 'Toca para continuar', 'Tocca per continuare', 'Touche pour continuer'),
    comp: X('{0} compart.', '{0} shares', '{0} compart.', '{0} condiv.', '{0} partages'),
    agora: X('agora', 'now', 'ahora', 'ora', 'maintenant'),
    h: X('há {0} min', '{0} min ago', 'hace {0} min', '{0} min fa', 'il y a {0} min'),
    edicao: X('EDIÇÃO DE HOJE', 'TODAY’S EDITION', 'EDICIÓN DE HOY', 'EDIZIONE DI OGGI', 'ÉDITION DU JOUR'),
    plantao: X('PLANTÃO', 'BREAKING', 'ÚLTIMO MOMENTO', 'ULTIM’ORA', 'FLASH INFO'),
    esporte: X('Esporte', 'Sports', 'Deportes', 'Sport', 'Sport'),
    seg: X('{0} seguidores', '{0} followers', '{0} seguidores', '{0} follower', '{0} abonnés'),
  };
  // os jornais e os portais (paródias) e as contas de página
  const JORNAIS = ['Diário da Bola', 'Gazeta do Gol', 'Folha do Placar', 'O Lance Final', 'Correio da Arquibancada'];
  const PORTAIS = ['BolaNet', 'Placar Agora', 'GolPress', 'Arquibancada.com', 'Rede Escanteio'];
  const PAGINAS = [['Resenha FC', 'resenhafc'], ['Fut Memes', 'futmemes'], ['Central do Placar', 'centralplacar'], ['Bola na Rede', 'bolanarede'], ['Zona Mista News', 'zonamista'], ['Lance a Lance', 'lancealance'], ['Corneta Oficial', 'cornetaoficial']];
  const NOMES = ['Rafa', 'Bia', 'Duda', 'Theo', 'Gabi', 'Leo', 'Malu', 'Caio', 'Nina', 'Joca', 'Lari', 'Pedro', 'Ju', 'Tati', 'Vitor', 'Sofi', 'Davi', 'Mel', 'Igor', 'Lia'];
  // (8.1.2, pedido do Herick) fora do Brasil, a maior parte de quem comenta é de lá (uns 6 em 10; o resto continua sendo a torcida brasileira),
  //   e metade das manchetes sai dos jornais de lá (paródias)
  const LOCAIS = {
    AR: { n: ['Nahuel', 'Mili', 'Tomi', 'Sofi', 'Facu', 'Agus', 'Lauti', 'Cami', 'Santi', 'Juli'], j: ['El Obelisco Deportivo', 'La Pelota y la Nación'] }, CO: { n: ['Juancho', 'Dani', 'Yuli', 'Camilo', 'Vale', 'Andrés', 'Pao', 'Sebas', 'Mafe', 'Kevin'], j: ['El Tinto Deportivo', 'La Tribuna Cafetera'] },
    CL: { n: ['Nico', 'Cata', 'Seba', 'Javi', 'Benja', 'Fran', 'Mati', 'Coni', 'Feña', 'Isi'], j: ['El Mercurito', 'La Tercera Mitad'] }, BO: { n: ['Wara', 'Limber', 'Nayra', 'Ariel', 'Mabel', 'Edson', 'Sol', 'Grover', 'Abi', 'Rómulo'], j: ['La Razón del Gol', 'Altiplano Deportivo'] },
    ES: { n: ['Pablo', 'Lucía', 'Álex', 'Marta', 'Iker', 'Paula', 'Dani', 'Nerea', 'Rubén', 'Alba'], j: ['El Paisano Deportivo', 'Diario Marcaje'] }, EN: { n: ['Harry', 'Millie', 'Jack', 'Ellie', 'Callum', 'Grace', 'Liam', 'Holly', 'George', 'Amy'], j: ['The Daily Moan', 'The Sunday Offside'] },
    FR: { n: ['Lucas', 'Manon', 'Hugo', 'Léa', 'Enzo', 'Chloé', 'Théo', 'Inès', 'Nathan', 'Jade'], j: ['Le Mondial Déchaîné', 'La Tribune du Coin'] }, DE: { n: ['Finn', 'Mia', 'Leon', 'Hanna', 'Jonas', 'Lea', 'Paul', 'Emma', 'Tim', 'Lina'], j: ['Der Spiegelei', 'Bolz-Zeitung'] },
    IT: { n: ['Marco', 'Giulia', 'Luca', 'Chiara', 'Ale', 'Sara', 'Matteo', 'Martina', 'Ricky', 'Fede'], j: ['Corriere del Pallone', 'La Repubblica del Gol'] },
  };
  const SUF = ['_fut', '10', '.oficial', '_torcedor', 'sz', '_bola', '__', '99', '.gol', '_x', 'zinho', '7'];

  // ================================================================ A ESCOLHA (as bases de agora e a montagem)
  //   ctx = { g, s, tom, nome, fem, clube, sigla, adv, placar, nota, gols, extra, seg (número de seguidores) }
  function candidatos(L, ctx) {
    const tomOk = (b) => ctx.tom == null || b.tom === ctx.tom;
    const exatos = L.filter((b) => b.g === ctx.g && b.s === ctx.s && tomOk(b));   // o detalhe e o tom certos
    if (exatos.length) return exatos;
    const geral = L.filter((b) => b.g === ctx.g && b.s === '*' && tomOk(b));        // o geral do gatilho (as manchetes dos eventos)
    if (geral.length) return geral;
    return L.filter((b) => b.g === ctx.g && tomOk(b));
  }
  const vistos = [];   // as bases que saíram por último (sem repetir logo em seguida)
  function sortear(L, ctx, n) {
    let C0 = candidatos(L, ctx); if (!C0.length) return [];
    const novos = C0.filter((b) => vistos.indexOf(b) < 0); if (novos.length >= n) C0 = novos;
    const out = []; const bag = C0.slice().sort(() => Math.random() - 0.5);
    for (const b of bag) { if (out.length >= n) break; out.push(b); vistos.push(b); if (vistos.length > 24) vistos.shift(); }
    return out;
  }
  function preencher(T, k, ctx) {
    let s = T(k);
    if (s.indexOf('|') >= 0) { const q = s.split('|'); s = ctx.fem ? (q[1] || q[0]) : q[0]; }
    const V = [ctx.nome || '', ctx.clube || '', ctx.adv || '', ctx.placar || '', ctx.nota != null ? String(ctx.nota) : '', ctx.gols != null ? String(ctx.gols) : '', ctx.extra || ''];
    return s.replace(/\{(\d)\}/g, (m, i) => (V[i] != null ? V[i] : m));
  }
  const semEsp = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]/g, '');
  function numTxt(T, n) { const c = (x) => String(Math.round(x * 10) / 10).replace('.', ','); return n >= 1e6 ? T('{0} mi').replace('{0}', c(n / 1e6)) : n >= 1e4 ? T('{0} mil').replace('{0}', c(n / 1e3)) : String(Math.round(n)); }
  // um post montado: autor (torcedor ou página), texto (abertura + base + fecho + hashtag), números
  function montarPost(T, b, ctx) {
    const pag = Math.random() < 0.3, P0 = pag ? pick(PAGINAS) : null, Lc = LOCAIS[ctx && ctx.pais], nm = pag ? P0[0] : pick(Lc && Math.random() < 0.6 ? Lc.n : NOMES), arroba = pag ? P0[1] : semEsp(nm).toLowerCase() + pick(SUF);
    const tom = b.tom > 0 ? 1 : b.tom < 0 ? '-1' : 0;
    let txt = preencher(T, b.k, ctx);
    if (!pag && ABRE[tom] && Math.random() < 0.45) txt = T(pick(ABRE[tom])) + '\n' + txt;   // a abertura e o fecho em linhas próprias (como num post de verdade)
    if (FECHA[tom] && Math.random() < (pag ? 0.25 : 0.55)) { const f = T(pick(FECHA[tom])), w = f.split(' ').pop().toLowerCase(); if (txt.toLowerCase().indexOf(w) < 0) txt = txt + '\n' + f; }   // (sem repetir palavra: "merecido demais / brabo demais")
    const tg = Math.random();
    if (tg < 0.35) txt += ' #' + semEsp(ctx.nome); else if (tg < 0.55 && ctx.sigla) txt += ' #' + semEsp(ctx.sigla) + (ctx.adv ? 'x' + semEsp(ctx.adv).slice(0, 3).toUpperCase() : ''); else if (tg < 0.75 && TAGS[tom]) txt += ' ' + T(pick(TAGS[tom]));
    const base = Math.max(300, ctx.seg || 5000), k = pag ? 0.02 + Math.random() * 0.05 : 0.0006 + Math.random() * 0.01;
    const curt = Math.round(Math.pow(base, 0.92) * k * (b.tom < 0 ? 0.8 : 1)), comp = Math.round(curt * (0.08 + Math.random() * 0.25));
    return { tipo: 'post', nome: nm, arroba: '@' + arroba, ok: pag, txt, curt: numTxt(T, curt), comp: numTxt(T, comp), min: 1 + Math.floor(Math.random() * 58), cor: pick(['#e8742a', '#2a64b8', '#4f9a3f', '#c8352b', '#7a4fb0', '#3fb7b0', '#f2c230']) };
  }
  function montarManchete(T, b, ctx) {
    const jornal = Math.random() < 0.5;
    return { tipo: jornal ? 'jornal' : 'portal', veic: LOCAIS[ctx && ctx.pais] && Math.random() < 0.5 ? pick(LOCAIS[ctx.pais].j) : jornal ? pick(JORNAIS) : pick(PORTAIS), h: preencher(T, b.h, ctx), l: preencher(T, b.l, ctx), tom: b.tom };
  }
  // o que aparece: 1 a 3 cartões. A manchete abre quando o assunto é grande (ou 40% das vezes); depois os posts
  function gerar(T, ctx) {
    const out = [], grande = ctx.grande || ctx.g === 'falta' || (ctx.g === 'jogo' && /hat|expulso|golaco/.test(ctx.s || ''));
    if (grande || Math.random() < 0.4) { const m = sortear(MANCHETES, ctx, 1)[0]; if (m) out.push(montarManchete(T, m, ctx)); }
    const n = out.length ? 1 + (Math.random() < 0.6 ? 1 : 0) : 2 + (Math.random() < 0.4 ? 1 : 0);
    const Lp = sortear(POSTS, ctx, n);
    if (Lp.length < n && (ctx.g === 'ev' || ctx.g === 'decisao')) for (const b of POSTS.filter((x) => x.g === 'decisao' && x.tom === ctx.tom && x.k.indexOf('{6}') < 0 && Lp.indexOf(x) < 0)) if (Lp.length < n) Lp.push(b);   // o evento tem 1 base por tom: completa com as gerais de atitude
    for (const b of Lp) out.push(montarPost(T, b, ctx));
    if (!out.length) { const m = sortear(MANCHETES, Object.assign({}, ctx, { s: '*' }), 1)[0]; if (m) out.push(montarManchete(T, m, ctx)); }
    return out;
  }

  // ================================================================ O FEED NA TELA
  function css() {
    if (document.getElementById('rsCss')) return;
    const st = document.createElement('style'); st.id = 'rsCss';
    st.textContent = '#rsFeed{position:fixed;inset:0;z-index:72;display:flex;flex-direction:column;gap:6px;background:rgba(7,9,13,.9);color:#eef2f8;box-sizing:border-box;padding:calc(6px + env(safe-area-inset-top,0px)) max(10px,env(safe-area-inset-right,0px)) calc(6px + env(safe-area-inset-bottom,0px)) max(10px,env(safe-area-inset-left,0px))}'
      + '#rsFeed .topo{flex:none;display:flex;align-items:center;gap:8px;font:700 12px/1 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;color:#f4efe2;min-height:44px}#rsFeed .topo .pts{display:flex;gap:4px}#rsFeed .topo .pts i{width:10px;height:10px;background:#3a3f4a;display:block}#rsFeed .topo .pts i.on{background:#f2c230}'
      + '#rsFeed .topo .esp{flex:1}#rsFeed .topo .sg{font:600 11px/1.2 var(--font-body,monospace);color:#8a94a6;text-transform:none;letter-spacing:0;white-space:nowrap}#rsFeed .topo button{min-height:44px;min-width:96px;padding:0 14px;font:700 12px/1 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;background:#2a2f3a;color:#f4efe2;border:2px solid #000;cursor:pointer}'
      + '#rsFeed .palco{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;cursor:pointer}#rsFeed .cena{width:min(560px,100%);max-height:100%;min-height:0;box-sizing:border-box;overflow:hidden;animation:rsEntra .4s ease-out}'
      + '@keyframes rsEntra{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}#rsFeed .dica{flex:none;text-align:center;color:#8a8478;font:600 11px/1.2 var(--font-body,monospace)}'
      + '#rsFeed .post{background:#11151c;border:2px solid #2a3140;padding:10px 12px;display:flex;flex-direction:column;gap:8px}#rsFeed .quem{display:flex;align-items:center;gap:8px;min-width:0}#rsFeed .quem canvas{width:32px;height:32px;image-rendering:pixelated;flex:none;border:2px solid #2a3140}'
      + '#rsFeed .quem div{min-width:0}#rsFeed .quem b{display:block;font:700 13px/1.15 var(--font-display,monospace);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#rsFeed .quem small{display:block;color:#8a94a6;font:600 11px/1.2 var(--font-body,monospace)}#rsFeed .quem .ok{display:inline-block;width:10px;height:10px;background:#4ab0f0;margin-left:5px;vertical-align:middle}'
      + '#rsFeed .post p{margin:0;font:600 15px/1.4 var(--font-body,monospace);overflow-wrap:anywhere;white-space:pre-line}#rsFeed .num{display:flex;gap:14px;color:#8a94a6;font:600 11px/1 var(--font-body,monospace)}#rsFeed .num .cu{color:#e86a7a}'
      + '#rsFeed .jornal{background:#efe6cf;border:2px solid #2a2418;padding:8px 12px;color:#1c1810;display:flex;flex-direction:column;gap:5px}#rsFeed .jornal .mast{display:flex;justify-content:space-between;align-items:flex-end;gap:8px;border-bottom:3px double #2a2418;padding-bottom:3px}'
      + '#rsFeed .jornal .mast b{font:700 20px/1.2 var(--font-display,monospace);letter-spacing:.03em}#rsFeed .jornal .mast small{font:600 10px/1.1 var(--font-body,monospace);text-align:right}#rsFeed .jornal h1{margin:4px 0 0;font:700 clamp(17px,3.4vw,25px)/1.25 var(--font-display,monospace);overflow-wrap:anywhere}#rsFeed .jornal p{margin:0;font:600 13px/1.35 var(--font-body,monospace);color:#3a3426}'
      + '#rsFeed .portal{background:#fff;border:2px solid #c8ccd4;color:#1c1c22}#rsFeed .portal .barra{display:flex;align-items:center;gap:8px;background:#1f6fd0;color:#fff;padding:6px 10px;font:700 15px/1 var(--font-display,monospace);letter-spacing:.05em}#rsFeed .portal .barra span{margin-left:auto;font:600 10px/1 var(--font-body,monospace)}'
      + '#rsFeed .portal.neg .barra{background:#c81e2a}#rsFeed .portal .corpo{padding:8px 12px;display:flex;flex-direction:column;gap:5px}#rsFeed .portal .tag{align-self:flex-start;background:#f2c230;color:#1c1206;padding:2px 6px;font:700 10px/1.3 var(--font-display,monospace);text-transform:uppercase}'
      + '#rsFeed .portal h2{margin:0;font:700 clamp(16px,3.2vw,23px)/1.25 var(--font-display,monospace);overflow-wrap:anywhere}#rsFeed .portal p{margin:0;font:600 13px/1.35 var(--font-body,monospace);color:#3a3e48}'
      + '@media (max-height:380px){#rsFeed .post p{font-size:13px}#rsFeed .jornal h1{font-size:17px}#rsFeed .portal h2{font-size:16px}#rsFeed .dica{display:none}}';
    document.head.appendChild(st);
  }
  function avatar(cor, sem) {   // 10 x 10 simétrico (como os ícones do jogo): a cor da pessoa e o fundo escuro
    const cv = document.createElement('canvas'); cv.width = cv.height = 10; const g = cv.getContext('2d'); g.fillStyle = '#1c2230'; g.fillRect(0, 0, 10, 10); g.fillStyle = cor;
    let s = sem | 0 || 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let y = 1; y < 9; y++) for (let x = 1; x < 5; x++) if (r() < 0.55) { g.fillRect(x, y, 1, 1); g.fillRect(9 - x, y, 1, 1); }
    return cv;
  }
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  function cartao(T, it, ctx) {
    if (it.tipo === 'post') {
      const c = el('div', 'post'), q = el('div', 'quem'); q.appendChild(avatar(it.cor, it.arroba.length * 31 + it.nome.charCodeAt(0)));
      const d = el('div'), b = el('b', null, it.nome); if (it.ok) b.appendChild(el('span', 'ok')); d.appendChild(b); d.appendChild(el('small', null, it.arroba + ' · ' + T(TX.h).replace('{0}', it.min))); q.appendChild(d); c.appendChild(q);
      c.appendChild(el('p', null, it.txt));
      const n = el('div', 'num'); n.appendChild(el('span', 'cu', '\u2665 ' + it.curt)); n.appendChild(el('span', null, T(TX.comp).replace('{0}', it.comp))); c.appendChild(n);
      return c;
    }
    if (it.tipo === 'jornal') {
      const c = el('div', 'jornal'), m = el('div', 'mast'); m.appendChild(el('b', null, it.veic.toUpperCase())); m.appendChild(el('small', null, T(TX.edicao) + (ctx.data ? '\n' + ctx.data : ''))); c.appendChild(m);
      c.appendChild(el('h1', null, it.h)); c.appendChild(el('p', null, it.l)); return c;
    }
    const c = el('div', 'portal' + (it.tom < 0 ? ' neg' : '')), b = el('div', 'barra', it.veic); b.appendChild(el('span', null, T(TX.agora))); c.appendChild(b);
    const corpo = el('div', 'corpo'); corpo.appendChild(el('span', 'tag', it.tom < 0 ? T(TX.plantao) : T(TX.esporte))); corpo.appendChild(el('h2', null, it.h)); corpo.appendChild(el('p', null, it.l)); c.appendChild(corpo);
    return c;
  }
  // mostra o feed; devolve uma promessa que acaba quando ele fecha (pular, Esc ou o último cartão)
  function feed(ctx, o) {
    o = o || {}; const T = o.T || ((k) => k);
    const itens = gerar(T, ctx); if (!itens.length) return Promise.resolve(false);
    css();
    return new Promise((ok) => {
      const raiz = document.getElementById('raizJogo') || document.body, F = el('div'); F.id = 'rsFeed';
      const topo = el('div', 'topo'); topo.appendChild(el('span', null, T(TX.tit))); const pts = el('div', 'pts'); itens.forEach(() => pts.appendChild(el('i'))); topo.appendChild(pts); topo.appendChild(el('span', 'esp'));
      if (o.segTxt) topo.appendChild(el('span', 'sg', T(TX.seg).replace('{0}', o.segTxt)));
      const bt = el('button', null, T(TX.pular)); bt.type = 'button'; topo.appendChild(bt);
      const palco = el('div', 'palco'), dica = el('div', 'dica', T(TX.dica));
      F.appendChild(topo); F.appendChild(palco); F.appendChild(dica); raiz.appendChild(F);
      let i = -1, tm = null, fim = false;
      const fechar = () => { if (fim) return; fim = true; clearTimeout(tm); document.removeEventListener('keydown', tecla, true); F.remove(); ok(true); };
      const prox = () => { if (fim) return; clearTimeout(tm); i++; if (i >= itens.length) { fechar(); return; } palco.textContent = ''; const c = el('div', 'cena'); c.appendChild(cartao(T, itens[i], ctx)); palco.appendChild(c); [...pts.children].forEach((p, k) => p.classList.toggle('on', k <= i)); tm = setTimeout(prox, 5500); };
      const tecla = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechar(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); prox(); } };
      bt.onclick = (e) => { e.stopPropagation(); try { if (o.som) o.som(); } catch (er) { /* sem som */ } fechar(); };
      palco.onclick = () => prox(); dica.onclick = () => prox();
      document.addEventListener('keydown', tecla, true);
      prox();
    });
  }
  window.FutebolJS.registrarFase({ id: 'redesSociais', nome: 'As redes sociais', nucleoMinimo: '8.0.57', iniciar: async () => {}, feed, gerar, POSTS, MANCHETES, _tx: TX });
})();
