/* =====================================================================================================================
   FUTEBOL JS · mestreAvisos.js · (8.12.0, pedido do Herick) MESTRE DE CLUBE: O QUE É NOVO E PARA ONDE CADA AVISO LEVA
   ---------------------------------------------------------------------------------------------------------------------
   - O PEDIDO: "quero que as coisas novas tenham notificações marcadas (tipo uma bolinha vermelha em cima, indicando que é ali)" e "pela central de
     notificações eu quero que possamos clicar e irmos direto para o que ela está dizendo".
   - Registrado com FutebolJS.registrarFase({ id: 'mestreAvisos' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa: mestre.js
     (o mapa e o cartão da semana) e mestrePaineis.js (as abas, as listas e os Recados). Os outros módulos usam pelo kit: K.novidade(chave, destino) e K.ir(destino).
   - UM DESTINO é { k: painel, aba, p: prédio (no painel 'pred'), id: jogador (a ficha) ou clube, foco: a chave do item que pisca na lista, filtro }.
     Exemplos: { k: 'elenco', id: 131 } · { k: 'mercado', aba: 'prop', foco: 'o:140' } · { k: 'pred', p: 'medico' } · { k: 'pred', p: 'ct', aba: 'obra' } · { k: 'tabela', aba: 'jogos' }
   - A BOLINHA nasce sozinha do estado do clube: itens() lista tudo o que pode ser novidade (jogador que chegou, proposta, achado, conta, oferta, jovem da
     base, nível novo de um prédio, nível liberado pela divisão, machucado, taça) com a chave e o destino. O que ainda não está em S.visto acende o
     caminho inteiro: a aba do rodapé ou o prédio, a aba do painel e o item. ver(chave) apaga; quem chama é o mestrePaineis.js, quando o item APARECE na tela.
   - OS RECADOS (M.msg) levam ao lugar pelo campo d do recado; sem ele, destino(m) deduz pelo texto, pelos nomes citados e pela categoria (os recados velhos).
   - SALVA: S.visto = { chave: 1 } (só as que ainda existem) e S.nov (as novidades dos outros módulos). Save antigo: tudo o que já existe nasce visto.
   ===================================================================================================================== */
