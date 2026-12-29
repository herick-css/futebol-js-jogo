/* =====================================================================
   FUTEBOL JS · banco.js · (9.6.1, pedido do Herick) O BANCO DE RESERVAS VIVO E A CENA DA SUBSTITUIÇÃO
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'banco' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. O jogo.js chama
     window.Banco em atualizarBanco, atualizarTecnicos, atualizarQuarto, iniciarSubstituicao, atualizarSubstituicao, cameraSubstituicao e
     terminarSubstituicao. Sem este arquivo, o jogo.js continua com o banco simples de antes (cada função tem o caminho antigo).
   - QUEM ESTÁ AQUI: os reservas (reservasBanco, do jogo.js), os dois técnicos (tecnicos), o quarto árbitro (Q4), o bandeirinha do lado dos
     bancos e, na cena da troca, quem sai, quem entra e o juiz.
   - O QUE CADA UM FAZ (d.modo dos reservas): 'banco' (sentado, à toa ou reagindo) · 'anda' (seguindo d.rota) · 'aquece' (na beira do campo,
     com o colete) · 'tecnico' (ouvindo a instrução antes de entrar) · 'espera' (do lado do quarto árbitro) · 'empe' (sem lugar: de pé ao lado).
   - OS LANCES: lance(tipo, time) recebe o que aconteceu de verdade: 'trave' 'fora' 'defesa' 'drible' (do Torcida, jogo.js) e os que o vigia()
     lê do estado da partida: 'gol' 'falta' 'amarelo' 'vermelho' 'penalti' 'impedimento' 'var' 'anulado' 'lesao' 'fim'. time = o time FAVORECIDO
     pelo lance. Cada pessoa responde com um atraso e um jeito dela. Sem lance, o banco muda com o placar, o tempo e onde está a bola.
   - NINGUÉM ATRAVESSA NINGUÉM: há duas faixas na frente do banco (uma para cada sentido), o assento é de quem sentou (lugar livre é conta de
     corpo) e separar() afasta quem encostou. Se encostar mesmo assim, os dois cambaleiam (esbarrao, o balancoDeFora do jogo.js).
   - A NOTA DE CADA UM EM CAMPO (nota(p), de 0 a 10; começa em 6): vigia() soma passe certo, bola perdida, roubada, drible, chute, gol, passe
     para gol, falta, cartão e gol sofrido. Serve para a reação da torcida, do técnico e do banco a quem sai:
       ruim (vaia) · neutro (uns aplaudem, outros nem isso) · bem (aplausos) · otimo (aplausos de pé) · lesao (aplausos de apoio, sempre)
   - A CENA DA TROCA (G.subst.novo): uma abertura sorteada sem repetir ('bandeira' o bandeirinha com a bandeira na horizontal, 'inspecao' o quarto
     árbitro olhando as chuteiras, 'juiz' o juiz parando o jogo), a placa, quem sai (de frente, no jeito da nota dele), a torcida, o toque de mãos
     e a entrada. A partir da 3ª troca do outro time a cena é curta. O cumprimento do técnico e dos colegas continua com o jogo já rolando.
   - DESEMPENHO: nenhum boneco novo (os mesmos reservas); o colete é uma malha dividida por todos. As contas são de 16 pessoas por quadro. A
     reação da torcida é toda na placa de vídeo (crowd.reagir). Não salva nada.
   - Testes: window.Banco._t
   ===================================================================== */
