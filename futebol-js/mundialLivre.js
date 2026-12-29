/* ==============================================================================================================================
   FUTEBOL JS · mundialLivre.js · (9.4.0, pedido do Herick) OS MUNDIAIS DE CLUBES NA PARTIDA LIVRE
   - Dois torneios com jogo salvo, no menu da partida livre, no masculino e no feminino:
       'inter' (a COPA INTERCONTINENTAL): o clube escolhido entra como o campeão do continente dele e começa na fase que cabe a esse continente (quem é da
         Europa só joga a final no masculino; no feminino, a semifinal).
       'mclub' (o MUNDIAL DE CLUBES): 32 clubes (19 no feminino) classificados pela regra de verdade; o escolhido sempre entra (se não estaria dentro, fica com a
         última vaga do ranking do continente dele). O país-sede é escolhido ou sorteado.
   - As regras, as vagas, o sorteio e a chave são do mundialClubes.js; a abertura, a música e as cores, do mundialTema.js; a taça e a festa, do festa.js e do
     titulo.js. Aqui ficam só as telas e a ligação com o livre.js, que chama: criar(K) (K = as peças de lá).
   - O jogo salvo (S): { tipo, v, nosso, C (o estado do motor), sede, times, est, fichas, hist... }, no mesmo formato dos outros torneios da partida livre.
   DESEMPENHO: nada por quadro; montar um torneio leva poucos milésimos de segundo.
   ============================================================================================================================== */
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const TX = {
    dInter: X('Os campeões dos seis continentes. O seu clube entra como o campeão do dele. Fica salva.', 'The champions of the six continents. Your club enters as its continent’s champion. It is saved.', 'Los campeones de los seis continentes. Tu club entra como el campeón del suyo. Queda guardada.', 'I campioni dei sei continenti. Il tuo club entra come campione del suo. Resta salvata.', 'Les champions des six continents. Ton club entre comme champion du sien. Elle est sauvegardée.'),
    dInterF: X('As campeãs dos seis continentes. O seu clube entra como a campeã do dele. Fica salva.', 'The champions of the six continents. Your club enters as its continent’s champion. The cup is saved.', 'Las campeonas de los seis continentes. Tu club entra como la campeona del suyo. Queda guardada.', 'Le campionesse dei sei continenti. Il tuo club entra come campione del suo. Resta salvata.', 'Les championnes des six continents. Ton club entre comme championne du sien. Elle est sauvegardée.'),
    dMc: X('32 clubes do mundo inteiro num país-sede: 8 grupos de 4, oitavas, quartas, semifinal e final. Fica salvo.', '32 clubs from around the world in one host country: 8 groups of 4, round of 16, quarter-finals, semi-finals and final. It is saved.', '32 clubes de todo el mundo en un país sede: 8 grupos de 4, octavos, cuartos, semifinal y final. Queda guardado.', '32 club di tutto il mondo in un paese ospitante: 8 gironi da 4, ottavi, quarti, semifinale e finale. Resta salvato.', '32 clubs du monde entier dans un pays hôte : 8 groupes de 4, huitièmes, quarts, demi-finales et finale. Il est sauvegardé.'),
    dMcF: X('19 clubes do mundo inteiro num país-sede: a repescagem, 4 grupos de 4, quartas, semifinal e final. Fica salvo.', '19 clubs from around the world in one host country: a play-in round, 4 groups of 4, quarter-finals, semi-finals and final. It is saved.', '19 clubes de todo el mundo en un país sede: el repechaje, 4 grupos de 4, cuartos, semifinal y final. Queda guardado.', '19 club di tutto il mondo in un paese ospitante: lo spareggio, 4 gironi da 4, quarti, semifinale e finale. Resta salvato.', '19 clubs du monde entier dans un pays hôte : le barrage, 4 groupes de 4, quarts, demi-finales et finale. Il est sauvegardé.'),
    escI: X('O seu clube representa o continente dele. Os outros cinco são sorteados pela força.', 'Your club represents its continent. The other five are drawn by strength.', 'Tu club representa a su continente. Los otros cinco se sortean por fuerza.', 'Il tuo club rappresenta il suo continente. Gli altri cinque sono estratti in base alla forza.', 'Ton club représente son continent. Les cinq autres sont tirés selon leur force.'),
    escM: X('Os outros se classificam como na vida real: campeões continentais e ranking de 4 anos. O seu sempre entra.', 'The others qualify as in real life: continental champions and the four-year ranking. Yours is always in.', 'Los demás se clasifican como en la vida real: campeones continentales y ranking de 4 años. El tuyo siempre entra.', 'Gli altri si qualificano come nella realtà: campioni continentali e ranking di 4 anni. Il tuo c’è sempre.', 'Les autres se qualifient comme dans la réalité : champions continentaux et classement sur 4 ans. Le tien est toujours présent.'),
    sedeT: X('O país-sede', 'The host country', 'El país anfitrión', 'Il paese ospitante', 'Le pays hôte'), sedeS: X('Todos os jogos são nos estádios dos clubes de lá.', 'Every match is played in that country’s club stadiums.', 'Todos los partidos se juegan en los estadios de los clubes de allí.', 'Tutte le partite si giocano negli stadi dei club di quel paese.', 'Tous les matchs se jouent dans les stades des clubs du pays.'),
    sorteio: X('Os classificados e os grupos', 'The qualified clubs and the groups', 'Los clasificados y los grupos', 'I qualificati e i gironi', 'Les qualifiés et les groupes'), vagas: X('Campeões continentais', 'Continental champions', 'Campeones continentales', 'Campioni continentali', 'Champions continentaux'), rank: X('Pelo ranking', 'Through the ranking', 'Por el ranking', 'Dal ranking', 'Par le classement'),
    camp: X('Campeão em {0}', 'Champions in {0}', 'Campeón en {0}', 'Campione nel {0}', 'Champion en {0}'), cam: X('O caminho', 'The path', 'El camino', 'Il percorso', 'Le parcours'), adef: X('a definir', 'to be decided', 'por definir', 'da definire', 'à déterminer'), foraG: X('Eliminados na fase de grupos.', 'Knocked out in the group stage.', 'Eliminados en la fase de grupos.', 'Eliminati nella fase a gironi.', 'Éliminés en phase de groupes.'), passa: X('Classificados para o mata-mata!', 'Through to the knockout stage!', '¡Clasificados para la fase final!', 'Qualificati per la fase a eliminazione!', 'Qualifiés pour la phase finale !'),
    terc: X('O seu time ficou em 3º lugar.', 'Your team finished third.', 'Tu equipo terminó tercero.', 'La tua squadra è arrivata terza.', 'Ton équipe termine troisième.'), quar: X('O seu time ficou em 4º lugar.', 'Your team finished fourth.', 'Tu equipo terminó cuarto.', 'La tua squadra è arrivata quarta.', 'Ton équipe termine quatrième.'), vice: X('O seu time foi vice-campeão.', 'Your team finished runners-up.', 'Tu equipo fue subcampeón.', 'La tua squadra è arrivata seconda.', 'Ton équipe est vice-championne.'), caiu: X('O seu time caiu na fase: {0}.', 'Your team went out in: {0}.', 'Tu equipo cayó en: {0}.', 'La tua squadra è uscita: {0}.', 'Ton équipe s’est arrêtée là : {0}.'), grupo: X('O seu time ficou em {0}º no grupo e foi eliminado.', 'Your team finished {0} in the group and went out.', 'Tu equipo quedó {0}º en el grupo y fue eliminado.', 'La tua squadra è arrivata {0}ª nel girone ed è uscita.', 'Ton équipe a fini {0}e de son groupe et est éliminée.'),
    premI: X('PRÊMIOS DA COPA INTERCONTINENTAL', 'INTERCONTINENTAL CUP AWARDS', 'PREMIOS DE LA COPA INTERCONTINENTAL', 'PREMI DELLA COPPA INTERCONTINENTALE', 'PRIX DE LA COUPE INTERCONTINENTALE'), premM: X('PRÊMIOS DO MUNDIAL DE CLUBES', 'CLUB WORLD CUP AWARDS', 'PREMIOS DEL MUNDIAL DE CLUBES', 'PREMI DEL MONDIALE PER CLUB', 'PRIX DE LA COUPE DU MONDE DES CLUBS'), boa: X('Boa noite! Bem-vindos à festa de premiação!', 'Good evening! Welcome to the awards night!', '¡Buenas noches! ¡Bienvenidos a la fiesta de premiación!', 'Buonasera! Benvenuti alla serata dei premi!', 'Bonsoir ! Bienvenue à la soirée des prix !'),
    proxT: X('A próxima fase', 'The next round', 'La próxima fase', 'Il prossimo turno', 'Le prochain tour'), cont: { as: 'Ásia', af: 'África', na: 'América do Norte', oc: 'Oceania' },
  };
  function criar(K) {
    const { T, Tf, escH, tela, topo, escolha, urlT, nomeT, siglaT, estrelasT, SBD } = K, MCL = window.MundialClubes, LB = window.LigasB, FG = () => K.fem(), U = () => K.mundo(); let S0 = null;
    const compDe = (tipo) => (tipo === 'inter' ? 'ic' : 'mc'), nomeDe = (tipo) => T(MCL.nomeDe(compDe(tipo), FG())), top1 = (tipo) => K.topoMC(tipo);
    const nomePais = (p) => { try { return U().nomePais(p); } catch (e) { return p; } }, bandeira = (p) => { try { return window.MundoFJS.bandeiraURL(p); } catch (e) { return ''; } };
    const MC = MCL.criar({ TIME_DE: SBD.TIME_DE, fem: FG, livre: true, sem: () => (S0 ? S0.sem : 1), paisDe: (k) => U().paisDe(k), confDe: (p) => U().confDe(p), forca: SBD._t.forcaNum, placar: (a, b) => K.simularJogo(S0, a, b, true), pen: (a, b) => SBD._t.penaltis(a, b), titulo: () => null, pontos: () => null,
      clubes: (conf) => K.ligasDe(conf).concat((SBD.TIMES_FORA || []).map((t) => t.k).filter((k) => U().confDe(U().paisDe(k)) === conf)) });
    const confK = (k) => U().confDe(U().paisDe(k)), base = (tipo, nosso) => ({ tipo, v: 1, fem: FG() ? 1 : 0, nosso, est: {}, fichas: {}, jogosNosso: 0, campeao: null, fora: false, fim: false, festa: false, gala: false, hist: [], sem: (Math.random() * 1e9) >>> 0, criado: Date.now() });
    const modelo = (k) => (window.EstadiosA ? window.EstadiosA.modeloDoClube(k) : '');
    function novo(tipo, nosso, sede) { const S = (S0 = base(tipo, nosso)); MC.limpar(); S.C = tipo === 'inter' ? MC.novaInter(2027, nosso) : MC.novoMundial(FG() ? 2028 : 2029, nosso, sede); S.sede = S.C.sede; S.times = S.C.times; S.estadios = MC.estadios(S.sede, modelo, K.ligaDoPais(S.sede)); avancar(S); return S; }
    // simula o que não é do clube até o próximo jogo dele (ou até o fim, se ele já saiu)
    function avancar(S) {
      S0 = S; const C = S.C;
      for (let g = 0; g < 24 && !C.campeao; g++) { const p = MC.jogoDe(C, S.nosso), fi = C.fases.findIndex((F) => F.some((x) => x.gc < 0)); if (p && p.fi === fi) break; if (!p && !MC.vivo(C, S.nosso)) S.fora = true; if (fi < 0) break; MC.fechar(C, fi); }
      S.times = C.times; if (C.campeao) { S.fim = true; S.campeao = C.campeao; if (S.campeao !== S.nosso) S.fora = true; }
    }
    const letra = (S, fi) => MC.cod(S.C, fi), grupoDe = (S, k) => (S.C.grupos || []).findIndex((G) => G.includes(k)), nomeFase = (S, fi, g) => { const l = letra(S, fi); return T(g && g.t3 ? MCL.FASE.t3 : MCL.FASE[l] || { g: 'Fase de grupos', o: 'Oitavas de final', q: 'Quartas de final', s: 'Semifinal', f: 'Final' }[l]); };
    function jogo(S) {
      if (!S.C || S.fim || S.fora) return null; S0 = S; const p = MC.jogoDe(S.C, S.nosso); if (!p) return null; const { fi, g } = p, l = letra(S, fi), casa = g.c === S.nosso, nt = !'abwv'.includes(l), est = nt ? MC.estadioDe(S.C, fi, g, S.estadios) : null, r = S.C.plano.slice(0, fi).filter((x) => x === 'g').length;
      const J = { a: S.nosso, b: casa ? g.f : g.c, casa, campo: 'serieA', S, tema: S.tipo, telao: nomeDe(S.tipo).toUpperCase(), neutro: nt, modelo: est ? est.m : modelo(g.c), rodada: fi, fogos: !!g.final || l === 's', mg: g, fi };
      if (l === 'g') { const L = MCL.LETRAS[g.g]; J.comp = { tipo: 'liga', nome: nomeDe(S.tipo), rodada: r + 1, fase: Tf('Grupo {0}', L), mataMata: false }; J.info = Tf('Grupo {0} · rodada {1} de {2}', L, r + 1, 3); }
      else { const f = nomeFase(S, fi, g); J.comp = { tipo: 'copa', nome: nomeDe(S.tipo), rodada: 0, fase: f, mataMata: true, jogo: 'unico', placarIda: null }; J.info = f; } return J;
    }
    function registrar(S, J, placarCF, penJ) {
      S0 = S; const p = MC.jogoDe(S.C, S.nosso); if (!p) return; const pen = penJ ? (J.casa ? penJ.slice() : [penJ[1], penJ[0]]) : null; MC.fechar(S.C, p.fi, S.nosso, { gc: placarCF[0], gf: placarCF[1], pen }); J.pen = p.g.pen || null; J.mg = p.g; J.fi = p.fi; avancar(S);
    }
    // ---- as peças das telas
    function htmlGrupo(S, gi, compacto) {
      const C = S.C, cl = MC.tabela(C, gi), acabou = !!C.class; return '<div class="lvCard' + (compacto && C.grupos[gi].includes(S.nosso) ? ' lvMeu' : '') + '"><h3>' + escH(Tf('Grupo {0}', MCL.LETRAS[gi])) + '</h3><table class="lvTab"><tr><th>#</th><th style="text-align:left">' + escH(T('Time')) + '</th><th>P</th><th>J</th>' + (compacto ? '' : '<th>V</th><th>E</th><th>D</th>') + '<th>SG</th></tr>' +
        cl.map((x, i) => '<tr class="' + (x.k === S.nosso ? 'nos ' : '') + (i < 2 ? 'z1' : acabou ? 'z3' : '') + '"><td>' + (i + 1) + '</td><td class="n mcT"><img src="' + urlT(x.k) + '" alt="">' + escH(nomeT(x.k)) + '</td><td><b>' + x.p + '</b></td><td>' + x.j + '</td>' + (compacto ? '' : '<td>' + x.v + '</td><td>' + x.e + '</td><td>' + x.d + '</td>') + '<td>' + (x.gp - x.gc) + '</td></tr>').join('') + '</table></div>';
    }
    const htmlGrupos = (S) => { if (!S.C.grupos) return '<p class="lvMsg">' + escH(T(TX.adef)) + '</p>'; const meu = grupoDe(S, S.nosso); return '<div class="lvOpc">' + S.C.grupos.map((_, i) => i).sort((a, b) => (a === meu ? -1 : b === meu ? 1 : a - b)).map((gi) => htmlGrupo(S, gi, true)).join('') + '</div>'; };
    const linha = (S, g) => { const v = g.gc >= 0 ? MC.venceu(g) : null, l = (k) => '<span' + (v && v === k ? ' class="clas"' : '') + '>' + (k ? '<img src="' + urlT(k) + '" alt="">' + escH(siglaT(k)) : escH(T(TX.adef))) + '</span>'; return '<div class="lvJogo' + (g.c === S.nosso || g.f === S.nosso ? ' nos' : '') + '">' + l(g.c) + '<b>' + (g.gc < 0 ? 'x' : g.gc + ' x ' + g.gf + (g.pen ? ' (' + g.pen[0] + '-' + g.pen[1] + ')' : '')) + '</b>' + l(g.f) + '</div>'; };
    // o mata-mata (e, na Intercontinental, o caminho inteiro, com o que ainda falta)
    function htmlChave(S) {
      const C = S.C, out = []; C.plano.forEach((l, fi) => { if (l === 'g') return; const F = C.fases[fi]; if (!F && S.tipo !== 'inter') return; const K0 = C.K || {}, falta = !F ? ({ d: [[K0.sa, K0.na]], f: [[C.fem ? null : K0.eu, null]], v: [[K0.af, null]], s: C.ano % 2 ? [[K0.eu, K0.sa], [K0.na, null]] : [[K0.na, K0.sa], [K0.eu, null]], b: [[K0[C.seg], null]] }[l] || [[null, null]]).map(([c, f]) => ({ c, f, gc: -1, gf: -1 })) : F; out.push('<div class="lvCard"><h3>' + escH(nomeFase(S, fi)) + '</h3>' + falta.filter((g) => !g.t3).map((g) => linha(S, g)).join('') + (falta.some((g) => g.t3) ? '<h3>' + escH(T(MCL.FASE.t3)) + '</h3>' + falta.filter((g) => g.t3).map((g) => linha(S, g)).join('') : '') + '</div>'); });
      return out.length ? '<div class="lvOpc">' + (S.tipo === 'inter' ? out : out.reverse()).join('') + '</div>' : '<p class="lvMsg">' + escH(T(TX.adef)) + '</p>';
    }
    const caixa = (S, titulo, corpo, voltar) => tela('<div class="lvCaixa ' + S.tipo + '">' + top1(S.tipo)(titulo, voltar) + corpo + '</div>');
    async function verTabela(S, aba) {
      const ABAS = S.tipo === 'inter' ? [T(TX.cam)] : [T('Grupos'), T('Mata-mata')]; let a = aba != null ? aba : S.tipo === 'inter' ? 0 : S.C.class ? 1 : 0;
      for (;;) { const r = await escolha(caixa(S, nomeDe(S.tipo) + ' · ' + nomePais(S.sede), (ABAS.length > 1 ? '<div class="lvAbas">' + ABAS.map((x, i) => '<button type="button" class="pxBtn' + (i === a ? ' on' : '') + '" data-a="aba' + i + '">' + escH(x) + '</button>').join('') + '</div>' : '') + (S.tipo === 'mclub' && a === 0 ? htmlGrupos(S) : htmlChave(S)))); if (r.a.startsWith('aba')) { a = Number(r.a.slice(3)); continue; } return; }
    }
    // depois do sorteio: quem está no Mundial e por qual vaga
    async function telaSorteio(S) {
      const C = S.C, li = (k) => '<li' + (k === S.nosso ? ' class="nos"' : '') + '><span class="mcN"><img src="' + urlT(k) + '" alt="">' + escH(nomeT(k)) + '</span><small>' + escH(C.como && C.como[k] ? (C.como[k][1] === 'camp' ? Tf(TX.camp, C.como[k][2].join(', ')) : T(C.como[k][1] === 'sede' ? MCL.COMO.sede : TX.rank)) : nomePais(U().paisDe(k))) + '</small></li>';
      const cont = MCL.ORDEM.map((c) => [c, C.times.filter((k) => (C.como && C.como[k] ? C.como[k][0] === c : confK(k) === c))]).filter((x) => x[1].length), sd = C.como ? C.times.filter((k) => C.como[k] && C.como[k][0] === 'sede') : [];
      const corpo = S.tipo === 'inter' ? '<div class="lvOpc"><div class="lvCard lvMeu"><h3>' + escH(T(TX.vagas)) + '</h3><ul class="lvLista">' + MCL.ORDEM.filter((c) => C.K[c]).map((c) => '<li' + (C.K[c] === S.nosso ? ' class="nos"' : '') + '><span class="mcN"><img src="' + urlT(C.K[c]) + '" alt="">' + escH(nomeT(C.K[c])) + '</span><small>' + escH(T(MCL.CONT_NOME[c])) + '</small></li>').join('') + '</ul></div><div>' + htmlChave(S) + '</div></div>'
        : '<div class="lvOpc">' + (C.grupos ? C.grupos.map((G, gi) => [G, gi]).sort((x, y) => (x[0].includes(S.nosso) ? -1 : y[0].includes(S.nosso) ? 1 : x[1] - y[1])).map(([G, gi]) => '<div class="lvCard' + (G.includes(S.nosso) ? ' lvMeu' : '') + '"><h3>' + escH(Tf('Grupo {0}', MCL.LETRAS[gi])) + '</h3><ul class="lvLista">' + G.map(li).join('') + '</ul></div>').join('') : cont.map(([c, L]) => '<div class="lvCard"><h3>' + escH(T(MCL.CONT_NOME[c])) + '</h3><ul class="lvLista">' + L.map(li).join('') + '</ul></div>').join('') + (sd.length ? '<div class="lvCard"><ul class="lvLista">' + sd.map(li).join('') + '</ul></div>' : '')) + '</div>';
      await escolha(caixa(S, S.tipo === 'inter' ? nomeDe('inter') : T(TX.sorteio), '<p class="lvSub">' + escH(Tf('Sede: {0}', nomePais(S.sede))) + '</p>' + corpo + '<div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="ok">' + escH(T('Continuar')) + '</button></div>', false));
    }
    // começar um novo: o clube e, no Mundial, o país-sede
    async function comecar(tipo) {
      const k = await K.escolherTime(T('Escolha o seu time'), K.grupos(), null, T(tipo === 'inter' ? TX.escI : TX.escM)); if (!k) return null; let sede = null;
      if (tipo === 'mclub') {
        const L = MCL.SEDES[FG() ? 'F' : 'M'], r = await escolha(tela('<div class="lvCaixa mclub">' + top1(tipo)(T(TX.sedeT)) + '<p class="lvSub">' + escH(T(TX.sedeS)) + '</p><div class="lvTimes"><button type="button" class="pxBtn lvTime" data-k="__s"><b>' + escH(T('Sortear')) + '</b></button>' + L.map((p) => '<button type="button" class="pxBtn lvTime" data-k="' + p + '"><img src="' + bandeira(p) + '" alt="" style="height:32px;width:48px;object-fit:contain"><b>' + escH(nomePais(p)) + '</b></button>').join('') + '</div></div>'));
        if (r.a === 'voltar' || !r.k) return null; sede = r.k === '__s' ? L[Math.floor(Math.random() * L.length)] : r.k;
      }
      const S = novo(tipo, k, sede); K.salvar(tipo, S); await telaSorteio(S); return S;
    }
    const resumo = (S) => { const p = S.fim ? null : MC.jogoDe(S.C, S.nosso); return nomeDe(S.tipo) + ' · ' + nomeT(S.nosso) + ' · ' + (p ? nomeFase(S, p.fi, p.g) : T('encerrada')); };
    async function hub(S) {
      S0 = S; const tipo = S.tipo;
      for (;;) {
        if (S.fim) { const a = await K.fimDoTorneio(S, tipo); if (a === 'novo') { K.salvar(tipo, null); return K.modoTorneio(tipo); } return; }
        const J = jogo(S); if (!J) { avancar(S); K.salvar(tipo, S); if (!S.fim) return; continue; }
        const kc = J.casa ? J.a : J.b, kf = J.casa ? J.b : J.a, l = letra(S, J.fi), gi = grupoDe(S, S.nosso), lado = (k) => '<div><img src="' + urlT(k) + '" alt=""><b>' + escH(nomeT(k)) + '</b><span class="lvTag neutro">' + escH(T(MCL.CONT_NOME[confK(k)])) + '</span></div>';
        const el = caixa(S, nomeDe(tipo) + ' · ' + nomeT(S.nosso), '<p class="lvSub">' + escH((J.neutro ? Tf('Sede: {0}', nomePais(S.sede)) + ' · ' : '') + J.info) + '</p><div class="lvCard"><h3>' + escH(T('Próximo jogo')) + '</h3><div class="lvVs">' + lado(kc) + '<div class="x">x</div>' + lado(kf) + '</div><p style="text-align:center">' + escH(K.nomeEstadio(J.modelo)) + '</p></div>' +
          '<div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="jogar">' + escH(T(K.pausa() && K.pausa().tipo === tipo ? 'Continuar o 2º tempo' : 'Próximo jogo')) + '</button></div>' + (l === 'g' ? htmlGrupo(S, gi) : '') + (tipo === 'inter' ? htmlChave(S) : '') +
          '<div class="lvBtns">' + (tipo === 'mclub' ? '<button type="button" class="pxBtn" data-a="gru">' + escH(T('Grupos')) + '</button><button type="button" class="pxBtn" data-a="ko">' + escH(T('Mata-mata')) + '</button>' : '') + '<button type="button" class="pxBtn" data-a="art">' + escH(T('Artilharia')) + '</button><button type="button" class="pxBtn" data-a="des">' + escH(T('Cartões e desfalques')) + '</button></div>');
        const r = await escolha(el); if (r.a === 'voltar') return; if (r.a === 'jogar') { await K.jogarDoTorneio(S, tipo); S0 = S; continue; } if (r.a === 'gru') await verTabela(S, 0); if (r.a === 'ko') await verTabela(S, 1); if (r.a === 'art') await K.verArtilharia(S); if (r.a === 'des') await K.verDesfalques(S, J.b);
      }
    }
    // o cartão do pós-jogo: a rodada do grupo ou o que veio do mata-mata
    function extra(S, J) {
      const C = S.C, l = letra(S, J.fi), prox = S.fim ? null : MC.jogoDe(C, S.nosso);
      if (l === 'g') { const gi = J.mg.g, cl = MC.tabela(C, gi), pos = cl.findIndex((x) => x.k === S.nosso) + 1; return htmlGrupo(S, gi) + '<div class="lvCard"><h3>' + escH(Tf('A rodada · você está em {0}º ({1} pts)', pos, cl[pos - 1].p)) + '</h3>' + C.fases[J.fi].filter((g) => g.g === gi).map((g) => linha(S, g)).join('') + '</div>' + (C.class ? '<div class="lvCard"><h3>' + escH(T('Fase de grupos')) + '</h3><p>' + escH(T(prox ? TX.passa : TX.foraG)) + '</p></div>' : ''); }
      const tx = J.mg.t3 ? T(C.terceiro === S.nosso ? TX.terc : TX.quar) : S.campeao === S.nosso ? T('CAMPEÕES!') : prox ? T('Classificados para a próxima fase!') : J.mg.final ? T(TX.vice) : T('Eliminados da copa.'); return '<div class="lvCard"><h3>' + escH(nomeDe(S.tipo) + ' · ' + J.comp.fase) + '</h3><p>' + escH(tx) + '</p>' + (prox && !J.mg.t3 ? '<p>' + escH(T(TX.proxT) + ': ' + nomeFase(S, prox.fi, prox.g)) + '</p>' + linha(S, prox.g) : '') + '</div>';
    }
    function campanha(S) {
      const C = S.C; if (S.campeao === S.nosso) return T('O seu time é o campeão!'); if (C.terceiro === S.nosso) return T(TX.terc); if (C.vice === S.nosso) return T(TX.vice); let ult = -1; C.fases.forEach((F, fi) => { if (F.some((g) => (g.c === S.nosso || g.f === S.nosso) && g.gc >= 0)) ult = fi; }); if (ult < 0) return '';
      if (letra(S, ult) === 'g') return Tf(TX.grupo, MC.tabela(C, grupoDe(S, S.nosso)).findIndex((x) => x.k === S.nosso) + 1); const g = C.fases[ult].find((x) => x.c === S.nosso || x.f === S.nosso); return g.t3 ? T(TX.quar) : Tf(TX.caiu, nomeFase(S, ult, g));
    }
    // a final: quem jogou e onde (para montar o estádio da festa)
    const final = (S) => { const C = S.C, fi = C.fases.length - 1, g = (C.fases[fi] || []).find((x) => x.final), e = g && MC.estadioDe(C, fi, g, S.estadios); return g ? { c: g.c, f: g.f, neutro: e ? e.m : '' } : null; };
    return { MC, novo, avancar, jogo, registrar, extra, hub, comecar, verTabela, resumo, campanha, final, telaSorteio, nomeDe, trofeu: (t) => (t === 'inter' ? 'inter' : 'mclub'), galaT: (t) => T(t === 'inter' ? TX.premI : TX.premM), saudacao: () => T(TX.boa), desc: (t) => (t === 'inter' ? (FG() ? TX.dInterF : TX.dInter) : FG() ? TX.dMcF : TX.dMc) };
  }
  window.MundialLivre = { criar, TX }; window.FutebolJS = window.FutebolJS || {};
  if (window.FutebolJS.registrarFase) window.FutebolJS.registrarFase({ id: 'mundialLivre', nome: 'Os Mundiais de clubes na partida livre', nucleoMinimo: '8.0', iniciar: async () => {}, criar });
})();