(() => {
  'use strict';
  let K = null, M = null; const S = () => M.S;

  // ============================================================================================ AS NOVIDADES
  // (8.12.2) os avisos do Treino eram uma chave por semana ('t:12', 't:13'...), sem nada na tela para apagar: o número só subia. Agora é uma só ('t:rel', o relatório), e as velhas saem do save
  const velhos = () => { const s = S(); if (s && s.nov && s.nov.some((n) => /^t:\d/.test(n.c))) s.nov = s.nov.filter((n) => !/^t:\d/.test(n.c)); };
  function itens() {                                                     // { c: chave, d: destino, mudo: nasce visto, fixo: só some quando for resolvido }
    velhos(); const s = S(), L = [], p = (c, d, x) => L.push(Object.assign({ c, d }, x));
    if (M.faltam()) p('falta', { k: 'tatica', aba: 'time' }, { fixo: 1 });
    for (const j of s.jog) { if (j.cg != null && s.sem - j.cg < 12) p('j:' + j.id, { k: 'elenco', aba: 'time' }); if (j.l && M.tem('medico')) p('d:' + j.id + ':' + (j.l.tot || 0), { k: 'pred', p: 'medico', aba: 'geral' }); }
    for (const j of s.jovens) p('b:' + j.id, { k: 'elenco', aba: 'base' });
    for (const j of s.ach) p('a:' + j.id, { k: 'mercado', aba: 'achados' }); for (const o of s.ofV) p('o:' + o.id, { k: 'mercado', aba: 'prop' });
    for (const c of s.contas) p('c:' + c.id, { k: 'financas', aba: 'contas' }); for (const o of s.ofPat) p(chPat(o), { k: 'financas', aba: 'patro' }); for (const m of s.miss) p('g:' + m.id + m.t, { k: 'financas', aba: 'patro' }); for (const i of s.inv) p('i:' + i.n, { k: 'financas', aba: 'inv' });
    for (let i = 0; i < s.tacas.length; i++) p('z:' + i, { k: 'tabela', aba: 'hist' });
    const te = M.teto(); for (const k in M.PRED) { const n = s.pred[k]; p('x:' + k + ':' + n, { k: 'pred', p: k, aba: 'geral' }, n ? null : { mudo: 1 }); if (n < M.PRED[k].max) p('y:' + k + ':' + te, { k: 'pred', p: k, aba: 'obra' }, n ? null : { mudo: 1 }); }   // o nível novo do prédio e os níveis que a divisão liberou (terreno vazio não acende)
    for (const n of s.nov || []) p(n.c, n.d); return L;
  }
  const chPat = (o) => 'p:' + o.id + ':' + o.slot + ':' + (o.em || 0);
  const vis = () => S().visto || (S().visto = {});
  const novos = () => { const v = vis(); return itens().filter((i) => { if (i.mudo) v[i.c] = 1; return i.fixo || !v[i.c]; }); };
  const casa = (d, q) => d.k === q.k && (!q.aba || (d.aba || '') === q.aba) && (!q.p || d.p === q.p);
  // quantas novidades há naquele caminho: { k } (o painel), { k, aba } ou { k: 'pred', p, aba }. A base acende também o prédio dela
  function conta(q, N) { if (q.k === 'msgs') return S().cx.filter((m) => m.n).length; N = N || novos(); let n = N.filter((i) => casa(i.d, q)).length; if (q.k === 'pred' && q.p === 'base' && (!q.aba || q.aba === 'geral')) n += N.filter((i) => i.d.k === 'elenco' && i.d.aba === 'base').length; return n; }
  const nova = (c) => { const v = vis(); return !v[c] && itens().some((i) => i.c === c); };
  function ver(c) { const v = vis(); if (v[c]) return false; v[c] = 1; if (S().nov) S().nov = S().nov.filter((n) => n.c !== c); return true; }
  // o que não existe mais sai da lista guardada (chamado antes de gravar)
  function limpar() { const s = S(); if (!s) return; const tem = {}; for (const i of itens()) tem[i.c] = 1; for (const c in vis()) if (!tem[c]) delete s.visto[c]; if (s.nov) s.nov = s.nov.filter((n) => s.sem - (n.s || 0) < 12); }
  // clube novo: os prédios nascem vistos e as primeiras ofertas acendem. Save antigo: tudo visto e só os recados da última semana continuam novos
  function iniciar(novo) { const s = S(); if (s.visto) return; s.visto = {}; for (const i of itens()) if (!novo || /^[xy]:/.test(i.c)) s.visto[i.c] = 1; if (!novo) for (const m of s.cx) if (m.w < s.sem - 1) m.n = 0; }
  // uma novidade de outro módulo: K.novidade('t:rel', { k: 'tatica', aba: 'treino', foco: 't:rel' }). A chave PRECISA de um item com o mesmo data-nv na aba, senão nunca apaga
  function marcar(c, d) { const s = S(); s.nov = (s.nov || []).filter((n) => n.c !== c); s.nov.push({ c, d, s: s.sem }); delete vis()[c]; }

  // ============================================================================================ PARA ONDE CADA RECADO LEVA
  const porNome = (n) => (typeof n === 'string' ? S().jog.find((j) => j.n === n) : null), ficha = (n) => { const j = porNome(n); return j ? { k: 'elenco', aba: 'time', id: j.id } : null; };
  const CARGO_DE = { auxiliar: 'ct', goleiros: 'ct', defesa: 'ct', meio: 'ct', ataque: 'ct', medico: 'medico', fisio: 'medico', psicologo: 'medico', preparador: 'academia', olheiro: 'adm', comercial: 'adm', contador: 'adm' };
  const medico = (n) => { const j = porNome(n); if (j && !M.tem('medico')) return ficha(n); return { k: 'pred', p: 'medico', aba: 'geral', foco: j && j.l ? 'd:' + j.id + ':' + (j.l.tot || 0) : '' }; };
  const REGRA = {                                                        // pela frase do recado (a chave do M.TX): a é a lista de valores
    mAtraso: () => ({ k: 'financas', aba: 'contas' }), mQuitou: () => ({ k: 'financas', aba: 'banco' }), mProtesto: () => ({ k: 'financas', aba: 'ext' }), mAchou: () => ({ k: 'mercado', aba: 'achados' }),
    mClubeNao: (a) => ({ k: 'mercado', aba: 'clubes', id: a[0] && a[0].t, foco: 'n:' + a[1] }), mJogNao: () => ({ k: 'mercado', aba: 'clubes' }), mCheio: () => ({ k: 'elenco', aba: 'time' }), mSemCaixa: () => ({ k: 'financas', aba: 'resumo' }),
    mChegou: (a) => ficha(a[0]) || { k: 'elenco', aba: 'time' }, mProposta: (a) => { const j = porNome(a[1]), o = j && S().ofV.find((x) => x.j === j.id); return { k: 'mercado', aba: 'prop', foco: o ? 'o:' + o.id : 'o:0' }; }, mVoltou: (a) => ficha(a[0]) || { k: 'elenco', aba: 'time' }, mLesTreino: (a) => medico(a[0]), mLesJogo: (a) => medico(a[0]),
    mObra: (a) => ({ k: 'pred', p: (a[0] || {}).p || 'estadio', aba: 'geral' }), mPatSaiu: () => ({ k: 'financas', aba: 'patro' }), mOferta: (a) => { const o = S().ofPat.find((x) => x.id === (a[0] || {}).m); return { k: 'financas', aba: 'patro', foco: o ? chPat(o) : 'p:0' }; },
    mProfSaiu: () => ({ k: 'pred', p: 'adm', aba: 'equipe' }), mVoltaEmp: (a) => ficha(a[0]) || { k: 'elenco', aba: 'time' }, mBemVindo: () => ({ k: 'pred', p: 'estadio', aba: 'geral' }),
  };
  let porTx = null;
  function destino(m) {
    if (m.d) return m.d; if (!porTx) { porTx = {}; for (const k in REGRA) if (M.TX[k]) porTx[M.TX[k]] = REGRA[k]; }
    const a = m.a || [], f = porTx[m.t]; if (f) return f(a);
    if (m.c === 'medico') { const j = porNome(a[0]); return j && !j.l ? ficha(a[0]) : medico(a[0]); } if (m.c === 'patro') return { k: 'financas', aba: 'patro' };
    for (const v of a) { const q = ficha(v); if (q) return q; if (v && v.p) return { k: 'pred', p: v.p, aba: 'geral' }; if (v && v.t && m.c === 'mercado') return { k: 'mercado', aba: 'clubes', id: v.t }; }
    return { dinheiro: { k: 'financas', aba: 'ext' }, mercado: { k: 'mercado', aba: 'prop' }, obra: { k: 'pred', p: 'adm', aba: 'geral' }, equipe: { k: 'pred', p: 'adm', aba: 'equipe' }, elenco: { k: 'elenco', aba: 'time' }, treino: { k: 'tatica', aba: 'treino' }, torcida: { k: 'pred', p: 'imprensa', aba: 'geral' }, imprensa: { k: 'pred', p: 'imprensa', aba: 'geral' } }[m.c] || { k: 'tabela', aba: 'tab' };
  }
  const bola = (n, cls) => (n ? '<i class="meBola ' + (cls || '') + '">' + (n > 1 ? Math.min(99, n) : '') + '</i>' : '');   // o número só aparece quando há mais de um

  window.FutebolJS.registrarFase({ id: 'mestreAvisos', nome: 'Mestre de Clube (novidades)', nucleoMinimo: '8.12.0', iniciar: async () => {}, ligar: (k) => { K = k; M = k.M; void K; }, itens, novos, conta, nova, ver, limpar, comecar: iniciar, marcar, destino, bola, chPat, CARGO_DE });
})();
