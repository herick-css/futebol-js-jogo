/* =====================================================================
   FUTEBOL JS · selecaoMetro.js · (8.0.33, pedido do Herick) A SELEÇÃO NA CIDADE GRANDE: OS CARTÕES E A CENA DA CONVOCAÇÃO
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'selecaoMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.sel): no mapa, quando a seleção tem algo para mostrar (selecao.js: pendente), um de cada vez:
       · o AVISO (uns 5 dias antes): "a convocação sai no dia X" (e, nos torneios, a sede);
       · a CONVOCAÇÃO (no dia): a CENA na sala de casa, de noite, no sofá, assistindo à TV com quem mora junto (ou sozinho). O técnico
         lê os nomes por posição; na posição dele vêm as reticências e só depois os nomes. Convocado: ele pula do sofá e comemora (com
         quem mora junto); fora: fica triste sozinho ou é consolado. Depois ele escolhe a reação (mexe nos espectros) e vem a ENTREVISTA
         (convocado: o estúdio de TV, o evento grande; fora: a zona mista). Se a convocação saiu com ele longe do mapa: um cartão conta;
       · os JOGOS (no dia de cada um): jogar de verdade (a partida da seleção do serieb.js) ou simular, e o placar com a nota;
       · o FIM DO TORNEIO (Copa do Mundo e Copa América): o campeão e até onde a seleção dele foi.
   - (8.0.34, pedido do Herick) A CENA acontece NA CASA QUE O JOGADOR TEM (o mesmo modelo do metropole construirCasa: a quitinete do
     clube, o apartamento, a casa com quintal ou a mini-mansão, de dia ou de noite pela hora), no sofá de verdade (os assentos do
     sofá: ninguém atravessa nada), com o programa passando na TV de verdade da sala (R.mtTV: canvas com o técnico na tribuna, o
     escudo, a lista por posição, a faixa correndo). A sala ganha bandeirinhas, balões, a bandeira no encosto e o celular no braço do
     sofá. Quem mora junto é o boneco da rotina (a rotina do casaPar para durante a cena: M.selCena) e fala do seu jeito (LIN_PAR);
     cada casa tem a sua frase (LIN_CASA). O João desliga a TV quando o nome não vem. No fim, sai da casa e vem a entrevista.
   - O MUNDO MUDA DEPOIS (marcarCasa): quem já foi convocado tem a bandeirinha da seleção no rack da TV (e a taça em miniatura com
     título). Sem a TV ou o sofá na casa, a convocação vira um cartão.
   - C (o que vem do metropole.js): { api, M, T, t, dd, mt, card, avisoCard, SB, parCasa, hh, semDe, abrirMapa, fechar, legenda }.
   - Teste: M.sel.dev({ tipo, conv }); M.forcaPar = false tira quem mora junto da cena.
   DESEMPENHO: a decoração é uma malha só (mais o celular); a TV redesenha 8 vezes por segundo só durante a cena; o pendente é
   guardado por 1,5 s; a bandeirinha do rack é 1 malha.
   - (8.4.22) falas da Violeta, do Índigo e do Breno.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2;

  const TX = {
    tit: X('Seleção', 'National team', 'Selección', 'Nazionale', 'Sélection'),
    avisoAmi: X('A convocação da seleção para os amistosos sai no dia {0}. Os adversários: {1}.', 'The national team squad for the friendlies is announced on {0}. The opponents: {1}.', 'La convocatoria de la selección para los amistosos sale el día {0}. Los rivales: {1}.', 'Le convocazioni della nazionale per le amichevoli escono il giorno {0}. Gli avversari: {1}.', 'La liste de la sélection pour les matchs amicaux sort le {0}. Les adversaires : {1}.'),
    avisoElim: X('A convocação da seleção para as Eliminatórias sai no dia {0}. Os adversários: {1}.', 'The national team squad for the qualifiers is announced on {0}. The opponents: {1}.', 'La convocatoria de la selección para las Eliminatorias sale el día {0}. Los rivales: {1}.', 'Le convocazioni della nazionale per le qualificazioni escono il giorno {0}. Gli avversari: {1}.', 'La liste de la sélection pour les éliminatoires sort le {0}. Les adversaires : {1}.'),
    avisoTor: X('A lista final da seleção para a {0} de {1} sai no dia {2}. A sede: {3}.', 'The national team’s final list for the {1} {0} is announced on {2}. Host: {3}.', 'La lista final de la selección para la {0} {1} sale el día {2}. La sede: {3}.', 'La lista finale della nazionale per il torneo ({0} {1}) esce il giorno {2}. La sede: {3}.', 'La liste finale de la sélection pour le tournoi ({0} {1}) sort le {2}. Pays hôte : {3}.'),
    // (9.9.0) a classificação: {0} = a seleção, {1} = a competição, {2} = o ano
    clsSim: X('{0} está classificada: {1} {2}! A lista final sai em maio.', '{0} have qualified: {1} {2}! The final list comes out in May.', '¡{0} está clasificada: {1} {2}! La lista final sale en mayo.', '{0} è qualificata: {1} {2}! La lista finale esce a maggio.', '{0} est qualifiée : {1} {2} ! La liste finale sort en mai.'),
    clsRep: X('{0} não passou direto e vai à repescagem, em março. Quem vencer fica com a última vaga: {1} {2}.', '{0} did not qualify directly and go to the play-off in March. The winner takes the last spot: {1} {2}.', '{0} no pasó directo y va al repechaje, en marzo. Quien gane se queda con el último lugar: {1} {2}.', '{0} non è passata direttamente e va allo spareggio, a marzo. Chi vince prende l’ultimo posto: {1} {2}.', '{0} n’est pas qualifiée directement et jouera les barrages en mars. Le vainqueur prend la dernière place : {1} {2}.'),
    clsNao: X('{0} ficou fora: {1} {2}. Em junho a seleção faz amistosos.', '{0} missed out: {1} {2}. In June the team plays friendlies.', '{0} quedó afuera: {1} {2}. En junio la selección juega amistosos.', '{0} è rimasta fuori: {1} {2}. A giugno la nazionale gioca amichevoli.', '{0} est éliminée : {1} {2}. En juin, la sélection dispute des matchs amicaux.'),
    clubeM: X('O Mundial de Clubes cai nos mesmos dias do torneio da seleção ({0} {1}). O clube não te liberou: a seleção vai sem você.', 'The Club World Cup is on the same days as the national team’s tournament ({0} {1}). Your club won’t release you: the team goes without you.', 'El Mundial de Clubes cae en los mismos días del torneo de la selección ({0} {1}). El club no te libera: la selección va sin ti.', 'Il Mondiale per Club cade negli stessi giorni del torneo della nazionale ({0} {1}). Il club non ti lascia andare: la nazionale parte senza di te.', 'Le Mondial des clubs tombe aux mêmes dates que le tournoi de la sélection ({0} {1}). Ton club ne te libère pas : la sélection part sans toi.'),
    campFora: X('{1} {2}: deu {0}. A sua seleção não estava lá desta vez.', '{1} {2}: {0} won it. Your national team wasn’t there this time.', '{1} {2}: ganó {0}. Tu selección no estuvo esta vez.', '{1} {2}: ha vinto {0}. La tua nazionale stavolta non c’era.', '{1} {2} : victoire de {0}. Ta sélection n’y était pas cette fois.'),
    avisoComp: X('A convocação da seleção para a disputa ({2}) sai no dia {0}. Os adversários: {1}.', 'The national team squad for the {2} is announced on {0}. The opponents: {1}.', 'La convocatoria de la selección ({2}) sale el {0}. Los rivales: {1}.', 'La convocazione della nazionale ({2}) esce il {0}. Gli avversari: {1}.', 'La liste de la sélection ({2}) sort le {0}. Les adversaires : {1}.'),   // (9.9.0) as eliminatórias da Eurocopa e a repescagem
    tabela: X('Tabela', 'Table', 'Tabla', 'Classifica', 'Classement'), zDir: X('passa direto', 'goes straight through', 'pasa directo', 'passa direttamente', 'qualification directe'), zRep: X('ainda pode passar', 'still in contention', 'todavía puede pasar', 'può ancora passare', 'encore en course'), fechar: X('Fechar', 'Close', 'Cerrar', 'Chiudi', 'Fermer'),
    ok: X('Entendi', 'Got it', 'Entendido', 'Ho capito', 'Compris'),
    atrasadaSim: X('Enquanto você estava fora, saiu a convocação: o seu nome está na lista da seleção!', 'While you were away, the squad was announced: your name is on the list!', 'Mientras estabas fuera salió la convocatoria: ¡tu nombre está en la lista!', 'Mentre eri via sono uscite le convocazioni: il tuo nome è nella lista!', 'Pendant ton absence, la liste est sortie : ton nom y figure !'),
    atrasadaNao: X('Enquanto você estava fora, saiu a convocação. O seu nome não estava na lista.', 'While you were away, the squad was announced. Your name wasn’t on it.', 'Mientras estabas fuera salió la convocatoria. Tu nombre no estaba en la lista.', 'Mentre eri via sono uscite le convocazioni. Il tuo nome non c’era.', 'Pendant ton absence, la liste est sortie. Ton nom n’y était pas.'),
    jogoTit: X('Seleção · {0}', 'National team · {0}', 'Selección · {0}', 'Nazionale · {0}', 'Sélection · {0}'),
    jogoTxt: X('Hoje, {0}: {1} x {2}, no {3}. Você está na lista.', 'Today, {0}: {1} v {2}, at {3}. You’re in the squad.', 'Hoy, {0}: {1} vs {2}, en el {3}. Estás en la lista.', 'Oggi, {0}: {1} - {2}, al {3}. Sei tra i convocati.', 'Aujourd’hui, {0} : {1} - {2}, au {3}. Tu es dans la liste.'),
    jogar: X('Jogar', 'Play', 'Jugar', 'Gioca', 'Jouer'), jogarSub: X('a partida de verdade', 'the real match', 'el partido de verdad', 'la partita vera', 'le vrai match'),
    simular: X('Simular', 'Simulate', 'Simular', 'Simula', 'Simuler'), simularSub: X('o resultado sai na hora', 'the result comes out right away', 'el resultado sale al instante', 'il risultato arriva subito', 'le résultat tombe tout de suite'),
    resTit: X('Seleção · fim de jogo', 'National team · full time', 'Selección · final del partido', 'Nazionale · fine partita', 'Sélection · fin du match'),
    res: X('{0} {1} x {2} {3}. A sua nota: {4}.', '{0} {1}-{2} {3}. Your rating: {4}.', '{0} {1} x {2} {3}. Tu nota: {4}.', '{0} {1}-{2} {3}. Il tuo voto: {4}.', '{0} {1}-{2} {3}. Ta note : {4}.'),
    luvaEu: X('E A LUVA DE OURO É SUA! Você é o melhor goleiro do torneio. Jogos sem sofrer gol: {0}. Defesas: {1}. Prêmio: {2} fakes.|E A LUVA DE OURO É SUA! Você é a melhor goleira do torneio. Jogos sem sofrer gol: {0}. Defesas: {1}. Prêmio: {2} fakes.', 'AND THE GOLDEN GLOVE IS YOURS! You are the best keeper of the tournament. Clean sheets: {0}. Saves: {1}. Prize: {2} fakes.|AND THE GOLDEN GLOVE IS YOURS! You are the best keeper of the tournament. Clean sheets: {0}. Saves: {1}. Prize: {2} fakes.', '¡Y EL GUANTE DE ORO ES TUYO! Eres el mejor arquero del torneo. Partidos sin recibir gol: {0}. Atajadas: {1}. Premio: {2} fakes.|¡Y EL GUANTE DE ORO ES TUYO! Eres la mejor arquera del torneo. Partidos sin recibir gol: {0}. Atajadas: {1}. Premio: {2} fakes.', 'E IL GUANTO D’ORO È TUO! Sei il miglior portiere del torneo. Partite senza subire gol: {0}. Parate: {1}. Premio: {2} fakes.|E IL GUANTO D’ORO È TUO! Sei il miglior portiere del torneo. Partite senza subire gol: {0}. Parate: {1}. Premio: {2} fakes.', 'ET LE GANT D’OR EST À TOI ! Tu es le meilleur gardien du tournoi. Matchs sans encaisser : {0}. Arrêts : {1}. Prime : {2} fakes.|ET LE GANT D’OR EST À TOI ! Tu es la meilleure gardienne du tournoi. Matchs sans encaisser : {0}. Arrêts : {1}. Prime : {2} fakes.'),
    luvaOutro: X('Melhor goleiro do torneio: {0} ({1}). Jogos sem sofrer gol: {2}.', 'Best keeper of the tournament: {0} ({1}). Clean sheets: {2}.', 'Mejor arquero del torneo: {0} ({1}). Partidos sin recibir gol: {2}.', 'Miglior portiere del torneo: {0} ({1}). Partite senza subire gol: {2}.', 'Meilleur gardien du tournoi : {0} ({1}). Matchs sans encaisser : {2}.'),
    resDef: X('{0} {1} x {2} {3}. A sua nota: {4}. Foram {5} defesas suas.', '{0} {1}-{2} {3}. Your rating: {4}. You made {5} saves.', '{0} {1}-{2} {3}. Tu nota: {4}. Hiciste {5} atajadas.', '{0} {1}-{2} {3}. Il tuo voto: {4}. Hai fatto {5} parate.', '{0} {1}-{2} {3}. Ta note : {4}. Tu as fait {5} arrêts.'),
    resGol: X('{0} {1} x {2} {3}. A sua nota: {4}. E você marcou!', '{0} {1}-{2} {3}. Your rating: {4}. And you scored!', '{0} {1} x {2} {3}. Tu nota: {4}. ¡Y marcaste!', '{0} {1}-{2} {3}. Il tuo voto: {4}. E hai segnato!', '{0} {1}-{2} {3}. Ta note : {4}. Et tu as marqué !'),
    resPen: X('Nos pênaltis: {0} x {1}.', 'On penalties: {0}-{1}.', 'En los penales: {0} x {1}.', 'Ai rigori: {0}-{1}.', 'Aux tirs au but : {0}-{1}.'),
    // (9.7.0) cortado, fora do jogo de hoje e suspenso
    corteTit: X('Seleção · fora da lista', 'National team · off the list', 'Selección · fuera de la lista', 'Nazionale · fuori dalla lista', 'Sélection · hors de la liste'),
    corte_lesao: X('Você está machucado e foi cortado da seleção. Outro jogador entrou na sua vaga.|Você está machucada e foi cortada da seleção. Outra jogadora entrou na sua vaga.', 'You’re injured and were dropped from the national team. Another player took your place.|You’re injured and were dropped from the national team. Another player took your place.', 'Estás lesionado y quedaste fuera de la selección. Otro jugador ocupó tu lugar.|Estás lesionada y quedaste fuera de la selección. Otra jugadora ocupó tu lugar.', 'Sei infortunato e sei stato escluso dalla nazionale. Un altro giocatore ha preso il tuo posto.|Sei infortunata e sei stata esclusa dalla nazionale. Un’altra giocatrice ha preso il tuo posto.', 'Tu es blessé et tu quittes la liste de la sélection. Un autre joueur prend ta place.|Tu es blessée et tu quittes la liste de la sélection. Une autre joueuse prend ta place.'),
    corte_licenca: X('Você está de licença e não vai com a seleção desta vez. A vaga foi para outra jogadora.', 'You’re on leave and won’t join the national team this time. Your place went to another player.', 'Estás de licencia y no vas con la selección esta vez. El lugar fue para otra jugadora.', 'Sei in congedo e stavolta non vai con la nazionale. Il posto è andato a un’altra giocatrice.', 'Tu es en congé et tu ne pars pas avec la sélection cette fois. Ta place va à une autre joueuse.'),
    corte_pena: X('A pena tirou você da seleção desta vez. A vaga foi para outra pessoa.', 'Your sentence keeps you out of the national team this time. Your place went to someone else.', 'La condena te dejó fuera de la selección esta vez. El lugar fue para otra persona.', 'La pena ti tiene fuori dalla nazionale stavolta. Il posto è andato a qualcun altro.', 'Ta peine te prive de sélection cette fois. Ta place va à quelqu’un d’autre.'),
    foraTxt: X('Hoje, {0}: {1} x {2}. {3}', 'Today, {0}: {1} v {2}. {3}', 'Hoy, {0}: {1} vs {2}. {3}', 'Oggi, {0}: {1} - {2}. {3}', 'Aujourd’hui, {0} : {1} - {2}. {3}'),
    fora_lesao: X('Você está machucado e não joga.|Você está machucada e não joga.', 'You’re injured and won’t play.|You’re injured and won’t play.', 'Estás lesionado y no juegas.|Estás lesionada y no juegas.', 'Sei infortunato e non giochi.|Sei infortunata e non giochi.', 'Tu es blessé et tu ne joues pas.|Tu es blessée et tu ne joues pas.'),
    fora_licenca: X('Você está de licença e não joga.', 'You’re on leave and won’t play.', 'Estás de licencia y no juegas.', 'Sei in congedo e non giochi.', 'Tu es en congé et tu ne joues pas.'),
    fora_pena: X('Você está cumprindo pena e não joga.', 'You’re serving your sentence and won’t play.', 'Estás cumpliendo condena y no juegas.', 'Stai scontando la pena e non giochi.', 'Tu purges ta peine et tu ne joues pas.'),
    fora_susp: X('Você está suspenso e não joga.|Você está suspensa e não joga.', 'You’re suspended and won’t play.|You’re suspended and won’t play.', 'Estás suspendido y no juegas.|Estás suspendida y no juegas.', 'Sei squalificato e non giochi.|Sei squalificata e non giochi.', 'Tu es suspendu et tu ne joues pas.|Tu es suspendue et tu ne joues pas.'),
    verRes: X('Ver o resultado', 'See the result', 'Ver el resultado', 'Vedi il risultato', 'Voir le résultat'),
    resSem: X('{0} {1} x {2} {3}, sem você em campo.', '{0} {1}-{2} {3}, without you on the pitch.', '{0} {1} x {2} {3}, sin ti en la cancha.', '{0} {1}-{2} {3}, senza di te in campo.', '{0} {1}-{2} {3}, sans toi sur le terrain.'),
    resSusp: X('Você está suspenso do próximo jogo da seleção.|Você está suspensa do próximo jogo da seleção.', 'You’re suspended for the next national team match.|You’re suspended for the next national team match.', 'Estás suspendido para el próximo partido de la selección.|Estás suspendida para el próximo partido de la selección.', 'Sei squalificato per la prossima partita della nazionale.|Sei squalificata per la prossima partita della nazionale.', 'Tu es suspendu pour le prochain match de la sélection.|Tu es suspendue pour le prochain match de la sélection.'),
    fimTit: X('{0} {1}', '{1} {0}', '{0} {1}', '{0} {1}', '{0} {1}'),
    fimCamp: X('{0} é campeão! A seleção ganhou o título com você no elenco.|{0} é campeão! A seleção ganhou o título com você no elenco.', '{0} are the champions! The national team won the title with you in the squad.|{0} are the champions! The national team won the title with you in the squad.', '¡{0} es campeón! La selección ganó el título contigo en el plantel.|¡{0} es campeón! La selección ganó el título contigo en el plantel.', '{0} campione! La nazionale ha vinto il titolo con te in rosa.|{0} campione! La nazionale ha vinto il titolo con te in rosa.', '{0} champion ! La sélection a gagné le titre avec toi dans le groupe.|{0} champion ! La sélection a gagné le titre avec toi dans le groupe.'),
    fimOutro: X('O título ficou com {0} (vice: {1}). {2}', 'The title went to {0} (runners-up: {1}). {2}', 'El título fue para {0} (subcampeón: {1}). {2}', 'Il titolo è andato a {0} (seconda: {1}). {2}', 'Le titre revient à {0} (finaliste : {1}). {2}'),
    caiuGrupos: X('A seleção caiu na fase de grupos.', 'The national team went out in the group stage.', 'La selección cayó en la fase de grupos.', 'La nazionale è uscita ai gironi.', 'La sélection est tombée en phase de groupes.'),
    caiuFase: X('A seleção caiu na fase de {0}.', 'The national team went out in the {0}.', 'La selección cayó en {0}.', 'La nazionale si è fermata qui: {0}.', 'La sélection est tombée en {0}.'),
    vice: X('A seleção foi vice-campeã.', 'The national team were runners-up.', 'La selección fue subcampeona.', 'La nazionale è arrivata seconda.', 'La sélection a été finaliste.'),
    quarto: X('A seleção ficou em 4º lugar.', 'The national team finished 4th.', 'La selección terminó 4ª.', 'La nazionale è arrivata quarta.', 'La sélection a fini 4e.'),   // (9.7.0) perdeu a disputa do 3º lugar (dizia que caiu nela)
    terceiro: X('A seleção ficou em 3º lugar.', 'The national team finished 3rd.', 'La selección terminó 3ª.', 'La nazionale è arrivata terza.', 'La sélection a fini 3e.'),
    // a cena
    abre: X('Hoje sai a convocação da seleção. A TV ligada, o coração na boca.', 'Squad announcement day. The TV is on, heart in mouth.', 'Hoy sale la convocatoria de la selección. La tele prendida, el corazón en la boca.', 'Oggi escono le convocazioni. La TV accesa, il cuore in gola.', 'C’est le jour de la liste. La télé allumée, le cœur battant.'),
    abreFinal: X('Hoje sai a lista final para a {0}. A TV ligada, o coração na boca.', 'Today the final list for the {0} comes out. The TV is on, heart in mouth.', 'Hoy sale la lista final para la {0}. La tele prendida, el corazón en la boca.', 'Oggi esce la lista finale per la {0}. La TV accesa, il cuore in gola.', 'Aujourd’hui sort la liste finale pour la {0}. La télé allumée, le cœur battant.'),
    abreJunto: X('Hoje sai a convocação da seleção. {0} do lado, a TV ligada, o coração na boca.', 'Squad announcement day. {0} alongside, the TV on, heart in mouth.', 'Hoy sale la convocatoria. {0} al lado, la tele prendida, el corazón en la boca.', 'Oggi escono le convocazioni. {0} accanto, la TV accesa, il cuore in gola.', 'C’est le jour de la liste. {0} à côté, la télé allumée, le cœur battant.'),
    tvAoVivo: X('AO VIVO', 'LIVE', 'EN VIVO', 'IN DIRETTA', 'EN DIRECT'),
    tvConv: X('CONVOCAÇÃO', 'SQUAD ANNOUNCEMENT', 'CONVOCATORIA', 'CONVOCAZIONI', 'LISTE'),
    tecnico: X('O técnico da seleção: "Vamos à lista."', 'The national team coach: "Here is the list."', 'El técnico de la selección: "Vamos a la lista."', 'Il ct: "Ecco la lista."', 'Le sélectionneur : « Voici la liste. »'),
    pos_GK: X('Goleiros', 'Goalkeepers', 'Arqueros', 'Portieri', 'Gardiens'), pos_DEF: X('Defensores', 'Defenders', 'Defensores', 'Difensori', 'Défenseurs'),
    pos_MID: X('Meio-campistas', 'Midfielders', 'Mediocampistas', 'Centrocampisti', 'Milieux'), pos_FWD: X('Atacantes', 'Forwards', 'Delanteros', 'Attaccanti', 'Attaquants'),
    lista: X('{0}: {1}.', '{0}: {1}.', '{0}: {1}.', '{0}: {1}.', '{0} : {1}.'),
    suspense: X('{0}...', '{0}...', '{0}...', '{0}...', '{0}...'),
    chamado: X('É você! {0} está na lista da seleção!', 'It’s you! {0} is on the national team list!', '¡Eres tú! ¡{0} está en la lista de la selección!', 'Sei tu! {0} è nella lista della nazionale!', 'C’est toi ! {0} est dans la liste de la sélection !'),
    chamadoJunto: X('É você! {0} pula do sofá junto: "Eu sabia! Eu sabia!"', 'It’s you! {0} jumps off the sofa too: "I knew it! I knew it!"', '¡Eres tú! {0} salta del sofá también: "¡Lo sabía! ¡Lo sabía!"', 'Sei tu! Anche {0} salta dal divano: "Lo sapevo! Lo sapevo!"', 'C’est toi ! {0} saute du canapé aussi : « Je le savais ! Je le savais ! »'),
    fora: X('O seu nome não veio. A TV continua falando, mas você já não ouve nada.', 'Your name didn’t come. The TV keeps talking, but you can’t hear anything anymore.', 'Tu nombre no apareció. La tele sigue hablando, pero ya no oyes nada.', 'Il tuo nome non c’è. La TV continua a parlare, ma non senti più niente.', 'Ton nom n’est pas venu. La télé continue de parler, mais tu n’entends plus rien.'),
    foraJunto: X('O seu nome não veio. {0} encosta no seu ombro: "Ei. A próxima é sua. Eu tô aqui."', 'Your name didn’t come. {0} leans on your shoulder: "Hey. The next one is yours. I’m here."', 'Tu nombre no apareció. {0} se apoya en tu hombro: "Ey. La próxima es tuya. Estoy acá."', 'Il tuo nome non c’è. {0} si appoggia alla tua spalla: "Ehi. La prossima è tua. Io sono qui."', 'Ton nom n’est pas venu. {0} pose la tête sur ton épaule : « Hé. La prochaine est pour toi. Je suis là. »'),
    reacaoTit: X('E agora?', 'What now?', '¿Y ahora?', 'E adesso?', 'Et maintenant ?'),
    r_sonho: X('Sonho realizado! Vou honrar essa camisa.', 'Dream come true! I’ll honour this shirt.', '¡Sueño cumplido! Voy a honrar esta camiseta.', 'Sogno realizzato! Onorerò questa maglia.', 'Rêve réalisé ! Je vais honorer ce maillot.'),
    r_trabalho: X('Agora é trabalhar dobrado.', 'Now it’s time to work twice as hard.', 'Ahora toca trabajar el doble.', 'Adesso bisogna lavorare il doppio.', 'Maintenant, il faut travailler deux fois plus.'),
    r_demorou: X('Já era hora!', 'About time!', '¡Ya era hora!', 'Era ora!', 'Il était temps !'),
    r_tempo: X('Tudo bem. Na próxima eu chego: vou treinar mais forte.', 'It’s fine. I’ll make the next one: I’ll train harder.', 'Está bien. La próxima llego: voy a entrenar más fuerte.', 'Va bene. La prossima arrivo: mi allenerò più forte.', 'Pas grave. La prochaine fois, j’y serai : je vais m’entraîner plus dur.'),
    r_respeito: X('É a escolha do técnico. Eu respeito.', 'It’s the coach’s choice. I respect it.', 'Es la elección del técnico. La respeto.', 'È la scelta del ct. La rispetto.', 'C’est le choix du sélectionneur. Je le respecte.'),
    r_perdem: X('Eles que saem perdendo.', 'They’re the ones losing out.', 'Ellos se lo pierden.', 'Ci perdono loro.', 'C’est eux qui y perdent.'),
    depois_sim: X('O celular não para de tocar. Amanhã tem entrevista na TV.', 'The phone won’t stop ringing. Tomorrow there’s a TV interview.', 'El celular no para de sonar. Mañana hay entrevista en la tele.', 'Il telefono non smette di squillare. Domani c’è un’intervista in TV.', 'Le téléphone n’arrête pas de sonner. Demain, interview à la télé.'),
    depois_nao: X('Na saída do treino, a imprensa vai querer saber o que você achou.', 'After training, the press will want to know what you think.', 'A la salida del entrenamiento, la prensa va a querer saber qué te pareció.', 'All’uscita dall’allenamento la stampa vorrà sapere cosa ne pensi.', 'À la sortie de l’entraînement, la presse voudra savoir ce que tu en penses.'),
  };
  const fmtData = (d, dia) => { try { return Calendario.longo(d, dia); } catch (e) { return String(dia); } };

  function criar(C) {
    const api = C.api, M = C.M, T = C.T, t = C.t, dd = C.dd;
    const SL = () => { try { const b = C.SB(); return b && b.selecao ? b.selecao() : null; } catch (e) { return null; } };
    let cache = null, cacheT = 0, cacheDia = -1;
    function pendente() {
      const s = SL(); if (!s) return null;
      const d = dd(), agora = performance.now();
      if (cacheDia === (d.dia | 0) && agora - cacheT < 1500) return cache;
      cacheDia = d.dia | 0; cacheT = agora;
      try { cache = s.pendente(); } catch (e) { console.warn('[Seleção] pendente:', e); cache = null; }
      return cache;
    }
    const limpar = () => { cache = null; cacheT = 0; };
    // ---------------------------------------------------------------- (8.0.34) A CENA NA CASA DE VERDADE (pedido do Herick)
    //   A convocação é vista NA CASA QUE O JOGADOR TEM (metropole construirCasa: a quitinete do clube, o apartamento, a casa com quintal
    //   ou a mini-mansão), no sofá de verdade da sala, de frente para a TV de verdade (R.mtTV: a tela recebe o programa). Quem senta usa
    //   o assento do próprio sofá (R.assentos, tipo 'sofa'): a perna não atravessa mais nada. Quem mora junto é o mesmo boneco da rotina
    //   (falantesExtra.mtPar; a rotina do casaPar fica parada durante a cena: M.selCena). Para a noite da lista, a sala ganha as
    //   bandeirinhas, os balões e a bandeira no encosto do sofá (uma malha só, que sai junto com a casa).
    //   Os planos: a sala; a TV por cima do ombro; o técnico; a lista por posição (quem mora junto reage do jeito dele); na posição dele
    //   as reticências com a câmera fechando no rosto; os nomes; a reação (pula e abraça, ou fica de cabeça baixa e é consolado); a
    //   escolha; o celular tremendo no braço do sofá. Cada casa tem uma frase própria e cada par fala do seu jeito.
    const braco = (b, z, x, c) => { b.rotation.z = z; b.rotation.x = x; usarCotovelo(b, 0, c || 0); };
    const reto = (r) => { r.rotation.x = 0; r.rotation.z = 0; };
    const LIN_PAR = {   // [tenso, convocado, fora] (o que quem mora junto diz)
      lucia: [X('Lúcia aperta a sua mão: "Respira. Respira comigo."', 'Lúcia squeezes your hand: "Breathe. Breathe with me."', 'Lúcia te aprieta la mano: "Respira. Respira conmigo."', 'Lúcia ti stringe la mano: "Respira. Respira con me."', 'Lúcia serre ta main : « Respire. Respire avec moi. »'),
        X('Lúcia chora rindo: "Eu vou fazer um bolo com a sua camisa da seleção! Amarelo e verde!"', 'Lúcia laughs and cries: "I’m baking a cake with your national team shirt on it! Yellow and green!"', 'Lúcia llora riendo: "¡Voy a hacer una torta con tu camiseta de la selección! ¡Amarillo y verde!"', 'Lúcia piange ridendo: "Ti faccio una torta con la maglia della nazionale! Giallo e verde!"', 'Lúcia pleure en riant : « Je vais faire un gâteau avec ton maillot de la sélection ! Jaune et vert ! »'),
        X('Lúcia encosta a cabeça no seu ombro: "Eles erraram. E eu vou estar aqui quando eles perceberem."', 'Lúcia rests her head on your shoulder: "They got it wrong. And I’ll be here when they realize."', 'Lúcia apoya la cabeza en tu hombro: "Se equivocaron. Y voy a estar acá cuando se den cuenta."', 'Lúcia appoggia la testa sulla tua spalla: "Hanno sbagliato. E io sarò qui quando se ne accorgeranno."', 'Lúcia pose la tête sur ton épaule : « Ils se sont trompés. Et je serai là quand ils s’en rendront compte. »')],
      julia: [X('Júlia nem pisca: "Postura. Ombros para trás. Olha para a tela."', 'Júlia doesn’t blink: "Posture. Shoulders back. Eyes on the screen."', 'Júlia ni parpadea: "Postura. Hombros atrás. Mirá la pantalla."', 'Júlia non batte ciglio: "Postura. Spalle indietro. Guarda lo schermo."', 'Júlia ne cligne pas des yeux : « La posture. Les épaules en arrière. Regarde l’écran. »'),
        X('Júlia pula junto: "Eu falei que esse alongamento todo dia ia dar em alguma coisa!"', 'Júlia jumps with you: "I told you all that daily stretching would pay off!"', 'Júlia salta con vos: "¡Te dije que tanto estiramiento diario iba a dar resultado!"', 'Júlia salta con te: "Te l’avevo detto che tutto quello stretching quotidiano avrebbe pagato!"', 'Júlia saute avec toi : « Je t’avais dit que tous ces étirements finiraient par payer ! »'),
        X('Júlia segura o seu ombro: "Amanhã cedo a gente treina. Eu levo o café."', 'Júlia holds your shoulder: "We train early tomorrow. I’ll bring the coffee."', 'Júlia te agarra el hombro: "Mañana temprano entrenamos. Yo llevo el café."', 'Júlia ti tiene la spalla: "Domani presto ci alleniamo. Il caffè lo porto io."', 'Júlia te tient l’épaule : « Demain matin, on s’entraîne. J’apporte le café. »')],
      carla: [X('Carla abaixa o volume da pizzaria no celular: "Shh. Ninguém respira."', 'Carla turns down the pizzeria orders on her phone: "Shh. Nobody breathe."', 'Carla baja el volumen de la pizzería en el celular: "Shh. Que nadie respire."', 'Carla abbassa il volume della pizzeria sul telefono: "Shh. Nessuno respiri."', 'Carla baisse le son de la pizzeria sur son téléphone : « Chut. Personne ne respire. »'),
        X('Carla grita: "A pizza de hoje é por conta da casa! Para a cidade inteira!"', 'Carla shouts: "Tonight’s pizza is on the house! For the whole town!"', 'Carla grita: "¡La pizza de hoy invita la casa! ¡Para toda la ciudad!"', 'Carla urla: "La pizza di stasera la offre la casa! A tutta la città!"', 'Carla crie : « Ce soir, la pizza est offerte ! À toute la ville ! »'),
        X('Carla passa o braço por cima de você: "Técnico que não te chama não sabe o que perde. E nem sabe fazer pizza."', 'Carla puts her arm around you: "A coach who doesn’t call you doesn’t know what he’s missing. Can’t make pizza either."', 'Carla te pasa el brazo por encima: "El técnico que no te llama no sabe lo que se pierde. Y ni sabe hacer pizza."', 'Carla ti mette un braccio intorno: "Un ct che non ti chiama non sa cosa si perde. E non sa nemmeno fare la pizza."', 'Carla passe le bras autour de toi : « Un sélectionneur qui ne t’appelle pas ne sait pas ce qu’il rate. Et il ne sait pas faire de pizza. »')],
      rosa: [X('Rosa conta as batidas do seu coração no pulso: "Cento e vinte. Vai dar tudo certo."', 'Rosa counts your pulse: "A hundred and twenty. It’ll be fine."', 'Rosa te cuenta el pulso: "Ciento veinte. Va a salir todo bien."', 'Rosa ti conta il polso: "Centoventi. Andrà tutto bene."', 'Rosa compte ton pouls : « Cent vingt. Tout va bien se passer. »'),
        X('Rosa ri e chora ao mesmo tempo: "Agora eu tenho que cuidar de um jogador da seleção. Que responsabilidade!"', 'Rosa laughs and cries at once: "Now I have to look after a national team player. What a responsibility!"', 'Rosa ríe y llora a la vez: "Ahora tengo que cuidar a un jugador de la selección. ¡Qué responsabilidad!"', 'Rosa ride e piange insieme: "Adesso devo prendermi cura di un giocatore della nazionale. Che responsabilità!"', 'Rosa rit et pleure à la fois : « Maintenant je dois m’occuper d’un joueur de la sélection. Quelle responsabilité ! »'),
        X('Rosa segura a sua mão: "Isso dói agora. Mas eu já vi você se recuperar de coisa pior."', 'Rosa holds your hand: "This hurts now. But I’ve seen you recover from worse."', 'Rosa te toma la mano: "Esto duele ahora. Pero ya te vi recuperarte de cosas peores."', 'Rosa ti prende la mano: "Adesso fa male. Ma ti ho visto riprenderti da cose peggiori."', 'Rosa te prend la main : « Ça fait mal maintenant. Mais je t’ai vu te relever de pire. »')],
      joao: [X('João narra baixinho, como no rádio: "Atenção, ouvinte... é agora..."', 'João narrates under his breath, radio style: "Attention, listeners... here it comes..."', 'João narra bajito, como en la radio: "Atención, oyente... es ahora..."', 'João fa la radiocronaca sottovoce: "Attenzione, ascoltatori... ci siamo..."', 'João commente tout bas, comme à la radio : « Attention, chers auditeurs... c’est maintenant... »'),
        X('João grita como se fosse gol: "CONVOCAAAADO! CONVOCADO! Pode abrir o champanhe, ouvinte!"|João grita como se fosse gol: "CONVOCAAAADA! CONVOCADA! Pode abrir o champanhe, ouvinte!"', 'João yells like it’s a goal: "CALLED UUUP! CALLED UP! Pop the champagne, listeners!"|João yells like it’s a goal: "CALLED UUUP! CALLED UP! Pop the champagne, listeners!"', 'João grita como si fuera gol: "¡CONVOCAAAADO! ¡CONVOCADO! ¡Abran el champán, oyentes!"|João grita como si fuera gol: "¡CONVOCAAAADA! ¡CONVOCADA! ¡Abran el champán, oyentes!"', 'João urla come fosse un gol: "CONVOCAAAATO! CONVOCATO! Stappate lo champagne, ascoltatori!"|João urla come fosse un gol: "CONVOCAAAATA! CONVOCATA! Stappate lo champagne, ascoltatori!"', 'João hurle comme pour un but : « SÉLECTIONNÉÉÉ ! SÉLECTIONNÉ ! Sortez le champagne, chers auditeurs ! »|João hurle comme pour un but : « SÉLECTIONNÉÉÉE ! SÉLECTIONNÉE ! Sortez le champagne, chers auditeurs ! »'),
        X('João desliga a TV no meio da lista: "No meu programa, você seria o primeiro nome. Sempre."', 'João switches off the TV mid-list: "On my show, you’d be the first name. Always."', 'João apaga la tele en medio de la lista: "En mi programa, serías el primer nombre. Siempre."', 'João spegne la TV a metà lista: "Nel mio programma saresti il primo nome. Sempre."', 'João éteint la télé au milieu de la liste : « Dans mon émission, tu serais le premier nom. Toujours. »')],
      cadu: [X('Cadu conta nos dedos: "Três goleiros, nove zagueiros... faz a conta comigo..."', 'Cadu counts on his fingers: "Three keepers, nine defenders... do the math with me..."', 'Cadu cuenta con los dedos: "Tres arqueros, nueve defensores... hacé la cuenta conmigo..."', 'Cadu conta sulle dita: "Tre portieri, nove difensori... fai il conto con me..."', 'Cadu compte sur ses doigts : « Trois gardiens, neuf défenseurs... compte avec moi... »'),
        X('Cadu levanta você do chão: "Eu sabia! Fiz até a planilha! Cem por cento de chance!"', 'Cadu lifts you off the ground: "I knew it! I even made a spreadsheet! A hundred percent!"', 'Cadu te levanta del suelo: "¡Lo sabía! ¡Hasta hice la planilla! ¡Cien por ciento!"', 'Cadu ti solleva da terra: "Lo sapevo! Ho fatto pure il foglio di calcolo! Cento per cento!"', 'Cadu te soulève du sol : « Je le savais ! J’avais même fait un tableau ! Cent pour cent ! »'),
        X('Cadu fica quieto do seu lado: "Na próxima lista, a conta fecha. Eu vou estar aqui para conferir."', 'Cadu sits quietly beside you: "Next list, the numbers add up. I’ll be here to check."', 'Cadu se queda callado a tu lado: "En la próxima lista, la cuenta cierra. Voy a estar acá para revisarla."', 'Cadu resta in silenzio accanto a te: "Alla prossima lista i conti tornano. Io sarò qui a controllare."', 'Cadu reste silencieux à côté de toi : « À la prochaine liste, le compte sera bon. Je serai là pour vérifier. »')],
      violeta: [X('Violeta tapa os olhos com a franja: "Me avisa quando acabar. Ou quando começar a ficar bom."', 'Violet hides behind her bangs: “Tell me when it’s over. Or when it gets good.”', 'Violeta se tapa con el flequillo: "Avísame cuando termine. O cuando se ponga bueno."', 'Viola si nasconde dietro la frangia: “Dimmi quando finisce. O quando migliora.”', 'Violette se cache derrière sa frange : « Dis-moi quand c’est fini. Ou quand ça devient bien. »'),
        X('Violeta grita e o delineador escorre: "A SELEÇÃO! Eu vou usar amarelo! AMARELO! Olha o que você fez comigo!"', 'Violet screams, eyeliner running: “THE NATIONAL TEAM! I’ll wear yellow! YELLOW! Look what you did to me!”', 'Violeta grita y se le corre el delineador: "¡LA SELECCIÓN! ¡Voy a usar amarillo! ¡AMARILLO! ¡Mira lo que me hiciste!"', 'Viola urla e le cola l’eyeliner: “LA NAZIONALE! Mi vestirò di giallo! GIALLO! Guarda cosa mi hai fatto!”', 'Violette crie, l’eye-liner coule : « LA SÉLECTION ! Je vais porter du jaune ! DU JAUNE ! Regarde ce que tu m’as fait ! »'),
        X('Violeta não faz piada. Só segura a sua mão: "Eu também já recebi carta de recusa. A resposta boa veio depois."', 'Violet doesn’t joke. She just holds your hand: “I got a rejection letter once too. The good answer came later.”', 'Violeta no hace chistes. Solo te toma la mano: "A mí también me rechazaron. La buena respuesta vino después."', 'Viola non scherza. Ti tiene la mano: “Anch’io ho ricevuto un rifiuto. La risposta bella è arrivata dopo.”', 'Violette ne blague pas. Elle te tient la main : « Moi aussi j’ai reçu un refus. La bonne réponse est venue après. »')],
      indigo: [X('Índigo ajeita a sua gola duas vezes: "Seja qual for a lista, você já está bem apresentado."|Índigo ajeita a sua gola duas vezes: "Seja qual for a lista, você já está bem apresentada."', 'Indigo fixes your collar twice: “Whatever the list says, you’re already looking the part.”|Indigo fixes your collar twice: “Whatever the list says, you’re already looking the part.”', 'Índigo te arregla el cuello dos veces: "Sea cual sea la lista, ya estás a la altura."|Índigo te arregla el cuello dos veces: "Sea cual sea la lista, ya estás a la altura."', 'Indaco ti sistema il colletto due volte: “Qualunque sia la lista, sei già all’altezza.”|Indaco ti sistema il colletto due volte: “Qualunque sia la lista, sei già all’altezza.”', 'Indigo arrange ton col deux fois : « Quelle que soit la liste, tu es déjà à la hauteur. »|Indigo arrange ton col deux fois : « Quelle que soit la liste, tu es déjà à la hauteur. »'),
        X('Índigo tira os óculos e chora sem esconder: "Verde e amarelo... vou fazer isso funcionar. Por você eu faço qualquer combinação."', 'Indigo takes off his glasses and cries openly: “Green and yellow... I’ll make it work. For you, any combination.”', 'Índigo se quita los lentes y llora sin esconderse: "Verde y amarillo... lo haré funcionar. Por ti, cualquier combinación."', 'Indaco si toglie gli occhiali e piange: “Verde e giallo... lo farò funzionare. Per te, qualsiasi abbinamento.”', 'Indigo ôte ses lunettes et pleure sans se cacher : « Vert et jaune... je ferai marcher ça. Pour toi, n’importe quel mélange. »'),
        X('Índigo senta do seu lado: "Eu ouvi \'não\' por anos. Sempre da minha própria boca. O deles tem conserto."', 'Indigo sits beside you: “I heard ‘no’ for years. Always from my own mouth. Theirs can be mended.”', 'Índigo se sienta a tu lado: "Oí \'no\' durante años. Siempre de mi boca. El de ellos tiene arreglo."', 'Indaco si siede accanto a te: “Ho sentito ‘no’ per anni. Sempre dalla mia bocca. Il loro si può riparare.”', 'Indigo s’assied près de toi : « J’ai entendu “non” pendant des années. De ma propre bouche. Le leur se répare. »')],
      breno: [X('Breno anda em círculos: "Eu não tô nervoso. O chão é que tá. Fala logo, moço da TV!"', 'Breno paces in circles: “I’m not nervous. The floor is. Come on, TV guy, say it!”', 'Breno camina en círculos: "No estoy nervioso. El piso está nervioso. ¡Habla de una vez, señor de la tele!"', 'Breno cammina in cerchio: “Non sono nervoso. È il pavimento. Dai, signore della tv, parla!”', 'Breno tourne en rond : « Je ne suis pas nerveux. C’est le sol. Allez, monsieur de la télé, parlez ! »'),
        X('Breno ergue você no ombro e corre pela sala: "É DELA! A VAGA É DELA! EU SABIA! Cuidado com o lustre!"', 'Breno lifts you on his shoulder and runs around the room: “SHE’S IN! SHE’S IN! I KNEW IT! Watch the lamp!”', 'Breno te sube al hombro y corre por la sala: "¡ES SUYA! ¡LA PLAZA ES SUYA! ¡LO SABÍA! ¡Cuidado con la lámpara!"', 'Breno ti carica in spalla e corre per la sala: “È SUO! IL POSTO È SUO! LO SAPEVO! Attenta al lampadario!”', 'Breno te hisse sur son épaule et court dans le salon : « ELLE Y EST ! ELLE Y EST ! JE LE SAVAIS ! Attention au lustre ! »'),
        X('Breno senta no chão do seu lado e não diz nada. Depois: "Amanhã às sete eu treino com você. Se quiser. Se não quiser, eu fico aqui."', 'Breno sits on the floor beside you in silence. Then: “Tomorrow at seven I’ll train with you. If you want. If not, I’ll stay right here.”', 'Breno se sienta en el piso a tu lado y calla. Después: "Mañana a las siete entreno contigo. Si quieres. Si no, me quedo aquí."', 'Breno si siede per terra accanto a te in silenzio. Poi: “Domani alle sette mi alleno con te. Se vuoi. Se no, resto qui.”', 'Breno s’assied par terre près de toi, en silence. Puis : « Demain à sept heures, je m’entraîne avec toi. Si tu veux. Sinon, je reste là. »')],
    };
    const LIN_CASA = [   // a frase de cada casa (o nível dela: metro.casa)
      X('Na quitinete do clube, a TV de tubo é a mais importante da cidade hoje.', 'In the club’s little studio flat, the old tube TV is the most important one in the city tonight.', 'En el monoambiente del club, la tele de tubo es la más importante de la ciudad hoy.', 'Nel monolocale del club, la vecchia TV a tubo oggi è la più importante della città.', 'Dans le studio du club, la vieille télé cathodique est la plus importante de la ville aujourd’hui.'),
      X('No apartamento do centro, a cidade lá fora some. Só existe a TV.', 'In the downtown flat, the city outside disappears. There’s only the TV.', 'En el departamento del centro, la ciudad de afuera desaparece. Solo existe la tele.', 'Nell’appartamento in centro la città fuori sparisce. Esiste solo la TV.', 'Dans l’appartement du centre, la ville dehors disparaît. Il n’y a plus que la télé.'),
      X('Na casa com quintal, até o vizinho baixou o som para ouvir a lista.', 'In the house with the yard, even the neighbour turned the music down to hear the list.', 'En la casa con patio, hasta el vecino bajó la música para escuchar la lista.', 'Nella casa con il giardino, perfino il vicino ha abbassato la musica per sentire la lista.', 'Dans la maison avec jardin, même le voisin a baissé la musique pour entendre la liste.'),
      X('Na mansão, a TV gigante nunca pareceu tão pequena.', 'In the mansion, the giant TV has never looked so small.', 'En la mansión, la tele gigante nunca pareció tan chica.', 'Nella villa, la TV gigante non è mai sembrata così piccola.', 'Dans la villa, la télé géante n’a jamais paru aussi petite.'),
    ];
    const TXC = {
      sozTenso: X('Você se inclina para a frente. As mãos suam.', 'You lean forward. Your hands are sweating.', 'Te inclinás hacia adelante. Te transpiran las manos.', 'Ti sporgi in avanti. Le mani sudano.', 'Tu te penches en avant. Tes mains sont moites.'),
      sozSim: X('Você pula do sofá sozinho e grita para a sala vazia. A sala vazia nunca foi tão cheia.|Você pula do sofá sozinha e grita para a sala vazia. A sala vazia nunca foi tão cheia.', 'You jump off the sofa alone and shout at the empty room. The empty room has never felt so full.|You jump off the sofa alone and shout at the empty room. The empty room has never felt so full.', 'Saltás del sofá solo y le gritás a la sala vacía. La sala vacía nunca estuvo tan llena.|Saltás del sofá sola y le gritás a la sala vacía. La sala vacía nunca estuvo tan llena.', 'Salti dal divano da solo e urli alla stanza vuota. La stanza vuota non è mai stata così piena.|Salti dal divano da sola e urli alla stanza vuota. La stanza vuota non è mai stata così piena.', 'Tu sautes du canapé tout seul et tu cries dans le salon vide. Le salon vide n’a jamais été aussi plein.|Tu sautes du canapé toute seule et tu cries dans le salon vide. Le salon vide n’a jamais été aussi plein.'),
      sozNao: X('A lista acaba. Você fica olhando para o teto, sem ver nada.', 'The list ends. You stare at the ceiling, seeing nothing.', 'La lista termina. Te quedás mirando el techo, sin ver nada.', 'La lista finisce. Resti a fissare il soffitto, senza vedere niente.', 'La liste se termine. Tu fixes le plafond sans rien voir.'),
      tvAbre: X('Ao vivo da sede da Confederação: a lista do técnico.', 'Live from the Federation headquarters: the coach’s list.', 'En vivo desde la sede de la Confederación: la lista del técnico.', 'In diretta dalla sede della Federazione: la lista del ct.', 'En direct du siège de la Fédération : la liste du sélectionneur.'),
      faixa: X('AO VIVO DA SEDE DA CONFEDERAÇÃO · A LISTA DO TÉCNICO · ', 'LIVE FROM THE FEDERATION HQ · THE COACH’S LIST · ', 'EN VIVO DESDE LA SEDE DE LA CONFEDERACIÓN · LA LISTA DEL TÉCNICO · ', 'IN DIRETTA DALLA SEDE DELLA FEDERAZIONE · LA LISTA DEL CT · ', 'EN DIRECT DU SIÈGE DE LA FÉDÉRATION · LA LISTE DU SÉLECTIONNEUR · '),
      depSim: X('Amanhã cedo, a TV quer você no estúdio.', 'Tomorrow morning, the TV wants you in the studio.', 'Mañana temprano, la tele te quiere en el estudio.', 'Domattina la TV ti vuole in studio.', 'Demain matin, la télé te veut sur son plateau.'),
      celular: X('O celular começa a tremer no braço do sofá e não para mais.', 'The phone starts buzzing on the sofa arm and doesn’t stop.', 'El celular empieza a vibrar en el brazo del sofá y no para más.', 'Il telefono comincia a vibrare sul bracciolo del divano e non si ferma più.', 'Le téléphone se met à vibrer sur l’accoudoir et ne s’arrête plus.'),
    };
    // a TV: um canvas 256 x 144 (os pixels grandes), redesenhado umas 8 vezes por segundo só durante a cena
    function novaTV(tela, emb) {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 144; const g = cv.getContext('2d');
      const tex = new THREE.CanvasTexture(cv); tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.LinearFilter;
      const mat0 = tela.material, mat = new THREE.MeshBasicMaterial({ map: tex }); tela.material = mat;
      const E = { titulo: '', pos: '', nomes: [], destaque: null, suspense: false, fala: false, tt: 0, ver: true };
      const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      function pintar(dt) {
        E.tt += dt || 0; const tt = E.tt;
        if (E.off) { px(0, 0, 256, 144, '#07080b'); px(20, 12, 60, 3, 'rgba(255,255,255,0.06)'); tex.needsUpdate = true; return; }   // desligada (o João desliga no meio da lista)
        const gr = g.createLinearGradient(0, 0, 0, 144); gr.addColorStop(0, '#0b2350'); gr.addColorStop(1, '#06142e'); g.fillStyle = gr; g.fillRect(0, 0, 256, 144);
        for (let i = 0; i < 9; i++) px(i * 30 + ((tt * 6) % 30), 26, 1, 96, 'rgba(255,255,255,0.05)');   // o estúdio: as linhas do fundo andando devagar
        px(0, 0, 256, 22, '#1f8a3a'); px(0, 20, 256, 2, '#f2d02a');                        // a faixa de cima: AO VIVO e o título
        if (Math.floor(tt * 2) % 2 === 0 || !E.ver) px(4, 5, 7, 7, '#ff3040'); g.font = 'bold 9px monospace'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText(T(TX.tvAoVivo), 14, 9);
        g.font = 'bold 9px monospace'; g.fillStyle = '#f2d02a'; g.fillText((E.titulo || '').toUpperCase().slice(0, 30), 74, 9);
        // o técnico na tribuna: o terno, a cabeça, a boca mexendo quando fala; o escudo da seleção na frente da tribuna
        const cx = 50; px(cx - 13, 52, 26, 30, '#2a2f3a'); px(cx - 3, 52, 6, 12, '#f4f4f0'); px(cx - 1, 54, 2, 9, '#c8352b'); px(cx - 8, 34, 16, 18, '#b07a52'); px(cx - 8, 32, 16, 5, '#3a2a1e'); px(cx - 5, 40, 3, 2, '#1c1c1f'); px(cx + 2, 40, 3, 2, '#1c1c1f');
        const boca = E.fala && Math.floor(tt * 9) % 2 === 0; px(cx - 3, 46, 6, boca ? 3 : 1, '#5a2a22');
        px(cx - 22, 74, 44, 44, '#d8d8dc'); px(cx - 22, 74, 44, 3, '#f4f4f0'); px(cx - 1, 66, 2, 8, '#2a2a2e'); px(cx - 3, 64, 6, 3, '#2a2a2e');   // a tribuna e o microfone
        if (emb) { const L = emb.px.split('|'); for (let y = 0; y < L.length; y++) for (let x = 0; x < L[y].length; x++) { const ch = L[y][x]; if (ch === '.') continue; const i = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(ch); px(cx - 16 + x, 80 + y * 1, 1, 1, emb.pal[i] || '#888'); } }
        // o quadro da lista
        px(100, 30, 150, 92, 'rgba(4,12,30,0.82)'); px(100, 30, 150, 14, '#f2d02a'); g.fillStyle = '#0b2350'; g.font = 'bold 9px monospace'; g.fillText((E.pos || '').toUpperCase(), 105, 37);
        g.font = '9px monospace';
        if (E.suspense && !E.nomes.length) { const n = 1 + (Math.floor(tt * 3) % 3); g.fillStyle = '#f4f4f0'; g.font = 'bold 16px monospace'; g.fillText('.'.repeat(n), 160, 80); }
        E.nomes.slice(0, 9).forEach((nmn, i) => { const y = 50 + i * 8, voce = E.destaque && nmn === E.destaque; if (voce) { px(102, y - 4, 146, 8, Math.floor(tt * 4) % 2 ? '#f2d02a' : '#ffe680'); g.fillStyle = '#0b2350'; } else g.fillStyle = '#e8eef8'; g.fillText(nmn.slice(0, 26), 106, y); });
        px(0, 126, 256, 18, '#0a1a3a'); px(0, 126, 256, 1, '#f2d02a'); g.fillStyle = '#f4f4f0'; g.font = '8px monospace';   // a faixa de baixo correndo
        const fx = T(TXC.faixa).repeat(3), w = g.measureText(T(TXC.faixa)).width || 200; g.fillText(fx, -((tt * 30) % w), 135);
        tex.needsUpdate = true;
      }
      pintar(0);
      let ult = performance.now(); const id = setInterval(() => { const a = performance.now(); pintar((a - ult) / 1000); ult = a; }, 125);
      return { E, pintar, fim: () => { clearInterval(id); try { tela.material = mat0; mat.dispose(); tex.dispose(); } catch (e) { /* a casa já saiu */ } } };
    }
    // a decoração da noite da lista: bandeirinhas na parede da TV, balões ao lado do rack, a bandeira no encosto do sofá, o celular no braço
    function decorar(R, o) {
      const g = new api.Geo(), { f, sd, tv, mid, braco: bz } = o, P = (a, b, y) => [tv.x - f[0] * a + sd[0] * b, y, tv.z - f[1] * a + sd[1] * b];
      const n0 = [-f[0], 0, -f[1]];
      for (let i = 0; i < 14; i++) {                                     // as bandeirinhas: um varal com 14 triângulos, a corda caindo no meio
        const b0 = -1.6 + i * 0.23, y0 = 2.05 - 0.18 * Math.sin((i + 0.5) / 14 * Math.PI), c = i % 2 ? '#f2d02a' : '#1f8a3a';
        g.tri(P(-0.24, b0, y0), P(-0.24, b0 + 0.2, y0), P(-0.24, b0 + 0.1, y0 - 0.2), c, n0);   // (P: a para o lado do sofá; negativo vai para a parede)
      }
      for (const [s, cs] of [[1, ['#1f8a3a', '#f2d02a', '#2a64b8']], [-1, ['#f2d02a', '#1f8a3a', '#f4f4f0']]]) {   // os balões, presos no rack (cubos girados, a fita até o chão)
        const bx0 = s * (o.rack / 2 + 0.45); cs.forEach((c, i) => { const [x, , z] = P(-0.12, bx0 + (i - 1) * 0.12, 0); const y = 1.3 + i * 0.17; g.box(0.11, 0.15, 0.11, c, x, y, z); g.box(0.15, 0.09, 0.15, c, x, y + 0.03, z); g.box(0.03, 0.03, 0.03, c, x, y - 0.03, z); g.box(0.008, y - 0.03, 0.008, '#f4f4f0', x, 0, z); });   // (o balão: duas caixas cruzadas e o nó)
      }
      const fl = (a, b, w, h, d, c, y) => { const x = mid.x - f[0] * a + sd[0] * b, z = mid.z - f[1] * a + sd[1] * b; g.box(Math.abs(f[0]) > 0.5 ? d : w, h, Math.abs(f[0]) > 0.5 ? w : d, c, x, y, z); };
      fl(0.52, 0, 1.2, 0.58, 0.015, '#1f8a3a', 0.3); fl(0.535, 0, 0.8, 0.12, 0.012, '#f2d02a', 0.53); fl(0.535, 0, 0.56, 0.24, 0.012, '#f2d02a', 0.47); fl(0.535, 0, 0.3, 0.36, 0.012, '#f2d02a', 0.41); fl(0.545, 0, 0.2, 0.2, 0.012, '#2a64b8', 0.49);   // a bandeira pendurada atrás do encosto (o losango em faixas)
      fl(0.36, 0, 1.2, 0.012, 0.3, '#1f8a3a', 0.902);                   // a dobra da bandeira por cima do encosto
      const m = g.malha(api.MAT); R.grupo.add(m);
      const gc = new api.Geo(); gc.box(0.08, 0.012, 0.15, '#1c1c1f', bz.x, 0.625, bz.z); const cel = gc.malha(api.MAT); R.grupo.add(cel);   // o celular no braço do sofá
      const tl = new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.13), new THREE.MeshBasicMaterial({ color: 0x2a3448 })); tl.rotation.x = -Math.PI / 2; tl.position.set(bz.x, 0.638, bz.z); R.grupo.add(tl);
      return { cel, tl, bz };
    }
    // as poses (por cima do sentado/em pé do cidade.js: a pose só mexe nos braços, na cabeça e no corpo)
    const POSE = {
      assiste: (A, m, r) => { reto(r); braco(m.bracoE, 0.45, 0.12, 0.95); braco(m.bracoD, 0.45, -0.12, 0.95); usarCabeca(m, 0); m.corpo.rotation.z = 0; },
      tenso: (A, m, r) => { reto(r); m.corpo.rotation.z = -0.12; braco(m.bracoE, 0.6, -0.22, 2.1); braco(m.bracoD, 0.6, 0.22, 2.1); usarCabeca(m, 0.1); },   // (as mãos juntas na frente da boca)
      seguraBraco: (lado) => (A, m, r) => { reto(r); m.corpo.rotation.z = -0.1; const b = lado > 0 ? m.bracoD : m.bracoE; braco(b, 0.75, lado > 0 ? -0.75 : 0.75, 0.5); braco(lado > 0 ? m.bracoE : m.bracoD, 0.45, lado > 0 ? 0.12 : -0.12, 0.95); usarCabeca(m, 0.08); },
      pula: (y0) => (A, m, r, dt) => { A.tT = (A.tT || 0) + dt; reto(r); r.position.y += Math.abs(Math.sin(A.tT * 6.5)) * 0.3; const k = Math.sin(A.tT * 6) * 0.2; braco(m.bracoE, 2.85 + k, 0.45, 0.1); braco(m.bracoD, 2.85 - k, -0.45, 0.1); usarCabeca(m, 0.3); },
      soco: (A, m, r, dt) => { A.tT = (A.tT || 0) + dt; reto(r); const k = Math.abs(Math.sin(A.tT * 5)); braco(m.bracoD, 2.6 + k * 0.3, -0.25, 0.4 + k * 0.6); braco(m.bracoE, 0.6, 0.35, 1.6); usarCabeca(m, 0.35); r.position.y += k * 0.08; },
      abraco: (A, m, r, dt) => { A.tT = (A.tT || 0) + dt; reto(r); braco(m.bracoE, 0.95, -0.5, 0.7); braco(m.bracoD, 0.95, 0.5, 0.7); usarCabeca(m, 0.05); r.position.y += Math.abs(Math.sin(A.tT * 4)) * 0.05; },
      triste: (A, m, r) => { reto(r); m.corpo.rotation.z = -0.3; braco(m.bracoE, 0.95, 0.12, 1.75); braco(m.bracoD, 0.95, -0.12, 1.75); usarCabeca(m, -0.5); },
      largado: (A, m, r) => { reto(r); m.corpo.rotation.z = 0.16; braco(m.bracoE, 0.2, 0.5, 0.15); braco(m.bracoD, 0.2, -0.5, 0.15); usarCabeca(m, 0.42); },   // (jogado no sofá, os braços caídos, olhando para o teto)
      consola: (lado) => (A, m, r) => { reto(r); m.corpo.rotation.z = -0.08; const b = lado > 0 ? m.bracoD : m.bracoE; braco(b, 1.05, lado > 0 ? -1.2 : 1.2, 0.55); braco(lado > 0 ? m.bracoE : m.bracoD, 0.45, lado > 0 ? 0.12 : -0.12, 0.95); usarCabeca(m, -0.15); },
      celular: (A, m, r) => { reto(r); braco(m.bracoD, 1.2, 0.2, 1.9); braco(m.bracoE, 0.45, 0.12, 0.95); usarCabeca(m, -0.3); },
    };
    // (8.0.34) O MUNDO MUDA DEPOIS: quem já foi convocado ganha, no rack da TV de casa, a bandeirinha da seleção num pé (e a taça em
    //   miniatura, se a seleção ganhou um título com ele no elenco). Uma malha só, montada quando ele entra em casa (metropole entrou).
    function marcarCasa(R) {
      const s0 = SL(), tela = R && R.mtTV; if (!s0 || !tela) return; const E0 = s0.E(); if (!((E0.conv | 0) > 0)) return;
      const a = tela.rotation.y - Math.PI / 2, f = [-Math.cos(a), Math.sin(a)], sd = [-f[1], f[0]], crt = tela.geometry && tela.geometry.parameters && tela.geometry.parameters.width < 0.6;
      const nv = Math.max(0, Math.min(3, C.mt().casa | 0)), rack = nv === 0 ? 1.2 : nv === 3 ? 2.2 : 1.8, ta = crt ? 0.232 : 0.033, off = crt ? 0.45 : rack / 2 - 0.22;
      const rx = tela.position.x + f[0] * ta, rz = tela.position.z + f[1] * ta, x = rx + sd[0] * off, z = rz + sd[1] * off, y0 = 0.48, g = new api.Geo();
      const lado = (w, h, d, c, dx, y, dz) => g.box(Math.abs(f[0]) > 0.5 ? d : w, h, Math.abs(f[0]) > 0.5 ? w : d, c, x + sd[0] * dx + f[0] * dz, y, z + sd[1] * dx + f[1] * dz);
      lado(0.1, 0.02, 0.1, '#3a3a40', 0, y0, 0); lado(0.012, 0.34, 0.012, '#c9ced4', 0, y0 + 0.02, 0);   // o pé e o mastro
      lado(0.2, 0.13, 0.008, '#1f8a3a', 0.1, y0 + 0.22, 0); lado(0.12, 0.07, 0.01, '#f2d02a', 0.1, y0 + 0.25, 0); lado(0.05, 0.05, 0.012, '#2a64b8', 0.1, y0 + 0.26, 0);   // a bandeira
      if ((E0.titulos || []).length) { const dx = crt ? -0.9 : -0.18; lado(0.08, 0.03, 0.08, '#3a3a40', dx, y0, 0); lado(0.03, 0.08, 0.03, '#e8c040', dx, y0 + 0.03, 0); lado(0.1, 0.09, 0.08, '#e8c040', dx, y0 + 0.11, 0); lado(0.07, 0.03, 0.06, '#f2d860', dx, y0 + 0.2, 0); }   // a taça
      R.grupo.add(g.malha(api.MAT));
    }
    async function cenaCasa(W) {
      const s0 = SL(), R0 = s0.resumoJanela(W), conv = !!s0.st(W).conv, L = R0.lista || {}, pos = s0.posJ(), tor = ['mundial', 'america', 'euro', 'ouro'].includes(R0.tipo);
      const nomeEu = (() => { try { return s0.nomeJ(); } catch (e) { return (typeof PERSONAGEM !== 'undefined' && (PERSONAGEM.apelido || PERSONAGEM.nome)) || T('Você'); } })();
      const ORD = ['GK', 'DEF', 'MID', 'FWD'], lista = (p) => (L[p] || []).map((n) => (n === '__voce' ? nomeEu : n));
      const S = api.S, s = S(), J = s.jog;
      await api.preto(true, 400);
      try { await C.fechar(); } catch (e) { /* nada */ }
      try { C.mt().onde = 'casa'; } catch (e) { /* nada */ }
      // (8.0.51, defeito que o Herick mostrou: a legenda dizia "Lúcia do lado" e ela não estava no sofá) A lista saía no horário do
      //   trabalho de quem mora junto: a casa entrava sem ela (a rotina do casaPar some com quem está no expediente), mas o boneco ainda
      //   existia e a cena contava com ele. A regra dele: "se tiver conflito entre o NPC estar trabalhando ou ver a convocação do jogador,
      //   o NPC tem que estar junto com o jogador". Então, antes de entrar em casa, ela/ele tira folga hoje (casaPar.folga: o mesmo
      //   "faltou hoje" de quando chega em casa junto com o jogador no horário do trabalho) e passa o resto do dia em casa.
      try { const p0 = C.parCasa(); if (p0 && M.casaPar && M.casaPar.folga) M.casaPar.folga(p0.id); } catch (e) { /* sem a rotina de casa */ }
      M.selCena = true;
      await api.entrarEm({ nome: 'mtCasa', x: J.x - 0.4, z: J.z, sai: 0 });
      await api.preto(true, 0);
      const R = s.dentro, tela = R && R.mtTV;
      s.modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ } try { api.esconderHud(true); } catch (e) { /* nada */ }
      // o sofá de frente para a TV: os dois lugares do meio (o mais perto do eixo da TV)
      const tvp = tela ? tela.position : null;
      const sofa = tvp ? (R.assentos || []).filter((a) => a.tipo === 'sofa' && a.fx * (tvp.x - a.x) + a.fz * (tvp.z - a.z) > 1.0) : [];
      if (!tvp || !sofa.length) { M.selCena = false; return false; }
      const f = [sofa[0].fx, sofa[0].fz], sd = [-f[1], f[0]], u = (a) => sd[0] * (a.x - tvp.x) + sd[1] * (a.z - tvp.z);
      const ls = sofa.filter((a) => a.fx === f[0] && a.fz === f[1]).sort((a, b) => u(a) - u(b));
      let i0 = 0, melhor = 1e9; for (let i = 0; i + 1 < ls.length; i++) { const v = Math.abs(u(ls[i]) + u(ls[i + 1])); if (v < melhor) { melhor = v; i0 = i; } }
      const qEu = ls[i0], qPar = ls[i0 + 1] || null, yaw = Math.atan2(-f[1], f[0]);
      const parX = M.forcaPar === false ? null : s.falantesExtra && s.falantesExtra.mtPar ? s.falantesExtra.mtPar : null, PA = parX && qPar && !(M.casaPar && M.casaPar._P && M.casaPar._P.fora) ? parX.A : null;   // (8.0.51) se mesmo assim estiver fora (sumido), a cena e a legenda são as de quem vê sozinho
      const pc = PA ? (C.parCasa() || { id: 'lucia', nome: parX.nome }) : null, lin = pc ? LIN_PAR[pc.id] || LIN_PAR.lucia : null;
      const mid = PA ? { x: (qEu.x + qPar.x) / 2, z: (qEu.z + qPar.z) / 2 } : { x: qEu.x, z: qEu.z };
      const lado = 1;                                                    // (quem mora junto senta do lado +sd: o braço que alcança o jogador é o esquerdo dele)
      const sentar = (A, q, pose) => { A.rota = null; A.andando = false; A.correndo = false; A.x = q.x; A.z = q.z; A.y = 0; A.sentado = true; A.assento = q.h || 0.46; A.yaw = A.yawAlvo = yaw; A.tT = 0; A.poseFn = pose; if (A.m) { A.m.raiz.visible = true; } if (A.blob) A.blob.visible = true; };
      const dePe = (A, x, z, yw, pose) => { A.rota = null; A.andando = false; A.sentado = false; A.assento = 0; A.x = x; A.z = z; A.y = 0; A.yaw = A.yawAlvo = yw; A.tT = 0; A.poseFn = pose; };
      const tipo0 = PA ? PA.tipo : null; sentar(J, qEu, POSE.assiste); if (PA) sentar(PA, qPar, POSE.assiste);
      const larg = tela.geometry && tela.geometry.parameters ? tela.geometry.parameters.width : 0.82, nv = Math.max(0, Math.min(3, C.mt().casa | 0));
      const ladoSofa = ls[ls.length - 1], wl = ls.length > 1 ? Math.abs(u(ls[1]) - u(ls[0])) : 0.8, ba = 0.09 + wl / 2, bz = { x: ladoSofa.x + sd[0] * ba - f[0] * 0.08, z: ladoSofa.z + sd[1] * ba - f[1] * 0.08 };   // o braço do sofá do lado de quem mora junto
      let emb = null; try { emb = s0.SM.emblema('bra', 'BRA', 5); } catch (e) { /* sem escudo */ }
      const tv = novaTV(tela, emb), deco = decorar(R, { f, sd, tv: tvp, mid, braco: bz, rack: nv === 0 ? 1.2 : nv === 3 ? 2.2 : 1.8 });
      tv.E.titulo = tor ? T(R0.nome) + ' ' + R0.ano : T(TX.tvConv);
      // as câmeras (todas a partir do sofá e da TV: valem para as quatro casas)
      const lim = R.lim || { x0: -50, x1: 50, z0: -50, z1: 50 }, dentro = (x, z) => [Math.max(lim.x0 + 0.3, Math.min(lim.x1 - 0.3, x)), Math.max(lim.z0 + 0.3, Math.min(lim.z1 - 0.3, z))];
      const ponto = (b, a, l, y) => { const [x, z] = dentro(b.x + f[0] * a + sd[0] * l, b.z + f[1] * a + sd[1] * l); return { x, y, z }; };
      const cam = (p, alvo) => api.camCena({ px: p.x, py: p.y, pz: p.z, tx: alvo.x, ty: alvo.y, tz: alvo.z });
      const camMove = (p0, p1, a0, a1, seg) => { const t0 = performance.now(), ease = (k) => k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k; api.camCena(() => { const k = ease(Math.min(1, (performance.now() - t0) / (seg * 1000))); return { px: lerp(p0.x, p1.x, k), py: lerp(p0.y, p1.y, k), pz: lerp(p0.z, p1.z, k), tx: lerp(a0.x, a1.x, k), ty: lerp(a0.y, a1.y, k), tz: lerp(a0.z, a1.z, k) }; }); };
      const dTv = Math.hypot(tvp.x - mid.x, tvp.z - mid.z);
      const CAM = {
        sala: () => cam(ponto(mid, dTv - 0.5, 1.9, 1.85), { x: mid.x + f[0] * 0.2, y: 0.75, z: mid.z + f[1] * 0.2 }),
        ombro: () => cam(ponto(mid, -1.3, 1.25, 1.9), { x: tvp.x, y: tvp.y - 0.1, z: tvp.z }),   // por trás e do lado do sofá: as cabeças embaixo, a TV no meio
        tv: () => cam(ponto(tvp, -(larg * 0.95 + 0.2), 0, tvp.y + 0.03), { x: tvp.x, y: tvp.y, z: tvp.z }),
        dupla: () => cam(ponto(mid, 2.05, 0.3, 1.3), { x: mid.x, y: 0.95, z: mid.z }),
        frente: () => cam(ponto(mid, Math.min(dTv - 0.7, 3.2), 1.3, 1.55), { x: mid.x + f[0] * 0.6, y: 1.0, z: mid.z + f[1] * 0.6 }),
      };
      const rosto = (q, seg) => camMove(ponto(q, 2.0, -0.95, 1.35), ponto(q, 1.05, -0.6, 1.3), { x: q.x, y: 1.15, z: q.z }, { x: q.x, y: 1.22, z: q.z }, seg);   // (a câmera fecha devagar no rosto)
      const leg = (txt) => C.legenda(txt || '');
      let escolha = null;
      const roda = async () => {
        CAM.sala(); leg(pc ? t(TX.abreJunto, pc.nome) : tor ? t(TX.abreFinal, T(R0.nome)) : T(TX.abre));
        await api.esperar(80); await api.preto(false, 450); await api.esperar(4200);
        CAM.ombro(); leg(t(LIN_CASA[nv])); tv.E.fala = true; await api.esperar(3600);
        CAM.tv(); leg(T(TX.tecnico)); await api.esperar(2400);
        for (const p of ORD) {
          const nomes = lista(p), sua = p === pos, rot = T(TX['pos_' + p]);
          tv.E.pos = rot; tv.E.nomes = []; tv.E.destaque = null;
          if (sua) {
            tv.E.suspense = true; tv.E.fala = false; leg(t(TX.suspense, rot));
            J.poseFn = POSE.tenso; if (PA) PA.poseFn = POSE.seguraBraco(-lado);
            rosto(qEu, 2.8); await api.esperar(2900);
            if (PA && lin) { CAM.dupla(); leg(t(lin[0])); await api.esperar(2600); } else { leg(t(TXC.sozTenso)); await api.esperar(1400); }
            tv.E.fala = true; CAM.tv();
            for (const nmn of nomes) { tv.E.nomes.push(nmn); if (conv && nmn === nomeEu) tv.E.destaque = nomeEu; await api.esperar(conv && nmn === nomeEu ? 900 : 420); }
            leg(t(TX.lista, rot, nomes.join(', '))); tv.E.suspense = false;
            await api.esperar(1600);
          } else {
            if (p === 'MID' && pos === 'FWD' && PA) { CAM.dupla(); J.poseFn = POSE.tenso; } else if (p === 'DEF') CAM.ombro(); else CAM.tv();
            for (const nmn of nomes) { tv.E.nomes.push(nmn); await api.esperar(260); }
            leg(t(TX.lista, rot, nomes.join(', '))); await api.esperar(1500);
          }
        }
        tv.E.fala = false;
        // a reação
        const fr = { x: mid.x + f[0] * 0.62, z: mid.z + f[1] * 0.62 };
        if (conv) {
          if (PA) {
            dePe(J, fr.x - sd[0] * 0.35, fr.z - sd[1] * 0.35, yaw, POSE.pula()); dePe(PA, fr.x + sd[0] * 0.35, fr.z + sd[1] * 0.35, yaw, POSE.pula());   // (de frente para a TV)
            CAM.frente(); leg(t(TX.chamado, nomeEu)); await api.esperar(2600);
            const yJ = Math.atan2(-sd[1], sd[0]);                              // um de frente para o outro (o jogador olha para +sd)
            dePe(J, fr.x - sd[0] * 0.22, fr.z - sd[1] * 0.22, yJ, POSE.abraco); dePe(PA, fr.x + sd[0] * 0.22, fr.z + sd[1] * 0.22, yJ + Math.PI, POSE.abraco);
            cam(ponto(fr, Math.min(dTv - 0.8, 2.4), 0.5, 1.6), { x: fr.x, y: 1.3, z: fr.z }); leg(t(lin[1])); await api.esperar(3600);   // (de frente para os dois, um pouco de lado: os dois rostos de perfil)   (8.1.4: este comando estava dentro do comentário)
          } else {
            dePe(J, fr.x, fr.z, yaw, POSE.pula()); CAM.frente(); leg(t(TX.chamado, nomeEu)); await api.esperar(2600);
            J.poseFn = POSE.soco; leg(t(TXC.sozSim)); await api.esperar(3000);
          }
        } else {
          J.poseFn = POSE.triste; CAM.dupla();
          if (PA) { PA.poseFn = POSE.consola(-lado); PA.yaw = PA.yawAlvo = yaw + 0.3; leg(T(TX.fora)); await api.esperar(2600); leg(t(lin[2])); if (pc.id === 'joao') tv.E.off = true; await api.esperar(3800); }
          else { leg(T(TX.fora)); await api.esperar(2600); J.poseFn = POSE.largado; leg(t(TXC.sozNao)); await api.esperar(3000); }
        }
        // a escolha da reação (com a cena parada atrás)
        const ops = conv ? ['sonho', 'trabalho', 'demorou'] : ['tempo', 'respeito', 'perdem'];
        let i = 0; try { i = await Escolha.mostrar(T(TX.reacaoTit), ops.map((k) => T(TX['r_' + k]))); } catch (e) { i = 0; }
        escolha = ops[i] || ops[0]; s0.reagir(W, escolha);
        leg('"' + T(TX['r_' + escolha]) + '"'); await api.esperar(2400);
        // o celular tremendo no braço do sofá
        if (!conv) { sentar(J, qEu, POSE.triste); if (PA) sentar(PA, qPar, POSE.consola(-lado)); }
        cam(ponto(deco.bz, 0.75, 0.55, 1.15), { x: deco.bz.x, y: 0.62, z: deco.bz.z });
        deco.tl.material.color.set(conv ? 0x7ad0ff : 0x9ab0c8); let k2 = 0; const vib = setInterval(() => { k2++; const d = (k2 % 2 ? 0.01 : -0.01); deco.cel.position.x = d * sd[0]; deco.cel.position.z = d * sd[1]; deco.tl.position.x = deco.bz.x + d * sd[0]; deco.tl.position.z = deco.bz.z + d * sd[1]; }, 60);
        leg(T(TXC.celular) + ' ' + T(conv ? TXC.depSim : TX.depois_nao)); await api.esperar(3200); clearInterval(vib);
      };
      let ok = false;
      try { if (typeof Cena !== 'undefined' && Cena.rodar) await Cena.rodar(roda); else await roda(); ok = true; } catch (e) { console.warn('[Seleção] cena da casa:', e); }
      if (!escolha) { try { s0.reagir(W, conv ? 'sonho' : 'tempo'); } catch (e) { /* nada */ } }
      try { await api.preto(true, 450); } catch (e) { /* nada */ }
      leg(''); tv.fim(); api.camCena(null);
      for (const A of [J, PA]) if (A) { A.poseFn = null; A.sentado = false; A.assento = 0; if (A.m) { reto(A.m.raiz); A.m.corpo.rotation.z = 0; usarCabeca(A.m, 0); } }
      if (PA) PA.tipo = tipo0;
      M.selCena = false;
      try { await C.fechar(); } catch (e) { /* nada */ }
      try { api.esconderHud(false); } catch (e) { /* nada */ }
      return ok;
    }
    // ---------------------------------------------------------------- AS AÇÕES (o metropole chama com M.ocupado)
    // (9.9.0) A TABELA DAS ELIMINATÓRIAS: o grupo dele (ou a tabela única da América do Sul), com a zona de cada um pela cor da faixa
    function verTabela(Tb, nosso, nm) {
      return new Promise((ok) => {
        const e = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), w = document.createElement('div'), SBx = C.SB(), url = SBx && SBx.escudo ? (k) => { const cv = SBx.escudo(k); return cv ? (typeof cv === 'string' ? cv : cv.toDataURL()) : ''; } : null, n = Tb.L.length > 6; w.id = 'selTab';
        w.style.cssText = 'position:absolute;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(6,10,18,.75);padding:6px;box-sizing:border-box;touch-action:none';
        const lin = (x, i) => '<div style="display:grid;grid-template-columns:6px 22px 22px 1fr 34px 34px 40px;gap:6px;align-items:center;min-height:' + (n ? 20 : 30) + 'px;font:' + (x.k === nosso ? 700 : 500) + ' 13px/1.1 var(--font-body);' + (x.k === nosso ? 'background:rgba(242,194,48,.22);' : '') + '"><i style="align-self:stretch;background:' + (x.zona === 1 ? '#3fae5a' : x.zona === 2 ? '#f0a020' : 'transparent') + '"></i><span style="text-align:center">' + (i + 1) + '</span>' + (url ? '<img alt="" src="' + url(x.k) + '" style="width:20px;height:20px;image-rendering:pixelated">' : '<span></span>') + '<span>' + e(nm(x.k)) + '</span><b style="text-align:right">' + x.p + '</b><span style="text-align:right">' + x.j + '</span><span style="text-align:right">' + (x.sg > 0 ? '+' : '') + x.sg + '</span></div>';
        w.innerHTML = '<div style="width:min(520px,100%);max-height:100%;box-sizing:border-box;background:#14202e;border:3px solid #f2c230;color:#fff;padding:8px 12px;display:flex;flex-direction:column;gap:4px"><b style="font:700 14px/1.15 var(--font-display);color:#f2c230;text-transform:uppercase">' + e(Tb.nome + (Tb.grupo ? ' · ' + Tf('Grupo {0}', Tb.grupo) : '')) + '</b>' +
          '<div style="flex:1 1 auto;min-height:0;overflow-y:auto;touch-action:pan-y"><div style="display:grid;grid-template-columns:6px 22px 22px 1fr 34px 34px 40px;gap:6px;font:600 11px/1.2 var(--font-body);opacity:.75"><i></i><i></i><i></i><i></i><span style="text-align:right">P</span><span style="text-align:right">J</span><span style="text-align:right">SG</span></div>' + Tb.L.map(lin).join('') + '</div>' +
          '<div style="display:flex;align-items:center;gap:12px;flex:none;font:600 11px/1.2 var(--font-body)"><span><i style="display:inline-block;width:10px;height:10px;background:#3fae5a"></i> ' + e(T(TX.zDir)) + '</span><span><i style="display:inline-block;width:10px;height:10px;background:#f0a020"></i> ' + e(T(TX.zRep)) + '</span><button type="button" style="margin-left:auto;min-height:44px;min-width:110px;background:#f2c230;color:#14202e;border:0;font:700 13px/1 var(--font-display);cursor:pointer">' + e(T(TX.fechar)) + '</button></div></div>';
        const fim = () => { document.removeEventListener('keydown', tec, true); w.remove(); ok(); }, tec = (ev) => { if (ev.code === 'Escape' || ev.code === 'Enter') { ev.preventDefault(); ev.stopPropagation(); fim(); } };
        w.onclick = (ev) => { if (ev.target === w || ev.target.closest('button')) fim(); }; document.addEventListener('keydown', tec, true); (document.getElementById('raizJogo') || document.body).appendChild(w);
      });
    }
    async function agir() {
      const s = SL(), ev = pendente(); limpar(); if (!s || !ev) return;
      if (ev.tipo === 'clubeMundial') { await C.card({ tit: T(TX.tit), txt: t(TX.clubeM, T(s.SM.NOME_COPA[ev.comp]), ev.ano), ops: [{ t: T(TX.ok), pri: true }] }); return; }   // (9.9.0)
      if (ev.tipo === 'classif' || ev.tipo === 'campFora') {                 // (9.9.0) passou, vai à repescagem ou ficou fora; e quem ganhou o torneio que a seleção dele não jogou
        const k = ev.tipo === 'campFora' ? ev.camp : s.E().pais || s.PAIS; await C.card({ tit: T(TX.tit), txt: t(ev.tipo === 'campFora' ? TX.campFora : { sim: TX.clsSim, rep: TX.clsRep, nao: TX.clsNao }[ev.q], s.nome(k), T(s.SM.NOME_COPA[ev.comp]), ev.ano), ops: [{ t: T(TX.ok), pri: true }] }); s.viuNovidade(ev); return;
      }
      const d = dd(), W = ev.W, R = s.resumoJanela(W), nm = (k) => s.nome(k);
      if (ev.tipo === 'aviso') {
        const tor = ['mundial', 'america', 'euro', 'ouro'].includes(R.tipo);   // (9.9.0)
        const txt = tor ? t(TX.avisoTor, T(R.nome), R.ano, fmtData(d, R.dConv), nm(R.sede)) : t(R.tipo === 'elim' ? TX.avisoElim : R.tipo === 'amistoso' ? TX.avisoAmi : TX.avisoComp, fmtData(d, R.dConv), R.adv.map(nm).join(', '), T(R.nome));
        await C.card({ tit: T(TX.tit), txt, ops: [{ t: T(TX.ok), pri: true }] });
        s.marcar(W, 'aviso'); return;
      }
      if (ev.tipo === 'conv') {
        if (ev.atrasada) { await C.card({ tit: T(TX.tit), txt: T(R.conv ? TX.atrasadaSim : TX.atrasadaNao), ops: [{ t: T(TX.ok), pri: true }] }); s.marcar(W, 'cena'); return; }
        s.decidir(W);
        let ok = false;
        try { ok = await cenaCasa(W); } catch (e) { console.warn('[Seleção] cena:', e); M.selCena = false; }   // (8.0.34) na casa de verdade
        if (!ok) await C.card({ tit: T(TX.tit), txt: T(s.st(W).conv ? TX.atrasadaSim : TX.atrasadaNao), ops: [{ t: T(TX.ok), pri: true }] });
        s.marcar(W, 'cena');
        try { await s.entrevista(W); } catch (e) { console.warn('[Seleção] entrevista:', e); }
        return;
      }
      if (ev.tipo === 'corte') { await C.card({ tit: T(TX.corteTit), txt: t(TX['corte_' + ev.motivo] || TX.corte_lesao), ops: [{ t: T(TX.ok), pri: true }] }); s.marcar(W, 'corteVisto'); return; }   // (9.7.0) t() resolve a forma feminina
      if (ev.tipo === 'jogo' || ev.tipo === 'jogoFora') {
        const J = ev.J, nosso = s.E().pais || s.PAIS, kc = J.casa ? nosso : J.adv, kf = J.casa ? J.adv : nosso;
        const comp = T(R.nome) + (J.fase && J.fase !== 'grupos' ? ' · ' + T(s.FASES[J.fase]) : J.grupo ? ' · ' + Tf('Grupo {0}', J.grupo) : '');
        if (ev.tipo === 'jogoFora') {                                    // (9.7.0) na lista, mas sem condição hoje: a seleção joga sem ele
          await C.card({ tit: t(TX.jogoTit, comp), txt: t(TX.foraTxt, C.hh(J.h), nm(kc), nm(kf), t(TX['fora_' + ev.motivo] || TX.fora_lesao)), ops: [{ t: T(TX.verRes), pri: true }] });
          const r0 = await s.jogar(W, J, false); let tx = t(TX.resSem, nm(nosso), r0 ? r0.nos : 0, r0 ? r0.eles : 0, nm(J.adv)); if (r0 && r0.pen) tx += ' ' + t(TX.resPen, r0.pen[0], r0.pen[1]);
          await C.card({ tit: T(TX.resTit), txt: tx, ops: [{ t: T(TX.ok), pri: true }] }); return;
        }
        let est = ''; try { const m = window.EstadiosA; est = m ? m.nome(s.estadioJogo(W, J)) : ''; } catch (e) { est = ''; }
        const i = await C.card({ tit: t(TX.jogoTit, comp), txt: t(TX.jogoTxt, C.hh(J.h), nm(kc), nm(kf), est || T(TX.tit)), ops: [{ t: T(TX.jogar), sub: T(TX.jogarSub), pri: true }, { t: T(TX.simular), sub: T(TX.simularSub) }] });
        if (i === 0) { try { await C.fechar(); } catch (e) { /* já fechado */ } }   // (8.0.53, bug do Herick: o amistoso começava com o mapa, os pontos e os botões da cidade por cima do campo) fecha o mapa antes, como o jogo do clube (diaDeJogo)
        const res = await s.jogar(W, J, i === 0);
        if (res && res.lesao && M.les && M.les.lesionou) { try { await M.les.lesionou(res.lesao); } catch (e) { console.warn('[Seleção] lesão:', e); } M.rotChave = ''; }   // (9.7.0) saiu machucado do jogo da seleção: o departamento médico, como no jogo do clube
        if (i === 0) { try { if (!M.mapa && !api.S().dentro) await C.abrirMapa(); } catch (e) { /* nada */ } try { await api.preto(false, 400); } catch (e) { /* nada */ } }   // (voltou da partida: o mapa e a tela de volta antes do placar)
        const nota = res && res.nota != null ? String((+res.nota).toFixed(1)).replace('.', ',') : '-';
        let txt = t(res && res.gols ? TX.resGol : res && res.df > 1 ? TX.resDef : TX.res, nm(nosso), res ? res.nos : 0, res ? res.eles : 0, nm(J.adv), nota, res ? res.df | 0 : 0);
        if (res && res.pen) txt += ' ' + t(TX.resPen, res.pen[0], res.pen[1]);
        { const mf = s.motivoFora ? s.motivoFora(d.dia | 0) : null; if (mf && mf.k === 'susp') txt += '\n' + t(TX.resSusp); }   // (9.7.0) o vermelho (ou o terceiro amarelo) na seleção vale só na seleção
        const Tb = s.tabelaDele ? s.tabelaDele(W) : null; for (;;) { const o = await C.card({ tit: T(TX.resTit), txt, ops: [{ t: T(TX.ok), pri: true }].concat(Tb ? [{ t: T(TX.tabela) }] : []) }); if (o === 1 && Tb) await verTabela(Tb, nosso, nm); else break; }   // (9.9.0) a tabela das eliminatórias
        return;
      }
      if (ev.tipo === 'fimTorneio') {
        const F = s.resumoTorneio(W), FA = s.FASES || {};
        let txt;
        if (F.campeao === F.nosso && F.conv) { txt = t(TX.fimCamp, nm(F.campeao)); try { const m = C.mt(), L = m.trofeusSel || (m.trofeusSel = []); if (!L.some((x) => x.nome === F.nome && x.ano === F.ano)) L.push({ nome: F.nome, ano: F.ano, sel: nm(F.campeao) }); C.gravar(); } catch (e) { /* nada */ } }   // (8.0.50) o título da seleção vai para a estante de troféus da casa (casaVida.js)
        else {
          const nos = F.ondeCaiu === 'vice' ? T(TX.vice) : F.ondeCaiu === 'terceiro' ? T(TX.terceiro) : F.ondeCaiu === 't3' ? T(TX.quarto) : F.ondeCaiu === 'grupos' ? T(TX.caiuGrupos) : F.ondeCaiu === 'campeao' ? '' : t(TX.caiuFase, T(FA[F.ondeCaiu] || F.ondeCaiu));
          txt = F.campeao === F.nosso ? t(TX.fimCamp, nm(F.campeao)) : t(TX.fimOutro, nm(F.campeao), nm(F.vice), nos);
        }
        if (F.gol) txt += '\n' + (F.gol.eu ? t(TX.luvaEu, F.gol.sg, F.gol.df, F.gol.v.toLocaleString('pt-BR')) : t(TX.luvaOutro, F.gol.n, nm(F.gol.k), F.gol.sg));   // (8.14.0) a luva de ouro do torneio
        await C.card({ tit: t(TX.fimTit, T(F.nome), F.ano), txt, ops: [{ t: T(TX.ok), pri: true }] });
        ev.tr.anunciado = true; s.marcar(W, 'fimAnunciado'); return;
      }
    }
    return { pendente, agir, limpar, verTabela, cenaCasa, marcarCasa, SL, dev: (o) => { const s = SL(); limpar(); return s ? s.dev(o) : null; } };
  }

  window.FutebolJS.registrarFase({ id: 'selecaoMetro', nome: 'A seleção na cidade grande', nucleoMinimo: '8.0.33', iniciar: async () => {}, criar, _tx: TX });
})();
