/* =====================================================================
   FUTEBOL JS · interiores.js · OS INTERIORES da cidadezinha (arquivo SEPARADO, como cidade.js)
   ---------------------------------------------------------------------
   - (6.6.5) Pizzaria: as 8 mesas foram para os lados (x ±3,4 e ±7,0): um corredor de 4 m da porta até o balcão.
   - Registrado com FutebolJS.registrarFase({ id: 'interiores' }) só para o jogo saber baixar o arquivo; ele NÃO roda como fase.
     A cidade baixa este arquivo em segundo plano quando abre (Fases.carregar('interiores')) e chama construir(nome, api) quando o
     jogador entra num lugar. Suba junto do jogo.js / cidade.js (mesma pasta futebol-js/).
   - Cada interior é uma SALA grande, no mesmo lugar do mundo da cidade (a cidade fica escondida enquanto você está dentro).
     As paredes só têm o lado de DENTRO (vistas de fora elas somem), então a câmera pode ficar "atrás" da parede e ver a sala.
   - Por enquanto: só o visual, onde dá para sentar e pessoas de enfeite (paradas, andando, sentadas, na esteira...).
     NADA de compra, trabalho ou atendimento ainda (a não ser a ficha médica do hospital, que já existia).
   - (6.1.0) Pizzaria Forno a Lenha redecorada para o trabalho de entregador e os clientes (R.pizzaria: forno, bancada, caixa, retirada,
     mesas...; ver pizzaria.js).
   - (7.1.3) Restaurante refeito para o self-service (R.restaurante: bufê com 20 cubas e a coifa de vidro, a porta da cozinha, a
     vitrine de sobremesas, a sopa e os sucos, o caixa e as 8 mesas; ver restaurante.js).
   - (7.1.5) Bar do Jairo refeito para o bar.js (R.bar: balcão com banquetas, sinuca, pista de dança, mesas, área de fumantes e o
     cantinho do homem de capuz).
   - Golaço Esportes (nome 'esportiva'): (7.1.9) sala QUADRADA dividida em seções (chuteiras, roupas, bolas, acessórios, o campinho das
     comemorações no meio e o caixa); quem cuida das pessoas e das vendas é o esportiva.js (R.esportiva).
   - Supermercado arrumado para o trabalho de caixa (R.mercado, R.estoque, R.mercadoEstoque: ver mercado.js).
   - Cafeteria (20 x 14) com a BANCADA DE PREPARO (extra acao:'bancada') para o expediente (ver cidade.js).
   - Barbearia do Toninho (nome 'barbearia'): piso xadrez, dois espelhos com a bancada, a segunda cadeira de barbeiro, o banco de espera
     e o poste listrado. R.barbearia: { cadeira, toninho, corte, quadro } (o barbearia.js põe o Toninho, a cadeira de corte que gira,
     o quadro de preços e a cena do corte).
   - Casa da Lúcia (nome 'casaLucia', 9 x 7): sala e cozinha juntas, tudo de GATO, BOLO e CAFÉ — balcão com a máquina de espresso, o
     moedor, o bolo de cenoura na boleira, potes de café em grão e cupcakes; o quadro "bolo do dia"; o sofá mostarda de frente para a
     câmera com a mesinha de centro e o tapete de patinhas; o arranhador, a caminha, os potes de ração e o retrato do Grão; a mesa
     redonda com girassóis, o saco de café, a janela com cortina e o relógio de gato. R.casaLucia: { sofaJ, sofaL, h, colo, mesa,
     balcao, caminha, esconde } (o namoro.js põe a Lúcia, o Grão e a bandeja; a visita é toda roteirizada).
   - (6.2.0) Academia refeita: recepção, duas catracas (entrada e saída), esteiras, supinos e colchonetes (R.academia; ver academia.js).
   - construir(nome, api) devolve { grupo, lim, col, pisos, assentos, pessoas, entrada, saida, extras, fundo, cam }
       assentos: [{ x, z, fx, fz, h, tipo }] (fx/fz = para onde olha quem senta)
       pessoas:  [{ tipo: 'parado' | 'vaga' | 'senta' | 'esteira' | 'rosca', x, z, yaw, area, assento, fem }]
       extras:   [{ x, z, r, txt, acao }]  (ex.: a recepção do hospital → 'ficha')
   ===================================================================== */
