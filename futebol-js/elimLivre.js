/* =====================================================================
   FUTEBOL JS · elimLivre.js · (9.9.0, pedido do Herick) AS ELIMINATÓRIAS DA COPA NA PARTIDA LIVRE
   ---------------------------------------------------------------------
   - Quem usa: o livre.js (partida livre > Seleções > Eliminatórias), do mesmo jeito que o mundialLivre.js: criar(K) devolve comecar, hub, jogo, registrar, extra, verTabela, resumo...
   - Escolhe a seleção (as 92), joga o grupo do continente dela (6, 10 ou 18 rodadas, turno e returno), a repescagem se cair nela e, classificada, pode abrir a Copa do Mundo com as
     48 que passaram (K.copaCom). As regras e as vagas são as do selecoesMais.js (EL), as mesmas do modo história.
   - Save: no lugar 'elims' dos salvos da partida livre: { tipo: 'elims', v: 1, nosso, conf, E (o estado do EL), r (a rodada), fase: 'g' | 'rep' | 'fim', P (a repescagem), dir (as que passaram), passou }.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const TX = {
    nome: X('Eliminatórias', 'Qualifiers', 'Eliminatorias', 'Qualificazioni', 'Éliminatoires'), rep: X('Repescagem da Copa', 'World Cup play-off', 'Repechaje mundialista', 'Spareggio mondiale', 'Barrages du Mondial'),
    CONMEBOL: X('Eliminatórias da América do Sul', 'South American qualifiers', 'Eliminatorias sudamericanas', 'Qualificazioni sudamericane', 'Éliminatoires d’Amérique du Sud'), UEFA: X('Eliminatórias da Europa', 'European qualifiers for the World Cup', 'Eliminatorias europeas', 'Qualificazioni europee ai Mondiali', 'Éliminatoires d’Europe'),
    CAF: X('Eliminatórias da África', 'African qualifiers', 'Eliminatorias africanas', 'Qualificazioni africane', 'Éliminatoires d’Afrique'), AFC: X('Eliminatórias da Ásia', 'Asian qualifiers', 'Eliminatorias asiáticas', 'Qualificazioni asiatiche', 'Éliminatoires d’Asie'),
    CONCACAF: X('Eliminatórias da América do Norte', 'North American qualifiers', 'Eliminatorias de Norteamérica', 'Qualificazioni nordamericane', 'Éliminatoires d’Amérique du Nord'), OFC: X('Eliminatórias da Oceania', 'Oceania qualifiers', 'Eliminatorias de Oceanía', 'Qualificazioni oceaniche', 'Éliminatoires d’Océanie'),
    esc: X('Escolha a sua seleção', 'Choose your national team', 'Elige tu selección', 'Scegli la tua nazionale', 'Choisis ta sélection'), sub: X('Jogue as eliminatórias do continente dela por uma vaga na Copa do Mundo.', 'Play its continent’s qualifiers for a place at the World Cup.', 'Juega las eliminatorias de su continente por un lugar en el Mundial.', 'Gioca le qualificazioni del suo continente per un posto ai Mondiali.', 'Joue les éliminatoires de son continent pour une place au Mondial.'),
    rod: X('Rodada {0} de {1}', 'Round {0} of {1}', 'Fecha {0} de {1}', 'Giornata {0} di {1}', 'Journée {0} sur {1}'), semi: X('Semifinal da repescagem', 'Play-off semi-final', 'Semifinal del repechaje', 'Semifinale dello spareggio', 'Demi-finale des barrages'), dec: X('Decisão da vaga', 'Play-off final', 'Final por el cupo', 'Finale per il posto', 'Finale pour la qualification'),
    zD: X('vai direto à Copa', 'goes straight to the World Cup', 'va directo al Mundial', 'va direttamente ai Mondiali', 'qualification directe'), zM: X('os melhores também passam', 'the best ones also qualify', 'los mejores también pasan', 'passano anche le migliori', 'les meilleures passent aussi'), zR: X('briga pela repescagem', 'in the play-off race', 'pelea por el repechaje', 'in corsa per lo spareggio', 'en course pour les barrages'),
    sim: X('A sua seleção está na Copa do Mundo!', 'Your national team is going to the World Cup!', '¡Tu selección está en el Mundial!', 'La tua nazionale va ai Mondiali!', 'Ta sélection va au Mondial !'), nao: X('A sua seleção ficou fora da Copa do Mundo.', 'Your national team missed out on the World Cup.', 'Tu selección quedó fuera del Mundial.', 'La tua nazionale è fuori dai Mondiali.', 'Ta sélection ne va pas au Mondial.'),
    vaiRep: X('A vaga vai ser decidida na repescagem.', 'The place will be decided in the play-off.', 'El cupo se define en el repechaje.', 'Il posto si decide allo spareggio.', 'La place se jouera en barrages.'), vaiDec: X('Vitória! Agora é a decisão da vaga.', 'A win! Now for the play-off final.', '¡Victoria! Ahora, la final por el cupo.', 'Vittoria! Ora la finale per il posto.', 'Victoire ! Place à la finale.'),
    copa: X('Jogar a Copa do Mundo', 'Play the World Cup', 'Jugar el Mundial', 'Gioca i Mondiali', 'Jouer le Mondial'), tab: X('Grupos', 'Groups', 'Grupos', 'Gironi', 'Groupes'), cls: X('As classificadas', 'The qualified teams', 'Las clasificadas', 'Le qualificate', 'Les qualifiées'),
    troca: X('Você já tem uma Copa do Mundo salva. Começar esta no lugar dela?', 'You already have a saved World Cup. Start this one instead?', 'Ya tienes un Mundial guardado. ¿Empezar este en su lugar?', 'Hai già un Mondiale salvato. Iniziare questo al suo posto?', 'Tu as déjà un Mondial sauvegardé. Commencer celui-ci à sa place ?'),
  };
  // K: o que o livre.js empresta (as telas, a escolha, o jogo, a simulação) · SM: o selecoes.js
  function criar(K) {
    const { T, Tf, escH, tela, topo, escolha, urlT, nomeT, siglaT, SBD } = K, SM = K.SM, EL = SM.EL, forca = (k) => (SBD.TIME_DE[k] ? SBD.TIME_DE[k].ov : 0.3), TIPO = 'elims';
    const caixa = (tit, corpo) => tela('<div class="lvCaixa">' + topo(tit) + corpo + '</div>'), simS = (S) => (a, b) => K.simularJogo(S, a, b, false);
    const quieto = (a, b) => { const d = (forca(a) - forca(b)) * 0.3; return SBD._t.simularPlacar(a, b, 1 + d, 1 - d); }, pen = (a, b) => SBD._t.penaltis(a, b);
    const nR = (S) => EL.nRod(S.E), meuG = (S) => S.E.g.findIndex((G) => G.includes(S.nosso)), timesDe = (c) => SM.LISTA.filter((t) => t.conf === c).map((t) => t.k);
    function novo(k) {
      const conf = SM.CONF(k); return { tipo: TIPO, v: 1, fem: K.fem() ? 1 : 0, nosso: k, conf, E: EL.nova(conf, timesDe(conf), forca, Math.random), r: 0, fase: 'g', P: null, dir: null, passou: false, times: timesDe(conf), est: {}, fichas: {}, jogosNosso: 0, campeao: null, fora: false, fim: false, hist: [], sem: (Math.random() * 1e9) >>> 0, criado: Date.now() };
    }
    async function comecar() {
      const ET = await K.telasNovas(), k = ET ? await ET.um({ lista: 'sel', times: SM.LISTA.map((t) => t.k), titulo: TX.esc, sub: TX.sub }) : await K.escolherTime(T(TX.esc), K.gruposSel(), null, T(TX.sub)); if (!k) return null;
      const S = novo(k); K.salvar(TIPO, S); return S;
    }
    // o jogo dele agora, no formato do livre.js (g: o do grupo · ko: o da repescagem)
    function jogo(S) {
      if (S.fim) return null; const base = { a: S.nosso, campo: 'serieA', S, telao: T(S.fase === 'rep' ? TX.rep : TX.nome).toUpperCase() };
      if (S.fase === 'g') {
        const g = EL.jogoDe(S.E, S.nosso, S.r); if (!g) return null; const casa = g.c === S.nosso, b = casa ? g.f : g.c, info = (S.E.g.length > 1 ? Tf('Grupo {0}', SM.copa.LETRAS[g.gi]) + ' · ' : '') + Tf(TX.rod, S.r + 1, nR(S));
        return Object.assign(base, { b, casa, neutro: false, modelo: SM.estadioDe(casa ? S.nosso : b), rodada: S.r, g, fogos: false, comp: { tipo: 'liga', nome: T(TX[S.conf]), rodada: S.r + 1, fase: S.E.g.length > 1 ? Tf('Grupo {0}', SM.copa.LETRAS[g.gi]) : '', mataMata: false }, info });
      }
      const q = EL.jogoRep(S.P, S.nosso); if (!q) return null; const casa = q.g[0] === S.nosso, b = casa ? q.g[1] : q.g[0], fase = T(q.fase === 's' ? TX.semi : TX.dec);
      return Object.assign(base, { b, casa, neutro: true, modelo: SM.estadioDe(['sel_mex', 'sel_usa', 'sel_esp', 'sel_eng'].find((x) => x !== S.nosso && x !== b)), rodada: 100, ko: q.g, repF: q.fase, fogos: q.fase === 'f', comp: { tipo: 'copa', nome: T(TX.rep), rodada: 0, fase, mataMata: true, prorroga: true /* (9.10.0) */, jogo: 'unico', placarIda: null }, info: fase });
    }
    // acabou a fase de grupos: os outros continentes são simulados agora, e sai quem passou direto e quem vai à repescagem
    function fecharGrupos(S) {
      const dir = [], rep = []; for (const c of ['CONMEBOL', 'UEFA', 'CAF', 'AFC', 'CONCACAF', 'OFC']) { const E = c === S.conf ? S.E : EL.nova(c, timesDe(c), forca, Math.random); if (E !== S.E) EL.simular(E, 99, quieto); const Q = EL.classificados(E); dir.push(...Q.dir); rep.push(...Q.rep); }
      S.dir = dir; S.P = EL.novaRep(rep, forca); if (dir.includes(S.nosso)) S.passou = true; S.fase = !S.passou && rep.includes(S.nosso) ? 'rep' : 'fim';
      if (S.fase === 'rep') { if (!EL.jogoRep(S.P, S.nosso)) EL.simularRep(S.P, 's', quieto, pen); } else { EL.simularRep(S.P, 's', quieto, pen); EL.simularRep(S.P, 'f', quieto, pen); S.fim = true; }
    }
    function registrar(S, J, pl, pn) {
      if (J.g) { EL.marcar(S.E, J.g.i, pl[0], pl[1]); EL.simular(S.E, S.r, simS(S)); S.r++; if (S.r >= nR(S)) fecharGrupos(S); return; }
      const q = EL.jogoRep(S.P, S.nosso), g = q.g; g[2] = pl[0]; g[3] = pl[1]; if (pl[0] === pl[1]) g[4] = pn ? (J.casa ? pn.slice() : [pn[1], pn[0]]) : pen(g[0], g[1]); J.pen = g[4]; const v = EL.venceRep(g) === S.nosso;
      EL.simularRep(S.P, q.fase, quieto, pen); if (v && q.fase === 's') return; EL.simularRep(S.P, 'f', quieto, pen); S.passou = v; S.fim = true; S.fase = 'fim';
    }
    const cor = { 1: '#3f9d2a', 2: '#2a7ad6' }, legenda = (S) => { const R = EL.REGRA[S.conf]; return '<p class="lvLeg"><i style="background:' + cor[1] + '"></i>' + escH(T(TX.zD)) + (R.mais || R.rep ? '<i style="background:' + cor[2] + '"></i>' + escH(T(R.mais ? TX.zM : TX.zR)) : '') + '</p>'; };
    function htmlGrupo(S, gi) {
      const cl = EL.tabela(S.E, gi); return '<div class="lvCard"><h3>' + escH(S.E.g.length > 1 ? Tf('Grupo {0}', SM.copa.LETRAS[gi]) : T(TX[S.conf])) + '</h3><table class="lvTab"><tr><th>#</th><th style="text-align:left">' + escH(T('Seleção')) + '</th><th>P</th><th>J</th><th>SG</th></tr>' +
        cl.map((x, i) => { const z = EL.zona(S.E, gi, i); return '<tr class="' + (x.k === S.nosso ? 'nos ' : '') + (z === 1 ? 'z1' : z === 2 ? 'z2' : '') + '"><td>' + (i + 1) + '</td><td class="n"><img src="' + urlT(x.k) + '" alt="">' + escH(nomeT(x.k)) + '</td><td><b>' + x.p + '</b></td><td>' + x.j + '</td><td>' + (x.gp - x.gc) + '</td></tr>'; }).join('') + '</table></div>';
    }
    async function verTabela(S) { const m = meuG(S), L = S.E.g.map((G, i) => i).sort((a, b) => (a === m ? -1 : b === m ? 1 : a - b)); await escolha(caixa(T(TX[S.conf]), '<div class="lvOpc">' + L.map((i) => htmlGrupo(S, i)).join('') + '</div>' + legenda(S))); }
    const linha = (a, b, x, y, pn, S) => '<div class="lvJogo' + (a === S.nosso || b === S.nosso ? ' nos' : '') + '"><span><img src="' + urlT(a) + '" alt="">' + escH(siglaT(a)) + '</span><b>' + (x < 0 ? 'x' : x + ' x ' + y + (pn ? ' (' + pn[0] + '-' + pn[1] + ')' : '')) + '</b><span>' + escH(siglaT(b)) + '<img src="' + urlT(b) + '" alt=""></span></div>';
    const htmlRep = (S) => '<div class="lvCard"><h3>' + escH(T(TX.rep)) + '</h3>' + S.P.s.concat(S.P.f || []).map((g) => linha(g[0], g[1], g[2], g[3], g[4], S)).join('') + '</div>';
    function extra(S, J) {
      if (!J.g) return htmlRep(S) + '<div class="lvCard"><p>' + escH(T(S.fim ? (S.passou ? TX.sim : TX.nao) : TX.vaiDec)) + '</p></div>';
      const r = J.rodada; return htmlGrupo(S, J.g.gi) + '<div class="lvCard"><h3>' + escH(Tf(TX.rod, r + 1, nR(S))) + '</h3>' + EL.jogos(S.E).filter((g) => g.r === r && g.gi === J.g.gi).map((g) => linha(g.c, g.f, g.gc, g.gf, null, S)).join('') + '</div>' + (S.fase !== 'g' ? '<div class="lvCard"><p>' + escH(T(S.fase === 'rep' ? TX.vaiRep : S.passou ? TX.sim : TX.nao)) + '</p></div>' : '');
    }
    const resumo = (S) => T(TX[S.conf]) + ' · ' + nomeT(S.nosso) + ' · ' + (S.fim ? T('encerrada') : S.fase === 'rep' ? T(TX.rep) : Tf(TX.rod, S.r + 1, nR(S)));
    async function telaFim(S) {
      const cls = S.dir.concat(EL.passouRep(S.P) || []);
      for (;;) {
        const el = caixa(T(TX[S.conf]) + ' · ' + T('Fim'), '<div class="lvVs"><div><img src="' + urlT(S.nosso) + '" alt="" style="width:72px;height:72px"><b>' + escH(nomeT(S.nosso)) + '</b></div></div><p class="lvMsg" style="text-align:center">' + escH(T(S.passou ? TX.sim : TX.nao)) + '</p>' +
          '<div class="lvBtns">' + (S.passou ? '<button type="button" class="pxBtn pxPrim" data-a="copa">' + escH(T(TX.copa)) + '</button>' : '') + '<button type="button" class="pxBtn" data-a="gru">' + escH(T(TX.tab)) + '</button><button type="button" class="pxBtn" data-a="art">' + escH(T('Artilharia')) + '</button><button type="button" class="pxBtn' + (S.passou ? '' : ' pxPrim') + '" data-a="novo">' + escH(T('Começar um novo')) + '</button></div>' +
          htmlGrupo(S, meuG(S)) + htmlRep(S) + '<div class="lvCard"><h3>' + escH(T(TX.cls)) + ' · ' + cls.length + '</h3><p>' + cls.map((k) => '<img src="' + urlT(k) + '" alt="' + escH(nomeT(k)) + '" title="' + escH(nomeT(k)) + '" style="width:26px;height:26px;image-rendering:pixelated;margin:2px">').join('') + '</p></div>');
        const r = await escolha(el); if (r.a === 'voltar') return 'voltar'; if (r.a === 'novo') return 'novo'; if (r.a === 'gru') await verTabela(S); if (r.a === 'art') await K.verArtilharia(S); if (r.a === 'copa') { if (await K.copaCom(S.nosso, cls, T(TX.troca))) return 'copa'; }
      }
    }
    async function hub(S) {
      for (;;) {
        if (S.fim) { const a = await telaFim(S); if (a === 'novo') { K.salvar(TIPO, null); return K.modoTorneio(TIPO); } return; }
        const J = jogo(S); if (!J) { if (S.fase === 'g') { EL.simular(S.E, S.r, simS(S)); S.r++; if (S.r >= nR(S)) fecharGrupos(S); } else { EL.simularRep(S.P, 'f', quieto, pen); S.fim = true; } K.salvar(TIPO, S); continue; }
        const kc = J.casa ? J.a : J.b, kf = J.casa ? J.b : J.a, lado = (k) => '<div><img src="' + urlT(k) + '" alt=""><b>' + escH(nomeT(k)) + '</b></div>';
        const el = caixa(T(S.fase === 'rep' ? TX.rep : TX[S.conf]) + ' · ' + nomeT(S.nosso), '<p class="lvSub">' + escH(J.info) + '</p><div class="lvCard"><h3>' + escH(T('Próximo jogo')) + '</h3><div class="lvVs">' + lado(kc) + '<div class="x">x</div>' + lado(kf) + '</div><p class="lvMsg">' + escH(K.nomeEstadio(J.modelo)) + '</p></div>' +
          '<div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="jogar">' + escH(T(K.pausa() && K.pausa().tipo === TIPO ? 'Continuar o 2º tempo' : 'Próximo jogo')) + '</button></div>' + (S.fase === 'rep' ? htmlRep(S) : htmlGrupo(S, meuG(S)) + legenda(S)) +
          '<div class="lvBtns"><button type="button" class="pxBtn" data-a="gru">' + escH(T(TX.tab)) + '</button><button type="button" class="pxBtn" data-a="art">' + escH(T('Artilharia')) + '</button><button type="button" class="pxBtn" data-a="des">' + escH(T('Cartões e desfalques')) + '</button></div>');
        const r = await escolha(el); if (r.a === 'voltar') return; if (r.a === 'jogar') { await K.jogarDoTorneio(S, TIPO); continue; } if (r.a === 'gru') await verTabela(S); if (r.a === 'art') await K.verArtilharia(S); if (r.a === 'des') await K.verDesfalques(S, J.b);
      }
    }
    return { novo, comecar, hub, jogo, registrar, extra, verTabela, resumo, nomeDe: () => T(TX.nome) };
  }
  window.FutebolJS.registrarFase({ id: 'elimLivre', nome: 'Eliminatórias na partida livre', nucleoMinimo: '9.9.0', iniciar: async () => {}, criar, TX });
})();
