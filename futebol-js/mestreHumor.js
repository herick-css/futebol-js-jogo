/* =====================================================================================================================
   FUTEBOL JS · mestreHumor.js · (8.23.0, pedido do Herick) MESTRE DE CLUBE: A INSPIRAÇÃO DE CADA JOGADOR
   ---------------------------------------------------------------------------------------------------------------------
   - O PEDIDO: "uma variável de inspiração para melhorar a qualidade de um jogador (...) conforme tomemos decisões essas coisas possam ser afetadas, ser
     tipo um humor do jogador. Pode representar por um emoji que varia para 5 (pior, ruim, neutro, bom, melhor)" e "quero que os efeitos tenham impactos
     reais nas partidas".
   - A CONTA é do mestreNucleo.js (j.hi, de 0 a 100; hiDe, cara, inspirar, PESO_HI): entra no rende(), que vale igual no jogar, no comandar, na prancheta e no
     "só o resultado". Este arquivo só DESENHA: a carinha em pixel art (nada de emoji do aparelho), o nome de cada estado e o que ele vale em campo.
   - QUEM MUDA: toda escolha que mexe na moral (E.m e E.todos do mestreEventos.js), as que mexem direto (E.hi, E.hiT), as entrevistas, o treino (dia inspirado),
     a nota e os gols. Quem volta ao normal: o moralSemana() do núcleo, uns 20% por semana.
   - AS MARCAS (S.mk): cada decisão guarda quanto mudou a chance de vencer o próximo jogo (a do M.chances); a tela antes do jogo mostra as últimas e o jogo limpa.
   - QUEM CHAMA: mestrePaineis.js, mestreTreino.js, mestreJogo.js e mestreCenas.js (o quadrinho), pelo K.HU.
   - DESEMPENHO: cada carinha é montada uma vez e reaproveitada (texto SVG guardado). Nada roda por quadro.
   ===================================================================================================================== */
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  let K = null, M = null; const S = () => M.S;
  const NOME = [X('Abatido|Abatida', 'Down|Down', 'Abatido|Abatida', 'Abbattuto|Abbattuta', 'Abattu|Abattue'), X('Desanimado|Desanimada', 'Flat|Flat', 'Desanimado|Desanimada', 'Scarico|Scarica', 'Morose|Morose'), X('Neutro|Neutra', 'Steady|Steady', 'Neutro|Neutra', 'Neutro|Neutra', 'Neutre|Neutre'), X('Animado|Animada', 'Upbeat|Upbeat', 'Animado|Animada', 'Carico|Carica', 'Motivé|Motivée'), X('Inspirado|Inspirada', 'Inspired|Inspired', 'Inspirado|Inspirada', 'Ispirato|Ispirata', 'Inspiré|Inspirée')];
  const TX = {
    insp: X('Inspiração', 'Inspiration', 'Inspiración', 'Ispirazione', 'Inspiration'), campo: X('em campo', 'on the pitch', 'en la cancha', 'in campo', 'sur le terrain'), vencer: X('Vencer o próximo jogo', 'Win the next match', 'Ganar el próximo partido', 'Vincere la prossima partita', 'Gagner le prochain match'),
    pesou: X('O que você decidiu', 'What you decided', 'Lo que decidiste', 'Quello che hai deciso', 'Ce que vous avez décidé'), hoje: X('Como eles chegam', 'How they arrive', 'Cómo llegan', 'Come arrivano', 'Dans quel état ils arrivent'), eram: X('{0}% antes', '{0}% before', '{0}% antes', '{0}% prima', '{0} % avant'),
  };
  // ---- as carinhas: 12 x 12, a cor do estado e os traços escuros
  const COR = ['#d8503a', '#e8923c', '#e6c65a', '#9ccf52', '#4fc36a'], DISCO = ['...######...', '.##########.', '.##########.', '############', '############', '############', '############', '############', '############', '.##########.', '.##########.', '...######...'];
  const TRACO = [
    ['............', '............', '..#......#..', '...#....#...', '..##....##..', '..##....##..', '............', '....####....', '...#....#...', '..#......#..', '............', '............'],
    ['............', '............', '............', '...#....#...', '...#....#...', '...#....#...', '............', '....####....', '...#....#...', '............', '............', '............'],
    ['............', '............', '............', '...#....#...', '...#....#...', '...#....#...', '............', '............', '...######...', '............', '............', '............'],
    ['............', '............', '............', '...#....#...', '...#....#...', '...#....#...', '............', '..#......#..', '...#....#...', '....####....', '............', '............'],
    ['............', '............', '..##....##..', '.#..#..#..#.', '............', '............', '..########..', '..########..', '..########..', '...######...', '............', '............']];
  const linhas = (L) => { let d = ''; L.forEach((l, y) => { for (let x = 0; x < 12; x++) if (l[x] === '#') { let w = 1; while (l[x + w] === '#') w++; d += 'M' + x + ' ' + y + 'h' + w + 'v1h-' + w + 'z'; x += w; } }); return d; }, dD = linhas(DISCO), dT = TRACO.map(linhas), feitas = {};
  // n: 0 a 4 (ou o jogador). O nome do estado vai no aria-label
  function cara(n, t, g) { if (n && typeof n === 'object') { g = n.g; n = M.cara(n); } t = t || 18; const nm = nome(n, g), k = n + '|' + t + '|' + nm; return feitas[k] || (feitas[k] = '<svg class="meIco meCara" viewBox="0 0 12 12" width="' + t + '" height="' + t + '" shape-rendering="crispEdges" role="img" aria-label="' + nm + '"><path fill="' + COR[n] + '" d="' + dD + '"/><path fill="#2a1408" d="' + dT[n] + '"/></svg>'); }
  function nome(n, g) { if (n && typeof n === 'object') { g = n.g; n = M.cara(n); } const q = T(NOME[n]).split('|'); return q[g === 'F' && q[1] ? 1 : 0]; }
  const sinal = (v) => (v > 0 ? '+' : v < 0 ? '−' : ''), vale = (j) => Math.round((M.hiDe(j) - 50) / 50 * M.PESO_HI * 10);   // em pontos da nota que aparece no elenco (0 a 100)
  // a caixinha da ficha: a carinha, o nome e quanto vale em campo
  const caixa = (j) => { const v = vale(j); return '<div class="meNum meHum"><span>' + K.esc(T(TX.insp)) + '</span><b>' + cara(j, 20) + '<em>' + K.esc(nome(j)) + '</em></b><span class="' + (v > 0 ? 'bom' : v < 0 ? 'mau' : '') + '">' + (v ? sinal(v) + Math.abs(v) + ' ' + K.esc(T(TX.campo)) : '&nbsp;') + '</span></div>'; };
  // antes do jogo: os 11 com a carinha de cada um (os mais altos e os mais baixos primeiro), e o que as decisões da semana mudaram na chance
  function antesHtml() {
    const s = S(), L = s.tit.map(M.acha).filter(Boolean).map((j) => [j, M.hiDe(j)]).filter((x) => M.cara(x[0]) !== 2).sort((a, b) => Math.abs(b[1] - 50) - Math.abs(a[1] - 50)).slice(0, 6), mk = (s.mk || []).slice(0, 3); if (!L.length && !mk.length) return '';
    return (L.length ? '<h4>' + K.esc(T(TX.hoje)) + '</h4><div class="huL">' + L.sort((a, b) => b[1] - a[1]).map(([j]) => { const v = vale(j); return '<span>' + cara(j, 20) + '<b>' + K.esc(j.n) + '</b><i class="' + (v > 0 ? 'bom' : 'mau') + '">' + sinal(v) + Math.abs(v) + '</i></span>'; }).join('') + '</div>' : '') +
      (mk.length ? '<h4>' + K.esc(T(TX.pesou)) + '</h4><div class="huL um">' + mk.map((m) => '<span><b>' + K.esc(M.texto(m.t, m.a)) + '</b><i class="' + (m.d > 0 ? 'bom' : 'mau') + '">' + sinal(m.d) + Math.abs(m.d) + '%</i></span>').join('') + '</div>' : '');
  }
  // ---- a chance de vencer o próximo jogo, em %, ou null (sem jogo à vista, ou longe demais para uma conversa de hoje pesar)
  function chance() { const p = M.proximo(); if (!p || p.em > 5) return null; try { return M.chances(p).v; } catch (e) { return null; } }
  function marcar(t, a, d) { if (!d) return; const s = S(); s.mk = [{ t, a: (a || []).map((v) => (typeof v === 'number' || typeof v === 'string' ? v : '')), d }].concat(s.mk || []).slice(0, 5); }
  // uma linha do quadrinho das cenas para as duas chaves novas: hi (a carinha de antes, apagada, e a de agora) e ch (a chance)
  function linha(d) {
    if (d[0] === 'hi') return '<span class="dif ' + (d[1] > 0 ? 'b' : 'r') + '"><u class="huA">' + cara(M.cara(d[2]), 18, d[4]) + '</u>' + cara(M.cara(d[3]), 22, d[4]) + '<span>' + K.esc(nome(M.cara(d[3]), d[4])) + '</span></span>';
    if (d[0] === 'ch') return '<span class="dif ' + (d[1] > 0 ? 'b' : 'r') + '">' + K.ico('taca', 18) + '<span>' + K.esc(T(TX.vencer)) + ' ' + d[3] + '% <small>(' + K.esc(Tf(TX.eram, d[2])) + ')</small></span></span>'; return '';
  }
  function css() { if (document.getElementById('huCss')) return; const c = document.createElement('style'); c.id = 'huCss'; c.textContent = '.meCara { flex: none; } #mestre .meHum b { display: flex; align-items: center; gap: 5px; } #mestre .meHum em { font: 700 12px/1.05 var(--font-body); overflow-wrap: anywhere; min-width: 0; } #mestre .huL { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 3px 10px; } #mestre .huL.um { grid-template-columns: 1fr; } #mestre .huL > span { display: flex; align-items: center; gap: 6px; min-height: 22px; } #mestre .huL b { flex: 1 1 auto; min-width: 0; font: 600 12px/1.05 var(--font-body); overflow-wrap: anywhere; } #mestre .huL i { flex: none; font: 700 12px/1 var(--font-body); } .dif .huA { opacity: .45; display: inline-flex; text-decoration: none; }'; document.head.appendChild(c); }
  window.FutebolJS.registrarFase({ id: 'mestreHumor', nome: 'Mestre de Clube (a inspiração)', nucleoMinimo: '8.23.0', iniciar: async () => {}, ligar: (k) => { K = k; M = k.M; css(); }, cara, nome, vale, caixa, antesHtml, chance, marcar, linha, NOME, TX, COR });
})();
