/* =====================================================================
   FUTEBOL JS · clubeMetro.js · (8.0.48, pedido do Herick) O MENU DO CLUBE NO MAPA DA CIDADE GRANDE
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'clubeMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.clube): na barra do mapa, o 1º toque no escudo do clube abre a caixa (o lugar, o clube e a liga) e
     o 2º toque chama abrir(), que mostra este painel.
   - O PEDIDO: "No segundo clique vai abrir algumas opções: tabela do time, agenda do time, classificação do time, dividir por
     campeonatos, quem é o artilheiro, o líder de assistências e a melhor nota de cada competição, uma agenda do clube com os próximos
     jogos. A HUD tem que ser minimalista: a menor quantidade de texto possível, ícones quando possível. Macro opções: ver a agenda,
     ver o desempenho do time (a classificação e, dentro dela, os líderes) e negociar com o time (pedir para sair, pedir para ser
     emprestado)." O pedido de saída saiu do cartão do CT e mora aqui.
   - (8.8.1, pedido do Herick) O PATROCÍNIO aparece na tela inicial, embaixo dos quatro botões (C.patro e C.cartaoPatro, do metropole.js); saiu da barra do mapa.
   - (8.1.4, pedido do Herick) TIME: gerenciar a posição na formação (posicaoTime.js; o técnico responde no dia seguinte).
   - AS TELAS: INÍCIO (quatro botões grandes com ícone: AGENDA, DESEMPENHO, TIME, NEGOCIAR) · AGENDA (até 6 jogos: data, hora, casa ou
     fora em ícone, o escudo e a sigla do adversário, a competição) · DESEMPENHO (uma aba por competição que o clube disputa; à
     esquerda a classificação, o grupo ou os confrontos da fase; à direita os três primeiros em gols, assistências e nota) · NEGOCIAR
     (pedir para sair e pedir empréstimo; quando não dá, uma linha diz por quê).
   - OS DADOS vêm do serieb.js (metroApi.clubeDados: só leitura) e as conversas também (saida.pedir e saida.pedirEmp). Nada é salvo aqui.
   - C (o que vem do metropole.js): { api, M, T, t, dd, SB, raiz, cenaSaida, hh }.
   DESEMPENHO: o painel é HTML; os ícones (11 × 11, brancos, em pixel art) e os escudos viram imagem uma vez só (cache). Com o painel
     aberto M.ocupado fica ligado: o relógio do mapa para e nenhum evento entra por cima.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const TX = {
    semVoce: X('sem você', 'without you', 'sin ti', 'senza di te', 'sans toi'),   // (9.7.0) copa que ele já jogou por outro clube
    agenda: X('AGENDA', 'FIXTURES', 'AGENDA', 'CALENDARIO', 'CALENDRIER'), desemp: X('DESEMPENHO', 'STANDINGS', 'RENDIMIENTO', 'RENDIMENTO', 'CLASSEMENT'), negociar: X('NEGOCIAR', 'NEGOTIATE', 'NEGOCIAR', 'TRATTARE', 'NÉGOCIER'),
    time: X('TIME', 'TEAM', 'EQUIPO', 'SQUADRA', 'ÉQUIPE'), voltar: X('Voltar', 'Back', 'Volver', 'Indietro', 'Retour'), fechar: X('Fechar', 'Close', 'Cerrar', 'Chiudi', 'Fermer'),
    semJogos: X('Sem jogos marcados.', 'No games scheduled.', 'Sin partidos programados.', 'Nessuna partita in programma.', 'Aucun match prévu.'),
    casa: X('Em casa', 'Home', 'En casa', 'In casa', 'À domicile'), fora: X('Fora', 'Away', 'De visitante', 'In trasferta', 'À l’extérieur'), hoje: X('HOJE', 'TODAY', 'HOY', 'OGGI', 'AUJ.'),
    cPts: X('P', 'Pts', 'Pts', 'Pt', 'Pts'), cJ: X('J', 'P', 'PJ', 'G', 'J'), cSG: X('SG', 'GD', 'DG', 'DR', 'DB'),
    gols: X('Gols', 'Goals', 'Goles', 'Gol', 'Buts'), ass: X('Assistências', 'Assists', 'Asistencias', 'Assist', 'Passes décisives'), gk: X('Jogos sem sofrer gol', 'Clean sheets', 'Partidos sin recibir gol', 'Partite senza subire gol', 'Matchs sans encaisser'), nota: X('Nota', 'Rating', 'Nota', 'Voto', 'Note'),
    rod: X('Rodada {0} de {1}', 'Round {0} of {1}', 'Jornada {0} de {1}', 'Giornata {0} di {1}', 'Journée {0} sur {1}'), grupo: X('Grupo {0}', 'Group {0}', 'Grupo {0}', 'Girone {0}', 'Groupe {0}'),
    elim: X('Fora da disputa', 'Knocked out', 'Fuera de la competencia', 'Fuori dal torneo', 'Hors course'), camp: X('Campeão: {0}', 'Champions: {0}', 'Campeón: {0}', 'Campione: {0}', 'Champion : {0}'),
    semDados: X('Ainda sem jogos.', 'No games yet.', 'Aún sin partidos.', 'Ancora nessuna partita.', 'Pas encore de match.'),
    sair: X('Pedir para sair', 'Ask to leave', 'Pedir salir', 'Chiedere la cessione', 'Demander à partir'), sairS: X('Vale para a próxima janela', 'For the next window', 'Vale para el próximo mercado', 'Vale per la prossima finestra', 'Pour le prochain mercato'),
    emp: X('Pedir empréstimo', 'Ask for a loan', 'Pedir una cesión', 'Chiedere il prestito', 'Demander un prêt'), empS: X('Outro clube até a próxima janela', 'Another club until the next window', 'Otro club hasta el próximo mercado', 'Un altro club fino alla prossima finestra', 'Un autre club jusqu’au prochain mercato'),
    m_ja: X('Saída pedida. Janela: {0}.', 'Exit requested. Window: {0}.', 'Salida pedida. Mercado: {0}.', 'Cessione richiesta. Finestra: {0}.', 'Départ demandé. Mercato : {0}.'),
    m_emprestado: X('Contrato de empréstimo em vigor até {0}.', 'Loan contract in force until {0}.', 'Contrato de cesión vigente hasta {0}.', 'Contratto di prestito in vigore fino al {0}.', 'Contrat de prêt en vigueur jusqu’au {0}.'),
    m_cedo: X('O técnico já respondeu há pouco. Espere alguns dias.', 'The coach answered recently. Wait a few days.', 'El técnico ya respondió hace poco. Espera unos días.', 'Il mister ha risposto da poco. Aspetta qualche giorno.', 'Le coach a répondu il y a peu. Attends quelques jours.'),
    m_novo: X('O contrato acabou de ser assinado. Espere 20 dias.', 'The contract has just been signed. Wait 20 days.', 'El contrato acaba de firmarse. Espera 20 días.', 'Il contratto è appena stato firmato. Aspetta 20 giorni.', 'Le contrat vient d’être signé. Attends 20 jours.'),
    m_janela: X('A janela está aberta: as propostas chegam pelo celular.', 'The window is open: offers arrive on your phone.', 'El mercado está abierto: las ofertas llegan por el celular.', 'La finestra è aperta: le offerte arrivano sul telefono.', 'Le mercato est ouvert : les offres arrivent sur le téléphone.'),
    m_les: X('Lesão em tratamento: a conversa fica para depois.', 'Injury under treatment: the talk waits.', 'Lesión en tratamiento: la charla queda para después.', 'Infortunio in cura: se ne parla dopo.', 'Blessure en soins : la discussion attendra.'),
    m_sem: X('Sem contrato com um clube.', 'No club contract.', 'Sin contrato con un club.', 'Nessun contratto con un club.', 'Aucun contrat avec un club.'),
    virg: X(',', '.', ',', ',', ','),
    pat: X('Patrocínio', 'Sponsor', 'Patrocinio', 'Sponsor', 'Sponsor'), patPaga: X('+{0} por gol · +{1} por assistência', '+{0} per goal · +{1} per assist', '+{0} por gol · +{1} por asistencia', '+{0} per gol · +{1} per assist', '+{0} par but · +{1} par passe décisive'), patAte: X('Contrato até {0}', 'Contract until {0}', 'Contrato hasta {0}', 'Contratto fino al {0}', 'Contrat jusqu’au {0}'),
    eu: X('{0} jogos · {1} gols · {2} assistências · nota {3}', '{0} games · {1} goals · {2} assists · rating {3}', '{0} partidos · {1} goles · {2} asistencias · nota {3}', '{0} partite · {1} gol · {2} assist · voto {3}', '{0} matchs · {1} buts · {2} passes · note {3}'),
  };
  // os ícones (11 × 11, só branco, como os dos pontos do mapa)
  const IC = {
    agenda: ['.#.....#...', '###########', '#.........#', '###########', '#.#.#.#.#.#', '#.........#', '#.#.#.#.#.#', '#.........#', '#.#.#.#...#', '#.........#', '###########'],
    desemp: ['...........', '....###....', '....#.#....', '....#.#....', '.####.#....', '.#..#.#....', '.#..#.####.', '.#..#.#..#.', '.#..#.#..#.', '.#..#.#..#.', '###########'],
    time: ['###########', '#....#....#', '#.#..#..#.#', '#....#....#', '###..#..###', '#.#.###.#.#', '###..#..###', '#....#....#', '#.#..#..#.#', '#....#....#', '###########'],
    negociar: ['.#######...', '.#.....##..', '.#.###..#..', '.#......#..', '.#.####.#..', '.#......#..', '.#.###..#..', '.#......#..', '.#..#.#.#..', '.#...#..#..', '.########..'],
    casa: ['.....#.....', '....###....', '...#####...', '..#######..', '.#########.', '.##.....##.', '.##.###.##.', '.##.#.#.##.', '.##.#.#.##.', '.##.#.#.##.', '...........'],
    fora: ['...........', '.#########.', '.#.#.#.#.#.', '.#.#.#.#.#.', '.#########.', '.#########.', '.#########.', '.##.###.##.', '..#.....#..', '...........', '...........'],
    gols: ['...#####...', '..#..#..#..', '.#..###..#.', '#..#####..#', '#...###...#', '##...#...##', '#.#.....#.#', '#..#...#..#', '.#..###..#.', '..#.....#..', '...#####...'],
    ass: ['...........', '..##.......', '..##.......', '..###......', '..####.....', '..######...', '..#########', '.##########', '.##########', '.#.#.#.#.#.', '...........'],
    gk: ['..#.#.#....', '..#.#.#.#..', '..#.#.#.#..', '..#.#.#.#..', '..#######..', '#.#######..', '##.######..', '.########..', '..######...', '...........', '..######...'],
    nota: ['.....#.....', '....###....', '....###....', '###########', '.#########.', '..#######..', '..#######..', '.####.####.', '.###...###.', '##.......##', '...........'],
  };
  const _ic = {};
  function icone(k) { if (_ic[k]) return _ic[k]; const c = document.createElement('canvas'); c.width = c.height = 11; const g = c.getContext('2d'); g.fillStyle = '#f4f4ec'; (IC[k] || IC.agenda).forEach((l, y) => { for (let x = 0; x < 11; x++) if (l[x] === '#') g.fillRect(x, y, 1, 1); }); return (_ic[k] = c.toDataURL()); }

  function criar(C) {
    const { api, M, T, t, SB } = C;
    const _esc = {};
    const escudo = (k) => { if (_esc[k] !== undefined) return _esc[k]; let u = ''; try { const cv = SB().escudo ? SB().escudo(k) : null; u = cv ? cv.toDataURL() : ''; } catch (e) { u = ''; } return (_esc[k] = u); };
    let cssOk = false;
    function css() {
      if (cssOk) return; cssOk = true; const st = document.createElement('style');
      st.textContent = '#mtClube{position:fixed;inset:0;z-index:22;display:flex;align-items:center;justify-content:center;background:rgba(8,10,16,.62);padding:calc(8px + env(safe-area-inset-top,0px)) max(10px,env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(10px,env(safe-area-inset-left,0px));box-sizing:border-box;font:500 12px/1.3 var(--font-ui,system-ui,sans-serif);color:#f2f2ea}'
        + '#mtClube .cx{width:min(720px,100%);height:min(330px,100%);background:rgba(16,26,40,.97);border:2px solid #3c5a7c;display:flex;flex-direction:column;box-sizing:border-box;min-height:0}'
        + '#mtClube .tp{display:flex;align-items:center;gap:8px;padding:5px 6px 5px 10px;border-bottom:2px solid #24384e;flex:none}#mtClube .tp img.es{width:26px;height:26px;image-rendering:pixelated;flex:none}#mtClube .tp b{flex:1 1 0;min-width:0;font:700 12px/1.2 var(--font-display,monospace);letter-spacing:.04em;overflow-wrap:anywhere}'
        + '#mtClube button{font:700 11px/1.2 var(--font-display,monospace);letter-spacing:.04em;color:#f2f2ea;background:#1c2c40;border:2px solid #3c5a7c;min-height:44px;padding:4px 12px;cursor:pointer}#mtClube button:disabled{opacity:.45;cursor:default}#mtClube button.pri{background:#f2c230;border-color:#fff2b0;color:#14202e}'
        + '#mtClube .cp{flex:1 1 0;min-height:0;display:flex;padding:8px;gap:8px;box-sizing:border-box}'
        + '#mtClube .macro{flex:1 1 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-width:0}#mtClube .macro i,#mtClube i.ic{display:block;background:center/contain no-repeat;image-rendering:pixelated}#mtClube .macro i{width:55px;height:55px}'
        + '#mtClube .patc{flex:none;display:flex;align-items:center;gap:12px;margin:0 8px 8px;padding:6px 12px;text-align:left}#mtClube .patc[hidden]{display:none}#mtClube .patc canvas{flex:none;width:44px;height:44px;image-rendering:pixelated}#mtClube .patc div{flex:1 1 0;min-width:0}#mtClube .patc small{display:block;font:500 11px/1.25 var(--font-ui,system-ui,sans-serif);letter-spacing:0;color:#aab6c4}#mtClube .patc span{display:block;font:600 12px/1.3 var(--font-ui,system-ui,sans-serif);letter-spacing:0;overflow-wrap:anywhere}#mtClube .patc b{display:block;font-size:13px;overflow-wrap:anywhere}#mtClube .patc em{flex:0 1 auto;font:600 12px/1.3 var(--font-ui,system-ui,sans-serif);letter-spacing:0;color:#f2c230;text-align:right}'   // (8.8.1) o patrocínio na tela inicial
        + '#mtClube .lista{flex:1 1 0;min-width:0;overflow-y:auto;display:flex;flex-direction:column;gap:4px}#mtClube .jg{display:flex;align-items:center;gap:8px;background:#16263a;border:1px solid #24384e;padding:4px 8px;min-height:38px;box-sizing:border-box}#mtClube .jg.hj{border-color:#f2c230}'
        + '#mtClube .jg .dt{flex:none;width:92px;font-weight:700}#mtClube .jg .dt em{display:block;font-style:normal;font-weight:500;color:#aab6c4}#mtClube .jg i.ic{width:22px;height:22px;flex:none}#mtClube .jg img{width:22px;height:22px;image-rendering:pixelated;flex:none}#mtClube .jg .ad{flex:1 1 0;min-width:0;font-weight:700;overflow-wrap:anywhere}#mtClube .jg .cm{flex:0 1 40%;min-width:0;text-align:right;color:#aab6c4;font-size:11px;overflow-wrap:anywhere}'
        + '#mtClube .abas{display:flex;gap:4px;padding:6px 8px 0;flex:none;overflow-x:auto;scrollbar-width:none}#mtClube .abas::-webkit-scrollbar{display:none}#mtClube .abas button{flex:none;min-height:36px;padding:3px 10px;white-space:nowrap}#mtClube .abas button.on{background:#f2c230;border-color:#fff2b0;color:#14202e}'
        + '#mtClube .esq{flex:1.25 1 0;min-width:0;display:flex;flex-direction:column;min-height:0}#mtClube .dir{flex:1 1 0;min-width:0;overflow-y:auto;display:flex;flex-direction:column;gap:6px}#mtClube .sub{color:#aab6c4;font-size:11px;margin:0 0 4px;flex:none}'
        + '#mtClube .tb{flex:1 1 0;min-height:0;overflow-y:auto}#mtClube table{width:100%;border-collapse:collapse}#mtClube th{color:#aab6c4;font-weight:500;font-size:10px;text-align:right;padding:1px 6px;position:sticky;top:0;background:#101a28}#mtClube td{padding:2px 6px;text-align:right;border-bottom:1px solid #1c2c40;white-space:nowrap}#mtClube td.tm,#mtClube th.tm{text-align:left}#mtClube td.tm img{width:14px;height:14px;image-rendering:pixelated;vertical-align:-3px;margin-right:5px}#mtClube tr.nos td{color:#f2c230;font-weight:700}'
        + '#mtClube .cf{display:flex;align-items:center;justify-content:center;gap:6px;padding:3px 6px;border-bottom:1px solid #1c2c40}#mtClube .cf.nos{color:#f2c230;font-weight:700}#mtClube .cf span{flex:1 1 0}#mtClube .cf span:first-child{text-align:right}#mtClube .cf b{flex:none;min-width:54px;text-align:center}'
        + '#mtClube .ld{background:#16263a;border:1px solid #24384e;padding:4px 8px;display:flex;gap:8px;align-items:flex-start}#mtClube .ld i.ic{width:22px;height:22px;flex:none;margin-top:1px}#mtClube .ld div{flex:1 1 0;min-width:0}#mtClube .ld p{margin:0;display:flex;gap:6px}#mtClube .ld p span{flex:1 1 0;min-width:0;overflow-wrap:anywhere}#mtClube .ld p.eu{color:#f2c230;font-weight:700}#mtClube .ld p b{flex:none}#mtClube .ld p.vz{color:#7c8a9a}'
        + '#mtClube .neg{flex:1 1 0;display:flex;flex-direction:column;gap:8px;justify-content:center;min-width:0}#mtClube .neg .op{display:flex;gap:8px;align-items:stretch}#mtClube .neg .op button{flex:1 1 0;min-width:0;text-align:left}#mtClube .neg .op button small{display:block;font:500 11px/1.25 var(--font-ui,system-ui,sans-serif);letter-spacing:0;color:#aab6c4;margin-top:2px}#mtClube .neg p{margin:0;color:#f2c230;font-size:11.5px}#mtClube .neg p.eu{color:#aab6c4}';
      document.head.appendChild(st);
    }
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
    const ic = (k, rot) => { const i = el('i', 'ic'); i.style.backgroundImage = 'url(' + icone(k) + ')'; if (rot) i.setAttribute('aria-label', rot); return i; };
    const img = (k, cls) => { const u = escudo(k); if (!u) return null; const m = el('img', cls || ''); m.src = u; m.alt = ''; return m; };
    const bt = (txt, fn, cls) => { const b = el('button', cls || '', txt); b.type = 'button'; b.onclick = () => { try { api.som(); } catch (e) { /* sem som */ } fn(); }; return b; };

    // abre o painel; devolve (quando fecha) 'sair' ou 'emp' se o jogador escolheu negociar, ou null
    function painel() {
      css(); let D = null; try { D = SB().clubeDados ? SB().clubeDados() : null; } catch (e) { console.warn('[Clube] dados:', e); D = null; }
      if (!D) return Promise.resolve(null);
      return new Promise((fim) => {
        const raiz = el('div'); raiz.id = 'mtClube'; const cx = el('div', 'cx'), tp = el('div', 'tp'), abas = el('div', 'abas'), cp = el('div', 'cp'); raiz.appendChild(cx);
        const tit = el('b', null, D.nome), btV = bt(T(TX.voltar), () => inicio()), btF = bt(T(TX.fechar), () => fechar(null));
        { const e = img(D.k, 'es'); if (e) tp.appendChild(e); } tp.append(tit, btV, btF); cx.append(tp, abas, cp); const pb = el('button', 'patc'); pb.type = 'button'; pb.hidden = true; cx.appendChild(pb);
        const fechar = (r) => { raiz.remove(); fim(r); };
        const limpa = (titulo, comVoltar) => { pb.hidden = true; cp.innerHTML = ''; abas.innerHTML = ''; abas.style.display = 'none'; tit.textContent = titulo; btV.style.display = comVoltar ? '' : 'none'; };
        function inicio() {
          limpa(D.nome, false);
          for (const [k, fn] of [['agenda', agenda], ['desemp', desempenho], ['time', time], ['negociar', negociar]]) { const b = bt('', fn, 'macro'); b.append(ic(k), el('span', null, T(TX[k]))); cp.appendChild(b); }
          // (8.8.1, pedido do Herick) o PATROCÍNIO mora aqui (antes era uma caixa solta na barra do mapa): o logo, quanto paga e até quando; tocar abre o cartão do contrato (metropole.js: cartaoPatro)
          const p = C.patro ? C.patro() : null; if (p) { pb.textContent = ''; const d = el('div'); d.append(el('small', null, T(TX.pat)), el('b', null, p.nome), el('span', null, t(TX.patPaga, p.gol, p.ass))); if (p.arte) pb.appendChild(p.arte); pb.append(d, el('em', null, t(TX.patAte, p.ate))); pb.onclick = () => { try { api.som(); } catch (e) { /* sem som */ } fechar('pat'); }; pb.hidden = false; }
        }
        function agenda() {
          limpa(T(TX.agenda), true); const L = el('div', 'lista'); cp.appendChild(L);
          if (!D.agenda.length) { L.appendChild(el('p', 'sub', T(TX.semJogos))); return; }
          for (const j of D.agenda) {
            const r = el('div', 'jg' + (j.hoje ? ' hj' : '')), dt = el('div', 'dt', j.hoje ? T(TX.hoje) : j.data); dt.appendChild(el('em', null, C.hh(j.h)));
            r.append(dt, ic(j.casa ? 'casa' : 'fora', T(j.casa ? TX.casa : TX.fora))); const e = img(j.k); if (e) r.appendChild(e);
            r.append(el('div', 'ad', j.adv), el('div', 'cm', j.comp + ' · ' + j.fase + (j.sem ? ' · ' + T(TX.semVoce) : ''))); L.appendChild(r);
          }
        }
        function lideres(lid) {
          const dir = el('div', 'dir');
          for (const [k, rot] of (souGoleiro() ? [['gk', TX.gk], ['nota', TX.nota], ['gols', TX.gols], ['ass', TX.ass]] : [['gols', TX.gols], ['ass', TX.ass], ['nota', TX.nota], ['gk', TX.gk]])) {   // (8.14.0) gk: os goleiros, com os jogos sem sofrer gol
            const bx = el('div', 'ld'), d = el('div'); bx.append(ic(k, T(rot)), d); const L = (lid && lid[k]) || [];
            if (!L.length) d.appendChild(el('p', 'vz', T(rot) + ': -'));
            for (const x of L) { const p = el('p', x.eu ? 'eu' : ''); p.append(el('span', null, x.nome + ' (' + x.sig + ')'), el('b', null, String(k === 'nota' ? x.v.toFixed(1) : x.v).replace('.', I18N_VIRG()))); d.appendChild(p); }
            dir.appendChild(bx);
          }
          return dir;
        }
        const I18N_VIRG = () => T(TX.virg);
        function tabela(rows) {
          const w = el('div', 'tb'), tb = el('table'), h = el('tr'); for (const [c, cls] of [['', ''], ['', 'tm'], [T(TX.cPts), ''], [T(TX.cJ), ''], [T(TX.cSG), '']]) h.appendChild(el('th', cls, c)); tb.appendChild(h);
          let nosTr = null;
          for (const x of rows) { const tr = el('tr', x.nos ? 'nos' : ''), tm = el('td', 'tm'); const e = img(x.k); if (e) tm.appendChild(e); tm.appendChild(document.createTextNode(x.sig)); tr.append(el('td', null, String(x.pos)), tm, el('td', null, String(x.p)), el('td', null, String(x.j)), el('td', null, (x.sg > 0 ? '+' : '') + x.sg)); tb.appendChild(tr); if (x.nos) nosTr = tr; }
          w.appendChild(tb); if (nosTr) setTimeout(() => { try { w.scrollTop = Math.max(0, nosTr.offsetTop - w.clientHeight / 2); } catch (e) { /* nada */ } }, 0);   // a linha do clube já aparece no meio
          return w;
        }
        function desempenho(qual) {
          limpa(T(TX.desemp), true); abas.style.display = ''; const cs = D.comps, atual = cs.find((c) => c.id === qual) || cs[0];
          for (const c of cs) abas.appendChild(bt(c.nome, () => desempenho(c.id), c === atual ? 'on' : ''));
          const esq = el('div', 'esq'); cp.appendChild(esq);
          if (atual.tipo === 'liga') { esq.appendChild(el('p', 'sub', t(TX.rod, atual.rod, atual.de))); esq.appendChild(tabela(atual.tabela)); }
          else {
            const st = atual.campeao ? t(TX.camp, atual.campeao) : atual.fora ? T(TX.elim) : atual.grupo ? t(TX.grupo, atual.grupo) : '';
            esq.appendChild(el('p', 'sub', atual.fase + (st ? ' · ' + st : '')));
            if (atual.tabela) esq.appendChild(tabela(atual.tabela));
            else { const w = el('div', 'tb'); for (const g of atual.jogos || []) { const r = el('div', 'cf' + (g.nos ? ' nos' : '')); r.append(el('span', null, g.c), el('b', null, g.gc < 0 ? 'x' : g.gc + ' x ' + g.gf + (g.pen ? ' (' + g.pen[0] + '-' + g.pen[1] + ')' : '')), el('span', null, g.f)); w.appendChild(r); } if (!(atual.jogos || []).length) w.appendChild(el('p', 'sub', T(TX.semDados))); esq.appendChild(w); }
          }
          cp.appendChild(lideres(atual.lid));
        }
        // (8.1.4, pedido do Herick) O TIME: a formação com quem joga em cada vaga e o pedido de mudar de lugar dentro do setor (posicaoTime.js)
        function time() {
          limpa(T(TX.time), true); const PA = SB().posicao; if (!PA) return;
          PA.preparar().then((PT) => { if (!cp.isConnected || tit.textContent !== T(TX.time)) return; const E = PA.estado(); if (!E) { cp.appendChild(el('p', 'sub', T(TX.m_sem))); return; } tit.textContent = T(PT.TITULO); PT.desenhar(cp, E, D.cores || ['#c8202e', '#f4f4f0'], (i) => PA.pedir(i)); }, () => cp.appendChild(el('p', 'sub', T(TX.semDados))));
        }
        function negociar() {
          limpa(T(TX.negociar), true); const bx = el('div', 'neg'); cp.appendChild(bx);
          let pd = { ok: false, m: 'sem' }; try { pd = SB().saida.pode(); } catch (e) { /* sem a carreira */ }
          const les = !!(M.les && M.les.ativa()), ok = pd.ok && !les;
          const motivo = les ? T(TX.m_les) : pd.m === 'ja' ? t(TX.m_ja, (D.saida && D.saida.janela) || '') : pd.m === 'emprestado' ? t(TX.m_emprestado, D.contrato) : pd.m === 'cedo' ? T(TX.m_cedo) : pd.m === 'novo' ? T(TX.m_novo) : pd.m === 'janela' ? T(TX.m_janela) : pd.m === 'sem' ? T(TX.m_sem) : '';
          const linha = el('div', 'op');
          const b1 = bt('', () => fechar('sair')); b1.append(document.createTextNode(T(TX.sair)), el('small', null, T(TX.sairS))); b1.disabled = !ok;
          const b2 = bt('', () => fechar('emp')); b2.append(document.createTextNode(T(TX.emp)), el('small', null, T(TX.empS))); b2.disabled = !ok;
          linha.append(b1, b2); bx.appendChild(linha);
          if (!ok && motivo) bx.appendChild(el('p', null, motivo));
          bx.appendChild(el('p', 'eu', t(TX.eu, D.eu.j, D.eu.g, D.eu.a, String(D.eu.nota.toFixed(1)).replace('.', I18N_VIRG()))));
        }
        inicio(); C.raiz().appendChild(raiz);
      });
    }
    // o 2º toque no escudo: o painel e, se ele escolheu negociar, a conversa com o técnico (fecha o mapa, roda a cena e volta)
    async function abrir() {
      if (M.ocupado) return; M.ocupado = true; let r = null;
      try { r = await painel(); } catch (e) { console.warn('[Clube] painel:', e); r = null; const p = document.getElementById('mtClube'); if (p) p.remove(); }
      if (r === 'sair' || r === 'emp') { try { await C.cenaSaida(() => (r === 'sair' ? SB().saida.pedir() : SB().saida.pedirEmp())); } catch (e) { console.warn('[Clube] negociar:', e); } return; }   // (a cenaSaida devolve o mapa e solta M.ocupado)
      M.ocupado = false; if (r === 'pat' && C.cartaoPatro) await C.cartaoPatro();
    }
    return { abrir, _painel: painel, _icone: icone };
  }
  window.FutebolJS.registrarFase({ id: 'clubeMetro', nome: 'O menu do clube na cidade grande', nucleoMinimo: '8.0.48', iniciar: async () => {}, criar, _tx: TX });
})();
