/* ==============================================================================================================================
   FUTEBOL JS · mestreMundial.js · (9.4.0, pedido do Herick) O MESTRE DE CLUBE FORA DO PAÍS: AS CONTINENTAIS E OS MUNDIAIS DE CLUBES
   - "Quero que faça os dois, que ele seja acessado em qualquer modo e que a lógica para chegar nele seja como a da vida real mesmo." Para o clube do Mestre
     chegar a um Mundial, ele precisa jogar a continental antes. Por isso aqui entram:
       · A CONTINENTAL do continente dele (Libertadores, Sul-Americana, Liga dos Campeões, Liga Europa, Conferência; no feminino, as de lá), com a vaga pela
         posição na liga ou pela copa do ano anterior, a fase prévia, os grupos, a ida e volta com agregado e a final: é o motor do mundo.js, o mesmo da carreira.
       · A COPA INTERCONTINENTAL e o MUNDIAL DE CLUBES (mundialClubes.js), pela regra de verdade: o título do continente ou o ranking de 4 anos.
   - O ANO: a 1ª temporada é 2027 (ano()). O clube começa na várzea; nada disto existe até ele chegar à 2ª divisão.
   - O CALENDÁRIO (S.cal) ganha datas { t: 'N', k: a competição, f: a fase, m: 1 }: são jogos de meio de semana (não passa uma semana: sem salários, sem mercado; o
     corpo se recupera só um pouco). Data em que o clube não joga passa sozinha. Onde ficam: a continental, espalhada pelas rodadas da liga; o Mundial
     masculino, em junho (a pausa do meio na América do Sul, a pré-temporada na Europa); a Intercontinental, em dezembro (depois da última rodada na América do Sul, a
     pausa do meio na Europa); no feminino, tudo em janeiro (a pré-temporada na América do Sul, a pausa do meio na Europa).
   - O SAVE: S.int = { mu: o que o mundo.js guarda (os países, os campeões, o ranking, os Mundiais), copas: { competição: o estado } }. Uns 20 a 50 mil caracteres;
     as copas da temporada saem no fim dela.
   - Quem chama: mestreNucleo.js (INT): montar (a temporada nova), jogo (a partida de uma data), pede (precisa de pênaltis?), fechar, passar, fimDaTemporada;
     mestre.js (a festa da taça); mestreJogo.js (a vinheta); mestrePaineis.js (a aba MUNDO).
   DESEMPENHO: só conta, nada por quadro. A virada de uma temporada na 1ª ou na 2ª divisão leva uns 200 ms a mais.
   ============================================================================================================================== */
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const TX = {
    aba: X('Mundo', 'World', 'Mundo', 'Mondo', 'Monde'), vaga: X('{0}: o clube está classificado! São {1} datas no meio das semanas.', '{0}: the club has qualified! {1} midweek dates.', '{0}: ¡el club está clasificado! Son {1} fechas entre semana.', '{0}: il club è qualificato! {1} date infrasettimanali.', '{0} : le club est qualifié ! {1} dates en semaine.'),
    mc: X('{0} de {1}: estamos dentro. A sede é: {2}.', '{0} {1}: we’re in. Host: {2}.', '{0} de {1}: estamos adentro. La sede: {2}.', '{0} del {1}: ci siamo. Sede: {2}.', '{0} de {1} : nous y sommes. Pays hôte : {2}.'), ic: X('{0} de {1}: o campeão do continente somos nós. Sede: {2}.', '{0} {1}: we are the continent’s champions. Host: {2}.', '{0} de {1}: los campeones del continente somos nosotros. Sede: {2}.', '{0} del {1}: i campioni del continente siamo noi. Sede: {2}.', '{0} de {1} : les champions du continent, c’est nous. Pays hôte : {2}.'),
    camp: X('{0}: CAMPEÕES', '{0}: CHAMPIONS', '{0}: CAMPEONES', '{0}: CAMPIONI', '{0} : CHAMPIONS'), caiu: X('{0}: paramos aqui.', '{0}: this is where we stop.', '{0}: hasta aquí llegamos.', '{0}: ci fermiamo qui.', '{0} : on s’arrête là.'), outro: X('{0} de {1}: o campeão foi o {2}.', '{0} {1}: {2} were the champions.', '{0} de {1}: el campeón fue el {2}.', '{0} del {1}: ha vinto il {2}.', '{0} de {1} : le champion est {2}.'),
    nada: X('O clube não está em nenhuma competição de fora nesta temporada. As vagas saem da posição na 1ª divisão e da copa do país.', 'The club isn’t in any international competition this season. Spots come from the first-division table and the national cup.', 'El club no está en ninguna competición internacional esta temporada. Los cupos salen de la tabla de primera y de la copa del país.', 'Il club non gioca competizioni internazionali in questa stagione. I posti arrivano dalla classifica di prima divisione e dalla coppa nazionale.', 'Le club ne joue aucune compétition internationale cette saison. Les places viennent du classement de première division et de la coupe nationale.'),
    baixo: X('A história internacional começa na 2ª divisão: a copa do país e a tabela da 1ª dão as vagas.', 'The international story starts in the second division: the national cup and the first-division table give the spots.', 'La historia internacional empieza en segunda: la copa del país y la tabla de primera dan los cupos.', 'La storia internazionale comincia in seconda divisione: la coppa nazionale e la classifica di prima danno i posti.', 'L’histoire internationale commence en deuxième division : la coupe nationale et le classement de première donnent les places.'),
    pre: X('Prêmio: {0}', 'Prize money: {0}', 'Premio: {0}', 'Premio: {0}', 'Prime : {0}'), agreg: X('Na ida: {0} a {1}', 'First leg: {0}-{1}', 'En la ida: {0} a {1}', 'All’andata: {0} a {1}', 'À l’aller : {0} à {1}'),
  };
  const TROFEU = { lib: 'liberta', cha: 'europa', sul: 'seriea', eur: 'seriea', con: 'seriea', ic: 'inter', mc: 'mclub' }, PESO = { lib: 4, cha: 4, sul: 3, eur: 3, con: 3, ic: 4, mc: 5 };
  // o prêmio de cada jogo ganho, em unidades da divisão: por fase [prévia, grupo, oitavas, quartas, semi, final]
  const PR = { lib: [1.5, 2.5, 5, 7, 10, 34], cha: [2, 3, 7, 10, 14, 44], sul: [1, 1.4, 2.5, 3.5, 5, 14], eur: [1, 1.8, 3, 4.5, 6, 18], con: [0.8, 1.2, 2, 3, 4, 10], ic: [2, 4, 6, 8, 10, 26], mc: [3, 5, 12, 16, 22, 60] };

  function criar(M, SB) {
    const S = () => M.S, EA = () => window.EstadiosA, D = SB, ED = SB.editar, LB = window.LigasB, clubeDe = (k) => (k === 'eu' ? { k, pais: S().pais, nome: S().clube.nome, sigla: S().clube.sigla, uni: S().clube.uni } : /^(am|vz)_/.test(String(k)) ? { k, pais: S().pais, nome: M.time(k).nome } : undefined);
    const TD = new Proxy(SB.TIME_DE, { get: (o, k) => (typeof k === 'string' && k in o ? o[k] : clubeDe(k)) }), mu = () => { const s = S(); s.int = s.int || { mu: {}, copas: {} }; return s.int.mu; }, copas = () => (mu(), S().int.copas || (S().int.copas = {}));
    // o relógio do mundo.js: o dia sai da semana em que o clube está (na Europa a temporada começa em julho)
    const ano = () => 2026 + S().temp; let HJ = null; const eur = () => MI.confDe(S().pais) === 'eu', hoje = () => { if (HJ != null) return HJ; const s = S(), k = s.cal && s.cal.length ? s.iw / s.cal.length : 0; return (ano() - 2026) * 360 + Math.round(eur() ? 185 + 335 * k : 20 + 332 * k); };
    const MI = window.MundoFJS.criar({ TIME_DE: TD, LISTA: { ES: D.TIMES_ES, EN: D.TIMES_EN, FR: D.TIMES_FR, DE: D.TIMES_DE, IT: D.TIMES_IT, AR: D.TIMES_AR, CL: D.TIMES_CL, BO: D.TIMES_BO, CO: D.TIMES_CO }, LISTA2: D.LIGAS_B, LISTA3: D.LIGAS_C, FORA: D.TIMES_FORA, forcaNum: (k) => M.forca(k).media, mediaSet: D._t.mediaSet, tabelaLiga: D._t.tabelaLiga, FINAL_26: D._t.FINAL_26, semDe: ED.semDe || M.semDe, rndDe: ED.rndDe || M.rndDe,
      divPadrao: () => { const L = ED.LISTAS; return { A: L.A.map((t) => t.k), B: L.B.map((t) => t.k), C: L.C.map((t) => t.k) }; }, simularPlacar: (a, b) => M.placar(a, b), penaltis: () => { const p = 3 + Math.floor(Math.random() * 3), q = p - 1 - Math.floor(Math.random() * 2); return Math.random() < 0.5 ? [p, q] : [q, p]; }, marcarJogo: () => {}, goleirosDe: () => [], gerarBrasao: () => null, EMB_B: {},
      W: mu, hoje, anoDo: (h) => 2026 + Math.floor(h / 360), jan1Do: (h) => Math.floor(h / 360) * 360, mesDo: (h) => Math.floor((((h % 360) + 360) % 360) / 30) + 1, hAbs: (d, h) => d * 24 + h, semanaDe: (d) => d % 7, HORAS_JOGO: [16, 19, 21], temp: () => (S().int && S().int.copas ? { ano: ano(), copas: S().int.copas } : null), jogador: () => null, salvo: () => null });
    const MC = MI.MC, MCL = MI.MCL, nomeC = (c) => T(MI.CONT[c].nome), Tm = () => ({ pais: S().pais, ano: ano(), nosso: 'eu', copas: copas(), vagas: [], j1: 0, times: S().ligas });
    const nomePais = (p) => MI.nomePais(p), alto = () => S().div === 'A' || S().div === 'B';

    // ---- o calendário
    function espalhar(c, C, desde) {                                      // as datas da continental, entre as rodadas da liga (a Libertadores Feminina, que é numa sede só, em duas semanas no fim do ano)
      const s = S(), Ls = s.cal.map((x, i) => [x, i]).filter(([x, i]) => x.t === 'L' && i >= (desde || 0)).map((x) => x[1]), n = C.plano.length, pos = C.sedeUnica ? C.plano.map((_, i) => Ls[Math.max(0, Math.floor(Ls.length * 0.8) + Math.floor(i / 3))]) : C.plano.map((_, i) => Ls[Math.min(Ls.length - 1, Math.round((i + 1) * Ls.length / (n + 0.6)) - 1)]).map((x) => (x == null ? s.cal.length - 2 : Math.max(x, Ls[0] | 0)));
      for (let i = n - 1; i >= 0; i--) s.cal.splice(pos[i] + 1, 0, { t: 'N', k: c, f: i, m: 1 });
    }
    function encaixar(c, C, onde, de) {                                   // um Mundial: 'pre' (antes da última semana da pré-temporada), 'pausa' (no meio da pausa) ou 'fim' (depois da última rodada)
      const s = S(), L = []; for (let f = de; f < C.plano.length; f++) L.push({ t: 'N', k: c, f, m: 1 }); let i = onde === 'fim' ? s.cal.findIndex((x) => x.t === 'fim') : onde === 'pre' ? s.cal.map((x) => x.t).lastIndexOf('pre') : s.cal.map((x) => x.t).lastIndexOf('pausa'); if (i < 0) i = s.cal.findIndex((x) => x.t === 'fim'); s.cal.splice(Math.max(i, s.iw), 0, ...L);
    }
    const entrada = (C) => { const e = C.K && Object.keys(C.K).find((c) => C.K[c] === 'eu'); if (C.tipo === 'mc') return 0; return C.fem ? (e === 'af' ? 1 : e === 'as' || e === 'oc' ? 0 : 2) : e === 'eu' ? 4 : e === 'sa' || e === 'na' ? 2 : 0; };
    function por(c, C, onde) { const de = entrada(C); if (de) MC.atePrimeira(C, de); copas()[c] = C; encaixar(c, C, onde, de); M.msg('clube', c === 'mc' ? TX.mc : TX.ic, { k: MI.CONT[c].nome }, String(C.ano), { k: nomePt(C.sede) }); }
    const nomePt = (p) => (MI.NOME_PAIS && MI.NOME_PAIS[p]) || (LB.PAISES[p] && LB.PAISES[p][0]) || p;
    // a temporada nova: a continental (se o clube tem a vaga) e os Mundiais que caem nela
    function montar() {
      const s = S(); if (!s) return; mu(); s.int.copas = {}; if (!alto()) return; HJ = null; MI.limpar();
      try {
        const y = ano(), f = !!s.fem, cf = MI.confDe(s.pais), c = MI.contDe('eu', y); if (c) { const C = MI.montarContDe(c, cf, y); copas()[c] = C; espalhar(c, C); M.msg('clube', TX.vaga, { k: MI.CONT[c].nome }, C.plano.length); }
        const yM = f && cf === 'eu' ? y + 1 : y, onde = cf === 'eu' ? (f ? 'pausa' : 'pre') : f ? 'pre' : 'pausa'; HJ = (yM - 2026) * 360 + 359;   // (na conta das vagas, os títulos do ciclo já são conhecidos)
        try {
          if (MCL.ehAno(yM, f) && souDoRanking(yM)) { const C = MC.novoMundial(yM); if (C.times.includes('eu')) por('mc', C, onde); }
          if ((cf === 'eu' || f) && MCL.temInter(yM, f) && MC.campeao(cf, f ? yM - 1 : yM) === 'eu') por('ic', MC.novaInter(yM), cf === 'eu' ? 'pausa' : 'pre');
        } finally { HJ = null; }
      } catch (e) { HJ = null; console.warn('[Mestre] continentais e Mundiais:', e); }
    }
    const souDoRanking = (y) => MCL.anosDe(y, !!S().fem).some((a) => { const P = ((mu().rkC || {})[MI.confDe(S().pais)] || {})[a]; return P && P.eu; });   // (sem um ponto no ciclo não há como estar no Mundial: nem monta)

    // ---- a partida de uma data { k, f }: no formato do jogoDe do mestreNucleo.js. J.mata: precisa de um vencedor; J.ida: [nós, eles] no jogo de ida
    function jogo(c) {
      const C = c && copas()[c.k]; if (!C) return null; const F = C.fases[c.f], g = F && F.find((x) => x.gc < 0 && (x.c === 'eu' || x.f === 'eu')); if (!g) return null; const casa = g.c === 'eu', cod = MI.codF(C, c.f), mun = !!C.mund, adv = casa ? g.f : g.c, fin = MI.ehFinalF(C, c.f) && !g.t3, neutro = mun ? !'abwv'.includes(cod) : fin || !!C.sedeUnica; let ida = null, est = null;
      if (!mun && MI.ehVoltaF(C, c.f)) { const g1 = (C.fases[c.f - 1] || [])[g.ida]; if (g1 && g1.gc >= 0) ida = g1.c === 'eu' ? [g1.gc, g1.gf] : [g1.gf, g1.gc]; }
      if (mun) { const e = MI.casaMundial(C, c.f, g, (k) => (EA() ? EA().modeloDoClube(k) : '')); est = e ? e.m : null; } else if (neutro && EA()) { const L = (eur() ? ['bowl', 'castellana', 'olas', 'arenaIsar', 'scala', 'masts'] : ['anel', 'pista', 'concha', 'cordillera', 'caribe']).filter((m) => EA().modelos().includes(m) && m !== EA().modeloDoClube(adv)); est = L.length ? L[(ano() + (fin ? 0 : c.f)) % L.length] : null; }
      return { tipo: 'N', k: c.k, f: c.f, casa, neutro, adv, nome: MI.CONT[c.k].nome, fase: MI.nomeFaseCont(c.f, C, 'eu'), g, est, ida, mata: !MI.ehGrupoF(C, c.f) && !MI.ehIdaF(C, c.f), perna: MI.ehIdaF(C, c.f) ? 'ida' : MI.ehVoltaF(C, c.f) ? 'volta' : 'unico', final: fin, t3: !!g.t3, tema: c.k === 'ic' ? 'inter' : c.k === 'mc' ? 'mclub' : null, sede: mun ? C.sede : null };
    }
    const pede = (J, gp, gc) => !!J.mata && (J.ida ? J.ida[0] + gp === J.ida[1] + gc : gp === gc);
    const temPr = (J) => !!J.mata && !!window.Prorroga && window.Prorroga.tem(J.k === 'mc' || J.k === 'ic' ? J.k : (MI.CONT[J.k] || {}).conf, { fase: J.final ? 'f' : '' });   // (9.10.0) este jogo tem prorrogação?
    const grau = (J) => { const c = MI.codF(copas()[J.k], J.f), l = c[0]; return l === 'p' || l === 'r' || l === 'e' || l === 'a' || l === 'b' || l === 'w' || l === 'v' ? 0 : l === 'g' ? 1 : l === 'o' ? 2 : l === 'q' || l === 'd' ? 3 : l === 's' || l === 'x' ? 4 : J.t3 ? 3 : 5; };
    const premioDe = (J, ganhou) => { const p = PR[J.k][grau(J)]; return ganhou ? p : J.final ? p * 0.45 : J.k === 'mc' ? p * 0.4 : !J.mata ? p * 0.3 : 0; };
    // o resultado do meu jogo fecha a fase inteira. r = { gp, gc, pen: [a, b] (nós, eles) }
    function fechar(J, r) {
      const C = copas()[J.k], R = { gc: J.casa ? r.gp : r.gc, gf: J.casa ? r.gc : r.gp, pen: r.pen ? (J.casa ? r.pen.slice() : [r.pen[1], r.pen[0]]) : null }, T1 = Tm(), antes = Object.keys(T1.copas); MI.fecharCont(T1, { comp: J.k, fase: J.f }, 'eu', R, 1); for (const c of Object.keys(T1.copas)) if (!antes.includes(c)) { espalhar(c, T1.copas[c], S().iw); M.msg('clube', TX.vaga, { k: MI.CONT[c].nome }, T1.copas[c].plano.length); }   // (caiu na fase prévia: a competição de baixo)
      if (C.campeao === 'eu') { S().tacas.push([S().temp, S().div, J.k]); S().int.festa = J.k; } depois(J, C); return C;
    }
    // ganhou a Libertadores: em dezembro tem a Intercontinental (no masculino da América do Sul ela é nesta mesma temporada)
    function depois(J, C) { const s = S(); if (J.k === 'lib' && C.campeao === 'eu' && !s.fem && MCL.temInter(ano(), false) && !copas().ic) { HJ = (ano() - 2026) * 360 + 359; try { por('ic', MC.novaInter(ano()), 'fim'); } catch (e) { console.warn('[Mestre] Intercontinental:', e); } finally { HJ = null; } } }
    function passar(c) { const C = copas()[c.k]; if (!C || C.campeao || !(C.fases[c.f] || []).some((g) => g.gc < 0)) return; MI.fecharCont(Tm(), { comp: c.k, fase: c.f }, null, null, 1); }   // uma data em que o clube não joga
    // o fim da temporada (antes de o S.temp mudar as ligas): o país entra no registro do mundo, os campeões e o ranking ficam guardados. ord: { A: [chaves], B: [chaves] }; temp: a temporada que acabou
    function fimDaTemporada(ord, temp, copa, ligas) {
      const s = S(); if (!s.int && !(ord && ord.A && (ord.A.includes('eu') || ord.B.includes('eu')))) return; mu(); const y = 2026 + temp, f = !!s.fem, cf = MI.confDe(s.pais), w = mu(), T1 = Object.assign(Tm(), { ano: y }); HJ = (y - 2026) * 360 + (cf === 'eu' ? 540 : 359);
      try {
        for (const c in T1.copas) { const C = T1.copas[c]; let n = 0; while (!C.campeao && n++ < 20) { const fi = C.fases.findIndex((F) => F.some((g) => g.gc < 0)); if (fi < 0) break; MI.fecharCont({ copas: { [c]: C }, ano: y }, { comp: c, fase: fi }, null, null, 1); } }
        MI.guardarCont(T1); w.paises = w.paises || {}; const e = w.paises[s.pais], res = Object.assign({}, e && e.res); res[y] = { A: ord.A.slice(), B: ord.B.slice(), copa: copa || null, cl: null }; for (const q of Object.keys(res)) if (+q < y - 1) delete res[q]; w.paises[s.pais] = { ano: y + 1, times: { A: ligas.A.slice(), B: ligas.B.slice(), C: (ligas.C || []).slice() }, res };
        // os Mundiais em que o clube não estava: o campeão fica no registro (a aba MUNDO mostra)
        for (const [c, q] of [['ic', f ? (cf === 'eu' ? y + 1 : y) : y], ['mc', f && cf === 'eu' ? y + 1 : y]]) { const R = (w.munR = w.munR || {}), r = (R[c] = R[c] || {}); if (r[q] || (c === 'mc' ? !MCL.ehAno(q, f) : !MCL.temInter(q, f))) continue; const C = MC.atePrimeira(c === 'mc' ? MC.novoMundial(q) : MC.novaInter(q)); if (C.campeao) { r[q] = { c: C.campeao, v: C.vice || null, s: C.sede }; if (C.campeao !== 'eu') M.msg('clube', TX.outro, { k: MI.CONT[c].nome }, String(q), { t: C.campeao }); } }
      } catch (e) { console.warn('[Mestre] o fim da temporada lá fora:', e); } finally { HJ = null; MI.limpar(); }
    }
    // ---- a festa pendente (mestre.js): { trofeu, tx, peso } ou null
    function festaPend() { const s = S(), k = s.int && s.int.festa; if (!k) return null; delete s.int.festa; return { trofeu: TROFEU[k], peso: PESO[k], tx: k === 'ic' || k === 'mc' || k === 'lib' || k === 'cha' ? '' : Tf(TX.camp, nomeC(k)) }; }
    const nomeTaca = (k) => nomeC(k), ehTaca = (k) => !!MI.CONT[k], faseTx = (c) => { const C = copas()[c.k]; return C ? nomeC(c.k) + ' · ' + MI.nomeFaseCont(c.f, C, 'eu') : ''; };

    // ---- A ABA MUNDO (mestrePaineis.js): as competições de fora desta temporada e o caminho do Mundial (o mesmo quadro da carreira)
    let CAR = null; const nomeT = (k) => T(M.time(k).nome), url = (k) => M.escudo(k);
    const carreira = () => CAR || (CAR = window.MundialCarreira.criar({ T, Tf, MUg: MI, nome: nomeT, existe: (k) => !!k && !!TD[k], url, data: () => '', fila: () => {}, hoje, ano: () => MI.anoDoDia(hoje()), W: mu }));
    function painel(esc) {
      const s = S(); if (!alto() && !s.int) return '<p class="mcV">' + esc(T(TX.baixo)) + '</p>'; const out = [], linha = (g) => '<div class="mcJ' + (g.c === 'eu' || g.f === 'eu' ? ' eu' : '') + '"><span>' + esc(nomeT(g.c)) + '</span><img src="' + url(g.c) + '" alt=""><b>' + (g.gc < 0 ? 'x' : g.gc + ' x ' + g.gf + (g.pen ? '<small> (' + g.pen[0] + '-' + g.pen[1] + ')</small>' : '')) + '</b><img src="' + url(g.f) + '" alt=""><span>' + esc(nomeT(g.f)) + '</span></div>';
      for (const c of ['mc', 'ic', 'lib', 'sul', 'cha', 'eur', 'con']) {
        const C = copas()[c]; if (!C) continue; const gi = C.grupos ? C.grupos.findIndex((G) => G.includes('eu')) : -1, ord = C.grupos ? (gi >= 0 ? [gi] : []) : []; let h = '<h4>' + esc(nomeC(c)) + (C.sede ? ' · ' + esc(nomePais(C.sede)) : '') + (C.campeao ? ' · ' + esc(nomeT(C.campeao)) : '') + '</h4>';
        for (const g of ord) { const L = MI.tabelaGrupo(C, g), i = L.findIndex((x) => x.k === 'eu'), V = C.grupos.length === 1 ? L.map((x, q) => [x, q]).filter(([, q]) => q < 4 || Math.abs(q - i) < 2) : L.map((x, q) => [x, q]); h += '<table class="mcTb">' + V.map(([x, q]) => '<tr class="' + (x.k === 'eu' ? 'eu' : '') + '"><td>' + (q + 1) + '</td><td><img src="' + url(x.k) + '" alt="">' + esc(nomeT(x.k)) + '</td><td><b>' + x.p + '</b></td><td>' + x.j + '</td><td>' + (x.gp - x.gc) + '</td></tr>').join('') + '</table>'; }
        for (let fi = C.fases.length - 1; fi >= 0; fi--) { const F = C.fases[fi], gr = MI.ehGrupoF(C, fi), meus = F.filter((g) => g.c === 'eu' || g.f === 'eu'), L = gr ? meus : F; if (!L.length) continue; h += '<h5>' + esc(MI.nomeFaseCont(fi, C, 'eu')) + '</h5>' + L.map(linha).join(''); }
        out.push('<div class="crCard">' + h + '</div>');
      }
      if (!out.length) out.push('<p class="mcV">' + esc(T(TX.nada)) + '</p>'); try { out.push(carreira().html({ copas: copas(), semAba: 1 }, 'eu', esc)); } catch (e) { console.warn('[Mestre] o caminho do Mundial:', e); } return CSS + '<div class="mcM">' + out.join('') + '</div>';
    }
    return { MI, MC, MCL, ano, montar, jogo, pede, temPr, premioDe, fechar, passar, fimDaTemporada, festaPend, nomeTaca, ehTaca, faseTx, painel, grau, copas, TX, TROFEU, abriu: () => { MI.limpar(); HJ = null; } };
  }
  const CSS = '<style>.mcM{display:flex;flex-direction:column;gap:8px}.mcM .crCard{border:2px solid rgba(255,255,255,.16);background:rgba(0,0,0,.24);padding:7px 9px;border-radius:4px}.mcM h4{margin:0 0 4px;font:700 12.5px/1.15 var(--font-display,monospace)}.mcM h5{margin:6px 0 2px;font-size:11px;opacity:.75}.mcM p{margin:3px 0;font-size:12px}.mcV{font-size:12.5px;margin:6px 0}.mcM .tbNos,.mcM .eu{color:#f2c230;font-weight:700}.mcJ{display:grid;grid-template-columns:1fr 20px auto 20px 1fr;gap:6px;align-items:center;font-size:11.5px;padding:2px 0}.mcJ span:first-child{text-align:right}.mcJ span{min-width:0;overflow-wrap:anywhere}.mcJ img,.mcTb img{width:18px;height:18px;image-rendering:pixelated;vertical-align:middle}.mcTb{width:100%;border-collapse:collapse;font-size:11.5px}.mcTb td{padding:2px 4px;border-bottom:1px solid rgba(255,255,255,.1)}.mcTb td:nth-child(2){width:80%}.mcTb td img{margin-right:5px}</style>';
  window.MestreMundial = { criar, TX }; window.FutebolJS = window.FutebolJS || {};
  if (window.FutebolJS.registrarFase) window.FutebolJS.registrarFase({ id: 'mestreMundial', nome: 'Mestre de Clube (as competições de fora)', nucleoMinimo: '8.3.0', iniciar: async () => {}, criar });
})();
