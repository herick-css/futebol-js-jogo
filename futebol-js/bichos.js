/* =====================================================================
   FUTEBOL JS · bichos.js · (8.0.57, pedido do Herick) OS BICHOS DE ESTIMAÇÃO: 6 CACHORROS E 6 GATOS (8.6.0)
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'bichos' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa: o eventosRua.js (a cena da adoção, na rua) e o metropole.js (o bicho em casa, M.bicho).
   - O PEDIDO: "adotar um animal de rua que está te seguindo, podendo ele ser um gato ou cachorro aleatório (crie 5 cachorros e 5 gatos,
     o animal e raça é sorteado). Esse evento só acontece uma vez e ele fica em casa. Configure o sistema parecido com o Grão. Faça com
     que uma casa possa ter o Grão e mais um animal."
   - AS RAÇAS (RACAS): os cães Caramelo (o vira-lata), Salsicha, Pug, Husky, Poodle e Golden; os gatos Frajola, Siamês, Laranja (tigrado),
     Pretinho, Persa e Tricolor. Cada um é um modelo feito por código (caixas, como o Grão do namoro.js), com o mesmo esqueleto do Grão (corpo,
     cabeça, olhos, orelhas, 4 pernas, cauda em gomos, sombra) e a ESCALA da raça na raiz (o husky é o maior; o pug, o menor cão).
     (8.10.1, regra do Herick) O BICHO É QUADRADO, porque o jogo todo é quadrado: nada de tubo arredondado. O husky foi redesenhado em caixas: a orelha era
     um cone pontudo e virou duas caixas em degrau; ganhou a capa escura, a máscara com a risca e o focinho mais curto.
     O MATERIAL vai em cada caixa (28 pelo, 22 nariz, 23 olho): sem isso o modo Bonito adivinhava pela cor e o caramelo virava madeira, o husky, metal.
   - parado(guardar, raca, estado, t): o bicho numa malha só, sem animação (os das gaiolas, veterinarias.js).
   - A POSE (pose): a mesma tabela de estados do Grão (dorme, deita, senta, anda, corre, pula, come, esfrega, estica) e, para os cães,
     'abana' (o rabo para cima, balançando rápido, a língua para fora) e as orelhas caídas balançando no passo.
   - EM CASA (casa): a vida própria, como o Grão (casaPar.js), mas uma instância por bicho: passeia pela grade da casa, dorme na
     caminha dele (R.mtBicho: a caminha e o pote, montados pelo metropole.js), come, vem até o jogador (o gato se esfrega; o cão abana
     o rabo), o gato sobe no sofá vazio (e reserva o lugar); o cão pequeno também, o grande deita no tapete. De noite, quase só dorme.
     O carinho (uma vez por dia, quem conta é o metropole.js): ele agacha do lado; o bicho vem até ele.
   - O SAVE (8.6.0, pedido do Herick): dados.bichos = [{ raca, nome, desde, carinho, onde }], uma lista só para a cidadezinha e para a cidade grande.
     Morando na cidadezinha cabe 1; na cidade grande, 3 (o da cidadezinha vai junto e já ocupa uma vaga). O Grão é da Lúcia: não entra na conta.
     lista(d) lê (e converte o save antigo, dados.metro.bicho), limite(d), cabe(d) e adotar(d, o). Quem adota: adocao.js (a veterinária) e
     eventosRua.js (a rua). As raças novas são o Golden e a Tricolor.
   DESEMPENHO: um bicho é ~40 caixas, juntas em ~17 desenhos (parado: 1 desenho); nada roda sem a casa na tela.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (l) => l[Math.floor(Math.random() * l.length)];
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);

  // ------------------------------------------------------------------ AS RAÇAS
  //   esc: a escala do bicho inteiro · corpo: o comprimento do tronco (1 = o gato) · perna: a altura da perna · cores · orelha: 'gato' |
  //   'pe' (em pé) | 'caida' | 'meia' (meio caída) · focinho: o comprimento (0 = gato) · cauda: 'longa' | 'enrolada' | 'felpuda' |
  //   'fina' | 'pompom' · extra: 'cachos' (o poodle), 'pelo' (o persa, felpudo), 'mascara' (o husky), 'pontas' (o siamês), 'peito' (a frajola)
  const RACAS = [
    { id: 'caramelo', esp: 'cao', nome: X('Caramelo', 'Caramel mutt', 'Caramelo', 'Caramello', 'Caramel'), esc: 1.75, corpo: 1.1, perna: 1.05, focinho: 1, orelha: 'meia', cauda: 'longa', grande: false,
      cor: { pelo: '#c8843a', pelo2: '#b87430', claro: '#ecc890', rosa: '#2a1a12', olho: '#5a3418', pupila: '#120a06', bigode: '#ecc890', lingua: '#e86a7a' } },
    { id: 'salsicha', esp: 'cao', nome: X('Salsicha', 'Dachshund', 'Salchicha', 'Bassotto', 'Teckel'), esc: 1.45, corpo: 1.55, perna: 0.55, focinho: 1.25, orelha: 'caida', cauda: 'fina', grande: false,
      cor: { pelo: '#6a3418', pelo2: '#5a2a12', claro: '#a8642a', rosa: '#1c1210', olho: '#3a2010', pupila: '#0a0604', bigode: '#a8642a', lingua: '#e86a7a' } },
    { id: 'pug', esp: 'cao', nome: X('Pug', 'Pug', 'Pug', 'Carlino', 'Carlin'), esc: 1.35, corpo: 0.85, perna: 0.85, focinho: 0.35, orelha: 'caida', cauda: 'enrolada', grande: false,
      cor: { pelo: '#d8c09a', pelo2: '#c8b088', claro: '#e8d4b4', rosa: '#1c1612', olho: '#2a1a10', pupila: '#0a0604', bigode: '#2a2018', lingua: '#e86a7a', focinho: '#2a2018', orelha: '#2a2018' } },
    { id: 'husky', esp: 'cao', nome: X('Husky', 'Husky', 'Husky', 'Husky', 'Husky'), esc: 2.0, corpo: 1.1, perna: 1.1, focinho: 0.75, orelha: 'pe', cauda: 'felpuda', grande: true, extra: 'mascara',
      cor: { pelo: '#7d8792', pelo2: '#6c7681', capa: '#3f4751', orelha: '#3f4751', claro: '#f2f2ee', rosa: '#1c1c20', olho: '#6ab8f0', pupila: '#0a1420', bigode: '#f2f2ee', lingua: '#e86a7a' } },
    { id: 'poodle', esp: 'cao', nome: X('Poodle', 'Poodle', 'Caniche', 'Barboncino', 'Caniche'), esc: 1.5, corpo: 0.95, perna: 1.2, focinho: 0.95, orelha: 'caida', cauda: 'pompom', grande: false, extra: 'cachos',
      cor: { pelo: '#f4f2ec', pelo2: '#e4e0d6', claro: '#fbfaf6', rosa: '#1c1c20', olho: '#1c1c20', pupila: '#000000', bigode: '#e4e0d6', lingua: '#e86a7a' } },
    { id: 'golden', esp: 'cao', nome: X('Golden', 'Golden retriever', 'Golden', 'Golden', 'Golden'), esc: 1.95, corpo: 1.15, perna: 1.05, focinho: 1.1, orelha: 'caida', cauda: 'felpuda', grande: true, extra: 'franja',
      cor: { pelo: '#d9a24c', pelo2: '#c98e3a', claro: '#f0cf92', rosa: '#1c1410', olho: '#3a2010', pupila: '#0a0604', bigode: '#f0cf92', lingua: '#e86a7a', orelha: '#c08432' } },   // (8.6.0)
    { id: 'frajola', esp: 'gato', nome: X('Frajola', 'Tuxedo cat', 'Gato esmoquin', 'Gatto bianco e nero', 'Chat smoking'), esc: 1.0, corpo: 1, perna: 1, focinho: 0, orelha: 'gato', cauda: 'longa', extra: 'peito',
      cor: { pelo: '#1c1c20', pelo2: '#26262c', claro: '#f4f4ee', rosa: '#e89aa8', olho: '#e8d040', pupila: '#101010', bigode: '#f4efe2' } },
    { id: 'siames', esp: 'gato', nome: X('Siamês', 'Siamese', 'Siamés', 'Siamese', 'Siamois'), esc: 1.0, corpo: 1.05, perna: 1.05, focinho: 0, orelha: 'gato', cauda: 'longa', extra: 'pontas',
      cor: { pelo: '#e8dcc4', pelo2: '#dccfb4', claro: '#f2ead8', rosa: '#c88a8a', olho: '#5aa8e8', pupila: '#0a1420', bigode: '#f4efe2', ponta: '#5a3a28' } },
    { id: 'laranja', esp: 'gato', nome: X('Laranja tigrado', 'Orange tabby', 'Atigrado naranja', 'Rosso tigrato', 'Roux tigré'), esc: 1.05, corpo: 1, perna: 1, focinho: 0, orelha: 'gato', cauda: 'longa',
      cor: { pelo: '#e8842a', pelo2: '#c8641a', claro: '#f8d8a8', rosa: '#e89aa8', olho: '#8fdc5a', pupila: '#101010', bigode: '#f4efe2' } },
    { id: 'pretinho', esp: 'gato', nome: X('Pretinho', 'Black cat', 'Gato negro', 'Gatto nero', 'Chat noir'), esc: 0.95, corpo: 1, perna: 1, focinho: 0, orelha: 'gato', cauda: 'longa',
      cor: { pelo: '#1a1a1e', pelo2: '#24242a', claro: '#2a2a30', rosa: '#5a3a40', olho: '#f2c230', pupila: '#101010', bigode: '#8a8a90' } },
    { id: 'persa', esp: 'gato', nome: X('Persa', 'Persian', 'Persa', 'Persiano', 'Persan'), esc: 1.1, corpo: 1, perna: 0.85, focinho: 0, orelha: 'gato', cauda: 'felpuda', extra: 'pelo',
      cor: { pelo: '#9aa0aa', pelo2: '#8a909a', claro: '#c4c8d0', rosa: '#c88a9a', olho: '#e89a2a', pupila: '#101010', bigode: '#e4e6ea' } },
    { id: 'tricolor', esp: 'gato', nome: X('Tricolor', 'Calico', 'Calicó', 'Calicò', 'Calico'), esc: 0.98, corpo: 1, perna: 1, focinho: 0, orelha: 'gato', cauda: 'longa', extra: 'manchas',
      cor: { pelo: '#f6f1e6', pelo2: '#f6f1e6', claro: '#ffffff', rosa: '#e89aa8', olho: '#7ac86a', pupila: '#101010', bigode: '#d8d2c4', m1: '#d9782a', m2: '#2a2626' } },   // (8.6.0)
  ];
  const RACA = Object.fromEntries(RACAS.map((r) => [r.id, r]));
  // (8.2.4) a lista de nomes prontos saiu: o nome é o jogador quem escreve (eventosRua.js: pedirNome)
  const TX = {
    cao: X('cachorro', 'dog', 'perro', 'cane', 'chien'), gato: X('gato', 'cat', 'gato', 'gatto', 'chat'),
  };

  // ------------------------------------------------------------------ O MODELO (o mesmo esqueleto do Grão; a raça muda as caixas)
  //   (8.10.1, pedido do Herick) QUADRADO, como o jogo todo: tudo aqui é caixa. A versão arredondada da 8.9.1 saiu. O que ficou dela é o MATERIAL: cada caixa
  //   diz do que é feita, no tamanho da normal (1 + o número do graficos.js): 28 pelo, 22 nariz, 23 olho. Sem isso o modo Bonito adivinhava pela cor.
  const PELO = 28, NARIZ = 22, OLHO = 23;
  function criarModelo(guardar, raca) {
    const R0 = RACA[raca] || RACAS[0], C = R0.cor, cao = R0.esp === 'cao', L = R0.corpo || 1, Pn = R0.perna || 1;
    const hk = R0.id === 'husky', mats = {}, mat = (c) => mats[c] || (mats[c] = guardar(new THREE.MeshLambertMaterial({ color: c })));
    const box = (pai, w, h, d, c, x, y, z) => { const m = new THREE.Mesh(guardar(new THREE.BoxGeometry(w, h, d)), mat(c)); m.position.set(x, y, z); pai.add(m); return m; }, feito = (m, gt) => { m.gt = gt; return m; };   // feito: a caixa que não é de pelo
    const raiz = new THREE.Group(), corpo = new THREE.Group(); corpo.position.y = 0.185; raiz.add(corpo);
    const fofo = R0.extra === 'pelo' ? 1.18 : R0.extra === 'cachos' ? 1.12 : 1;
    box(corpo, 0.34 * L, 0.145 * fofo, 0.15 * fofo, C.pelo, 0, 0, 0);                  // tronco
    box(corpo, 0.12, 0.155 * fofo, 0.156 * fofo, C.pelo2, 0.13 * L, 0.008, 0);         // peito
    box(corpo, 0.24 * L, 0.03, 0.12, C.claro, 0.02, -0.07 * fofo, 0);                  // barriga clara
    if (hk) {                                                             // (8.10.1) o husky: a capa escura nas costas, o colarinho de pelo branco e o pescoço forte
      box(corpo, 0.345 * L, 0.05, 0.156, C.capa, -0.004, 0.054, 0); box(corpo, 0.13, 0.04, 0.162, C.capa, 0.12 * L, 0.066, 0);
      box(corpo, 0.10, 0.11, 0.125, C.pelo, 0.175 * L, 0.055, 0); box(corpo, 0.06, 0.10, 0.128, C.claro, 0.205 * L, 0.02, 0); box(corpo, 0.105, 0.03, 0.10, C.capa, 0.165 * L, 0.112, 0);
    }
    if (R0.extra === 'peito' || R0.extra === 'mascara') box(corpo, 0.07, 0.11, 0.158 * fofo, C.claro, 0.19 * L, -0.02, 0);   // o peito branco (frajola, husky)
    if (R0.id === 'laranja') for (const x of [-0.1, -0.03, 0.04]) box(corpo, 0.03, 0.006, 0.152, C.pelo2, x, 0.074, 0);   // as listras do tigrado
    if (R0.extra === 'manchas') for (const [w, h, d, c, x, y, z] of [[0.11, 0.1, 0.156, C.m1, -0.09, 0.03, 0], [0.09, 0.09, 0.08, C.m2, 0.03, 0.035, 0.038], [0.07, 0.07, 0.08, C.m1, 0.1, 0.05, -0.04]]) box(corpo, w, h, d, c, x, y, z);   // (8.6.0) as manchas da tricolor
    if (R0.extra === 'franja') { box(corpo, 0.26 * L, 0.05, 0.13, C.claro, 0.0, -0.09, 0); box(corpo, 0.06, 0.14, 0.13, C.claro, 0.2 * L, -0.03, 0); }   // (8.6.0) a franja do golden
    if (R0.extra === 'cachos') for (const [x, y, z] of [[0.14 * L, 0.07, 0], [0.05, 0.08, 0.05], [-0.05, 0.08, -0.05], [0.16 * L, 0.03, 0.07], [0.16 * L, 0.03, -0.07]]) box(corpo, 0.09, 0.07, 0.09, C.claro, x, y, z);   // os cachos do poodle
    const cab = new THREE.Group(); cab.position.set(0.215 * L, 0.075, 0); corpo.add(cab);
    const hw = cao ? 0.13 : 0.13, hh = cao ? 0.12 : 0.12;
    box(cab, hw, hh, cao ? 0.13 : 0.14, C.pelo, 0.02, 0.02, 0);
    const fz = R0.focinho || 0;
    let nariz;
    if (cao) {                                                            // o focinho do cão: comprido (o salsicha), médio, achatado (o pug)
      const fl = 0.035 + fz * 0.055; box(cab, fl, 0.055, 0.075, C.focinho || C.claro, 0.085 + fl / 2, -0.02, 0);
      nariz = feito(box(cab, 0.022, 0.022, 0.032, C.rosa, 0.085 + fl + 0.006, -0.002, 0), NARIZ);
      if (hk) {                                                           // (8.10.1) a máscara: o gorro escuro com a risca até o focinho, as bochechas e as sobrancelhas brancas
        box(cab, 0.134, 0.036, 0.136, C.capa, 0.019, 0.064, 0); box(cab, 0.06, 0.066, 0.146, C.claro, 0.058, -0.012, 0); box(cab, 0.008, 0.09, 0.022, C.capa, 0.085, 0.036, 0);
        for (const s of [-1, 1]) box(cab, 0.009, 0.016, 0.026, C.claro, 0.086, 0.072, s * 0.036); box(cab, fl * 0.9, 0.012, 0.03, C.capa, 0.085 + fl * 0.45, 0.009, 0); box(cab, fl * 0.8, 0.014, 0.06, '#d8d8d4', 0.085 + fl * 0.4, -0.052, 0);
      }
      if (R0.extra === 'cachos') box(cab, 0.1, 0.06, 0.12, C.claro, 0.0, 0.1, 0);   // o topete do poodle
    } else {
      box(cab, 0.05, 0.05, 0.08, R0.extra === 'pontas' ? C.ponta : C.claro, 0.095, -0.012, 0);   // focinho (o siamês: a máscara escura)
      nariz = feito(box(cab, 0.014, 0.016, 0.024, C.rosa, 0.122, 0.01, 0), NARIZ);
      if (R0.extra === 'pelo') box(cab, 0.06, 0.1, 0.17, C.claro, 0.01, -0.03, 0);   // a juba do persa
    }
    if (R0.extra === 'manchas') { box(cab, 0.09, 0.05, 0.072, C.m1, 0.02, 0.062, 0.037); box(cab, 0.09, 0.05, 0.07, C.m2, 0.015, 0.062, -0.037); }   // (8.6.0)
    const lingua = box(cab, 0.02, 0.006, 0.026, C.lingua || C.rosa, cao ? 0.13 + fz * 0.03 : 0.12, -0.05, 0); lingua.visible = false;
    const boca = box(cab, 0.008, 0.022, 0.034, '#5a1a1a', cao ? 0.13 + fz * 0.04 : 0.121, -0.03, 0); boca.visible = false;
    const olhos = [];
    for (const s of [-1, 1]) {
      const o = new THREE.Group(); o.position.set(0.087, 0.045, s * 0.036); cab.add(o);
      feito(box(o, 0.012, cao ? 0.026 : 0.032, cao ? 0.026 : 0.03, C.olho, 0, 0, 0), OLHO); feito(box(o, 0.014, 0.018, 0.012, C.pupila, 0.001, 0, 0), OLHO); olhos.push(o);
      if (!cao) { const b1 = box(cab, 0.004, 0.004, 0.085, C.bigode, 0.112, -0.012, s * 0.07); b1.rotation.x = s * 0.18; const b2 = box(cab, 0.004, 0.004, 0.08, C.bigode, 0.112, -0.024, s * 0.07); b2.rotation.x = -s * 0.12; }
    }
    const orelhas = [], oc = C.orelha || (R0.extra === 'pontas' ? C.ponta : C.pelo);
    for (const s of [-1, 1]) {
      const o = new THREE.Group(); o.position.set(0.0, 0.08, s * 0.045); cab.add(o); o.tipo = R0.orelha; o.lado = s;
      if (R0.orelha === 'pe') {                                             // (8.10.1, pedido do Herick) a do husky: era um cone, pontudo; agora são duas caixas em degrau, com o forro claro na frente
        box(o, 0.024, 0.052, 0.046, oc, 0, 0.022, 0); box(o, 0.024, 0.022, 0.028, oc, 0, 0.056, 0); box(o, 0.006, 0.036, 0.026, C.claro, 0.0125, 0.02, 0); box(o, 0.006, 0.014, 0.013, C.claro, 0.0125, 0.044, 0);
      } else if (R0.orelha === 'gato') {                                    // a do gato: o cone de quatro lados
        const k = 1;
        const e = new THREE.Mesh(guardar(new THREE.ConeGeometry(0.034 * k, 0.065 * k, 4)), mat(oc)); e.position.y = 0.03 * k; e.rotation.y = Math.PI / 4; o.add(e);
        const i = new THREE.Mesh(guardar(new THREE.ConeGeometry(0.02 * k, 0.045 * k, 4)), mat(C.rosa)); i.position.set(0.011, 0.025 * k, 0); i.rotation.y = Math.PI / 4; o.add(i);
      } else if (R0.orelha === 'meia') {                                  // o caramelo: a ponta dobrada
        box(o, 0.035, 0.05, 0.03, oc, 0, 0.02, 0); const p = box(o, 0.034, 0.03, 0.03, C.pelo2, 0.012, 0.045, 0); p.rotation.z = -0.9;
      } else {                                                            // caídas: pendem do lado da cabeça (o salsicha, compridas)
        const comp = R0.id === 'salsicha' ? 0.11 : R0.id === 'pug' ? 0.05 : 0.09; const p = box(o, 0.045, comp, 0.018, R0.extra === 'cachos' ? C.claro : oc, 0, -comp / 2 + 0.01, s * 0.03); o.pend = p;
      }
      orelhas.push(o);
    }
    const pernas = [], ph = 0.13 * Pn, pc = R0.extra === 'pontas' ? C.ponta : (R0.extra === 'peito' || R0.extra === 'mascara') ? C.claro : C.pelo;
    for (const [x, z] of [[0.115 * L, 0.045], [0.115 * L, -0.045], [-0.12 * L, 0.045], [-0.12 * L, -0.045]]) {
      const p = new THREE.Group(); p.position.set(x, -0.04, z); corpo.add(p);
      box(p, 0.045, ph, 0.045, hk ? C.claro : C.pelo, 0, -ph / 2, 0); if (hk) box(p, 0.056, ph * 0.5, 0.05, C.pelo, 0, -ph * 0.16, 0);   // a coxa cinza e a canela branca do husky
      box(p, 0.052, 0.026, 0.056, pc === C.pelo ? C.claro : pc, 0.008, -ph - 0.002, 0);
      if (R0.extra === 'cachos') box(p, 0.07, 0.05, 0.07, C.claro, 0, -ph + 0.03, 0);   // as "botas" do poodle
      pernas.push(p);
    }
    const cauda = []; let pai = corpo;
    const ct = R0.cauda, nG = ct === 'enrolada' ? 4 : ct === 'pompom' ? 4 : 6, gL = ct === 'fina' ? 0.05 : 0.052, gW = ct === 'felpuda' ? 0.06 : ct === 'fina' ? 0.024 : 0.034;
    for (let i = 0; i < nG; i++) {
      const s = new THREE.Group(); s.position.set(i === 0 ? -0.17 * L : -gL, i === 0 ? 0.035 : 0, 0); pai.add(s);
      const ult = i === nG - 1, cor = R0.extra === 'manchas' ? (i % 3 === 1 ? C.m1 : C.m2) : R0.extra === 'pontas' && i > 1 ? C.ponta : hk ? (i > 3 ? C.claro : i % 2 ? C.pelo : C.capa) : ult && !cao ? C.claro : i % 2 && R0.id === 'laranja' ? C.pelo2 : C.pelo;
      box(s, gL + 0.004, gW, gW, cor, -gL / 2, 0, 0);
      if (ult && ct === 'pompom') box(s, 0.08, 0.08, 0.08, C.claro, -gL, 0, 0);
      cauda.push(s); pai = s;
    }
    const sombra = new THREE.Mesh(guardar(new THREE.CircleGeometry(0.2, 12)), guardar(new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
    sombra.rotation.x = -Math.PI / 2; sombra.scale.set(1.25 * R0.esc * L, 0.7 * R0.esc, 1);
    raiz.scale.setScalar(R0.esc);
    // (8.6.0) cada parte que se mexe junta vira UMA malha com a cor nos vértices: o bicho cai de ~38 para ~18 chamadas de desenho (agora cabem 3 em casa)
    const mv = guardar(new THREE.MeshLambertMaterial({ vertexColors: true })), v3 = new THREE.Vector3(), nm = new THREE.Matrix3();
    const fundir = (g) => {
      const L0 = g.children.filter((o) => o.isMesh && o !== boca && o !== lingua); if (!L0.length) return; const P = [], N = [], K = [];
      for (const m of L0) { m.updateMatrix(); nm.getNormalMatrix(m.matrix); const q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, a = q.attributes.position, b = q.attributes.normal, k = m.material.color, gt = 1 + (m.gt || PELO); for (let i = 0; i < a.count; i++) { v3.fromBufferAttribute(a, i).applyMatrix4(m.matrix); P.push(v3.x, v3.y, v3.z); v3.fromBufferAttribute(b, i).applyMatrix3(nm).normalize().multiplyScalar(gt); N.push(v3.x, v3.y, v3.z); K.push(k.r, k.g, k.b); } g.remove(m); }
      const geo = guardar(new THREE.BufferGeometry()); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.add(new THREE.Mesh(geo, mv));
    };
    for (const g of [corpo, cab, ...olhos, ...orelhas, ...pernas, ...cauda]) fundir(g);
    for (const [m, y] of [[boca, NARIZ], [lingua, NARIZ]]) m.material.userData.gfxMat = y;
    return { raiz, corpo, cab, olhos, orelhas, pernas, cauda, boca, lingua, nariz, sombra, x: 0, y: 0, z: 0, yaw: 0, estado: 'senta', t: 0, fase: 0, rota: null, vel: 0.7, pulo: null, piscar: 2, raca: R0.id, cao, esc: R0.esc, L, Pn, ct };
  }
  // (8.9.1) o bicho parado numa pose, numa malha só (um desenho): os das gaiolas da clínica. A base fica em y = 0, olhando para +x
  function parado(guardar, raca, estado, t) {
    const lixo = [], G = criarModelo((o) => { lixo.push(o); return o; }, raca); G.estado = estado || 'senta'; G.t = t || 0.4; G.piscar = 9; pose(G, 0.016); G.raiz.updateMatrixWorld(true);
    const P = [], N = [], K = [], v = new THREE.Vector3(), nm = new THREE.Matrix3();
    G.raiz.traverse((m) => { if (!m.isMesh || !m.visible) return; let a = m.geometry; if (a.index) { a = a.toNonIndexed(); lixo.push(a); } nm.getNormalMatrix(m.matrixWorld); const p = a.attributes.position, n = a.attributes.normal, c = a.attributes.color, k = m.material.color; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i); const l = c ? v.length() : 1 + PELO; v.applyMatrix3(nm).normalize().multiplyScalar(l); N.push(v.x, v.y, v.z); if (c) K.push(c.getX(i), c.getY(i), c.getZ(i)); else K.push(k.r, k.g, k.b); } });
    const g = guardar(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.computeBoundingBox(); for (const o of lixo) try { o.dispose(); } catch (e) { /* nada */ }
    return new THREE.Mesh(g, guardar(new THREE.MeshLambertMaterial({ vertexColors: true })));
  }

  // ------------------------------------------------------------------ A POSE (a do Grão, com o comprimento e a perna da raça; o cão abana)
  function pose(G, dt) {
    G.t += dt; const t = G.t, e = G.estado, c = G.corpo, P = G.pernas, cab = G.cab, L = G.L, Pn = G.Pn, cao = G.cao;
    const y0 = 0.185 * (0.4 + 0.6 * Pn);                                  // a altura do corpo acompanha a perna (o salsicha rente ao chão)
    c.rotation.set(0, 0, 0); c.position.set(0, y0, 0); c.scale.set(1, 1, 1); cab.rotation.set(0, 0, 0); cab.position.set(0.215 * L, 0.075, 0);
    for (const p of P) { p.rotation.set(0, 0, 0); p.scale.set(1, 1, 1); p.position.y = -0.04; }
    for (const o of G.orelhas) { o.rotation.set(0, 0, 0); }
    G.boca.visible = false; G.lingua.visible = false;
    let abre = 1;
    const caudaCurva = (base, onda, vel, amp) => { G.cauda.forEach((s, i) => { s.rotation.set(0, i === 0 ? 0 : Math.sin(t * vel + i * 0.7) * amp, i === 0 ? -base : -onda - Math.sin(t * vel * 0.8 + i) * amp * 0.4); s.scale.set(1, 1, 1); }); };   // (8.9.1) para cima é o ângulo negativo: o rabo que devia ficar em pé entrava no chão
    const caudaCao = (vel, amp) => {                                      // o rabo do cão: para cima e balançando de lado; o enrolado fica enrolado
      if (G.ct === 'enrolada') { G.cauda.forEach((s, i) => s.rotation.set(Math.sin(t * vel) * amp * 0.5, 0, i === 0 ? -1.6 : -1.2)); return; }
      G.cauda.forEach((s, i) => s.rotation.set(0, Math.sin(t * vel + i * 0.4) * amp, i === 0 ? (G.raca === 'golden' ? -0.35 : G.ct === 'felpuda' ? -1.7 : -0.9) : (G.raca === 'golden' ? -0.05 : G.ct === 'felpuda' ? -0.35 : -0.08)));
    };
    // sentado: o rabo desce até o chão nos dois primeiros gomos e deita (o do gato dá a volta; o do cão varre)
    const caudaChao = (vel, amp, volta) => {
      const th = c.rotation.z, y = c.position.y - 0.17 * L * Math.sin(th) + 0.035 * Math.cos(th) - 0.024, a = Math.asin(Math.max(0, Math.min(0.98, y / 0.104)));
      G.cauda.forEach((s, i) => { s.scale.set(1, 1, 1); s.rotation.set(0, i < 2 ? 0 : volta + Math.sin(t * vel + i * 0.4) * amp, i === 0 ? a - th : i === 2 ? -a : 0); });
    };
    if (e === 'dorme' || e === 'deita') {
      c.position.y = 0.082 * (0.5 + 0.5 * Pn); c.scale.y = 1 + Math.sin(t * 1.6) * 0.035;
      for (const [i, p] of P.entries()) { p.rotation.z = i < 2 ? 1.2 : -1.2; p.scale.y = 0.38; p.position.y = -0.045; }
      cab.position.set(0.2 * L, e === 'deita' ? 0.05 : 0.0, e === 'deita' ? 0 : 0.02); cab.rotation.z = e === 'deita' ? 0.05 : -0.18; cab.rotation.x = e === 'deita' ? 0 : 0.22;
      if (G.ct === 'enrolada') caudaCao(1, 0.02); else caudaChao(1.2, 0.03, (cao ? 0.34 : 0.55) * (G.caudaLado || 1));   // (8.9.1) o rabo deita no chão e dá a volta
      if (e !== 'deita') abre = 0.15;
    } else if (e === 'senta') {
      const th = L > 1.3 ? 0.34 : 0.55; c.rotation.z = th; c.position.set(-0.03, 0.17 * (0.5 + 0.5 * Pn), 0);   // (8.9.1) o comprido levanta menos a frente: a garupa não entra no chão
      P[0].rotation.z = P[1].rotation.z = -th; P[2].rotation.z = P[3].rotation.z = 0.95; P[2].position.y = P[3].position.y = -0.05;
      cab.rotation.z = 0.05 - th + Math.sin(t * 0.7) * 0.06; cab.rotation.y = Math.sin(t * 0.45) * 0.25;
      if (cao) { if (G.ct === 'enrolada') caudaCao(3, 0.25); else caudaChao(5, 0.22, 0); G.lingua.visible = Math.sin(t * 0.6) > 0.2; } else caudaChao(1.5, 0.08, 0.5 * (G.caudaLado || 1));
    } else if (e === 'anda' || e === 'corre' || e === 'esfrega' || e === 'abana') {
      const vel = e === 'corre' ? 15 : e === 'abana' ? 0 : 7.5, amp = e === 'corre' ? 0.85 : 0.5; G.fase += dt * vel; const s = Math.sin(G.fase);
      if (e !== 'abana') { P[0].rotation.z = s * amp; P[3].rotation.z = s * amp; P[1].rotation.z = -s * amp; P[2].rotation.z = -s * amp; }
      c.position.y = y0 + Math.abs(Math.cos(G.fase)) * (e === 'corre' ? 0.025 : 0.01) - (e === 'corre' ? 0.02 : 0);
      if (e === 'esfrega') { c.rotation.x = Math.sin(t * 3) * 0.18; cab.rotation.x = Math.sin(t * 3) * 0.35; }
      if (e === 'abana') { c.rotation.x = Math.sin(t * 14) * 0.05; cab.rotation.z = 0.15; G.lingua.visible = true; G.boca.visible = true; }
      if (cao) caudaCao(e === 'abana' ? 18 : e === 'corre' ? 10 : 6, e === 'abana' ? 0.6 : 0.3); else caudaCurva(e === 'corre' ? 0.2 : 1.25, -0.25, 3, 0.18);
      if (cao && e === 'corre') G.lingua.visible = true;
    } else if (e === 'pula') {
      const k = G.pulo ? G.pulo.k : 0.5;
      P[0].rotation.z = P[1].rotation.z = 0.9 - k * 0.4; P[2].rotation.z = P[3].rotation.z = -1.1 + k * 0.3;
      c.rotation.z = 0.35 - k * 0.7; caudaCurva(0.5, 0, 2, 0.05);
    } else if (e === 'come' || e === 'bebe') {
      c.rotation.z = -0.12; cab.position.set(0.2 * L, -0.02, 0); cab.rotation.z = -0.75 * Math.min(1, 0.1 + Pn) + Math.sin(t * (e === 'bebe' ? 9 : 5)) * 0.06;
      P[0].rotation.z = P[1].rotation.z = 0.18; P[2].rotation.z = P[3].rotation.z = -0.1;
      if (cao) caudaCao(4, 0.3); else caudaCurva(1.2, -0.3, 2.2, 0.12);
    } else if (e === 'estica') {
      const k = Math.min(1, G.tEst || 0);
      c.rotation.z = -0.35 * Math.sin(k * Math.PI); P[0].rotation.z = P[1].rotation.z = 0.9 * Math.sin(k * Math.PI); c.position.y = 0.17 * (0.5 + 0.5 * Pn);
      caudaCurva(1.3, 0, 2, 0.1);
    }
    // as orelhas caídas balançam no passo; a do cão em pé gira um pouco quando ele presta atenção
    for (const o of G.orelhas) { if (o.tipo === 'caida' || o.tipo === 'meia') o.rotation.x = o.lado * (0.08 + Math.abs(Math.sin(G.fase * 0.5)) * (e === 'anda' || e === 'corre' ? 0.25 : 0.04)); }
    G.piscar -= dt; if (G.piscar < 0) { if (G.piscar < -0.12) G.piscar = 2 + Math.random() * 3; abre = Math.min(abre, 0.15); }
    for (const o of G.olhos) o.scale.y = abre;
    G.raiz.position.set(G.x, G.y, G.z); G.raiz.rotation.y = G.yaw;
    G.sombra.position.set(G.x, (G.sombraY != null ? G.sombraY : 0) + 0.012, G.z); G.sombra.rotation.z = -G.yaw; G.sombra.visible = !G.oculto; G.raiz.visible = !G.oculto;
  }
  function mover(G, dt) {
    if (G.pulo) {
      const Q = G.pulo; Q.t += dt; const k = Math.min(1, Q.t / Q.dur); Q.k = k;
      G.x = Q.x0 + (Q.x1 - Q.x0) * k; G.z = Q.z0 + (Q.z1 - Q.z0) * k; G.y = Q.y0 + (Q.y1 - Q.y0) * k + Math.sin(k * Math.PI) * Q.h; G.sombraY = k < 0.5 ? Q.y0 : Q.y1;
      if (k >= 1) { G.pulo = null; G.y = Q.y1; G.sombraY = Q.y1; G.estado = Q.depois || 'senta'; }
      return;
    }
    if (G.rota && G.rota.length) {
      const q = G.rota[0], dx = q.x - G.x, dz = q.z - G.z, d = Math.hypot(dx, dz), v = G.vel * dt;
      const alvo = Math.atan2(-dz, dx); let da = alvo - G.yaw; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; G.yaw += da * Math.min(1, dt * 9);
      if (d <= v) { G.x = q.x; G.z = q.z; G.rota.shift(); if (!G.rota.length) G.estado = G.depois || 'senta'; } else { G.x += dx / d * v; G.z += dz / d * v; }
    }
  }

  // ------------------------------------------------------------------ OS SONS (curtos e baixinhos: o latido, o miado, o ronrono)
  const Sons = {
    ctx() { try { return typeof Som !== 'undefined' && Som.audio && !Som.mudo ? Som.audio.ctx : null; } catch (e) { return null; } },
    latido(grave) {
      const A = this.ctx(); if (!A) return;
      try { for (let k = 0; k < 2; k++) { const t0 = A.currentTime + k * 0.18, o = A.createOscillator(), g = A.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(grave ? 260 : 520, t0); o.frequency.exponentialRampToValueAtTime(grave ? 150 : 300, t0 + 0.12); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.05, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13); o.connect(g).connect(A.destination); o.start(t0); o.stop(t0 + 0.15); } } catch (e) { /* sem som */ }
    },
    miado() {
      const A = this.ctx(); if (!A) return;
      try { const t0 = A.currentTime, o = A.createOscillator(), g = A.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(620, t0); o.frequency.linearRampToValueAtTime(980, t0 + 0.18); o.frequency.linearRampToValueAtTime(560, t0 + 0.5); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.04, t0 + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55); o.connect(g).connect(A.destination); o.start(t0); o.stop(t0 + 0.6); } catch (e) { /* sem som */ }
    },
    voz(G) { if (!G) return; if (G.cao) this.latido(G.esc > 1.8); else this.miado(); },
  };

  // ================================================================ EM CASA: a vida própria (uma instância por bicho)
  //   C = { api, S, dd } · R = a casa (R.mtBicho = { x, z, pote: { x, z }, lado }, R.assentos, R.lim) · nav = a grade da casa (companhia.js)
  function casa(C, R, G, nav) {
    const api = C.api, S = C.S, B = { G, R, nav, pl: [], a: null, ocup: false, pausa: false };
    const R0 = RACA[G.raca] || RACAS[0], sobe = !G.cao || !R0.grande && G.esc <= 1.5;   // o gato e o cão pequeno sobem no sofá
    G.vel = G.cao ? 0.85 : 0.6; G.rota = null; G.pulo = null;
    const cam = (x0, z0, x1, z1) => { const r = nav ? nav.caminho(x0, z0, x1, z1) : null; return r && r.length ? r : null; };
    const livre = (x, z) => (nav ? nav.pontoLivre(x, z) : { x, z });
    const soltarSofa = () => { const a = B.a; if (a && a.ocupado === G) a.ocupado = null; B.a = null; };
    const sofasLivres = () => { const s0 = S(), L = (s0 && s0.assentos) || R.assentos || []; return L.filter((a) => a.tipo === 'sofa' && !a.ocupado && (a.h || 0.45) < 0.7); };
    function plano() {
      const h = C.dd().hora, noite = h >= 21.5 || h < 7, J = S().jog, Lm = R.lim || { x0: -3, x1: 3, z0: -3, z1: 3 }, cama = R.mtBicho, L = [];
      const desce = () => { if (G.y > 0.2) { const a = B.a, fx = a ? a.fx || 0 : 0, fz = a ? a.fz || 0 : 1, q = livre(G.x + fx * 0.6, G.z + fz * 0.6) || { x: G.x, z: G.z + 0.5 }; L.push({ t: 'pula', x: q.x, y: 0, z: q.z, depois: 'senta', solta: true }); return q; } return { x: G.x, z: G.z }; };
      const p0 = desce(), irAte = (x, z, depois, vel) => { const r = cam(p0.x, p0.z, x, z); if (!r) return false; L.push({ t: 'ir', pts: r.concat([{ x, z }]), vel: vel || G.vel, depois: depois || 'senta' }); return true; };
      const op = Math.random(), sof = sobe ? sofasLivres() : [];
      if (sof.length && (noite ? op < 0.25 : op < 0.22)) {
        const a = pick(sof), fx = a.fx || 0, fz = a.fz || 0, q = livre(a.x + fx * 0.6, a.z + fz * 0.6);
        if (q && irAte(q.x, q.z, 'senta')) { L.push({ t: 'sofa', a }, { t: 'pula', x: a.x, y: a.h || 0.45, z: a.z, depois: 'deita', a }, { t: 'fica', estado: 'deita', dur: rnd(4, 8) }, { t: 'fica', estado: 'dorme', dur: noite ? rnd(50, 90) : rnd(20, 40) }, { t: 'fica', estado: 'estica', dur: 1.2 }); return L; }
      }
      if (cama && (noite ? op < 0.88 : op < 0.4)) { if (irAte(cama.x, cama.z, 'senta')) { L.push({ t: 'fica', estado: 'deita', dur: rnd(3, 6), y: 0.06 }, { t: 'fica', estado: 'dorme', dur: noite ? rnd(60, 120) : rnd(18, 35), y: 0.06 }, { t: 'fica', estado: 'estica', dur: 1.2, y: 0.06 }); return L; } }
      if (cama && cama.pote && op < 0.55) { const lx = cama.pote.x - (cama.lado || 1) * 0.22 * G.esc; if (irAte(lx, cama.pote.z, 'come')) { L.push({ t: 'fica', estado: 'come', dur: rnd(4, 7), yaw: (cama.lado || 1) > 0 ? 0 : Math.PI }); return L; } }
      if (S().modo === 'livre' && Math.hypot(J.x - G.x, J.z - G.z) < 7 && op < (G.cao ? 0.8 : 0.7)) {   // vem até ele: o gato se esfrega, o cão abana o rabo olhando para ele
        const ang = Math.random() * Math.PI * 2, r0 = 0.42 + 0.12 * G.esc, q = livre(J.x + Math.cos(ang) * r0, J.z + Math.sin(ang) * r0);
        if (q && irAte(q.x, q.z, G.cao ? 'abana' : 'esfrega', G.cao ? 1.4 : 0.9)) { L.push({ t: 'fica', estado: G.cao ? 'abana' : 'esfrega', dur: rnd(2, 3.5), olhaJ: true, voz: Math.random() < 0.4 }, { t: 'fica', estado: 'senta', dur: rnd(3, 6), olhaJ: true }); return L; }
      }
      for (let k = 0; k < 8; k++) {
        const q = livre(rnd(Lm.x0 + 0.5, Lm.x1 - 0.5), rnd(Lm.z0 + 0.5, Lm.z1 - 0.5)); if (!q || Math.hypot(q.x - p0.x, q.z - p0.z) < 1.2) continue;
        if (irAte(q.x, q.z, 'senta', Math.random() < 0.18 ? G.vel * 2.4 : G.vel)) { L.push({ t: 'fica', estado: Math.random() < 0.3 ? (G.cao ? 'deita' : 'estica') : 'senta', dur: rnd(4, 9) }); return L; }
      }
      L.push({ t: 'fica', estado: 'senta', dur: rnd(4, 8) }); return L;
    }
    // (8.6.0) mais de um bicho em casa: ninguém passa por dentro de ninguém (quem vem depois na lista espera o outro sair da frente) e dois não param no mesmo lugar
    const perto = () => { for (const o of C.outros ? C.outros() : []) { if (o === G || o.oculto || Math.abs((o.y || 0) - G.y) > 0.25) continue; const r = 0.16 * (o.esc + G.esc) + 0.06; if (Math.hypot(o.x - G.x, o.z - G.z) < r) return o; } return null; };
    function tick(dt) {
      let segura = false; if (G.rota && G.rota.length && !G.pulo) { const o = perto(), q = G.rota[0]; if (o && Math.hypot(o.x - q.x, o.z - q.z) < Math.hypot(o.x - G.x, o.z - G.z) && (B.esp = (B.esp || 0) + dt) < 2.5) segura = true; else if (!o) B.esp = 0; }
      if (segura) { const e0 = G.estado; G.estado = 'senta'; pose(G, dt); G.estado = e0; } else { mover(G, dt); pose(G, dt); } if (B.ocup) return;
      if (C.outros && !(G.rota && G.rota.length) && !G.pulo && G.y < 0.2 && B.pl[0] && B.pl[0].t === 'fica' && (B.tO = (B.tO || 0) - dt) <= 0) { B.tO = 0.7; const o = perto(); if (o && (o.idx || 0) < (G.idx || 0)) B.pl = []; }
      if (!B.pl.length) B.pl = plano();
      const p = B.pl[0]; if (!p) return;
      if (p.t === 'ir') { if (!p.ini) { p.ini = true; G.y = 0; G.sombraY = 0; G.rota = p.pts.slice(); G.vel = p.vel; G.depois = p.depois; G.estado = p.vel > 1.3 ? 'corre' : 'anda'; } if (!G.rota || !G.rota.length) B.pl.shift(); return; }
      if (p.t === 'sofa') { const a = p.a; if (a.ocupado && a.ocupado !== G) { B.pl = []; return; } a.ocupado = G; B.a = a; B.pl.shift(); return; }
      if (p.t === 'pula') {
        if (!p.ini) { p.ini = true; if (p.solta) soltarSofa(); G.rota = null; G.estado = 'pula'; G.yaw = Math.atan2(-(p.z - G.z), p.x - G.x); G.pulo = { x0: G.x, y0: G.y, z0: G.z, x1: p.x, y1: p.y, z1: p.z, t: 0, dur: 0.48, h: 0.25 + Math.abs(p.y - G.y) * 0.45, depois: p.depois }; }
        if (!G.pulo) { if (p.a) { G.yaw = Math.atan2(-(p.a.fz || 0), p.a.fx || 0) + Math.PI / 2; G.caudaLado = Math.random() < 0.5 ? 1 : -1; } B.pl.shift(); }
        return;
      }
      if (!p.ini) { p.ini = true; p.tt = 0; G.estado = p.estado; if (p.yaw != null) G.yaw = p.yaw; if (p.y != null) { G.y = p.y; G.sombraY = p.y - 0.01; } if (p.estado === 'estica') G.tEst = 0; if (p.voz) Sons.voz(G); }
      if (p.estado === 'estica') G.tEst = (G.tEst || 0) + dt * 0.8;
      if (p.olhaJ) { const J = S().jog; G.yaw = Math.atan2(-(J.z - G.z), J.x - G.x); }
      p.tt += dt; if (p.tt >= p.dur) { if (p.y != null && !B.a) { G.y = 0; G.sombraY = 0; } B.pl.shift(); }
    }
    // o carinho: ele agacha do lado (o bicho vem até ele); no sofá, ele fica de pé na frente do assento
    async function carinho() {
      const J = S().jog; if (B.ocup) return false; B.ocup = true; let agachou = false;
      try {
        if (G.pulo) { G.x = G.pulo.x1; G.z = G.pulo.z1; G.y = G.pulo.y1; G.sombraY = G.y; G.estado = G.pulo.depois || 'senta'; G.pulo = null; }
        G.rota = null; const alto = G.y > 0.25;
        if (alto) {
          const a = B.a, fx = a ? a.fx || 0 : 0, fz = a ? a.fz || 1 : 1, alvo = livre(G.x + fx * 0.62, G.z + fz * 0.62) || { x: G.x + fx * 0.62, z: G.z + fz * 0.62 };
          if (Math.hypot(J.x - alvo.x, J.z - alvo.z) > 0.12) { const r = cam(J.x, J.z, alvo.x, alvo.z); await api.andar(J, (r || []).map((q) => [q.x, q.z]).concat([[alvo.x, alvo.z]]), 1.5); }
          J.x = alvo.x; J.z = alvo.z;
        } else {
          const d0 = 0.5 + 0.12 * G.esc, ok = [[d0, 0.05], [-d0, 0.05], [d0 * 0.86, -0.3], [-d0 * 0.86, -0.3], [0, -d0]].map(([dx, dz]) => ({ x: J.x + dx, z: J.z + dz })).filter((q) => !nav || nav.livre(q.x, q.z)).sort((p, q) => Math.hypot(p.x - G.x, p.z - G.z) - Math.hypot(q.x - G.x, q.z - G.z));
          const q = ok[0] || { x: J.x + d0, z: J.z + 0.05 }, r = Math.hypot(q.x - G.x, q.z - G.z) > 0.08 ? cam(G.x, G.z, q.x, q.z) : null;
          G.y = 0; G.sombraY = 0; G.rota = (r || []).concat([{ x: q.x, z: q.z }]); G.vel = G.cao ? 1.3 : 1.0; G.depois = 'senta'; G.estado = 'anda';
          for (let k = 0; k < 60 && G.rota && G.rota.length; k++) { J.yawAlvo = yawPara(G.x - J.x, G.z - J.z); await api.esperar(100); }
          G.rota = null; G.x = q.x; G.z = q.z; G.estado = 'senta';
        }
        J.andando = false; J.yaw = J.yawAlvo = yawPara(G.x - J.x, G.z - J.z);
        if (!alto) G.yaw = yawPara(J.x - G.x, J.z - G.z) + Math.PI / 2;    // de lado para ele (os joelhos dele não entram no bicho)
        await api.esperar(200);
        if (!alto && !R0.grande) { J.sentado = true; J.assento = 0.3; agachou = true; }   // o cão grande ele afaga de pé (a cabeça do husky já chega na mão)
        J.gesto = 'estende'; Sons.voz(G);
        try { if (api.coracoes) api.coracoes(G.x, (G.y || 0) + 0.45 + 0.25 * G.esc, G.z); } catch (e) { /* nada */ }
        G.estado = G.cao ? 'abana' : 'senta';
        await api.esperar(2400);
        J.gesto = null; J.sentado = false; await api.esperar(250);
        if (!alto) { G.estado = G.cao ? 'abana' : 'esfrega'; await api.esperar(1100); G.estado = 'senta'; }
        B.pl = [{ t: 'fica', estado: alto ? G.estado : 'senta', dur: rnd(3, 6), olhaJ: !alto }];
        return true;
      } finally { J.gesto = null; if (agachou) J.sentado = false; B.ocup = false; }
    }
    // numa cena da casa (casaVida.js), como o Grão: para; se estiver perto da cena, vai para a caminha
    function pausar(on, x, z, r) {
      if (!on) { if (B.pausa) { B.pausa = false; B.ocup = false; B.pl = []; } return; }
      if (B.ocup && !B.pausa) return; B.pausa = true; B.ocup = true; G.rota = null; G.pulo = null;
      if (x != null && Math.hypot(G.x - x, G.z - z) < (r || 2.5)) { soltarSofa(); const cm = R.mtBicho; if (cm) { G.x = cm.x; G.z = cm.z; G.y = 0.06; G.sombraY = 0.05; G.estado = 'dorme'; } }
    }
    function sair() { soltarSofa(); B.pl = []; B.ocup = false; }
    B.pl = [{ t: 'fica', estado: G.estado, dur: rnd(4, 10) }];
    return { G, tick, carinho, pausar, sair, ocupado: () => B.ocup, _B: B };
  }

  // ================================================================ (8.6.0) QUEM É DELE: a lista do save, o limite de cada cidade
  function lista(d) {
    if (!d) return []; if (!Array.isArray(d.bichos)) d.bichos = [];
    const m = d.metro && d.metro.bicho; if (m && m.raca) { d.bichos.push({ raca: m.raca, nome: m.nome, desde: m.desde | 0, carinho: m.carinho == null ? -1 : m.carinho, onde: 'rua' }); delete d.metro.bicho; }   // o save de antes: um bicho só, guardado na cidade grande
    return d.bichos;
  }
  const naGrande = (d) => !!(d && d.metro && d.metro.ativa), limite = (d) => (naGrande(d) ? 3 : 1), cabe = (d) => lista(d).length < limite(d);
  function adotar(d, o) { const b = { raca: o.raca, nome: o.nome, desde: d.dia | 0, carinho: -1, onde: o.onde || 'rua' }; if (o.id) b.id = o.id; lista(d).push(b); return b; }

  window.FutebolJS._bichos = { criarModelo, parado, RACA };              // (8.9.1) o namoro.js (o Grão) e as clínicas (veterinarias.js) montam na hora
  window.FutebolJS.registrarFase({ id: 'bichos', nome: 'Os bichos de estimação', nucleoMinimo: '8.0.57', iniciar: async () => {}, RACAS, RACA, criarModelo, parado, pose, mover, casa, Sons, lista, limite, cabe, adotar, naGrande, _tx: TX });
})();