(function () {
  'use strict';

  const LUGARES = ['supermercado', 'cafeteria', 'pizzaria', 'restaurante', 'academia', 'bar', 'cinema', 'hospital', 'lanche', 'esportiva', 'barbearia', 'casaLucia'];

  function construir(nome, api) {
    const { Geo, MAT, guardar, texCanvas, granular, semente, texLetreiro } = api;
    const rnd = semente(nome.length * 977 + nome.charCodeAt(0));
    const pk = (l) => l[Math.floor(rnd() * l.length)];
    const grupo = new THREE.Group(), G = new Geo();
    const R = { grupo, col: [], colJog: [], pisos: [], assentos: [], pessoas: [], extras: [], ocl: [], fundo: 0x15110d, cam: { dist: 7.5, pitch: 0.82 } };
    const bloq = (x, z, w, d) => R.col.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
    const sentar = (x, z, fx, fz, h, tipo) => R.assentos.push({ x, z, fx, fz, h, tipo: tipo || 'cadeira' }) - 1;

    // ---- a sala: piso com textura de lajotas, paredes viradas para dentro, rodapé, porta de saída na parede sul
    function sala(W, D, H, parede, piso, piso2, lajota) {
      const x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2;
      R.lim = { x0: x0 + 0.35, x1: x1 - 0.35, z0: z0 + 0.35, z1: z1 - 0.35 };
      const tex = guardar(texCanvas(32, 32, (g, w, h) => { g.fillStyle = piso; g.fillRect(0, 0, w, h); g.fillStyle = piso2; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, h); g.fillRect(0, h / 2, w, 1); g.fillRect(w / 2, 0, 1, h); granular(g, w, h, 0.08, rnd); }, true));
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      const geo = guardar(new THREE.PlaneGeometry(W, D)), uv = geo.attributes.uv; const L = lajota || 1.2;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W / (L * 2), uv.getY(i) * D / (L * 2));
      const nP = parseInt(String(piso).slice(1), 16), rP = nP >> 16, gP = (nP >> 8) & 255, bP = nP & 255, mxP = Math.max(rP, gP, bP), tabua = rP > gP * 1.12 && gP > bP * 1.08 && (rP - bP) / rP > 0.27, macio = !tabua && (mxP < 82 || (mxP - Math.min(rP, gP, bP)) / mxP > 0.45);   // (8.1.15) o piso marrom é de tábua (16), o escuro ou bem colorido é carpete ou borracha (14), o resto é de lajota (20): é o que os modos Bonito e O melhor desenham
      const chao = new THREE.Mesh(geo, guardar(new THREE.MeshLambertMaterial({ map: tex, userData: { gfxMat: tabua ? 16 : macio ? 14 : 20 } }))); chao.rotation.x = -Math.PI / 2; grupo.add(chao);
      G.quad([x0, 0, z0], [x1, 0, z0], [x1, H, z0], [x0, H, z0], parede, [0, 0, 1]);
      G.quad([x1, 0, z1], [x0, 0, z1], [x0, H, z1], [x1, H, z1], parede, [0, 0, -1]);
      G.quad([x0, 0, z1], [x0, 0, z0], [x0, H, z0], [x0, H, z1], parede, [1, 0, 0]);
      G.quad([x1, 0, z0], [x1, 0, z1], [x1, H, z1], [x1, H, z0], parede, [-1, 0, 0]);
      const rod = '#4a3a2e';                                                      // rodapé (só nas paredes que a câmera vê por dentro)
      G.box(W - 0.1, 0.14, 0.05, rod, 0, 0, z0 + 0.03); G.box(0.05, 0.14, D - 0.1, rod, x0 + 0.03, 0, 0); G.box(0.05, 0.14, D - 0.1, rod, x1 - 0.03, 0, 0);
      // porta de saída (só o lado de dentro: de fora ela some junto com a parede)
      const pz = z1 - 0.03;
      G.quad([0.75, 0, pz], [-0.75, 0, pz], [-0.75, 2.35, pz], [0.75, 2.35, pz], '#e8e2d2', [0, 0, -1]);
      G.quad([0.62, 0, pz - 0.01], [-0.62, 0, pz - 0.01], [-0.62, 2.25, pz - 0.01], [0.62, 2.25, pz - 0.01], '#6a4428', [0, 0, -1]);
      G.box(1.6, 0.02, 0.9, '#7a2a2a', 0, 0, z1 - 0.6);                          // capacho
      R.entrada = { x: 0, z: z1 - 1.4, yaw: Math.PI / 2 };
      R.saida = { x: 0, z: z1 - 0.9 };
    }
    // mesa com cadeiras em volta (dá para sentar)
    function mesa(x, z, cor, n, tampo) {
      G.box(0.9, 0.05, 0.9, tampo || cor, x, 0.74, z); G.box(0.1, 0.74, 0.1, '#3a3a3e', x, 0, z); G.box(0.5, 0.04, 0.5, '#3a3a3e', x, 0, z);
      bloq(x, z, 1.0, 1.0);
      const lados = [[1, 0], [-1, 0], [0, 1], [0, -1]].slice(0, n || 4);
      return lados.map(([ux, uz]) => { cadeira(x + ux * 0.8, z + uz * 0.8, -ux, -uz, cor); return sentar(x + ux * 0.8, z + uz * 0.8, -ux, -uz, 0.5); });
    }
    function cadeira(x, z, fx, fz, cor) {
      G.box(0.44, 0.05, 0.44, cor, x, 0.45, z); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) G.box(0.04, 0.45, 0.04, '#3a3a3e', x + a, 0, z + b);
      G.box(fx ? 0.05 : 0.42, 0.5, fx ? 0.42 : 0.05, cor, x - fx * 0.21, 0.5, z - fz * 0.21);
    }
    function balcao(x, z, w, d, cor, tampo) { G.box(w, 1.0, d, cor, x, 0, z, tampo); G.box(w + 0.1, 0.06, d + 0.1, tampo || '#d8c9a8', x, 1.0, z); bloq(x, z, w, d); }
    function placa(txt, fundo, frente, w, h, x, y, z) {                         // letreiro na parede norte (olhando para +z)
      const tex = guardar(texLetreiro(txt, fundo, frente, w, h)), m = new THREE.Mesh(guardar(new THREE.PlaneGeometry(w, h)), guardar(new THREE.MeshLambertMaterial({ map: tex })));
      m.position.set(x, y, z); grupo.add(m);
    }
    const PROD = ['#c8352b', '#f2c230', '#3a64b8', '#1f7a4d', '#e8742a', '#f2f2ee', '#7a4fb0', '#d95fa0', '#8c5a2b', '#3fb7b0'];

    if (nome === 'supermercado') {
      // MERCADINHO BOM PREÇO reorganizado para o trabalho de caixa (ver mercado.js):
      //   frente (sul): o CAIXA ativo (esteira ao longo de z; o jogador fica do lado leste, a fila do lado oeste) e um 2º caixa fechado;
      //   gôndolas de HIGIÊNICO (oeste) e COMIDA (duas, no meio); BEBIDAS nos freezers da parede norte; ILHA DE FRUTAS na frente, a oeste;
      //   ESTOQUE no canto nordeste: quatro pilhas de caixas com placas (higiênico, comida, bebida, fruta).
      //   Os produtos de cada seção ficam em 5 "fatias" (R.estoque[seção]) para o mercado.js mostrar a seção esvaziando.
      sala(26, 20, 4.2, '#f4efe2', '#e8e4dc', '#d8d4cc', 0.8);
      placa('MERCADINHO BOM PREÇO', '#c8352b', '#fff6e0', 9, 1.0, 0, 3.4, -9.96);
      const fatias = (n) => Array.from({ length: n }, () => new Geo()), F = { higiene: fatias(5), comida: fatias(5), bebida: fatias(5), fruta: fatias(5) };
      let kf = 0; const poe = (sec, w, h, d, cor, x, y, z) => { F[sec][(kf++) % 5].box(w, h, d, cor, x, y, z); };
      const CORES = { higiene: ['#9ec7e8', '#f2f2ee', '#7ab8d8', '#d95fa0', '#c8e8f4'], comida: ['#e8742a', '#f2c230', '#c8352b', '#8c5a2b', '#f4e0b0'], bebida: ['#c8352b', '#3fb7b0', '#1f7a4d', '#f2f2ee', '#e8742a'], fruta: ['#f2c230', '#c8352b', '#6cae3e', '#e8742a', '#7a4fb0'] };
      const placaSecao = (txt, fundo, x, y, z, ry, w) => { const tex = guardar(texLetreiro(txt, fundo, '#fff6e0', w || 2.2, 0.45)), m = new THREE.Mesh(guardar(new THREE.PlaneGeometry(w || 2.2, 0.45)), guardar(new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }))); m.position.set(x, y, z); m.rotation.y = ry || 0; grupo.add(m); };
      // gôndolas: higiênico (x = −7,5) e comida (x = −3,5 e 0,5), de z = −7 a 1
      for (const [gx, sec] of [[-7.5, 'higiene'], [-3.5, 'comida'], [0.5, 'comida']]) {
        const L = 8, gz = -3; G.box(1.0, 0.12, L, '#9aa0a6', gx, 0, gz); G.box(0.08, 1.9, L, '#c9ced4', gx, 0.12, gz);
        for (const y of [0.35, 0.8, 1.25, 1.7]) { G.box(1.0, 0.04, L, '#c9ced4', gx, y, gz); for (const sd of [-1, 1]) for (let i = 0; i < 25; i++) { const h = 0.2 + rnd() * 0.15; poe(sec, 0.32, h, 0.24, pk(CORES[sec]), gx + sd * 0.27, y + 0.04, gz - L / 2 + 0.2 + i * 0.31); } }
        bloq(gx, gz, 1.1, L);
        G.box(0.06, 0.5, 1.2, '#c9ced4', gx, 2.05, gz - L / 2 + 0.2); placaSecao(sec === 'higiene' ? 'HIGIÊNICO' : 'COMIDA', sec === 'higiene' ? '#3a64b8' : '#e8742a', gx, 2.35, gz - L / 2 + 0.2, Math.PI / 2, 1.2);
      }
      // freezers de bebidas (parede norte)
      G.box(16, 0.9, 1.1, '#f4f4f0', 0, 0, -9.3); G.box(15.8, 0.05, 1.0, '#9ec7dd', 0, 0.9, -9.3); bloq(0, -9.3, 16, 1.1);
      G.box(16, 1.5, 0.5, '#e8eef2', 0, 0.95, -9.65); for (let i = 0; i < 8; i++) G.box(0.04, 1.4, 0.06, '#8c9199', -8 + i * 2.28, 1.0, -9.38);
      for (let i = 0; i < 44; i++) poe('bebida', 0.2, 0.34, 0.2, pk(CORES.bebida), -7.6 + (i % 22) * 0.72, i < 22 ? 0.92 : 1.42, -9.6 + (i < 22 ? 0.2 : 0));
      placaSecao('BEBIDAS', '#3fb7b0', 0, 2.7, -9.85, 0, 2.2);
      // ilha de frutas (frente, oeste)
      G.box(2.4, 0.75, 3.4, '#8a5a2b', -9.5, 0, 4.0); G.box(2.5, 0.06, 3.5, '#a8763f', -9.5, 0.75, 4.0); bloq(-9.5, 4.0, 2.4, 3.4);
      for (let j = 0; j < 48; j++) poe('fruta', 0.2, 0.18, 0.2, pk(CORES.fruta), -10.45 + (j % 6) * 0.38, 0.81, 2.6 + Math.floor(j / 6) * 0.38);
      G.box(0.06, 1.6, 0.06, '#8c9199', -9.5, 0.8, 4.0); placaSecao('FRUTAS', '#6cae3e', -9.5, 2.6, 4.0, Math.PI / 2, 1.4);
      // o ESTOQUE (canto nordeste): pilhas de caixas de papelão com placa
      const EST = [['higiene', 'HIGIÊNICO', '#3a64b8', -7.6], ['comida', 'COMIDA', '#e8742a', -5.6], ['bebida', 'BEBIDA', '#3fb7b0', -3.6], ['fruta', 'FRUTA', '#6cae3e', -1.6]];
      G.box(0.08, 3.0, 8.2, '#d8cfb8', 12.9, 0, -4.6);                                                   // parede do estoque (um pouco mais escura)
      R.mercadoEstoque = [];
      for (const [sec, txt, cor, z] of EST) {
        for (let a = 0; a < 3; a++) G.box(0.9, 0.55, 1.2, a % 2 ? '#b88a5a' : '#c89a64', 12.0, a * 0.56, z, '#d8b080');
        G.box(0.92, 0.08, 1.22, cor, 12.0, 0.42, z); bloq(12.0, z, 1.0, 1.3);
        placaSecao(txt, cor, 12.85, 2.2, z, -Math.PI / 2, 1.5);
        R.mercadoEstoque.push({ sec, x: 10.9, z });
      }
      // o CAIXA ativo (esteira de norte para sul: o cliente põe os produtos no norte, o scanner fica no sul) e um 2º caixa fechado
      const caixaGeo = (cx, cz, ativo) => {
        G.box(0.9, 0.9, 3.0, '#3a3a3e', cx, 0, cz); G.box(0.7, 0.03, 2.2, '#1c1c1f', cx, 0.9, cz - 0.3);
        G.box(0.5, 0.05, 0.4, ativo ? '#c0392b' : '#555a60', cx, 0.92, cz + 0.55); G.box(0.42, 0.02, 0.32, '#4a9ac8', cx, 0.97, cz + 0.55);   // scanner (vidro)
        G.box(0.36, 0.3, 0.3, '#2b3a48', cx + 0.35, 0.9, cz + 1.1); G.box(0.04, 0.22, 0.26, '#8fe04a', cx + 0.17, 1.0, cz + 1.1);            // registradora (visor para o cliente)
        G.box(0.06, 1.4, 0.06, '#8c9199', cx + 0.4, 0.9, cz - 1.4); G.box(0.36, 0.3, 0.06, ativo ? '#8fe04a' : '#c0392b', cx + 0.4, 2.3, cz - 1.4);   // luz do caixa (verde = aberto)
        bloq(cx, cz, 0.95, 3.0);
      };
      caixaGeo(4.6, 5.2, true); caixaGeo(8.2, 5.2, false);
      R.mercado = {
        caixa: { x: 4.6, z: 5.2, jog: { x: 5.55, z: 5.7, yaw: Math.PI }, esteira: { x: 4.6, y: 0.93, z0: 3.9, z1: 5.2 }, saco: { x: 4.6, y: 0.93, z: 6.3 } },
        fila: [{ x: 3.6, z: 4.6 }, { x: 3.6, z: 3.5 }, { x: 3.6, z: 2.4 }, { x: 3.6, z: 1.3 }, { x: 3.6, z: 0.2 }],
        depois: { x: 3.6, z: 7.4 },
        secoes: {
          higiene: { x: -6.7, z: -3.0, compra: { x0: -6.7, x1: -6.7, z0: -6.5, z1: 0.5 } },
          comida: { x: -2.7, z: -3.0, compra: { x0: -2.7, x1: -0.3, z0: -6.5, z1: 0.5 } },
          bebida: { x: 0.0, z: -8.35, compra: { x0: -6.5, x1: 6.5, z0: -8.35, z1: -8.35 } },
          fruta: { x: -7.9, z: 4.0, compra: { x0: -7.9, x1: -7.9, z0: 2.8, z1: 5.2 } },
        },
        cadu: { x: 9.15, z: 5.7, yaw: Math.PI }, caixaNPC: { x: 5.55, z: 5.7, yaw: Math.PI },
      };
      R.estoque = {}; for (const sec of Object.keys(F)) R.estoque[sec] = F[sec].map((g) => { const m = g.malha(MAT); grupo.add(m); return m; });
      for (let i = 0; i < 6; i++) { const x = -9 + i * 0.75; G.box(0.6, 0.55, 0.9, '#8c9199', x, 0.3, 7.6); }   // carrinhos
      bloq(-7.1, 7.6, 4.6, 0.95);
      for (let i = 0; i < 4; i++) R.pessoas.push({ tipo: 'vaga', area: { x0: -7, x1: 9, z0: -7.5, z1: 1.5 }, fem: rnd() < 0.5 });
    } else if (nome === 'cafeteria') {
      // sala maior (20 x 14) para o expediente: 8 mesas de 2 com corredor no meio, o caixa da Lúcia no fundo e a
      // BANCADA DE PREPARO na parede oeste (máquina de espresso, moedor, jarras de leite, xaropes, xícaras, sacas de café e o quadro de giz).
      sala(20, 14, 3.6, '#f2e6c8', '#8a5a2b', '#7a4f26', 0.6);
      placa('CAFETERIA', '#5b3a22', '#f6e2b8', 5, 0.8, 0, 2.9, -6.96);
      balcao(0.4, -5.4, 9, 1.0, '#6a4428', '#e8d8b8');
      G.box(0.8, 0.6, 0.5, '#3a3a3e', -2.4, 1.06, -5.5); G.box(0.2, 0.3, 0.2, '#c9ced4', -2.4, 1.66, -5.4);              // máquina de café do caixa
      G.box(2.4, 0.5, 0.7, '#e8f4f8', 2.6, 1.06, -5.4); for (let i = 0; i < 6; i++) G.box(0.3, 0.18, 0.3, pk(['#7a4a2a', '#f4a6c0', '#f2e6c8', '#c8352b']), 1.8 + i * 0.32, 1.1, -5.4);   // vitrine de bolos
      G.box(0.36, 0.3, 0.3, '#2b3a48', 0.4, 1.06, -5.5); G.box(0.3, 0.04, 0.2, '#8fe04a', 0.4, 1.3, -5.38);                // caixa registradora
      R.pessoas.push({ tipo: 'parado', x: 0.4, z: -6.35, yaw: -Math.PI / 2, fem: true, marca: 'lucia' });    // moça do caixa = Lúcia Alves (ver falarComLucia em cidade.js)
      R.extras.push({ x: 0.4, z: -4.3, r: 1.6, txt: 'Falar com a Lúcia', acao: 'caixa' });
      // --- a bancada de preparo (oeste)
      { const bx = -9.35, bz = -1.2, L = 4.4;
        G.box(1.1, 0.95, L, '#5b3a22', bx, 0, bz); G.box(1.2, 0.07, L + 0.1, '#d8c9a8', bx, 0.95, bz); bloq(bx, bz, 1.1, L);
        for (let k = 0; k < 4; k++) G.box(0.02, 0.6, 0.9, '#4a2c14', bx + 0.56, 0.15, bz - 1.65 + k * 1.1);              // portinhas do armário
        // máquina de espresso (cromada, com dois grupos e os portafiltros)
        G.box(0.75, 0.62, 1.2, '#c9ced4', bx - 0.12, 1.02, bz - 1.2); G.box(0.7, 0.08, 1.16, '#8c9199', bx - 0.12, 1.64, bz - 1.2);
        G.box(0.04, 0.3, 0.9, '#2a2d33', bx + 0.27, 1.22, bz - 1.2);
        for (const dz of [-0.28, 0.28]) { G.box(0.14, 0.1, 0.14, '#3a3a3e', bx + 0.32, 1.22, bz - 1.2 + dz); G.box(0.26, 0.04, 0.05, '#1c1c1f', bx + 0.45, 1.2, bz - 1.2 + dz); G.box(0.1, 0.08, 0.1, '#f2f2ee', bx + 0.35, 1.02, bz - 1.2 + dz); }
        for (let k = 0; k < 5; k++) G.box(0.12, 0.08, 0.12, pk(['#f2f2ee', '#7cb8e8', '#d4583a', '#5cc7a0']), bx - 0.3 + (k % 2) * 0.16, 1.72 + Math.floor(k / 2) * 0.08, bz - 1.5 + k * 0.14);   // xícaras em cima da máquina
        // moedor (corpo preto e funil de vidro com grãos)
        G.box(0.3, 0.45, 0.3, '#1c1c1f', bx - 0.15, 1.02, bz - 0.15); G.box(0.24, 0.26, 0.24, '#6b4a2c', bx - 0.15, 1.47, bz - 0.15); G.box(0.28, 0.04, 0.28, '#1c1c1f', bx - 0.15, 1.73, bz - 0.15);
        // jarras de leite inox, xaropes coloridos e pilhas de xícaras
        for (const dz of [0.35, 0.55]) G.box(0.14, 0.2, 0.14, '#d8dde2', bx + 0.25, 1.02, bz + dz);
        for (let k = 0; k < 5; k++) { const c = ['#c8352b', '#f2c230', '#7a4a24', '#6cae3e', '#d95fa0'][k]; G.box(0.09, 0.32, 0.09, c, bx - 0.35, 1.02, bz + 0.4 + k * 0.14); G.box(0.05, 0.06, 0.05, '#1c1c1f', bx - 0.35, 1.34, bz + 0.4 + k * 0.14); }
        for (let k = 0; k < 3; k++) for (let a = 0; a < 3 + k % 2; a++) G.box(0.14, 0.07, 0.14, '#f2f2ee', bx + 0.1, 1.02 + a * 0.075, bz + 1.35 + k * 0.22);
        G.box(0.4, 0.03, 0.3, '#3a2a1a', bx + 0.2, 1.0, bz + 1.0);                                                       // tapetinho de borracha
        // prateleira com sacas de café na parede e o quadro de giz com o cardápio
        G.box(0.3, 0.05, 3.2, '#5b3a22', -9.84, 2.15, bz); for (let k = 0; k < 6; k++) G.box(0.22, 0.34, 0.3, pk(['#8a5a2a', '#c89a5a', '#6a4428', '#e8d8b8']), -9.82, 2.2, bz - 1.25 + k * 0.5);
        const giz = guardar(texCanvas(64, 40, (g, w, h) => {
          g.fillStyle = '#1f2a22'; g.fillRect(0, 0, w, h); g.fillStyle = '#6a4428'; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2); g.fillRect(0, 0, 2, h); g.fillRect(w - 2, 0, 2, h);
          g.fillStyle = '#f2efe6'; g.font = 'bold 7px monospace'; g.fillText('CAFES', 19, 10);
          g.font = '5px monospace'; ['cafezinho', 'c/ leite', 'cremoso', 'cappuccino'].forEach((t, i) => { g.fillText(t, 5, 18 + i * 6); g.fillRect(50, 15 + i * 6, 8, 1); });
          g.fillStyle = '#f2c230'; g.fillRect(52, 5, 6, 4); g.fillStyle = '#f2efe6'; g.fillRect(58, 6, 1, 2);
        }));
        const qd = new THREE.Mesh(guardar(new THREE.PlaneGeometry(1.7, 1.06)), guardar(new THREE.MeshLambertMaterial({ map: giz }))); qd.rotation.y = Math.PI / 2; qd.position.set(-9.97, 2.9, bz); grupo.add(qd);
        // luminária pendente em cima da bancada
        G.box(0.03, 0.7, 0.03, '#1c1c1f', -9.2, 2.9, bz); G.box(0.4, 0.18, 0.4, '#f0a020', -9.2, 2.72, bz);
        R.extras.push({ x: bx + 1.15, z: bz, r: 1.7, txt: 'Bancada de preparo', acao: 'bancada' });
      }
      const ms = [[-6, -1.5], [-2.6, -1.5], [2.6, -1.5], [6, -1.5], [-6, 2.6], [-2.6, 2.6], [2.6, 2.6], [6, 2.6]];
      const lugares = []; for (const [x, z] of ms) lugares.push(...mesa(x, z, '#8a5a2b', 2, '#e8d8b8'));
      for (const i of [0, 3, 6, 9]) R.pessoas.push({ tipo: 'senta', assento: lugares[i], fem: rnd() < 0.5 });
      for (const [x, z] of [[-9.2, -6.2], [9.2, -6.2], [9.2, 6.2], [-9.2, 6.2]]) { G.box(0.5, 0.5, 0.5, '#9a6a44', x, 0, z); G.box(0.7, 0.8, 0.7, '#3f8a3a', x, 0.5, z); bloq(x, z, 0.6, 0.6); }
    } else if (nome === 'pizzaria') {
      // (6.1.0) PIZZARIA FORNO A LENHA, montada para o trabalho (pizzaria.js): piso xadrez, meia-parede de azulejo, o FORNO A LENHA no canto
      //   noroeste (boca acesa: R.pizzaria.fogo pisca), a BANCADA da Carla do lado, o BALCÃO com o caixa do Mário no nordeste e, na ponta dele,
      //   a RETIRADA das entregas (pilha de caixas e a placa da bicicleta). 8 mesas de 2 com toalha xadrez, luminárias, bandeirinhas da Itália,
      //   quadros, plantas, prateleira de vinhos e azeites e sacos de farinha. O quadro do cardápio (com a pixel art dos 8 sabores) e as pizzas
      //   nas mesas são do pizzaria.js. Sem o pizzaria.js, a sala continua com o povo de enfeite (pessoas abaixo).
      sala(20, 14, 3.8, '#f2dcb8', '#f2efe6', '#2a2a2e', 0.6);
      R.cam = { dist: 9.5, pitch: 0.85 };
      const W2 = 10, D2 = 7, TIJ = ['#b8552e', '#a8442a', '#c8653a'];
      // meia-parede de azulejo verde e a faixa vermelha (norte, leste e oeste)
      G.box(2 * W2 - 0.1, 1.1, 0.04, '#2f7a4f', 0, 0, -D2 + 0.06); G.box(2 * W2 - 0.1, 0.08, 0.06, '#c8352b', 0, 1.1, -D2 + 0.07);
      for (const sx of [-1, 1]) { G.box(0.04, 1.1, 2 * D2 - 0.1, '#2f7a4f', sx * (W2 - 0.06), 0, 0); G.box(0.06, 0.08, 2 * D2 - 0.1, '#c8352b', sx * (W2 - 0.07), 1.1, 0); }
      for (let i = 0; i < 33; i++) G.box(0.02, 1.1, 0.05, '#256a42', -W2 + 0.3 + i * 0.6, 0, -D2 + 0.07);   // rejunte
      placa('PIZZARIA FORNO A LENHA', '#c8352b', '#fff6e0', 7.4, 0.75, 3.0, 3.2, -D2 + 0.04);
      // --- o FORNO A LENHA (domo de tijolinho em degraus, boca virada para o salão) com a chaminé e a lenha
      const fx = -6.6, fz = -5.4;
      G.box(3.0, 1.0, 2.4, '#8a6a4a', fx, 0, fz, '#a8886a');
      for (let i = 0; i < 6; i++) G.box(2.9 - i * 0.42, 0.3, 2.3 - i * 0.34, TIJ[i % 3], fx, 1.0 + i * 0.3, fz);
      G.box(0.5, 1.2, 0.5, '#8c8c90', fx, 2.8, fz - 0.4); G.box(0.6, 0.08, 0.6, '#5a5a5e', fx, 2.75, fz - 0.4);
      G.box(1.25, 0.85, 0.1, '#5a2a14', fx, 1.0, fz + 1.17);                                    // arco da boca
      G.box(0.95, 0.62, 0.04, '#1c0c06', fx, 1.08, fz + 1.2);
      { const fogo = new THREE.Mesh(guardar(new THREE.PlaneGeometry(0.82, 0.42)), guardar(new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.9 })));
        fogo.position.set(fx, 1.25, fz + 1.23); grupo.add(fogo);
        const brilho = new THREE.Mesh(guardar(new THREE.PlaneGeometry(1.6, 1.0)), guardar(new THREE.MeshBasicMaterial({ color: 0xffb050, transparent: true, opacity: 0.18, depthWrite: false })));
        brilho.rotation.x = -Math.PI / 2; brilho.position.set(fx, 0.02, fz + 1.75); grupo.add(brilho);
        R.pizzaria = { fogo, brilho }; }
      for (let i = 0; i < 4; i++) for (let k = 0; k < 3 - (i % 2); k++) G.box(0.62, 0.14, 0.14, i % 2 ? '#7a4a24' : '#8a5a2a', -9.1, i * 0.15, -3.6 + k * 0.17);   // lenha empilhada
      bloq(fx, fz, 3.0, 2.4); bloq(-9.1, -3.45, 0.7, 0.6);
      // pá de pizza encostada e sacos de farinha
      G.box(0.05, 1.7, 0.05, '#8a5a2a', -8.6, 0, -6.6); G.box(0.36, 0.03, 0.42, '#c8a070', -8.6, 1.66, -6.6);
      for (const [x, z] of [[-4.6, -6.55], [-4.1, -6.55]]) { G.box(0.42, 0.55, 0.32, '#efe8d8', x, 0, z); G.box(0.3, 0.12, 0.02, '#c8352b', x, 0.3, z + 0.17); }
      // --- a BANCADA da Carla (tampo de mármore): bolinhas de massa, molho, queijo, tábua e o cortador
      const bx = -2.7, bz = -6.05;
      G.box(2.8, 0.92, 0.9, '#6a4428', bx, 0, bz); G.box(2.9, 0.06, 1.0, '#e8e4dc', bx, 0.92, bz); bloq(bx, bz, 2.8, 0.9);
      for (let k = 0; k < 5; k++) G.box(0.16, 0.1, 0.16, '#f2e6c8', bx - 1.15 + k * 0.2, 0.98, bz - 0.25);
      G.box(0.32, 0.12, 0.32, '#c8352b', bx - 0.3, 0.98, bz + 0.05); G.box(0.26, 0.02, 0.26, '#a8201a', bx - 0.3, 1.1, bz + 0.05);   // molho
      G.box(0.3, 0.1, 0.3, '#f2d26a', bx + 0.15, 0.98, bz + 0.05);                                                                  // queijo ralado
      G.box(0.62, 0.03, 0.62, '#c8a070', bx + 0.85, 0.98, bz + 0.05); G.box(0.5, 0.012, 0.5, '#f2e6c8', bx + 0.85, 1.01, bz + 0.05);   // massa aberta na tábua
      G.box(0.04, 0.6, 1.6, '#4a2c14', bx, 1.5, -D2 + 0.1);                                        // prateleira de temperos
      for (let k = 0; k < 6; k++) G.box(0.12, 0.2, 0.12, ['#6cae3e', '#c8352b', '#f2c230', '#8a5a2a', '#f2f2ee', '#3a6a2a'][k], bx - 0.6 + k * 0.24, 1.82, -D2 + 0.2);
      G.box(1.6, 0.04, 0.24, '#4a2c14', bx, 1.8, -D2 + 0.18);
      // --- o BALCÃO: caixa do Mário (registradora) e, na ponta oeste, a RETIRADA das entregas
      const cx = 4.4, cz = -4.9;
      G.box(5.6, 1.0, 1.0, '#1f7a4d', cx, 0, cz, '#f4f4ec'); G.box(5.7, 0.06, 1.1, '#e8e2d2', cx, 1.0, cz); bloq(cx, cz, 5.6, 1.0);
      for (let i = 0; i < 7; i++) G.box(0.8, 0.6, 0.02, i % 2 ? '#f4f4ec' : '#c8352b', cx - 2.4 + i * 0.8, 0.2, cz + 0.51);   // frente listrada
      G.box(0.42, 0.32, 0.34, '#2b3a48', 6.2, 1.06, cz - 0.05); G.box(0.32, 0.05, 0.22, '#8fe04a', 6.2, 1.38, cz + 0.08); G.box(0.3, 0.06, 0.24, '#c9ced4', 6.2, 1.06, cz + 0.3);   // registradora
      G.box(0.24, 0.3, 0.24, '#e8e2d2', 5.3, 1.06, cz - 0.1); G.box(0.2, 0.06, 0.2, '#c8352b', 5.3, 1.36, cz - 0.1);   // pote de balinhas
      // retirada: placa "ENTREGAS" com a bicicleta desenhada e a pilha de caixas vazias no chão
      { const tex = guardar(texCanvas(48, 24, (g) => {
          g.fillStyle = '#f2c230'; g.fillRect(0, 0, 48, 24); g.fillStyle = '#2a1206'; g.fillRect(0, 0, 48, 1); g.fillRect(0, 23, 48, 1); g.fillRect(0, 0, 1, 24); g.fillRect(47, 0, 1, 24);
          g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillText('ENTREGAS', 24, 8);
          g.fillStyle = '#c8352b'; for (const x0 of [13, 31]) { g.fillRect(x0 - 3, 14, 7, 1); g.fillRect(x0 - 3, 20, 7, 1); g.fillRect(x0 - 4, 15, 1, 5); g.fillRect(x0 + 4, 15, 1, 5); }
          g.fillRect(14, 14, 18, 1); g.fillRect(22, 11, 1, 4); g.fillRect(28, 11, 4, 1); g.fillRect(16, 12, 5, 1);
        }, true));
        const pl = new THREE.Mesh(guardar(new THREE.PlaneGeometry(1.4, 0.7)), guardar(new THREE.MeshLambertMaterial({ map: tex }))); pl.position.set(1.0, 2.2, -D2 + 0.05); grupo.add(pl); }
      for (let i = 0; i < 6; i++) G.box(0.5, 0.07, 0.5, i % 2 ? '#e8e2d2' : '#c8352b', 0.9, i * 0.075, -6.4);   // caixas de pizza dobradas
      R.pizzaria.carla = { x: bx, z: bz + 0.95, yaw: Math.PI / 2 };                  // de frente para a bancada
      R.pizzaria.forno = { x: fx + 0.2, z: fz + 1.95, yaw: Math.PI / 2 };            // de frente para a boca do forno
      R.pizzaria.mario = { x: 5.5, z: cz - 0.85, yaw: -Math.PI / 2 };               // atrás do caixa, olhando o salão
      R.pizzaria.pagar = { x: 5.6, z: cz + 1.0, yaw: Math.PI / 2 };                 // o cliente paga aqui (olhando o Mário)
      R.pizzaria.retirada = { x: 2.3, z: cz + 1.05 };                               // o jogador pega o pedido da entrega aqui
      R.pizzaria.balcaoEntrega = { x: 2.3, y: 1.04, z: cz };                         // onde aparece a caixa pronta (pizzaria.js)
      R.pizzaria.cardapio = { x: -3.3, y: 2.78, z: -D2 + 0.05 };                      // quadro do cardápio (pizzaria.js desenha)
      R.pizzaria.corredor = -2.6;                                                    // corredor entre o balcão e as mesas
      // --- as MESAS (2 lugares) com toalha xadrez vermelha e branca e luminária em cima
      const toalha = (x, z) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) G.box(0.235, 0.01, 0.235, (i + j) % 2 ? '#f4f4ec' : '#c8352b', x - 0.3525 + i * 0.235, 0.79, z - 0.3525 + j * 0.235); G.box(0.98, 0.18, 0.02, '#c8352b', x, 0.62, z + 0.48); G.box(0.98, 0.18, 0.02, '#c8352b', x, 0.62, z - 0.48); };
      R.pizzaria.mesas = [];
      // (6.6.5) as mesas foram para os lados: um CORREDOR largo (4 m) no meio, da porta até o balcão (antes era um vão de 1 m entre duas cadeiras)
      for (const [x, z] of [[-7.0, -0.6], [-3.4, -0.6], [3.4, -0.6], [7.0, -0.6], [-7.0, 3.4], [-3.4, 3.4], [3.4, 3.4], [7.0, 3.4]]) {
        const sl = mesa(x, z, '#7a4a2a', 2, '#f4f4ec'); toalha(x, z);
        G.box(0.02, 0.85, 0.02, '#1c1c1f', x, 2.95, z); G.box(0.34, 0.16, 0.34, '#c8352b', x, 2.8, z); G.box(0.24, 0.03, 0.24, '#fff2b0', x, 2.78, z);   // luminária (alta, para não tapar a câmera)
        G.box(0.06, 0.16, 0.06, '#f2f2ee', x + 0.3, 0.8, z - 0.32); G.box(0.06, 0.16, 0.06, '#8a5a2a', x + 0.38, 0.8, z - 0.32);   // sal e orégano
        R.pizzaria.mesas.push({ x, z, assentos: sl });
      }
      // --- bandeirinhas da Itália nas paredes leste e oeste e no fundo
      const band = (x0, z0, x1, z1, n) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, c = ['#1f8a4a', '#f4f4ec', '#c8352b'][i % 3];
        const dx = (x1 - x0) / n * 0.42, dz = (z1 - z0) / n * 0.42, y = 3.2 - Math.sin(t * Math.PI) * 0.25; G.tri([x - dx, y, z - dz], [x + dx, y, z + dz], [x, y - 0.32, z], c); } };
      band(-9.9, -6.5, -9.9, 6.0, 16); band(9.9, -6.5, 9.9, 6.0, 16); band(-9.5, -6.9, -4.6, -6.9, 7);
      // quadros (Itália, uma pizza, uma bicicleta) e plantas nos cantos
      for (const [z, c1, c2] of [[-3.0, '#1f8a4a', '#c8352b'], [1.4, '#f2c230', '#c8352b'], [4.8, '#3a64b8', '#f4f4ec']]) { G.box(0.05, 0.8, 1.0, '#5b3a22', 9.95, 1.7, z); G.box(0.05, 0.62, 0.82, c1, 9.92, 1.79, z); G.box(0.05, 0.3, 0.4, c2, 9.9, 1.95, z + 0.1); }
      for (const [x, z] of [[-9.3, 6.3], [9.3, 6.3], [9.3, -6.3]]) { G.box(0.5, 0.5, 0.5, '#9a6a44', x, 0, z); G.box(0.7, 0.9, 0.7, '#3f8a3a', x, 0.5, z); G.box(0.4, 0.4, 0.4, '#4fa04a', x, 1.4, z); bloq(x, z, 0.6, 0.6); }
      // prateleira de vinhos e azeites (parede leste)
      G.box(0.3, 0.05, 2.6, '#5b3a22', 9.82, 2.2, -0.2); G.box(0.3, 0.05, 2.6, '#5b3a22', 9.82, 1.7, -0.2);
      for (let k = 0; k < 9; k++) { const z = -1.3 + k * 0.28; G.box(0.1, 0.34, 0.1, k % 3 === 2 ? '#c8a020' : '#3a1a2a', 9.82, 2.25, z); G.box(0.04, 0.08, 0.04, '#1c1c1f', 9.82, 2.59, z); G.box(0.1, 0.3, 0.1, k % 2 ? '#2f6a2a' : '#6a1a1a', 9.82, 1.75, z + 0.1); }
      // pessoas de ENFEITE (só sem o pizzaria.js: com ele, quem cuida da pizzaria é ele)
      R.pessoas.push({ tipo: 'parado', x: fx + 0.2, z: fz + 1.95, yaw: Math.PI / 2, fem: true });                     // pizzaiola
      R.pessoas.push({ tipo: 'parado', x: 5.5, z: cz - 0.85, yaw: -Math.PI / 2, fem: false });
      const lugares = []; for (const M of R.pizzaria.mesas) lugares.push(...M.assentos);
      for (const i of [0, 1, 6, 11]) R.pessoas.push({ tipo: 'senta', assento: lugares[i], fem: rnd() < 0.5 });
    } else if (nome === 'restaurante') {
      // (7.1.3) RESTAURANTE SELF-SERVICE (ver restaurante.js). Sala 20 x 16:
      //   NORTE: a área da cozinha (só a equipe: meia-parede dos dois lados, x ±5,15) com a PORTA DA COZINHA (folha que abre para o salão,
      //   R.restaurante.folha) e o quadro do cardápio. Na frente dela, o BUFÊ (balcão de 10,3 m com 2 fileiras de 10 cubas, a coifa de
      //   vidro e as luzes). Do lado oeste do bufê, o carrinho com a pilha de PRATOS (onde começa o self-service).
      //   CANTOS NORTE: a VITRINE DE SOBREMESAS (noroeste) e o balcão da SOPA E DOS SUCOS (nordeste).
      //   MEIO: 8 mesas de 4 (as mesmas posições de antes: a do encontro com a Lúcia é a de x 5,5 · z 2,5) com as luminárias.
      //   SUDESTE: o CAIXA (o balcão ao longo de z; o caixa fica a leste, quem paga fica a oeste).
      sala(20, 16, 3.8, '#eef3e2', '#e2ddd2', '#d2cdc2', 0.8);
      R.cam = { dist: 9.5, pitch: 0.85 }; R.fundo = 0x16120d;
      const RS = R.restaurante = { cubas: [], vitrine: [], mesas: [] };
      const vidro = (w, h, x, y, z, rx, ry) => { const m = new THREE.Mesh(guardar(new THREE.PlaneGeometry(w, h)), guardar(new THREE.MeshLambertMaterial({ color: 0xcfeefa, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide }))); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0, 'YXZ'); grupo.add(m); return m; };
      const quadro = (tex, w, h, x, y, z, ry) => { const m = new THREE.Mesh(guardar(new THREE.PlaneGeometry(w, h)), guardar(new THREE.MeshLambertMaterial({ map: tex }))); m.position.set(x, y, z); m.rotation.y = ry || 0; grupo.add(m); return m; };
      // meia-parede de azulejo verde-claro com a faixa de madeira (norte, leste e oeste)
      //   na parede norte o azulejo para nos dois lados do batente da porta da cozinha (x 1,93 a 3,27), sem cobrir o vão
      for (const [a, b] of [[-9.95, 1.93], [3.27, 9.95]]) { G.box(b - a, 1.05, 0.04, '#a8cf96', (a + b) / 2, 0, -7.94); G.box(b - a, 0.08, 0.06, '#7a5232', (a + b) / 2, 1.05, -7.93); }
      for (const sx of [-1, 1]) { G.box(0.04, 1.05, 15.9, '#a8cf96', sx * 9.94, 0, 0); G.box(0.06, 0.08, 15.9, '#7a5232', sx * 9.93, 1.05, 0); }
      for (let i = 0; i < 40; i++) { const x = -9.75 + i * 0.5; if (x > 1.9 && x < 3.3) continue; G.box(0.02, 1.05, 0.05, '#93bd80', x, 0, -7.92); }   // rejunte
      placa('RESTAURANTE SELF-SERVICE', '#1f7a4d', '#f4f4ec', 7.2, 0.7, -1.2, 3.42, -7.96);
      // ---- a ÁREA DA COZINHA: meia-parede (com vidro em cima) dos dois lados, do bufê até a parede norte
      for (const sx of [-1, 1]) {
        G.box(0.16, 1.05, 2.6, '#7a5232', sx * 5.15, 0, -6.7, '#9a7048'); bloq(sx * 5.15, -6.7, 0.24, 2.6);
        vidro(2.6, 0.6, sx * 5.15, 1.38, -6.7, 0, Math.PI / 2); G.box(0.06, 0.05, 2.6, '#c9ced4', sx * 5.15, 1.68, -6.7);
      }
      G.box(10.1, 0.01, 2.6, '#c8c4bc', 0, 0.003, -6.7);                                                   // o piso da área da equipe (mais claro)
      // a PORTA DA COZINHA (vai e vem): o vão pintado (a cozinha lá dentro, em pixel art) e a folha que gira no batente oeste
      { const px = 2.6, w = 1.1, h = 2.2;
        const fundo = guardar(texCanvas(44, 88, (g, W, H) => {
          g.fillStyle = '#0a0806'; g.fillRect(0, 0, W, H);                // (7.1.6) o VÃO ESCURO (como as outras portas): a Dona Cida entra e some no escuro, sem "atravessar a parede"
          g.fillStyle = '#16110c'; g.fillRect(0, H - 10, W, 10); g.fillStyle = '#1e1810'; g.fillRect(0, H - 4, W, 4);   // um resto de luz no chão
        }));
        quadro(fundo, w, h, px, h / 2, -7.94);                             // na frente do rodapé (o vão escuro inteiro, do chão ao batente)
        G.box(w + 0.24, 0.12, 0.08, '#7a5232', px, h, -7.95); for (const s of [-1, 1]) G.box(0.12, h, 0.08, '#7a5232', px + s * (w / 2 + 0.06), 0, -7.95);
        const folha = new THREE.Group(), F = new Geo();
        F.box(w, h - 0.04, 0.06, '#d8d2c2', w / 2, 0.02, 0); F.box(w - 0.12, 0.12, 0.07, '#c9ced4', w / 2, 0.95, 0);   // a folha e a placa de empurrar
        F.box(0.38, 0.38, 0.07, '#9ec7dd', w / 2, 1.42, 0); F.box(0.44, 0.04, 0.075, '#8c9199', w / 2, 1.61, 0); F.box(0.44, 0.04, 0.075, '#8c9199', w / 2, 1.21, 0);   // a janelinha
        folha.add(F.malha(MAT)); folha.position.set(px - w / 2, 0, -7.92); grupo.add(folha);
        RS.porta = { x: px, z: -7.55 }; RS.folha = folha; }
      // o quadro do cardápio (o restaurante.js pinta os 20 pratos com os preços por cima; aqui fica a moldura)
      G.box(5.0, 1.42, 0.06, '#5a3a22', -2.2, 1.66, -7.95); RS.cardapio = { x: -2.2, y: 2.37, z: -7.91, w: 4.8, h: 1.3 };
      // ---- O BUFÊ: o balcão, as 2 fileiras de cubas (o restaurante.js põe a comida), a coifa de vidro e as luzes
      const BZ = -4.8, BX = 10.3;
      G.box(BX, 0.95, 1.2, '#4f7a3e', 0, 0, BZ); G.box(BX + 0.1, 0.08, 1.3, '#e8e4dc', 0, 0.95, BZ); bloq(0, BZ, BX, 1.2);
      G.box(BX, 0.08, 0.04, '#2f5a2a', 0, 0.12, BZ + 0.62); for (let x = -5; x <= 5; x += 1.03) G.box(0.03, 0.8, 0.02, '#3f6a32', x, 0.12, BZ + 0.61);   // o painel da frente
      G.box(BX, 0.05, 0.28, '#c9ced4', 0, 0.85, BZ + 0.75);                                                 // a barra para apoiar a bandeja
      for (let f = 0; f < 2; f++) for (let i = 0; i < 10; i++) {
        const x = -4.275 + i * 0.95, z = BZ + (f ? -0.3 : 0.3);
        G.box(0.88, 0.04, 0.54, '#8c9199', x, 1.01, z);                                                    // a borda de inox de cada cuba
        RS.cubas.push({ x, z, y: 1.058, fila: f, i });
      }
      for (let i = 0; i <= 5; i++) { const x = -5.1 + i * 2.04; G.box(0.05, 0.62, 0.05, '#c9ced4', x, 1.03, BZ + 0.58); G.box(0.05, 0.62, 0.05, '#c9ced4', x, 1.03, BZ - 0.58); }   // as colunas da coifa
      vidro(BX, 1.25, 0, 1.66, BZ, -Math.PI / 2);                                                          // o tampo de vidro
      vidro(BX, 0.42, 0, 1.43, BZ + 0.68, -0.42);                                                          // o vidro da frente (inclinado)
      G.box(BX, 0.04, 0.06, '#c9ced4', 0, 1.64, BZ + 0.6); G.box(BX, 0.04, 0.06, '#c9ced4', 0, 1.64, BZ - 0.6);
      for (let i = 0; i < 5; i++) G.box(1.6, 0.03, 0.1, '#ffe8b0', -4.1 + i * 2.05, 1.6, BZ);             // as luzes quentes da coifa
      RS.atras = BZ - 1.05; RS.linha = BZ + 1.15;                                                           // z da equipe (atrás) e da fila (na frente)
      // o carrinho dos PRATOS (oeste do bufê): a pilha de pratos, os talheres e os guardanapos
      G.box(0.8, 0.9, 0.6, '#7a5232', -5.75, 0, -4.35, '#9a7048'); bloq(-5.75, -4.35, 0.8, 0.6);
      for (let k = 0; k < 9; k++) G.box(0.34, 0.025, 0.34, k % 2 ? '#e8e8e2' : '#f6f6f2', -5.85, 0.9 + k * 0.026, -4.35);   // a pilha de pratos
      G.box(0.14, 0.18, 0.14, '#c9ced4', -5.5, 0.9, -4.5); for (const dx of [-0.03, 0, 0.03]) G.box(0.015, 0.12, 0.015, '#e8eaee', -5.5 + dx, 1.08, -4.5);   // os talheres no copo
      G.box(0.16, 0.06, 0.16, '#f4f4ec', -5.5, 0.9, -4.2);
      RS.pratos = { x: -5.75, z: -3.55 };
      // ---- a VITRINE DE SOBREMESAS (noroeste): o balcão refrigerado com vidro; o restaurante.js põe os doces nos lugares
      G.box(3.2, 0.95, 0.95, '#d8d2c2', -8.0, 0, -7.1, '#efeae0'); bloq(-8.0, -7.1, 3.2, 0.95);
      G.box(3.2, 0.06, 0.95, '#9ec7dd', -8.0, 0.95, -7.1);
      for (const s of [-1, 1]) G.box(0.05, 0.5, 0.95, '#c9ced4', -8.0 + s * 1.58, 0.98, -7.1);
      vidro(3.15, 0.95, -8.0, 1.49, -7.1, -Math.PI / 2); vidro(3.15, 0.52, -8.0, 1.22, -6.62, -0.25);
      G.box(3.2, 0.12, 0.25, '#c8708e', -8.0, 1.5, -7.45);
      for (let i = 0; i < 5; i++) RS.vitrine.push({ x: -9.2 + i * 0.6, y: 1.012, z: -7.05 });
      RS.doces = { x: -8.0, z: -6.0 };
      { const t = guardar(texLetreiro('SOBREMESAS', '#c8708e', '#fff6f0', 2.4, 0.4)); quadro(t, 2.4, 0.4, -8.0, 2.35, -7.96); }
      // ---- a SOPA E OS SUCOS (nordeste): o caldeirão com a concha, as tigelas e as duas jarras de suco
      G.box(3.2, 0.95, 0.95, '#7a5232', 8.0, 0, -7.1, '#e8e4dc'); bloq(8.0, -7.1, 3.2, 0.95);
      G.box(0.62, 0.5, 0.62, '#9aa1ab', 7.3, 1.0, -7.1, '#3a3f46'); G.box(0.66, 0.06, 0.66, '#c9ced4', 7.3, 1.48, -7.1); G.box(0.5, 0.02, 0.5, '#e89a3a', 7.3, 1.49, -7.1);   // o caldeirão (com a sopa por cima)
      G.box(0.04, 0.5, 0.04, '#c9ced4', 7.45, 1.45, -7.0); G.box(0.12, 0.04, 0.12, '#c9ced4', 7.45, 1.47, -7.0);   // a concha
      for (let k = 0; k < 4; k++) G.box(0.26, 0.07, 0.26, '#f4f4ec', 8.05, 1.0 + k * 0.075, -6.85);          // as tigelas
      for (const [x, c] of [[8.7, '#f2a83a'], [9.25, '#7ab84a']]) { G.box(0.34, 0.6, 0.34, '#e8f2f6', x, 1.0, -7.15); G.box(0.3, 0.42, 0.3, c, x, 1.04, -7.15); G.box(0.36, 0.08, 0.36, '#3a3f46', x, 1.6, -7.15); G.box(0.06, 0.06, 0.1, '#3a3f46', x, 1.1, -6.95); }
      RS.sopa = { x: 7.6, z: -6.0 };
      { const t = guardar(texLetreiro('SOPA E SUCOS', '#e8742a', '#fff6e0', 2.4, 0.4)); quadro(t, 2.4, 0.4, 8.0, 2.35, -7.96); }
      // ---- O CAIXA (sudeste): balcão ao longo de z, a registradora, a maquininha, as balas e a plaquinha
      G.box(0.9, 1.05, 2.6, '#7a5232', 7.7, 0, 5.1, '#e8e4dc'); bloq(7.7, 5.1, 0.95, 2.6);
      G.box(0.4, 0.22, 0.45, '#3a3f46', 7.75, 1.05, 4.7); G.box(0.05, 0.22, 0.34, '#3fb7b0', 7.55, 1.2, 4.7);   // a registradora (a telinha olha para o cliente)
      G.box(0.16, 0.05, 0.24, '#2a2a2e', 7.5, 1.05, 5.3);                                                  // a maquininha do cartão
      G.box(0.3, 0.22, 0.3, '#e8f2f6', 7.7, 1.05, 6.0); for (const [dx, dz, c] of [[-0.07, -0.07, '#c8352b'], [0.07, -0.05, '#f2c230'], [-0.04, 0.07, '#6cae3e'], [0.06, 0.07, '#d95fa0']]) G.box(0.07, 0.07, 0.07, c, 7.7 + dx, 1.08, 6.0 + dz);   // o pote de balas
      G.box(0.04, 0.95, 0.04, '#5a3a22', 8.6, 1.9, 5.1);
      { const t = guardar(texLetreiro('CAIXA', '#1f7a4d', '#f4f4ec', 1.0, 0.36)); const m = quadro(t, 1.0, 0.36, 7.7, 2.55, 5.1, -Math.PI / 2); m.material.side = THREE.DoubleSide; G.box(0.02, 0.6, 0.02, '#3a3a3e', 7.7, 2.73, 4.7); G.box(0.02, 0.6, 0.02, '#3a3a3e', 7.7, 2.73, 5.5); }
      G.box(0.6, 0.02, 0.9, '#7a2a2a', 6.75, 0.005, 5.1);                                                 // o tapetinho de quem paga
      RS.caixa = { x: 8.55, z: 5.1, yaw: Math.PI }; RS.pagar = { x: 6.8, z: 5.1 };
      // ---- as MESAS (as mesmas 8 posições: a do encontro com a Lúcia é a de x 5,5 · z 2,5) com as luminárias pendentes
      const lugares = [];
      for (const [x, z] of [[-6.5, -1.5], [-2.5, -1.5], [1.5, -1.5], [5.5, -1.5], [-6.5, 2.5], [-2.5, 2.5], [1.5, 2.5], [5.5, 2.5]]) {
        const a = mesa(x, z, '#8a5a2b', 4, '#c9a273'); lugares.push(...a);   // tampo de madeira clara: o prato branco aparece
        RS.mesas.push({ x, z, assentos: a });                              // (7.1.6) esta linha tinha ido parar dentro do comentário: o restaurante.js ficava sem mesa nenhuma
        G.box(0.02, 0.86, 0.02, '#2a2a2e', x, 2.94, z); G.box(0.34, 0.12, 0.34, '#2f6a4a', x, 2.82, z); G.box(0.22, 0.02, 0.22, '#ffe8b0', x, 2.81, z);
      }
      // os quadros de legumes (pixel art) nas paredes leste e oeste e as plantas nos cantos do sul
      const legume = (desenho) => guardar(texCanvas(24, 24, (g, w, h) => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, w, h); desenho(g); g.fillStyle = '#7a5232'; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2); g.fillRect(0, 0, 2, h); g.fillRect(w - 2, 0, 2, h); }));
      const QUADROS = [
        (g) => { g.fillStyle = '#c8352b'; g.fillRect(6, 8, 12, 11); g.fillRect(7, 7, 10, 13); g.fillStyle = '#e8574a'; g.fillRect(8, 9, 4, 3); g.fillStyle = '#3f8a3a'; g.fillRect(10, 5, 4, 3); g.fillRect(9, 4, 1, 2); g.fillRect(14, 4, 1, 2); },   // tomate
        (g) => { g.fillStyle = '#e8742a'; for (let i = 0; i < 12; i++) g.fillRect(9 + Math.floor(i / 4), 8 + i, 6 - Math.floor(i / 3), 1); g.fillStyle = '#c85a1a'; g.fillRect(10, 12, 3, 1); g.fillRect(11, 16, 2, 1); g.fillStyle = '#3f8a3a'; g.fillRect(10, 4, 1, 4); g.fillRect(12, 3, 1, 5); g.fillRect(14, 4, 1, 4); },   // cenoura
        (g) => { g.fillStyle = '#2f6a2a'; for (const [x, y] of [[7, 6], [11, 5], [15, 7], [9, 9], [13, 9]]) g.fillRect(x, y, 4, 4); g.fillStyle = '#4a8a3a'; for (const [x, y] of [[8, 6], [12, 5], [16, 7]]) g.fillRect(x, y, 2, 2); g.fillStyle = '#a8c878'; g.fillRect(11, 13, 3, 7); },   // brócolis
        (g) => { g.fillStyle = '#7a3a8a'; g.fillRect(8, 8, 8, 12); g.fillRect(9, 7, 6, 14); g.fillStyle = '#9a5aaa'; g.fillRect(10, 9, 2, 4); g.fillStyle = '#3f8a3a'; g.fillRect(9, 4, 6, 3); },   // berinjela
      ];
      QUADROS.forEach((d, i) => { const sx = i < 2 ? -1 : 1, z = i % 2 ? 1.6 : -2.2; G.box(0.04, 1.0, 1.0, '#7a5232', sx * 9.95, 1.5, z); quadro(legume(d), 0.9, 0.9, sx * 9.92, 2.0, z, sx < 0 ? Math.PI / 2 : -Math.PI / 2); });
      for (const [x, z] of [[-9.2, 7.2], [9.2, 7.2], [-9.2, 4.6]]) { G.box(0.6, 0.6, 0.6, '#9a6a44', x, 0, z); G.box(0.8, 1.0, 0.8, '#3f8a3a', x, 0.6, z); G.box(0.5, 0.5, 0.5, '#4a9a42', x, 1.55, z); bloq(x, z, 0.7, 0.7); }
      // pessoas de ENFEITE (só sem o restaurante.js: com ele, quem cuida do restaurante é ele)
      R.pessoas.push({ tipo: 'parado', x: RS.caixa.x, z: RS.caixa.z, yaw: Math.PI, fem: false });
      for (const i of [0, 5, 10, 17, 22]) R.pessoas.push({ tipo: 'senta', assento: lugares[i], fem: rnd() < 0.5 });
    } else if (nome === 'academia') {
      // (6.2.0) ACADEMIA, refeita para os treinos (ver academia.js). Sala 22 x 16:
      //   SUL (z > 3,4): a RECEPÇÃO, com piso de madeira, o balcão do Diego (oeste), banco, bebedouro e o cartaz do plano.
      //   z = 3,4: a linha de CATRACAS (grade baixa de parede a parede). Duas passagens: ENTRADA (x = −1,55, só de fora para dentro
      //     e só com o plano pago) e SAÍDA (x = +1,55, só de dentro para fora). O academia.js liga/desliga as "portas" (R.academia.catracas[].col).
      //   NORTE: espelho, 3 ESTEIRAS (oeste), 2 SUPINOS (meio), COLCHONETES para o abdominal (sudoeste), halteres (leste) e a Fernanda no meio.
      //   O aparelho do jogador é sempre o mesmo de cada tipo (jog: true): a esteira de x = −5,6, o supino de x = 2,6 e o colchonete de x = −5,1.
      sala(22, 16, 4.0, '#5f6b7a', '#2e3238', '#383c42', 0.5);
      R.cam = { dist: 8, pitch: 0.86 }; R.fundo = 0x12161c;
      const ZC = 3.4, A = R.academia = { ZC, catracas: [], esteiras: [], supinos: [], colchonetes: [] };
      const novaMalha = (geo) => geo.malha(MAT);
      const plano = (tex, w, h, x, y, z, rx, ry) => { const m = new THREE.Mesh(guardar(new THREE.PlaneGeometry(w, h)), guardar(new THREE.MeshLambertMaterial({ map: tex }))); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0, 'YXZ'); grupo.add(m); return m; };
      // piso de madeira da recepção (por cima do piso de borracha)
      { const tex = guardar(texCanvas(64, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#8a5a32', '#7e5230', '#946238', '#82562f'][i % 4]; g.fillRect(0, i * 4, w, 4); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, i * 4 + 3, w, 1); g.fillRect(((i * 23) % 48) + 8, i * 4, 1, 4); } granular(g, w, h, 0.08, rnd); }, false));
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(6, 2.4); plano(tex, 22, 8 - ZC, 0, 0.006, (ZC + 8) / 2, -Math.PI / 2); }
      placa('ACADEMIA', '#1c1c1f', '#f2c230', 6, 0.9, 0, 3.1, -7.96);
      G.box(13, 2.2, 0.05, '#9ec7dd', -1.5, 0.45, -7.95); G.box(13.2, 0.08, 0.07, '#c9ced4', -1.5, 2.65, -7.94); G.box(13.2, 0.08, 0.07, '#c9ced4', -1.5, 0.4, -7.94);   // espelho com moldura
      G.box(22, 0.3, 0.04, '#f2c230', 0, 2.75, -7.97);                                                    // faixa amarela
      // ---- RECEPÇÃO
      balcao(-4.6, 5.6, 0.9, 3.0, '#1c1c1f', '#3a3a3e'); G.box(0.92, 0.12, 3.02, '#f2c230', -4.6, 0.7, 5.6);   // faixa amarela na frente
      G.box(0.08, 0.34, 0.5, '#1c1c1f', -4.8, 1.06, 5.0); G.box(0.02, 0.28, 0.44, '#3fb7b0', -4.74, 1.09, 5.0);   // monitor (a tela olha para o leste)
      G.box(0.3, 0.04, 0.4, '#3a3a3e', -4.55, 1.06, 6.4);                                                 // a maquininha do cartão
      A.recepcao = { x: -5.55, z: 5.6, yaw: 0, falar: { x: -3.55, z: 5.6 } };
      G.box(0.45, 2.1, 3.2, '#3a3a3e', -10.7, 0, 5.6); bloq(-10.7, 5.6, 0.5, 3.2);                         // prateleira de suplementos atrás do Diego
      for (let f = 0; f < 3; f++) for (let i = 0; i < 7; i++) G.box(0.22, 0.28, 0.22, pk(['#c8352b', '#f2f2ee', '#1c1c1f', '#f2c230', '#3a64b8', '#6cae3e']), -10.55, 0.55 + f * 0.6, 4.4 + i * 0.4);
      { const t = guardar(texCanvas(80, 56, (g, w, h) => {                                                 // cartaz do plano semanal (parede oeste, para o leste)
          g.fillStyle = '#1c1c1f'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 2, w, 2);
          g.font = "bold 9px Silkscreen, 'Courier New', monospace"; g.textAlign = 'center'; g.fillStyle = '#1c1c1f'; g.fillText('PLANO', w / 2, 11);
          g.fillStyle = '#f2f2ee'; g.fillText('SEMANAL', w / 2, 27); g.fillStyle = '#f2c230'; g.font = "bold 12px Silkscreen, 'Courier New', monospace"; g.fillText('400', w / 2, 43);
          g.fillStyle = '#f2f2ee'; g.font = "bold 7px Silkscreen, 'Courier New', monospace"; g.fillText('FAKES', w / 2, 52); }, true));
        plano(t, 1.3, 0.9, -10.96, 2.1, 7.4, 0, Math.PI / 2); }
      // banco, bebedouro e planta do lado leste da recepção
      G.box(2.4, 0.45, 0.55, '#3a3a3e', 7.4, 0, 7.45); G.box(2.4, 0.5, 0.08, '#3a3a3e', 7.4, 0.45, 7.7); bloq(7.4, 7.45, 2.4, 0.6);
      G.box(0.5, 1.05, 0.5, '#d8dde2', 10.4, 0, 4.6); G.box(0.36, 0.42, 0.36, '#7ab8d8', 10.4, 1.05, 4.6); bloq(10.4, 4.6, 0.55, 0.55);
      G.box(0.6, 0.55, 0.6, '#9a6a44', 10.3, 0, 7.3); G.box(0.8, 1.0, 0.8, '#3f8a3a', 10.3, 0.55, 7.3); bloq(10.3, 7.3, 0.7, 0.7);
      // ---- A LINHA DAS CATRACAS (grade de 1 m) e a ilha do meio com as duas catracas
      for (const [x0, x1] of [[-11, -2.1], [2.1, 11]]) {
        const cx = (x0 + x1) / 2, L = x1 - x0;
        G.box(L, 0.07, 0.08, '#c9ced4', cx, 0.98, ZC); G.box(L, 0.05, 0.05, '#8c9199', cx, 0.12, ZC); G.box(L - 0.1, 0.78, 0.03, '#6f8796', cx, 0.17, ZC);   // corrimão, base e o painel
        for (let x = x0 + 0.05; x <= x1; x += 1.5) G.box(0.07, 1.02, 0.07, '#c9ced4', x, 0, ZC);
        bloq(cx, ZC, L, 0.14);
      }
      for (const s of [-1, 1]) { G.box(0.14, 1.05, 0.9, '#c9ced4', s * 2.17, 0, ZC); bloq(s * 2.17, ZC, 0.14, 0.9); }   // a ponta da grade: as passagens viram um corredor
      G.box(2.0, 1.0, 0.9, '#2a2a2e', 0, 0, ZC, '#3a3a3e'); G.box(2.02, 0.1, 0.92, '#f2c230', 0, 0.78, ZC); bloq(0, ZC, 2.0, 0.9);                       // a ilha (as duas catracas, uma de cada lado)
      G.box(0.5, 0.06, 0.3, '#1c1c1f', -0.6, 1.0, ZC + 0.15); G.box(0.5, 0.06, 0.3, '#1c1c1f', 0.6, 1.0, ZC - 0.15);   // leitores
      for (const [tipo, s] of [['entrada', -1], ['saida', 1]]) {
        const x = s * 1.55;
        // placa em cima: ENTRADA (verde) / SAÍDA (vermelha), voltadas para quem vem
        const ttx = guardar(texLetreiro(tipo === 'entrada' ? 'ENTRADA' : 'SAÍDA', tipo === 'entrada' ? '#1f7a4d' : '#a8202a', '#f2f2ee', 1.1, 0.3));
        for (const ry of [0, Math.PI]) plano(ttx, 1.0, 0.28, x, 2.25, ZC + (ry ? -0.03 : 0.03), 0, ry);
        G.box(0.05, 1.2, 0.05, '#8c9199', s * 2.17, 1.05, ZC); G.box(0.05, 1.2, 0.05, '#8c9199', s * 1.0, 1.0, ZC); G.box(1.22, 0.05, 0.05, '#8c9199', x, 2.2, ZC);
        // o tripé: três braços num eixo inclinado (o de cima atravessa a passagem na altura da cintura). Gira 120° quando alguém passa.
        const hub = new THREE.Group(); hub.position.set(s * 1.0, 0.92, ZC);
        const u = new THREE.Vector3(s, 0, 0), a = new THREE.Vector3(0, Math.SQRT1_2, Math.SQRT1_2), w = new THREE.Vector3().crossVectors(u, a);
        hub.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, a, w));
        const gira = new THREE.Group(); hub.add(gira);
        const bg = new Geo(); bg.box(0.14, 0.09, 0.14, '#8c9199', 0, -0.045, 0); bg.box(0.12, 0.05, 0.12, '#c9ced4', 0, 0.04, 0);
        for (let k = 0; k < 3; k++) { const ang = k * Math.PI * 2 / 3, c = Math.cos(ang), sn = Math.sin(ang); for (let i = 1; i <= 8; i++) bg.box(0.075, 0.075, 0.075, '#e8ecef', c * (0.03 + i * 0.064), 0, -sn * (0.03 + i * 0.064)); }
        gira.add(novaMalha(bg)); grupo.add(hub);
        const col = { x0: x - 0.56, x1: x + 0.56, z0: ZC - 0.06, z1: ZC + 0.06 }; R.col.push(col);
        A.catracas.push({ tipo, x, z: ZC, col, colFechada: Object.assign({}, col), hub, gira });
      }
      // ---- ESTEIRAS (oeste, olhando para o espelho). A lona é uma malha à parte (textura que corre).
      const lona = (g, w, h) => { g.fillStyle = '#1a1b1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c2e33'; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 2); g.fillStyle = '#3a3d44'; g.fillRect(0, 0, 1, h); g.fillRect(w - 1, 0, 1, h); };
      for (const x of [-9.2, -7.4, -5.6]) {
        const z = -5.0, jog = x === -5.6;
        G.box(0.92, 0.18, 2.1, '#1c1c1f', x, 0, z); G.box(0.1, 0.07, 2.0, '#3a3a3e', x - 0.43, 0.18, z); G.box(0.1, 0.07, 2.0, '#3a3a3e', x + 0.43, 0.18, z);
        G.box(0.92, 0.2, 0.3, '#2a2a2e', x, 0.0, z - 1.05);                                                 // o motor (frente)
        for (const s of [-1, 1]) { G.box(0.07, 1.15, 0.07, '#8c9199', x + s * 0.42, 0.18, z - 1.02); G.box(0.05, 0.05, 0.62, '#8c9199', x + s * 0.42, 1.05, z - 0.72); }
        G.box(0.9, 0.3, 0.2, '#2a2a2e', x, 1.2, z - 1.05); G.box(0.42, 0.12, 0.02, jog ? '#3fb7b0' : '#2f6f9a', x, 1.3, z - 0.94);
        const tex = guardar(texCanvas(16, 64, lona, false)); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 2);
        const belt = plano(tex, 0.74, 1.95, x, 0.255, z, -Math.PI / 2);
        bloq(x, z, 0.98, 2.15);
        A.esteiras.push({ x, z, jog, belt, tex, z0: z - 0.75, z1: z + 0.75, y: 0.255 });
      }
      // ---- SUPINOS (meio): banco vermelho no comprimento de z, cabeça para o norte; a barra é uma peça à parte (sobe e desce)
      for (const x of [2.6, 5.6]) {
        const z = -4.0, jog = x === 2.6, zb = z - 0.55;
        G.box(0.38, 0.12, 1.3, '#c8352b', x, 0.33, z); G.box(0.1, 0.33, 0.1, '#3a3a3e', x, 0, z - 0.5); G.box(0.1, 0.33, 0.1, '#3a3a3e', x, 0, z + 0.5); G.box(0.5, 0.04, 0.3, '#3a3a3e', x, 0, z + 0.5);
        for (const s of [-1, 1]) { G.box(0.08, 1.3, 0.08, '#8c9199', x + s * 0.58, 0, zb - 0.12); G.box(0.12, 0.05, 0.16, '#8c9199', x + s * 0.58, 1.12, zb - 0.06); G.box(0.3, 0.05, 0.08, '#8c9199', x + s * 0.58, 0, zb - 0.12); }
        bloq(x, z - 0.15, 1.3, 1.6);
        const barra = new THREE.Group(), bgeo = new Geo();
        bgeo.box(2.0, 0.04, 0.04, '#c9ced4', 0, -0.02, 0);
        for (const s of [-1, 1]) { bgeo.box(0.06, 0.42, 0.42, '#1c1c1f', s * 0.78, -0.21, 0); bgeo.box(0.05, 0.3, 0.3, '#3a3a3e', s * 0.85, -0.15, 0); bgeo.box(0.04, 0.08, 0.08, '#8c9199', s * 0.71, -0.04, 0); }
        barra.add(novaMalha(bgeo)); barra.position.set(x, 1.19, zb - 0.06); grupo.add(barra);
        A.supinos.push({ x, z, jog, barra, rack: { x, y: 1.19, z: zb - 0.06 }, banco: 0.45 });
      }
      // ---- COLCHONETES (abdominal): no comprimento de z, cabeça para o norte
      for (const x of [-9.0, -7.7, -6.4, -5.1]) { G.box(0.9, 0.05, 1.8, '#2a5a3a', x, 0, 0.6); G.box(0.92, 0.01, 0.06, '#1c3a26', x, 0.05, -0.25); A.colchonetes.push({ x, z: 0.6, jog: x === -5.1, y: 0.05 }); }
      // ---- halteres (parede leste), anilhas e um leg press de enfeite
      G.box(0.7, 0.8, 4.0, '#3a3a3e', 10.3, 0, -4.5); bloq(10.3, -4.5, 0.75, 4.0);
      for (let i = 0; i < 9; i++) { const z = -6.2 + i * 0.42, c = i % 3 === 0 ? '#c8352b' : '#1c1c1f'; for (const dx of [-0.16, 0.16]) G.box(0.16, 0.16, 0.12, c, 10.3 + dx, 0.8, z); G.box(0.36, 0.04, 0.04, '#c9ced4', 10.3, 0.86, z); }
      for (const [x, z] of [[9.6, -7.3], [8.6, -7.3]]) { G.box(0.1, 1.2, 0.1, '#8c9199', x, 0, z); for (let k = 0; k < 4; k++) G.box(0.5, 0.5 - k * 0.07, 0.05, '#1c1c1f', x, 0.15 + k * 0.25, z + 0.06); bloq(x, z, 0.5, 0.3); }
      G.box(1.0, 0.5, 1.8, '#3a3a3e', 8.6, 0, 1.2); G.box(0.8, 0.6, 0.12, '#c8352b', 8.6, 0.5, 0.45); G.box(0.9, 0.08, 0.7, '#8c9199', 8.6, 0.9, 1.9); bloq(8.6, 1.2, 1.05, 1.85);
      G.box(0.5, 1.05, 0.5, '#d8dde2', -10.4, 0, 2.5); G.box(0.36, 0.42, 0.36, '#7ab8d8', -10.4, 1.05, 2.5); bloq(-10.4, 2.5, 0.55, 0.55);   // bebedouro de dentro
      A.fernanda = { x: -1.2, z: 1.2, yaw: -Math.PI / 2 };
      A.rosca = { x: 9.35, z: -4.4, yaw: Math.PI };
      A.vaga = { x0: 2.8, x1: 7.2, z0: -1.6, z1: 2.4 };
      // pessoas de enfeite (só se o academia.js não vier; com ele, quem coloca as pessoas é o academia.js)
      R.pessoas.push({ tipo: 'parado', x: A.recepcao.x, z: A.recepcao.z, yaw: 0, fem: false });
      for (const e of A.esteiras) if (!e.jog) R.pessoas.push({ tipo: 'esteira', x: e.x, z: e.z, yaw: Math.PI / 2, fem: rnd() < 0.5 });
      R.pessoas.push({ tipo: 'rosca', x: A.rosca.x, z: A.rosca.z, yaw: A.rosca.yaw, fem: false });
      R.pessoas.push({ tipo: 'vaga', area: A.vaga, fem: false });
    } else if (nome === 'bar') {
      // (7.1.5) BAR DO JAIRO refeito para o bar.js (R.bar). Sala 22 x 16, de madeira escura:
      //   NORTE-OESTE: o BALCÃO (x −10,6 a −2,4) com as torneiras de chope, 6 banquetas, a prateleira de garrafas com espelho e o letreiro
      //   (o Jairo fica atrás; a ponta leste do balcão fecha a passagem). NORTE-LESTE: a SINUCA (mesa de 2,8 x 1,5 com a luminária, o
      //   suporte de tacos e o placar) e a TV com o futebol. OESTE: a PISTA DE DANÇA (piso de luz: o bar.js pinta e anima) com as caixas de
      //   som, o globo e a jukebox. LESTE: 4 mesas de bar. SUDESTE: a ÁREA DE FUMANTES (piso de cimento, meia-parede de vidro, a mesinha
      //   alta com o cinzeiro e o exaustor). SUDOESTE: o cantinho escuro com a mesa do homem de capuz (sábado e domingo).
      sala(22, 16, 3.6, '#3a2a24', '#6e5236', '#5e4430', 0.5);
      R.cam = { dist: 9.5, pitch: 0.85 }; R.fundo = 0x0c0806;
      const B = R.bar = { mesas: [], banquetas: [] };
      const plano2 = (tex, w, h, x, y, z, ry, basico) => { const m = new THREE.Mesh(guardar(new THREE.PlaneGeometry(w, h)), guardar(basico ? new THREE.MeshBasicMaterial({ map: tex, transparent: true }) : new THREE.MeshLambertMaterial({ map: tex, transparent: true }))); m.position.set(x, y, z); m.rotation.y = ry || 0; grupo.add(m); return m; };
      const vidro = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(guardar(new THREE.PlaneGeometry(w, h)), guardar(new THREE.MeshLambertMaterial({ color: 0xbfe0f0, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }))); m.position.set(x, y, z); m.rotation.y = ry || 0; grupo.add(m); };
      // lambri de madeira até 1,1 m e a faixa (as 3 paredes que a câmera vê)
      G.box(21.9, 1.1, 0.04, '#5a3a24', 0, 0, -7.94); G.box(21.9, 0.07, 0.06, '#c8952a', 0, 1.1, -7.93);
      for (const sx of [-1, 1]) { G.box(0.04, 1.1, 15.9, '#5a3a24', sx * 10.94, 0, 0); G.box(0.06, 0.07, 15.9, '#c8952a', sx * 10.93, 1.1, 0); }
      for (let i = 0; i < 44; i++) G.box(0.02, 1.1, 0.05, '#4a2e1c', -10.8 + i * 0.5, 0, -7.92);
      // ---- O BALCÃO, as banquetas, as torneiras e a prateleira com espelho
      const BX0 = -10.6, BX1 = -2.4, BZ = -5.6, bcx = (BX0 + BX1) / 2;
      G.box(BX1 - BX0, 1.05, 1.0, '#5b3a22', bcx, 0, BZ, '#8a5a2b'); G.box(BX1 - BX0 + 0.1, 0.07, 1.12, '#2a1a10', bcx, 1.05, BZ); bloq(bcx, BZ, BX1 - BX0, 1.0);
      G.box(BX1 - BX0, 0.06, 0.06, '#c8952a', bcx, 0.2, BZ + 0.53);                                       // o apoio dos pés (metal dourado)
      G.box(0.55, 1.05, 2.6, '#5b3a22', BX1 + 0.27, 0, -7.0, '#8a5a2b'); bloq(BX1 + 0.27, -7.0, 0.55, 2.6);   // a ponta do balcão fecha a passagem
      for (let i = 0; i < 4; i++) { const x = -8.2 + i * 0.36; G.box(0.08, 0.38, 0.08, '#c9ced4', x, 1.1, BZ - 0.15); G.box(0.12, 0.06, 0.06, i % 2 ? '#c8352b' : '#2f6aa8', x, 1.46, BZ - 0.12); G.box(0.03, 0.12, 0.03, '#9aa1ab', x, 1.32, BZ - 0.03); }   // as torneiras
      G.box(0.5, 0.16, 0.3, '#3a3f46', -4.0, 1.12, BZ - 0.1); G.box(0.36, 0.05, 0.2, '#3fb7b0', -4.0, 1.28, BZ - 0.06);   // a registradora
      for (let i = 0; i < 6; i++) { const x = -9.9 + i * 1.2; G.box(0.08, 0.78, 0.08, '#8c9199', x, 0, BZ + 1.05); G.box(0.44, 0.09, 0.44, '#a8302a', x, 0.78, BZ + 1.05); G.box(0.3, 0.03, 0.3, '#c9ced4', x, 0.3, BZ + 1.05); B.banquetas.push(sentar(x, BZ + 1.05, 0, -1, 0.87, 'banqueta')); bloq(x, BZ + 1.05, 0.32, 0.32); }
      G.box(BX1 - BX0 - 0.4, 2.3, 0.06, '#9ec0cc', bcx, 1.25, -7.93);                                      // o espelho atrás das garrafas
      for (const y of [1.35, 1.85, 2.35]) { G.box(BX1 - BX0 - 0.4, 0.06, 0.32, '#5b3a22', bcx, y, -7.78); for (let i = 0; i < 22; i++) { const c = pk(['#2f6a2a', '#7a3a1a', '#c9ced4', '#a3162a', '#c8952a', '#3a2a5a', '#f2f2ee']), h = 0.26 + rnd() * 0.16; G.box(0.1, h, 0.1, c, -10.0 + i * 0.35, y + 0.06, -7.76); G.box(0.04, 0.08, 0.04, c, -10.0 + i * 0.35, y + 0.06 + h, -7.76); } }
      B.barman = { x: -6.5, z: -6.75, yaw: -Math.PI / 2 }; B.pedir = { x: -6.5, z: -4.1 };
      // ---- A SINUCA (a mesa, a luminária, o suporte de tacos, o placar) e a TV
      const SX = 6.0, SZ = -4.4, SW = 2.8, SD = 1.5;
      G.box(SW, 0.66, SD, '#4a2e1c', SX, 0.14, SZ); G.box(SW - 0.24, 0.04, SD - 0.24, '#1f7a4d', SX, 0.8, SZ);   // o corpo e o pano
      G.box(SW, 0.08, 0.13, '#5b3a22', SX, 0.78, SZ - SD / 2 + 0.06); G.box(SW, 0.08, 0.13, '#5b3a22', SX, 0.78, SZ + SD / 2 - 0.06);
      G.box(0.13, 0.08, SD, '#5b3a22', SX - SW / 2 + 0.06, 0.78, SZ); G.box(0.13, 0.08, SD, '#5b3a22', SX + SW / 2 - 0.06, 0.78, SZ);
      for (const [dx, dz] of [[-1, -1], [0, -1], [1, -1], [-1, 1], [0, 1], [1, 1]]) G.box(0.13, 0.02, 0.13, '#0c0c0e', SX + dx * (SW / 2 - 0.12), 0.85, SZ + dz * (SD / 2 - 0.12));   // as caçapas
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) G.box(0.18, 0.14, 0.18, '#3a2416', SX + dx * (SW / 2 - 0.14), 0, SZ + dz * (SD / 2 - 0.14));   // os pés
      bloq(SX, SZ, SW, SD);
      G.box(0.02, 1.1, 0.02, '#2a2a2e', SX - 0.7, 2.5, SZ); G.box(0.02, 1.1, 0.02, '#2a2a2e', SX + 0.7, 2.5, SZ); G.box(1.9, 0.16, 0.42, '#1f5a3a', SX, 2.35, SZ); G.box(1.7, 0.02, 0.3, '#fff2c0', SX, 2.33, SZ);   // a luminária
      G.box(0.1, 1.5, 1.1, '#5b3a22', 10.88, 0.3, -4.4); for (let i = 0; i < 6; i++) G.box(0.04, 1.42, 0.04, '#c8a070', 10.8, 0.36, -4.85 + i * 0.18);   // o suporte de tacos (parede leste)
      G.box(1.4, 0.5, 0.05, '#1c1c1f', 6.0, 2.3, -7.94); for (let i = 0; i < 8; i++) G.box(0.08, 0.06, 0.03, i < 5 ? '#f2c230' : '#c8352b', 5.45 + i * 0.16, 2.42, -7.9);   // o placar de bolinhas
      B.sinuca = { x: SX, z: SZ, w: SW, d: SD, y: 0.84 };
      G.box(2.1, 1.25, 0.08, '#1c1c1f', 2.0, 1.6, -7.94); B.tv = { x: 2.0, y: 2.22, z: -7.89, w: 1.9, h: 1.08 };
      // ---- A PISTA DE DANÇA (o piso de luz é do bar.js), as caixas de som, a jukebox e o globo
      B.pista = { x0: -10.2, x1: -3.8, z0: -1.6, z1: 4.4 };
      G.box(6.6, 0.04, 6.2, '#1c1c1f', -7.0, 0, 1.4);
      for (const [x, z] of [[-10.45, -1.9], [-10.45, 4.7]]) { G.box(0.7, 1.4, 0.7, '#1c1c1f', x, 0, z); G.box(0.04, 0.4, 0.4, '#3a3a3e', x + 0.36, 0.85, z); G.box(0.04, 0.24, 0.24, '#5a5a5e', x + 0.37, 0.35, z); bloq(x, z, 0.75, 0.75); }
      G.box(0.8, 1.5, 0.6, '#7a2a5a', -3.0, 0, -2.6, '#c8952a'); G.box(0.6, 0.5, 0.04, '#f2c230', -3.0, 0.75, -2.29); G.box(0.5, 0.3, 0.04, '#3fb7b0', -3.0, 1.15, -2.29); bloq(-3.0, -2.6, 0.8, 0.6);   // a jukebox
      G.box(0.02, 0.9, 0.02, '#2a2a2e', -7.0, 2.7, 1.4); B.globo = { x: -7.0, y: 2.55, z: 1.4 };
      // ---- AS MESAS (leste)
      for (const [x, z] of [[2.6, 0.6], [6.4, 0.6], [2.6, 4.0], [6.4, 4.0]]) { const a = mesa(x, z, '#5b3a22', 4, '#8a2a20'); B.mesas.push({ x, z, assentos: a }); }
      // ---- A ÁREA DE FUMANTES (sudeste): piso de cimento, meia-parede com vidro, a mesinha alta com o cinzeiro e o exaustor
      B.fumo = { x0: 7.9, x1: 10.5, z0: 5.6, z1: 7.5 };
      G.box(3.4, 0.02, 3.0, '#8c8a84', 9.25, 0.005, 6.5);
      G.box(0.12, 1.0, 1.7, '#5b3a22', 7.55, 0, 7.15); vidro(1.7, 1.2, 7.55, 1.6, 7.15, Math.PI / 2); bloq(7.55, 7.15, 0.14, 1.7);   // a entrada fica entre z 5 e 6,3
      G.box(3.4, 1.0, 0.12, '#5b3a22', 9.25, 0, 4.95); vidro(3.4, 1.2, 9.25, 1.6, 4.95, 0); bloq(9.25, 4.95, 3.4, 0.14);
      G.box(0.08, 1.05, 0.08, '#3a3a3e', 9.3, 0, 6.6); G.box(0.55, 0.05, 0.55, '#3a3a3e', 9.3, 1.05, 6.6); G.box(0.16, 0.05, 0.16, '#9aa1ab', 9.3, 1.1, 6.6); bloq(9.3, 6.6, 0.3, 0.3);
      G.box(0.05, 0.6, 0.6, '#9aa1ab', 10.92, 2.4, 6.5); for (let i = 0; i < 4; i++) G.box(0.06, 0.5, 0.06, '#5a5f66', 10.9, 2.45, 6.28 + i * 0.15);   // o exaustor
      { const t = guardar(texLetreiro('ÁREA DE FUMANTES', '#3a3a3e', '#f2c230', 2.6, 0.38)); plano2(t, 2.6, 0.38, 9.25, 2.55, 4.88, 0); plano2(t, 2.6, 0.38, 9.25, 2.55, 5.02, Math.PI); }
      // ---- O CANTINHO DO CAPUZ (sudoeste): mesa pequena, duas cadeiras, a luz vermelha fraca
      { const a = mesa(-9.3, 6.4, '#3a2416', 2, '#2a1a10'); B.capuz = { assento: a[1], x: -9.3, z: 6.4 }; B.capuzMesa = a; }
      G.box(0.02, 0.8, 0.02, '#2a2a2e', -9.3, 2.8, 6.4); G.box(0.3, 0.12, 0.3, '#5a1a1a', -9.3, 2.68, 6.4); G.box(0.2, 0.02, 0.2, '#c8352b', -9.3, 2.67, 6.4);
      // ---- quadros e letreiro
      const quadroCv = (desenho, w, h) => guardar(texCanvas(w, h, desenho));
      plano2(quadroCv((g, w, h) => { g.fillStyle = '#1c1c1f'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff5ab0'; g.font = 'bold 13px monospace'; g.textAlign = 'center'; g.fillText('BAR DO', w / 2, 15); g.fillStyle = '#5ae8ff'; g.font = 'bold 18px monospace'; g.fillText('JAIRO', w / 2, 34); g.strokeStyle = '#ff5ab0'; g.strokeRect(1.5, 1.5, w - 3, h - 3); }, 96, 40), 2.6, 1.08, -6.5, 3.1, -7.84, 0, true);   // na frente do espelho (no mesmo plano dele, piscava)   // o neon
      plano2(quadroCv((g, w, h) => { g.fillStyle = '#c8952a'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a2a10'; g.fillRect(2, 2, w - 4, h - 4); g.fillStyle = '#f2c230'; g.fillRect(9, 6, 14, 22); g.fillStyle = '#fff6d8'; g.fillRect(9, 6, 14, 5); g.fillStyle = '#c8352b'; g.fillRect(9, 16, 14, 5); g.fillStyle = '#f2e6c8'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillText('GELADA', w / 2, 37); }, 32, 42), 0.9, 1.18, -10.92, 2.2, -2.8, Math.PI / 2);   // o pôster da cerveja
      plano2(quadroCv((g, w, h) => { g.fillStyle = '#1f7a4d'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f2ee'; g.fillRect(3, 3, w - 6, h - 6); g.fillStyle = '#1f7a4d'; g.fillRect(14, 8, 4, 18); g.fillStyle = '#1c1c1f'; for (const [x, y] of [[10, 12], [20, 18], [12, 24]]) g.fillRect(x, y, 3, 3); g.fillStyle = '#c8352b'; g.font = 'bold 6px monospace'; g.textAlign = 'center'; g.fillText('TORNEIO', w / 2, 36); }, 32, 40), 0.85, 1.06, 10.92, 2.2, 0.8, -Math.PI / 2);   // o cartaz do torneio de sinuca
      // pessoas de ENFEITE (só sem o bar.js: com ele, quem cuida do bar é ele)
      R.pessoas.push({ tipo: 'parado', x: B.barman.x, z: B.barman.z, yaw: B.barman.yaw, fem: false });
      for (const i of [1, 3]) R.pessoas.push({ tipo: 'senta', assento: B.banquetas[i], fem: false });
    } else if (nome === 'cinema') {
      // O CINEMA (a lógica fica no cinema.js, com R.cinema):
      //   SAGUÃO (sul, z 4 a 15): carpete vermelho, BILHETERIA (oeste) com a Joana, o Herick do lado dela, BOMBONIÈRE (leste), cartazes e
      //   luminárias. PAREDE (z 4) com duas passagens: ENTRADA (oeste, x −5 a −2,5) e SAÍDA (leste, x 2,5 a 5), cada uma com dois pedestais
      //   e uma corda vermelha do lado do saguão (só o jogador esbarra nelas: R.colJog). O SEGURANÇA fica entre as duas, encostado na parede.
      //   SALA (norte, z −15 a 4): tela com moldura, palco, cortinas, 7 fileiras em degraus com poltronas, luzinhas nos degraus, arandelas
      //   e a janela do projetor (o feixe de luz aparece durante o filme).
      sala(24, 30, 6.5, '#3a1a20', '#4a1a20', '#3e161c', 0.7);
      R.cam = { dist: 9, pitch: 0.85 }; R.fundo = 0x0b0708;
      const ZP = 4.0, C = R.cinema = { ZP, cordas: [], fileiras: [] };
      const carpete = (W, D, x, z, fundo, det, det2, rep) => {
        const t = guardar(texCanvas(16, 16, (g, w, h) => { g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.fillStyle = det;
          for (const [a, b] of [[8, 2], [7, 3], [9, 3], [6, 4], [10, 4], [7, 5], [9, 5], [8, 6]]) { g.fillRect(a, b, 1, 1); g.fillRect((a + 8) % 16, b + 8, 1, 1); }
          g.fillStyle = det2; g.fillRect(8, 4, 1, 1); g.fillRect(0, 12, 1, 1); }, false));
        t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(W / rep, D / rep);
        const m = new THREE.Mesh(guardar(new THREE.PlaneGeometry(W, D)), guardar(new THREE.MeshLambertMaterial({ map: t, userData: { gfxMat: 14 } }))); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); grupo.add(m);   // (8.1.15) gfxMat 14: carpete (graficos.js)
      };
      carpete(23.3, 10.6, 0, 9.65, '#8a1c26', '#d8a840', '#f2d070', 1.6);          // saguão: vermelho com losangos dourados
      carpete(23.3, 18.6, 0, -5.6, '#2a1016', '#4a1c24', '#6a2a30', 1.2);           // sala: escuro
      // ---------------- SAGUÃO
      // bilheteria: balcão, vidro com moldura e placa
      balcao(-7, 9.4, 4.2, 0.9, '#7a1c24', '#e8c46a');
      for (const x of [-9.05, -4.95]) G.box(0.12, 2.6, 0.12, '#e8c46a', x, 1.0, 9.4);
      G.box(4.22, 0.5, 1.0, '#5a1018', -7, 3.1, 9.4); G.box(4.3, 0.08, 1.08, '#e8c46a', -7, 3.6, 9.4);
      const vidro = new THREE.Mesh(guardar(new THREE.PlaneGeometry(3.9, 1.6)), guardar(new THREE.MeshLambertMaterial({ color: 0xbfe4f5, transparent: true, opacity: 0.22, depthWrite: false }))); vidro.position.set(-7, 1.85, 9.86); grupo.add(vidro);
      placa('BILHETERIA', '#5a1018', '#f2d070', 3.4, 0.42, -7, 3.35, 9.92);
      G.box(0.5, 0.32, 0.36, '#2a2a2e', -7.8, 1.06, 9.25); G.box(0.42, 0.05, 0.3, '#3a3a3e', -6.4, 1.06, 9.3);   // registradora e maquininha
      C.bilheteria = { x: -7, z: 8.55, yaw: -Math.PI / 2, falar: { x: -7, z: 10.55 } };
      C.herick = { x: -4.15, z: 9.05, yaw: -Math.PI / 2 }; bloq(-4.15, 9.05, 0.6, 0.6);
      // bombonière: balcão, pipoqueira de vidro, copos e o quadro de preços
      balcao(7, 9.4, 4.2, 0.9, '#c89a1a', '#fff4d8');
      G.box(0.95, 0.3, 0.7, '#c8352b', 8.1, 1.06, 9.3); G.box(0.95, 0.2, 0.7, '#c8352b', 8.1, 2.06, 9.3); G.box(0.6, 0.16, 0.06, '#f2c230', 8.1, 2.08, 9.67);
      for (const [x, z] of [[7.65, 8.97], [8.55, 8.97], [7.65, 9.63], [8.55, 9.63]]) G.box(0.05, 0.7, 0.05, '#e8c46a', x, 1.36, z);
      const vp = new THREE.Mesh(guardar(new THREE.BoxGeometry(0.9, 0.7, 0.66)), guardar(new THREE.MeshLambertMaterial({ color: 0xfff2c8, transparent: true, opacity: 0.25, depthWrite: false }))); vp.position.set(8.1, 1.71, 9.3); grupo.add(vp);
      for (let i = 0; i < 24; i++) G.box(0.13, 0.11, 0.13, i % 4 ? '#fbf0c0' : '#f2d070', 7.76 + (i % 5) * 0.16, 1.37 + Math.floor(i / 8) * 0.1, 9.06 + (i % 4) * 0.15);
      G.box(0.18, 0.12, 0.18, '#9a9aa0', 8.1, 1.9, 9.3);                     // a panelinha lá em cima
      for (let i = 0; i < 4; i++) { G.box(0.16, 0.26, 0.16, i % 2 ? '#c8352b' : '#3a64b8', 6.0 + i * 0.3, 1.06, 9.2); G.box(0.17, 0.03, 0.17, '#f4f4ec', 6.0 + i * 0.3, 1.32, 9.2); }
      G.box(3.6, 1.0, 0.08, '#1c1c1f', 7, 2.75, 8.9); placa('PIPOCA · REFRI', '#1c1c1f', '#f2c230', 3.2, 0.5, 7, 3.0, 8.95);
      C.bomboniere = { x: 7, z: 8.55, yaw: -Math.PI / 2, falar: { x: 7, z: 10.55 } };   // a Bia (cinema.js) vende pipoca, refri e o combo
      // cartazes nas paredes do saguão (filmes de mentira), com moldura dourada
      const FILMES = [['O CHUTE FINAL', '#1f3a73', '#f2c230'], ['PIXEL F.C.', '#1f7a4d', '#f4f4ec'], ['A BOLA QUE VOLTOU', '#7a1c24', '#f2d070'], ['SAUDADE DO MEIO-CAMPO', '#3a2a5a', '#f4a6c0']];
      const cartaz = (f, x, z, ry) => {
        const t = guardar(texCanvas(24, 36, (g, w, h) => {
          const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, f[1]); gr.addColorStop(1, '#0c0a10'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
          g.fillStyle = f[2]; g.beginPath(); g.arc(12, 13, 6, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1c1c1f'; g.fillRect(10, 11, 2, 2); g.fillRect(13, 15, 2, 2);
          g.fillStyle = '#0c0a10'; g.fillRect(5, 21, 14, 7); g.fillStyle = f[2]; g.font = 'bold 4px monospace'; g.textAlign = 'center';
          const pal = f[0].split(' '); pal.slice(0, 3).forEach((p, i) => g.fillText(p, 12, 24 + i * 4)); g.fillRect(2, 33, 20, 1);
        }, false));
        G.box(ry ? 0.06 : 1.42, 2.02, ry ? 1.42 : 0.06, '#c8a040', x, 1.0, z);
        const m = new THREE.Mesh(guardar(new THREE.PlaneGeometry(1.3, 1.9)), guardar(new THREE.MeshLambertMaterial({ map: t }))); m.position.set(x + (ry ? Math.sign(-x) * 0.04 : 0), 2.0, z); m.rotation.y = ry || 0; grupo.add(m);
      };
      cartaz(FILMES[0], -11.92, 6.6, Math.PI / 2); cartaz(FILMES[1], -11.92, 12.4, Math.PI / 2); cartaz(FILMES[2], 11.92, 6.6, -Math.PI / 2); cartaz(FILMES[3], 11.92, 12.4, -Math.PI / 2);
      // luminárias penduradas e um banco no meio do saguão
      for (const [x, z] of [[-6, 7], [0, 7], [6, 7], [-6, 12.5], [0, 12.5], [6, 12.5]]) { G.box(0.04, 0.9, 0.04, '#1c1c1f', x, 5.6, z); G.box(0.5, 0.22, 0.5, '#f2d070', x, 5.4, z); G.box(0.36, 0.04, 0.36, '#fff6c8', x, 5.38, z); }
      G.box(2.4, 0.42, 0.6, '#5a1018', 0, 0, 10.4, '#7a1c24'); G.box(2.5, 0.08, 0.7, '#e8c46a', 0, 0.42, 10.4); bloq(0, 10.4, 2.4, 0.6);
      for (let i = 0; i < 2; i++) R.pessoas.push({ tipo: 'senta', assento: sentar(-0.6 + i * 1.2, 10.4, 0, 1, 0.5, 'banco'), fem: rnd() < 0.5 });
      // ---------------- A PAREDE (z 4): ENTRADA (oeste) e SAÍDA (leste)
      { const P = new Geo(); for (const [x0, x1] of [[-12, -5], [-2.5, 2.5], [5, 12]]) { P.box(x1 - x0, 6.5, 0.3, '#2e1418', (x0 + x1) / 2, 0, ZP); P.box(x1 - x0, 0.14, 0.34, '#e8c46a', (x0 + x1) / 2, 2.9, ZP); bloq((x0 + x1) / 2, ZP, x1 - x0, 0.3); }
        for (const x0 of [-5, -2.5, 2.5, 5]) P.box(0.14, 2.9, 0.4, '#e8c46a', x0, 0, ZP);       // batentes dourados
        P.box(2.5, 3.6, 0.3, '#2e1418', -3.75, 2.9, ZP); P.box(2.5, 3.6, 0.3, '#2e1418', 3.75, 2.9, ZP);   // acima das passagens
        const pm = P.malha(MAT); grupo.add(pm); R.ocl.push({ b: { x0: -12, x1: 12, z0: ZP - 0.15, z1: ZP + 0.15, y0: 0, y1: 6.5 }, mesh: pm }); }
      placa('ENTRADA · SALA 1', '#7a1c24', '#f2d070', 2.4, 0.36, -3.75, 3.2, ZP + 0.17);
      placa('SAÍDA', '#1f7a4d', '#f4f4ec', 1.4, 0.36, 3.75, 3.2, ZP + 0.17);
      { const t = guardar(texLetreiro('SAÍDA', '#1f7a4d', '#f4f4ec', 1.4, 0.36)), m = new THREE.Mesh(guardar(new THREE.PlaneGeometry(1.4, 0.36)), guardar(new THREE.MeshLambertMaterial({ map: t }))); m.position.set(3.75, 3.2, ZP - 0.17); m.rotation.y = Math.PI; grupo.add(m); }
      // pedestais dourados e a corda de veludo (malha própria: some quando a passagem abre)
      R.colJog = R.colJog || [];
      for (const [tipo, x0, x1] of [['entrada', -5, -2.5], ['saida', 2.5, 5]]) {
        const zc = ZP + 0.62;
        for (const x of [x0 + 0.22, x1 - 0.22]) { G.box(0.34, 0.05, 0.34, '#b8902e', x, 0, zc); G.box(0.07, 0.95, 0.07, '#e8c46a', x, 0.05, zc); G.box(0.14, 0.12, 0.14, '#f2d070', x, 1.0, zc); }
        const K = new Geo(), n = 8, xa = x0 + 0.22, xb = x1 - 0.22;
        for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, um = (u0 + u1) / 2, y = 0.92 - Math.sin(um * Math.PI) * 0.16; K.box((xb - xa) / n + 0.02, 0.06, 0.06, '#a8202a', xa + (xb - xa) * um, y, zc); }
        const corda = K.malha(MAT); grupo.add(corda);
        const col = { x0: x0, x1: x1, z0: zc - 0.12, z1: zc + 0.12 }; R.colJog.push(col);
        C.cordas.push({ tipo, x: (x0 + x1) / 2, x0, x1, z: zc, malha: corda, col, colFechada: Object.assign({}, col) });
      }
      C.seguranca = { x: 0, z: ZP + 0.62, yaw: -Math.PI / 2 }; bloq(0, ZP + 0.62, 0.7, 0.5);
      // ---------------- A SALA
      G.box(17.4, 6.4, 0.12, '#141014', 0, 0.25, -14.86);                            // moldura preta da tela
      const tela = new THREE.Mesh(guardar(new THREE.PlaneGeometry(16, 5.2)), guardar(new THREE.MeshBasicMaterial({ color: 0x2a2e36 }))); tela.position.set(0, 3.45, -14.78); grupo.add(tela); R.tela = tela; C.tela = tela;
      G.box(18.4, 0.55, 1.4, '#3a2418', 0, 0, -14.2, '#5a3a24'); bloq(0, -14.2, 18.4, 1.4);   // palco
      for (const s0 of [-1, 1]) for (let i = 0; i < 5; i++) G.box(0.3, 6.3, 0.32, i % 2 ? '#7a1018' : '#9a1820', s0 * (8.35 + i * 0.3), 0.2, -14.55 + (i % 2) * 0.06);   // cortinas com pregas
      G.box(18.6, 0.6, 0.4, '#7a1018', 0, 6.1, -14.6);                               // bandô da cortina
      for (let f = 0; f < 7; f++) {
        const z = -9.2 + f * 1.75, y = f * 0.22;
        if (y > 0) { G.box(23.2, y, 1.75, '#2a1216', 0, 0, z, '#2a1216'); R.pisos.push({ x0: -11.6, x1: 11.6, z0: z - 0.875, z1: z + 0.875, y }); }
        G.box(23.2, 0.03, 0.06, '#c8a040', 0, y, z - 0.86);                             // filete dourado na beira do degrau
        for (const x of [-11.2, -0.85, 0.85, 11.2]) G.box(0.12, 0.05, 0.08, '#f2d070', x, y + 0.01, z - 0.8);   // luzinhas dos degraus (corredores)
        const linha = [];
        for (let i = 0; i < 12; i++) {
          const x = -8.25 + i * 1.5; if (Math.abs(x) < 0.8) continue;
          G.box(0.6, 0.4, 0.58, '#a8202a', x, y, z + 0.2); G.box(0.6, 0.66, 0.12, '#b8242e', x, y + 0.4, z + 0.5); G.box(0.6, 0.06, 0.12, '#d8434e', x, y + 1.06, z + 0.5);
          for (const sx of [-0.33, 0.33]) G.box(0.06, 0.62, 0.6, '#1c1c1f', x + sx, y, z + 0.22);
          linha.push(sentar(x, z + 0.15, 0, -1, y + 0.45, 'poltrona'));
        }
        C.fileiras.push({ z, y, assentos: linha, passeio: z - 0.62 });
      }
      for (const x of [-11.92, 11.92]) for (const z of [-11, -5, 1]) { G.box(0.06, 0.5, 0.36, '#3a2418', x, 2.6, z); G.box(0.08, 0.3, 0.26, '#ffcc80', x + (x < 0 ? 0.04 : -0.04), 2.7, z); }   // arandelas
      G.box(1.2, 0.6, 0.1, '#0c0a0c', 0, 5.3, ZP - 0.2); G.box(0.7, 0.3, 0.06, '#fff6c8', 0, 5.45, ZP - 0.26);   // janela do projetor
      { const de = new THREE.Vector3(0, 5.4, ZP - 0.3), ate = new THREE.Vector3(0, 3.45, -14.7), d = ate.clone().sub(de), L = d.length();
        const feixe = new THREE.Mesh(guardar(new THREE.CylinderGeometry(2.6, 0.2, L, 12, 1, true)), guardar(new THREE.MeshBasicMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0.06, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })));
        feixe.position.copy(de).addScaledVector(d, 0.5); feixe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); feixe.visible = false; grupo.add(feixe); C.feixe = feixe; }   // o feixe do projetor (aparece no filme)
      C.entradaSala = { x: -3.75, z: ZP - 1.1 }; C.saidaSala = { x: 3.75, z: ZP - 1.1 };
      C.antesEntrada = { x: -3.75, z: ZP + 1.25 }; C.depoisSaida = { x: 3.75, z: ZP + 1.6 };
      C.fundoSala = { z: ZP - 1.1 };
      // a plateia fixa (o cinema não tem fluxo de clientes: SEM_FLUXO na cidade)
      const todos = C.fileiras.flatMap((L) => L.assentos);
      for (const i of [2, 7, 11, 14, 22, 27, 33, 38, 45, 51, 58, 64]) if (todos[i] != null) R.pessoas.push({ tipo: 'senta', assento: todos[i], fem: rnd() < 0.5 });
    } else if (nome === 'hospital') {
      // HOSPITAL (7.1.19, refeito): RECEPÇÃO ao norte (a enfermeira abre a ficha), ESPERA no meio com a TV, CONSULTÓRIOS no fundo,
      //   ENFERMARIA a oeste (2 macas com cortina, soro e monitor: o desmaio de fome acorda aqui, ao lado da 1ª maca) e a FARMÁCIA a
      //   leste (balcão, a farmacêutica e as prateleiras: R.extras acao 'farmacia' abre os remédios da cidade.js). Faixas no chão levam
      //   da porta à recepção (azul) e à farmácia (verde).
      sala(22, 16, 3.6, '#f4f6f8', '#e8eef4', '#d8e2ea', 0.6);
      const AZ = '#2f6f9a', VD = '#1f9a4d', BR = '#f4f6f8';
      G.box(22 - 0.1, 0.9, 0.04, '#dbe7ef', 0, 0.14, -7.97); G.box(0.04, 0.9, 16 - 0.1, '#dbe7ef', -10.97, 0.14, 0); G.box(0.04, 0.9, 16 - 0.1, '#dbe7ef', 10.97, 0.14, 0);   // barrado azulzinho
      // ---- recepção
      placa('RECEPÇÃO', AZ, BR, 4, 0.6, -4, 2.9, -7.96);
      balcao(-4, -5.4, 5, 1.0, AZ, BR); G.box(0.6, 0.4, 0.4, '#1c1c1f', -3.5, 1.06, -5.6); G.box(0.5, 0.04, 0.32, '#3a3a3e', -4.6, 1.06, -5.5);   // monitor e teclado
      R.pessoas.push({ tipo: 'parado', x: -4, z: -6.3, yaw: -Math.PI / 2, fem: true });                      // enfermeira da recepção
      R.extras.push({ x: -4, z: -4.3, r: 1.6, txt: 'Falar com a enfermeira', acao: 'ficha' });
      placa('LAVE AS MÃOS', '#ffffff', AZ, 1.6, 0.36, -0.6, 1.7, -7.95);
      G.box(0.4, 0.5, 0.15, '#e8eef4', -0.6, 1.0, -7.9); G.box(0.12, 0.12, 0.08, '#9ec7dd', -0.6, 1.2, -7.8);     // o álcool em gel
      // ---- espera (as cadeiras azuis viradas para a TV) e os consultórios
      const esp = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 1.2 + i * 0.8, z = 0.4 + r * 2.2; G.box(0.6, 0.05, 0.55, '#3a8ac8', x, 0.45, z); G.box(0.6, 0.5, 0.06, '#3a8ac8', x, 0.5, z + 0.25); G.box(0.05, 0.45, 0.45, '#8c9199', x, 0, z); esp.push(sentar(x, z - 0.05, 0, -1, 0.5, 'cadeira')); bloq(x, z, 0.6, 0.6); }
      for (const i of [1, 4, 8]) R.pessoas.push({ tipo: 'senta', assento: esp[i], fem: rnd() < 0.5 });
      G.box(1.6, 0.95, 0.08, '#1c1c1f', 3.2, 2.0, -7.92); G.box(1.45, 0.8, 0.02, '#4a90c8', 3.2, 2.075, -7.87); G.box(1.0, 0.12, 0.02, '#f4f6f8', 3.2, 2.5, -7.86);   // a TV (programa de saúde)
      for (const x of [6.4, 8.6]) { G.box(1.2, 2.2, 0.08, '#c9d8e4', x, 0, -7.94); G.box(0.08, 0.08, 0.06, '#8c9199', x + 0.45, 1.05, -7.88); }   // portas dos consultórios
      placa('CONSULTÓRIOS', AZ, BR, 3.4, 0.5, 7.5, 2.85, -7.95);
      // ---- enfermaria (oeste): 2 macas com a cortina entre elas, o soro e o monitor
      placa('ENFERMARIA', VD, BR, 3.2, 0.5, -8.6, 2.85, -7.95);
      for (const mz of [2.5, 5.6]) {
        G.box(2.0, 0.08, 0.8, '#f4f4f0', -8.5, 0.62, mz); G.box(2.0, 0.12, 0.8, '#9ec7dd', -8.5, 0.5, mz); for (const sx of [-0.85, 0.85]) G.box(0.06, 0.5, 0.06, '#8c9199', -8.5 + sx, 0, mz);   // a maca
        G.box(0.45, 0.1, 0.6, '#ffffff', -9.25, 0.7, mz);                                                        // o travesseiro
        G.box(0.04, 1.75, 0.04, '#c9ced4', -9.8, 0, mz - 0.55); G.box(0.24, 0.3, 0.06, '#d8f0ff', -9.8, 1.5, mz - 0.55); G.box(0.02, 0.6, 0.02, '#d8f0ff', -9.62, 0.9, mz - 0.55);   // o soro
        G.box(0.08, 0.36, 0.5, '#1c1c1f', -10.9, 1.35, mz); G.box(0.02, 0.26, 0.4, '#2a8a4a', -10.85, 1.4, mz); G.box(0.02, 0.02, 0.3, '#9dffb0', -10.84, 1.5, mz);   // o monitor (com a linha do batimento)
        bloq(-8.5, mz, 2.0, 0.8);
      }
      G.box(2.4, 1.7, 0.04, '#dff1f8', -8.6, 0.15, 4.05); for (let k = 0; k < 6; k++) G.box(0.02, 1.7, 0.05, '#c3e2ee', -9.6 + k * 0.4, 0.15, 4.06); G.box(2.5, 0.04, 0.06, '#c9ced4', -8.6, 2.08, 4.05); bloq(-8.6, 4.05, 2.4, 0.15);   // a cortina
      G.box(1.0, 0.75, 0.5, '#e8eef4', -9.9, 0, -1.2); G.box(1.04, 0.04, 0.54, AZ, -9.9, 0.75, -1.2); G.box(0.3, 0.2, 0.2, '#ffffff', -9.7, 0.79, -1.2); bloq(-9.9, -1.2, 1.0, 0.5);   // armário de curativos
      // ---- farmácia (leste): balcão branco com tampo verde, a farmacêutica, as prateleiras e a cruz verde
      balcao(8.3, 0.7, 0.9, 3.8, BR, VD);
      G.box(0.04, 0.9, 3.6, VD, 7.83, 0.05, 0.7);                                                               // a faixa verde na frente do balcão
      for (let n = 0; n < 4; n++) {
        const y = 0.35 + n * 0.55; G.box(0.42, 0.04, 4.4, '#f4f4ec', 10.72, y, 0.7);
        for (let k = 0; k < 12; k++) { const cor = ['#c8352b', '#3a64b8', '#f2c230', '#1f9a4d', '#ffffff', '#e8742a', '#7a4fb0', '#3fb7b0'][(k * 3 + n * 5) % 8]; G.box(0.28, 0.2 + ((k + n) % 3) * 0.05, 0.26, cor, 10.72, y + 0.04, -1.2 + k * 0.345); G.box(0.285, 0.05, 0.27, '#ffffff', 10.72, y + 0.12, -1.2 + k * 0.345); }
      }
      bloq(10.72, 0.7, 0.5, 4.5);
      G.box(0.06, 0.9, 0.3, VD, 10.93, 2.55, 0.7); G.box(0.06, 0.3, 0.9, VD, 10.93, 2.85, 0.7);                // a cruz verde na parede
      placa('FARMÁCIA', VD, BR, 2.6, 0.55, 9.3, 3.0, -1.65); G.box(2.7, 0.65, 0.05, '#0e3a20', 9.3, 2.67, -1.68); for (const sx of [-1, 1]) G.box(0.025, 0.35, 0.025, '#c9ced4', 9.3 + sx * 1.1, 3.25, -1.68);
      if (api.remedios) {                                                                                      // (7.1.19) o EXPOSITOR no balcão: os remédios em pixel art virados para o cliente
        const L = api.remedios.lista, passo = 3.2 / L.length;
        G.box(0.32, 0.06, 3.5, '#d8f0ff', 8.1, 1.06, 0.7); G.box(0.04, 0.42, 3.5, '#c3e2ee', 8.24, 1.06, 0.7);   // a base e o fundo de acrílico
        L.forEach((Rm, k) => {
          const tex = guardar(texCanvas(20, 20, (g) => { g.clearRect(0, 0, 20, 20); api.remedios.desenhar(g, 0, 0, Rm.id); }, false));
          const m = new THREE.Mesh(guardar(new THREE.PlaneGeometry(0.52, 0.52)), guardar(new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })));
          m.position.set(8.12, 1.36, 0.7 - 1.6 + passo * (k + 0.5)); m.rotation.y = -Math.PI / 4; grupo.add(m);   // na diagonal: o cliente (oeste) e a câmera (sul) veem
        });
      }
      R.pessoas.push({ tipo: 'parado', x: 9.45, z: 0.7, yaw: Math.PI, fem: true, marca: 'farma' });            // a farmacêutica
      R.extras.push({ x: 7.3, z: 0.7, r: 1.7, txt: 'Comprar remédios', acao: 'farmacia' });
      { const bx = 10.7, bz = 4.6;                                                                              // o bebedouro, encostado na parede leste (ao sul das prateleiras da farmácia)
        G.box(0.5, 0.25, 0.5, '#e8eef4', bx, 0, bz); G.box(0.36, 0.9, 0.36, '#f4f6f8', bx, 0.25, bz); G.box(0.24, 0.32, 0.24, '#9ec7dd', bx, 1.15, bz);
        G.box(0.06, 0.34, 0.1, '#c9ced4', 10.94, 1.0, bz - 0.36); G.box(0.05, 0.05, 0.08, '#f4f4ec', 10.92, 0.8, bz - 0.36);   // o porta-copos na parede
        bloq(bx, bz, 0.5, 0.5); }
      // ---- plantas nos cantos e as faixas no chão (da porta: azul para a recepção, verde para a farmácia)
      for (const [px, pz] of [[-10.3, 7.3], [10.3, 7.3], [-1.8, -7.3], [10.3, -7.3]]) { G.box(0.5, 0.45, 0.5, '#8a5a2b', px, 0, pz); G.box(0.7, 0.6, 0.7, '#3f8f3a', px, 0.45, pz); G.box(0.4, 0.4, 0.4, '#4a9a42', px, 1.05, pz); bloq(px, pz, 0.6, 0.6); }
      for (const [x0, z0, x1, z1, cor] of [[-0.3, 7.0, -0.3, -3.6, AZ], [-0.3, -3.6, -4, -3.6, AZ], [0.3, 7.0, 0.3, 5.6, VD], [0.3, 5.6, 6.9, 5.6, VD], [6.9, 5.6, 6.9, 0.7, VD]]) {
        const w = Math.abs(x1 - x0) || 0.12, d = Math.abs(z1 - z0) || 0.12; G.box(w + (x1 !== x0 ? 0.12 : 0), 0.012, d + (z1 !== z0 ? 0.12 : 0), cor, (x0 + x1) / 2, 0.003, (z0 + z1) / 2);
      }
      R.pessoas.push({ tipo: 'vaga', area: { x0: -6, x1: 6, z0: -3, z1: 5 }, fem: false });                   // médico andando
    } else if (nome === 'lanche') {
      sala(12, 9, 3.2, '#f2b33a', '#c8c4bc', '#b8b4ac', 0.5);
      placa('LANCHE DO SEU VALDEMAR', '#a8202a', '#ffe9a8', 6, 0.6, 0, 2.6, -4.46);
      G.box(3, 1.2, 0.08, '#1c1c1f', -3, 1.2, -4.45); for (let i = 0; i < 5; i++) G.box(2.4, 0.06, 0.02, '#f4f4ec', -3, 1.4 + i * 0.18, -4.4);   // cardápio na parede
      const lugares = []; for (const [x, z] of [[-3, -0.5], [1, -0.5], [-3, 2.3], [1, 2.3]]) lugares.push(...mesa(x, z, '#c8352b', 2, '#f2e6c8'));
      R.pessoas.push({ tipo: 'senta', assento: lugares[1], fem: false }, { tipo: 'senta', assento: lugares[4], fem: true });
      G.box(1.2, 2.2, 0.08, '#5b3a22', 4, 0, -4.45);                                                           // porta da cozinha
    } else if (nome === 'esportiva') {
      // GOLAÇO ESPORTES (7.1.9, refeita para o esportiva.js): a sala agora é QUADRADA (20 x 20) e dividida em SEÇÕES, cada uma com o
      //   tapete da cor dela, a placa pendurada e o lugar do vendedor (R.esportiva.secoes):
      //     NOROESTE chuteiras (prateleiras nas paredes, o banco de provar e o espelho de pé) · NORDESTE roupas (camisas na parede, araras,
      //     manequins e o provador) · SUDOESTE bolas (prateleira, a pirâmide e o cestão) · SUDESTE acessórios (o painel da parede e as gôndolas)
      //     NO MEIO as COMEMORAÇÕES: um campinho com trave e placa de LED (o PALCO onde o jogador testa a comemoração: R.esportiva.palco)
      //     NORTE, no meio: o balcão do CAIXA. Da porta (sul) até o campinho, a pista de corrida vermelha com a linha de largada.
      const L = 20, D = 20, Rr = D / 2, H = 4.4, PPM = 12, AZUL = '#1c3aa0', AMAR = '#f2c230';
      R.fundo = 0x0b1430; R.cam = { dist: 9.5, pitch: 0.85 };
      R.lim = { x0: -L / 2 + 0.35, x1: L / 2 - 0.35, z0: -Rr + 0.35, z1: Rr - 0.35 };
      const PX_ = (x) => (x + L / 2) * PPM, PY_ = (z) => (z + Rr) * PPM;
      const CAMPO = { x0: -4.6, x1: 4.6, z0: -2.6, z1: 3.4 };
      const SEC = { chuteiras: ['#d8622a', -1, -1], roupas: ['#7a4fb0', 1, -1], bolas: ['#1f8a7a', -1, 1], acessorios: ['#c89a1a', 1, 1] };
      const tex = guardar(texCanvas(L * PPM, D * PPM, (g, w, h) => {
        for (let j = 0; j < D; j++) for (let i = 0; i < L; i++) { g.fillStyle = (i + j) % 2 ? '#d9dde3' : '#cfd4db'; g.fillRect(i * PPM, j * PPM, PPM, PPM); g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(i * PPM, j * PPM, PPM, 1); g.fillRect(i * PPM, j * PPM, 1, PPM); }
        for (const k of Object.keys(SEC)) {                              // os tapetes das seções (com a borda clara)
          const [cor, sx, sz] = SEC[k], x0 = sx < 0 ? -9.7 : 4.5, z0 = sz < 0 ? -9.7 : 3.9, cw = 5.2, cd = sz < 0 ? 5.9 : 5.8;
          g.fillStyle = cor; g.fillRect(PX_(x0), PY_(z0), cw * PPM, cd * PPM);
          g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 2; g.strokeRect(PX_(x0) + 3, PY_(z0) + 3, cw * PPM - 6, cd * PPM - 6);
        }
        g.fillStyle = '#b5482e'; g.fillRect(PX_(-1.5), PY_(CAMPO.z1), 3 * PPM, (Rr - CAMPO.z1) * PPM);   // a pista da porta até o campinho
        g.strokeStyle = '#f4f0e6'; g.lineWidth = 1.5; for (const x of [-1.5, -0.5, 0.5, 1.5]) { g.beginPath(); g.moveTo(PX_(x), PY_(CAMPO.z1)); g.lineTo(PX_(x), PY_(Rr)); g.stroke(); }
        g.fillStyle = '#f4f0e6'; g.fillRect(PX_(-1.5), PY_(7.2), 3 * PPM, 0.22 * PPM); g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (let k = 0; k < 3; k++) g.fillText(String(k + 1), PX_(-1 + k), PY_(6.75));
        // o campinho das comemorações: gramado em faixas, as linhas, a área e a marca do pênalti (o gol fica na ponta oeste)
        const cw = (CAMPO.x1 - CAMPO.x0), cd = (CAMPO.z1 - CAMPO.z0), cz = (CAMPO.z0 + CAMPO.z1) / 2;
        for (let i = 0; i * 1.15 < cw; i++) { g.fillStyle = i % 2 ? '#3f8f3a' : '#4a9a42'; g.fillRect(PX_(CAMPO.x0 + i * 1.15), PY_(CAMPO.z0), Math.min(1.15, cw - i * 1.15) * PPM + 1, cd * PPM); }
        g.strokeStyle = '#f4f0e6'; g.lineWidth = 2; g.strokeRect(PX_(CAMPO.x0) + 1, PY_(CAMPO.z0) + 1, cw * PPM - 2, cd * PPM - 2);
        g.strokeRect(PX_(CAMPO.x0) + 1, PY_(cz - 2.2), 2.2 * PPM, 4.4 * PPM); g.strokeRect(PX_(CAMPO.x0) + 1, PY_(cz - 1.1), 0.9 * PPM, 2.2 * PPM);
        g.beginPath(); g.arc(PX_(CAMPO.x1), PY_(cz), 1.5 * PPM, Math.PI / 2, Math.PI * 1.5); g.stroke();
        g.fillStyle = '#f4f0e6'; g.fillRect(PX_(CAMPO.x0 + 1.6) - 1, PY_(cz) - 1, 3, 3);
        granular(g, w, h, 0.06, rnd);
      }, false));
      const chao = new THREE.Mesh(guardar(new THREE.PlaneGeometry(L, D)), guardar(new THREE.MeshLambertMaterial({ map: tex }))); chao.rotation.x = -Math.PI / 2; grupo.add(chao);
      // paredes (só o lado de dentro), a faixa amarela e o rodapé
      const parede = (x0, z0, x1, z1, cor, ya, yb, dentro) => { const nx = dentro[0], nz = dentro[1]; G.quad([x0, ya, z0], [x1, ya, z1], [x1, yb, z1], [x0, yb, z0], cor, [nx, 0, nz]); };
      const segs = [[-L / 2, -Rr, L / 2, -Rr, [0, 1]], [L / 2, -Rr, L / 2, Rr, [-1, 0]], [L / 2, Rr, -L / 2, Rr, [0, -1]], [-L / 2, Rr, -L / 2, -Rr, [1, 0]]];
      for (const [x0, z0, x1, z1, n] of segs) {
        parede(x0, z0, x1, z1, AZUL, 0, H, n);
        const k = 0.03; parede(x0 + n[0] * k, z0 + n[1] * k, x1 + n[0] * k, z1 + n[1] * k, AMAR, 3.0, 3.22, n);
        const k2 = 0.05; parede(x0 + n[0] * k2, z0 + n[1] * k2, x1 + n[0] * k2, z1 + n[1] * k2, '#0e1a40', 0, 0.16, n);
      }
      const pz = Rr - 0.03;                                               // a porta (parede sul, no meio) e o capacho
      G.quad([0.75, 0, pz], [-0.75, 0, pz], [-0.75, 2.35, pz], [0.75, 2.35, pz], '#e8e2d2', [0, 0, -1]);
      G.quad([0.62, 0, pz - 0.01], [-0.62, 0, pz - 0.01], [-0.62, 2.25, pz - 0.01], [0.62, 2.25, pz - 0.01], '#5d9fc4', [0, 0, -1]);
      G.box(1.6, 0.02, 0.9, '#1b7a3e', 0, 0, Rr - 0.6);
      R.entrada = { x: 0, z: Rr - 1.4, yaw: Math.PI / 2 }; R.saida = { x: 0, z: Rr - 0.9 };
      const ES = R.esportiva = { secoes: {}, olhar: [], campo: CAMPO };
      // as placas penduradas das seções (viradas para a câmera) com os cabos
      const pend = (txt, cor, x, z, w) => { placa(txt, cor, '#ffffff', w || 3.2, 0.62, x, 3.45, z); G.box((w || 3.2) + 0.12, 0.74, 0.05, '#0e1a40', x, 3.08, z - 0.03); for (const sx of [-1, 1]) G.box(0.025, H - 3.8, 0.025, '#c9ced4', x + sx * ((w || 3.2) / 2 - 0.2), 3.8, z - 0.03); };
      // ---- o CAIXA (norte, no meio)
      placa('GOLAÇO ESPORTES', AZUL, AMAR, 6.4, 0.95, 0, 3.75, -Rr + 0.04);
      balcao(0, -Rr + 1.5, 4.4, 0.9, AZUL, AMAR); G.box(0.42, 0.3, 0.36, '#2b3a48', 1.2, 1.06, -Rr + 1.5); G.box(0.3, 0.2, 0.02, '#9ec7dd', 1.2, 1.36, -Rr + 1.62);
      G.box(0.5, 0.26, 0.3, '#f2f2ee', -1.3, 1.06, -Rr + 1.5); G.box(0.52, 0.03, 0.32, AMAR, -1.3, 1.32, -Rr + 1.5);   // as sacolas da loja
      placa('CAIXA', AMAR, AZUL, 1.6, 0.42, 0, 2.55, -Rr + 0.05);
      ES.caixa = { x: 0, z: -Rr + 0.72, yaw: -Math.PI / 2 }; ES.pagar = { x: 0, z: -Rr + 2.6 };
      // ---- CHUTEIRAS (noroeste): prateleiras nas paredes norte e oeste, o banco de provar e o espelho de pé
      const COR_CH = ['#f2c230', '#c8352b', '#1c1c1f', '#f4f4ec', '#3a64b8', '#1f9a4d', '#e8742a', '#d95fa0', '#3fb7b0', '#7a4fb0'];
      const chuteira = (x, y, z, cor, oeste) => { if (oeste) { G.box(0.11, 0.03, 0.3, '#f4f4ec', x, y, z); G.box(0.1, 0.09, 0.28, cor, x, y + 0.03, z); G.box(0.1, 0.08, 0.1, cor, x, y + 0.12, z + 0.09); } else { G.box(0.3, 0.03, 0.11, '#f4f4ec', x, y, z); G.box(0.28, 0.09, 0.1, cor, x, y + 0.03, z); G.box(0.1, 0.08, 0.1, cor, x - 0.09, y + 0.12, z); } };
      for (let n = 0; n < 4; n++) { const y = 0.55 + n * 0.55;                       // a parede oeste: as chuteiras comuns
        G.box(0.34, 0.05, 4.6, '#f4f4ec', -L / 2 + 0.2, y, -6.6); for (let i = 0; i < 10; i++) chuteira(-L / 2 + 0.2, y + 0.05, -8.65 + i * 0.46, COR_CH[(i * 7 + n * 3 + 1) % 10], true); }
      bloq(-L / 2 + 0.2, -6.6, 0.45, 4.7);
      // (7.1.10) a PAREDE PREMIUM (norte): 5 colunas, uma por nível (Pro, Elite, Galáctica, Lendária, Ícone: o preço sobe para a direita),
      //   4 nichos em cada uma (a mais barata embaixo). Os pares de chuteira (com o desenho de verdade) quem põe é o esportiva.js, nos
      //   lugares de R.esportiva.vitrine; o destaque (a mais cara, girando na redoma) fica em R.esportiva.destaque.
      const NIV = (typeof NIVEIS_CHUTEIRA !== 'undefined' && NIVEIS_CHUTEIRA) || [null, { nome: 'Pro', cor: '#B9C2CC' }, { nome: 'Elite', cor: '#3A8AD6' }, { nome: 'Galáctica', cor: '#8A4FD0' }, { nome: 'Lendária', cor: '#D9A92A' }, { nome: 'Ícone', cor: '#7FE3FF' }];
      const escurece = (h, t) => { const n = parseInt(h.slice(1), 16), f = (v) => Math.round(v * (1 - t)); return '#' + ((f(n >> 16 & 255) << 16) | (f(n >> 8 & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0'); };
      const VX0 = -9.6, VW = 0.92, VZ = -Rr + 0.24, PRAT = [0.42, 0.98, 1.54, 2.1];
      ES.vitrine = [];
      G.box(5 * VW + 0.1, 0.16, 0.48, '#0e1a40', VX0 + 2.5 * VW, 0, VZ); G.box(5 * VW + 0.1, 0.14, 0.48, '#0e1a40', VX0 + 2.5 * VW, 2.98, VZ);   // rodapé e coroa do móvel
      for (let c = 0; c < 5; c++) {
        const x = VX0 + VW * (c + 0.5), cor = NIV[c + 1].cor;
        G.box(VW - 0.04, 2.82, 0.04, escurece(cor, 0.62), x, 0.16, -Rr + 0.03);                          // o fundo do nicho, na cor do nível
        G.box(0.04, 2.82, 0.44, '#f4f4ec', x - VW / 2, 0.16, VZ); if (c === 4) G.box(0.04, 2.82, 0.44, '#f4f4ec', x + VW / 2, 0.16, VZ);   // as divisórias
        for (const y of PRAT) {
          G.box(VW - 0.06, 0.035, 0.42, '#f4f4ec', x, y, VZ);                                                // a prateleira
          G.box(VW - 0.1, 0.022, 0.03, cor, x, y + 0.5, VZ + 0.17);                                          // a luz do nicho (filete na cor do nível)
          G.box(0.16, 0.06, 0.012, '#f4f4ec', x, y - 0.075, VZ + 0.21);                                      // a etiqueta de preço
          ES.vitrine.push({ x, y: y + 0.035, z: VZ + 0.02, nivel: c + 1 });
        }
        placa(String(NIV[c + 1].nome).toUpperCase(), escurece(cor, 0.35), '#ffffff', VW - 0.08, 0.24, x, 2.81, -Rr + 0.47);   // o nome do nível no alto
      }
      bloq(VX0 + 2.5 * VW, VZ, 5 * VW + 0.1, 0.5);
      G.box(1.7, 0.1, 0.5, '#8a5a2b', -7.0, 0.38, -6.4); for (const sx of [-1, 1]) G.box(0.08, 0.38, 0.44, '#2a2a2e', -7.0 + sx * 0.75, 0, -6.4); bloq(-7.0, -6.4, 1.7, 0.5);   // o banco
      G.box(0.7, 0.5, 0.06, '#9ec7dd', -5.4, 0.05, -5.0); G.box(0.78, 0.06, 0.1, '#8a5a2b', -5.4, 0, -5.0); G.box(0.78, 0.04, 0.08, '#8a5a2b', -5.4, 0.55, -5.0); bloq(-5.4, -5.0, 0.8, 0.2);   // o espelho de pé
      G.box(0.9, 0.6, 0.6, '#1c1c1f', -8.6, 0, -4.4); G.box(0.92, 0.04, 0.62, '#d9a92a', -8.6, 0.6, -4.4); G.box(0.94, 0.06, 0.64, '#0e1a40', -8.6, 0, -4.4); bloq(-8.6, -4.4, 0.9, 0.6);   // o destaque: a redoma e a chuteira girando vêm do esportiva.js
      ES.destaque = { x: -8.6, y: 0.64, z: -4.4 };
      pend('CHUTEIRAS', SEC.chuteiras[0], -7.3, -9.45);   // (7.1.10) junto da parede, acima da parede premium (pendurado no meio tapava os nichos)
      ES.secoes.chuteiras = { x: -5.6, z: -6.9, yaw: -Math.PI / 2 }; ES.provar = { x: -6.4, z: -5.5 };   // (7.1.10) onde o jogador fica provando (perto do espelho de pé)
      // ---- ROUPAS (nordeste): camisas penduradas na parede norte, duas araras redondas, os manequins e o provador
      const COR_RP = ['#c8352b', '#f2c230', '#1f9a4d', '#f4f4ec', '#3a64b8', '#1c1c1f', '#e8742a', '#7a4fb0', '#3fb7b0', '#d95fa0'];
      const camisa = (x, y, z, cor, k) => { const e = k || 1; G.box(0.46 * e, 0.52 * e, 0.05, cor, x, y, z); for (const sx of [-1, 1]) G.box(0.16 * e, 0.2 * e, 0.05, cor, x + sx * 0.3 * e, y + 0.32 * e, z); G.box(0.14 * e, 0.05, 0.055, '#f4f4ec', x, y + 0.5 * e, z); };
      for (let n = 0; n < 2; n++) { const y = 0.85 + n * 0.95; G.box(4.3, 0.04, 0.04, '#c9ced4', 7.3, y + 0.62, -Rr + 0.16); for (let i = 0; i < 7; i++) camisa(5.45 + i * 0.62, y, -Rr + 0.14, COR_RP[(i * 3 + n * 4) % 10]); }
      bloq(7.3, -Rr + 0.15, 4.4, 0.3);
      for (const [ax, az, k0] of [[6.1, -6.6, 0], [8.3, -5.4, 5]]) {      // as araras redondas
        G.box(0.06, 1.5, 0.06, '#c9ced4', ax, 0, az); G.box(0.5, 0.04, 0.5, '#8c9199', ax, 0, az); G.box(1.0, 0.04, 0.04, '#c9ced4', ax, 1.5, az); G.box(0.04, 0.04, 1.0, '#c9ced4', ax, 1.5, az);
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, cx = ax + Math.cos(a) * 0.42, cz = az + Math.sin(a) * 0.42, c = COR_RP[(i + k0) % 10]; if (Math.abs(Math.cos(a)) > 0.7) G.box(0.07, 0.6, 0.42, c, cx, 0.86, cz); else G.box(0.42, 0.6, 0.07, c, cx, 0.86, cz); }
        bloq(ax, az, 1.05, 1.05); }
      // (7.1.12) os MANEQUINS (só a base aqui): o esportiva.js põe em cada um um boneco sem cabeça vestindo roupas da loja (ES.manequins)
      ES.manequins = [];
      for (const mx of [4.95, 9.45]) { const mz = -3.95; G.box(0.6, 0.12, 0.6, '#f4f4ec', mx, 0, mz); G.box(0.64, 0.03, 0.64, SEC.roupas[0], mx, 0.12, mz); bloq(mx, mz, 0.6, 0.6); ES.manequins.push({ x: mx, y: 0.15, z: mz, yaw: -Math.PI / 2 }); }
      G.box(0.08, 2.3, 1.5, '#f4f4ec', 8.55, 0, -8.4); G.box(1.3, 0.08, 1.5, '#f4f4ec', 9.2, 2.3, -8.4); G.box(1.25, 1.9, 0.05, '#7a4fb0', 9.2, 0.25, -7.66); G.box(1.3, 0.05, 0.05, '#c9ced4', 9.2, 2.18, -7.66); bloq(9.2, -8.4, 1.4, 1.6);   // o provador (a cortina roxa)
      pend('ROUPAS', SEC.roupas[0], 7.2, -7.6);
      ES.secoes.roupas = { x: 4.95, z: -6.4, yaw: -Math.PI / 2 };   // a Kelly fica ao lado da arara (no meio dela ficava dentro das roupas)
      ES.provarRoupa = { x: 6.9, z: -4.6 };                             // onde o jogador prova as roupas do catálogo (de frente para o espelho)
      ES.provador = { x: 9.2, z: -7.05 };                               // na frente da cortina do provador (lá dentro ele troca entre as roupas que já tem)
      // ---- BOLAS (sudoeste): a prateleira da parede oeste, a pirâmide e o cestão
      const COR_BL = ['#f4f4ec', '#f2c230', '#e8742a', '#3fb7b0', '#d95fa0', '#c8352b', '#3a64b8', '#1f9a4d'];
      const geoBola = guardar(new THREE.SphereGeometry(0.15, 10, 8)), matBola = COR_BL.map((c) => guardar(new THREE.MeshLambertMaterial({ color: c })));
      const bola = (x, y, z, k, e) => { const m = new THREE.Mesh(geoBola, matBola[k % matBola.length]); m.position.set(x, y, z); if (e) m.scale.setScalar(e); grupo.add(m); };
      for (let n = 0; n < 4; n++) { const y = 0.5 + n * 0.6; G.box(0.42, 0.05, 4.8, '#f4f4ec', -L / 2 + 0.24, y, 6.6); G.box(0.04, 0.1, 4.8, '#1f8a7a', -L / 2 + 0.44, y + 0.05, 6.6); for (let i = 0; i < 11; i++) bola(-L / 2 + 0.24, y + 0.2, 4.45 + i * 0.43, i * 3 + n * 5); }
      bloq(-L / 2 + 0.24, 6.6, 0.5, 4.9);
      { const bx = -6.3, bz = 5.0; G.box(1.5, 0.3, 1.5, '#f4f4ec', bx, 0, bz); G.box(1.52, 0.04, 1.52, '#1f8a7a', bx, 0.3, bz); let k = 0;
        for (let lv = 0; lv < 3; lv++) { const n = 3 - lv; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) bola(bx + (i - (n - 1) / 2) * 0.32, 0.49 + lv * 0.25, bz + (j - (n - 1) / 2) * 0.32, k++); }
        bloq(bx, bz, 1.5, 1.5); }
      { const bx = -7.6, bz = 8.3; for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) G.box(0.05, 0.9, 0.05, '#c9ced4', bx + sx * 0.6, 0, bz + sz * 0.5); for (const y of [0.25, 0.9]) { G.box(1.25, 0.04, 0.04, '#c9ced4', bx, y, bz - 0.5); G.box(1.25, 0.04, 0.04, '#c9ced4', bx, y, bz + 0.5); G.box(0.04, 0.04, 1.05, '#c9ced4', bx - 0.6, y, bz); G.box(0.04, 0.04, 1.05, '#c9ced4', bx + 0.6, y, bz); }
        for (let i = 0; i < 11; i++) bola(bx + ((i * 37) % 9 - 4) * 0.11, 0.4 + (i % 3) * 0.2, bz + ((i * 53) % 7 - 3) * 0.11, i * 5 + 2); bloq(bx, bz, 1.3, 1.1); }   // o cestão de promoção
      pend('BOLAS', SEC.bolas[0], -7.2, 4.3);
      ES.secoes.bolas = { x: -4.9, z: 6.8, yaw: -Math.PI / 2 };
      // ---- ACESSÓRIOS (sudeste): o painel da parede leste (luvas, caneleiras, bonés, garrafas) e duas gôndolas baixas
      const COR_AC = ['#c8352b', '#f2c230', '#1c1c1f', '#3a64b8', '#1f9a4d', '#f4f4ec', '#e8742a', '#3fb7b0'];
      G.box(0.06, 2.4, 5.0, '#e8e2d2', L / 2 - 0.08, 0.4, 6.6);
      for (let n = 0; n < 4; n++) for (let i = 0; i < 9; i++) { const y = 0.6 + n * 0.55, z = 4.5 + i * 0.52, c = COR_AC[(i * 3 + n * 5) % 8], x = L / 2 - 0.16;
        if (n === 3) { G.box(0.1, 0.12, 0.26, c, x, y, z); G.box(0.16, 0.03, 0.26, c, x - 0.08, y, z); }                              // bonés
        else if (n === 2) { G.box(0.07, 0.3, 0.2, c, x, y - 0.05, z); G.box(0.075, 0.1, 0.22, '#f4f4ec', x, y + 0.05, z); }           // luvas de goleiro
        else if (n === 1) { G.box(0.06, 0.34, 0.14, c, x, y - 0.08, z - 0.09); G.box(0.06, 0.34, 0.14, c, x, y - 0.08, z + 0.09); }   // caneleiras (o par)
        else { G.box(0.11, 0.28, 0.11, c, x - 0.04, y - 0.1, z); G.box(0.07, 0.06, 0.07, '#1c1c1f', x - 0.04, y + 0.18, z); } }       // garrafas
      bloq(L / 2 - 0.15, 6.6, 0.4, 5.1);
      for (const [gx, gz] of [[6.3, 5.1], [6.3, 8.0]]) { G.box(1.8, 0.9, 0.7, '#f4f4ec', gx, 0, gz); G.box(1.84, 0.04, 0.74, '#c89a1a', gx, 0.9, gz); for (let i = 0; i < 5; i++) { const c = COR_AC[(i * 3 + Math.round(gz)) % 8]; G.box(0.22, 0.16, 0.22, c, gx - 0.7 + i * 0.35, 0.94, gz - 0.16); G.box(0.2, 0.1, 0.2, COR_AC[(i + 4) % 8], gx - 0.7 + i * 0.35, 0.94, gz + 0.18); } bloq(gx, gz, 1.8, 0.7); }
      pend('ACESSÓRIOS', SEC.acessorios[0], 7.2, 4.3, 3.6);
      ES.secoes.acessorios = { x: 4.9, z: 6.6, yaw: -Math.PI / 2 };
      // ---- COMEMORAÇÕES (no meio): a trave (ponta oeste do campinho), a placa de LED no lado norte e os refletores
      { const gx = CAMPO.x0 + 0.05, cz = (CAMPO.z0 + CAMPO.z1) / 2, T0 = '#f8f8f4';
        for (const s of [-1, 1]) { G.box(0.1, 1.7, 0.1, T0, gx, 0, cz + s * 1.5); G.box(0.05, 0.05, 0.05, T0, gx - 0.8, 0, cz + s * 1.5); G.box(0.85, 0.04, 0.04, '#d8d8d0', gx - 0.4, 1.7, cz + s * 1.5); }
        G.box(0.1, 0.1, 3.1, T0, gx, 1.7, cz); G.box(0.04, 0.04, 3.0, '#d8d8d0', gx - 0.8, 0, cz);
        for (let i = 0; i < 7; i++) G.box(0.02, 1.7, 0.02, '#e8e8e2', gx - 0.4, 0, cz - 1.5 + i * 0.5);      // a rede (fios)
        bloq(gx - 0.4, cz, 0.9, 3.2);
        placa('COMEMORAÇÕES', '#0e1a40', AMAR, 5.4, 0.62, 0.3, 0.42, CAMPO.z0 - 0.3); G.box(5.6, 0.78, 0.14, '#1c1c1f', 0.3, 0, CAMPO.z0 - 0.38); bloq(0.3, CAMPO.z0 - 0.38, 5.6, 0.2);
        for (const sx of [-1, 1]) { G.box(0.08, 2.1, 0.08, '#8a8f9a', sx * 4.4, 0, CAMPO.z0 - 0.4); G.box(0.5, 0.26, 0.2, '#fff6c8', sx * 4.4, 2.1, CAMPO.z0 - 0.3); bloq(sx * 4.4, CAMPO.z0 - 0.4, 0.2, 0.2); }
        ES.palco = { x0: CAMPO.x0 + 2.0, x1: CAMPO.x1 - 0.6, z: cz, ver: { x: 2.4, z: CAMPO.z1 + 1.0 } };
        ES.secoes.comemoracoes = { x: 3.7, z: CAMPO.z1 + 0.7, yaw: Math.PI * 0.75 }; }
      // os pontos em que os clientes param para olhar ([x, z, para onde olham])
      ES.olhar = [[-7.6, -8.6, Math.PI / 2], [-6.2, -8.6, Math.PI / 2], [-8.7, -7.2, Math.PI], [-8.7, -5.6, Math.PI], [6.6, -8.7, Math.PI / 2], [8.0, -8.7, Math.PI / 2], [7.2, -6.0, 0], [5.0, -5.4, -0.8],
        [-8.6, 5.4, Math.PI], [-8.6, 7.4, Math.PI], [-6.3, 6.4, Math.PI / 2], [-6.3, 8.4, Math.PI], [8.7, 5.6, 0], [8.7, 7.2, 0], [6.3, 6.3, Math.PI / 2], [6.3, 6.8, -Math.PI / 2], [-1.5, 4.4, Math.PI / 2], [1.2, 4.5, Math.PI / 2], [-2.6, -4.2, -Math.PI / 2]];
      const fl = ['#f2c230', '#1b7a3e', '#c8352b', '#f4f4f0'];
      for (let i = 0; i < 5; i++) { const x = -3.0 + i * 1.5; G.box(0.5, 0.64, 0.04, fl[i % 4], x, 3.05 - 0.9, -Rr + 0.08); }   // as flâmulas atrás do caixa
    } else if (nome === 'barbearia') {
      // BARBEARIA DO TONINHO (10 x 8): espelhos e bancada na parede norte, duas cadeiras de barbeiro viradas para eles, banco de espera
      //   na parede oeste, prateleira de produtos e o poste listrado na leste. Quem cuida (Toninho, preços, corte): barbearia.js.
      sala(10, 8, 3.2, '#e9dfc6', '#f2efe6', '#1f1f22', 0.5);
      R.fundo = 0x17120e; R.cam = { dist: 6.4, pitch: 0.8 };
      const zN = -4, MAD = '#5b3a22', OURO = '#c9a24a';
      G.box(9.9, 1.0, 0.04, '#2a3f66', 0, 0, zN + 0.03);                                  // barrado azul nas paredes que a câmera vê
      G.box(0.04, 1.0, 7.9, '#2a3f66', -4.97, 0, 0); G.box(0.04, 1.0, 7.9, '#2a3f66', 4.97, 0, 0);
      placa('BARBEARIA DO TONINHO', '#1c1c1f', '#f4efe2', 4.6, 0.62, 0, 2.82, zN + 0.05);
      // a bancada com os produtos e os dois espelhos (moldura dourada, vidro com um reflexo em diagonal)
      G.box(7.2, 0.9, 0.5, MAD, 0, 0, zN + 0.3, '#3a2616'); G.box(7.3, 0.05, 0.56, '#f4efe2', 0, 0.9, zN + 0.32); bloq(0, zN + 0.3, 7.2, 0.6);
      for (const x of [-2, 2]) {
        G.box(1.5, 1.25, 0.05, OURO, x, 1.15, zN + 0.06); G.box(1.32, 1.08, 0.05, '#a9c9da', x, 1.235, zN + 0.09);
        for (let k = 0; k < 3; k++) G.box(0.09, 0.42, 0.02, '#d8ecf4', x - 0.35 + k * 0.13, 1.55 - k * 0.06, zN + 0.12);
        for (let i = 0; i < 5; i++) G.box(0.09, 0.2 + (i % 2) * 0.08, 0.09, pk(['#2f8a4a', '#c8352b', '#3a64b8', '#f2c230', '#e8e8e0']), x - 0.6 + i * 0.3, 0.95, zN + 0.38);
        G.box(0.32, 0.05, 0.18, '#c9ced4', x + 0.55, 0.95, zN + 0.42); G.box(0.05, 0.05, 0.14, '#1c1c1f', x + 0.4, 0.97, zN + 0.42);   // a máquina e a escova
      }
      // as cadeiras de barbeiro (pé de metal, assento e encosto de couro vermelho, braços, apoio de pé), viradas para o espelho
      const cadeira = (x, z) => {
        G.box(0.62, 0.06, 0.62, '#9aa0a8', x, 0, z); G.box(0.16, 0.36, 0.16, '#c9ced4', x, 0.06, z);
        G.box(0.6, 0.14, 0.58, '#8a1f24', x, 0.42, z); G.box(0.62, 0.05, 0.6, '#c9ced4', x, 0.38, z);
        G.box(0.58, 0.78, 0.12, '#8a1f24', x, 0.56, z + 0.3); G.box(0.32, 0.2, 0.1, '#8a1f24', x, 1.4, z + 0.31); G.box(0.05, 0.22, 0.05, '#c9ced4', x, 1.3, z + 0.31);
        for (const s of [-1, 1]) { G.box(0.08, 0.07, 0.48, '#1c1c1f', x + s * 0.33, 0.78, z + 0.02); G.box(0.05, 0.22, 0.05, '#c9ced4', x + s * 0.33, 0.56, z + 0.2); }
        G.box(0.5, 0.05, 0.16, '#c9ced4', x, 0.16, z - 0.42); G.box(0.05, 0.3, 0.05, '#c9ced4', x, 0.18, z - 0.3);
        bloq(x, z, 0.72, 0.72);
      };
      cadeira(2, -2.4); bloq(-2, -2.4, 0.72, 0.72);                                   // a de corte (x −2) é do barbearia.js: ela GIRA (de frente para a sala na escolha)
      for (let i = 0; i < 9; i++) G.box(0.05 + rnd() * 0.05, 0.012, 0.03 + rnd() * 0.04, pk(['#1c140f', '#3b2416', '#6b4423']), 2 + (rnd() - 0.5) * 1.4, 0.005, -2.3 + (rnd() - 0.5) * 1.2);   // cabelo no chão
      // o banco de espera (oeste), a mesinha com revistas e um vaso
      G.box(0.5, 0.45, 2.6, MAD, -4.62, 0, 1.0); G.box(0.55, 0.06, 2.7, '#8a1f24', -4.6, 0.45, 1.0); G.box(0.1, 0.55, 2.7, '#8a1f24', -4.87, 0.5, 1.0); bloq(-4.62, 1.0, 0.6, 2.7);
      for (const z of [0.15, 1.0, 1.85]) sentar(-4.45, z, 1, 0, 0.51, 'banco');
      G.box(0.6, 0.42, 0.6, MAD, -4.55, 0, 3.0); for (const [dx, c] of [[-0.1, '#c8352b'], [0.12, '#f2c230']]) G.box(0.3, 0.02, 0.22, c, -4.55 + dx, 0.42 + (dx > 0 ? 0.02 : 0), 3.0); bloq(-4.55, 3.0, 0.62, 0.62);
      G.box(0.5, 0.5, 0.5, '#9a6a44', -4.5, 0, -3.4); G.box(0.7, 0.9, 0.7, '#3f8a3a', -4.5, 0.5, -3.4); bloq(-4.5, -3.4, 0.6, 0.6);
      // prateleira de produtos e o POSTE LISTRADO (leste)
      for (const y of [1.2, 1.7]) { G.box(0.35, 0.05, 2.2, MAD, 4.78, y, 1.2); for (let i = 0; i < 6; i++) G.box(0.12, 0.26, 0.12, pk(['#2f8a4a', '#c8352b', '#3a64b8', '#f2c230', '#1c1c1f', '#e8e8e0']), 4.78, y + 0.05, 0.3 + i * 0.36); }
      G.box(0.3, 0.12, 0.3, '#c9ced4', 4.7, 0.9, -2.9); G.box(0.3, 0.12, 0.3, '#c9ced4', 4.7, 2.4, -2.9);
      for (let i = 0; i < 9; i++) G.box(0.2, 0.166, 0.2, ['#c8352b', '#f4f4ec', '#2a64b8'][i % 3], 4.7, 1.02 + i * 0.153, -2.9);
      R.barbearia = {
        cadeira: { x: -2, z: -2.4, fx: 0, fz: -1, h: 0.6 },                         // a cadeira de corte (gira; virada para o espelho = norte)
        toninho: { x: 1.05, z: -1.55, yaw: -Math.PI / 2 },                          // esperando, do lado da outra cadeira, de frente para a porta
        corte: { x: -2.78, z: -2.2, yaw: 0 },                                       // cortando: do lado oeste da cadeira, virado para ela
        quadro: { x: 4.1, z: zN + 0.06 },                                           // o quadro dos preços (na parede norte, depois do espelho)
      };
    } else if (nome === 'casaLucia') {
      // CASA DA LÚCIA (9 x 7): a casa da avó dela. Cozinha no canto noroeste, sala no meio/leste, o canto do Grão na parede leste.
      sala(9, 7, 2.9, '#f3e6cf', '#b88a58', '#a97c4c', 0.42);
      R.fundo = 0x1a120c; R.cam = { dist: 6.2, pitch: 0.8 };
      const zN = -3.5, xO = -4.5, xL = 4.5, MAD = '#6a4428', LATTE = '#c9a27a', MOST = '#d9a441', ROSA = '#c8556a';
      const mats = {}, mt = (c, basico) => mats[c + (basico ? 'b' : '')] || (mats[c + (basico ? 'b' : '')] = guardar(basico ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshLambertMaterial({ color: c })));
      const cil = (r, h, c, x, y, z, n, basico) => { const m = new THREE.Mesh(guardar(new THREE.CylinderGeometry(r, r, h, n || 14)), mt(c, basico)); m.position.set(x, y + h / 2, z); grupo.add(m); return m; };
      const bola = (r, c, x, y, z) => { const m = new THREE.Mesh(guardar(new THREE.SphereGeometry(r, 8, 6)), mt(c)); m.position.set(x, y, z); grupo.add(m); return m; };
      const quadroParede = (tex, w, h, x, y, z, ry) => { const m = new THREE.Mesh(guardar(new THREE.PlaneGeometry(w, h)), guardar(new THREE.MeshLambertMaterial({ map: tex }))); m.position.set(x, y, z); m.rotation.y = ry || 0; grupo.add(m); return m; };
      // barrado cor de café com leite e o friso de madeira (nas paredes que a câmera vê)
      G.box(8.9, 1.0, 0.04, LATTE, 0, 0, zN + 0.03); G.box(8.9, 0.05, 0.07, MAD, 0, 1.0, zN + 0.04);
      for (const x of [xO + 0.03, xL - 0.03]) { G.box(0.04, 1.0, 6.9, LATTE, x, 0, 0); G.box(0.07, 0.05, 6.9, MAD, x, 1.0, 0); }
      // ---- a COZINHA: balcão com tampo de madeira escura, armários claros, prateleiras com canecas
      G.box(3.6, 0.9, 0.6, '#e8d9bd', -2.5, 0, zN + 0.33, '#e8d9bd'); G.box(3.7, 0.06, 0.66, '#5b3a22', -2.5, 0.9, zN + 0.35); bloq(-2.5, zN + 0.33, 3.6, 0.68);
      for (let i = 0; i < 4; i++) { const x = -4.08 + i * 0.9; G.box(0.84, 0.78, 0.02, '#f2e6cc', x + 0.02, 0.06, zN + 0.64); G.box(0.12, 0.03, 0.03, '#8a8a8a', x + 0.3, 0.68, zN + 0.66); }
      const yB = 0.96;                                                                  // em cima do balcão
      // a máquina de espresso (vermelha, com detalhes cromados) e duas xicrinhas
      G.box(0.42, 0.4, 0.36, '#c8352b', -3.85, yB, zN + 0.3); G.box(0.44, 0.04, 0.38, '#c9ced4', -3.85, yB + 0.4, zN + 0.3); G.box(0.12, 0.06, 0.1, '#c9ced4', -3.85, yB + 0.2, zN + 0.52);
      G.box(0.3, 0.02, 0.14, '#3a3a3e', -3.85, yB, zN + 0.55); G.box(0.05, 0.05, 0.05, '#f4f4ec', -3.92, yB + 0.02, zN + 0.55); G.box(0.05, 0.05, 0.05, '#f4f4ec', -3.78, yB + 0.02, zN + 0.55);
      G.box(0.07, 0.07, 0.02, '#e8e8e0', -3.72, yB + 0.28, zN + 0.49); G.box(0.02, 0.1, 0.02, '#1c1c1f', -3.98, yB + 0.24, zN + 0.5);
      // o moedor (com café em grão no funil)
      G.box(0.16, 0.24, 0.18, '#2a2a2e', -3.3, yB, zN + 0.3); G.box(0.13, 0.12, 0.13, '#d8e8ec', -3.3, yB + 0.24, zN + 0.3); G.box(0.11, 0.07, 0.11, '#4a2a14', -3.3, yB + 0.25, zN + 0.3);
      // a BOLEIRA com o bolo de cenoura e cobertura de chocolate (morangos em cima e a cobertura escorrendo)
      cil(0.05, 0.1, '#f4f4ec', -2.6, yB, zN + 0.35, 10); cil(0.19, 0.02, '#f4f4ec', -2.6, yB + 0.1, zN + 0.35, 16);
      cil(0.15, 0.12, '#e8892a', -2.6, yB + 0.12, zN + 0.35, 16); cil(0.153, 0.035, '#3a2012', -2.6, yB + 0.235, zN + 0.35, 16);
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; G.box(0.03, 0.035 + (i % 3) * 0.015, 0.02, '#3a2012', -2.6 + Math.cos(a) * 0.15, yB + 0.2 - (i % 3) * 0.015, zN + 0.35 + Math.sin(a) * 0.15); }
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; G.box(0.035, 0.035, 0.035, '#d4202a', -2.6 + Math.cos(a) * 0.08, yB + 0.27, zN + 0.35 + Math.sin(a) * 0.08); }
      // potes de vidro com café em grão (três alturas)
      for (const [dx, h] of [[-0.13, 0.22], [0, 0.28], [0.13, 0.18]]) { G.box(0.11, h, 0.11, '#cfe2e8', -1.95 + dx, yB, zN + 0.3); G.box(0.1, h * 0.7, 0.1, '#4a2a14', -1.95 + dx, yB + 0.005, zN + 0.3); G.box(0.12, 0.03, 0.12, MAD, -1.95 + dx, yB + h, zN + 0.3); }
      // cupcakes de cobertura rosa na bandejinha
      G.box(0.22, 0.015, 0.2, '#f4f4ec', -0.82, yB, zN + 0.32);
      for (const [dx, dz] of [[-0.05, -0.05], [0.05, -0.05], [-0.05, 0.05], [0.05, 0.05]]) { G.box(0.06, 0.05, 0.06, '#c89a5a', -0.82 + dx, yB + 0.015, zN + 0.32 + dz); G.box(0.065, 0.035, 0.065, '#f4a6c0', -0.82 + dx, yB + 0.065, zN + 0.32 + dz); G.box(0.015, 0.015, 0.015, '#d4202a', -0.82 + dx, yB + 0.1, zN + 0.32 + dz); }
      // prateleiras com canecas coloridas e um pote de biscoito em forma de gato
      for (const y of [1.55, 1.98]) { G.box(3.3, 0.04, 0.24, MAD, -2.5, y, zN + 0.14); for (const x of [-4.0, -1.0]) G.box(0.04, 0.12, 0.2, MAD, x, y - 0.12, zN + 0.12); }
      { const cores = ['#f2f2ee', '#e8742a', '#3fb7b0', '#f2c230', ROSA, '#7a4fb0', '#6cae3e', '#2a3f66'];
        for (let i = 0; i < 8; i++) { const x = -3.95 + i * 0.36; G.box(0.1, 0.11, 0.1, cores[i], x, 1.59, zN + 0.16); G.box(0.02, 0.06, 0.04, cores[i], x + 0.06, 1.61, zN + 0.16); }
        G.box(0.22, 0.2, 0.18, '#f2f2ee', -1.55, 2.02, zN + 0.15); G.box(0.05, 0.06, 0.03, '#f2f2ee', -1.62, 2.22, zN + 0.15); G.box(0.05, 0.06, 0.03, '#f2f2ee', -1.48, 2.22, zN + 0.15);   // o pote-gato
        G.box(0.03, 0.03, 0.01, '#1c1c1f', -1.6, 2.12, zN + 0.245); G.box(0.03, 0.03, 0.01, '#1c1c1f', -1.5, 2.12, zN + 0.245); G.box(0.02, 0.015, 0.01, ROSA, -1.55, 2.08, zN + 0.245);
        for (let i = 0; i < 5; i++) G.box(0.07, 0.17 + (i % 2) * 0.05, 0.13, pk(['#8a2f2a', '#2a3f66', '#c99a3a', '#1f5a3a']), -3.9 + i * 0.09, 2.02, zN + 0.13);   // livros de receita
      }
      placa('BOLO DO DIA: CENOURA', '#2b2b2b', '#f4efe2', 1.7, 0.36, -2.5, 2.48, zN + 0.04);
      // as luminárias pendentes em cima do balcão
      for (const x of [-3.2, -1.8]) { G.box(0.015, 0.45, 0.015, '#1c1c1f', x, 2.45, -2.95); G.box(0.26, 0.16, 0.26, '#2a3f66', x, 2.3, -2.95); G.box(0.16, 0.03, 0.16, '#ffe8b0', x, 2.28, -2.95); }
      // ---- a SALA: o sofá mostarda (de frente para a câmera), almofadas de patinha e a manta
      const SX = 1.5;
      G.box(2.3, 0.3, 0.62, '#b8842e', SX, 0.06, -0.86); for (const [x, z] of [[0.45, -0.6], [2.55, -0.6], [0.45, -1.25], [2.55, -1.25]]) G.box(0.06, 0.06, 0.06, '#3a2616', x, 0, z);
      G.box(0.98, 0.1, 0.5, MOST, 1.02, 0.36, -0.84); G.box(0.98, 0.1, 0.5, MOST, 1.98, 0.36, -0.84);                 // os dois assentos (topo em 0,46)
      G.box(2.3, 0.62, 0.22, MOST, SX, 0.34, -1.19); G.box(2.32, 0.06, 0.24, '#b8842e', SX, 0.96, -1.19);              // o encosto
      for (const x of [0.42, 2.58]) G.box(0.16, 0.6, 0.78, MOST, x, 0.06, -0.9);                                         // os braços
      for (const [x, c] of [[0.66, '#f4efe2'], [2.34, '#f4efe2']]) { G.box(0.34, 0.3, 0.12, c, x, 0.46, -1.02); for (const [a, b] of [[-0.07, 0.06], [0.06, 0.12], [0.0, -0.05]]) G.box(0.04, 0.035, 0.01, '#4a2f1f', x + a, 0.6 + b, -0.955); }
      G.box(0.2, 0.62, 0.5, '#7a9a6a', 2.58, 0.07, -0.95); G.box(0.22, 0.03, 0.52, '#6a8a5a', 2.58, 0.67, -0.95);       // a manta jogada no braço
      bloq(SX, -0.95, 2.4, 0.86);
      // o tapete redondo com patinhas e a mesinha de centro
      cil(1.5, 0.008, '#a8563a', SX, 0.002, 0.2, 22); cil(1.38, 0.008, '#efe2c8', SX, 0.006, 0.2, 22);
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.2, rr = 1.05; const px = SX + Math.cos(a) * rr, pz = 0.2 + Math.sin(a) * rr; G.box(0.09, 0.004, 0.08, '#8a5a3a', px, 0.015, pz); for (const [ox, oz] of [[-0.06, -0.06], [0, -0.08], [0.06, -0.06]]) G.box(0.035, 0.004, 0.035, '#8a5a3a', px + ox, 0.015, pz + oz); }
      G.box(1.1, 0.04, 0.55, '#7a4a2a', SX, 0.38, 0.15); for (const [x, z] of [[-0.5, -0.22], [0.5, -0.22], [-0.5, 0.22], [0.5, 0.22]]) G.box(0.05, 0.38, 0.05, '#5b3a22', SX + x, 0, 0.15 + z);
      G.box(0.18, 0.02, 0.24, '#3fb7b0', SX - 0.42, 0.42, 0.16); G.box(0.12, 0.015, 0.16, '#f2f2ee', SX - 0.42, 0.44, 0.16);   // revista de gatos
      bloq(SX, 0.15, 1.12, 0.57);
      // o abajur de chão (luz quentinha)
      G.box(0.26, 0.03, 0.26, '#2a2a2e', 3.05, 0, -1.15); G.box(0.03, 1.45, 0.03, '#2a2a2e', 3.05, 0.03, -1.15); G.box(0.34, 0.26, 0.34, '#f4e2b8', 3.05, 1.42, -1.15); bloq(3.05, -1.15, 0.3, 0.3);
      { const l = new THREE.PointLight(0xffc888, 0.55, 5.5); l.position.set(3.05, 1.5, -1.15); grupo.add(l); const l2 = new THREE.PointLight(0xffd9a0, 0.35, 7); l2.position.set(-2.5, 2.2, -2.6); grupo.add(l2); }
      // a janela (noite lá fora) com a cortina rosa e um vasinho no parapeito
      G.box(1.7, 1.3, 0.05, '#f4efe2', 1.8, 1.0, zN + 0.04); G.box(1.5, 1.1, 0.05, '#1e2c4a', 1.8, 1.1, zN + 0.06); G.box(0.05, 1.1, 0.06, '#f4efe2', 1.8, 1.1, zN + 0.08); G.box(1.5, 0.05, 0.06, '#f4efe2', 1.8, 1.62, zN + 0.08);
      for (const [x, y] of [[1.25, 1.85], [1.55, 1.95], [2.2, 1.8], [2.35, 2.02], [1.4, 1.45], [2.05, 1.38]]) G.box(0.025, 0.025, 0.01, '#fff6c8', x, y, zN + 0.09);
      G.box(1.86, 0.06, 0.2, '#f4efe2', 1.8, 0.96, zN + 0.12); G.box(0.12, 0.1, 0.12, '#c8682a', 1.25, 1.02, zN + 0.14); G.box(0.16, 0.12, 0.16, '#5a9a44', 1.25, 1.12, zN + 0.14);
      G.box(0.1, 0.09, 0.08, '#1c1c1f', 2.3, 1.02, zN + 0.14); G.box(0.025, 0.04, 0.025, '#1c1c1f', 2.27, 1.11, zN + 0.14); G.box(0.025, 0.04, 0.025, '#1c1c1f', 2.33, 1.11, zN + 0.14);   // um gatinho de enfeite
      for (const s of [-1, 1]) { G.box(0.34, 1.75, 0.06, ROSA, 1.8 + s * 0.98, 0.65, zN + 0.12); G.box(0.36, 0.06, 0.07, '#a8434f', 1.8 + s * 0.98, 1.3, zN + 0.13); }
      G.box(2.4, 0.04, 0.04, '#5b3a22', 1.8, 2.42, zN + 0.12);
      // o relógio de gato (cauda de pêndulo) e a estante com fotos
      G.box(0.22, 0.34, 0.05, '#1c1c1f', 3.55, 1.6, zN + 0.05); G.box(0.16, 0.14, 0.02, '#f4efe2', 3.55, 1.74, zN + 0.08); G.box(0.025, 0.04, 0.02, '#f2c230', 3.5, 1.82, zN + 0.09); G.box(0.025, 0.04, 0.02, '#f2c230', 3.6, 1.82, zN + 0.09);
      G.box(0.05, 0.06, 0.05, '#1c1c1f', 3.48, 1.94, zN + 0.05); G.box(0.05, 0.06, 0.05, '#1c1c1f', 3.62, 1.94, zN + 0.05); G.box(0.03, 0.22, 0.03, '#1c1c1f', 3.55, 1.38, zN + 0.06);
      G.box(1.0, 0.04, 0.24, MAD, -0.05, 1.62, zN + 0.14); G.box(0.2, 0.25, 0.03, '#c99a3a', -0.35, 1.66, zN + 0.1); G.box(0.16, 0.2, 0.02, '#8ab8d8', -0.35, 1.685, zN + 0.12); for (let i = 0; i < 4; i++) G.box(0.06, 0.2, 0.15, pk(['#8a2f2a', '#3fb7b0', '#f2c230', '#7a4fb0']), 0.0 + i * 0.07, 1.66, zN + 0.14);
      G.box(0.14, 0.12, 0.14, '#e8e8e0', 0.32, 1.66, zN + 0.14); G.box(0.22, 0.2, 0.22, '#4f8a3a', 0.32, 1.76, zN + 0.14);
      // ---- o canto do GRÃO (parede leste): arranhador de três andares, caminha, potinhos, novelos e o retrato dele
      const AX = 3.95, AZ = -2.6;
      G.box(0.72, 0.06, 0.72, '#c9b28a', AX, 0, AZ);
      for (const [dx, dz, h] of [[-0.22, -0.22, 1.5], [0.22, 0.18, 1.05], [0.22, -0.22, 0.55]]) { G.box(0.1, h, 0.1, '#d8c39a', AX + dx, 0.06, AZ + dz); for (let y = 0.15; y < h; y += 0.18) G.box(0.12, 0.02, 0.12, '#a88a5a', AX + dx, 0.06 + y, AZ + dz); }
      G.box(0.5, 0.05, 0.5, '#c9b28a', AX + 0.1, 0.6, AZ); G.box(0.46, 0.4, 0.46, '#c9b28a', AX + 0.05, 1.1, AZ + 0.02); G.box(0.2, 0.22, 0.02, '#3a2a1a', AX - 0.05, 1.16, AZ + 0.255);
      G.box(0.5, 0.05, 0.5, '#c9b28a', AX - 0.1, 1.55, AZ - 0.05); G.box(0.5, 0.08, 0.04, '#b89a6a', AX - 0.1, 1.6, AZ + 0.18);
      G.box(0.008, 0.28, 0.008, '#f4efe2', AX + 0.2, 1.27, AZ - 0.28); bola(0.045, '#f4a6c0', AX + 0.2, 1.24, AZ - 0.28);
      bloq(AX, AZ, 0.78, 0.78);
      cil(0.3, 0.06, ROSA, 3.85, 0, 0.95, 16); cil(0.23, 0.07, '#f4c8d8', 3.85, 0.005, 0.95, 16);                       // a caminha (o Grão dorme em y 0,07) · (8.0.12) a borda mais baixa (0,06) e o miolo estufado por cima (0,075): antes os dois topos ficavam no mesmo plano e piscavam
      G.box(0.6, 0.008, 0.36, '#e8d9bd', 4.05, 0, 2.25); cil(0.1, 0.06, '#3a64b8', 4.05, 0.008, 2.12, 12); cil(0.1, 0.06, '#f2c230', 4.05, 0.008, 2.38, 12);
      G.box(0.06, 0.004, 0.03, '#f2f2ee', 4.05, 0.077, 2.12); G.box(0.11, 0.015, 0.11, '#7a4a2a', 4.05, 0.06, 2.12); G.box(0.12, 0.012, 0.12, '#a9d6f0', 4.05, 0.06, 2.38);   // o peixinho no pote, ração e água
      bola(0.07, ROSA, 3.35, 0.07, 1.65); bola(0.06, '#6cae3e', 3.15, 0.06, 1.85); G.box(0.36, 0.006, 0.01, ROSA, 3.0, 0.004, 1.7);   // novelos
      G.box(0.07, 0.05, 0.04, '#9aa0a8', 2.9, 0, 2.35); G.box(0.08, 0.006, 0.006, '#9aa0a8', 2.83, 0.02, 2.35);     // o ratinho de brinquedo
      { const tex = guardar(texCanvas(16, 16, (g) => {                   // o retrato do Grão (pixel art)
          g.fillStyle = '#f4e2b8'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#4a2f1f'; g.fillRect(3, 5, 10, 8); g.fillRect(3, 3, 3, 3); g.fillRect(10, 3, 3, 3);
          g.fillStyle = '#c99a6a'; g.fillRect(6, 10, 4, 3); g.fillStyle = '#8fdc5a'; g.fillRect(5, 7, 2, 2); g.fillRect(9, 7, 2, 2); g.fillStyle = '#101010'; g.fillRect(6, 7, 1, 2); g.fillRect(10, 7, 1, 2);
          g.fillStyle = '#e89aa8'; g.fillRect(7, 10, 2, 1); g.fillStyle = '#f4efe2'; g.fillRect(1, 10, 3, 1); g.fillRect(12, 10, 3, 1); }));
        G.box(0.05, 0.62, 0.62, '#c99a3a', xL - 0.04, 1.35, 0.95); quadroParede(tex, 0.52, 0.52, xL - 0.075, 1.66, 0.95, -Math.PI / 2);
        const pl = guardar(texLetreiro('GRÃO', '#4a2f1f', '#f4efe2', 0.5, 0.14)); quadroParede(pl, 0.5, 0.14, xL - 0.075, 1.22, 0.95, -Math.PI / 2); }
      // ---- a mesa redonda da avó (oeste) com girassóis, as cadeiras, o saco de café e o pôster de xícara
      const MX = -3.0, MZ = -0.9;
      cil(0.06, 0.7, '#3a2616', MX, 0, MZ, 8); cil(0.25, 0.03, '#3a2616', MX, 0, MZ, 12); cil(0.46, 0.04, '#8a5a2b', MX, 0.7, MZ, 18);
      cil(0.05, 0.16, '#d8e8ec', MX, 0.74, MZ, 8); for (let i = 0; i < 3; i++) { const a = i * 2.1; G.box(0.012, 0.22, 0.012, '#4f8a3a', MX + Math.cos(a) * 0.03, 0.86, MZ + Math.sin(a) * 0.03); G.box(0.09, 0.09, 0.03, '#f2c230', MX + Math.cos(a) * 0.06, 1.06, MZ + Math.sin(a) * 0.06); G.box(0.035, 0.035, 0.035, '#5a3a1a', MX + Math.cos(a) * 0.06, 1.087, MZ + Math.sin(a) * 0.06); }
      cadeira(MX, MZ + 0.78, 0, -1, '#8a5a2b'); cadeira(MX, MZ - 0.78, 0, 1, '#8a5a2b');
      bloq(MX, MZ, 0.95, 0.95); bloq(MX, MZ + 0.78, 0.5, 0.5); bloq(MX, MZ - 0.78, 0.5, 0.5);
      G.box(0.46, 0.5, 0.36, '#b89a6a', -4.05, 0, 1.5, '#a8885a'); G.box(0.4, 0.06, 0.3, '#a8885a', -4.05, 0.5, 1.5); G.box(0.2, 0.12, 0.01, '#5a3a1a', -4.05, 0.25, 1.68);
      for (let i = 0; i < 9; i++) G.box(0.025, 0.012, 0.018, '#3a2012', -3.85 + (rnd() - 0.5) * 0.3, 0, 1.75 + (rnd() - 0.5) * 0.3);   // grãos caídos
      bloq(-4.05, 1.5, 0.5, 0.4);
      { const tex = guardar(texCanvas(16, 20, (g) => {                   // pôster: uma xícara fumegando
          g.fillStyle = '#f2c230'; g.fillRect(0, 0, 16, 20); g.fillStyle = '#f4efe2'; g.fillRect(3, 9, 9, 7); g.fillRect(12, 10, 2, 4); g.fillStyle = '#5a3418'; g.fillRect(4, 9, 7, 2);
          g.fillStyle = '#c8352b'; g.fillRect(2, 16, 12, 1); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(5, 3, 1, 4); g.fillRect(8, 2, 1, 5); g.fillRect(6, 6, 1, 1); g.fillRect(9, 6, 1, 1); }));
        G.box(0.05, 0.84, 0.68, '#5b3a22', xO + 0.04, 1.3, -0.9); quadroParede(tex, 0.6, 0.76, xO + 0.075, 1.72, -0.9, Math.PI / 2); }
      // plantas nos cantos
      // (7.6.12) a porta do QUARTO (parede oeste: ela vai dormir por aqui), o FORNO embaixo do balcão (os bolos de domingo) e a CAIXA DE
      //   AREIA do Grão (no canto sudeste). A planta que ficava na frente da porta do quarto foi para o lado da mesa.
      G.box(0.06, 2.12, 0.98, '#5b3a22', xO + 0.035, 0, 2.55); G.box(0.04, 2.02, 0.86, '#8a5a2b', xO + 0.07, 0.04, 2.55); G.box(0.05, 0.05, 0.05, '#d8c070', xO + 0.1, 1.0, 2.2);
      for (const z of [2.24, 2.86]) G.box(0.02, 0.8, 0.3, '#7a4a24', xO + 0.09, 0.25, z);
      G.box(0.82, 0.62, 0.03, '#3a3a3e', -3.16, 0.1, zN + 0.665); G.box(0.62, 0.32, 0.012, '#1a1410', -3.16, 0.2, zN + 0.682); G.box(0.52, 0.03, 0.04, '#c9ced4', -3.16, 0.6, zN + 0.705);
      for (const x of [-3.42, -3.26, -3.06, -2.9]) G.box(0.05, 0.05, 0.03, '#c9ced4', x, 0.66, zN + 0.69);
      G.box(0.52, 0.14, 0.42, '#3a8ab0', 3.15, 0, 3.0); G.box(0.46, 0.006, 0.36, '#e0cfa0', 3.15, 0.14, 3.0); G.box(0.14, 0.02, 0.06, '#f2c230', 3.3, 0.146, 2.86); bloq(3.15, 3.0, 0.52, 0.42);
      for (const [x, z] of [[-0.42, zN + 0.35], [-4.1, 3.18], [4.05, 2.95]]) { G.box(0.3, 0.32, 0.3, '#c8682a', x, 0, z); G.box(0.5, 0.55, 0.5, '#4f8a3a', x, 0.32, z); G.box(0.32, 0.35, 0.32, '#5f9a44', x + 0.05, 0.82, z - 0.03); bloq(x, z, 0.4, 0.4); }
      R.casaLucia = {
        sofaJ: { x: 1.02, z: -0.86 }, sofaL: { x: 1.98, z: -0.86 }, h: 0.46,                // os dois lugares do sofá (de frente para +z)
        colo: { y: 0.6, dz: 0.2 },                                                           // o Grão deitado no colo de quem senta no sofaJ
        mesa: { x: SX, z: 0.15, y: 0.42 },                                                  // o tampo da mesinha de centro
        balcao: { x: -1.45, z: -2.5 },                                                      // onde a Lúcia fica no balcão (a bandeja fica na frente dela)
        caminha: { x: 3.85, z: 0.95, yaw: Math.PI },
        esconde: { x: MX, z: MZ },                                                          // embaixo da mesa redonda (o Grão foge para cá)
        // (7.6.12) a rotina dela fora dos encontros (namoro.js) e a do Grão
        cadeiraMesa: { x: MX, z: MZ + 0.78, h: 0.5, yaw: Math.PI / 2 }, forno: { x: -3.16, z: zN + 1.15 }, quarto: { x: xO + 0.55, z: 2.55 },
        caixaAreia: { x: 3.15, z: 3.0 }, potes: { racao: { x: 4.05, z: 2.12 }, agua: { x: 4.05, z: 2.38 } }, arranhador: { x: AX, z: AZ },
        // os quadros prontos da Lúcia (fimdesemana.js): 6 na parede oeste e 4 na leste, olhando para dentro da sala
        galeria: [[-0.05, 1.32], [0.68, 1.32], [1.41, 1.32], [-0.05, 1.92], [0.68, 1.92], [1.41, 1.92]].map(([z, y]) => ({ x: xO + 0.075, y, z, ry: Math.PI / 2 }))
          .concat([[-1.62, 1.32], [-0.55, 1.32], [-1.62, 1.92], [-0.55, 1.92]].map(([z, y]) => ({ x: xL - 0.075, y, z, ry: -Math.PI / 2 }))),
      };
    } else return null;

    const malha = G.malha(MAT); grupo.add(malha);
    return R;
  }

  window.FutebolJS.registrarFase({ id: 'interiores', nome: 'Interiores', nucleoMinimo: '4.9.4', iniciar: async () => {}, construir, LUGARES });
})();
