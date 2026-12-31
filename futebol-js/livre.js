/* ==============================================================================================================================
   livre.js — A PARTIDA LIVRE (7.4.1): o menu "Jogar → Partida livre" inteiro.
   - Registrado com FutebolJS.registrarFase({ id: 'livre' }) só para o jogo saber baixar o arquivo; o menu inicial (jogo.js) chama
     Fases.carregar('livre').then((m) => m.abrir()).
   - (8.0.39, pedido do Herick) A COPA DO MUNDO com a cerimônia dela (copaMundo.js, tema 'mundial': a vinheta, o hino e o pano; as
     telas azul e dourado: lvCaixa.mundial e lvPalco.mundial) e a festa do título com a taça (festa.js, trofeu 'mundo').
   - Os tipos:
       Campeonato ... o Brasileirão A ou o Brasileirão B (Brasil) ou (7.5.2) a Liga Espanhola ou a Liga Inglesa (20 times cada) ou a
                      Liga Francesa, a Liga Alemã (18 times) ou a Liga Italiana (20), ou as da América do Sul: a Liga Argentina (30),
                      a Colombiana (20), a Chilena e a Boliviana (16), rápido (só turno) ou padrão
                      (turno e returno). A tabela, as
                      rodadas simuladas dos outros jogos, artilharia, cartões e suspensões (3 amarelos ou 1 vermelho = 1 jogo fora,
                      como na vida real), lesões, a festa do título e a noite dos prêmios individuais. Fica salvo no aparelho.
                      (8.1.14) Cada país tem a 1ª e a 2ª divisão (códigos 'ES2', 'EN2'...; ligasB.js), com as zonas, os acessos e as quedas
                      do mundo.js na tabela.
       Copa ......... a Copa do Brasil: 32 times (os 20 da A e os 12 mais fortes da B, o seu sempre entra), mata-mata em jogo único
                      (empate = pênaltis), a final num estádio grande neutro. Também fica salva.
       Copa dos Campeões  a copa europeia: os 36 melhores de Inglaterra, Espanha, Itália, Alemanha e França (o seu sempre entra),
                      no formato da de verdade: fase de liga (8 jogos contra 8 adversários diferentes, 2 de cada pote, 4 em casa e 4
                      fora, numa tabela só), os 8 primeiros direto nas oitavas, do 9º ao 24º o playoff, mata-mata em ida e volta
                      (agregado; empate = pênaltis) e a final em jogo único num estádio neutro. A vinheta, a música e a tela do
                      confronto com o tema da copa ficam no campeoes.js. Fica salva.
       Libertadores . a copa sul-americana: 44 times de Brasil, Argentina, Colômbia, Chile e Bolívia (o seu sempre entra), no
                      formato da de verdade: fases prévias em ida e volta, 8 grupos de 4 (turno e returno, os 2 primeiros passam),
                      mata-mata em ida e volta e a final em jogo único num estádio neutro. A vinheta, a música e a tela do confronto
                      com o tema da copa ficam no libertadores.js. Fica salva.
       Amistoso ..... qualquer time do Brasil, da Europa ou da América do Sul contra qualquer outro, no lugar que você quiser: (9.6.0) depois dos times, a escolha do
                      mapa com a foto de cada um (escolherMapa; as fotos no mapasFotos.js). A várzea, o sintético e o futsal também escolhem entre os deles.
       Várzea ....... os 10 times do Campeonato de Várzea, no campo de terra da cidadezinha.
       Sintético .... os clubes do Brasil, da Europa e da América do Sul no society (6 x 6), num tempo só e sem a abertura.
       Futsal ....... os clubes do Brasil, da Europa e da América do Sul na quadra (6 x 6), sem a abertura.
   - Antes de cada jogo: a tela do CONFRONTO (os dois jogadores se encarando, com os técnicos atrás), os times, as escalações e os
     desfalques; em CONFIGURAÇÕES escolhe horário, clima, duração, estádio (só no amistoso), dificuldade, posição, personagem e a
     abertura (a cena de entrada: o estádio por fora, o ônibus chegando e os jogadores descendo, o vestiário, a torcida e a entrada
     dos times em campo).
   - Estádios: em casa no estádio do clube (estadiosA.js; quem não tem estádio próprio joga num do interior); fora, no do outro; as
     finais num estádio GRANDE (o Anel, a Fachada ou a Concha) — se o dono dele estiver na final, vai para outro.
   - (8.0.32) O modo história usa a abertura daqui (serieb.js, aberturaHistoria): J.semOnibus tira o ônibus e J.voce põe o jogador no
     vestiário; _t.preto e _t.prepararLeve (só os times, sem a várzea, a Copa dos Campeões e a Libertadores) são para ele.
   - (9.6.3, pedido do Herick) A ESCOLHA DOS TIMES mora no escolhaTime.js: o mapa-múndi no amistoso, no sintético, no futsal, na Copa do Mundo e nos mundiais de clubes; o frente a frente no campeonato, na Copa do
     Brasil, na Libertadores e na Copa dos Campeões (escolherFrente e participantes, aqui). O escolherTime é a tela antiga: só aparece se aquele arquivo não baixar.
   - (9.2.0, pedido do Herick) O SORTEIO DA SAÍDA é a última cena de toda abertura (cenaSorteio, sorteio.js) e vale de verdade; sem abertura, no sintético
     e no futsal, só ele roda. Na volta de um mata-mata, a tela do confronto diz o placar da ida e o que falta (m.volta, textoDaIda do jogo.js).
   - (8.1.4, pedido do Herick) O VESTIÁRIO da abertura (10 cenas) e OS TÉCNICOS à beira do campo (4 jeitos) são do vestiario.js; o sorteio das
     cenas lembra as últimas mesmo fechando o jogo (futebolJs.aberturas.v1).
   - (8.23.0, pedido do Herick) FEMININO OU MASCULINO é a primeira pergunta (escolherGenero; a última escolha fica em cfg.genero). No feminino: o campeonato com o mata-mata do título onde ele existe
     (S.tit, S.fase 'mm', S.ko), a Copa dos Campeões com 18 times e 6 rodadas, a Libertadores com 16 numa sede só e a Copa do Mundo com 32 (S.fem nas três). Os saves ficam em futebolJs.livreF.v1.
   - Os dados: futebolJs.livre.v1 = { camp, copa } (um campeonato e uma copa salvos) e futebolJs.livreCfg.v1 (as configurações).
   ============================================================================================================================== */
(() => {
  'use strict';
  // (8.23.0, pedido do Herick) FEMININO OU MASCULINO: a escolha vem antes de tudo (escolherGenero) e fica guardada na configuração (genero). O MundoGenero (jogo.js) troca os times,
  //   as ligas, as copas e os textos; aqui ficam os saves separados (futebolJs.livreF.v1) e os formatos das copas femininas (S.fem).
  const FG = () => typeof MundoGenero !== 'undefined' && MundoGenero.fem();
  const CHAVE_M = 'futebolJs.livre.v1', CHAVE_F = 'futebolJs.livreF.v1', CHAVE_CFG = 'futebolJs.livreCfg.v1';
  const escH = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const r1 = (v) => Math.round(v * 10) / 10;
  const embaralha = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const ler = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('[Livre] não gravou:', e); if (typeof Memoria !== 'undefined') Memoria.falhou(e, 0, null, k); return; } if (typeof Memoria !== 'undefined') Memoria.deuCerto(0, k); };   // (9.7.0) avisa na tela
  const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const clique = () => { try { if (Som.clique) Som.clique(); } catch (e) { /* sem som */ } };
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';

  let SBD = null, VZD = null, jogouNaSessao = false;
  const TD = (k) => (SBD && SBD.TIME_DE[k]) || null;
  const TV = (k) => { const q = String(k).startsWith('vz_') ? k.slice(3) : k; return VZD ? VZD.TIMES_VZ.find((t) => t.k === q) : null; };   // (9.6.4) 'vz_galo': o Galo Doido da várzea; 'galo' é o do Brasileirão
  const ehVz = (k) => !TD(k) && !!TV(k);
  const nomeT = (k) => { const x = TD(k) || TV(k) || { nome: k }; return x.selecao ? T(x.nome) : x.nome; };   // (9.9.0) o país no idioma do jogador
  const siglaT = (k) => (TD(k) || TV(k) || { sigla: '?' }).sigla;
  const urlT = (k) => { try { return ehVz(k) ? VZD.urlArte(TV(k).k) : SBD.urlArte(k); } catch (e) { return ''; } };
  const estrelasT = (k) => { const t = TD(k); if (t) return t.estrelas || 3; const v = TV(k); return v ? VZD.estrelas(v) : 3; };
  const forcaT = (k) => { const t = TD(k); if (t) return SBD.forcaTime(t); const v = TV(k); return v ? VZD.forcaTime(v) : { media: 6, gk: 6, def: 6, mid: 6, fwd: 6 }; };
  const elencoT = (k) => { const t = TD(k); if (t) return t.pequeno ? [] : SBD.elencoB(t); const v = TV(k); return v ? VZD.elencoVz(v) : []; };
  const divT = (k) => (TD(k) ? TD(k).div0 || (SBD.TIMES_A.includes(TD(k)) ? 'A' : 'B') : 'VZ');
  // (7.5.2) as ligas: 'A' e 'B' (Brasil), 'ES' (Espanha), 'EN' (Inglaterra), 'FR' (França), 'DE' (Alemanha) e 'IT' (Itália);
  //   e as da América do Sul: 'AR' (Argentina), 'CL' (Chile), 'BO' (Bolívia) e 'CO' (Colômbia)
  const LISTA_DIV = { A: 'TIMES_A', B: 'TIMES_B', ES: 'TIMES_ES', EN: 'TIMES_EN', FR: 'TIMES_FR', DE: 'TIMES_DE', IT: 'TIMES_IT', AR: 'TIMES_AR', CL: 'TIMES_CL', BO: 'TIMES_BO', CO: 'TIMES_CO' };
  // (8.1.14, pedido do Herick) 'ES2', 'EN2'...: as segundas divisões; 'ES3'...: os 4 reservas da terceira; 'FORA': os convidados das continentais (Portugal, Uruguai...)
  const div2 = (div) => /^[A-Z]{2}2$/.test(div || ''), paisDiv = (div) => (/^[A-Z]{2}[23]?$/.test(div || '') ? div.slice(0, 2) : 'BR');
  const timesDiv = (div) => (LISTA_DIV[div] ? SBD[LISTA_DIV[div]] || [] : /^[A-Z]{2}[23]$/.test(div) ? (div[2] === '2' ? SBD.LIGAS_B : SBD.LIGAS_C)[div.slice(0, 2)] || [] : div === 'C' ? SBD.TIMES_C : div === 'FORA' ? SBD.TIMES_FORA || [] : VZD ? VZD.TIMES_VZ.map((t) => (TD(t.k) ? { k: 'vz_' + t.k } : t)) : []).map((t) => t.k);
  const timesResto = () => (FG() ? Object.keys(SBD.TIME_DE).filter((k) => { const t = SBD.TIME_DE[k]; return t.div0 === 'R' && !t.pequeno && !t.gerado; }) : []);   // (8.23.0) os clubes sem time feminino nas divisões: dá para jogar com eles também
  const NOME_DIV = { A: 'Brasileirão A', B: 'Brasileirão B', ES: 'Liga Espanhola', EN: 'Liga Inglesa', FR: 'Liga Francesa', DE: 'Liga Alemã', IT: 'Liga Italiana',
    AR: 'Liga Argentina', CL: 'Liga Chilena', BO: 'Liga Boliviana', CO: 'Liga Colombiana', C: 'Times reservas', R: 'Times reservas', FORA: 'Outros países' };
  const LIGA2_N = { ES: '2ª divisão espanhola', EN: '2ª divisão inglesa', IT: '2ª divisão italiana', DE: '2ª divisão alemã', FR: '2ª divisão francesa', AR: '2ª divisão argentina', CO: '2ª divisão colombiana', CL: '2ª divisão chilena', BO: '2ª divisão boliviana' };   // (traduzidas pelo mundo.js)
  const nomeDiv = (div) => NOME_DIV[div] || (div2(div) ? LIGA2_N[div.slice(0, 2)] : /^[A-Z]{2}3$/.test(div || '') ? 'Times reservas' : 'Brasileirão A');
  const LIGAS_EUROPA = ['EN', 'ES', 'IT', 'DE', 'FR'];
  const europa = (div) => LIGAS_EUROPA.includes(paisDiv(div));
  const LIGAS_SUL = ['AR', 'CO', 'CL', 'BO'];
  const sulAm = (div) => LIGAS_SUL.includes(paisDiv(div));

  // ============================================================================================ A TELA (pixel art, como o menu)
  let raiz = null, cssFeito = false;
  function css() {
    if (cssFeito) return; cssFeito = true;
    const st = document.createElement('style');
    st.textContent = `
#livre { position: fixed; inset: 0; z-index: 20; overflow-y: auto; touch-action: pan-y; -webkit-overflow-scrolling: touch; box-sizing: border-box;
  padding: calc(10px + env(safe-area-inset-top, 0px)) max(14px, env(safe-area-inset-right, 0px)) calc(14px + env(safe-area-inset-bottom, 0px)) max(14px, env(safe-area-inset-left, 0px));
  --mx-ink: #2a1206; --mx-creme: #fff0c8; --mx-laranja: #f0a020; color: var(--mx-creme); font-family: var(--font-body);
  background-color: #150d06; background-image: radial-gradient(ellipse 70% 55% at 50% 30%, rgba(240,160,32,.16), rgba(240,160,32,0) 70%),
    repeating-linear-gradient(90deg, rgba(63,157,42,.14) 0 80px, rgba(63,157,42,0) 80px 160px), repeating-conic-gradient(rgba(0,0,0,.24) 0 25%, rgba(0,0,0,0) 0 50%);
  background-size: auto, auto, 8px 8px; }
#livre[hidden] { display: none; }
#livre .lvCaixa { --p: var(--p3, 3px); box-sizing: border-box; width: min(980px, 100%); margin: 0 auto; padding: 4px 6px 8px;
  border: solid transparent; border-width: calc(var(--p) * 7); border-image: var(--sp-escuro) 7 fill / calc(var(--p) * 7) stretch; image-rendering: pixelated; }
#livre .lvTopo { display: flex; align-items: center; gap: 10px; margin: 0 0 10px; }
#livre .lvTopo:has(.pxBtn) { position: sticky; top: 0; z-index: 4; background: #2e170a; }   /* (9.9.0) o Voltar fica sempre à vista ao rolar */
#livre .lvCaixa.champ .lvTopo:has(.pxBtn), #livre .lvCaixa.liberta .lvTopo:has(.pxBtn), #livre .lvCaixa.mundial .lvTopo:has(.pxBtn), #livre .lvCaixa.inter .lvTopo:has(.pxBtn), #livre .lvCaixa.mclub .lvTopo:has(.pxBtn) { background: inherit; }
#livre .lvTit { flex: 1 1 0; min-width: 0; overflow-wrap: anywhere; margin-right: auto; font: 700 clamp(15px, 2.6vw, 20px)/1.1 var(--font-display); letter-spacing: .1em; color: var(--mx-laranja); text-shadow: 0 2px 0 var(--mx-ink); }
#livre .lvSub { font: 600 12px/1.3 var(--font-body); opacity: .85; margin: -4px 0 10px; }
#livre .pxBtn { --p: var(--p3, 3px); height: auto; min-height: 44px; padding: 4px 10px; font-size: 13px; }
#livre .pxBtn.pxPrim { font-size: 16px; min-height: 52px; }
#livre .lvTopo .pxBtn { width: auto; min-width: 96px; min-height: 38px; font-size: 12px; }
#livre .lvGrade { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 210px), 1fr)); gap: 10px; }
#livre .lvTipo { flex-direction: column; gap: 4px; min-height: 92px; text-transform: none; letter-spacing: .03em; }
#livre .lvGen2 { grid-template-columns: 1fr 1fr; } #livre .lvGen { min-height: 150px; } #livre .lvGen b { font-size: 20px; } #livre .lvGenEsc { display: flex; gap: 8px; } #livre .lvGenEsc img { width: 40px; height: 40px; image-rendering: pixelated; }
#livre .lvTipo b { font: 700 16px/1 var(--font-display); letter-spacing: .1em; text-transform: uppercase; }
#livre .lvTipo small { font: 600 11px/1.25 var(--font-body); opacity: .85; text-shadow: none; }
#livre .lvTipo .lvSelo { position: absolute; top: -8px; right: 6px; z-index: 1; box-shadow: 0 2px 0 rgba(0,0,0,.45); background: #3f9d2a; color: #fff; font: 700 9px/1 var(--font-display); padding: 3px 4px; letter-spacing: .06em; }
#livre .lvTimes { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 8px; }
#livre .lvTime { flex-direction: column; gap: 3px; min-height: 104px; text-transform: none; letter-spacing: .02em; font-size: 11px; }
#livre .lvTime img { width: 44px; height: 44px; image-rendering: pixelated; }
#livre .lvTime b { font: 700 11px/1.15 var(--font-body); text-shadow: 0 1px 0 var(--mx-ink); }
#livre .lvTime .est, #livre .est { color: #ffd23a; font-size: 11px; letter-spacing: 0; text-shadow: 0 1px 0 #000; }
#livre .lvTime.off { opacity: .35; pointer-events: none; }
#livre .lvAbas { display: flex; gap: 6px; margin: 0 0 10px; flex-wrap: wrap; }
#livre .lvAbas .pxBtn { width: auto; min-width: 110px; min-height: 36px; font-size: 12px; }
#livre .pxBtn.on { border-image-source: var(--sp-grama); }
#livre .lvAbasM { gap: 4px; } #livre .lvAbasM .pxBtn { flex: 1 1 auto; min-width: 0; min-height: 44px; padding: 0 6px; font-size: 11px; }
#livre .lvFixo { position: sticky; top: -10px; z-index: 2; background: #2f150b; padding-top: 4px; }
#livre .lvMapas { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 6px; }
#livre .lvMapas.poucos { grid-template-columns: repeat(3, 1fr); }
#livre .lvMapa { position: relative; display: block; box-sizing: border-box; min-width: 0; aspect-ratio: 16 / 9; min-height: 84px; margin: 0; padding: 0; overflow: hidden; border: 2px solid var(--mx-ink); outline: 2px solid transparent; background: #2b3a22; color: #fff; cursor: pointer; touch-action: pan-y; }
#livre .lvMapa img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; } #livre .lvMapa:active, #livre .lvMapa:focus-visible { outline-color: var(--mx-laranja); }
#livre .lvMapa b { position: absolute; left: 0; right: 0; bottom: 0; padding: 14px 7px 5px; font: 700 12px/1.15 var(--font-body); text-align: left; overflow-wrap: anywhere; background: linear-gradient(rgba(12,8,4,0), rgba(12,8,4,.86) 55%); text-shadow: 0 1px 0 #000; }
#livre .lvMapa .n { position: absolute; right: 5px; top: 5px; padding: 3px 5px; font: 700 12px/1 var(--font-body); font-style: normal; background: rgba(12,8,4,.72); } #livre .lvMapa .ca { position: absolute; left: 5px; top: 5px; padding: 4px; background: var(--mx-laranja); color: var(--mx-ink); line-height: 0; } #livre .lvMapa .ca svg { width: 12px; height: 12px; }
#livre .lvCard { --p: var(--p2, 2px); box-sizing: border-box; padding: 6px 8px; margin: 0 0 10px; border: solid transparent; border-width: calc(var(--p) * 7);
  border-image: var(--sp-escuro) 7 fill / calc(var(--p) * 7) stretch; image-rendering: pixelated; }
#livre .lvCard h3 { margin: 0 0 6px; font: 700 13px/1.2 var(--font-display); letter-spacing: .08em; color: var(--mx-laranja); display: flex; align-items: center; gap: 6px; }
#livre .lvCard h3 img { width: 22px; height: 22px; image-rendering: pixelated; }
#livre .lvCard p { margin: 3px 0; font: 600 12.5px/1.35 var(--font-body); }
#livre .lvBtns { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
#livre .lvBtns .pxBtn { flex: 1 1 150px; width: auto; }
#livre table.lvTab { width: 100%; border-collapse: collapse; font: 600 12px/1.25 var(--font-body); }
#livre .lvTab th { font: 700 10px/1 var(--font-display); color: var(--mx-laranja); text-align: center; padding: 4px 2px; }
#livre .lvTab td { text-align: center; padding: 3px 2px; border-top: 1px solid rgba(255,240,200,.12); }
#livre .lvTab td.n { text-align: left; white-space: normal; overflow-wrap: anywhere; line-height: 1.15; max-width: 0; width: 46%; }
#livre .lvTab td.n img { width: 18px; height: 18px; vertical-align: middle; image-rendering: pixelated; margin-right: 4px; }
#livre .lvTab tr.nos td { background: rgba(240,160,32,.22); }
#livre .lvTab tr.z1 td:first-child { box-shadow: inset 4px 0 0 #3f9d2a; }
#livre .lvTab tr.z2 td:first-child { box-shadow: inset 4px 0 0 #2a7ad6; }
#livre .lvTab tr.z3 td:first-child { box-shadow: inset 4px 0 0 #c8202e; }
#livre .z_c1 { --z: #2a7ad6; } #livre .z_pre { --z: #5fb8e0; } #livre .z_c2 { --z: #e8742a; } #livre .z_c3 { --z: #9a50d0; } #livre .z_sobe { --z: #3f9d2a; } #livre .z_po { --z: #d8a820; } #livre .z_out { --z: #d86020; } #livre .z_cai { --z: #c8202e; }
#livre .lvTab tr[class*="z_"] td:first-child { box-shadow: inset 4px 0 0 var(--z); } #livre .lvLeg span { white-space: nowrap; display: inline-block; } #livre .lvLeg span i { background: var(--z); }
#livre .lvParte { font: 700 13px/1.2 var(--font-display); margin: 12px 0 6px; }
#livre .lvLeg { font: 600 11px/1.3 var(--font-body); opacity: .85; margin-top: 6px; }
#livre .lvLeg i { display: inline-block; width: 10px; height: 10px; vertical-align: -1px; margin: 0 4px 0 10px; }
#livre .lvJogo { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 4px 2px; border-top: 1px solid rgba(255,240,200,.12); font: 600 12px/1.2 var(--font-body); }
#livre .lvJogo.nos { background: rgba(240,160,32,.2); }
#livre .lvJogo span { flex: 1 1 0; display: flex; align-items: center; gap: 4px; min-width: 0; }
#livre .lvJogo span:last-child { justify-content: flex-end; text-align: right; }
#livre .lvJogo img { width: 20px; height: 20px; image-rendering: pixelated; }
#livre .lvJogo b { flex: 0 0 auto; min-width: 54px; text-align: center; font-family: var(--font-display); }
#livre .lvVs { display: flex; align-items: center; justify-content: center; gap: clamp(10px, 4vw, 40px); margin: 6px 0; }
#livre .lvVs div { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; max-width: 40%; }
#livre .lvVs img { width: 64px; height: 64px; image-rendering: pixelated; }
#livre .lvVs .x { font: 700 26px/1 var(--font-display); color: var(--mx-laranja); }
#livre .lvTag { display: inline-block; padding: 2px 6px; font: 700 10px/1.2 var(--font-display); letter-spacing: .08em; background: #3f9d2a; color: #fff; }
#livre .lvTag.fora { background: #b5640c; } #livre .lvTag.neutro { background: #5d6472; } #livre .lvTag.mal { background: #c8202e; }
#livre .lvOpc { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); }
#livre .lvOpc .lvCard { margin: 0; }
#livre .lvChips { display: flex; flex-wrap: wrap; gap: 6px; }
#livre .lvChips.lvMuitos { max-height: 132px; overflow-y: auto; padding-right: 4px; }
#livre .lvChips.lvMuitos .pxBtn { font-size: 11px; padding: 4px 7px; }
#livre .lvChips .pxBtn { width: auto; min-width: 0; min-height: 34px; font-size: 11.5px; padding: 2px 8px; letter-spacing: .04em; text-transform: none; flex: 0 0 auto; }
#livre .lvMsg { font: 600 13px/1.4 var(--font-body); margin: 4px 0 10px; }
#livre .lvAnuncio { width: min(720px, 100%); text-align: center; display: flex; flex-direction: column; align-items: center; }
#livre .lvAnuncio .lvTit { margin: 0 0 2px; }
#livre .lvAnuncio .lvAnHerick { display: flex; justify-content: center; }
#livre .lvAnuncio .lvAnCv { width: 170px; height: 170px; display: block; }
#livre .lvAnuncio .lvMsg { max-width: 600px; margin: 2px auto 10px; }
#livre .lvAnBtns { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; width: 100%; }
#livre .lvAnBtns .lvTipo { flex: 0 1 260px; min-height: 76px; }
#livre .lvAnBtns .lvTipo b { font-size: 13px; line-height: 1.25; }
@media (max-height: 460px) { #livre .lvAnuncio .lvAnCv { width: 130px; height: 130px; } #livre .lvAnBtns .lvTipo { min-height: 60px; } }
#livre .lvLista { margin: 0; padding: 0; list-style: none; font: 600 12px/1.35 var(--font-body); }
#livre .lvLista li { display: flex; justify-content: space-between; gap: 8px; padding: 3px 0; border-top: 1px solid rgba(255,240,200,.12); }
#livre .lvLista li.nos { color: var(--mx-laranja); }
/* o confronto (a encarada) */
#livre .lvPalco { position: relative; height: clamp(190px, calc(44 * var(--avh, 1vh)), 360px); margin: 0 0 8px; overflow: hidden; background: linear-gradient(90deg, var(--c1), #120c06 50%, var(--c2)); }
#livre .lvPalco canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
#livre .lvPalco .lado { position: absolute; top: 8px; display: flex; flex-direction: column; align-items: center; gap: 3px; width: 30%; text-align: center; z-index: 1; text-shadow: 0 2px 0 #000; }
#livre .lvPalco .lado.a { left: 6px; } #livre .lvPalco .lado.b { right: 6px; }
#livre .lvPalco .lado img { width: clamp(40px, calc(9 * var(--avh, 1vh)), 64px); height: auto; image-rendering: pixelated; }
#livre .lvPalco .lado b { font: 700 clamp(11px, calc(2.2 * var(--avh, 1vh)), 15px)/1.15 var(--font-display); letter-spacing: .05em; }
#livre .lvPausa { border-color: var(--mx-laranja); margin-bottom: 10px; }
#livre .lvPausa h3 { justify-content: center; font-size: 15px; }
#livre .lvKits { display: flex; gap: 6px; margin-top: 4px; }
#livre .lvKit { position: relative; width: 40px; height: 40px; padding: 2px; display: grid; place-items: center; background: rgba(0,0,0,.45); border: 2px solid rgba(255,255,255,.35); cursor: pointer; }
#livre .lvKit.on { border-color: var(--mx-laranja); background: rgba(247,148,29,.25); box-shadow: 0 0 0 2px #000; }
#livre .lvKit small { position: absolute; right: 1px; bottom: 0; font: 700 9px/1 var(--font-display); color: #fff; text-shadow: 0 1px 0 #000; }
#livre .lvPalco .xx { position: absolute; left: 50%; bottom: 8px; transform: translateX(-50%); font: 700 clamp(16px, calc(4 * var(--avh, 1vh)), 26px)/1 var(--font-display); color: #fff; text-shadow: 0 3px 0 #000; z-index: 1; white-space: nowrap; }
#livre .lvBarra { display: grid; grid-template-columns: 62px 1fr 32px; gap: 6px; align-items: center; font: 600 11px/1 var(--font-body); margin: 3px 0; }
#livre .lvBarra i { display: block; height: 8px; background: rgba(255,255,255,.12); }
#livre .lvBarra b { display: block; height: 100%; background: #3f9d2a; }
#livre .lvBarra b.alto { background: #f0a020; } #livre .lvBarra b.baixo { background: #c8202e; }
#livre .lvCampo { position: relative; height: 180px; background: repeating-linear-gradient(90deg, #2b7a33 0 10%, #2f8538 10% 20%); border: 2px solid rgba(255,255,255,.4); }
#livre .lvJ { position: absolute; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; font: 600 9px/1.05 var(--font-body); max-width: 66px; text-align: center; text-shadow: 0 1px 0 #000; }
#livre .lvJ i { width: 12px; height: 12px; border-radius: 50%; background: var(--c); border: 2px solid #fff; }
#livre .lvJ em { font-style: normal; color: #ffd23a; }
#livre .lvJ.voce i { border-color: #f0a020; box-shadow: 0 0 0 2px #f0a020; } #livre .lvJ.fora i { opacity: .3; }
#livre .lvTicker { text-align: center; }
#livre .lvTicker .pl { font: 700 40px/1 var(--font-display); margin: 8px 0; }
#livre .lvMed { display: block; font: 600 10px/1.2 var(--font-body); opacity: .8; text-shadow: none; letter-spacing: .02em; }
#lvPreto { position: fixed; inset: 0; z-index: 45; background: #000; opacity: 0; pointer-events: none; transition: opacity .4s linear; }
#lvPreto.on { opacity: 1; pointer-events: auto; }
#livre .lvIda { display: inline-block; margin-top: 3px; font: 700 12px/1.25 var(--font-display); color: #fff; opacity: 1; }
#lvPular { position: fixed; z-index: 46; right: max(14px, env(safe-area-inset-right, 0px)); bottom: calc(14px + env(safe-area-inset-bottom, 0px)); width: auto !important; min-width: 110px; --p: var(--p2, 2px) !important; min-height: 40px !important; font-size: 12px !important; }
#lvLegenda { position: fixed; z-index: 44; left: 50%; bottom: calc(22px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); max-width: calc(100% - 160px); text-align: center;
  font: 700 clamp(12px, calc(2.6 * var(--avh, 1vh)), 17px)/1.25 var(--font-display); letter-spacing: .08em; color: #fff; text-shadow: 0 2px 0 #000, 0 0 6px #000; pointer-events: none; }
/* a Copa dos Campeões: azul-noite, estrelas e prata */
#livre.lvChamp { background-color: #020718; background-image: radial-gradient(ellipse 75% 55% at 50% 22%, rgba(52,92,214,.42), rgba(2,7,24,0) 70%),
  radial-gradient(circle at 12% 18%, rgba(255,255,255,.95) 0 1px, rgba(255,255,255,0) 1.6px), radial-gradient(circle at 63% 71%, rgba(255,255,255,.75) 0 1px, rgba(255,255,255,0) 1.6px),
  radial-gradient(circle at 37% 44%, rgba(200,215,255,.7) 0 1px, rgba(255,255,255,0) 1.6px), radial-gradient(circle at 85% 12%, rgba(255,255,255,.6) 0 1.4px, rgba(255,255,255,0) 2px);
  background-size: auto, 97px 89px, 131px 113px, 173px 157px, 241px 211px; }
#livre .lvCaixa.champ { border-image: none; border: 3px solid #b9c3d3; box-shadow: 0 0 0 3px #06143a, 0 0 26px rgba(80,130,255,.38); background: linear-gradient(180deg, rgba(14,38,112,.94), rgba(3,10,34,.96)); padding: 8px 10px 10px; }
#livre .lvCaixa.champ .lvTit { color: #e8eef8; text-shadow: 0 2px 0 #020718, 0 0 10px rgba(140,180,255,.6); }
#livre .lvCaixa.champ .cpLogo { width: 40px; height: 40px; image-rendering: pixelated; filter: drop-shadow(0 0 6px rgba(150,190,255,.7)); }
#livre .lvCaixa.champ .lvCard { border-image: none; border: 2px solid rgba(185,195,211,.45); background: rgba(6,20,58,.78); }
#livre .lvCaixa.champ .lvCard h3, #livre .lvCaixa.champ .lvTab th { color: #b9d0ff; }
#livre .lvCaixa.champ .lvTab tr.nos td, #livre .lvCaixa.champ .lvJogo.nos { background: rgba(120,160,255,.22); }
#livre .lvCaixa.champ .lvLista li.nos { color: #ffd23a; }
#livre .lvCaixa.champ .lvVs .x { color: #e4e9f2; }
#livre .lvJogo span.v { color: #ffd23a; }
#livre .lvPalco.champ { background: radial-gradient(ellipse 60% 70% at 50% 35%, #2147b0, #0a1d5c 55%, #020718);
  box-shadow: inset 0 0 0 2px rgba(185,195,211,.5), inset 0 -40px 60px rgba(0,0,0,.45); }
#livre .lvPalco.champ::before { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: .9;
  background-image: radial-gradient(circle at 18% 22%, #fff 0 1px, rgba(255,255,255,0) 1.6px), radial-gradient(circle at 71% 64%, rgba(255,255,255,.8) 0 1px, rgba(255,255,255,0) 1.6px), radial-gradient(circle at 42% 38%, rgba(210,225,255,.8) 0 1px, rgba(255,255,255,0) 1.6px);
  background-size: 61px 53px, 89px 71px, 113px 97px; animation: cpPisca 2.6s steps(2) infinite; }
@keyframes cpPisca { 50% { opacity: .45; } }
#livre .lvPalco.champ .cpMarca { position: absolute; left: 50%; top: 6%; width: 34%; max-width: 190px; transform: translateX(-50%); opacity: .22; image-rendering: pixelated; pointer-events: none; }
#livre .lvPalco.champ .cpChao { position: absolute; left: 0; right: 0; bottom: 0; height: 22%; background: linear-gradient(180deg, rgba(185,195,211,0), rgba(185,195,211,.18)); border-top: 1px solid rgba(185,195,211,.35); pointer-events: none; }
#livre .lvPalco.champ .xx { color: #e8eef8; text-shadow: 0 3px 0 #020718, 0 0 12px rgba(140,180,255,.8); }
#livre .lvPalco.champ .lvTag { background: #1b3a9a; } #livre .lvPalco.champ .lvTag.fora { background: #55617a; }
/* a Libertadores: a noite preta e dourada, as bandeirinhas de papel picado e o brilho quente */
#livre.lvLiberta { background-color: #050302; background-image: radial-gradient(ellipse 75% 55% at 50% 20%, rgba(200,120,30,.32), rgba(5,3,2,0) 70%),
  linear-gradient(180deg, rgba(5,3,2,0) 0 60%, rgba(74,26,8,.35)), repeating-conic-gradient(rgba(242,194,48,.05) 0 25%, rgba(0,0,0,0) 0 50%);
  background-size: auto, auto, 12px 12px; }
#livre .lvCaixa.liberta { border-image: none; border: 3px solid #c8901a; box-shadow: 0 0 0 3px #140904, 0 0 24px rgba(242,170,48,.32); background: linear-gradient(180deg, rgba(42,18,6,.95), rgba(8,4,2,.97)); padding: 8px 10px 10px; position: relative; }
#livre .lvCaixa.liberta::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 12px; pointer-events: none; opacity: .85;
  background: linear-gradient(90deg, #e0312b 0 14.28%, #f2c230 14.28% 28.56%, #2bb673 28.56% 42.84%, #2a72d6 42.84% 57.12%, #9b4fd0 57.12% 71.4%, #f07a1a 71.4% 85.68%, #f4f4f0 85.68%);
  background-size: 168px 12px; -webkit-mask: repeating-linear-gradient(90deg, #000 0 20px, transparent 20px 24px), linear-gradient(180deg, #000 0 8px, transparent 8px);
  mask: repeating-linear-gradient(90deg, #000 0 20px, transparent 20px 24px); clip-path: polygon(0 0, 100% 0, 100% 70%, 98% 100%, 96% 70%, 94% 100%, 92% 70%, 90% 100%, 88% 70%, 86% 100%, 84% 70%, 82% 100%, 80% 70%, 78% 100%, 76% 70%, 74% 100%, 72% 70%, 70% 100%, 68% 70%, 66% 100%, 64% 70%, 62% 100%, 60% 70%, 58% 100%, 56% 70%, 54% 100%, 52% 70%, 50% 100%, 48% 70%, 46% 100%, 44% 70%, 42% 100%, 40% 70%, 38% 100%, 36% 70%, 34% 100%, 32% 70%, 30% 100%, 28% 70%, 26% 100%, 24% 70%, 22% 100%, 20% 70%, 18% 100%, 16% 70%, 14% 100%, 12% 70%, 10% 100%, 8% 70%, 6% 100%, 4% 70%, 2% 100%, 0 70%); }
#livre .lvCaixa.liberta .lvTopo { margin-top: 10px; }
#livre .lvCaixa.liberta .lvTit { color: #f6d77a; text-shadow: 0 2px 0 #050302, 0 0 10px rgba(242,170,48,.55); }
#livre .lvCaixa.liberta .cpLogo { width: 40px; height: 40px; image-rendering: pixelated; filter: drop-shadow(0 0 6px rgba(242,180,60,.7)); }
#livre .lvCaixa.liberta .lvCard { border-image: none; border: 2px solid rgba(200,144,26,.5); background: rgba(20,9,4,.82); }
#livre .lvCaixa.liberta .lvCard.lvMeu { border-color: #f2c230; box-shadow: 0 0 0 2px rgba(242,194,48,.25); }
#livre .lvCaixa.liberta .lvCard h3, #livre .lvCaixa.liberta .lvTab th { color: #f2c230; }
#livre .lvCaixa.liberta .lvTab tr.nos td, #livre .lvCaixa.liberta .lvJogo.nos { background: rgba(242,194,48,.18); }
#livre .lvCaixa.liberta .lvLista li.nos { color: #ffd23a; }
#livre .lvCaixa.liberta .lvVs .x { color: #f6d77a; }
#livre .lvCaixa.liberta .pxBtn.on { border-image-source: var(--sp-laranja, var(--sp-grama)); }
#livre .lvPalco.liberta { background: radial-gradient(ellipse 60% 75% at 50% 38%, #6a2a0c, #2a1206 52%, #050302);
  box-shadow: inset 0 0 0 2px rgba(200,144,26,.6), inset 0 -40px 60px rgba(0,0,0,.5); }
#livre .lvPalco.liberta::before { content: ''; position: absolute; left: 50%; top: 34%; width: 170%; aspect-ratio: 1 / 1; pointer-events: none; opacity: .5;
  background: repeating-conic-gradient(from 0deg at 50% 50%, rgba(242,194,48,.22) 0 6deg, rgba(0,0,0,0) 6deg 18deg); border-radius: 50%;
  transform: translate(-50%, -50%); will-change: transform; animation: lbGira 18s linear infinite; }
@keyframes lbGira { from { transform: translate(-50%, -50%) rotate(0deg); } to { transform: translate(-50%, -50%) rotate(360deg); } }
#livre .lvPalco.liberta .cpMarca { position: absolute; left: 50%; top: 5%; width: 34%; max-width: 190px; transform: translateX(-50%); opacity: .26; image-rendering: pixelated; pointer-events: none; }
#livre .lvPalco.liberta .cpChao { position: absolute; left: 0; right: 0; bottom: 0; height: 22%; background: linear-gradient(180deg, rgba(242,194,48,0), rgba(242,194,48,.16)); border-top: 1px solid rgba(242,194,48,.35); pointer-events: none; }
#livre .lvPalco.liberta .lbPicado { position: absolute; left: -2%; right: -2%; top: 0; height: 18px; pointer-events: none; z-index: 0;
  background: linear-gradient(90deg, #e0312b 0 14.28%, #f2c230 14.28% 28.56%, #2bb673 28.56% 42.84%, #2a72d6 42.84% 57.12%, #9b4fd0 57.12% 71.4%, #f07a1a 71.4% 85.68%, #f4f4f0 85.68%); background-size: 154px 18px;
  -webkit-mask: radial-gradient(circle at 50% 45%, transparent 0 2px, #000 2.5px) 0 0 / 22px 18px, repeating-linear-gradient(90deg, #000 0 18px, transparent 18px 22px);
  -webkit-mask-composite: source-in; mask: repeating-linear-gradient(90deg, #000 0 18px, transparent 18px 22px); animation: lbBalanca 3s ease-in-out infinite alternate; transform-origin: 50% 0; opacity: .9; }
#livre .lvPalco.liberta .lbPicado.b { top: 22px; height: 14px; background-position: 70px 0; animation-delay: -1.4s; opacity: .7; }
@keyframes lbBalanca { from { transform: rotate(-.6deg) translateY(0); } to { transform: rotate(.6deg) translateY(2px); } }
#livre .lvPalco.liberta .xx { color: #f6d77a; text-shadow: 0 3px 0 #050302, 0 0 12px rgba(242,170,48,.8); }
#livre .lvPalco.liberta .lvTag { background: #a8700e; } #livre .lvPalco.liberta .lvTag.fora { background: #5a4a3a; }
#livre .lvPalco.liberta .lado { top: 40px; }
/* (8.0.39) a Copa do Mundo: a noite azul, o dourado da taça, as duas faixas verdes e as estrelas */
#livre.lvMundial { background-color: #02040c; background-image: radial-gradient(ellipse 75% 55% at 50% 18%, rgba(40,110,220,.38), rgba(2,4,12,0) 70%),
  linear-gradient(180deg, rgba(2,4,12,0) 0 60%, rgba(18,74,134,.3)), radial-gradient(circle, rgba(255,244,194,.5) 0 1px, rgba(0,0,0,0) 1.5px);
  background-size: auto, auto, 46px 38px; }
#livre .lvCaixa.mundial { border-image: none; border: 3px solid #f2c230; box-shadow: 0 0 0 3px #06122b, 0 0 26px rgba(90,160,255,.35); background: linear-gradient(180deg, rgba(10,37,80,.95), rgba(2,6,18,.97)); padding: 8px 10px 10px; position: relative; }
#livre .lvCaixa.mundial::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 9px; pointer-events: none;
  background: linear-gradient(180deg, #1f8a4a 0 3px, #f2c230 3px 6px, #1f8a4a 6px 9px); opacity: .95; }
#livre .lvCaixa.mundial .lvTopo { margin-top: 9px; }
#livre .lvCaixa.mundial .lvTit { color: #fff4c2; text-shadow: 0 2px 0 #02040c, 0 0 10px rgba(242,194,48,.6); }
#livre .lvCaixa.mundial .cpLogo { width: 40px; height: 40px; image-rendering: pixelated; filter: drop-shadow(0 0 6px rgba(242,194,48,.7)); }
#livre .lvCaixa.mundial .lvCard { border-image: none; border: 2px solid rgba(242,194,48,.45); background: rgba(4,12,32,.84); }
#livre .lvCaixa.mundial .lvCard.lvMeu { border-color: #f2c230; box-shadow: 0 0 0 2px rgba(242,194,48,.25); }
#livre .lvCaixa.mundial .lvCard h3, #livre .lvCaixa.mundial .lvTab th { color: #f2c230; }
#livre .lvCaixa.mundial .lvTab tr.nos td, #livre .lvCaixa.mundial .lvJogo.nos { background: rgba(242,194,48,.18); }
#livre .lvCaixa.mundial .lvLista li.nos { color: #ffd23a; }
#livre .lvCaixa.mundial .lvVs .x { color: #fff4c2; }
#livre .lvPalco.mundial { background: radial-gradient(ellipse 60% 75% at 50% 38%, #124a86, #0a2550 52%, #02040c);
  box-shadow: inset 0 0 0 2px rgba(242,194,48,.6), inset 0 -40px 60px rgba(0,0,0,.5); }
#livre .lvPalco.mundial::before { content: ''; position: absolute; left: 50%; top: 34%; width: 170%; aspect-ratio: 1 / 1; pointer-events: none; opacity: .45;
  background: repeating-conic-gradient(from 0deg at 50% 50%, rgba(150,200,255,.2) 0 5deg, rgba(0,0,0,0) 5deg 20deg); border-radius: 50%;
  transform: translate(-50%, -50%); will-change: transform; animation: lbGira 24s linear infinite; }
#livre .lvPalco.mundial .cpMarca { position: absolute; left: 50%; top: 5%; width: 34%; max-width: 190px; transform: translateX(-50%); opacity: .3; image-rendering: pixelated; pointer-events: none; }
#livre .lvPalco.mundial .cpChao { position: absolute; left: 0; right: 0; bottom: 0; height: 22%; background: linear-gradient(180deg, rgba(31,138,74,0), rgba(31,138,74,.3)); border-top: 2px solid rgba(242,194,48,.5); pointer-events: none; }
#livre .lvPalco.mundial .xx { color: #fff4c2; text-shadow: 0 3px 0 #02040c, 0 0 12px rgba(242,194,48,.8); }
#livre .lvPalco.mundial .lvTag { background: #1f8a4a; } #livre .lvPalco.mundial .lvTag.fora { background: #4a5a7a; }
#livre .lvLista .mcN { flex: 1; min-width: 0; display: flex; align-items: center; gap: 5px; } #livre .lvLista .mcN + small { flex: none; align-self: center; } #livre .lvTab td.n.mcT { white-space: normal; overflow: visible; text-overflow: clip; max-width: none; line-height: 1.1; }
#livre .lvTipo[data-a="inter"] b { font-size: 12px; letter-spacing: 0; }
/* (9.4.0) os Mundiais de clubes: a Copa Intercontinental (petróleo e prata) e o Mundial de Clubes (vinho e ouro), as mesmas peças com as cores nas variáveis --m1 a --m5 */
#livre .lvCaixa.inter, #livre .lvPalco.inter { --m1: #1f6a80; --m2: #0a1a24; --m3: #04080c; --m4: #d5dde6; --m5: #f2f8fb; --mr: 70, 200, 220; --mo: 213, 221, 230; }
#livre .lvCaixa.mclub, #livre .lvPalco.mclub { --m1: #6e2050; --m2: #2a0c22; --m3: #0a0408; --m4: #f2c230; --m5: #fff4c2; --mr: 216, 71, 138; --mo: 242, 194, 48; }
#livre.lvInter { background-color: #04080c; background-image: radial-gradient(ellipse 75% 55% at 50% 18%, rgba(70,200,220,.26), rgba(4,8,12,0) 70%), linear-gradient(180deg, rgba(4,8,12,0) 0 60%, rgba(31,106,128,.3)); }
#livre.lvMclub { background-color: #0a0408; background-image: radial-gradient(ellipse 75% 55% at 50% 18%, rgba(216,71,138,.26), rgba(10,4,8,0) 70%), linear-gradient(180deg, rgba(10,4,8,0) 0 60%, rgba(110,32,80,.32)); }
#livre .lvCaixa:is(.inter, .mclub) { border-image: none; border: 3px solid var(--m4); box-shadow: 0 0 0 3px var(--m3), 0 0 26px rgba(var(--mr), .3); background: linear-gradient(180deg, var(--m2), var(--m3)); padding: 8px 10px 10px; position: relative; }
#livre .lvCaixa.inter::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 6px; pointer-events: none; background: linear-gradient(90deg, #2f6fe0 0 16.66%, #f2c230 16.66% 33.33%, #e0483a 33.33% 50%, #2fa35a 50% 66.66%, #ee8a2c 66.66% 83.33%, #46c8dc 83.33%); }
#livre .lvCaixa.mclub::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 6px; pointer-events: none; background: repeating-linear-gradient(90deg, #f2c230 0 6px, #6e2050 6px 12px); }
#livre .lvCaixa:is(.inter, .mclub) .lvTopo { margin-top: 6px; }
#livre .lvCaixa:is(.inter, .mclub) .lvTit { color: var(--m5); text-shadow: 0 2px 0 var(--m3), 0 0 10px rgba(var(--mr), .6); }
#livre .lvCaixa:is(.inter, .mclub) .cpLogo { width: 40px; height: 40px; image-rendering: pixelated; filter: drop-shadow(0 0 6px rgba(var(--mo), .6)); }
#livre .lvCaixa:is(.inter, .mclub) .lvCard { border-image: none; border: 2px solid rgba(var(--mo), .4); background: rgba(0, 0, 0, .42); }
#livre .lvCaixa:is(.inter, .mclub) .lvCard.lvMeu { border-color: var(--m4); box-shadow: 0 0 0 2px rgba(var(--mo), .25); }
#livre .lvCaixa:is(.inter, .mclub) .lvCard h3, #livre .lvCaixa:is(.inter, .mclub) .lvTab th { color: var(--m4); }
#livre .lvCaixa:is(.inter, .mclub) .lvTab tr.nos td, #livre .lvCaixa:is(.inter, .mclub) .lvJogo.nos { background: rgba(var(--mo), .18); }
#livre .lvCaixa:is(.inter, .mclub) .lvLista li.nos { color: var(--m5); }
#livre .lvCaixa:is(.inter, .mclub) .lvVs .x { color: var(--m5); }
#livre .lvPalco:is(.inter, .mclub) { background: radial-gradient(ellipse 60% 75% at 50% 38%, var(--m1), var(--m2) 52%, var(--m3)); box-shadow: inset 0 0 0 2px rgba(var(--mo), .6), inset 0 -40px 60px rgba(0,0,0,.5); }
#livre .lvPalco:is(.inter, .mclub)::before { content: ''; position: absolute; left: 50%; top: 34%; width: 170%; aspect-ratio: 1 / 1; pointer-events: none; opacity: .45; background: repeating-conic-gradient(from 0deg at 50% 50%, rgba(var(--mo), .2) 0 5deg, rgba(0,0,0,0) 5deg 20deg); border-radius: 50%; transform: translate(-50%, -50%); will-change: transform; animation: lbGira 24s linear infinite; }
#livre .lvPalco:is(.inter, .mclub) .cpMarca { position: absolute; left: 50%; top: 5%; width: 34%; max-width: 190px; transform: translateX(-50%); opacity: .3; image-rendering: pixelated; pointer-events: none; }
#livre .lvPalco:is(.inter, .mclub) .cpChao { position: absolute; left: 0; right: 0; bottom: 0; height: 22%; background: linear-gradient(180deg, rgba(var(--mr), 0), rgba(var(--mr), .24)); border-top: 2px solid rgba(var(--mo), .5); pointer-events: none; }
#livre .lvPalco:is(.inter, .mclub) .xx { color: var(--m5); text-shadow: 0 3px 0 var(--m3), 0 0 12px rgba(var(--mo), .8); }
#livre .lvPalco:is(.inter, .mclub) .lvTag { background: var(--m1); } #livre .lvPalco:is(.inter, .mclub) .lvTag.fora { background: #4a4a5a; }
@media (max-height: 460px) { #livre .lvPalco { height: calc(56 * var(--avh, 1vh)); } #livre .lvTime { min-height: 88px; } #livre .lvTipo { min-height: 72px; } }
@media (orientation: portrait) { #livre .lvCampo { height: 150px; } }`;
    document.head.appendChild(st);
  }
  function tela(html) {
    css();
    if (!raiz) { raiz = document.createElement('div'); raiz.id = 'livre'; (document.getElementById('raizJogo') || document.body).appendChild(raiz); }
    raiz.hidden = false; raiz.innerHTML = html; raiz.scrollTop = 0; raiz.classList.toggle('lvChamp', html.indexOf('lvCaixa champ') >= 0); raiz.classList.toggle('lvLiberta', html.indexOf('lvCaixa liberta') >= 0); raiz.classList.toggle('lvInter', html.indexOf('lvCaixa inter') >= 0); raiz.classList.toggle('lvMclub', html.indexOf('lvCaixa mclub') >= 0); raiz.classList.toggle('lvMundial', html.indexOf('lvCaixa mundial') >= 0); raiz.classList.toggle('lvCheio', html.indexOf('etTela') >= 0);   // (8.0.39)
    return raiz;
  }
  function esconder() { if (raiz) { raiz.hidden = true; raiz.innerHTML = ''; } }
  // espera um toque num [data-a] (ou [data-k]) da tela: devolve { a, k, el }
  function escolha(el, filtro) {
    return new Promise((ok) => {
      const f = (e) => {
        const b = e.target.closest('[data-a],[data-k]'); if (!b || b.disabled || !el.contains(b)) return;
        if (filtro && !filtro(b)) return;
        clique(); el.removeEventListener('click', f); ok({ a: b.dataset.a || '', k: b.dataset.k || '', el: b });
      };
      el.addEventListener('click', f);
    });
  }
  const topo = (titulo, voltar) => '<div class="lvTopo"><div class="lvTit">' + escH(titulo) + '</div>' + (voltar !== false ? '<button type="button" class="pxBtn" data-a="voltar">' + escH(T('Voltar')) + '</button>' : '') + '</div>';
  async function confirmar(titulo, msg, sim, nao) {
    const el = tela('<div class="lvCaixa">' + topo(titulo, false) + '<p class="lvMsg">' + escH(msg) + '</p><div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="sim">' + escH(sim) + '</button><button type="button" class="pxBtn" data-a="nao">' + escH(nao) + '</button></div></div>');
    return (await escolha(el)).a === 'sim';
  }
  // a tela preta (fade) e o botão "Pular"
  let pretoEl = null;
  function preto(on, ms) {
    if (!pretoEl) { css(); pretoEl = document.createElement('div'); pretoEl.id = 'lvPreto'; (document.getElementById('raizJogo') || document.body).appendChild(pretoEl); }
    ms = ms == null ? 400 : ms; pretoEl.style.transitionDuration = ms + 'ms';
    void pretoEl.offsetWidth; pretoEl.classList.toggle('on', !!on);
    return esperar(ms + 30);
  }

  // ============================================================================================ AS CONFIGURAÇÕES DA PARTIDA
  const CFG0 = { horario: 'auto', clima: 'seco', gramado: 'auto', dur: 300, dif: 'normal', pos: 'FWD', pers: '', abertura: 'completa', bola: '', celeb1: 'aviao', celeb2: 'joelhada', controle: 'um' };   // (7.4.13) controle: 'um' | 'time'
  const cfgSalva = () => Object.assign({}, CFG0, ler(CHAVE_CFG, {}));
  const OPC = {
    horario: [['auto', 'Automático'], ['dia', 'Dia'], ['tarde', 'Tarde'], ['noite', 'Noite']],
    clima: [['seco', 'Seco'], ['chuva', 'Chuva'], ['neve', 'Neve'], ['sorteio', 'Sorteado']],
    gramado: [['auto', 'Do time da casa'], ['baixo', 'Curto'], ['alto', 'Alto']],   // (9.6.2)
    dur: [[180, '3 min'], [300, '5 min'], [480, '8 min'], [600, '10 min']],
    dif: [['muito_facil', 'Muito fácil'], ['facil', 'Fácil'], ['normal', 'Normal'], ['dificil', 'Difícil'], ['muito_dificil', 'Muito difícil'], ['especialista', 'Especialista']],
    pos: [['FWD', 'Atacante'], ['MID', 'Meia'], ['DEF', 'Zagueiro'], ['GK', 'Goleiro']],   // (8.14.0) no gol
    abertura: [['completa', 'Completa'], ['curta', 'Curta'], ['nenhuma', 'Sem abertura']],
    controle: [['um', 'Um jogador'], ['time', 'Time inteiro']],
  };
  const NOME_OPC = { controle: 'Controle', horario: 'Horário', clima: 'Clima', gramado: 'Gramado', dur: 'Duração', estadio: 'Estádio', dif: 'Dificuldade', pos: 'Sua posição', pers: 'Personagem', abertura: 'Abertura', bola: 'Bola', celeb1: 'Comemoração 1', celeb2: 'Comemoração 2' };
  const DICA_OPC = { gramado: 'Curto e seco a bola rola mais; alto e molhado ela trava.', controle: 'Um jogador: só você (na posição escolhida). Time inteiro: você controla quem está com a bola ou mais perto dela (o goleiro joga sozinho).', celeb1: 'As duas comemorações do gol (os dois botões que aparecem depois de marcar). No time inteiro, cada jogador usa as duas dele.', bola: 'A bola da partida (as bolas premium da loja também).', horario: 'Automático: o horário do jogo (o campeonato varia entre dia, tarde e noite).', abertura: 'A cena antes do jogo: o estádio, o ônibus, o vestiário, a torcida e a entrada em campo.', estadio: 'Só no amistoso: nos campeonatos o jogo é no estádio do mandante.' };
  // (7.4.10) as bolas (a padrão e as 15 premium do cosmeticos.js) e as comemorações (todas as do jogo)
  function bolasLista() {
    const L = (window.FutebolCosmeticos && FutebolCosmeticos.dados && FutebolCosmeticos.dados.bolas) || [];
    return [['', 'Bola padrão']].concat(L.map((b) => [b.nome, b.nome]));
  }
  function celebsLista() {
    return typeof CELEBRACOES === 'undefined' ? [] : Object.keys(CELEBRACOES).map((k) => [k, CELEBRACOES[k].nome]).concat(Object.entries(window.ComemoraPassos || {}).map(([k, c]) => [k, c.nome]));   // (8.19.0) e as 30 em grupo
  }
  function estadiosLista() {
    const EA = window.EstadiosA, L = EA ? EA.modelos().map((k) => [k, EA.nome(k)]) : [];
    return [['casa', 'Do time da casa']].concat(L);
  }
  function telaConfig(op) {
    const c = Object.assign({}, op.cfg);
    const linha = (k, lista) => '<div class="lvCard"><h3>' + escH(T(NOME_OPC[k])) + '</h3><div class="lvChips' + (lista.length > 12 ? ' lvMuitos' : '') + '">' + lista.map(([v, n]) => '<button type="button" class="pxBtn' + (String(c[k]) === String(v) ? ' on' : '') + '" data-k="' + k + '" data-v="' + escH(v) + '">' + escH(k === 'estadio' && v !== 'casa' ? n : T(n)) + '</button>').join('') + '</div>' + (DICA_OPC[k] ? '<p style="opacity:.75;font-size:11px">' + escH(T(DICA_OPC[k])) + '</p>' : '') + '</div>';
    const pers = [['', 'Nenhum (você)']].concat((typeof personagensSalvos === 'function' ? personagensSalvos() : []).filter((x) => !FG() || (x.p && x.p.genero === 'F')).map((x) => [x.slot, x.nome]));
    const el = tela('<div class="lvCaixa">' + topo(T('Configurações da partida')) + '<div class="lvOpc">' +
      linha('controle', OPC.controle) + linha('horario', OPC.horario) + linha('clima', OPC.clima) + linha('gramado', OPC.gramado) + linha('dur', OPC.dur) + (op.estadio ? linha('estadio', estadiosLista()) : '') +
      linha('dif', OPC.dif) + linha('pos', OPC.pos) + linha('pers', pers) + linha('abertura', OPC.abertura) +
      linha('bola', bolasLista()) + linha('celeb1', celebsLista()) + linha('celeb2', celebsLista()) + '</div>' +
      '<div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="ok">' + escH(T('Pronto')) + '</button></div></div>');
    return new Promise((ok) => {
      el.onclick = (e) => {
        const b = e.target.closest('[data-a],[data-k]'); if (!b) return;
        clique();
        if (b.dataset.k) { const k = b.dataset.k, v = b.dataset.v; c[k] = k === 'dur' ? Number(v) : v; for (const x of el.querySelectorAll('[data-k="' + k + '"]')) x.classList.toggle('on', x === b); return; }
        el.onclick = null;
        if (b.dataset.a === 'ok') { const s = Object.assign({}, c); delete s.estadio; gravar(CHAVE_CFG, Object.assign(cfgSalva(), s)); ok(c); } else ok(null);
      };
    });
  }

  // ============================================================================================ ESCOLHER O TIME
  //   grupos: [{ id, nome, times: [k] }]; tira = [k] (os que não podem: o próprio time na escolha do adversário)
  function cartaoTime(k, off) {
    return '<button type="button" class="pxBtn lvTime' + (off ? ' off' : '') + '" data-k="' + escH(k) + '"><img src="' + urlT(k) + '" alt=""><b>' + escH(nomeT(k)) + '</b><span class="est">' + '★★★★★☆☆☆☆☆'.slice(5 - estrelasT(k), 10 - estrelasT(k)) + '</span><small class="lvMed">' + escH(Tf('média {0}', Math.round(forcaT(k).media * 10))) + '</small></button>';
  }
  async function escolherTime(titulo, grupos, tira, sub) {
    let g = 0;
    for (;;) {
      const G0 = grupos[g];
      const el = tela('<div class="lvCaixa">' + topo(titulo) + (sub ? '<p class="lvSub">' + escH(sub) + '</p>' : '') +
        (grupos.length > 1 ? '<div class="lvAbas">' + grupos.map((x, i) => '<button type="button" class="pxBtn' + (i === g ? ' on' : '') + '" data-a="aba' + i + '">' + escH(T(x.nome)) + '</button>').join('') + '</div>' : '') +
        (G0.partes || [{ times: G0.times }]).filter((x) => x.times.length).map((x) => (x.nome ? '<h4 class="lvParte">' + escH(T(x.nome)) + '</h4>' : '') + '<div class="lvTimes">' + x.times.map((k) => cartaoTime(k, tira && tira.includes(k))).join('') + '</div>').join('') + '</div>');   // (8.1.14) partes: a 1ª divisão, a 2ª e os reservas de cada país
      const r = await escolha(el);
      if (r.a === 'voltar') return null;
      if (r.a.startsWith('aba')) { g = Number(r.a.slice(3)); continue; }
      if (r.k) return r.k;
    }
  }
  // (9.6.3, pedido do Herick) O MAPA-MÚNDI E O FRENTE A FRENTE (escolhaTime.js). null = o arquivo não veio: fica a tela antiga, de cima
  let ETm = null;
  async function telasNovas() {
    if (!ETm) try { const m = await Promise.race([Fases.carregar('escolhaTime'), esperar(8000)]); ETm = m && m.criar({ T, Tf, escH, tela, clique, esperar, urlT, nomeT, estrelasT, forcaT, TD, timesDiv, nomeDiv, resto: timesResto, selecoes: () => (SELM ? SELM.LISTA : []) }); } catch (e) { console.warn('[Livre] escolhaTime.js:', e); }
    return ETm;
  }
  // as competições que dependem de região: o seu time contra quem pode aparecer nela. O e a escolha de sempre (os grupos e a frase); rivais(k): os participantes com o seu time dentro
  async function escolherFrente(tipo, div, grupos, sub) {
    const E = await telasNovas(); if (!E) return escolherTime(T('Escolha o seu time'), grupos, null, sub ? T(sub) : '');
    const pais = (k) => (TD(k) && TD(k).pais) || 'BR', porLiga = (L) => { const o = []; for (const k of L) { const n = nomeDiv(divT(k)), fora = divT(k) === 'FORA' || !LISTA_DIV[divT(k)] && !div2(divT(k)), id = fora ? pais(k) : n; let g = o.find((x) => x.id === id); if (!g) o.push(g = { id, p: pais(k), nome: fora ? nomePaisT(pais(k)) : n, times: [] }); g.times.push(k); } for (const g of o) g.times.sort((a, b) => forcaT(b).media - forcaT(a).media); return o; };
    return E.frente({ titulo: tipo === 'camp' ? 'Campeonato' : tipo === 'copa' ? nomeCopaP(div) : NOME_TIPO[tipo], n: participantes(tipo, grupos[0].times[0], div).length, meu: tipo !== 'camp', regra: tipo === 'camp' || (tipo === 'copa' && div && div !== 'BR') ? '' : tipo + (FG() && tipo !== 'copa' ? 'F' : ''), ligas: grupos.map((g) => ({ p: pais(g.times[0]), nome: g.nome, times: g.times.slice().sort((a, b) => forcaT(b).media - forcaT(a).media) })), rivais: (k) => porLiga(participantes(tipo, k, div)) });
  }
  const nomePaisT = (p) => { const L = window.LigasB; return L && L.PAISES && L.PAISES[p] ? L.PAISES[p][0] : p; };
  // quem joga cada copa com o seu time dentro: as mesmas contas do novaCopa, do novaChamp e do novaLiberta (sem o sorteio)
  function participantes(tipo, nosso, div) {
    const ord = (L) => L.slice().sort((a, b) => forcaT(b).media - forcaT(a).media), com = (L, n, meu) => { const l = ord(L).slice(0, n); if (meu && !l.includes(nosso)) { l.pop(); l.push(nosso); } return l; };
    if (tipo === 'camp') return timesDiv(div);
    if (tipo === 'copa' && div && div !== 'BR') { const [A1, B1] = listaCopa(div), n = tamCopa(div); return com(A1.concat(ord(B1).slice(0, Math.max(0, n - A1.length))), n, true); }   // (9.9.0)
    if (tipo === 'copa') { const ks = timesDiv('A').concat(ord(timesDiv('B')).slice(0, 12)); return ks.includes(nosso) ? ks : com(ks, ks.length - 1).concat(nosso); }
    if (tipo === 'champ') { const ks = Object.keys(COTA_CHAMP).flatMap((L) => com(timesDiv(L), FG() ? 3 : COTA_CHAMP[L], divT(nosso) === L)); if (FG()) for (const k of ord(timesDiv('FORA').filter((x) => contDe(x) === 'euSa' && !['EC', 'PE', 'PY', 'UY', 'VE'].includes(TD(x).pais)))) if (ks.length < 18) ks.push(k); return ks; }
    const Q = FG() ? COTA_LIBF : COTA_LIB, ks = Object.keys(Q).flatMap((P) => com(timesDiv(LIGA_PAIS[P]), FG() ? Q[P] : Q[P][0] + Q[P][1], paisLib(nosso) === P)); if (FG()) { const F = { EC: 2, PY: 1, PE: 1, UY: 1, VE: 1 }; for (const P in F) ks.push(...ord(timesDiv('FORA').filter((k) => TD(k).pais === P)).slice(0, F[P])); } return ks;
  }
  const GRUPOS_BR = () => [{ nome: 'Brasileirão A', times: timesDiv('A') }, { nome: 'Brasileirão B', times: timesDiv('B') }];
  // (7.5.2) amistoso, sintético e futsal: o Brasil e as ligas da Europa
  const GRUPOS_EU = () => ['ES', 'EN', 'IT', 'DE', 'FR'].map((d) => ({ nome: NOME_DIV[d], times: timesDiv(d) }));
  const GRUPOS_SUL = () => LIGAS_SUL.map((d) => ({ nome: NOME_DIV[d], times: timesDiv(d) }));
  const comB = (G, d) => ({ nome: G.nome, partes: [{ nome: G.nome, times: G.times }, { nome: nomeDiv(d + '2'), times: timesDiv(d + '2') }, { nome: 'Times reservas', times: timesDiv(d + '3') }] });   // (8.1.14)
  // (9.4.0) os convidados das continentais e, num grupo para cada, os clubes dos outros continentes (Ásia, África, América do Norte e Oceania)
  const contDe = (k) => { const LB = window.LigasB, p = TD(k) && TD(k).pais; return (LB && LB.CONF && LB.CONF[p]) || 'euSa'; };
  const GRUPOS_CONT = () => { const F = timesDiv('FORA'), ord = (L) => L.slice().sort((a, b) => forcaT(b).media - forcaT(a).media); return [{ nome: NOME_DIV.FORA, times: F.filter((k) => contDe(k) === 'euSa') }].concat([['na', 'América do Norte'], ['as', 'Ásia'], ['af', 'África'], ['oc', 'Oceania']].map(([c, nome]) => ({ nome, times: ord(F.filter((k) => contDe(k) === c)) }))).filter((g) => g.times.length); };
  const GRUPOS_TODOS = () => { const B = GRUPOS_BR(); B[1] = { nome: B[1].nome, partes: [{ nome: B[1].nome, times: B[1].times }, { nome: 'Times reservas', times: timesDiv('C') }] };
    return B.concat(GRUPOS_EU().map((G, i) => comB(G, ['ES', 'EN', 'IT', 'DE', 'FR'][i])), GRUPOS_SUL().map((G, i) => comB(G, LIGAS_SUL[i])), GRUPOS_CONT(), timesResto().length ? [{ nome: 'Outros clubes', times: timesResto() }] : []); };

  // ============================================================================================ OS JOGADORES, AS FICHAS E OS DESFALQUES
  //   S.fichas[k][nome] = { am: amarelos, su: jogos de suspensão, le: jogos de lesão }  (nome do jogador; o seu é '__voce')
  //   S.est['k|nome'] = [gols, assistências, jogos, soma das notas]
  const VOCE = '__voce';
  const ficha = (S, k, n) => { const F = (S.fichas = S.fichas || {}), t = (F[k] = F[k] || {}); return (t[n] = t[n] || { am: 0, su: 0, le: 0 }); };
  const foraDe = (S, k) => { const F = S && S.fichas && S.fichas[k]; if (!F) return []; return Object.entries(F).filter(([, f]) => f.su > 0 || f.le > 0).map(([n, f]) => ({ n, su: f.su, le: f.le })); };
  const motivoTxt = (x) => { const f = x.n === VOCE && fem(); return x.su > 0 ? (x.su > 1 ? Tf(f ? 'suspensa ({0} jogos)' : 'suspenso ({0} jogos)', x.su) : T(f ? 'suspensa' : 'suspenso')) : Tf(f ? 'lesionada ({0} jogo(s))' : 'lesionado ({0} jogo(s))', x.le); };
  // depois do jogo de um time: quem estava fora cumpriu 1 jogo; os cartões e as lesões novas valem a partir do próximo
  function fecharFichas(S, k, cartoes) {
    for (const x of foraDe(S, k)) { const f = ficha(S, k, x.n); if (f.su > 0) f.su--; if (f.le > 0) f.le--; }   // a suspensão e a lesão correm juntas (cada jogo do time conta para as duas)
    for (const c of cartoes) {
      const f = ficha(S, k, c.n);
      if (c.vermelho) f.su += 1;
      else if (c.amarelo) { f.am += 1; if (f.am >= 3) { f.am = 0; f.su += 1; } }
      if (c.lesao > 0) f.le = Math.max(f.le, c.lesao);
    }
  }
  // os cartões e as lesões de um jogo simulado (11 titulares de cada lado)
  const P_AM = { GK: 0.03, DEF: 0.15, MID: 0.12, FWD: 0.08 };
  function cartoesSimulados(S, k) {
    const out = [];
    for (const j of titularesDe(S, k)) {
      const r = Math.random();
      if (r < 0.012) out.push({ n: j.nome, vermelho: true });
      else if (r < 0.012 + (P_AM[j.pos] || 0.1)) out.push({ n: j.nome, amarelo: true });
      if (Math.random() < 0.012) out.push({ n: j.nome, lesao: 1 + Math.floor(Math.random() * 3) });
    }
    return out;
  }
  // os 11 que jogam (sem os desfalques): o reserva da mesma posição entra no lugar
  function titularesDe(S, k) {
    const E = elencoT(k), fora = new Set(foraDe(S, k).map((x) => x.n)), T11 = E.slice(0, 11), banco = E.slice(11).filter((j) => !fora.has(j.nome));
    return T11.map((j) => { if (!fora.has(j.nome)) return j; const i = banco.findIndex((b) => b.pos === j.pos); return i >= 0 ? banco.splice(i, 1)[0] : banco.shift() || j; });
  }
  // o time no formato do motor, sem os desfalques (o reserva da posição sobe) e com a vaga da posição do jogador aberta
  function motor(k, S, voce) {
    let tm;
    if (TD(k)) tm = SBD.timeMotor(TD(k), voce ? { voce } : undefined);
    else { tm = VZD.timeMotor(TV(k)); if (voce) { const i = tm.elenco.findIndex((j, n) => n < 11 && (j.pos || j.posicao) === voce); if (i >= 0) { const sai = tm.elenco.splice(i, 1)[0]; tm.elenco.splice(Math.min(10, tm.elenco.length), 0, sai); } } }
    tm.id = 'lv_' + k;                                                   // fora do histórico do jogo (as fichas daqui são as do campeonato)
    tm.popularidade = 0.25 + estrelasT(k) * 0.12;
    const fora = new Set(foraDe(S, k).map((x) => x.n));
    if (fora.size) {
      const E = tm.elenco, n = Math.min(11, E.length);
      for (let i = 0; i < n; i++) {
        if (!fora.has(E[i].nome)) continue;
        let j = -1; for (let q = n; q < E.length; q++) if (!fora.has(E[q].nome) && E[q].pos === E[i].pos) { j = q; break; }
        if (j < 0) for (let q = n; q < E.length; q++) if (!fora.has(E[q].nome) && E[q].pos !== 'GK') { j = q; break; }
        if (j >= 0) { const t = E[i]; E[i] = E[j]; E[j] = t; }
      }
      tm.elenco = E.filter((j, i) => i < n || !fora.has(j.nome));
    }
    return tm;
  }

  // ============================================================================================ A SÚMULA (gols, assistências, notas)
  const PESO_GOL = { GK: 0.02, DEF: 0.7, MID: 2.2, FWD: 5 }, PESO_ASS = { GK: 0.1, DEF: 1, MID: 4, FWD: 2 };
  const sorteiaPeso = (L, peso) => { const tot = L.reduce((s, x) => s + peso(x), 0); let v = Math.random() * tot; for (const x of L) { v -= peso(x); if (v <= 0) return x; } return L[L.length - 1]; };
  function nota(x, g, a, res, sofr) {
    let n = 6 + res * 0.45 + g * 0.9 + a * 0.5 + ((x.media || 6) - 6) * 0.25 + (Math.random() + Math.random() + Math.random() - 1.5) * 0.7;
    if (x.pos === 'GK' || x.pos === 'DEF') n += sofr === 0 ? 0.7 : -0.18 * (sofr - 1);
    return r1(clampN(n, 3, 10));
  }
  function somaEst(S, k, n, g, a, nt) { const e = (S.est[k + '|' + n] = S.est[k + '|' + n] || [0, 0, 0, 0]); e[0] += g; e[1] += a; e[2] += 1; e[3] = r1(e[3] + nt); return e; }
  // (8.14.0) o goleiro tem mais três números: jogos sem sofrer gol, gols sofridos e defesas (o prêmio e a lista dos goleiros)
  const defesasSim = (x, sofr) => Math.max(0, Math.round(1.4 + Math.random() * 3.6 + ((x.media || 6) - 6) * 0.35 + Math.min(2, sofr) * 0.4));
  function somaGk(e, sofr, df) { e[4] = (e[4] | 0) + (sofr === 0 ? 1 : 0); e[5] = (e[5] | 0) + (sofr | 0); e[6] = (e[6] | 0) + (df | 0); }
  function goleirosDe(S, minJ, n) {
    const vale = (x) => x.s / x.j + 1.6 * x.sg / x.j + Math.min(0.7, x.df / x.j * 0.08) - 0.12 * x.gs / x.j;
    return Object.entries(S.est || {}).filter(([, e]) => e.length > 4 && e[2] >= Math.max(1, minJ)).map(([key, e]) => { const i = key.indexOf('|'); return { k: key.slice(0, i), n: key.slice(i + 1), j: e[2], s: e[3], sg: e[4] | 0, gs: e[5] | 0, df: e[6] | 0 }; }).sort((a, b) => vale(b) - vale(a) || b.sg - a.sg).slice(0, n || 10);
  }
  // um jogo simulado: sorteia quem fez os gols e as assistências (pelo jeito de cada um) e dá as notas
  function sumulaSimulada(S, k, gols, sofr) {
    const L = titularesDe(S, k); if (!L.length) return;
    const G = new Map(), A = new Map();
    for (let i = 0; i < gols; i++) {
      const a = sorteiaPeso(L, (x) => PESO_GOL[x.pos] * Math.pow(((x.hab && x.hab.finalizacao) || 5) / 7, 2)); G.set(a, (G.get(a) | 0) + 1);
      if (Math.random() < 0.7) { const b = sorteiaPeso(L.filter((x) => x !== a), (x) => PESO_ASS[x.pos] * Math.pow(((x.hab && x.hab.passe) || 5) / 7, 2)); A.set(b, (A.get(b) | 0) + 1); }
    }
    const res = Math.sign(gols - sofr);
    for (const x of L) { const e = somaEst(S, k, x.nome, G.get(x) | 0, A.get(x) | 0, nota(x, G.get(x) | 0, A.get(x) | 0, res, sofr)); if (x.pos === 'GK') somaGk(e, sofr, defesasSim(x, sofr)); }
  }
  // o jogo que você jogou: os gols e as assistências da partida de verdade; a sua nota é a do jogo
  function sumulaJogada(S, ks, r, lado0) {
    const conta = [{}, {}];
    for (const x of r.golsLog || []) {
      if (x.autor) { const c = (conta[x.time][x.autor] = conta[x.time][x.autor] || { g: 0, a: 0 }); c.g++; }
      if (x.assist) { const c = (conta[x.time][x.assist] = conta[x.time][x.assist] || { g: 0, a: 0 }); c.a++; }
    }
    const [nos, eles] = r.placar;
    for (let t = 0; t < 2; t++) {
      const k = ks[t], E = elencoT(k), gols = t ? eles : nos, sofr = t ? nos : eles, res = Math.sign(gols - sofr);
      const nomes = (r.jogaram || []).filter((p) => p.time === t).map((p) => p.nome);
      for (const n of nomes) {
        const c = conta[t][n] || { g: 0, a: 0 }, j = E.find((x) => x.nome === n) || { pos: 'MID', media: 6.5 };
        const e = somaEst(S, k, n, c.g, c.a, n === VOCE ? r1(clampN(r.nota || 6, 3, 10)) : nota(j, c.g, c.a, res, sofr));
        if (n === VOCE ? r.posicao === 'GK' : j.pos === 'GK') somaGk(e, sofr, n === VOCE ? (r.estatisticas && r.estatisticas.defesas) | 0 : defesasSim(j, sofr));
      }
    }
  }
  function premiosDe(S) {
    const L = Object.entries(S.est || {}).map(([key, e]) => { const i = key.indexOf('|'); return { k: key.slice(0, i), n: key.slice(i + 1), g: e[0], a: e[1], j: e[2], s: e[3] }; });
    const minJ = Math.max(1, Math.floor((S.jogosNosso || 1) / 2));
    const melhor = L.filter((x) => x.j >= minJ).sort((a, b) => b.s / b.j - a.s / a.j || b.j - a.j)[0];
    const art = L.slice().sort((a, b) => b.g - a.g || b.a - a.a || a.j - b.j)[0], ass = L.slice().sort((a, b) => b.a - a.a || b.g - a.g || a.j - b.j)[0];
    const pk = (x, v) => (x && v > 0 ? { k: x.k, n: x.n, v } : null);
    const gk = goleirosDe(S, minJ, 1)[0];                                 // (8.14.0) v = jogos sem sofrer gol
    return { gol: gk ? { k: gk.k, n: gk.n, v: gk.sg } : null, art: pk(art, art ? art.g : 0), ass: pk(ass, ass ? ass.a : 0), melhor: melhor ? { k: melhor.k, n: melhor.n, v: r1(melhor.s / melhor.j) } : null };
  }
  function artilharia(S, campo, n) {
    const c = campo === 'a' ? 1 : 0;
    return Object.entries(S.est || {}).map(([key, e]) => { const i = key.indexOf('|'); return { k: key.slice(0, i), n: key.slice(i + 1), g: e[0], a: e[1], j: e[2] }; })
      .filter((x) => (c ? x.a : x.g) > 0).sort((x, y) => (c ? y.a - x.a || y.g - x.g : y.g - x.g || y.a - x.a) || x.j - y.j).slice(0, n || 10);
  }
  const nomeJog = (S, n) => (n === VOCE ? (S && S.voceNome) || T('Você') : n);

  // ============================================================================================ OS ESTÁDIOS
  const GRANDES = ['anel', 'fachada', 'concha'];
  const EA = () => window.EstadiosA || null;
  const modeloCasa = (k) => { const E = EA(); if (!E) return ''; const t = TD(k); if (t && t.selecao && SELM && SELM.estadioDe) return SELM.estadioDe(k); return E.modeloDoClube(k); };   // (8.0.33) a seleção joga em casa no estádio do clube da casa (ou num grande neutro)
  const nomeEstadio = (m) => { const E = EA(); return E && m ? E.nome(m) : T('Estádio'); };
  // a final: num dos grandes que não seja a casa de nenhum dos dois (se todos forem, a Arena da Floresta)
  function estadioFinal(a, b, sem) {
    const donos = [modeloCasa(a), modeloCasa(b)], L = GRANDES.filter((m) => !donos.includes(m));
    return L.length ? L[(sem >>> 0) % L.length] : 'floresta';
  }

  // ============================================================================================ O CAMPEONATO (pontos corridos)
  //   S.rod[r] = [[ci, fi, gc, gf], ...] (índices em S.times; gc = -1: não jogado). Rápido: só o turno (19); padrão: turno e returno (38).
  function tabelaTurno(n) {
    const arr = embaralha([...Array(n).keys()]), ida = [];
    for (let k = 0; k < n - 1; k++) {
      const rod = [];
      for (let i = 0; i < n / 2; i++) { const a = arr[i], b = arr[n - 1 - i], casaA = (k + i) % 2 === 0; rod.push([casaA ? a : b, casaA ? b : a, -1, -1]); }
      ida.push(rod); arr.splice(1, 0, arr.pop());
    }
    return ida;
  }
  const HORAS = ['tarde', 'noite', 'dia', 'noite', 'tarde', 'noite', 'dia'];
  const temZonas = (div) => div === 'AR2' && !FG();                         // (8.23.0) a 2ª argentina feminina é uma tabela só
  function novoCampeonato(div, formato, nosso) {
    let ks = timesDiv(div), ida; const zonas = temZonas(div);            // (8.1.14) a 2ª argentina: duas zonas de 18 (S.zonas), cada time joga na dele
    if (zonas) { ks = embaralha(ks.slice()); const m = ks.length / 2, a = tabelaTurno(m), b = tabelaTurno(m); ida = a.map((r, i) => r.concat(b[i].map(([c, f]) => [c + m, f + m, -1, -1]))); }
    else ida = tabelaTurno(ks.length);
    const rod = formato === 'padrao' ? ida.concat(ida.map((r) => r.map(([c, f]) => [f, c, -1, -1]))) : ida;
    const PF = FG() && window.MundoFJS && !div2(div) && div !== 'B' ? window.MundoFJS.PAISES[paisDiv(div)].tit : null;   // (8.23.0) no feminino o título pode sair no mata-mata entre os primeiros
    return { fem: FG() ? 1 : 0, tit: PF ? Object.assign({}, PF) : null, tipo: 'camp', v: 1, pais: paisDiv(div), zonas: zonas ? 2 : 0, div, formato, nosso, times: ks, rod, r: 0, est: {}, fichas: {}, jogosNosso: 0, fim: false, festa: false, gala: false, hist: [], sem: (Math.random() * 1e9) >>> 0, criado: Date.now() };
  }
  function classificacao(S) {
    const L = S.times.map((k, i) => ({ i, k, j: 0, p: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }));
    for (const rod of S.rod) for (const [c, f, a, b] of rod) {
      if (a < 0) continue;
      const A = L[c], B = L[f]; A.j++; B.j++; A.gp += a; A.gc += b; B.gp += b; B.gc += a;
      if (a > b) { A.v++; A.p += 3; B.d++; } else if (a < b) { B.v++; B.p += 3; A.d++; } else { A.e++; B.e++; A.p++; B.p++; }
    }
    const ord = (x, y) => y.p - x.p || y.v - x.v || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp || x.i - y.i;
    if (S.zonas) { const m = L.length / 2, z = [L.slice(0, m).sort(ord), L.slice(m).sort(ord)], out = []; for (let i = 0; i < m; i++) { z.forEach((Z, n) => { Z[i].ps = i + 1; Z[i].zn = n; }); out.push(...[z[0][i], z[1][i]].sort(ord)); } return out; }   // (8.1.14) os dois líderes, os dois segundos...
    return L.sort(ord);
  }
  // (8.1.14, pedido do Herick) O EFEITO DE CADA POSIÇÃO de verdade (as vagas, o acesso direto, os playoffs e a queda de cada país): a conta é a do mundo.js, com
  //   um "mundo" só para isso, sem save
  let MUL = null;
  function mundoLivre() {
    if (MUL || !window.MundoFJS || !SBD) return MUL; const D = SBD, E = D.editar, vazio = {};
    try { MUL = window.MundoFJS.criar({ TIME_DE: D.TIME_DE, LISTA: { ES: D.TIMES_ES, EN: D.TIMES_EN, FR: D.TIMES_FR, DE: D.TIMES_DE, IT: D.TIMES_IT, AR: D.TIMES_AR, CL: D.TIMES_CL, BO: D.TIMES_BO, CO: D.TIMES_CO }, LISTA2: D.LIGAS_B, LISTA3: D.LIGAS_C, FORA: D.TIMES_FORA, forcaNum: D._t.forcaNum, mediaSet: D._t.mediaSet, semDe: E.semDe, rndDe: E.rndDe, W: () => vazio, jogador: () => null, anoDo: () => 0, hoje: () => 0 }); } catch (e) { console.warn('[Livre] as regras das ligas:', e); }
    return MUL;
  }
  // (8.23.0) O MATA-MATA DO TÍTULO (campeonatos femininos do Brasil, da Argentina, da Colômbia, do Chile e da França): S.fase = 'mm' e S.ko com os mesmos confrontos da Copa dos
  //   Campeões. S.unico: jogo único em todas as fases; S.duasFinais: a final também em ida e volta. S.posLiga: a campanha (o melhor decide em casa).
  function abrirTitulo(S) {
    const cl = classificacao(S).map((x) => x.k), n = S.tit.n; S.posLiga = {}; cl.forEach((k, i) => { S.posLiga[k] = i + 1; });
    S.fase = 'mm'; S.perna = 0; S.unico = S.tit.l === 1; S.duasFinais = S.tit.l === 2; S.ko = [{ id: n === 8 ? 'qf' : 'sf', ties: (n === 8 ? [[0, 7], [3, 4], [1, 6], [2, 5]] : [[0, 3], [1, 2]]).map(([a, b]) => novoTie(cl[a], cl[b])) }];
    if (S.posLiga[S.nosso] > n) S.fora = true; seguirSemNos(S);
  }
  const umJogoSo = (S, R) => !!S.unico || (R.id === 'final' && !S.duasFinais);   // esta rodada do mata-mata é de jogo único?
  const campeaoCamp = (S) => (S.tit ? S.campeao : classificacao(S)[0].k);
  const jogoDoNosso = (S, r) => { const i = S.times.indexOf(S.nosso), g = S.rod[r] && S.rod[r].find((x) => x[0] === i || x[1] === i); return g ? { g, c: S.times[g[0]], f: S.times[g[1]] } : null; };
  function simularJogo(S, kc, kf, neutro) {
    const tc = TD(kc), tf = TD(kf), d = tc && tf && tc.selecao && tf.selecao ? (tc.ov - tf.ov) * 0.3 : 0;   // (9.9.0) entre seleções, a diferença de força pesa mais (a mesma conta do selecao.js)
    const p = SBD._t.simularPlacar(kc, kf, 1 + d, (neutro ? 0.97 : 1) - d);
    sumulaSimulada(S, kc, p[0], p[1]); sumulaSimulada(S, kf, p[1], p[0]);
    const cc = cartoesSimulados(S, kc), cf = cartoesSimulados(S, kf);
    fecharFichas(S, kc, cc); fecharFichas(S, kf, cf);
    return p;
  }
  // fecha a rodada r: o seu jogo (já com o placar) e os outros simulados
  function fecharRodada(S, r, nossoJogo) {
    for (const g of S.rod[r]) {
      if (g[2] >= 0) continue;
      const kc = S.times[g[0]], kf = S.times[g[1]];
      if (nossoJogo && (kc === S.nosso || kf === S.nosso)) { g[2] = nossoJogo[0]; g[3] = nossoJogo[1]; continue; }
      const p = simularJogo(S, kc, kf); g[2] = p[0]; g[3] = p[1];
    }
    S.r = r + 1;
    if (S.r >= S.rod.length) { if (S.tit) abrirTitulo(S); else S.fim = true; }
  }
  // a América do Sul: os primeiros vão à Libertadores, os seguintes à Copa Sul-Americana e os 2 últimos caem
  const VAGAS_SUL = { AR: [6, 12], CO: [4, 8], CL: [4, 7], BO: [4, 7] };
  const zonaCamp = (S, pos) => (sulAm(S.div) ? (pos <= VAGAS_SUL[S.div][0] ? 'z1' : pos <= VAGAS_SUL[S.div][1] ? 'z2' : pos > S.times.length - 2 ? 'z3' : '') : europa(S.div) ? (pos <= 4 ? 'z1' : pos <= 6 ? 'z2' : pos > S.times.length - 3 ? 'z3' : '') : S.div === 'A' ? (pos <= 4 ? 'z1' : pos <= 6 ? 'z2' : pos > S.times.length - 4 ? 'z3' : '') : (pos <= 4 ? 'z1' : pos > S.times.length - 4 ? 'z3' : ''));
  function htmlTabela(S) {
    const cl = classificacao(S), MU = mundoLivre(), dZ = S.div === 'A' || /^[A-Z]{2}$/.test(S.div) ? 'A' : 'B';
    if (MU) try {
      const p = paisDiv(S.div), Z = MU.zonas(cl, { pais: p, div: dZ, ano: 0, A: timesDiv(p === 'BR' ? 'A' : p) }), cab = '<tr><th>#</th><th style="text-align:left">' + escH(T('Time')) + '</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th>' + escH(T('SG')) + '</th></tr>';
      const ln = (x, i) => '<tr class="' + (x.k === S.nosso ? 'nos ' : '') + (Z[i] ? 'z_' + Z[i].z : '') + '"><td>' + (x.ps || i + 1) + '</td><td class="n"><img src="' + urlT(x.k) + '" alt="">' + escH(nomeT(x.k)) + '</td><td><b>' + x.p + '</b></td><td>' + x.j + '</td><td>' + x.v + '</td><td>' + x.e + '</td><td>' + x.d + '</td><td>' + (x.gp - x.gc) + '</td></tr>';
      return '<p class="lvLeg">' + MU.legenda(Z).map(([z, t]) => '<span class="z_' + z + '"><i></i>' + escH(t) + '</span> ').join('') + '</p>' + (S.zonas ? [0, 1].map((z) => '<h4 class="lvParte">' + escH(Tf('Zona {0}', 'AB'[z])) + '</h4><table class="lvTab">' + cab + cl.map((x, i) => (x.zn === z ? ln(x, i) : '')).join('') + '</table>').join('') : '<table class="lvTab">' + cab + cl.map(ln).join('') + '</table>');
    } catch (e) { console.warn('[Livre] tabela:', e); }
    return '<table class="lvTab"><tr><th>#</th><th style="text-align:left">' + escH(T('Time')) + '</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th>' + escH(T('SG')) + '</th></tr>' +
      cl.map((x, i) => '<tr class="' + (x.k === S.nosso ? 'nos ' : '') + zonaCamp(S, i + 1) + '"><td>' + (i + 1) + '</td><td class="n"><img src="' + urlT(x.k) + '" alt="">' + escH(nomeT(x.k)) + '</td><td><b>' + x.p + '</b></td><td>' + x.j + '</td><td>' + x.v + '</td><td>' + x.e + '</td><td>' + x.d + '</td><td>' + (x.gp - x.gc) + '</td></tr>').join('') + '</table>' +
      '<p class="lvLeg">' + (sulAm(S.div) ? '<i style="background:#3f9d2a"></i>' + escH(T('Libertadores')) + '<i style="background:#2a7ad6"></i>' + escH(T('Copa Sul-Americana')) + '<i style="background:#c8202e"></i>' + escH(T('Rebaixamento'))
        : europa(S.div) ? '<i style="background:#3f9d2a"></i>' + escH(T('Copa dos Campeões da Europa')) + '<i style="background:#2a7ad6"></i>' + escH(T('Torneio Europeu')) + '<i style="background:#c8202e"></i>' + escH(T('Rebaixamento'))
        : S.div === 'A' ? '<i style="background:#3f9d2a"></i>' + escH(T('Libertadores')) + '<i style="background:#2a7ad6"></i>' + escH(T('Pré-Libertadores')) + '<i style="background:#c8202e"></i>' + escH(T('Rebaixamento'))
        : '<i style="background:#3f9d2a"></i>' + escH(T('Acesso ao Brasileirão A')) + '<i style="background:#c8202e"></i>' + escH(T('Rebaixamento'))) + '</p>';
  }
  const linhaJogo = (S, c, f, gc, gf, pen, extra) => '<div class="lvJogo' + (c === S.nosso || f === S.nosso ? ' nos' : '') + '"><span><img src="' + urlT(c) + '" alt="">' + escH(siglaT(c)) + '</span><b>' + (gc < 0 ? 'x' : gc + ' x ' + gf) + (pen ? ' <small>(' + pen[0] + '-' + pen[1] + ')</small>' : '') + '</b><span>' + escH(siglaT(f)) + '<img src="' + urlT(f) + '" alt=""></span>' + (extra || '') + '</div>';
  function htmlRodada(S, r) {
    const rod = S.rod[r]; if (!rod) return '';
    return rod.map(([c, f, a, b]) => linhaJogo(S, S.times[c], S.times[f], a, b)).join('');
  }

  // ============================================================================================ A COPA (mata-mata em jogo único)
  const FASES_COPA = ['Primeira fase', 'Oitavas de final', 'Quartas de final', 'Semifinal', 'Final'];
  // (9.9.0, pedido do Herick) A COPA NACIONAL DOS OUTROS PAÍSES: os mesmos 32 (os da 1ª divisão e os mais fortes da 2ª). No feminino, país com menos de 32 times joga com 16. S.pais diz de onde é; BR = a Copa do Brasil de sempre
  const listaCopa = (p) => (!p || p === 'BR' ? [timesDiv('A'), timesDiv('B')] : [timesDiv(p), timesDiv(p + '2')]);
  const tamCopa = (p) => (listaCopa(p).flat().length >= 32 ? 32 : 16);
  const nomeCopaP = (p) => { const M = window.MundoFJS; return !p || p === 'BR' || !M || !M.PAISES || !M.PAISES[p] ? 'Copa do Brasil' : M.PAISES[p].copa; };
  function novaCopa(nosso, pais) {
    const forca = (k) => forcaT(k).media;
    const [A1, B1] = listaCopa(pais), n = tamCopa(pais), B = B1.sort((a, b) => forca(b) - forca(a));
    let ks = A1.concat(B.slice(0, Math.max(0, n - A1.length))).sort((a, b) => forca(b) - forca(a)).slice(0, n);
    if (!ks.includes(nosso)) { ks.sort((a, b) => forca(b) - forca(a)); ks.pop(); ks.push(nosso); }
    ks.sort((a, b) => forca(b) - forca(a));
    const fortes = embaralha(ks.slice(0, n / 2)), fracos = embaralha(ks.slice(n / 2));
    // nas primeiras fases o mais fraco joga em casa (como na Copa do Brasil de verdade)
    const fase0 = fortes.map((a, i) => ({ c: fracos[i], f: a, gc: -1, gf: -1, pen: null }));
    return { tipo: 'copa', v: 1, pais: pais || 'BR', nosso, times: ks, fases: [fase0], est: {}, fichas: {}, jogosNosso: 0, campeao: null, fora: false, fim: false, festa: false, gala: false, hist: [], sem: (Math.random() * 1e9) >>> 0, criado: Date.now() };
  }
  const vencedor = (g) => (g.pen ? (g.pen[0] > g.pen[1] ? g.c : g.f) : g.gc > g.gf ? g.c : g.gc < g.gf ? g.f : g.c);
  function proximaFaseCopa(S) {
    const F = S.fases[S.fases.length - 1]; if (F.some((g) => g.gc < 0)) return;
    const w = F.map(vencedor);
    if (w.length === 1) { S.campeao = w[0]; S.fim = true; return; }
    const prox = [];
    for (let i = 0; i < w.length; i += 2) {
      const a = w[i], b = w[i + 1], fin = w.length === 2;
      const [c, f] = fin ? [a, b] : Math.random() < 0.5 ? [a, b] : [b, a];
      prox.push({ c, f, gc: -1, gf: -1, pen: null, neutro: fin ? estadioFinal(c, f, S.sem) : null });
    }
    S.fases.push(prox);
  }
  const jogoCopaNosso = (S) => { const F = S.fases[S.fases.length - 1]; return F.find((g) => g.gc < 0 && (g.c === S.nosso || g.f === S.nosso)) || null; };
  // (9.10.0) a prorrogação na partida livre (as regras: Prorroga, no jogo.js). id: 'cn' (a copa do país), 'eu', 'sa', 'acs' (o mata-mata do título), 'mundial'...
  const temPr = (id, fase, pais) => !!window.Prorroga && window.Prorroga.tem(id, { fase, pais, titulo: id === 'acs' });
  const prCopa = (S) => { const n = S.fases[S.fases.length - 1].length; return temPr('cn', n === 1 ? 'f' : n === 2 ? 's' : '', S.pais || 'BR'); };
  const prKO = (S, R) => temPr(S.tipo === 'liberta' ? 'sa' : S.tipo === 'camp' ? 'acs' : 'eu', R.id === 'final' ? 'f' : '', S.tipo === 'camp' ? paisDoCamp(S) : null);
  const paisDoCamp = (S) => String(S.pais || S.div || '').replace(/_.*$/, '').slice(0, 2);
  function simularJogoCopa(S, g) {
    const p = simularJogo(S, g.c, g.f, !!g.neutro); g.gc = p[0]; g.gf = p[1];
    if (g.gc === g.gf && prCopa(S)) window.Prorroga.jogo(g);
    if (g.gc === g.gf) g.pen = SBD._t.penaltis(g.c, g.f);
  }
  // fecha a fase atual: o seu jogo (já com o placar) e os outros simulados; se você caiu, a copa vai até o fim sozinha
  function fecharFaseCopa(S) {
    for (const g of S.fases[S.fases.length - 1]) if (g.gc < 0) simularJogoCopa(S, g);
    proximaFaseCopa(S);
    const ainda = S.fases[S.fases.length - 1].some((g) => g.c === S.nosso || g.f === S.nosso);
    if (!S.fim && !ainda) { S.fora = true; while (!S.fim) { for (const g of S.fases[S.fases.length - 1]) if (g.gc < 0) simularJogoCopa(S, g); proximaFaseCopa(S); } }
  }
  function htmlChave(S) {
    return S.fases.map((F, i) => '<div class="lvCard"><h3>' + escH(T(FASES_COPA[i + (5 - Math.round(Math.log2(S.times.length)))] || '')) + '</h3>' +
      F.map((g) => linhaJogo(S, g.c, g.f, g.gc, g.gf, g.pen, g.neutro ? '' : '')).join('') + '</div>').reverse().join('');
  }
  const desvioCopa = (S) => 5 - Math.round(Math.log2(S.times.length));   // (9.9.0) com 16 times a primeira fase já é a de oitavas
  const faseNome = (S) => T(FASES_COPA[S.fases.length - 1 + desvioCopa(S)] || '');

  // ============================================================================================ A COPA DOS CAMPEÕES (a copa europeia)
  //   Os 36: as vagas por país (Inglaterra 8, Espanha 8, Itália 7, Alemanha 7, França 6), os mais fortes de cada liga; o seu sempre
  //   entra (no lugar do mais fraco do país dele). Os 4 potes de 9 saem pela força. A FASE DE LIGA: 8 jogos contra 8 adversários
  //   diferentes, 2 de cada pote (1 em casa e 1 fora), nunca contra um time do mesmo país, numa tabela única de 36.
  //   Os 8 dias: o pote contra ele mesmo (um ciclo de 9) nos dias 0 e 1 e cada par de potes (os 3 jeitos de casar 4 potes 2 a 2)
  //   em dois dias seguidos; cada time joga uma vez por dia (só um por pote joga duas vezes no dia 0 e folga no 1: nunca o seu).
  //   Depois: 1º ao 8º direto nas oitavas; 9º ao 24º no playoff (9º-10º x 23º-24º, 11º-12º x 21º-22º, 13º-14º x 19º-20º,
  //   15º-16º x 17º-18º); do 25º em diante, fora. Oitavas: 1º-2º pegam quem passou do 15º-16º x 17º-18º e assim por diante; a
  //   chave segue fixa (o 1º e o 2º só se cruzam na final). Mata-mata em ida e volta (o mais bem colocado na liga decide em casa;
  //   agregado empatado = pênaltis) e a final em jogo único num estádio grande neutro.
  //   S.jogos = [{ c, f, gc, gf, d (o dia, 0 a 7) }]; S.ko = [{ id: 'po' | 'r16' | 'qf' | 'sf' | 'final', ties: [{ a (o mais bem
  //   colocado), b, g (grupo do playoff), ida: [gols a, gols b], volta: [gols a, gols b], pen: [a, b], venc, neutro }] }]; S.perna: 0 ida, 1 volta.
  const NOME_CHAMP = 'Copa dos Campeões';
  const COTA_CHAMP = { EN: 8, ES: 8, IT: 7, DE: 7, FR: 6 };
  const FASES_KO = { po: 'Playoff', r16: 'Oitavas de final', qf: 'Quartas de final', sf: 'Semifinal', final: 'Final' };
  const ORDEM_KO = ['po', 'r16', 'qf', 'sf', 'final'];
  const GRANDES_EU = ['olas', 'tresAneis', 'castellana', 'scala', 'arenaIsar', 'vulcano', 'masts', 'bowl'];
  const CP = () => window.Campeoes || null;
  function estadioFinalEU(a, b, sem) {
    const donos = [modeloCasa(a), modeloCasa(b)], E = EA(), L = GRANDES_EU.filter((m) => !donos.includes(m) && (!E || E.modelos().includes(m)));
    return L.length ? L[(sem >>> 0) % L.length] : 'olas';
  }
  // (8.23.0) A LIGA DOS CAMPEÕES FEMININA: 18 times (3 de cada uma das cinco ligas e 3 convidados), 6 rodadas contra adversários diferentes; do 1º ao 4º direto nas quartas, do 5º ao
  //   12º no playoff de ida e volta, e do 13º em diante estão fora
  const diasChamp = (S) => (S.fem ? 6 : 8), diretosChamp = (S) => (S.fem ? 4 : 8), dentroChamp = (S) => (S.fem ? 12 : 24);
  function novaChampF(nosso) {
    const forca = (k) => forcaT(k).media, usa = new Set(), ks = [], poe = (k) => { if (k && !usa.has(k)) { usa.add(k); ks.push(k); } };
    for (const L of Object.keys(COTA_CHAMP)) { const lst = timesDiv(L).sort((a, b) => forca(b) - forca(a)).slice(0, 3); if (divT(nosso) === L && !lst.includes(nosso)) { lst.pop(); lst.push(nosso); } lst.forEach(poe); }
    for (const k of timesDiv('FORA').filter((x) => contDe(x) === 'euSa' && !['EC', 'PE', 'PY', 'UY', 'VE'].includes(TD(x).pais)).sort((a, b) => forca(b) - forca(a))) if (ks.length < 18) poe(k);
    ks.sort((a, b) => forca(b) - forca(a)); const pais = (k) => TD(k).pais || 'BR'; let melhor = null, menos = 99;
    for (let t = 0; t < 60 && menos > 0; t++) {
      const A = embaralha(ks.slice()), casa = {}, J = []; let rep = 0;
      for (let d = 0; d < 6; d++) { for (let q = 0; q < 9; q++) { let a = A[q], b = A[17 - q]; if (pais(a) === pais(b)) rep++; if ((casa[a] | 0) > (casa[b] | 0) || ((casa[a] | 0) === (casa[b] | 0) && (d + q) % 2)) [a, b] = [b, a]; casa[a] = (casa[a] | 0) + 1; casa[b] = (casa[b] | 0) - 1; J.push({ c: a, f: b, gc: -1, gf: -1, d }); } A.splice(1, 0, A.pop()); }
      if (Object.values(casa).some((x) => Math.abs(x) > 2)) rep += 3; if (rep < menos) { menos = rep; melhor = J; }
    }
    const pote = {}; ks.forEach((k, i) => { pote[k] = Math.floor(i / 6) + 1; });
    return { fem: 1, tipo: 'champ', v: 1, pais: 'EU', nosso, times: ks, pote, jogos: melhor, r: 0, fase: 'liga', ko: [], perna: 0, posLiga: null, est: {}, fichas: {}, jogosNosso: 0,
      campeao: null, fora: false, fim: false, festa: false, gala: false, hist: [], sem: (Math.random() * 1e9) >>> 0, criado: Date.now() };
  }
  function novaChamp(nosso) {
    if (FG()) return novaChampF(nosso);
    const forca = (k) => forcaT(k).media;
    let ks = [];
    for (const L of Object.keys(COTA_CHAMP)) {
      const lst = timesDiv(L).sort((a, b) => forca(b) - forca(a)).slice(0, COTA_CHAMP[L]);
      if (divT(nosso) === L && !lst.includes(nosso)) { lst.pop(); lst.push(nosso); }
      ks = ks.concat(lst);
    }
    ks.sort((a, b) => forca(b) - forca(a));
    const potes = [0, 1, 2, 3].map((i) => ks.slice(i * 9, i * 9 + 9)), pote = {};
    potes.forEach((P, i) => P.forEach((k) => { pote[k] = i + 1; }));
    const pais = (k) => divT(k), jogos = [], ordem9 = () => embaralha([...Array(9).keys()]);
    const DIAS = { '0-1': 2, '2-3': 2, '0-2': 4, '1-3': 4, '0-3': 6, '1-2': 6 };
    for (let i = 0; i < 4; i++) {                                         // o pote contra ele mesmo: um ciclo (cada um recebe o seguinte)
      const P = potes[i]; let c = null;
      for (let t = 0; t < 500 && !c; t++) { const o = ordem9().map((x) => P[x]); if (o.every((k, m) => pais(k) !== pais(o[(m + 1) % 9]))) c = o; }
      if (!c) c = ordem9().map((x) => P[x]);
      while (c[0] === nosso) c.push(c.shift());
      c.forEach((k, m) => jogos.push({ c: k, f: c[(m + 1) % 9], gc: -1, gf: -1, d: m % 2 }));
    }
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {          // dois potes: o k-ésimo de A recebe B[s(k)] e visita B[s(k+1)]
      const A = potes[i], B = potes[j]; let s = null;
      for (let t = 0; t < 800 && !s; t++) { const o = ordem9(); if (A.every((k, m) => pais(k) !== pais(B[o[m]]) && pais(k) !== pais(B[o[(m + 1) % 9]]))) s = o; }
      if (!s) s = ordem9();
      const d0 = DIAS[i + '-' + j];
      A.forEach((k, m) => { jogos.push({ c: k, f: B[s[m]], gc: -1, gf: -1, d: d0 }); jogos.push({ c: B[s[(m + 1) % 9]], f: k, gc: -1, gf: -1, d: d0 + 1 }); });
    }
    const dias = embaralha([...Array(8).keys()]); for (const g of jogos) g.d = dias[g.d];
    return { tipo: 'champ', v: 1, pais: 'EU', nosso, times: ks, pote, jogos, r: 0, fase: 'liga', ko: [], perna: 0, posLiga: null, est: {}, fichas: {}, jogosNosso: 0,
      campeao: null, fora: false, fim: false, festa: false, gala: false, hist: [], sem: (Math.random() * 1e9) >>> 0, criado: Date.now() };
  }
  function tabelaChamp(S) {
    const L = {}; for (const k of S.times) L[k] = { k, j: 0, p: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, gfora: 0 };
    for (const g of S.jogos) {
      if (g.gc < 0) continue;
      const A = L[g.c], B = L[g.f]; A.j++; B.j++; A.gp += g.gc; A.gc += g.gf; B.gp += g.gf; B.gc += g.gc; B.gfora += g.gf;
      if (g.gc > g.gf) { A.v++; A.p += 3; B.d++; } else if (g.gc < g.gf) { B.v++; B.p += 3; A.d++; } else { A.e++; B.e++; A.p++; B.p++; }
    }
    return Object.values(L).sort((x, y) => y.p - x.p || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp || y.gfora - x.gfora || y.v - x.v || S.times.indexOf(x.k) - S.times.indexOf(y.k));
  }
  const rodadaKO = (S) => S.ko[S.ko.length - 1] || null;
  const tieNosso = (S) => { const R = rodadaKO(S); return (R && R.ties.find((t) => !t.venc && (t.a === S.nosso || t.b === S.nosso))) || null; };
  const novoTie = (a, b, g) => ({ a, b, g: g == null ? null : g, ida: null, volta: null, pen: null, venc: null, neutro: null });
  const agregadoTie = (t) => [(t.ida ? t.ida[0] : 0) + (t.volta ? t.volta[0] : 0), (t.ida ? t.ida[1] : 0) + (t.volta ? t.volta[1] : 0)];
  const jogoChampNosso = (S) => S.jogos.find((x) => x.d === S.r && x.gc < 0 && (x.c === S.nosso || x.f === S.nosso)) || null;
  // fecha o dia da fase de liga (o seu jogo já com o placar) e, no fim do 8º, monta o playoff
  function fecharDiaChamp(S) {
    for (const g of S.jogos) { if (g.d !== S.r || g.gc >= 0) continue; const p = simularJogo(S, g.c, g.f); g.gc = p[0]; g.gf = p[1]; }
    S.r++;
    if (S.r >= diasChamp(S)) fecharLigaChamp(S);
  }
  function fecharLigaChamp(S) {
    const cl = tabelaChamp(S); S.posLiga = {}; cl.forEach((x, i) => { S.posLiga[x.k] = i + 1; });
    S.fase = 'ko'; S.perna = 0;
    const ties = [];
    if (S.fem) for (let i = 0; i < 4; i++) ties.push(novoTie(cl[4 + i].k, cl[11 - i].k, i));   // (8.23.0) 5º x 12º, 6º x 11º, 7º x 10º, 8º x 9º
    else for (let g = 0; g < 4; g++) {
      const cab = embaralha([cl[8 + 2 * g].k, cl[9 + 2 * g].k]), out = embaralha([cl[22 - 2 * g].k, cl[23 - 2 * g].k]);
      for (let i = 0; i < 2; i++) ties.push(novoTie(cab[i], out[i], g));
    }
    S.ko.push({ id: 'po', ties });
    if (S.posLiga[S.nosso] > dentroChamp(S)) S.fora = true;
    seguirSemNos(S);
  }
  // um jogo simulado do confronto: a ida na casa do b, a volta na casa do a; a final, neutra
  function simularTie(S, t, perna) {
    if (umJogoSo(S, rodadaKO(S))) { if (!t.ida) { const p = simularJogo(S, t.a, t.b, true); t.ida = [p[0], p[1]]; } return; }
    if (perna === 0) { if (!t.ida) { const p = simularJogo(S, t.b, t.a); t.ida = [p[1], p[0]]; } }
    else if (!t.volta) { const p = simularJogo(S, t.a, t.b); t.volta = [p[0], p[1]]; }
  }
  function decidirTie(S, t) {
    let ag = agregadoTie(t);
    if (ag[0] === ag[1] && !t.pen && t.a !== S.nosso && t.b !== S.nosso && prKO(S, rodadaKO(S))) { const e = window.Prorroga.gols(), L = t.volta || t.ida; L[0] += e[0]; L[1] += e[1]; ag = agregadoTie(t); }   // (9.10.0)
    if (ag[0] === ag[1] && !t.pen) t.pen = SBD._t.penaltis(t.a, t.b);
    t.venc = ag[0] > ag[1] ? t.a : ag[1] > ag[0] ? t.b : t.pen[0] > t.pen[1] ? t.a : t.b;
    if ((t.a === S.nosso || t.b === S.nosso) && t.venc !== S.nosso) S.fora = true;
  }
  function proximaRodadaKO(S) {
    const R = rodadaKO(S), w = R.ties.map((t) => t.venc), pos = (k) => (S.posLiga && S.posLiga[k]) || 99;
    S.perna = 0;
    if (R.id === 'final') { S.campeao = w[0]; S.fim = true; return; }
    if (R.id === 'po' && S.fem) {                                       // (8.23.0) o 1º pega quem passou entre o 8º e o 9º...
      const top = Object.keys(S.posLiga).sort((a, b) => pos(a) - pos(b)).slice(0, 4), V = [w[3], w[2], w[1], w[0]];
      S.ko.push({ id: 'qf', ties: [0, 3, 1, 2].map((i) => novoTie(top[i], V[i])) }); return;
    }
    if (R.id === 'po') {
      const top = Object.keys(S.posLiga).sort((a, b) => pos(a) - pos(b)).slice(0, 8);
      const vencG = (g) => embaralha(R.ties.filter((t) => t.g === g).map((t) => t.venc));
      const V = [vencG(3), vencG(2), vencG(1), vencG(0)], adv = {};
      top.forEach((k, i) => { adv[k] = V[Math.floor(i / 2)][i % 2]; });
      S.ko.push({ id: 'r16', ties: [0, 7, 3, 4, 1, 6, 2, 5].map((i) => novoTie(top[i], adv[top[i]])) });
      return;
    }
    const prox = ORDEM_KO[ORDEM_KO.indexOf(R.id) + 1], ties = [];
    for (let i = 0; i < w.length; i += 2) { const [a, b] = pos(w[i]) <= pos(w[i + 1]) ? [w[i], w[i + 1]] : [w[i + 1], w[i]]; ties.push(novoTie(a, b)); }
    if (prox === 'final' && !S.duasFinais) ties[0].neutro = (S.tipo === 'camp' && !europa(S.div) ? (S.pais === 'BR' ? estadioFinal : estadioFinalSA) : estadioFinalEU)(ties[0].a, ties[0].b, S.sem);
    S.ko.push({ id: prox, ties });
  }
  // fecha a perna atual da rodada do mata-mata (os jogos que faltam, simulados) e, depois da volta (ou da final), monta a próxima
  function fecharPernaChamp(S) { fecharPernaChamp0(S); seguirSemNos(S); }
  // as rodadas em que o seu time não joga (de folga no playoff, ou já eliminado) andam sozinhas até ele ter jogo de novo
  function seguirSemNos(S) {
    if (S.tipo === 'liberta') return avancarLib(S);
    for (let guarda = 0; guarda < 24 && !S.fim && (S.fase === 'ko' || S.fase === 'mm'); guarda++) {
      if (tieNosso(S) && !S.fora) return;
      fecharPernaChamp0(S);
    }
  }
  function fecharPernaChamp0(S) {
    const R = rodadaKO(S);
    for (const t of R.ties) simularTie(S, t, S.perna);
    if (umJogoSo(S, R) || S.perna === 1) { for (const t of R.ties) if (!t.venc) decidirTie(S, t); if (S.tipo === 'liberta') proximaRodadaLib(S); else proximaRodadaKO(S); }
    else S.perna = 1;
  }
  // o seu jogo terminou: pl = [casa, fora]; penJ = os pênaltis da partida jogada ([você, adversário])
  function registrarChamp(S, J, pl, penJ) {
    if (S.fase === 'liga') { const g = J.g; g.gc = pl[0]; g.gf = pl[1]; fecharDiaChamp(S); return; }
    if (S.fase === 'grupos') { const g = J.g; g.gc = pl[0]; g.gf = pl[1]; fecharDiaLib(S); avancarLib(S); return; }
    const t = J.tie, R = rodadaKO(S), kc = J.casa ? J.a : J.b, ultimo = umJogoSo(S, R) || S.perna === 1;
    const emA = (x) => (kc === t.a ? [x[0], x[1]] : [x[1], x[0]]);
    if (umJogoSo(S, R) || S.perna === 0) t.ida = emA(pl); else t.volta = emA(pl);
    if (ultimo) {
      const ag = agregadoTie(t);
      if (ag[0] === ag[1]) t.pen = penJ ? (S.nosso === t.a ? [penJ[0], penJ[1]] : [penJ[1], penJ[0]]) : SBD._t.penaltis(t.a, t.b);
      decidirTie(S, t);
      J.pen = t.pen ? (kc === t.a ? t.pen.slice() : [t.pen[1], t.pen[0]]) : null;
    }
    J.tieFim = ultimo ? { ag: agregadoTie(t), venc: t.venc, fase: R.id } : null;
    fecharPernaChamp(S);
  }
  const faseChamp = (S) => {
    if (S.fim) return T('encerrada');
    if (S.fase === 'liga') return Tf('Fase de liga · rodada {0} de {1}', Math.min(S.r + 1, diasChamp(S)), diasChamp(S));
    const R = rodadaKO(S); return T(FASES_KO[R.id]) + (umJogoSo(S, R) ? '' : ' · ' + T(S.perna ? 'Volta' : 'Ida'));
  };
  const topoChamp = (titulo, voltar) => '<div class="lvTopo"><img class="cpLogo" src="' + (CP() ? CP().logoURL(64) : '') + '" alt="">' + topo(titulo, voltar).slice('<div class="lvTopo">'.length);
  function htmlTabelaChamp(S) {
    const cl = tabelaChamp(S), z = (p) => (p <= diretosChamp(S) ? 'z1' : p <= dentroChamp(S) ? 'z2' : 'z3');
    return '<table class="lvTab"><tr><th>#</th><th style="text-align:left">' + escH(T('Time')) + '</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th>' + escH(T('SG')) + '</th></tr>' +
      cl.map((x, i) => '<tr class="' + (x.k === S.nosso ? 'nos ' : '') + z(i + 1) + '"><td>' + (i + 1) + '</td><td class="n"><img src="' + urlT(x.k) + '" alt="">' + escH(nomeT(x.k)) + '</td><td><b>' + x.p + '</b></td><td>' + x.j + '</td><td>' + x.v + '</td><td>' + x.e + '</td><td>' + x.d + '</td><td>' + (x.gp - x.gc) + '</td></tr>').join('') + '</table>' +
      '<p class="lvLeg"><i style="background:#3f9d2a"></i>' + escH(T(S.fem ? 'Quartas de final' : 'Oitavas de final')) + '<i style="background:#2a7ad6"></i>' + escH(T('Playoff')) + '<i style="background:#c8202e"></i>' + escH(T('Eliminados')) + '</p>';
  }
  function placarTie(t, fin) {
    if (!t.ida) return 'x';
    if (fin) return t.ida[0] + ' x ' + t.ida[1] + (t.pen ? ' <small>(' + t.pen[0] + '-' + t.pen[1] + ')</small>' : '');
    const ag = agregadoTie(t);
    return t.ida[0] + '-' + t.ida[1] + (t.volta ? ' / ' + t.volta[0] + '-' + t.volta[1] + ' <small>(' + ag[0] + '-' + ag[1] + (t.pen ? ' · ' + escH(T('pên.')) + ' ' + t.pen[0] + '-' + t.pen[1] : '') + ')</small>' : '');
  }
  const linhaTie = (S, t, fin) => '<div class="lvJogo' + (t.a === S.nosso || t.b === S.nosso ? ' nos' : '') + '"><span' + (t.venc === t.a ? ' class="v"' : '') + '><img src="' + urlT(t.a) + '" alt="">' + escH(siglaT(t.a)) + '</span><b>' + placarTie(t, fin) + '</b><span' + (t.venc === t.b ? ' class="v"' : '') + '>' + escH(siglaT(t.b)) + '<img src="' + urlT(t.b) + '" alt=""></span></div>';
  function htmlKO(S) {
    if (!S.ko.length) return '<p class="lvMsg">' + escH(T(S.fem ? 'Os 4 primeiros vão direto às quartas; do 5º ao 12º jogam o playoff; do 13º em diante estão fora.' : 'Os 8 primeiros vão direto às oitavas; do 9º ao 24º jogam o playoff; do 25º em diante estão fora.')) + '</p>';
    return S.ko.map((R) => '<div class="lvCard"><h3>' + escH(T(FASES_KO[R.id])) + (R.id === 'final' && R.ties[0].neutro ? ' · ' + escH(nomeEstadio(R.ties[0].neutro)) : '') + '</h3>' + R.ties.map((t) => linhaTie(S, t, umJogoSo(S, R))).join('') + '</div>').reverse().join('');
  }
  function htmlSeusJogos(S) {
    const L = S.jogos.filter((g) => g.c === S.nosso || g.f === S.nosso).sort((a, b) => a.d - b.d);
    return '<div class="lvCard"><h3>' + escH(T('Seus jogos da fase de liga')) + '</h3>' + L.map((g) => linhaJogo(S, g.c, g.f, g.gc, g.gf, null, '')).join('') + '</div>';
  }
  async function verTabelaChamp(S, aba) {
    let a = aba || (S.fase === 'liga' ? 0 : 1);
    for (;;) {
      const el = tela('<div class="lvCaixa champ">' + topoChamp(T(NOME_CHAMP)) + '<div class="lvAbas">' + [T('Fase de liga'), T('Mata-mata')].map((x, i) => '<button type="button" class="pxBtn' + (i === a ? ' on' : '') + '" data-a="aba' + i + '">' + escH(x) + '</button>').join('') + '</div>' +
        (a === 0 ? htmlTabelaChamp(S) : htmlKO(S)) + '</div>');
      const r = await escolha(el);
      if (r.a.startsWith('aba')) { a = Number(r.a.slice(3)); continue; }
      return;
    }
  }
  // o sorteio: os 4 potes e os seus 8 adversários
  async function telaSorteio(S) {
    const potes = (S.fem ? [1, 2, 3] : [1, 2, 3, 4]).map((p) => S.times.filter((k) => S.pote[k] === p));
    const el = tela('<div class="lvCaixa champ">' + topoChamp(T('O sorteio'), false) + '<p class="lvSub">' + escH(T(S.fem ? 'Os seus 6 adversários na fase de liga.' : 'Os seus 8 adversários: 2 de cada pote, 4 em casa e 4 fora.')) + '</p>' +
      htmlSeusJogos(S) + '<div class="lvOpc">' + potes.map((P, i) => '<div class="lvCard"><h3>' + escH(Tf('Pote {0}', i + 1)) + '</h3><ul class="lvLista">' + P.map((k) => '<li' + (k === S.nosso ? ' class="nos"' : '') + '><span><img src="' + urlT(k) + '" alt="" style="width:18px;height:18px;image-rendering:pixelated;vertical-align:middle;margin-right:4px">' + escH(nomeT(k)) + '</span><span>' + escH(T(nomeDiv(divT(k)))) + '</span></li>').join('') + '</ul></div>').join('') + '</div>' +
      '<div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="ok">' + escH(T('Continuar')) + '</button></div></div>');
    await escolha(el);
  }
  async function hubChamp(S) {
    for (;;) {
      if (S.fim) { const a = await fimDoTorneio(S, 'champ'); if (a === 'novo') { salvar('champ', null); return modoTorneio('champ'); } return; }
      const J = jogoDeHoje(S);
      if (!J) { S.fora = S.fora || S.fase !== 'liga'; seguirSemNos(S); salvar('champ', S); if (!S.fim) return; continue; }
      let sub = faseChamp(S);
      if (S.fase === 'liga' && S.r > 0) { const cl = tabelaChamp(S), pos = cl.findIndex((x) => x.k === S.nosso) + 1; sub = Tf('Fase de liga · rodada {0} de {1} · {2}º lugar · {3} pts', S.r + 1, diasChamp(S), pos, cl[pos - 1].p); }
      if (J.tie && S.perna === 1 && J.tie.ida) { const t = J.tie, ag = t.a === S.nosso ? t.ida : [t.ida[1], t.ida[0]]; sub += ' · ' + Tf('ida: {0} x {1}', ag[0], ag[1]); }
      const kc = J.casa ? J.a : J.b, kf = J.casa ? J.b : J.a;
      const el = tela('<div class="lvCaixa champ">' + topoChamp(T(NOME_CHAMP) + ' · ' + nomeT(S.nosso)) + '<p class="lvSub">' + escH(sub) + '</p>' +
        '<div class="lvCard"><h3>' + escH(T('Próximo jogo')) + '</h3><div class="lvVs"><div><img src="' + urlT(kc) + '" alt=""><b>' + escH(nomeT(kc)) + '</b><span class="lvTag' + (J.neutro ? ' neutro' : '') + '">' + escH(T(J.neutro ? 'NEUTRO' : 'CASA')) + '</span></div><div class="x">x</div><div><img src="' + urlT(kf) + '" alt=""><b>' + escH(nomeT(kf)) + '</b><span class="lvTag fora' + (J.neutro ? ' neutro' : '') + '">' + escH(T(J.neutro ? 'NEUTRO' : 'FORA')) + '</span></div></div><p style="text-align:center">' + escH(nomeEstadio(J.modelo)) + (J.neutro ? ' · ' + escH(T(S.fem && S.ko && (rodadaKO(S) || {}).id !== 'final' ? 'neutro' : 'final em campo neutro')) : '') + '</p></div>' +
        '<div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="jogar">' + escH(T(pausa() && pausa().tipo === 'champ' ? 'Continuar o 2º tempo' : 'Próximo jogo')) + '</button></div>' +
        (S.fase === 'liga' ? htmlSeusJogos(S) : '') +
        '<div class="lvBtns"><button type="button" class="pxBtn" data-a="tab">' + escH(T('Fase de liga')) + '</button><button type="button" class="pxBtn" data-a="ko">' + escH(T('Mata-mata')) + '</button>' +
        '<button type="button" class="pxBtn" data-a="art">' + escH(T('Artilharia')) + '</button><button type="button" class="pxBtn" data-a="des">' + escH(T('Cartões e desfalques')) + '</button></div></div>');
      const r = await escolha(el);
      if (r.a === 'voltar') return;
      if (r.a === 'jogar') { await jogarDoTorneio(S, 'champ'); continue; }
      if (r.a === 'tab') await verTabelaChamp(S, 0);
      if (r.a === 'ko') await verTabelaChamp(S, 1);
      if (r.a === 'art') await verArtilharia(S);
      if (r.a === 'des') await verDesfalques(S, J.b);
    }
  }

  // ============================================================================================ A LIBERTADORES (a copa sul-americana)
  //   Os 44, no formato da de verdade com as vagas das cinco ligas do jogo: Brasil 10 (8 direto nos grupos e 2 na fase prévia),
  //   Argentina 10 (6 + 4), Colômbia 9 (5 + 4), Chile 8 (5 + 3) e Bolívia 7 (4 + 3); os mais fortes de cada liga vão direto. O seu
  //   time sempre entra (no lugar do mais fraco do país dele; se não estiver entre os de vaga direta, começa na prévia).
  //   FASES PRÉVIAS: a 2ª fase (16 times, 8 confrontos: o mais forte contra o mais fraco) e a 3ª fase (os 8 vencedores, 4 confrontos),
  //   em ida e volta; os 4 que passam completam os 32 dos grupos (quem cai na 3ª fase vai para a Copa Sul-Americana: fora daqui).
  //   GRUPOS: 8 grupos de 4, sorteados de 4 potes pela força (os 4 da prévia no pote 4); dois do mesmo país nunca caem no mesmo
  //   grupo (só os da prévia podem). Turno e returno (6 rodadas); os 2 primeiros passam, o 3º vai para a Sul-Americana.
  //   MATA-MATA: oitavas (cada 1º contra um 2º de outro grupo, sorteado), quartas e semifinal em ida e volta (agregado; empate =
  //   pênaltis, sem gol fora de casa); quem fez a melhor campanha decide em casa. A final em jogo único num estádio grande neutro.
  //   S.ko: as rodadas de mata-mata, as prévias também ('f2', 'f3', 'r16', 'qf', 'sf', 'final'), com os mesmos confrontos da Copa
  //   dos Campeões; S.grupos = [[k, k, k, k] x 8]; S.jogos = [{ c, f, gc, gf, d (rodada 0 a 5), g (grupo 0 a 7) }];
  //   S.seed[k] = a campanha (menor = melhor), que decide quem joga a volta em casa.
  const NOME_LIB = 'Libertadores';
  const COTA_LIB = { BR: [8, 2], AR: [6, 4], CO: [5, 4], CL: [5, 3], BO: [4, 3] };
  const LIGA_PAIS = { BR: 'A', AR: 'AR', CO: 'CO', CL: 'CL', BO: 'BO' };
  const FASES_LIB = { f2: 'Segunda fase', f3: 'Terceira fase', r16: 'Oitavas de final', qf: 'Quartas de final', sf: 'Semifinal', final: 'Final' };
  const LETRAS = 'ABCDEFGH';
  const GRANDES_SA = ['pista', 'cordillera', 'cerros', 'anel', 'concha', 'macul', 'valle'];
  const LB = () => window.Libertadores || null;
  const paisLib = (k) => { const d = divT(k); return d === 'A' || d === 'B' ? 'BR' : d; };
  // a ordem dos confrontos na chave: o 1º pega o 16º, e o vencedor dele cruza com o de 8º x 9º (o 1º e o 2º só na final)
  const CHAVE8 = [0, 7, 3, 4, 1, 6, 2, 5];
  function estadioFinalSA(a, b, sem) {
    const donos = [modeloCasa(a), modeloCasa(b)], E = EA(), L = GRANDES_SA.filter((m) => !donos.includes(m) && (!E || E.modelos().includes(m)));
    return L.length ? L[(sem >>> 0) % L.length] : 'anel';
  }
  // (8.23.0) A LIBERTADORES FEMININA: 16 times (Brasil 3, Argentina, Colômbia e Chile 2, Bolívia 1 e 6 dos outros países) numa sede só: 4 grupos de 4 em turno único, os 2 primeiros nas quartas e
  //   tudo em jogo único até a final. S.sedeUnica: os estádios da sede (campo neutro em todos os jogos)
  const COTA_LIBF = { BR: 3, AR: 2, CO: 2, CL: 2, BO: 1 }, rodLib = (S) => (S.fem ? 3 : 6);
  function novaLibertaF(nosso) {
    const forca = (k) => forcaT(k).media, ks = [];
    for (const P of Object.keys(COTA_LIBF)) { const lst = timesDiv(LIGA_PAIS[P]).sort((a, b) => forca(b) - forca(a)).slice(0, COTA_LIBF[P]); if (paisLib(nosso) === P && !lst.includes(nosso)) { lst.pop(); lst.push(nosso); } ks.push(...lst); }
    const Q = { EC: 2, PY: 1, PE: 1, UY: 1, VE: 1 }; for (const P in Q) ks.push(...timesDiv('FORA').filter((k) => TD(k).pais === P).sort((a, b) => forca(b) - forca(a)).slice(0, Q[P]));
    const S = { fem: 1, unico: true, tipo: 'liberta', v: 1, pais: 'SA', nosso, times: ks, diretos: ks, prev: [], pote: {}, grupos: null, jogos: [], r: 0, fase: 'grupos', ko: [], perna: 0,
      seed: {}, posGrupo: null, vistoSorteio: false, est: {}, fichas: {}, jogosNosso: 0, campeao: null, fora: false, fim: false, festa: false, gala: false, hist: [], sem: (Math.random() * 1e9) >>> 0, criado: Date.now() };
    const pais = embaralha(['AR', 'CO', 'CL'])[0], E = EA(); S.sedeUnica = Array.from(new Set(timesDiv(pais).map(modeloCasa).filter((m) => m && (!E || E.modelos().includes(m))))).slice(0, 2); if (!S.sedeUnica.length) S.sedeUnica = ['anel'];
    const D = ks.slice().sort((a, b) => forca(b) - forca(a)), potes = [0, 1, 2, 3].map((i) => D.slice(i * 4, i * 4 + 4)), P2 = (k) => TD(k).pais || 'BR'; potes.forEach((P, i) => P.forEach((k) => { S.pote[k] = i + 1; }));
    let grupos = null, menos = 99; for (let t = 0; t < 200 && menos > 0; t++) { const G = [[], [], [], []]; let rep = 0; for (const P of potes) embaralha(P.slice()).forEach((k, i) => { if (G[i].some((x) => P2(x) === P2(k))) rep++; G[i].push(k); }); if (rep < menos) { menos = rep; grupos = G; } }
    S.grupos = grupos; const ROD = [[[0, 3], [1, 2]], [[2, 0], [3, 1]], [[0, 1], [2, 3]]]; grupos.forEach((G, gi) => ROD.forEach((rod, d) => rod.forEach(([a, b]) => S.jogos.push({ c: G[a], f: G[b], gc: -1, gf: -1, d, g: gi }))));
    return S;
  }
  const estSede = (S, i) => S.sedeUnica[i % S.sedeUnica.length];
  function novaLiberta(nosso) {
    if (FG()) return novaLibertaF(nosso);
    const forca = (k) => forcaT(k).media, dir = [], prev = [];
    for (const P of Object.keys(COTA_LIB)) {
      const [nd, np] = COTA_LIB[P], lst = timesDiv(LIGA_PAIS[P]).sort((a, b) => forca(b) - forca(a)).slice(0, nd + np);
      if (paisLib(nosso) === P && !lst.includes(nosso)) { lst.pop(); lst.push(nosso); lst.sort((a, b) => forca(b) - forca(a)); }
      dir.push(...lst.slice(0, nd)); prev.push(...lst.slice(nd));
    }
    const S = { tipo: 'liberta', v: 1, pais: 'SA', nosso, times: dir.concat(prev), diretos: dir, prev, pote: {}, grupos: null, jogos: [], r: 0, fase: 'ko', ko: [], perna: 0,
      seed: {}, posGrupo: null, vistoSorteio: false, est: {}, fichas: {}, jogosNosso: 0, campeao: null, fora: false, fim: false, festa: false, gala: false, hist: [], sem: (Math.random() * 1e9) >>> 0, criado: Date.now() };
    const pv = prev.slice().sort((a, b) => forca(b) - forca(a));
    pv.forEach((k, i) => { S.seed[k] = 100 + i; });
    const ties = []; for (let i = 0; i < 8; i++) ties.push(novoTie(pv[i], pv[15 - i]));
    S.ko.push({ id: 'f2', ties: CHAVE8.map((i) => ties[i]) });
    avancarLib(S);                                                       // o seu time vai direto aos grupos: as prévias andam sozinhas
    return S;
  }
  // o sorteio dos grupos: os 4 potes pela força e ninguém do mesmo país no mesmo grupo (menos os 4 que vieram da prévia)
  function montarGrupos(S, classif) {
    const forca = (k) => forcaT(k).media, D = S.diretos.slice().sort((a, b) => forca(b) - forca(a));
    const potes = [D.slice(0, 8), D.slice(8, 16), D.slice(16, 24), D.slice(24).concat(classif)];
    potes.forEach((P, i) => P.forEach((k) => { S.pote[k] = i + 1; }));
    const daPrevia = new Set(classif);
    const cabe = (G, k) => daPrevia.has(k) || G.every((x) => daPrevia.has(x) || paisLib(x) !== paisLib(k));
    let grupos = null;
    for (let tent = 0; tent < 300 && !grupos; tent++) {
      const G = [...Array(8)].map(() => []); let ok = true;
      for (const P of potes) {
        const ordem = embaralha(P.slice()), livres = embaralha([...Array(8).keys()]);
        // cada time do pote vai para o primeiro grupo livre em que cabe (os de menos opções primeiro)
        ordem.sort((a, b) => livres.filter((g) => cabe(G[g], a)).length - livres.filter((g) => cabe(G[g], b)).length);
        for (const k of ordem) { const i = livres.findIndex((g) => cabe(G[g], k)); if (i < 0) { ok = false; break; } G[livres[i]].push(k); livres.splice(i, 1); }
        if (!ok) break;
      }
      if (ok) grupos = G;
    }
    if (!grupos) { grupos = [...Array(8)].map(() => []); potes.forEach((P) => embaralha(P.slice()).forEach((k, i) => grupos[i].push(k))); }
    S.grupos = grupos; S.jogos = [];
    // turno e returno: as 3 rodadas de ida (cada um joga 1 vez por rodada) e as 3 de volta (o mando invertido)
    const IDA = [[[0, 1], [2, 3]], [[3, 0], [1, 2]], [[0, 2], [3, 1]]], VOLTA = [[[2, 0], [1, 3]], [[1, 0], [3, 2]], [[0, 3], [2, 1]]];
    grupos.forEach((G, gi) => IDA.concat(VOLTA).forEach((rod, d) => rod.forEach(([a, b]) => S.jogos.push({ c: G[a], f: G[b], gc: -1, gf: -1, d, g: gi }))));
    S.fase = 'grupos'; S.r = 0; S.perna = 0;
    if (!grupos.some((G) => G.includes(S.nosso))) S.fora = true;
  }
  const grupoDe = (S, k) => (S.grupos ? S.grupos.findIndex((G) => G.includes(k)) : -1);
  function tabelaGrupo(S, gi) {
    const L = {}; for (const k of S.grupos[gi]) L[k] = { k, j: 0, p: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, gfora: 0 };
    for (const g of S.jogos) {
      if (g.g !== gi || g.gc < 0) continue;
      const A = L[g.c], B = L[g.f]; A.j++; B.j++; A.gp += g.gc; A.gc += g.gf; B.gp += g.gf; B.gc += g.gc; B.gfora += g.gf;
      if (g.gc > g.gf) { A.v++; A.p += 3; B.d++; } else if (g.gc < g.gf) { B.v++; B.p += 3; A.d++; } else { A.e++; B.e++; A.p++; B.p++; }
    }
    return Object.values(L).sort((x, y) => y.p - x.p || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp || y.gfora - x.gfora || y.v - x.v || S.grupos[gi].indexOf(x.k) - S.grupos[gi].indexOf(y.k));
  }
  const jogoLibNosso = (S) => S.jogos.find((x) => x.d === S.r && x.gc < 0 && (x.c === S.nosso || x.f === S.nosso)) || null;
  function fecharDiaLib(S) {
    for (const g of S.jogos) { if (g.d !== S.r || g.gc >= 0) continue; const p = simularJogo(S, g.c, g.f, !!S.fem); g.gc = p[0]; g.gf = p[1]; }
    S.r++;
    if (S.r >= rodLib(S)) fecharGruposLib(S);
  }
  // o fim dos grupos: a campanha (os 1ºs são os cabeças 1 a 8, os 2ºs de 9 a 16) e o sorteio das oitavas (1º x 2º de outro grupo)
  function fecharGruposLib(S) {
    S.posGrupo = {};
    const prim = [], seg = [], camp = (x) => x.p * 10000 + (x.gp - x.gc) * 100 + x.gp;
    S.grupos.forEach((G, gi) => { const cl = tabelaGrupo(S, gi); cl.forEach((x, i) => { S.posGrupo[x.k] = i + 1; }); prim.push(Object.assign({ g: gi }, cl[0])); seg.push(Object.assign({ g: gi }, cl[1])); });
    prim.sort((a, b) => camp(b) - camp(a)); seg.sort((a, b) => camp(b) - camp(a));
    prim.forEach((x, i) => { S.seed[x.k] = i + 1; }); seg.forEach((x, i) => { S.seed[x.k] = 9 + i; }); const nG = S.grupos.length;
    let par = null;
    for (let t = 0; t < 400 && !par; t++) { const o = embaralha(seg.slice()); if (o.every((x, i) => x.g !== prim[i].g)) par = o; }
    if (!par) par = seg.slice().reverse();
    const ties = prim.map((x, i) => novoTie(x.k, par[i].k));
    S.ko.push(nG === 4 ? { id: 'qf', ties: [0, 3, 1, 2].map((i) => ties[i]) } : { id: 'r16', ties: CHAVE8.map((i) => ties[i]) });   // (8.23.0)
    S.fase = 'ko'; S.perna = 0;
    if (S.posGrupo[S.nosso] > 2) S.fora = true;
  }
  function proximaRodadaLib(S) {
    const R = rodadaKO(S), w = R.ties.map((t) => t.venc), sd = (k) => (S.seed[k] != null ? S.seed[k] : 999);
    S.perna = 0;
    if (R.id === 'final') { S.campeao = w[0]; S.fim = true; return; }
    if (R.id === 'f3') { montarGrupos(S, w); return; }
    const prox = { f2: 'f3', r16: 'qf', qf: 'sf', sf: 'final' }[R.id], ties = [];
    for (let i = 0; i < w.length; i += 2) { const [a, b] = sd(w[i]) <= sd(w[i + 1]) ? [w[i], w[i + 1]] : [w[i + 1], w[i]]; ties.push(novoTie(a, b)); }
    if (prox === 'final') ties[0].neutro = S.fem ? estSede(S, 0) : estadioFinalSA(ties[0].a, ties[0].b, S.sem);
    S.ko.push({ id: prox, ties });
  }
  const temJogoLib = (S) => (S.fase === 'grupos' ? !!jogoLibNosso(S) : !!tieNosso(S));
  // as rodadas sem o seu time (de folga, já classificado direto, ou eliminado) andam sozinhas até ele ter jogo de novo
  function avancarLib(S) {
    for (let guarda = 0; guarda < 80 && !S.fim; guarda++) {
      if (!S.fora && temJogoLib(S)) return;
      if (S.fase === 'grupos') fecharDiaLib(S); else fecharPernaChamp0(S);
    }
  }
  const faseLib = (S) => {
    if (S.fim) return T('encerrada');
    if (S.fase === 'grupos') return Tf('Fase de grupos · rodada {0} de {1}', Math.min(S.r + 1, rodLib(S)), rodLib(S));
    const R = rodadaKO(S); return T(FASES_LIB[R.id]) + (umJogoSo(S, R) ? '' : ' · ' + T(S.perna ? 'Volta' : 'Ida'));
  };
  const topoLib = (titulo, voltar) => '<div class="lvTopo"><img class="cpLogo" src="' + (LB() ? LB().logoURL(64) : '') + '" alt="">' + topo(titulo, voltar).slice('<div class="lvTopo">'.length);
  function htmlGrupo(S, gi, compacto) {
    const cl = tabelaGrupo(S, gi), z = (p) => (p <= 2 ? 'z1' : p === 3 && !S.fem ? 'z2' : 'z3');
    return '<div class="lvCard"><h3>' + escH(Tf('Grupo {0}', LETRAS[gi])) + '</h3><table class="lvTab"><tr><th>#</th><th style="text-align:left">' + escH(T('Time')) + '</th><th>P</th><th>J</th>' + (compacto ? '' : '<th>V</th><th>E</th><th>D</th>') + '<th>' + escH(T('SG')) + '</th></tr>' +
      cl.map((x, i) => '<tr class="' + (x.k === S.nosso ? 'nos ' : '') + z(i + 1) + '"><td>' + (i + 1) + '</td><td class="n"><img src="' + urlT(x.k) + '" alt="">' + escH(compacto ? siglaT(x.k) + ' · ' + nomeT(x.k) : nomeT(x.k)) + '</td><td><b>' + x.p + '</b></td><td>' + x.j + '</td>' + (compacto ? '' : '<td>' + x.v + '</td><td>' + x.e + '</td><td>' + x.d + '</td>') + '<td>' + (x.gp - x.gc) + '</td></tr>').join('') + '</table></div>';
  }
  function htmlGruposLib(S) {
    if (!S.grupos) return '<p class="lvMsg">' + escH(T('Os grupos saem depois das fases prévias.')) + '</p>';
    const meu = grupoDe(S, S.nosso), ordem = [...Array(S.grupos.length).keys()].sort((a, b) => (a === meu ? -1 : b === meu ? 1 : a - b));
    return '<div class="lvOpc">' + ordem.map((gi) => htmlGrupo(S, gi, true)).join('') + '</div>' +
      '<p class="lvLeg"><i style="background:#3f9d2a"></i>' + escH(T(S.fem ? 'Quartas de final' : 'Oitavas de final')) + (S.fem ? '' : '<i style="background:#2a7ad6"></i>' + escH(T('Copa Sul-Americana'))) + '<i style="background:#c8202e"></i>' + escH(T('Eliminados')) + '</p>';
  }
  function htmlKOLib(S, previas) {
    const L = S.ko.filter((R) => (R.id === 'f2' || R.id === 'f3') === !!previas);
    if (!L.length) return '<p class="lvMsg">' + escH(T(S.fem ? 'Os 2 primeiros de cada grupo vão às quartas. Todos os jogos são numa sede só.' : previas ? 'O seu time foi direto para a fase de grupos.' : 'Os 2 primeiros de cada grupo vão às oitavas; o 3º vai para a Copa Sul-Americana.')) + '</p>';
    return L.map((R) => '<div class="lvCard"><h3>' + escH(T(FASES_LIB[R.id])) + (R.id === 'final' && R.ties[0].neutro ? ' · ' + escH(nomeEstadio(R.ties[0].neutro)) : '') + '</h3>' + R.ties.map((t) => linhaTie(S, t, umJogoSo(S, R))).join('') + '</div>').reverse().join('');
  }
  function htmlSeusJogosLib(S) {
    const L = S.jogos.filter((g) => g.c === S.nosso || g.f === S.nosso).sort((a, b) => a.d - b.d);
    return '<div class="lvCard"><h3>' + escH(T('Seus jogos da fase de grupos')) + '</h3>' + L.map((g) => linhaJogo(S, g.c, g.f, g.gc, g.gf, null, '')).join('') + '</div>';
  }
  async function verTabelaLib(S, aba) {
    const ABAS = [T('Fases prévias'), T('Grupos'), T('Mata-mata')]; if (S.fem) ABAS[0] = '';   // (8.23.0) a feminina não tem fase prévia
    let a = aba != null ? aba : S.fase === 'grupos' ? 1 : S.grupos ? 2 : 0;
    for (;;) {
      const el = tela('<div class="lvCaixa liberta">' + topoLib(T(NOME_LIB)) + '<div class="lvAbas">' + ABAS.map((x, i) => (!x ? '' : '<button type="button" class="pxBtn' + (i === a ? ' on' : '') + '" data-a="aba' + i + '">' + escH(x) + '</button>')).join('') + '</div>' +
        (a === 0 ? htmlKOLib(S, true) : a === 1 ? htmlGruposLib(S) : htmlKOLib(S, false)) + '</div>');
      const r = await escolha(el);
      if (r.a.startsWith('aba')) { a = Number(r.a.slice(3)); continue; }
      return;
    }
  }
  // o sorteio dos grupos: o seu grupo (com os seus 6 jogos) e os 8 grupos com o pote de cada time
  async function telaSorteioLib(S) {
    const meu = grupoDe(S, S.nosso);
    const cartao = (G, gi) => '<div class="lvCard' + (gi === meu ? ' lvMeu' : '') + '"><h3>' + escH(Tf('Grupo {0}', LETRAS[gi])) + '</h3><ul class="lvLista">' + G.map((k) => '<li' + (k === S.nosso ? ' class="nos"' : '') + '><span><img src="' + urlT(k) + '" alt="" style="width:18px;height:18px;image-rendering:pixelated;vertical-align:middle;margin-right:4px">' + escH(nomeT(k)) + '</span><span>' + escH(Tf('Pote {0}', S.pote[k])) + ' · ' + escH(T(nomeDiv(divT(k)))) + '</span></li>').join('') + '</ul></div>';
    const el = tela('<div class="lvCaixa liberta">' + topoLib(T('O sorteio dos grupos'), false) + '<p class="lvSub">' + escH(T('Turno e returno: os 2 primeiros de cada grupo vão às oitavas; o 3º vai para a Copa Sul-Americana.')) + '</p>' +
      (meu >= 0 ? htmlSeusJogosLib(S) : '') + '<div class="lvOpc">' + S.grupos.map((G, gi) => [G, gi]).sort((x, y) => (x[1] === meu ? -1 : y[1] === meu ? 1 : x[1] - y[1])).map(([G, gi]) => cartao(G, gi)).join('') + '</div>' +
      '<div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="ok">' + escH(T('Continuar')) + '</button></div></div>');
    await escolha(el);
  }
  async function hubLib(S) {
    for (;;) {
      if (S.fim) { const a = await fimDoTorneio(S, 'liberta'); if (a === 'novo') { salvar('liberta', null); return modoTorneio('liberta'); } return; }
      if (S.fase === 'grupos' && !S.vistoSorteio) { S.vistoSorteio = true; salvar('liberta', S); await telaSorteioLib(S); continue; }
      const J = jogoDeHoje(S);
      if (!J) { avancarLib(S); salvar('liberta', S); if (!S.fim && !jogoDeHoje(S)) return; continue; }
      let sub = faseLib(S);
      if (S.fase === 'grupos') { const gi = grupoDe(S, S.nosso), cl = tabelaGrupo(S, gi), pos = cl.findIndex((x) => x.k === S.nosso) + 1; sub = Tf('Grupo {0} · rodada {1} de {2}', LETRAS[gi], S.r + 1, rodLib(S)) + (S.r > 0 ? ' · ' + Tf('{0}º lugar · {1} pts', pos, cl[pos - 1].p) : ''); }
      if (J.tie && S.perna === 1 && J.tie.ida) { const t = J.tie, ag = t.a === S.nosso ? t.ida : [t.ida[1], t.ida[0]]; sub += ' · ' + Tf('ida: {0} x {1}', ag[0], ag[1]); }
      const kc = J.casa ? J.a : J.b, kf = J.casa ? J.b : J.a;
      const el = tela('<div class="lvCaixa liberta">' + topoLib(T(NOME_LIB) + ' · ' + nomeT(S.nosso)) + '<p class="lvSub">' + escH(sub) + '</p>' +
        '<div class="lvCard"><h3>' + escH(T('Próximo jogo')) + '</h3><div class="lvVs"><div><img src="' + urlT(kc) + '" alt=""><b>' + escH(nomeT(kc)) + '</b><span class="lvTag' + (J.neutro ? ' neutro' : '') + '">' + escH(T(J.neutro ? 'NEUTRO' : 'CASA')) + '</span></div><div class="x">x</div><div><img src="' + urlT(kf) + '" alt=""><b>' + escH(nomeT(kf)) + '</b><span class="lvTag fora' + (J.neutro ? ' neutro' : '') + '">' + escH(T(J.neutro ? 'NEUTRO' : 'FORA')) + '</span></div></div><p style="text-align:center">' + escH(nomeEstadio(J.modelo)) + (J.neutro ? ' · ' + escH(T(S.fem && S.ko && (rodadaKO(S) || {}).id !== 'final' ? 'neutro' : 'final em campo neutro')) : '') + '</p></div>' +
        '<div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="jogar">' + escH(T(pausa() && pausa().tipo === 'liberta' ? 'Continuar o 2º tempo' : 'Próximo jogo')) + '</button></div>' +
        (S.fase === 'grupos' ? htmlGrupo(S, grupoDe(S, S.nosso)) : '') +
        '<div class="lvBtns">' + (S.fem ? '' : '<button type="button" class="pxBtn" data-a="pre">' + escH(T('Fases prévias')) + '</button>') + '<button type="button" class="pxBtn" data-a="gru">' + escH(T('Grupos')) + '</button><button type="button" class="pxBtn" data-a="ko">' + escH(T('Mata-mata')) + '</button>' +
        '<button type="button" class="pxBtn" data-a="art">' + escH(T('Artilharia')) + '</button><button type="button" class="pxBtn" data-a="des">' + escH(T('Cartões e desfalques')) + '</button></div></div>');
      const r = await escolha(el);
      if (r.a === 'voltar') return;
      if (r.a === 'jogar') { await jogarDoTorneio(S, 'liberta'); continue; }
      if (r.a === 'pre') await verTabelaLib(S, 0);
      if (r.a === 'gru') await verTabelaLib(S, 1);
      if (r.a === 'ko') await verTabelaLib(S, 2);
      if (r.a === 'art') await verArtilharia(S);
      if (r.a === 'des') await verDesfalques(S, J.b);
    }
  }

  // ============================================================================================ (8.0.33, pedido do Herick) A COPA DO MUNDO
  //   As 48 seleções do selecoes.js (que também traz o motor: os potes, o sorteio dos 12 grupos, os melhores terceiros, a chave e o
  //   mata-mata em jogo único com a disputa do 3º lugar). O mesmo motor roda a Copa do Mundo do modo história (selecao.js).
  //   S = { tipo: 'mundial', nosso, sede (a seleção da casa), C (o estado do motor), estadios (os da sede), est, fichas, hist... }.
  //   Todos os jogos são no país-sede, nos estádios dos clubes de lá; a final, no maior deles. PROVISÓRIO: a vinheta, a taça e o
  //   tema da Copa ainda são os de sempre (a festa usa a taça da Série A).
  let SELM = null;
  async function garantirSelecoes() { if (!SELM) try { SELM = await Fases.carregar('selecoes'); } catch (e) { console.warn('[Livre] selecoes.js:', e); } if (SELM && SBD) try { SELM.registrar(SBD); } catch (e) { console.warn('[Livre] seleções:', e); } return SELM; }
  const NOME_MUNDIAL = 'Copa do Mundo';
  // (9.9.0, pedido do Herick) A EUROCOPA, A COPA AMÉRICA E A COPA OURO: o mesmo caminho da Copa do Mundo, com o formato no S.tipo. O tema azul e dourado, a vinheta e a taça do mundo são só da Copa do Mundo.
  //   ehSel(tipo): é um destes quatro · nTerc: quantos melhores terceiros passam · f1: a primeira fase do mata-mata
  const ehSel = (t) => t === 'mundial' || t === 'euro' || t === 'america' || t === 'ouro', nomeSel = (t) => (t === 'mundial' ? NOME_MUNDIAL : SELM.NOME_COPA[t]);
  const nTerc = (S) => ({ euro: 4, ouro: 2, america: 0 }[S.tipo] != null ? { euro: 4, ouro: 2, america: 0 }[S.tipo] : S.C.nG === 8 ? 0 : 8), f1 = (S) => SELM.copa.FASES[{ euro: 'r16', ouro: 'qf', america: 'qf' }[S.tipo] || (S.C.nG === 8 ? 'r16' : 'r32')];
  const regraSel = (S) => (nTerc(S) ? Tf('Os 2 primeiros de cada grupo e os {0} melhores terceiros vão à fase: {1}.', nTerc(S), T(f1(S))) : Tf('Os 2 primeiros de cada grupo vão à fase: {0}.', T(f1(S))));
  const timesSel = (t, k) => (t === 'euro' ? SELM.timesEuro(k) : t === 'ouro' ? SELM.timesOuro() : t === 'america' ? SELM.timesAmerica() : timesCopa(k));
  const GRUPOS_SEL = () => (SELM ? [['CONMEBOL', 'Seleções da América do Sul'], ['UEFA', 'Seleções da Europa'], ['CAF', 'Seleções da África'], ['AFC', 'Seleções da Ásia e da Oceania'], ['CONCACAF', 'Seleções da América do Norte']]
    .map(([c, nome]) => ({ nome, times: SELM.LISTA.filter((t) => t.conf === c || (c === 'AFC' && t.conf === 'OFC')).sort((x, y) => y.ov - x.ov).map((t) => t.k) })) : []);
  function estadiosDaSede(sede) {
    const liga = SELM.ligaDaSede(sede), L = []; const lista = liga === 'BR' ? timesDiv('A') : liga ? timesDiv(liga) : [];
    for (const k of lista) { const m = modeloCasa(k); if (m && !L.includes(m) && (liga === 'BR' || !['caipira', 'taboao', 'oeste'].includes(m))) L.push(m); }   // (8.0.33) os do interior do Brasil ficam fora da Copa de outro país
    const pf = !liga && SELM.PAIS_FORA ? SELM.PAIS_FORA[sede] : ''; if (pf) for (const t of SBD.TIMES_FORA || []) if (t.pais === pf) { const m = modeloCasa(t.k); if (m && !L.includes(m)) L.push(m); }   // (9.9.0) Estados Unidos, México e Canadá: os clubes convidados de lá
    if (!L.length && SELM.estadiosNac) L.push(...SELM.estadiosNac(sede, 3));   // (9.9.0) o Canadá
    const E = EA(); if (!L.length && E) L.push(...E.modelos().slice(0, 4));
    return L;
  }
  const timesCopa = (k) => (SELM.timesMundial ? SELM.timesMundial(2027, k) : SELM.LISTA.map((t) => t.k));   // (8.23.0) a Copa do Mundo Feminina tem 32 seleções (8 grupos)
  function novoMundial(nosso, sede, tipo, times) {                       // (9.9.0) tipo: um dos quatro · times: os que saíram das eliminatórias (elimLivre.js)
    tipo = tipo || 'mundial'; times = times || timesSel(tipo, nosso);
    const C = SELM.copa.novaCopa({ formato: tipo, times, sede, forca: (k) => forcaT(k).media });
    return { tipo, v: 1, nosso, sede, C, times: times.slice(), estadios: estadiosDaSede(sede), est: {}, fichas: {}, jogosNosso: 0, campeao: null, fora: false, fim: false, festa: false, gala: false,
      vistoSorteio: true, hist: [], sem: (Math.random() * 1e9) >>> 0, criado: Date.now() };
  }
  const simMundial = (S) => ({ sim: (a, b, neutro) => simularJogo(S, a, b, neutro), pen: (a, b) => SBD._t.penaltis(a, b), rnd: Math.random });
  function estadioJogo(S, g, fin) { const L = S.estadios || []; if (!L.length) return modeloCasa(S.sede); if (fin) return L[0]; const h = [...String((g.c || g.a) + (g.f || g.b))].reduce((x, c) => (x * 31 + c.charCodeAt(0)) >>> 0, S.sem >>> 0); return L[h % L.length]; }
  function jogoMundial(S) {
    const C = S.C; if (!C || S.fora || S.fim) return null;
    const g = SELM.copa.jogoDe(C, S.nosso); if (!g) return null;
    const base = S.tipo !== 'mundial' ? { a: S.nosso, campo: 'serieA', S, telao: T(nomeSel(S.tipo)).toUpperCase() } : { a: S.nosso, campo: 'serieA', S, mundial: true, tema: 'mundial', telao: T('COPA DO MUNDO') };   // (8.0.39) o tema: a vinheta, o hino e o pano da Copa
    if (C.fase === 'grupos') {
      const casa = g.c === S.nosso, L = SELM.copa.LETRAS[g.g];
      return Object.assign(base, { b: casa ? g.f : g.c, casa, neutro: S.nosso !== S.sede, modelo: estadioJogo(S, g), rodada: C.r, g, fogos: false,
        comp: { tipo: 'liga', nome: T(nomeSel(S.tipo)), rodada: C.r + 1, fase: Tf('Grupo {0}', L), mataMata: false }, info: Tf('Grupo {0} · rodada {1} de {2}', L, C.r + 1, 3) });
    }
    const fase = T(SELM.copa.FASES[g._fase]), fin = g._fase === 'f';
    return Object.assign(base, { b: g.a === S.nosso ? g.b : g.a, casa: g.a === S.nosso, neutro: true, modelo: estadioJogo(S, g, fin), rodada: 3 + C.ko.length, ko: g, fogos: fin || g._fase === 'sf',
      comp: { tipo: 'copa', nome: T(nomeSel(S.tipo)), rodada: 0, fase, mataMata: true, prorroga: temPr(S.tipo, fin ? 'f' : ''), jogo: 'unico', placarIda: null }, info: fase });
  }
  // o seu jogo terminou: o placar no motor, os outros jogos da rodada simulados e a próxima fase; caiu: a Copa vai sozinha até o fim
  function avancarMundial(S) {
    const C = S.C;
    for (let guarda = 0; guarda < 20 && C.fase !== 'fim'; guarda++) { if (!S.fora && SELM.copa.jogoDe(C, S.nosso)) break; S.fora = true; SELM.copa.fecharRodada(C, simMundial(S)); }
    if (C.fase === 'fim') { S.fim = true; S.campeao = C.campeao; }
  }
  function registrarMundial(S, J, placarCF, penJ) {
    const C = S.C;
    if (J.g) { J.g.gc = placarCF[0]; J.g.gf = placarCF[1]; }
    else { const K = J.ko; K.gc = placarCF[0]; K.gf = placarCF[1]; if (K.gc === K.gf) K.pen = penJ ? (J.casa ? penJ.slice() : [penJ[1], penJ[0]]) : SBD._t.penaltis(K.a, K.b); J.pen = K.pen; J.koFase = K._fase; }
    SELM.copa.fecharRodada(C, simMundial(S));
    avancarMundial(S);
  }
  function htmlGrupoMundial(S, gi, compacto) {
    const C = S.C, cl = SELM.copa.tabelaGrupo(C, gi), passou = new Set(C.fase === 'grupos' ? [] : (C.ko[0] ? C.ko[0].jogos.flatMap((J) => [J.a, J.b]) : []));
    const z = (x, p) => (p <= 2 ? 'z1' : C.fase !== 'grupos' && passou.has(x.k) ? 'z2' : C.fase !== 'grupos' ? 'z3' : p === 3 && nTerc(S) ? 'z2' : '');
    return '<div class="lvCard"><h3>' + escH(Tf('Grupo {0}', SELM.copa.LETRAS[gi])) + '</h3><table class="lvTab"><tr><th>#</th><th style="text-align:left">' + escH(T('Seleção')) + '</th><th>P</th><th>J</th>' + (compacto ? '' : '<th>V</th><th>E</th><th>D</th>') + '<th>SG</th></tr>' +
      cl.map((x, i) => '<tr class="' + (x.k === S.nosso ? 'nos ' : '') + z(x, i + 1) + '"><td>' + (i + 1) + '</td><td class="n"><img src="' + urlT(x.k) + '" alt="">' + escH(nomeT(x.k)) + '</td><td><b>' + x.p + '</b></td><td>' + x.j + '</td>' +
        (compacto ? '' : '<td>' + x.v + '</td><td>' + x.e + '</td><td>' + x.d + '</td>') + '<td>' + (x.gp - x.gc) + '</td></tr>').join('') + '</table></div>';
  }
  const grupoMundialDe = (S, k) => S.C.grupos.findIndex((G) => G.includes(k));
  function htmlGruposMundial(S) {
    const meu = grupoMundialDe(S, S.nosso), ordem = [...Array(S.C.grupos.length).keys()].sort((a, b) => (a === meu ? -1 : b === meu ? 1 : a - b));
    return '<div class="lvOpc">' + ordem.map((gi) => htmlGrupoMundial(S, gi, true)).join('') + '</div>' +
      '<p class="lvLeg"><i style="background:#3f9d2a"></i>' + escH(T(f1(S))) + (nTerc(S) ? '<i style="background:#2a7ad6"></i>' + escH(nTerc(S) === 8 ? T('Os 8 melhores terceiros também passam') : Tf('Os {0} melhores terceiros também passam', nTerc(S))) : '') + '<i style="background:#c8202e"></i>' + escH(T('Eliminados')) + '</p>';
  }
  function htmlKOMundial(S) {
    const C = S.C; if (!C.ko.length) return '<p class="lvMsg">' + escH(S.tipo === 'mundial' && nTerc(S) ? T('Os 2 primeiros de cada grupo e os 8 melhores terceiros vão aos 16 avos de final.') : regraSel(S)) + '</p>';
    const venc = (J) => (J.gc < 0 ? null : SELM.copa.venceu(J));
    return C.ko.map((R) => '<div class="lvCard"><h3>' + escH(T(SELM.copa.FASES[R.id])) + '</h3>' + R.jogos.map((J) => '<div class="lvJogo' + (J.a === S.nosso || J.b === S.nosso ? ' nos' : '') + '"><span' + (venc(J) === J.a ? ' class="clas"' : '') + '><img src="' + urlT(J.a) + '" alt="">' + escH(siglaT(J.a)) + '</span><b>' +
      (J.gc < 0 ? 'x' : J.gc + ' x ' + J.gf + (J.pen ? ' (' + J.pen[0] + '-' + J.pen[1] + ')' : '')) + '</b><span' + (venc(J) === J.b ? ' class="clas"' : '') + '>' + escH(siglaT(J.b)) + '<img src="' + urlT(J.b) + '" alt=""></span></div>').join('') + '</div>').reverse().join('');
  }
  const CM = () => window.CopaMundo || null;                            // (8.0.39) o tema da Copa do Mundo (copaMundo.js)
  const temaCM = (S) => (CM() && S.tipo === 'mundial' ? ' mundial' : ''), topoSel = (S) => (S.tipo === 'mundial' ? topoMundial : topo);   // (9.9.0)
  const topoMundial = (titulo, voltar) => (CM() ? '<div class="lvTopo"><img class="cpLogo" src="' + CM().logoURL(64) + '" alt="">' + topo(titulo, voltar).slice('<div class="lvTopo">'.length) : topo(titulo, voltar));
  async function verTabelaMundial(S, aba) {
    const ABAS = [T('Grupos'), T('Mata-mata')];
    let a = aba != null ? aba : S.C.fase === 'grupos' ? 0 : 1;
    for (;;) {
      const el = tela('<div class="lvCaixa' + temaCM(S) + '">' + topoSel(S)(T(nomeSel(S.tipo)) + ' · ' + nomeT(S.sede)) + '<div class="lvAbas">' + ABAS.map((x, i) => '<button type="button" class="pxBtn' + (i === a ? ' on' : '') + '" data-a="aba' + i + '">' + escH(x) + '</button>').join('') + '</div>' +
        (a === 0 ? htmlGruposMundial(S) : htmlKOMundial(S)) + '</div>');
      const r = await escolha(el);
      if (r.a.startsWith('aba')) { a = Number(r.a.slice(3)); continue; }
      return;
    }
  }
  async function telaSorteioMundial(S) {
    const meu = grupoMundialDe(S, S.nosso), C = S.C;
    const cartao = (G, gi) => '<div class="lvCard' + (gi === meu ? ' lvMeu' : '') + '"><h3>' + escH(Tf('Grupo {0}', SELM.copa.LETRAS[gi])) + '</h3><ul class="lvLista">' + G.map((k) => '<li' + (k === S.nosso ? ' class="nos"' : '') + '><span><img src="' + urlT(k) + '" alt="">' + escH(nomeT(k)) + '</span><small>' + '★★★★★☆☆☆☆☆'.slice(5 - estrelasT(k), 10 - estrelasT(k)) + '</small></li>').join('') + '</ul></div>';
    const el = tela('<div class="lvCaixa' + temaCM(S) + '">' + topoSel(S)(T('O sorteio dos grupos'), false) + '<p class="lvSub">' + escH(S.tipo !== 'mundial' || !nTerc(S) ? Tf('Sede: {0}', nomeT(S.sede)) + '. ' + regraSel(S) : Tf('Sede: {0}. Turno único: os 2 primeiros de cada grupo e os 8 melhores terceiros vão aos 16 avos de final.', nomeT(S.sede))) + '</p>' +
      '<div class="lvOpc">' + C.grupos.map((G, gi) => [G, gi]).sort((x, y) => (x[1] === meu ? -1 : y[1] === meu ? 1 : x[1] - y[1])).map(([G, gi]) => cartao(G, gi)).join('') + '</div>' +
      '<div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="ok">' + escH(T('Continuar')) + '</button></div></div>');
    await escolha(el);
  }
  function extraMundial(S, J) {
    const C = S.C;
    if (J.g) {
      const gi = J.g.g, cl = SELM.copa.tabelaGrupo(C, gi), pos = cl.findIndex((x) => x.k === S.nosso) + 1;
      return htmlGrupoMundial(S, gi) + '<div class="lvCard"><h3>' + escH(Tf('A rodada · você está em {0}º ({1} pts)', pos, cl[pos - 1].p)) + '</h3>' +
        C.jogos.filter((g) => g.d === J.rodada && g.g === gi).map((g) => linhaJogo(S, g.c, g.f, g.gc, g.gf)).join('') + '</div>' +
        (C.fase !== 'grupos' ? '<div class="lvCard"><h3>' + escH(T('Fase de grupos')) + '</h3><p>' + escH(S.fora ? T('Eliminados na fase de grupos.') : T(S.tipo === 'mundial' && nTerc(S) ? 'Classificados para os 16 avos de final!' : 'Classificados para a próxima fase!')) + '</p></div>' : '');
    }
    return '<div class="lvCard"><h3>' + escH(T(nomeSel(S.tipo)) + ' · ' + J.comp.fase) + '</h3><p>' + escH(S.campeao === S.nosso ? T(S.tipo === 'mundial' ? 'CAMPEÕES DO MUNDO!' : 'CAMPEÕES!') : S.fora ? (J.koFase === 't3' ? T('Fim da Copa para vocês.') : T('Eliminados da Copa.')) : T('Classificados para a próxima fase!')) + '</p></div>';
  }
  async function hubMundial(S) {
    for (;;) {
      if (S.fim) { const a = await fimDoTorneio(S, S.tipo); if (a === 'novo') { salvar(S.tipo, null); return modoTorneio(S.tipo); } return; }
      const J = jogoDeHoje(S);
      if (!J) { avancarMundial(S); salvar(S.tipo, S); if (!S.fim) return; continue; }
      const C = S.C, kc = J.casa ? J.a : J.b, kf = J.casa ? J.b : J.a;
      let sub = SELM.copa.nomeFase(C) ? T(SELM.copa.nomeFase(C)) : '';
      if (C.fase === 'grupos') { const gi = grupoMundialDe(S, S.nosso), cl = SELM.copa.tabelaGrupo(C, gi), pos = cl.findIndex((x) => x.k === S.nosso) + 1; sub = Tf('Grupo {0} · rodada {1} de {2}', SELM.copa.LETRAS[gi], C.r + 1, 3) + (C.r > 0 ? ' · ' + Tf('{0}º lugar', pos) : ''); }
      const el = tela('<div class="lvCaixa' + temaCM(S) + '">' + topoSel(S)(T(nomeSel(S.tipo)) + ' · ' + nomeT(S.nosso)) + '<p class="lvSub">' + escH(Tf('Sede: {0}', nomeT(S.sede)) + ' · ' + sub) + '</p>' +
        '<div class="lvCard"><h3>' + escH(T('Próximo jogo')) + '</h3><div class="lvVs"><div><img src="' + urlT(kc) + '" alt=""><b>' + escH(nomeT(kc)) + '</b></div><div class="x">x</div><div><img src="' + urlT(kf) + '" alt=""><b>' + escH(nomeT(kf)) + '</b></div></div>' +
        '<p class="lvMsg">' + escH(nomeEstadio(J.modelo)) + '</p></div>' +
        '<div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="jogar">' + escH(T(pausa() && pausa().tipo === S.tipo ? 'Continuar o 2º tempo' : 'Próximo jogo')) + '</button></div>' +
        (C.fase === 'grupos' ? htmlGrupoMundial(S, grupoMundialDe(S, S.nosso)) : '') +
        '<div class="lvBtns"><button type="button" class="pxBtn" data-a="gru">' + escH(T('Grupos')) + '</button><button type="button" class="pxBtn" data-a="ko">' + escH(T('Mata-mata')) + '</button>' +
        '<button type="button" class="pxBtn" data-a="art">' + escH(T('Artilharia')) + '</button><button type="button" class="pxBtn" data-a="des">' + escH(T('Cartões e desfalques')) + '</button></div></div>');
      const r = await escolha(el);
      if (r.a === 'voltar') return;
      if (r.a === 'jogar') { await jogarDoTorneio(S, S.tipo); continue; }
      if (r.a === 'gru') await verTabelaMundial(S, 0);
      if (r.a === 'ko') await verTabelaMundial(S, 1);
      if (r.a === 'art') await verArtilharia(S);
      if (r.a === 'des') await verDesfalques(S, J.b);
    }
  }

  // ============================================================================================ O CONFRONTO (a tela antes do jogo)
  //   m = { a (o seu time), b (o adversário), casa (true: você é o mandante), comp (texto), info (texto), estadio (nome),
  //         S (o campeonato/copa, para os desfalques), tabela (função que mostra a tabela/chave), cfg, podeEstadio }
  //   Abas: Confronto (os dois se encarando, os técnicos atrás) · Os times · Escalações · Desfalques. Devolve { cfg } ou null (voltar).
  const POSES_ENC = [
    (m) => { m.bracoE.rotation.set(-0.32, 0, 0.62); m.bracoD.rotation.set(0.32, 0, 0.62); usarCotovelo(m.bracoE, -1.05, 1.5); usarCotovelo(m.bracoD, 1.05, 1.5); usarCabeca(m, 0.12); },   // braços cruzados
    (m) => { m.bracoE.rotation.set(0.5, 0, 0.1); m.bracoD.rotation.set(-0.5, 0, 0.1); usarCotovelo(m.bracoE, -1.4, 0); usarCotovelo(m.bracoD, 1.4, 0); usarCabeca(m, 0.18); },           // mãos na cintura
    (m) => { m.bracoD.rotation.set(0.12, 0, 1.45); m.bracoE.rotation.set(0.08, 0, -0.08); usarCabeca(m, 0.08); m.corpo.rotation.z = -0.06; },                                    // apontando
    (m) => { m.corpo.rotation.z = 0.1; m.bracoE.rotation.set(0.22, 0, -0.2); m.bracoD.rotation.set(-0.22, 0, -0.2); usarCabeca(m, 0.36); },                                      // queixo erguido
    (m) => { m.bracoD.rotation.set(0, 0, 0); maoNoTronco(m, 'peito'); m.bracoE.rotation.set(0.1, 0, 0); usarCabeca(m, 0.1); },                                      // punho no peito
    (m) => { m.bracoE.rotation.set(0.95, 0, 0.15); m.bracoD.rotation.set(-0.95, 0, 0.15); usarCotovelo(m.bracoE, 0, 1.35); usarCotovelo(m.bracoD, 0, 1.35); usarCabeca(m, 0.15); },   // "vem!"
    (m) => { m.bracoE.rotation.set(0, 0, 0); maoNoTronco(m, 'peito', true); m.bracoD.rotation.set(-0.08, 0, -0.05); usarCabeca(m, 0.22); },                               // a mão no escudo
  ];
  const TEC_POSE = [
    (m) => { m.bracoE.rotation.set(-0.32, 0, 0.62); m.bracoD.rotation.set(0.32, 0, 0.62); usarCotovelo(m.bracoE, -1.05, 1.5); usarCotovelo(m.bracoD, 1.05, 1.5); },              // braços cruzados
    (m) => { m.bracoE.rotation.set(0.84, 0, -0.31); m.bracoD.rotation.set(-0.84, 0, -0.31); usarCotovelo(m.bracoE, -1.11, 1.93); usarCotovelo(m.bracoD, 1.11, 1.93); },           // mãos na cintura
    (m) => { m.bracoE.rotation.set(-0.17, 0, 0.97); usarCotovelo(m.bracoE, -1.14, -0.28); m.bracoD.rotation.set(0.11, 0, 1.23); usarCotovelo(m.bracoD, 0.63, 1.56); },          // a mão no queixo
  ];
  // um jogador do time (uniforme + aparência do elenco ou a sua)
  function boneco(k, j, num, uniforme) {
    const tm = TD(k) ? SBD.timeMotor(TD(k)) : VZD.timeMotor(TV(k)), U = uniforme || tm.uniforme, gk = j.pos === 'GK';
    const m = makeAthlete({ camisa: gk ? U.goleiro : U.camisa, listra: U.listra, gola: U.gola, numero: num, calcao: U.calcao, meia: gk ? U.goleiro : U.meia, sola: U.sola, emblema: tm.emblema,
      modelo: typeof modeloDaCamisa === 'function' ? modeloDaCamisa(U, gk) : null, peito: U.peito,
      pele: j.pele || '#946042', cabelo: j.cabelo || '#1C140F', estilo: j.estilo || 0, barba: j.barba, rosto: j.rosto, labio: j.labio, corBarba: j.corBarba, nomeCamisa: j.nomeCamisa, manga: j.manga, meiao: j.meiao, chuteira: j.chuteira,
      luva: gk ? 0xf2f2ee : null, enfeites: j.enfeites, nome: ' ', fundoNome: 'rgba(0,0,0,0)' });
    if (m.etiqueta) m.etiqueta.visible = false;
    ATLETAS.delete(m);                                                   // fora da lista do jogo
    return m;
  }
  // daPartida: o MESMO técnico que fica na beira do campo (os dados e o uniforme da partida montada: com o 2º uniforme,
  //   a roupa dele acompanha); fora da partida, o do time
  function tecnicoDe(k, daPartida) {
    const tm = TD(k) ? SBD.timeMotor(TD(k)) : VZD.timeMotor(TV(k));
    const P = daPartida && typeof PARTIDA !== 'undefined' ? PARTIDA : null, t = P && P.timesObj ? P.timesObj.findIndex((o) => o && o.id === tm.id) : -1;
    const m = t >= 0 ? bonecoTecnico(P.tecnicos[t], Object.assign({}, P.timesObj[t], { uniforme: P.uniformes ? P.uniformes[t] : P.timesObj[t].uniforme })) : bonecoTecnico(tm.tecnico, tm);
    if (m.etiqueta) m.etiqueta.visible = false; ATLETAS.delete(m); return m;
  }
  function estrela(k, S) { const E = titularesDe(S || null, k).slice(); return E.sort((x, y) => (y.media || 0) - (x.media || 0)).find((j) => j.pos !== 'GK') || E[0] || {}; }
  // o "você": a aparência do personagem escolhido (ou a padrão)
  function voceDe(cfg) {
    const pers = cfg.pers && typeof personagensSalvos === 'function' ? personagensSalvos().find((x) => x.slot === cfg.pers) : null;
    if (pers && (!FG() || pers.p.genero === 'F')) return { nome: pers.nome, numero: pers.p.numero || 10, aparencia: Object.assign({}, pers.p.aparencia, { nomeCamisa: pers.p.nomeCamisa || '' }), genero: pers.p.genero };
    return { nome: T('Você'), numero: 10, aparencia: FG() && typeof gerarAparencia === 'function' ? gerarAparencia(4242, 'F') : null, genero: FG() ? 'F' : undefined };   // (8.23.0) no feminino, só personagem mulher
  }
  function encarada(canvas, m) {
    let R = null, raf = 0, vivo = true; const feitos = [];
    const parar = () => { vivo = false; cancelAnimationFrame(raf); for (const x of feitos) { try { descartarBoneco(x.raiz); } catch (e) { /* nada */ } } try { if (R) { R.dispose(); R.forceContextLoss(); } } catch (e) { /* nada */ } };
    try {
      const w = Math.max(200, canvas.clientWidth || 300), h = Math.max(150, canvas.clientHeight || 220);
      R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false }); R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.setSize(w, h, false);
      const cena = new THREE.Scene(); cena.add(new THREE.HemisphereLight(0xfff4e0, 0x3a2c1e, 1.05)); const sol = new THREE.DirectionalLight(0xffffff, 1.0); sol.position.set(1.5, 4, 5); cena.add(sol);
      const cam = new THREE.PerspectiveCamera(24, w / h, 0.1, 60); cam.position.set(0, 1.25, 8.6); cam.lookAt(0, 1.05, 0);
      const ladoNosso = m.casa ? -1 : 1;                                 // a casa fica do lado esquerdo da tela
      const vc = m.voce || voceDe(m.cfg), jN = vc.aparencia ? Object.assign({ pos: m.cfg.pos }, vc.aparencia) : estrela(m.a, m.S), jA = estrela(m.b, m.S);
      const mN = boneco(m.a, jN, vc.aparencia ? vc.numero : 10, m.uni ? m.uni.a : null), mA = boneco(m.b, jA, 10, m.uni ? m.uni.b : null);
      const tN = tecnicoDe(m.a), tA = tecnicoDe(m.b);
      for (const x of [mN, mA, tN, tA]) { feitos.push(x); cena.add(x.raiz); if (x.sombra) x.sombra.visible = false; }
      const pN = Math.floor(Math.random() * POSES_ENC.length); let pA = Math.floor(Math.random() * POSES_ENC.length); if (pA === pN) pA = (pA + 3) % POSES_ENC.length;
      POSES_ENC[pN](mN); POSES_ENC[pA](mA); TEC_POSE[Math.floor(Math.random() * 3)](tN); TEC_POSE[Math.floor(Math.random() * 3)](tA);
      mN.raiz.position.set(ladoNosso * 0.74, 0, 0); mA.raiz.position.set(-ladoNosso * 0.74, 0, 0);
      mN.raiz.rotation.y = ladoNosso < 0 ? -0.55 : Math.PI + 0.55; mA.raiz.rotation.y = ladoNosso < 0 ? Math.PI + 0.55 : -0.55;
      tN.raiz.position.set(ladoNosso * 2.15, 0, -1.7); tA.raiz.position.set(-ladoNosso * 2.15, 0, -1.7);
      tN.raiz.rotation.y = -Math.PI / 2 + ladoNosso * -0.45; tA.raiz.rotation.y = -Math.PI / 2 + ladoNosso * 0.45;   // os técnicos de frente para a câmera, um pouco virados para o meio
      const t0 = performance.now(), y0N = mN.corpo.position.y, y0A = mA.corpo.position.y;
      let wA = w, hA = h;
      const quadro = () => {
        if (!vivo) return;
        const cw = canvas.clientWidth, ch = canvas.clientHeight;      // (7.4.13) a tela mudou de tamanho (girou, redimensionou): acompanha
        if (cw > 50 && ch > 50 && (Math.abs(cw - wA) > 2 || Math.abs(ch - hA) > 2)) { wA = cw; hA = ch; R.setSize(cw, ch, false); cam.aspect = cw / ch; cam.updateProjectionMatrix(); }
        const t = (performance.now() - t0) / 1000;
        mN.corpo.position.y = y0N + Math.max(0, Math.sin(t * 2.1)) * 0.012; mA.corpo.position.y = y0A + Math.max(0, Math.sin(t * 2.1 + 1.3)) * 0.012;
        R.render(cena, cam); raf = requestAnimationFrame(quadro);
      };
      quadro();
    } catch (e) { console.warn('[Livre] encarada:', e); }
    return { parar };
  }
  const SETORES = [['gk', 'Goleiro'], ['def', 'Defesa'], ['mid', 'Meio'], ['fwd', 'Ataque']];
  function cardTime(k, S) {
    const t = TD(k) || TV(k), f = forcaT(k), tm = TD(k) ? SBD.timeMotor(TD(k)) : VZD.timeMotor(TV(k)), V = typeof visualTecnico === 'function' ? visualTecnico(tm.tecnico, tm) : null;
    const barras = SETORES.map(([s, n]) => { const v = f[s], cls = v - f.media >= 0.5 ? 'alto' : f.media - v >= 0.5 ? 'baixo' : ''; return '<div class="lvBarra"><span>' + escH(T(n)) + '</span><i><b class="' + cls + '" style="width:' + Math.round(clampN(v, 0, 10) * 10) + '%"></b></i><span>' + Math.round(v * 10) + '</span></div>'; }).join('');
    const TRAJE = { terno: 'de terno', agasalho: 'de agasalho do clube', polo: 'de polo do clube', social: 'de camisa social', jaqueta: 'de jaqueta' };
    const tat = typeof TATICAS !== 'undefined' && TATICAS[t.tatica] ? T(TATICAS[t.tatica].nome) : '';
    return '<div class="lvCard"><h3><img src="' + urlT(k) + '" alt="">' + escH(t.nome) + '</h3>' +
      '<p><span class="est">' + '★★★★★☆☆☆☆☆'.slice(5 - estrelasT(k), 10 - estrelasT(k)) + '</span> · ' + escH(Tf('média {0}', Math.round(f.media * 10))) + (TD(k) ? ' · ' + escH(T(nomeDiv(divT(k)))) : '') + '</p>' +
      '<p>' + escH(Tf('Técnico: {0}', t.tecnico)) + (V ? ' (' + escH(T(TRAJE[V.traje.tipo])) + (V.traje.oculos ? ', ' + escH(T(V.traje.oculos === 'escuro' ? 'óculos escuros' : 'de óculos')) : '') + (V.traje.bone ? ', ' + escH(T('de boné')) : '') + ')' : '') + '</p>' +
      '<p>' + escH(Tf('Esquema: {0}', t.formacao)) + (tat ? ' · ' + escH(tat) : '') + '</p>' + barras + (t.estilo || t.nota ? '<p style="opacity:.85">' + escH(T(t.estilo || t.nota)) + '</p>' : '') + '</div>';
  }
  const LINHAS_F = (f) => String(f || '4-4-2').split('-').map(Number).filter((x) => x > 0);
  function campoTime(k, S, espelho, voceK, pos) {
    const t = TD(k) || TV(k), E = elencoT(k), fora = new Set(foraDe(S, k).map((x) => x.n)), cor = t.uni[0];
    const T11 = titularesDe(S, k); let iu = -1;
    if (voceK) { iu = T11.findIndex((j) => j.pos === pos); }
    const L = LINHAS_F(t.formacao), linhas = [[0]]; let n = 1; for (const q of L) { const l = []; for (let i = 0; i < q && n < T11.length; i++) l.push(n++); linhas.push(l); }
    const out = [];
    linhas.forEach((l, li) => l.forEach((idx, i) => {
      const j = T11[idx]; if (!j) return;
      const fx = 7 + li * (86 / Math.max(1, linhas.length - 1)), fy = l.length === 1 ? 50 : 14 + i * (72 / (l.length - 1)), voce = idx === iu;
      out.push('<div class="lvJ' + (voce ? ' voce' : '') + '" style="left:' + (espelho ? 100 - fx : fx) + '%;top:' + fy + '%;--c:' + cor + '"><em>' + Math.round((j.media || 6) * 10) + '</em><i></i><span>' + escH(voce ? T('Você') : j.nome) + '</span></div>');
    }));
    const foraTxt = [...fora].filter((n2) => E.some((j) => j.nome === n2)).length;
    return '<div class="lvCard"><h3><img src="' + urlT(k) + '" alt="">' + escH(t.nome) + ' · ' + escH(t.formacao) + '</h3><div class="lvCampo">' + out.join('') + '</div>' + (foraTxt ? '<p style="opacity:.8">' + escH(Tf('{0} desfalque(s): o reserva da posição entra.', foraTxt)) + '</p>' : '') + '</div>';
  }
  function cardDesfalques(k, S) {
    const L = foraDe(S, k), F = (S && S.fichas && S.fichas[k]) || {};
    const pend = Object.entries(F).filter(([, f]) => f.am === 2 && !f.su).map(([n]) => n);
    return '<div class="lvCard"><h3><img src="' + urlT(k) + '" alt="">' + escH(nomeT(k)) + '</h3>' + (L.length ? '<ul class="lvLista">' + L.map((x) => '<li' + (x.n === VOCE ? ' class="nos"' : '') + '><span>' + escH(nomeJog(S, x.n)) + '</span><span>' + escH(motivoTxt(x)) + '</span></li>').join('') + '</ul>' : '<p>' + escH(T('Nenhum desfalque.')) + '</p>') +
      (pend.length ? '<p style="opacity:.8">' + escH(Tf('Pendurados (2 amarelos): {0}', pend.map((n) => nomeJog(S, n)).join(', '))) + '</p>' : '') + '</div>';
  }
  // (7.4.10) OS UNIFORMES NO CONFRONTO: dois quadradinhos para cada time (a camisa 1 e a 2 desenhadas nas cores delas); o
  //   marcado é o que entra em campo. Começa com o que o jogo escolheria sozinho (o visitante troca se as camisas forem parecidas).
  const tmDe = (k) => (TD(k) ? SBD.timeMotor(TD(k)) : VZD.timeMotor(TV(k)));
  const unisDe = (k) => { const tm = tmDe(k); return [tm.uniforme, tm.uniforme2 || tm.uniforme]; };
  function kitsAuto(a, b, casa) {
    try {
      const tA = tmDe(a), tB = tmDe(b), P = resolverPartida({ times: [tA, tB], mandante: casa ? 0 : 1 });
      return { [a]: P.uniformes[0] === tA.uniforme2 && tA.uniforme2 !== tA.uniforme ? 1 : 0, [b]: P.uniformes[1] === tB.uniforme2 && tB.uniforme2 !== tB.uniforme ? 1 : 0 };
    } catch (e) { return { [a]: 0, [b]: 0 }; }
  }
  function svgCamisa(U) {
    const c = U.camisa || '#888', l = U.listra && U.listra !== U.camisa ? U.listra : null, g = U.gola || c, k = U.calcao || '#222';
    return '<svg viewBox="0 0 28 30" width="28" height="30" aria-hidden="true"><path d="M8 2 L2 7 L5 12 L8 10 L8 22 L20 22 L20 10 L23 12 L26 7 L20 2 Q14 6 8 2 Z" fill="' + c + '" stroke="#0b0b0b" stroke-width="1.2"/>' +
      (l ? '<rect x="12" y="4" width="4" height="18" fill="' + l + '"/>' : '') + '<path d="M10.5 2.6 Q14 5.4 17.5 2.6" stroke="' + g + '" stroke-width="1.8" fill="none"/>' +
      '<rect x="8.5" y="23" width="11" height="6" fill="' + k + '" stroke="#0b0b0b" stroke-width="1"/></svg>';
  }
  const htmlKits = (k, kits) => '<div class="lvKits">' + unisDe(k).map((U, i) => '<button type="button" class="lvKit' + (kits[k] === i ? ' on' : '') + '" data-a="kit:' + escH(k) + ':' + i + '" title="' + escH(Tf('Uniforme {0}', i + 1)) + '">' + svgCamisa(U) + '<small>' + (i + 1) + '</small></button>').join('') + '</div>';
  async function confronto(m) {
    let cfg = Object.assign({}, m.cfg);
    const cenas = m.cenas || sortearAbertura();                         // (7.5.4) o jeito de cada cena da abertura já sai daqui
    { const tm = temaDe(m); if (tm && typeof tm.preparar === 'function') try { tm.preparar(); } catch (e) { /* toca ao vivo */ } }   // (7.5.4) a música da copa gravada antes
    const kits = m.kits || kitsAuto(m.a, m.b, m.casa);
    for (;;) {
      const a = m.a, b = m.b, kc = m.casa ? a : b, kf = m.casa ? b : a, ta = TD(kc) || TV(kc), tb = TD(kf) || TV(kf);
      const ABAS = [T('Confronto'), T('Os times'), T('Escalações'), T('Desfalques')];
      const tem = m.liberta && LB() ? 'liberta' : m.champ && CP() ? 'champ' : m.mundial && window.CopaMundo ? 'mundial' : temaMC(m), ch = !!tem, TMx = temaMC(m) ? TEMAS[tem]() : tem === 'liberta' ? LB() : tem === 'mundial' ? window.CopaMundo : CP();   // (8.0.39) e a Copa do Mundo   // o tema da copa (a Copa dos Campeões ou a Libertadores)
      const el = tela('<div class="lvCaixa' + (ch ? ' ' + tem : '') + '">' + (tem === 'liberta' ? topoLib : tem === 'mundial' ? topoMundial : temaMC(m) ? topoMC(tem) : ch ? topoChamp : topo)(m.comp) + '<p class="lvSub">' + escH([m.info, m.estadio].filter(Boolean).join(' · ')) + (m.volta && m.volta.placarIda ? '<br><b class="lvIda">' + escH(textoDaIda(m.volta, siglaT(a), siglaT(b), m.casa)) + '</b>' : '') + '</p>' +
        '<div class="lvAbas">' + ABAS.map((x, i) => '<button type="button" class="pxBtn' + (i ? '' : ' on') + '" data-a="aba' + i + '">' + escH(x) + '</button>').join('') + '</div>' +
        '<div data-pag="0"><div class="lvPalco' + (ch ? ' ' + tem : '') + '" style="--c1:' + ta.uni[0] + ';--c2:' + tb.uni[0] + '">' + (ch ? '<img class="cpMarca" src="' + TMx.logoURL(128) + '" alt=""><i class="cpChao"></i>' + (tem === 'liberta' ? '<i class="lbPicado"></i><i class="lbPicado b"></i>' : '') : '') + '<canvas></canvas>' +
        '<div class="lado a"><img src="' + urlT(kc) + '" alt=""><b>' + escH(ta.nome) + '</b><span class="est">' + '★★★★★☆☆☆☆☆'.slice(5 - estrelasT(kc), 10 - estrelasT(kc)) + '</span><small class="lvMed">' + escH(Tf('média {0}', Math.round(forcaT(kc).media * 10))) + '</small><span class="lvTag' + (m.neutro ? ' neutro' : '') + '">' + escH(T(m.neutro ? 'NEUTRO' : 'CASA')) + '</span>' + htmlKits(kc, kits) + '</div>' +
        '<div class="lado b"><img src="' + urlT(kf) + '" alt=""><b>' + escH(tb.nome) + '</b><span class="est">' + '★★★★★☆☆☆☆☆'.slice(5 - estrelasT(kf), 10 - estrelasT(kf)) + '</span><small class="lvMed">' + escH(Tf('média {0}', Math.round(forcaT(kf).media * 10))) + '</small><span class="lvTag fora' + (m.neutro ? ' neutro' : '') + '">' + escH(T(m.neutro ? 'NEUTRO' : 'FORA')) + '</span>' + htmlKits(kf, kits) + '</div>' +
        '<div class="xx">' + escH(ta.sigla + '  ×  ' + tb.sigla) + '</div></div></div>' +
        '<div data-pag="1" hidden><div class="lvOpc">' + cardTime(kc, m.S) + cardTime(kf, m.S) + '</div></div>' +
        '<div data-pag="2" hidden><div class="lvOpc">' + campoTime(kc, m.S, false, kc === a, cfg.pos) + campoTime(kf, m.S, true, kf === a, cfg.pos) + '</div></div>' +
        '<div data-pag="3" hidden><div class="lvOpc">' + cardDesfalques(kc, m.S) + cardDesfalques(kf, m.S) + '</div></div>' +
        '<div class="lvBtns"><button type="button" class="pxBtn" data-a="cfg">' + escH(T('Configurações')) + '</button>' + (m.tabela ? '<button type="button" class="pxBtn" data-a="tab">' + escH(T(m.tabelaNome || 'Classificação')) + '</button>' : '') +
        '<button type="button" class="pxBtn pxPrim" data-a="jogar">' + escH(T('JOGAR')) + ' ▶</button></div></div>');
      const uniDe = () => ({ a: unisDe(m.a)[kits[m.a]], b: unisDe(m.b)[kits[m.b]] });
      let palco = encarada(el.querySelector('.lvPalco canvas'), Object.assign({}, m, { cfg, uni: uniDe() }));
      let r;
      for (;;) {
        r = await escolha(el);
        if (r.a.startsWith('aba')) { const i = r.a.slice(3); for (const p of el.querySelectorAll('[data-pag]')) p.hidden = p.dataset.pag !== i; for (const x of el.querySelectorAll('.lvAbas .pxBtn')) x.classList.toggle('on', x.dataset.a === r.a); continue; }
        if (r.a.startsWith('kit:')) {                                    // trocou o uniforme: o quadradinho marcado e os bonecos do palco
          const [, k, n] = r.a.split(':'); kits[k] = Number(n);
          for (const x of el.querySelectorAll('.lvKit')) { const [, k2, n2] = x.dataset.a.split(':'); x.classList.toggle('on', kits[k2] === Number(n2)); }
          palco.parar(); const cv = el.querySelector('.lvPalco canvas'), novo = cv.cloneNode(); cv.replaceWith(novo);
          palco = encarada(novo, Object.assign({}, m, { cfg, uni: uniDe() }));
          continue;
        }
        break;
      }
      palco.parar();
      m.kits = kits;
      if (r.a === 'voltar') return null;
      if (r.a === 'jogar') return { cfg, kits: [kits[m.a], kits[m.b]], cenas };
      if (r.a === 'cfg') { const c = await telaConfig({ cfg, estadio: m.podeEstadio }); if (c) cfg = c; continue; }
      if (r.a === 'tab') { await m.tabela(); continue; }
    }
  }

  // ============================================================================================ A PARTIDA
  //   J = { a, b (o seu time e o adversário), casa, campo ('serieA' | 'society' | 'futsal' | 'varzea'), modelo, comp: { tipo, nome, rodada, fase, mataMata },
  //         S (campeonato/copa ou null), cfg (as configurações), fogos, rodada }
  const horarioDe = (cfg, r) => (cfg.horario === 'auto' ? HORAS[(r | 0) % HORAS.length] : cfg.horario);
  const climaDe = (cfg) => (cfg.clima === 'sorteio' ? (Math.random() < 0.2 ? 'chuva' : 'seco') : cfg.clima || 'seco');
  function montarCfg(J) {
    const c = J.cfg, vc = voceDe(c);
    const tA = motor(J.a, J.S, c.pos), tB = motor(J.b, J.S);
    const campo = J.campo && J.campo !== 'serieA' ? campoDoMapa(J.campo)   // (9.6.0) o mapa escolhido na foto
      : (typeof CAMPOS !== 'undefined' && CAMPOS.serieA && EA() ? Object.assign({}, CAMPOS.serieA, { modelo: J.modelo || modeloCasa(J.casa ? J.a : J.b) }, J.telao ? { telao: J.telao } : null) : 'oficial');
    const usuario = Object.assign({ posicao: c.pos || 'FWD' }, vc.aparencia ? { nome: vc.nome, numero: vc.numero, aparencia: vc.aparencia } : {});
    return { neutro: !!J.neutro, campo, arredor: J.arredor || null, times: [tA, tB], mandante: J.casa ? 0 : 1, fogos: !!J.fogos && typeof campo === 'object',
      competicao: Object.assign({ tipo: 'amistoso', nome: T('Amistoso'), rodada: 0, fase: '', mataMata: false, jogo: 'unico', placarIda: null }, J.comp || {}),
      dificuldade: c.dif || 'normal', clima: climaDe(c), gramado: c.gramado || 'auto', gramaSem: Math.floor((J.rodada | 0) / 5) /* (9.6.2) */, horario: horarioDe(c, J.rodada), duracao: Number(c.dur) || 300, genero: FG() ? 'F' : 'M', usuario, taticas: [null, null], formacoes: [null, null],
      comemoracoes: [c.celeb1 || 'aviao', c.celeb2 || 'joelhada'], bola: c.bola || '', kits: J.kits || null, regras: /^(society|futsalEscola)$/.test(J.campo || '') ? { tempos: 1 } : undefined,   // o sintético é um tempo só
      controleTime: c.controle === 'time',
      estTorneio: J.S && J.S.est ? { est: J.S.est, k: [J.a, J.b], copa: !!(J.comp && (J.comp.mataMata || /copa|champ|liberta/i.test(J.comp.tipo || ''))) } : null };   // (7.6.6) gols/assistências do campeonato na cena depois do gol   // (7.4.13) controlar o time inteiro (só aqui; o modo história nunca manda)   // (7.4.10) as comemorações, a bola e os uniformes escolhidos
  }
  // (7.4.10) retomar = { estado, clima, horario }: a partida salva no intervalo (começa no 2º tempo, sem a abertura). A partida
  //   pode ser salva no intervalo ("Salvar e sair"): aí volta { salvo: estado } e quem chamou guarda (guardarPausa).
  // ---------------------------------------------------------------------------------------- (7.6.0) OS ANÚNCIOS DA PARTIDA LIVRE
  //   Antes do primeiro jogo, o Herick (o dono do cinema da cidadezinha, que fez o jogo) explica e dá duas opções, uma vez por
  //   sessão (sessionStorage: some quando o jogo é recarregado pelo jogador; o recarregar automático ao sair da partida livre guarda,
  //   ver jogo.js): 'fim' = um anúncio de 15 s (era 5 s até a 7.6.4) ao final de cada partida · 'unico' = um anúncio de 1 min agora e nenhum outro.
  const AN_CHAVE = 'futebolJs.anuncioLivre', AN_FIM_S = 15, AN_UNICO_S = 60;
  const anLer = () => { try { return sessionStorage.getItem(AN_CHAVE); } catch (e) { return anMem; } };
  let anMem = null;
  function anGravar(v) { anMem = v; try { sessionStorage.setItem(AN_CHAVE, v); } catch (e) { /* sem sessionStorage: fica na memória */ } }
  function retratoHerick() {                                           // o Herick em pixel art (24 x 24): cabelo cacheado, barba, colete vermelho
    const N = 24, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
    const r = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); };
    const PELE = '#E8B994', PELE_S = '#C9946E', CAB = '#1A120D', BARBA = '#20160F', COLETE = '#C8352B', COLETE_E = '#8E1F1A', CAMISA = '#17171A', OLHO = '#1a1a1a';
    r('#f2c230', 0, 0, N, N); r('#f7d55a', 0, 0, N, 3);                // o fundo
    r(CAMISA, 3, 18, 18, 6); r(COLETE, 4, 18, 6, 6); r(COLETE, 14, 18, 6, 6); r(COLETE_E, 9, 18, 1, 6); r(COLETE_E, 14, 18, 1, 6); r('#fff0c8', 5, 20, 2, 1);   // o colete
    r(PELE, 10, 16, 4, 3);                                               // o pescoço
    r(PELE, 6, 5, 12, 12); r(PELE_S, 6, 15, 12, 2);                      // o rosto
    for (const [x, y] of [[5, 2], [7, 1], [9, 1], [11, 0], [13, 1], [15, 1], [17, 2], [6, 3], [10, 2], [14, 2], [18, 4], [5, 5]]) r(CAB, x, y, 3, 3);   // os cachos
    r(CAB, 5, 4, 14, 3); r(CAB, 5, 6, 2, 5); r(CAB, 17, 6, 2, 5);
    r(BARBA, 6, 13, 12, 4); r(BARBA, 6, 11, 2, 3); r(BARBA, 16, 11, 2, 3); r(PELE, 10, 13, 4, 1); r('#7a3a2a', 10, 14, 4, 1);   // a barba e a boca
    r(OLHO, 8, 9, 2, 2); r(OLHO, 14, 9, 2, 2); r('#fff', 8, 9); r('#fff', 14, 9); r(CAB, 8, 7, 3, 1); r(CAB, 13, 7, 3, 1); r(PELE_S, 11, 10, 2, 2);   // olhos, sobrancelhas e nariz
    cv.style.cssText = 'width:96px;height:96px;image-rendering:pixelated;display:block;margin:0 auto 6px;border:3px solid #2a1206;';
    return cv;
  }
  // (7.6.5) o Herick em 3D (o mesmo modelo do cinema, cinema.js), de frente e acenando. Sem WebGL ou sem o cinema.js: o retrato em pixel art.
  async function herickAcenando(lugar) {
    let C = null; try { C = await Fases.carregar('cinema'); } catch (e) { C = null; }
    if (!C || typeof C.modeloHerick !== 'function' || !lugar.isConnected) throw new Error('sem o modelo do Herick');
    const canvas = document.createElement('canvas'); canvas.className = 'lvAnCv'; lugar.appendChild(canvas);
    let R = null, raf = 0, vivo = true, m = null;
    const parar = () => { vivo = false; cancelAnimationFrame(raf); try { if (m) m.descartar(); } catch (e) { /* nada */ } try { if (R) { R.dispose(); R.forceContextLoss(); } } catch (e) { /* nada */ } };
    try {
      const w = Math.max(120, canvas.clientWidth || 170), h = Math.max(120, canvas.clientHeight || 170);
      R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false }); R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.setSize(w, h, false);
      const cena = new THREE.Scene(); cena.add(new THREE.HemisphereLight(0xfff4e0, 0x3a2c1e, 0.62)); const sol = new THREE.DirectionalLight(0xffffff, 0.5); sol.position.set(1.2, 3, 5); cena.add(sol);
      const cam = new THREE.PerspectiveCamera(26, w / h, 0.1, 40); cam.position.set(0, 1.5, 4.5); cam.lookAt(0, 1.22, 0);
      m = C.modeloHerick(); m.raiz.rotation.y = -Math.PI / 2; cena.add(m.raiz);     // o modelo olha para +x; virado, olha para a câmera
      const t0 = performance.now();
      const quadro = () => {
        if (!vivo) return;
        if (!canvas.isConnected) { parar(); return; }
        const t = (performance.now() - t0) / 1000;
        m.corpo.position.y = Math.sin(t * 2.2) * 0.012;
        m.bracoD.rotation.set(0, 0, 2.55 + Math.sin(t * 7.5) * 0.38);     // o braço direito lá em cima, balançando: tchau!
        m.bracoE.rotation.set(Math.sin(t * 1.3) * 0.03, 0, -0.06);
        m.cabeca.rotation.set(0, 0, Math.sin(t * 2.6) * 0.07);
        m.corpo.rotation.z = Math.sin(t * 7.5) * 0.02;
        R.render(cena, cam); raf = requestAnimationFrame(quadro);
      };
      quadro();
    } catch (e) { parar(); canvas.remove(); throw e; }
    return { parar };
  }
  async function telaAnuncioHerick() {
    if (anLer()) return;
    const el = tela('<div class="lvCaixa lvAnuncio">' + '<div class="lvTit">' + escH(T('Herick')) + '</div><div class="lvAnHerick"></div>' +
      '<p class="lvMsg">' + escH(T('Esse jogo é totalmente grátis! Mas eu preciso de formas de ganhar dinheiro com ele... Para não ser chato e ter anúncio toda hora, quero te dar uma opção:')) + '</p><div class="lvAnBtns">' +
      '<button type="button" class="pxBtn lvTipo" data-a="fim"><b>' + escH(Tf('Ver um anúncio de {0} s ao final de cada partida', AN_FIM_S)) + '</b></button>' +
      '<button type="button" class="pxBtn lvTipo" data-a="unico"><b>' + escH(T('Ver um anúncio de 1 min uma única vez enquanto o jogo estiver aberto')) + '</b></button></div></div>');
    const lugar = el.querySelector('.lvAnHerick');
    let anim = null;
    if (lugar) herickAcenando(lugar).then((x) => { anim = x; }, (e) => { console.info('[Livre] Herick 3D:', e && e.message); if (lugar.isConnected && !lugar.firstChild) lugar.appendChild(retratoHerick()); });
    const a = (await escolha(el)).a === 'unico' ? 'unico' : 'fim';
    if (anim) anim.parar();
    anGravar(a);
    if (a === 'unico') {
      let ok = false;
      try { ok = await Anuncios.filme(AN_UNICO_S, { nome: 'livre-unico', tit: T('Anúncio'), txt: T('Obrigado por apoiar o jogo! Depois deste, nenhum outro anúncio até você fechar o jogo.'), fim: T('Valeu! Bom jogo!') }); } catch (e) { console.warn('[Livre] anúncio:', e); }
      if (!ok) console.info('[Livre] anúncio de 1 min indisponível');      // sem anúncio disponível: segue sem cobrar de novo
    }
  }
  async function anuncioFimPartida(r) {
    if (anLer() !== 'fim' || !r || r.salvo) return;                      // só no fim de uma partida jogada até o apito final
    try { await Anuncios.filme(AN_FIM_S, { nome: 'livre-fim', tit: T('Anúncio'), txt: T('Obrigado por apoiar o jogo!'), fim: T('Valeu! Bom jogo!') }); } catch (e) { console.warn('[Livre] anúncio:', e); }
  }
  async function jogar(J, retomar) {
    try { await telaAnuncioHerick(); } catch (e) { console.warn('[Livre] tela do Herick:', e); }
    if (J.arredor === 'vila') try { await Fases.carregar('ilhaBase'); await Fases.carregar('ilhaVila'); } catch (e) { console.warn('[Livre] a planta da cidadezinha:', e); }   // (9.6.0) o entorno de verdade usa a planta do mapa
    const cfgE = montarCfg(J);
    if (retomar) { if (retomar.clima) cfgE.clima = retomar.clima; if (retomar.horario) cfgE.horario = retomar.horario; }
    jogouNaSessao = true;
    await preto(true, 350); esconder();
    let r = null;
    const bola = (on) => { try { if (window.FutebolCosmeticos && FutebolCosmeticos.usarBola) FutebolCosmeticos.usarBola(on && cfgE.bola ? cfgE.bola : null); } catch (e) { /* bola padrão */ } };   // (7.4.10)
    try {
      r = await Historia.partida({ sorteio: 'abertura', cfg: cfgE, espectros: false,   /* (8.16.0) a partida livre não é da história */ aviso: '', podeSalvar: !retomar, retomar: retomar ? retomar.estado : null,
        aoPronto: () => { bola(true); if (retomar) return preto(false, 450); return abertura(J, cfgE).catch((e) => { console.error('[Livre] abertura:', e); return preto(false, 400); }); } });
      if (r && r.salvo) r.salvo = { estado: r.salvo, clima: cfgE.clima, horario: cfgE.horario };
    } catch (e) { console.error('[Livre] partida:', e); try { Historia.abortar(); } catch (e2) { /* nada */ } }
    bola(false);
    try { Historia.descartarResultado(); } catch (e) { /* nada */ }   // as fichas e o histórico daqui são do campeonato (não mexem nas outras partidas)
    await anuncioFimPartida(r);                                         // (7.6.0) quem escolheu o anúncio de 15 s ao final de cada partida
    await preto(true, 500);
    return r;
  }

  // ---------------------------------------------------------------------------------------- A ABERTURA (a cena antes do apito)
  //   completa: o estádio por fora (com fogos nos jogos grandes) → o ônibus chegando → o vestiário → a torcida → os times entrando em
  //   campo → o hino (perfilados) → um extra. curta: o estádio, a entrada e o hino. Campo sem estádio do Brasileirão A (society,
  //   futsal, várzea): o vestiário, a entrada, o hino e o extra. O botão PULAR corta tudo. (7.5.4) Cada cena tem 4 jeitos (ver
  //   VARIACOES, logo abaixo), sorteados na tela do confronto.
  let legEl = null, pularEl = null;
  function legenda(t) { if (!legEl) { legEl = document.createElement('div'); legEl.id = 'lvLegenda'; (document.getElementById('raizJogo') || document.body).appendChild(legEl); } legEl.textContent = t || ''; legEl.hidden = !t; }
  const caixaM = (w, h, d, cor, x, y, z, basic) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), basic ? new THREE.MeshBasicMaterial({ color: cor }) : new THREE.MeshLambertMaterial({ color: cor })); m.position.set(x, y, z); return m; };
  function texTexto(txt, w, h, fundo, cor, fonte) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle';
    // (7.4.19) nome grande: a fonte diminui até caber (antes o texto era espremido na largura e ficava "bugado")
    if (fonte || typeof textoQueCabe !== 'function') { g.font = fonte || ('bold ' + Math.round(h * 0.62) + 'px Arial'); g.fillText(String(txt).toUpperCase(), w / 2, h / 2 + 1, w - 8); }
    else textoQueCabe(g, String(txt).toUpperCase(), w / 2, h / 2 + 1, w - 8, Math.round(h * 0.62));
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; return t;
  }
  function texImg(url) { const t = new THREE.TextureLoader().load(url); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; return t; }
  const plano = (w, h, tex, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry || 0; return m; };
  function descartar(g) { if (!g) return; g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { const L = Array.isArray(o.material) ? o.material : [o.material]; for (const M of L) { if (M.map) M.map.dispose(); M.dispose(); } } }); if (g.parent) g.parent.remove(g); }
  // as cores do ônibus e das bandeiras de cada clube (o ônibus, a rua e a garagem são do chegada.js, 8.4.0)
  const lumH = (c) => { const k = new THREE.Color(c); return k.r * 0.3 + k.g * 0.59 + k.b * 0.11; };
  function coresOnibus(t) {
    let c1 = t.uni[0], c2 = t.uni[1] || '#f2f2ee';
    if (lumH(c1) < 0.13 && lumH(c2) > 0.13) [c1, c2] = [c2, c1];               // ônibus preto vira um caixote: a cor viva na lataria
    if (Math.abs(lumH(c1) - lumH(c2)) < 0.12) c2 = lumH(c1) > 0.5 ? '#1b1d22' : '#f2f2ee';
    return [c1, c2];
  }
  // os jogadores chegando: o agasalho de viagem do clube, o fone de ouvido e a mochila
  function viajante(k, j, i) {
    const tm = TD(k) ? SBD.timeMotor(TD(k)) : VZD.timeMotor(TV(k)), t = TD(k) || TV(k), [k1, k2] = coresOnibus(t);
    const escuro = '#' + new THREE.Color(k1).multiplyScalar(0.45).getHexString();
    const m = makeAthlete({ camisa: k1, listra: k2, gola: k2, numero: '', calcao: escuro, meia: escuro, calca: escuro, meiao: 2, manga: 1, sola: '#f2f2ee',
      pele: j.pele || '#946042', cabelo: j.cabelo || '#1C140F', estilo: j.estilo || 0, barba: j.barba, rosto: j.rosto, labio: j.labio, corBarba: j.corBarba,
      traje: { tipo: 'agasalho' }, emblema: tm.emblema, nome: ' ', fundoNome: 'rgba(0,0,0,0)' });
    try { vestirTecnico(m, { traje: { fone: ['#1b1d22', '#f2f2ee', '#c81e1e', '#2a72d6', '#f0c419'][i % 5], mochila: i % 3 === 1 ? null : (i % 2 ? '#1b1d22' : k2) } }); } catch (e) { /* sem acessórios */ }
    if (m.etiqueta) m.etiqueta.visible = false;
    ATLETAS.delete(m);
    return m;
  }
  // um torcedor (camisa do time, sem número) e um fotógrafo (roupa escura e a câmera)
  const PELES = ['#f1c9a5', '#e0ac7e', '#bf8159', '#946042', '#6b4127', '#4a2c1b'], CABELOS = ['#1c140f', '#3a2a1c', '#6b4a2b', '#b08a4a', '#d6d6d2'];
  function figurante(k, n, foto) {
    const tm = TD(k) ? SBD.timeMotor(TD(k)) : VZD.timeMotor(TV(k)), U = tm.uniforme, r = (x) => ((Math.sin(n * 12.9898 + x * 78.233) * 43758.5453) % 1 + 1) % 1;
    const m = makeAthlete(foto ? { camisa: '#2b2f36', listra: '#2b2f36', gola: '#2b2f36', numero: '', calcao: '#23262d', meia: '#23262d', calca: '#23262d', meiao: 2, manga: 1, sola: '#1d1f24',
      pele: PELES[Math.floor(r(1) * 6)], cabelo: CABELOS[Math.floor(r(2) * 5)], estilo: Math.floor(r(3) * 12), nome: ' ', fundoNome: 'rgba(0,0,0,0)' }
      : { camisa: U.camisa, listra: U.listra, gola: U.gola, numero: '', calcao: r(4) < 0.5 ? '#2f3a4f' : '#23262d', meia: '#2f3a4f', calca: r(4) < 0.5 ? '#2f3a4f' : '#23262d', meiao: 2, manga: r(5) < 0.7 ? 0 : 1, sola: '#f2f2ee',
      pele: PELES[Math.floor(r(1) * 6)], cabelo: CABELOS[Math.floor(r(2) * 5)], estilo: Math.floor(r(3) * 20), barba: r(6) < 0.3 ? 1 : 0, emblema: tm.emblema, nome: ' ', fundoNome: 'rgba(0,0,0,0)' });
    if (foto) { const cam = caixaM(0.26, 0.2, 0.18, 0x111214, 0.36, 1.62, 0); cam.add(caixaM(0.16, 0.12, 0.12, 0x1b1d22, 0.18, 0, 0)); m.troncoInteiro.add(cam); }
    if (m.etiqueta) m.etiqueta.visible = false;
    ATLETAS.delete(m);
    return m;
  }
  // a pose andando (pernas e braços balançando) e a sentada
  // (7.4.2) os passos de um jogador do jogo (a malha dele) andando na cena: o syncMeshes não anima com o jogo parado (deslizavam)
  function passos(p, fase) {
    const m = p.mesh; if (!m || !m.pernaE) return;
    const b = Math.sin(fase) * 0.55;
    m.pernaE.rotation.z = b; m.pernaD.rotation.z = -b; m.bracoE.rotation.z = -b * 0.75; m.bracoD.rotation.z = b * 0.75;
    m.raiz.position.y = Math.abs(Math.sin(fase)) * 0.035;
  }
  // a pose do hino: de pé e parado (zera o passo), respirando; peito (mão no peito) ou costas (mãos juntas atrás)
  function hino(p, i, t, juiz) {
    const m = p.mesh; if (!m || !m.pernaE) return;
    m.raiz.position.y = 0; m.raiz.rotation.x = m.raiz.rotation.z = 0; m.corpo.rotation.set(0, 0, 0);
    m.pernaE.rotation.set(0, 0, 0); m.pernaD.rotation.set(0, 0, 0);
    try { usarJoelhos(m, 0, 0); } catch (e) { /* sem joelho */ }
    const r = Math.sin(t * 2.1 + i * 1.3);
    m.corpo.position.y = 0.006 + r * 0.006;
    if (juiz) {
      m.bracoE.rotation.set(0.1, 0, 0.04); m.bracoD.rotation.set(-0.1, 0, 0.04);
      try { usarCotovelos(m, 0, 0); } catch (e) { /* nada */ }
    } else if (i % 3 === 1) {                                           // a mão direita no peito
      m.bracoE.rotation.set(0.1, 0, 0.05); try { usarCotovelo(m.bracoE, 0, 0); } catch (e) { /* nada */ }
      m.bracoD.rotation.set(0, 0, 0); try { maoNoTronco(m, 'peito'); } catch (e) { /* nada */ }   // (8.2.0) a palma no coração, sem o antebraço entrar no peito (jogo.js: POSE_TRONCO)
    } else {                                                            // as mãos juntas nas costas
      m.bracoE.rotation.set(0, 0, 0); m.bracoD.rotation.set(0, 0, 0); try { maoNoTronco(m, 'costas', true); maoNoTronco(m, 'costas', false); } catch (e) { /* nada */ }   // (8.2.0) atrás do corpo, sem entrar nas costas
    }
    try { usarCabeca(m, 0.02 + r * 0.01); } catch (e) { /* nada */ }
  }
  function andar(m, fase, v) { const b = Math.sin(fase) * 0.5 * Math.min(1, v / 1.4); m.pernaE.rotation.z = b; m.pernaD.rotation.z = -b; m.bracoE.rotation.z = -b * 0.7; m.bracoD.rotation.z = b * 0.7; m.bracoE.rotation.x = 0.12; m.bracoD.rotation.x = -0.12; m.corpo.position.y = Math.abs(Math.sin(fase)) * 0.04; }
  const virar = (m, dx, dz) => { m.raiz.rotation.y = -Math.atan2(dz, dx); };
  function camOlha(px, py, pz, tx, ty, tz) { camera.position.set(px, py, pz); camera.lookAt(tx, ty, tz); }
  const ESP_HINO = 1.3;                                                // (7.4.10) a distância entre os jogadores perfilados no hino (era 0,95)

  // ---------------------------------------------------------------------------------------- (7.5.4) AS VARIAÇÕES DA ABERTURA
  //   O sorteio das cenas do estádio é feito na TELA DO CONFRONTO (sortearAbertura, nada é montado ali) e vai no J (J.cenas); a chegada, a torcida de perto e
  //   o que acontece depois do hino saem na hora, porque dependem do jogo (casa, fora, neutro, quem é o destaque). Nada repete os últimos (semRepetir).
  //   (8.4.0, pedido do Herick: "esse fluxo de entrada do jogo ele fosse mais refinado") são mais de 14 milhões de aberturas diferentes:
  //     estadio .... 8: 0 a volta em torno · 1 o mergulho até o gramado · 2 o helicóptero · 3 a grua · 4 a pé, no meio de quem chega · 5 os refletores
  //                  acendendo · 6 do círculo central para fora · 7 pela avenida                          (estadiosA.js: cena({ variante }))
  //     onibus ..... 5 em casa, 5 fora e 5 em campo neutro: a chegada dos times                           (chegada.js: CASA, FORA, NEUTRO)
  //     vestiario .. 15 do vestiário e o túnel com os dois times lado a lado                              (vestiario.js: CENAS; chegada.js: tunel)
  //     torcida .... 4 planos gerais e 9 cenas de perto: os cartazes, a faixa para um jogador, o avô...   (arquibancada.js: CENAS)
  //     entrada .... 0 de lado, na frente da fila · 1 de baixo, na boca do túnel · 2 a grua (do alto, descendo) · 3 de frente,
  //                  recuando na frente do trio de arbitragem
  //     hino ....... 4 câmeras nos times perfilados
  //     campo ...... 10 depois do hino: o aquecimento, o alongamento, a roda, a oração, o incentivo...    (aquecimento.js: CENAS)
  //     extra ...... 0 a foto oficial · 1 o destaque · 2 os técnicos (8 cenas)                            (vestiario.js: tecnicos)
  //     sorteio .... (9.2.0) sempre a última: quem sai com a bola, de verdade                            (sorteio.js, chamado pelo SaidaBola do jogo.js)
  //   Até a entrada ninguém do jogo aparece no campo (jogadores, trio, técnicos e reservas ficam escondidos).
  //   Um toque na tela passa para a próxima cena; o botão PULAR corta a abertura inteira.
  //   Abertura curta: o estádio, a entrada e o hino. Sem estádio do Brasileirão A (várzea): sem estádio, ônibus e torcida; society e futsal: sem abertura.
  const VARIACOES = { estadio: 8, onibus: 1, vestiario: 16, torcida: 4, entrada: 4, hino: 4, extra: 3 };
  const CHAVE_AB = 'futebolJs.aberturas.v1';
  function sortearAbertura() {                                          // (8.1.4) lembra as últimas metades de cada cena, mesmo fechando o jogo: o vestiário só repete depois de 5 jogos
    const v = {}, R = ler(CHAVE_AB, null) || {};
    for (const k in VARIACOES) {
      const n = VARIACOES[k], rec = Array.isArray(R[k]) ? R[k] : [], L = []; for (let i = 0; i < n; i++) if (!rec.includes(i)) L.push(i);
      v[k] = L[Math.floor(Math.random() * L.length)] || 0; R[k] = [v[k]].concat(rec).slice(0, Math.floor(n / 2));
    }
    gravar(CHAVE_AB, R);
    return v;
  }
  // (8.4.0) o mesmo cuidado para as listas de fora (as chegadas, a torcida, o que vem depois do hino): as n últimas não voltam
  function semRepetir(chave, L, n) {
    const R = ler(CHAVE_AB, null) || {}, rec = (Array.isArray(R[chave]) ? R[chave] : []).slice(0, Math.min(n, L.length - 1)), O = L.filter((x) => !rec.includes(x)), id = O[Math.floor(Math.random() * O.length)] || L[0];
    R[chave] = [id].concat(rec).slice(0, n); gravar(CHAVE_AB, R); return id;
  }
  // (7.5.4) O TEMA DA COPA: a copa com cerimônia própria entrega um objeto com intro(op) (a vinheta: Promise de { fechar }),
  //   tocar('intro' | 'hino'), parar(seg), pano() (o canvas do pano redondo do círculo central) e, se quiser, preparar() (grava a
  //   música antes: chamado na tela do confronto). A Copa dos Campeões é o
  //   window.Campeoes (campeoes.js); a Libertadores entra igual (window.Libertadores, J.tema = 'liberta'), sem mexer nas cenas.
  const TEMAS = { champ: () => CP(), liberta: () => window.Libertadores || null, mundial: () => window.CopaMundo || null, inter: () => window.TemaInter || null, mclub: () => window.TemaMundialC || null };   // (9.4.0) os Mundiais de clubes (mundialTema.js)
  const temaMC = (m) => (m && (m.tema === 'inter' || m.tema === 'mclub') && TEMAS[m.tema]() ? m.tema : '');
  const topoMC = (tm) => (titulo, voltar) => '<div class="lvTopo"><img class="cpLogo" src="' + TEMAS[tm]().logoURL(64) + '" alt="">' + topo(titulo, voltar).slice('<div class="lvTopo">'.length);

  function temaDe(J) {
    const k = J.tema || (J.champ ? 'champ' : null), f = k && TEMAS[k], t = f ? f() : null;
    return t && typeof t.tocar === 'function' && typeof t.pano === 'function' ? t : null;
  }
  // a pose de pé, parada (sem o passo nem os braços do hino): a base das cenas que usam os jogadores do jogo
  function dePe(p) {
    const m = p.mesh; if (!m || !m.pernaE) return;
    m.raiz.position.y = 0; m.raiz.rotation.x = m.raiz.rotation.z = 0; m.corpo.rotation.set(0, 0, 0); m.corpo.position.y = 0;
    m.pernaE.rotation.set(0, 0, 0); m.pernaD.rotation.set(0, 0, 0); m.bracoE.rotation.set(0.08, 0, 0.05); m.bracoD.rotation.set(-0.08, 0, 0.05);
    try { usarJoelhos(m, 0, 0); usarCotovelos(m, 0, 0); usarCabeca(m, 0); } catch (e) { /* nada */ }
  }
  const suave = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  async function abertura(J, cfgE) {
    const modo = J.cfg.abertura || 'completa';
    if (modo === 'nenhuma' || /^(society|futsal|futsalEscola|varzeaBairro|terrao|estadio)$/.test(J.campo || '')) { await SaidaBola.preparar(); await preto(false, 600); return; }   // sintético e futsal: direto para o jogo   // (9.2.0) só com o sorteio da saída (a Historia.partida roda a cena montada aqui)
    const E = EA(), A = E && typeof ESTADIO_A !== 'undefined' && ESTADIO_A ? E.atual() : null;
    const est0 = G.state, salvos = players.concat(officials).map((p) => ({ p, x: p.x, z: p.z, a: p.angle })), bolaV = ball.mesh.visible, bolaH = ball.hidden;
    G.state = 'menu'; G.semNomes = true; ball.mesh.visible = ball.shadow.visible = false; ball.hidden = true;   // sem os nomes em cima das cabeças, sem a bola (7.5.4: o "hidden" segura) e sem o círculo do jogador
    for (const o of [userRing, targetRing, dribbleRing, aimArrow]) try { o.visible = false; } catch (e) { /* nada */ }
    setLetterbox(true); try { $('cineLabel').textContent = ''; } catch (e) { /* nada */ }
    let pular = false;
    if (!pularEl) { pularEl = document.createElement('button'); pularEl.type = 'button'; pularEl.id = 'lvPular'; pularEl.className = 'pxBtn'; (document.getElementById('raizJogo') || document.body).appendChild(pularEl); }
    pularEl.textContent = T('Pular') + ' ▶'; pularEl.hidden = false; pularEl.onclick = () => { clique(); pular = true; preto(true, 160); };
    const lixo = [], cenasVs = [];                                      // (8.1.4) cenasVs: o que o vestiario.js montou (fecha no fim)
    const ocultos = new Set();                                         // quem alguma cena escondeu (volta a aparecer no fim)
    // (7.5.4) o sorteio veio da tela do confronto (J.cenas); sem ele (partida retomada, chamada de fora), sorteia aqui
    const V = Object.assign({}, J.cenas || sortearAbertura()), TM = temaDe(J);
    // a ordem é sempre a mesma (só muda o jeito de cada cena); o extra vem sempre por último, com os times já em campo
    const cenas = Array.isArray(J.soCenas) ? J.soCenas.slice() : (A ? (modo === 'curta' ? ['estadio', 'entrada', 'hino'] : ['estadio', 'onibus', 'vestiario', 'torcida', 'entrada', 'hino', 'campo', 'extra'])
      : (modo === 'curta' ? ['entrada', 'hino'] : ['vestiario', 'entrada', 'hino', 'campo', 'extra'])).filter((c) => !(J.semOnibus && c === 'onibus'));   // (8.0.32) modo história: sem o ônibus (ele já chegou sozinho ao estádio)
    if (TM) cenas.unshift('vinheta');                                  // a copa com tema: a vinheta com a música antes de tudo
    let toque = false;                                                  // (8.4.0) um toque na tela passa para a próxima cena; o botão PULAR corta a abertura inteira
    const aoToque = (e) => { if (e.target && e.target.closest && e.target.closest('#lvPular')) return; toque = true; };
    window.addEventListener('pointerdown', aoToque, true);
    const rodar = (dur, fn) => new Promise((ok) => {           // um plano: fn(t, rdt) a cada quadro até dur segundos (ou o pular)
      const t0 = performance.now(); let tl = t0; toque = false;
      let feito = false;
      GANCHO_RENDER = () => {
        const agora = performance.now(), t = (agora - t0) / 1000, rdt = Math.min(0.05, (agora - tl) / 1000); tl = agora;
        ball.mesh.visible = ball.shadow.visible = false;                  // (7.5.4) a bola nunca aparece nas cenas (no sorteio ela ficava no meio)
        fn(Math.min(t, dur), feito ? 0 : rdt);
        try { particulas.atualizar(0); } catch (e) { /* sem chuva */ }     // (8.4.0) a chuva e a neve acompanham a câmera da cena (antes ficavam em volta da câmera do jogo e sumiam nos planos daqui)
        if (!feito && (t >= dur || pular || (toque && t > 0.6))) { feito = true; ok(); }   // (7.4.2) o plano fica congelado no último quadro até o preto cobrir (antes o jogo aparecia no corte)
      };
    });
    const corte = async (setup) => { await preto(true, pretoEl && pretoEl.classList.contains('on') ? 0 : 220); await esperar(70); setLetterbox(true); try { $('cineLabel').textContent = ''; } catch (e) { /* nada */ } setup(); };
    const plano1 = async (dur, fn) => { const p = rodar(dur, fn); await preto(false, 260); await p; };   // o plano começa ainda no preto (a câmera já no lugar)
    const kM = J.casa ? J.a : J.b, nM = nomeT(kM);
    const kMand = PARTIDA.mandante === 1 ? J.b : J.a, kVis = PARTIDA.mandante === 1 ? J.a : J.b;
    // os jogadores do jogo (o seu time é sempre o TEAMS[0]), na fila da entrada (a casa à esquerda) e o trio de arbitragem
    const casa = PARTIDA.mandante === 1 ? 1 : 0, filas = [TEAMS[casa].filter((p) => !p.out), TEAMS[1 - casa].filter((p) => !p.out)];
    const juizes = officials.filter((o) => o.mesh && o.mesh.raiz.visible);
    const perfil = filas[0].concat(filas[1]);
    const zL = TM ? -((typeof CIRCLE_R === 'number' ? CIRCLE_R : 9) + 0.7) : -2.6;   // a linha do hino (com o pano: na frente do círculo central)
    const abre = typeof mostrarTunel === 'function' && typeof TUNEL !== 'undefined' && (TUNEL.grupo || TUNEL.placa), tunel = abre && TUNEL.grupo;
    // volta todos para o lugar do início do jogo, de pé e parados (as cenas no gramado que vêm depois de outra)
    const aoLugar = () => { for (const s of salvos) { s.p.x = s.x; s.p.z = s.z; s.p.angle = s.a; s.p.vx = s.p.vz = 0; deP(s.p); } };
    const deP = (p) => { try { dePe(p); } catch (e) { /* nada */ } };
    const ocultar = (p) => { if (p && p.mesh) { p.mesh.raiz.visible = false; ocultos.add(p); } };
    // (7.5.5) o campo vazio até a entrada: os jogadores, o trio, os técnicos e os reservas no banco somem (voltam na entrada/no hino)
    const banco = [].concat(typeof tecnicos !== 'undefined' ? tecnicos : [], typeof reservasBanco !== 'undefined' ? reservasBanco : [],
      typeof quartoArbitro !== 'undefined' && quartoArbitro ? [quartoArbitro] : []).filter((x) => x && x.mesh && x.mesh.raiz && x.mesh.raiz.visible);
    for (const p of players.concat(officials, banco)) ocultar(p);
    const mostrarBanco = () => { for (const x of banco) if (x.mesh) x.mesh.raiz.visible = true; };
    let pano = null;
    const tenta = async (f) => { try { await f(); } catch (e) { console.error('[Livre] uma cena da abertura falhou (as outras continuam):', e); await preto(true, 120); GANCHO_RENDER = () => {}; legenda(''); aoLugar(); } };   // (8.4.0)
    try {
      for (const c of cenas) {
        if (pular) break;
        const v = V[c] || 0;
        if (c === 'vinheta') {
          const kc = J.casa ? J.a : J.b, kf = J.casa ? J.b : J.a;
          if (typeof TM.preparar === 'function') try { TM.preparar(); } catch (e) { /* nada */ }
          TM.tocar('intro');
          const vh = TM.intro({ a: { nome: nomeT(kc), url: urlT(kc) }, b: { nome: nomeT(kf), url: urlT(kf) }, fase: J.info || (J.comp && J.comp.fase) || '', estadio: A ? A.nome : '', dur: 8.4, parar: () => pular });
          await esperar(60); await preto(false, 120);
          const h = await vh; await preto(true, 120); h.fechar();
          continue;
        }
        if (c === 'estadio') {
          // (7.4.2) a cena começa ainda no preto (a câmera já lá fora) e volta para o preto um pouco antes de acabar: o campo com os
          //   jogadores posicionados nunca aparece entre um plano e outro (nem se tocar na tela para cortar a cena)
          G.torcidaCena = 0.3;
          const durE = J.fogos ? 6 : 4.8;
          const cortaTapa = () => preto(true, 140);
          window.addEventListener('pointerdown', cortaTapa, true);
          const fimE = setTimeout(() => preto(true, 320), durE * 1000 - 380);
          let vE = v; if (vE === 5 && PARTIDA.horario === 'dia') vE = 6; if (J.fogos && (vE === 4 || vE === 5)) vE = [0, 3][vE - 4];   // (8.4.0) refletor acendendo só de tarde ou de noite; com a queima de fogos, os planos que mostram o céu
          if (vE === 4) try { await Fases.carregar('multidao'); } catch (e) { vE = 0; }
          const pc = E.cena({ emblema: PARTIDA.timesObj[PARTIDA.mandante === 1 ? 1 : 0].emblema, fogos: !!J.fogos, dur: durE, variante: vE, texto: A.nome + ' · ' + (J.comp && J.comp.nome ? J.comp.nome : T('Amistoso')), parar: () => pular });
          await esperar(90); await preto(false, 450);
          try { await pc; } finally { clearTimeout(fimE); window.removeEventListener('pointerdown', cortaTapa, true); }
          await preto(true, 0);
          setLetterbox(true); try { $('cineLabel').textContent = ''; } catch (e) { /* nada */ }
        } else if (c === 'onibus') {
          await tenta(cenaOnibus);
        } else if (c === 'vestiario') {
          await tenta(() => cenaVestiario(v));
        } else if (c === 'torcida') {
          await corte(() => { aoLugar(); G.torcidaCena = 0.95; try { crowd.comemorar(PARTIDA.mandante); } catch (e) { /* nada */ } legenda(Tf('A torcida do {0} faz a festa', nM)); });
          if (J.fogos) try { E.fogos({ dur: 4, ritmo: 2.4 }); } catch (e) { /* nada */ }
          const HL = HALF_L, HW = HALF_W;
          // (7.6.6) bandeiras com mastro (as do time e o bandeirão com a foto e o nome de um jogador) na parte da torcida que a câmera mostra
          let band = null;
          try {
            const Z = [
              { f: (x, z) => z > HW && Math.abs(x) < 30, foco: { x: 0, z: HW + 4 } },                              // correndo na frente da lateral
              { f: (x, z) => x < -HL && Math.abs(z) < 26, foco: { x: -(HL + 6), z: -2 } },                         // a organizada atrás do gol
              { f: (x, z) => z > HW && x > -14 && x < 22, foco: { x: 4, z: HW + 2 } },                               // do alto
              { f: (x, z) => (x > HL || z > HW) && x > 8 && z > -8, foco: { x: HL + 6, z: HW + 6 } },                 // do canto
            ][v] || null;
            if (Z && typeof bandeirasDaTorcida === 'function') { band = bandeirasDaTorcida(PARTIDA.mandante, Z.f, Z.foco, 14, v === 2 ? 2.6 : 1); /* do alto (longe): os bandeirões grandes */ if (band) { scene.add(band.grupo); lixo.push(band.grupo); } }   // o fim da abertura descarta (some junto com o resto)
          } catch (e) { console.warn('[bandeiras]', e); band = null; }
          const dG = 3.0;                                                // (8.4.0) o plano geral ficou curto: depois dele vem a torcida de perto
          await plano1(dG, (tt) => {
            if (band) band.atualizar(tt);
            const k = suave(tt / dG);
            if (v === 1) camOlha(-(HL - 5) - k * 1.5, 1.3 + k * 1.2, -17 + k * 5, -(HL + 34), 9 + k * 2, -7 + k * 9);                   // a organizada atrás do gol
            else if (v === 2) camOlha(-16 + k * 22, 15 - k * 2, -HW + 3, -8 + k * 18, 7, HW + 26);                                          // do alto, do lado da tribuna
            else if (v === 3) { const a = 0.05 + k * 1.45; camOlha(HL - 6, 1.25, HW - 5, HL - 6 + Math.cos(a) * 36, 10.5, HW - 5 + Math.sin(a) * 36); }   // do canto, girando
            else { const x = -20 + tt * 11; camOlha(x, 1.6, HW - 2.5, x * 0.8 + 4, 9.5, HW + 30); }                                       // correndo na frente da lateral
          });
          legenda(''); if (!pular) await tenta(cenaTorcida);
        } else if (c === 'entrada') {
          await tenta(() => cenaEntrada(v));
        } else if (c === 'hino') {
          await tenta(() => cenaHino(v));
        } else if (c === 'campo') {
          await tenta(cenaCampo);
        } else if (c === 'extra') {
          await tenta(() => cenaExtra(v));
        }
      }
      if (!Array.isArray(J.soCenas) || J.soCenas.includes('sorteio')) await tenta(cenaSorteio);   // (9.2.0) sempre por último
    } finally {
      await preto(true, pretoEl && pretoEl.classList.contains('on') ? 0 : 220);   // (7.4.2) arruma tudo no escuro
      window.removeEventListener('pointerdown', aoToque, true);
      GANCHO_RENDER = null; G.camOvo = null; G.torcidaCena = null; G.semNomes = false; legenda(''); SaidaBola.cartaoCampo(false); if (pularEl) pularEl.hidden = true;
      if (TM) { try { TM.parar(pular ? 0.5 : 1.8); } catch (e) { /* nada */ } const vv = document.getElementById('cpVinheta'); if (vv) vv.remove(); }
      try { if (typeof mostrarTunel === 'function') mostrarTunel(false); } catch (e) { /* nada */ }
      for (const p of ocultos) if (p.mesh) p.mesh.raiz.visible = true;   // (7.4.10) pulou no meio da entrada (ou de outra cena)
      for (const x of cenasVs) try { x.fechar(); } catch (e) { console.warn('[Livre] vestiário:', e); }
      for (const x of lixo) { if (x.boneco) { try { descartarBoneco(x.boneco.raiz); } catch (e) { /* nada */ } } else descartar(x); }
      for (const s of salvos) { s.p.x = s.x; s.p.z = s.z; s.p.angle = s.a; s.p.vx = s.p.vz = 0; deP(s.p); }
      ball.hidden = bolaH; ball.mesh.visible = bolaV; ball.shadow.visible = bolaV;
      if (G.state === 'menu') G.state = est0;
      if (G.sorteio && G.sorteio.feito) SaidaBola.aplicar();            // (9.2.0) os times no lugar para a saída de quem ganhou o sorteio
      setLetterbox(false); snapCamera();
      await esperar(120); await preto(false, 450);
    }

    // ------------------------------------------------------------------------ A CHEGADA DOS TIMES (8.4.0: chegada.js)
    //   em casa, fora e em campo neutro as chegadas são outras (o corredor da torcida, a avenida do alto, dentro do ônibus, a garagem com o
    //   pessoal do clube, o portão do rival, a doca dos visitantes, o cantinho de quem viajou). A mesma não volta antes de 3 jogos do mesmo tipo.
    // (8.4.0) a cena acabou: desmonta ainda no preto. A rua, o ônibus e a arquibancada de perto ficam no MESMO lugar do mundo: uma não pode sobrar dentro da outra
    async function desmonta(C) { legenda(''); await preto(true, 220); const i = cenasVs.indexOf(C); GANCHO_RENDER = () => {}; if (i >= 0) { cenasVs.splice(i, 1); C.fechar(); } }
    async function cenaOnibus() {
      const CH = await Fases.carregar('chegada'); await CH.preparar(); const op = opTime(), L = CH.lista(op), id = J.chegada || semRepetir('chegada' + (op.neutro ? 'N' : op.casa ? 'C' : 'F'), L, 3);
      const C = await CH.cena(id, op); cenasVs.push(C);
      await corte(() => { scene.add(C.g); C.quadro(0); G.torcidaCena = C.som; legenda(C.leg); });
      await plano1(C.dur, (tt) => C.quadro(tt));
      await desmonta(C);
    }
    // ------------------------------------------------------------------------ A TORCIDA DE PERTO (8.4.0: arquibancada.js)
    //   os cartazes, a faixa para um jogador, a bateria, o avô e o neto... Quase sempre a torcida da casa; fora, de vez em quando, a que viajou
    async function cenaTorcida() {
      const AR = await Fases.carregar('arquibancada'); await AR.preparar(); const op = opTime(), nossa = !!J.filho || op.casa || op.neutro || Math.random() < 0.4;
      op.quem = nossa ? op.a : op.b; op.outro = nossa ? op.b : op.a; op.jogador = destaqueDe(nossa ? 0 : 1); op.filho = nossa && J.filho && J.filho.modo === 'arq' ? J.filho : null; const C = await AR.cena(J.arqui || (op.filho ? 'cartazes' : '') || semRepetir('arqui', AR.lista(op), 5), op); cenasVs.push(C);
      await corte(() => { scene.add(C.g); C.quadro(0); G.torcidaCena = C.som; legenda(C.leg); });
      await plano1(C.dur, (tt) => C.quadro(tt));
      await desmonta(C);
    }
    // em quem a torcida põe a faixa: você (com o nome de verdade) ou o camisa 10, um atacante, outro titular
    function destaqueDe(time) {
      const u = PARTIDA.usuario || {}, nm = String(u.nome || '').trim();
      if (time === 0 && nm && !/^voc[eê]$/i.test(nm) && nm !== T('Você') && !PARTIDA.controleTime) return Object.assign({ nome: nm }, u.aparencia || {}, { mdo: !!u.mdo });
      const L = (TEAMS[time] || []).filter((p) => !p.out && p.role !== 'GK' && p.dados && !p.voce), j = L.find((p) => p.numero === 10) || L.find((p) => p.role === 'FWD') || L[0];
      return j ? Object.assign({}, j.dados, { nome: j.name }) : null;
    }
    // o que os módulos de cena precisam saber dos dois times (o a é o seu)
    function opTime() {
      const time = (k) => { const t = TD(k) || TV(k), tm = TD(k) ? SBD.timeMotor(TD(k)) : VZD.timeMotor(TV(k)); return { k, nome: nomeT(k), sigla: t.sigla || t.nome, cores: coresOnibus(t), emblema: tm.emblema, uni: tm.uniforme }; };
      const vc = J.voce || (PARTIDA.usuario && !PARTIDA.controleTime && PARTIDA.usuario.aparencia ? Object.assign({ nome: PARTIDA.usuario.nome, numero: PARTIDA.usuario.numero }, PARTIDA.usuario.aparencia) : null);
      return { a: time(J.a), b: time(J.b), casa: !!J.casa, neutro: !!J.neutro, nomeEst: A ? A.nome : '', horario: PARTIDA.horario, clima: PARTIDA.clima, voce: vc,
        jogadores: (k) => { let L = titularesDe(J.S, k).slice(); if (!L.length) L = (TEAMS[k === J.a ? 0 : 1] || []).filter((p) => !p.out && !p.voce && !p.isUser).map((p) => Object.assign({ nome: p.nome, numero: p.numero, pos: p.role }, p.dados)); /* (8.16.0) o time pequeno do interior não tem elenco guardado: valem os que vão jogar (a chegada dele travava a abertura) */ return k === J.a && vc ? [Object.assign({ voce: true }, vc)].concat(L.filter((j) => j.pos !== (vc.pos || ''))).slice(0, 11) : L; },
        viajante, figurante, tecnico: (k) => tecnicoDe(k, true) };
    }

    // ------------------------------------------------------------------------ O VESTIÁRIO
    //   (8.1.4, pedido do Herick: "muito morta, sem animações, jogadores sentados em posições estranhas, pouca variação") as 10 cenas
    //   são do vestiario.js: quem entra em campo faz coisas de verdade (amarra a chuteira, bebe água, alonga, batuca, sai pelo corredor)
    async function cenaVestiario(v) {
      const VS = await Fases.carregar('vestiario'); let C = null;
      if (v >= VS.N_ENTRADA) {                                          // (8.4.0) o túnel, com os dois times lado a lado (chegada.js)
        const CH = await Fases.carregar('chegada'), L = [0, 1].map((k) => { const X11 = TEAMS[k].filter((p) => !p.out), eu = X11.find((p) => p.voce || p.isUser); return (eu ? [eu] : []).concat(X11.filter((p) => p !== eu)); }), op = opTime();
        op.quantos = L.map((q) => q.length); op.bonecos = (k, i) => { const p = L[k][i], ap = p.voce && PARTIDA.usuario ? Object.assign({ pele: '#946042', cabelo: '#1C140F' }, PARTIDA.usuario.aparencia || {}, { capitao: !!PARTIDA.usuario.capitao }) : p.dados; return bonecoDoBanco(PARTIDA, k, ap, p.role, p.numero, !!p.voce, false); };
        C = await CH.tunel(op); cenasVs.push(C); await corte(() => { C.quadro(0); scene.add(C.g); G.torcidaCena = C.som; legenda(C.leg); }); await plano1(C.dur, (tt) => C.quadro(tt)); await congelar(C); await desmonta(C); return;
      }
      await corte(() => { C = VS.entrada(v, { Y: -40, escudo: urlT(J.a) }); cenasVs.push(C); C.quadro(0); scene.add(C.g); G.torcidaCena = C.som; legenda(C.leg); });
      await plano1(C.dur, (tt) => C.quadro(tt));
      await congelar(C);
      await desmonta(C);
    }
    // (8.16.0, pedido do Herick: "antes de cortar para o estádio, a cena congele, venha essa tela por cima") o último quadro do vestiário fica parado enquanto o J.antesDeEntrar
    //   (serieb.js: o boneco com o que ajuda e o que atrapalha, efeitos.js) está na tela. PULAR a abertura inteira pula isto também; sem nada para mostrar, segue direto.
    async function congelar(C) {
      if (!J.antesDeEntrar || pular) return; const era = GANCHO_RENDER, q = Math.max(0, C.dur - 0.02); GANCHO_RENDER = () => { try { C.quadro(q); } catch (e) { /* a sala já saiu */ } }; let solta = null; legenda('');
      const BP = [$('skipBtn'), pularEl].filter(Boolean); for (const b of BP) b.style.visibility = 'hidden';   // o PULAR da abertura não aparece por trás do boneco
      try { solta = await J.antesDeEntrar(); } catch (e) { console.warn('[Livre] antes de entrar:', e); } for (const b of BP) b.style.visibility = '';
      if (typeof solta === 'function') { await preto(true, 220); solta(); } GANCHO_RENDER = era;
    }

    // ------------------------------------------------------------------------ A ENTRADA (os dois times em fila, saindo do túnel)
    //   eles saem do TÚNEL (o inflável do mandante, montado pelo jogo.js): a fila começa dentro dele e cada um só aparece depois do
    //   fundo do túnel; a placa do meio sai do lugar. Sem túnel (várzea, society, futsal), o portão do alambrado abre e a fila vem de
    //   fora do campo por ele. O trio de arbitragem na frente.
    //   (9.6.9, pedido do Herick) Com pista de atletismo não tem túnel: a porta do vestiário abre na arquibancada e eles atravessam a pista a pé, por cima do tapete.
    async function cenaEntrada(v) {
      const PO = tunel && TUNEL.porta; if (PO) return entradaPelaPista(v, PO);
      const fundo = tunel ? TUNEL.fundoZ + 0.4 : -Infinity;
      const z0 = tunel ? -(HALF_W + TUNEL_BOCA) + 0.6 : -(HALF_W + 3.2), vel = 1.45, esp = 1.15;
      const surge = (p) => { if (!p.mesh) return; const vis = p.z > fundo; p.mesh.raiz.visible = vis; if (!vis) ocultos.add(p); };
      await corte(() => {
        if (abre) mostrarTunel(true); G.torcidaCena = 1; mostrarBanco();
        for (const p of perfil.concat(juizes)) deP(p);
        legenda(Tf('{0} x {1}: os times entram em campo', nomeT(kMand), nomeT(kVis))); SaidaBola.cartaoCampo(true);   // (9.6.2) o tempo e o gramado
        if (TM) TM.tocar('hino');
      });
      const DUR = 5.2;
      await plano1(DUR, (tt) => {
        const frente = z0 + vel * tt, k = suave(tt / DUR);
        juizes.forEach((o, i) => { o.x = (i - (juizes.length - 1) / 2) * 1.0; o.z = frente + 1.6; o.vx = 0; o.vz = vel; o.angle = Math.PI / 2; passos(o, tt * 6.4 + i * 1.3); surge(o); });
        filas.forEach((F, s) => F.forEach((p, i) => { p.x = (s ? 0.75 : -0.75); p.z = frente - i * esp; p.vx = 0; p.vz = vel; p.angle = Math.PI / 2; passos(p, tt * 6.4 + i * 0.9 + s * 2.1); surge(p); }));
        if (v === 1) camOlha(3.4, 0.55, -HALF_W + 1.2, 0.2, 1.5 + 0.4 * k, frente - 3.5);                       // de baixo, na boca do túnel
        else if (v === 2) camOlha(-7 + 3 * k, 11 - 4.5 * k, -HALF_W + 13 - 2 * k, 0, 0.6, frente - 3);          // a grua: do alto, descendo
        else if (v === 3) camOlha(0.9, 1.65, frente + 6.2, 0, 1.35, frente - 2.5);                            // de frente, recuando junto
        else camOlha(2.6, 1.45, -HALF_W + 7.5 + tt * 0.3, -0.2, 1.25, frente - 1.5);                          // de lado, na frente da fila
      });
      legenda('');
    }

    // a entrada pela porta do vestiário: dois planos (a porta e a travessia da pista até o campo), quatro jeitos de filmar cada um
    async function entradaPelaPista(v, PO) {
      const z0 = PO.fundo + 0.5, vel = 1.9, esp = 1.15, DUR = Math.min(8.6, (-(HALF_W + 1.2) - z0) / vel), T1 = 3.3, zE = PO.z;
      const surge = (p) => { if (!p.mesh) return; const vis = p.z > PO.fundo + 0.1; p.mesh.raiz.visible = vis; if (!vis) ocultos.add(p); };   // quem ainda está no escuro do corredor não aparece
      await corte(() => {
        mostrarTunel(true); G.torcidaCena = 1; mostrarBanco(); for (const p of perfil.concat(juizes)) deP(p);
        legenda(Tf('{0} x {1}: os times entram em campo', nomeT(kMand), nomeT(kVis))); SaidaBola.cartaoCampo(true); if (TM) TM.tocar('hino');
      });
      await plano1(DUR, (tt) => {
        const frente = z0 + vel * tt, um = tt < T1, k = suave(um ? tt / T1 : (tt - T1) / (DUR - T1)), pas = tt * 8.0;
        juizes.forEach((o, i) => { o.x = (i - (juizes.length - 1) / 2) * 0.85; o.z = frente + 1.6; o.vx = 0; o.vz = vel; o.angle = Math.PI / 2; passos(o, pas + i * 1.3); surge(o); });
        filas.forEach((F, s) => F.forEach((p, i) => { p.x = s ? 0.6 : -0.6; p.z = frente - i * esp; p.vx = 0; p.vz = vel; p.angle = Math.PI / 2; passos(p, pas + i * 0.9 + s * 2.1); surge(p); }));
        if (um) {                                                                                                      // 1) a porta: eles saem do escuro
          if (v === 1) camOlha(1.9, 0.5, zE + 5.2, -0.1, 1.5, zE);                                                    // de baixo, quase no tapete
          else if (v === 2) camOlha(-5.5 + 1.5 * k, 5.2 - 1.2 * k, zE + 8, 0, 1.0, zE + 0.8);                         // do alto, a arquibancada inteira atrás
          else if (v === 3) camOlha(0.15, 1.7, zE + 6.6 + 1.2 * k, 0, 1.35, zE);                                     // de frente
          else camOlha(4.4 - 0.8 * k, 1.6, zE + 4.4, -0.2, 1.2, zE + 0.6);                                            // de lado, na pista
        } else if (v === 1) camOlha(3.0, 0.6, -HALF_W + 1.2, -0.2, 1.9 + 0.5 * k, frente - 4);                        // 2) a travessia: da beira do campo, de baixo
        else if (v === 2) camOlha(-8 + 3 * k, 10 - 3.5 * k, -HALF_W + 9, 0, 0.6, frente - 4);                         // a grua: a pista, o tapete e a fila
        else if (v === 3) camOlha(2.3, 1.9, Math.min(-HALF_W + 7.5, frente + 5.6), -0.3, 1.2, frente - 2.5);          // de frente, recuando junto (um pouco de lado: a fila aparece)
        else camOlha(-3.9 + 1.1 * k, 1.65, -HALF_W - 1.9 + 1.7 * k, 0.3, 1.15, frente - 2.4);                           // de lado, da beira do campo (do lado sem a mesa)
      });
      legenda('');
    }

    // ------------------------------------------------------------------------ O HINO E A FOTO (os times perfilados)
    //   parados DE VERDADE: as pernas juntas, o corpo reto, os braços para trás (as mãos juntas nas costas) ou, em alguns, a mão
    //   direita no peito; os juízes com os braços para baixo. Cada um respira no seu ritmo. Com o tema da copa: o pano redondo no
    //   círculo central, balançando, e os times perfilados na frente dele (os 4 ângulos sempre com o pano à vista).
    async function cenaHino(v) {
      await corte(() => {
        if (TM) {
          // (7.5.4) o pano cobre o círculo central INTEIRO (antes: 15 m de lado num círculo de 18 m, sobrava um anel de grama) e só
          //   ondula para CIMA (antes descia abaixo do gramado e aparecia picotado)
          const Rp = (typeof CIRCLE_R === 'number' ? CIRCLE_R : 9) + 0.12;
          const tx = new THREE.CanvasTexture(TM.pano()); tx.magFilter = THREE.NearestFilter;
          pano = new THREE.Mesh(new THREE.PlaneGeometry(2 * Rp, 2 * Rp, 28, 28), new THREE.MeshLambertMaterial({ map: tx, transparent: true, alphaTest: 0.5 }));
          pano.rotation.x = -Math.PI / 2; pano.position.set(0, 0.06, 0); pano.userData.R = Rp; scene.add(pano); lixo.push(pano);
        }
        // (7.4.10) o túnel some e quem estava dentro dele reaparece só com a tela já preta (antes sumia com o plano ainda na tela)
        for (const p of juizes.concat(perfil)) if (p.mesh) p.mesh.raiz.visible = true;
        mostrarBanco();
        if (abre) mostrarTunel(false);
        filas.forEach((F, s) => F.forEach((p, i) => { p.x = (s ? 1 : -1) * (2.0 + i * ESP_HINO); p.z = zL; p.vx = p.vz = 0; p.angle = -Math.PI / 2; }));
        juizes.forEach((o, i) => { o.x = (i - (juizes.length - 1) / 2) * 1.0; o.z = zL; o.vx = o.vz = 0; o.angle = -Math.PI / 2; });
        perfil.forEach((p, i) => hino(p, i, 0)); juizes.forEach((o, i) => hino(o, i, 0, true));
        legenda(T('O hino e a foto: os times perfilados'));
      });
      const L = 1.7 + 10 * ESP_HINO, durH = TM ? 6.6 : 4.6;
      await plano1(durH, (tt) => {
        perfil.forEach((p, i) => hino(p, i, tt)); juizes.forEach((o, i) => hino(o, i, tt, true));
        const k = tt / durH, ks = suave(k), x = -L + (2 * L) * k;
        if (pano) {
          const P = pano.geometry.attributes.position, Rp = pano.userData.R;
          for (let i = 0; i < P.count; i++) { const px = P.getX(i), py = P.getY(i), d = Math.min(1, Math.hypot(px, py) / Rp); P.setZ(i, 0.14 * d * (0.5 + 0.5 * Math.sin(px * 0.5 + tt * 3.1) * Math.cos(py * 0.42 - tt * 2.3))); }
          P.needsUpdate = true;
          if (v === 1) camOlha(-5 + 10 * ks, 18 - 2 * ks, zL - 12, 0, 0, -2.6);                                    // do alto: o pano inteiro e a fila
          else if (v === 2) camOlha(x * 0.7, 1.75, zL - 3.4, x * 0.75 + 0.8, 1.0, zL + 6);                       // de perto, o pano atrás deles
          else if (v === 3) camOlha(L + 7 - 3 * ks, 3.2 + ks, zL - 5 + 3 * ks, -3, 0.5, zL + 4);                 // de lado: a fila e o pano
          else camOlha(x * 0.55, 4.6, zL - 10.5, x * 0.7, 0.2, zL + 7.5);                                        // passando na frente, do alto
          return;
        }
        if (v === 1) camOlha(x * 0.6, 2.3, zL + 6.5, x * 0.8, 1.35, zL - 6);                                     // por trás deles
        else if (v === 2) { const xc = -L * 0.55 + L * 1.1 * k; camOlha(xc, 1.62, zL - 2.3, xc + 1.1, 1.45, zL); }   // de perto, devagar
        else if (v === 3) camOlha(2 - 4 * ks, 7.5 - 1.5 * ks, zL - 14 + 3 * ks, 0, 0.9, zL + 1);                  // o geral do alto
        else camOlha(x * 0.85, 1.55, zL - 5.8, x, 1.2, zL);                                                      // passando na frente
      });
      legenda('');
      if (pano) { await preto(true, 220); scene.remove(pano); pano.visible = false; }   // o pano sai junto com o hino (as cenas seguintes e o jogo, sem ele)
    }

    // ------------------------------------------------------------------------ DEPOIS DO HINO (8.4.0: aquecimento.js)
    //   os jogadores da partida aquecendo, alongando, conversando na roda, rezando, um puxando o outro... O resto do time e o adversário ficam
    //   ao fundo, cada um fazendo alguma coisa (nunca parados no lugar do início do jogo)
    async function cenaCampo() {
      const AQ = await Fases.carregar('aquecimento'); await AQ.preparar(); const T0 = TEAMS[0].filter((p) => !p.out), T1 = TEAMS[1].filter((p) => !p.out), gk = salvos.find((s) => s.p === T0.find((p) => p.role === 'GK')), dq = destaqueDe(0), U = PARTIDA.uniformes[0];
      const crianca = (i, f) => { const n = Math.floor(Math.random() * 90) + i; return makeAthlete({ camisa: U.camisa, listra: U.listra, gola: U.gola, numero: '', calcao: U.calcao, meia: U.meia, sola: '#f2f2ee', emblema: PARTIDA.timesObj[0].emblema, pele: f ? f.ap.pele : PELES[n % 6], cabelo: f ? f.ap.cabelo : CABELOS[(n >> 2) % 4], estilo: f ? f.ap.estilo : n % 20 === 3 ? 0 : n % 20, manga: 0, nome: ' ', fundoNome: 'rgba(0,0,0,0)' }); };
      const fi = J.filho && J.filho.modo === 'mao' && !PARTIDA.criancas && T0.some((p) => p.isUser) ? J.filho : null;   // (9.12.0, pedido do Herick) o filho dele entra em campo de mãos dadas
      const op = { filho: fi, time: T0, outro: T1, uni: U, foco: TEAMS[0].find((p) => p.isUser && !p.out) || T0.find((p) => dq && p.name === dq.nome), nomeVoce: (J.voce && J.voce.nome) || (PARTIDA.usuario && PARTIDA.usuario.nome) || '', gol: gk && gk.x < 0 ? -1 : 1, crianca: PARTIDA.criancas ? null : crianca };
      const id = J.campoCena || (fi ? 'mascotes' : '') || semRepetir('campo', AQ.lista(op), 5); let C = null, fundo = null;
      const VS = await Fases.carregar('vestiario'); C = await AQ.cena(id, op); cenasVs.push(C);
      await corte(() => {
        aoLugar(); for (const o of officials) ocultar(o); const poses = ['skipping', 'alonga', 'solta', 'coxa', 'cintura', 'afundo', 'calcanhar', 'quadril'], resto = T0.concat(T1).filter((p) => !C.usados.has(p) && p.mesh);
        fundo = resto.map((p, i) => { const meu = p.team === 0, a = VS.ator(p.mesh, meu ? -20 + (i % 6) * 5.2 : 9 + (i % 5) * 4.4, (meu ? 9 : 6) + (i % 4) * 3.1, -Math.PI / 2 + ((i * 7) % 5 - 2) * 0.4); a.faz(-1, poses[(i * 3 + 1) % poses.length]); a.p = p; p.mesh.raiz.visible = true; return a; });
        cenasVs.push({ fechar: () => { for (const a of fundo) VS.soltar(a.p.mesh); } }); G.torcidaCena = C.som; legenda(C.leg);
      });
      await plano1(C.dur, (tt) => { for (const a of fundo) a.quadro(tt); C.quadro(tt); });
      await preto(true, 220); GANCHO_RENDER = () => {}; C.fechar(); for (const a of fundo) VS.soltar(a.p.mesh); cenasVs.splice(cenasVs.indexOf(C), 1); for (const o of officials) if (o.mesh) o.mesh.raiz.visible = true; aoLugar(); legenda('');
    }

    // ------------------------------------------------------------------------ OS EXTRAS
    async function cenaExtra(v) {
      if (v === 2 && !(typeof tecnicos !== 'undefined' && tecnicos.length >= 2)) v = 1;   // sem banco: o destaque
      if (v === 0) return fotoOficial();
      if (v === 1) return destaque();
      return osTecnicos();                                              // (9.2.0) o sorteio saiu daqui: agora é a última cena de todo jogo (cenaSorteio)
    }
    // A FOTO OFICIAL: depois do hino, os onze titulares do seu time posam em duas fileiras desencontradas (seis atrás, de braços
    //   cruzados; cinco na frente, com as mãos para trás) para os fotógrafos, com os flashes; a câmera um pouco alta, como a do
    //   fotógrafo, para aparecer o rosto de todos. O adversário e o trio já foram para os seus lugares (fora do quadro)
    async function fotoOficial() {
      const onze = TEAMS[0].filter((p) => !p.out), gk = onze.find((p) => p.role === 'GK');
      const atras = (gk ? [gk] : []).concat(onze.filter((p) => p !== gk)).slice(0, 6), frente = onze.filter((p) => !atras.includes(p));
      const x0 = -Math.min(10, HALF_L * 0.3), z0 = -Math.min(3.5, HALF_W * 0.3), fotos = [];
      await corte(() => {
        aoLugar(); for (const p of TEAMS[1].concat(officials)) ocultar(p);
        atras.forEach((p, i) => { p.x = x0 + (i - (atras.length - 1) / 2) * 1.02; p.z = z0; p.angle = -Math.PI / 2; p.vx = p.vz = 0; });
        frente.forEach((p, i) => { p.x = x0 + (i - (frente.length - 1) / 2) * 1.02; p.z = z0 - 1.05; p.angle = -Math.PI / 2; p.vx = p.vz = 0; });   // no vão de quem está atrás
        for (let i = 0; i < 4; i++) {                                    // os fotógrafos na frente, cada um com o flash
          const m = figurante(J.a, 60 + i, true); scene.add(m.raiz); lixo.push({ boneco: m });
          m.raiz.position.set(x0 + [-4.4, -3.1, 3.1, 4.4][i], 0, z0 - 5.4 - (i % 2) * 0.7); virar(m, -[-4.4, -3.1, 3.1, 4.4][i] * 0.12, 1);   // dos lados (o meio fica livre para a câmera)
          m.bracoE.rotation.set(0.35, 0, 1.75); m.bracoD.rotation.set(-0.35, 0, 1.75); usarCotovelo(m.bracoE, -1.0, 1.4); usarCotovelo(m.bracoD, 1.0, 1.4);
          const fl = caixaM(0.3, 0.3, 0.3, 0xffffff, 0.45, 1.66, 0, true); fl.visible = false; m.troncoInteiro.add(fl); fotos.push({ fl, prox: 0.8 + i * 0.45 });
        }
        G.torcidaCena = 0.55; legenda(T('A foto oficial: os onze titulares'));
      });
      const DUR = 4.8;
      await plano1(DUR, (tt) => {
        atras.forEach((p) => { const m = p.mesh; if (!m || !m.pernaE) return; deP(p); m.bracoE.rotation.set(-0.32, 0, 0.62); m.bracoD.rotation.set(0.32, 0, 0.62); try { usarCotovelo(m.bracoE, -1.05, 1.5); usarCotovelo(m.bracoD, 1.05, 1.5); } catch (e) { /* nada */ } });
        frente.forEach((p, i) => { try { hino(p, 2 + i * 3, tt); } catch (e) { deP(p); } });   // as mãos juntas nas costas
        for (const f of fotos) { f.fl.visible = tt > f.prox && tt < f.prox + 0.07; if (tt > f.prox + 0.07) f.prox = tt + 0.35 + Math.random() * 0.9; }
        const k = suave(tt / DUR);
        camOlha(x0 + 1.2 - 2.4 * k, 2.75 - 0.2 * k, z0 - 8.4 + 1.6 * k, x0, 1.15, z0 - 0.5);
      });
      legenda('');
    }
    // O DESTAQUE: a câmera de perto em quem o time espera tudo (o artilheiro do time no torneio, você ou a estrela); se VOCÊ começa
    //   no banco, a cena é você no banco
    async function destaque() {
      const meu = TEAMS[0].filter((p) => !p.out), voce = typeof user !== 'undefined' ? user : null;
      const noBanco = !!voce && (voce.out || !players.includes(voce));
      let foco = null, leg = '';
      if (noBanco) {
        const banco = (typeof reservasBanco !== 'undefined' ? reservasBanco : []).filter((r) => r.team === 0 && r.mesh);
        const b0 = banco[0] || null, bx = typeof bancoX === 'function' ? bancoX(0) : -9, bz = -(HALF_W + (typeof LADO_BANCO !== 'undefined' ? LADO_BANCO.banco : 4.8));
        await corte(() => { aoLugar(); G.torcidaCena = 0.6; legenda(T('Você começa no banco: espere a sua chance')); });
        await plano1(4.6, (tt) => { const k = suave(tt / 4.6); camOlha(bx + 3.2 - 2 * k, 1.35, bz + 3.4 - 0.6 * k, (b0 && b0.mesh ? b0.mesh.raiz.position.x : bx), 0.9, bz); });
        legenda('');
        return;
      }
      const art = J.S ? artilharia(J.S, 'g', 30).find((x) => x.k === J.a) : null;
      if (art) foco = art.n === VOCE ? (voce && voce.team === 0 ? voce : null) : meu.find((p) => p.ficha === art.n);
      if (foco) { const f = foco.isUser && fem(); leg = Tf(art.g === 1 ? (f ? '{0}: a artilheira do time, com {1} gol' : '{0}: o artilheiro do time, com {1} gol') : (f ? '{0}: a artilheira do time, com {1} gols' : '{0}: o artilheiro do time, com {1} gols'), foco.isUser ? (J.S && J.S.voceNome) || T('Você') : foco.name, art.g); }
      else {
        foco = voce && voce.team === 0 && !voce.out ? voce : meu.filter((p) => p.role !== 'GK').sort((x, y) => ((y.dados && y.dados.media) || 0) - ((x.dados && x.dados.media) || 0))[0] || meu[0];
        leg = foco && foco.isUser ? T('Todos os olhos em você: a hora é agora') : Tf('Todos os olhos nele: {0}', foco ? foco.name : '');
      }
      if (!foco) return;
      await corte(() => { aoLugar(); G.torcidaCena = 0.7; legenda(leg); });
      const a0 = foco.dir > 0 ? -0.5 : Math.PI - 0.5;                 // pela frente dele (olhando para o campo do adversário)
      await plano1(4.6, (tt) => {
        const k = suave(tt / 4.6), a = a0 + k * 1.1, r = 2.6 - 0.7 * k;
        deP(foco); if (foco.mesh) { foco.mesh.corpo.position.y = Math.sin(tt * 2.2) * 0.006; try { usarCabeca(foco.mesh, -0.04 + Math.sin(tt * 1.3) * 0.03); } catch (e) { /* nada */ } }
        camOlha(foco.x + Math.cos(a) * r, 1.55, foco.z + Math.sin(a) * r, foco.x, 1.42, foco.z);
      });
      legenda('');
    }
    // (9.2.0, pedido do Herick) O SORTEIO DA SAÍDA: a última cena, em todo jogo (sorteio.js; antes era um dos extras e o seu time ganhava sempre).
    //   Quem pulou a abertura vai direto para a moeda se a escolha é dele; se não é, o resultado sai na hora, com um aviso.
    async function cenaSorteio() {
      const curto = pular; pular = false; if (SaidaBola.feito()) return;
      if (curto && !SaidaBola.escolheVoce()) { SaidaBola.sortear(); setTimeout(SaidaBola.avisar, 900); return; }
      await preto(true, pretoEl && pretoEl.classList.contains('on') ? 0 : 220); GANCHO_RENDER = () => {}; legenda(''); if (pularEl) pularEl.hidden = true;
      for (const x of cenasVs.splice(0)) try { x.fechar(); } catch (e) { console.warn('[Livre] vestiário:', e); }   // o que uma cena cortada deixou montado
      aoLugar(); for (const p of ocultos) if (p.mesh) p.mesh.raiz.visible = true;
      const p1 = await SaidaBola.rodar({ preto, curto }); if (p1) setTimeout(SaidaBola.avisar, 900);
    }
    // OS TÉCNICOS À BEIRA DO CAMPO: a câmera vai de um técnico ao outro (cada um gesticulando na sua área), com o banco atrás
    //   (8.1.4, pedido do Herick: "uma animaçãozinha de andar deslizando, toda bugada") agora é do vestiario.js: o cumprimento, a mania de
    //   cada um, a conversa com o auxiliar ou o aceno para a torcida, com o passo contado pela distância andada
    async function osTecnicos() {
      const VS = await Fases.carregar('vestiario'), t0 = tecnicos[0], t1 = tecnicos[1]; let C = null;
      const auxiliar = (i) => { const j = Object.assign({ pele: '#946042' }, gerarAparencia(sementeDe('auxiliar|' + (PARTIDA.timesObj[i].id || i)), 'M')); return bonecoTecnico({ nome: 'aux' + (PARTIDA.timesObj[i].id || i), aparencia: j }, Object.assign({}, PARTIDA.timesObj[i], { uniforme: PARTIDA.uniformes[i] })); };
      await corte(() => { aoLugar(); G.torcidaCena = 0.6; if (typeof quartoArbitro !== 'undefined' && quartoArbitro) ocultar(quartoArbitro); const pj = TEAMS[0].find((p) => p.isUser && !p.out) || TEAMS[0].find((p) => !p.out && p.role === 'FWD') || TEAMS[0].find((p) => !p.out && p.role !== 'GK'), rv = (typeof reservasBanco !== 'undefined' ? reservasBanco : []).filter((d) => d.team === 0 && d.mesh).map((d) => d.mesh); C = VS.tecnicos(J.cenaTec == null ? semRepetir('tecnicos', [0, 1, 2, 3, 4, 5, 6, 7], 4) : J.cenaTec, { auxiliar, jogador: pj && pj.mesh, nomeJogador: pj ? (pj.isUser ? (J.voce && J.voce.nome) || (PARTIDA.usuario && PARTIDA.usuario.nome) || pj.name : pj.name) : '', reservas: rv }); cenasVs.push(C); C.quadro(0); legenda(C.leg); });
      await plano1(C.dur, (tt) => C.quadro(tt));
      legenda('');
    }
  }

  // ---------------------------------------------------------------------------------------- VOCÊ SUSPENSO: o jogo simulado (o placar correndo)
  async function jogoSemVoce(J, motivo) {
    const kc = J.casa ? J.a : J.b, kf = J.casa ? J.b : J.a;
    const p = SBD._t.simularPlacar(kc, kf, 1, J.neutro ? 0.97 : 1), minutos = [];
    let fimM = 90; { const C = J.comp || {}, ida = C.placarIda, a = J.casa ? 0 : 1; if (C.mataMata && C.prorroga && C.jogo !== 'ida' && (ida ? ida[0] + p[a] === ida[1] + p[1 - a] : p[0] === p[1])) { fimM = 120; J.pr = true; const e = window.Prorroga.gols(); for (const t of [0, 1]) for (let i = 0; i < e[t]; i++) minutos.push([91 + Math.floor(Math.random() * 30), t]); } }   // (9.10.0) empatou onde tem prorrogação: o placar segue até os 120
    for (let i = 0; i < p[0]; i++) minutos.push([1 + Math.floor(Math.random() * 90), 0]);
    for (let i = 0; i < p[1]; i++) minutos.push([1 + Math.floor(Math.random() * 90), 1]);
    for (const t of [0, 1]) p[t] = minutos.filter((x) => x[1] === t).length;
    minutos.sort((a, b) => a[0] - b[0]);
    const el = tela('<div class="lvCaixa lvTicker">' + topo(J.comp.nome, false) + '<p class="lvMsg">' + escH(motivo) + '</p>' +
      '<div class="lvVs"><div><img src="' + urlT(kc) + '" alt=""><b>' + escH(nomeT(kc)) + '</b></div><div class="pl">0 x 0</div><div><img src="' + urlT(kf) + '" alt=""><b>' + escH(nomeT(kf)) + '</b></div></div>' +
      '<p class="lvMsg mn">0\'</p><div class="lvBtns"><button type="button" class="pxBtn" data-a="rapido">' + escH(T('Adiantar')) + ' ▶▶</button></div></div>');
    await preto(false, 300);
    let rapido = false; el.querySelector('[data-a="rapido"]').onclick = () => { clique(); rapido = true; };
    const pl = [0, 0], plE = el.querySelector('.pl'), mn = el.querySelector('.mn');
    for (let m = 1; m <= fimM; m++) {
      if (!rapido) await esperar(55);
      mn.textContent = m + '\'';
      for (const x of minutos) if (x[0] === m) { pl[x[1]]++; plE.textContent = pl[0] + ' x ' + pl[1]; mn.textContent = Tf('{0}\' — Gol do {1}!', m, nomeT(x[1] ? kf : kc)); try { Som.apito(); } catch (e) { /* nada */ } if (!rapido) await esperar(700); }
    }
    await esperar(500);
    return p;                                                            // [casa, fora]
  }

  // ---------------------------------------------------------------------------------------- O DEPOIS DO JOGO
  function resumoDoJogo(J, r) {
    const out = { gols: [[], []], cartoes: [[], []] };
    if (!r) return out;
    for (const x of r.golsLog || []) out.gols[x.time].push((x.autor === VOCE ? T('Você') : x.autor || T('Gol contra')) + (typeof relogioDoGol === 'function' && relogioDoGol(x) ? ' ' + relogioDoGol(x) : ''));
    for (const p of r.jogaram || []) { if (p.vermelho) out.cartoes[p.time].push('🟥 ' + (p.nome === VOCE ? T('Você') : p.nome)); else if (p.amarelo) out.cartoes[p.time].push('🟨 ' + (p.nome === VOCE ? T('Você') : p.nome)); }
    return out;
  }
  async function telaResultado(J, placarCF, r, extraHtml, botoes) {
    const kc = J.casa ? J.a : J.b, kf = J.casa ? J.b : J.a, R = resumoDoJogo(J, r), ladoC = J.casa ? 0 : 1;
    const nos = J.casa ? placarCF[0] : placarCF[1], eles = J.casa ? placarCF[1] : placarCF[0];
    const pen = r && r.penaltis ? (J.casa ? r.penaltis : [r.penaltis[1], r.penaltis[0]]) : J.pen || null;
    const venceu = pen ? (J.casa ? pen[0] > pen[1] : pen[1] > pen[0]) : nos > eles, emp = !pen && nos === eles;
    const lista = (i) => '<ul class="lvLista">' + R.gols[i].map((g) => '<li><span>⚽ ' + escH(g) + '</span></li>').join('') + R.cartoes[i].map((g) => '<li><span>' + escH(g) + '</span></li>').join('') + '</ul>';
    const el = tela('<div class="lvCaixa' + (J.liberta && LB() ? ' liberta' : J.champ && CP() ? ' champ' : J.mundial && window.CopaMundo ? ' mundial' : temaMC(J) ? ' ' + J.tema : '') + '">' + topo((venceu ? T('VITÓRIA') : emp ? T('EMPATE') : T('DERROTA')) + ' · ' + J.comp.nome + (J.comp.fase ? ' · ' + J.comp.fase : ''), false) +
      '<div class="lvVs"><div><img src="' + urlT(kc) + '" alt=""><b>' + escH(nomeT(kc)) + '</b></div><div class="x">' + placarCF[0] + ' x ' + placarCF[1] + (J.pr || (r && r.prorrogacao) ? '<br><small style="font-size:12px">' + escH(T('Depois da prorrogação.')) + '</small>' : '') + (pen ? '<br><small style="font-size:12px">' + escH(Tf('Pênaltis: {0} x {1}', pen[0], pen[1])) + '</small>' : '') + '</div><div><img src="' + urlT(kf) + '" alt=""><b>' + escH(nomeT(kf)) + '</b></div></div>' +
      (r ? '<div class="lvOpc"><div class="lvCard"><h3><img src="' + urlT(kc) + '" alt="">' + escH(siglaT(kc)) + '</h3>' + lista(ladoC) + '</div><div class="lvCard"><h3><img src="' + urlT(kf) + '" alt="">' + escH(siglaT(kf)) + '</h3>' + lista(1 - ladoC) + '</div></div>' +
        '<p class="lvMsg">' + escH(Tf('Sua nota: {0}', (r.nota || 0).toFixed ? r.nota.toFixed(1) : r.nota)) + (r.gols ? ' · ' + escH(Tf('{0} gol(s)', r.gols)) : '') + '</p>' : '') +
      (extraHtml || '') + '<div class="lvBtns">' + (botoes || [['ok', 'Continuar', true]]).map(([a, n, prim]) => '<button type="button" class="pxBtn' + (prim ? ' pxPrim' : '') + '" data-a="' + a + '">' + escH(T(n)) + (prim ? ' ▶' : '') + '</button>').join('') + '</div></div>');
    await preto(false, 400);
    return (await escolha(el)).a;
  }

  // ============================================================================================ (9.6.0, pedido do Herick) ONDE VAI SER O JOGO: os mapas, com a foto de cada um
  //   "Pegue todos os mapas que temos, todo tipo de quadra; na escolha, dê as opções com uma foto de como é o cenário. Minimalista, compacto, design clean."
  //   - Depois dos dois times. No Amistoso, tudo (os estádios do mundo, os de 11 e de 7, a várzea, o sintético e a quadra); em Várzea, Sintético e Futsal, só os daquele tipo.
  //   - Um toque na foto escolhe e segue. O campo do time da casa vem primeiro, com a casinha.
  //   - As fotos ficam no mapasFotos.js (id do mapa: imagem), baixado aqui. Mapa sem foto aparece só com o nome.
  //   - MAPAS: [id, aba, nome, jogadores, o campo do jogo (J.campo) e o que mais o J leva]. Os estádios vêm todos do estadiosA.js (id = o modelo dele).
  const XM = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  // (9.9.0) as frases dos torneios de seleções e das copas dos outros países
  const X = XM;
  X('Os 2 primeiros de cada grupo e os {0} melhores terceiros vão à fase: {1}.', 'The top 2 of each group and the {0} best third-placed teams go to: {1}.', 'Los 2 primeros de cada grupo y los {0} mejores terceros van a: {1}.', 'Le prime 2 di ogni girone e le {0} migliori terze vanno a: {1}.', 'Les 2 premières de chaque groupe et les {0} meilleures troisièmes vont en : {1}.');
  X('Os 2 primeiros de cada grupo vão à fase: {0}.', 'The top 2 of each group go to: {0}.', 'Los 2 primeros de cada grupo van a: {0}.', 'Le prime 2 di ogni girone vanno a: {0}.', 'Les 2 premières de chaque groupe vont en : {0}.'); X('Os {0} melhores terceiros também passam', 'The {0} best third-placed teams also go through', 'Los {0} mejores terceros también pasan', 'Passano anche le {0} migliori terze', 'Les {0} meilleures troisièmes passent aussi');
  X('A sua seleção foi vice-campeã.', 'Your national team were runners-up.', 'Tu selección fue subcampeona.', 'La tua nazionale è arrivata seconda.', 'Ta sélection a fini vice-championne.'); X('{0} times: os da 1ª divisão e os melhores da 2ª (o seu sempre entra).', '{0} teams: the top division and the best of the 2nd (yours always gets in).', '{0} equipos: los de primera y los mejores de segunda (el tuyo siempre entra).', '{0} squadre: quelle di prima divisione e le migliori della seconda (la tua entra sempre).', '{0} équipes : celles de 1re division et les meilleures de la 2e (la tienne y est toujours).');
  const TXM = { onde: XM('Onde vai ser o jogo?', 'Where will you play?', '¿Dónde se juega?', 'Dove si gioca?', 'Où se joue le match ?'), casa: XM('Em casa', 'Home', 'En casa', 'In casa', 'À domicile'), br: XM('Brasil', 'Brazil', 'Brasil', 'Brasile', 'Brésil'), eu: XM('Europa', 'Europe', 'Europa', 'Europa', 'Europe'), sul: XM('América do Sul', 'South America', 'Sudamérica', 'Sudamerica', 'Amérique du Sud'), varzea: 'Várzea', sintetico: 'Sintético', futsal: 'Futsal' };
  const MAPAS = [
    ['oficial', 'br', XM('Estádio Oficial', 'Official Stadium', 'Estadio Oficial', 'Stadio Ufficiale', 'Stade Officiel'), 11, 'oficial'], ['serieB', 'br', XM('Estádio do Brasileirão B', 'Brasileirão B Stadium', 'Estadio del Brasileirão B', 'Stadio del Brasileirão B', 'Stade du Brasileirão B'), 11, 'serieB'], ['estadio', 'br', XM('Estádio de 7', '7-a-side Stadium', 'Estadio de 7', 'Stadio a 7', 'Stade à 7'), 7, 'estadio'],
    ['varzeaCidade', 'varzea', XM('Campo da cidadezinha', 'Small-town pitch', 'Cancha del pueblo', 'Campo del paese', 'Terrain du village'), 7, 'varzea'], ['varzea', 'varzea', XM('Campo do bairro', 'Neighborhood pitch', 'Cancha del barrio', 'Campo del quartiere', 'Terrain du quartier'), 7, 'varzeaBairro'], ['terrao', 'varzea', XM('Terrão', 'Dirt pitch', 'Potrero', 'Campo di terra', 'Terrain en terre'), 7, 'terrao'],
    ['sintBairro', 'sintetico', XM('Sintético da cidade', 'City turf', 'Sintético de la ciudad', 'Sintetico di città', 'Synthétique de la ville'), 6, 'society'], ['sintVila', 'sintetico', XM('Sintético da cidadezinha', 'Small-town turf', 'Sintético del pueblo', 'Sintetico del paese', 'Synthétique du village'), 6, 'society', { arredor: 'vila' }],
    ['futBairro', 'futsal', XM('Quadra da cidade', 'City court', 'Cancha de la ciudad', 'Campetto di città', 'Terrain de la ville'), 6, 'futsal'], ['futVila', 'futsal', XM('Quadra da cidadezinha', 'Small-town court', 'Cancha del pueblo', 'Campetto del paese', 'Terrain du village (futsal)'), 6, 'futsal', { arredor: 'vila' }], ['futEscola', 'futsal', XM('Quadra da escola', 'School court', 'Cancha de la escuela', 'Campetto della scuola', 'Terrain de l’école'), 5, 'futsalEscola'],
  ].map(([id, aba, nome, n, campo, mais]) => ({ id, aba, nome, n, campo, mais: mais || null }));
  const EST_EU = ' castellana tresAneis olas arco vertical municipal theatre kop bowl masts wall towns brick parcCapitale velodrome grandStade stadeMunicipal stadeVille arenaIsar suedwand arenaRhein knappenArena stadtStadion altesStadion scala olimpicoRoma vulcano torinoArena comunale stadioCitta vecchioStadio ';
  const EST_SUL = ' bombonera pista cilindro macul cordillera altiplano cerros valle caribe cancha diablo nuevoGasometro bosquePlatense coloso gigante kempes canchaAR arenaCruzada canchaCL canchaBO tahuichi potosino canchaCO pascual palmaseca galeras ';
  const abaDoEstadio = (m) => (EST_EU.indexOf(' ' + m + ' ') >= 0 ? 'eu' : EST_SUL.indexOf(' ' + m + ' ') >= 0 ? 'sul' : 'br');
  const estadioMapa = (m, aba) => ({ id: m, aba: aba || abaDoEstadio(m), nome: nomeEstadio(m), n: 11, campo: 'serieA', modelo: m });
  const CASINHA = '<svg viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M4 0h1v1h1v1h1v1h1v1h1v1h-1v4h-2v-3h-3v3h-2v-4h-1v-1h1v-1h1v-1h1v-1h1z"/></svg>';
  async function escolherMapa(tipo, a) {                                  // devolve o mapa escolhido, ou null (Voltar)
    let F = {}; try { F = (await Fases.carregar('mapasFotos')).FOTOS || {}; } catch (e) { console.warn('[Livre] mapasFotos.js:', e); }
    const amistoso = tipo === 'amistoso', mc = amistoso && EA() ? modeloCasa(a) : '', abas = amistoso ? ['br', 'eu', 'sul', 'varzea', 'sintetico', 'futsal'] : [tipo], base = (m) => (EA() && EA().fotoDe ? EA().fotoDe(m) : m);
    const L = MAPAS.filter((m) => abas.includes(m.aba)); let aba = abas[0];
    if (amistoso && EA()) { const E = EA().modelos().map((m) => estadioMapa(m)); if (mc) { const i = E.findIndex((m) => m.id === mc), c = i >= 0 ? E.splice(i, 1)[0] : estadioMapa(mc, abaDoEstadio(base(mc))); c.casa = true; E.unshift(c); aba = c.aba; } L.unshift(...E.filter((m) => m.casa)); L.push(...E.filter((m) => !m.casa)); }
    const cartao = (m) => { const f = F[m.id] || F[base(m.id)], n = T(m.nome); return '<button type="button" class="lvMapa" data-k="' + escH(m.id) + '" aria-label="' + escH(n + ', ' + m.n + ' x ' + m.n) + '">' + (f ? '<img src="' + f + '" alt="" decoding="async">' : '') + (m.casa ? '<i class="ca" title="' + escH(T(TXM.casa)) + '">' + CASINHA + '</i>' : '') + (m.n < 11 ? '<i class="n">' + m.n + ' x ' + m.n + '</i>' : '') + '<b>' + escH(n) + '</b></button>'; };
    const el = tela('<div class="lvCaixa"><div class="lvFixo">' + topo(T(TXM.onde)) + (abas.length > 1 ? '<div class="lvAbas lvAbasM">' + abas.map((k) => '<button type="button" class="pxBtn" data-aba="' + k + '">' + escH(T(TXM[k])) + '</button>').join('') + '</div>' : '') + '</div><div class="lvMapas"></div></div>'), g = el.querySelector('.lvMapas');
    const por = (k) => { aba = k; g.innerHTML = L.filter((m) => m.aba === k).map(cartao).join(''); g.classList.toggle('poucos', g.children.length < 5); el.scrollTop = 0; for (const b of el.querySelectorAll('[data-aba]')) b.classList.toggle('on', b.dataset.aba === k); }; por(aba);
    for (const b of el.querySelectorAll('[data-aba]')) b.onclick = () => { clique(); por(b.dataset.aba); };
    const r = await escolha(el); return r.a === 'voltar' ? null : L.find((m) => m.id === r.k) || null;
  }
  // o campo do motor de cada mapa que não é estádio do Brasileirão A
  function campoDoMapa(c) {
    if (c === 'varzea') return 'varzeaCidade'; if (c === 'varzeaBairro') return 'varzea'; if (typeof CAMPOS === 'undefined') return c === 'terrao' ? 'varzea' : c;
    if (c === 'terrao') return Object.assign({ id: 'terrao' }, CAMPOS.varzea, { aparencia: Object.assign({}, CAMPOS.varzeaCidade.aparencia) }); return CAMPOS[c] ? c : 'oficial';
  }

  // ============================================================================================ AMISTOSO, VÁRZEA, SINTÉTICO E FUTSAL
  const NOME_TIPO = { elims: XM('Eliminatórias da Copa do Mundo', 'World Cup Qualifiers', 'Eliminatorias del Mundial', 'Qualificazioni ai Mondiali', 'Éliminatoires de la Coupe du monde'), mundial: 'Copa do Mundo', get euro() { return SELM ? SELM.NOME_COPA.euro : 'Euro'; }, get america() { return SELM ? SELM.NOME_COPA.america : 'Copa América'; }, get ouro() { return SELM ? SELM.NOME_COPA.ouro : 'Copa'; }, get inter() { return window.MundialClubes ? window.MundialClubes.nomeDe('ic', FG()) : 'Copa Intercontinental'; }, get mclub() { return window.MundialClubes ? window.MundialClubes.nomeDe('mc', FG()) : 'Mundial de Clubes'; }, /* (9.9.0) os torneios que faltavam: o nome aparece em Partida salva no intervalo */ camp: 'Campeonato', copa: 'Copa', champ: 'Copa dos Campeões', liberta: 'Libertadores', amistoso: 'Amistoso', varzea: 'Várzea', sintetico: 'Sintético', futsal: 'Futsal' };
  async function modoAvulso(tipo) {
    let GS = null, grupos = tipo === 'varzea' ? [{ nome: 'Várzea', times: timesDiv('VZ') }] : GRUPOS_TODOS();
    if (tipo === 'amistoso' && SELM) {                                   // (8.0.33) clubes ou seleções
      const el = tela('<div class="lvCaixa">' + topo(T('Amistoso')) + '<div class="lvGrade"><button type="button" class="pxBtn lvTipo" data-a="clubes"><b>' + escH(T('Clubes')) + '</b><small>' + escH(T('Os clubes do Brasil, da Europa e da América do Sul')) + '</small></button>' +
        '<button type="button" class="pxBtn lvTipo" data-a="sel"><b>' + escH(T('Seleções')) + '</b><small>' + escH(T(XM('92 seleções dos seis continentes', '92 national teams from six continents', '92 selecciones de los seis continentes', '92 nazionali dei sei continenti', '92 sélections des six continents'))) + '</small></button></div></div>');
      const q = (await escolha(el)).a; if (q !== 'clubes' && q !== 'sel') return;
      if (q === 'sel') grupos = GS = GRUPOS_SEL();
    }
    let a = null, b = null, volta = null; const ET = await telasNovas(), lista = grupos === GS ? 'sel' : 'clubes';
    for (;;) {
      if (ET && !(a && b)) { const r = await ET.dois({ lista, semMapa: tipo === 'varzea' ? grupos[0].times : null, titulo: NOME_TIPO[tipo], a, b: volta, passo: a ? 1 : 0 }); if (!r) return; a = r.a; b = r.b; }   // (9.6.3) o mapa-múndi: a casa na esquerda, o de fora na direita
      if (!a) { a = await escolherTime(T('Escolha o seu time'), grupos, null, T(NOME_TIPO[tipo])); if (!a) return; }
      if (!b) { b = await escolherTime(T('Escolha o adversário'), grupos, [a], Tf('O seu time: {0}', nomeT(a))); if (!b) { a = null; continue; } }
      const cfg = Object.assign(cfgSalva(), { estadio: 'casa' });
      const mapa = await escolherMapa(tipo, a); if (!mapa) { volta = b; b = null; continue; }                      // (9.6.0) onde vai ser, com foto
      const campo = mapa.campo, nomeCampo = T(mapa.nome) + (mapa.n < 11 ? ' (' + mapa.n + ' x ' + mapa.n + ')' : '');
      for (;;) {
        const res = await confronto({ a, b, casa: true, comp: T(NOME_TIPO[tipo]), info: T(NOME_TIPO[tipo]), estadio: nomeCampo, cfg, S: null });
        if (!res) break;                                                   // (9.6.0) Voltar no confronto: de novo a escolha do lugar
        Object.assign(cfg, res.cfg);
        const J = { a, b, casa: true, campo, modelo: mapa.modelo || null, arredor: mapa.mais ? mapa.mais.arredor : null, comp: { tipo: 'amistoso', nome: T(NOME_TIPO[tipo]) }, S: null, cfg: res.cfg, kits: res.kits, cenas: res.cenas, rodada: Math.floor(Math.random() * 7) };
        const r = await jogar(J);
        if (r && r.salvo) { guardarPausa(tipo, J, r.salvo); await avisoSalvo(); return; }   // (7.4.10) salvou no intervalo
        const pl = r ? r.placar : [0, 0];
        const acao = await telaResultado(J, pl, r, '', [['denovo', 'Jogar de novo', true], ['trocar', 'Trocar os times'], ['menu', 'Menu da partida livre']]);
        if (acao === 'menu') return;
        if (acao === 'trocar') { a = null; b = null; volta = null; break; }
      }
    }
  }

  // ============================================================================================ O CAMPEONATO E A COPA (com o jogo salvo)
  const salvos = () => ler(FG() ? CHAVE_F : CHAVE_M, {});
  const salvar = (tipo, S) => { const D0 = salvos(); if (S) D0[tipo] = S; else delete D0[tipo]; gravar(FG() ? CHAVE_F : CHAVE_M, D0); };
  // (7.4.10) A PARTIDA SALVA NO INTERVALO: uma só (futebolJs.livre.v1.pausa). tipo: 'camp' | 'copa' | o tipo avulso
  //   ('amistoso', 'varzea', 'sintetico', 'futsal'); J: o jogo (sem o campeonato, que já está salvo à parte); ret: o estado do 2º tempo
  const pausa = () => salvos().pausa || null;
  function guardarPausa(tipo, J, ret, placar) {
    const D0 = salvos(), Jl = Object.assign({}, J); delete Jl.S; delete Jl.g;
    D0.pausa = { tipo, J: Jl, ret, placar: placar || [0, 0], quando: Date.now() }; gravar(FG() ? CHAVE_F : CHAVE_M, D0);
  }
  function apagarPausa() { const D0 = salvos(); delete D0.pausa; gravar(FG() ? CHAVE_F : CHAVE_M, D0); }
  const placarPausa = (P) => { const pl = (P.ret && P.ret.estado && P.ret.estado.placar) || [0, 0]; return P.J.casa ? pl : [pl[1], pl[0]]; };   // [casa, fora]
  // (9.6.4) OS TIMES DE UM TORNEIO, MONTADOS SEMPRE NA MESMA ORDEM: os nomes dos jogadores são os mesmos ao criar e ao reabrir, seja o que for que ele tenha aberto antes. É a ordem em que a tela de escolha
  //   os montava, para os torneios já salvos voltarem com os nomes de quando nasceram. Chame antes de mostrar qualquer time do torneio; quem chama o modoTorneio devolve os elencos de antes (comElencos)
  function elencosDo(tipo, S, div) {
    if (!SBD.montarElencos) return; const fora = (P) => timesDiv('FORA').filter((k) => TD(k).pais === P);
    const L = tipo === 'camp' ? timesDiv(div || (S && S.div) || 'A') : tipo === 'copa' ? timesDiv('A').concat(timesDiv('B')) : tipo === 'champ' ? Object.keys(COTA_CHAMP).flatMap(timesDiv).concat(FG() ? timesDiv('FORA') : [])
      : tipo === 'liberta' ? Object.values(LIGA_PAIS).flatMap(timesDiv).concat(FG() ? ['EC', 'PY', 'PE', 'UY', 'VE'].flatMap(fora) : []) : tipo === 'mundial' ? (SELM ? SELM.LISTA48.filter((t) => t.conf === 'CONMEBOL').sort((x, y) => y.ov - x.ov).map((t) => t.k).concat(SELM.SEDES.map((x) => x[0]), timesCopa()) : []) : ehSel(tipo) || tipo === 'elims' ? (SELM ? SELM.LISTA.map((t) => t.k) : [])
      : timesDiv('A').concat(GRUPOS_EU().concat(GRUPOS_SUL()).flatMap((g) => g.times), timesDiv('FORA'));
    SBD.montarElencos(Array.from(new Set(L.concat((S && S.times) || []))));
  }
  async function comElencos(fn) { const f = SBD.fotoElencos ? SBD.fotoElencos() : null; try { return await fn(); } finally { if (f) SBD.porElencos(f); } }
  async function modoTorneio(tipo) {
    if (ehMC(tipo) && !(await garantirMC(tipo))) return;   // (9.4.0)
    let S = salvos()[tipo];
    if (S && S.v === 1) {
      const resumo = ehMC(tipo) ? MLv.resumo(S) : tipo === 'camp' ? Tf('{0} · {1} · rodada {2} de {3}', T(nomeDiv(S.div)), nomeT(S.nosso), Math.min(S.r + 1, S.rod.length), S.rod.length) : tipo === 'champ' ? T(NOME_CHAMP) + ' · ' + nomeT(S.nosso) + ' · ' + faseChamp(S) : tipo === 'liberta' ? T(NOME_LIB) + ' · ' + nomeT(S.nosso) + ' · ' + faseLib(S) : ehSel(tipo) ? T(nomeSel(tipo)) + ' · ' + nomeT(S.nosso) + ' · ' + T(SELM ? SELM.copa.nomeFase(S.C) : '') : T(nomeCopaP(S.pais)) + ' · ' + Tf('{0} · {1}', nomeT(S.nosso), S.fim ? T('encerrada') : faseNome(S));
      const el = tela('<div class="lvCaixa' + (tipo === 'champ' ? ' champ' : tipo === 'liberta' ? ' liberta' : tipo === 'mundial' && window.CopaMundo ? ' mundial' : ehMC(tipo) ? ' ' + tipo : '') + '">' + topo(T(tipo === 'camp' ? 'Campeonato salvo' : 'Copa salva')) + '<p class="lvMsg">' + escH(T('Você tem um jogo salvo. Quer continuar ou começar um novo?')) + '</p>' +
        '<div class="lvCard"><h3><img src="' + urlT(S.nosso) + '" alt="">' + escH(resumo) + '</h3></div>' +
        '<div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="cont">' + escH(T('Continuar')) + ' ▶</button><button type="button" class="pxBtn" data-a="novo">' + escH(T('Começar um novo')) + '</button></div></div>');
      const r = await escolha(el);
      if (r.a === 'voltar') return;
      if (r.a === 'novo') { if (!(await confirmar(T('Começar um novo?'), T('O jogo salvo será apagado. Tem certeza?'), T('Sim, começar um novo'), T('Não')))) return modoTorneio(tipo); S = null; }
    } else S = null;
    elencosDo(tipo, S);
    if (ehMC(tipo)) { if (!S) S = await MLv.comecar(tipo); return S ? MLv.hub(S) : undefined; }   // (9.4.0)
    if (!S && ehSel(tipo)) {                                              // (8.0.33); (9.9.0) os quatro torneios de seleções
      if (!SELM) return; const TS = tipo === 'mundial' ? (FG() ? timesCopa() : SELM.LISTA.map((t) => t.k)) : tipo === 'euro' ? SELM.LISTA.filter((t) => t.conf === 'UEFA').map((t) => t.k) : timesSel(tipo), subS = tipo === 'mundial' ? 'As 48 seleções: 12 grupos de 4; os 2 primeiros e os 8 melhores terceiros vão aos 16 avos de final.' : DESC_SEL[tipo];
      const ET = await telasNovas(), k = ET ? await ET.um({ lista: 'sel', times: TS, titulo: 'Escolha a sua seleção', sub: subS }) : await escolherTime(T('Escolha a sua seleção'), GRUPOS_SEL().map((g) => ({ nome: g.nome, times: g.times.filter((k) => TS.includes(k)) })), null, T(subS));
      if (!k) return;
      const el = tela('<div class="lvCaixa">' + topo(T('O país-sede')) + '<p class="lvSub">' + escH(T('A Copa acontece nos estádios dos clubes do país-sede. A seleção da casa é a cabeça do grupo A.')) + '</p><div class="lvTimes">' +
        '<button type="button" class="pxBtn lvTime" data-k="__sorteio"><b>' + escH(T('Sortear')) + '</b></button>' + (tipo === 'mundial' ? SELM.SEDES.map((x) => x[0]) : SELM.SEDES_DE[tipo]).map((sk) => cartaoTime(sk)).join('') + '</div></div>');
      const r = await escolha(el); if (r.a === 'voltar' || !r.k) return;
      const sede = r.k === '__sorteio' ? (tipo === 'mundial' ? SELM.sortearSede() : SELM.SEDES_DE[tipo][Math.floor(Math.random() * SELM.SEDES_DE[tipo].length)]) : r.k;
      S = novoMundial(k, sede, tipo); salvar(tipo, S); elencosDo(tipo, S);   // (9.9.0) os elencos já na ordem em que voltam ao reabrir
      await telaSorteioMundial(S);
      return hubMundial(S);
    }
    if (!S && tipo === 'liberta') {
      const k = await escolherFrente('liberta', null, [{ nome: NOME_DIV.A, times: timesDiv('A') }].concat(GRUPOS_SUL()),
        ('44 times do Brasil, da Argentina, da Colômbia, do Chile e da Bolívia (o seu sempre entra). Os mais fortes de cada país vão direto aos grupos; os outros começam nas fases prévias.'));
      if (!k) return;
      S = novaLiberta(k); salvar(tipo, S);
      return hubLib(S);
    }
    if (!S && tipo === 'champ') {
      const k = await escolherFrente('champ', null, GRUPOS_EU().sort((x, y) => ['Liga Inglesa', 'Liga Espanhola', 'Liga Italiana', 'Liga Alemã', 'Liga Francesa'].indexOf(x.nome) - ['Liga Inglesa', 'Liga Espanhola', 'Liga Italiana', 'Liga Alemã', 'Liga Francesa'].indexOf(y.nome)),
        ('36 times das cinco grandes ligas (o seu sempre entra). Os potes saem pela força de cada time.'));
      if (!k) return;
      S = novaChamp(k); salvar(tipo, S);
      await telaSorteio(S);
      return hubChamp(S);
    }
    if (!S) {
      // o país (Brasil; no campeonato, também Espanha e Inglaterra: 7.5.2), a liga, o formato e o time
      const bPais = (a, nome, desc, off) => '<button type="button" class="pxBtn lvTipo" ' + (off ? 'disabled' : 'data-a="' + a + '"') + '><b>' + escH(T(nome)) + '</b><small>' + escH(T(desc)) + '</small></button>';
      const el = tela('<div class="lvCaixa">' + topo(T('Escolha o país')) + '<div class="lvGrade">' + bPais('BR', 'Brasil', tipo === 'camp' ? (FG() ? T('Brasileirão A') + ' · ' + T('Brasileirão B') : 'Brasileirão A e Brasileirão B') : 'Copa do Brasil') +
        (tipo === 'camp' ? bPais('ES', 'Espanha', 'Liga Espanhola: 20 times, a elite do país') + bPais('EN', 'Inglaterra', 'Liga Inglesa: 20 times, a elite do país') +
          bPais('IT', 'Itália', 'Liga Italiana: 20 times, a elite do país') + bPais('DE', 'Alemanha', 'Liga Alemã: 18 times, a elite do país') + bPais('FR', 'França', 'Liga Francesa: 18 times, a elite do país') +
          bPais('AR', 'Argentina', 'Liga Argentina: 30 times, a elite do país') + bPais('CO', 'Colômbia', 'Liga Colombiana: 20 times, a elite do país') +
          bPais('CL', 'Chile', 'Liga Chilena: 16 times, a elite do país') + bPais('BO', 'Bolívia', 'Liga Boliviana: 16 times, a elite do país')
          : ['ES', 'EN', 'IT', 'DE', 'FR', 'AR', 'CO', 'CL', 'BO'].map((p) => bPais(p, window.MundoFJS && window.MundoFJS.NOME_PAIS ? window.MundoFJS.NOME_PAIS[p] : p, nomeCopaP(p))).join('')) + '</div></div>');   // (9.9.0) as copas dos outros países
      const pais = (await escolha(el)).a;
      if (pais !== 'BR' && !(europa(pais) || sulAm(pais))) return;
      if (tipo === 'camp') {
        let div = pais;
        if (pais === 'BR') {
          const e2 = tela('<div class="lvCaixa">' + topo(T('Escolha o campeonato')) + '<div class="lvGrade">' +
            '<button type="button" class="pxBtn lvTipo" data-a="A"><b>' + escH(T('Brasileirão A')) + '</b><small>' + escH(T('Os 20 melhores do país')) + '</small></button>' +
            '<button type="button" class="pxBtn lvTipo" data-a="B"><b>' + escH(T('Brasileirão B')) + '</b><small>' + escH(FG() ? Tf('{0} times brigando pelo acesso', timesDiv('B').length) : T('20 times brigando pelo acesso')) + '</small></button></div></div>');
          div = (await escolha(e2)).a; if (div !== 'A' && div !== 'B') return;
        }
        if (pais !== 'BR') {                                             // (8.1.14) a 1ª ou a 2ª divisão de cada país
          const e2 = tela('<div class="lvCaixa">' + topo(T('Escolha o campeonato')) + '<div class="lvGrade">' + [pais, pais + '2'].map((d) => '<button type="button" class="pxBtn lvTipo" data-a="' + d + '"><b>' + escH(T(nomeDiv(d))) + '</b><small>' + escH(Tf(d === pais ? '{0} times: a elite do país' : '{0} times brigando pelo acesso', timesDiv(d).length)) + '</small></button>').join('') + '</div></div>');
          div = (await escolha(e2)).a; if (div !== pais && div !== pais + '2') return;
        }
        const nR = (temZonas(div) ? timesDiv(div).length / 2 : timesDiv(div).length) - 1;
        const e3 = tela('<div class="lvCaixa">' + topo(T('Formato')) + '<div class="lvGrade">' +
          '<button type="button" class="pxBtn lvTipo" data-a="rapido"><b>' + escH(T('Rápido')) + '</b><small>' + escH(Tf('{0} rodadas: todos se enfrentam uma vez', nR)) + '</small></button>' +
          '<button type="button" class="pxBtn lvTipo" data-a="padrao"><b>' + escH(T('Padrão')) + '</b><small>' + escH(Tf(FG() ? '{0} rodadas: turno e returno' : '{0} rodadas: turno e returno, como o de verdade', nR * 2)) + '</small></button></div></div>');
        const fmt = (await escolha(e3)).a; if (fmt !== 'rapido' && fmt !== 'padrao') return;
        elencosDo('camp', null, div);
        const k = await escolherFrente('camp', div, [{ nome: nomeDiv(div), times: timesDiv(div) }]); if (!k) return;
        S = novoCampeonato(div, fmt, k);
      } else {
        const k = pais === 'BR' ? await escolherFrente('copa', null, GRUPOS_BR(), '32 times: os 20 do Brasileirão A e os 12 melhores do Brasileirão B (o seu sempre entra).')
          : await escolherFrente('copa', pais, [pais, pais + '2'].map((d) => ({ nome: nomeDiv(d), times: timesDiv(d) })), Tf('{0} times: os da 1ª divisão e os melhores da 2ª (o seu sempre entra).', tamCopa(pais))); if (!k) return;
        S = novaCopa(k, pais);
      }
      salvar(tipo, S); if (tipo === 'copa' && S.pais !== 'BR') elencosDo(tipo, S);   // (9.9.0) os elencos dos times de fora na ordem em que voltam ao reabrir (na Copa do Brasil já era)
    }
    return tipo === 'camp' ? hubCamp(S) : tipo === 'champ' ? hubChamp(S) : tipo === 'liberta' ? hubLib(S) : ehSel(tipo) ? hubMundial(S) : hubCopa(S);
  }
  // (9.4.0, pedido do Herick) OS MUNDIAIS DE CLUBES (mundialLivre.js): 'inter' e 'mclub'
  //   (9.9.0) e as eliminatórias (elimLivre.js), pelo mesmo caminho: o MLv entrega a chamada a quem é do tipo do torneio
  const ehMC = (t) => t === 'inter' || t === 'mclub' || t === 'elims'; let MLv = null, MLc = null, MLe = null;
  const DESC_SEL = {
    euro: XM('24 seleções da Europa: 6 grupos de 4, os 2 primeiros e os 4 melhores terceiros vão às oitavas. Fica salva.', '24 European teams: 6 groups of 4, the top 2 and the 4 best third-placed go to the round of 16. It is saved.', '24 selecciones de Europa: 6 grupos de 4, los 2 primeros y los 4 mejores terceros van a octavos. Se guarda.', '24 nazionali europee: 6 gironi da 4, le prime 2 e le 4 migliori terze vanno agli ottavi. Resta salvata.', '24 sélections d’Europe : 6 groupes de 4, les 2 premières et les 4 meilleures troisièmes vont en huitièmes. Sauvegardé.'),
    america: XM('As 10 da América do Sul e 6 convidadas: 4 grupos de 4, os 2 primeiros vão às quartas. Fica salva.', 'The 10 South American teams and 6 guests: 4 groups of 4, the top 2 go to the quarter-finals. It is saved.', 'Las 10 de Sudamérica y 6 invitadas: 4 grupos de 4, los 2 primeros van a cuartos. Se guarda.', 'Le 10 sudamericane e 6 invitate: 4 gironi da 4, le prime 2 vanno ai quarti. Resta salvata.', 'Les 10 d’Amérique du Sud et 6 invitées : 4 groupes de 4, les 2 premières vont en quarts. Sauvegardé.'),
    ouro: XM('12 seleções da América do Norte: 3 grupos de 4, os 2 primeiros e os 2 melhores terceiros vão às quartas. Fica salva.', '12 North American teams: 3 groups of 4, the top 2 and the 2 best third-placed go to the quarter-finals. It is saved.', '12 selecciones de Norteamérica: 3 grupos de 4, los 2 primeros y los 2 mejores terceros van a cuartos. Se guarda.', '12 nazionali nordamericane: 3 gironi da 4, le prime 2 e le 2 migliori terze vanno ai quarti. Resta salvata.', '12 sélections d’Amérique du Nord : 3 groupes de 4, les 2 premières et les 2 meilleures troisièmes vont en quarts. Sauvegardé.'),
    elims: XM('O caminho até a Copa do Mundo no continente da sua seleção, com a repescagem. Quem passa pode jogar a Copa. Fica salva.', 'The road to the World Cup in your team’s continent, play-off included. Qualify and you can play the World Cup. It is saved.', 'El camino al Mundial en el continente de tu selección, con el repechaje. Si pasas, puedes jugar el Mundial. Se guarda.', 'La strada verso i Mondiali nel continente della tua nazionale, con lo spareggio. Chi passa può giocare i Mondiali. Resta salvata.', 'La route du Mondial sur le continent de ta sélection, barrages compris. Qualifiée, tu peux jouer le Mondial. Sauvegardé.'),
  };
  async function garantirMC(tipo) {
    if (!MLv) { const de = (x) => ((x && x.tipo) || x) === 'elims' ? MLe : MLc; MLv = {}; MLv._novo = (k) => MLe.novo(k); for (const f of ['resumo', 'comecar', 'hub', 'jogo', 'registrar', 'extra', 'verTabela', 'nomeDe', 'galaT', 'campanha', 'final', 'trofeu', 'desc']) MLv[f] = (...a) => de(a[0])[f](...a); MLv.saudacao = () => MLc.saudacao(); }
    if (tipo === 'elims') {
      if (MLe) return MLv; const mE = await Fases.carregar('elimLivre'); if (!mE || !SELM || !SELM.EL) return null;
      MLe = mE.criar({ T, Tf, escH, tela, topo, escolha, urlT, nomeT, siglaT, SBD, SM: SELM, fem: FG, simularJogo, salvar, pausa, escolherTime, telasNovas, nomeEstadio, jogarDoTorneio, modoTorneio, verArtilharia, verDesfalques, gruposSel: GRUPOS_SEL,
        copaCom: async (k, times, pergunta) => { if (salvos().mundial && !salvos().mundial.fim && !(await confirmar(T(NOME_MUNDIAL), pergunta, T('Sim, começar um novo'), T('Não')))) return false; { const p = pausa(); if (p && p.tipo === 'mundial') apagarPausa(); } const fora = times ? SELM.SEDES.map((x) => x[0]).filter((x) => !times.includes(x)) : [], C = novoMundial(k, SELM.sortearSede(null, fora.length < SELM.SEDES.length ? fora : []), 'mundial', times); /* (9.9.0) a sede é uma das classificadas */ salvar('mundial', C); elencosDo('mundial', C); await telaSorteioMundial(C); await hubMundial(C); return true; } });
      return MLv;
    }
    if (MLc) return MLv; const mod = await Fases.carregar('mundialLivre'); if (!window.TemaInter) await Fases.carregar('mundialTema'); if (!mod) return null;
    MLc = mod.criar({ T, Tf, escH, tela, topo, topoMC, escolha, urlT, nomeT, siglaT, estrelasT, SBD, fem: FG, mundo: mundoLivre, simularJogo, salvar, pausa, escolherTime, telasNovas, nomeEstadio, jogarDoTorneio, fimDoTorneio, modoTorneio, verArtilharia, verDesfalques,
      ligaDoPais: (p) => (p === 'BR' ? timesDiv('A') : europa(p) || sulAm(p) ? timesDiv(p) : null), ligasDe: (c) => (c === 'eu' ? ['ES', 'EN', 'IT', 'DE', 'FR'] : ['A'].concat(LIGAS_SUL)).flatMap(timesDiv), grupos: () => [{ nome: 'Brasileirão A', times: timesDiv('A') }].concat(GRUPOS_EU(), GRUPOS_SUL(), GRUPOS_CONT()) });
    return MLv;
  }
  const verTabela = async (S) => { if (ehMC(S.tipo)) return MLv.verTabela(S); if (ehSel(S.tipo)) return verTabelaMundial(S); if (S.tipo === 'champ') return verTabelaChamp(S); if (S.tipo === 'liberta') return verTabelaLib(S); const chaveMM = S.tipo === 'camp' && S.ko && S.ko.length ? htmlKO(S) : ''; const el = tela('<div class="lvCaixa">' + topo(T(S.tipo === 'camp' ? 'Classificação' : 'Chave da copa')) + (S.tipo === 'camp' ? chaveMM + htmlTabela(S) : htmlChave(S)) + '</div>'); await escolha(el); };
  async function verArtilharia(S) {
    const L = (c) => artilharia(S, c, 10).map((x, i) => '<li' + (x.n === VOCE ? ' class="nos"' : '') + '><span>' + (i + 1) + '. ' + escH(nomeJog(S, x.n)) + ' <small>(' + escH(siglaT(x.k)) + ')</small></span><b>' + (c === 'a' ? x.a : x.g) + '</b></li>').join('') || '<li><span>—</span></li>';
    const el = tela('<div class="lvCaixa">' + topo(T('Artilharia')) + '<div class="lvOpc"><div class="lvCard"><h3>' + escH(T('Gols')) + '</h3><ul class="lvLista">' + L('g') + '</ul></div><div class="lvCard"><h3>' + escH(T('Assistências')) + '</h3><ul class="lvLista">' + L('a') + '</ul></div></div><div class="lvCard"><h3>' + escH(T('Goleiros')) + '</h3><ul class="lvLista">' + (goleirosDe(S, 1, 8).map((x, i) => '<li' + (x.n === VOCE ? ' class="nos"' : '') + '><span>' + (i + 1) + '. ' + escH(nomeJog(S, x.n)) + ' <small>(' + escH(siglaT(x.k)) + ')</small></span><span>' + escH(Tf('{0} jogos sem sofrer gol', x.sg)) + ' · ' + escH(Tf('{0} defesas', x.df)) + '</span></li>').join('') || '<li><span>—</span></li>') + '</ul></div></div>');
    await escolha(el);
  }
  async function verDesfalques(S, adv) {
    const el = tela('<div class="lvCaixa">' + topo(T('Cartões e desfalques')) + '<p class="lvSub">' + escH(T('3 amarelos ou 1 vermelho: 1 jogo de suspensão. Lesão: fora pelos jogos indicados.')) + '</p><div class="lvOpc">' + cardDesfalques(S.nosso, S) + (adv ? cardDesfalques(adv, S) : '') + '</div></div>');
    await escolha(el);
  }
  // o seu jogo de hoje (do campeonato ou da copa) no formato J
  function jogoDeHoje(S) {
    if (ehMC(S.tipo)) return MLv.jogo(S);   // (9.4.0)
    if (ehSel(S.tipo)) return jogoMundial(S);   // (8.0.33)
    if (S.tipo === 'liberta') {
      const base = { a: S.nosso, campo: 'serieA', S, liberta: true, tema: 'liberta', telao: T('LIBERTADORES') };
      if (S.fase === 'grupos') {
        const g = jogoLibNosso(S); if (!g || S.fora) return null;
        const casa = g.c === S.nosso, L = LETRAS[g.g];
        return Object.assign(base, { b: casa ? g.f : g.c, casa, neutro: !!S.fem, modelo: S.fem ? estSede(S, S.r + g.g) : modeloCasa(g.c), rodada: S.r, g, fogos: false,
          comp: { tipo: 'liga', nome: T(NOME_LIB), rodada: S.r + 1, fase: Tf('Grupo {0}', L), mataMata: false }, info: Tf('Grupo {0} · rodada {1} de {2}', L, S.r + 1, rodLib(S)) });
      }
      const t = tieNosso(S); if (!t || S.fora) return null; if (S.fem && !t.neutro) t.neutro = estSede(S, rodadaKO(S).ties.indexOf(t));   // (8.23.0) tudo na sede, em jogo único
      const R = rodadaKO(S), fin = umJogoSo(S, R), mand = fin ? t.a : S.perna === 0 ? t.b : t.a, fase = T(FASES_LIB[R.id]);
      const ida = !fin && S.perna === 1 && t.ida ? (t.a === S.nosso ? [t.ida[0], t.ida[1]] : [t.ida[1], t.ida[0]]) : null;
      return Object.assign(base, { b: t.a === S.nosso ? t.b : t.a, casa: mand === S.nosso, neutro: fin, modelo: fin ? t.neutro : modeloCasa(mand), rodada: 6 + S.ko.length * 2 + S.perna, tie: t,
        fogos: R.id === 'final' || R.id === 'sf', comp: { tipo: 'copa', nome: T(NOME_LIB), rodada: 0, fase, mataMata: true, prorroga: prKO(S, R), jogo: fin ? 'unico' : S.perna === 0 ? 'ida' : 'volta', placarIda: ida },
        info: fin ? fase : fase + ' · ' + T(S.perna === 0 ? 'Ida' : 'Volta') });
    }
    if (S.tipo === 'champ') {
      const base = { a: S.nosso, campo: 'serieA', S, champ: true, telao: T('CAMPEÕES') };
      if (S.fase === 'liga') {
        const g = jogoChampNosso(S); if (!g) return null;
        const casa = g.c === S.nosso;
        return Object.assign(base, { b: casa ? g.f : g.c, casa, modelo: modeloCasa(g.c), rodada: S.r, g, fogos: false,
          comp: { tipo: 'liga', nome: T(NOME_CHAMP), rodada: S.r + 1, fase: T('Fase de liga'), mataMata: false }, info: Tf('Fase de liga · rodada {0} de {1}', S.r + 1, diasChamp(S)) });
      }
      const t = tieNosso(S); if (!t || S.fora) return null;
      const R = rodadaKO(S), fin = R.id === 'final', mand = fin ? t.a : S.perna === 0 ? t.b : t.a, fase = T(FASES_KO[R.id]);
      const ida = !fin && S.perna === 1 && t.ida ? (t.a === S.nosso ? [t.ida[0], t.ida[1]] : [t.ida[1], t.ida[0]]) : null;
      return Object.assign(base, { b: t.a === S.nosso ? t.b : t.a, casa: mand === S.nosso, neutro: fin, modelo: fin ? t.neutro : modeloCasa(mand), rodada: 8 + S.ko.length * 2 + S.perna, tie: t,
        fogos: fin || R.id === 'sf', comp: { tipo: 'copa', nome: T(NOME_CHAMP), rodada: 0, fase, mataMata: true, prorroga: prKO(S, R), jogo: fin ? 'unico' : S.perna === 0 ? 'ida' : 'volta', placarIda: ida },
        info: fin ? fase : fase + ' · ' + T(S.perna === 0 ? 'Ida' : 'Volta') });
    }
    if (S.tipo === 'camp' && S.fase === 'mm') {                          // (8.23.0) o mata-mata do título
      const t = tieNosso(S); if (!t || S.fora) return null;
      const R = rodadaKO(S), um = umJogoSo(S, R), mand = um ? t.a : S.perna === 0 ? t.b : t.a, fase = T(FASES_KO[R.id]), ult = R.id === 'final' && (um || S.perna === 1);
      const ida = !um && S.perna === 1 && t.ida ? (t.a === S.nosso ? [t.ida[0], t.ida[1]] : [t.ida[1], t.ida[0]]) : null;
      return { a: S.nosso, S, campo: 'serieA', b: t.a === S.nosso ? t.b : t.a, casa: mand === S.nosso, neutro: !!t.neutro, modelo: t.neutro || modeloCasa(mand), rodada: S.rod.length + S.ko.length * 2 + S.perna, tie: t, fogos: ult,
        comp: { tipo: 'copa', nome: T(nomeDiv(S.div)), rodada: 0, fase, mataMata: true, prorroga: prKO(S, R), jogo: um ? 'unico' : S.perna === 0 ? 'ida' : 'volta', placarIda: ida }, info: T('Mata-mata do título') + ' · ' + (um ? fase : fase + ' · ' + T(S.perna === 0 ? 'Ida' : 'Volta')) };
    }
    if (S.tipo === 'camp') {
      const j = jogoDoNosso(S, S.r); if (!j) return null;
      const casa = j.c === S.nosso, adv = casa ? j.f : j.c, mand = j.c;
      return { a: S.nosso, b: adv, casa, campo: 'serieA', modelo: modeloCasa(mand), rodada: S.r, S, fogos: S.r === S.rod.length - 1,
        comp: { tipo: 'liga', nome: T(nomeDiv(S.div)), rodada: S.r + 1, fase: '', mataMata: false }, info: Tf('Rodada {0} de {1}', S.r + 1, S.rod.length) };
    }
    const g = jogoCopaNosso(S); if (!g) return null;
    const casa = g.c === S.nosso, adv = casa ? g.f : g.c, fin = S.fases[S.fases.length - 1].length === 1;
    return { a: S.nosso, b: adv, casa, neutro: !!g.neutro, campo: 'serieA', modelo: g.neutro || modeloCasa(g.c), rodada: S.fases.length + 1, S, fogos: fin, g,
      comp: { tipo: 'copa', nome: T(nomeCopaP(S.pais)), rodada: 0, fase: faseNome(S), mataMata: true, prorroga: prCopa(S) }, info: faseNome(S) };
  }
  async function jogarDoTorneio(S, tipo) {
    const J0 = jogoDeHoje(S); if (!J0) return;
    const PZ = pausa(), retoma = PZ && PZ.tipo === tipo && PZ.J && PZ.J.a === J0.a && PZ.J.b === J0.b ? PZ : null;   // (7.4.10) o jogo salvo no intervalo
    if (PZ && PZ.tipo === tipo && !retoma) apagarPausa();                     // (o jogo salvo não é mais o de hoje)
    const fora = retoma ? null : foraDe(S, S.nosso).find((x) => x.n === VOCE);
    const cfg = Object.assign(cfgSalva(), { estadio: 'casa' });
    const res = retoma ? { cfg: retoma.J.cfg, kits: retoma.J.kits } : await confronto(Object.assign({}, J0, { cfg, volta: J0.comp,   /* (9.2.0) o placar da ida, para a linha do agregado */ comp: J0.comp.nome + (J0.comp.fase ? ' · ' + J0.comp.fase : ''), estadio: nomeEstadio(J0.modelo) + (J0.neutro ? ' (' + T('neutro') + ')' : ''), tabela: () => verTabela(S), tabelaNome: tipo === 'camp' ? 'Classificação' : tipo === 'champ' || tipo === 'liberta' ? 'Tabela' : 'Chave' }));
    if (!res) return;
    const J = Object.assign({}, J0, { cfg: res.cfg, kits: res.kits, cenas: res.cenas }); S.voceNome = voceDe(res.cfg).nome;
    let placarCF, r = null;
    if (fora) {
      await preto(true, 300);
      placarCF = await jogoSemVoce(J, Tf('Você está {0}: o jogo vai ser simulado. Acompanhe o placar.', motivoTxt(fora)));
      // o placar do "jogo sem você" vale: a súmula e os cartões simulados dos dois (quem estava suspenso cumpre o jogo)
      const kc = J.casa ? J.a : J.b, kf = J.casa ? J.b : J.a;
      sumulaSimulada(S, kc, placarCF[0], placarCF[1]); sumulaSimulada(S, kf, placarCF[1], placarCF[0]);
      fecharFichas(S, kc, cartoesSimulados(S, kc)); fecharFichas(S, kf, cartoesSimulados(S, kf));
      if (tipo === 'camp' && S.fase === 'mm') registrarChamp(S, J, placarCF, null);
      else if (tipo === 'camp') { const i = S.times.indexOf(S.nosso), g = S.rod[S.r].find((x) => x[0] === i || x[1] === i); g[2] = placarCF[0]; g[3] = placarCF[1]; fecharRodada(S, S.r, null); }
      else if (tipo === 'champ' || tipo === 'liberta') registrarChamp(S, J, placarCF, null);
      else if (ehMC(tipo)) MLv.registrar(S, J, placarCF, null);
      else if (ehSel(tipo)) registrarMundial(S, J, placarCF, null);
      else { const g = J.g; g.gc = placarCF[0]; g.gf = placarCF[1]; if (g.gc === g.gf) g.pen = SBD._t.penaltis(g.c, g.f); J.pen = g.pen; fecharFaseCopa(S); }
    } else {
      if (retoma) apagarPausa();
      r = await jogar(J, retoma ? retoma.ret : null);
      if (r && r.salvo) { guardarPausa(tipo, J, r.salvo); await avisoSalvo(); return; }   // (7.4.10) salvou no intervalo: o campeonato fica parado neste jogo
      if (!r) { placarCF = SBD._t.simularPlacar(J.casa ? J.a : J.b, J.casa ? J.b : J.a, 1, 1); }
      else placarCF = J.casa ? [r.placar[0], r.placar[1]] : [r.placar[1], r.placar[0]];
      if (r) {
        sumulaJogada(S, [J.a, J.b], r);
        for (let t = 0; t < 2; t++) fecharFichas(S, t ? J.b : J.a, (r.jogaram || []).filter((p) => p.time === t && (p.amarelo || p.vermelho || p.lesao)).map((p) => ({ n: p.nome, amarelo: p.amarelo, vermelho: p.vermelho, lesao: p.lesao })));
      }
      S.jogosNosso++;
      if (tipo === 'camp' && S.fase === 'mm') registrarChamp(S, J, placarCF, r && r.penaltis ? r.penaltis : null);
      else if (tipo === 'camp') fecharRodada(S, S.r, placarCF);
      else if (tipo === 'champ' || tipo === 'liberta') registrarChamp(S, J, placarCF, r && r.penaltis ? r.penaltis : null);
      else if (ehMC(tipo)) MLv.registrar(S, J, placarCF, r && r.penaltis ? r.penaltis : null);
      else if (ehSel(tipo)) registrarMundial(S, J, placarCF, r && r.penaltis ? r.penaltis : null);
      else { const g = J.g; g.gc = placarCF[0]; g.gf = placarCF[1]; if (r && r.penaltis) g.pen = J.casa ? r.penaltis.slice() : [r.penaltis[1], r.penaltis[0]]; else if (g.gc === g.gf) g.pen = SBD._t.penaltis(g.c, g.f); J.pen = g.pen; fecharFaseCopa(S); }
    }
    S.hist.push({ c: J.casa ? J.a : J.b, f: J.casa ? J.b : J.a, gc: placarCF[0], gf: placarCF[1], pen: J.pen || null });
    salvar(tipo, S);
    // o que aconteceu na rodada / na copa e quem vai ficar fora no próximo jogo
    let extra = '';
    if (tipo === 'camp' && J.tie) {                                       // (8.23.0) um jogo do mata-mata do título
      const f = J.tieFim, nos = f ? (J.tie.a === S.nosso ? f.ag : [f.ag[1], f.ag[0]]) : null, ida = J.comp.jogo !== 'unico';
      extra = '<div class="lvCard"><h3>' + escH(T('Mata-mata do título') + ' · ' + J.comp.fase) + '</h3><p>' + escH(!f ? T('Jogo de ida: a decisão fica para a volta.') : (ida ? Tf('Agregado {0} x {1}', nos[0], nos[1]) + ' · ' : '') + (S.campeao === S.nosso ? T('CAMPEÕES!') : f.venc === S.nosso ? T('Classificados para a próxima fase!') : T(f.fase === 'final' ? 'Vice-campeãs.' : 'Fim do mata-mata para vocês.'))) + '</p></div>';
    } else if (tipo === 'camp') {
      const cl = classificacao(S), pos = cl.findIndex((x) => x.k === S.nosso) + 1;
      extra = '<div class="lvCard"><h3>' + escH(Tf('A rodada · você está em {0}º ({1} pts)', pos, cl[pos - 1].p)) + '</h3>' + htmlRodada(S, S.r - 1) + '</div>';
      if (S.tit && S.posLiga) extra += '<div class="lvCard"><h3>' + escH(T('Mata-mata do título')) + '</h3><p>' + escH(T(S.posLiga[S.nosso] <= S.tit.n ? 'Classificadas para o mata-mata do título!' : 'Ficamos fora do mata-mata do título.')) + '</p></div>';
    } else if (ehMC(tipo)) {
      extra = MLv.extra(S, J);
    } else if (ehSel(tipo)) {
      extra = extraMundial(S, J);
    } else if (tipo === 'liberta') {
      if (J.g) {
        const gi = J.g.g, cl = tabelaGrupo(S, gi), pos = cl.findIndex((x) => x.k === S.nosso) + 1, dia = J.rodada;
        extra = htmlGrupo(S, gi) + '<div class="lvCard"><h3>' + escH(Tf('A rodada · você está em {0}º ({1} pts)', pos, cl[pos - 1].p)) + '</h3>' + S.jogos.filter((g) => g.d === dia && g.g === gi).map((g) => linhaJogo(S, g.c, g.f, g.gc, g.gf)).join('') + '</div>' +
          (S.posGrupo ? '<div class="lvCard"><h3>' + escH(T('Fase de grupos')) + '</h3><p>' + escH(S.posGrupo[S.nosso] <= 2 ? T(S.fem ? 'Classificadas para as quartas de final!' : 'Classificados para as oitavas de final!') : T('Eliminados na fase de grupos.')) + '</p></div>' : '');
      } else {
        const f = J.tieFim, nos = f ? (J.tie.a === S.nosso ? f.ag : [f.ag[1], f.ag[0]]) : null;
        extra = '<div class="lvCard"><h3>' + escH(T(NOME_LIB) + ' · ' + J.comp.fase) + '</h3><p>' + escH(!f ? T('Jogo de ida: a decisão fica para a volta.') : (f.fase !== 'final' && !S.unico ? Tf('Agregado {0} x {1}', nos[0], nos[1]) + ' · ' : '') + (S.campeao === S.nosso ? T('CAMPEÕES!') : f.venc === S.nosso ? T(f.fase === 'f3' ? 'Classificados para a fase de grupos!' : 'Classificados para a próxima fase!') : T('Eliminados da copa.'))) + '</p></div>';
      }
    } else if (tipo === 'champ') {
      if (J.g) {
        const cl = tabelaChamp(S), pos = cl.findIndex((x) => x.k === S.nosso) + 1, dia = J.rodada;
        extra = '<div class="lvCard"><h3>' + escH(Tf('A rodada · você está em {0}º ({1} pts)', pos, cl[pos - 1].p)) + '</h3>' + S.jogos.filter((g) => g.d === dia).map((g) => linhaJogo(S, g.c, g.f, g.gc, g.gf)).join('') + '</div>' +
          (S.fase === 'ko' ? '<div class="lvCard"><h3>' + escH(T('Fase de liga')) + '</h3><p>' + escH(S.posLiga[S.nosso] <= diretosChamp(S) ? T(S.fem ? 'Direto para as quartas de final!' : 'Direto para as oitavas de final!') : S.posLiga[S.nosso] <= dentroChamp(S) ? T('Classificados para o playoff!') : T('Eliminados da copa.')) + '</p></div>' : '');
      } else {
        const f = J.tieFim, nos = f ? (J.tie.a === S.nosso ? f.ag : [f.ag[1], f.ag[0]]) : null;
        extra = '<div class="lvCard"><h3>' + escH(T(NOME_CHAMP) + ' · ' + J.comp.fase) + '</h3><p>' + escH(!f ? T('Jogo de ida: a decisão fica para a volta.') : (f.fase !== 'final' ? Tf('Agregado {0} x {1}', nos[0], nos[1]) + ' · ' : '') + (S.campeao === S.nosso ? T('CAMPEÕES!') : f.venc === S.nosso ? T('Classificados para a próxima fase!') : T('Eliminados da copa.'))) + '</p></div>';
      }
    } else {
      extra = '<div class="lvCard"><h3>' + escH(T(nomeCopaP(S.pais))) + '</h3><p>' + escH(S.fora ? T('Eliminados da copa.') : S.campeao === S.nosso ? T('CAMPEÕES!') : T('Classificados para a próxima fase!')) + '</p></div>';
    }
    const novos = foraDe(S, S.nosso);
    if (novos.length) extra += '<div class="lvCard"><h3>' + escH(T('Desfalques para o próximo jogo')) + '</h3><ul class="lvLista">' + novos.map((x) => '<li' + (x.n === VOCE ? ' class="nos"' : '') + '><span>' + escH(nomeJog(S, x.n)) + '</span><span>' + escH(motivoTxt(x)) + '</span></li>').join('') + '</ul></div>';
    await telaResultado(J, placarCF, r, extra);
  }
  async function hubCamp(S) {
    for (;;) {
      if (S.fim) { const a = await fimDoTorneio(S, 'camp'); if (a === 'novo') { salvar('camp', null); return modoTorneio('camp'); } return; }
      const J = jogoDeHoje(S), cl = classificacao(S), iN = cl.findIndex((x) => x.k === S.nosso), pos = (cl[iN] && cl[iN].ps) || iN + 1;
      const adv = J ? J.b : null; if (!J && S.fase === 'mm') { S.fora = true; seguirSemNos(S); salvar('camp', S); if (!S.fim) return; continue; }   // (8.23.0)
      const el = tela('<div class="lvCaixa">' + topo(T(nomeDiv(S.div)) + ' · ' + nomeT(S.nosso)) +
        '<p class="lvSub">' + escH(S.fase === 'mm' ? (J ? J.info : T('Mata-mata do título')) + (J && J.tie && S.perna === 1 && J.tie.ida ? ' · ' + Tf('ida: {0} x {1}', J.comp.placarIda[0], J.comp.placarIda[1]) : '') : Tf('Rodada {0} de {1} · {2}º lugar · {3} pts', S.r + 1, S.rod.length, pos, cl[pos - 1].p)) + '</p>' +
        (J ? '<div class="lvCard"><h3>' + escH(T('Próximo jogo')) + '</h3><div class="lvVs"><div><img src="' + urlT(J.casa ? J.a : J.b) + '" alt=""><b>' + escH(nomeT(J.casa ? J.a : J.b)) + '</b><span class="lvTag' + (J.neutro ? ' neutro' : '') + '">' + escH(T(J.neutro ? 'NEUTRO' : 'CASA')) + '</span></div><div class="x">x</div><div><img src="' + urlT(J.casa ? J.b : J.a) + '" alt=""><b>' + escH(nomeT(J.casa ? J.b : J.a)) + '</b><span class="lvTag ' + (J.neutro ? 'neutro' : 'fora') + '">' + escH(T(J.neutro ? 'NEUTRO' : 'FORA')) + '</span></div></div><p style="text-align:center">' + escH(nomeEstadio(J.modelo)) + '</p></div>' : '') +
        '<div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="jogar">' + escH(T(pausa() && pausa().tipo === 'camp' ? 'Continuar o 2º tempo' : 'Próximo jogo')) + ' ▶</button></div>' +
        '<div class="lvBtns"><button type="button" class="pxBtn" data-a="tab">' + escH(T('Classificação')) + '</button><button type="button" class="pxBtn" data-a="rod">' + escH(T('Última rodada')) + '</button>' +
        '<button type="button" class="pxBtn" data-a="art">' + escH(T('Artilharia')) + '</button><button type="button" class="pxBtn" data-a="des">' + escH(T('Cartões e desfalques')) + '</button></div></div>');
      const r = await escolha(el);
      if (r.a === 'voltar') return;
      if (r.a === 'jogar') { await jogarDoTorneio(S, 'camp'); continue; }
      if (r.a === 'tab') await verTabela(S);
      if (r.a === 'art') await verArtilharia(S);
      if (r.a === 'des') await verDesfalques(S, adv);
      if (r.a === 'rod') { const e2 = tela('<div class="lvCaixa">' + topo(S.r ? Tf('Rodada {0}', S.r) : T('Última rodada')) + (S.r ? htmlRodada(S, S.r - 1) : '<p class="lvMsg">' + escH(T('Nenhuma rodada jogada ainda.')) + '</p>') + '</div>'); await escolha(e2); }
    }
  }
  async function hubCopa(S) {
    for (;;) {
      if (S.fim) { const a = await fimDoTorneio(S, 'copa'); if (a === 'novo') { salvar('copa', null); return modoTorneio('copa'); } return; }
      const J = jogoDeHoje(S);
      const el = tela('<div class="lvCaixa">' + topo(T(nomeCopaP(S.pais)) + ' · ' + nomeT(S.nosso)) + '<p class="lvSub">' + escH(faseNome(S)) + '</p>' +
        (J ? '<div class="lvCard"><h3>' + escH(T('Próximo jogo')) + '</h3><div class="lvVs"><div><img src="' + urlT(J.g.c) + '" alt=""><b>' + escH(nomeT(J.g.c)) + '</b><span class="lvTag' + (J.neutro ? ' neutro' : '') + '">' + escH(T(J.neutro ? 'NEUTRO' : 'CASA')) + '</span></div><div class="x">x</div><div><img src="' + urlT(J.g.f) + '" alt=""><b>' + escH(nomeT(J.g.f)) + '</b><span class="lvTag fora' + (J.neutro ? ' neutro' : '') + '">' + escH(T(J.neutro ? 'NEUTRO' : 'FORA')) + '</span></div></div><p style="text-align:center">' + escH(nomeEstadio(J.modelo)) + (J.neutro ? ' · ' + escH(T(S.fem && S.ko && (rodadaKO(S) || {}).id !== 'final' ? 'neutro' : 'final em campo neutro')) : '') + '</p></div>' : '') +
        '<div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="jogar">' + escH(T(pausa() && pausa().tipo === 'copa' ? 'Continuar o 2º tempo' : 'Próximo jogo')) + ' ▶</button></div>' +
        '<div class="lvBtns"><button type="button" class="pxBtn" data-a="tab">' + escH(T('Chave da copa')) + '</button><button type="button" class="pxBtn" data-a="art">' + escH(T('Artilharia')) + '</button><button type="button" class="pxBtn" data-a="des">' + escH(T('Cartões e desfalques')) + '</button></div></div>');
      const r = await escolha(el);
      if (r.a === 'voltar') return;
      if (r.a === 'jogar') { await jogarDoTorneio(S, 'copa'); continue; }
      if (r.a === 'tab') await verTabela(S);
      if (r.a === 'art') await verArtilharia(S);
      if (r.a === 'des') await verDesfalques(S, J && J.b);
    }
  }

  // ============================================================================================ O FIM: a festa do título, a noite dos prêmios e o resumo
  function jogadoresDaFesta(S, k, cfgU) {
    const vc = voceDe(cfgU), E = titularesDe(S, k), pos = cfgU.pos || 'FWD';
    let iu = E.findIndex((j) => j.pos === pos); if (iu < 0) iu = E.length - 1;
    const livres = [2, 3, 4, 5, 6, 7, 8, 10, 11, 9, 14, 15].filter((n) => n !== vc.numero);
    return E.map((j, i) => (i === iu ? Object.assign({ pele: '#946042', cabelo: '#1C140F', estilo: 0 }, vc.aparencia || {}, { numero: vc.numero, nomeCamisa: (vc.aparencia && vc.aparencia.nomeCamisa) || '', voce: true, gk: j.pos === 'GK' })
      : Object.assign({}, j, { numero: j.pos === 'GK' ? 1 : livres.shift(), gk: j.pos === 'GK' })));
  }
  // a tela de título do jogo (startScreen) volta depois de cada partida e cobriria a festa e a gala (que acontecem no 3D)
  function semTitulo() { const st = document.getElementById('startScreen'); if (st) st.hidden = true; }
  function lugarDoClube(k) { const t = TD(k) || {}; try { const M = mundoLivre(), L = M && M.lugar ? M.lugar(k) : null; if (L) return L; } catch (e) { /* sem o mundo.js */ } return { pais: 'BR', uf: t.uf || '', cidade: '' }; }   // (8.4.0) { pais, uf, cidade }
  async function festaTitulo(S, tipo) {
    try {
      const F = await Fases.carregar('festa'), k = S.nosso, t = TD(k), tm = SBD.timeMotor(t), cfgU = cfgSalva();
      const fin = ehMC(tipo) ? MLv.final(S) : ehSel(tipo) ? (() => { const F = S.C.ko.find((R) => R.id === 'f'), g = F && F.jogos[0]; return g ? { c: g.a, f: g.b, neutro: estadioJogo(S, g, true) } : null; })() : tipo === 'copa' ? S.fases[S.fases.length - 1][0] : tipo === 'champ' || tipo === 'liberta' || (S.tit && S.ko) ? (() => { const t = rodadaKO(S).ties[0]; return { c: t.a, f: t.b, neutro: t.neutro }; })() : null;
      const J = { a: k, b: fin ? (fin.c === k ? fin.f : fin.c) : S.times.find((x) => x !== k), casa: true, campo: 'serieA', modelo: fin && fin.neutro ? fin.neutro : modeloCasa(k), S, fogos: true,
        tema: ehMC(tipo) ? tipo : undefined, telao: ehMC(tipo) ? MLv.nomeDe(tipo).toUpperCase() : tipo === 'champ' ? T('CAMPEÕES') : tipo === 'liberta' ? T('LIBERTADORES') : ehSel(tipo) ? T(nomeSel(tipo)).toUpperCase() : '', comp: { tipo: tipo === 'camp' ? 'liga' : 'copa', nome: ehMC(tipo) ? MLv.nomeDe(tipo) : T(ehSel(tipo) ? nomeSel(tipo) : tipo === 'copa' ? nomeCopaP(S.pais) : tipo === 'champ' ? NOME_CHAMP : tipo === 'liberta' ? NOME_LIB : nomeDiv(S.div)) }, cfg: Object.assign({}, cfgU, { horario: 'noite', clima: 'seco' }) };
      const cfg = montarCfg(J);
      esconder(); await preto(true, 300); semTitulo();
      await F.campeao({ cfg, lado: -1, uni: Object.assign({}, tm.uniforme, { emblema: tm.emblema }), jogadores: jogadoresDaFesta(S, k, cfgU), trofeu: ehMC(tipo) ? MLv.trofeu(tipo) : ehSel(tipo) ? { mundial: 'mundo', euro: 'eurosel', america: 'america', ouro: 'ouro' }[tipo] : tipo === 'copa' && S.pais && S.pais !== 'BR' ? 'regional' : tipo === 'champ' ? 'europa' : tipo === 'liberta' ? 'liberta' : tipo === 'copa' ? 'cdb' : S.div === 'B' || div2(S.div) ? 'serieb' : 'seriea', cores: [t.uni[0], t.uni[1]], nomeTime: nomeT(k), selecao: t.selecao ? t.bandeira : null, conquista: tipo === 'copa' && S.pais && S.pais !== 'BR' ? T(nomeCopaP(S.pais)).toUpperCase() : undefined, lugar: lugarDoClube(k), io: { preto, esperar } });   // (8.4.0) o nome, a seleção e a cidade: o povo comemorando (titulo.js)
    } catch (e) { console.error('[Livre] festa do título:', e); }
  }
  // (8.5.2) os três indicados de cada prêmio (a cerimônia nova: premiacao.js)
  function indicadosDe(S, tp, x, vc) {
    const L = Object.entries(S.est || {}).map(([key, e]) => { const i = key.indexOf('|'); return { k: key.slice(0, i), n: key.slice(i + 1), g: e[0] | 0, a: e[1] | 0, j: e[2] | 0, s: e[3] || 0 }; }), minJ = Math.max(1, Math.floor((S.jogosNosso || 1) / 2)), v = (q) => (tp === 'art' ? q.g : tp === 'ass' ? q.a : tp === 'gol' ? q.sg : q.j >= minJ ? r1(q.s / q.j) : 0);
    if (tp === 'gol') { L.length = 0; for (const q of goleirosDe(S, minJ, 4)) L.push(q); }   // (8.14.0) já na ordem do prêmio
    return [L.find((q) => q.k === x.k && q.n === x.n)].concat(L.filter((q) => q.k !== x.k || q.n !== x.n).sort((a, b) => (tp === 'gol' ? 0 : v(b) - v(a))).slice(0, 2)).filter((q) => q && (tp === 'gol' || v(q) > 0)).map((q) => { const voce = q.n === VOCE; return { nome: voce ? vc.nome : q.n, time: nomeT(q.k), v: v(q), voce, ap: voce ? Object.assign({ genero: vc.genero === 'F' ? 'F' : 'M', pele: '#946042', cabelo: '#1C140F', estilo: 0 }, vc.aparencia || {}) : Object.assign({ genero: FG() ? 'F' : 'M' }, elencoT(q.k).find((e) => e.nome === q.n) || {}) }; });
  }
  function listaPremios(S) {
    const P = premiosDe(S), vc = voceDe(cfgSalva()), out = [];
    for (const tp of ['art', 'ass', 'gol', 'melhor']) {
      const x = P[tp]; if (!x) continue;
      const voce = x.n === VOCE, j = elencoT(x.k).find((e) => e.nome === x.n) || {};
      const ap = voce ? Object.assign({ genero: vc.genero === 'F' ? 'F' : 'M', pele: '#946042', cabelo: '#1C140F', estilo: 0 }, vc.aparencia || {}) : Object.assign({ genero: FG() ? 'F' : 'M' }, j);
      out.push({ tipo: tp, nome: voce ? vc.nome : x.n, time: nomeT(x.k), k: x.k, ap, voce, v: x.v, voz: voce ? 2 : FG() ? 0 : 3, indicados: indicadosDe(S, tp, x, vc) });
    }
    return out;
  }
  const GALA_EU = {
    ES: ['PRÊMIOS DA LIGA ESPANHOLA', 'Boa noite! Bem-vindos à festa de premiação da Liga Espanhola!'], EN: ['PRÊMIOS DA LIGA INGLESA', 'Boa noite! Bem-vindos à festa de premiação da Liga Inglesa!'],
    FR: ['PRÊMIOS DA LIGA FRANCESA', 'Boa noite! Bem-vindos à festa de premiação da Liga Francesa!'], DE: ['PRÊMIOS DA LIGA ALEMÃ', 'Boa noite! Bem-vindos à festa de premiação da Liga Alemã!'],
    IT: ['PRÊMIOS DA LIGA ITALIANA', 'Boa noite! Bem-vindos à festa de premiação da Liga Italiana!'],
    AR: ['PRÊMIOS DA LIGA ARGENTINA', 'Boa noite! Bem-vindos à festa de premiação da Liga Argentina!'], CL: ['PRÊMIOS DA LIGA CHILENA', 'Boa noite! Bem-vindos à festa de premiação da Liga Chilena!'],
    BO: ['PRÊMIOS DA LIGA BOLIVIANA', 'Boa noite! Bem-vindos à festa de premiação da Liga Boliviana!'], CO: ['PRÊMIOS DA LIGA COLOMBIANA', 'Boa noite! Bem-vindos à festa de premiação da Liga Colombiana!'] };
  async function galaPremios(S, tipo) {
    try {
      const lista = listaPremios(S); if (!lista.length) return;
      const F = await Fases.carregar('festa');
      esconder(); await preto(true, 300); semTitulo();
      await F.gala({ nivel: tipo === 'camp' && (S.div === 'B' || div2(S.div)) ? 'serieb' : 'seriea', titulo: ehMC(tipo) ? MLv.galaT(tipo) : tipo === 'mundial' ? T('PRÊMIOS DA COPA DO MUNDO') : ehSel(tipo) ? Tf('PRÊMIOS · {0}', T(nomeSel(tipo)).toUpperCase()) : tipo === 'champ' ? T('PRÊMIOS DA COPA DOS CAMPEÕES') : tipo === 'liberta' ? T('PRÊMIOS DA LIBERTADORES') : tipo === 'copa' ? (S.pais && S.pais !== 'BR' ? Tf('PRÊMIOS · {0}', T(nomeCopaP(S.pais)).toUpperCase()) : T('PRÊMIOS DA COPA DO BRASIL')) : GALA_EU[S.div] ? T(GALA_EU[S.div][0]) : div2(S.div) ? Tf('PRÊMIOS · {0}', T(nomeDiv(S.div)).toUpperCase()) : S.div === 'A' ? T('PRÊMIOS DO BRASILEIRÃO A') : T('PRÊMIOS DO BRASILEIRÃO B'),
        saudacao: ehMC(tipo) ? MLv.saudacao() : tipo === 'mundial' ? T('Boa noite! Bem-vindos à festa de premiação da Copa do Mundo!') : ehSel(tipo) ? T('Boa noite! Bem-vindos à festa de premiação!') : tipo === 'champ' ? T('Boa noite! Bem-vindos à festa de premiação da Copa dos Campeões!') : tipo === 'liberta' ? T('Boa noite! Bem-vindos à festa de premiação da Libertadores!') : tipo === 'copa' ? T(S.pais && S.pais !== 'BR' ? 'Boa noite! Bem-vindos à festa de premiação!' : 'Boa noite! Bem-vindos à festa de premiação da Copa do Brasil!') : GALA_EU[S.div] ? T(GALA_EU[S.div][1]) : div2(S.div) ? T('Boa noite! Bem-vindos à festa de premiação!') : null, premios: lista, io: { preto, esperar } });
    } catch (e) { console.error('[Livre] noite dos prêmios:', e); }
  }
  async function fimDoTorneio(S, tipo) {
    const campeao = tipo === 'camp' ? campeaoCamp(S) : S.campeao;
    if (campeao === S.nosso && !S.festa) { S.festa = true; salvar(tipo, S); await festaTitulo(S, tipo); }
    if (!S.gala) { S.gala = true; salvar(tipo, S); await galaPremios(S, tipo); }
    const P = listaPremios(S), pos = tipo === 'camp' ? classificacao(S).findIndex((x) => x.k === S.nosso) + 1 : 0;
    let campanha = tipo === 'camp' ? Tf('O seu time terminou em {0}º lugar.', pos) : campeao === S.nosso ? T('O seu time é o campeão!') : Tf('O seu time caiu na fase: {0}.', T(FASES_COPA[S.hist.length - 1 + (tipo === 'copa' ? desvioCopa(S) : 0)] || FASES_COPA[0]));
    if (tipo === 'camp' && S.tit && campeao === S.nosso) campanha = T('O seu time é o campeão!');   // (8.23.0)
    else if (tipo === 'camp' && S.tit) { const caiu = S.ko.find((R) => R.ties.some((t) => (t.a === S.nosso || t.b === S.nosso) && t.venc && t.venc !== S.nosso)); if (caiu) campanha += ' ' + Tf('No mata-mata do título, parou na fase: {0}.', T(FASES_KO[caiu.id])); }
    if (ehMC(tipo)) campanha = MLv.campanha(S);   // (9.4.0)
    if (ehSel(tipo) && campeao !== S.nosso) {                   // (8.0.33)
      const C = S.C, caiu = C.ko.slice().reverse().find((R) => R.jogos.some((J) => (J.a === S.nosso || J.b === S.nosso) && J.gc >= 0));
      campanha = C.terceiro === S.nosso ? T('A sua seleção ficou em 3º lugar.') : C.vice === S.nosso ? T(tipo === 'mundial' ? 'A sua seleção foi vice-campeã do mundo.' : 'A sua seleção foi vice-campeã.') : caiu ? Tf('A sua seleção caiu na fase: {0}.', T(SELM.copa.FASES[caiu.id])) : Tf('A sua seleção ficou em {0}º no grupo e foi eliminada.', C.pos[S.nosso] || '?');
    }
    if (tipo === 'liberta' && campeao !== S.nosso) {
      const caiu = S.ko.find((R) => R.ties.some((t) => (t.a === S.nosso || t.b === S.nosso) && t.venc && t.venc !== S.nosso));
      campanha = caiu ? Tf('O seu time caiu na fase: {0}.', T(FASES_LIB[caiu.id])) : Tf('O seu time ficou em {0}º no grupo e foi eliminado.', (S.posGrupo && S.posGrupo[S.nosso]) || '?');
    }
    if (tipo === 'champ' && campeao !== S.nosso) {
      const caiu = S.ko.find((R) => R.ties.some((t) => (t.a === S.nosso || t.b === S.nosso) && t.venc && t.venc !== S.nosso));
      campanha = caiu ? Tf('O seu time caiu na fase: {0}.', T(FASES_KO[caiu.id])) : Tf('O seu time ficou em {0}º na fase de liga e foi eliminado.', (S.posLiga && S.posLiga[S.nosso]) || '?');
    }
    const NOMEP = { art: 'Artilheiro', ass: 'Líder de assistências', gol: 'Melhor goleiro', melhor: 'Melhor jogador' };
    for (;;) {
      const el = tela('<div class="lvCaixa' + (tipo === 'champ' ? ' champ' : tipo === 'liberta' ? ' liberta' : tipo === 'mundial' && window.CopaMundo ? ' mundial' : ehMC(tipo) ? ' ' + tipo : '') + '">' + (tipo === 'champ' ? topoChamp : tipo === 'liberta' ? topoLib : tipo === 'mundial' ? topoMundial : ehMC(tipo) ? topoMC(tipo) : topo)(ehMC(tipo) ? MLv.nomeDe(tipo) + ' · ' + T('Fim') : T(tipo === 'camp' ? nomeDiv(S.div) : tipo === 'champ' ? NOME_CHAMP : tipo === 'liberta' ? NOME_LIB : ehSel(tipo) ? nomeSel(tipo) : nomeCopaP(S.pais)) + ' · ' + T('Fim'), true) +
        '<div class="lvVs"><div><img src="' + urlT(campeao) + '" alt="" style="width:88px;height:88px"><b>' + escH(T('CAMPEÃO')) + '</b><b>' + escH(nomeT(campeao)) + '</b></div></div>' +
        '<p class="lvMsg" style="text-align:center">' + escH(campanha) + '</p>' +
        '<div class="lvCard"><h3>' + escH(T('Prêmios individuais')) + '</h3><ul class="lvLista">' + (P.map((x) => '<li' + (x.voce ? ' class="nos"' : '') + '><span>' + escH(T(NOMEP[x.tipo])) + '</span><span><b>' + escH(x.nome) + '</b> · ' + escH(x.time) + ' · ' + escH(x.tipo === 'art' ? Tf('{0} gols', x.v) : x.tipo === 'ass' ? Tf('{0} assistências', x.v) : x.tipo === 'gol' ? Tf(x.v === 1 ? '1 jogo sem sofrer gol' : '{0} jogos sem sofrer gol', x.v) : Tf('nota média {0}', (+x.v).toFixed(1))) + '</span></li>').join('') || '<li><span>—</span></li>') + '</ul></div>' +
        '<div class="lvBtns"><button type="button" class="pxBtn" data-a="tab">' + escH(T(tipo === 'camp' ? 'Classificação' : tipo === 'champ' ? 'Tabela e chave' : tipo === 'liberta' || ehSel(tipo) || tipo === 'mclub' ? 'Grupos e chave' : 'Chave da copa')) + '</button><button type="button" class="pxBtn" data-a="art">' + escH(T('Artilharia')) + '</button>' +
        '<button type="button" class="pxBtn" data-a="gala">' + escH(T('Ver a premiação de novo')) + '</button><button type="button" class="pxBtn pxPrim" data-a="novo">' + escH(T('Começar um novo')) + '</button></div></div>');
      await preto(false, 400);
      const r = await escolha(el);
      if (r.a === 'voltar') return 'voltar';
      if (r.a === 'novo') return 'novo';
      if (r.a === 'tab') await verTabela(S);
      if (r.a === 'art') await verArtilharia(S);
      if (r.a === 'gala') { await galaPremios(S, tipo); jogouNaSessao = true; }
    }
  }

  // ============================================================================================ (7.4.10) A PARTIDA SALVA NO INTERVALO
  async function avisoSalvo() {
    const el = tela('<div class="lvCaixa">' + topo(T('Partida salva'), false) + '<p class="lvMsg">' + escH(T('A partida ficou salva no intervalo. Para jogar o 2º tempo, abra a partida livre e toque em "Continuar o 2º tempo".')) + '</p>' +
      '<div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="ok">' + escH(T('Entendi')) + '</button></div></div>');
    await preto(false, 400);
    await escolha(el);
  }
  async function retomarPausa() {
    const PZ = pausa(); if (!PZ || !PZ.J) return;
    if (ehMC(PZ.tipo)) { const S = salvos()[PZ.tipo]; if (!S || !(await garantirMC(PZ.tipo))) { if (!S) apagarPausa(); return; } elencosDo(PZ.tipo, S); return MLv.hub(S); }   // (9.4.0)
    if (PZ.tipo === 'camp' || PZ.tipo === 'copa' || PZ.tipo === 'champ' || PZ.tipo === 'liberta' || ehSel(PZ.tipo)) {   // o campeonato/a copa: o hub joga o jogo salvo
      const S = salvos()[PZ.tipo]; if (!S) { apagarPausa(); return; } elencosDo(PZ.tipo, S);
      return PZ.tipo === 'camp' ? hubCamp(S) : PZ.tipo === 'champ' ? hubChamp(S) : PZ.tipo === 'liberta' ? hubLib(S) : ehSel(PZ.tipo) ? hubMundial(S) : hubCopa(S);
    }
    const J = Object.assign({}, PZ.J, { S: null });
    apagarPausa();
    const r = await jogar(J, PZ.ret);
    if (r && r.salvo) { guardarPausa(PZ.tipo, J, r.salvo); return avisoSalvo(); }
    await telaResultado(J, r ? r.placar : [0, 0], r, '', [['ok', 'Menu da partida livre', true]]);
  }

  // ============================================================================================ O MENU DA PARTIDA LIVRE
  async function menuTipos() {
    const D0 = salvos(), PZ = D0.pausa;
    const item = (a, nome, desc, selo) => '<button type="button" class="pxBtn lvTipo" data-a="' + a + '">' + (selo ? '<span class="lvSelo">' + escH(T('SALVO')) + '</span>' : '') + '<b>' + escH(T(nome)) + '</b><small>' + escH(T(desc)) + '</small></button>';
    let cont = '';
    if (PZ && PZ.J) {                                                    // (7.4.10) a partida salva no intervalo
      const kc = PZ.J.casa ? PZ.J.a : PZ.J.b, kf = PZ.J.casa ? PZ.J.b : PZ.J.a, pl = placarPausa(PZ);
      cont = '<div class="lvCard lvPausa"><h3><img src="' + urlT(kc) + '" alt="">' + escH(siglaT(kc) + ' ' + pl[0] + ' x ' + pl[1] + ' ' + siglaT(kf)) + '<img src="' + urlT(kf) + '" alt=""></h3>' +
        '<p>' + escH(Tf('Partida salva no intervalo · {0}', T(NOME_TIPO[PZ.tipo] || PZ.tipo))) + '</p><div class="lvBtns"><button type="button" class="pxBtn pxPrim" data-a="retomar">' + escH(T('Continuar o 2º tempo')) + ' ▶</button>' +
        '<button type="button" class="pxBtn" data-a="descartar">' + escH(T('Descartar')) + '</button></div></div>';
    }
    const el = tela('<div class="lvCaixa">' + topo(T('Partida livre') + ' · ' + T(FG() ? 'Feminino' : 'Masculino')) + cont + '<p class="lvSub">' + escH(T('Escolha o tipo de jogo.')) + '</p><div class="lvGrade">' +
      item('camp', 'Campeonato', 'A 1ª ou a 2ª divisão de 10 países, com as vagas, os acessos e as quedas de verdade: rápido (só turno) ou padrão (turno e returno). Fica salvo.', !!D0.camp) +
      item('copa', 'Copa', XM('A copa nacional de 10 países, em mata-mata de jogo único, com a final num estádio grande. Fica salva.', 'The national cup of 10 countries, single-match knockout and the final in a big stadium. It is saved.', 'La copa nacional de 10 países, con eliminatorias a partido único y la final en un estadio grande. Se guarda.', 'La coppa nazionale di 10 paesi, a eliminazione diretta in gara unica e la finale in un grande stadio. Resta salvata.', 'La coupe nationale de 10 pays : matchs à élimination directe et la finale dans un grand stade. Elle est sauvegardée.'), !!D0.copa) +
      item('champ', 'Copa dos Campeões', 'Os 36 melhores da Europa: fase de liga, mata-mata em ida e volta e a final em campo neutro. Fica salva.', !!D0.champ) +
      item('liberta', 'Libertadores', 'Os 44 melhores da América do Sul: fases prévias, 8 grupos, mata-mata em ida e volta e a final em campo neutro. Fica salva.', !!D0.liberta) +
      item('mundial', 'Copa do Mundo', 'As 48 seleções num país-sede sorteado: 12 grupos de 4, os 16 avos, as oitavas, as quartas, a semifinal e a final. Fica salva.', !!D0.mundial) +
      (SELM && SELM.EL ? item('euro', SELM.NOME_COPA.euro, DESC_SEL.euro, !!D0.euro) + item('america', SELM.NOME_COPA.america, DESC_SEL.america, !!D0.america) + item('ouro', SELM.NOME_COPA.ouro, DESC_SEL.ouro, !!D0.ouro) + item('elims', SELM.NOME_COPA.elim, DESC_SEL.elims, !!D0.elims) : '') +   // (9.9.0) as seleções
      item('inter', window.MundialClubes ? window.MundialClubes.nomeDe('ic', FG()) : 'Copa Intercontinental', window.MundialLivre ? (FG() ? window.MundialLivre.TX.dInterF : window.MundialLivre.TX.dInter) : '', !!D0.inter) + item('mclub', window.MundialClubes ? window.MundialClubes.nomeDe('mc', FG()) : 'Mundial de Clubes', window.MundialLivre ? (FG() ? window.MundialLivre.TX.dMcF : window.MundialLivre.TX.dMc) : '', !!D0.mclub) +   // (9.4.0)
      item('amistoso', 'Amistoso', XM('Um jogo entre quaisquer clubes ou seleções, no estádio, na várzea, no sintético ou na quadra.', 'A match between any clubs or national teams, in a stadium, on a dirt pitch, on turf or on a court.', 'Un partido entre cualquier club o selección, en el estadio, en la cancha de barrio, en el sintético o en la de futsal.', 'Una partita tra club o nazionali qualsiasi, allo stadio, sul campo di quartiere, sul sintetico o nel campetto.', 'Un match entre clubs ou sélections, au stade, sur un terrain de quartier, sur synthétique ou en salle.')) +
      item('varzea', 'Várzea', XM('Os times do Campeonato de Várzea, no campo que você escolher.', 'The teams from the Sunday League, on the pitch you choose.', 'Los equipos del Campeonato de Barrio, en la cancha que elijas.', 'Le squadre del Campionato di quartiere, sul campo che scegli tu.', 'Les équipes du Championnat de quartier, sur le terrain de ton choix.')) +
      item('sintetico', 'Sintético', 'Os clubes do Brasil, da Europa e da América do Sul no society (6 x 6).') +
      item('futsal', 'Futsal', 'Os clubes do Brasil, da Europa e da América do Sul na quadra (6 x 6).') + '</div></div>');
    return (await escolha(el)).a;
  }
  // (8.23.0, pedido do Herick: "faça uma seleção antes de partidas normais também, se é feminino ou masculino") a primeira tela da partida livre. A última escolha vem marcada
  async function escolherGenero() {
    const ult = cfgSalva().genero === 'F' ? 'F' : cfgSalva().genero === 'M' ? 'M' : '', kM = ['urubu', 'merengue', 'xeneize'], kF = ['timao', 'blaugrana', 'lumiere'];
    const item = (a, nome, desc, ks) => '<button type="button" class="pxBtn lvTipo lvGen' + (a === ult ? ' on' : '') + '" data-a="' + a + '"><span class="lvGenEsc">' + ks.map((k) => (TD(k) ? '<img src="' + urlT(k) + '" alt="">' : '')).join('') + '</span><b>' + escH(T(nome)) + '</b><small>' + escH(T(desc)) + '</small></button>';
    const el = tela('<div class="lvCaixa">' + topo(T('Partida livre')) + '<p class="lvSub">' + escH(T('Futebol feminino ou masculino?')) + '</p><div class="lvGrade lvGen2">' +
      item('F', 'Feminino', 'Os times femininos dos clubes e das seleções, com a força, as divisões, as copas e os prêmios do futebol feminino.', kF) + item('M', 'Masculino', 'Os times masculinos, com as divisões e as copas de sempre.', kM) + '</div></div>');
    const r = (await escolha(el)).a; if (r !== 'F' && r !== 'M') return null;
    if (r === 'F') tela('<div class="lvCaixa"><p class="lvMsg">' + escH(T('Carregando')) + '…</p></div>');
    try { await trocarGenero(r); } catch (e) { console.warn('[Livre] feminino:', e); await escolha(tela('<div class="lvCaixa">' + topo(T('Partida livre')) + '<p class="lvMsg">' + escH(T('Não deu para baixar os times femininos. Confira a internet e tente de novo.')) + '</p></div>')); return escolherGenero(); }
    gravar(CHAVE_CFG, Object.assign(cfgSalva(), { genero: r })); return r;
  }
  async function trocarGenero(g) { if (typeof MundoGenero === 'undefined') return; await MundoGenero.preparar(g); MUL = null; }
  // (7.4.13) depois do tipo de jogo: controlar UM jogador (o de sempre) ou o TIME INTEIRO. Fica guardado (e dá para mudar
  //   nas configurações do confronto).
  async function escolherControle(tipo) {
    const c = cfgSalva();
    const item = (a, nome, desc, on) => '<button type="button" class="pxBtn lvTipo' + (on ? ' on' : '') + '" data-a="' + a + '"><b>' + escH(T(nome)) + '</b><small>' + escH(T(desc)) + '</small></button>';
    const el = tela('<div class="lvCaixa">' + topo(T('Como você quer jogar?')) + '<p class="lvSub">' + escH(T(NOME_TIPO[tipo] || '') + ' · ' + T('Dá para mudar depois nas configurações da partida.')) + '</p><div class="lvGrade">' +
      item('um', 'Controlar um jogador', 'Você controla só o seu personagem, na posição escolhida. Os outros do time jogam sozinhos.', c.controle !== 'time') +
      item('time', 'Controlar o time inteiro', 'Você controla quem está com a bola ou mais perto dela, e o botão TROCAR passa para outro. O goleiro joga sozinho.', c.controle === 'time') + '</div></div>');
    const r = (await escolha(el)).a;
    if (r !== 'um' && r !== 'time') return null;
    gravar(CHAVE_CFG, Object.assign(cfgSalva(), { controle: r }));
    return r;
  }
  let aberto = false;
  async function abrir() {
    if (aberto) return; aberto = true;
    try {
      tela('<div class="lvCaixa"><p class="lvMsg">' + escH(T('Carregando')) + '…</p></div>');
      if (!SBD) SBD = (await Fases.carregar('serieb')).dados;
      await garantirSelecoes();   // (8.0.33) as 48 seleções
      if (!window.MundoFJS) try { await Fases.carregar('mundo'); } catch (e) { console.warn('[Livre] mundo.js:', e); }   // (8.1.14) as regras das ligas (as zonas da tabela)
      if (!VZD) try { VZD = (await Fases.carregar('varzea')).dados; } catch (e) { console.warn('[Livre] várzea:', e); }
      if (!CP()) try { await Fases.carregar('campeoes'); } catch (e) { console.warn('[Livre] campeoes.js:', e); }
      if (!window.MundialLivre) try { await Fases.carregar('mundialLivre'); } catch (e) { console.warn('[Livre] mundialLivre.js:', e); }   // (9.4.0)
      if (!LB()) try { await Fases.carregar('libertadores'); } catch (e) { console.warn('[Livre] libertadores.js:', e); }
      if (!window.CopaMundo) try { await Fases.carregar('copaMundo'); } catch (e) { console.warn('[Livre] copaMundo.js:', e); }   // (8.0.39)
      await telasNovas();   // (9.6.3) baixa aqui, debaixo do "Carregando"
      let gen = null;
      for (;;) {
        if (!gen) { gen = await escolherGenero(); if (!gen) break; }     // (8.23.0) feminino ou masculino, antes de tudo
        const a = await menuTipos();
        if (a === 'voltar') { gen = null; continue; }
        if (a === 'descartar') { if (await confirmar(T('Descartar a partida salva?'), T('O 2º tempo dela não vai poder ser jogado.'), T('Sim, descartar'), T('Não'))) apagarPausa(); continue; }
        if (a !== 'retomar' && !(await escolherControle(a))) continue;   // (7.4.13) um jogador ou o time inteiro
        try { if (a === 'retomar') await comElencos(retomarPausa); else if (a === 'camp' || a === 'copa' || a === 'champ' || a === 'liberta' || ehSel(a) || ehMC(a)) await comElencos(() => modoTorneio(a)); else await modoAvulso(a); }
        catch (e) { console.error('[Livre]', e); try { await preto(false, 200); } catch (e2) { /* nada */ } }
      }
    } finally { aberto = false; }
    if (!jogouNaSessao) try { await trocarGenero('M'); } catch (e) { /* nada */ }   // (8.23.0) voltou ao menu sem jogar: o resto do jogo segue no masculino
    if (jogouNaSessao) { try { sessionStorage.setItem(AN_CHAVE + '.manter', '1'); } catch (e) { /* nada */ } VoltarMenu.ir(); return; }   // (8.15.0: direto ao menu, sem as logos) já teve jogo: o menu inicial volta limpo (a escolha do anúncio fica: o jogador não recarregou)
    esconder();
  }

  // ============================================================================================ OS TEXTOS (en, es, it, fr)
  const TRAD = {
    // (7.4.13) um jogador ou o time inteiro
    "Controle": ["Control", "Control", "Controllo", "Contrôle"],
    "Não deu para baixar os times femininos. Confira a internet e tente de novo.": ["Couldn’t download the women’s teams. Check your connection and try again.", "No se pudieron descargar los equipos femeninos. Revisa tu conexión e inténtalo de nuevo.", "Impossibile scaricare le squadre femminili. Controlla la connessione e riprova.", "Impossible de télécharger les équipes féminines. Vérifie ta connexion et réessaie."],
    "Futebol feminino ou masculino?": ["Women’s or men’s football?", "¿Fútbol femenino o masculino?", "Calcio femminile o maschile?", "Football féminin ou masculin ?"],
    "Feminino": ["Women", "Femenino", "Femminile", "Féminin"], "Masculino": ["Men", "Masculino", "Maschile", "Masculin"],
    "Os times femininos dos clubes e das seleções, com a força, as divisões, as copas e os prêmios do futebol feminino.": ["The women’s teams of the clubs and countries, with the strength, divisions, cups and awards of women’s football.", "Los equipos femeninos de los clubes y las selecciones, con la fuerza, las divisiones, las copas y los premios del fútbol femenino.", "Le squadre femminili dei club e delle nazionali, con la forza, le divisioni, le coppe e i premi del calcio femminile.", "Les équipes féminines des clubs et des sélections, avec la force, les divisions, les coupes et les prix du football féminin."],
    "Os times masculinos, com as divisões e as copas de sempre.": ["The men’s teams, with the usual divisions and cups.", "Los equipos masculinos, con las divisiones y las copas de siempre.", "Le squadre maschili, con le divisioni e le coppe di sempre.", "Les équipes masculines, avec les divisions et les coupes habituelles."],
    "Os 4 primeiros vão direto às quartas; do 5º ao 12º jogam o playoff; do 13º em diante estão fora.": ["The top 4 go straight to the quarter-finals; 5th to 12th play the play-off; 13th and below are out.", "Los 4 primeros van directo a cuartos; del 5º al 12º juegan el playoff; del 13º en adelante quedan fuera.", "Le prime 4 vanno direttamente ai quarti; dalla 5ª alla 12ª giocano il playoff; dalla 13ª in poi sono fuori.", "Les 4 premières vont directement en quarts ; de la 5e à la 12e, barrage ; à partir de la 13e, éliminées."],
    "Os seus 6 adversários na fase de liga.": ["Your 6 opponents in the league phase.", "Tus 6 rivales en la fase de liga.", "Le tue 6 avversarie nella fase campionato.", "Tes 6 adversaires dans la phase de ligue."],
    "Os 2 primeiros de cada grupo vão às quartas. Todos os jogos são numa sede só.": ["The top 2 of each group reach the quarter-finals. Every match is played in a single host city.", "Los 2 primeros de cada grupo van a cuartos. Todos los partidos son en una sola sede.", "Le prime 2 di ogni girone vanno ai quarti. Tutte le partite in un’unica sede.", "Les 2 premières de chaque groupe vont en quarts. Tous les matchs dans une seule ville."],
    "Outros clubes": ["Other clubs", "Otros clubes", "Altri club", "Autres clubs"],
    "Vice-campeãs.": ["Runners-up.", "Subcampeonas.", "Seconde classificate.", "Vice-championnes."],
    "Fim do mata-mata para vocês.": ["You are out of the knockout.", "Quedaron fuera de las eliminatorias.", "Siete fuori dalla fase finale.", "Vous êtes éliminées de la phase finale."],
    "Classificadas para o mata-mata do título!": ["Through to the title knockout!", "¡Clasificadas a las eliminatorias por el título!", "Qualificate alla fase finale!", "Qualifiées pour la phase finale du titre !"],
    "Ficamos fora do mata-mata do título.": ["We missed out on the title knockout.", "Quedamos fuera de las eliminatorias por el título.", "Siamo rimaste fuori dalla fase finale.", "On rate la phase finale du titre."],
    "Direto para as quartas de final!": ["Straight into the quarter-finals!", "¡Directo a cuartos de final!", "Dritte ai quarti di finale!", "Directement en quarts de finale !"],
    "Classificadas para as quartas de final!": ["Through to the quarter-finals!", "¡Clasificadas a cuartos de final!", "Qualificate ai quarti di finale!", "Qualifiées pour les quarts de finale !"],
    "Mata-mata do título": ["Title knockout", "Eliminatorias por el título", "Fase finale scudetto", "Phase finale du titre"],
    "No mata-mata do título, parou na fase: {0}.": ["In the title knockout, went out in: {0}.", "En las eliminatorias por el título, quedó en: {0}.", "Nella fase finale si è fermata a: {0}.", "En phase finale, arrêt au stade : {0}."],
    "{0} rodadas: turno e returno": ["{0} rounds: home and away", "{0} jornadas: ida y vuelta", "{0} giornate: andata e ritorno", "{0} journées : aller et retour"],
    "Um jogador": ["One player", "Un jugador", "Un giocatore", "Un joueur"],
    "Time inteiro": ["Whole team", "Todo el equipo", "Tutta la squadra", "Toute l'équipe"],
    "Um jogador: só você (na posição escolhida). Time inteiro: você controla quem está com a bola ou mais perto dela (o goleiro joga sozinho).": ["One player: just you (in the position you chose). Whole team: you control whoever has the ball or is closest to it (the keeper plays on his own).", "Un jugador: solo tú (en la posición elegida). Todo el equipo: controlas a quien tiene el balón o está más cerca de él (el portero juega solo).", "Un giocatore: solo tu (nel ruolo scelto). Tutta la squadra: controlli chi ha la palla o è più vicino (il portiere gioca da sé).", "Un joueur : seulement ton personnage (au poste choisi). Toute l'équipe : tu contrôles celui qui a le ballon ou qui en est le plus près (le gardien joue seul)."],
    "Como você quer jogar?": ["How do you want to play?", "¿Cómo quieres jugar?", "Come vuoi giocare?", "Comment veux-tu jouer ?"],
    "Dá para mudar depois nas configurações da partida.": ["You can change it later in the match settings.", "Puedes cambiarlo después en la configuración del partido.", "Puoi cambiarlo dopo nelle impostazioni della partita.", "Tu pourras le changer plus tard dans les réglages du match."],
    "Controlar um jogador": ["Control one player", "Controlar un jugador", "Controlla un giocatore", "Contrôler un joueur"],
    "Você controla só o seu personagem, na posição escolhida. Os outros do time jogam sozinhos.": ["You control only your character, in the position you chose. The rest of the team plays on its own.", "Controlas solo a tu personaje, en la posición elegida. El resto del equipo juega solo.", "Controlli solo il tuo personaggio, nel ruolo scelto. Il resto della squadra gioca da sé.", "Tu contrôles seulement ton personnage, au poste choisi. Le reste de l'équipe joue tout seul."],
    "Controlar o time inteiro": ["Control the whole team", "Controlar todo el equipo", "Controlla tutta la squadra", "Contrôler toute l'équipe"],
    "Você controla quem está com a bola ou mais perto dela, e o botão TROCAR passa para outro. O goleiro joga sozinho.": ["You control whoever has the ball or is closest to it, and the SWITCH button passes control to another. The keeper plays on his own.", "Controlas a quien tiene el balón o está más cerca de él, y el botón CAMBIAR pasa a otro. El portero juega solo.", "Controlli chi ha la palla o è più vicino, e il tasto CAMBIA passa a un altro. Il portiere gioca da sé.", "Tu contrôles celui qui a le ballon ou qui en est le plus près, et le bouton CHANGER passe à un autre. Le gardien joue seul."],
    // (7.4.10) a bola, as comemorações, os uniformes no confronto e a partida salva no intervalo
    'Bola': ['Ball', 'Pelota', 'Pallone', 'Ballon'], 'Comemoração 1': ['Celebration 1', 'Celebración 1', 'Esultanza 1', 'Célébration 1'], 'Comemoração 2': ['Celebration 2', 'Celebración 2', 'Esultanza 2', 'Célébration 2'],
    'Bola padrão': ['Standard ball', 'Pelota estándar', 'Pallone standard', 'Ballon standard'],
    'As duas comemorações do gol (os dois botões que aparecem depois de marcar). No time inteiro, cada jogador usa as duas dele.': ['Your two goal celebrations (the two buttons that show up after you score). With the whole team, each player uses their own two.', 'Tus dos celebraciones de gol (los dos botones que aparecen después de marcar). Con el equipo entero, cada jugador usa las dos suyas.', 'Le tue due esultanze (i due pulsanti che compaiono dopo il gol). Con la squadra intera, ogni giocatore usa le sue due.', 'Tes deux célébrations de but (les deux boutons qui apparaissent après avoir marqué). Avec toute l’équipe, chaque joueur utilise les siennes.'],
    'A bola da partida (as bolas premium da loja também).': ['The match ball (the premium balls from the shop too).', 'La pelota del partido (también las premium de la tienda).', 'Il pallone della partita (anche quelli premium del negozio).', 'Le ballon du match (les ballons premium de la boutique aussi).'],
    'Uniforme {0}': ['Kit {0}', 'Uniforme {0}', 'Divisa {0}', 'Maillot {0}'],
    'Continuar o 2º tempo': ['Play the 2nd half', 'Jugar el 2.º tiempo', 'Gioca il 2º tempo', 'Jouer la 2e mi-temps'],
    'Partida salva no intervalo · {0}': ['Match saved at half-time · {0}', 'Partido guardado en el descanso · {0}', "Partita salvata all'intervallo · {0}", 'Match sauvegardé à la mi-temps · {0}'],
    'Descartar': ['Discard', 'Descartar', 'Scarta', 'Abandonner'], 'Descartar a partida salva?': ['Discard the saved match?', '¿Descartar el partido guardado?', 'Scartare la partita salvata?', 'Abandonner le match sauvegardé ?'],
    'O 2º tempo dela não vai poder ser jogado.': ['Its 2nd half will not be playable.', 'Su 2.º tiempo no se podrá jugar.', 'Il suo 2º tempo non potrà essere giocato.', 'Sa 2e mi-temps ne pourra pas être jouée.'],
    'Sim, descartar': ['Yes, discard', 'Sí, descartar', 'Sì, scarta', 'Oui, abandonner'], 'Partida salva': ['Match saved', 'Partido guardado', 'Partita salvata', 'Match sauvegardé'],
    'A partida ficou salva no intervalo. Para jogar o 2º tempo, abra a partida livre e toque em "Continuar o 2º tempo".': ['The match was saved at half-time. To play the 2nd half, open the quick match and tap "Play the 2nd half".', 'El partido quedó guardado en el descanso. Para jugar el 2.º tiempo, abre el partido libre y toca "Jugar el 2.º tiempo".', 'La partita è stata salvata all\'intervallo. Per giocare il 2º tempo, apri la partita libera e tocca "Gioca il 2º tempo".', 'Le match a été sauvegardé à la mi-temps. Pour jouer la 2e mi-temps, ouvre le match libre et touche « Jouer la 2e mi-temps ».'],
    'Entendi': ['Got it', 'Entendido', 'Ho capito', "J'ai compris"],
    'Clássica Ouro': ['Gold Classic', 'Clásica Oro', 'Classica Oro', 'Classique Or'], 'Hélice Tricolor': ['Tricolor Helix', 'Hélice Tricolor', 'Elica Tricolore', 'Hélice Tricolore'],
    'Oceano Profundo': ['Deep Ocean', 'Océano Profundo', 'Oceano Profondo', 'Océan Profond'], 'Raio Neon': ['Neon Bolt', 'Rayo Neón', 'Fulmine Neon', 'Éclair Néon'],
    'Chamas': ['Flames', 'Llamas', 'Fiamme', 'Flammes'], 'Carnaval': ['Carnival', 'Carnaval', 'Carnevale', 'Carnaval'], 'Mármore Real': ['Royal Marble', 'Mármol Real', 'Marmo Reale', 'Marbre Royal'], 'Galáxia': ['Galaxy', 'Galaxia', 'Galassia', 'Galaxie'],
    'Onça Pintada': ['Jaguar', 'Jaguar', 'Giaguaro', 'Jaguar'], 'Diamante Azul': ['Blue Diamond', 'Diamante Azul', 'Diamante Blu', 'Diamant Bleu'],
    'Rubi Imperial': ['Imperial Ruby', 'Rubí Imperial', 'Rubino Imperiale', 'Rubis Impérial'], 'Lenda Negra': ['Black Legend', 'Leyenda Negra', 'Leggenda Nera', 'Légende Noire'],
    "Vestiário": ["Locker room", "Vestuario", "Spogliatoio", "Vestiaire"],
    "19 rodadas: todos se enfrentam uma vez": ["19 rounds: everyone plays each other once", "19 jornadas: todos se enfrentan una vez", "19 giornate: tutti si affrontano una volta", "19 journées : tout le monde s'affronte une fois"],
    "20 times brigando pelo acesso": ["20 teams fighting for promotion", "20 equipos luchando por el ascenso", "20 squadre in lotta per la promozione", "20 équipes qui luttent pour la montée"],
    "3 amarelos ou 1 vermelho: 1 jogo de suspensão. Lesão: fora pelos jogos indicados.": ["3 yellows or 1 red: a 1-match ban. Injury: out for the matches shown.", "3 amarillas o 1 roja: 1 partido de sanción. Lesión: fuera los partidos indicados.", "3 gialli o 1 rosso: 1 giornata di squalifica. Infortunio: fuori per le partite indicate.", "3 jaunes ou 1 rouge : 1 match de suspension. Blessure : absent pour les matchs indiqués."],
    "32 times: os 20 do Brasileirão A e os 12 melhores do Brasileirão B (o seu sempre entra).": ["32 teams: the 20 from Brasileirão A and the 12 best from Brasileirão B (yours always gets in).", "32 equipos: los 20 del Brasileirão A y los 12 mejores del Brasileirão B (el tuyo siempre entra).", "32 squadre: le 20 del Brasileirão A e le 12 migliori del Brasileirão B (la tua entra sempre).", "32 équipes : les 20 du Brasileirão A et les 12 meilleures du Brasileirão B (la tienne entre toujours)."],
    "38 rodadas: turno e returno, como o de verdade": ["38 rounds: home and away, like the real one", "38 jornadas: ida y vuelta, como el de verdad", "38 giornate: andata e ritorno, come quello vero", "38 journées : aller et retour, comme le vrai"],
    "A cena antes do jogo: o estádio, o ônibus, o vestiário, a torcida e a entrada em campo.": ["The scene before the match: the stadium, the bus, the locker room, the crowd and the walk onto the pitch.", "La escena antes del partido: el estadio, el autobús, el vestuario, la afición y la salida al campo.", "La scena prima della partita: lo stadio, il pullman, lo spogliatoio, i tifosi e l'ingresso in campo.", "La scène avant le match : le stade, le bus, le vestiaire, les supporters et l'entrée sur le terrain."],
    "A rodada · você está em {0}º ({1} pts)": ["The round · you are {0}th ({1} pts)", "La jornada · estás {0}º ({1} pts)", "La giornata · sei {0}º ({1} pt)", "La journée · tu es {0}e ({1} pts)"],
    "A torcida do {0} faz a festa": ["The {0} fans are partying", "La afición del {0} hace la fiesta", "I tifosi del {0} fanno festa", "Les supporters de {0} font la fête"],
    "Abertura": ["Opening", "Apertura", "Apertura", "Ouverture"],
    "Acesso ao Brasileirão A": ["Promotion to Brasileirão A", "Ascenso al Brasileirão A", "Promozione nel Brasileirão A", "Montée au Brasileirão A"],
    "Adiantar": ["Fast-forward", "Adelantar", "Avanti veloce", "Avancer"],
    "Automático": ["Automatic", "Automático", "Automatico", "Automatique"],
    "Automático: o horário do jogo (o campeonato varia entre dia, tarde e noite).": ["Automatic: the match's own time (the league varies between day, afternoon and night).", "Automático: el horario del partido (el campeonato varía entre día, tarde y noche).", "Automatico: l'orario della partita (il campionato varia tra giorno, pomeriggio e sera).", "Automatique : l'heure du match (le championnat varie entre jour, après-midi et soir)."],
    "Boa noite! Bem-vindos à festa de premiação da Copa do Brasil!": ["Good evening! Welcome to the Copa do Brasil awards night!", "¡Buenas noches! ¡Bienvenidos a la gala de premios de la Copa do Brasil!", "Buonasera! Benvenuti alla serata dei premi della Copa do Brasil!", "Bonsoir ! Bienvenue à la soirée des prix de la Copa do Brasil !"],
    "Brasil": ["Brazil", "Brasil", "Brasile", "Brésil"],
    "CAMPEÃO": ["CHAMPION", "CAMPEÓN", "CAMPIONE", "CHAMPION"],
    "Campeonato": ["League", "Campeonato", "Campionato", "Championnat"],
    "Campeonato salvo": ["Saved league", "Campeonato guardado", "Campionato salvato", "Championnat sauvegardé"],
    "Campo de várzea": ["Dirt pitch", "Campo de barrio", "Campo di periferia", "Terrain de quartier"],
    "Campo society (5 x 5)": ["Small-sided pitch (5 v 5)", "Campo de fútbol 5 (5 x 5)", "Campo a 5 (5 x 5)", "Terrain de foot à 5 (5 x 5)"],
    "Campo society (6 x 6)": ["Small-sided pitch (6 v 6)", "Campo de fútbol 6 (6 x 6)", "Campo a 6 (6 x 6)", "Terrain de foot à 6 (6 x 6)"], "Quadra de futsal (6 x 6)": ["Futsal court (6 v 6)", "Cancha de futsal (6 x 6)", "Campo da futsal (6 x 6)", "Terrain de futsal (6 x 6)"],   // (7.4.19)
    "Cartões e desfalques": ["Cards and absentees", "Tarjetas y bajas", "Cartellini e assenti", "Cartons et absents"],
    "Chave": ["Bracket", "Cuadro", "Tabellone", "Tableau"],
    "Começar um novo": ["Start a new one", "Empezar uno nuevo", "Iniziarne uno nuovo", "En commencer un nouveau"],
    "Começar um novo?": ["Start a new one?", "¿Empezar uno nuevo?", "Iniziarne uno nuovo?", "En commencer un nouveau ?"],
    "Completa": ["Full", "Completa", "Completa", "Complète"],
    "Configurações da partida": ["Match settings", "Ajustes del partido", "Impostazioni della partita", "Réglages du match"],
    "Copa": ["Cup", "Copa", "Coppa", "Coupe"],
    "Copa do Brasil · {0} · {1}": ["Copa do Brasil · {0} · {1}", "Copa do Brasil · {0} · {1}", "Copa do Brasil · {0} · {1}", "Copa do Brasil · {0} · {1}"],
    "Copa do Brasil: 32 times, mata-mata e a final num estádio grande. Fica salva.": ["Copa do Brasil: 32 teams, knockout and the final in a big stadium. It is saved.", "Copa do Brasil: 32 equipos, eliminatorias y la final en un estadio grande. Se guarda.", "Copa do Brasil: 32 squadre, eliminazione diretta e la finale in un grande stadio. Viene salvata.", "Copa do Brasil : 32 équipes, élimination directe et la finale dans un grand stade. Elle est sauvegardée."],
    "Copa salva": ["Saved cup", "Copa guardada", "Coppa salvata", "Coupe sauvegardée"],
    "Desfalques": ["Absentees", "Bajas", "Assenti", "Absents"],
    "Desfalques para o próximo jogo": ["Absentees for the next match", "Bajas para el próximo partido", "Assenti per la prossima partita", "Absents pour le prochain match"],
    "Curto e seco a bola rola mais; alto e molhado ela trava.": ["On short, dry grass the ball rolls farther; on long, wet grass it sticks.", "En césped corto y seco la pelota rueda más; alto y mojado se frena.", "Con erba corta e asciutta la palla corre di più; alta e bagnata frena.", "Sur une pelouse courte et sèche, le ballon roule plus ; haute et mouillée, il freine."],
    "Do time da casa": ["The home team's", "El del equipo local", "Quello della squadra di casa", "Celui de l'équipe à domicile"],
    "Duração": ["Length", "Duración", "Durata", "Durée"],
    "Em breve": ["Coming soon", "Próximamente", "Prossimamente", "Bientôt"],
    "Escolha o adversário": ["Choose the opponent", "Elige el rival", "Scegli l'avversario", "Choisis l'adversaire"],
    "Escolha o campeonato": ["Choose the league", "Elige el campeonato", "Scegli il campionato", "Choisis le championnat"],
    "Escolha o país": ["Choose the country", "Elige el país", "Scegli il paese", "Choisis le pays"],
    "Escolha o seu time": ["Choose your team", "Elige tu equipo", "Scegli la tua squadra", "Choisis ton équipe"],
    "Escolha o tipo de jogo.": ["Choose the type of game.", "Elige el tipo de juego.", "Scegli il tipo di partita.", "Choisis le type de jeu."],
    "Estádio": ["Stadium", "Estadio", "Stadio", "Stade"],
    "Fim": ["End", "Fin", "Fine", "Fin"],
    "Formato": ["Format", "Formato", "Formato", "Format"],
    "Futsal": ["Futsal", "Fútbol sala", "Calcio a 5", "Futsal"],
    "Gol contra": ["Own goal", "Gol en contra", "Autogol", "But contre son camp"],
    "JOGAR": ["PLAY", "JUGAR", "GIOCA", "JOUER"],
    "Libertadores": ["Libertadores", "Libertadores", "Libertadores", "Libertadores"],
    "Menu da partida livre": ["Quick match menu", "Menú del partido libre", "Menu della partita libera", "Menu du match libre"],
    "NEUTRO": ["NEUTRAL", "NEUTRAL", "NEUTRO", "NEUTRE"],
    "Nenhum desfalque.": ["No absentees.", "Ninguna baja.", "Nessun assente.", "Aucun absent."],
    "Nenhuma rodada jogada ainda.": ["No round played yet.", "Todavía no se jugó ninguna jornada.", "Nessuna giornata ancora giocata.", "Aucune journée jouée pour l'instant."],
    "No vestiário, {0} passa as últimas instruções": ["In the locker room, {0} gives the final instructions", "En el vestuario, {0} da las últimas instrucciones", "Nello spogliatoio, {0} dà le ultime istruzioni", "Au vestiaire, {0} donne les dernières consignes"],
    "Não": ["No", "No", "No", "Non"],
    "O hino e a foto: os times perfilados": ["The anthem and the photo: the teams lined up", "El himno y la foto: los equipos alineados", "L'inno e la foto: le squadre schierate", "L'hymne et la photo : les équipes alignées"],
    "O jogo salvo será apagado. Tem certeza?": ["The saved game will be deleted. Are you sure?", "La partida guardada se borrará. ¿Estás seguro?", "La partita salvata verrà cancellata. Sei sicuro?", "La partie sauvegardée sera effacée. Tu es sûr ?"],
    "O seu time caiu na fase: {0}.": ["Your team went out in: {0}.", "Tu equipo cayó en: {0}.", "La tua squadra è uscita in: {0}.", "Ton équipe a été éliminée en : {0}."],
    "O seu time terminou em {0}º lugar.": ["Your team finished {0}th.", "Tu equipo terminó en el {0}º lugar.", "La tua squadra ha chiuso al {0}º posto.", "Ton équipe a terminé {0}e."],
    "O seu time é o campeão!": ["Your team is the champion!", "¡Tu equipo es el campeón!", "La tua squadra è campione!", "Ton équipe est championne !"],
    "O seu time: {0}": ["Your team: {0}", "Tu equipo: {0}", "La tua squadra: {0}", "Ton équipe : {0}"],
    "O ônibus do {0} chega ao estádio": ["The {0} bus arrives at the stadium", "El autobús del {0} llega al estadio", "Il pullman del {0} arriva allo stadio", "Le bus de {0} arrive au stade"],
    "Os 20 melhores do país": ["The country's 20 best", "Los 20 mejores del país", "Le 20 migliori del paese", "Les 20 meilleures du pays"],
    "Os clubes da A e da B na quadra (5 x 5).": ["The Brasileirão A and B clubs on the court (5 v 5).", "Los clubes de la A y de la B en la cancha (5 x 5).", "I club della A e della B sul campo indoor (5 x 5).", "Les clubs de A et de B sur le terrain en salle (5 x 5)."],
    "Os clubes da A e da B na quadra (6 x 6).": ["The Brasileirão A and B clubs on the court (6 v 6).", "Los clubes de la A y de la B en la cancha (6 x 6).", "I club della A e della B sul campo indoor (6 x 6).", "Les clubs de A et de B sur le terrain en salle (6 x 6)."],
    "Os clubes da A e da B no society (5 x 5).": ["The Brasileirão A and B clubs on the small-sided pitch (5 v 5).", "Los clubes de la A y de la B en fútbol 5 (5 x 5).", "I club della A e della B nel calcio a 5 su erba (5 x 5).", "Les clubs de A et de B en foot à 5 (5 x 5)."],
    "Os clubes da A e da B no society (6 x 6).": ["The Brasileirão A and B clubs on the small-sided pitch (6 v 6).", "Los clubes de la A y de la B en fútbol 6 (6 x 6).", "I club della A e della B nel calcio a 6 su erba (6 x 6).", "Les clubs de A et de B en foot à 6 (6 x 6)."],
    "Os times do Campeonato de Várzea, no campo de terra da cidadezinha.": ["The amateur league teams, on the little town's dirt pitch.", "Los equipos del campeonato de barrio, en el campo de tierra del pueblito.", "Le squadre del campionato di periferia, sul campo in terra del paesino.", "Les équipes du championnat de quartier, sur le terrain en terre de la petite ville."],
    "Outros países": ["Other countries", "Otros países", "Altri paesi", "Autres pays"],
    "PRÊMIOS DA COPA DO BRASIL": ["COPA DO BRASIL AWARDS", "PREMIOS DE LA COPA DO BRASIL", "PREMI DELLA COPA DO BRASIL", "PRIX DE LA COPA DO BRASIL"],
    "Pendurados (2 amarelos): {0}": ["One booking from a ban (2 yellows): {0}", "Al límite (2 amarillas): {0}", "Diffidati (2 gialli): {0}", "Sous la menace (2 jaunes) : {0}"],
    "Personagem": ["Character", "Personaje", "Personaggio", "Personnage"],
    "Pré-Libertadores": ["Libertadores qualifiers", "Previa de la Libertadores", "Preliminari Libertadores", "Barrages Libertadores"],
    "Prêmios individuais": ["Individual awards", "Premios individuales", "Premi individuali", "Prix individuels"],
    "Próximo jogo": ["Next match", "Próximo partido", "Prossima partita", "Prochain match"],
    "Rebaixamento": ["Relegation", "Descenso", "Retrocessione", "Relégation"],
    "Rodada {0}": ["Round {0}", "Jornada {0}", "Giornata {0}", "Journée {0}"],
    "Rodada {0} de {1}": ["Round {0} of {1}", "Jornada {0} de {1}", "Giornata {0} di {1}", "Journée {0} sur {1}"],
    "Rodada {0} de {1} · {2}º lugar · {3} pts": ["Round {0} of {1} · {2}th place · {3} pts", "Jornada {0} de {1} · {2}º lugar · {3} pts", "Giornata {0} di {1} · {2}º posto · {3} pt", "Journée {0} sur {1} · {2}e place · {3} pts"],
    "Rápido": ["Quick", "Rápido", "Rapido", "Rapide"],
    "SALVO": ["SAVED", "GUARDADO", "SALVATO", "SAUVEGARDÉ"],
    "SG": ["GD", "DG", "DR", "DB"],
    "Sem abertura": ["No opening", "Sin apertura", "Senza apertura", "Sans ouverture"],
    "Sim, começar um novo": ["Yes, start a new one", "Sí, empezar uno nuevo", "Sì, iniziarne uno nuovo", "Oui, en commencer un nouveau"],
    "Sintético": ["Small-sided", "Fútbol 5", "Calcio a 5", "Foot à 5"],
    "Sorteado": ["Random", "Al azar", "Casuale", "Au hasard"],
    "Sua nota: {0}": ["Your rating: {0}", "Tu nota: {0}", "Il tuo voto: {0}", "Ta note : {0}"],
    "Brasileirão A ou B: rápido (19 rodadas) ou padrão (38). Fica salvo.": ["Brasileirão A or B: quick (19 rounds) or standard (38). It is saved.", "Brasileirão A o B: rápido (19 jornadas) o estándar (38). Se guarda.", "Brasileirão A o B: rapido (19 giornate) o standard (38). Viene salvato.", "Brasileirão A ou B : rapide (19 journées) ou standard (38). Il est sauvegardé."],
    "Só no amistoso: nos campeonatos o jogo é no estádio do mandante.": ["Friendly only: in competitions the match is at the home team's stadium.", "Solo en el amistoso: en los campeonatos se juega en el estadio del local.", "Solo in amichevole: nei tornei si gioca nello stadio di casa.", "Seulement en amical : en compétition, le match est au stade de l'équipe à domicile."],
    "Trocar os times": ["Change the teams", "Cambiar los equipos", "Cambia le squadre", "Changer les équipes"],
    "Um jogo entre quaisquer times da A e da B, no estádio que você quiser.": ["A match between any Brasileirão A and B teams, at the stadium you want.", "Un partido entre cualquier equipo de la A y de la B, en el estadio que quieras.", "Una partita tra qualsiasi squadra della A e della B, nello stadio che vuoi.", "Un match entre n'importe quelles équipes de A et de B, dans le stade de ton choix."],
    "Ver a premiação de novo": ["Watch the awards again", "Ver la premiación de nuevo", "Rivedi la premiazione", "Revoir la remise des prix"],
    "Você está {0}: o jogo vai ser simulado. Acompanhe o placar.": ["You are {0}: the match will be simulated. Follow the score.", "Estás {0}: el partido se simulará. Sigue el marcador.", "Sei {0}: la partita verrà simulata. Segui il punteggio.", "Tu es {0} : le match sera simulé. Suis le score."],
    "Você tem um jogo salvo. Quer continuar ou começar um novo?": ["You have a saved game. Continue it or start a new one?", "Tienes una partida guardada. ¿Quieres continuarla o empezar una nueva?", "Hai una partita salvata. Vuoi continuarla o iniziarne una nuova?", "Tu as une partie sauvegardée. Tu veux la continuer ou en commencer une nouvelle ?"],
    "Várzea": ["Amateur", "Barrio", "Periferia", "Quartier"],
    "de agasalho do clube": ["in the club tracksuit", "con el chándal del club", "con la tuta del club", "en survêtement du club"],
    "de boné": ["with a cap", "con gorra", "con il cappellino", "avec une casquette"],
    "de camisa social": ["in a dress shirt", "con camisa", "in camicia", "en chemise"],
    "de jaqueta": ["in a jacket", "con chaqueta", "con il giubbotto", "en blouson"],
    "de polo do clube": ["in the club polo", "con el polo del club", "con la polo del club", "en polo du club"],
    "de terno": ["in a suit", "de traje", "in giacca e cravatta", "en costume"],
    "de óculos": ["with glasses", "con gafas", "con gli occhiali", "avec des lunettes"],
    "óculos escuros": ["with sunglasses", "con gafas de sol", "con gli occhiali da sole", "avec des lunettes de soleil"],
    "encerrada": ["finished", "terminada", "conclusa", "terminée"],
    "final em campo neutro": ["final at a neutral ground", "final en campo neutral", "finale in campo neutro", "finale sur terrain neutre"],
    "lesionado ({0} jogo(s))": ["injured ({0} match(es))", "lesionado ({0} partido(s))", "infortunato ({0} partita/e)", "blessé ({0} match(s))"],
    "lesionada ({0} jogo(s))": ["injured ({0} match(es))", "lesionada ({0} partido(s))", "infortunata ({0} partita/e)", "blessée ({0} match(s))"],
    "neutro": ["neutral", "neutral", "neutro", "neutre"],
    "suspenso": ["suspended", "sancionado", "squalificato", "suspendu"],
    "suspensa": ["suspended", "sancionada", "squalificata", "suspendue"],
    "suspenso ({0} jogos)": ["suspended ({0} matches)", "sancionado ({0} partidos)", "squalificato ({0} partite)", "suspendu ({0} matchs)"],
    "suspensa ({0} jogos)": ["suspended ({0} matches)", "sancionada ({0} partidos)", "squalificata ({0} partite)", "suspendue ({0} matchs)"],
    "{0} desfalque(s): o reserva da posição entra.": ["{0} absentee(s): the backup in that position comes in.", "{0} baja(s): entra el suplente de la posición.", "{0} assente/i: entra la riserva del ruolo.", "{0} absent(s) : le remplaçant du poste entre."],
    "{0} gol(s)": ["{0} goal(s)", "{0} gol(es)", "{0} gol", "{0} but(s)"],
    "{0} x {1}: os times entram em campo": ["{0} v {1}: the teams walk out", "{0} x {1}: los equipos salen al campo", "{0} - {1}: le squadre entrano in campo", "{0} - {1} : les équipes entrent sur le terrain"],
    "{0} · {1} · rodada {2} de {3}": ["{0} · {1} · round {2} of {3}", "{0} · {1} · jornada {2} de {3}", "{0} · {1} · giornata {2} di {3}", "{0} · {1} · journée {2} sur {3}"],
    "Última rodada": ["Last round", "Última jornada", "Ultima giornata", "Dernière journée"],
    "Partida livre": ["Quick match", "Partido libre", "Partita libera", "Match libre"],
    // (7.5.2) as ligas da Espanha e da Inglaterra
    "Liga Espanhola": ["Spanish League", "Liga española", "Liga spagnola", "Championnat d'Espagne"],
    "Liga Inglesa": ["English League", "Liga inglesa", "Campionato inglese", "Championnat d'Angleterre"],
    "Espanha": ["Spain", "España", "Spagna", "Espagne"],
    "Inglaterra": ["England", "Inglaterra", "Inghilterra", "Angleterre"],
    "Liga Espanhola: 20 times, a elite do país": ["Spanish League: 20 teams, the country's elite", "Liga española: 20 equipos, la élite del país", "Liga spagnola: 20 squadre, l'élite del paese", "Championnat d'Espagne : 20 équipes, l'élite du pays"],
    "Liga Inglesa: 20 times, a elite do país": ["English League: 20 teams, the country's elite", "Liga inglesa: 20 equipos, la élite del país", "Campionato inglese: 20 squadre, l'élite del paese", "Championnat d'Angleterre : 20 équipes, l'élite du pays"],
    "Copa dos Campeões da Europa": ["European Champions Cup", "Copa de Campeones de Europa", "Coppa dei Campioni d'Europa", "Coupe des champions d'Europe"],
    "Torneio Europeu": ["European Trophy", "Torneo Europeo", "Torneo Europeo", "Tournoi européen"],
    "PRÊMIOS DA LIGA ESPANHOLA": ["SPANISH LEAGUE AWARDS", "PREMIOS DE LA LIGA ESPAÑOLA", "PREMI DELLA LIGA SPAGNOLA", "PRIX DU CHAMPIONNAT D'ESPAGNE"],
    "PRÊMIOS DA LIGA INGLESA": ["ENGLISH LEAGUE AWARDS", "PREMIOS DE LA LIGA INGLESA", "PREMI DEL CAMPIONATO INGLESE", "PRIX DU CHAMPIONNAT D'ANGLETERRE"],
    "Boa noite! Bem-vindos à festa de premiação da Liga Espanhola!": ["Good evening! Welcome to the Spanish League awards night!", "¡Buenas noches! ¡Bienvenidos a la gala de premios de la Liga española!", "Buonasera! Benvenuti alla serata dei premi della Liga spagnola!", "Bonsoir ! Bienvenue à la soirée des prix du Championnat d'Espagne !"],
    "Boa noite! Bem-vindos à festa de premiação da Liga Inglesa!": ["Good evening! Welcome to the English League awards night!", "¡Buenas noches! ¡Bienvenidos a la gala de premios de la Liga inglesa!", "Buonasera! Benvenuti alla serata dei premi del Campionato inglese!", "Bonsoir ! Bienvenue à la soirée des prix du Championnat d'Angleterre !"],
    "Brasil (Brasileirão A ou B), Espanha ou Inglaterra: rápido (19 rodadas) ou padrão (38). Fica salvo.": ["Brazil (Brasileirão A or B), Spain or England: quick (19 rounds) or standard (38). It is saved.", "Brasil (Brasileirão A o B), España o Inglaterra: rápido (19 jornadas) o estándar (38). Se guarda.", "Brasile (Brasileirão A o B), Spagna o Inghilterra: rapido (19 giornate) o standard (38). Viene salvato.", "Brésil (Brasileirão A ou B), Espagne ou Angleterre : rapide (19 journées) ou standard (38). Il est sauvegardé."],
    "Um jogo entre quaisquer times do Brasil, da Espanha e da Inglaterra, no estádio que você quiser.": ["A match between any teams from Brazil, Spain and England, at the stadium you want.", "Un partido entre cualquier equipo de Brasil, España e Inglaterra, en el estadio que quieras.", "Una partita tra qualsiasi squadra di Brasile, Spagna e Inghilterra, nello stadio che vuoi.", "Un match entre n'importe quelles équipes du Brésil, d'Espagne et d'Angleterre, dans le stade de ton choix."],
    "Os clubes do Brasil, da Espanha e da Inglaterra no society (6 x 6).": ["The clubs from Brazil, Spain and England on the small-sided pitch (6 v 6).", "Los clubes de Brasil, España e Inglaterra en fútbol 6 (6 x 6).", "I club di Brasile, Spagna e Inghilterra nel calcio a 6 su erba (6 x 6).", "Les clubs du Brésil, d'Espagne et d'Angleterre en foot à 6 (6 x 6)."],
    "Os clubes do Brasil, da Espanha e da Inglaterra na quadra (6 x 6).": ["The clubs from Brazil, Spain and England on the court (6 v 6).", "Los clubes de Brasil, España e Inglaterra en la cancha (6 x 6).", "I club di Brasile, Spagna e Inghilterra sul campo indoor (6 x 6).", "Les clubs du Brésil, d'Espagne et d'Angleterre sur le terrain en salle (6 x 6)."],
    // as ligas da Itália, da Alemanha e da França
    "Liga Francesa": ["French League", "Liga francesa", "Campionato francese", "Championnat de France"],
    "Liga Alemã": ["German League", "Liga alemana", "Campionato tedesco", "Championnat d'Allemagne"],
    "Liga Italiana": ["Italian League", "Liga italiana", "Campionato italiano", "Championnat d'Italie"],
    "Itália": ["Italy", "Italia", "Italia", "Italie"],
    "Alemanha": ["Germany", "Alemania", "Germania", "Allemagne"],
    "França": ["France", "Francia", "Francia", "France"],
    "Liga Italiana: 20 times, a elite do país": ["Italian League: 20 teams, the country's elite", "Liga italiana: 20 equipos, la élite del país", "Campionato italiano: 20 squadre, l'élite del paese", "Championnat d'Italie : 20 équipes, l'élite du pays"],
    "Liga Alemã: 18 times, a elite do país": ["German League: 18 teams, the country's elite", "Liga alemana: 18 equipos, la élite del país", "Campionato tedesco: 18 squadre, l'élite del paese", "Championnat d'Allemagne : 18 équipes, l'élite du pays"],
    "Liga Francesa: 18 times, a elite do país": ["French League: 18 teams, the country's elite", "Liga francesa: 18 equipos, la élite del país", "Campionato francese: 18 squadre, l'élite del paese", "Championnat de France : 18 équipes, l'élite du pays"],
    "{0} times: a elite do país": ["{0} teams: the country’s elite", "{0} equipos: la élite del país", "{0} squadre: l’élite del paese", "{0} équipes : l’élite du pays"], "{0} times brigando pelo acesso": ["{0} teams fighting for promotion", "{0} equipos peleando el ascenso", "{0} squadre in lotta per la promozione", "{0} équipes en lutte pour la montée"], "Boa noite! Bem-vindos à festa de premiação!": ["Good evening! Welcome to the awards night!", "¡Buenas noches! ¡Bienvenidos a la gala de premios!", "Buonasera! Benvenuti alla serata delle premiazioni!", "Bonsoir ! Bienvenue à la soirée des récompenses !"],
    "{0} rodadas: todos se enfrentam uma vez": ["{0} rounds: everyone plays each other once", "{0} jornadas: todos se enfrentan una vez", "{0} giornate: tutti si affrontano una volta", "{0} journées : tout le monde s'affronte une fois"],
    "{0} rodadas: turno e returno, como o de verdade": ["{0} rounds: home and away, like the real one", "{0} jornadas: ida y vuelta, como el de verdad", "{0} giornate: andata e ritorno, come quello vero", "{0} journées : aller et retour, comme le vrai"],
    "PRÊMIOS DA LIGA FRANCESA": ["FRENCH LEAGUE AWARDS", "PREMIOS DE LA LIGA FRANCESA", "PREMI DEL CAMPIONATO FRANCESE", "PRIX DU CHAMPIONNAT DE FRANCE"],
    "PRÊMIOS DA LIGA ALEMÃ": ["GERMAN LEAGUE AWARDS", "PREMIOS DE LA LIGA ALEMANA", "PREMI DEL CAMPIONATO TEDESCO", "PRIX DU CHAMPIONNAT D'ALLEMAGNE"],
    "PRÊMIOS DA LIGA ITALIANA": ["ITALIAN LEAGUE AWARDS", "PREMIOS DE LA LIGA ITALIANA", "PREMI DEL CAMPIONATO ITALIANO", "PRIX DU CHAMPIONNAT D'ITALIE"],
    "Boa noite! Bem-vindos à festa de premiação da Liga Francesa!": ["Good evening! Welcome to the French League awards night!", "¡Buenas noches! ¡Bienvenidos a la gala de premios de la Liga francesa!", "Buonasera! Benvenuti alla serata dei premi del Campionato francese!", "Bonsoir ! Bienvenue à la soirée des prix du Championnat de France !"],
    "Boa noite! Bem-vindos à festa de premiação da Liga Alemã!": ["Good evening! Welcome to the German League awards night!", "¡Buenas noches! ¡Bienvenidos a la gala de premios de la Liga alemana!", "Buonasera! Benvenuti alla serata dei premi del Campionato tedesco!", "Bonsoir ! Bienvenue à la soirée des prix du Championnat d'Allemagne !"],
    "Boa noite! Bem-vindos à festa de premiação da Liga Italiana!": ["Good evening! Welcome to the Italian League awards night!", "¡Buenas noches! ¡Bienvenidos a la gala de premios de la Liga italiana!", "Buonasera! Benvenuti alla serata dei premi del Campionato italiano!", "Bonsoir ! Bienvenue à la soirée des prix du Championnat d'Italie !"],
    "Brasil (Brasileirão A ou B), Espanha, Inglaterra, Itália, Alemanha ou França: rápido (só turno) ou padrão (turno e returno). Fica salvo.": ["Brazil (Brasileirão A or B), Spain, England, Italy, Germany or France: quick (one round) or standard (home and away). It is saved.", "Brasil (Brasileirão A o B), España, Inglaterra, Italia, Alemania o Francia: rápido (solo ida) o estándar (ida y vuelta). Queda guardado.", "Brasile (Brasileirão A o B), Spagna, Inghilterra, Italia, Germania o Francia: rapido (solo andata) o standard (andata e ritorno). Resta salvato.", "Brésil (Brasileirão A ou B), Espagne, Angleterre, Italie, Allemagne ou France : rapide (aller seulement) ou standard (aller et retour). Il reste sauvegardé."],
    "Um jogo entre quaisquer times do Brasil e das cinco grandes ligas da Europa, no estádio que você quiser.": ["A match between any teams from Brazil and Europe's big five leagues, at the stadium you want.", "Un partido entre cualquier equipo de Brasil y de las cinco grandes ligas de Europa, en el estadio que quieras.", "Una partita tra qualsiasi squadra del Brasile e dei cinque grandi campionati europei, nello stadio che vuoi.", "Un match entre n'importe quelles équipes du Brésil et des cinq grands championnats d'Europe, dans le stade de ton choix."],
    "Os clubes do Brasil e da Europa no society (6 x 6).": ["The clubs from Brazil and Europe on the small-sided pitch (6 v 6).", "Los clubes de Brasil y de Europa en fútbol 6 (6 x 6).", "I club di Brasile ed Europa sul campo a 6 (6 contro 6).", "Les clubs du Brésil et d'Europe sur le terrain synthétique (6 contre 6)."],
    "Os clubes do Brasil e da Europa na quadra (6 x 6).": ["The clubs from Brazil and Europe on the court (6 v 6).", "Los clubes de Brasil y de Europa en la cancha (6 x 6).", "I club di Brasile ed Europa sul campo da futsal (6 contro 6).", "Les clubs du Brésil et d'Europe sur le terrain de futsal (6 contre 6)."],
    // a Copa dos Campeões
    "Copa dos Campeões": ["Champions Cup", "Copa de Campeones", "Coppa dei Campioni", "Coupe des Champions"],
    "Os 36 melhores da Europa: fase de liga, mata-mata em ida e volta e a final em campo neutro. Fica salva.": ["Europe's 36 best: league phase, two-legged knockouts and the final at a neutral venue. It is saved.", "Los 36 mejores de Europa: fase liga, eliminatorias de ida y vuelta y la final en campo neutral. Queda guardada.", "Le 36 migliori d'Europa: fase campionato, eliminazione diretta andata e ritorno e la finale in campo neutro. Resta salvata.", "Les 36 meilleurs d'Europe : phase de ligue, élimination directe en aller-retour et la finale sur terrain neutre. Elle reste sauvegardée."],
    "36 times das cinco grandes ligas (o seu sempre entra). Os potes saem pela força de cada time.": ["36 teams from the big five leagues (yours always gets in). The pots are set by each team's strength.", "36 equipos de las cinco grandes ligas (el tuyo siempre entra). Los bombos salen por la fuerza de cada equipo.", "36 squadre dei cinque grandi campionati (la tua entra sempre). Le urne si formano in base alla forza di ogni squadra.", "36 équipes des cinq grands championnats (la tienne entre toujours). Les chapeaux sont faits selon la force de chaque équipe."],
    "O sorteio": ["The draw", "El sorteo", "Il sorteggio", "Le tirage au sort"],
    "Os seus 8 adversários: 2 de cada pote, 4 em casa e 4 fora.": ["Your 8 opponents: 2 from each pot, 4 at home and 4 away.", "Tus 8 rivales: 2 de cada bombo, 4 en casa y 4 fuera.", "I tuoi 8 avversari: 2 per urna, 4 in casa e 4 in trasferta.", "Tes 8 adversaires : 2 de chaque chapeau, 4 à domicile et 4 à l'extérieur."],
    "Pote {0}": ["Pot {0}", "Bombo {0}", "Urna {0}", "Chapeau {0}"],
    "Seus jogos da fase de liga": ["Your league phase matches", "Tus partidos de la fase liga", "Le tue partite della fase campionato", "Tes matchs de la phase de ligue"],
    "Fase de liga": ["League phase", "Fase liga", "Fase campionato", "Phase de ligue"],
    "Fase de liga · rodada {0} de {1}": ["League phase · matchday {0} of {1}", "Fase liga · jornada {0} de {1}", "Fase campionato · giornata {0} di {1}", "Phase de ligue · journée {0} sur {1}"],
    "Fase de liga · rodada {0} de {1} · {2}º lugar · {3} pts": ["League phase · matchday {0} of {1} · {2} place · {3} pts", "Fase liga · jornada {0} de {1} · {2}.º puesto · {3} pts", "Fase campionato · giornata {0} di {1} · {2}º posto · {3} pt", "Phase de ligue · journée {0} sur {1} · {2}e place · {3} pts"],
    "Playoff": ["Knockout play-off", "Play-off", "Spareggi", "Barrages"],
    "Mata-mata": ["Knockout stage", "Eliminatorias", "Eliminazione diretta", "Phase finale"],
    "Eliminados": ["Eliminated", "Eliminados", "Eliminati", "Éliminés"],
    "Ida": ["First leg", "Ida", "Andata", "Aller"],
    "Volta": ["Second leg", "Vuelta", "Ritorno", "Retour"],
    "ida: {0} x {1}": ["first leg: {0}-{1}", "ida: {0}-{1}", "andata: {0}-{1}", "aller : {0}-{1}"],
    "Agregado {0} x {1}": ["Aggregate {0}-{1}", "Global {0}-{1}", "Totale {0}-{1}", "Score cumulé {0}-{1}"],
    "pên.": ["pens", "pen.", "rig.", "t.a.b."],
    "Tabela": ["Table", "Tabla", "Classifica", "Classement"],
    "Tabela e chave": ["Table and bracket", "Tabla y cuadro", "Classifica e tabellone", "Classement et tableau"],
    "Jogo de ida: a decisão fica para a volta.": ["First leg: it will be decided in the second leg.", "Partido de ida: todo se decide en la vuelta.", "Andata: si decide al ritorno.", "Match aller : tout se jouera au retour."],
    "Direto para as oitavas de final!": ["Straight into the round of 16!", "¡Directo a los octavos de final!", "Direttamente agli ottavi di finale!", "Directement en huitièmes de finale !"],
    "Classificados para o playoff!": ["Through to the knockout play-off!", "¡Clasificados para el play-off!", "Qualificati per gli spareggi!", "Qualifiés pour les barrages !"],
    "Os 8 primeiros vão direto às oitavas; do 9º ao 24º jogam o playoff; do 25º em diante estão fora.": ["The top 8 go straight to the round of 16; 9th to 24th play the knockout play-off; 25th and below are out.", "Los 8 primeros van directo a octavos; del 9.º al 24.º juegan el play-off; del 25.º en adelante quedan fuera.", "Le prime 8 vanno direttamente agli ottavi; dalla 9ª alla 24ª giocano gli spareggi; dalla 25ª in giù sono fuori.", "Les 8 premiers vont directement en huitièmes ; du 9e au 24e, barrages ; à partir du 25e, éliminés."],
    "O seu time ficou em {0}º na fase de liga e foi eliminado.": ["Your team finished {0} in the league phase and was eliminated.", "Tu equipo terminó {0}.º en la fase liga y quedó eliminado.", "La tua squadra è arrivata {0}ª nella fase campionato ed è stata eliminata.", "Ton équipe a fini {0}e de la phase de ligue et a été éliminée."],
    "PRÊMIOS DA COPA DOS CAMPEÕES": ["CHAMPIONS CUP AWARDS", "PREMIOS DE LA COPA DE CAMPEONES", "PREMI DELLA COPPA DEI CAMPIONI", "PRIX DE LA COUPE DES CHAMPIONS"],
    "Boa noite! Bem-vindos à festa de premiação da Copa dos Campeões!": ["Good evening! Welcome to the Champions Cup awards night!", "¡Buenas noches! ¡Bienvenidos a la gala de premios de la Copa de Campeones!", "Buonasera! Benvenuti alla serata dei premi della Coppa dei Campioni!", "Bonsoir ! Bienvenue à la soirée des prix de la Coupe des Champions !"],
    "CAMPEÕES": ["CHAMPIONS", "CAMPEONES", "CAMPIONI", "CHAMPIONS"],
    // (7.5.4) as variações da abertura
    "A roda: o grito antes de entrar em campo": ["The huddle: the war cry before taking the field", "La piña: el grito antes de salir al campo", "Il cerchio: il grido prima di entrare in campo", "Le cercle : le cri avant d'entrer sur le terrain"],
    "Concentração: cada um no seu canto": ["Focus: everyone in their own corner", "Concentración: cada uno en su rincón", "Concentrazione: ognuno nel suo angolo", "Concentration : chacun dans son coin"],
    "{0} puxa o grito no vestiário": ["{0} leads the war cry in the dressing room", "{0} lidera el grito en el vestuario", "{0} guida il grido nello spogliatoio", "{0} lance le cri dans le vestiaire"],
    "Você começa no banco: espere a sua chance": ["You start on the bench: wait for your chance", "Empiezas en el banquillo: espera tu oportunidad", "Parti dalla panchina: aspetta la tua occasione", "Tu commences sur le banc : attends ta chance"],
    "{0}: o artilheiro do time, com {1} gol": ["{0}: the team's top scorer, with {1} goal", "{0}: el máximo goleador del equipo, con {1} gol", "{0}: il capocannoniere della squadra, con {1} gol", "{0} : le meilleur buteur de l'équipe, avec {1} but"],
    "{0}: o artilheiro do time, com {1} gols": ["{0}: the team's top scorer, with {1} goals", "{0}: el máximo goleador del equipo, con {1} goles", "{0}: il capocannoniere della squadra, con {1} gol", "{0} : le meilleur buteur de l'équipe, avec {1} buts"],
    "{0}: a artilheira do time, com {1} gol": ["{0}: the team's top scorer, with {1} goal", "{0}: la máxima goleadora del equipo, con {1} gol", "{0}: la capocannoniera della squadra, con {1} gol", "{0} : la meilleure buteuse de l'équipe, avec {1} but"],
    "{0}: a artilheira do time, com {1} gols": ["{0}: the team's top scorer, with {1} goals", "{0}: la máxima goleadora del equipo, con {1} goles", "{0}: la capocannoniera della squadra, con {1} gol", "{0} : la meilleure buteuse de l'équipe, avec {1} buts"],
    "Todos os olhos em você: a hora é agora": ["All eyes on you: the time is now", "Todas las miradas en ti: es la hora", "Tutti gli occhi su di te: è il momento", "Tous les regards sur toi : c'est le moment"],
    "Todos os olhos nele: {0}": ["All eyes on him: {0}", "Todas las miradas en él: {0}", "Tutti gli occhi su di lui: {0}", "Tous les regards sur lui : {0}"],
    "O sorteio: cara ou coroa": ["The coin toss: heads or tails", "El sorteo: cara o cruz", "Il sorteggio: testa o croce", "Le tirage au sort : pile ou face"],
    "{0} ganhou o sorteio e começa com a bola": ["{0} won the coin toss and kicks off", "{0} ganó el sorteo y saca", "{0} ha vinto il sorteggio e batte il calcio d’inizio", "{0} a gagné le tirage au sort et donne le coup d’envoi"],
    "Ganhou o sorteio e começa com a bola": ["Won the coin toss and kicks off", "Ganó el sorteo y saca", "Ha vinto il sorteggio e batte il calcio d’inizio", "A gagné le tirage au sort et donne le coup d’envoi"],
    "{0} e {1} à beira do campo": ["{0} and {1} on the touchline", "{0} y {1} en la banda", "{0} e {1} a bordo campo", "{0} et {1} au bord du terrain"],
    // a América do Sul e a Libertadores
    "Liga Argentina": ["Argentine League", "Liga Argentina", "Campionato argentino", "Championnat argentin"],
    "Liga Chilena": ["Chilean League", "Liga Chilena", "Campionato cileno", "Championnat chilien"],
    "Liga Boliviana": ["Bolivian League", "Liga Boliviana", "Campionato boliviano", "Championnat bolivien"],
    "Liga Colombiana": ["Colombian League", "Liga Colombiana", "Campionato colombiano", "Championnat colombien"],
    "Argentina": ["Argentina", "Argentina", "Argentina", "Argentine"],
    "Colômbia": ["Colombia", "Colombia", "Colombia", "Colombie"],
    "Chile": ["Chile", "Chile", "Cile", "Chili"],
    "Bolívia": ["Bolivia", "Bolivia", "Bolivia", "Bolivie"],
    "Liga Argentina: 30 times, a elite do país": ["Argentine League: 30 teams, the country's top flight", "Liga Argentina: 30 equipos, la élite del país", "Campionato argentino: 30 squadre, l'élite del paese", "Championnat argentin : 30 équipes, l'élite du pays"],
    "Liga Colombiana: 20 times, a elite do país": ["Colombian League: 20 teams, the country's top flight", "Liga Colombiana: 20 equipos, la élite del país", "Campionato colombiano: 20 squadre, l'élite del paese", "Championnat colombien : 20 équipes, l'élite du pays"],
    "Liga Chilena: 16 times, a elite do país": ["Chilean League: 16 teams, the country's top flight", "Liga Chilena: 16 equipos, la élite del país", "Campionato cileno: 16 squadre, l'élite del paese", "Championnat chilien : 16 équipes, l'élite du pays"],
    "Liga Boliviana: 16 times, a elite do país": ["Bolivian League: 16 teams, the country's top flight", "Liga Boliviana: 16 equipos, la élite del país", "Campionato boliviano: 16 squadre, l'élite del paese", "Championnat bolivien : 16 équipes, l'élite du pays"],
    "Copa Sul-Americana": ["South American Cup", "Copa Sudamericana", "Coppa Sudamericana", "Coupe sud-américaine"],
    "PRÊMIOS DA LIGA ARGENTINA": ["ARGENTINE LEAGUE AWARDS", "PREMIOS DE LA LIGA ARGENTINA", "PREMI DEL CAMPIONATO ARGENTINO", "PRIX DU CHAMPIONNAT ARGENTIN"],
    "PRÊMIOS DA LIGA CHILENA": ["CHILEAN LEAGUE AWARDS", "PREMIOS DE LA LIGA CHILENA", "PREMI DEL CAMPIONATO CILENO", "PRIX DU CHAMPIONNAT CHILIEN"],
    "PRÊMIOS DA LIGA BOLIVIANA": ["BOLIVIAN LEAGUE AWARDS", "PREMIOS DE LA LIGA BOLIVIANA", "PREMI DEL CAMPIONATO BOLIVIANO", "PRIX DU CHAMPIONNAT BOLIVIEN"],
    "PRÊMIOS DA LIGA COLOMBIANA": ["COLOMBIAN LEAGUE AWARDS", "PREMIOS DE LA LIGA COLOMBIANA", "PREMI DEL CAMPIONATO COLOMBIANO", "PRIX DU CHAMPIONNAT COLOMBIEN"],
    "Boa noite! Bem-vindos à festa de premiação da Liga Argentina!": ["Good evening! Welcome to the Argentine League awards night!", "¡Buenas noches! ¡Bienvenidos a la gala de premios de la Liga Argentina!", "Buonasera! Benvenuti alla serata dei premi del campionato argentino!", "Bonsoir ! Bienvenue à la soirée des prix du championnat argentin !"],
    "Boa noite! Bem-vindos à festa de premiação da Liga Chilena!": ["Good evening! Welcome to the Chilean League awards night!", "¡Buenas noches! ¡Bienvenidos a la gala de premios de la Liga Chilena!", "Buonasera! Benvenuti alla serata dei premi del campionato cileno!", "Bonsoir ! Bienvenue à la soirée des prix du championnat chilien !"],
    "Boa noite! Bem-vindos à festa de premiação da Liga Boliviana!": ["Good evening! Welcome to the Bolivian League awards night!", "¡Buenas noches! ¡Bienvenidos a la gala de premios de la Liga Boliviana!", "Buonasera! Benvenuti alla serata dei premi del campionato boliviano!", "Bonsoir ! Bienvenue à la soirée des prix du championnat bolivien !"],
    "Boa noite! Bem-vindos à festa de premiação da Liga Colombiana!": ["Good evening! Welcome to the Colombian League awards night!", "¡Buenas noches! ¡Bienvenidos a la gala de premios de la Liga Colombiana!", "Buonasera! Benvenuti alla serata dei premi del campionato colombiano!", "Bonsoir ! Bienvenue à la soirée des prix du championnat colombien !"],
    "A 1ª ou a 2ª divisão de 10 países, com as vagas, os acessos e as quedas de verdade: rápido (só turno) ou padrão (turno e returno). Fica salvo.": ["The 1st or 2nd division of 10 countries, with the real places, promotions and relegations: quick (single round) or standard (home and away). It is saved.", "La 1ª o la 2ª división de 10 países, con los cupos, ascensos y descensos de verdad: rápido (solo ida) o estándar (ida y vuelta). Se guarda.", "La 1ª o la 2ª divisione di 10 paesi, con posti, promozioni e retrocessioni reali: veloce (solo andata) o standard (andata e ritorno). Viene salvato.", "La 1re ou la 2e division de 10 pays, avec les vraies places, montées et descentes : rapide (aller simple) ou standard (aller-retour). C’est sauvegardé."],
    "Brasil (Brasileirão A ou B), as cinco grandes ligas da Europa ou Argentina, Colômbia, Chile e Bolívia: rápido (só turno) ou padrão (turno e returno). Fica salvo.": ["Brazil (Brasileirão A or B), Europe's five big leagues or Argentina, Colombia, Chile and Bolivia: quick (single round) or standard (home and away). It's saved.", "Brasil (Brasileirão A o B), las cinco grandes ligas de Europa o Argentina, Colombia, Chile y Bolivia: rápido (solo ida) o estándar (ida y vuelta). Se guarda.", "Brasile (Brasileirão A o B), i cinque grandi campionati europei o Argentina, Colombia, Cile e Bolivia: veloce (solo andata) o standard (andata e ritorno). Viene salvato.", "Brésil (Brasileirão A ou B), les cinq grands championnats d'Europe ou Argentine, Colombie, Chili et Bolivie : rapide (matchs aller) ou standard (aller et retour). C'est sauvegardé."],
    "Os 44 melhores da América do Sul: fases prévias, 8 grupos, mata-mata em ida e volta e a final em campo neutro. Fica salva.": ["South America's best 44: qualifying rounds, 8 groups, two-legged knockouts and the final at a neutral ground. It's saved.", "Los 44 mejores de Sudamérica: fases previas, 8 grupos, eliminatorias de ida y vuelta y la final en cancha neutral. Se guarda.", "Le 44 migliori del Sudamerica: turni preliminari, 8 gironi, eliminazione diretta andata e ritorno e la finale in campo neutro. Viene salvata.", "Les 44 meilleurs d'Amérique du Sud : tours préliminaires, 8 groupes, élimination directe en aller-retour et la finale sur terrain neutre. C'est sauvegardé."],
    "Um jogo entre quaisquer times do Brasil, da Europa e da América do Sul, no estádio que você quiser.": ["A match between any teams from Brazil, Europe and South America, at the stadium of your choice.", "Un partido entre cualquier equipo de Brasil, Europa y Sudamérica, en el estadio que quieras.", "Una partita tra qualsiasi squadra di Brasile, Europa e Sudamerica, nello stadio che vuoi.", "Un match entre n'importe quelles équipes du Brésil, d'Europe et d'Amérique du Sud, dans le stade de ton choix."],
    "Os clubes do Brasil, da Europa e da América do Sul no society (6 x 6).": ["The clubs from Brazil, Europe and South America on the small-sided pitch (6 v 6).", "Los clubes de Brasil, Europa y Sudamérica en el fútbol 7 (6 x 6).", "I club di Brasile, Europa e Sudamerica sul campo a sette (6 contro 6).", "Les clubs du Brésil, d'Europe et d'Amérique du Sud sur le terrain synthétique (6 contre 6)."],
    "Os clubes do Brasil, da Europa e da América do Sul na quadra (6 x 6).": ["The clubs from Brazil, Europe and South America on the court (6 v 6).", "Los clubes de Brasil, Europa y Sudamérica en la cancha (6 x 6).", "I club di Brasile, Europa e Sudamerica sul campo da futsal (6 contro 6).", "Les clubs du Brésil, d'Europe et d'Amérique du Sud sur le terrain de futsal (6 contre 6)."],
    "LIBERTADORES": ["LIBERTADORES", "LIBERTADORES", "LIBERTADORES", "LIBERTADORES"],
    "Segunda fase": ["Second round", "Segunda fase", "Secondo turno", "Deuxième tour"],
    "Terceira fase": ["Third round", "Tercera fase", "Terzo turno", "Troisième tour"],
    "Fase de grupos": ["Group stage", "Fase de grupos", "Fase a gironi", "Phase de groupes"],
    "Fase de grupos · rodada {0} de {1}": ["Group stage · matchday {0} of {1}", "Fase de grupos · fecha {0} de {1}", "Fase a gironi · giornata {0} di {1}", "Phase de groupes · journée {0} sur {1}"],
    "Grupo {0}": ["Group {0}", "Grupo {0}", "Girone {0}", "Groupe {0}"],
    "Grupo {0} · rodada {1} de {2}": ["Group {0} · matchday {1} of {2}", "Grupo {0} · fecha {1} de {2}", "Girone {0} · giornata {1} di {2}", "Groupe {0} · journée {1} sur {2}"],
    "{0}º lugar · {1} pts": ["{0} place · {1} pts", "{0}.º lugar · {1} pts", "{0}º posto · {1} pt", "{0}e place · {1} pts"],
    "Grupos": ["Groups", "Grupos", "Gironi", "Groupes"],
    "Fases prévias": ["Qualifying rounds", "Fases previas", "Turni preliminari", "Tours préliminaires"],
    "Grupos e chave": ["Groups and bracket", "Grupos y cuadro", "Gironi e tabellone", "Groupes et tableau"],
    "Os grupos saem depois das fases prévias.": ["The groups are drawn after the qualifying rounds.", "Los grupos se sortean después de las fases previas.", "I gironi vengono sorteggiati dopo i turni preliminari.", "Les groupes sont tirés après les tours préliminaires."],
    "O seu time foi direto para a fase de grupos.": ["Your team went straight into the group stage.", "Tu equipo fue directo a la fase de grupos.", "La tua squadra è andata direttamente alla fase a gironi.", "Ton équipe est allée directement en phase de groupes."],
    "Os 2 primeiros de cada grupo vão às oitavas; o 3º vai para a Copa Sul-Americana.": ["The top 2 in each group go to the round of 16; 3rd place drops into the South American Cup.", "Los 2 primeros de cada grupo van a octavos; el 3.º va a la Copa Sudamericana.", "Le prime 2 di ogni girone vanno agli ottavi; la 3ª va in Coppa Sudamericana.", "Les 2 premiers de chaque groupe vont en huitièmes ; le 3e est reversé en Coupe sud-américaine."],
    "Turno e returno: os 2 primeiros de cada grupo vão às oitavas; o 3º vai para a Copa Sul-Americana.": ["Home and away: the top 2 in each group go to the round of 16; 3rd place drops into the South American Cup.", "Ida y vuelta: los 2 primeros de cada grupo van a octavos; el 3.º va a la Copa Sudamericana.", "Andata e ritorno: le prime 2 di ogni girone vanno agli ottavi; la 3ª va in Coppa Sudamericana.", "Aller et retour : les 2 premiers de chaque groupe vont en huitièmes ; le 3e est reversé en Coupe sud-américaine."],
    "Seus jogos da fase de grupos": ["Your group stage matches", "Tus partidos de la fase de grupos", "Le tue partite della fase a gironi", "Tes matchs de la phase de groupes"],
    "O sorteio dos grupos": ["The group draw", "El sorteo de los grupos", "Il sorteggio dei gironi", "Le tirage des groupes"],
    "Classificados para as oitavas de final!": ["Through to the round of 16!", "¡Clasificados a octavos de final!", "Qualificati agli ottavi di finale!", "Qualifiés pour les huitièmes de finale !"],
    "Eliminados na fase de grupos.": ["Knocked out in the group stage.", "Eliminados en la fase de grupos.", "Eliminati nella fase a gironi.", "Éliminés en phase de groupes."],
    "Classificados para a fase de grupos!": ["Through to the group stage!", "¡Clasificados a la fase de grupos!", "Qualificati alla fase a gironi!", "Qualifiés pour la phase de groupes !"],
    "44 times do Brasil, da Argentina, da Colômbia, do Chile e da Bolívia (o seu sempre entra). Os mais fortes de cada país vão direto aos grupos; os outros começam nas fases prévias.": ["44 teams from Brazil, Argentina, Colombia, Chile and Bolivia (yours always gets in). The strongest from each country go straight into the groups; the rest start in the qualifying rounds.", "44 equipos de Brasil, Argentina, Colombia, Chile y Bolivia (el tuyo siempre entra). Los más fuertes de cada país van directo a los grupos; los demás empiezan en las fases previas.", "44 squadre di Brasile, Argentina, Colombia, Cile e Bolivia (la tua entra sempre). Le più forti di ogni paese vanno direttamente ai gironi; le altre iniziano dai turni preliminari.", "44 équipes du Brésil, d'Argentine, de Colombie, du Chili et de Bolivie (la tienne est toujours qualifiée). Les plus fortes de chaque pays vont directement en groupes ; les autres commencent par les tours préliminaires."],
    "PRÊMIOS DA LIBERTADORES": ["LIBERTADORES AWARDS", "PREMIOS DE LA LIBERTADORES", "PREMI DELLA LIBERTADORES", "PRIX DE LA LIBERTADORES"],
    "Boa noite! Bem-vindos à festa de premiação da Libertadores!": ["Good evening! Welcome to the Libertadores awards night!", "¡Buenas noches! ¡Bienvenidos a la gala de premios de la Libertadores!", "Buonasera! Benvenuti alla serata dei premi della Libertadores!", "Bonsoir ! Bienvenue à la soirée des prix de la Libertadores !"],
    "O seu time ficou em {0}º no grupo e foi eliminado.": ["Your team finished {0} in its group and was eliminated.", "Tu equipo terminó {0}.º en su grupo y fue eliminado.", "La tua squadra è arrivata {0}ª nel girone ed è stata eliminata.", "Ton équipe a terminé {0}e de son groupe et a été éliminée."],
    // (7.5.5) a foto oficial
    "A foto oficial: os onze titulares": ["The official photo: the starting eleven", "La foto oficial: los once titulares", "La foto ufficiale: gli undici titolari", "La photo officielle : les onze titulaires"],
  };
  if (typeof I18N !== 'undefined') for (const k of Object.keys(TRAD)) if (!I18N[k]) I18N[k] = TRAD[k];
  // (7.6.0) os textos novos (en, es, it, fr)
  const TRAD_760 = {
    "Herick": ["Herick", "Herick", "Herick", "Herick"],
    "Esse jogo é totalmente grátis! Mas eu preciso de formas de ganhar dinheiro com ele... Para não ser chato e ter anúncio toda hora, quero te dar uma opção:": ["This game is completely free! But I need some way to make money from it... So it isn’t annoying with ads all the time, I want to give you a choice:", "¡Este juego es totalmente gratis! Pero necesito formas de ganar dinero con él... Para no ser pesado y poner anuncios todo el rato, quiero darte una opción:", "Questo gioco è totalmente gratis! Ma ho bisogno di qualche modo per guadagnarci... Per non essere noioso con la pubblicità in continuazione, voglio darti una scelta:", "Ce jeu est totalement gratuit ! Mais j’ai besoin d’en tirer un peu d’argent... Pour ne pas être pénible avec des pubs tout le temps, je te laisse choisir :"],
    "Ver um anúncio de {0} s ao final de cada partida": ["Watch a {0}-second ad at the end of each match", "Ver un anuncio de {0} s al final de cada partido", "Guardare una pubblicità di {0} s alla fine di ogni partita", "Regarder une pub de {0} s à la fin de chaque match"],
    "Ver um anúncio de 1 min uma única vez enquanto o jogo estiver aberto": ["Watch a 1-minute ad only once while the game is open", "Ver un anuncio de 1 min una sola vez mientras el juego esté abierto", "Guardare una pubblicità di 1 min una sola volta finché il gioco resta aperto", "Regarder une pub de 1 min une seule fois tant que le jeu est ouvert"],
    "Anúncio": ["Ad", "Anuncio", "Annuncio", "Publicité"],
    "Obrigado por apoiar o jogo! Depois deste, nenhum outro anúncio até você fechar o jogo.": ["Thanks for supporting the game! After this one, no more ads until you close the game.", "¡Gracias por apoyar el juego! Después de este, ningún otro anuncio hasta que cierres el juego.", "Grazie per sostenere il gioco! Dopo questa, nessun’altra pubblicità finché non chiudi il gioco.", "Merci de soutenir le jeu ! Après celle-ci, plus aucune pub jusqu’à ce que tu fermes le jeu."],
    "Obrigado por apoiar o jogo!": ["Thanks for supporting the game!", "¡Gracias por apoyar el juego!", "Grazie per sostenere il gioco!", "Merci de soutenir le jeu !"],
    "Valeu! Bom jogo!": ["Thanks! Have a good game!", "¡Gracias! ¡Buen partido!", "Grazie! Buona partita!", "Merci ! Bon match !"],
  };
  if (typeof I18N !== 'undefined') for (const k of Object.keys(TRAD_760)) if (!I18N[k]) I18N[k] = TRAD_760[k];
  // (8.0.33) as seleções e a Copa do Mundo
  const TRAD_833 = {
    "Clubes": ["Clubs", "Clubes", "Club", "Clubs"],
    "Os clubes do Brasil, da Europa e da América do Sul": ["The clubs of Brazil, Europe and South America", "Los clubes de Brasil, Europa y Sudamérica", "I club di Brasile, Europa e Sudamerica", "Les clubs du Brésil, d’Europe et d’Amérique du Sud"],
    "Seleções": ["National teams", "Selecciones", "Nazionali", "Sélections"],
    "Seleção": ["National team", "Selección", "Nazionale", "Sélection"],
    "As 48 seleções da Copa do Mundo": ["The 48 World Cup national teams", "Las 48 selecciones de la Copa del Mundo", "Le 48 nazionali della Coppa del Mondo", "Les 48 sélections de la Coupe du monde"],
    "Escolha a sua seleção": ["Choose your national team", "Elige tu selección", "Scegli la tua nazionale", "Choisis ta sélection"],
    "As 48 seleções: 12 grupos de 4; os 2 primeiros e os 8 melhores terceiros vão aos 16 avos de final.": ["The 48 national teams: 12 groups of 4; the top 2 and the 8 best third-placed teams reach the round of 32.", "Las 48 selecciones: 12 grupos de 4; los 2 primeros y los 8 mejores terceros van a dieciseisavos.", "Le 48 nazionali: 12 gironi da 4; le prime 2 e le 8 migliori terze vanno ai sedicesimi.", "Les 48 sélections : 12 groupes de 4 ; les 2 premiers et les 8 meilleurs troisièmes vont en seizièmes."],
    "O país-sede": ["The host country", "El país anfitrión", "Il paese ospitante", "Le pays hôte"],
    "A Copa acontece nos estádios dos clubes do país-sede. A seleção da casa é a cabeça do grupo A.": ["The Cup is played in the host country’s club stadiums. The hosts head group A.", "La Copa se juega en los estadios de los clubes del país anfitrión. El anfitrión es cabeza del grupo A.", "La Coppa si gioca negli stadi dei club del paese ospitante. I padroni di casa sono teste di serie del girone A.", "La Coupe se joue dans les stades des clubs du pays hôte. Le pays hôte est tête du groupe A."],
    "Sortear": ["Draw at random", "Sortear", "Sorteggia", "Tirer au sort"],
    "Copa do Mundo": ["World Cup", "Copa del Mundo", "Coppa del Mondo", "Coupe du monde"],
    "COPA DO MUNDO": ["WORLD CUP", "COPA DEL MUNDO", "COPPA DEL MONDO", "COUPE DU MONDE"],
    "As 48 seleções num país-sede sorteado: 12 grupos de 4, os 16 avos, as oitavas, as quartas, a semifinal e a final. Fica salva.": ["The 48 national teams in a host country drawn at random: 12 groups of 4, round of 32, round of 16, quarters, semis and the final. It stays saved.", "Las 48 selecciones en un país anfitrión sorteado: 12 grupos de 4, dieciseisavos, octavos, cuartos, semifinal y final. Queda guardada.", "Le 48 nazionali in un paese ospitante sorteggiato: 12 gironi da 4, sedicesimi, ottavi, quarti, semifinale e finale. Resta salvata.", "Les 48 sélections dans un pays hôte tiré au sort : 12 groupes de 4, seizièmes, huitièmes, quarts, demies et finale. Elle reste sauvegardée."],
    "Um jogo entre quaisquer clubes ou seleções, no estádio que você quiser.": ["A match between any clubs or national teams, in the stadium you want.", "Un partido entre cualquier club o selección, en el estadio que quieras.", "Una partita tra qualsiasi club o nazionale, nello stadio che vuoi.", "Un match entre n’importe quels clubs ou sélections, dans le stade que tu veux."],
    "Seleções da América do Sul": ["South American teams", "Selecciones de Sudamérica", "Nazionali sudamericane", "Sélections d’Amérique du Sud"],
    "Seleções da Europa": ["European teams", "Selecciones de Europa", "Nazionali europee", "Sélections d’Europe"],
    "Seleções da África": ["African teams", "Selecciones de África", "Nazionali africane", "Sélections d’Afrique"],
    "Seleções da Ásia e da Oceania": ["Asian and Oceanian teams", "Selecciones de Asia y Oceanía", "Nazionali di Asia e Oceania", "Sélections d’Asie et d’Océanie"],
    "Seleções da América do Norte": ["North American teams", "Selecciones de Norteamérica", "Nazionali nordamericane", "Sélections d’Amérique du Nord"],
    "Os 8 melhores terceiros também passam": ["The 8 best third-placed teams also go through", "Los 8 mejores terceros también pasan", "Passano anche le 8 migliori terze", "Les 8 meilleurs troisièmes passent aussi"],
    "Os 2 primeiros de cada grupo e os 8 melhores terceiros vão aos 16 avos de final.": ["The top 2 of each group and the 8 best third-placed teams reach the round of 32.", "Los 2 primeros de cada grupo y los 8 mejores terceros van a dieciseisavos.", "Le prime 2 di ogni girone e le 8 migliori terze vanno ai sedicesimi.", "Les 2 premiers de chaque groupe et les 8 meilleurs troisièmes vont en seizièmes."],
    "Sede: {0}. Turno único: os 2 primeiros de cada grupo e os 8 melhores terceiros vão aos 16 avos de final.": ["Host: {0}. One round: the top 2 of each group and the 8 best third-placed teams reach the round of 32.", "Sede: {0}. Una sola vuelta: los 2 primeros de cada grupo y los 8 mejores terceros van a dieciseisavos.", "Sede: {0}. Girone unico: le prime 2 di ogni girone e le 8 migliori terze vanno ai sedicesimi.", "Hôte : {0}. Matchs simples : les 2 premiers de chaque groupe et les 8 meilleurs troisièmes vont en seizièmes."],
    "Sede: {0}": ["Host: {0}", "Sede: {0}", "Sede: {0}", "Hôte : {0}"],
    "{0}º lugar": ["{0} place", "{0}º puesto", "{0}º posto", "{0}e place"],
    "Classificados para os 16 avos de final!": ["Through to the round of 32!", "¡Clasificados a dieciseisavos!", "Qualificati per i sedicesimi!", "Qualifiés pour les seizièmes !"],
    "CAMPEÕES DO MUNDO!": ["WORLD CHAMPIONS!", "¡CAMPEONES DEL MUNDO!", "CAMPIONI DEL MONDO!", "CHAMPIONS DU MONDE !"],
    "Fim da Copa para vocês.": ["The Cup is over for you.", "Se acabó la Copa para ustedes.", "La Coppa è finita per voi.", "La Coupe est finie pour vous."],
    "Eliminados da Copa.": ["Knocked out of the Cup.", "Eliminados de la Copa.", "Eliminati dalla Coppa.", "Éliminés de la Coupe."],
    "PRÊMIOS DA COPA DO MUNDO": ["WORLD CUP AWARDS", "PREMIOS DE LA COPA DEL MUNDO", "PREMI DELLA COPPA DEL MONDO", "PRIX DE LA COUPE DU MONDE"],
    "Boa noite! Bem-vindos à festa de premiação da Copa do Mundo!": ["Good evening! Welcome to the World Cup awards night!", "¡Buenas noches! ¡Bienvenidos a la gala de premios de la Copa del Mundo!", "Buonasera! Benvenuti alla serata dei premi della Coppa del Mondo!", "Bonsoir ! Bienvenue à la soirée des prix de la Coupe du monde !"],
    "A sua seleção ficou em 3º lugar.": ["Your national team finished 3rd.", "Tu selección terminó 3ª.", "La tua nazionale è arrivata 3ª.", "Ta sélection a fini 3e."],
    "A sua seleção foi vice-campeã do mundo.": ["Your national team were world runners-up.", "Tu selección fue subcampeona del mundo.", "La tua nazionale è vicecampione del mondo.", "Ta sélection est vice-championne du monde."],
    "A sua seleção caiu na fase: {0}.": ["Your national team went out in the: {0}.", "Tu selección cayó en la fase: {0}.", "La tua nazionale è uscita nella fase: {0}.", "Ta sélection est tombée en : {0}."],
    "A sua seleção ficou em {0}º no grupo e foi eliminada.": ["Your national team finished {0} in the group and went out.", "Tu selección terminó {0}ª en el grupo y quedó eliminada.", "La tua nazionale è arrivata {0}ª nel girone ed è uscita.", "Ta sélection a fini {0}e du groupe et a été éliminée."],
  };
  if (typeof I18N !== 'undefined') for (const k of Object.keys(TRAD_833)) if (!I18N[k]) I18N[k] = TRAD_833[k];

  window.FutebolJS.registrarFase({ id: 'livre', nome: 'Partida livre', nucleoMinimo: '7.4.1', iniciar: async () => {}, abrir,
    _t: { preto, encarada, kitsAuto, unisDe, svgCamisa, telaAnuncioHerick, anuncioFimPartida, abertura, festaTitulo, galaPremios, fimDoTorneio, listaPremios, novoCampeonato, novaCopa, classificacao, fecharRodada, fecharFaseCopa, premiosDe, artilharia, foraDe, fecharFichas, motor, montarCfg, jogoDeHoje, estadioFinal, salvos, salvar, dados: () => ({ SBD, VZD }),
    participantes, telasNovas, escolherFrente, modoAvulso, GRUPOS_TODOS, estado: () => ({ SBD, SELM, VZD }),   // (9.6.3) para os testes da escolha dos times
    novaChamp, tabelaChamp, registrarChamp, rodadaKO, tieNosso, agregadoTie, telaSorteio, hubChamp, verTabelaChamp, confronto, telaResultado,
    novaLiberta, montarGrupos, tabelaGrupo, fecharDiaLib, avancarLib, proximaRodadaLib, telaSorteioLib, hubLib, verTabelaLib, jogoDeHoje, salvar,
    prepararLeve: async () => { if (!SBD) SBD = (await Fases.carregar('serieb')).dados; await garantirSelecoes(); },
    prepararTemaM: async () => { if (!window.TemaInter) try { await Fases.carregar('mundialTema'); } catch (e) { console.warn('[Livre] mundialTema.js:', e); } },   // (9.4.0) os temas dos Mundiais de clubes
    prepararMundial: async () => { if (!window.CopaMundo) try { await Fases.carregar('copaMundo'); } catch (e) { console.warn('[Livre] copaMundo.js:', e); } }, garantirMC, elencosDo, extraMundial, registrarMundial, hubMundial, telaSorteioMundial, verTabelaMundial, hubCopa, fecharFaseCopa, salvos, /* (9.9.0) */ novoMundial, jogoMundial, avancarMundial,   // (8.0.39) a Copa do Mundo: o tema para o modo história e as peças para os testes   // (8.0.32) o modo história só precisa dos times (sem a várzea, a Copa dos Campeões e a Libertadores)
    preparar: async () => { if (!SBD) SBD = (await Fases.carregar('serieb')).dados; await garantirSelecoes(); if (!VZD) VZD = (await Fases.carregar('varzea')).dados; if (!CP()) try { await Fases.carregar('campeoes'); } catch (e) { /* nada */ } if (!window.MundialLivre) try { await Fases.carregar('mundialLivre'); } catch (e) { /* nada */ } if (!LB()) try { await Fases.carregar('libertadores'); } catch (e) { /* nada */ } if (!window.CopaMundo) try { await Fases.carregar('copaMundo'); } catch (e) { /* nada */ } } } });
})();