(function () {
  'use strict';
  const PI = Math.PI, CAMPO = PI / 2, sn = Math.sin, lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, suave = (k) => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
  const sorte = (L) => L[Math.random() * L.length | 0], entre = (a, b) => a + Math.random() * (b - a);
  const pesa = (L) => { let r = Math.random() * L.reduce((s, x) => s + x[1], 0); for (const [a, w] of L) { r -= w; if (r <= 0) return a; } return L[0][0]; };

  // ================================================================== AS MEDIDAS (a partir da linha lateral do lado dos bancos)
  //   bandeirinha 1,3 · espera 2,4 · técnico 2,6 a 3,1 · faixa de quem vem 3,42 · faixa de quem vai 3,9 · joelhos do banco 4,45 · assento 4,88
  const Z = { tec: 2.85, vem: 3.42, vai: 3.9, aquece: [2.75, 3.45] };
  const z0 = () => -HALF_W;
  const lado = (t) => (t === 0 ? -1 : 1);
  const RELOGIO = { t: 0 };                            // o relógio daqui: para na pausa e desacelera junto com a câmera lenta
  let partida = null, vg = null;                       // vg: o que o vigia lembra do quadro anterior

  // ================================================================== AS POSES
  //   Uma pose é um objeto com os ângulos (os que faltam valem 0): e = esquerdo, d = direito · ez/dz ombro para a frente, ex/dx para o lado (o
  //   esquerdo abre com +, o direito com -) · ecx, ecz / dcx, dcz cotovelo · pe, pd quadril · je, jd joelho · px abre as pernas · cz, cx tronco ·
  //   cab cabeça para cima e para baixo · cy cabeça para o lado · y altura · fr, lx passo para a frente e para o lado · yaw giro do corpo.
  const CAMPOS = ['ez', 'ex', 'ecx', 'ecz', 'dz', 'dx', 'dcx', 'dcz', 'pe', 'pd', 'je', 'jd', 'px', 'cz', 'cx', 'cab', 'cy', 'y', 'fr', 'lx', 'yaw'];
  const TP = TEC_POSES, B = {                          // braços prontos (os três primeiros vêm dos do técnico, já conferidos caixa por caixa)
    cruzados: TP.cruzados, queixo: TP.queixo, cintura: TP.cintura,
    costas: { ez: -0.9, ex: 0.06, ecx: -1.11, ecz: 0.72, dz: -0.9, dx: -0.06, dcx: 1.11, dcz: 0.72 },
    peito: { dz: 0.94, dx: -0.04, dcx: 1.34, dcz: 2.07, ez: 0.1, ex: 0.12 },
    cabeca: { ez: 2.55, ex: -0.12, ecz: 1.55, dz: 2.55, dx: 0.12, dcz: 1.55 },                  // mãos na cabeça com os cotovelos para a frente (não batem no vizinho)
    megafone: { ez: 1.5, ex: -0.08, ecx: -1.27, ecz: 0.61, dz: 1.5, dx: 0.08, dcx: 1.27, dcz: 0.61 },
    boca: { dz: 1.5, dx: 0.08, dcx: 1.27, dcz: 0.61, ez: 0.12, ex: 0.12 },
    solto: { ex: 0.1, dx: -0.1 },
  };
  const J = (...a) => Object.assign({}, ...a);
  const SENTA = { y: BANCO_SENTA_Y, pe: 1.5, pd: 1.5, je: -1.5, jd: -1.5 };
  const joelhos = { ez: 0.75, ex: 0.12, dz: 0.75, dx: -0.12 };
  const palmas = (t, forte) => { const c = 0.4 + Math.max(0, sn(t * (forte ? 17 : 13))) * 0.24; return { ez: 1.2, ex: -c, ecz: 0.35, dz: 1.2, dx: c, dcz: 0.35 }; };
  const palmasAlto = (t) => { const c = 0.4 + Math.max(0, sn(t * 14)) * 0.24; return { ez: 1.5, ex: -c, ecz: 0.2, dz: 1.5, dx: c, dcz: 0.2 }; };   // na altura do peito: mais alto tapava o rosto

  // ---- sentado, à toa. (t: o relógio dele, v: 0 a 1, o jeito dele)
  const ATOA = {
    joelhos: (t) => J(SENTA, joelhos, { cz: sn(t * 0.7) * 0.03 }),
    cruzados: (t) => J(SENTA, B.cruzados, { cz: 0.05 + sn(t * 0.6) * 0.02 }),
    inclina: (t) => J(SENTA, { ez: 0.95, ex: 0.05, ecz: 0.5, dz: 0.95, dx: -0.05, dcz: 0.5, cz: -0.3 + sn(t * 0.9) * 0.02, cab: 0.16 }),
    queixo: (t) => J(SENTA, B.queixo, { cz: -0.1 + sn(t * 0.8) * 0.02 }),
    perna: (t) => J(SENTA, joelhos, { pe: 1.5 + Math.max(0, sn(t * 15)) * 0.1, cz: -0.16 }),                                        // a perna que não para quieta
    fala: (t, v, d) => J(SENTA, { ez: 0.6, ex: 0.1, dz: 0.85 + sn(t * 3.1) * 0.2, dx: 0.02, dcz: 1.0 + sn(t * 4.3) * 0.3, dcx: 0.3, yaw: d.vira * 0.5, cab: 0.03 + sn(t * 3.7) * 0.05, cy: d.vira * 0.35 }),
    ouve: (t, v, d) => J(SENTA, joelhos, { yaw: d.vira * 0.4, cab: 0.03 + Math.max(0, sn(t * 2.4)) * -0.12, cy: d.vira * 0.35 }),
    aponta: (t) => J(SENTA, { ez: 0.75, ex: 0.12, dz: 1.5 + sn(t * 2.4) * 0.05, dx: -0.02, cz: -0.12 }),
    estica: (t) => J(SENTA, { ez: 2.75, ex: 0.16, dz: 2.75, dx: -0.16, cz: 0.16 + sn(t * 1.2) * 0.04, cab: 0.18 }),
    agua: (t) => { const g = suave(sn(lim(t / 3, 0, 1) * PI) * 1.6); return J(SENTA, { ez: 0.75, ex: 0.12, dz: mix(0.8, 1.55, g), dx: 0.05, dcx: mix(0, 1.2, g), dcz: mix(0.4, 0.75, g), cab: 0.02 + 0.16 * g }); },
    meiao: (t) => J(SENTA, { ez: 0.9 + sn(t * 5) * 0.08, ex: -0.06, dz: 0.9 - sn(t * 5) * 0.08, dx: 0.06, cz: -0.52, cab: -0.16 }),
  };
  // ---- sentado, reagindo
  const S_REAGE = {
    tenso: (t, v) => J(SENTA, v < 0.35 ? B.queixo : v < 0.6 ? B.megafone : joelhos, { cz: -0.24 - sn(t * 3) * 0.03, cab: 0.1, pe: 1.5 + (v > 0.7 ? Math.max(0, sn(t * 15)) * 0.1 : 0) }),
    aplaude: (t) => J(SENTA, palmas(t), { cz: -0.04 }),
    quase: (t, v) => J(SENTA, v < 0.6 ? B.cabeca : B.queixo, { cz: v < 0.6 ? 0.14 : -0.12, cab: v < 0.6 ? 0.12 : 0 }),
    triste: (t, v) => J(SENTA, v < 0.4 ? { ez: 0.35, ex: 0.1, dz: 0.35, dx: -0.1 } : v < 0.7 ? B.cabeca : B.queixo, { cz: v < 0.4 || v >= 0.7 ? -0.3 : -0.36, cab: v < 0.7 ? -0.45 : -0.2 }),
    reclama: (t) => { const w = sn(t * 9) * 0.12; return J(SENTA, { ez: 1.0 + w, ex: -0.15, ecz: 1.0, dz: 1.0 - w, dx: 0.15, dcz: 1.0, cz: -0.12, cab: 0.08 }); },
    alivio: (t) => J(SENTA, B.peito, { cz: 0.16 - Math.exp(-t) * 0.2, cab: 0.1 }),
    ri: (t) => J(SENTA, { ez: 0.75, ex: 0.12, dz: 0.75, dx: -0.12, cz: sn(t * 13) * 0.05 - 0.08, cab: 0.12 }),
    nega: (t) => J(SENTA, B.cruzados, { cy: sn(t * 5) * 0.4, cab: -0.08 }),
  };
  // ---- de pé, reagindo (levanta e dá um passo para a frente; ímpar mais à frente que par: ninguém bate no vizinho)
  const passo = (d) => (d.assento % 2 ? 0.98 : 0.6);
  const P_REAGE = {
    pula: (t, v, d) => { const w = sn(t * 8) * 0.12, a = Math.min(1, t * 2.2); return { ez: 2.9 + w, ex: 0.08, dz: 2.9 - w, dx: -0.08, y: Math.max(0, sn(t * 9)) * 0.17 * a, fr: passo(d), cab: 0.14 }; },
    soco: (t, v, d) => { const g = Math.max(0, sn(t * 7)); return { ez: 0.3, ex: 0.15, ecz: 1.2, dz: 1.7 + g * 1.1, dx: -0.06, dcz: 1.5 - g * 1.3, y: g * 0.1, fr: passo(d), cz: -0.05 }; },
    abraco: (t, v, d) => ({ ez: 1.5, ex: d.vira > 0 ? -0.1 : 0.55, ecx: 0, ecz: 0.55, dz: 1.5, dx: d.vira > 0 ? -0.55 : 0.1, dcz: 0.55, fr: 0.78, lx: d.vira * 0.27, yaw: d.vira * 1.35, y: Math.max(0, sn(t * 7.5)) * 0.1 }),
    corre: (t, v, d) => { const w = sn(t * 8.5) * 0.14; return { ez: 2.5, ex: 0.3 + w, dz: 2.5, dx: -0.3 + w, y: Math.max(0, sn(t * 8.5)) * 0.14, fr: passo(d) + 0.12, cab: 0.12 }; },
    cabeca: (t, v, d) => J(B.cabeca, { fr: passo(d) * 0.8, cz: 0.1 - Math.min(1, t * 0.6) * 0.16, cab: 0.1 }),
    reclama: (t, v, d) => { const w = sn(t * 8) * 0.16; return { ez: 1.15 + w, ex: 0.1, ecz: 0.75, dz: 1.15 - w, dx: -0.1, dcz: 0.75, fr: passo(d), cz: -0.08, cab: 0.06 }; },
    cartao: (t, v, d) => ({ ez: 0.3, ex: 0.12, dz: 2.75 + sn(t * 9) * 0.16, dx: -0.06, fr: passo(d), cab: 0.08 }),                 // pede o cartão com a mão no alto
    aplaude: (t, v, d) => J(palmas(t, true), { fr: passo(d), cz: -0.03 }),
    olha: (t, v, d) => J(v < 0.5 ? B.cintura : B.cruzados, { fr: passo(d), cab: 0.05, cz: -0.04 }),                                 // de pé para ver melhor (pênalti, VAR)
    roda: (t, v, d) => ({ ez: 1.85, ex: 0.62, dz: 1.85, dx: -0.62, fr: 0.82, lx: (d.assento - 2.5) * 0.36, y: 0, cz: -0.06 + sn(t * 2) * 0.015 }),   // o pênalti a favor: abraçados em fila
    tela: (t, v, d) => TELA(t, { fr: passo(d) }),
  };
  function TELA(t, o) {                                // desenha a televisão no ar: em cima, dos lados, embaixo
    const k = (t * 0.9) % 1, a = k < 0.3 ? k / 0.3 : k < 0.5 ? 1 : k < 0.8 ? 1 - (k - 0.5) / 0.3 : 0, b = k < 0.3 ? 0 : k < 0.5 ? (k - 0.3) / 0.2 : k < 0.8 ? 1 : 1 - (k - 0.8) / 0.2, z = mix(2.0, 1.35, b), x = mix(-0.12, 0.34, a);
    return J({ ez: z, ex: x, ecz: 0.12, dz: z, dx: -x, dcz: 0.12, cab: 0.04 }, o);
  }
  // ---- o aquecimento (o corpo todo). d.at: o que está fazendo; t: há quanto tempo
  const AQUECE = {
    polichinelo: (t) => { const g = Math.abs(sn(t * 5.2)); return { ez: 0.1, ex: 0.15 + g * 2.6, dz: 0.1, dx: -0.15 - g * 2.6, px: g * 0.42, y: Math.abs(sn(t * 10.4)) * 0.07 }; },
    bracos: (t) => { const a = t * 5; return { ez: 1.5 + sn(a) * 1.5, ex: 0.4 + Math.cos(a) * 0.3, dz: 1.5 + sn(a) * 1.5, dx: -0.4 - Math.cos(a) * 0.3, y: Math.max(0, sn(t * 6)) * 0.03 }; },
    coxa: (t) => { const q = (t % 7) < 3.5; return J({ ez: 0.55, ex: 0.35, dz: -0.55, dx: -0.12, dcz: 0.35, cz: -0.05 }, q ? { pd: -0.12, jd: -2.1 } : { pe: -0.12, je: -2.1, ez: -0.55, ex: 0.12, ecz: 0.35, dz: 0.55, dx: -0.35, dcz: 0 }); },   // puxa o pé para trás, um de cada vez
    desce: (t) => { const g = suave(Math.min(1, t / 1.2)); return { ez: 1.55 * g + 0.1, ex: 0, dz: 1.55 * g + 0.1, dx: 0, cz: -0.95 * g + sn(t * 2.2) * 0.05 * g, px: 0.18, cab: -0.05 }; },   // a mão na direção do pé
    lado: (t) => { const s = sn(t * 1.3); return { ez: 0.15, ex: s > 0 ? 2.75 : 0.15, dz: 0.15, dx: s > 0 ? -0.15 : -2.75, cx: s * 0.28, px: 0.26 }; },
    quadril: (t) => J(B.cintura, { cx: sn(t * 2.4) * 0.14, cz: Math.cos(t * 2.4) * 0.09, px: 0.18 }),
    pulo: (t) => { const g = Math.max(0, sn(t * 6)); return { ez: 0.5 + g * 1.7, ex: 0.12, dz: 0.5 + g * 1.7, dx: -0.12, y: g * 0.26, je: -(1 - g) * 0.35, jd: -(1 - g) * 0.35, pe: (1 - g) * 0.2, pd: (1 - g) * 0.2 }; },
  };
  const PARADOS = Object.keys(AQUECE);
  // esperando a vez, do lado do quarto árbitro: pulinhos, puxa a camisa, gira o pescoço, olha o campo
  const ESPERA = [
    (t) => ({ ez: 0.35 + sn(t * 12) * 0.12, ex: 0.12, ecz: 0.7, dz: 0.35 - sn(t * 12) * 0.12, dx: -0.12, dcz: 0.7, y: Math.max(0, sn(t * 12)) * 0.05 }),
    (t) => J(B.cintura, { cab: 0.05, cy: sn(t * 1.6) * 0.4 }),
    (t) => ({ ez: 0.62, ex: -0.1, ecz: 0.5 + sn(t * 5) * 0.12, dz: 0.62, dx: 0.1, dcz: 0.5 + sn(t * 5) * 0.12, cab: -0.16 }),     // ajeita a camisa
    (t) => { const g = Math.max(0, sn(t * 4)); return { ez: 0.4 + g, ex: 0.12, dz: 0.4 + g, dx: -0.12, y: g * 0.2 }; },
  ];

  // ---- o técnico (os que já existem no jogo.js — cintura, cruzados, queixo, aponta, chama, aplaude, reclama, comemora, gesto, fala — e os novos)
  const TEC = {
    calma: (t) => { const g = sn(t * 4.6) * 0.16; return { ez: 1.05 + g, ex: 0.16, ecz: 0.15, dz: 1.05 + g, dx: -0.16, dcz: 0.15, cz: -0.03 }; },                      // as mãos para baixo: segura a bola
    recua: (t) => { const g = sn(t * 5) * 0.5; return { ez: 0.9, ex: 0.55 + g * 0.35, ecz: 0.7 + g * 0.5, dz: 1.2, dx: -0.35 + g * 0.35, dcz: 0.7 + g * 0.5, cz: 0.05 }; },   // volta, volta!
    relogio: (t) => ({ ez: 1.0, ex: -0.06, ecx: -1.1, ecz: 0.55, dz: 1.2, dx: 0.12, dcx: 0.85, dcz: 0.95 + Math.max(0, sn(t * 9)) * 0.16, cab: 0.02 }),
    tela: (t) => TELA(t),
    pedeCartao: (t) => ({ ez: 0.85, ex: 0.55, ecz: 0.75, dz: 2.8 + sn(t * 8) * 0.16, dx: -0.08 }),
    soco: (t) => { const g = Math.max(0, sn(t * 6.5)); return { ez: 0.25, ex: 0.2, ecz: 1.3, dz: 0.9 + g * 0.5, dx: -0.1, dcz: 2.0 - g * 0.9, cz: -0.08, y: g * 0.05 }; },
    grita: (t) => J(B.megafone, { cz: -0.1 + sn(t * 7) * 0.03, cab: 0.06 }),
    costas: () => J(B.costas, { cab: 0.02 }),
    peito: (t) => J(B.peito, { cz: 0.08, cab: 0.12 + sn(t) * 0.02 }),
    desolado: (t) => J(B.cintura, { cab: -0.4, cy: sn(t * 1.5) * 0.35, cz: -0.06 }),
    ceu: () => ({ ez: 2.5, ex: 0.42, dz: 2.5, dx: -0.42, cab: 0.2, cz: 0.08 }),
    chutaAr: (t) => ({ ez: 0.4, ex: 0.4, dz: -0.4, dx: -0.3, pd: t < 0.45 ? mix(-0.5, 1.1, suave(t / 0.45)) : mix(1.1, 0, suave((t - 0.45) / 0.4)), cz: 0.08 }),
    abraca: (t) => ({ ez: 1.45, ex: -0.12, ecz: 0.4, dz: 1.45, dx: 0.1, dcz: 0.4 + Math.max(0, sn(t * 9)) * 0.14 }),
    aperta: (t) => ({ ez: 0.1, ex: 0.12, dz: 1.15 + sn(t * 12) * 0.08, dx: 0.12, dcz: 0.35 }),
    ombro: (t) => ({ ez: 0.1, ex: 0.12, dz: 1.55, dx: 0.0, dcz: 0.12 + Math.max(0, sn(t * 8)) * 0.16 }),
    instrui: (t) => ({ ez: 1.35, ex: -0.05, ecz: 0.15, dz: 1.0 + sn(t * 3.7) * 0.35, dx: -0.1 + sn(t * 2.3) * 0.2, dcz: 0.9 + sn(t * 4.9) * 0.4, cz: -0.05 }),
  };
  const poseDoTecnico = (a, r, t) => (TEC[a] ? TEC[a](r, t) : J(poseTecnico(a, r, t), a === 'cabeca' ? { cab: -0.35 } : a === 'reclama' ? { cz: -0.08 } : a === 'comemora' ? { y: Math.abs(sn(r * 5.5)) * 0.2 } : null));

  // aplica a pose no boneco, chegando devagar (kv: a pressa). o: { x, z, ang, andando (fase do passo, amplitude), sombra }
  function aplicar(d, m, alvo, o, dt, kv) {
    const V = d.pv || (d.pv = {}), k = d.pvNovo === false ? 1 - Math.exp(-(kv || 11) * dt) : 1; d.pvNovo = false;
    for (const c of CAMPOS) { const a = alvo[c] || 0; V[c] = V[c] == null ? a : V[c] + (a - V[c]) * k; }
    const A = d.passoK = mix(d.passoK || 0, o.amp || 0, 1 - Math.exp(-10 * dt)), bal = sn(d.anim || 0) * A, z = (v) => (Math.abs(v) < 0.02 ? 0 : v), sent = lim(V.pe / 1.5, 0, 1), c = Math.cos(o.ang), s = sn(o.ang);
    const rec = sn(V.cz) * 0.74, x = o.x + c * (V.fr + rec) - s * V.lx, zz = o.z + s * (V.fr + rec) + c * V.lx, sobe = 0.74 * (1 - Math.cos(V.cz));   // o tronco gira em volta dos pés: aqui o quadril fica no lugar e as pernas não inclinam junto
     d.rx = x; d.rz = zz;                                       // (onde ele está desenhado: é daí que sai a batida de corpo)
    m.raiz.position.set(x, V.y + sobe + Math.abs(bal) * 0.05, zz); m.raiz.rotation.x = 0; m.raiz.rotation.z = 0; m.raiz.rotation.y = -(o.ang + V.yaw);
    m.pernaE.rotation.z = V.pe - V.cz + bal; m.pernaD.rotation.z = V.pd - V.cz - bal; m.pernaE.rotation.x = V.px; m.pernaD.rotation.x = -V.px;
    let je = V.je, jd = V.jd; if (A > 0.5) { je -= Math.max(0, -sn((d.anim || 0) + 0.6)) * (A - 0.4) * 1.9; jd -= Math.max(0, sn((d.anim || 0) + 0.6)) * (A - 0.4) * 1.9; }   // correndo, a perna de trás dobra
    usarJoelhos(m, z(je), z(jd));
    m.bracoE.rotation.z = V.ez - bal * 0.8; m.bracoE.rotation.x = V.ex; m.bracoD.rotation.z = V.dz + bal * 0.8; m.bracoD.rotation.x = V.dx;
    { const f = A > 0.5 ? (A - 0.4) * 1.6 : 0, a = z(V.ecx), b = z(V.ecz + f), e = z(V.dcx), g = z(V.dcz + f); usarCotovelo(m.bracoE, a, b); usarCotovelo(m.bracoD, e, g); }
    m.corpo.rotation.x = V.cx; m.corpo.rotation.y = 0; m.corpo.rotation.z = V.cz - (A > 0.5 ? 0.09 : 0); m.corpo.position.y = 0;
    const cb = z(V.cab), cy = z(V.cy); usarCabeca(m, cb || (cy ? 0.001 : 0)); m.cabeca.rotation.y = -cy;
    if (m.sombra) m.sombra.visible = sent < 0.5;
    balancoDeFora(m, d, dt);
    if (d.esbarrao > 0) m.corpo.rotation.x += sn(d.esbarrao * 17) * d.esbarrao * 0.35 * (d.esbLado || 1);                            // cambaleia também para o lado de onde veio
  }

  // ================================================================== O COLETE e a garrafa (uma malha de cada, a mesma geometria para todos)
  let geoColete = [null, null], geoGarrafa = null;
  function peca(L) { const M = L.malha(MAT_CORES); return M.geometry; }
  function colete(d, on) {
    if (on === !!d.colete) return;
    if (!on) { if (d.colete.parent) d.colete.parent.remove(d.colete); d.colete = null; return; }
    const t = d.team; if (!geoColete[t]) { const L = new Lote(), c = t ? 0xf08a24 : 0xc8e03a; L.caixa(0.36, 0.5, 0.585, c, 0, 1.12, 0); L.caixa(0.364, 0.07, 0.589, t ? 0xb5611a : 0x93a828, 0, 0.9, 0); geoColete[t] = peca(L); }
    d.colete = new THREE.Mesh(geoColete[t], MAT_CORES); d.mesh.corpo.add(d.colete);
  }
  function garrafa(d, on) {
    if (on === !!d.garrafa) return;
    if (!on) { if (d.garrafa.parent) d.garrafa.parent.remove(d.garrafa); d.garrafa = null; return; }
    if (!geoGarrafa) { const L = new Lote(); L.caixa(0.09, 0.2, 0.09, 0x9fd0e8, 0.06, -0.36, 0); L.caixa(0.05, 0.05, 0.05, 0x2f6aa8, 0.06, -0.235, 0); geoGarrafa = peca(L); }
    d.garrafa = new THREE.Mesh(geoGarrafa, MAT_CORES); d.mesh.bracoD.cotovelo.add(d.garrafa);
  }
  const semPecas = (d) => { colete(d, false); garrafa(d, false); };   // antes de jogar o boneco fora: a geometria é de todos

  // ================================================================== CADA RESERVA
  let conta = 0;
  function preparar(d) {                               // o que falta num reserva (o serieb.js também põe o jogador no banco)
    if (d.modo) return d; conta++;
    d.modo = 'banco'; d.v = ((conta * 0.618 + Math.random() * 0.2) % 1); d.at = 'joelhos'; d.atT = entre(0.5, 5); d.t0 = -entre(0, 6); d.vira = 1; d.rota = null; d.re = null; d.amp = 0; d.rx = d.x; d.rz = d.z; d.pvNovo = true;
    return d;
  }
  const doTime = (t) => reservasBanco.filter((d) => d.team === t);
  const sentado = (d) => d.modo === 'banco' && (!d.pv || d.pv.pe > 0.9);
  // o lugar livre: ninguém dono dele e nenhum corpo em cima
  function lugarLivre(t, menos) {
    const n = ehSociety() ? ASSENTOS_SOCIETY : BANCO_LUG;
    for (const i of [2, 3, 1, 4, 0, 5]) {
      if (i >= n) continue; const a = assentoBanco(t, i);
      if (!reservasBanco.some((d) => d !== menos && ((d.team === t && d.assento === i) || (d.rx != null && Math.hypot(d.rx - a.x, d.rz - a.z) < 0.5 && d.modo !== 'anda')))) return i;
    }
    return -1;
  }
  const casaDe = (d) => (d.assento >= 0 ? assentoBanco(d.team, d.assento) : { x: bancoX(d.team) + lado(d.team) * -(BANCO_MEIO + 0.75), z: z0() - 4.2 });   // sem lugar: de pé ao lado do banco, do lado do meio-campo
  // o caminho por fora: sai reto do assento, anda na faixa do sentido dele e entra reto no destino
  function caminho(d, x, z) {
    const R = [], zz = z0(), fx = zz - (x > d.x ? Z.vai : Z.vem); if (Math.abs(d.x - x) < 0.15 && Math.abs(d.z - z) < 1.7) return [[x, z]];
    const precisa = Math.min(d.z, z) < zz - 3.7;       // um dos dois é o banco: passa pela faixa
    if (precisa) { R.push([d.x, fx]); R.push([x, fx]); } R.push([x, z]); return R;
  }
  function mandar(d, x, z, depois, v) { d.rota = caminho(d, x, z); d.modo = 'anda'; d.depois = depois; d.vel = v || 1.8; d.re = null; d.parado = 0; }
  function andar(d, dt) {
    const R = d.rota; if (!R || !R.length) { chegou(d); return; }
    if (d.pv && d.pv.pe > 0.35) { d.amp = 0; return; }                                                                              // primeiro acaba de levantar
    const [x, z] = R[0], dx = x - d.x, dz = z - d.z, q = Math.hypot(dx, dz), ult = R.length === 1;
    if (q < (ult ? 0.06 : 0.16)) { R.shift(); if (!R.length) { d.x = x; d.z = z; chegou(d); } return; }
    const ang = Math.atan2(dz, dx); d.ang = turnToward(d.ang, ang, 9 * dt); const reto = Math.cos(d.ang - ang);
    const v = (d.mancando ? Math.min(1.15, d.vel) : d.vel) * lim(reto, 0.12, 1) * (ult ? lim(q / 0.5, 0.35, 1) : 1), st = Math.min(q, v * dt), ox = d.x, oz = d.z;
    d.x += dx / q * st; d.z += dz / q * st; d.anim += Math.hypot(d.x - ox, d.z - oz) * (d.vel > 3 ? 3.3 : 4.6); d.amp = d.vel > 3 ? 0.85 : 0.46;
    d.parado = (d.bloqueado ? (d.parado || 0) + dt : 0); d.bloqueado = false; if (d.parado > 2.5) { d.passaT = 1.2; d.parado = 0; }   // ficou preso atrás de alguém: passa de lado
  }
  function chegou(d) { d.rota = null; d.amp = 0; const f = d.depois; d.depois = null; d.modo = 'banco'; if (f) f(d); if (d.modo === 'banco' && d.assento < 0) d.modo = 'empe'; }
  function paraCasa(d, v) { const c = casaDe(d); colete(d, false); mandar(d, c.x, c.z, (q) => { q.modo = q.assento >= 0 ? 'banco' : 'empe'; q.at = q.saiu && !q.bebeu ? 'agua' : 'joelhos'; q.atT = q.saiu && !q.bebeu ? 6 : 2; q.bebeu = true; q.t0 = RELOGIO.t; }, v || 1.9); }

  // o clima do time agora: ganhando, perdendo, fim de jogo, a bola perto do gol
  function clima(t) {
    const P = PARTIDA, S = G.score || [0, 0], dif = (S[t] | 0) - (S[1 - t] | 0), f = decorridoPartida(), x = ball.x * atkDe(t) / HALF_L;
    return { dif, f, x, fim: f > 0.82, nossa: !!G.possession && G.possession.team === t, deles: !!G.possession && G.possession.team === 1 - t, P };
  }
  function escolheAtoa(d) {
    const C = clima(d.team), ult = d.at, viz = doTime(d.team).find((q) => q !== d && Math.abs(q.assento - d.assento) === 1 && sentado(q) && !q.re && q.at !== 'fala' && q.at !== 'agua');
    const perde = C.dif < 0, L = [['joelhos', 2], ['cruzados', 2], ['inclina', perde || C.fim ? 3 : 1.4], ['queixo', perde ? 2 : 0.8], ['perna', C.fim || perde ? 2.2 : 0.7], ['aponta', 0.8], ['meiao', 0.5], ['estica', C.dif >= 0 && !C.fim ? 0.4 : 0], ['agua', 0.5], ['fala', viz ? (perde ? 1.2 : 2.6) : 0]];
    d.at = pesa(L.filter((x) => x[0] !== ult)); d.t0 = RELOGIO.t; d.atT = { aponta: 2.4, meiao: 3, estica: 2.6, agua: 3.2, fala: entre(4, 7) }[d.at] || entre(4, 10);
    if (d.at === 'fala' && viz) { d.vira = lado2(d, viz); viz.at = 'ouve'; viz.vira = -d.vira; viz.t0 = RELOGIO.t; viz.atT = d.atT; }
  }
  const lado2 = (a, b) => (b.x > a.x ? -1 : 1);        // para que lado girar para olhar o vizinho (de frente para o campo, +x fica à esquerda)

  // ---- a reação: { tipo, pe (de pé), ate, atraso, v }
  function reage(d, tipo, pe, dur, atraso) { d.re = { tipo, pe, t0: RELOGIO.t + (atraso == null ? 0.05 + d.v * 0.4 : atraso), ate: RELOGIO.t + dur + d.v * 0.8, v: Math.random() }; }
  function poseDe(d) {
    const T0 = RELOGIO.t, r = d.re;
    if (r && T0 >= r.t0) { if (T0 > r.ate) { d.re = null; if (d.at !== 'joelhos') { d.at = 'joelhos'; } d.atT = Math.min(d.atT, 1.5); } else { const f = (r.pe ? P_REAGE : S_REAGE)[r.tipo]; if (f) return f(T0 - r.t0, r.v, d); } }
    return (ATOA[d.at] || ATOA.joelhos)(T0 - d.t0, d.v, d);
  }

  // ================================================================== O AQUECIMENTO na beira do campo
  //   Dois ou três de cada time, em rodízio: o trote até o fim da faixa, a corrida de lado, o joelho alto, o pique e, entre um e outro, os exercícios parados.
  //   A faixa vai do banco para o lado do escanteio (nunca na frente do outro time) e desvia da cabine do VAR e do que mais estiver no chão.
  let faixas = [null, null], prox = [0, 0], turma = [null, null];
  function medirFaixa(t) {
    if (faixas[t]) return faixas[t]; const s = lado(t), a = Math.abs(bancoX(t)) + BANCO_MEIO + 1.6, fim = HALF_L - 6, ob = [];
    if (typeof temVar === 'function' && temVar() && window.Arbitragem) { const c = Math.min(HALF_L * 0.36, 19); if (s > 0) ob.push([c - 1.5, c + 1.5]); }
    const L = []; let x = a; for (const [p, q] of ob.sort((m, n) => m[0] - n[0])) { if (p - x > 0) L.push([x, p]); x = Math.max(x, q); } if (fim - x > 0) L.push([x, fim]);
    const boa = L.filter((q) => q[1] - q[0] >= 6)[0]; faixas[t] = boa ? { s, a: boa[0], b: Math.min(boa[1], boa[0] + 13) } : { s, nao: true }; return faixas[t];
  }
  function mandarAquecer(t, n) {
    const F = medirFaixa(t); if (F.nao || turma[t]) return false;
    const L = doTime(t).filter((d) => d.modo === 'banco' && !d.saiu && !d.re && PARTIDA.reservas[t].includes(d.j) && !ehGol(d.j) && !d.jaAqueceu); if (L.length < 1) { for (const d of doTime(t)) d.jaAqueceu = false; return false; }
    const Q = L.sort((a, b) => Math.abs(b.x) - Math.abs(a.x)).slice(0, n), T = turma[t] = { L: Q, fase: 'indo', t: 0, dur: entre(34, 50), i: 0, ordem: ['trote', sorte(PARADOS), 'joelho', sorte(PARADOS), 'lado', sorte(PARADOS), 'pique', sorte(PARADOS)] };
    Q.forEach((d, i) => { d.jaAqueceu = true; d.fila = i; mandar(d, F.s * (F.a + 0.4 + i * 1.25), z0() - Z.aquece[i % 2], (q) => { q.modo = 'aquece'; q.at = 'pulo'; q.t0 = RELOGIO.t; q.atT = 99; }, 2.3); }); return T;
  }
  const ehGol = (j) => (j.pos ? j.pos === 'GK' : j === PARTIDA.gkBanco);
  function aquecimento(t, dt) {
    const T = turma[t], F = faixas[t]; if (!T) return; T.t += dt; T.L = T.L.filter((d) => reservasBanco.includes(d) && (d.modo === 'aquece' || (d.modo === 'anda' && T.fase === 'indo')));
    if (!T.L.length) { turma[t] = null; prox[t] = entre(20, 45); return; }
    if (T.fase === 'indo') { for (const d of T.L) if (d.modo === 'aquece') d.pvs = AQUECE.pulo(RELOGIO.t + d.v * 3); if (T.L.every((d) => d.modo === 'aquece')) { T.fase = 'faz'; T.t = 0; T.tEx = 0; T.vai = 1; } return; }
    if (T.t > T.dur && T.ordem[T.i % T.ordem.length] !== 'pique') { for (const d of T.L) paraCasa(d, 2.0); turma[t] = null; prox[t] = entre(25, 55); return; }
    const ex = T.ordem[T.i % T.ordem.length], movel = !AQUECE[ex]; T.tEx += dt; let prontos = 0;
    T.L.forEach((d, i) => {
      if (movel) {                                     // vai até o outro lado da faixa, um atrás do outro (cada um sai um pouco depois)
        const n = T.L.length - 1, alvo = T.vai > 0 ? F.b - 0.4 - (n - i) * 1.25 : F.a + 0.4 + i * 1.25, x = Math.abs(d.x), q = alvo - x, v = { trote: 2.7, joelho: 1.35, lado: 2.1, pique: 5.6 }[ex], saiJa = T.tEx > (T.vai > 0 ? n - i : i) * (ex === 'pique' ? 0.55 : 0.3);
        if (Math.abs(q) > 0.08 && saiJa) {
          const st = Math.min(Math.abs(q), v * dt * lim(Math.abs(q) / 0.7, 0.3, 1)), dir = Math.sign(q) * F.s; d.x += dir * st; d.anim += st * (ex === 'joelho' ? 6.2 : ex === 'pique' ? 3.0 : ex === 'lado' ? 5 : 3.6);
          const para = ex === 'lado' ? CAMPO : dir > 0 ? 0 : PI; d.ang = turnToward(d.ang, para, 10 * dt); d.amp = ex === 'pique' ? 1.0 : ex === 'trote' ? 0.7 : ex === 'joelho' ? 0.24 : 0.12;
          d.pvs = ex === 'joelho' ? { pe: Math.max(0, sn(d.anim)) * 1.35, je: -Math.max(0, sn(d.anim)) * 1.5, pd: Math.max(0, -sn(d.anim)) * 1.35, jd: -Math.max(0, -sn(d.anim)) * 1.5, ez: 0.8, ex: 0.05, ecz: 0.75, dz: 0.8, dx: -0.05, dcz: 0.75 }
            : ex === 'lado' ? { px: Math.abs(sn(d.anim)) * 0.36, ez: 0.7, ex: 0.5, ecz: 0.4, dz: 0.7, dx: -0.5, dcz: 0.4, cz: -0.12, y: -0.02 } : { ez: 0.15, ex: 0.1, dz: 0.15, dx: -0.1 };
        } else { d.amp = 0; d.ang = turnToward(d.ang, CAMPO, 6 * dt); d.pvs = AQUECE.pulo((RELOGIO.t + d.v) * 0.8); d.pvs.y *= 0.35; if (Math.abs(q) <= 0.08) prontos++; }
      } else { d.amp = 0; d.ang = turnToward(d.ang, CAMPO, 6 * dt); d.pvs = AQUECE[ex](T.tEx + d.v * 0.5, d.v, d); if (T.tEx > 5.2) prontos++; }
      if (d.re) { if (RELOGIO.t > d.re.ate) d.re = null; else if (RELOGIO.t >= d.re.t0 && P_REAGE[d.re.tipo]) { const p = P_REAGE[d.re.tipo](RELOGIO.t - d.re.t0, d.re.v, d); p.fr = 0; p.lx = 0; if (d.re.tipo === 'abraco' || d.re.tipo === 'roda') { d.pvs = P_REAGE.pula(RELOGIO.t - d.re.t0, 0, d); d.pvs.fr = 0; } else d.pvs = p; d.amp = 0; d.ang = turnToward(d.ang, CAMPO, 9 * dt); } }   // o gol pega até quem está aquecendo
    });
    if (T.L.some((d) => d.re && RELOGIO.t >= d.re.t0)) return; if (prontos === T.L.length) { T.i++; T.tEx = 0; if (movel) T.vai = -T.vai; }
  }

  // ================================================================== QUEM VAI ENTRAR: o técnico chama, conversa e ele vai para o lado do quarto árbitro
  // quem entra de verdade em cada pedido da fila (a mesma conta do trocarNasListas: quem foi escolhido no banco, ou goleiro por goleiro)
  function quemEntra(item, usados) {
    const R = PARTIDA.reservas[item.team].filter((j) => !usados.has(j)); if (item.entra) { const q = R.find((j) => j.nome === item.entra); if (q) return q; }
    return R.find((j) => ehGol(j) === (item.sai.role === 'GK')) || R[0] || null;
  }
  function chamados() {
    const M = new Map(), us = new Set(), n = [0, 0]; if (G.subst && G.subst.pares) n[G.subst.team] = G.subst.pares.length;
    for (const it of G.subsFila) { const j = quemEntra(it, us); if (j) { us.add(j); M.set(j, { k: n[it.team]++, it }); } } return M;
  }
  function chamar(d, C) {
    const t = tecnicos.find((q) => q.team === d.team), ep = esperaBanco(d.team, C.k), urg = C.it.motivo === 'lesão' || !t; d.cham = C.it; colete(d, false);
    const irEsperar = (q) => { if (Math.hypot(q.x - ep.x, q.z - ep.z) < 0.1) { q.modo = 'espera'; q.t0 = RELOGIO.t; return; } mandar(q, ep.x, ep.z, (w) => { w.modo = 'espera'; w.t0 = RELOGIO.t; }, urg ? 3.4 : 2.7); };
    if (urg || C.k > 0) { irEsperar(d); return; }
    const s = lado(d.team), tx = t.mesh.raiz.position.x, px = tx - s * 0.82; t.conversa = { d, t0: RELOGIO.t, x: tx };              // do lado do técnico, do lado do meio-campo
    mandar(d, px, t.z, (q) => { q.modo = 'tecnico'; q.t0 = RELOGIO.t; q.depoisT = irEsperar; }, 2.9);
  }
  // a cena espera quem vai entrar chegar no lugar (até 14 s: depois disso a troca sai assim mesmo)
  function pronto(item) {
    if (ehSociety() || G.pulando || G.espectador && (G.velEspectador || 1) > 2) return true; const j = quemEntra(item, new Set()), d = reservasBanco.find((q) => !q.saiu && q.j === j); if (!d) return true;
    if (item._t0 == null) item._t0 = RELOGIO.t; return d.modo === 'espera' || RELOGIO.t - item._t0 > (item.motivo === 'lesão' ? 3 : 14);
  }

  // ================================================================== O TÉCNICO
  const JEITO = ['calmo', 'normal', 'explosivo'];
  function tecnico(t, dt) {
    const m = t.mesh, s = lado(t.team), C = clima(t.team), R0 = RELOGIO.t; if (!t.jeito) { let h = 7; for (const c of String(t.nome || 'x')) h = (h * 31 + c.charCodeAt(0)) >>> 0; t.jeito = JEITO[h % 3]; t.base = bancoX(t.team) - s * 1.1; t.pvNovo = true; t.anim = 0; t.x0 = m.raiz.position.x; t.xc = t.x0; t.zc = t.z; }
    if (t.voltou) { t.voltou = false; t.xc = m.raiz.position.x; t.zc = m.raiz.position.z; }
    t.acaoT -= dt; escolherAcao(t, C);
    // para onde vai: acompanha a bola dentro da área dele; mais perto da linha quando o jogo aperta. Conversando ou cumprimentando, fica
    let ax = t.alvoX, az = t.alvoZ == null ? z0() - Z.tec : t.alvoZ; const c = t.conversa; if (c && (!reservasBanco.includes(c.d) || R0 - c.t0 > 12 || c.d.modo === 'espera' || (c.d.modo === 'anda' && c.foi))) t.conversa = null;
    t.passoT -= dt; if (t.conversa) { ax = t.conversa.x; az = z0() - Z.tec; } else if (t.cumprimenta) { ax = t.cumprimenta.x; az = t.cumprimenta.z; }
    else if (t.passoT <= 0) { const quer = t.base + lim((ball.x - t.base) * 0.14, -2.2, 2.2) + entre(-1.2, 1.2); t.alvoX = lim(quer, t.base - 2.9, t.base + 2.9); t.alvoZ = z0() - (C.fim || Math.abs(C.x) > 0.55 ? entre(2.5, 2.7) : entre(2.75, 3.05)); t.passoT = entre(2.5, 6); }
    const parado = ['comemora', 'cabeca', 'gesto', 'reclama', 'relogio', 'tela', 'ceu', 'chutaAr', 'desolado', 'pedeCartao'].includes(t.acao) && !t.cumprimenta && !t.conversa, dx = ax - t.xc, dz = az - t.zc, q = Math.hypot(dx, dz); let anda = false;
    const olha = t.conversa && c && c.d.modo === 'tecnico' ? c.d : t.cumprimenta || (t.q4 > R0 && Q4.pronto ? Q4 : null) || (t.costasT > R0 ? { x: t.xc, z: t.zc - 5 } : ball), alvoAng = Math.atan2(olha.z - t.zc, olha.x - t.xc);
    if (!parado && q > (t.andava ? 0.06 : 0.4)) { const a = Math.atan2(dz, dx); t.ang = turnToward(t.ang ?? a, a, 7 * dt); const v = 1.25 * lim(Math.cos(t.ang - a), 0, 1), st = Math.min(q, v * dt); t.xc += dx / q * st; t.zc += dz / q * st; t.anim += st * 5.2; anda = true; } else t.ang = turnToward(t.ang ?? alvoAng, alvoAng, 4.2 * dt);
    t.andava = anda; t.z = t.zc; t.relogio = (t.relogio || 0) + dt; let P; if (t.conversa && c.d.modo === 'tecnico') P = TEC.instrui(t.relogio); else if (t.cumprimenta) P = t.cumprimenta.toque ? TEC[t.cumprimenta.jeito](R0 - t.cumprimenta.toque) : poseDoTecnico(t.cumprimenta.jeito === 'ombro' ? 'cintura' : 'aplaude', t.relogio, t); else P = poseDoTecnico(t.acao, t.relogio, t);
    t.rxA = t.rx; aplicar(t, m, P, { x: t.xc, z: t.zc, ang: t.ang, amp: anda ? 0.36 : 0 }, dt, 9);
  }
  function mudar(t, a, dur) { if (t.acao !== a) t.relogio = 0; t.acao = a; t.acaoT = dur; }
  function escolherAcao(t, C) {
    if (t.gestoT > 0) { if (t.acao !== 'gesto') mudar(t, 'gesto', t.gestoT); return; }
    if ((t.reclamaT || 0) > 4.5 && t.acao !== 'reclama') { mudar(t, 'reclama', 1.6); return; }                                         // levou uma bolada
    const F = t.filaA; if (F && F.length && t.acaoT <= 0) { const [a, d] = F.shift(); mudar(t, a, d); return; } if (t.acaoT > 0) return;
    const at = C.nossa && C.x > 0.2, df = C.deles && C.x < -0.2, L = [['cintura', 2.4], ['cruzados', 1.8], ['queixo', C.dif < 0 ? 1.8 : 0.9], ['costas', t.jeito === 'calmo' ? 2.4 : 0.8], ['aponta', at || df ? 1.8 : 0.7], ['chama', C.nossa ? (C.dif <= 0 && C.f > 0.5 ? 2.4 : 1.2) : 0.1], ['aplaude', at ? 0.9 : 0.2],
      ['recua', df ? (t.jeito === 'explosivo' ? 2.6 : 1.6) : 0], ['grita', (t.jeito === 'explosivo' ? 1.7 : 0.6) * (df || at ? 1.4 : 0.6)], ['calma', C.dif > 0 && C.nossa ? (C.fim ? 3.4 : 1.1) : 0.1], ['relogio', C.fim ? (C.dif > 0 ? 2.6 : C.dif < 0 ? 2.2 : 0.8) : 0]];
    const a = pesa(L.filter((x) => x[0] !== t.acao)); mudar(t, a, { aplaude: entre(1.2, 2), chama: entre(1.5, 2.5), recua: entre(1.8, 2.8), grita: entre(1.4, 2.4), calma: entre(1.8, 2.8), relogio: 2, aponta: entre(1.8, 3) }[a] || entre(3, 6.5));
  }
  const filaTec = (t, L) => { t.filaA = L.slice(); const p = t.filaA.shift(); mudar(t, p[0], p[1]); };

  // ================================================================== OS LANCES: quem reage e como. time = o time FAVORECIDO
  function lance(tipo, time) {
    if (!PARTIDA || G.pulando || !reservasBanco.length && !tecnicos.length) return; if (time == null || time > 1) return;
    if (vg) { if (vg.ult === tipo && RELOGIO.t - vg.ultT < 1.2 && vg.ultTime === time) return; vg.ult = tipo; vg.ultT = RELOGIO.t; vg.ultTime = time; }
    for (const t of [0, 1]) {
      const bom = t === time, C = clima(t), L = doTime(t).filter((d) => d.modo === 'banco' || d.modo === 'aquece' || d.modo === 'empe'), T = tecnicos.find((q) => q.team === t), ex = T && T.jeito === 'explosivo', cal = T && T.jeito === 'calmo', perde = C.dif < 0;
      const cada = (f) => L.forEach((d, i) => f(d, Math.random(), i)), tec = (...a) => { if (T && !T.conversa) filaTec(T, sorte(a)); };
      const PE = ehSociety() ? false : true;           // no society o banquinho é na grade: reage sentado
      switch (tipo) {
        case 'gol': if (bom) {
          const pares = new Set(); L.forEach((d) => { if (pares.has(d) || Math.random() > 0.55) return; const v = L.find((q) => q.assento === d.assento + 1 && q.modo === 'banco' && !pares.has(q)); if (v && d.modo === 'banco') { pares.add(d); pares.add(v); d.vira = lado2(d, v); v.vira = -d.vira; } });
          cada((d, r) => { if (PE) reage(d, pares.has(d) ? 'abraco' : r < 0.45 ? 'pula' : r < 0.7 ? 'soco' : 'corre', true, pares.has(d) ? 4.4 : entre(4.5, 6.5)); else reage(d, 'aplaude', false, 4); });
          tec(...(cal ? [[['aplaude', 2.4], ['calma', 2.4], ['cintura', 3]], [['soco', 1.6], ['aplaude', 2.6], ['aponta', 2]]] : ex ? [[['comemora', 3.4], ['soco', 2], ['grita', 2]], [['ceu', 1.8], ['comemora', 3], ['aplaude', 2]], [['soco', 2.4], ['comemora', 2.6], ['chama', 2]]] : [[['comemora', 2.8], ['aplaude', 2.4]], [['soco', 2], ['aplaude', 2.6], ['calma', 2]], [['ceu', 2.2], ['aplaude', 2.6]]]));
        } else {
          cada((d, r) => reage(d, r < 0.75 ? 'triste' : 'nega', false, entre(4, 6.5)));
          if (T && Math.random() < 0.35) T.costasT = RELOGIO.t + 2.4;
          tec(...(ex ? [[['cabeca', 2], ['reclama', 2.2], ['grita', 2]], [['chutaAr', 0.95], ['cintura', 2.4], ['chama', 2]]] : [[['desolado', 2.8], ['aplaude', 2], ['chama', 2]], [['cabeca', 2.4], ['cintura', 2.6], ['calma', 1.8]]]));
        } break;
        case 'trave': cada((d, r) => { if (bom) reage(d, r < 0.6 && PE ? 'cabeca' : 'quase', r < 0.6 && PE, 2.6); else reage(d, 'alivio', false, 2.4); }); tec(...(bom ? [[['cabeca', 1.8], ['aplaude', 2]], [['ceu', 1.6], ['aplaude', 1.8]]] : [[['peito', 1.8], ['recua', 2]], [['reclama', 1.6], ['recua', 2]]])); break;   // bom: a bola na trave foi NOSSA
        case 'fora': cada((d, r) => { if (bom) reage(d, r < 0.4 ? 'quase' : 'aplaude', false, r < 0.4 ? 1.8 : 2.2); else if (r < 0.4) reage(d, 'alivio', false, 1.6); }); if (bom) tec([['aplaude', 2]], ex ? [['reclama', 1.4], ['chama', 1.8]] : [['queixo', 1.6], ['aplaude', 1.8]]); break;
        case 'defesa': cada((d, r) => { if (bom) reage(d, r < 0.25 && PE ? 'aplaude' : 'aplaude', r < 0.25 && PE, 2.4); else reage(d, r < 0.5 ? 'quase' : 'nega', false, 1.8); }); tec(...(bom ? [[['aplaude', 2.2]], [['peito', 1.2], ['aplaude', 1.8]]] : [[['cabeca', 1.4], ['chama', 1.8]], [['aplaude', 1.8]]])); break;   // bom: o NOSSO goleiro pegou
        case 'drible': cada((d, r) => { if (bom && r < 0.6) reage(d, r < 0.3 ? 'aplaude' : 'ri', false, 1.7); }); if (bom && Math.random() < 0.5) tec([['aplaude', 1.4]]); break;
        case 'falta': cada((d, r) => { if (bom) { if (r < 0.55) reage(d, 'reclama', r < 0.22 && PE, 2); } else if (r < 0.25) reage(d, 'nega', false, 1.8); }); if (bom) { if (Math.random() < (ex ? 0.85 : 0.5)) tec([['reclama', 2]], [['pedeCartao', 1.8]]); if (T && ex && Math.random() < 0.4) T.q4 = RELOGIO.t + 2.4; } else if (Math.random() < 0.4) tec([['calma', 1.8]], [['reclama', 1.4]]); break;
        case 'amarelo': cada((d, r) => { if (bom) reage(d, r < 0.5 ? 'aplaude' : 'nega', false, 1.8); else reage(d, 'reclama', r < 0.4 && PE, 2.4); }); if (bom) tec([['aponta', 1.6]], [['aplaude', 1.6]]); else { tec([['reclama', 2.2], ['calma', 2]], [['cabeca', 1.5], ['calma', 2]]); if (T && !cal) T.q4 = RELOGIO.t + 2.6; } break;
        case 'vermelho': cada((d, r) => { if (bom) reage(d, 'aplaude', r < 0.3 && PE, 2.4); else reage(d, r < 0.6 ? 'reclama' : 'quase', r < 0.6 && PE, 4); }); if (bom) tec([['chama', 2.2], ['aponta', 2]], [['soco', 1.4], ['chama', 2]]); else { tec([['reclama', 3], ['cabeca', 2], ['recua', 2.4]], [['cabeca', 2.4], ['reclama', 2.4], ['aponta', 2]]); if (T) T.q4 = RELOGIO.t + 4; } break;
        case 'penalti': cada((d, r) => { if (bom) reage(d, PE && L.length > 2 && d.modo === 'banco' ? 'roda' : 'olha', PE, 9, 1.4 + d.v * 0.6); else reage(d, r < 0.5 ? 'reclama' : 'cabeca', PE, 3); }); if (bom) { tec([['soco', 1.6], ['calma', 2], ['cruzados', 6]], [['aplaude', 1.8], ['costas', 6]]); if (T && Math.random() < 0.35) T.costasT = RELOGIO.t + 9; } else { tec([['reclama', 3], ['cabeca', 2.4]], [['cabeca', 2.4], ['reclama', 2.6]]); if (T) T.q4 = RELOGIO.t + 3; } break;
        case 'impedimento': cada((d, r) => { if (bom) { if (r < 0.4) reage(d, 'aplaude', false, 1.5); } else if (r < 0.5) reage(d, 'nega', false, 1.8); }); if (!bom) tec([['reclama', 1.8]], [['cabeca', 1.2], ['chama', 1.8]]); break;
        case 'var': cada((d, r) => reage(d, r < 0.3 ? 'tela' : 'olha', PE, 6)); tec([['tela', 2.8], ['cruzados', 3]], [['cintura', 2.6], ['tela', 2.2]]); if (T) T.q4 = RELOGIO.t + 3; break;
        case 'lesao': cada((d, r) => { if (!bom) reage(d, r < 0.5 ? 'olha' : 'quase', r < 0.5 && PE, 4); }); if (!bom) tec([['cabeca', 2], ['cintura', 3]], [['queixo', 4]]); break;
        case 'fim': cada((d, r) => { if (bom) reage(d, PE ? sorte(['pula', 'corre', 'soco']) : 'aplaude', PE, 9); else reage(d, 'triste', false, 9); }); if (bom) tec([['comemora', 4], ['aplaude', 5]], [['ceu', 2.4], ['comemora', 3], ['aplaude', 4]]); else tec([['desolado', 5], ['aplaude', 4]], [['cabeca', 3], ['cintura', 5]]); break;
        default: break;
      }
      void perde;
    }
  }

  // ================================================================== O VIGIA: lê a partida, conta a nota de cada um e avisa os lances
  const NOTA = { passe: 0.035, erro: -0.1, rouba: 0.13, drible: 0.18, chute: 0.08, gol: 1.35, assist: 0.8, falta: -0.14, amarelo: -0.45, vermelho: -1.6, imped: -0.1, sofre: -0.16, sofreGk: -0.32, defesa: 0.32, longe: -0.12 };
  const soma = (p, v) => { if (p && p.team < 2) p.nBanco = (p.nBanco || 0) + v; };
  const nota = (p) => lim(6 + (p.nBanco || 0), 0, 10);
  function vigia(dt) {
    if (!vg || vg.P !== PARTIDA || (vg.tempo > 1 && (G.tempo || 1) === 1 && G.score[0] + G.score[1] === 0)) vg = { P: PARTIDA, s: (G.score || [0, 0]).slice(), dono: null, F: null, S: null, st: '', chute: null, n: 0, tempo: G.tempo || 1, perigo: 0, ultT: -9 };
    vg.tempo = G.tempo || 1; const s = G.score || [0, 0], h = G.possession, st = G.state;
    // o dono da bola mudou: passe certo, bola perdida, bola roubada
    if (h && h !== vg.dono) { const a = vg.dono; if (a && a.team < 2 && !a.out && RELOGIO.t - vg.donoT < 7) { if (a.team === h.team) soma(a, NOTA.passe); else if (st === 'play') { if (ball._chuteDe !== a) { soma(a, NOTA.erro); if (h.role !== 'GK') soma(h, NOTA.rouba); } } } vg.dono = h; }
    if (h) vg.donoT = RELOGIO.t; if (st === 'restart' || st === 'foul') { if (vg.dono && G.sp && G.sp.kind === 'lateral' && G.sp.team !== vg.dono.team && vg.lat !== G.sp) { vg.lat = G.sp; soma(vg.dono, NOTA.erro * 0.6); } if (st === 'restart') vg.dono = null; }
    if (ball.isShot && !vg.chute) { vg.chute = ball.lastKicker || null; ball._chuteDe = vg.chute; soma(vg.chute, NOTA.chute); } else if (!ball.isShot && vg.chute) { vg.chute = null; }
    // gol (e gol anulado depois do VAR: o placar volta)
    for (const t of [0, 1]) {
      if (s[t] > vg.s[t]) { const g = (G.golsLog || [])[G.golsLog.length - 1]; for (const p of TEAMS[t]) { if (g && !g.contra && g.time === t && (g.autor === nomeP(p))) soma(p, NOTA.gol); else if (g && g.assist && g.assist === nomeP(p)) soma(p, NOTA.assist); } for (const p of TEAMS[1 - t]) soma(p, p.role === 'GK' ? NOTA.sofreGk : p.role === 'DEF' ? NOTA.sofre : NOTA.sofre * 0.4); if (st !== 'menu') lance('gol', t); }
      else if (s[t] < vg.s[t]) lance('anulado', 1 - t);
      vg.s[t] = s[t];
    }
    // a parada: falta, cartão, impedimento, pênalti, lesão (F.team é quem cobra)
    const F = G.foul; if (F && F !== vg.F && st === 'foul') { vg.F = F; const r = F.reason, f = F.team; if (r === 'lesao') lance('lesao', 1 - (F.off ? F.off.team : f)); else if (r === 'impedimento') { soma(F.off, NOTA.imped); lance('impedimento', f); } else { if (F.card !== 'vermelho') soma(F.off, NOTA.falta); if (F.penalti) lance('penalti', f); else if (!F.card) lance('falta', f); } }
    if (F && F.card && F.cardShown && vg.C !== F) { vg.C = F; soma(F.off, NOTA[F.card]); lance(F.card, F.team); }
    if (G.sp && G.sp.kind === 'penalti' && vg.S !== G.sp) { vg.S = G.sp; if (!F || !F.penalti) lance('penalti', G.sp.team); }
    if (st !== vg.st) { if (st === 'var') { const q = G.possession ? G.possession.team : 0; lance('var', q); } if ((st === 'fim' || (st === 'end' && vg.st !== 'fim')) && s[0] !== s[1]) lance('fim', s[0] > s[1] ? 0 : 1); vg.st = st; }
    // o ataque chegando: o banco inteiro se inclina (e, se é o nosso, uns levantam)
    vg.perigo -= dt; if (st === 'play' && h && vg.perigo <= 0) { const x = ball.x * atkDe(h.team); if (x > HALF_L * 0.62 && Math.abs(ball.z) < HALF_W * 0.7) { vg.perigo = entre(5, 9); for (const d of reservasBanco) if (d.modo === 'banco' && !d.re && Math.random() < 0.7) { const pe = d.team === h.team && Math.random() < 0.28 && !ehSociety(); reage(d, pe ? 'olha' : 'tenso', pe, pe ? 3 : 2.8); } } }
  }
  const nomeP = (p) => (typeof nomeDe === 'function' ? nomeDe(p) : p.name);
  function anotar(tipo, p) { if (NOTA[tipo] != null) soma(p, NOTA[tipo]); }

  // ================================================================== NINGUÉM DENTRO DE NINGUÉM
  const RAIO = 0.27, DOIS = RAIO * 2, gente = [];
  function separar(dt) {
    gente.length = 0; const S = G.subst && G.subst.novo ? G.subst : null;
    for (const d of reservasBanco) { if (!d.mesh.raiz.visible || d.rx == null) continue; const s = sentado(d) && !(d.re && d.re.pe); gente.push({ o: d, x: d.rx, z: d.rz, w: s || (d.re && d.re.pe && d.modo === 'banco') ? 0 : d.modo === 'anda' ? 1 : 0.5, d }); }
    for (const t of tecnicos) if (t.mesh.raiz.visible && t.rx != null && !t.abraco && !t.cena) gente.push({ o: t, x: t.rx, z: t.rz, w: 0.3, t });
    if (quartoArbitro && quartoArbitro.raiz.visible && Q4.pronto) gente.push({ o: Q4, x: Q4.x, z: Q4.z, w: S ? 0 : 0.25, q: true });
    for (const o of officials) if (o.role === 'AR' && o.lineZ < 0 && o.mesh.raiz.visible) gente.push({ o, x: o.x, z: o.z, w: 0, ar: true });
    if (S) for (const P of S.pares) { if (!P.virouBanco) gente.push({ o: P.sai, x: P.sai.x, z: P.sai.z, w: 1, p: P.sai }); gente.push({ o: P.entra, x: P.entra.x, z: P.entra.z, w: S.fase === 'troca' ? 1 : 0, p: P.entra }); }
    const n = gente.length; let pior = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = gente[i], b = gente[j], dx = b.x - a.x, dz = b.z - a.z; if (dx > DOIS || dx < -DOIS || dz > DOIS || dz < -DOIS) continue; const q = Math.hypot(dx, dz); if (q >= DOIS) continue;
      if (a.o.contato === b.o || b.o.contato === a.o || (a.w === 0 && b.w === 0)) continue;                                         // o abraço, o aperto de mão e os vizinhos de banco são de propósito
      if ((a.d && a.d.passaT > 0) || (b.d && b.d.passaT > 0)) continue;
      const f = DOIS - q, nx = q > 1e-3 ? dx / q : 1, nz = q > 1e-3 ? dz / q : 0, tw = a.w + b.w, desvia = 0.6; pior = Math.max(pior, f);
      const move = (g, k, sx) => { if (!g.w) return; const e = f * k, tx = -nz * desvia * e * sx, tz = nx * desvia * e * sx, mx = nx * e * sx + tx, mz = nz * e * sx + tz; if (g.d) { g.d.x += mx; g.d.z += mz; g.d.bloqueado = true; } else if (g.t) { g.t.xc += mx; g.t.zc += mz; } else if (g.q) { Q4.x += mx; Q4.z += mz; } else if (g.p) { g.p.x += mx; g.p.z += mz; } g.x += mx; g.z += mz; };
      move(a, a.w / tw, -1); move(b, b.w / tw, 1);
      if (f > 0.07) for (const [g, l] of [[a, 1], [b, -1]]) if (!(g.o.esbarrao > 0) && RELOGIO.t - (g.o.esbT || -9) > 1.6) { g.o.esbarrao = 0.42; g.o.esbLado = l; g.o.esbT = RELOGIO.t; }   // encostou mesmo: os dois cambaleiam
    }
    for (const d of reservasBanco) if (d.passaT > 0) d.passaT -= dt; separar.pior = pior;
  }

  // ================================================================== O QUADRO DE TODO DIA
  function atualizar(dt0) {
    if (!PARTIDA) return; if (partida !== PARTIDA) { partida = PARTIDA; faixas = [null, null]; turma = [null, null]; prox = [entre(24, 40), entre(28, 46)]; RELOGIO.t = 0; vg = null; ULT.f = []; ULT.n = [0, 0]; for (const t of tecnicos) t.jeito = null; }
    if (G.state === 'paused' || G.pulando) return;
    const jogo = PLAY_STATES.includes(G.state), dt = dt0 * (jogo && G.state === 'play' ? lim(G.timeScale == null ? 1 : G.timeScale, 0.15, 1) : 1); RELOGIO.t += dt; if (G.state !== 'menu') vigia(dt);
    const naCena = G.state === 'intervalo' || G.state === 'fim' || G.state === 'end' || naBoca(), soc = ehSociety(), forca = BANCO_REACAO.r;
    // quem saiu da lista de reservas já está em campo: o boneco do banco some
    for (let n = reservasBanco.length - 1; n >= 0; n--) { const d = reservasBanco[n]; if (!d.saiu && !PARTIDA.reservas[d.team].includes(d.j)) { semPecas(d); descartarBoneco(d.mesh.raiz); reservasBanco.splice(n, 1); } }
    if (!reservasBanco.length) { atualizarQuarto(dt0, false); return; }
    const M = soc ? new Map() : chamados(); let esperando = false;
    for (const d of reservasBanco) {
      preparar(d);
      if (d.saiu && !d.conferido) { d.conferido = true; const c = casaDe(d); if (d.modo === 'banco' && !naCena && Math.hypot(c.x - d.x, c.z - d.z) > 0.15) { paraCasa(d, 2); if (soc) d.rota = [[c.x, c.z]]; d.pv = null; } }   // quem saiu pelo jeito simples (society) ainda está na beira do campo: anda até o lugar e senta
      if (soc && !d.saiu) { socMexe(d, dt); continue; }
      if (naCena || forca) { if (d.modo !== 'banco') { const c = casaDe(d); d.x = c.x; d.z = c.z; d.rota = null; d.modo = d.assento >= 0 ? 'banco' : 'empe'; colete(d, false); garrafa(d, false); d.cham = null; d.pvNovo = true; d.amp = 0; } if (forca) forcado(d, forca[d.team]); }
      else {
        const C = M.get(d.j); if (C && !d.saiu) { if (d.cham !== C.it) { chamar(d, C); } else if (d.modo === 'espera') { const ep = esperaBanco(d.team, C.k); if (Math.hypot(ep.x - d.x, ep.z - d.z) > 0.12) mandar(d, ep.x, ep.z, (w) => { w.modo = 'espera'; w.t0 = RELOGIO.t; }, 1.6); } }
        else if (d.cham) { d.cham = null; if (d.modo !== 'banco' && !(G.subst && G.subst.novo)) paraCasa(d); }                      // a troca foi desfeita: volta
      }
      let P = null;
      if (d.modo === 'anda') { andar(d, dt); if (d.modo === 'anda') { P = d.saiu && d.saudou ? saudando(d) : (d.pv && d.pv.pe > 0.35 && d.rota && d.rota.length > 1 ? {} : { ez: 0.05, ex: 0.1, dz: 0.05, dx: -0.1, cab: d.cabisbaixo ? -0.4 : 0 }); if (d.pv && d.pv.pe > 0.35) P.fr = 0; } }
      if (d.modo === 'cumprimenta') P = d.pvs || {};
      if (d.modo === 'aquece') { P = d.pvs || AQUECE.pulo(RELOGIO.t); colete(d, true); }
      else if (d.modo === 'tecnico') { const t = tecnicos.find((q) => q.team === d.team), tm = RELOGIO.t - d.t0; if (t) { d.ang = turnToward(d.ang, Math.atan2(t.zc - d.z, t.xc - d.x), 8 * dt); if (t.conversa) { t.conversa.foi = false; } } P = J(ATOA_PE, { cab: 0.02 - Math.max(0, sn(tm * 4)) * 0.12, yaw: sn(tm * 0.8) * 0.15 }); if (tm > 2.6 || !t) { if (t) t.conversa = null; const f = d.depoisT; d.depoisT = null; if (f) f(d); else d.modo = 'espera'; } }
      else if (d.modo === 'espera') { esperando = true; d.ang = turnToward(d.ang, CAMPO, 6 * dt); const k = Math.floor((RELOGIO.t - d.t0) / 2.6 + d.v * 4) % ESPERA.length; P = ESPERA[k](RELOGIO.t - d.t0); }
      else if (d.modo === 'empe') { d.ang = turnToward(d.ang, CAMPO, 6 * dt); P = d.re && RELOGIO.t >= d.re.t0 && RELOGIO.t < d.re.ate && P_REAGE[d.re.tipo] ? J(P_REAGE[d.re.tipo](RELOGIO.t - d.re.t0, d.re.v, d), { fr: 0, lx: 0 }) : J(d.v < 0.5 ? B.cruzados : B.cintura); }
      else if (d.modo === 'banco') {
        d.atT -= dt; if (d.atT <= 0 && !d.re) escolheAtoa(d); const vira = lim((ball.x - d.x) / 40, -0.3, 0.3); d.ang = turnToward(d.ang, CAMPO - (jogo ? vira : 0), 1.6 * dt); P = poseDe(d);   // o corpo acompanha a bola de longe
      }
      garrafa(d, d.modo === 'banco' && d.at === 'agua' && !(d.re && RELOGIO.t >= d.re.t0)); if (P) aplicar(d, d.mesh, P, { x: d.x, z: d.z, ang: d.ang, amp: d.amp }, dt, d.modo === 'aquece' ? 20 : d.re && d.re.pe ? 10 : 8);
    }
    if (!soc && !naCena && !forca) for (const t of [0, 1]) { if (turma[t]) aquecimento(t, dt); else if (jogo && tecnicos.length && (prox[t] -= dt) <= 0) { prox[t] = 6; const f = decorridoPartida(); if (f > 0.12 && f < 0.93) mandarAquecer(t, f > 0.5 ? 3 : 2); } }
    if (!naCena && !forca) separar(dt); atualizarQuarto(dt0, esperando || (M && M.size > 0));
  }
  const ATOA_PE = { ez: 0.05, ex: 0.12, dz: 0.05, dx: -0.12 };
  // o society: o banquinho encostado na grade; quem vai entrar levanta e se mexe na frente do lugar dele
  function socMexe(d, dt) {
    const it = G.subsFila.find((q) => q.team === d.team), e = !!it && PARTIDA.reservas[d.team][0] === d.j, a = assentoBanco(d.team, d.assento), fim = G.state === 'intervalo' || G.state === 'fim' || G.state === 'end'; d.x = a.x; d.z = a.z + (e && !fim ? 1.3 : 0); d.ang = CAMPO; d.atT -= dt; if (d.atT <= 0 && !d.re) escolheAtoa(d);
    aplicar(d, d.mesh, e && !fim ? ESPERA[0](RELOGIO.t) : poseDe(d), { x: d.x, z: d.z, ang: d.ang, amp: 0 }, dt, 8);
  }
  // a cena de quem começa no banco (serieb.js, assistirDoBanco) manda a reação do banco inteiro por BANCO_REACAO
  function forcado(d, tipo) {
    const k = tipo + '|' + BANCO_REACAO.t0; if (d.forcK === k) return; d.forcK = k; const r = Math.random(), S = S_REAGE;
    if (tipo === 'gol') { const pe = r < 0.72; reage(d, pe ? (r < 0.45 ? 'pula' : 'soco') : 'aplaude', pe, 60); } else if (S[tipo]) { const o = { tenso: ['tenso'], quase: ['quase', 'nega'], triste: ['triste', 'nega'], reclama: ['reclama', 'mao'], aplaude: ['aplaude', 'ri'] }[tipo] || [tipo], q = r < 0.72 ? o[0] : o[1] || o[0]; reage(d, S[q] ? q : tipo, false, 60); } else d.re = null;   // nem todo mundo reage igual
  }

  // ================================================================== O QUARTO ÁRBITRO fora da cena da troca: olha o jogo, confere o relógio, anota, acalma o técnico
  const Q = { at: 'costas', t0: 0, ate: 0, pv: null };
  const Q_POSE = {
    costas: () => J(B.costas), cintura: () => J(B.cintura), relogio: (t) => J(TEC.relogio(t), { cab: -0.2 }), anota: (t) => ({ ez: 0.95, ex: -0.1, ecx: -0.6, ecz: 0.7, dz: 1.0, dx: 0.1, dcx: 0.7, dcz: 0.8 + sn(t * 11) * 0.06, cab: -0.24 }),
    calma: (t) => TEC.calma(t), ouvido: (t) => ({ ez: 0.1, ex: 0.12, dz: 1.9, dx: -0.25, dcx: 0.75, dcz: 1.35, cab: 0.02 + sn(t) * 0.01 }), placa: () => ({ ez: 2.5, ex: -0.2, dz: 2.5, dx: 0.2, cab: 0.06 }), mexe: (t) => ({ ez: 0.95, ex: -0.12, ecz: 0.7, dz: 0.95, dx: 0.12, dcz: 0.7 + sn(t * 9) * 0.06, cab: -0.2 }),
    olhaPe: () => ({ ez: 0.7, ex: 0.12, ecz: 0.3, dz: 1.25, dx: -0.02, dcz: 0.1, cz: -0.46, cab: -0.1, pe: 0.3, pd: 0.3, je: -0.55, jd: -0.55 }),
  };
  function quarto(dt, chamado) {
    const some = !PARTIDA || ehSociety() || G.state === 'menu' || (TUNEL.grupo && TUNEL.grupo.visible) || !!GANCHO_RENDER || naBoca(); if (some) { if (quartoArbitro) quartoArbitro.raiz.visible = false; Q4.pronto = false; placaTroca.esconder(); return; }
    if (G.state === 'paused') return; const q = garantirQuartoArbitro(), S = G.state === 'subst' && G.subst && G.subst.novo ? G.subst : null;
    if (!Q4.pronto || Q4.campo !== PARTIDA) { const p = postoDoQuarto(); Q4.x = p.x; Q4.z = p.z; Q4.ang = CAMPO; Q4.pronto = true; Q4.campo = PARTIDA; Q4.pvNovo = true; }
    const alvo = S && S.fase !== 'placa' ? { x: -lado(S.team) * 2.1, z: z0() - 3.08 } : S && S.plano === 'inspecao' ? { x: -lado(S.team) * 0.3, z: meioDoQuarto().z - 0.3 } : S || chamado ? meioDoQuarto() : postoDoQuarto(), tras = z0() - 3.08, longe = Math.abs(alvo.x - Q4.x) > 0.35;   // muda de lugar por trás de quem espera na linha: recua, anda de lado, avança
    const px = longe && Q4.z > tras + 0.12 ? Q4.x : alvo.x, dx = px - Q4.x, dz = (longe ? tras : alvo.z) - Q4.z, e = Math.hypot(dx, dz); Q4.chegou = !longe && e < 0.06; let anda = false, P, ang = CAMPO;
    const bravo = !S && tecnicos.find((t) => t.q4 > RELOGIO.t);
    if (e > 0.05) { const v = S ? 4 : 1.7, st = Math.min(e, v * dt); Q4.x += dx / e * st; Q4.z += dz / e * st; Q4.anim += st * 5; ang = Math.atan2(dz, dx); anda = true; Q4.ang = turnToward(Q4.ang, ang, 8 * dt); }
    else { if (bravo) ang = Math.atan2(bravo.zc - Q4.z, bravo.xc - Q4.x); else if (S && S.plano === 'inspecao') ang = Math.atan2(S.pares[0].entra.z - Q4.z, S.pares[0].entra.x - Q4.x); else if (!S) ang = Math.atan2(ball.z - Q4.z, ball.x - Q4.x); Q4.ang = turnToward(Q4.ang, ang, 5 * dt); }
    if (RELOGIO.t > Q.ate) { Q.at = pesa([['costas', 3], ['cintura', 1.2], ['relogio', 1], ['anota', 1.2], ['ouvido', 0.7]].filter((x) => x[0] !== Q.at)); Q.t0 = RELOGIO.t; Q.ate = RELOGIO.t + (Q.at === 'relogio' ? 2 : Q.at === 'ouvido' ? 2.6 : entre(4, 9)); }
    let mostra = null; const n = S ? S.pares.length : 0, k = S && S.plano === 'placa' ? Math.floor(S.tp / PLACA_T) : -1;
    if (S && S.plano === 'placa' && k < n && !anda) { const f = S.tp - k * PLACA_T; P = f < PLACA_T - 0.42 ? Q_POSE.placa() : Q_POSE.mexe(f); if (Q4.pv && Q4.pv.ez > 2.15 && f < PLACA_T - 0.42) mostra = S.pares[k]; }
    else if (S && S.plano === 'inspecao') P = Q_POSE.olhaPe(); else if (S) P = Q_POSE.mexe(RELOGIO.t); else P = anda ? ATOA_PE : bravo ? Q_POSE.calma(RELOGIO.t) : Q_POSE[Q.at](RELOGIO.t - Q.t0);
    q.raiz.visible = true; aplicar(Q4, q, P, { x: Q4.x, z: Q4.z, ang: Q4.ang, amp: anda ? (S ? 0.6 : 0.42) : 0 }, dt, 9);
    if (mostra) placaTroca.mostrar(Q4.x, Q4.z + 0.42, [mostra]); else placaTroca.esconder();
  }
  const PLACA_T = 2.3;                                 // cada placa: sobe, fica no alto e abaixa

  // ================================================================== A CENA DA SUBSTITUIÇÃO
  const ULT = { f: [], n: [0, 0] };                    // as últimas aberturas (sem repetir) e quantas cenas cada time já teve
  const CLASSE = (p, item) => { if (item.motivo === 'lesão') return 'lesao'; const n = nota(p); return n >= 7.4 ? 'otimo' : n >= 6.5 ? 'bem' : n >= 5.86 ? 'neutro' : 'ruim'; };
  const temTorcida = () => !!PARTIDA && !PARTIDA.campo.semTorcida && crowd.total() > 150;
  function iniciar(S) {                                // chamado pelo iniciarSubstituicao, já com as listas trocadas
    S.novo = true; S.tp = 0; S.tc = 0; S.n = ++ULT.n[S.team]; const C = clima(S.team), P0 = PARTIDA;
    S.cera = C.dif > 0 && C.f > 0.8; S.nossa = S.team === (user ? user.team : 0);
    for (const P of S.pares) { P.cl = CLASSE(P.sai, P.item); P.nota = nota(P.sai); P.casa = { x: P.entra.x, z: P.entra.z }; const d = P.banco; if (d && d.rx != null) { P.entra.x = d.rx; P.entra.z = Math.max(d.rz, z0() - 3.4); P.entra.angle = d.ang; } P.d0 = dist2D(P.sai, P.alvoSai); }
    S.cl = S.pares.map((P) => P.cl).sort((a, b) => ({ lesao: 4, otimo: 3, ruim: 2, bem: 1, neutro: 0 }[b] - { lesao: 4, otimo: 3, ruim: 2, bem: 1, neutro: 0 }[a]))[0];
    S.curta = S.seguida || (!S.nossa && S.n > 2 && S.cl !== 'otimo' && S.cl !== 'ruim'); const op = ['bandeira', 'inspecao', 'juiz'].filter((x) => !ULT.f.includes(x)), ar = barra(); let ab = S.curta ? null : sorte(op.filter((x) => x !== 'bandeira' || (ar && !(window.Arbitragem && temVar() && Math.abs(ar.x - Math.min(HALF_L * 0.36, 19)) < 3.2)))); if (window.Banco._t.abertura) ab = window.Banco._t.abertura;
    if (ab) { ULT.f.push(ab); if (ULT.f.length > 2) ULT.f.shift(); } S.fila = (ab ? [ab] : []).concat(['placa', 'sai']); S.plano = null; S.verTorcida = !S.curta && temTorcida() && (S.cl === 'otimo' || S.cl === 'ruim' || S.cl === 'lesao' || S.cl === 'bem' && Math.random() < 0.65 || S.cera || S.cl === 'neutro' && Math.random() < 0.25);
    S.vx = {}; for (const p of TEAMS[S.team]) if (!S.pares.some((q) => q.entra === p) && !p.out) { p.vx = p.vz = 0; } if (P0) avancaPlano(S);
  }
  const barra = () => officials.find((o) => o.role === 'AR' && o.lineZ < 0 && o.mesh.raiz.visible) || null;
  function avancaPlano(S) { S.plano = S.fila.shift() || 'sai'; S.tp = 0; S.cam0 = null; if (S.plano === 'placa') S.fase = 'placa'; else if (S.plano === 'sai') { S.fase = 'sai'; S.tf = 0; } }
  const LADO_CAM = (S) => -lado(S.team);               // a câmera vem do lado do meio-campo oposto ao banco do time: o banco dele fica no fundo

  // ---- quem sai, no jeito da nota dele (p.cenaPose do jogo.js: zE, zD, xE, xD, cE, cD, cab, y)
  const paraCena = (P) => ({ zE: P.ez || 0, zD: P.dz || 0, xE: P.ex || 0, xD: P.dx || 0, cE: [P.ecx || 0, P.ecz || 0], cD: [P.dcx || 0, P.dcz || 0], cab: P.cab || 0, y: P.y || 0 });
  function poseSai(P, S, t, longe) {
    const k = t + P.sai.id; switch (P.cl) {
      case 'otimo': return longe ? null : (k % 5) < 3 ? palmasAlto(t) : { ez: 2.75, ex: 0.3 + sn(t * 6) * 0.2, dz: 0.94, dx: -0.04, dcx: 1.34, dcz: 2.07, cab: 0.1 };                                  // aplaude a torcida; a mão no peito e acena
      case 'bem': return longe ? null : (k % 5) < 2.6 ? palmas(t) : { ez: 0.1, ex: 0.1, dz: 2.8, dx: -0.25 + sn(t * 8) * 0.2 };
      case 'lesao': return { ez: 0.2, ex: 0.1, dz: -0.35, dx: -0.05, dcz: 0.4, cab: -0.2 };                                              // a mão na coxa
      case 'ruim': return P.jeito < 0.4 ? { ez: 0.1, ex: 0.1, dz: 0.1, dx: -0.1, cab: -0.48 } : P.jeito < 0.7 ? J(B.cintura, { cab: -0.34 }) : (k % 4) < 1.8 ? { ez: 1.0, ex: 0.45, ecz: 0.7, dz: 1.0, dx: -0.45, dcz: 0.7, cab: -0.05 } : { ez: 0.1, ex: 0.1, dz: 0.1, dx: -0.1, cab: -0.4 };   // cabeça baixa · mãos na cintura · "por que eu?"
      default: return longe ? null : (k % 6) < 1.4 ? palmas(t) : (k % 6) < 3 ? { ez: 0.62, ex: -0.1, ecz: 0.5, dz: 0.62, dx: 0.1, dcz: 0.5, cab: -0.12 } : null;                                        // ajeita a camisa, umas palmas
    }
  }
  function poseAoSaber(P, t) {                         // viu o número dele na placa
    if (P.cl === 'ruim') return P.jeito < 0.6 ? { ez: 0.1, ex: 0.1, dz: 0.9, dx: 0.05, dcx: 0.9, dcz: 1.7, cab: -0.05 } : J(B.cintura, { cab: -0.3 }); if (P.cl === 'lesao') return { ez: 0.2, ex: 0.1, dz: -0.35, dx: -0.05, dcz: 0.4, cab: -0.25 };
    return P.cl === 'otimo' || P.cl === 'bem' ? palmas(t) : { ez: 0.1, ex: 0.1, dz: 2.5, dx: -0.15 };                                      // "eu?" · levanta a mão: já vou
  }
  function torcidaReage(S) {
    if (S.gritou || !temTorcida()) return; S.gritou = true; const t = S.team, k = crowd.lotacao() * Math.min(1, crowd.parte(t) * 1.4), r = 1 - t, kr = crowd.lotacao() * Math.min(1, crowd.parte(r) * 1.4);
    const D = { otimo: { pe: 0.86, palma: 0.95, vaia: 0 }, bem: { pe: 0.14, palma: 0.75, vaia: 0 }, neutro: { pe: 0.03, palma: 0.34, vaia: 0.02 }, ruim: { pe: 0.22, palma: 0.06, vaia: 0.62 }, lesao: { pe: 0.3, palma: 0.85, vaia: 0 } }[S.cl];
    crowd.reagir(t, D, 9.5); if (S.cl === 'otimo') { Som.palmas(k, 5, 0); Som.palmas(k * 0.9, 4, 2.2); Som.vibra(k * 0.8); } else if (S.cl === 'bem') Som.palmas(k * 0.8, 3.6, 0); else if (S.cl === 'neutro') Som.palmas(k * 0.32, 2.2, 0.2); else if (S.cl === 'lesao') Som.palmas(k * 0.75, 4, 0); else Som.vaia(k * 0.95, 3.6);
    if (S.cera) { crowd.reagir(r, { pe: 0.3, palma: 0, vaia: 0.6 }, 8); Som.vaia(kr * 0.9, 3.2); } else if (S.cl === 'otimo') crowd.reagir(r, { pe: 0, palma: 0.16, vaia: 0.12 }, 6);   // ganhando no fim e saindo devagar: o outro lado vaia
  }
  function andaP(p, x, z, v, dt) {
    const dx = x - p.x, dz = z - p.z, q = Math.hypot(dx, dz); if (q < 0.05) { p.vx = p.vz = 0; return true; } const s = Math.min(v * lim(q / 0.45, 0.35, 1), q / dt); p.vx = dx / q * s; p.vz = dz / q * s; p.x += p.vx * dt; p.z += p.vz * dt; p.angle = turnToward(p.angle, Math.atan2(dz, dx), 8 * dt); p.anim += s * 2.6 * dt; return q < 0.09;
  }
  function cena(rdt) {                                 // o quadro da cena (no lugar do atualizarSubstituicao antigo)
    const S = G.subst; S.t += rdt; S.tf += rdt; if (S.plano !== 'placa' || Q4.chegou || (S.esperaQ4 = (S.esperaQ4 || 0) + rdt) > 2.5) S.tp += rdt; const T0 = RELOGIO.t, fala = (P) => S.pares.indexOf(P);
    const dur = { bandeira: 1.5, inspecao: 1.9, juiz: 1.4 }[S.plano], n = S.pares.length;
    // o bandeirinha: a bandeira na horizontal com as duas mãos · o juiz: apita e aponta para a lateral
    const ar = barra(); if (ar && !S.curta) { const on = S.plano === 'bandeira' || S.plano === 'placa' || S.plano === 'juiz'; ar.refPose = on ? 'troca' : null; ar.angle = turnToward(ar.angle, CAMPO, 6 * rdt); deitaBandeira(ar, on); }
    const ref = referee; if (ref) { if (S.plano === 'juiz') { ref.cenaPose = () => paraCena({ ez: 0.15, ex: 0.12, dz: S.tp < 0.8 ? 1.75 : 2.9, dx: 0.05, dcx: S.tp < 0.8 ? 1.0 : 0, dcz: S.tp < 0.8 ? 1.2 : 0 }); ref.angle = turnToward(ref.angle, Math.atan2(-HALF_W - ref.z, -ref.x), 9 * rdt); } else if (!(S.cera && S.fase === 'sai')) ref.cenaPose = null; }
    // quem entra: termina de chegar, conversa com o quarto árbitro e espera a vez
    for (const P of S.pares) {
      const e = P.entra, i = fala(P); if (S.fase === 'placa' || S.fase === 'sai') {
        P.pronto = andaP(e, P.casa.x, P.casa.z, 3.6, rdt) || P.pronto; if (P.pronto) { const olha = S.plano === 'inspecao' && i === 0 ? { x: e.x + lado(S.team) * 3, z: e.z } : S.fase === 'sai' ? P.sai : { x: e.x, z: 0 }; e.angle = turnToward(e.angle, Math.atan2(olha.z - e.z, olha.x - e.x), 6 * rdt); e.x = P.casa.x; e.z = P.casa.z; e.vx = e.vz = 0; }
        if (e.cenaFim && S.plano !== 'inspecao') { e.cenaFim = null; usarJoelhos(e.mesh, 0, 0); } e.cenaPose = !P.pronto ? null : S.plano === 'inspecao' && i === 0 ? () => { const m = e.mesh, g = suave((S.tp - 0.15) / 0.35) * (1 - suave((S.tp - 1.5) / 0.3)); e.cenaFim = () => { m.pernaD.rotation.z = -0.12 * g; m.pernaE.rotation.z = 0; usarJoelhos(m, 0, g > 0.02 ? -1.75 * g : 0); }; return paraCena({ ez: 0.5 * g, ex: 0.5 * g + 0.1, dz: 0.1, dx: -0.1, cab: -0.18 * g }); } : () => paraCena(ESPERA[(i * 2 + 3 * (S.fase === 'sai' ? 1 : 0)) % 4](T0 + i));
      }
    }
    // quem sai: vê a placa, vem no passo dele
    if (S.fase === 'placa' || S.fase === 'sai') {
      for (const P of S.pares) {
        const p = P.sai, i = fala(P), viu = S.fase === 'sai' || (S.plano === 'placa' && S.tp > i * PLACA_T + 1.0), d = dist2D(p, P.alvoSai), perto = d < 9; if (P.jeito == null) P.jeito = Math.random();
        if (!viu) { p.vx = p.vz = 0; p.angle = turnToward(p.angle, Math.atan2(P.casa.z - p.z, P.casa.x - p.x), 3 * rdt); continue; } if (P.t0 == null) P.t0 = T0; const tt = T0 - P.t0;
        if (tt < 0.9 && !(P.cl === 'lesao')) { p.vx = p.vz = 0; p.angle = turnToward(p.angle, Math.atan2(P.casa.z - p.z, P.casa.x - p.x), 7 * rdt); p.cenaPose = () => paraCena(poseAoSaber(P, tt)); continue; }
        const vLonge = lim(P.d0 / 4.6, 3.2, 6.6), vPerto = { otimo: 2.3, bem: 2.9, neutro: 3.2, ruim: 1.95, lesao: 1.9 }[P.cl] * (S.cera && P.cl !== 'lesao' ? 0.72 : 1), v = P.cl === 'lesao' ? (perto ? 1.9 : 3.0) : perto ? vPerto : vLonge;
        P.chegou = andaP(p, P.alvoSai.x, P.alvoSai.z, v, rdt) || P.chegou; if (P.chegou) { p.x = P.alvoSai.x; p.z = P.alvoSai.z; p.vx = p.vz = 0; p.angle = turnToward(p.angle, Math.atan2(P.entra.z - p.z, P.entra.x - p.x), 7 * rdt); }
        const po = poseSai(P, S, tt, !perto && d > 14); p.cenaPose = po ? () => paraCena(po) : null;
      }
      // os companheiros por perto aplaudem quem jogou bem (ou quem saiu machucado)
      if (S.fase === 'sai' && S.cl !== 'ruim' && S.cl !== 'neutro') { let q = 0; for (const c of TEAMS[S.team]) { if (c.out || c.scripted || q >= 5 || S.pares.some((P) => P.entra === c)) continue; const a = S.pares[0].sai; if (dist2D(c, a) < 24) { q++; c.angle = turnToward(c.angle, Math.atan2(a.z - c.z, a.x - c.x), 5 * rdt); c.cenaPose = (t) => paraCena(palmas(t + c.id * 0.37)); } } }
      // fazendo cera: o juiz vem e manda andar
      if (S.cera && S.fase === 'sai' && ref) { const p = S.pares[0].sai; if (!S.pares[0].chegou) { const bx = p.x + 1.5 * -LADO_CAM(S), bz = p.z + 1.3; andaP(ref, lim(bx, -HALF_L + 1, HALF_L - 1), Math.max(bz, -HALF_W + 1), 5.2, rdt); if (dist2D(ref, { x: bx, z: bz }) < 1.2) ref.angle = turnToward(ref.angle, Math.atan2(p.z - ref.z, p.x - ref.x), 8 * rdt); ref.cenaPose = (t) => paraCena({ ez: 0.1, ex: 0.12, dz: 1.25 + sn(t * 8) * 0.25, dx: -0.1 + sn(t * 8) * 0.35, dcz: 0.3 }); } else { ref.vx = ref.vz = 0; ref.cenaPose = null; } }
    }
    legenda(S);
    // os cortes
    if (S.fase === 'placa' && dur && S.tp > dur) avancaPlano(S); else if (S.plano === 'placa' && S.tp > n * PLACA_T - 0.1) { avancaPlano(S); }
    if (S.fase === 'sai') {
      const longe = Math.max(...S.pares.map((P) => (P.chegou ? 0 : dist2D(P.sai, P.alvoSai)))); if (S.tp > 0.25 || S.plano !== 'sai') torcidaReage(S);
      if (S.plano === 'sai' && S.verTorcida && !S.viuTorcida && S.tf > 1.7 && longe > 1.5) { S.viuTorcida = true; S.plano = 'torcida'; S.tp = 0; } else if (S.plano === 'torcida' && S.tp > (S.cl === 'otimo' || S.cl === 'ruim' ? 2.5 : 1.9)) { S.plano = 'sai2'; S.tp = 0; encurta(S); }
      else if (S.plano === 'sai' && S.tf > 4.6 && longe > 9.5) { S.plano = 'sai2'; S.tp = 0; encurta(S); }
      if (S.pares.every((P) => P.chegou && P.pronto) && S.plano !== 'torcida' && S.tf > 0.8) { S.fase = 'toque'; S.plano = 'toque'; S.tf = S.tp = 0; S.tocou = true; Som.toque(0.5); }
    } else if (S.fase === 'toque') {
      const abraca = S.cl === 'otimo' || S.cl === 'lesao', k = Math.min(1, S.tf / 0.28), sai = S.tf > (abraca ? 1.15 : 0.62);
      for (const P of S.pares) {
        const p = P.sai, e = P.entra; p.vx = p.vz = e.vx = e.vz = 0; p.angle = Math.atan2(e.z - p.z, e.x - p.x); e.angle = p.angle + PI; const ab = P.cl === 'otimo' || P.cl === 'lesao'; p.contato = e;
        const q = ab ? { ez: 1.45 * k, ex: 0.42, ecz: 0.35, dz: 1.75 * k, dx: -0.3, dcz: 0.35 + Math.max(0, sn(S.tf * 11)) * 0.12 } : P.cl === 'ruim' ? { ez: 0.1, ex: 0.1, dz: 1.05 * k, dx: 0.02, dcz: 0.1, cab: -0.34 } : { ez: 0.1, ex: 0.1, dz: mix(1.2, 2.5, k), dx: -0.1 };
        p.cenaPose = () => paraCena(q); e.cenaPose = () => paraCena(J(q, { cab: 0 }));
        if (ab) { const m = 0.31, cx = (P.alvoSai.x + P.casa.x) / 2, cz = (P.alvoSai.z + P.casa.z) / 2; p.z = mix(P.alvoSai.z, cz + m, k); e.z = mix(P.casa.z, cz - m, k); p.x = mix(P.alvoSai.x, cx, k); e.x = mix(P.casa.x, cx, k); } else { const r = 0.36, cz = (P.alvoSai.z + P.casa.z) / 2; p.z = mix(P.alvoSai.z, cz + r, k); e.z = mix(P.casa.z, cz - r, k); }
      }
      if (sai) { S.fase = 'troca'; S.plano = 'troca'; S.tf = S.tp = 0; crowd.reagir(S.team, { pe: 0.05, palma: S.cl === 'otimo' ? 0.7 : 0.3, vaia: 0 }, 3.5); S.pares.forEach((P, i) => { P.sai.contato = null; P.jeitoE = Math.random(); virarBanco(S, P, i); }); }
    } else {                                           // a entrada: contorna quem sai, toca a grama (ou não) e corre para o lugar
      S.pares.forEach((P) => {
        const e = P.entra; if (P.t1 == null) P.t1 = 0; P.t1 += rdt; const gx = e.slotF ? e.base.x * e.dir : e.x, gz = e.base.z * e.dir;
        if (e.z < z0() + 0.55) { andaP(e, P.casa.x + lado(S.team) * -0.75, z0() + 0.7, 3.4, rdt); e.cenaPose = null; return; }
        if (P.jeitoE < 0.42 && (P.tg = (P.tg || 0) + rdt) < 0.95) { const g = sn(lim(P.tg / 0.95, 0, 1) * PI); e.vx = e.vz = 0; e.cenaPose = () => { const m = e.mesh; e.cenaFim = () => { m.pernaE.rotation.z = 0.95 * g; m.pernaD.rotation.z = -0.12 * g; usarJoelhos(m, g > 0.02 ? -1.45 * g : 0, g > 0.02 ? -1.2 * g : 0); m.raiz.position.y = -0.17 * g; m.corpo.rotation.z = -0.55 * g; m.pernaE.rotation.z += 0.45 * g; m.pernaD.rotation.z += 0.5 * g; }; return paraCena({ ez: 0.4 * g, ex: 0.2, dz: 1.5 * g, dx: 0, cab: -0.2 * g }); }; return; }   // toca a grama
        if (e.cenaFim) { e.cenaFim = null; usarJoelhos(e.mesh, 0, 0); } e.cenaPose = P.t1 > 1.4 && P.t1 < 2.6 && P.jeitoE > 0.7 ? (t) => paraCena(palmasAlto(t)) : null; andaP(e, gx, gz, 6.2, rdt);
      });
      const cumprimentou = S.pares.every((P) => !P.banco2 || P.banco2.saudou === 'foi'), nota1 = !S.curta && (S.cl === 'otimo' || S.cl === 'ruim'); if (S.tf > (S.curta ? 1.3 : 2.2) && (!nota1 || cumprimentou || S.tf > 5.4)) terminarSubstituicao();
    }
  }
  // a legenda: na placa, quem sai e quem entra daquele número; no resto da cena de várias trocas, só o título (três pares de nomes não cabiam ao lado do PULAR)
  function legenda(S) {
    const n = S.pares.length; if (n < 2) return; const k = S.plano === 'placa' ? Math.min(n - 1, Math.floor(S.tp / PLACA_T)) : -1; if (S.leg === k) return; S.leg = k; const P = S.pares[k], sg = PARTIDA.timesObj[S.team].sigla;
    $('cineLabel').textContent = Tf('SUBSTITUIÇÕES · {0}', sg) + (P ? ' · ' + Tf('sai {0} ({1}), entra {2} ({3})', P.sai.voce ? T('você') : P.sai.name, P.sai.numero, P.entra.name, P.entra.numero) + (P.item.motivo === 'lesão' ? T(' · lesão') : '') : '');
  }
  // ninguém precisa ver o campo inteiro ser atravessado: no corte, quem ainda está longe já aparece chegando perto da linha
  function encurta(S) {
    S.pares.forEach((P, i) => { const p = P.sai, dx = p.x - P.alvoSai.x, dz = p.z - P.alvoSai.z, q = Math.hypot(dx, dz), m = 6.6 + i * 0.9; if (P.chegou || q <= m) return; p.x = P.alvoSai.x + dx / q * m; p.z = P.alvoSai.z + dz / q * m; });
    const r = referee, p0 = S.pares[0].sai; if (S.cera && r && dist2D(r, p0) > 5) { r.x = lim(p0.x - LADO_CAM(S) * 3.4, -HALF_L + 1, HALF_L - 1); r.z = p0.z + 2.6; r.vx = r.vz = 0; }   // o juiz já está chegando nele para mandar andar
    S.dirC = null; G.corteBanco = true;
  }
  // o boneco de quem saiu passa a ser um dos do banco (o mesmo boneco: nada é criado) e vai cumprimentar o técnico
  function virarBanco(S, P, i, direto) {
    const p = P.sai, t = S.team; P.virouBanco = true; p.cenaPose = null; const j = p.voce ? Object.assign({ pele: '#946042', cabelo: '#1C140F', estilo: 0, nome: PARTIDA.controleTime ? PARTIDA.usuario.nome : 'VOCÊ' }, PARTIDA.usuario.aparencia || {}) : p.dados || { pele: '#BF8159', cabelo: '#111', estilo: 0, nome: p.name };
    const m = p.mesh; if (m.etiqueta) m.etiqueta.visible = false; m.raiz.rotation.x = m.raiz.rotation.z = 0; m.raiz.visible = true;
    const d = preparar({ team: t, j, assento: lugarLivre(t), saiu: true, mancando: !!p.mancando, mesh: m, x: p.x, z: p.z, ang: p.angle, sentado: 0, pose: 'joelhos', anim: p.anim || 0, fase: Math.random() * 6 }); d.cl = P.cl; d.cabisbaixo = P.cl === 'ruim'; d.modo = 'anda'; d.rx = d.x; d.rz = d.z; reservasBanco.push(d); P.banco2 = d;
    CORPOS = CORPOS.filter((c) => c !== p); if (p.isUser) { p.x = 999; p.z = 999; }
    if (direto) { const c = casaDe(d); d.x = c.x; d.z = c.z; d.modo = d.assento >= 0 ? 'banco' : 'empe'; d.ang = CAMPO; d.pvNovo = true; return d; }
    const T = tecnicos.find((q) => q.team === t), s = lado(t); d.saudou = 'vai';
    if (!T || i > 0 || P.cl === 'ruim' && P.jeito > 0.55) { d.saudou = 'foi'; paraCasa(d, 1.8); if (P.cl === 'ruim' && T) filaTec(T, [['cruzados', 3], ['aponta', 2]]); }   // passou direto, sem olhar para o técnico
    else {
      const jeito = P.cl === 'otimo' ? 'abraca' : P.cl === 'ruim' ? 'ombro' : P.cl === 'bem' ? sorte(['abraca', 'aperta']) : 'aperta', gap = jeito === 'abraca' ? 0.62 : 0.8, xT = lim(T.xc, T.base - 2.4, T.base + 2.4); T.cumprimenta = { x: xT, z: z0() - Z.tec, jeito, toque: 0, d }; T.acaoT = 0;
      mandar(d, xT - s * gap, z0() - Z.tec, (q) => { q.modo = 'cumprimenta'; q.t0 = RELOGIO.t; q.contato = T; T.cumprimenta && (T.cumprimenta.toque = RELOGIO.t); q.jeitoC = jeito; }, P.cl === 'lesao' ? 1.15 : P.cl === 'ruim' ? 1.7 : 2.6);
    }
    return d;
  }
  // quem saiu, com o técnico: o gesto dos dois; depois o banco (os colegas estendem a mão)
  function cumprimentos(dt) {
    for (const T of tecnicos) {
      const c = T.cumprimenta; if (!c) continue; const d = c.d; if (!reservasBanco.includes(d) || RELOGIO.t - (c.t0 || (c.t0 = RELOGIO.t)) > 14) { T.cumprimenta = null; if (d) d.contato = null; continue; } if (d.modo !== 'cumprimenta') continue;
      const t = RELOGIO.t - d.t0, jt = d.jeitoC; d.ang = turnToward(d.ang, Math.atan2(T.zc - d.z, T.xc - d.x), 9 * dt); d.amp = 0; d.pvs = jt === 'abraca' ? TEC.abraca(t) : jt === 'aperta' ? TEC.aperta(t) : { ez: 0.05, ex: 0.1, dz: 0.05, dx: -0.1, cab: -0.4 };
      if (t > (jt === 'abraca' ? 1.35 : 1.0)) { T.cumprimenta = null; d.contato = null; d.saudou = 'foi'; d.vaiBanco = true; filaTec(T, d.cl === 'ruim' ? [['aplaude', 1.4], ['cruzados', 3]] : [['aplaude', 1.8], ['aponta', 2]]); paraCasa(d, d.cl === 'ruim' ? 1.5 : 1.9); d.saudou = 'banco'; }
    }
    // passando na frente do banco: quem está sentado estende a mão ou aplaude
    for (const d of reservasBanco) if (d.saiu && d.modo === 'anda' && d.saudou === 'banco') { for (const q of doTime(d.team)) if (q !== d && q.modo === 'banco' && Math.abs(q.x - d.x) < 1.5 && !(q.re && q.re.pe) && (!q.re || q.re.tipo !== 'mao')) reage(q, 'mao', false, 0.7, 0); }
  }
  S_REAGE.mao = () => J(SENTA, { ez: 0.75, ex: 0.12, dz: 1.35, dx: -0.05, dcz: 0.15, cz: -0.12 });
  function saudando(d) { const perto = d.saudou === 'banco' && doTime(d.team).some((q) => q !== d && q.modo === 'banco' && Math.abs(q.x - d.x) < 0.45); return perto && d.cl !== 'ruim' ? { ez: 1.0, ex: 0.35, dz: 1.0, dx: -0.35, dcz: 0.15, ecz: 0.15 } : { ez: 0.05, ex: 0.1, dz: 0.05, dx: -0.1, cab: d.cabisbaixo ? -0.4 : 0 }; }

  // a bandeira na horizontal, por cima da cabeça, segura pelas duas mãos (só gira a malha da bandeira em volta da mão)
  // a bandeira da mão some e no lugar dela aparece uma aberta entre as duas mãos, por cima da cabeça (feita uma vez só por bandeirinha)
  function deitaBandeira(o, on) {
    const b = o.bandeira || (o.bandeira = o.mesh.bracoD.children[o.mesh.bracoD.children.length - 1]); if (!b || !!o.deitada === !!on) return; o.deitada = !!on;
    if (on && !o.aberta) {
      const g = o.aberta = new THREE.Group(), pano = new THREE.PlaneGeometry(0.56, 0.3, 4, 2).toNonIndexed(), P = pano.attributes.position, C = new Float32Array(P.count * 3), c1 = new THREE.Color(0xffd23c), c2 = new THREE.Color(0xf0601e);
      for (let i = 0; i < P.count; i += 6) { let x = 0, y = 0; for (let k = 0; k < 6; k++) { x += P.getX(i + k) / 6; y += P.getY(i + k) / 6; } const c = (Math.floor((x + 0.28) / 0.14) + (y > 0 ? 1 : 0)) % 2 ? c1 : c2; for (let k = 0; k < 6; k++) C.set([c.r, c.g, c.b], (i + k) * 3); }
      pano.setAttribute('color', new THREE.BufferAttribute(C, 3)); const m = new THREE.Mesh(pano, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), h = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.86), new THREE.MeshLambertMaterial({ color: 0x24262a }));
      m.rotation.y = PI / 2; m.position.y = 0.16; g.add(m, h); g.position.set(0.04, 2.0, 0); o.mesh.raiz.add(g);
    }
    b.visible = !on; if (o.aberta) o.aberta.visible = !!on;
  }
  // o fim da cena (o resto é do terminarSubstituicao, jogo.js). pulou: já sentado, já em campo
  function fimDaTroca(S, pulou) {
    for (const P of S.pares) { if (!P.virouBanco) virarBanco(S, P, 0, true); else if (pulou && P.banco2) { const d = P.banco2, c = casaDe(d); d.x = c.x; d.z = c.z; d.rota = null; d.modo = d.assento >= 0 ? 'banco' : 'empe'; d.pvNovo = true; d.contato = null; } P.sai.contato = null; P.entra.cenaPose = null; if (P.entra.mesh.cabeca) P.entra.mesh.cabeca.rotation.y = 0; }
    if (pulou) for (const t of tecnicos) t.cumprimenta = null; for (const p of players.concat(officials)) { p.cenaPose = null; if (p.cenaFim) { p.cenaFim = null; usarJoelhos(p.mesh, 0, 0); } } const ar = barra(); if (ar) { ar.refPose = null; deitaBandeira(ar, false); }
  }

  // ---- as câmeras
  function cameraTroca(S) {
    if (S.camPl !== S.plano) { S.camPl = S.plano; if (S.plano === 'torcida' && !(S.cam0 = crowd.lugarCheio(S.team))) S.plano = S.camPl = 'sai2'; G.corteBanco = true; }   // plano novo: corte seco (a câmera não desliza de um para o outro)
    if (!S.ladoCh && S.fase !== 'placa') { const P = S.pares[0]; if (dist2D(P.sai, P.alvoSai) < 3.4) S.ladoCh = P.sai.x < P.casa.x ? -1 : 1; }   // de que lado ele chega: a câmera fica do outro
    const s = LADO_CAM(S), zz = z0(), P0 = S.pares[0], n = S.pares.length, mx = S.pares.reduce((a, P) => a + P.casa.x, 0) / n, C = (px, py, pz, tx, ty, tz) => ({ px, py, pz, tx, ty, tz }), k = S.tp;
    switch (S.plano) {
      case 'bandeira': { const o = barra(); if (!o) break; const q = o.x > 0 ? -1 : 1; return C(o.x + q * (1.9 - k * 0.15), 1.7, zz + 2.1 - k * 0.2, o.x, 1.72, o.z); }
      case 'juiz': { const r = referee, dx = -r.x, dz = -HALF_W - r.z, q = Math.hypot(dx, dz) || 1, por = (g) => [r.x + dx / q * (3.0 - k * 0.2) - dz / q * 1.3 * g, r.z + dz / q * (3.0 - k * 0.2) + dx / q * 1.3 * g]; if (!S.ladoJ) { const livre = (g) => { const [a, b] = por(g); return Math.min(...players.filter((p) => !p.out).map((p) => Math.hypot(p.x - (a + r.x) / 2, p.z - (b + r.z) / 2))); }; S.ladoJ = livre(1) >= livre(-1) ? 1 : -1; } const [a, b] = por(S.ladoJ); return C(a, 1.6, b, r.x, 1.35, r.z); }
      case 'inspecao': { const e = P0.entra, c = (e.x + Q4.x) / 2; return C(c + lado(S.team) * (n > 1 ? -0.9 : 1.0 - k * 0.1), 1.2, zz + (n > 1 ? 0.1 : 0.5), c, 0.85, zz - 2.2); }
      case 'placa': return C(s * (1.7 - k * 0.1), 1.62, zz + 2.6 - k * 0.12, mx * 0.35, 1.72, zz - 2.05);
      case 'torcida': return camTorcida(S, k);
      case 'sai': case 'sai2': {
        const P = S.pares.filter((x) => !x.chegou).sort((a, b) => dist2D(b.sai, b.alvoSai) - dist2D(a.sai, a.alvoSai))[0] || P0, p = P.sai, dx = P.alvoSai.x - p.x, dz = P.alvoSai.z - p.z, q = Math.hypot(dx, dz);
        if (q > 3.2) { if (!S.dirC) S.dirC = [dx / q, dz / q]; const a = 1 - Math.exp(-0.06), D = S.dirC; D[0] += (dx / q - D[0]) * a; D[1] += (dz / q - D[1]) * a; const l = s * 1.25, r = Math.min(3.3, q - 0.4); return C(p.x + D[0] * r - D[1] * l, 1.5, p.z + D[1] * r + D[0] * l, p.x, 1.28, p.z); }   // de frente para ele, andando de costas
        return C(mx - (S.ladoCh || s) * (2.8 + n * 0.3), 1.65, zz + 0.6 + n * 0.5, mx, 1.12, zz - 1.7);                                             // chegando
      }
      case 'toque': return C(mx - (S.ladoCh || s) * (2.6 + n * 0.35), 1.58, zz - 0.3 + n * 0.5, mx, 1.15, zz - 1.95);
      case 'troca': { const d = P0.banco2, t = tecnicos.find((q) => q.team === S.team), cx = d ? d.x : mx, f = suave(k / 2.2), nt = d && t && t.cumprimenta && t.cumprimenta.d === d && Math.abs(d.x - t.xc) < 4; if (nt && !S.vePar) { S.vePar = true; G.corteBanco = true; S.xPar = (t.cumprimenta.x + s * 0.4); } if (S.vePar) return C(S.xPar + s * 0.9 - k * 0.08, 1.6, zz + 0.7, S.xPar, 1.15, zz - 2.85); const X = nt ? (d.x + t.xc) / 2 : mix(mx, cx, 0.75); return C(X - s * mix(4.4, 2.9, f), 1.62, zz - 1.15, X, 1.12, zz - 2.7); }                                       // vem de frente para a câmera, na direção do técnico
      default: break;
    }
    return C(s * 2.6, 2, zz + 3.5, 0, 1.5, zz - 2.2);
  }
  // a torcida de quem trocou: um lugar cheio dela, visto do campo, de perto (é onde os torcedores viram corpos de verdade)
  function camTorcida(S, k) {
    const L = S.cam0;
    const d = 7.4 - k * 0.45, lx = -L.dz * 1.6, lz = L.dx * 1.6; return { px: L.x + L.dx * d + lx * (1 - k * 0.12), py: L.y + 1.5, pz: L.z + L.dz * d + lz * (1 - k * 0.12), tx: L.x - L.dx * 1.2, ty: L.y + 1.0, tz: L.z - L.dz * 1.2 };
  }

  // DESEMPENHO: com a bola rolando e a câmera longe do banco, ele anda um quadro sim, um não (com o tempo dos dois): de longe não dá para notar
  const naBoca = () => !!(window.Socorro && window.Socorro.naBoca());   // (socorro.js) alguém sai de maca ou expulso pelo túnel: o banco fica sentado e o quarto árbitro sai da boca
  const VEZ = [[0, 0], [0, 0], [0, 0]];
  function vez(k, dt) {
    const v = VEZ[k]; v[1] += dt; v[0] ^= 1; if (v[0] && G.state === 'play' && v[1] < 0.06) { const lx = k ? bancoX(k - 1) : lim(camera.position.x, bancoX(0), bancoX(1)); if (Math.abs(camera.position.x - lx) + Math.abs(camera.position.z - z0() + 4) > 17) return 0; }
    const d = v[1]; v[1] = 0; return d;
  }

  window.Banco = {
    atualizar(dt) { const d = vez(0, dt); if (!d) return; atualizar(d); cumprimentos(d); }, tecnico(t, dt) { const d = vez(1 + t.team, dt); if (d) tecnico(t, d); }, quarto, lance, anotar, nota, pronto, iniciar, cena, camera: cameraTroca, fimDaTroca, semPecas, quemEntra,
    // o reserva que está esperando para entrar por este pedido (o iniciarSubstituicao tira ele daqui antes de trocar as listas)
    boneco: (j) => reservasBanco.find((d) => !d.saiu && d.j === j) || null,
    _t: { reage, mandarAquecer, turma: () => turma, faixa: medirFaixa, R: RELOGIO, separar, chamados, prox: () => prox, vg: () => vg, ATOA, S_REAGE, P_REAGE, TEC, AQUECE, CLASSE, abertura: null },
  };
  window.FutebolJS.registrarFase({ id: 'banco', nome: 'O banco de reservas', nucleoMinimo: '9.6.1', iniciar: async () => {} });
})();
