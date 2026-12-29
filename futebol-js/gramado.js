/* =====================================================================
   FUTEBOL JS · gramado.js · (9.6.2, pedido do Herick) O CARTÃO DO CLIMA E DO GRAMADO NA ABERTURA (arquivo SEPARADO)
   ---------------------------------------------------------------------
   - O PEDIDO: "Eu quero que você determine, assim como na vida real, efeitos para clima e gramado. Gramado curto e seco faz a bola rodar mais. Alto e seco trava um pouco mais. Alto e molhado
     a bola trava bastante. Esses efeitos podem ser mostrados, de forma compacta, nas cenas iniciais da partida."
   - Os números e os textos moram no jogo.js (PISO_BOLA, Gramado e TXT_PISO): aqui é só o cartão. Ele mostra o tempo, o piso, uma frase do que a bola faz e duas medidas de 1 a 5: o quanto ela
     rola e o quanto ela quica.
   - QUANDO APARECE: uma vez por partida. Na abertura completa ou curta, na entrada dos times (livre.js, cenaEntrada). Nas partidas sem essa cena (sintético, futsal, várzea, torneios, Mestre de
     Clube) ou quando ela foi pulada, no começo do sorteio da saída (sorteio.js). A escola e os treinos não têm: lá a bola é a de sempre.
   - mostrar() põe na tela e ele sai sozinho em 6 s · esconder() tira na hora. Não salva nada; não roda por quadro (um elemento da página).
   ===================================================================== */
(function () {
  'use strict';
  // os desenhos (12 x 12, brancos)
  const D = {
    sol: ['.....#......', '.#...#...#..', '..#.....#...', '....###.....', '...#####....', '##.#####.##.', '...#####....', '....###.....', '..#.....#...', '.#...#...#..', '.....#......', '............'],
    lua: ['....###.....', '..####......', '..###.......', '.###........', '.###........', '.###........', '.####.....#.', '..#####.###.', '..#########.', '...#######..', '.....###....', '............'],
    chuva: ['....####....', '..#######...', '.##########.', '############', '.##########.', '............', '..#...#...#.', '.#...#...#..', '............', '...#...#....', '..#...#.....', '............'],
    neve: ['.....#......', '...#.#.#....', '.#..###..#..', '..#..#..#...', '#..#.#.#..#.', '.#########..', '#..#.#.#..#.', '..#..#..#...', '.#..###..#..', '...#.#.#....', '.....#......', '............'],
    curta: ['............', '............', '............', '............', '............', '............', '............', '#..#..#..#..', '#.##.##.##.#', '############', '############', '............'],
    alta: ['....#.......', '.#..#....#..', '.#..##..##..', '.##.##..#..#', '..#..#.##.##', '#.##.#.#..#.', '##.#.###.##.', '.#.#####.#..', '.#########.#', '############', '############', '............'],
    sintetico: ['............', '############', '#....##....#', '#....##....#', '#...#..#...#', '#...#..#...#', '#...#..#...#', '#....##....#', '#....##....#', '############', '............', '............'],
    terra: ['............', '............', '.....##.....', '....####....', '............', '..##....###.', '.####..#####', '............', '############', '#.###.###.##', '############', '............'],
    rola: ['............', '............', '......####..', '.....##..##.', '#.##.#.##.#.', '.....#.##.#.', '##.#.##..##.', '......####..', '............', '############', '............', '............'],
    quica: ['............', '.......###..', '......##.##.', '...#..#...#.', '..#...##.##.', '.#.....###..', '.#..........', '#...........', '#...........', '############', '............', '............'],
  };
  D.quadra = D.sintetico;
  const feitos = {};
  function icone(k, t) {
    if (!feitos[k]) { let d = ''; D[k].forEach((l, y) => { for (let x = 0; x < 12; x++) if (l[x] === '#') { let w = 1; while (l[x + w] === '#') w++; d += 'M' + x + ' ' + y + 'h' + w + 'v1h-' + w + 'z'; x += w; } }); feitos[k] = d; }
    return '<svg viewBox="0 0 12 12" width="' + t + '" height="' + t + '" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff" d="' + feitos[k] + '"/></svg>';
  }
  const rola = (a) => { const r = 1 / a; return r > 1.2 ? 5 : r > 1.03 ? 4 : r > 0.9 ? 3 : r > 0.68 ? 2 : 1; }, quica = (q) => (q > 0.54 ? 5 : q > 0.46 ? 4 : q > 0.38 ? 3 : q > 0.28 ? 2 : 1);
  function css() {
    if (document.getElementById('gmCss')) return; const st = document.createElement('style'); st.id = 'gmCss';
    st.textContent = `
#gmCartao { position: absolute; z-index: 46; left: 14px; top: 12px; display: flex; align-items: center; gap: 9px; box-sizing: border-box; max-width: calc(100% - 150px); padding: 6px 11px 6px 9px; background: rgba(8, 6, 4, .74); color: #fff; pointer-events: none; opacity: 0; transition: opacity .35s linear; }
#gmCartao.on { opacity: 1; }
#gmCartao svg { display: block; flex: none; }
#gmCartao .tx { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
#gmCartao b { font: 700 12px/1.1 var(--font-display); letter-spacing: .03em; }
#gmCartao em { font: 600 12px/1.15 var(--font-body); font-style: normal; color: #ffe07a; }
#gmCartao .md { display: flex; flex-direction: column; gap: 4px; padding-left: 9px; border-left: 2px solid rgba(255, 255, 255, .22); }
#gmCartao .md > div { display: flex; align-items: center; gap: 5px; }
#gmCartao .md i { display: block; width: 7px; height: 8px; margin-right: -3px; background: rgba(255, 255, 255, .24); }
#gmCartao .md i.on { background: #ffe07a; }`;
    document.head.appendChild(st);
  }
  let el = null, tira = 0;
  function esconder(ja) { clearTimeout(tira); const e = el; el = null; if (!e) return; if (ja) return void e.remove(); e.classList.remove('on'); setTimeout(() => e.remove(), 380); }
  // uma vez por partida; devolve true quando apareceu
  function mostrar(op) {
    const P = PARTIDA, p = P && Gramado.piso(P); if (!p || (P.cartaoCampo && !(op && op.deNovo))) return false; css(); esconder(true); P.cartaoCampo = true;
    const cl = PISO_BOLA[p][P.clima] ? P.clima : 'seco', L = PISO_BOLA[p][cl], tx = TXT_PISO[p][cl], blocos = (n) => [1, 2, 3, 4, 5].map((i) => '<i' + (i <= n ? ' class="on"' : '') + '></i>').join('');
    el = document.createElement('div'); el.id = 'gmCartao';
    el.innerHTML = icone(cl === 'seco' ? (P.horario === 'noite' ? 'lua' : 'sol') : cl, 28) + icone(p, 28) + '<div class="tx"><b></b><em></em></div><div class="md"><div>' + icone('rola', 15) + blocos(rola(L[0])) + '</div><div>' + icone('quica', 15) + blocos(quica(L[1])) + '</div></div>';
    el.querySelector('b').textContent = T(tx[0]); el.querySelector('em').textContent = T(tx[1]);
    (document.getElementById('raizJogo') || document.body).appendChild(el); void el.offsetWidth; el.classList.add('on');
    tira = setTimeout(() => esconder(), (op && op.seg || 6) * 1000); return true;
  }
  window.FutebolJS.registrarFase({ id: 'gramado', nome: 'O cartão do clima e do gramado', nucleoMinimo: '9.6.2', iniciar: async () => {}, mostrar, esconder, _t: { rola, quica } });
})();
