/* =====================================================================
   FUTEBOL JS · feriasMetro.js · (8.0.29, pedido do Herick) AS FÉRIAS DA CIDADE GRANDE
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'feriasMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.fer): no mapa, quando as férias começam, o cartão avisa e o jogador escolhe o que fazer.
   - QUANDO: o serieb.js diz (feriasApi.periodo: o intervalo de junho e o de dezembro, depois da festa). Com o calendário novo
     (europeu, brasileiro...), muda lá (feriasPeriodo), aqui não. O cartão só aparece depois da janela de transferências decidida,
     sem mensagem na fila, fora de lesão, com pelo menos 3 dias de férias pela frente. Uma escolha por período (mt().ferias.id).
   - O QUE FAZER (cada um com o seu preço; com quem mora junto, o preço vale para os dois: x1,6):
       · praia (300) · uma atividade: esquiar (650), saltar de paraquedas (600) ou mergulhar (550)
       · treinar nas férias (400): +0,25 em 5 habilidades sorteadas · conhecer um ponto turístico (1.000): sorteado entre os 10
         que ele ainda não conheceu (mt().pontosVistos; conheceu os 10, a lista recomeça) · ficar em casa (grátis, sem cena)
   - DEPOIS DA ESCOLHA: a cutscene (3 planos, 20 a 30 s; com o par ou sozinho) e as férias passam de uma vez até o fim do período
     (diaCerto: come e dorme; só o treino conta como treino). mt().ferias = { id, escolha, ini, fim, com, ponto }: o cidade.js não
     aplica o destreino nem a recuperação do sono nesses dias.
   - O MOTOR DAS CENAS (rodarCena): monta o lugar de fora (api.entrarLugarExtra, como as cenas de rua), cria o boneco do jogador
     (o jogador de verdade fica escondido) e o do par, veste a roupa do cenário, roda os planos (a câmera, as poses, as legendas) e
     sai. Os cenários ficam em feriasCenas.js (praia, esqui, paraquedas, mergulho, treino) e feriasPontos.js (os 10 pontos).
     O "Pular cena" do jogo (Cena) vale: as esperas passam na hora.
   - (8.0.31) A DENSIDADE (pedido do Herick: lugar famoso tem gente, nada de área vazia nem borda do 3D): E.gente / E.multidao
     (gente de blocos fundida na malha do cenário: 1 chamada para todos, uns 90 triângulos por pessoa; simples = 4 blocos, uns 40),
     E.horizonte (chão até a névoa e um anel de morros), E.passeio (figurante de verdade indo e voltando). Os figurantes de
     verdade (11 malhas cada) ficam em 2 a 4 por cenário, perto da câmera; o resto é a multidão de fundo.
   - (8.4.22) quem é homem vem de NPC_HOMEM (o Índigo e o Breno entram na lista).
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const agora = () => performance.now() / 1000;
  const pk = (L) => L[Math.floor(Math.random() * L.length)];

  const TX = {
    tit: X('Férias!', 'Holidays!', '¡Vacaciones!', 'Vacanze!', 'Vacances !'),
    aviso: X('A temporada parou: você tem {0} de férias (o clube volta no dia {1}). Nada de treino do clube, missão ou fome. Escolha o que fazer nas férias.', 'The season has stopped: you have {0} of holidays (the club is back on {1}). No club training, missions or hunger. Choose what to do on your holidays.', 'La temporada se detuvo: tienes {0} de vacaciones (el club vuelve el {1}). Nada de entrenamiento del club, misiones ni hambre. Elige qué hacer en las vacaciones.', 'La stagione si è fermata: hai {0} di vacanze (il club riprende il {1}). Niente allenamenti del club, missioni o fame. Scegli cosa fare in vacanza.', 'La saison s’est arrêtée : tu as {0} de vacances (le club reprend le {1}). Pas d’entraînement du club, de mission ni de faim. Choisis quoi faire pendant les vacances.'),
    praia: X('Ir para a praia', 'Go to the beach', 'Ir a la playa', 'Andare al mare', 'Aller à la plage'),
    ativ: X('Fazer uma atividade', 'Do an activity', 'Hacer una actividad', 'Fare un’attività', 'Faire une activité'),
    ativSub: X('esqui, paraquedas ou mergulho · a partir de {0} fakes', 'skiing, skydiving or diving · from {0} fakes', 'esquí, paracaidismo o buceo · desde {0} fakes', 'sci, paracadutismo o immersione · da {0} fakes', 'ski, parachute ou plongée · dès {0} fakes'),
    treino: X('Treinar nas férias', 'Train on holiday', 'Entrenar en vacaciones', 'Allenarsi in vacanza', 'S’entraîner en vacances'),
    treinoSub: X('+0,25 em 5 habilidades · {0} fakes', '+0.25 in 5 skills · {0} fakes', '+0,25 en 5 habilidades · {0} fakes', '+0,25 in 5 abilità · {0} fakes', '+0,25 dans 5 compétences · {0} fakes'),
    ponto: X('Conhecer um ponto turístico', 'Visit a famous landmark', 'Conocer un lugar turístico', 'Visitare un luogo famoso', 'Visiter un lieu célèbre'),
    pontoSub: X('destino sorteado · {0} fakes', 'random destination · {0} fakes', 'destino sorteado · {0} fakes', 'destinazione a sorte · {0} fakes', 'destination tirée au sort · {0} fakes'),
    casa: X('Ficar em casa descansando', 'Stay home and rest', 'Quedarse en casa descansando', 'Restare a casa a riposare', 'Rester à la maison et se reposer'),
    gratis: X('grátis', 'free', 'gratis', 'gratis', 'gratuit'),
    preco: X('{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'),
    ativTit: X('Qual atividade?', 'Which activity?', '¿Qué actividad?', 'Quale attività?', 'Quelle activité ?'),
    esqui: X('Esquiar', 'Skiing', 'Esquiar', 'Sciare', 'Skier'),
    paraq: X('Saltar de paraquedas', 'Skydiving', 'Saltar en paracaídas', 'Lanciarsi col paracadute', 'Sauter en parachute'),
    mergulho: X('Mergulhar', 'Scuba diving', 'Bucear', 'Fare immersioni', 'Faire de la plongée'),
    voltar: X('Voltar', 'Back', 'Volver', 'Indietro', 'Retour'),
    comTit: X('Com quem?', 'With whom?', '¿Con quién?', 'Con chi?', 'Avec qui ?'),
    comPar: X('Ir com {0}', 'Go with {0}', 'Ir con {0}', 'Andare con {0}', 'Y aller avec {0}'),
    sozinho: X('Ir sozinho|Ir sozinha', 'Go alone|Go alone', 'Ir solo|Ir sola', 'Andare da solo|Andare da sola', 'Y aller seul|Y aller seule'),
    paraDois: X('{0} fakes (para os dois)', '{0} fakes (for both)', '{0} fakes (para los dos)', '{0} fakes (per tutti e due)', '{0} fakes (pour les deux)'),
    semGrana: X('Você não tem fakes para isso.', 'You don’t have enough fakes for that.', 'No tienes fakes para eso.', 'Non hai abbastanza fakes per questo.', 'Tu n’as pas assez de fakes pour ça.'),
    sorteioTit: X('Destino sorteado', 'Destination drawn', 'Destino sorteado', 'Destinazione estratta', 'Destination tirée au sort'),
    sorteioTxt: X('{0}, em {1}. Boa viagem!', '{0}, in {1}. Have a good trip!', '{0}, en {1}. ¡Buen viaje!', '{0}, a {1}. Buon viaggio!', '{0}, à {1}. Bon voyage !'),
    todos: X('Você já conheceu os 10 pontos turísticos. A lista começa de novo.', 'You have already visited all 10 landmarks. The list starts over.', 'Ya conociste los 10 lugares turísticos. La lista empieza de nuevo.', 'Hai già visitato tutti e 10 i luoghi famosi. La lista ricomincia.', 'Tu as déjà visité les 10 lieux célèbres. La liste recommence.'),
    resTreino: X('Treino nas férias', 'Holiday training', 'Entrenamiento en vacaciones', 'Allenamento in vacanza', 'Entraînement de vacances'),
    resHab: X('{0}: {1} para {2}', '{0}: {1} to {2}', '{0}: {1} a {2}', '{0}: da {1} a {2}', '{0} : {1} à {2}'),
    resPonto: X('Você conheceu: {0} ({1}). Já são {2} de 10 pontos turísticos.', 'You visited: {0} ({1}). That makes {2} of 10 landmarks.', 'Conociste: {0} ({1}). Ya son {2} de 10 lugares turísticos.', 'Hai visitato: {0} ({1}). Sono già {2} su 10 luoghi famosi.', 'Tu as visité : {0} ({1}). Ça fait {2} lieux célèbres sur 10.'),
    resPonto1: X('Você conheceu: {0} ({1}). É o seu primeiro dos 10 pontos turísticos.', 'You visited: {0} ({1}). It is your first of the 10 landmarks.', 'Conociste: {0} ({1}). Es tu primero de los 10 lugares turísticos.', 'Hai visitato: {0} ({1}). È il tuo primo dei 10 luoghi famosi.', 'Tu as visité : {0} ({1}). C’est ton premier lieu célèbre sur 10.'),
    resPar: X('{0} amou a viagem com você.', '{0} loved the trip with you.', 'A {0} le encantó el viaje contigo.', '{0} ha adorato il viaggio con te.', '{0} a adoré le voyage avec toi.'),
    fimTit: X('As férias acabaram', 'The holidays are over', 'Se acabaron las vacaciones', 'Le vacanze sono finite', 'Les vacances sont finies'),
    fimTxt: X('Hoje é dia {0}. O clube volta à rotina: treinos, missões e jogos.', 'Today is {0}. The club is back to routine: training, missions and matches.', 'Hoy es {0}. El club vuelve a la rutina: entrenamientos, misiones y partidos.', 'Oggi è il {0}. Il club torna alla routine: allenamenti, missioni e partite.', 'Nous sommes le {0}. Le club reprend la routine : entraînements, missions et matchs.'),
    casaTxt: X('Você ficou em casa descansando e as férias passaram num piscar de olhos.|Você ficou em casa descansando e as férias passaram num piscar de olhos.', 'You stayed home resting and the holidays went by in the blink of an eye.|You stayed home resting and the holidays went by in the blink of an eye.', 'Te quedaste en casa descansando y las vacaciones pasaron en un abrir y cerrar de ojos.|Te quedaste en casa descansando y las vacaciones pasaron en un abrir y cerrar de ojos.', 'Sei rimasto a casa a riposare e le vacanze sono volate in un batter d’occhio.|Sei rimasta a casa a riposare e le vacanze sono volate in un batter d’occhio.', 'Tu es resté à la maison et les vacances sont passées en un clin d’œil.|Tu es restée à la maison et les vacances sont passées en un clin d’œil.'),
    dias: X('{0} dias', '{0} days', '{0} días', '{0} giorni', '{0} jours'), semanas: X('{0} semanas', '{0} weeks', '{0} semanas', '{0} settimane', '{0} semaines'),
    umMes: X('1 mês', '1 month', '1 mes', '1 mese', '1 mois'), meses: X('{0} meses', '{0} months', '{0} meses', '{0} mesi', '{0} mois'),
    chute: X('Chute', 'Shooting', 'Tiro', 'Tiro', 'Tir'), passe: X('Passe', 'Passing', 'Pase', 'Passaggio', 'Passe'), efeito: X('Efeito', 'Curve', 'Efecto', 'Effetto', 'Effet'),
    velocidade: X('Velocidade', 'Speed', 'Velocidad', 'Velocità', 'Vitesse'), resistencia: X('Resistência', 'Stamina', 'Resistencia', 'Resistenza', 'Endurance'),
    drible: X('Drible', 'Dribbling', 'Regate', 'Dribbling', 'Dribble'), dominio: X('Domínio', 'Ball control', 'Control', 'Controllo', 'Contrôle'), forca: X('Força', 'Strength', 'Fuerza', 'Forza', 'Force'),
    recuperacao: X('Recuperação', 'Recovery', 'Recuperación', 'Recupero', 'Récupération'), cruzamento: X('Cruzamento', 'Crossing', 'Centro', 'Cross', 'Centre'),
    finalizacao: X('Finalização', 'Finishing', 'Definición', 'Finalizzazione', 'Finition'), cabeceio: X('Cabeceio', 'Heading', 'Cabezazo', 'Colpo di testa', 'Jeu de tête'),
    defesa: X('Defesa', 'Defending', 'Defensa', 'Difesa', 'Défense'), desarme: X('Desarme', 'Tackling', 'Quite', 'Contrasto', 'Tacle'),
  };
  // os 10 pontos turísticos (o nome e onde fica); as cenas ficam em feriasPontos.js
  const PONTOS = [
    ['cristo', X('Cristo Redentor', 'Christ the Redeemer', 'Cristo Redentor', 'Cristo Redentore', 'Christ Rédempteur'), X('Rio de Janeiro, Brasil', 'Rio de Janeiro, Brazil', 'Río de Janeiro, Brasil', 'Rio de Janeiro, Brasile', 'Rio de Janeiro, Brésil')],
    ['eiffel', X('Torre Eiffel', 'Eiffel Tower', 'Torre Eiffel', 'Torre Eiffel', 'Tour Eiffel'), X('Paris, França', 'Paris, France', 'París, Francia', 'Parigi, Francia', 'Paris, France')],
    ['coliseu', X('Coliseu', 'Colosseum', 'Coliseo', 'Colosseo', 'Colisée'), X('Roma, Itália', 'Rome, Italy', 'Roma, Italia', 'Roma, Italia', 'Rome, Italie')],
    ['pisa', X('Torre de Pisa', 'Leaning Tower of Pisa', 'Torre de Pisa', 'Torre di Pisa', 'Tour de Pise'), X('Pisa, Itália', 'Pisa, Italy', 'Pisa, Italia', 'Pisa, Italia', 'Pise, Italie')],
    ['liberdade', X('Estátua da Liberdade', 'Statue of Liberty', 'Estatua de la Libertad', 'Statua della Libertà', 'Statue de la Liberté'), X('Nova York, Estados Unidos', 'New York, United States', 'Nueva York, Estados Unidos', 'New York, Stati Uniti', 'New York, États-Unis')],
    ['bigben', X('Big Ben', 'Big Ben', 'Big Ben', 'Big Ben', 'Big Ben'), X('Londres, Inglaterra', 'London, England', 'Londres, Inglaterra', 'Londra, Inghilterra', 'Londres, Angleterre')],
    ['piramides', X('Pirâmides de Gizé', 'Pyramids of Giza', 'Pirámides de Guiza', 'Piramidi di Giza', 'Pyramides de Gizeh'), X('Gizé, Egito', 'Giza, Egypt', 'Guiza, Egipto', 'Giza, Egitto', 'Gizeh, Égypte')],
    ['taj', X('Taj Mahal', 'Taj Mahal', 'Taj Mahal', 'Taj Mahal', 'Taj Mahal'), X('Agra, Índia', 'Agra, India', 'Agra, India', 'Agra, India', 'Agra, Inde')],
    ['muralha', X('Grande Muralha', 'Great Wall', 'Gran Muralla', 'Grande Muraglia', 'Grande Muraille'), X('Pequim, China', 'Beijing, China', 'Pekín, China', 'Pechino, Cina', 'Pékin, Chine')],
    ['machu', X('Machu Picchu', 'Machu Picchu', 'Machu Picchu', 'Machu Picchu', 'Machu Picchu'), X('Cusco, Peru', 'Cusco, Peru', 'Cusco, Perú', 'Cusco, Perù', 'Cuzco, Pérou')],
  ];
  const PRECO = { praia: 300, esqui: 650, paraq: 600, mergulho: 550, treino: 400, ponto: 1000 };
  const HAB = ['chute', 'passe', 'efeito', 'velocidade', 'resistencia', 'drible', 'dominio', 'forca', 'recuperacao', 'cruzamento', 'finalizacao', 'cabeceio', 'defesa', 'desarme'];
  const precoCom = (k, junto) => (junto ? Math.round(PRECO[k] * 1.6 / 10) * 10 : PRECO[k]);

  function criar(C) {
    const api = C.api, M = C.M, T = C.T, dd = C.dd, S = api.S;
    const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
    const fmt = (s, ...a) => { let o = String(s); if (o.indexOf('|') >= 0) { const q = o.split('|'); o = fem() ? (q[1] || q[0]) : q[0]; } a.forEach((v, i) => { o = o.split('{' + i + '}').join(String(v)); }); return o; };
    const tt = (k, ...a) => fmt(T(k), ...a);
    const mt = () => { const d = dd(); return d.metro || (d.metro = {}); };
    const sb = () => { try { return C.SB(); } catch (e) { return null; } };
    const periodo = () => { try { const b = sb(); return b && b.feriasApi ? b.feriasApi.periodo() : null; } catch (e) { return null; } };
    const data = (dia) => (typeof Calendario !== 'undefined' ? Calendario.longo(dd(), dia) : String(dia));
    const mil = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');   // o espaço fino, como a barra do mapa (vale nos cinco idiomas)
    function duracaoTxt(n) { if (n < 14) return tt(TX.dias, n); if (n < 28) return tt(TX.semanas, Math.round(n / 7)); if (n < 45) return T(TX.umMes); return tt(TX.meses, Math.round(n / 30)); }
    const lesionado = () => !!(M.les && M.les.ativa && M.les.ativa());

    // ---------------------------------------------------------------- QUANDO OFERECER
    function pendente() {
      const P = periodo(); if (!P || !P.pronto || !P.livre || lesionado()) return false;
      try { const b = sb(), SL = b && b.selecao && b.selecao(); if (SL && SL.ocupado && SL.ocupado()) return false; } catch (e) { /* sem seleção */ }   // (8.0.33) convocado para a Copa: as férias esperam o torneio
      try { const b = sb(), md = b && b.mdo && b.mdo(); if (md && md.seguraFerias()) return false; } catch (e) { /* sem ele */ }   // (8.5.2) convidado para a noite do Melhor do Mundo: as férias começam depois dela
      try { const b = sb(); if (b && b.apresentacaoPendente && b.apresentacaoPendente()) return false; } catch (e) { /* sem apresentação */ }   // a troca de clube na janela: primeiro a apresentação
      const F = mt().ferias; if (F && F.id === P.id) return F.feito === false && (dd().dia | 0) < (F.fim | 0);   // feito false: recarregou no meio da viagem (retoma sem cobrar de novo)
      return (P.fim | 0) - (dd().dia | 0) >= 3;
    }
    // ---------------------------------------------------------------- O CARTÃO DAS FÉRIAS (o metropole chama do mapa, com M.ocupado)
    async function oferecer(Pf) {
      const P = Pf || periodo(); if (!P) return;
      const F0 = mt().ferias; if (F0 && F0.id === P.id && F0.feito === false) { await retomar(P, F0); return; }
      const d = dd(), dias = (P.fim | 0) - (d.dia | 0), par = C.parCasa ? C.parCasa() : null;
      const pode = (k) => (d.fakes | 0) >= PRECO[k] || !!d.devInfinito;
      const minAtiv = Math.min(PRECO.esqui, PRECO.paraq, PRECO.mergulho);
      for (;;) {
        const r = await C.card({ tit: T(TX.tit), txt: tt(TX.aviso, duracaoTxt(dias), data(P.fim)), ops: [
          { t: T(TX.praia), sub: tt(TX.preco, mil(PRECO.praia)), off: !pode('praia') },
          { t: T(TX.ativ), sub: tt(TX.ativSub, mil(minAtiv)), off: !((d.fakes | 0) >= minAtiv || d.devInfinito) },
          { t: T(TX.treino), sub: tt(TX.treinoSub, mil(PRECO.treino)), off: !pode('treino') },
          { t: T(TX.ponto), sub: tt(TX.pontoSub, mil(PRECO.ponto)), off: !pode('ponto') },
          { t: T(TX.casa), sub: T(TX.gratis) }] });
        let k = ['praia', 'ativ', 'treino', 'ponto', 'casa'][r] || 'casa';
        if (k === 'ativ') {
          const r2 = await C.card({ tit: T(TX.ativTit), ops: [
            { t: T(TX.esqui), sub: tt(TX.preco, mil(PRECO.esqui)), off: !pode('esqui') },
            { t: T(TX.paraq), sub: tt(TX.preco, mil(PRECO.paraq)), off: !pode('paraq') },
            { t: T(TX.mergulho), sub: tt(TX.preco, mil(PRECO.mergulho)), off: !pode('mergulho') },
            { t: T(TX.voltar) }] });
          if (r2 < 0 || r2 > 2) continue;
          k = ['esqui', 'paraq', 'mergulho'][r2];
        }
        if (k === 'casa') { await viajar(P, 'casa', null, null); return; }
        let junto = false;
        if (par) {
          const r3 = await C.card({ tit: T(TX.comTit), ops: [
            { t: tt(TX.comPar, par.nome), sub: tt(TX.paraDois, mil(precoCom(k, true))), off: !((d.fakes | 0) >= precoCom(k, true) || d.devInfinito), pri: true },
            { t: tt(TX.sozinho), sub: tt(TX.preco, mil(precoCom(k, false))) },
            { t: T(TX.voltar) }] });
          if (r3 === 2 || r3 < 0) continue;
          junto = r3 === 0;
        }
        if (!C.pagar(precoCom(k, junto))) { await C.avisoCard(T(TX.semGrana)); continue; }
        let ponto = null;
        if (k === 'ponto') {
          const m = mt(); let vistos = Array.isArray(m.pontosVistos) ? m.pontosVistos : (m.pontosVistos = []);
          if (vistos.length >= PONTOS.length) { await C.avisoCard(T(TX.todos), T(TX.ponto)); vistos = m.pontosVistos = []; }
          const L = PONTOS.filter((p) => vistos.indexOf(p[0]) < 0); ponto = pk(L);
          await C.card({ tit: T(TX.sorteioTit), txt: tt(TX.sorteioTxt, T(ponto[1]), T(ponto[2])) });
        }
        await viajar(P, k, junto ? par : null, ponto);
        return;
      }
    }
    // ---------------------------------------------------------------- A VIAGEM: a cena, o resultado e os dias passando
    async function retomar(P, F) {   // a viagem já paga que não terminou (recarregou na cena): sem cena, sem cobrar; o resultado só se ainda não veio
      const pc = C.parCasa ? C.parCasa() : null, par = F.com ? (pc && pc.id === F.com ? pc : { id: F.com, nome: '' }) : null;
      const ponto = F.ponto ? PONTOS.find((p) => p[0] === F.ponto) || null : null;
      await viajar(P, F.escolha || 'casa', par, ponto, true);
    }
    async function viajar(P, k, par, ponto, volta) {
      const d0 = dd(), F = volta && mt().ferias ? mt().ferias : (mt().ferias = { id: P.id, escolha: k, ini: d0.dia | 0, fim: P.fim | 0, com: par ? par.id : null, ponto: ponto ? ponto[0] : null, feito: false }); C.gravar();
      const linhas = [];
      if (F.res) { par = null; ponto = null; k = k === 'treino' ? 'treinoFeito' : k; }   // o resultado já foi dado antes de recarregar: só os dias
      if (k !== 'casa' && !volta) {
        let ok = false;
        try { ok = await rodarCena(k, par, ponto ? ponto[0] : null); } catch (e) { console.warn('[Férias] cena:', e); }
        const s = S(); s.manterPreto = !(k === 'treino' || ponto || par);   // (8.2.0) sem cartão depois da cena: os dias passam ainda no preto (o mapa aparecia por um instante e sumia de novo)
        M.ocupado = false; try { await C.abrirMapa(); } catch (e) { /* nada */ } finally { s.manterPreto = false; } M.ocupado = true;
        if (!ok) console.warn('[Férias] a cena não rodou até o fim:', k);
      }
      if (k === 'treino') {
        let at = null; try { at = api.atributosJogador(); } catch (e) { at = null; }
        if (at) {
          const L = HAB.filter((n) => typeof at[n] === 'number'); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
          for (const n of L.slice(0, 5)) { const a = +at[n], b = Math.min(10, Math.round((a + 0.25) * 100) / 100); at[n] = b; linhas.push(tt(TX.resHab, T(TX[n]), a.toFixed(2).replace('.', ','), b.toFixed(2).replace('.', ','))); }
          try { PERSONAGEM.atributos = Object.assign({}, at); dd().atributos = at; } catch (e) { /* nada */ }
          await C.card({ tit: T(TX.resTreino), txt: linhas.join('\n') });
        }
      }
      if (ponto) {
        const m = mt(); (m.pontosVistos = m.pontosVistos || []).push(ponto[0]);
        await C.card({ tit: T(ponto[1]), txt: (m.pontosVistos.length === 1 ? tt(TX.resPonto1, T(ponto[1]), T(ponto[2])) : tt(TX.resPonto, T(ponto[1]), T(ponto[2]), m.pontosVistos.length)) + (par ? '\n\n' + tt(TX.resPar, par.nome) : '') });
      } else if (par) await C.avisoCard(tt(TX.resPar, par.nome));
      if (par) try { api.Amizade.somar(par.id, 6); } catch (e) { /* sem amizade */ }
      F.res = true; C.gravar();
      if (k === 'treinoFeito') k = 'treino';
      // as férias passam de uma vez (come e dorme todo dia; só o treino conta como treino)
      try { await api.preto(true, 350); } catch (e) { /* nada */ }
      let n = 0; while ((dd().dia | 0) < (P.fim | 0) && n++ < 90) { C.diaCerto(k !== 'treino'); if (k === 'treino') { const d = dd(); d.ultTecnico = d.dia; } }
      F.feito = true; C.gravar(); M.infoCache = null; try { C.pintarHud(true); } catch (e) { /* nada */ }
      try { await api.preto(false, 350); } catch (e) { /* nada */ }
      await C.card({ tit: T(TX.fimTit), txt: (k === 'casa' ? tt(TX.casaTxt) + '\n\n' : '') + tt(TX.fimTxt, data(dd().dia)) });
    }

    // ================================================================ O MOTOR DAS CENAS
    let E = null;
    const cam = (o) => { const s = S(); s.camCena = o; if (s.cam) s.cam.snap = true; };
    function novoMotor(grupo, eu, P) {
      const anims = [];
      const G = () => new api.Geo();
      const malha = (g, pai) => { const m = g.malha(api.MAT); (pai || grupo).add(m); return m; };
      const malhaLuz = (g, pai) => { const m = g.malha(api.guardar(new THREE.MeshBasicMaterial({ vertexColors: true }))); (pai || grupo).add(m); return m; };   // (sem luz: o sol, o brilho das janelas de noite, as luzes da torre)
      // um prisma de n lados (o eixo em pé), da base y até y + h; r0 embaixo e r1 em cima (cone/tronco); rot gira os lados
      function tronco(g, x, y, z, r0, r1, h, cor, n, rot, sem) {
        n = n || 8; rot = rot || 0;
        for (let i = 0; i < n; i++) {
          const a0 = rot + i / n * Math.PI * 2, a1 = rot + (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2;
          const p = (r, a, yy) => [x + Math.cos(a) * r, yy, z + Math.sin(a) * r];
          if (r1 > 0.001) g.quad(p(r0, a0, y), p(r0, a1, y), p(r1, a1, y + h), p(r1, a0, y + h), cor, [Math.cos(am), (r0 - r1) / Math.max(0.01, h), Math.sin(am)]);
          else g.tri(p(r0, a0, y), p(r0, a1, y), [x, y + h, z], cor, [Math.cos(am), r0 / Math.max(0.01, h), Math.sin(am)]);
          if (r1 > 0.001 && !(sem && sem.topo)) g.tri(p(r1, a0, y + h), p(r1, a1, y + h), [x, y + h, z], cor, [0, 1, 0]);
          if (y > 0.05 && !(sem && sem.base)) g.tri(p(r0, a0, y), p(r0, a1, y), [x, y, z], cor, [0, -1, 0]);
        }
        return g;
      }
      const prisma = (g, x, y, z, r, h, cor, n, rot) => tronco(g, x, y, z, r, r, h, cor, n, rot);
      // a cúpula: faixas de tronco seguindo um quarto de círculo
      function domo(g, x, y, z, r, cor, n, faixas, alto) {
        faixas = faixas || 4; alto = alto || 1;
        for (let i = 0; i < faixas; i++) { const a0 = i / faixas * Math.PI / 2, a1 = (i + 1) / faixas * Math.PI / 2; tronco(g, x, y + Math.sin(a0) * r * alto, z, Math.cos(a0) * r, Math.cos(a1) * r, (Math.sin(a1) - Math.sin(a0)) * r * alto, cor, n, 0, { base: true, topo: i < faixas - 1 }); }
        return g;
      }
      // uma barra fina entre dois pontos (cabos, as treliças da torre, as cordas do paraquedas)
      function barra(g, a, b, w, cor) {
        const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1, n = d.map((v) => v / L);
        const ref = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
        let u = [n[1] * ref[2] - n[2] * ref[1], n[2] * ref[0] - n[0] * ref[2], n[0] * ref[1] - n[1] * ref[0]]; const lu = Math.hypot(u[0], u[1], u[2]) || 1; u = u.map((v) => v / lu * w / 2);
        let v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]; const lv = Math.hypot(v[0], v[1], v[2]) || 1; v = v.map((q) => q / lv * w / 2);
        const P = (p, su, sv) => [p[0] + u[0] * su + v[0] * sv, p[1] + u[1] * su + v[1] * sv, p[2] + u[2] * su + v[2] * sv];
        for (const [s1, s2, s3, s4, nn] of [[[1, 1], [1, -1], [1, -1], [1, 1], u], [[-1, -1], [-1, 1], [-1, 1], [-1, -1], u.map((q) => -q)], [[1, 1], [-1, 1], [-1, 1], [1, 1], v], [[-1, -1], [1, -1], [1, -1], [-1, -1], v.map((q) => -q)]])
          g.quad(P(a, s1[0], s1[1]), P(a, s2[0], s2[1]), P(b, s3[0], s3[1]), P(b, s4[0], s4[1]), cor, nn);
        return g;
      }
      // um bloco girado em y (para muros e pedras que não andam no eixo)
      function caixaGirada(g, w, h, d, cor, x, y, z, ang, topo) {
        const c = Math.cos(ang), s = Math.sin(ang), P = (dx, dz) => [x + dx * c - dz * s, 0, z + dx * s + dz * c];
        const v = [P(-w / 2, -d / 2), P(w / 2, -d / 2), P(w / 2, d / 2), P(-w / 2, d / 2)].map((p) => [p[0], p[2]]);
        const at = (i, yy) => [v[i][0], yy, v[i][1]];
        for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, nx = (v[i][1] - v[j][1]), nz = -(v[i][0] - v[j][0]); g.quad(at(i, y), at(j, y), at(j, y + h), at(i, y + h), cor, [-nx, 0, -nz]); }
        g.quad(at(0, y + h), at(1, y + h), at(2, y + h), at(3, y + h), topo || cor, [0, 1, 0]);
        return g;
      }
      // árvores: 'palma' (coqueiro), 'pinho' (pinheiro de neve), 'redonda' e 'cipreste'
      function arvore(g, x, z, k, tipo, y0) {
        k = k || 1; y0 = y0 || 0; g.gt = 1;                              // (8.1.11) árvore
        if (tipo === 'palma') {
          for (let i = 0; i < 6; i++) g.box(0.2 * k, 0.6 * k, 0.2 * k, i % 2 ? '#8a6a44' : '#7a5a38', x + i * 0.06 * k, y0 + i * 0.6 * k, z);
          const tx = x + 0.36 * k, ty = y0 + 3.6 * k;
          for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; for (let j = 1; j <= 3; j++) g.box(0.5 * k, 0.08 * k, 0.32 * k, j === 3 ? '#3f8a3a' : '#4fa64a', tx + Math.cos(a) * 0.42 * j * k, ty - (j - 1) * (j - 1) * 0.12 * k, z + Math.sin(a) * 0.42 * j * k); }
          g.box(0.3 * k, 0.3 * k, 0.3 * k, '#6a4a28', tx, ty - 0.3 * k, z);
        } else if (tipo === 'pinho') {
          g.box(0.22 * k, 0.6 * k, 0.22 * k, '#5a4030', x, y0, z);
          for (let i = 0; i < 3; i++) { const r = (1.0 - i * 0.28) * k, yy = y0 + (0.45 + i * 0.8) * k; tronco(g, x, yy, z, r, r * 0.3, 1.0 * k, i % 2 ? '#2f6a4a' : '#2a5e42', 5, i * 0.4, { base: i > 0 }); if (i === 2) g.box(r * 1.2, 0.06 * k, r * 0.5, '#f4f8fa', x, yy + 0.7 * k, z); }   // (8.0.29: 3 copas de 5 lados, a neve só na de cima)
        } else if (tipo === 'cone') {
          tronco(g, x, y0, z, 1.0 * k, 0, 3.2 * k, '#2a5e42', 5, 0);   // o pinheiro de longe: um cone só
        } else if (tipo === 'cipreste') {
          g.box(0.14 * k, 0.4 * k, 0.14 * k, '#5a4030', x, y0, z); tronco(g, x, y0 + 0.3 * k, z, 0.38 * k, 0.04, 2.6 * k, '#2f5e36', 6);
        } else {
          g.box(0.2 * k, 1.1 * k, 0.2 * k, '#6a4a30', x, y0, z); g.box(1.3 * k, 0.9 * k, 1.3 * k, '#4f9a3f', x, y0 + 1.0 * k, z); g.box(0.9 * k, 0.5 * k, 0.9 * k, '#5fb04a', x, y0 + 1.8 * k, z);
        }
        g.gt = 0; return g;
      }
      function nuvem(g, x, y, z, k, cor) { cor = cor || '#f4f8fc'; k = k || 1; g.box(3 * k, 0.8 * k, 1.6 * k, cor, x, y, z); g.box(1.8 * k, 0.7 * k, 1.3 * k, cor, x - 0.4 * k, y + 0.6 * k, z); g.box(1.2 * k, 0.5 * k, 1.1 * k, cor, x + 0.9 * k, y + 0.5 * k, z); return g; }
      // um morro de blocos: anéis empilhados com as bordas tremidas (rnd fixo)
      function morro(g, x, z, r, h, cores, passos, sem) {
        let s = sem || 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; passos = passos || 6;
        const gt0 = g.gt; g.gt = 9;                                        // (8.1.11) mato
        for (let i = 0; i < passos; i++) { const rr = r * (1 - i / passos), yy = h * i / passos; for (let j = 0; j < 10; j++) { const a = j / 10 * Math.PI * 2 + rnd() * 0.3, d = rr * (0.55 + rnd() * 0.4); g.box(rr * 0.9, h / passos + 0.02, rr * 0.9, cores[(i + j) % cores.length], x + Math.cos(a) * d * 0.5, yy, z + Math.sin(a) * d * 0.5); } }
        g.gt = gt0; return g;
      }
      // (8.0.31) A MULTIDÃO DE FUNDO: gente de blocos (as proporções do boneco do jogo) fundida na malha do cenário: 1 chamada de
      //   desenho para todos, uns 90 triângulos por pessoa. Perto da câmera vão os figurantes de verdade (extra); estes ficam do meio
      //   para o fundo. pose: 'pe', 'braco' (um braço para o alto: a foto, o aceno), 'sentado' (no chão), 'deitado', 'banco' (sentado
      //   num banco de altura o.h). yaw na convenção da cidade (frente em +x com yaw 0).
      const PELES = ['#f1c9a5', '#e0ac80', '#c68a5e', '#9a6440', '#6e4428', '#4a2e1c'], CABELOS = ['#1c1410', '#3a2416', '#6a4424', '#b08850', '#d8c080', '#8a8a8a', '#c84a2a', '#2a2a30'];
      const CAMISAS = ['#e8402f', '#2a64b8', '#f2c230', '#3fa36a', '#f4f4f0', '#e86a9a', '#7a4ab8', '#1c1c2e', '#e8742a', '#4ac0d8', '#c8a878', '#a8202e'], CALCAS = ['#2a3a5a', '#1c1c22', '#5a4a3a', '#c8b898', '#3a5a3a', '#6a6a72', '#f4f4f0'];
      function gente(g, x, z, yaw, o) {
        o = o || {}; let sd = (o.s | 0) * 7919 + 13; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
        const pele = PELES[Math.floor(r() * PELES.length)], cab = CABELOS[Math.floor(r() * CABELOS.length)], cam = o.camisa || CAMISAS[Math.floor(r() * CAMISAS.length)], cal = o.calca || CALCAS[Math.floor(r() * CALCAS.length)];
        const k = o.k || (0.9 + r() * 0.12), y0 = o.y || 0, c = Math.cos(yaw), sn = Math.sin(yaw), ang = -yaw, cab2 = r() < 0.45;   // (cab2: cabelo comprido)
        const bx = (w, h, d, cor, lx, y, lz) => caixaGirada(g, w * k, h * k, d * k, cor, x + (lx * c + lz * sn) * k, y0 + y * k, z + (-lx * sn + lz * c) * k, ang);
        const pose = o.pose || 'pe';
        if (pose === 'deitado') {   // de costas, a cabeça para trás (-x), os pés para a frente
          bx(0.78, 0.22, 0.22, cal, 0.45, 0, -0.13); bx(0.78, 0.22, 0.22, cal, 0.45, 0, 0.13); bx(0.6, 0.3, 0.6, cam, -0.25, 0, 0); bx(0.54, 0.46, 0.52, pele, -0.85, 0, 0); bx(0.2, 0.48, 0.54, cab, -1.14, 0, 0);
          bx(0.5, 0.16, 0.16, pele, -0.2, 0.02, -0.4); bx(0.5, 0.16, 0.16, pele, -0.2, 0.02, 0.4); return g;
        }
        if (pose === 'sentado' || pose === 'banco') {   // sentado: as pernas para a frente (no chão) ou para baixo (no banco)
          const hb = pose === 'banco' ? (o.h || 0.45) : 0.08;
          if (pose === 'banco') { bx(0.24, hb, 0.22, cal, 0.5, 0, -0.13); bx(0.24, hb, 0.22, cal, 0.5, 0, 0.13); bx(0.5, 0.2, 0.46, cal, 0.25, hb, 0); }
          else { bx(0.78, 0.2, 0.22, cal, 0.42, 0, -0.13); bx(0.78, 0.2, 0.22, cal, 0.42, 0, 0.13); }
          bx(0.3, 0.58, 0.6, cam, -0.02, hb + 0.1, 0); bx(0.5, 0.56, 0.54, pele, 0.0, hb + 0.68, 0); bx(0.52, 0.14, 0.56, cab, -0.02, hb + 1.18, 0); if (cab2) bx(0.1, 0.5, 0.54, cab, -0.26, hb + 0.78, 0);
          bx(0.16, 0.5, 0.16, cam, 0.05, hb + 0.2, -0.39); bx(0.16, 0.5, 0.16, cam, 0.05, hb + 0.2, 0.39); return g;
        }
        if (o.simples) { bx(0.22, 0.78, 0.48, cal, 0, 0, 0); bx(0.3, 0.6, 0.86, cam, 0, 0.76, 0); bx(0.5, 0.56, 0.54, pele, 0.02, 1.36, 0); bx(0.52, 0.14, 0.56, cab, 0.0, 1.86, 0); return g; }   // (o de longe: 4 blocos, as pernas juntas e os braços no tronco)
        bx(0.2, 0.78, 0.22, cal, 0, 0, -0.13); bx(0.2, 0.78, 0.22, cal, 0, 0, 0.13); bx(0.3, 0.6, 0.62, cam, 0, 0.76, 0);
        bx(0.5, 0.56, 0.54, pele, 0.02, 1.36, 0); bx(0.52, 0.14, 0.56, cab, 0.0, 1.86, 0); bx(0.12, cab2 ? 0.6 : 0.3, 0.56, cab, -0.24, cab2 ? 1.3 : 1.6, 0);
        bx(0.16, 0.56, 0.16, cam, 0, 0.76, -0.39);
        if (pose === 'braco') bx(0.16, 0.6, 0.16, pele, 0.08, 1.34, 0.39); else bx(0.16, 0.56, 0.16, cam, 0, 0.76, 0.39);
        if (o.mala) bx(0.4, 0.5, 0.22, o.mala, 0, 0, 0.62);   // a mala de rodinha do lado
        return g;
      }
      // espalha n pessoas numa área (sem cair nos retângulos de o.fora: o caminho dos atores e a linha da câmera); o.olha = [x, z] faz
      //   todos olharem para lá (o monumento); o.poses = lista sorteada
      function multidao(g, n, x0, x1, z0, z1, o) {
        o = o || {}; let sd = (o.sem | 0) + 101; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const fora = o.fora || [], poses = o.poses || ['pe', 'pe', 'braco'];
        let feitos = 0;
        for (let t = 0; t < n * 6 && feitos < n; t++) {
          const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (fora.some((q) => x > q[0] && x < q[1] && z > q[2] && z < q[3])) continue;
          const yaw = o.olha ? Math.atan2(-(o.olha[1] - z), o.olha[0] - x) + (r() - 0.5) * 0.9 : r() * Math.PI * 2;
          gente(g, x, z, yaw, { s: (o.sem | 0) * 131 + t, simples: o.simples, pose: poses[Math.floor(r() * poses.length)], y: o.y ? (typeof o.y === 'function' ? o.y(x, z) : o.y) : 0 }); feitos++;
        }
        return g;
      }
      // (8.0.31) O FIM DO CENÁRIO: o chão continua até a névoa e um anel de morros baixos fecha o horizonte (sem a borda do 3D)
      function horizonte(g, o) {
        o = o || {}; const cx = o.cx || 0, cz = o.cz || 0, R = o.r || 230, n = o.n || 18, cores = o.cores || ['#6a8a5a', '#5a7a4a', '#7a9a6a'];
        if (o.chao) g.box(1300, 0.1, 1300, o.chao, cx, (o.y || 0) - 0.7, cz);
        let sd = (o.sem | 0) + 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + r() * 0.2; if (o.abre && Math.abs(Math.atan2(Math.sin(a - o.abre[0]), Math.cos(a - o.abre[0]))) < o.abre[1]) continue; const rr = R * (0.9 + r() * 0.25);
          tronco(g, cx + Math.cos(a) * rr, (o.y || 0) - 1, cz + Math.sin(a) * rr, 30 + r() * 30, 6 + r() * 10, (o.h || 22) * (0.6 + r() * 0.8), cores[i % cores.length], 7, r()); }
        return g;
      }
      // (8.0.31) o figurante que passeia: vai e volta entre os pontos enquanto a cena roda (o tipo 'cena' anda com as pernas)
      function passeio(A, pts, vel) {
        if (!A || !pts || pts.length < 2) return; let i = 1;
        const vai = () => { if (!E || !E.vivo || !A.m) return; api.andar(A, [pts[i]], vel || 1.0).then(() => { i = (i + 1) % pts.length; vai(); }, () => {}); };
        A.x = pts[0][0]; A.z = pts[0][1]; vai();
      }
      // os extras (turistas, instrutor, garçom): bonecos fixos, sem andar sozinhos
      const extras = [], insts = [];   // (insts: as InstancedMesh, liberadas no fim: o instanceMatrix só sai no dispose)
      function extra(seed, fe, cores, x, z, yaw) {
        let A = null; try { A = api.criarNPCFixo(api.apFixa(seed, fe ? 'F' : 'M'), fe, 1, cores); } catch (e) { return null; }
        A.tipo = 'cena'; A.x = x; A.z = z; A.y = 0; A.yaw = A.yawAlvo = yaw == null ? SUL : yaw; extras.push(A); return A;
      }
      // um objeto preso no corpo (no antebraço, na cabeça ou no tronco): segue a pose sozinho
      function prender(A, onde, fn) {
        const g = G(); fn(g); const m = g.malha(api.MAT); const mm = A.m;
        const pai = onde === 'cabeca' ? mm.cabeca : onde === 'maoD' ? mm.bracoD.cotovelo : onde === 'maoE' ? mm.bracoE.cotovelo : onde === 'pes' ? mm.raiz : onde === 'peE' ? mm.pernaE.joelho : onde === 'peD' ? mm.pernaD.joelho : mm.corpo;
        pai.add(m); (A.presos = A.presos || []).push({ m, onde }); return m;
      }
      // partículas (a neve caindo, as bolhas subindo, o vento da queda livre): caixinhas numa malha instanciada, dentro de uma caixa;
      //   o = { n, s (tamanho), cor, x0, x1, y0, y1, z0, z1, vx, vy, vz, balanca }; quem sai pela borda volta pelo outro lado
      function particulas(o) {
        const n = o.n || 80, im = new THREE.InstancedMesh(api.guardar(new THREE.BoxGeometry(o.s || 0.06, o.s || 0.06, o.s || 0.06)), api.guardar(new THREE.MeshBasicMaterial({ color: o.cor || '#ffffff' })), n);
        im.frustumCulled = false; const L = [], q = new THREE.Object3D(), r = (a, b) => a + Math.random() * (b - a);
        for (let i = 0; i < n; i++) L.push({ x: r(o.x0, o.x1), y: r(o.y0, o.y1), z: r(o.z0, o.z1), f: Math.random() * 6 });
        const pos = (dt, t) => { for (let i = 0; i < n; i++) { const p = L[i]; p.x += (o.vx || 0) * dt + (o.balanca ? Math.sin(t * 1.3 + p.f) * o.balanca * dt : 0); p.y += (o.vy || 0) * dt; p.z += (o.vz || 0) * dt;
          if (p.y < o.y0) p.y += o.y1 - o.y0; else if (p.y > o.y1) p.y -= o.y1 - o.y0; if (p.x < o.x0) p.x += o.x1 - o.x0; else if (p.x > o.x1) p.x -= o.x1 - o.x0; if (p.z < o.z0) p.z += o.z1 - o.z0; else if (p.z > o.z1) p.z -= o.z1 - o.z0;
          q.position.set(p.x, p.y, p.z); q.updateMatrix(); im.setMatrixAt(i, q.matrix); } im.instanceMatrix.needsUpdate = true; };
        pos(0, 0); grupo.add(im); anims.push(pos); insts.push(im); return im;
      }
      const nevoa = (cor, near, far) => { const sc = grupo.parent; if (!sc || !sc.fog) return; sc.fog.color.set(cor); sc.fog.near = near; sc.fog.far = far; };
      const sumir = (A) => { if (!A) return; A.poseFn = null; A.rota = null; A.x = 400; A.z = 400; if (A.m) A.m.raiz.visible = false; if (A.blob) A.blob.visible = false; };   // (o figurante que sai do quadro vai para longe: sem pose, a cidade o põe de pé no chão)
      E = { api, T, t: tt, fmt, THREE, G, malha, malhaLuz, particulas, nevoa, barra, tronco, sumir, prisma, domo, caixaGirada, arvore, nuvem, morro, extra, extras, insts, prender, gente, multidao, horizonte, passeio, vivo: true, grupo, eu, par: P, anims,
        anim: (fn) => anims.push(fn), cam, luz: (L, fundo) => { const s = S(); if (s.dentro && L) s.dentro.luz = L; if (fundo && grupo.parent) grupo.parent.background = new THREE.Color(fundo); }, leg: (txt) => { try { C.legenda(txt || ''); } catch (e) { /* nada */ } }, esperar: (ms) => api.esperar(ms), agora,
        NORTE, SUL, LESTE, OESTE, fem, nomePar: () => (P && P.nomePar) || '' };
      E.P = poses(E);
      return E;
    }
    // ---------------------------------------------------------------- AS POSES (poseFn: roda depois da pose normal da cidade, a cada quadro)
    //   o boneco: +x é a frente; o quadril é a origem do deitado (deitar); os braços: rotation.z levanta para a frente, rotation.x abre
    function poses(E) {
      const escA = (A) => (A.opt && A.opt.escala) || 1;
      const braco = (b, z, x, cot, ax) => { b.rotation.set(x || 0, 0, z || 0); usarCotovelo(b, ax || 0, cot == null ? 0.001 : cot); };
      const precisaCabeca = (A) => { if (A.presos && A.presos.some((p) => p.onde === 'cabeca')) usarCabeca(A.m, A._cab || -0.0001); };
      function deitar(A, o) {
        const m = A.m, r = m.raiz, es = escA(A), th = o.th;
        r.rotation.set(o.rola || 0, o.yaw, th);
        const ox = -0.74 * es * Math.sin(th), oy = 0.74 * es * Math.cos(th), cy = Math.cos(o.yaw), sy = Math.sin(o.yaw);
        r.position.set(o.x - ox * cy, o.y - oy, o.z + ox * sy); m.corpo.rotation.set(0, o.gira || 0, 0); m.corpo.position.y = 0;
        const fi = o.coxa + Math.PI / 2 - th, ka = o.canela - o.coxa, ab = o.abre || 0;
        m.pernaE.rotation.set(ab, 0, fi + (o.difE || 0)); m.pernaD.rotation.set(-ab, 0, fi + (o.difD || 0));
        usarJoelhos(m, Math.min(-0.001, ka + (o.joeE || 0)), Math.min(-0.001, ka + (o.joeD || 0)));
        A.x = o.x; A.z = o.z; A.yaw = A.yawAlvo = o.yaw; if (A.blob) { A.blob.visible = !o.semSombra; A.blob.position.set(o.x, 0.02 + (o.chao || 0), o.z); }   // (o yaw do ator também: a cidade copia o A.yaw para a raiz depois da pose)
      }
      function dePe(A, x, y, z, yaw, o) {
        const m = A.m, r = m.raiz; o = o || {};
        r.position.set(x, y, z); r.rotation.set(o.rx || 0, yaw, o.rz || 0); m.corpo.rotation.set(0, o.gira || 0, 0); m.corpo.position.y = 0;
        m.pernaE.rotation.set(o.abE || 0, 0, o.fE || 0); m.pernaD.rotation.set(-(o.abD || 0), 0, o.fD || 0);
        usarJoelhos(m, Math.min(-0.001, o.jE || -0.001), Math.min(-0.001, o.jD || -0.001));
        A.x = x; A.z = z; A.yaw = A.yawAlvo = yaw; if (A.blob) { A.blob.visible = !o.semSombra; A.blob.position.set(x, 0.02 + (o.chao || 0), z); }
      }
      const P = {
        deitar, dePe, braco,
        // de pé, parado no lugar (x, z, yaw), com os braços como quiser: bE/bD = [z, x, cotovelo]
        pe: (o) => (A, m) => { precisaCabeca(A); dePe(A, o.x, o.y || 0, o.z, o.yaw, o); const bE = o.bE || [0.05, 0.08, 0.001], bD = o.bD || [0.05, -0.08, 0.001]; braco(m.bracoE, bE[0], bE[1], bE[2]); braco(m.bracoD, bD[0], bD[1], bD[2]); if (o.cab) usarCabeca(m, o.cab); },
        // acenando (a mão direita para o alto, balançando)
        acena: (o) => (A, m, r, dt) => { A.tT = (A.tT || 0) + dt; precisaCabeca(A); dePe(A, o.x, o.y || 0, o.z, o.yaw, o); braco(m.bracoE, 0.05, 0.08); braco(m.bracoD, 2.6, -0.5 + Math.sin(A.tT * 8) * 0.25, 0.5); },
        // apontando para longe (o braço direito esticado para a frente e para cima)
        aponta: (o) => (A, m) => { precisaCabeca(A); dePe(A, o.x, o.y || 0, o.z, o.yaw, o); braco(m.bracoE, 0.05, 0.08); braco(m.bracoD, o.alto || 2.0, -0.12, 0.05); },
        // os dois braços abertos para os lados (o Cristo, a queda livre de pé, a comemoração)
        abertos: (o) => (A, m) => { precisaCabeca(A); dePe(A, o.x, o.y || 0, o.z, o.yaw, o); braco(m.bracoE, 0.0, o.ab || 1.5); braco(m.bracoD, 0.0, -(o.ab || 1.5)); },   // (o esquerdo abre com x positivo, o direito com negativo)
        // a selfie: o braço direito esticado para a frente e para o alto, o celular virado para o rosto
        selfie: (o) => (A, m) => { precisaCabeca(A); dePe(A, o.x, o.y || 0, o.z, o.yaw, o); braco(m.bracoD, 2.1, -0.32, 0.15); if (o.abraco) braco(m.bracoE, 0.5, 1.15, 0.5, -1.2); else braco(m.bracoE, 0.05, 0.08); },
        // a foto com a câmera: as duas mãos na frente do rosto
        foto: (o) => (A, m) => { precisaCabeca(A); dePe(A, o.x, o.y || 0, o.z, o.yaw, o); braco(m.bracoE, 1.95, 0.42, 0.95); braco(m.bracoD, 1.95, -0.42, 0.95); },
        // segurando a torre (Pisa): os dois braços para a frente e para cima, as mãos abertas empurrando
        empurra: (o) => (A, m) => { precisaCabeca(A); dePe(A, o.x, o.y || 0, o.z, o.yaw, Object.assign({ rz: -0.08, fD: 0.35, jD: -0.2 }, o)); braco(m.bracoE, 2.3, 0.18, 0.35); braco(m.bracoD, 2.3, -0.18, 0.35); },
        // o braço no ombro de quem está do lado (lado: 1 = o par está à direita)
        abraco: (o) => (A, m) => { precisaCabeca(A); dePe(A, o.x, o.y || 0, o.z, o.yaw, o); if (o.lado > 0) { braco(m.bracoD, 0.4, -1.2, 0.6, 1.2); braco(m.bracoE, 0.05, 0.08); } else { braco(m.bracoE, 0.4, 1.2, 0.6, -1.2); braco(m.bracoD, 0.05, -0.08); } },
        // pulando de alegria
        pula: (o) => (A, m, r, dt) => { A.tT = (A.tT || 0) + dt; const k = Math.sin(A.tT * 6) * 0.2; precisaCabeca(A); dePe(A, o.x, (o.y || 0) + Math.abs(Math.sin(A.tT * (o.vel || 6.5))) * 0.3, o.z, o.yaw, o); braco(m.bracoE, 2.85 + k, 0.45); braco(m.bracoD, 2.85 - k, -0.45); },   // (8.0.31: os sinais estavam trocados: o punho entrava no rosto)
        // deitado de costas (na toalha, na grama): o quadril em (x, y, z), os pés para o lado do yaw; as mãos atrás da cabeça
        deitado: (o) => (A, m) => { precisaCabeca(A); deitar(A, { x: o.x, y: o.y || 0.13, z: o.z, yaw: o.yaw, th: Math.PI / 2, coxa: 0.02, canela: o.joelho ? -0.6 : 0.02, abre: 0.06, joeE: o.joelho ? 0 : 0 }); if (o.nuca) { braco(m.bracoE, 2.9, 0.9, 1.3, 0); braco(m.bracoD, 2.9, -0.9, 1.3, 0); } else { braco(m.bracoE, 0.1, 0.12); braco(m.bracoD, 0.1, -0.12); } },
        // sentado no chão (na areia, na grama, na pedra): as pernas esticadas para a frente, as mãos apoiadas atrás
        sentadoChao: (o) => (A, m) => { precisaCabeca(A); deitar(A, { x: o.x, y: o.y || 0.14, z: o.z, yaw: o.yaw, th: o.th || -0.12, coxa: 0.04, canela: o.joelho ? -1.1 : 0.0, abre: 0.08 }); braco(m.bracoE, -0.55, 0.18, 0.001); braco(m.bracoD, -0.55, -0.18, 0.001); },
        // sentado num banco ou degrau (h = a altura do assento): as canelas para baixo
        sentado: (o) => (A, m) => { precisaCabeca(A); if (o.av == null) { o.av = 0; if (!o.semBorda && m.raiz.parent) { const q = { x: o.x, z: o.z, y: 0, h: o.h || 0.45, yaw: o.yaw }; try { BordaAssento.medir(m.raiz.parent, [q], scene); o.av = q.av || 0; } catch (e) { /* fica no lugar marcado */ } } }   /* (8.1.4) na beirada: a canela não atravessa o banco (mede uma vez) */ deitar(A, { x: o.x + Math.cos(o.yaw) * o.av, y: o.h || 0.45, z: o.z - Math.sin(o.yaw) * o.av, yaw: o.yaw, th: 0.02, coxa: 0.02, canela: -Math.PI / 2 + 0.05, abre: o.abre || 0.08 }); const bE = o.bE || [0.5, 0.15, 0.9], bD = o.bD || [0.5, -0.15, 0.9]; braco(m.bracoE, bE[0], bE[1], bE[2]); braco(m.bracoD, bD[0], bD[1], bD[2]); },
        // nadando (crawl): de bruços na água, os braços girando e as pernas batendo; vx/vz = para onde vai (m/s), dur = quanto anda
        nadar: (o) => { let tt0 = 0; return (A, m, r, dt) => { tt0 += dt; const k = Math.min(tt0, o.dur || 99), x = o.x + (o.vx || 0) * k, z = o.z + (o.vz || 0) * k, c = tt0 * 4.2; precisaCabeca(A); deitar(A, { x, y: o.y == null ? 0.02 : o.y, z, yaw: o.yaw, th: -Math.PI / 2 + 0.12, coxa: -Math.PI + 0.12, canela: -Math.PI + 0.1, difE: Math.sin(c * 2) * 0.25, difD: -Math.sin(c * 2) * 0.25, semSombra: true }); braco(m.bracoE, c % (Math.PI * 2) + Math.PI, -0.12); braco(m.bracoD, c % (Math.PI * 2), 0.12); usarCabeca(m, 0.25); }; },
        // mergulhando: de bruços, devagar, as pernas batendo (o pé de pato) e os braços junto do corpo
        mergulho: (o) => { let tt0 = 0; return (A, m, r, dt) => { tt0 += dt; const k = Math.min(tt0, o.dur || 99), f = o.f ? o.f(k) : { x: o.x + (o.vx || 0) * k, y: o.y, z: o.z + (o.vz || 0) * k }, c = tt0 * 3; precisaCabeca(A); deitar(A, { x: f.x, y: f.y, z: f.z, yaw: o.yaw, th: -Math.PI / 2 + 0.25 + (o.incl || 0), coxa: -Math.PI + 0.3, canela: -Math.PI + 0.25, difE: Math.sin(c) * 0.35, difD: -Math.sin(c) * 0.35, semSombra: true }); braco(m.bracoE, o.aponta ? 2.4 : 0.35, 0.1, 0.4); braco(m.bracoD, 0.35, -0.1, 0.4); usarCabeca(m, 0.35); }; },
        // esquiando: agachado, inclinado para a frente; f(t) = { x, y, z, yaw, curva } é o caminho na pista
        esqui: (o) => { let tt0 = 0; return (A, m, r, dt) => { tt0 += dt; const f = o.f(tt0), cv = f.curva || 0; precisaCabeca(A); dePe(A, f.x, f.y, f.z, f.yaw, { rz: -0.22, rx: cv * 0.35, fE: 0.62, fD: 0.62, jE: -1.0, jD: -1.0, abE: 0.06, abD: 0.06 }); braco(m.bracoE, 0.75, 0.3, 0.6); braco(m.bracoD, 0.75, -0.3, 0.6); if (A.esquis) { A.esquis.position.set(f.x, f.y, f.z); A.esquis.rotation.set(0, f.yaw, f.incl || 0); } A.esq = f; }; },
        // de pé com os esquis (no topo da pista, na fila do teleférico): as pernas um pouco dobradas, os bastões no chão
        esquiPe: (o) => (A, m) => { precisaCabeca(A); dePe(A, o.x, o.y || 0, o.z, o.yaw, { fE: 0.18, fD: 0.18, jE: -0.3, jD: -0.3 }); braco(m.bracoE, 0.35, 0.35, 0.45); braco(m.bracoD, 0.35, -0.35, 0.45); if (A.esquis) { A.esquis.position.set(o.x, o.y || 0, o.z); A.esquis.rotation.set(0, o.yaw, o.incl || 0); } },
        // a queda livre: de bruços no ar, braços e pernas abertos; f(t) = { x, y, z, yaw }
        queda: (o) => { let tt0 = 0; return (A, m, r, dt) => { tt0 += dt; const f = o.f(tt0), b = Math.sin(tt0 * 9) * 0.06; precisaCabeca(A); deitar(A, { x: f.x, y: f.y, z: f.z, yaw: f.yaw, th: -Math.PI / 2 + 0.15, coxa: -Math.PI + 0.55, canela: -Math.PI + 1.25, abre: 0.45, semSombra: true }); if (o.mao === 'D') braco(m.bracoD, 1.55, -1.5, 0.1); else braco(m.bracoD, 1.55 - b, -1.25, 0.9, 0.2); if (o.mao === 'E') braco(m.bracoE, 1.55, 1.5, 0.1); else braco(m.bracoE, 1.55 + b, 1.25, 0.9, -0.2); usarCabeca(m, 0.45); }; },   // (mao: a mão que segura a do par)
        // pendurado no paraquedas: de pé no ar, as mãos nos comandos (para cima), as pernas soltas; f(t) = { x, y, z, yaw }
        pendurado: (o) => { let tt0 = 0; return (A, m, r, dt) => { tt0 += dt; const f = o.f(tt0), b = Math.sin(tt0 * 2.2) * 0.08; precisaCabeca(A); dePe(A, f.x, f.y, f.z, f.yaw, { fE: 0.25 + b, fD: 0.15 - b, jE: -0.35, jD: -0.25, rx: Math.sin(tt0 * 1.3) * 0.05, semSombra: true }); braco(m.bracoE, 2.75, -0.35, 0.35); braco(m.bracoD, 2.75, 0.35, 0.35); if (A.velame) { A.velame.position.set(f.x, f.y, f.z); A.velame.rotation.y = f.yaw; } }; },
        // sentado na porta do avião, as pernas para fora
        portaAviao: (o) => (A, m) => { precisaCabeca(A); deitar(A, { x: o.x, y: o.h, z: o.z, yaw: o.yaw, th: 0.05, coxa: 0.05, canela: -1.3, abre: 0.1, semSombra: true }); braco(m.bracoE, 0.2, 0.25, 1.2); braco(m.bracoD, 0.2, -0.25, 1.2); },   // (8.0.31: os braços mais fechados: a mão não sai pela parede do avião)
        // correndo no lugar (a esteira da praia, o treino): o ciclo da passada, sem sair do lugar (quem anda é o caminho f)
        corre: (o) => { let tt0 = 0; return (A, m, r, dt) => { tt0 += dt; const f = o.f ? o.f(tt0) : { x: o.x, z: o.z, yaw: o.yaw }, c = tt0 * (o.cad || 11), s1 = Math.sin(c); precisaCabeca(A); dePe(A, f.x, Math.abs(Math.cos(c)) * 0.06, f.z, f.yaw, { rz: -0.12, fE: s1 * 0.75, fD: -s1 * 0.75, jE: -0.25 - Math.max(0, -s1) * 1.2, jD: -0.25 - Math.max(0, s1) * 1.2 }); braco(m.bracoE, -s1 * 0.8, 0.12, 1.4); braco(m.bracoD, s1 * 0.8, -0.12, 1.4); }; },
        // flexão de braço (o treino): de bruços, subindo e descendo
        flexao: (o) => { let tt0 = 0; return (A, m, r, dt) => { tt0 += dt; const k = (Math.sin(tt0 * 3.2) + 1) / 2; precisaCabeca(A); deitar(A, { x: o.x, y: 0.28 + k * 0.22, z: o.z, yaw: o.yaw, th: -Math.PI / 2 + 0.12 + k * 0.1, coxa: -Math.PI + 0.12 + k * 0.1, canela: -Math.PI + 0.12 + k * 0.1 }); braco(m.bracoE, 1.6 - k * 0.1, -0.35, 1.2 - k * 1.15); braco(m.bracoD, 1.6 - k * 0.1, 0.35, 1.2 - k * 1.15); }; },
        // chutando a bola (o treino): o ciclo do chute, a perna direita vai e volta
        chuta: (o) => { let tt0 = 0; return (A, m, r, dt) => { tt0 += dt; const c = (tt0 % (o.per || 1.6)) / (o.per || 1.6), k = c < 0.4 ? -c / 0.4 : c < 0.55 ? -1 + (c - 0.4) / 0.15 * 2.2 : 1.2 - (c - 0.55) / 0.45 * 1.2; precisaCabeca(A); dePe(A, o.x, o.y || 0, o.z, o.yaw, { fD: k * 1.0, jD: k < 0 ? k * 1.3 : -0.1, rz: -0.08 + Math.max(0, k) * 0.12 }); braco(m.bracoE, 0.2, -0.7 - Math.max(0, k) * 0.3); braco(m.bracoD, -0.3 * k, 0.45); if (o.bola) o.bola(c); }; },
      };
      return P;
    }
    // ---------------------------------------------------------------- A ROUPA: o boneco do jogador e o do par com a roupa do cenário
    function vestirAtor(A, ap, roupa, fe, semCamisa) {
      const f = M.lazer && M.lazer._fns; if (!f || !f.vestir || !roupa) return A;
      try { f.vestir(A, Object.assign({}, ap, { nome: ' ', numero: '', nomeCamisa: '' }), { camisa: roupa.camisa, listra: roupa.listra || roupa.camisa, gola: roupa.gola || roupa.camisa, calcao: roupa.calcao, meia: roupa.meia || roupa.calcao, sola: roupa.sola || '#1c1c1f' }, '', '', !!semCamisa, fe); } catch (e) { console.warn('[Férias] roupa:', e); }
      return A;
    }
    function criarEu(roupa) {
      let apJ = {}; try { apJ = api.aparenciaNaPartida() || {}; } catch (e) { apJ = {}; }
      if (!apJ.pele || !apJ.cabelo) apJ = Object.assign(api.apFixa(77, fem() ? 'F' : 'M'), apJ);
      const r = roupa ? roupa.eu : null;
      const eu = api.criarNPCFixo(apJ, fem(), 1, r ? [r.camisa, r.calcao, r.listra || r.camisa, r.sola || '#1c1c1f'] : ['#2a64b8', '#2a2a3a', '#f2f2ee', '#3a3a40']); eu.tipo = 'cena';
      if (r) vestirAtor(eu, apJ, r, fem(), r.semCamisa);
      eu.nomePar = ''; return eu;
    }
    function criarParAtor(par, roupa) {
      const fe = !NPC_HOMEM[par.id];
      const A = C.criarPar(par); A.tipo = 'cena';
      const r = roupa ? (fe ? roupa.parF || roupa.par : roupa.par) : null;
      if (r && C.apPar) { const ap = Object.assign({}, C.apPar(par.id)); vestirAtor(A, ap, r, fe, r.semCamisa); }
      A.nomePar = par.nome; A.fe = fe; return A;
    }
    // ---------------------------------------------------------------- RODAR UM CENÁRIO (k: praia, esqui, paraq, mergulho, treino ou ponto)
    async function rodarCena(k, par, ponto) {
      const dado = k && typeof k === 'object' ? k : null;   // (8.0.33) um cenário pronto (a sala da convocação: selecaoMetro.js) roda no mesmo motor
      const mod = dado ? { cena: () => dado } : await Fases.carregar(k === 'ponto' ? 'feriasPontos' : 'feriasCenas').catch((e) => { console.warn('[Férias] cenário não veio:', e); return null; });
      if (!mod || !mod.cena) return false;
      for (let i = 0; i < 60 && !(M.lazer && M.lazer._fns && M.lazer._fns.vestir); i++) await new Promise((r) => setTimeout(r, 50));   // a roupa vem do lazerMetro.js (sem ele, o boneco sai com a camisa e o nome do jogo)
      const def = mod.cena(k === 'ponto' ? ponto : k); if (!def) return false;
      const s = S(), J = s.jog;
      await api.preto(true, 400);
      if (s.dentro) await C.fechar(); else { try { C.desmontarHud(); } catch (e) { /* nada */ } }
      const grupo = new THREE.Group();
      const R = { nome: 'ferias_' + (ponto || (dado ? dado.nome || 'cena' : k)), grupo, col: [], pisos: [], entrada: { x: 0, z: 600, yaw: SUL }, cam: { dist: 6, pitch: 0.4, yaw: 0 }, fundo: def.fundo || '#a8d0f0', lim: { x0: -200, x1: 200, z0: -200, z1: 200 }, semRelogio: true, semSaida: true, alvos: () => {}, luz: def.luz };
      api.entrarLugarExtra(R);
      const sc = grupo.parent, fog0 = sc && sc.fog ? { c: sc.fog.color.getHex(), n: sc.fog.near, f: sc.fog.far } : null;
      if (sc && sc.fog && def.nevoa) { sc.fog.color.set(def.nevoa.cor); sc.fog.near = def.nevoa.near; sc.fog.far = def.nevoa.far; }
      const antes = { modo: s.modo, vis: J.m.raiz.visible, alt: s.alturaExtra };
      if (def.altura) s.alturaExtra = def.altura;   // (o chão que não é plano: a ponte, a muralha, os terraços)
      J.m.raiz.visible = false; if (J.blob) J.blob.visible = false; J.rota = null; J.sentado = false; J.poseFn = null; s.modo = 'cena';
      try { api.esconderHud(true); } catch (e) { /* nada */ }
      const eu = criarEu(def.roupa), P = par ? criarParAtor(par, def.roupa) : null;   // (depois de entrar: o boneco nasce no grupo do lugar e na lista de pessoas dele)
      const Em = novoMotor(grupo, eu, P);
      try { def.montar(Em); } catch (e) { console.warn('[Férias] montar o cenário:', e); }
      // o laço das animações do cenário (as ondas, a água, o velame): um requestAnimationFrame só enquanto a cena roda
      let vivo = true, t0 = agora(), tt = 0;
      const passo = () => { if (!vivo) return; const dt = Math.min(0.05, agora() - t0); t0 = agora(); tt += dt; for (const f of Em.anims) { try { f(dt, tt); } catch (e) { if (!Em.erroAnim) { Em.erroAnim = true; console.warn('[Férias] animação:', e); } } } requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
      let ok = false;
      const roda = async () => {
        for (let i = 0; i < def.planos.length; i++) {
          const pl = def.planos[i];
          if (i > 0) await api.preto(true, 260);
          for (const A of [eu, P]) if (A) { A.poseFn = null; A.tT = 0; A.andando = false; A.correndo = false; A.rota = null; A.y = 0; if (A.m) A.m.raiz.rotation.set(0, A.yaw || 0, 0); }
          try { pl.ini(Em); } catch (e) { console.warn('[Férias] plano', i, e); }
          Em.leg(typeof pl.leg === 'function' ? pl.leg(Em) : pl.leg ? Em.t(pl.leg, Em.nomePar()) : '');
          await api.esperar(60);
          await api.preto(false, i === 0 ? 450 : 260);
          if (pl.rodar) await pl.rodar(Em); else await api.esperar((pl.dur || 8) * 1000);
        }
        ok = true;
      };
      try { if (typeof Cena !== 'undefined' && Cena.rodar) await Cena.rodar(roda); else await roda(); }
      catch (e) { console.warn('[Férias] cena:', e); }
      try { await api.preto(true, 450); } catch (e) { /* nada */ }
      vivo = false; Em.vivo = false; Em.leg('');
      if (sc && sc.fog && fog0) { sc.fog.color.setHex(fog0.c); sc.fog.near = fog0.n; sc.fog.far = fog0.f; }
      for (const A of [eu, P, ...Em.extras]) if (A) { try { A.poseFn = null; api.descartarPessoa(A); } catch (e) { /* já saiu */ } }
      s.camCena = null;
      for (const im of Em.insts) { try { im.dispose(); } catch (e) { /* já saiu */ } }
      await api.sairDoLugar(true);
      try { api.esconderHud(false); } catch (e) { /* nada */ }
      s.modo = antes.modo; s.alturaExtra = antes.alt; J.m.raiz.visible = antes.vis; if (J.blob) J.blob.visible = true;
      E = null;
      return ok;
    }
    // o painel do desenvolvedor: as férias agora (30 dias), ou uma cena direto (k e com o par)
    async function dev(k, comPar, ponto) {
      if (k) { const par = comPar && typeof comPar === 'object' ? comPar : comPar && C.parCasa ? C.parCasa() : null; const pt = ponto || (k === 'ponto' ? pk(PONTOS)[0] : null); const ok = await rodarCena(k, par, pt); M.ocupado = false; try { await C.abrirMapa(); } catch (e) { /* nada */ } M.ocupado = true; return ok; }
      const d = dd(); return oferecer({ tipo: 'dev', id: 'dev-' + (d.dia | 0), ini: d.dia | 0, fim: (d.dia | 0) + 30, pronto: true, livre: true });
    }
    return { pendente, oferecer, dev, rodarCena, PONTOS, PRECO, _E: () => E };
  }

  window.FutebolJS.registrarFase({ id: 'feriasMetro', nome: 'As férias da cidade grande', nucleoMinimo: '8.0.29', iniciar: async () => {}, criar, _tx: TX, PONTOS, PRECO });
})();
