/* =====================================================================================================================
   FUTEBOL JS · espectrosCenas.js · AS CENAS DOS ESPECTROS, NOS LUGARES DE VERDADE
   ---------------------------------------------------------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'espectrosCenas' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa: espectros.js (cena e quadro).
   - (8.18.0, pedido do Herick) SEM FAZ DE CONTA. O palco do Mestre de Clube, com 25 lugares que a carreira não tem, saiu daqui, e com ele os minijogos do pênalti, da moto e da corrida. Só
     existem dois lugares, os que o jogador já conhece:
       · O VESTIÁRIO do estádio, logo depois (ou antes) de um jogo dele: o.vest é a função que o serieb.js entrega (cenaTecnico), com a sala do vestiario.js, o técnico e quem jogou.
       · A CASA dele: na cidade grande, a sala dele de verdade (relacoes.js: emCasa); na cidadezinha, a calçada do prédio (naRua), quando ele já está ali.
   - cena(def, o): def = uma cena do espectrosTextos.js. o = { fatos (os números do save que entram nas falas), vest, colega (o nome guardado de uma conversa anterior), quadro(res) }.
     Devolve { op, colega } ou { erro: true } (não abriu) ou { espera: true } (o colega de antes não jogou hoje).
   - quadro(q): o quadro "Traço da história" com o que abriu e o que custou, por cima da cena.
   - DESEMPENHO: nada roda fora das cenas; os bonecos e a sala são de quem empresta e saem com eles. Não salva nada.
   ===================================================================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F', esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), raiz = () => document.getElementById('raizJogo') || document.body;
  // a frase no idioma e no gênero dele, com os fatos no lugar das marcas ({adv}, {nota}...)
  const t = (k, F) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? q[1] || q[0] : q[0]; } return F ? s.replace(/\{(\w+)\}/g, (m, c) => (F[c] == null ? m : String(F[c]))) : s; };
  const TX = {
    traco: X('Traço da história', 'Story trait', 'Rasgo de la historia', 'Tratto della storia', 'Trait de l’histoire'), cont: X('Continuar', 'Continue', 'Continuar', 'Continua', 'Continuer'),
    tor: X('Torcedor', 'Fan', 'Hincha', 'Tifoso', 'Supporter'), viz: X('Seu Alcimar', 'Mr. Alcimar', 'Don Alcimar', 'Signor Alcimar', 'Monsieur Alcimar'),
  };
  let api = null;
  const S = () => api.S(), dd = () => S().dados;

  function cssM() {
    if (document.getElementById('esMjCss')) return; const st = document.createElement('style'); st.id = 'esMjCss';
    st.textContent = '#esVir{position:absolute;inset:0;z-index:60;display:flex;align-items:flex-end;justify-content:center;padding:0 12px 12px;box-sizing:border-box;background:linear-gradient(180deg,rgba(8,5,2,.05),rgba(8,5,2,.72));font:600 14px/1.3 var(--font-body,sans-serif);color:#fff0c8;touch-action:none}#esVir .cx{width:min(640px,100%);max-height:100%;box-sizing:border-box;overflow:hidden;display:flex;flex-direction:column;background:rgba(42,18,6,.95);border:3px solid #f0a020;padding:11px 14px}#esVir .tt{flex:none;text-align:center;font:700 12px/1.1 var(--font-display,monospace);letter-spacing:.05em;color:#ffd98a}#esVir h2{flex:none;margin:4px 0 6px;display:flex;align-items:center;justify-content:center;gap:12px;font:700 22px/1.1 var(--font-display,monospace);color:#f7b84a;text-align:center;animation:esVira .5s cubic-bezier(.2,1.5,.4,1) both}#esVir .rl{flex:1 1 auto;min-height:0;overflow-y:auto;touch-action:pan-y;display:grid;gap:4px}#esVir .li{display:flex;gap:10px;align-items:flex-start;padding:4px 9px;background:rgba(255,240,200,.08)}#esVir .li i{flex:none;width:18px;height:18px;margin-top:0;display:grid;place-items:center;background:#5ae07a}#esVir .li.r i{background:#ff8a78}#esVir .cm{flex:none;align-self:center;margin-top:8px;min-width:190px;min-height:46px;box-sizing:border-box;background:#f0a020;color:#2a1206;border:3px solid #7a4a0a;font:700 14px/1 var(--font-display,monospace);cursor:pointer;touch-action:none}#esVir .cm:active{transform:translateY(2px)}@keyframes esVira{from{transform:scale(.6);opacity:0}}'
      + '@media(prefers-reduced-motion:reduce){#esVir h2{animation:none}}';
    document.head.appendChild(st);
  }
  const bipe = (f, d, v, tipo) => { try { const A = Som && Som.audio && !Som.mudo ? Som.audio.ctx : null; if (!A) return; const t0 = A.currentTime + 0.015, o = A.createOscillator(), g = A.createGain(); o.type = tipo || 'square'; o.frequency.setValueAtTime(f, t0); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v || 0.05, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t0 + d); o.connect(g); g.connect(A.destination); o.start(t0); o.stop(t0 + d + 0.02); } catch (e) { /* sem som */ } };

  // ============================================================================================ A CENA
  // as falas que valem agora: a condição é o nome de um fato (ex, cap, tr) ou '!' + o nome
  const valem = (L, F) => (L || []).filter((l) => !l[3] || (l[3][0] === '!' ? !F[l[3].slice(1)] : !!F[l[3]]));
  async function cena(def, o) {
    o = o || {}; const F = o.fatos || {}, res = { op: null, colega: null }, quadroDe = async (r) => { if (!o.quadro) return; const q = typeof o.quadro === 'function' ? await o.quadro(r) : o.quadro; if (q) await quadro(q); };
    if (def.quem) return casa(def, F, res, quadroDe);
    if (!o.vest) return { erro: true };
    const L = (l) => valem(l, F).map(([q, x, p]) => [q, t(x, F), p]), r = await o.vest({ antes: !!def.pre, colega: o.colega || null, falas: L(def.falas), ops: def.ops ? def.ops.map((x) => t(x, F)) : null, fim: (def.fim || []).map(L), aoFim: async (R) => { res.op = R.op; res.colega = R.colega; if (def.ops) aviso(); await quadroDe(res); } });
    if (!r) return Object.assign(res, { erro: true }); if (r.semColega) return { espera: true }; res.op = r.op; res.colega = r.colega; return res;
  }
  const aviso = () => { try { Mariposa.mostrar('historia'); } catch (e) { /* sem o aviso */ } };
  // quem veio: o João, a Rosa ou quem namora com ele (sem par, vem o João)
  function visitante(k) {
    const p = k === 'par' && api.parAtual ? api.parAtual() : null, m = dd().metro; if (p) return { id: p.id, nome: String(p.nome).split(' ')[0], fem: !!p.fem, mora: !!(m && m.ativa && m.parceiro === p.id) };
    return k === 'rosa' ? { id: 'rosa', nome: 'Rosa', fem: true, mora: false } : ((dd().modoCarreira || {}).comeco | 0) >= 1 && !(dd().futebol && dd().futebol.ligou) ? null : { id: 'joao', nome: 'João', fem: false, mora: false };
  }
  async function casa(def, F, res, quadroDe) {
    const R = S().rel, q = visitante(def.quem), m = dd().metro; if (!q) return { espera: true }; if (!R || !R._t) return { erro: true }; const PO = R._t.POSE; let fez = false;
    const roteiro = async (st) => {
      let n = 0; const falas = async (L) => { for (const [k, x, p] of valem(L, F)) { const eu = k === 'e', A = eu ? st.J : st.A; A.poseFn = PO[p] || PO.gesto; if (!eu && n % 2) st.rosto(); else st.dupla(); n++; await api.fala(eu ? 'jog' : st.voz, t(x, F)); (eu ? st.J : st.A).poseFn = PO.nada; } };
      st.dupla(); await Cena.esperar(500); await falas(def.falas);
      if (def.ops) { st.dupla(); Dialogo.esconder(); res.op = await Escolha.mostrar(t(def.ops[0], F), def.ops.slice(1).map((x) => t(x, F))); if (!(res.op >= 0 && res.op < 2)) res.op = 1; await falas([['e', def.ops[res.op + 1], res.op ? 'triste' : 'gesto']]); await falas((def.fim || [])[res.op]); aviso(); }
      Dialogo.esconder(); st.dupla(); await quadroDe(res); fez = true; await Cena.esperar(300);
    };
    await (m && m.ativa && !m.vila ? R.emCasa(q, roteiro, true) : R._t.naRua(q, roteiro)); return fez ? res : { erro: true };
  }
  // o quadro do traço: q = { tit, nome, ico, bom: [textos], ruim: [textos] }
  function quadro(q) { cssM(); return new Promise((ok) => { const EF = window.FutebolJS._efeitos, el = document.createElement('div'); el.id = 'esVir'; el.setAttribute('role', 'dialog'); const MA = '<svg width="10" height="10" viewBox="0 0 7 7" shape-rendering="crispEdges"><path d="M2.5 0h2v2.5h2.5v2h-2.5v2.5h-2v-2.5h-2.5v-2h2.5z" fill="#0c2414"/></svg>', ME = '<svg width="10" height="10" viewBox="0 0 7 7" shape-rendering="crispEdges"><path d="M0 2.5h7v2h-7z" fill="#3a0a04"/></svg>'; el.innerHTML = '<div class="cx"><div class="tt">' + esc(t(q.tit || TX.traco)) + '</div><h2>' + (EF ? EF.ico(q.ico || 'mascara', 26, '#f7b84a') : '') + '<span>' + esc(q.nome) + '</span></h2><div class="rl">' + (q.bom || []).map((x) => '<div class="li"><i>' + MA + '</i><span>' + esc(x) + '</span></div>').join('') + (q.ruim || []).map((x) => '<div class="li r"><i>' + ME + '</i><span>' + esc(x) + '</span></div>').join('') + '</div><button type="button" class="cm">' + esc(t(TX.cont)) + '</button></div>'; raiz().appendChild(el); if (Cena.interativo) Cena.interativo(); bipe(392, 0.18); setTimeout(() => bipe(587, 0.3), 150); const vai = () => { document.removeEventListener('keydown', tec, true); el.remove(); ok(); }, tec = (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); vai(); } }; document.addEventListener('keydown', tec, true); el.querySelector('.cm').onclick = () => { if (Som.clique) Som.clique(); vai(); }; }); }

  const mod = { id: 'espectrosCenas', nome: 'As cenas dos espectros', nucleoMinimo: '8.18.0', iniciar: async () => {}, ligar: (a) => { api = a; return mod; }, cena, quadro, t, _TX: TX, _casa: casa };
  window.FutebolJS = window.FutebolJS || {}; window.FutebolJS._espCenas = mod; if (window.FutebolJS.registrarFase) window.FutebolJS.registrarFase(mod);
})();
