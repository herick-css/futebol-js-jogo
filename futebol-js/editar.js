// =====================================================================================================================
// EDITAR (8.1.9, pedido do Herick): a tela "Editar" do menu inicial, no espírito do modo de edição do Winning Eleven.
//   · TIMES: nome, sigla, técnico, cidade, formação, estilo de jogo, estádio, escudo em pixel art (32 x 32: pintar, usar um modelo ou
//     importar uma imagem), os 2 uniformes (os desenhos que já existem viram modelos; cores, gola, textura e o lugar do escudo) e o elenco.
//   · JOGADORES: criar do zero, nome, número, posição, aparência completa e as 15 habilidades; trocar jogadores entre times.
//   · (8.1.14) As segundas divisões e os reservas da terceira de cada país entram nas listas e nas trocas (ES2, ES3...), e os times de outros países só na edição.
//   · LIGAS: trocar dois times de lugar. Quem sai vai para a reserva: a "Série C" (os 4 que voltam na temporada seguinte) ou fora das ligas.
//   · Arquivo: salvar tudo num .json, abrir em outro aparelho e voltar ao original.
//   Quem abre: MENU_ACOES.editar (jogo.js), com Fases.carregar('editar').then((m) => m.abrir()).
//   O que salva: nada por conta própria. Tudo passa por mudar() -> Edicoes.gravar() (jogo.js, 'futebolJs.editor.v1') a cada toque, e o
//     SBE.aplicar() (serieb.js) refaz os times na hora. Não existe botão de salvar: o sinal "Salvo" aparece em cima; se a memória do
//     aparelho estiver cheia, o sinal fica vermelho e diz que não salvou.
//   Força e estrelas: calculadas dos jogadores pelo serieb.js (edForca). Aqui só se mostra.
//   Desempenho: um renderizador só (Palco), que desenha apenas quando algo muda ou o boneco é girado; some ao fechar.
//   (8.12.0, defeito do Herick: "criar uniforme, não consigo ver as alterações em tempo real") O boneco só era refeito quando a contagem do Desfazer mudava.
//     Dois toques no mesmo controle em menos de 1,5 s contam como uma mudança só, e a contagem para em 30: aí o boneco ficava com a roupa velha até
//     trocar de aba. Agora ele compara O QUE VAI SER DESENHADO (Palco.vestir): mudou qualquer coisa nele, muda no mesmo toque; não mudou, não refaz.
//   (8.12.0) COMEMORAÇÃO: a aba escolhe as duas do jogador entre todas as do jogo, com a prévia no próprio boneco (Palco.tocar). Guarda em cel: [k1, k2].
//   (8.23.0) FEMININO ou MASCULINO na tela inicial (trocarFut): o clube é um só; as jogadoras, o comando, a formação e as ligas são de cada um (Edicoes.genero, no jogo.js).
//   Fora daqui: os torneios do sintético e do futsal e a Fase 1 têm elencos próprios da história (torneios.js, fase1.js) e não são editados.
// =====================================================================================================================
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const escH = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v)), r1 = (v) => Math.round(v * 10) / 10;
  const copia = (o) => JSON.parse(JSON.stringify(o));
  const clique = () => { try { if (Som.clique) Som.clique(); } catch (e) { /* sem som */ } };
  const ABC = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  // nome digitado: sem o que quebra a tela (< > & ") e sem | (a artilharia guarda "time|nome")
  const limpo = (t, n) => String(t == null ? '' : t).replace(/[<>&"|\\\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
  const ehHex = (c) => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c);

  // ============================================================================================ OS TEXTOS
  const L = {
    editar: X('Editar', 'Edit', 'Editar', 'Modifica', 'Éditer'), times: X('Times', 'Teams', 'Equipos', 'Squadre', 'Équipes'), jogadores: X('Jogadores', 'Players', 'Jugadores', 'Giocatori', 'Joueurs'),
    ligas: X('Ligas', 'Leagues', 'Ligas', 'Campionati', 'Ligues'), criarTime: X('Criar time', 'Create team', 'Crear equipo', 'Crea squadra', 'Créer une équipe'), criarJog: X('Criar jogador', 'Create player', 'Crear jugador', 'Crea giocatore', 'Créer un joueur'),
    pronto: X('Pronto', 'Done', 'Listo', 'Fatto', 'Terminé'), voltar: X('Voltar', 'Back', 'Volver', 'Indietro', 'Retour'), desfazer: X('Desfazer', 'Undo', 'Deshacer', 'Annulla', 'Annuler'), salvo: X('Salvo', 'Saved', 'Guardado', 'Salvato', 'Enregistré'),
    naoSalvou: X('Não salvou: memória cheia', 'Not saved: storage full', 'No se guardó: memoria llena', 'Non salvato: memoria piena', 'Non enregistré : mémoire pleine'),
    exportar: X('Salvar em arquivo', 'Save to file', 'Guardar en archivo', 'Salva su file', 'Enregistrer un fichier'), importar: X('Abrir arquivo', 'Open file', 'Abrir archivo', 'Apri file', 'Ouvrir un fichier'),
    original: X('Voltar ao original', 'Restore original', 'Volver al original', 'Ripristina originale', 'Rétablir l’original'), original1: X('Original', 'Original', 'Original', 'Originale', 'Original'),
    carregando: X('Carregando...', 'Loading...', 'Cargando...', 'Caricamento...', 'Chargement...'), sim: X('Sim', 'Yes', 'Sí', 'Sì', 'Oui'), cancelar: X('Cancelar', 'Cancel', 'Cancelar', 'Annulla', 'Annuler'), usar: X('Usar', 'Use', 'Usar', 'Usa', 'Utiliser'),
    seus: X('Criados', 'Created', 'Creados', 'Creati', 'Créés'), reservas: X('Reservas', 'Reserves', 'Reservas', 'Riserve', 'Réserves'), varzea: X('Várzea', 'Sunday League', 'Barrio', 'Dilettanti', 'Quartier'), selecoes: X('Seleções', 'National teams', 'Selecciones', 'Nazionali', 'Sélections'),
    serieC: X('Série C: sobem no fim da temporada', 'Série C: promoted at season’s end', 'Série C: suben al final de la temporada', 'Série C: salgono a fine stagione', 'Série C : montent en fin de saison'), fora: X('Fora das ligas', 'Outside the leagues', 'Fuera de las ligas', 'Fuori dai campionati', 'Hors des ligues'),
    aTime: X('Time', 'Team', 'Equipo', 'Squadra', 'Équipe'), aEscudo: X('Escudo', 'Crest', 'Escudo', 'Stemma', 'Écusson'), aUni: X('Uniforme', 'Kit', 'Uniforme', 'Divisa', 'Maillot'), aElenco: X('Elenco', 'Squad', 'Plantel', 'Rosa', 'Effectif'), aLiga: X('Liga', 'League', 'Liga', 'Campionato', 'Ligue'),
    aDados: X('Dados', 'Info', 'Datos', 'Dati', 'Infos'), aVisual: X('Aparência', 'Look', 'Apariencia', 'Aspetto', 'Apparence'), aHab: X('Habilidades', 'Skills', 'Habilidades', 'Abilità', 'Capacités'),
    nome: X('Nome', 'Name', 'Nombre', 'Nome', 'Nom'), sigla: X('Sigla', 'Initials', 'Sigla', 'Sigla', 'Sigle'), tecnico: X('Técnico', 'Coach', 'Técnico', 'Allenatore', 'Entraîneur'), cidade: X('Cidade', 'City', 'Ciudad', 'Città', 'Ville'), estado: X('Estado', 'State', 'Estado', 'Stato', 'État'),
    formacao: X('Formação', 'Formation', 'Formación', 'Modulo', 'Formation'), tatica: X('Estilo de jogo', 'Playing style', 'Estilo de juego', 'Stile di gioco', 'Style de jeu'), estadio: X('Estádio', 'Stadium', 'Estadio', 'Stadio', 'Stade'), padrao: X('De sempre', 'Default', 'El de siempre', 'Di sempre', 'Habituel'),
    excluirTime: X('Excluir time', 'Delete team', 'Eliminar equipo', 'Elimina squadra', 'Supprimer l’équipe'), copiar: X('Copiar', 'Copy', 'Copiar', 'Copia', 'Copier'), excluir: X('Excluir', 'Delete', 'Eliminar', 'Elimina', 'Supprimer'),
    forca: X('Força', 'Strength', 'Fuerza', 'Forza', 'Force'), gk: X('GOL', 'GK', 'POR', 'POR', 'GB'), def: X('DEF', 'DEF', 'DEF', 'DIF', 'DÉF'), mid: X('MEI', 'MID', 'MED', 'CEN', 'MIL'), fwd: X('ATA', 'FWD', 'DEL', 'ATT', 'ATT'),
    lapis: X('Lápis', 'Pencil', 'Lápiz', 'Matita', 'Crayon'), borracha: X('Borracha', 'Eraser', 'Goma', 'Gomma', 'Gomme'), balde: X('Balde', 'Fill', 'Relleno', 'Secchiello', 'Remplir'), conta: X('Pegar cor', 'Pick color', 'Tomar color', 'Prendi colore', 'Pipette'), espelho: X('Espelho', 'Mirror', 'Espejo', 'Specchio', 'Miroir'), zoom: X('Zoom', 'Zoom', 'Zoom', 'Zoom', 'Zoom'),
    modelos: X('Modelos', 'Templates', 'Modelos', 'Modelli', 'Modèles'), imagem: X('Importar imagem', 'Import image', 'Importar imagen', 'Importa immagine', 'Importer une image'), limpar: X('Limpar', 'Clear', 'Limpiar', 'Pulisci', 'Effacer'),
    dicaImg: X('32 x 32 quadros. PNG de 32 x 32 entra igual; imagem maior é reduzida.', '32 x 32 squares. A 32 x 32 PNG comes in as is; bigger images are reduced.', '32 x 32 cuadros. Un PNG de 32 x 32 entra igual; una imagen mayor se reduce.', '32 x 32 quadretti. Un PNG 32 x 32 entra uguale; un’immagine più grande viene ridotta.', '32 x 32 cases. Un PNG de 32 x 32 entre tel quel ; une image plus grande est réduite.'),
    tiraFundo: X('Tirar o fundo', 'Remove background', 'Quitar el fondo', 'Togli lo sfondo', 'Retirer le fond'), cores: X('Cores', 'Colors', 'Colores', 'Colori', 'Couleurs'), outraCor: X('Outra cor', 'Other color', 'Otro color', 'Altro colore', 'Autre couleur'),
    forma: X('Forma', 'Shape', 'Forma', 'Forma', 'Forme'), fundo: X('Fundo', 'Pattern', 'Fondo', 'Sfondo', 'Fond'), simbolo: X('Símbolo', 'Symbol', 'Símbolo', 'Simbolo', 'Symbole'), letras: X('Letras', 'Letters', 'Letras', 'Lettere', 'Lettres'),
    camisa: X('Camisa', 'Shirt', 'Camiseta', 'Maglia', 'Maillot'), listra: X('Listra', 'Stripe', 'Franja', 'Striscia', 'Bande'), gola: X('Gola', 'Collar', 'Cuello', 'Colletto', 'Col'), calcao: X('Calção', 'Shorts', 'Pantalón', 'Pantaloncini', 'Short'), meia: X('Meião', 'Socks', 'Medias', 'Calzettoni', 'Chaussettes'), goleiro: X('Goleiro', 'Keeper', 'Portero', 'Portiere', 'Gardien'), detalhe: X('Detalhe', 'Detail', 'Detalle', 'Dettaglio', 'Détail'), punho: X('Punho', 'Cuffs', 'Puños', 'Polsini', 'Poignets'),
    desenho: X('Desenho', 'Design', 'Diseño', 'Disegno', 'Motif'), textura: X('Textura', 'Texture', 'Textura', 'Trama', 'Texture'), lugarEsc: X('Lugar do escudo', 'Crest position', 'Lugar del escudo', 'Posizione dello stemma', 'Place de l’écusson'),
    uni1: X('Uniforme 1', 'Kit 1', 'Uniforme 1', 'Divisa 1', 'Tenue 1'), uni2: X('Uniforme 2', 'Kit 2', 'Uniforme 2', 'Divisa 2', 'Tenue 2'),
    trocar: X('Trocar', 'Swap', 'Cambiar', 'Scambia', 'Échanger'), toqueOutro: X('Toque em quem vai trocar com {0}', 'Tap who swaps with {0}', 'Toca a quien cambia con {0}', 'Tocca chi scambia con {0}', 'Touchez qui échange avec {0}'), nivel: X('Nível do time', 'Team level', 'Nivel del equipo', 'Livello squadra', 'Niveau de l’équipe'), banco: X('Banco', 'Bench', 'Banco', 'Panchina', 'Banc'),
    entrarLugar: X('Trocar {0} e {1} de lugar', 'Swap {0} and {1}', 'Cambiar {0} y {1} de lugar', 'Scambia {0} e {1}', 'Échanger {0} et {1}'), escolhaDois: X('Toque num time de cada lado', 'Tap one team on each side', 'Toca un equipo de cada lado', 'Tocca una squadra per lato', 'Touchez une équipe de chaque côté'), escolhaUm: X('Toque no time que vai sair', 'Tap the team that leaves', 'Toca el equipo que sale', 'Tocca la squadra che esce', 'Touchez l’équipe qui sort'),
    numero: X('Número', 'Number', 'Número', 'Numero', 'Numéro'), auto: X('Automático', 'Automatic', 'Automático', 'Automatico', 'Automatique'), posicao: X('Posição', 'Position', 'Posición', 'Ruolo', 'Poste'), masc: X('Masculino', 'Male', 'Masculino', 'Maschile', 'Masculin'), fem: X('Feminino', 'Female', 'Femenino', 'Femminile', 'Féminin'), corpo: X('Gênero', 'Gender', 'Género', 'Genere', 'Genre'), cel1: X('Comemoração 1', 'Celebration 1', 'Celebración 1', 'Esultanza 1', 'Célébration 1'), cel2: X('Comemoração 2', 'Celebration 2', 'Celebración 2', 'Esultanza 2', 'Célébration 2'), verDeNovo: X('Ver de novo', 'Play again', 'Ver otra vez', 'Rivedi', 'Revoir'), virar: X('Virar', 'Turn around', 'Girar', 'Gira', 'Tourner'), amarelo: X('Dá cartão amarelo', 'Gets a yellow card', 'Da tarjeta amarilla', 'Costa un giallo', 'Vaut un carton jaune'), descartar: X('Sair sem guardar as mudanças?', 'Leave without keeping the changes?', '¿Salir sin guardar los cambios?', 'Uscire senza tenere le modifiche?', 'Quitter sans garder les changements ?'),
    comemora: X('Comemoração', 'Celebration', 'Celebración', 'Esultanza', 'Célébration'),
    outroTime: X('Trocar de time', 'Change team', 'Cambiar de equipo', 'Cambia squadra', 'Changer d’équipe'), porNoTime: X('Colocar num time', 'Put in a team', 'Poner en un equipo', 'Metti in una squadra', 'Mettre dans une équipe'), trazer: X('Trazer jogador', 'Bring player', 'Traer jugador', 'Porta giocatore', 'Faire venir'),
    pele: X('Pele', 'Skin', 'Piel', 'Pelle', 'Peau'), cabelo: X('Cabelo', 'Hair', 'Cabello', 'Capelli', 'Cheveux'), corCab: X('Cor do cabelo', 'Hair color', 'Color del cabello', 'Colore capelli', 'Couleur des cheveux'), barba: X('Barba', 'Beard', 'Barba', 'Barba', 'Barbe'), corBarba: X('Cor da barba', 'Beard color', 'Color de la barba', 'Colore barba', 'Couleur de la barbe'), rosto: X('Rosto', 'Face', 'Rostro', 'Viso', 'Visage'), labios: X('Lábios', 'Lips', 'Labios', 'Labbra', 'Lèvres'), chuteira: X('Chuteira', 'Boots', 'Botines', 'Scarpini', 'Crampons'), manga: X('Manga', 'Sleeves', 'Mangas', 'Maniche', 'Manches'), curta: X('Curta', 'Short', 'Corta', 'Corta', 'Courte'), longa: X('Comprida', 'Long', 'Larga', 'Lunga', 'Longue'), altMeia: X('Altura do meião', 'Sock height', 'Altura de las medias', 'Altezza calzettoni', 'Hauteur des chaussettes'), baixo: X('Baixo', 'Low', 'Bajo', 'Bassi', 'Basses'), medio: X('Médio', 'Mid', 'Medio', 'Medi', 'Mi-hautes'), alto: X('Alto', 'High', 'Alto', 'Alti', 'Hautes'),
    brinco: X('Brinco', 'Earring', 'Aro', 'Orecchino', 'Boucle d’oreille'), colar: X('Colar', 'Necklace', 'Collar', 'Collana', 'Collier'), luva: X('Luva', 'Gloves', 'Guantes', 'Guanti', 'Gants'), oculos: X('Óculos', 'Glasses', 'Gafas', 'Occhiali', 'Lunettes'), relogio: X('Relógio', 'Watch', 'Reloj', 'Orologio', 'Montre'), tatBD: X('Tatuagem: braço direito', 'Tattoo: right arm', 'Tatuaje: brazo derecho', 'Tatuaggio: braccio destro', 'Tatouage : bras droit'), tatBE: X('Tatuagem: braço esquerdo', 'Tattoo: left arm', 'Tatuaje: brazo izquierdo', 'Tatuaggio: braccio sinistro', 'Tatouage : bras gauche'), nenhum: X('Sem', 'None', 'Sin', 'Senza', 'Sans'), sortear: X('Sortear', 'Random', 'Al azar', 'Casuale', 'Au hasard'),
    geral: X('Geral', 'Overall', 'General', 'Generale', 'Général'), buscar: X('Buscar jogador', 'Search player', 'Buscar jugador', 'Cerca giocatore', 'Chercher un joueur'), semTime: X('Sem time', 'No team', 'Sin equipo', 'Senza squadra', 'Sans équipe'), nada: X('Nada por aqui ainda.', 'Nothing here yet.', 'Nada por aquí todavía.', 'Ancora niente qui.', 'Rien ici pour l’instant.'), minimo3: X('Digite 2 letras ou mais.', 'Type 2 letters or more.', 'Escribe 2 letras o más.', 'Scrivi almeno 2 lettere.', 'Tapez au moins 2 lettres.'),
    escolhaTime: X('Escolha o time', 'Choose the team', 'Elige el equipo', 'Scegli la squadra', 'Choisissez l’équipe'), escolhaSai: X('Quem sai para ele entrar?', 'Who leaves to make room?', '¿Quién sale para que entre?', 'Chi esce per farlo entrare?', 'Qui sort pour lui laisser la place ?'), escolhaTroca: X('Trocar por quem?', 'Swap for whom?', '¿Cambiar por quién?', 'Scambiare con chi?', 'Échanger contre qui ?'), quemVem: X('Quem vem?', 'Who is coming?', '¿Quién viene?', 'Chi arriva?', 'Qui arrive ?'),
    cTudoF: X('Voltar os times femininos ao original? As jogadoras, as formações e as ligas voltam. O nome, as cores e os uniformes dos clubes continuam.', 'Restore the women’s teams? Players, formations and leagues go back. Club names, colours and kits stay.', '¿Volver los equipos femeninos al original? Vuelven las jugadoras, las formaciones y las ligas. El nombre, los colores y los uniformes de los clubes siguen igual.', 'Ripristinare le squadre femminili? Tornano giocatrici, moduli e campionati. Nome, colori e divise dei club restano.', 'Rétablir les équipes féminines ? Les joueuses, les formations et les ligues reviennent. Le nom, les couleurs et les tenues des clubs restent.'),
    cTudo: X('Voltar tudo ao original? Os times e os jogadores criados saem do jogo.', 'Restore everything? Created teams and players leave the game.', '¿Volver todo al original? Los equipos y jugadores creados salen del juego.', 'Ripristinare tutto? Squadre e giocatori creati escono dal gioco.', 'Tout rétablir ? Les équipes et joueurs créés quittent le jeu.'), cTime: X('Voltar {0} ao original?', 'Restore {0}?', '¿Volver {0} al original?', 'Ripristinare {0}?', 'Rétablir {0} ?'), cExcluir: X('Excluir {0}?', 'Delete {0}?', '¿Eliminar {0}?', 'Eliminare {0}?', 'Supprimer {0} ?'), cLimpar: X('Limpar o escudo inteiro?', 'Clear the whole crest?', '¿Limpiar todo el escudo?', 'Cancellare tutto lo stemma?', 'Effacer tout l’écusson ?'), cImportar: X('Trocar as suas edições pelas do arquivo?', 'Replace your edits with the file’s?', '¿Cambiar tus ediciones por las del archivo?', 'Sostituire le tue modifiche con quelle del file?', 'Remplacer vos modifications par celles du fichier ?'),
    semRede: X('Não deu para baixar os times femininos. Confira a internet e tente de novo.', 'Couldn’t download the women’s teams. Check your connection and try again.', 'No se pudieron descargar los equipos femeninos. Revisa tu conexión e inténtalo de nuevo.', 'Impossibile scaricare le squadre femminili. Controlla la connessione e riprova.', 'Impossible de télécharger les équipes féminines. Vérifie ta connexion et réessaie.'),
    arqRuim: X('Este arquivo não é de edição do jogo.', 'This is not a game edit file.', 'Este archivo no es de edición del juego.', 'Questo file non è di modifica del gioco.', 'Ce fichier n’est pas un fichier d’édition du jeu.'), imgRuim: X('Não deu para ler esta imagem.', 'Could not read this image.', 'No se pudo leer esta imagen.', 'Impossibile leggere questa immagine.', 'Impossible de lire cette image.'), ok: X('Certo', 'OK', 'Bien', 'Va bene', 'D’accord'), nomeNovoT: X('Novo time', 'New team', 'Nuevo equipo', 'Nuova squadra', 'Nouvelle équipe'), nomeNovoJ: X('Novo jogador', 'New player', 'Nuevo jugador', 'Nuovo giocatore', 'Nouveau joueur'),
    colLiga: X('Este time ainda não joga nenhuma liga. Escolha a liga e quem sai.', 'This team plays in no league yet. Pick the league and who leaves.', 'Este equipo aún no juega ninguna liga. Elige la liga y quién sale.', 'Questa squadra non gioca ancora nessun campionato. Scegli il campionato e chi esce.', 'Cette équipe ne joue encore dans aucune ligue. Choisissez la ligue et qui sort.'),
    esperaSave: X('Vale também nos jogos salvos. Se você joga no time que sai, a troca espera você mudar de clube.', 'Also applies to saved games. If you play for the team that leaves, the swap waits until you change clubs.', 'Vale también en las partidas guardadas. Si juegas en el equipo que sale, el cambio espera a que cambies de club.', 'Vale anche nei salvataggi. Se giochi nella squadra che esce, lo scambio aspetta che tu cambi club.', 'Vaut aussi pour les parties sauvegardées. Si vous jouez dans l’équipe qui sort, l’échange attend que vous changiez de club.'),
  };
  const HAB_N = { velocidade: X('Velocidade', 'Speed', 'Velocidad', 'Velocità', 'Vitesse'), resistencia: X('Resistência', 'Stamina', 'Resistencia', 'Resistenza', 'Endurance'), recuperacao: X('Recuperação', 'Recovery', 'Recuperación', 'Recupero', 'Récupération'), forca: L.forca, passe: X('Passe', 'Passing', 'Pase', 'Passaggio', 'Passe'), cruzamento: X('Cruzamento', 'Crossing', 'Centro', 'Cross', 'Centre'), drible: X('Drible', 'Dribbling', 'Regate', 'Dribbling', 'Dribble'), dominio: X('Domínio', 'Ball control', 'Control', 'Controllo', 'Contrôle'),
    finalizacao: X('Finalização', 'Finishing', 'Definición', 'Finalizzazione', 'Finition'), chute: X('Chute', 'Shooting', 'Tiro', 'Tiro', 'Tir'), efeito: X('Efeito', 'Curve', 'Efecto', 'Effetto', 'Effet'), cabeceio: X('Cabeceio', 'Heading', 'Cabezazo', 'Colpo di testa', 'Jeu de tête'), desarme: X('Desarme', 'Tackling', 'Entrada', 'Contrasto', 'Tacle'), defesa: X('Marcação', 'Marking', 'Marca', 'Marcatura', 'Marquage'), goleiro: X('Defesa de goleiro', 'Goalkeeping', 'Portería', 'Parate', 'Gardiennage') };
  const ORDEM_HAB = Object.keys(HAB_N);
  const LIGA_N = { A: 'Brasileirão A', B: 'Brasileirão B', C: L.reservas, R: L.reservas, NOVOS: L.seus, VZ: L.varzea, SEL: L.selecoes, EN: X('Liga Inglesa', 'English League', 'Liga Inglesa', 'Campionato inglese', 'Championnat anglais'), ES: X('Liga Espanhola', 'Spanish League', 'Liga Española', 'Campionato spagnolo', 'Championnat espagnol'), IT: X('Liga Italiana', 'Italian League', 'Liga Italiana', 'Campionato italiano', 'Championnat italien'), DE: X('Liga Alemã', 'German League', 'Liga Alemana', 'Campionato tedesco', 'Championnat allemand'), FR: X('Liga Francesa', 'French League', 'Liga Francesa', 'Campionato francese', 'Championnat français'),
    AR: X('Liga Argentina', 'Argentine League', 'Liga Argentina', 'Campionato argentino', 'Championnat argentin'), CO: X('Liga Colombiana', 'Colombian League', 'Liga Colombiana', 'Campionato colombiano', 'Championnat colombien'), CL: X('Liga Chilena', 'Chilean League', 'Liga Chilena', 'Campionato cileno', 'Championnat chilien'), BO: X('Liga Boliviana', 'Bolivian League', 'Liga Boliviana', 'Campionato boliviano', 'Championnat bolivien') };
  // (8.1.14, pedido do Herick) cada país com as duas divisões ('ES' e 'ES2') e os 4 reservas da terceira ('ES3'); FORA: os convidados das continentais (só edita)
  const LIGAS_JOGO = ['A', 'B'].concat(['EN', 'ES', 'IT', 'DE', 'FR', 'AR', 'CO', 'CL', 'BO'].flatMap((p) => [p, p + '2', p + '3']));
  { const D2 = { EN: X('2ª divisão inglesa', 'English 2nd Division', 'Segunda inglesa', 'Serie B inglese', '2e division anglaise'), ES: X('2ª divisão espanhola', 'Spanish 2nd Division', 'Segunda División', 'Serie B spagnola', '2e division espagnole'), IT: X('2ª divisão italiana', 'Italian 2nd Division', 'Segunda italiana', 'Serie B italiana', '2e division italienne'), DE: X('2ª divisão alemã', 'German 2nd Division', 'Segunda alemana', 'Serie B tedesca', '2e division allemande'), FR: X('2ª divisão francesa', 'French 2nd Division', 'Segunda francesa', 'Serie B francese', '2e division française'), AR: X('2ª divisão argentina', 'Argentine 2nd Division', 'Primera Nacional', 'Serie B argentina', '2e division argentine'), CO: X('2ª divisão colombiana', 'Colombian 2nd Division', 'Primera B colombiana', 'Serie B colombiana', '2e division colombienne'), CL: X('2ª divisão chilena', 'Chilean 2nd Division', 'Primera B chilena', 'Serie B cilena', '2e division chilienne'), BO: X('2ª divisão boliviana', 'Bolivian 2nd Division', 'Segunda boliviana', 'Serie B boliviana', '2e division bolivienne') };
    const D3 = { EN: X('Reservas da Inglaterra', 'English reserves', 'Reservas de Inglaterra', 'Riserve inglesi', 'Réserves anglaises'), ES: X('Reservas da Espanha', 'Spanish reserves', 'Reservas de España', 'Riserve spagnole', 'Réserves espagnoles'), IT: X('Reservas da Itália', 'Italian reserves', 'Reservas de Italia', 'Riserve italiane', 'Réserves italiennes'), DE: X('Reservas da Alemanha', 'German reserves', 'Reservas de Alemania', 'Riserve tedesche', 'Réserves allemandes'), FR: X('Reservas da França', 'French reserves', 'Reservas de Francia', 'Riserve francesi', 'Réserves françaises'), AR: X('Reservas da Argentina', 'Argentine reserves', 'Reservas de Argentina', 'Riserve argentine', 'Réserves argentines'), CO: X('Reservas da Colômbia', 'Colombian reserves', 'Reservas de Colombia', 'Riserve colombiane', 'Réserves colombiennes'), CL: X('Reservas do Chile', 'Chilean reserves', 'Reservas de Chile', 'Riserve cilene', 'Réserves chiliennes'), BO: X('Reservas da Bolívia', 'Bolivian reserves', 'Reservas de Bolivia', 'Riserve boliviane', 'Réserves boliviennes') };
    for (const p in D2) { LIGA_N[p + '2'] = D2[p]; LIGA_N[p + '3'] = D3[p]; } LIGA_N.FORA = X('Outros países', 'Other countries', 'Otros países', 'Altri paesi', 'Autres pays'); }
  const FORMA_N = { escudo: X('Escudo', 'Crest', 'Escudo', 'Stemma', 'Écusson'), redondo: X('Redondo', 'Round', 'Redondo', 'Rotondo', 'Rond'), oval: X('Oval', 'Oval', 'Ovalado', 'Ovale', 'Ovale'), losango: X('Losango', 'Diamond', 'Rombo', 'Rombo', 'Losange'), quadrado: X('Quadrado', 'Square', 'Cuadrado', 'Quadrato', 'Carré') };
  const FUNDO_N = { liso: X('Liso', 'Plain', 'Liso', 'Tinta unita', 'Uni'), listras: X('Listras', 'Stripes', 'Rayas', 'Strisce', 'Rayures'), aros: X('Aros', 'Hoops', 'Aros', 'Cerchi', 'Cerceaux'), metade: X('Metade', 'Halves', 'Mitades', 'Metà', 'Moitiés'), faixa: X('Faixa', 'Sash', 'Banda', 'Banda', 'Écharpe'), diagonal: X('Diagonal', 'Diagonal', 'Diagonal', 'Diagonale', 'Diagonale'), vfaixa: X('Faixa no meio', 'Center band', 'Franja central', 'Banda centrale', 'Bande centrale'), cruz: X('Cruz', 'Cross', 'Cruz', 'Croce', 'Croix'), quartos: X('Quartos', 'Quarters', 'Cuartos', 'Quarti', 'Quartiers'), losangos: X('Losangos', 'Diamonds', 'Rombos', 'Rombi', 'Losanges') };
  const GOLA_N = { redonda: X('Redonda', 'Round', 'Redondo', 'Rotondo', 'Rond'), v: X('Em V', 'V-neck', 'En V', 'A V', 'En V'), polo: X('Polo', 'Polo', 'Polo', 'Polo', 'Polo') };
  const TEX_N = { '': L.nenhum, linhas: X('Linhas', 'Lines', 'Líneas', 'Linee', 'Lignes'), riscas: X('Riscas', 'Pinstripes', 'Rayitas', 'Righine', 'Fines rayures'), pontos: X('Pontos', 'Dots', 'Puntos', 'Punti', 'Points'), xadrez: X('Xadrez', 'Checks', 'Cuadros', 'Scacchi', 'Damier'), diagonais: X('Diagonais', 'Diagonals', 'Diagonales', 'Diagonali', 'Diagonales'), ondas: X('Ondas', 'Waves', 'Olas', 'Onde', 'Vagues'), tigre: X('Tigre', 'Tiger', 'Tigre', 'Tigre', 'Tigre'), curvas: X('Curvas', 'Curves', 'Curvas', 'Curve', 'Courbes'), estrelas: X('Estrelas', 'Stars', 'Estrellas', 'Stelle', 'Étoiles') };
  const ESC_N = { e: X('No peito', 'On the chest', 'En el pecho', 'Sul petto', 'Sur la poitrine'), c: X('No meio', 'In the middle', 'En el medio', 'Al centro', 'Au milieu'), d: X('Do outro lado', 'On the other side', 'Del otro lado', 'Dall’altro lato', 'De l’autre côté'), g: X('Grande no meio', 'Big in the middle', 'Grande en el medio', 'Grande al centro', 'Grand au milieu'), n: X('Sem escudo', 'No crest', 'Sin escudo', 'Senza stemma', 'Sans écusson') };
  const PAL32 = ['#1a1208', '#1c1c1f', '#4a4a52', '#8d949c', '#c9ced6', '#ffffff', '#5a0f16', '#a8201a', '#d8262e', '#f0655a', '#f7a8a0', '#7a3f1a', '#c8641a', '#f08a24', '#f2c230', '#ffe680', '#0f4a2c', '#1a7a3c', '#3fae4e', '#9ed84a', '#0e5a5e', '#2aa8a8', '#8fe0e0', '#101f4a', '#1d4fa0', '#2f86e0', '#8fc4f4', '#3a1f6a', '#6a3fb0', '#b48ae6', '#8e2f7a', '#f07ab8'];
  const UFS = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];

  // ============================================================================================ OS ÍCONES (pixel art de 12 x 12, brancos)
  const ICO = {
    camisa: '..##....##..|.####..####.|############|############|############|#.########.#|..########..|..########..|..########..|..########..|..########..|............',
    escudo: '.##########.|.##########.|.##......##.|.##.####.##.|.##.####.##.|.##.####.##.|.##.####.##.|.##..##..##.|..##....##..|...##..##...|....####....|.....##.....',
    gente: '....####....|...######...|...######...|...######...|....####....|............|..########..|.##########.|.##########.|.##########.|.##########.|............',
    taca: '############|#.########.#|#.########.#|##########.#|.##########.|...######...|....####....|.....##.....|.....##.....|....####....|..########..|..########..',
    ficha: '############|#..........#|#.###.####.#|#.###......#|#.###.####.#|#..........#|#.########.#|#..........#|#.########.#|#..........#|############|............',
    mais: '....####....|....####....|....####....|....####....|############|############|############|############|....####....|....####....|....####....|....####....',
    lapis: '........##..|.......####.|......######|.....######.|....######..|...######...|..######....|.######.....|.#####......|.####.......|.##.........|............',
    borracha: '......####..|.....######.|....########|...##.######|..##...####.|.##.....##..|##.....##...|#.....##....|##...##.....|.##.##......|..###..#####|............',
    balde: '....##......|...#..#.....|..#.####....|..########..|.##########.|###########.|.#########.#|..#######..#|...#####...#|....###...##|.....#....##|............',
    conta: '.........##.|........####|......######|.....#####..|......###...|.....#.##...|....#...#...|...#...#....|..#...#.....|.#...#......|.####.......|##..........',
    espelho: '.....##.....|.....##.....|.##..##..##.|####....####|####.##.####|####.##.####|####....####|####.##.####|####.##.####|.##..##..##.|.....##.....|.....##.....',
    lupa: '..#####.....|.#.....#....|#...#...#...|#...#...#...|#.#####.#...|#...#...#...|#...#...#...|.#.....#....|..#######...|.......###..|........###.|.........##.',
    lixo: '....####....|############|............|.##########.|.#.##.##.##.|.#.##.##.##.|.#.##.##.##.|.#.##.##.##.|.#.##.##.##.|.##########.|.##########.|............',
    disco: '###########.|##.####.####|##.####.####|##......####|############|############|##........##|##.######.##|##........##|##.######.##|############|............',
    pasta: '.####.......|######......|############|############|#..........#|#..........#|#..........#|#..........#|#..........#|############|............|............',
    dado: '.##########.|############|##..####..##|##..####..##|############|####....####|####....####|############|##..####..##|##..####..##|############|.##########.',
    rosto: '...######...|..########..|.##########.|.##.####.##.|.##.####.##.|.##########.|.##########.|.###....###.|.##########.|..########..|...######...|............',
    barras: '..........##|..........##|..........##|......##..##|......##..##|......##..##|..##..##..##|..##..##..##|..##..##..##|..##..##..##|############|............',
    campo: '############|#....##....#|#....##....#|#....##....#|###.####.###|#.#.#..#.#.#|#.#.#..#.#.#|###.####.###|#....##....#|#....##....#|#....##....#|############',
    foto: '............|...####.....|############|#..........#|#...####...#|#..##..##..#|#..#....#..#|#..##..##..#|#...####...#|#..........#|############|............',
    festa: '#....##....#|#....##....#|##...##...##|.##.####.##.|..########..|...######...|....####....|....####....|...######...|...##..##...|..##....##..|..##....##..',
    virar: '....####....|..########..|.##......##.|##........##|............|.#..........|###......###|#####....#..|.#........##|.##......##.|..########..|....####....',
    toca: '..##........|..####......|..######....|..########..|..#########.|..##########|..##########|..#########.|..########..|..######....|..####......|..##........',
    grade: '####.##.####|####.##.####|####.##.####|............|####.##.####|####.##.####|............|####.##.####|####.##.####|####.##.####|............|............',
  };
  const urlIco = {};
  const ico = (n, tam) => {
    if (!urlIco[n]) { const c = document.createElement('canvas'); c.width = c.height = 12; const g = c.getContext('2d'); g.fillStyle = '#fff'; (ICO[n] || '').split('|').forEach((ln, y) => { for (let x = 0; x < ln.length; x++) if (ln[x] === '#') g.fillRect(x, y, 1, 1); }); urlIco[n] = c.toDataURL(); }
    const s = tam || 24; return '<img class="edIco" src="' + urlIco[n] + '" alt="" style="width:' + s + 'px;height:' + s + 'px">';
  };
  const estrelasTxt = (n) => '<span class="edEst">' + '★★★★★'.slice(0, n) + '<i>' + '★★★★★'.slice(n) + '</i></span>';

  // ============================================================================================ OS DADOS: um jeito só de ler clubes, várzea e seleções
  let SBD = null, SBE = null, VZD = null, SEL = null;
  const DD = () => Edicoes.dados;
  const ehVz = (k) => k.startsWith('vz_');
  const time = (k) => (ehVz(k) ? VZD.TIMES_VZ.find((t) => t.k === k.slice(3)) : SBD.TIME_DE[k]);
  const ehNovo = (k) => !!(DD().t[k] && DD().t[k].novo);
  const fabrica = (k) => (ehVz(k) ? VZD.FAB_VZ[k.slice(3)] : SBE.FAB[k]) || {};
  const urlT = (k) => (ehVz(k) ? VZD.urlArte(k.slice(3)) : SBD.urlArte(k));
  const elencoDe = (k) => (ehVz(k) ? VZD.elencoVz(time(k)) : SBD.elencoB(time(k)));
  const forcaDe = (k) => (ehVz(k) ? VZD.forcaTime(time(k)) : SBD.forcaTime(time(k)));
  const estrelasDe = (k) => (ehVz(k) ? VZD.estrelas(time(k)) : time(k).estrelas || 1);
  const ligaDe = (k) => { if (ehVz(k)) return 'VZ'; if (time(k) && time(k).convidado) return 'FORA'; for (const l in SBE.LISTAS) if (SBE.LISTAS[l].some((t) => t.k === k)) return l; return time(k) && time(k).selecao ? 'SEL' : 'R'; };
  const foraDasLigas = () => Object.keys(SBE.FAB).filter((k) => SBD.TIME_DE[k].div0 === 'R' && !(DD().t[k] && DD().t[k].apagado) && !(SBE.FAB[k].novo && !DD().t[k]));
  const timesDe = (l) => (l === 'VZ' ? VZD.TIMES_VZ.map((t) => 'vz_' + t.k) : l === 'SEL' ? (SEL ? SEL.LISTA.map((t) => t.k) : []) : l === 'R' ? SBE.LISTAS.C.map((t) => t.k).concat(foraDasLigas()) : l === 'FORA' ? (SBD.TIMES_FORA || []).map((t) => t.k) : l === 'NOVOS' ? Object.keys(DD().t).filter((k) => ehNovo(k) && !DD().t[k].apagado) : SBE.LISTAS[l].map((t) => t.k));
  const idx = (k, j, pos) => (ehVz(k) ? pos : j._bi != null ? j._bi : pos);             // o lugar do jogador entre os de fábrica (a chave da edição dele)
  const editado = (k) => !!(DD().t[k] || (DD().j[k] && Object.keys(DD().j[k]).length));
  const PAL_POS = { GK: ['#e0a020', L.gk], DEF: ['#2f7fd0', L.def], MID: ['#2f9a4a', L.mid], FWD: ['#d03a30', L.fwd] };
  const selo = (p) => '<em class="edPos" style="background:' + PAL_POS[p][0] + '">' + escH(T(PAL_POS[p][1])) + '</em>';
  const p100 = (v) => Math.round(v * 10);

  // ---- mudar: guarda o de antes (Desfazer), muda, grava e aplica. id igual em seguida (o mesmo controle) conta como uma mudança só.
  // (8.3.0) O MODO AVULSO (avulso(), quem usa: mestre.js): a mesma tela para montar um clube ou um jogador que não é do Editar. O registro
  //   Devolve o time ou o jogador (com cel: as duas comemorações), ou null se a pessoa saiu pelo Cancelar (8.12.0).
  //   provisório (AVK) vive só em Edicoes.dados enquanto a tela está aberta; ao fechar, tudo volta a ser como era e os dados são devolvidos.
  let AV = null; const AVK = 'me_avulso';
  let pilha = [], ultMud = { id: '', t: 0 }, gravou = true;
  const foto = () => ({ d: JSON.stringify(DD()), P: ((t) => (t ? Object.assign({}, t.P) : null))(pilhaT.filter((t) => t.P).pop()) });
  function mudar(id, fn) {
    const agora = Date.now(); if (!id || ultMud.id !== id || agora - ultMud.t > 1500) { pilha.push(foto()); if (pilha.length > 30) pilha.shift(); } ultMud = { id, t: agora };
    fn(DD()); sinal(AV ? true : Edicoes.gravar()); SBE.aplicar();                      // (8.3.0) no modo avulso nada vai para a memória
  }
  function desfazer() { if (!pilha.length) return; const f = pilha.pop(), ok = AV ? (Object.assign(DD(), JSON.parse(f.d)), true) : Edicoes.trocarTudo(JSON.parse(f.d)); if (f.P && TL().P) { TL().P = f.P; if (f.P.k) TL().k = f.P.k; } ultMud = { id: '', t: 0 }; SBE.aplicar(); sinal(ok); render(); }
  function sinal(ok) {
    gravou = ok;
    const e = raiz && raiz.querySelector('.edSalvo'), d = raiz && raiz.querySelector('[data-a="desfazer"]'); if (d) d.disabled = !pilha.length; if (!e) return;
    e.textContent = T(ok ? L.salvo : L.naoSalvou); e.classList.toggle('ruim', !ok); e.classList.remove('pisca'); void e.offsetWidth; e.classList.add('pisca');
  }
  // o registro do time (os nomes de fábrica vão junto: sem isso o sorteio poderia mudar os outros jogadores de uma sessão para a outra)
  function regT(D, k) { const e = D.t[k] || (D.t[k] = {}); if (!ehVz(k) && !e.nomes) e.nomes = SBE.baseElenco(time(k)).map((b) => [b.nome, Math.round(b.off * 1000) / 1000]); return e; }
  function setT(k, campo, v) { mudar(k + '|' + campo, (D) => { const e = regT(D, k); if (!e.novo && JSON.stringify(v) === JSON.stringify(fabrica(k)[campo])) delete e[campo]; else e[campo] = v; }); }

  // ---- os jogadores: o registro completo de um (o visual é o que se vê na partida: vestirVisual, jogo.js)
  const AP = ['pele', 'cabelo', 'estilo', 'barba', 'rosto', 'labio', 'corBarba', 'chuteira', 'manga', 'meiao', 'enfeites', 'nomeCamisa'];
  const visual = (j) => { return j.ed || typeof vestirVisual !== 'function' ? j : vestirVisual(Object.assign({}, j)); };
  const ap = (j) => { const v = visual(j), o = {}; for (const c of AP) if (v[c] != null) o[c] = v[c]; return copia(o); };
  const habDe = (j) => Edicoes.HABS.map((n) => r1(j.hab[n] != null ? j.hab[n] : 5));
  const registro = (j, comHab) => { const v = visual(j), r = { nome: j.nome, g: j.genero === 'F' ? 'F' : 'M', pos: j.posN || j.pos, sem: j.semente >>> 0, ap: ap(j) }; if (comHab) r.hab = habDe(j); if (j.numFixo) r.num = j.numFixo; r.cel = celDe(v); return r; };
  // (8.12.0) as duas comemorações de um jogador: as escolhidas ou o sorteio fixo dele (o mesmo da partida)
  const TODAS_CEL = () => ['aviao', 'joelhada'].concat(Object.keys(CELEBRACOES).filter((k) => k !== 'aviao' && k !== 'joelhada' && k !== 'camisa'), ['camisa']);
  const celDe = (j) => { let c = j.celebsIA; if (!Array.isArray(c) || c.length !== 2 || !c.every((k) => CELEBRACOES[k])) try { c = visualDoJogador(j, j.pos === 'GK').celebsIA; } catch (e) { c = null; } return (c || ['aviao', 'joelhada']).slice(); };
  const celSorteada = () => { const l = TODAS_CEL().filter((k) => !CELEBRACOES[k].cartao), a = l[Math.floor(Math.random() * l.length)], q = l.filter((k) => k !== a); return [a, q[Math.floor(Math.random() * q.length)]]; };   // (tirar a camisa dá amarelo: só para quem escolher)
  const daFicha = (r) => { const h = Edicoes.habObj(r.hab || []); return Object.assign(Edicoes.jogador(r), { pos: r.pos, posN: r.pos, hab: h, media: r1(SBE.mediaPos(h, r.pos)) }); };
  // P = { k, i } (jogador i de um time) ou { l } (jogador criado, sem time)
  const jogDe = (P) => { if (P.l != null) return DD().livres[P.l] ? daFicha(DD().livres[P.l]) : null; const E = elencoDe(P.k); return E.find((j, p) => idx(P.k, j, p) === P.i) || E[0]; };
  function fichaDe(D, P, comHab) {
    if (P.l != null) return D.livres[P.l];
    const J = D.j[P.k] || (D.j[P.k] = {}), j = jogDe(P); if (!ehVz(P.k)) regT(D, P.k);
    if (!J[P.i]) J[P.i] = registro(j, comHab); else if (comHab && !J[P.i].hab) J[P.i].hab = habDe(j);
    return J[P.i];
  }
  const mudaJ = (P, id, fn, comHab) => mudar('j' + (P.l != null ? 'l' + P.l : P.k + P.i) + '|' + id, (D) => fn(fichaDe(D, P, comHab), D));
  // antes de devolver o lugar ao dono de fábrica: quem veio de fora (criado ou de outro time) não se perde, vai para a lista dos sem time
  function guardarVindos(D, k, so) {
    const J = D.j[k] || {}, B = ehVz(k) ? null : SBE.baseElenco(time(k)); if (!B) return;
    for (const i in J) if ((so == null || +i === so) && B[i] && J[i].sem !== B[i].sem >>> 0) { const r = copia(J[i]); delete r.ant; if (!r.hab) r.hab = habDe(jogDe({ k, i: +i })); D.livres.push(r); }
  }
  function trocarJogadores(A, B) {                       // dois lugares quaisquer (times ou a lista dos criados) trocam de dono
    mudar('', (D) => {
      const ra = copia(fichaDe(D, A, true)), rb = copia(fichaDe(D, B, true)); delete ra.ant; delete rb.ant;
      const por = (P, r) => { if (P.l != null) D.livres[P.l] = r; else D.j[P.k][P.i] = r; }; por(A, rb); por(B, ra);
    });
  }

  // ---- as ligas: dois times trocam de lugar (e a troca entra no diário que os saves leem: serieb.js, acertarSave)
  function trocarLiga(D, a, b) {
    const La = ligaDe(a), Lb = ligaDe(b); if (La === Lb) return false;
    const LS = SBE.LISTAS, ks = (l) => LS[l].map((t) => t.k), novo = (l, sai, entra) => { const K = ks(l).map((k) => (k === sai ? entra : k)); if (JSON.stringify(K) === JSON.stringify(SBE.FAB_L[l])) delete D.lig[l]; else D.lig[l] = K; };
    if (LS[La]) novo(La, a, b); if (LS[Lb]) novo(Lb, b, a); D.ops.push([a, b, La, Lb]); return true;
  }
  // leva as ligas para as listas pedidas ({ A: [...], ... }), troca por troca
  function levarLigas(alvo) {
    for (const l in SBE.FAB_L) {
      const quer = new Set(alvo[l] || SBE.FAB_L[l]);
      for (let n = 0; n < 40; n++) {
        const tem = SBE.LISTAS[l].map((t) => t.k), a = tem.find((k) => !quer.has(k)), b = Array.from(quer).find((k) => !tem.includes(k)); if (!a || !b || !SBD.TIME_DE[b]) break;
        if (!trocarLiga(DD(), a, b)) break; SBE.aplicar();
      }
    }
  }
  function tirarTime(k) {                                // um time criado sai do jogo: o lugar dele na liga volta para um time de fábrica que está fora
    mudar('', (D) => { if (ligaDe(k) !== 'R') { const f = foraDasLigas().filter((x) => x !== k), v = f.find((x) => !ehNovo(x)) || f[0]; if (v) trocarLiga(D, k, v); } D.t[k].apagado = 1; });
  }

  // ============================================================================================ O BONECO EM 3D (um renderizador só, desenhado quando muda)
  const Palco = {
    cv: null, R: null, cena: null, cam: null, m: null, giro: -Math.PI / 2, ped: 0, ob: null, sig: '', modo: '', cel: null, chao: null, fem: false,
    ligar(el) {
      if (!el) { this.soltar(); return; }
      if (!this.R) {
        this.cv = document.createElement('canvas'); this.cv.className = 'edCv';
        this.R = new THREE.WebGLRenderer({ canvas: this.cv, alpha: true, antialias: false }); this.R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
        this.cena = new THREE.Scene(); this.cena.add(new THREE.HemisphereLight(0xffffff, 0x9a9088, 0.72)); const s = new THREE.DirectionalLight(0xffffff, 0.42);   /* (8.12.0) a luz não estoura mais: a cor no boneco é a cor escolhida */ s.position.set(1.5, 4, 5); this.cena.add(s);
        this.cam = new THREE.PerspectiveCamera(24, 1, 0.1, 40);
        this.chao = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.05, 20), new THREE.MeshLambertMaterial({ color: 0x3f8f3a })); this.chao.position.y = -0.026; this.cena.add(this.chao);   // (8.12.0) um pedaço de gramado: o pé tem onde pisar
        let x0 = null; this.cv.addEventListener('pointerdown', (e) => { x0 = e.clientX; try { this.cv.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } });
        this.cv.addEventListener('pointermove', (e) => { if (x0 == null) return; this.giro += (e.clientX - x0) * 0.015; x0 = e.clientX; this.pintar(); });
        const solta = () => { x0 = null; }; this.cv.addEventListener('pointerup', solta); this.cv.addEventListener('pointercancel', solta);
        if (window.ResizeObserver) this.ob = new ResizeObserver(() => this.pintar());
      }
      if (this.cv.parentNode !== el) { el.appendChild(this.cv); if (this.ob) { this.ob.disconnect(); this.ob.observe(el); } }
      this.pintar();
    },
    soltar() { if (this.cv && this.cv.parentNode) this.cv.parentNode.removeChild(this.cv); },
    vestir(j, k, n, modo) {                              // o jogador j com o uniforme n (0 ou 1) do time k; modo: 'rosto' (a cabeça), 'peito' (a camisa), 'festa' (o corpo com folga) ou '' (o corpo)
      if (!this.R) return; const gk = j.pos === 'GK'; let tm; try { tm = ehVz(k) ? VZD.timeMotor(time(k)) : SBD.timeMotor(time(k)); } catch (e) { console.warn('[Editar] boneco:', e); return; }
      const U = n ? tm.uniforme2 : tm.uniforme, v = visual(j);
      const o = { camisa: gk ? U.goleiro : U.camisa, listra: U.listra, gola: U.gola, numero: j.numFixo || 10, calcao: U.calcao, meia: gk ? U.goleiro : U.meia, sola: U.sola, modelo: modeloDaCamisa(U, gk), peito: U.peito,
        pele: v.pele || '#946042', cabelo: v.cabelo || '#1C140F', estilo: v.estilo || 0, barba: v.barba, rosto: v.rosto, labio: v.labio, corBarba: v.corBarba, nomeCamisa: v.nomeCamisa || '', manga: v.manga, meiao: v.meiao, chuteira: v.chuteira, luva: gk ? 0xf2f2ee : null, enfeites: v.enfeites, nome: ' ', fundoNome: 'rgba(0,0,0,0)' };
      const sig = JSON.stringify([o, embAtual(k)]); if (this.modo !== modo) { this.modo = modo; this.pintar(); }
      if (this.m && sig === this.sig) return;                                                   // (8.12.0) nada do que se vê mudou: o mesmo boneco
      const velho = this.m; this.parar(); this.m = makeAthlete(Object.assign(o, { emblema: tm.emblema })); this.sig = sig; this.fem = j.genero === 'F'; if (velho) this.cena.remove(velho.raiz);
      if (this.m.etiqueta) this.m.etiqueta.visible = false; if (this.m.sombra) this.m.sombra.visible = false; ATLETAS.delete(this.m);
      this.cena.add(this.m.raiz); this.agora(); if (velho) this.largar(velho);                    // desenha já, no mesmo toque; o velho só sai DEPOIS: enquanto ele existe, a placa de vídeo guarda o programa do material (sem isso, compilava de novo a cada toque)
    },
    largar(m) { try { descartarBoneco(m.raiz); } catch (e) { /* nada */ } this.cena.remove(m.raiz); },
    tirar() { this.parar(); if (this.m) { this.largar(this.m); this.m = null; } this.sig = ''; },
    // (8.12.0) a prévia de uma comemoração no boneco: as mesmas funções da partida (pose, cotovelos, assentamento no chão), sem sair do lugar
    tocar(k) {
      const c = CELEBRACOES[k]; this.parar(); if (!c || !this.m) return; const q = this.cel = { k, c, t: 0, ult: performance.now(), p: { mesh: this.m, dados: { genero: this.fem ? 'F' : 'M' } } };
      const passo = (ag) => { if (this.cel !== q) return; q.t += Math.min(0.05, Math.max(0, (ag - q.ult) / 1000)); q.ult = ag; if (q.t >= c.dur + 0.15) { this.parar(); this.pintar(); return; } this.posar(q); this.agora(); q.raf = requestAnimationFrame(passo); }; q.raf = requestAnimationFrame(passo);
    },
    posar(q) {
      const m = this.m, c = q.c, t = Math.min(q.t, c.dur), P = celebPose(c, t); aplicarPoseCeleb(m, c, P, t < c.swing ? Math.sin(t * 11) * 0.7 : 0, { x: 0, y: 0, z: 0 }, -this.giro); aplicarPoseCelebExtras(m, P); celebNoChao(m, c, t, P);
      if (c.aoQuadro) { c.aoQuadro(q.p, m, t); const S = m._camisaMao; if (S && S.visible) { if (S.parent !== this.cena) this.cena.add(S); S.quaternion.copy(this.cam.quaternion); S.rotateZ(t > 1.2 && t < 3.6 ? (t - 1.2) * 9 : Math.sin(t * 5) * 0.12); } }   // a camisa na mão olha para esta câmera, não para a do jogo
    },
    parar() {
      const q = this.cel; if (!q) return; this.cel = null; cancelAnimationFrame(q.raf); const m = this.m; if (!m) return; if (q.p.semCamisa) trocarCamisa(q.p, false);
      aplicarPoseCeleb(m, {}, Object.assign({}, POSE0, { aLx: 0, aRx: 0 }), 0, { x: 0, y: 0, z: 0 }, -this.giro); aplicarPoseCelebExtras(m, POSE0); m.raiz.position.set(0, 0, 0); m.raiz.rotation.set(0, this.giro, 0);
    },
    pintar() { if (!this.ped) this.ped = requestAnimationFrame(() => { this.ped = 0; this.agora(); }); },
    agora() {
      const p = this.cv && this.cv.parentNode; if (!p || !this.R) return; const w = p.clientWidth, h = p.clientHeight; if (w < 20 || h < 20) return;
      const q = this.cv.width + 'x' + this.cv.height; this.R.setSize(w, h, false); if (q !== this.cv.width + 'x' + this.cv.height) this.cv.style.width = this.cv.style.height = '100%';
      const [alt, y, larg, sobe] = { rosto: [0.98, 1.62, 1, 0.08], peito: [0.9, 1.0, 0.86, 0.06], festa: [3.0, 1.2, 1.9, 0.45] }[this.modo] || [2.3, 1.05, 1.5, 0.2], d = Math.max(alt, larg * h / w) / (2 * Math.tan(12 * Math.PI / 180));   // altura e largura que têm de caber, o meio do quadro e o quanto a câmera olha de cima
      this.cam.aspect = w / h; this.cam.position.set(0, y + sobe, d + 0.3); this.cam.lookAt(0, y, 0); this.cam.updateProjectionMatrix();
      if (this.m && !this.cel) this.m.raiz.rotation.y = this.giro; this.R.render(this.cena, this.cam);
    },
    fim() { cancelAnimationFrame(this.ped); this.ped = 0; if (this.cena) this.tirar(); this.soltar(); if (this.ob) this.ob.disconnect(); if (this.chao) { this.chao.geometry.dispose(); this.chao.material.dispose(); } if (this.R) try { this.R.dispose(); this.R.forceContextLoss(); } catch (e) { /* nada */ } this.R = this.cv = this.cena = this.ob = this.chao = null; this.modo = ''; },
  };
  // ============================================================================================ A TELA
  let raiz = null, pilhaT = [], H = [], arqIn = null;
  const TL = () => pilhaT[pilhaT.length - 1];
  const act = (fn) => { H.push(fn); return 'data-a="' + (H.length - 1) + '"'; };          // o toque de cada botão da tela desenhada agora
  const btn = (fn, html, cls, attr) => '<button type="button" class="pxBtn ' + (cls || '') + '" ' + act(fn) + ' ' + (attr || '') + '>' + html + '</button>';
  const ir = (t) => { pilhaT.push(t); render(); };
  function voltar() { if (raiz.querySelector('.edVeu')) { fecharVeu(); return; } const t = TL(); if (t && t.troca) { t.troca = false; render(); return; } pilhaT.pop(); if (!pilhaT.length) fechar(); else render(); }
  const lin = (rot, html, cls) => '<div class="edLin ' + (cls || '') + '"><span>' + escH(T(rot)) + '</span>' + html + '</div>';
  const passo = (rot, txt, fn, extra) => lin(rot, '<div class="edPasso">' + btn(() => fn(-1), '−', '', 'aria-label="' + escH(T(rot)) + ' -"') + '<b>' + (extra || '') + escH(txt) + '</b>' + btn(() => fn(1), '+', '', 'aria-label="' + escH(T(rot)) + ' +"') + '</div>');
  const campo = (rot, v, max, fn, cls) => { H.push(fn); return lin(rot, '<input class="edTxt" type="text" autocomplete="off" spellcheck="false" maxlength="' + max + '" value="' + escH(v) + '" data-i="' + (H.length - 1) + '" aria-label="' + escH(T(rot)) + '">', cls); };
  const escolher = (rot, ops, v, fn) => { H.push(fn); return lin(rot, '<select class="edTxt" data-i="' + (H.length - 1) + '" aria-label="' + escH(T(rot)) + '">' + ops.map(([o, n]) => '<option value="' + escH(o) + '"' + (o === v ? ' selected' : '') + '>' + escH(n) + '</option>').join('') + '</select>'); };
  const chips = (rot, ops, v, fn) => lin(rot, '<div class="edChips">' + ops.map(([o, n]) => btn(() => fn(o), escH(n), o === v ? 'on' : '')).join('') + '</div>');
  const amostra = (rot, cor, fn, volta) => '<button type="button" class="edCor" ' + act(() => corDe(cor, fn, volta)) + ' aria-label="' + escH(T(rot)) + '"><i style="background:' + cor + '"></i><span>' + escH(T(rot)) + '</span></button>';
  const gira = (lista, v, d) => { const i = lista.indexOf(v); return lista[((i < 0 ? 0 : i + d) + lista.length) % lista.length]; };
  const img = (k, t) => '<img class="edEsc" src="' + urlT(k) + '" alt="" style="width:' + t + 'px;height:' + t + 'px">';

  function abrirVeu(html, cls) { fecharVeu(); const v = document.createElement('div'); v.className = 'edVeu'; v.innerHTML = '<div class="edCaixa ' + (cls || '') + '" role="dialog" aria-modal="true">' + html + '</div>'; raiz.appendChild(v); return v; }
  function fecharVeu() { const v = raiz.querySelector('.edVeu'); if (v) v.remove(); }
  const pergunta = (txt, fn, sim) => abrirVeu('<p>' + escH(txt) + '</p><div class="edBts">' + (fn ? btn(fecharVeu, escH(T(L.cancelar))) : '') + btn(() => { fecharVeu(); if (fn) fn(); }, escH(T(fn ? sim || L.sim : L.ok)), 'on') + '</div>');
  // a paleta: 32 cores prontas, as do time e o seletor do aparelho para qualquer outra
  function corDe(cor, fn, volta) {
    const k = TL().k, t = k && time(k), prop = t ? Array.from(new Set(t.uni.concat(t.uni2).filter(ehHex).map((c) => c.toLowerCase()))).slice(0, 10) : [];
    const q = (c) => '<button type="button" class="edQ' + (c.toLowerCase() === String(cor).toLowerCase() ? ' on' : '') + '" style="background:' + c + '" ' + act(() => { fecharVeu(); fn(c); }) + ' aria-label="' + c + '"></button>';
    H.push((v) => { if (ehHex(v)) { fecharVeu(); fn(v); } });
    const v = abrirVeu('<div class="edPal">' + PAL32.map(q).join('') + '</div>' + (prop.length ? '<div class="edPal">' + prop.map(q).join('') + '</div>' : '') + '<div class="edBts"><label class="pxBtn edOutra">' + escH(T(L.outraCor)) + '<input type="color" value="' + (ehHex(cor) ? cor : '#ffffff') + '" data-i="' + (H.length - 1) + '"></label>' + btn(() => (volta ? volta() : fecharVeu()), escH(T(L.cancelar))) + '</div>', 'pal'); return v;
  }

  // ---- o desenho de tudo. Um campo de texto que perde o foco porque a pessoa tocou num botão não pode redesenhar a tela antes do toque chegar
  //   (o botão sumiria debaixo do dedo): nesse caso o desenho espera um instante (adia).
  let adia = false, espera = 0;
  const semK = (k) => !!k && (!time(k) || (!ehVz(k) && SBE.FAB[k] && SBE.FAB[k].novo && (!DD().t[k] || !!DD().t[k].apagado))), sumiu = (t) => semK(t.k) || (!!t.P && (semK(t.P.k) || (t.P.l != null && !DD().livres[t.P.l])));
  function render() {
    if (!raiz) return; clearTimeout(espera); if (adia || (espera && raiz.querySelector('.edVeu'))) { espera = setTimeout(render, 260); return; } espera = 0; H = [];
    while (pilhaT.length > 1 && sumiu(TL())) pilhaT.pop();     // o Desfazer pode ter tirado do jogo o time ou o jogador que estava aberto
    const t = TL(), rol = {}; raiz.querySelectorAll('[data-rol]').forEach((e) => { rol[e.dataset.rol] = [e.scrollTop, e.scrollLeft]; });
    const chave = t.n + '|' + (t.k || '') + '|' + (t.aba || '') + '|' + (t.l || ''); if (raiz.dataset.chave !== chave) { for (const x in rol) if (x !== 'ligas') delete rol[x]; raiz.dataset.chave = chave; }
    if (t.aba !== 'cel') Palco.parar(); Palco.soltar(); const R = TELAS[t.n](t); raiz.classList.toggle('noInicio', t.n === 'inicio');
    raiz.innerHTML = '<header class="edTopo">' + btn(voltar, escH(T(AV && pilhaT.length === 1 ? L.pronto : L.voltar)), 'edVolta' + (AV && pilhaT.length === 1 ? ' on' : '')) + (R.img || '') + '<div class="edTit"><b>' + escH(R.tit) + '</b>' + (R.sub ? '<small>' + R.sub + '</small>' : '') + '</div>' + (AV && pilhaT.length === 1 ? btn(() => { const sai = () => { AV.larga = true; fechar(); }; if (pilha.length) pergunta(T(L.descartar), sai); else sai(); }, escH(T(L.cancelar)), 'edCancela') : '') + '<span class="edSalvo' + (gravou ? '' : ' ruim') + (AV ? ' av' : '') + '" role="status">' + (!gravou ? escH(T(L.naoSalvou)) : pilha.length ? escH(T(L.salvo)) : '') + '</span><button type="button" class="pxBtn" data-a="desfazer"' + (pilha.length ? '' : ' disabled') + (R.semDesf && !pilha.length ? ' style="visibility:hidden"' : '') + '>' + escH(T(L.desfazer)) + '</button></header><div class="edCorpo ' + (R.cls || '') + '">' + R.html + '</div>';
    raiz.querySelectorAll('[data-rol]').forEach((e) => { const v = rol[e.dataset.rol]; if (v) { e.scrollTop = v[0]; e.scrollLeft = v[1]; } });
    const on = raiz.querySelector('.edLigas .on'); if (on && !rol.ligas) try { const p = on.parentNode; p.scrollLeft = on.offsetLeft - p.clientWidth / 2 + on.offsetWidth / 2; } catch (e) { /* nada */ }
    if (R.depois) R.depois();
  }
  // o boneco da tela. modo: a câmera (ver Palco.vestir)
  let frente = '';
  function boneco(j, k, n, modo) { const f = raiz.dataset.chave + (modo || ''); if (f !== frente) { frente = f; Palco.giro = -Math.PI / 2; } const el = raiz.querySelector('.edPalco'); if (!el || !j) return; Palco.ligar(el); try { Palco.vestir(j, k, n, modo || ''); } catch (e) { console.warn('[Editar] boneco:', e); } }
  const girar = () => btn(() => { Palco.giro += Math.PI; Palco.pintar(); }, ico('virar', 20), 'edGira', 'aria-label="' + escH(T(L.virar)) + '"');   // (8.12.0) as costas num toque (o número, as marcas)
  const abas = (t, lista) => '<nav class="edAbas">' + lista.map(([a, ic, n]) => btn(() => { if (t.aba !== a) { t.aba = a; t.troca = false; t.sel = null; render(); } }, ico(ic, 22) + '<span>' + escH(T(n)) + '</span>', t.aba === a ? 'on' : '')).join('') + '</nav>';
  const faixaLigas = (t, ls) => '<div class="edLigas" data-rol="ligas">' + ls.map((l) => btn(() => { t.l = l; if (l === 'SEL' && !SEL) carregarSel(); else render(); }, escH(T(LIGA_N[l])), t.l === l ? 'on' : '')).join('') + '</div>';
  const cartaoT = (k, fn) => btn(() => fn(k), (editado(k) ? '<i class="edMarca">' + ico('lapis', 12) + '</i>' : '') + img(k, 40) + '<b>' + escH(T(time(k).nome)) + '</b>' + estrelasTxt(estrelasDe(k)), 'edTime');
  async function carregarSel() { try { SEL = await Fases.carregar('selecoes'); SEL.registrar(SBD); } catch (e) { console.warn('[Editar] seleções:', e); SEL = null; } render(); }
  const TODAS = () => ['A', 'B', 'R', 'NOVOS'].concat(LIGAS_JOGO.slice(2), ['FORA'], VZD ? ['VZ'] : [], ['SEL']);
  const linhaJ = (j, extra) => selo(j.posN || j.pos) + '<b>' + escH(j.nome) + '</b><em class="edMed">' + p100(j.media) + '</em>' + (extra || '');
  const corHex = (c) => (typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c);

  // (8.23.0, pedido do Herick) O FUTEBOL FEMININO NO EDITAR: a tela inicial escolhe quais times aparecem. O clube (nome, cores, escudo, cidade, uniforme, estádio) é um só para os dois; as
  //   jogadoras, o comando, a formação, a escalação e as ligas são de cada um (jogo.js: Edicoes.genero). Ao fechar, o jogo volta ao masculino
  const ehF = () => typeof MundoGenero !== 'undefined' && MundoGenero.fem();
  async function trocarFut(q) { if ((q === 'F') === ehF() || trocarFut.on || typeof MundoGenero === 'undefined') return; trocarFut.on = true; try { SBE.sessao(false); await MundoGenero.preparar(q); if (!raiz) return; SBE.sessao(true); SBE.aplicar(); pilha = []; ultMud = { id: '', t: 0 }; minis = new Map(); chMinis = ''; pilhaT = [{ n: 'inicio' }]; render(); } catch (e) { console.warn('[Editar] feminino:', e); if (raiz) { SBE.sessao(true); pergunta(T(L.semRede)); } } finally { trocarFut.on = false; } }
  const TELAS = {
    inicio() {
      const g = (fn, ic, n) => btn(fn, ico(ic, 48) + '<b>' + escH(T(n)) + '</b>', 'edGrande');
      const F0 = ehF(), gen = '<div class="edBts edGen">' + [['F', L.fem], ['M', L.masc]].map(([q, n]) => btn(() => trocarFut(q), escH(T(n)), (q === 'F') === F0 ? 'on' : '')).join('') + '</div>';   // (8.23.0) os times femininos ou os masculinos
      return { tit: T(L.editar), cls: 'ini', semDesf: true, html: '<div class="edPainel">' + gen + '<div class="edInicio">' + g(() => ir({ n: 'times', l: 'A' }), 'escudo', L.times) + g(() => ir({ n: 'jogadores', l: 'NOVOS', q: '' }), 'gente', L.jogadores) + g(() => ir({ n: 'ligas', e: 'A', d: 'R' }), 'taca', L.ligas) + g(criarTime, 'camisa', L.criarTime) + g(criarJogador, 'mais', L.criarJog) + '</div>' +
        '<div class="edBts edRod">' + btn(exportar, ico('disco', 18) + escH(T(L.exportar))) + btn(() => arquivo('.json,application/json', importar), ico('pasta', 18) + escH(T(L.importar))) + btn(() => pergunta(T(ehF() ? L.cTudoF : L.cTudo), tudoOriginal), escH(T(L.original))) + '</div></div>' };
    },
    times(t) { return listaTimes(t, T(L.times), (k) => ir({ n: 'time', k, aba: 'dados', kit: 0 }), true); },
    pegaTime(t) { return listaTimes(t, t.tit, t.ao); },
    pegaJog(t) { const E = elencoDe(t.k); return { tit: t.tit, img: img(t.k, 32), sub: escH(T(time(t.k).nome)), html: '<div class="edRola edDuas" data-rol="c">' + E.map((j, p) => btn(() => t.ao({ k: t.k, i: idx(t.k, j, p) }, j), linhaJ(j), 'edJog')).join('') + '</div>' }; },
    jogadores(t) {
      let corpo;
      const linha = (j, P, k) => btn(() => ir({ n: 'jog', P, aba: 'dados', k }), linhaJ(j, k && P.l == null ? img(k, 20) : ''), 'edJog');
      if (t.q.trim()) { corpo = t.q.trim().length < 2 ? '<p class="edVazio">' + escH(T(L.minimo3)) + '</p>' : buscar(t.q.trim()).map(([j, P, k]) => linha(j, P, k)).join(''); }
      else corpo = DD().livres.map((r, l) => linha(daFicha(r), { l }, null)).join('') + timesDe('NOVOS').map((k) => elencoDe(k).map((j, p) => linha(j, { k, i: idx(k, j, p) }, k)).join('')).join('');
      H.push((v) => { t.q = String(v).slice(0, 24).trimStart(); render(); });
      return { tit: T(L.jogadores), html: '<div class="edBusca"><label>' + ico('lupa', 20) + '<input class="edTxt" type="search" placeholder="' + escH(T(L.buscar)) + '" value="' + escH(t.q) + '" data-i="' + (H.length - 1) + '" aria-label="' + escH(T(L.buscar)) + '"></label>' + btn(() => ir({ n: 'times', l: 'A' }), ico('escudo', 18) + escH(T(L.times))) + btn(criarJogador, ico('mais', 18) + escH(T(L.criarJog)), 'on') + '</div><div class="edRola edDuas" data-rol="c">' + (corpo || '<p class="edVazio">' + escH(T(L.nada)) + '</p>') + '</div>' };
    },
    time(t) {
      const k = t.k, tm = time(k), vz = ehVz(k), sel = !!tm.selecao, f = forcaDe(k), lg = ligaDe(k);
      const ab = [['dados', 'ficha', L.aTime], ['escudo', 'escudo', L.aEscudo], ['uni', 'camisa', L.aUni], ['elenco', 'gente', L.aElenco]]; if (!vz && !sel && !tm.convidado && !AV) ab.push(['liga', 'taca', L.aLiga]); if (AV) ab.splice(3, 1);
      const A = ABAS_T[t.aba](t, k, tm), st = estrelasDe(k);
      const lado = t.aba === 'dados' || t.aba === 'uni' ? '<aside class="edLado"><div class="edPalco">' + girar() + '</div>' + (AV ? '' : '<div class="edForca">' + ['gk', 'def', 'mid', 'fwd'].map((s) => '<span><small>' + escH(T(L[s])) + '</small><b>' + p100(f[s]) + '</b></span>').join('') + '</div>') + '</aside>' : '';
      return { tit: T(tm.nome), img: img(k, 32), sub: AV ? '' : estrelasTxt(st) + ' <span>' + escH(T(L.forca)) + ' ' + p100(f.media) + '</span> <span>' + escH(T(LIGA_N[lg])) + '</span>', html: abas(t, ab) + A.html + lado, cls: 'com',
        depois: () => { if (lado || t.aba === 'escudo') { const E = elencoDe(k), craque = t.gk ? E.find((j) => j.pos === 'GK') : E.slice(0, 11).filter((j) => j.pos !== 'GK').sort((a, b) => b.media - a.media)[0]; boneco(craque, k, t.kit || 0, t.aba === 'escudo' ? 'peito' : ''); } if (A.depois) A.depois(); } };
    },
    jog(t) {
      const j = jogDe(t.P), k = t.P.k || (AV ? AVK : Object.keys(SBE.FAB)[0]), A = ABAS_J[t.aba](t, j, t.P);
      return { tit: j.nome, img: t.P.k ? img(t.P.k, 32) : '', sub: AV ? selo(j.posN || j.pos) : selo(j.posN || j.pos) + ' <span>' + escH(T(L.forca)) + ' <b class="edMedT">' + p100(j.media) + '</b></span> <span>' + escH(t.P.k ? T(time(t.P.k).nome) : T(L.semTime)) + '</span>', cls: 'com',
        html: abas(t, [['dados', 'ficha', L.aDados], ['visual', 'rosto', L.aVisual], ['cel', 'festa', L.comemora]].concat(AV ? [] : [['hab', 'barras', L.aHab]])) + A.html + '<aside class="edLado"><div class="edPalco">' + (t.aba === 'cel' ? '' : girar()) + '</div>' + (A.pe || '') + '</aside>', depois: () => { boneco(j, k, 0, t.aba === 'cel' ? 'festa' : t.aba === 'visual' && t.perto !== false ? 'rosto' : ''); if (A.depois) A.depois(); } };
    },
    ligas(t) {
      const op = LIGAS_JOGO.slice(0, 2).concat(['R'], LIGAS_JOGO.slice(2)).map((l) => [l, T(LIGA_N[l])]);
      const col = (lado, outro) => { H.push((v) => { t[lado] = v; if (t[outro] === v) t[outro] = v === 'R' ? 'A' : 'R'; t.a = t.b = null; render(); }); const i = H.length - 1, sl = lado === 'e' ? 'a' : 'b'; return '<section><select class="edTxt" data-i="' + i + '" aria-label="' + escH(T(L.aLiga)) + '">' + op.map(([o, n]) => '<option value="' + o + '"' + (o === t[lado] ? ' selected' : '') + '>' + escH(n) + '</option>').join('') + '</select><div class="edRola" data-rol="' + lado + '">' + linhasLiga(t[lado], t[sl], (k) => { t[sl] = t[sl] === k ? null : k; render(); }) + '</div></section>'; };
      const pronto = t.a && t.b, txt = pronto ? Tf(L.entrarLugar, T(time(t.a).nome), T(time(t.b).nome)) : T(L.escolhaDois);
      return { tit: T(L.ligas), sub: escH(txt), cls: 'ligas', html: col('e', 'd') + '<div class="edMeio">' + (t.a ? img(t.a, 44) : '<i></i>') + btn(() => { const a = t.a, b = t.b; t.a = t.b = null; mudar('', (D) => trocarLiga(D, a, b)); render(); }, escH(T(L.trocar)), pronto ? 'on' : '', pronto ? '' : 'disabled') + (t.b ? img(t.b, 44) : '<i></i>') + '</div>' + col('d', 'e') };
    },
  };
  function listaTimes(t, tit, ao, criar) {
    const ks = timesDe(t.l), grupo = t.l === 'R', C = SBE.LISTAS.C.length;
    return { tit, html: faixaLigas(t, TODAS().filter((l) => !t.fora || !t.fora.includes(l))) + '<div class="edRola edTimes" data-rol="c">' + (criar && (t.l === 'NOVOS' || t.l === 'R') ? btn(criarTime, ico('mais', 36) + '<b>' + escH(T(L.criarTime)) + '</b>', 'edTime') : '') + (ks.length ? ks.map((k, i) => (grupo && i === 0 ? '<h4>' + escH(T(L.serieC)) + '</h4>' : grupo && i === C ? '<h4>' + escH(T(L.fora)) + '</h4>' : '') + cartaoT(k, ao)).join('') : criar ? '' : '<p class="edVazio">' + escH(T(L.nada)) + '</p>') + '</div>' };
  }
  const linhasLiga = (l, sel, ao) => { const ks = timesDe(l), C = SBE.LISTAS.C.length; return ks.map((k, i) => (l === 'R' && i === 0 ? '<h4>' + escH(T(L.serieC)) + '</h4>' : l === 'R' && i === C ? '<h4>' + escH(T(L.fora)) + '</h4>' : '') + btn(() => ao(k), img(k, 26) + '<b>' + escH(T(time(k).nome)) + '</b>' + estrelasTxt(estrelasDe(k)), 'edJog' + (sel === k ? ' on' : ''))).join(''); };
  // a busca: todos os times (as seleções só se já foram abertas); sem diferença de acento nem de maiúscula
  const semAc = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function buscar(q) {
    const s = semAc(q), out = []; DD().livres.forEach((r, l) => { if (semAc(r.nome).includes(s)) out.push([daFicha(r), { l }, null]); });
    for (const l of TODAS()) { if (l === 'NOVOS') continue; for (const k of timesDe(l)) { const E = elencoDe(k); for (let p = 0; p < E.length; p++) if (semAc(E[p].nome).includes(s)) { out.push([E[p], { k, i: idx(k, E[p], p) }, k]); if (out.length >= 80) return out; } } }
    return out;
  }

  // ============================================================================================ O TIME
  const ABAS_T = {
    dados(t, k, tm) {
      const e = DD().t[k] || {}, vz = ehVz(k), F = Object.keys(FORMACOES), TA = Object.keys(TATICAS), EA = window.EstadiosA, md = EA ? [''].concat(EA.modelos().filter((m) => EA.nome(m))) : [''];
      const lig = ligaDe(k), br = ['A', 'B', 'C', 'R'].includes(lig), C0 = (window.MundoFJS && window.MundoFJS.CID[k]) || (tm && tm.cid) || ['', ''];
      const refaz = (campoN, n) => (v) => { const x = limpo(v, n); if (x && x !== tm[campoN]) setT(k, campoN, campoN === 'sigla' ? x.toUpperCase() : x); render(); };
      const cid = e.cidade || (C0[0] ? T(C0[0]) : '');
      if (AV) return { html: '<div class="edRola edForm" data-rol="c">' + campo(L.nome, tm.nome, 24, refaz('nome', 24), 'larga') + campo(L.sigla, tm.sigla, 3, refaz('sigla', 3)) + campo(L.cidade, cid, 24, (v) => { const x = limpo(v, 24); if (x) mudar(k + '|cidade', (D) => { regT(D, k).cidade = x; }); render(); }) + '</div>' };
      return { html: '<div class="edRola edForm" data-rol="c">' + campo(L.nome, T(tm.nome), 24, refaz('nome', 24), 'larga') + campo(L.sigla, tm.sigla, 3, refaz('sigla', 3)) + campo(L.tecnico, tm.tecnico, 24, refaz('tecnico', 24)) +
        (vz || tm.selecao ? '' : campo(L.cidade, cid, 24, (v) => { const x = limpo(v, 24); if (x !== cid) mudar(k + '|cidade', (D) => { const r = regT(D, k); if (x && (!C0[0] || x !== T(C0[0]))) r.cidade = x; else delete r.cidade; }); render(); }) + (br ? escolher(L.estado, UFS.map((u) => [u, u]), tm.uf || C0[1] || 'SP', (v) => { setT(k, 'uf', v); render(); }) : '')) +
        passo(L.formacao, tm.formacao, (d) => { setT(k, 'formacao', gira(F, tm.formacao, d)); render(); }) + passo(L.tatica, T(TATICAS[tm.tatica] ? TATICAS[tm.tatica].nome : tm.tatica), (d) => { setT(k, 'tatica', gira(TA, tm.tatica, d)); render(); }) +
        (vz || tm.selecao || md.length < 2 ? '' : passo(L.estadio, e.est ? EA.nome(e.est) : T(L.padrao), (d) => { const v = gira(md, e.est || '', d); mudar(k + '|est', (D) => { const r = regT(D, k); if (v) r.est = v; else delete r.est; }); render(); })) +
        '<div class="edBts larga">' + (ehNovo(k) ? btn(() => pergunta(Tf(L.cExcluir, tm.nome), () => { tirarTime(k); pilhaT.pop(); render(); }), ico('lixo', 18) + escH(T(L.excluirTime))) : btn(() => pergunta(Tf(L.cTime, T(tm.nome)), () => { mudar('', (D) => { guardarVindos(D, k); delete D.t[k]; delete D.j[k]; }); render(); }), escH(T(L.original)), '', editado(k) ? '' : 'disabled')) + '</div></div>' };
    },
    escudo(t, k) { return editorEscudo(t, k); },
    uni(t, k, tm) {
      const n = t.kit || 0, cp = n ? 'uni2' : 'uni', U = tm[cp], M = modeloAtual(k, n), hx = coresDoModelo(M);
      const cor = (i, rot) => amostra(rot, corHex(U[i]), (c) => { t.gk = i === 6; const V = U.slice(); V[i] = c; setT(k, cp, V); render(); });
      const poe = (id, fn) => { mudar(k + '|kit' + n + id, (D) => { const e = regT(D, k); if (!e.kit) e.kit = [null, null]; const Q = copia(modeloAtual(k, n)); fn(Q); e.kit[n] = Q; }); t.gk = false; render(); };
      const G = Object.keys(GOLA_N), TX = Object.keys(TEX_N), esc = M.esc || 'e';
      return { html: '<div class="edRola edForm" data-rol="c"><div class="edChips larga">' + btn(() => { t.kit = 0; render(); }, escH(T(L.uni1)), n ? '' : 'on') + btn(() => { t.kit = 1; render(); }, escH(T(L.uni2)), n ? 'on' : '') + btn(() => { t.gk = !t.gk; render(); }, escH(T(L.goleiro)), t.gk ? 'on' : '') + '</div>' +
        '<div class="edMods larga" data-rol="mods">' + MODS().map((m, i) => '<button type="button" class="edMod' + (assina(M) === m.s ? ' on' : '') + '" ' + act(() => poe('m', (Q) => vestirModelo(Q, m.M, U))) + ' aria-label="' + escH(T(L.desenho)) + ' ' + (i + 1) + '"><canvas width="44" height="40" data-m="' + i + '"></canvas></button>').join('') + '</div>' +
        '<div class="edCores larga">' + cor(0, L.camisa) + cor(1, L.listra) + cor(2, L.gola) + cor(3, L.calcao) + cor(4, L.meia) + cor(6, L.goleiro) + hx.map((c, i) => amostra(L.detalhe, c, (v) => poe('c' + i, (Q) => trocarCor(Q, c, v)))).join('') + '</div>' +
        '<div class="edLin larga"><span>' + escH(T(L.lugarEsc)) + '</span><div class="edChips">' + Object.keys(ESC_N).map((x) => '<button type="button" class="edMod' + (esc === x ? ' on' : '') + '" ' + act(() => { mudar(k + '|esc', (D) => { const e = regT(D, k), K = [copia(modeloAtual(k, 0)), copia(modeloAtual(k, 1))]; for (const Q of K) if (x === 'e') delete Q.esc; else Q.esc = x; e.kit = K; }); render(); }) + ' aria-label="' + escH(T(ESC_N[x])) + '"><canvas width="44" height="40" data-esc="' + x + '"></canvas></button>').join('') + '</div></div>' +
        passo(L.gola, T(GOLA_N[M.gola || 'redonda']), (d) => poe('g', (Q) => { Q.gola = gira(G, Q.gola || 'redonda', d); })) + passo(L.textura, T(TEX_N[(M.tex && M.tex.t) || '']), (d) => poe('t', (Q) => { const v = gira(TX, (Q.tex && Q.tex.t) || '', d); if (v) Q.tex = { t: v, k: 0.07 }; else delete Q.tex; })) + '</div>',
      depois: () => {
        const o = { camisa: U[0], listra: U[1], gola: U[2], calcao: U[3] };
        pintarMods(raiz.querySelectorAll('canvas[data-m]'), U, o, t.vistoM ? null : assina(M));
        raiz.querySelectorAll('canvas[data-esc]').forEach((c) => miniCamisa(c, { base: 'c', gola: 'redonda' }, o, urlT(k), c.dataset.esc));
        const on = raiz.querySelector('.edMods .on'), p = on && on.parentNode; if (p && !t.vistoM) { t.vistoM = 1; p.scrollLeft = on.offsetLeft - p.clientWidth / 2; }
      } };
    },
    elenco(t, k, tm) {
      const E = elencoDe(k), vz = ehVz(k), P = (j, p) => ({ k, i: idx(k, j, p) }), s = t.sel != null ? E[t.sel] : null;
      const toque = (p) => () => {
        if (t.troca && t.sel != null && t.sel !== p) { const a = t.sel; t.troca = false; t.sel = p; mudar('', (D) => { const e = regT(D, k), O = E.map((j) => j._bi); [O[a], O[p]] = [O[p], O[a]]; if (O.every((v, i) => v === i)) delete e.ordem; else e.ordem = O; }); render(); return; }
        if (t.sel === p && !t.troca) { ir({ n: 'jog', P: P(E[p], p), aba: 'dados', k }); return; } t.sel = p; render();
      };
      const bt = (j, p) => btn(toque(p), (vz ? '' : '') + linhaJ(Object.assign({}, j, { posN: j.posN || j.pos })), 'edJog' + (t.sel === p ? ' on' : ''));
      let campoH = '';
      if (!vz) {                                          // o campo com os 11 no desenho da formação
        const LN = [1].concat(String(tm.formacao).split('-').map(Number)); let p = 0; campoH = '<div class="edCampo">' + LN.map((n) => { const l = []; for (let i = 0; i < n; i++, p++) { const j = E[p]; l.push('<button type="button" class="edPe' + (t.sel === p ? ' on' : '') + '" ' + act(toque(p)) + '><i style="background:' + PAL_POS[j.pos][0] + '">' + p100(j.media) + '</i><small>' + escH(j.nome.split(' ')[0]) + '</small></button>'); } return '<div>' + l.join('') + '</div>'; }).reverse().join('') + '</div>';
      }
      const F = Object.keys(FORMACOES), nv = (d) => mudar(k + '|nivel', (D) => { E.forEach((j, p) => { const r = fichaDe(D, P(j, p), true); r.hab = r.hab.map((v) => r1(clampN(v + d * 0.2, 1, 10))); }); });
      const acoes = '<div class="edAcoes">' + (s ? '<div class="edSel">' + linhaJ(s) + '</div>' + (t.troca ? '<p>' + escH(Tf(L.toqueOutro, s.nome)) + '</p>' : '') + '<div class="edBts">' + btn(() => ir({ n: 'jog', P: P(s, t.sel), aba: 'dados', k }), ico('lapis', 18) + escH(T(L.editar)), 'on') + (vz ? '' : btn(() => { t.troca = !t.troca; render(); }, escH(T(L.trocar)), t.troca ? 'on' : '')) + btn(() => trazer(P(s, t.sel)), escH(T(L.trazer))) + '</div>' : '') + '</div>';
      return { html: campoH + '<div class="edRola edBanco" data-rol="c">' + acoes + (vz ? E.map(bt).join('') : '<h4>' + escH(T(L.banco)) + '</h4>' + E.slice(11).map((j, i) => bt(j, i + 11)).join('')) + passo(L.formacao, tm.formacao, (d) => { setT(k, 'formacao', gira(F, tm.formacao, d)); render(); }) + passo(L.nivel, String(p100(forcaDe(k).media)), (d) => { nv(d); render(); }) + '</div>' };
    },
    liga(t, k, tm) {
      const lg = ligaDe(k), fora = lg === 'R' || lg === 'C'; if (!t.lg || t.lg === lg || (t.lg === 'R' && fora)) t.lg = fora ? 'B' : 'R'; if (t.alvo && ligaDe(t.alvo) === lg) t.alvo = null;
      const op = (fora ? [] : ['R']).concat(LIGAS_JOGO.filter((l) => l !== lg)).map((l) => [l, T(LIGA_N[l])]);
      return { html: '<div class="edLigaT"><div class="edCol"><p>' + escH(T(lg === 'R' ? L.colLiga : L.escolhaUm)) + '</p>' + escolher(L.aLiga, op, t.lg, (v) => { t.lg = v; t.alvo = null; render(); }) + '<div class="edMeio dei">' + img(k, 44) + btn(() => { const b = t.alvo; t.alvo = null; t.lg = null; mudar('', (D) => trocarLiga(D, k, b)); render(); }, escH(T(L.trocar)), t.alvo ? 'on' : '', t.alvo ? '' : 'disabled') + (t.alvo ? img(t.alvo, 44) : '<i></i>') + '</div><p class="edMiudo">' + escH(T(L.esperaSave)) + '</p></div><div class="edRola" data-rol="c">' + linhasLiga(t.lg, t.alvo, (x) => { t.alvo = t.alvo === x ? null : x; render(); }) + '</div></div>' };
    },
  };
  // trazer alguém para o lugar de P: de outro time ou da lista dos criados
  function trazer(P) {
    const n = pilhaT.length, fim = (Q) => { trocarJogadores(P, Q); pilhaT.length = n; render(); };
    const time1 = () => ir({ n: 'pegaTime', l: 'A', tit: T(L.escolhaTime), ao: (k) => ir({ n: 'pegaJog', k, tit: T(L.quemVem), ao: fim }) });
    if (!DD().livres.length) { time1(); return; }
    abrirVeu('<p>' + escH(T(L.quemVem)) + '</p><div class="edRola edDuas livres">' + DD().livres.map((r, l) => btn(() => { fecharVeu(); mudar('', (D) => { const x = D.livres.splice(l, 1)[0]; fichaDe(D, P, true); D.j[P.k][P.i] = x; }); pilhaT.length = n; render(); }, linhaJ(daFicha(r)), 'edJog')).join('') + '</div><div class="edBts">' + btn(fecharVeu, escH(T(L.cancelar))) + btn(() => { fecharVeu(); time1(); }, escH(T(L.escolhaTime)), 'on') + '</div>', 'larga');
  }
  function criarTime() {
    const k = 'ed' + Date.now().toString(36) + Math.floor(Math.random() * 36).toString(36), cs = ['#1d4fa0', '#a8201a', '#1a7a3c', '#6a3fb0', '#c8641a', '#1c1c1f', '#0e5a5e'], c = cs[Math.floor(Math.random() * cs.length)], nome = T(L.nomeNovoT);
    mudar('', (D) => { D.n = (D.n | 0) + 1; D.t[k] = { novo: 1, nome: nome + (D.n > 1 ? ' ' + D.n : ''), sigla: 'NOV', tecnico: 'Professor', formacao: '4-4-2', tatica: 'tikitaka', uf: 'SP', uni: [c, '#f4f4f0', '#f4f4f0', '#f4f4f0', c, '#f4f4f0', '#f2c230'], uni2: ['#f4f4f0', c, c, c, '#f4f4f0', c, '#1c1c1f'], kit: [{ gola: 'redonda', golaCor: 'g', punho: 'l' }, { gola: 'redonda', golaCor: 'g', punho: 'l' }], emb: SBE.gerarBrasao({ f: 'escudo', p: 'metade', c: [c, '#f4f4f0', '#f4f4f0'], l: 'NOV', s: 'estrela', sc: '#f2c230' }) }; });
    mudar('', (D) => { regT(D, k); }); pilha.pop(); ir({ n: 'time', k, aba: 'dados', kit: 0 });
  }
  function criarJogador() {
    const sem = (Math.random() * 4294967296) >>> 0; let l;
    mudar('', (D) => { l = D.livres.length; const h = SBE.gerarHab(6.5, 'FWD', sem); D.livres.push({ nome: T(L.nomeNovoJ), g: ehF() ? 'F' : 'M', pos: 'FWD', sem, ap: apSorteada(sem, ehF() ? 'F' : 'M'), hab: Edicoes.HABS.map((n) => r1(h[n])), cel: celSorteada() }); }); ir({ n: 'jog', P: { l }, aba: 'dados' });
  }
  const apSorteada = (sem, g) => { const a = typeof aparenciaDoJogador === 'function' ? aparenciaDoJogador(sem, g) : gerarAparencia(sem, g), o = {}; for (const c of AP) if (a[c] != null) o[c] = a[c]; return copia(o); };

  // ============================================================================================ O UNIFORME: os desenhos que existem viram modelos
  const modeloAtual = (k, n) => { const e = Edicoes.kit(k, n); if (e) return e; const K = !ehVz(k) && window.Uniformes && window.Uniformes.KITS[k]; return (K && K[n]) || { gola: 'redonda', golaCor: 'g', punho: 'l' }; };
  const CORES_M = (Q, fn) => { const anda = (o, ch) => { for (const x of Object.keys(o)) { const v = o[x]; if (typeof v === 'string' && v[0] === '#') o[x] = fn(v); else if (v && typeof v === 'object') anda(v, x); } }; anda(Q, ''); return Q; };
  const coresDoModelo = (M) => { const l = []; CORES_M(copia(M), (c) => { const x = c.toLowerCase(); if (!l.includes(x)) l.push(x); return c; }); return l.slice(0, 6); };
  const trocarCor = (Q, de, para) => CORES_M(Q, (c) => (c.toLowerCase() === de.toLowerCase() ? para : c));
  // a assinatura de um desenho: as camadas, sem as cores, a gola e a textura (que têm botões próprios)
  const assina = (M) => JSON.stringify([(M.camadas || []).map((c) => [c.t, Array.isArray(c.c) ? c.c.length : 1, c.n ? Math.round(c.n / 3) : 0, c.risca ? 1 : 0, c.funde ? 1 : 0, c.dir || 0, c.lado ? 1 : 0, c.f ? c.f.length : 0, c.y ? Math.round(c.y * 5) : 0]), M.manga ? 1 : 0, M.lateral ? 1 : 0]);
  let mods = null;
  function MODS() {                                      // um exemplar de cada desenho, dos mais simples aos mais cheios
    if (mods) return mods; const vis = {}; mods = []; const lisa = { M: {}, s: assina({}) }; vis[lisa.s] = 1; mods.push(lisa);
    const KS = window.Uniformes ? window.Uniformes.KITS : {}; for (const k in KS) for (const M of KS[k]) { if (!M) continue; const s = assina(M); if (vis[s]) continue; vis[s] = 1; mods.push({ M, s }); }
    const TP = ['', 'listras', 'aros', 'faixa', 'metade', 'banda', 'vfaixa', 'v', 'quadros', 'ombros', 'degrade'], nota = (m) => { const c = m.M.camadas || []; return (c.length ? TP.indexOf(c[0].t) * 10 : 0) + c.length * 3 + (m.M.manga ? 1 : 0) + (m.M.lateral ? 1 : 0); };
    mods.sort((a, b) => nota(a) - nota(b)); return mods;
  }
  // põe o desenho M em Q com as cores do time: a 1ª cor escrita do modelo vira a listra, a 2ª a gola e as outras alternam
  function vestirModelo(Q, M, U) {
    const guarda = { gola: Q.gola, golaCor: Q.golaCor, golaCor2: Q.golaCor2, tex: Q.tex, esc: Q.esc }, N = copia(M); for (const x of ['gola', 'golaCor', 'golaCor2', 'tex', 'esc']) delete N[x];
    const c0 = (N.camadas || [])[0], cheia = c0 && (c0.t === 'listras' || c0.t === 'aros') && Array.isArray(c0.c) && !c0.c.includes('c');   // listras de ponta a ponta: a 1ª cor é a da camisa
    const mapa = {}, vez = cheia ? ['c', 'l', 'g', 'k'] : ['l', 'g', 'c', 'k']; let n = 0; if (/"l"/.test(JSON.stringify(N))) n = cheia ? 0 : 1;
    CORES_M(N, (c) => { const x = c.toLowerCase(); if (!mapa[x]) mapa[x] = vez[n++ % 4]; return mapa[x]; });
    for (const x of Object.keys(Q)) delete Q[x]; Object.assign(Q, N); for (const x in guarda) if (guarda[x] != null) Q[x] = guarda[x]; if (!Q.gola) Q.gola = 'redonda'; if (!Q.golaCor) Q.golaCor = 'g'; if (!Q.punho) Q.punho = 'l';
  }
  // (8.12.0) as miniaturas dos modelos ficam guardadas por cor (41 desenhos, ponto por ponto: refazer todas travava o toque no celular). As que estão
  //   à vista saem na hora; o resto entra aos poucos, uma parte por quadro.
  let minis = new Map(), chMinis = '';
  function pintarMods(L2, U, o, alvo) {
    const ch = U.slice(0, 4).join(); if (ch !== chMinis) { chMinis = ch; minis = new Map(); } const cvs = Array.from(L2), falta = [];
    const faz = (c) => { const i = +c.dataset.m; let q = minis.get(i); if (!q) { const Q = {}; vestirModelo(Q, MODS()[i].M, U); q = document.createElement('canvas'); q.width = 44; q.height = 40; miniCamisa(q, Q, o); minis.set(i, q); } c.getContext('2d').drawImage(q, 0, 0); };
    const p = cvs[0] && cvs[0].closest('.edMods'), x0 = p ? p.scrollLeft - 60 : 0, x1 = p ? x0 + p.clientWidth + 120 : 1e9;
    cvs.forEach((c) => { const b = c.parentNode, i = +c.dataset.m; if (minis.has(i) || (b.offsetLeft - (p ? p.offsetLeft : 0) > x0 && b.offsetLeft - (p ? p.offsetLeft : 0) < x1) || (alvo && MODS()[i].s === alvo)) faz(c); else falta.push(c); });
    const resto = () => { const t0 = performance.now(); while (falta.length && performance.now() - t0 < 5) { const c = falta.shift(); if (c.isConnected && ch === chMinis) faz(c); } if (falta.length && falta[0].isConnected) requestAnimationFrame(resto); }; if (falta.length) requestAnimationFrame(resto);
  }
  function miniCamisa(cv, M, o, escUrl, esc) {            // a camisa em miniatura (44 x 40), com a mesma conta do motor
    const g = cv.getContext('2d'), f = compilarModelo(M, o), D = g.createImageData(44, 40), px = (x, y, c) => { const i = (y * 44 + x) * 4; D.data[i] = c[0]; D.data[i + 1] = c[1]; D.data[i + 2] = c[2]; D.data[i + 3] = 255; };
    for (let y = 2; y < 38; y++) for (let x = 0; x < 44; x++) {
      const dentro = x >= 9 && x < 35, m = !dentro && y < 2 + 18 && (x < 9 ? x >= Math.max(0, 5 - y * 0.6) : x < Math.min(44, 39 + y * 0.6));
      if (dentro) { if (y < 5 && x > 18 && x < 26) { if (y > 3 || x === 19 || x === 25) px(x, y, rgbCor(o.gola)); continue; } px(x, y, f((x - 9) / 26, (y - 2) / 36, 'f')); } else if (m) px(x, y, f(((x < 9 ? x : x - 35) + 0.5) / 9, (y - 2) / 18, 'm'));
    }
    g.putImageData(D, 0, 0);
    if (escUrl && esc !== 'n') { const im = new Image(); im.onload = () => { g.imageSmoothingEnabled = false; const p = { e: [23, 7, 11], d: [10, 7, 11], c: [16, 11, 12], g: [13, 9, 18] }[esc]; g.drawImage(im, p[0], p[1], p[2], p[2]); }; im.src = escUrl; }
  }

  // ============================================================================================ O JOGADOR
  const lista = (l, nomes) => (v, d) => gira(l, v, d);
  const ABAS_J = {
    dados(t, j, P) {
      const r0 = P.l != null ? DD().livres[P.l] : (DD().j[P.k] || {})[P.i], vz = P.k && ehVz(P.k);
      return { html: '<div class="edRola edForm" data-rol="c">' + campo(L.nome, j.nome, 22, (v) => { const x = limpo(v, 22); if (x && x !== j.nome) mudaJ(P, 'nome', (r) => { r.ant = Array.from(new Set((r.ant || []).concat([r.nome]))).filter((n) => n !== x).slice(-4); r.nome = x; }); render(); }, 'larga') +
        passo(L.numero, j.numFixo ? String(j.numFixo) : T(L.auto), (d) => { mudaJ(P, 'num', (r) => { const v = ((r.num | 0) + d + 100) % 100; if (v) r.num = v; else delete r.num; }); render(); }) +
        (AV ? '' : chips(L.corpo, [['M', T(L.masc)], ['F', T(L.fem)]], j.genero === 'F' ? 'F' : 'M', (g) => { if (g === (j.genero === 'F' ? 'F' : 'M')) return; mudaJ(P, 'g', (r) => { r.g = g; const a = apSorteada((Math.random() * 4294967296) >>> 0, g); for (const c of ['estilo', 'barba', 'rosto']) r.ap[c] = a[c]; }); render(); })) +
        (vz ? '' : chips(L.posicao, Object.keys(PAL_POS).map((p) => [p, T(PAL_POS[p][1])]), j.posN || j.pos, (p) => { mudaJ(P, 'pos', (r) => { r.pos = p; }, true); render(); })) +
        (AV ? '' : '<div class="edBts larga">' + btn(() => (P.l != null ? colocar(P.l) : mandar(P)), ico('escudo', 18) + escH(T(P.l != null ? L.porNoTime : L.outroTime))) + btn(() => { let l; mudar('', (D) => { l = D.livres.length; const r = registro(j, true); delete r.ant; D.livres.push(r); }); ir({ n: 'jog', P: { l }, aba: 'dados' }); }, escH(T(L.copiar))) +
        (P.l != null ? btn(() => pergunta(Tf(L.cExcluir, j.nome), () => { mudar('', (D) => { D.livres.splice(P.l, 1); }); pilhaT.pop(); render(); }), ico('lixo', 18) + escH(T(L.excluir))) : btn(() => { mudar('', (D) => { guardarVindos(D, P.k, P.i); delete D.j[P.k][P.i]; if (!Object.keys(D.j[P.k]).length) delete D.j[P.k]; }); render(); }, escH(T(L.original1)), '', r0 && !(DD().t[P.k] || {}).novo ? '' : 'disabled')) + '</div>') + '</div>' };
    },
    // (8.12.0, pedido do Herick) AS DUAS COMEMORAÇÕES: em cima, a que está sendo escolhida; embaixo, todas as do jogo. Tocou, o boneco faz.
    cel(t, j, P) {
      const C = celDe(j), i = t.slot ? 1 : 0, poe = (c, toca) => { t.toca = toca; mudaJ(P, 'cel' + i, (r) => { r.cel = c; }); render(); };
      const nome = (k) => escH(T(CELEBRACOES[k].nome)) + (CELEBRACOES[k].cartao ? '<i class="edAma" title="' + escH(T(L.amarelo)) + '"></i>' : '');
      return { html: '<div class="edCel"><div class="edDois">' + [0, 1].map((q) => btn(() => { t.slot = q; t.toca = C[q]; render(); }, '<small>' + escH(T(q ? L.cel2 : L.cel1)) + '</small><b>' + nome(C[q]) + '</b>', q === i ? 'on' : '')).join('') + '</div>' +
        '<div class="edRola edCels" data-rol="c">' + TODAS_CEL().map((k) => btn(() => { if (C[i] === k) { t.toca = k; render(); return; } const N = C.slice(); if (N[1 - i] === k) N[1 - i] = N[i]; N[i] = k; poe(N, k); }, '<b>' + nome(k) + '</b>', C[i] === k ? 'on' : C[1 - i] === k ? 'ja' : '', CELEBRACOES[k].cartao ? 'aria-label="' + escH(T(CELEBRACOES[k].nome) + '. ' + T(L.amarelo)) + '"' : '')).join('') + '</div></div>',
        pe: '<div class="edBts">' + btn(() => { Palco.tocar(C[i]); }, ico('toca', 18), '', 'aria-label="' + escH(T(L.verDeNovo)) + '"') + btn(() => { const N = celSorteada(); poe(N, N[i]); }, ico('dado', 18) + escH(T(L.sortear))) + '</div>',
        depois: () => { if (t.toca) { const k = t.toca; t.toca = ''; Palco.tocar(k); } } };
    },
    visual(t, j, P) {
      const g = j.genero === 'F' ? 'F' : 'M', V = ap(j), N = (n) => T(n), poe = (id, fn) => { mudaJ(P, id, (r) => fn(r.ap)); render(); };
      const CB = ESTILOS_CABELO.map((h, i) => i).filter((i) => i === V.estilo || (ESTILOS_CABELO[i].metro ? ESTILOS_CABELO[i].metro === g : ['U', g].includes(generoDoCabelo(i)))), RS = ROSTOS.map((r, i) => i).filter((i) => g === 'F' || generoDoRosto(i) !== 'F'), BA = ESTILOS_BARBA.map((b, i) => i), CH = CHUTEIRAS.map((c, i) => i), E = V.enfeites || {};
      const num = (rot, id, l, nomeDe, ex) => passo(rot, N(nomeDe(V[id] == null ? 0 : V[id])), (d) => poe(id, (a) => { a[id] = gira(l, a[id] == null ? 0 : a[id], d); }), ex);
      const cores = (rot, l, v, fn, mais) => lin(rot, '<div class="edTons">' + l.map((c) => '<button type="button" class="edQ' + (String(c).toLowerCase() === String(v).toLowerCase() ? ' on' : '') + '" style="background:' + c + '" ' + act(() => fn(c)) + ' aria-label="' + c + '"></button>').join('') + (mais ? '<button type="button" class="edQ mais" ' + act(() => corDe(v, fn)) + ' aria-label="' + escH(T(L.outraCor)) + '">+</button>' : '') + '</div>', 'larga');
      const peca = (rot, c, tipo) => { const l = [''].concat(ACESSORIOS.filter((a) => a.tipo === tipo && a.k !== 'luva_goleiro').map((a) => a.k)), v = (E[c] && E[c][0]) || '', A = ACESSORIOS.find((a) => a.k === v); return passo(rot, A ? N(A.nome) : T(L.nenhum), (d) => poe('enf' + c, (a) => { const x = gira(l, v, d), Q = Object.assign({}, a.enfeites), B = ACESSORIOS.find((q) => q.k === x); if (x) Q[c] = [x, (B && B.metal) || (E[c] && E[c][1]) || 'ouro']; else delete Q[c]; a.enfeites = Q; })); };
      const tatu = (rot, lg) => { const l = [''].concat(TATUAGENS.map((a) => a.k)), v = (E.t && E.t[lg]) || '', A = TATUAGENS.find((a) => a.k === v); return passo(rot, A ? N(A.nome) : T(L.nenhum), (d) => poe('tat' + lg, (a) => { const x = gira(l, v, d), Q = Object.assign({}, a.enfeites), tt = Object.assign({}, Q.t); if (x) tt[lg] = x; else delete tt[lg]; if (Object.keys(tt).length) { Q.t = tt; Q.leve = 1; } else delete Q.t; a.enfeites = Q; })); };
      const CC = CORES_CABELO.map((c) => c.cor), lb = typeof V.labio === 'number' ? LABIOS[V.labio] : V.labio;
      return { html: '<div class="edRola edForm" data-rol="c">' + cores(L.pele, ORDEM_PELE.map((i) => PELES_FITZ[i].cor), V.pele, (c) => poe('pele', (a) => { a.pele = c; }), true) + num(L.cabelo, 'estilo', CB, (i) => ESTILOS_CABELO[i].nome) + num(L.rosto, 'rosto', RS, (i) => ROSTOS[i].nome) + cores(L.corCab, CC, V.cabelo, (c) => poe('cabelo', (a) => { if (a.corBarba === a.cabelo) a.corBarba = c; a.cabelo = c; }), true) +
        (g === 'M' ? num(L.barba, 'barba', BA, (i) => ESTILOS_BARBA[i].nome) + (V.barba ? cores(L.corBarba, CC, V.corBarba, (c) => poe('corBarba', (a) => { a.corBarba = c; }), true) : '') : '') + cores(L.labios, LABIOS, lb, (c) => poe('labio', (a) => { a.labio = LABIOS.indexOf(c); })) +
        num(L.chuteira, 'chuteira', CH, (i) => CHUTEIRAS[i].nome) + chips(L.manga, [[0, T(L.curta)], [1, T(L.longa)]], V.manga ? 1 : 0, (v) => poe('manga', (a) => { a.manga = v; })) + chips(L.altMeia, [[0, T(L.baixo)], [1, T(L.medio)], [2, T(L.alto)]], V.meiao == null ? 1 : V.meiao, (v) => poe('meiao', (a) => { a.meiao = v; })) +
        peca(L.brinco, 'b', 'brinco') + peca(L.colar, 'c', 'colar') + peca(L.luva, 'l', 'luva') + peca(L.oculos, 'o', 'oculos') + peca(L.relogio, 'r', 'relogio') + tatu(L.tatBD, 'bd') + tatu(L.tatBE, 'be') + '</div>',
        pe: '<div class="edBts">' + btn(() => { t.perto = t.perto === false; render(); }, ico(t.perto === false ? 'rosto' : 'gente', 20), '', 'aria-label="' + escH(T(L.zoom)) + '"') + btn(() => poe('', (a) => { const n = apSorteada((Math.random() * 4294967296) >>> 0, g); for (const c of AP) delete a[c]; Object.assign(a, n); }), ico('dado', 18) + escH(T(L.sortear))) + '</div>' };
    },
    hab(t, j, P) {
      const pos = j.pos, desl = (id, rot, v) => { H.push((x, fim) => usa(id, x / 10, fim)); return '<label class="edHab' + (id === 'geral' ? ' larga' : '') + '"><span>' + escH(T(rot)) + '</span><input type="range" min="10" max="100" step="1" value="' + p100(v) + '" data-i="' + (H.length - 1) + '" data-h="' + id + '"><b>' + p100(v) + '</b></label>'; };
      const alvo = (h, m) => { for (let n = 0; n < 6; n++) { const d = m - SBE.mediaPos(h, pos); for (const x of Edicoes.HABS) h[x] = clampN(h[x] + d, 1, 10); } return h; };
      const usa = (id, v, fim) => {
        const h = Object.assign({}, j.hab); if (id === 'geral') alvo(h, v); else h[id] = v;
        raiz.querySelectorAll('[data-h]').forEach((e) => { const x = p100(e.dataset.h === 'geral' ? SBE.mediaPos(h, pos) : h[e.dataset.h]); if (e !== document.activeElement || !fim) { if (e.dataset.h !== id) e.value = x; e.nextElementSibling.textContent = e.dataset.h === id ? p100(v) : x; } }); const mt = raiz.querySelector('.edMedT'); if (mt) mt.textContent = p100(SBE.mediaPos(h, pos));
        if (fim) { mudaJ(P, 'hab' + id, (r) => { r.hab = Edicoes.HABS.map((n) => r1(h[n])); }, true); render(); }
      };
      return { html: '<div class="edRola edForm edHabs" data-rol="c">' + desl('geral', L.geral, SBE.mediaPos(j.hab, pos)) + ORDEM_HAB.map((h) => desl(h, HAB_N[h], j.hab[h])).join('') + '</div>',
        pe: '<div class="edBts">' + btn(() => { const h = SBE.gerarHab(SBE.mediaPos(j.hab, pos), pos, (Math.random() * 4294967296) >>> 0); mudaJ(P, '', (r) => { r.hab = Edicoes.HABS.map((n) => r1(h[n])); }, true); render(); }, ico('dado', 18) + escH(T(L.sortear))) + '</div>' };
    },
  };
  function mandar(P) {                                    // o jogador troca de lugar com alguém de outro time (ele vai, o outro vem)
    const n = pilhaT.length; ir({ n: 'pegaTime', l: ligaDe(P.k) === 'C' ? 'R' : ligaDe(P.k), tit: T(L.escolhaTime), ao: (k) => ir({ n: 'pegaJog', k, tit: T(L.escolhaTroca), ao: (Q) => { if (Q.k === P.k && Q.i === P.i) return; trocarJogadores(P, Q); pilhaT.length = n; TL().P = Q; TL().k = Q.k; render(); } }) });
  }
  function colocar(l) {                                   // o jogador criado entra num time no lugar de alguém
    const n = pilhaT.length; ir({ n: 'pegaTime', l: timesDe('NOVOS').length ? 'NOVOS' : 'A', tit: T(L.escolhaTime), ao: (k) => ir({ n: 'pegaJog', k, tit: T(L.escolhaSai), ao: (Q) => { mudar('', (D) => { fichaDe(D, Q, true); const r = D.livres.splice(l, 1)[0]; D.j[Q.k][Q.i] = r; }); pilhaT.length = n; TL().P = Q; TL().k = Q.k; render(); } }) });
  }

  // ============================================================================================ O ESCUDO: 32 x 32 quadros
  const PX = { k: '', G: null, cor: '#1d4fa0', ferr: 'lapis', esp: false, zoom: false, vx: 0, vy: 0 };
  const lerEmb = (E) => { const G = new Array(1024).fill(''); if (E) E.px.split('|').forEach((ln, y) => { for (let x = 0; x < 32 && y < 32; x++) { const i = ABC.indexOf(ln[x]); if (i >= 0 && ln[x] !== undefined) G[y * 32 + x] = E.pal[i] || ''; } }); return G; };
  function fazEmb(G) {                                     // os 1024 quadros no formato dos escudos do jogo (até 52 cores: as menos usadas viram a parecida)
    const n = {}; for (const c of G) if (c) n[c] = (n[c] || 0) + 1; let pal = Object.keys(n).sort((a, b) => n[b] - n[a]); const de = {};
    if (pal.length > 52) { const fica = pal.slice(0, 52); for (const c of pal.slice(52)) de[c] = parecida(c, fica); pal = fica; }
    const L2 = []; for (let y = 0; y < 32; y++) { let s = ''; for (let x = 0; x < 32; x++) { let c = G[y * 32 + x]; if (c && de[c]) c = de[c]; s += c ? ABC[pal.indexOf(c)] : '.'; } L2.push(s); } return { pal, px: L2.join('|') };
  }
  const RGB = (h) => { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }, HEX = (r, g, b) => '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
  const dist = (a, b) => (a[0] - b[0]) ** 2 * 0.3 + (a[1] - b[1]) ** 2 * 0.59 + (a[2] - b[2]) ** 2 * 0.2;
  const parecida = (c, l) => { const v = RGB(c); let m = l[0], d = 1e9; for (const x of l) { const q = dist(v, RGB(x)); if (q < d) { d = q; m = x; } } return m; };
  const embAtual = (k) => (ehVz(k) ? VZD.EMB_PX[k.slice(3)] : SBE.emblema(k));
  function editorEscudo(t, k) {
    if (PX.k !== k) Object.assign(PX, { k, zoom: false, vx: 0, vy: 0, cor: corHex(time(k).uni[0]) }); PX.G = lerEmb(embAtual(k));
    const f = (id, ic, n) => btn(() => { PX.ferr = id; render(); }, ico(ic, 22) + '<span>' + escH(T(n)) + '</span>', PX.ferr === id ? 'on' : '');
    const us = {}; for (const c of PX.G) if (c) us[c.toLowerCase()] = 1; const pal = Array.from(new Set(Object.keys(us).slice(0, 52).concat(time(k).uni.filter(ehHex).map((c) => c.toLowerCase()), PAL32))), grava = (G) => { mudar('', (D) => { const e = regT(D, k); e.emb = fazEmb(G); }); render(); };
    return { html: '<div class="edTela"><canvas class="edPix"></canvas></div><div class="edFerr"><div class="edGr">' + f('lapis', 'lapis', L.lapis) + f('borracha', 'borracha', L.borracha) + f('balde', 'balde', L.balde) + f('conta', 'conta', L.conta) + btn(() => { PX.esp = !PX.esp; render(); }, ico('espelho', 22) + '<span>' + escH(T(L.espelho)) + '</span>', PX.esp ? 'on' : '') + btn(() => { PX.zoom = !PX.zoom; if (PX.zoom && !PX.vx && !PX.vy) PX.vx = PX.vy = 8; render(); }, ico('lupa', 22) + '<span>' + escH(T(L.zoom)) + '</span>', PX.zoom ? 'on' : '') + '</div>' +
      '<div class="edPalE"><div class="edAtual"><i style="background:' + PX.cor + '"></i>' + (PX.zoom ? '<canvas class="edMini" width="64" height="64"></canvas>' : '<img class="edEsc" src="' + urlT(k) + '" alt="">') + '</div><div class="edRola edPal" data-rol="p">' + pal.map((c) => '<button type="button" class="edQ' + (c === PX.cor.toLowerCase() ? ' on' : '') + '" style="background:' + c + '" ' + act(() => { PX.cor = c; if (PX.ferr === 'borracha' || PX.ferr === 'conta') PX.ferr = 'lapis'; render(); }) + ' aria-label="' + c + '"></button>').join('') + '<button type="button" class="edQ mais" ' + act(() => corDe(PX.cor, (c) => { PX.cor = c; if (PX.ferr === 'borracha') PX.ferr = 'lapis'; render(); })) + ' aria-label="' + escH(T(L.outraCor)) + '">+</button></div><div class="edPalco"></div></div>' +
      '<div class="edBts">' + btn(() => modelosEscudo(k, grava), ico('grade', 18) + escH(T(L.modelos))) + btn(() => arquivo('image/*', (F) => importarImagem(F, k, grava)), ico('foto', 18) + escH(T(L.imagem))) + btn(() => pergunta(T(L.cLimpar), () => grava(new Array(1024).fill(''))), ico('lixo', 18) + escH(T(L.limpar))) + '</div></div>', depois: () => ligarPix(k) };
  }
  function ligarPix(k) {
    const cv = raiz.querySelector('.edPix'), cx = cv.parentNode, mini = raiz.querySelector('.edMini'); let lado = 0;
    const pinta = () => {
      const s = Math.floor(Math.min(cx.clientWidth, cx.clientHeight)); if (s < 40) return; const dpr = Math.min(2, window.devicePixelRatio || 1), n = PX.zoom ? 16 : 32, q = Math.max(1, Math.floor(s * dpr / n)); lado = q * n;
      if (cv.width !== lado) { cv.width = cv.height = lado; } cv.style.width = cv.style.height = lado / dpr + 'px'; const g = cv.getContext('2d'), ox = PX.zoom ? PX.vx : 0, oy = PX.zoom ? PX.vy : 0;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = PX.G[(y + oy) * 32 + x + ox]; g.fillStyle = c || ((x + y) % 2 ? '#3a3f4a' : '#444a57'); g.fillRect(x * q, y * q, q, q); }
      g.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 1; i < n; i++) { g.fillRect(i * q, 0, 1, lado); g.fillRect(0, i * q, lado, 1); } g.fillStyle = 'rgba(255,220,120,.6)'; const me = (16 - ox) * q; if (PX.esp && me > 0 && me < lado) g.fillRect(me - 1, 0, 2, lado);
      if (mini) { const m = mini.getContext('2d'); m.clearRect(0, 0, 64, 64); for (let i = 0; i < 1024; i++) if (PX.G[i]) { m.fillStyle = PX.G[i]; m.fillRect((i % 32) * 2, (i >> 5) * 2, 2, 2); } m.strokeStyle = '#ffd23a'; m.lineWidth = 2; m.strokeRect(ox * 2 + 1, oy * 2 + 1, 30, 30); }
    };
    let ult = null, mexeu = false;
    const poe = (x, y) => { if (x < 0 || y < 0 || x > 31 || y > 31) return; const c = PX.ferr === 'borracha' ? '' : PX.cor; for (const X2 of PX.esp ? [x, 31 - x] : [x]) if (PX.G[y * 32 + X2] !== c) { PX.G[y * 32 + X2] = c; mexeu = true; } };
    const balde = (x, y) => { const de = PX.G[y * 32 + x], para = de.toLowerCase() === PX.cor.toLowerCase() ? '' : PX.cor, p = [[x, y]]; if (de === para) return; while (p.length) { const [a, b] = p.pop(); if (a < 0 || b < 0 || a > 31 || b > 31 || PX.G[b * 32 + a] !== de) continue; PX.G[b * 32 + a] = para; p.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } mexeu = true; };
    const cel = (e) => { const r = cv.getBoundingClientRect(), n = PX.zoom ? 16 : 32; return [Math.floor((e.clientX - r.left) / r.width * n) + (PX.zoom ? PX.vx : 0), Math.floor((e.clientY - r.top) / r.height * n) + (PX.zoom ? PX.vy : 0)]; };
    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } const [x, y] = cel(e); if (x < 0 || y < 0 || x > 31 || y > 31) return;
      if (PX.ferr === 'conta') { const c = PX.G[y * 32 + x]; if (c) { PX.cor = c; PX.ferr = 'lapis'; } render(); return; } if (PX.ferr === 'balde') { balde(x, y); if (PX.esp && x !== 31 - x && PX.G[y * 32 + 31 - x] !== PX.G[y * 32 + x]) balde(31 - x, y); solta(); return; }
      ult = [x, y]; poe(x, y); pinta();
    });
    cv.addEventListener('pointermove', (e) => { if (!ult) return; const [x, y] = cel(e), n = Math.max(Math.abs(x - ult[0]), Math.abs(y - ult[1])); if (!n) return; for (let i = 1; i <= n; i++) poe(Math.round(ult[0] + (x - ult[0]) * i / n), Math.round(ult[1] + (y - ult[1]) * i / n)); ult = [x, y]; pinta(); });
    const solta = () => { ult = null; if (!mexeu) return; mexeu = false; const G = PX.G.slice(); mudar('', (D) => { regT(D, k).emb = fazEmb(G); }); render(); };
    cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);
    if (mini) { const anda = (e) => { const r = mini.getBoundingClientRect(); PX.vx = clampN(Math.round((e.clientX - r.left) / r.width * 32 - 8), 0, 16); PX.vy = clampN(Math.round((e.clientY - r.top) / r.height * 32 - 8), 0, 16); pinta(); }; mini.addEventListener('pointerdown', (e) => { e.preventDefault(); try { mini.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } anda(e); }); mini.addEventListener('pointermove', (e) => { if (e.buttons || e.pressure > 0) anda(e); }); }
    pinta(); if (window.ResizeObserver) { const ob = new ResizeObserver(() => { if (cv.isConnected) pinta(); else ob.disconnect(); }); ob.observe(cx); }
  }
  const urlEmb = (E) => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); lerEmb(E).forEach((q, i) => { if (q) { g.fillStyle = q; g.fillRect(i % 32, i >> 5, 1, 1); } }); return c.toDataURL(); };
  let brA = null;
  function modelosEscudo(k, grava) {                        // o gerador dos escudos do jogo: forma, fundo, símbolo, letras e 4 cores
    const tm = time(k), u = tm.uni.map(corHex); if (!brA || brA.k !== k) brA = { k, f: 'escudo', p: 'liso', c: [u[0], u[1], u[1]], s: 'estrela', sc: ['#f2c230', '#f4f4f0', '#1c1c1f'].find((c) => dist(RGB(c), RGB(u[0])) > 4000 && dist(RGB(c), RGB(u[1])) > 4000) || '#f2c230', l: tm.sigla };
    const B = brA, F = Object.keys(FORMA_N), P = Object.keys(FUNDO_N), S = [''].concat(Object.keys(SBE.SIMBOLOS)), de = (fn) => { fn(); modelosEscudo(k, grava); }, cor = (rot, v, fn) => amostra(rot, v, (c) => { fn(c); modelosEscudo(k, grava); }, () => modelosEscudo(k, grava));
    const E = SBE.gerarBrasao(B); H.push((v) => { B.l = limpo(v, 3).toUpperCase(); modelosEscudo(k, grava); }); const iL = H.length - 1;
    const mini = (s) => { const v = SBE.SIMBOLOS[s]; if (!v) return ''; const c = document.createElement('canvas'); c.width = c.height = 11; const g = c.getContext('2d'); g.fillStyle = '#fff'; v.forEach((ln, y) => { for (let x = 0; x < ln.length; x++) if (ln[x] !== '.') g.fillRect(x, y, 1, 1); }); return '<img class="edIco" src="' + c.toDataURL() + '" alt="" style="width:33px;height:33px">'; };
    abrirVeu('<div class="edMont"><img class="edEsc" src="' + urlEmb(E) + '" alt=""><div class="edForm">' + passo(L.forma, T(FORMA_N[B.f]), (d) => de(() => { B.f = gira(F, B.f, d); })) + passo(L.fundo, T(FUNDO_N[B.p]), (d) => de(() => { B.p = gira(P, B.p, d); })) + passo(L.simbolo, B.s ? '' : T(L.nenhum), (d) => de(() => { B.s = gira(S, B.s, d); }), mini(B.s)) + lin(L.letras, '<input class="edTxt" type="text" maxlength="3" value="' + escH(B.l) + '" data-i="' + iL + '" aria-label="' + escH(T(L.letras)) + '">') + '<div class="edCores larga">' + cor(L.fundo, B.c[0], (c) => { B.c[0] = c; }) + cor(L.desenho, B.c[1], (c) => { B.c[1] = c; }) + cor(L.detalhe, B.c[2], (c) => { B.c[2] = c; }) + cor(L.simbolo, B.sc, (c) => { B.sc = c; }) + '</div></div></div><div class="edBts">' + btn(fecharVeu, escH(T(L.cancelar))) + btn(() => { fecharVeu(); grava(lerEmb(E)); }, escH(T(L.usar)), 'on') + '</div>', 'larga');
  }
  // ---- importar uma imagem: 32 x 32 (ou uma ampliação certinha dela) entra quadro por quadro; o resto é recortado, reduzido e fica com até 40 cores
  function arquivo(aceita, fn) {
    if (arqIn) arqIn.remove(); arqIn = document.createElement('input'); arqIn.type = 'file'; arqIn.accept = aceita; arqIn.style.display = 'none'; document.body.appendChild(arqIn);
    arqIn.onchange = () => { const f = arqIn && arqIn.files && arqIn.files[0]; if (arqIn) arqIn.remove(); arqIn = null; if (f) fn(f); }; arqIn.click();
  }
  function importarImagem(F, k, grava) {
    const u = URL.createObjectURL(F), im = new Image(); im.onerror = () => { URL.revokeObjectURL(u); pergunta(T(L.imgRuim)); };
    im.onload = () => {
      URL.revokeObjectURL(u); const W = im.naturalWidth, A = im.naturalHeight; if (!W || !A) { pergunta(T(L.imgRuim)); return; }
      const m = Math.min(1, 512 / Math.max(W, A)), w = Math.max(1, Math.round(W * m)), h = Math.max(1, Math.round(A * m)), exata = W === A && W % 32 === 0 && W <= 512, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = !exata; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h);
      let D; try { D = g.getImageData(0, 0, w, h); } catch (e) { pergunta(T(L.imgRuim)); return; }
      const temFundo = !exata && [0, w - 1, (h - 1) * w, h * w - 1].every((i) => D.data[i * 4 + 3] > 200), O = { fundo: temFundo, cores: 24 };
      const mostra = () => {
        const G = reduzir(D, w, h, exata, O.fundo, O.cores), E = fazEmb(G);
        abrirVeu('<div class="edMont"><img class="edEsc" src="' + urlEmb(E) + '" alt=""><div class="edForm"><p class="larga">' + escH(T(L.dicaImg)) + '</p>' + (temFundo ? chips(L.tiraFundo, [[true, T(L.sim)], [false, T(X('Não', 'No', 'No', 'No', 'Non'))]], O.fundo, (v) => { O.fundo = v; mostra(); }) : '') + (exata ? '' : passo(L.cores, String(O.cores), (d) => { O.cores = clampN(O.cores + d * 4, 4, 40); mostra(); })) + '</div></div><div class="edBts">' + btn(fecharVeu, escH(T(L.cancelar))) + btn(() => { fecharVeu(); grava(lerEmb(E)); }, escH(T(L.usar)), 'on') + '</div>', 'larga');
      };
      mostra();
    }; im.src = u;
  }
  function reduzir(D0, w, h, exata, semFundo, nCores) {
    const d = new Uint8ClampedArray(D0.data), G = new Array(1024).fill('');
    if (exata) { const q = w / 32; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const i = (Math.floor((y + 0.5) * q) * w + Math.floor((x + 0.5) * q)) * 4; if (d[i + 3] > 127) G[y * 32 + x] = HEX(d[i], d[i + 1], d[i + 2]); } return G; }
    if (semFundo) {                                       // do canto para dentro: some só o que é parecido com a cor do canto e encosta na borda
      const c = [d[0], d[1], d[2]], p = [], vis = new Uint8Array(w * h), poe = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; if (vis[i]) return; vis[i] = 1; if (d[i * 4 + 3] < 128 || dist(c, [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]) < 900) { d[i * 4 + 3] = 0; p.push(i); } };
      for (let x = 0; x < w; x++) { poe(x, 0); poe(x, h - 1); } for (let y = 0; y < h; y++) { poe(0, y); poe(w - 1, y); } while (p.length) { const i = p.pop(), x = i % w, y = (i / w) | 0; poe(x + 1, y); poe(x - 1, y); poe(x, y + 1); poe(x, y - 1); }
    }
    let x0 = w, x1 = -1, y0 = h, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 127) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) return G;
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1, e = Math.max(cw, ch) / 30, ox = x0 - (32 * e - cw) / 2, oy = y0 - (32 * e - ch) / 2, S = [];
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {            // a média de cada quadro
      let r = 0, g = 0, b = 0, n = 0, t = 0; const a0 = Math.floor(ox + x * e), a1 = Math.max(a0 + 1, Math.floor(ox + (x + 1) * e)), b0 = Math.floor(oy + y * e), b1 = Math.max(b0 + 1, Math.floor(oy + (y + 1) * e));
      for (let v = b0; v < b1; v++) for (let u = a0; u < a1; u++) { t++; if (u < 0 || v < 0 || u >= w || v >= h) continue; const i = (v * w + u) * 4; if (d[i + 3] < 128) continue; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } if (n * 2 >= t && n) S.push([y * 32 + x, [r / n, g / n, b / n]]);
    }
    if (!S.length) return G; const C = [S[0][1].slice()];                  // as cores: começa pelas mais distantes entre si e acerta pela média do grupo
    while (C.length < nCores) { let m = null, md = 60; for (const [, c] of S) { let q = 1e9; for (const x of C) q = Math.min(q, dist(c, x)); if (q > md) { md = q; m = c; } } if (!m) break; C.push(m.slice()); }
    const perto = (c) => { let m = 0, q = 1e9; C.forEach((x, i) => { const v = dist(c, x); if (v < q) { q = v; m = i; } }); return m; };
    for (let it = 0; it < 5; it++) { const s = C.map(() => [0, 0, 0, 0]); for (const [, c] of S) { const i = perto(c); s[i][0] += c[0]; s[i][1] += c[1]; s[i][2] += c[2]; s[i][3]++; } s.forEach((v, i) => { if (v[3]) C[i] = [v[0] / v[3], v[1] / v[3], v[2] / v[3]]; }); }
    for (const [i, c] of S) { const x = C[perto(c)]; G[i] = HEX(x[0], x[1], x[2]); } return G;
  }

  // ============================================================================================ O ARQUIVO: salvar, abrir e voltar ao original
  function exportar() {
    const b = new Blob([JSON.stringify(Object.assign({ jogo: 'jogabunito-editar', fem: ehF() ? 1 : 0, versao: typeof VERSAO_JOGO !== 'undefined' ? VERSAO_JOGO : '' }, DD()))], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'jogabunito-times.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  // o arquivo pode ter sido mexido fora do jogo: só passa o que tem o formato certo
  const chaveOk = (k) => /^[a-z0-9_]{2,30}$/i.test(k) && !(k in {});
  const semMal = (o, n) => { if (n > 6 || o == null) return null; if (typeof o === 'string') return ehHex(o) || /^[a-zA-Z0-9_]{0,40}$/.test(o) ? o : null; if (typeof o === 'number') return Number.isFinite(o) ? o : null; if (typeof o === 'boolean') return o; if (Array.isArray(o)) return o.slice(0, 40).map((v) => semMal(v, n + 1)).filter((v) => v != null); if (typeof o !== 'object') return null; const r = {}; for (const k of Object.keys(o).slice(0, 40)) { const v = semMal(o[k], n + 1); if (v != null && chaveOk(k + '__')) r[k] = v; } return r; };
  function fichaLimpa(r) {
    if (!r || typeof r !== 'object') return null; const nome = limpo(r.nome, 24); if (!nome) return null; const g = r.g === 'F' ? 'F' : 'M', sem = (+r.sem || 1) >>> 0, a = apSorteada(sem, g), A = semMal(r.ap, 0) || {}, q = (l, v, d) => (Number.isInteger(v) && l[v] ? v : d);
    for (const c of ['pele', 'cabelo', 'corBarba']) if (ehHex(A[c])) a[c] = A[c]; a.estilo = q(ESTILOS_CABELO, A.estilo, a.estilo); a.barba = q(ESTILOS_BARBA, A.barba, 0); a.rosto = q(ROSTOS, A.rosto, 0); a.labio = q(LABIOS, A.labio, a.labio); a.chuteira = q(CHUTEIRAS, A.chuteira, a.chuteira); a.manga = A.manga ? 1 : 0; a.meiao = [0, 1, 2].includes(A.meiao) ? A.meiao : 1;
    const E = A.enfeites || {}, F = {}; for (const c of ['b', 'c', 'l', 'o', 'r']) if (Array.isArray(E[c]) && ACESSORIOS.some((x) => x.k === E[c][0])) F[c] = [E[c][0], METAIS.some((m) => m.k === E[c][1]) ? E[c][1] : 'ouro']; if (E.t) { const tt = {}; for (const l of ['bd', 'be', 'pd', 'pe', 'tp', 'tc']) if (TATUAGENS.some((x) => x.k === E.t[l])) tt[l] = E.t[l]; if (Object.keys(tt).length) { F.t = tt; F.leve = 1; } } if (Object.keys(F).length) a.enfeites = F; else delete a.enfeites;
    const o = { nome, g, pos: PAL_POS[r.pos] ? r.pos : 'MID', sem, ap: a }; if (Array.isArray(r.hab) && r.hab.length === 15) o.hab = r.hab.map((v) => r1(clampN(+v || 5, 1, 10))); const num = r.num | 0; if (num > 0 && num < 100) o.num = num; const ce = [].concat(r.cel || []).filter((c) => CELEBRACOES[c]); if (ce.length) o.cel = [ce[0], ce[1] || ce[0]]; if (Array.isArray(r.ant)) o.ant = r.ant.slice(-4).map((n) => limpo(n, 24)); return o;
  }
  function validar(o) {
    if (!o || typeof o !== 'object' || o.jogo !== 'jogabunito-editar' || typeof o.t !== 'object' || typeof o.j !== 'object') return null; const R = { v: 1, t: {}, j: {}, lig: {}, livres: [], n: o.n | 0 };
    for (const k of Object.keys(o.t).slice(0, 600)) {
      const e = o.t[k]; if (!chaveOk(k) || !e || typeof e !== 'object') continue; const r = {}; if (e.novo) r.novo = 1; if (e.apagado) r.apagado = 1; for (const [c, n] of [['nome', 24], ['tecnico', 24], ['cidade', 24], ['sigla', 3]]) if (e[c] != null && limpo(e[c], n)) r[c] = limpo(e[c], n);
      if (FORMACOES[e.formacao]) r.formacao = e.formacao; if (TATICAS[e.tatica]) r.tatica = e.tatica; if (UFS.includes(e.uf)) r.uf = e.uf; for (const c of ['uni', 'uni2']) if (Array.isArray(e[c]) && e[c].length === 7 && e[c].every(ehHex)) r[c] = e[c]; if (typeof e.est === 'string' && chaveOk(e.est)) r.est = e.est;
      if (Array.isArray(e.kit)) { r.kit = [0, 1].map((i) => (e.kit[i] ? semMal(e.kit[i], 0) : null)); for (const M of r.kit) if (M) try { compilarModelo(M, { camisa: '#ffffff', listra: '#000000', gola: '#000000', calcao: '#000000' })(0.5, 0.5, 'f'); } catch (er) { delete r.kit; break; } }
      if (e.emb && Array.isArray(e.emb.pal) && e.emb.pal.length <= 52 && e.emb.pal.every(ehHex) && /^([a-zA-Z.]{32}\|){31}[a-zA-Z.]{32}$/.test(e.emb.px || '')) r.emb = { pal: e.emb.pal, px: e.emb.px };
      if (Array.isArray(e.ordem) && e.ordem.length === 18 && new Set(e.ordem).size === 18 && e.ordem.every((v) => Number.isInteger(v) && v >= 0 && v < 18)) r.ordem = e.ordem; if (Array.isArray(e.nomes) && e.nomes.length === 18) r.nomes = e.nomes.map((x) => [limpo(x && x[0], 24) || '?', clampN(+(x && x[1]) || 0, -2, 2)]);
      if (r.novo && !(r.nome && r.sigla && r.uni && r.uni2 && r.formacao && r.tatica && r.emb)) continue; if (!r.novo && !SBD.TIME_DE[k] && !ehVz(k) && !k.startsWith('sel_')) continue; R.t[k] = r;
    }
    for (const k of Object.keys(o.j).slice(0, 600)) { if (!chaveOk(k) || (!R.t[k] && !ehVz(k))) continue; const J = {}; for (let i = 0; i < 18; i++) { const f = o.j[k] && o.j[k][i] ? fichaLimpa(o.j[k][i]) : null; if (f) J[i] = f; } if (Object.keys(J).length) R.j[k] = J; }
    for (const l in SBE.FAB_L) if (o.lig && Array.isArray(o.lig[l]) && o.lig[l].length === SBE.FAB_L[l].length && o.lig[l].every((k) => typeof k === 'string' && (SBE.FAB[k] || R.t[k]))) R.lig[l] = o.lig[l]; for (const r of [].concat(o.livres || []).slice(0, 300)) { const f = fichaLimpa(r); if (f) { if (!f.hab) f.hab = new Array(15).fill(6); R.livres.push(f); } }
    return R;
  }
  function trocarEdicoes(N) {                             // N: { t, j, lig, livres } entra no lugar do que existe; os times criados que saírem ficam guardados como excluídos (um save pode citar o time)
    pilha.push(foto()); const D = DD(), t = {}, j = {}; for (const k in D.t) if (D.t[k].novo && !N.t[k]) { t[k] = Object.assign({}, D.t[k], { apagado: 1 }); if (D.j[k]) j[k] = D.j[k]; }
    D.t = Object.assign(t, N.t); D.j = Object.assign(j, N.j); D.livres = N.livres; D.n = Math.max(D.n | 0, N.n | 0); SBE.aplicar(); levarLigas(N.lig); const ok = Edicoes.gravar(); SBE.aplicar(); pilhaT = [{ n: 'inicio' }]; render(); sinal(ok);
  }
  // (8.23.0) no feminino volta só o que é dele (as jogadoras, o comando, as formações e as ligas): o clube é o mesmo do masculino e fica como está
  const tudoOriginal = () => { const t = {}; if (ehF()) for (const k in DD().t) { const e = DD().t[k], c = copia(e); if (!e.novo) for (const x of ['tecnico', 'formacao', 'tatica', 'ordem', 'nomes']) delete c[x]; if (Object.keys(c).length) t[k] = c; } trocarEdicoes({ t, j: {}, lig: {}, livres: [], n: 0 }); };
  function importar(F) { const l = new FileReader(); l.onload = async () => { let N = null; try { const o = JSON.parse(l.result); if (o && o.jogo === 'jogabunito-editar') await trocarFut(o.fem ? 'F' : 'M'); N = validar(o); }   // (8.23.0) o arquivo diz se é do feminino
    catch (e) { N = null; } if (!N) { pergunta(T(L.arqRuim)); return; } pergunta(T(L.cImportar), () => trocarEdicoes(N)); }; l.onerror = () => pergunta(T(L.arqRuim)); l.readAsText(F); }

  // ============================================================================================ ABRIR E FECHAR
  function css() {
    if (document.getElementById('edCss')) return; const s = document.createElement('style'); s.id = 'edCss'; s.textContent = `
#editar { position: fixed; inset: 0; z-index: 45; box-sizing: border-box; display: flex; flex-direction: column; gap: 6px; overflow: hidden; --mx-ink: #2a1206; --mx-creme: #fff0c8; --mx-laranja: #f0a020; color: var(--mx-creme); font: 600 12px/1.2 var(--font-body); background: #150d06; user-select: none; -webkit-user-select: none;
  padding: calc(6px + env(safe-area-inset-top, 0px)) max(8px, env(safe-area-inset-right, 0px)) calc(6px + env(safe-area-inset-bottom, 0px)) max(8px, env(safe-area-inset-left, 0px)); }
#editar.noInicio { background-color: #150d06; background-image: radial-gradient(ellipse 70% 55% at 50% 40%, rgba(240,160,32,.16), rgba(240,160,32,0) 70%), repeating-linear-gradient(90deg, rgba(63,157,42,.12) 0 80px, rgba(63,157,42,0) 80px 160px), repeating-conic-gradient(rgba(0,0,0,.24) 0 25%, rgba(0,0,0,0) 0 50%); background-size: auto, auto, 8px 8px; }   /* (8.2.1) o fundo do menu na tela inicial */
#editar * { box-sizing: border-box; }
#editar .pxBtn { --p: var(--p2, 2px); width: auto; min-width: 44px; height: auto; min-height: 44px; margin: 0; padding: 2px 8px; font-size: 12px; line-height: 1.1; letter-spacing: .03em; white-space: normal; gap: 6px; }
#editar .pxBtn.on { border-image-source: var(--sp-laranja); color: #fff; }
#editar .pxBtn[disabled] { opacity: .4; }
#editar .edIco, #editar .edEsc { image-rendering: pixelated; flex: none; display: block; }
#editar .edTopo { flex: none; display: flex; align-items: center; gap: 8px; }
#editar .edTit { flex: 1 1 auto; min-width: 0; } #editar .edTit > b { display: block; font: 700 16px/1.1 var(--font-display); color: var(--mx-laranja); overflow-wrap: anywhere; } #editar .edTit small { display: flex; flex-wrap: wrap; gap: 2px 10px; align-items: center; font: 600 11.5px/1.2 var(--font-body); color: #e8d3a4; margin-top: 2px; }
#editar .edSalvo { flex: none; max-width: 150px; text-align: right; font: 700 11px/1.1 var(--font-body); color: #8fd26a; } #editar .edSalvo.ruim { color: #ff8a70; } #editar .edSalvo.pisca { animation: edPisca .5s; } @keyframes edPisca { from { color: #fff; } }
#editar .edEst { color: #ffd23a; letter-spacing: 0; white-space: nowrap; font-size: 12px; } #editar .edEst i { color: #5a4630; font-style: normal; }
#editar .edCorpo { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 6px; } #editar .edCorpo.com, #editar .edCorpo.ligas { flex-direction: row; gap: 8px; } #editar .edCorpo.ini { align-items: center; justify-content: center; overflow-y: auto; }
#editar .edPainel { --p: var(--p2, 2px); flex: none; margin: auto; width: min(680px, 100%); display: flex; flex-direction: column; gap: 10px; border: solid transparent; border-width: calc(var(--p) * 7); border-image: var(--sp-escuro) 7 fill / calc(var(--p) * 7) stretch; image-rendering: pixelated; }   /* (8.2.1) os botões dentro de uma moldura no meio da tela, todos do mesmo tamanho */
#editar .edRola { flex: 1 1 auto; min-height: 0; min-width: 0; overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch; touch-action: pan-y; padding: 2px; }
#editar .edPainel .edBts.edGen { grid-template-columns: repeat(2, minmax(0, 1fr)); } #editar .edPainel .edGen .pxBtn { font-size: 13px; } #editar .edInicio { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; } #editar .edGrande { flex-direction: column; justify-content: center; gap: 8px; min-height: 124px; padding: 6px 2px 2px; } #editar .edGrande b { font: 700 13px/1.15 var(--font-display); letter-spacing: 0; min-height: 2.3em; display: flex; align-items: center; justify-content: center; text-align: center; overflow-wrap: anywhere; }
#editar .edPainel .edBts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; } #editar .edPainel .edBts .pxBtn { font-size: 11px; letter-spacing: 0; justify-content: center; }
#editar .edBts { display: flex; flex-wrap: wrap; gap: 6px; } #editar .edBts .pxBtn { flex: 1 1 auto; } #editar .edRod { flex: none; }
#editar .edAbas { flex: none; width: 82px; display: flex; flex-direction: column; gap: 4px; } #editar .edAbas .pxBtn { flex: 1 1 0; width: 100%; min-height: 44px; max-height: 64px; flex-direction: column; justify-content: center; gap: 2px; padding: 0; font: 700 10px/1 var(--font-body); letter-spacing: -.03em; text-transform: none; }
#editar .edLado { flex: 0 0 26%; min-width: 0; display: flex; flex-direction: column; gap: 4px; } #editar .edPalco { position: relative; flex: 1 1 auto; min-height: 0; background: radial-gradient(ellipse 60% 45% at 50% 55%, rgba(240,190,90,.28), rgba(0,0,0,0) 75%); overflow: hidden; } #editar .edCv { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; cursor: grab; }
#editar .edGira { position: absolute; right: 0; bottom: 0; z-index: 1; padding: 2px; } #editar .edPalE .edPalco { flex: 0 0 96px; } #editar .edSalvo.av { display: none; } #editar .edCancela { flex: none; }
#editar .edCel { flex: 1 1 auto; min-width: 0; min-height: 0; display: flex; flex-direction: column; gap: 6px; } #editar .edDois { flex: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; } #editar .edDois .pxBtn { flex-direction: column; justify-content: center; gap: 2px; text-transform: none; letter-spacing: 0; } #editar .edDois small { font: 600 10.5px/1 var(--font-body); } #editar .edDois b { font: 700 13px/1.1 var(--font-body); overflow-wrap: anywhere; text-align: center; }
#editar .edCels { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 4px; align-content: start; } #editar .edCels .pxBtn { padding: 2px 3px; justify-content: center; text-align: center; text-transform: none; letter-spacing: 0; } #editar .edCels b { font: 600 12px/1.1 var(--font-body); overflow-wrap: anywhere; } #editar .edCels .ja { border-image-source: var(--sp-escuro); } #editar .edAma { display: inline-block; width: 8px; height: 11px; margin-left: 5px; background: #ffd400; vertical-align: -1px; border: 1px solid #2a1206; }
#editar .edForca { flex: none; display: grid; grid-template-columns: repeat(4, 1fr); text-align: center; } #editar .edForca small { display: block; font-size: 10px; color: #dcc08c; } #editar .edForca b { font: 700 16px/1.1 var(--font-display); }
#editar .edForm { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 10px; align-content: start; } #editar .larga { grid-column: 1 / -1; }
#editar .edLin { min-width: 0; } #editar .edLin > span { display: block; font: 700 11px/1.1 var(--font-body); color: #dcc08c; margin: 0 0 2px 2px; }
#editar .edTxt { flex: none; width: 100%; height: 44px; margin: 0; padding: 0 10px; border: 2px solid #6b4a22; border-radius: 0; background: #fff0c8; color: #2a1206; font: 600 16px/1 var(--font-body); user-select: text; -webkit-user-select: text; } #editar .edTxt:focus { outline: 2px solid var(--mx-laranja); outline-offset: 0; }
#editar .edPasso { display: grid; grid-template-columns: 44px minmax(0, 1fr) 44px; gap: 4px; align-items: center; } #editar .edPasso .pxBtn { font-size: 20px; padding: 0; } #editar .edPasso b { display: flex; align-items: center; justify-content: center; min-height: 40px; text-align: center; font: 600 12.5px/1.1 var(--font-body); overflow-wrap: anywhere; background: rgba(255,240,200,.08); padding: 0 3px; }
#editar .edChips { display: flex; gap: 4px; flex-wrap: wrap; } #editar .edChips .pxBtn { flex: 1 1 0; padding: 2px 2px; font-size: 11px; letter-spacing: 0; }
#editar .edCores { display: grid; grid-template-columns: repeat(auto-fill, minmax(60px, 1fr)); gap: 5px; } #editar .edCor { appearance: none; -webkit-appearance: none; margin: 0; padding: 3px; min-height: 48px; border: 2px solid #6b4a22; background: rgba(255,240,200,.06); color: var(--mx-creme); font: 600 11px/1.05 var(--font-body); cursor: pointer; display: flex; flex-direction: column; gap: 3px; } #editar .edCor i { display: block; flex: 1 1 auto; min-height: 24px; border: 1px solid rgba(255,255,255,.35); }
#editar .edPal { display: grid; grid-template-columns: repeat(auto-fill, 40px); gap: 4px; } #editar .edTons { display: flex; flex-wrap: wrap; gap: 4px; } #editar .edQ { appearance: none; -webkit-appearance: none; width: 40px; height: 40px; margin: 0; padding: 0; border: 2px solid #3a2410; color: #fff; font: 700 18px/1 var(--font-body); cursor: pointer; } #editar .edQ.on { border-color: #fff; box-shadow: 0 0 0 2px var(--mx-laranja); } #editar .edQ.mais { background: repeating-linear-gradient(45deg, #a8201a 0 8px, #1a7a3c 8px 16px, #1d4fa0 16px 24px); text-shadow: 0 1px 2px #000; }
#editar .edMods { min-height: 54px; display: flex; gap: 4px; overflow-x: auto; touch-action: pan-x; padding: 2px; } #editar .edMod { appearance: none; -webkit-appearance: none; flex: none; width: 54px; height: 48px; margin: 0; padding: 2px; border: 2px solid #6b4a22; background: rgba(255,240,200,.1); cursor: pointer; } #editar .edMod.on { border-color: #fff; box-shadow: 0 0 0 2px var(--mx-laranja); } #editar .edMod canvas { width: 44px; height: 40px; image-rendering: pixelated; display: block; margin: 0 auto; }
#editar .edLigas { flex: none; display: flex; gap: 4px; overflow-x: auto; touch-action: pan-x; padding-bottom: 2px; } #editar .edLigas .pxBtn { flex: none; white-space: nowrap; }
#editar .edTimes { display: grid; grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); gap: 6px; align-content: start; grid-auto-rows: max-content; } #editar .edTimes h4, #editar .edVazio { grid-column: 1 / -1; } #editar h4 { margin: 4px 2px 2px; font: 700 12px/1.1 var(--font-body); color: var(--mx-laranja); } #editar .edVazio { margin: 14px 4px; font-size: 14px; }
#editar .edTime { position: relative; flex-direction: column; justify-content: center; gap: 3px; min-height: 100px; padding: 2px 3px; } #editar .edTime b { font: 600 12px/1.1 var(--font-body); overflow-wrap: anywhere; text-transform: none; letter-spacing: 0; } #editar .edTime .edEst, #editar .edJog .edEst { font-size: 13px; } #editar .edMarca { position: absolute; top: 2px; right: 2px; }
#editar .edDuas { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 6px; align-content: start; } #editar .edJog { width: 100%; justify-content: flex-start; text-align: left; gap: 7px; } #editar .edJog b { flex: 1 1 auto; min-width: 0; font: 600 13px/1.1 var(--font-body); overflow-wrap: anywhere; text-transform: none; letter-spacing: 0; }
#editar .edPos { flex: none; font: 700 10px/1 var(--font-body); font-style: normal; color: #fff; padding: 4px 3px; min-width: 32px; text-align: center; display: inline-block; } #editar .edMed { font: 700 15px/1 var(--font-display); font-style: normal; color: #ffe08a; }
#editar .edBusca { flex: none; display: flex; gap: 6px; } #editar .edBusca .edTxt { flex: 1 1 auto; } #editar .edBusca label { flex: 1 1 auto; display: flex; align-items: center; gap: 8px; min-width: 0; }
#editar .edCampo { flex: 0 0 41%; min-width: 0; min-height: 0; display: flex; flex-direction: column; background: repeating-linear-gradient(0deg, #2f7d32 0 28px, #2a722e 28px 56px); border: 2px solid rgba(255,255,255,.55); } #editar .edCampo > div { flex: 1 1 0; min-height: 0; display: flex; justify-content: space-around; align-items: center; }
#editar .edPe { appearance: none; -webkit-appearance: none; flex: 1 1 0; min-width: 0; height: 100%; max-height: 64px; margin: 0; padding: 0; border: 0; background: none; color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; cursor: pointer; } #editar .edPe i { font: 700 13px/24px var(--font-display); font-style: normal; width: 32px; height: 24px; border: 2px solid #12240f; line-height: 20px; } #editar .edPe small { font: 700 10px/1.05 var(--font-body); text-shadow: 0 1px 2px #000, 0 0 2px #000; max-width: 100%; overflow-wrap: anywhere; } #editar .edPe.on i { border-color: #fff; box-shadow: 0 0 0 2px var(--mx-laranja); }
#editar .edBanco { display: flex; flex-direction: column; gap: 4px; } #editar .edBanco > * { flex: none; } #editar .edAcoes:empty { display: none; } #editar .edAcoes { position: sticky; top: -2px; z-index: 2; background: #2a1a0a; padding: 5px; display: grid; gap: 5px; } #editar .edSel { display: flex; align-items: center; gap: 7px; } #editar .edSel b { flex: 1 1 auto; font-size: 14px; } #editar .edAcoes p { margin: 0; color: #ffe08a; }
#editar .edHabs { gap: 2px 12px; } #editar .edHab { display: grid; grid-template-columns: minmax(0, 92px) minmax(0, 1fr) 30px; align-items: center; gap: 6px; min-height: 44px; } #editar .edHab span { font: 600 11.5px/1.05 var(--font-body); } #editar .edHab b { font: 700 15px/1 var(--font-display); text-align: right; color: #ffe08a; } #editar .edHab.larga { background: rgba(240,160,32,.16); padding: 0 6px; } #editar .edHab input { width: 100%; height: 44px; margin: 0; accent-color: #f0a020; touch-action: pan-y; }
#editar .edTela { flex: 1 1 auto; min-width: 0; min-height: 0; display: flex; align-items: center; justify-content: center; overflow: hidden; } #editar .edPix { touch-action: none; cursor: crosshair; image-rendering: pixelated; display: block; }
#editar .edFerr { flex: 0 0 51%; min-width: 0; min-height: 0; display: flex; flex-direction: column; gap: 5px; } #editar .edGr { flex: none; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 4px; } #editar .edGr .pxBtn { flex-direction: column; justify-content: center; gap: 2px; padding: 0; min-width: 0; font: 600 10.5px/1 var(--font-body); letter-spacing: 0; text-transform: none; min-height: 48px; } #editar .edPalE { flex: 1 1 auto; min-height: 0; display: flex; gap: 8px; } #editar .edPalE .edPal { align-content: start; } #editar .edAtual { flex: none; width: 64px; display: flex; flex-direction: column; gap: 5px; align-items: center; } #editar .edAtual i { width: 64px; height: 26px; border: 2px solid #fff; } #editar .edAtual .edEsc, #editar .edMini { width: 64px; height: 64px; } #editar .edMini { background: #3a3f4a; touch-action: none; image-rendering: pixelated; } #editar .edFerr > .edBts { flex: none; } #editar .edFerr > .edBts .pxBtn { flex: 1 1 0; font-size: 11px; padding: 2px 4px; }
#editar .edCorpo.ligas > section { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 5px; } #editar .edMeio { flex: 0 0 96px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; } #editar .edMeio > i { width: 44px; height: 44px; border: 2px dashed #6b4a22; } #editar .edMeio.dei { flex: none; flex-direction: row; } #editar .edRola > .edJog { margin-bottom: 4px; } #editar .edDuas > .edJog { margin: 0; }
#editar .edLigaT { flex: 1 1 auto; min-width: 0; display: flex; gap: 10px; } #editar .edLigaT .edCol { flex: 0 0 46%; display: flex; flex-direction: column; gap: 8px; overflow-y: auto; } #editar .edLigaT p { margin: 0; font-size: 13px; line-height: 1.25; } #editar .edLigaT .edMiudo { font-size: 11.5px; color: #dcc08c; }
#editar .edVeu { position: absolute; inset: 0; z-index: 5; display: flex; align-items: center; justify-content: center; padding: 8px; background: rgba(8,4,0,.72); } #editar .edCaixa { --p: var(--p2, 2px); width: min(420px, 100%); max-height: 100%; display: flex; flex-direction: column; gap: 10px; border: solid transparent; border-width: calc(var(--p) * 7); border-image: var(--sp-escuro) 7 fill / calc(var(--p) * 7) stretch; image-rendering: pixelated; overflow-y: auto; } #editar .edCaixa.larga { width: min(640px, 100%); } #editar .edCaixa.pal { width: min(440px, 100%); } #editar .edCaixa p { margin: 2px; font: 600 14px/1.3 var(--font-body); } #editar .edCaixa > .edBts { flex: none; position: sticky; bottom: 0; } #editar .livres { max-height: 180px; }
#editar .edOutra { position: relative; display: flex; align-items: center; justify-content: center; overflow: hidden; cursor: pointer; } #editar .edOutra input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
#editar .edMont { display: flex; gap: 12px; align-items: center; min-height: 0; } #editar .edMont > .edEsc { width: 128px; height: 128px; background: repeating-conic-gradient(#3a3f4a 0 25%, #444a57 0 50%) 0 0 / 16px 16px; } #editar .edMont .edForm { flex: 1 1 auto; min-width: 0; }
@media (min-height: 600px) and (min-width: 900px) { #editar .edPainel { width: min(920px, 100%); --p: var(--p3, 3px); gap: 14px; } #editar .edGrande { min-height: 190px; } #editar .edGrande b { font-size: 16px; } #editar .edPainel .edBts .pxBtn { font-size: 14px; min-height: 56px; } }
@media (max-width: 620px) { #editar .edInicio { grid-template-columns: repeat(3, minmax(0, 1fr)); } #editar .edGrande { min-height: 96px; } #editar .edForm { grid-template-columns: minmax(0, 1fr); } }
@media (orientation: portrait) { #editar .edInicio { grid-template-columns: repeat(2, minmax(0, 1fr)); } #editar .edCorpo.com { flex-wrap: wrap; align-content: flex-start; } #editar .edAbas { width: 100%; flex-direction: row; } #editar .edCorpo.com > .edRola { flex: 1 1 100%; order: 3; max-height: 48%; } #editar .edLado { flex: 1 1 100%; height: 32%; } #editar .edCampo, #editar .edTela, #editar .edFerr { flex: 1 1 100%; max-height: 46%; } }
`; document.head.appendChild(s);
  }
  const alvoI = (e) => (e.target && e.target.dataset && e.target.dataset.i != null ? H[+e.target.dataset.i] : null);
  function eventos() {
    raiz.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = document.activeElement; if (a && a.classList && a.classList.contains('edTxt') && a !== b) { const n = b.dataset.a, fn0 = H[+n]; a.blur(); clique(); if (n === 'desfazer') desfazer(); else if (fn0) fn0(); return; }   // o nome que estava sendo digitado é guardado antes
      clique(); if (b.dataset.a === 'desfazer') desfazer(); else { const f = H[+b.dataset.a]; if (f) try { f(); } catch (er) { console.error('[Editar]', er); } }
    });
    raiz.addEventListener('change', (e) => { const f = alvoI(e), tx = e.target.classList.contains('edTxt') && e.target.tagName === 'INPUT'; if (!f || (tx && e.target.type === 'search')) return; adia = tx; try { f(e.target.type === 'range' ? +e.target.value : e.target.value, true); } finally { adia = false; } });
    let busca = 0; raiz.addEventListener('input', (e) => { if (e.target.type === 'search') { const v = e.target.value; clearTimeout(busca); busca = setTimeout(() => { const f = raiz && alvoI(e); if (!f || !e.target.isConnected) return; const foco = document.activeElement === e.target; f(v); const n = raiz.querySelector('input[type="search"]'); if (n && foco) { n.focus(); try { n.setSelectionRange(v.length, v.length); } catch (er) { /* nada */ } } }, 350); return; } if (e.target.type === 'range') { const f = alvoI(e); if (f) f(+e.target.value, false); } });
    raiz.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); voltar(); } else if (e.key === 'Enter' && e.target.classList.contains('edTxt') && e.target.tagName === 'INPUT') e.target.blur(); });
    raiz.addEventListener('keyup', (e) => e.stopPropagation());
  }
  const escFora = (e) => { if (raiz && e.key === 'Escape' && !raiz.contains(e.target)) { e.stopPropagation(); e.preventDefault(); voltar(); } };
  let abrindo = false, pausaAntes = false;
  // avulso({ tipo: 'time' | 'jog', time: { nome, sigla, cidade, uni, uni2, kit, emb }, jog: { nome, pos, sem, ap, num, cel: [k1, k2] } }) => Promise com o time ou o jogador pronto
  function avulso(op) { if (raiz || abrindo) return Promise.resolve(null);   // (8.12.0) dois toques no botão que abre: o segundo não faz nada
    return new Promise((ok, nao) => { AV = { op, ok, antes: JSON.stringify(DD()) }; abrir().catch((e) => { AV = null; nao(e); }); }); }
  async function abrir(passo) {   // passo(0..1): a barra da tela da logo (jogo.js: carregarComLogo)
    if (raiz || abrindo) return; abrindo = true; css(); pausaAntes = typeof RENDER_PAUSADO !== 'undefined' && RENDER_PAUSADO; try { pausarRender(true); } catch (e) { /* nada */ }   // (8.12.0) o 3D que está atrás (a sala, o campo) não é desenhado enquanto a tela está aberta
    let nP = 0; const mais = (P) => { const f = () => { nP++; if (passo) passo(nP / 7); }; P.then(f, f); return P; };
    raiz = document.createElement('div'); raiz.id = 'editar'; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-label', T(L.editar)); (document.getElementById('raizJogo') || document.body).appendChild(raiz);
    try {
      const S = (await mais(Fases.carregar('serieb'))).dados; SBD = S; SBE = S.editar; const outros = await Promise.allSettled(['varzea', 'uniformes', 'estadiosA', 'cosmeticos', 'mundo'].map((id) => mais(Fases.carregar(id)))); VZD = outros[0].status === 'fulfilled' ? outros[0].value.dados : null;
      if (Object.keys(DD().t).concat(Object.keys(DD().j)).some((k) => k.startsWith('sel_'))) try { SEL = await Fases.carregar('selecoes'); SEL.registrar(SBD); } catch (e) { SEL = null; }
      SBE.sessao(true); pilha = []; gravou = true; ultMud = { id: '', t: 0 }; pilhaT = [{ n: 'inicio' }]; if (AV) prepararAvulso(); eventos(); window.addEventListener('keydown', escFora, true); render();
    } catch (e) { fechar(); throw e; } finally { abrindo = false; }
  }
  function prepararAvulso() {
    const D = DD(), t = AV.op.time, g = AV.op.jog; D.t[AVK] = { novo: 1, nome: t.nome, sigla: t.sigla, cidade: t.cidade || '', tecnico: 'Professor', formacao: '4-4-2', tatica: 'tikitaka', uf: 'SP', uni: t.uni.slice(), uni2: t.uni2.slice(), kit: copia(t.kit && t.kit[0] ? t.kit : [{ gola: 'redonda', golaCor: 'g', punho: 'l' }, { gola: 'redonda', golaCor: 'g', punho: 'l' }]), emb: copia(t.emb) };
    SBE.aplicar(); regT(D, AVK); if (AV.op.tipo === 'time') { pilhaT = [{ n: 'time', k: AVK, aba: 'dados', kit: 0 }]; return; }
    const h = SBE.gerarHab(4, g.pos, g.sem); D.livres.push(Object.assign({ nome: g.nome, g: g.g || 'M', pos: g.pos, sem: g.sem, ap: copia(g.ap), hab: Edicoes.HABS.map((n) => r1(h[n])), cel: Array.isArray(g.cel) && g.cel.length === 2 && g.cel.every((k) => CELEBRACOES[k]) ? g.cel.slice() : celSorteada() }, g.num ? { num: g.num } : null)); pilhaT = [{ n: 'jog', P: { l: D.livres.length - 1 }, aba: 'dados' }];
  }
  function sairDoAvulso() {
    const A = AV, D = DD(), larga = A.larga, l = D.livres[D.livres.length - 1], e = D.t[AVK] || {}, q = A.op.tipo === 'time' ? { nome: e.nome, sigla: e.sigla, cidade: e.cidade || '', uni: copia(e.uni), uni2: copia(e.uni2), kit: copia(e.kit || [null, null]), emb: copia(e.emb) } : { nome: l.nome, g: l.g, pos: l.pos, sem: l.sem, ap: copia(l.ap), num: l.num || 0, cel: (l.cel || celSorteada()).slice() };
    Object.assign(D, JSON.parse(A.antes)); AV = null; SBE.aplicar(); return () => A.ok(larga ? null : q);
  }
  function fechar() {
    let fim = null; if (AV) try { fim = sairDoAvulso(); } catch (e) { console.error('[Editar] avulso:', e); const A = AV; AV = null; fim = () => A && A.ok(null); }
    window.removeEventListener('keydown', escFora, true); try { if (SBE) SBE.sessao(false); } catch (e) { console.warn('[Editar] fechar:', e); }
    if (!fim && ehF()) try { MundoGenero.definir('M'); } catch (e) { console.warn('[Editar] masculino:', e); }   // (8.23.0) fora do modo avulso (o Mestre de Clube), o menu segue no masculino
    try { pausarRender(pausaAntes); } catch (e) { /* nada */ }
    Palco.fim(); if (arqIn) { arqIn.remove(); arqIn = null; } if (raiz) { const v = document.createElement('div'); v.style.cssText = 'position:fixed;inset:0;z-index:46;touch-action:none'; (raiz.parentNode || document.body).appendChild(v); setTimeout(() => v.remove(), 320); raiz.remove(); } raiz = null; pilha = [];   // (8.12.0) o segundo toque de um toque duplo no Pronto não aperta o que estava embaixo
    pilhaT = []; H = []; frente = ''; mods = null; minis = new Map(); chMinis = ''; PX.k = ''; brA = null; if (fim) fim();
  }

  window.FutebolJS.registrarFase({ id: 'editar', nome: 'Editar', nucleoMinimo: '8.1.9', iniciar: async () => {}, abrir, avulso, fechar, _teste: { TL: () => TL(), palco: Palco, celDe, todasCel: TODAS_CEL, ir, render, mudar, trocarLiga, trocarJogadores, validar, trocarEdicoes, tudoOriginal, reduzir, fazEmb, lerEmb, MODS, timesDe, elencoDe, criarTime, tirarTime, desfazer } });
})();
