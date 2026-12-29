/* =====================================================================================================================
   FUTEBOL JS · mestreImprensa.js · (8.5.0, pedido do Herick) MESTRE DE CLUBE: AS COLETIVAS
   ---------------------------------------------------------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'mestreImprensa' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa: mestre.js
     (apresentar() antes de a semana andar, depoisDoJogo() depois do cartão) e mestreJogo.js (antesDoJogo(J)). As perguntas: mestrePerguntas.js.
   - O PEDIDO: "quando a gente contrate jogadores novos, a gente tem que fazer uma coletiva com aqueles jogadores (...) se o jogador for ruim, eles
     darem essas alfinetadas"; "se a gente deixar um jogador bom no banco, eles perguntarem por que, se a gente perdeu o jogo".
   - TRÊS COLETIVAS: a APRESENTAÇÃO (obrigatória: a foto com a camisa e a mesa com até 3 reforços), DEPOIS DO JOGO (só quando aconteceu algo que
     vale pergunta, com um intervalo entre elas) e ANTES DO JOGO grande (clássico, decisão, briga pela ponta).
   - QUEM VAI (porta): o presidente responde tudo; o auxiliar vai sozinho e responde do jeito dele (o traço escolhe a postura, com 60% do efeito);
     os dois dividem (o campo com o auxiliar, o clube com o presidente); ou só uma nota, e a imprensa não gosta (S.imp).
   - A RESPOSTA é um botão com o ícone e o nome da postura e, embaixo, os ícones do que ela mexe (+ ou −). O que foi dito aparece na fala.
   - A MANCHETE: a resposta que mais pesou vira capa de jornal (S.manch guarda as 6 últimas; o painel da imprensa mostra). Promessa vai para S.prom.
   - (8.15.0) O MICROFONE é o do vestiario.js (o cabo por dentro do punho); quem pergunta fica de pé no canto da frente, estende o braço para quem responde, e os outros esperam a vez.
   - Repórteres e emissoras são os do imprensa.js (paródias, por país). Desempenho: a cena é a sala de imprensa do mestreCenas.js, até 5 na mesa.
   - (8.23.0, pedido do Herick) Cada resposta mexe na inspiração e no clima (M.repercute), e a manchete mostra a chance de vencer o próximo jogo de antes e a de agora.
   ===================================================================================================================== */
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pk = (l) => l[Math.floor(Math.random() * l.length)], PI = Math.PI;
  let K = null, M = null, CE = null, VI = null, IM = null, VS = null, PQ = null, FA = null; const S = () => M.S, esc = (t) => K.esc(t);

  // as posturas: [o ícone, o nome]
  const PT = {
    pro: ['escudo', X('Proteger', 'Protect', 'Proteger', 'Proteggere', 'Protéger')], sin: ['olho', X('Ser sincero|Ser sincera', 'Be honest', 'Ser sincero|Ser sincera', 'Essere sincero|Essere sincera', 'Être franc|Être franche')], bri: ['hum', X('Brincar', 'Joke', 'Bromear', 'Scherzare', 'Plaisanter')], cob: ['apito', X('Cobrar', 'Demand', 'Exigir', 'Pretendere', 'Exiger')], prm: ['aperto', X('Prometer', 'Promise', 'Prometer', 'Promettere', 'Promettre')], des: ['desvio', X('Desviar', 'Dodge', 'Esquivar', 'Schivare', 'Esquiver')], cut: ['fogo', X('Cutucar', 'Provoke', 'Picar', 'Provocare', 'Piquer')], ele: ['micro', X('Ele responde', 'He answers', 'Responde él', 'Risponde lui', 'Il répond')],
  };
  const TX = {
    apr: X('Apresentação', 'Unveiling', 'Presentación', 'Presentazione', 'Présentation'), dep: X('Depois do jogo', 'After the match', 'Después del partido', 'Dopo la partita', 'Après le match'), ant: X('Antes do jogo', 'Before the match', 'Antes del partido', 'Prima della partita', 'Avant le match'), quem: X('Quem vai falar?', 'Who will speak?', '¿Quién va a hablar?', 'Chi parla?', 'Qui va parler ?'),
    dois: X('Os dois', 'Both', 'Los dos', 'Tutti e due', 'Les deux'), nota: X('Só uma nota', 'Just a statement', 'Solo un comunicado', 'Solo una nota', 'Juste un communiqué'), clube: X('Clube', 'Club', 'Club', 'Club', 'Club'), campo: X('Campo', 'Pitch', 'Campo', 'Campo', 'Terrain'), cont: X('Continuar ', 'Continue', 'Continuar', 'Continua', 'Continuer'), semana: X('Semana {0}', 'Week {0}', 'Semana {0}', 'Settimana {0}', 'Semaine {0}'),
    colet: X('A coletiva', 'The press conference', 'La rueda de prensa', 'La conferenza stampa', 'La conférence de presse'), asses: X('Assessoria', 'Press officer', 'Prensa del club', 'Ufficio stampa', 'Service de presse'), notaT: X('O clube não vai falar hoje.', 'The club will not speak today.', 'El club no hablará hoy.', 'Il club oggi non parla.', 'Le club ne parlera pas aujourd’hui.'),
  };

  // ============================================================================================ AS FRASES E OS EFEITOS
  // o texto na forma de quem fala (g = 'M' | 'F'), com os valores no lugar. fr = { c: a frase, a: os valores, g, n: quem disse }
  function dizer(chave, a, g) { let x = T(chave); if (x.indexOf('|') >= 0) { const q = x.split('|'); x = g === 'F' ? q[1] || q[0] : q[0]; } (a || []).forEach((v, i) => { x = x.split('{' + i + '}').join(String(v)); }); return x.replace(/([^.])\.\.(?!\.)/g, '$1.'); }
  const frase = (fr, semPonto) => { const t = dizer(fr.c, fr.a, fr.g); return semPonto ? t.replace(/\.$/, '') : t; };
  const FX = ['jm', 'jr', 'km', 'kr', 'time', 'hum', 'rep', 'imp', 'ar', 'pat', 'inv', 'fas', 'ent', 'cl'];
  function valer(fx, C, k, fr) {                                         // aplica os efeitos (k = o peso) e devolve o que mexeu
    const s = S(), D = {}, j = C.j, o = C.k, E = K.EV.E, h0 = j ? M.hiDe(j) : 0, t0 = M.inspTime(); for (const c of FX) if (fx[c]) D[c] = fx[c] * k;
    if (j) { E.m(j, D.jm || 0); E.r(j, D.jr || 0); if (fx.pl != null) VI.mudarPapel(j, fx.pl); } if (o) { E.m(o, D.km || 0); E.r(o, D.kr || 0); } if (D.time) E.todos(D.time); if (D.hum) M.humor(D.hum); if (D.rep) E.rep(D.rep); if (D.imp) s.imp = clamp(s.imp + D.imp, 0, 100); if (D.ar) { if (VI.temAux()) s.ar = clamp(s.ar + D.ar, 0, 100); else delete D.ar; } if (D.pat) { if (s.pat.length) M.humPat(D.pat); else delete D.pat; } if (D.inv) { if (s.inv.length) E.inv(D.inv); else delete D.inv; } if (D.fas) M.torcida(D.fas); if (D.ent) M.ganharEnt(D.ent); if (D.cl) s.clima = clamp((s.clima || 0) + D.cl, -0.35, 0.4);
    if (fx.pro) { const doJ = fx.pro === 'usar' || fx.pro === 'gol'; if (!doJ || j) { s.prom = s.prom.filter((p) => !(p.t === fx.pro && (!doJ || p.j === j.id))); s.prom.push({ t: fx.pro, j: doJ ? j.id : 0, n: fx.pro === 'gol' ? 2 : 1, em: s.sem, fr: { c: fr.c, a: fr.a, g: fr.g, n: fr.n } }); } } E.clima(M.repercute(j ? (M.hiDe(j) - h0) * 0.7 : 0, (M.inspTime() - t0) * 0.7, D.hum || 0)); return D;   // (8.23.0) a resposta repercute no próximo jogo
  }
  const peso = (fx) => FX.reduce((t, c) => t + Math.abs(fx[c] || 0) * ({ rep: 4, cl: 30, fas: 400 }[c] || 1), 0) + (fx.pro ? 6 : 0);
  // escolhe n perguntas de um grupo; as últimas feitas pesam menos, e no máximo duas sobre o mesmo jogador
  function escolher(G, N, n, mx) {
    const s = S(), L = [], O = [], us = new Map(); for (const id in G) { let r = null; try { r = G[id][1](N); } catch (e) { r = null; } if (r && r.p > 0) { const i = s.papo.indexOf(id); const fato = id === 'dsN' || id === 'dsS' || id === 'recaiu'; L.push(Object.assign({ id, q: G[id], w: r.p * (i < 0 ? ((s.pn || {})[id] ? 0.9 : 1.25) : fato ? 0.5 : i < 9 ? 0.06 : i < 22 ? 0.25 : i < 40 ? 0.5 : 0.75) * (0.75 + Math.random() * 0.5) }, r)); } }   // (8.15.0) a memória cresceu de 16 para 70 perguntas, e o que nunca foi perguntado vem antes
    L.sort((a, b) => b.w - a.w); for (const x of L) { if (O.length >= n) break; const jj = x.j && x.j.id; if (jj && (us.get(jj) || 0) >= (mx || 2)) continue; x.q = forma(x.id, x.q); O.push(x); if (jj) us.set(jj, (us.get(jj) || 0) + 1); } return O;
  }
  const lembrar = (id) => { const s = S(); s.papo = [id].concat(s.papo.filter((x) => x !== id)).slice(0, 70); const n = s.pn || (s.pn = {}); n[id] = (n[id] || 0) + 1; };
  // (8.15.0, pedido do Herick: "conversas repetidas 3 vezes") a mesma pergunta volta com outras palavras: na 1ª vez, a frase de sempre; na 2ª, a outra forma (mestreFalas.js);
  //   depois, alternam. Troca inteira (pergunta e respostas), porque a resposta responde àquelas palavras. O sentido e os efeitos são os mesmos.
  function forma(id, q) { const A = FA && FA.ALT[id], n = (S().pn || {})[id] || 0; if (!A || n % 2 === 0) return q; return q.map((x, i) => (i < 2 ? x : i === 2 ? A[0] : A[i - 2] ? [x[0], A[i - 2], x[2]] : x)); }
  // o jogador responde do jeito dele: [frase, efeitos], sem repetir as últimas
  function eleDiz(j) { const el = PQ.ELE[j.pe] || PQ.ELE.prof, i = PQ.nivel(j) === 0 ? 0 : 1, m = FA && FA.ELE2[j.pe]; return [K.RX ? K.RX.nova('ele' + j.pe + i, [el[i]].concat(m ? m[i] : [])) : el[i], el[2]]; }
  // a primeira frase do repórter, a réplica depois da resposta e o fim: quem fala é sempre quem está em cena
  const linha = (ch, L) => (K.RX ? K.RX.nova(ch, L) : pk(L));
  const abrir = (o) => { if (!FA) return ''; const g = (S().fx || {}).g, k = o.foto ? 'apres' : o.tit === TX.ant ? 'antes' : g > 0 ? 'ganhou' : g < 0 ? 'perdeu' : 'empatou'; return linha('ab' + k, FA.AB[k]); }, replica = (post) => (FA && FA.RE[post] && Math.random() < 0.5 ? linha('re' + post, FA.RE[post]) : ''), fecho = () => (FA && Math.random() < 0.5 ? linha('fe', FA.FE) : '');
  // o auxiliar responde do jeito dele (e nunca promete no lugar do presidente)
  const JEITO = { cuidador: ['pro', 'sin', 'bri', 'des', 'cob'], estrategista: ['sin', 'cob', 'pro', 'des'], garimpeiro: ['bri', 'pro', 'sin', 'cut'], relacoes: ['des', 'bri', 'pro', 'cut', 'sin'] };
  const doJeito = (T3) => { const ops = T3.filter((x) => !(x[2] && x[2].ar < 0)); for (const k of JEITO[VI.tracoAux()] || JEITO.cuidador) { const o = ops.find((x) => x[0] === k); if (o) return o; } return ops.find((x) => x[0] !== 'ele' && x[0] !== 'prm') || ops[0]; };

  // ============================================================================================ OS REPÓRTERES
  function chamarRep(n) {                                                // três de emissoras diferentes; na várzea do Brasil, a rádio da cidade sempre vem
    const p = S().pais, T3 = IM.REPORTERES, la = IM.EMI_FORA[p] ? T3.filter((r) => r.pais === p) : [], br = T3.filter((r) => !r.pais && (S().div === 'V' || r.emi !== 'radiocid')), L = [], usa = new Set(); if (S().div === 'V' && !la.length) { const l = br.filter((r) => r.emi === 'radiocid'); if (l.length) { const r = pk(l); L.push(r); usa.add(r.emi); } }
    for (const G of [la, br]) for (const r of G.slice().sort(() => Math.random() - 0.5)) { if (L.length >= n) return L; if (usa.has(r.emi)) continue; usa.add(r.emi); L.push(r); } return L;
  }
  const emi = (id) => IM.EMISSORAS.find((e) => e.id === id) || { cor: '#3a5a8a', cor2: '#f2f2ee', nome: '' }, num = (h) => parseInt(String(h).slice(1), 16);
  function boneco(r) {
    const ap = Object.assign({}, gerarAparencia(r.sem, r.fem ? 'F' : 'M')); if (r.cabelo) { ap.cabelo = r.cabelo; ap.corBarba = r.cabelo; } if (r.fem) { ap.barba = 0; if (r.estiloCab) ap.estilo = r.estiloCab; } if (r.pele) ap.pele = r.pele;
    return CE.fazer({ ap, camisa: emi(r.emi).cor, gola: '#f2f2ee', calca: '#2f3540', manga: 1, traje: { tipo: 'social', gravata: null } });
  }
  // (8.15.0, pedido do Herick: "os repórteres não seguram o microfone certo, fica entrando no braço") o microfone das cenas: o cabo por dentro do punho, a cabeça livre, apontada para a boca de quem fala (vestiario.js)
  const microfone = (a, r) => VS.microfone(a, emi(r.emi).cor, emi(r.emi).cor2 || '#f2f2ee');

  // ============================================================================================ A TELA (ícones, pouco texto)
  function css() { CE.css(); if (document.getElementById('miCss')) return; const s = document.createElement('style'); s.id = 'miCss'; s.textContent = `
#miEmi { position: absolute; z-index: 13; right: 12px; top: 58px; display: flex; flex-direction: column; align-items: flex-end; gap: 5px; pointer-events: none; } #miEmi canvas { width: 128px; height: 40px; display: block; image-rendering: pixelated; border: 2px solid #fff0c8; } #miEmi .pts { display: flex; gap: 5px; } #miEmi .pts u { width: 10px; height: 10px; background: rgba(26,12,4,.82); border: 2px solid #fff0c8; text-decoration: none; } #miEmi .pts u.f { background: #f0a020; }
#miResp { position: absolute; z-index: 16; left: 0; right: 0; bottom: 0; padding: 0 12px 10px; display: flex; flex-direction: column; gap: 7px; color: #fff0c8; touch-action: none; } #miResp p { margin: 0 auto; max-width: 660px; padding: 7px 11px; background: rgba(26,12,4,.88); border-left: 4px solid #f0a020; font: 600 13.5px/1.25 var(--font-body); } #miResp .ops { display: flex; gap: 7px; justify-content: center; } #miResp .op { appearance: none; -webkit-appearance: none; margin: 0; cursor: pointer; flex: 1 1 0; max-width: 216px; min-width: 0; min-height: 66px; padding: 6px 8px; display: grid; grid-template-columns: 30px 1fr; align-items: center; column-gap: 8px; row-gap: 5px; background: rgba(42,24,10,.96); border: 3px solid #d8a04a; color: #fff0c8; text-align: left; } #miResp .op:active, #miResp .op:focus-visible { background: #6a3a10; border-color: #ffd98a; outline: 0; } #miResp .op > svg { width: 28px; height: 28px; color: #fff; } #miResp .op b { font: 700 14px/1.05 var(--font-display); overflow-wrap: anywhere; } #miResp .op .ef { grid-column: 1 / 3; display: flex; gap: 9px; min-height: 16px; } #miResp .ef i { display: flex; align-items: center; gap: 2px; font: 700 13px/1 var(--font-body); font-style: normal; } #miResp .ef i svg { width: 15px; height: 15px; color: #fff; } #miResp .ef i.b { color: #a8f07a; } #miResp .ef i.r { color: #ff9a80; } #miResp .ef i.n { color: #ffe08a; }
#miCapa { position: absolute; z-index: 16; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 9px; padding: 8px 12px; background: rgba(10,6,2,.62); touch-action: none; } #miCapa .jornal { width: min(520px, 100%); min-height: 0; background: #f0e8d4; color: #1c1408; padding: 10px 14px 12px; box-sizing: border-box; transform: rotate(-1.2deg); box-shadow: 0 0 0 2px #1c1408, 8px 8px 0 rgba(0,0,0,.45); animation: miCai .35s ease-out; } @keyframes miCai { from { transform: rotate(9deg) scale(1.5); opacity: 0; } } #miCapa .cab { display: flex; align-items: center; gap: 8px; border-bottom: 3px double #1c1408; padding-bottom: 6px; } #miCapa .cab canvas { width: 30px; height: 30px; image-rendering: pixelated; } #miCapa .cab b { flex: 1 1 0; min-width: 0; font: 700 14px/1.1 var(--font-display); overflow-wrap: anywhere; } #miCapa .cab span { font: 700 11px/1 var(--font-body); } #miCapa .fr { display: block; margin: 9px 0 5px; font: 700 18px/1.2 var(--font-display); overflow-wrap: anywhere; } #miCapa small { font: 700 12px/1.1 var(--font-body); color: #5a4a30; } #miCapa .difs { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; max-width: 600px; } #miCapa .dif { display: flex; align-items: center; gap: 6px; padding: 5px 9px; background: rgba(26,12,4,.9); color: #fff0c8; font: 700 13px/1 var(--font-body); } #miCapa .dif.b { color: #a8f07a; } #miCapa .dif.r { color: #ff9a80; } #miCapa .dif svg { width: 18px; height: 18px; color: #fff; } #miCapa .pxBtn { flex: none; width: auto; min-width: 180px; min-height: 44px; font-size: 14px; }
.miPorta { display: grid; gap: 6px; } #mestre .miPorta .meCard small { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; } #mestre .miPorta .meCard small span { display: inline-flex; gap: 4px; align-items: center; }
`; document.head.appendChild(s); }
  // os ícones do que a resposta mexe. 'livro' = fica anotado: é uma promessa
  const efeitos = (fx) => { const s = S(), L = FX.filter((c) => fx[c] && c !== 'km' && !(c === 'jm' && fx.jr) && !(c === 'pat' && !s.pat.length) && !(c === 'inv' && !s.inv.length) && !(c === 'ar' && !VI.temAux())); return (fx.pro ? '<i class="n">' + K.ico('livro', 15) + '!</i>' : '') + L.slice(0, fx.pro ? 3 : 4).map((c) => '<i class="' + (fx[c] > 0 ? 'b' : 'r') + '">' + K.DIF.ico(c) + (fx[c] > 0 ? '+' : '−') + '</i>').join(''); };
  function responder(perg, ops) {                                        // a barra de respostas: devolve a escolhida
    return new Promise((ok) => { const e = CE.el('miResp', '<p>' + esc(perg) + '</p><div class="ops">' + ops.map((o, i) => '<button type="button" class="op" data-i="' + i + '">' + K.ico(PT[o[0]][0], 28) + '<b>' + esc(dizer(PT[o[0]][1], [], S().pres.g)) + '</b><span class="ef">' + (o[0] === 'ele' ? '<i class="n">?</i>' : efeitos(o[2])) + '</span></button>').join('') + '</div>'); if (typeof Cena !== 'undefined') Cena.interativo(); let pronto = false; setTimeout(() => { pronto = true; }, 260); e.querySelectorAll('.op').forEach((b) => { b.onclick = () => { if (!pronto) return; if (Som.clique) Som.clique(); CE.some('miResp'); ok(ops[+b.dataset.i]); }; }); });
  }
  const logo = (id, onde, tam) => { const o = tam ? IM.crachaEmi(id, 2) : IM.iconeEmi(id, 2), c = document.createElement('canvas'); c.width = o.width; c.height = o.height; c.getContext('2d').drawImage(o, 0, 0); onde.prepend(c); };
  const aspas = (t) => (typeof Idioma !== 'undefined' && Idioma.atual === 'fr' ? '«\u00a0' + t + '\u00a0»' : '“' + t + '”');
  const sinal = (k, v) => (v > 0 ? '+' : '−') + (k === 'cl' ? '' : k === 'fas' ? M.grana(Math.abs(v)) : Math.max(1, Math.round(Math.abs(v))));
  function capa(M0, dif) {                                               // a manchete: a frase que mais pesou, e o que mudou
    return new Promise((ok) => { const e = CE.el('miCapa', '<div class="jornal"><div class="cab"><b></b><span>' + esc(Tf(TX.semana, S().sem)) + '</span></div><span class="fr">' + esc(aspas(frase(M0, 1))) + '</span><small>' + esc(M0.n) + '</small></div>' + (dif.length ? '<div class="difs">' + dif.map(([k, v, a0, b0]) => k === 'ch' ? K.HU.linha([k, v, a0, b0]) : '<span class="dif ' + (v > 0 ? 'b' : 'r') + '">' + K.DIF.ico(k) + '<span>' + esc(K.DIF.nome(k)) + ' ' + sinal(k, v) + '</span></span>').join('') + '</div>' : '') + '<button type="button" class="pxBtn pxPrim">' + esc(T(TX.cont)) + '</button>'); e.querySelector('.cab b').textContent = T(emi(M0.emi).nome); logo(M0.emi, e.querySelector('.cab')); if (typeof Cena !== 'undefined') Cena.interativo(); e.querySelector('button').onclick = () => { if (Som.clique) Som.clique(); CE.some('miCapa'); ok(); }; });
  }

  // quem vai para a mesa: 'e' (você), 'a' (o auxiliar), 'd' (os dois) ou 'n' (só uma nota)
  function porta(tit) {
    css(); const s = S(), L = [['e', 'terno', s.pres.n, [['micro', dizer(K.L.pres, [], s.pres.g)]]]]; if (VI.temAux()) { const tr = VI.tracoAux(); L.push(['a', 'prancheta', VI.nomeAux(), [['micro', T(K.L.aux)], [PT[(JEITO[tr] || JEITO.cuidador)[0]][0], T(K.TR_A[tr][0]).split('|')[0]]]]); L.push(['d', 'gente', T(TX.dois), [['terno', T(TX.clube)], ['prancheta', T(TX.campo)]]]); } L.push(['n', 'msg', T(TX.nota), [['imprensa', '−']]]);
    return new Promise((ok) => { const v = document.createElement('div'); v.className = 'meVeu'; K.raiz.appendChild(v); const fim = (k) => { v.remove(); ok(k); }; v._esc = () => {}; K.pinta(v, () => '<div class="meCx" role="dialog" aria-modal="true"><div class="meCxC"><h3>' + esc(T(tit)) + '</h3><p>' + esc(T(TX.quem)) + '</p><div class="miPorta">' + L.map(([k, ic, n, d]) => K.btn(() => fim(k), K.ico(ic, 26) + '<span class="g"><b style="font-size:15px">' + esc(n) + '</b><small>' + d.map(([i, t]) => '<span>' + K.ico(i, 14) + esc(t) + '</span>').join('') + '</small></span>', 'cru meCard' + (k !== 'n' ? ' on' : ''))).join('') + '</div></div></div>'); });
  }

  // ============================================================================================ A COLETIVA
  //   o = { tit, quem: 'e' | 'a' | 'd', js: [jogadores na mesa], P: as perguntas escolhidas, foto: true na apresentação }
  async function coletiva(o) {
    css(); const s = S(), js = o.js || [], reps = chamarRep(3), falam = o.quem === 'd' ? ['e', 'a'] : [o.quem], mesa = [], tot = {}, dito = [], ch0 = M.chanceJogo ? M.chanceJogo() : null; if (falam.includes('e')) mesa.push('e'); js.forEach((j, i) => mesa.push('j' + i)); if (falam.includes('a')) mesa.push('a'); const n = mesa.length, lug = (k) => (mesa.indexOf(k) - (n - 1) / 2) * (n > 3 ? 1.12 : 1.26);
    const gA = s.aux ? s.aux.g : (s.eq.find((e) => e.c === 'auxiliar') || {}).g || 'M', gen = (q) => (q === 'a' ? gA : s.pres.g), nomeQ = (q) => (q === 'a' ? VI.nomeAux() : s.pres.n), vozQ = (q) => (gen(q) === 'F' ? 1 : q === 'a' ? 3 : 2);
    const hud = document.body.classList.contains('meCena'); document.body.classList.add('meCena'); CE.guardarLuz(); const fala = (tx, nome, voz) => Dialogo.mostrar([tx], { nome, voz, cps: 34 }), leg = (P) => CE.el('meLeg', '<b>' + esc(T(o.tit)) + '</b><small>' + esc(T(P.lug)) + '</small>');
    try {
      await CE.escurecer(true, 260);
      if (o.foto) {                                                      // a hora da foto: todos em pé, com a camisa na mão
        const X0 = -(js.length - 1) / 2 * 1.05 + 0.52, P = CE.entrar('imprensa', { C: {}, quem: [], foto: true, banca: Math.max(2, js.length), reps: true, L: { e: [X0 - 1.05, -1.05, PI / 2, 'palmas'] } }), U = M.timeMeu(true).uniforme;
        js.forEach((j, i) => { const a = P.ator(CE.jogador(j, { agasalho: true }), X0 + i * 1.05, -1.05, PI / 2, 'cartazP'); a.po0 = 'cartazP'; P.A['j' + i] = a; const c = VS.camisaNaMao(a, j.p === 'GK' ? Object.assign({}, U, { camisa: s.clube.uni[6] }) : U, j.num); c.position.y = 0.92; }); if (P.A.e) P.A.e.olho = null; leg(P); await CE.escurecer(false, 340); fotos(); await Cena.esperar(2600); fotos(); await Cena.esperar(500); await CE.escurecer(true, 240);
      }
      const L = {}; for (const q of falam) L[q] = [lug(q), -2.64, PI / 2, 'joelhos']; const P = CE.entrar('imprensa', { C: {}, quem: falam.includes('a') ? ['a'] : [], semEu: !falam.includes('e'), banca: n, reps: true, L, id: 'col' + s.sem });
      js.forEach((j, i) => { const a = P.ator(CE.jogador(j, {}), lug('j' + i), -2.64, PI / 2, 'joelhos'); a.papel = 'j' + i; a.jeito = j.pe; P.A['j' + i] = a; }); reps.forEach((r, i) => { const [x, z, g] = P.reps[i], a = P.ator(boneco(r), x, z, g, 'micEspera'); a.papel = 'r' + i; P.A['r' + i] = a; microfone(a, r); a.olho = P.A[mesa[0]]; });
      leg(P); await CE.escurecer(false, 320); await Cena.esperar(700); { const ab = abrir(o); if (ab) { await Cena.rodar(async () => { P.foca('r0'); P.fala('r0'); await fala(T(ab), reps[0].nome, reps[0].voz); }); Dialogo.esconder(); } }   // (8.15.0) o repórter abre a conversa
      for (let i = 0; i < o.P.length; i++) {
        const q = o.P[i], ri = i % reps.length, r = reps[ri], ops = q.q.slice(3).filter((x) => x[0] !== 'ele' || (q.j && js.includes(q.j))), quem = falam.length > 1 ? (q.q[0] === 'f' ? 'a' : 'e') : falam[0], perg = dizer(q.q[2], q.a, gen(quem)), alvo = q.j && js.includes(q.j) ? 'j' + js.indexOf(q.j) : null; lembrar(q.id); for (const m of mesa) if (P.A[m]) P.A[m].olho = P.A['r' + ri]; logo(r.emi, CE.el('miEmi', '<div class="pts">' + o.P.map((_, k) => '<u class="' + (k <= i ? 'f' : '') + '"></u>').join('') + '</div>'), 1);
        await Cena.rodar(async () => { P.foca('r' + ri); P.fala('r' + ri); await fala(perg, r.nome, r.voz); }); Dialogo.esconder(); P.calar(); let op, k = 1; if (quem === 'a') { op = doJeito(ops); k = o.quem === 'a' ? 0.6 : 0.9; } else { P.abre(); P.dv = 0.36; P.desce = true; op = await responder(perg, ops); P.desce = false; }
        let tx, fx, sp = quem, fr; if (op[0] === 'ele') { const [fe, fz] = op[1] ? [op[1], op[2]] : eleDiz(q.j); fr = { c: fe, a: [], g: 'M', n: q.j.n }; tx = frase(fr); fx = fz; sp = alvo; } else { fr = { c: op[1], a: q.a, g: gen(quem), n: nomeQ(quem) }; tx = frase(fr); fx = op[2]; }
        await Cena.rodar(async () => { P.A[sp].olho = null; P.foca(sp); P.fala(sp, null, op[0]); await fala(tx, fr.n, sp === alvo ? 2 + q.j.s % 3 : vozQ(quem)); if (alvo && sp !== alvo && Math.abs(fx.jm || 0) + Math.abs(fx.jr || 0) > 5) { Dialogo.esconder(); P.A[alvo].olho = null; P.foca(alvo); P.reage(alvo, (fx.jm || 0) + (fx.jr || 0) > 0 ? pk(['palmasS', 'falaRi', 'punho', 'joia', 'concorda']) : pk(['maosRosto', 'nega', 'bracosM', 'baixa', 'nuca'])); await Cena.esperar(1300); } }); Dialogo.esconder(); P.calar(); if (alvo) P.reage(alvo, 'mesaS');
        { const rp = replica(op[0]); if (rp) { await Cena.rodar(async () => { P.foca('r' + ri); P.fala('r' + ri); await fala(dizer(rp, [], sp === alvo ? 'M' : gen(quem)), r.nome, r.voz); }); Dialogo.esconder(); P.calar(); } }   // (8.15.0) a réplica
        const D = valer(fx, q, k, fr); for (const c in D) tot[c] = (tot[c] || 0) + D[c]; dito.push(Object.assign({ w: s.sem, emi: r.emi, st: op[0], p: peso(fx) * k }, fr));
      }
      CE.some('miEmi'); CE.some('meLeg'); P.abre(); { const fe = fecho(); if (fe) { await Cena.rodar(() => fala(T(fe), T(TX.asses), 1)); Dialogo.esconder(); } } const M0 = dito.sort((a, b) => b.p - a.p)[0]; s.manch = [{ w: M0.w, emi: M0.emi, st: M0.st, c: M0.c, a: M0.a, g: M0.g, n: M0.n }].concat(s.manch).slice(0, 6); if (o.quem === 'a') { tot.ar = (tot.ar || 0) + 3; s.ar = clamp(s.ar + 3, 0, 100); } s.ulCol = s.sem;
      const dif = Object.entries(tot).filter(([c, v]) => !['km', 'kr'].includes(c) && !((c === 'jm' || c === 'jr') && js.length > 1) && Math.abs(v) >= ({ rep: 0.4, cl: 0.02, fas: 0.001 }[c] || 0.5)).map(([c, v]) => [c, c === 'fas' ? v * s.fas : v]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 5); { const ch1 = M.chanceJogo ? M.chanceJogo() : null; if (ch0 != null && ch1 != null && ch1 !== ch0) { dif.splice(4); dif.unshift(['ch', ch1 - ch0, ch0, ch1]); if (M.marcarJogo) M.marcarJogo(TX.colet, [], ch1 - ch0); } } await capa(M0, dif); await CE.escurecer(true, 260);   // (8.23.0, pedido do Herick) quanto a entrevista mudou a chance de vencer o próximo jogo
    } catch (e) { console.error('[Mestre] coletiva', e); await CE.escurecer(true, 100); }
    finally { for (const k of ['meLeg', 'miEmi', 'miResp', 'miCapa']) CE.some(k); Dialogo.esconder(); CE.sair(); CE.devolverLuz(); if (!hud) document.body.classList.remove('meCena'); await CE.escurecer(false, 10).catch(() => {}); }
  }
  const fotos = () => { try { if (Som.clique) for (let i = 0; i < 5; i++) setTimeout(() => Som.clique(), i * 170 + Math.random() * 80); } catch (e) { /* sem som */ } };

  // ============================================================================================ AS TRÊS HORAS
  async function apresentar() {                                          // quem chegou desde a última semana. Devolve true se houve apresentação
    const s = S(), T3 = (s.novos || []).map((id) => M.acha(id)).filter(Boolean).sort((a, b) => M.media(b) - M.media(a)); s.novos = []; if (!T3.length) return false; const js = T3.slice(0, 3), P = [], us = new Set(), n = js.length === 1 ? 3 : js.length === 2 ? 2 : 1;
    for (const j of js) for (const x of escolher(PQ.PA, { j, js: T3 }, 9, 9).filter((q) => !us.has(q.id)).slice(0, n)) { P.push(x); us.add(x.id); }
    await coletiva({ tit: TX.apr, quem: VI.temAux() ? 'd' : 'e', js, P: P.sort((a, b) => (a.j ? 1 : 0) - (b.j ? 1 : 0)).slice(0, 4), foto: true }); return true;
  }
  const falou = (n) => (S().ulCol == null ? -9 : S().ulCol) > S().sem - n;   // já houve coletiva nas últimas n semanas?
  async function depoisDoJogo() {                                        // só quando o jogo rendeu assunto. Devolve true se houve coletiva
    const s = S(), F = s.fx; if (!F || F.usou) return false; F.usou = 1; const L = escolher(PQ.PD, F, 3), top = L.reduce((a, x) => Math.max(a, x.p), 0), t = L.reduce((a, x) => a + x.p, 0); if (L.length < 2 || !(top >= 11 && !falou(3) || top >= 7 && !falou(5) && M.sorte(0.3 + t / 60))) return false;
    return convocar(TX.dep, L.slice(0, top >= 11 ? 3 : 2));
  }
  async function antesDoJogo(J) {                                        // clássico, decisão ou briga pela ponta: uma vez por jogo
    const s = S(), ch = s.temp + '.' + s.iw; if (s.preC === ch) return false; s.preC = ch; const T3 = J.tipo !== 'L' ? [] : M.tabela(), pA = (T3.find((x) => x.k === J.adv) || {}).ps || 0, N = { J, dif: M.forca(J.adv).media - M.mediaTime(), riv: J.adv === s.riv, dec: J.tipo === 'N' ? !!J.final : J.tipo === 'C' ? J.f >= 3 : J.r === s.comp.R.length - 1, ponta: J.tipo === 'L' && J.r > 8 && M.minhaPos() <= 3 && pA > 0 && pA <= 3, nome: T(M.time(J.adv).nome) };
    if (falou(1) || !(N.riv || N.dec || N.ponta || Math.abs(N.dif) > 0.9 && !falou(6) && M.sorte(0.3))) return false; return convocar(TX.ant, escolher(PQ.PB, N, N.riv || N.dec ? 3 : 2));
  }
  async function convocar(tit, P) {
    if (!P.length) return false; const q = await porta(tit); if (q === 'n') { S().imp = clamp(S().imp - 6, 0, 100); S().ulCol = S().sem; K.aviso(T(TX.notaT)); return false; } if (q === 'a') { const L = P.filter((x) => !['d2aux', 'd2fora0', 'd2amor'].includes(x.id)); if (L.length) P = L; } await coletiva({ tit, quem: q, js: [], P }); return true;   // (8.15.0) o auxiliar sozinho não responde pergunta feita ao presidente
  }
  async function preparar() { [IM, VS, PQ] = await Promise.all(['imprensa', 'vestiario', 'mestrePerguntas'].map((f) => Fases.carregar(f))); PQ.ligar(M, VI, frase); const extra = (f) => Fases.carregar(f).catch((e) => { console.warn('[Mestre] sem ' + f, e); return null; }), [P2, F2] = await Promise.all([extra('mestrePerguntas2'), extra('mestreFalas')]); FA = F2; if (P2 && !PQ.junto) { PQ.junto = true; const L = P2.lista(M, VI, PQ.nivel); for (const g of ['PA', 'PD', 'PB']) for (const id in L[g]) PQ[g][id] = L[g][id]; } }
  function ligar(k, vi) { K = k; M = k.M; CE = k.CE; VI = vi; }
  window.FutebolJS.registrarFase({ id: 'mestreImprensa', nome: 'Mestre de Clube (coletivas)', nucleoMinimo: '8.5.0', iniciar: async () => {}, ligar, preparar, apresentar, depoisDoJogo, antesDoJogo, coletiva, porta, frase, dizer, escolher, lembrar, abrir, replica, fecho, valer, logo, emi, aspas, PT, TX, TXI: X('Imprensa', 'Press', 'Prensa', 'Stampa', 'Presse'), get PQ() { return PQ; } });
})();
