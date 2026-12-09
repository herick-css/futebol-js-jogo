/* =====================================================================
   FUTEBOL JS · lojasMetro.js · (8.0.4) AS LOJAS DA CIDADE GRANDE POR DENTRO
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'lojasMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js: construirLoja(A, nome) pergunta M.lojas.construir(A, nome) antes do molde antigo (que fica de reserva
     se este arquivo não vier). A marina (mtPesca) continua no pescamar.js.
   - Antes as seis lojas eram a MESMA caixa de 9 x 6,6 com um balcão no fundo. Agora cada uma tem planta, tamanho e móveis próprios,
     sempre com dois cantos recortados (o contorno não é um retângulo, como nas casas e no CT):
       · ACADEMIA (14 x 10): catracas na entrada, recepção com a prateleira de suplementos, esteiras e bicicletas viradas para as TVs,
         área de pesos com o espelho (halteres, supino, gaiola, árvore de anilhas), gramado funcional (cordas, trenó, caixotes,
         kettlebells), barra com fitas de suspensão, armários com banco e o bebedouro.
       · RESTAURANTE (14 x 10): cozinha aberta atrás do balcão de pratos (fogão com coifa, bancada, geladeira), o caixa no balcão,
         reservados na parede oeste, mesas redondas com luminárias penduradas, balcão de sucos com banquetas, vitrine de doces e o
         púlpito de recepção.
       · LOJA DE ROUPAS (13 x 10): caixa com as sacolas, parede de tênis com o pufe, parede de roupas dobradas, dois provadores com
         cortina, araras, mesa de camisetas, vitrine com manequins, parede de bonés e o expositor de óculos.
       · SALÃO (12 x 9): três bancadas com espelho e cadeira, dois lavatórios, recepção com a prateleira de produtos, mesa de manicure,
         secador de capacete e a sala de espera com sofá.
       · CONCESSIONÁRIA (16 x 11): dois carros em plataformas giratórias e uma moto no pódio, mesas de venda, pneus e capacetes,
         a TV de propaganda, o canto do café e o sofá de espera, os totens de preço.
       · IMOBILIÁRIA (12 x 9): mesas dos corretores, o mural de imóveis, a maquete de prédio na redoma, o mapa da cidade, o arquivo,
         as placas de venda e aluguel, o sofá de espera e o café.
     Os NPCs são poucos de propósito (cada boneco custa umas 5 chamadas de desenho): o atendente (a ação de compra de sempre) e um ou
     dois clientes ou funcionários parados, em pé ou sentados.
   - Coordenadas da sala: x de oeste (-) a leste (+), z de norte (-) a sul (+); a porta é no sul, no meio (x = 0); a câmera olha do sul.
     Nada alto encostado na parede sul (aparece "para fora" na câmera). O corredor da porta (x de -0,8 a 0,8) fica livre até o atendente.
   - C (o que vem do metropole.js): { K, sala, pronto, pxl, PISO, T, dd, mt, VEICULOS, modeloVeiculo, FN, PT, TXatend, semDe }.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const TX = {
    acad: X('ACADEMIA PULSO', 'PULSE GYM', 'GIMNASIO PULSO', 'PALESTRA PULSO', 'SALLE PULSO'), foco: X('FOCO', 'FOCUS', 'FOCO', 'FOCUS', 'FOCUS'), forca: X('FORÇA', 'STRENGTH', 'FUERZA', 'FORZA', 'FORCE'),
    rest: X('RESTAURANTE DA ORLA', 'SEASIDE RESTAURANT', 'RESTAURANTE DE LA COSTA', 'RISTORANTE DEL LUNGOMARE', 'RESTAURANT DU BORD DE MER'), pratos: X('PRATOS DO DIA', 'TODAY’S DISHES', 'PLATOS DEL DÍA', 'PIATTI DEL GIORNO', 'PLATS DU JOUR'), sucos: X('SUCOS', 'JUICES', 'JUGOS', 'SUCCHI', 'JUS'),
    loja: X('GRIFE BRISA', 'BREEZE BOUTIQUE', 'BOUTIQUE BRISA', 'BOUTIQUE BREZZA', 'BOUTIQUE BRISE'), provador: X('PROVADOR', 'FITTING ROOM', 'PROBADOR', 'CAMERINO', 'CABINE'), novidades: X('NOVIDADES', 'NEW IN', 'NOVEDADES', 'NOVITÀ', 'NOUVEAUTÉS'),
    salao: X('SALÃO ESPELHO', 'MIRROR SALON', 'SALÓN ESPEJO', 'SALONE SPECCHIO', 'SALON MIROIR'),
    conc: X('MOTORES DO PORTO', 'HARBOR MOTORS', 'MOTORES DEL PUERTO', 'MOTORI DEL PORTO', 'MOTEURS DU PORT'), ofertas: X('OFERTAS DA SEMANA', 'DEALS OF THE WEEK', 'OFERTAS DE LA SEMANA', 'OFFERTE DELLA SETTIMANA', 'OFFRES DE LA SEMAINE'),
    imob: X('CHAVE CERTA IMÓVEIS', 'RIGHT KEY REALTY', 'INMOBILIARIA LLAVE CIERTA', 'IMMOBILIARE CHIAVE GIUSTA', 'IMMOBILIER BONNE CLÉ'), vende: X('VENDE-SE', 'FOR SALE', 'SE VENDE', 'VENDESI', 'À VENDRE'), aluga: X('ALUGA-SE', 'FOR RENT', 'SE ALQUILA', 'AFFITTASI', 'À LOUER'),
    nChef: X('Cozinheiro', 'Cook', 'Cocinero', 'Cuoco', 'Cuisinier'), nCli: X('Cliente', 'Customer', 'Cliente', 'Cliente', 'Client'), nCab: X('Cabeleireiro', 'Hairdresser', 'Peluquero', 'Parrucchiere', 'Coiffeur'),
    nVend: X('Vendedor', 'Salesperson', 'Vendedor', 'Venditore', 'Vendeur'), nCorr: X('Corretor', 'Real estate agent', 'Agente inmobiliario', 'Agente immobiliare', 'Agent immobilier'), nAluno: X('Aluno da academia', 'Gym member', 'Socio del gimnasio', 'Iscritto alla palestra', 'Membre de la salle'),
  };

  function criar(C) {
    const T = C.T, pxl = C.pxl;
    // ---------------------------------------------------------------- o que toda loja usa
    function abrir(A, nome, o) {
      const k = C.K(), d = C.dd(), noite = d.hora >= 18.6 || d.hora < 5.6, nt = (c, f) => (noite ? k.mistura(c, '#0a1020', f == null ? 0.26 : f) : c);
      const PB = nt(o.baixo), PA = nt(o.alto), FR = nt(o.friso);
      const B = C.sala(A, { W: o.W, D: o.D, H: o.H || 3.2, fundo: 0x10141a, dist: o.dist || 8.4, baixo: PB, alto: PA, friso: FR, porta: o.porta || o.friso, capacho: o.capacho || o.baixo, piso: o.piso(nt) });
      const bx = (w, h, dp, c, x, y, z) => B.box(w, h, dp, c, x, y, z), bq = (x, z, w, dp) => B.bloq(x, z, w, dp), dc = (q) => B.decal(q);
      const { x0, x1, z0, z1 } = B, ESC = '#141a22', CAPA = '#0f131b';
      // os cantos recortados (o mesmo desenho do CT e do hospital): no norte vira um bloco com as duas faces de dentro pintadas; no
      //   sul o piso some e a parede de dentro fica na altura de meia parede (senão tapa a sala na câmera)
      const recorte = (canto, w, dp) => {
        const ex = canto[1] === 'E' ? 1 : -1, norte = canto[0] === 'N', cx = ex > 0 ? x1 - w / 2 : x0 + w / 2, cz = norte ? z0 + dp / 2 : z1 - dp / 2, xi = ex > 0 ? x1 - w : x0 + w, zi = norte ? z0 + dp : z1 - dp, H2 = B.H;
        if (norte) {
          bx(w + 0.06, H2 + 0.08, dp + 0.06, ESC, cx + ex * 0.03, 0, cz - 0.03); bx(w, 1.0, 0.07, PB, cx, 0, zi + 0.035); bx(w, H2 - 1.0, 0.07, PA, cx, 1.0, zi + 0.035); bx(w, 0.04, 0.09, FR, cx, 0.98, zi + 0.045); bx(w, 0.1, 0.09, FR, cx, 0, zi + 0.045);
          bx(0.07, 1.0, dp, PB, xi - ex * 0.035, 0, cz); bx(0.07, H2 - 1.0, dp, PA, xi - ex * 0.035, 1.0, cz); bx(0.09, 0.04, dp, FR, xi - ex * 0.045, 0.98, cz); bx(0.09, 0.1, dp, FR, xi - ex * 0.045, 0, cz);
        } else {
          bx(w + 0.02, 0.03, dp + 0.02, ESC, cx + ex * 0.01, 0, cz + 0.01); bx(0.1, H2 + 0.06, dp + 0.04, CAPA, ex > 0 ? x1 - 0.03 : x0 + 0.03, 0, cz + 0.02); bx(0.1, 1.18, dp, CAPA, xi + ex * 0.06, 0, cz);
          bx(0.07, 1.0, dp, PB, xi - ex * 0.035, 0, cz); bx(0.07, 0.18, dp, PA, xi - ex * 0.035, 1.0, cz); bx(0.2, 0.05, dp, FR, xi + ex * 0.03, 1.18, cz); bx(0.09, 0.1, dp, FR, xi - ex * 0.045, 0, cz); bx(w, 0.12, 0.08, FR, cx, 0, zi + 0.04);
        }
        bq(cx, cz, w + 0.1, dp + 0.1);
      };
      for (const [c, w, dp] of o.cortes) recorte(c, w, dp);
      // cadeira com assento (f = para onde olha); letreiro na parede; luminária pendurada; tapete; o boneco de vitrine
      const cadeira = (x, z, f, cor, cor2, senta) => { k.cadeira(B, x, z, f, cor, cor2); if (senta !== false) B.sentar(x, z, Math.cos(f), -Math.sin(f), 0.5); };
      const letreiro = (lado, c, y, w, h, fundo, cor, txt, mold) => k.quadro(B, lado, c, y, w, h, (g, W, Hh) => { pxl(g, fundo, 0, 0, W, Hh); pxl(g, cor, 0, 0, W, 2); pxl(g, cor, 0, Hh - 2, W, 2); k.texto(g, txt, W / 2, Hh / 2 + 1, Math.round(Math.min(Hh * 0.56, W / Math.max(4, txt.length) * 1.5)), cor); }, { moldura: mold, ppm: 56 });
      const pendente = (x, z, cor) => { bx(0.02, B.H - 2.25, 0.02, '#2a2a2e', x, 2.25, z); bx(0.38, 0.16, 0.38, cor, x, 2.1, z); bx(0.24, 0.02, 0.24, '#fff4c8', x, 2.09, z); };
      return { k, B, bx, bq, dc, nt, noite, x0, x1, z0, z1, cadeira, letreiro, pendente };
    }
    const atendente = (B, nome, o) => B.npc(Object.assign({ congela: true, id: 'mtAt', seed: C.semDe(nome) % 900 + 50, voz: 0, txt: C.TXatend, fn: C.FN[nome], nome: T(C.PT[{ mtAcademia: 'academia', mtRest: 'rest', mtLoja: 'loja', mtSalao: 'salao', mtConc: 'conc', mtImob: 'imob' }[nome]]) }, o));
    const figurante = (B, id, seed, o) => B.npc(Object.assign({ id, seed, voz: 1, congela: true }, o));   // congela: sentado e parado vira 1 malha (de 5 a 7 chamadas a menos por boneco)   // sem ação: só gente no lugar

    // ================================================================ ACADEMIA (14 x 10)
    function academia(A) {
      const L = abrir(A, 'mtAcademia', { W: 14, D: 10, H: 3.4, dist: 8.6, baixo: '#e8742a', alto: '#f0ece4', friso: '#2a2a2e', piso: (nt) => C.PISO.borracha(nt('#34383e'), nt('#454a52')), cortes: [['NO', 2.4, 2.0], ['SE', 2.6, 2.2]] });
      const { k, B, bx, bq, dc, nt, letreiro } = L, LJ = '#e8742a', PR = '#2a2a2e', CZ = '#c9ced4', ESC = '#1c1c1f';
      // ---- as catracas da entrada (o vão do meio fica livre)
      for (const sx of [-1, 1]) { bx(0.3, 0.95, 0.5, '#3a3a40', sx * 1.15, 0, 3.5); bx(0.32, 0.06, 0.52, LJ, sx * 1.15, 0.95, 3.5); bx(0.12, 0.06, 0.02, '#3fd06a', sx * 1.15, 0.99, 3.25); bx(0.4, 0.04, 0.04, CZ, sx * 0.8, 0.82, 3.5); bq(sx * 1.15, 3.5, 0.32, 0.52); bq(sx * 0.8, 3.5, 0.4, 0.06); }
      // ---- a recepção (leste): o balcão, o computador, as coqueteleiras, as toalhas e a prateleira de suplementos atrás
      bx(0.6, 1.0, 2.4, PR, 4.6, 0, 0.6); bx(0.7, 0.05, 2.5, LJ, 4.6, 1.0, 0.6); bx(0.02, 0.3, 2.3, LJ, 4.29, 0.55, 0.6); bq(4.6, 0.6, 0.7, 2.5);
      bx(0.06, 0.32, 0.44, ESC, 4.8, 1.12, -0.1); bx(0.08, 0.08, 0.1, ESC, 4.8, 1.05, -0.1); bx(0.2, 0.02, 0.4, '#3a3a40', 4.55, 1.05, -0.1);
      for (let i = 0; i < 3; i++) { bx(0.1, 0.22, 0.1, ['#3fb7b0', LJ, '#7a4fb0'][i], 4.5, 1.05, 0.6 + i * 0.18); bx(0.1, 0.04, 0.1, '#f4f4f0', 4.5, 1.27, 0.6 + i * 0.18); }
      k.pilha(B, 4.6, 1.05, 1.5, ['#f4f4f0', '#e8742a', '#f4f4f0'], 0.3, 0.4);
      bx(0.04, 2.0, 2.4, '#3a3a40', 6.95, 0, 0.6); for (const s of [-1, 1]) bx(0.45, 2.0, 0.05, '#3a3a40', 6.75, 0, 0.6 + s * 1.18); bx(0.45, 0.05, 2.4, '#3a3a40', 6.75, 2.0, 0.6); bq(6.75, 0.6, 0.47, 2.4);   // estante aberta: os potes ficam à frente do fundo
      for (let n = 0; n < 4; n++) { const y = 0.25 + n * 0.45; bx(0.42, 0.04, 2.36, '#56606c', 6.72, y, 0.6); for (let i = 0; i < 7; i++) { const c = ['#e8742a', '#2a64b8', '#f4f4f0', '#c8352b', '#3fb7b0', '#f2c230', '#7a4fb0'][(i + n * 3) % 7]; bx(0.22, 0.26, 0.22, c, 6.66, y + 0.04, -0.4 + i * 0.33); bx(0.23, 0.05, 0.23, '#1c1c1f', 6.66, y + 0.3, -0.4 + i * 0.33); } }
      bx(0.36, 0.95, 0.36, CZ, 6.75, 0, 2.3); bx(0.3, 0.06, 0.3, '#8a9098', 6.75, 0.95, 2.3); bx(0.26, 0.34, 0.26, '#7ab8e8', 6.75, 1.0, 2.3); bq(6.75, 2.3, 0.38, 0.38);   // o bebedouro com o galão
      atendente(B, 'mtAcademia', { fem: false, x: 5.5, z: 0.6, yaw: OESTE, cores: [ESC, '#2a2a2e', '#f4f4f0', LJ], ax: 3.7, az: 0.6 });
      // ---- as esteiras e as bicicletas (norte), viradas para as TVs, e o remo no canto
      for (const x of [-3.2, -1.8, -0.4, 1.0]) { bx(0.7, 0.22, 1.7, PR, x, 0, -3.6); bx(0.56, 0.02, 1.4, '#56606c', x, 0.22, -3.5); for (const e of [-0.3, 0.3]) bx(0.06, 1.2, 0.06, CZ, x + e, 0, -4.35); bx(0.7, 0.3, 0.1, LJ, x, 1.2, -4.35); bx(0.4, 0.14, 0.02, '#3fb7b0', x, 1.28, -4.29); bq(x, -3.6, 0.72, 1.72); }
      for (const x of [2.5, 3.7]) { bx(0.3, 0.6, 1.0, PR, x, 0, -3.8); bx(0.12, 0.5, 0.5, LJ, x, 0.12, -4.2); bx(0.06, 0.5, 0.06, CZ, x, 0.6, -3.5); bx(0.26, 0.08, 0.32, ESC, x, 1.1, -3.5); bx(0.06, 0.6, 0.06, CZ, x, 0.6, -4.15); bx(0.42, 0.05, 0.05, CZ, x, 1.2, -4.15); bq(x, -3.8, 0.5, 1.1); }
      bx(1.8, 0.16, 0.36, PR, 5.6, 0, -4.3); bx(0.4, 0.1, 0.34, ESC, 5.3, 0.16, -4.3); bx(0.3, 0.4, 0.4, LJ, 6.4, 0.1, -4.3); bx(0.5, 0.04, 0.04, CZ, 6.1, 0.5, -4.3); bq(5.6, -4.3, 1.82, 0.42);
      for (const [c, cor] of [[-2.5, '#1f5a34'], [0.3, '#1f3a6a']]) k.quadro(B, 'N', c, 2.4, 1.3, 0.74, (g, w, h) => { pxl(g, cor, 0, 0, w, h); pxl(g, '#3f8a3a', 2, h * 0.5, w - 4, h * 0.5 - 2); pxl(g, '#f4f4f0', w / 2, h * 0.5, 1, h * 0.5 - 2); pxl(g, '#f4f4f0', 3, 3, w * 0.4, 3); pxl(g, '#f2c230', w * 0.66, h * 0.66, 4, 4); }, { moldura: ESC, ppm: 40 });
      letreiro('N', 5.3, 2.2, 2.4, 0.5, LJ, '#14202e', T(TX.acad));
      // ---- os pesos (oeste): o suporte de halteres com o espelho, o supino, a gaiola e a árvore de anilhas
      bx(0.5, 0.8, 2.8, '#3a3a40', -6.65, 0, -1.0); bx(0.52, 0.04, 2.8, '#56606c', -6.65, 0.4, -1.0); bq(-6.65, -1.0, 0.52, 2.8);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const z = -2.2 + i * 0.46, y = r ? 0.82 : 0.44, cor = ['#c8352b', '#2a64b8', '#3a3a40'][(i + r) % 3]; bx(0.34, 0.05, 0.05, CZ, -6.6, y + 0.06, z); for (const s of [-1, 1]) bx(0.07, 0.16 + i * 0.01, 0.16 + i * 0.01, cor, -6.6 + s * 0.14, y, z); }
      k.quadro(B, 'O', -1.0, 2.0, 2.8, 1.3, (g, w, h) => { pxl(g, '#bcd4e0', 0, 0, w, h); for (let i = 0; i < 5; i++) pxl(g, '#e4f0f6', 8 + i * 22, 3, 4, h - 6); }, { moldura: CZ, ppm: 30 });
      bx(0.36, 0.42, 1.3, PR, -4.6, 0, -1.2); bx(0.34, 0.08, 1.2, LJ, -4.6, 0.42, -1.2); for (const s of [-1, 1]) { bx(0.06, 1.15, 0.06, CZ, -4.6 + s * 0.45, 0, -1.95); bx(0.08, 0.42, 0.42, ESC, -4.6 + s * 0.72, 0.9, -1.95); } bx(1.7, 0.05, 0.05, CZ, -4.6, 1.1, -1.95); bq(-4.6, -1.35, 1.0, 1.5);
      for (const [px, pz] of [[-5.2, 0.8], [-4.0, 0.8], [-5.2, 2.0], [-4.0, 2.0]]) bx(0.08, 2.3, 0.08, '#3a3a40', px, 0, pz); for (const pz of [0.8, 2.0]) bx(1.28, 0.08, 0.08, '#3a3a40', -4.6, 2.22, pz); for (const px of [-5.2, -4.0]) bx(0.08, 0.08, 1.28, '#3a3a40', px, 2.22, 1.4);
      bx(1.9, 0.05, 0.05, CZ, -4.6, 1.4, 1.0); for (const s of [-1, 1]) bx(0.08, 0.46, 0.46, s < 0 ? '#c8352b' : '#2a64b8', -4.6 + s * 0.85, 1.2, 1.0); for (const pz of [0.8, 2.0]) bx(1.2, 0.04, 0.06, CZ, -4.6, 0.7, pz); bq(-4.6, 1.4, 1.3, 1.3);
      k.prisma(B, -6.5, 1.2, 0.3, 0, 0.06, '#3a3a40', 8); bx(0.06, 1.1, 0.06, CZ, -6.5, 0.06, 1.2); for (let i = 0; i < 4; i++) bx(0.42 - i * 0.06, 0.42 - i * 0.06, 0.04, ['#1c1c1f', '#c8352b', '#2a64b8', '#f2c230'][i], -6.5, 0.12 + i * 0.12, 1.2 + (i % 2 ? 0.05 : -0.05)); bq(-6.5, 1.2, 0.6, 0.6);
      // ---- os armários e o banco (sudoeste)
      bx(0.45, 1.9, 1.8, LJ, -6.75, 0, 3.75); for (let i = 0; i < 4; i++) { bx(0.02, 1.8, 0.02, '#b8521a', -6.52, 0.05, 2.95 + i * 0.45); bx(0.02, 0.06, 0.2, ESC, -6.52, 1.45, 3.07 + i * 0.45); bx(0.02, 0.06, 0.06, '#f4f4f0', -6.52, 1.0, 3.25 + i * 0.45); } bq(-6.75, 3.75, 0.47, 1.82);
      bx(0.36, 0.42, 1.4, '#8a5a2b', -5.75, 0, 3.75); bx(0.32, 0.06, 0.26, '#f4f4f0', -5.75, 0.42, 3.3); bq(-5.75, 3.75, 0.38, 1.42); B.sentar(-5.75, 4.1, 1, 0, 0.44);
      k.quadro(B, 'O', 3.75, 2.55, 1.6, 0.5, (g, w, h) => { pxl(g, '#14202e', 0, 0, w, h); k.texto(g, T(TX.forca), w / 2, h / 2 + 1, Math.round(h * 0.56), LJ); }, { ppm: 48 });
      // ---- o gramado funcional (no meio): as cordas com a âncora, o trenó, os caixotes, os kettlebells e a barra com as fitas
      dc({ x: -0.8, y: 0.012, z: -0.5, w: 4.6, h: 3.0, ry: 0, plano: 'h', ppm: 10, d: (g, w, h) => { for (let i = 0; i < 6; i++) pxl(g, nt(i % 2 ? '#3f8a3a' : '#4a9a42', 0.3), Math.round(i * w / 6), 0, Math.ceil(w / 6), h); pxl(g, '#f4f4f0', 0, 0, w, 1); pxl(g, '#f4f4f0', 0, h - 1, w, 1); for (let i = 1; i < 4; i++) pxl(g, '#f4f4f0', Math.round(i * w / 4), 0, 1, h); } });
      bx(0.14, 0.5, 0.4, '#3a3a40', -2.95, 0, -1.6); bq(-2.95, -1.6, 0.16, 0.42); for (const z of [-1.7, -1.5]) bx(2.9, 0.04, 0.05, ESC, -1.45, 0.01, z); bx(0.06, 0.05, 0.3, ESC, 0.05, 0.01, -1.6);
      bx(0.7, 0.12, 0.9, '#c8352b', 1.1, 0, -0.6); for (const s of [-1, 1]) bx(0.06, 0.9, 0.06, CZ, 1.1 + s * 0.25, 0.12, -1.0); bx(0.56, 0.05, 0.05, CZ, 1.1, 0.98, -1.0); bx(0.42, 0.14, 0.42, ESC, 1.1, 0.12, -0.5); bq(1.1, -0.7, 0.72, 0.92);
      for (const [x, h] of [[-2.6, 0.3], [-1.95, 0.45], [-1.3, 0.6]]) { bx(0.56, h, 0.56, '#8a5a2b', x, 0, 0.5); bx(0.5, 0.02, 0.5, '#2a2a2e', x, h, 0.5); } bq(-1.95, 0.5, 1.9, 0.6);
      for (let i = 0; i < 4; i++) { const z = -1.0 + i * 0.3; bx(0.18, 0.18, 0.18, ['#c8352b', '#2a64b8', '#3a3a40', '#f2c230'][i], -2.7, 0, z); bx(0.12, 0.1, 0.04, ESC, -2.7, 0.18, z); } bq(-2.7, -0.55, 0.3, 1.2);
      for (const px of [2.5, 3.9]) bx(0.08, 2.4, 0.08, '#3a3a40', px, 0, -1.6); bx(1.48, 0.08, 0.08, '#3a3a40', 3.2, 2.36, -1.6); for (const px of [2.95, 3.45]) { bx(0.03, 1.2, 0.03, '#f2c230', px, 1.16, -1.6); bx(0.1, 0.1, 0.03, ESC, px, 1.06, -1.6); } for (const px of [2.5, 3.9]) bq(px, -1.6, 0.12, 0.12);
      dc({ x: 3.2, y: 0.011, z: -1.6, w: 1.7, h: 1.2, ry: 0, plano: 'h', ppm: 10, d: (g, w, h) => pxl(g, nt('#1c1c1f'), 0, 0, w, h) });
      // ---- quem está lá: um aluno sentado no supino e outro de frente para o espelho
      figurante(B, 'mtAluno0', 931, { fem: false, x: -4.6, z: -0.85, senta: 0.5, yaw: LESTE, cores: ['#2a64b8', '#2a2a2e', '#f4f4f0', '#1c1c1f'], nome: T(TX.nAluno) });
      figurante(B, 'mtAluno1', 932, { fem: true, x: -5.85, z: -0.2, yaw: OESTE, cores: ['#e86a9a', '#1c1c1f', '#f4f4f0', '#1c1c1f'], nome: T(TX.nAluno) });
      k.luz(B, 0xfff4e0, 0.42, 14, -2.4, 3.0, -1.2); k.luz(B, 0xfff4e0, 0.38, 13, 3.2, 3.0, 0.6);
      return C.pronto(B);
    }

    // ================================================================ RESTAURANTE (14 x 10)
    function restaurante(A) {
      const L = abrir(A, 'mtRest', { W: 14, D: 10, H: 3.2, dist: 8.6, baixo: '#8a3a2a', alto: '#f4ecd8', friso: '#c9a43a', piso: (nt) => C.PISO.madeira(nt('#a87850'), nt('#946a44')), cortes: [['NE', 2.6, 2.2], ['SO', 2.8, 2.4]] });
      const { k, B, bx, bq, dc, nt, cadeira, letreiro, pendente } = L, VH = '#8a3a2a', OU = '#c9a43a', IN = '#c9ced4', CR = '#f4ecd8';
      // ---- a cozinha aberta (norte): o piso de ladrilho, o fogão com a coifa, a bancada de preparo, a pia, a geladeira e a prateleira
      dc({ x: -1.3, y: 0.011, z: -3.85, w: 11.2, h: 2.3, ry: 0, plano: 'h', ppm: 8, d: (g, w, h) => { pxl(g, nt('#e8e4da'), 0, 0, w, h); for (let y = 0; y < h; y += 6) for (let x = (y / 6) % 2 ? 0 : 6; x < w; x += 12) pxl(g, nt('#3a3a40'), x, y, 6, 6); } });
      bx(1.6, 0.9, 0.8, IN, -3.6, 0, -4.55); bx(1.6, 0.04, 0.8, '#2a2a2e', -3.6, 0.9, -4.55); for (const [dx, dz] of [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]]) bx(0.24, 0.02, 0.24, '#5a5a60', -3.6 + dx, 0.94, -4.55 + dz);
      k.prisma(B, -4.0, -4.35, 0.18, 0.95, 1.12, '#8c9199', 8); bx(0.3, 0.03, 0.03, '#2a2a2e', -3.7, 1.08, -4.35); k.prisma(B, -3.2, -4.75, 0.16, 0.95, 1.05, '#2a2a2e', 8); bx(0.2, 0.08, 0.2, '#e8742a', -3.2, 1.0, -4.75);
      bx(1.8, 0.5, 0.9, IN, -3.6, 2.1, -4.5); bx(0.4, 0.6, 0.4, IN, -3.6, 2.6, -4.75); bq(-3.6, -4.55, 1.62, 0.82);
      bx(3.2, 0.9, 0.6, IN, -0.1, 0, -4.65); bx(3.2, 0.05, 0.6, '#d8dce0', -0.1, 0.9, -4.65); bq(-0.1, -4.65, 3.22, 0.62);
      bx(0.5, 0.02, 0.36, '#c9a878', -0.9, 0.95, -4.6); for (let i = 0; i < 4; i++) bx(0.08, 0.06, 0.08, ['#c8352b', '#4f9a3f', '#f2c230', '#e8742a'][i], -1.05 + i * 0.1, 0.97, -4.62); bx(0.12, 0.22, 0.12, '#5a3a22', 0.1, 0.95, -4.8);
      bx(0.6, 0.06, 0.4, '#8c9199', 1.0, 0.92, -4.6); bx(0.04, 0.24, 0.04, IN, 1.0, 0.95, -4.82);
      bx(3.2, 0.04, 0.3, '#6a4428', -0.1, 1.7, -4.85); for (let i = 0; i < 9; i++) bx(0.14, 0.2 + (i % 3) * 0.04, 0.14, ['#f4ecd8', '#c8352b', '#f2c230', '#4f9a3f', '#e8742a'][i % 5], -1.5 + i * 0.35, 1.74, -4.85);
      // o canto da despensa (noroeste da cozinha): a estante de estoque, o freezer, os sacos e a meia porta que fecha a cozinha do lado do salão
      bx(0.04, 1.9, 1.8, '#6a4428', -6.96, 0, -3.9); for (let n = 0; n < 3; n++) { bx(0.42, 0.04, 1.8, '#8a5a3a', -6.75, 0.4 + n * 0.55, -3.9); for (let i = 0; i < 4; i++) bx(0.3, 0.3, 0.32, ['#c9a878', '#e8e2d2', '#c8352b', '#4f9a3f'][(i + n) % 4], -6.72, 0.44 + n * 0.55, -4.55 + i * 0.43); } bq(-6.75, -3.9, 0.46, 1.8);
      bx(1.0, 0.85, 0.65, IN, -5.3, 0, -4.6); bx(0.96, 0.04, 0.6, '#8c9199', -5.3, 0.85, -4.6); bx(0.6, 0.03, 0.03, '#2a2a2e', -5.3, 0.7, -4.27); bq(-5.3, -4.6, 1.02, 0.67);
      for (const [x, z] of [[-6.2, -3.0], [-5.85, -3.05]]) { bx(0.34, 0.44, 0.26, '#e8dcc0', x, 0, z); bx(0.3, 0.04, 0.22, '#c9b890', x, 0.44, z); } bq(-6.0, -3.02, 0.72, 0.3);
      bx(2.55, 0.95, 0.06, VH, -5.72, 0, -2.5); bx(2.6, 0.05, 0.1, OU, -5.72, 0.95, -2.5); bq(-5.72, -2.5, 2.6, 0.08);
      bx(0.7, 1.9, 0.62, IN, 2.5, 0, -4.6); bx(0.02, 1.8, 0.02, '#8c9199', 2.82, 0.05, -4.28); bx(0.03, 0.3, 0.03, '#8c9199', 2.75, 0.9, -4.27); bq(2.5, -4.6, 0.72, 0.64);
      letreiro('N', -0.1, 2.45, 2.4, 0.56, '#24402c', '#f2e8b0', T(TX.pratos), '#6a4428');
      // ---- o balcão de pratos (a meia parede entre a cozinha e o salão), as lâmpadas de aquecer, os pratos prontos e o caixa
      bx(7.8, 1.05, 0.5, VH, -0.5, 0, -2.5); bx(7.9, 0.06, 0.62, OU, -0.5, 1.05, -2.5); bq(-0.5, -2.5, 7.9, 0.62);
      for (const x of [-3.0, -1.6, -0.2]) { bx(0.02, B.H - 1.9, 0.02, '#2a2a2e', x, 1.9, -2.5); bx(0.36, 0.14, 0.2, '#c8352b', x, 1.78, -2.5); bx(0.3, 0.02, 0.14, '#ffb060', x, 1.77, -2.5); bx(0.36, 0.03, 0.3, '#f4f4f0', x, 1.11, -2.5); bx(0.16, 0.05, 0.14, ['#e8742a', '#4f9a3f', '#a8642a'][(x * 2 | 0) & 1 ? 1 : 0], x, 1.14, -2.5); }
      bx(0.4, 0.24, 0.34, '#2a2a2e', 1.4, 1.11, -2.5); bx(0.3, 0.12, 0.02, '#9dffb0', 1.4, 1.24, -2.32); bx(0.2, 0.04, 0.16, '#f4f4f0', 2.2, 1.11, -2.45);
      atendente(B, 'mtRest', { fem: false, x: 1.4, z: -3.3, yaw: SUL, cores: ['#f4f4f0', '#2a2a2e', VH, '#2a2a2e'], ax: 1.4, az: -1.6 });
      figurante(B, 'mtChef', 941, { fem: true, x: -2.4, z: -3.6, yaw: SUL, cores: ['#f4f4f0', '#3a3a40', '#f4f4f0', '#f4f4f0'], nome: T(TX.nChef) });
      // ---- os reservados (oeste): bancos estofados de encosto alto e mesas compridas, com quadros na parede
      for (const tz of [-1.1, 1.3]) {
        bx(1.2, 0.04, 0.7, '#6a4428', -5.9, 0.72, tz); bx(0.08, 0.72, 0.08, '#3a2a1a', -5.9, 0, tz); bx(0.5, 0.04, 0.4, '#3a2a1a', -5.9, 0, tz); bq(-5.9, tz, 1.22, 0.72);
        for (const s of [-1, 1]) { const bz = tz + s * 0.65; bx(1.3, 0.45, 0.5, VH, -5.95, 0, bz); bx(1.3, 0.62, 0.12, '#6a2a1e', -5.95, 0.45, bz + s * 0.22); bq(-5.95, bz, 1.32, 0.52); if (!(tz < 0 && s < 0)) B.sentar(-5.65, bz - s * 0.03, 0, -s, 0.45); }   // só o lugar da ponta (o de dentro não se alcança); o reservado da cliente fica sem
        bx(0.1, 0.06, 0.1, '#f4f4f0', -5.9, 0.76, tz); bx(0.04, 0.1, 0.04, '#4f9a3f', -5.9, 0.82, tz); pendente(-5.9, tz, OU);
        k.quadro(B, 'O', tz, 1.75, 0.8, 0.56, (g, w, h) => { pxl(g, '#8fc8ec', 0, 0, w, h); pxl(g, '#3f8ac8', 0, h * 0.6, w, h * 0.4); pxl(g, '#f2e2c0', 0, h * 0.8, w, h * 0.2); pxl(g, '#f2c230', w * 0.7, h * 0.18, 6, 6); }, { moldura: OU, ppm: 44 });
      }
      // ---- as mesas redondas com toalha e luminária
      for (const [mx, mz] of [[-2.9, -0.6], [2.6, -0.6], [-2.9, 1.8], [2.6, 1.8]]) {
        k.mesaRedonda(B, mx, mz, 0.42, '#f4f0e8'); bx(0.7, 0.012, 0.7, '#c8352b', mx, 0.745, mz); bx(0.5, 0.014, 0.5, '#f4f0e8', mx, 0.746, mz); bx(0.06, 0.1, 0.06, '#f4f4f0', mx - 0.1, 0.76, mz); bx(0.05, 0.08, 0.05, '#2a2a2e', mx + 0.08, 0.76, mz);
        for (const sd of [-1, 1]) cadeira(mx + sd * 0.74, mz, sd > 0 ? OESTE : LESTE, '#6a3a22', VH, !(mx < 0 && mz > 0 && sd < 0) && !(mx > 0 && mz < 0 && sd < 0));   // sem assento: o do cliente e o que fica perto do botão do caixa pendente(mx, mz, VH);
      }
      // ---- o balcão de sucos (leste): as máquinas, a fruteira, as banquetas e a prateleira das garrafas de suco
      bx(0.6, 1.05, 3.6, VH, 5.9, 0, 0); bx(0.7, 0.06, 3.7, OU, 5.9, 1.05, 0); bq(5.9, 0, 0.7, 3.7);
      for (let i = 0; i < 3; i++) { bx(0.18, 0.36, 0.18, ['#e8742a', '#f2c230', '#c8352b'][i], 6.0, 1.11, -1.2 + i * 0.22); bx(0.2, 0.06, 0.2, IN, 6.0, 1.47, -1.2 + i * 0.22); }
      bx(0.36, 0.42, 0.32, '#2a2a2e', 6.0, 1.11, 0.3); bx(0.1, 0.06, 0.08, IN, 5.8, 1.25, 0.3); k.prisma(B, 5.95, 1.1, 0.2, 1.11, 1.19, '#c9a878', 8); for (let i = 0; i < 5; i++) bx(0.1, 0.1, 0.1, ['#c8352b', '#f2c230', '#4f9a3f', '#e8742a', '#7a4fb0'][i], 5.85 + (i % 3) * 0.1, 1.19, 1.05 + Math.floor(i / 3) * 0.1);
      for (const z of [-1.2, -0.4, 0.4, 1.2]) { k.prisma(B, 5.05, z, 0.19, 0.64, 0.72, VH, 8); bx(0.05, 0.64, 0.05, '#2a2a2e', 5.05, 0, z); k.prisma(B, 5.05, z, 0.16, 0, 0.03, '#2a2a2e', 8); bq(5.05, z, 0.3, 0.3); B.sentar(5.05, z, 1, 0, 0.72); }
      bx(0.3, 0.04, 3.0, '#6a4428', 6.82, 1.5, 0); bx(0.3, 0.04, 3.0, '#6a4428', 6.82, 1.95, 0); for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) bx(0.1, 0.26, 0.1, ['#e8742a', '#f2c230', '#4f9a3f', '#c8352b'][(i + r) % 4], 6.82, 1.54 + r * 0.45, -1.3 + i * 0.32);
      letreiro('L', 0, 2.55, 1.6, 0.42, '#24402c', '#f2c230', T(TX.sucos), '#6a4428');
      // ---- a entrada: a vitrine de doces, o púlpito com o cardápio, as plantas e o nome
      bx(1.4, 0.8, 0.6, '#e8e2d2', -2.8, 0, 4.1); bx(1.4, 0.18, 0.02, '#cfe8f4', -2.8, 0.8, 3.81); for (const s of [-1, 1]) bx(0.02, 0.18, 0.6, '#cfe8f4', -2.8 + s * 0.69, 0.8, 4.1); for (const s of [-1, 1]) bx(1.42, 0.03, 0.03, '#c9ced4', -2.8, 0.98, 4.1 + s * 0.29);   // vitrine sem tampa (só os frisos), os doces aparecem de cima
      for (let i = 0; i < 3; i++) { k.prisma(B, -3.25 + i * 0.45, 4.1, 0.16, 0.82, 1.0, ['#f4ecd8', '#8a4a2a', '#e86a9a'][i], 8); bx(0.08, 0.04, 0.08, '#c8352b', -3.25 + i * 0.45, 1.0, 4.1); } bq(-2.8, 4.1, 1.42, 0.62);
      bx(0.5, 1.0, 0.4, '#6a4428', 1.6, 0, 3.9); bx(0.56, 0.04, 0.46, OU, 1.6, 1.0, 3.9); bx(0.3, 0.02, 0.4, '#f4ecd8', 1.6, 1.04, 3.9); bq(1.6, 3.9, 0.56, 0.46);
      k.planta(B, -3.85, 4.4, 1.1); k.planta(B, 3.9, 4.4, 1.2); k.planta(B, 6.5, 2.5, 1.2);
      letreiro('O', -0.1, 2.55, 2.0, 0.42, VH, OU, T(TX.rest), OU);
      // ---- quem está lá: um casal no reservado e alguém numa mesa redonda
      figurante(B, 'mtCli0', 943, { fem: true, x: -6.25, z: -1.78, senta: 0.45, yaw: SUL, cores: ['#7a4fb0', '#2a2a2e', '#f4f4f0', '#3a3a40'], nome: T(TX.nCli) });
      figurante(B, 'mtCli1', 944, { fem: false, x: -3.64, z: 1.8, senta: 0.5, yaw: LESTE, cores: ['#2a64b8', '#3a3a40', '#f4f4f0', '#1c1c1f'], nome: T(TX.nCli) });
      k.luz(B, 0xffe8c8, 0.4, 13, -2.6, 2.8, 0.2); k.luz(B, 0xffe8c8, 0.36, 12, 3.4, 2.8, 0.2);
      return C.pronto(B);
    }

    // ================================================================ LOJA DE ROUPAS (13 x 10)
    function loja(A) {
      const L = abrir(A, 'mtLoja', { W: 13, D: 10, H: 3.2, dist: 8.4, baixo: '#e8a0b8', alto: '#f8f4f0', friso: '#1c1c1f', piso: (nt) => C.PISO.lajota(nt('#d0c9c2'), nt('#b8b0a8')), cortes: [['NO', 2.4, 2.2], ['SE', 2.4, 2.0]] });
      const { k, B, bx, bq, dc, nt, letreiro } = L, RS = '#e86a9a', PT_ = '#1c1c1f', BR = '#f4f4f0', CZ = '#c9ced4';
      const CORES = ['#c8352b', '#2a64b8', '#f2c230', '#1c1c1f', '#e86a9a', '#f4f4f0', '#4f9a3f', '#7a4fb0', '#3fb7b0', '#e8742a'];
      const dobrada = (x, y, z, cores, w, dp) => { cores.forEach((c, i) => { bx(w, 0.055, dp, c, x, y + i * 0.06, z); bx(w * 0.9, 0.012, dp * 0.4, k.escuro(c), x, y + i * 0.06 + 0.055, z - dp * 0.2); }); };   // a pilha de roupa dobrada (o k.pilha é de livro: folhas brancas)
      // ---- o caixa (nordeste): o balcão preto, a máquina, as sacolas, o logo e a prateleira atrás
      bx(2.4, 1.0, 0.6, PT_, 3.8, 0, -3.5); bx(2.5, 0.05, 0.7, RS, 3.8, 1.0, -3.5); bq(3.8, -3.5, 2.5, 0.7);
      bx(0.36, 0.22, 0.3, '#3a3a40', 3.2, 1.05, -3.55); bx(0.12, 0.04, 0.18, '#2a2a2e', 3.6, 1.05, -3.4);
      for (const [x, c] of [[4.3, RS], [4.7, BR]]) { bx(0.3, 0.34, 0.12, c, x, 1.05, -3.45); bx(0.02, 0.12, 0.02, PT_, x - 0.07, 1.39, -3.45); bx(0.02, 0.12, 0.02, PT_, x + 0.07, 1.39, -3.45); bx(0.16, 0.02, 0.02, PT_, x, 1.5, -3.45); }
      bx(2.4, 0.04, 0.32, '#f4ecd8', 3.8, 1.15, -4.84); bx(2.4, 0.04, 0.32, '#f4ecd8', 3.8, 1.55, -4.84); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) bx(0.3, 0.2, 0.26, CORES[(i * 3 + r) % 10], 2.85 + i * 0.38, 1.19 + r * 0.4, -4.84);
      letreiro('N', 3.8, 2.15, 2.6, 0.5, PT_, RS, T(TX.loja));
      atendente(B, 'mtLoja', { fem: true, x: 3.8, z: -4.3, yaw: SUL, cores: [PT_, '#2a2a2e', RS, PT_], ax: 3.8, az: -2.6 });
      // ---- a parede de tênis (leste), com o pufe e o tapetinho para provar
      bx(0.04, 2.1, 4.8, '#e8dcc8', 6.43, 0, 0.2); for (const s of [-1, 1]) bx(0.4, 2.1, 0.06, '#f4ecd8', 6.25, 0, 0.2 + s * 2.37); bx(0.4, 0.06, 4.8, '#f4ecd8', 6.25, 2.1, 0.2); bq(6.25, 0.2, 0.42, 4.82);   // estante aberta: fundo, laterais e tampo
      for (let n = 0; n < 4; n++) { const y = 0.3 + n * 0.48; bx(0.38, 0.03, 4.7, '#d8cfc0', 6.22, y, 0.2); for (let i = 0; i < 5; i++) { const z = -1.9 + i * 1.0, c = CORES[(i + n * 2) % 10]; for (const dz of [-0.07, 0.07]) { bx(0.26, 0.04, 0.1, BR, 6.15, y + 0.03, z + dz); bx(0.22, 0.08, 0.09, c, 6.17, y + 0.07, z + dz); } } }
      bx(0.5, 0.42, 1.2, RS, 5.0, 0, 0.2); bx(0.46, 0.06, 1.16, '#f4ecd8', 5.0, 0.42, 0.2); bq(5.0, 0.2, 0.52, 1.22); B.sentar(5.0, 0.55, 1, 0, 0.48);
      dc({ x: 5.0, y: 0.009, z: 1.5, w: 0.9, h: 0.6, ry: 0, plano: 'h', ppm: 16, d: (g, w, h) => { pxl(g, nt(RS), 0, 0, w, h); pxl(g, '#f4f4f0', 2, 2, w - 4, h - 4); pxl(g, nt(RS), 4, 4, w - 8, h - 8); } });
      // ---- a parede de roupas dobradas (oeste)
      bx(0.04, 2.2, 5.0, '#e8dcc8', -6.43, 0, 0.3); for (const s of [-1, 1]) bx(0.5, 2.2, 0.06, '#f4ecd8', -6.2, 0, 0.3 + s * 2.47); bx(0.5, 0.06, 5.0, '#f4ecd8', -6.2, 2.2, 0.3); bx(0.48, 0.12, 4.9, '#d8cfc0', -6.2, 0, 0.3); bq(-6.2, 0.3, 0.52, 5.02);
      for (let n = 0; n < 3; n++) { const y = 0.45 + n * 0.6; bx(0.48, 0.03, 4.9, '#d8cfc0', -6.18, y, 0.3); for (let i = 0; i < 5; i++) dobrada(-6.15, y + 0.03, -1.6 + i * 0.95, [CORES[(i + n) % 10], CORES[(i + n) % 10], CORES[(i + n + 4) % 10]], 0.34, 0.5); }
      k.quadro(B, 'O', 0.3, 2.62, 2.6, 0.42, (g, w, h) => { pxl(g, RS, 0, 0, w, h); k.texto(g, T(TX.novidades), w / 2, h / 2 + 1, Math.round(h * 0.6), '#f4f4f0'); }, { ppm: 48 });
      // ---- os provadores (norte, a oeste): duas cabines com cortina, banquinho e um cabide
      for (const px of [-3.9, -2.45, -1.0]) { bx(0.08, 2.2, 1.5, '#f4ecd8', px, 0, -4.25); bq(px, -4.25, 0.1, 1.5); }
      for (const [cx, ab] of [[-3.18, 1], [-1.72, 1]]) {   // as cortinas fechadas (ocupados)
        bx(1.4, 0.04, 0.04, CZ, cx, 2.1, -3.52); const cw = 1.34 * ab; bx(cw, 1.9, 0.04, RS, cx - (1.34 - cw) / 2, 0.15, -3.5); for (let i = 0; i < 4; i++) bx(0.02, 1.9, 0.05, '#c8507a', cx - (1.34 - cw) / 2 - cw / 2 + 0.15 + i * cw / 4, 0.15, -3.49);
        bx(0.36, 0.42, 0.36, '#f4ecd8', cx + 0.3, 0, -4.6); bx(0.04, 0.1, 0.04, CZ, cx - 0.3, 1.6, -4.96); bx(0.46, 0.6, 0.04, CORES[(cx * 3 | 0) & 7], cx - 0.3, 0.95, -4.94);
      }
      bq(-3.18, -3.5, 1.4, 0.1); bq(-1.72, -3.5, 1.4, 0.1);
      letreiro('N', -2.45, 2.55, 2.4, 0.4, '#f4ecd8', PT_, T(TX.provador));
      // ---- as araras do meio (camisas numa, calças e jaquetas na outra), a mesa de camisetas, o tapete redondo
      { const ax = -2.6; for (const z of [-1.6, 0.4]) { bx(0.05, 1.55, 0.05, CZ, ax, 0, z); bx(0.4, 0.04, 0.05, CZ, ax, 0, z); } bx(0.04, 0.04, 2.06, CZ, ax, 1.55, -0.6); for (let i = 0; i < 8; i++) { bx(0.5, 0.68, 0.06, CORES[i % 10], ax, 0.82, -1.45 + i * 0.24); bx(0.02, 0.1, 0.02, CZ, ax, 1.5, -1.45 + i * 0.24); } bq(ax, -0.6, 0.52, 2.1); }
      { const az = 0.6; for (const x of [1.6, 3.4]) { bx(0.05, 1.6, 0.05, CZ, x, 0, az); bx(0.05, 0.04, 0.4, CZ, x, 0, az); } bx(1.86, 0.04, 0.04, CZ, 2.5, 1.6, az); for (let i = 0; i < 7; i++) { bx(0.06, i % 2 ? 1.0 : 0.72, 0.48, ['#2a3a5a', '#3a3a40', '#8a5a2b', '#2a64b8'][i % 4], 1.75 + i * 0.25, i % 2 ? 0.55 : 0.84, az); } bq(2.5, az, 1.9, 0.5); }
      dc({ x: -0.2, y: 0.009, z: 0.4, w: 2.4, h: 2.4, ry: 0, plano: 'h', ppm: 12, d: (g, w, h) => { g.fillStyle = nt('#f0c8d6'); g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 1, 0, 7); g.fill(); g.fillStyle = nt(RS); g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 5, 0, 7); g.fill(); g.fillStyle = nt('#f0c8d6'); g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 8, 0, 7); g.fill(); } });
      bx(1.6, 0.04, 0.9, '#f4ecd8', -2.6, 0.76, 2.3); for (const [dx, dz] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]) bx(0.06, 0.76, 0.06, '#c9b8a0', -2.6 + dx, 0, 2.3 + dz); bq(-2.6, 2.3, 1.62, 0.92);
      for (let i = 0; i < 6; i++) dobrada(-3.1 + (i % 3) * 0.5, 0.8, 2.1 + Math.floor(i / 3) * 0.4, [CORES[(i * 3) % 10], CORES[(i * 3) % 10]], 0.36, 0.3);
      // ---- a vitrine da entrada: o tablado e três manequins vestidos, virados para a rua
      bx(2.4, 0.15, 1.0, '#f4ecd8', 2.7, 0, 3.9); bx(2.42, 0.03, 1.02, RS, 2.7, 0.15, 3.9); bq(2.7, 3.9, 2.42, 1.02);
      for (const [mx, c1, c2] of [[1.95, '#c8352b', '#2a3a5a'], [2.7, '#f4f4f0', '#3a3a40'], [3.45, '#2a64b8', '#8a5a2b']]) { bx(0.06, 0.4, 0.06, CZ, mx, 0.18, 3.9); bx(0.32, 0.5, 0.18, c2, mx, 0.58, 3.9); bx(0.44, 0.5, 0.22, c1, mx, 1.08, 3.9); bx(0.08, 0.1, 0.08, '#e8e0d8', mx, 1.58, 3.9); bx(0.2, 0.24, 0.2, '#e8e0d8', mx, 1.68, 3.9); }
      // ---- os bonés na parede norte, o expositor de óculos, o espelho de corpo inteiro e as plantas
      bx(2.0, 1.0, 0.04, '#f4ecd8', 0.8, 1.2, -4.97); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = 0.05 + i * 0.5, y = 1.35 + r * 0.45, c = CORES[(i + r * 5) % 10]; bx(0.03, 0.03, 0.12, CZ, x, y + 0.12, -4.9); bx(0.3, 0.14, 0.24, c, x, y, -4.82); bx(0.28, 0.03, 0.14, c, x, y, -4.64); }
      k.prisma(B, 1.9, -3.4, 0.2, 0, 0.05, '#3a3a40', 8); bx(0.06, 1.4, 0.06, CZ, 1.9, 0.05, -3.4); bx(0.28, 0.8, 0.28, '#f4ecd8', 1.9, 0.6, -3.4); for (let i = 0; i < 4; i++) bx(0.16, 0.04, 0.02, '#1c1c1f', 1.9, 0.75 + i * 0.18, -3.25); bq(1.9, -3.4, 0.4, 0.4);
      k.quadro(B, 'O', 3.2, 1.25, 0.7, 1.7, (g, w, h) => { pxl(g, '#bcd4e0', 0, 0, w, h); pxl(g, '#e4f0f6', 4, 3, 3, h - 6); pxl(g, '#e4f0f6', 10, 3, 2, h - 6); }, { moldura: PT_, ppm: 30 });
      k.planta(B, -5.9, 4.3, 1.2); k.planta(B, -0.5, -3.3, 1.0); k.planta(B, 5.6, -3.9, 1.0);
      figurante(B, 'mtCli0', 951, { fem: true, x: -1.95, z: -0.4, yaw: OESTE, cores: ['#3fb7b0', '#2a3a5a', '#f4f4f0', '#3a3a40'], nome: T(TX.nCli) });
      figurante(B, 'mtCli1', 952, { fem: false, x: 5.0, z: -0.1, senta: 0.48, yaw: LESTE, cores: ['#f2c230', '#2a2a2e', '#f4f4f0', '#c8352b'], nome: T(TX.nCli) });
      k.luz(B, 0xfff4ec, 0.42, 13, -2.2, 2.8, 0); k.luz(B, 0xfff4ec, 0.38, 12, 3.2, 2.8, 0);
      return C.pronto(B);
    }

    // ================================================================ SALÃO (12 x 9)
    function salao(A) {
      const L = abrir(A, 'mtSalao', { W: 12, D: 9, H: 3.0, dist: 7.8, baixo: '#8ad0cc', alto: '#e6ecec', friso: '#2a8a84', piso: (nt) => C.PISO.lajota(nt('#bfc9d0'), nt('#a6b2bc')), cortes: [['NE', 2.2, 2.0], ['SO', 2.4, 2.0]] });
      const { k, B, bx, bq, dc, nt, letreiro } = L, VD = '#2a8a84', PR = '#2a2a2e', BR = '#f4f4f0', CZ = '#c9ced4';
      // ---- as três bancadas (norte): o espelho com as lâmpadas, a bancada com os produtos, a cadeira e o cabelo no chão
      for (const [i, x] of [[0, -3.0], [1, -0.8], [2, 1.4]]) {
        bx(1.2, 0.85, 0.45, BR, x, 0, -4.25); bx(1.24, 0.04, 0.5, VD, x, 0.85, -4.25); for (let j = 0; j < 3; j++) bx(0.08, 0.18 + j * 0.04, 0.08, ['#e86a9a', '#3fb7b0', '#f2c230'][j], x - 0.4 + j * 0.14, 0.89, -4.3); bx(0.3, 0.14, 0.2, '#3a3a40', x + 0.35, 0.89, -4.3); bq(x, -4.25, 1.24, 0.5);
        k.quadro(B, 'N', x, 1.75, 1.0, 1.1, (g, w, h) => { pxl(g, '#2a2a2e', 0, 0, w, h); pxl(g, '#bcd4e0', 5, 5, w - 10, h - 10); pxl(g, '#e4f0f6', 9, 8, 3, h - 16); for (let q = 0; q < 4; q++) { pxl(g, '#fff4c8', 1, 6 + q * (h - 12) / 3, 3, 3); pxl(g, '#fff4c8', w - 4, 6 + q * (h - 12) / 3, 3, 3); } }, { ppm: 40 });
        k.prisma(B, x, -3.0, 0.28, 0, 0.08, '#8c9199', 8); bx(0.1, 0.38, 0.1, CZ, x, 0.08, -3.0); bx(0.6, 0.12, 0.6, PR, x, 0.46, -3.0); bx(0.6, 0.72, 0.1, PR, x, 0.58, -2.72); for (const s of [-1, 1]) bx(0.08, 0.06, 0.5, PR, x + s * 0.3, 0.72, -3.02); bx(0.4, 0.04, 0.2, CZ, x, 0.2, -3.42); bq(x, -3.0, 0.66, 0.72);
        dc({ x, y: 0.01, z: -3.0, w: 1.2, h: 1.1, ry: 0, plano: 'h', ppm: 16, d: (g, w, h) => { for (let q = 0; q < 26; q++) pxl(g, nt(['#3a2a1a', '#6a4428', '#1c140f'][q % 3]), (q * 7 + i * 5) % (w - 2), (q * 11 + i * 3) % (h - 2), 2, 1); } });
      }
      bx(0.4, 0.8, 0.4, BR, 0.3, 0, -3.35); bx(0.42, 0.03, 0.42, VD, 0.3, 0.45, -3.35); for (let j = 0; j < 3; j++) bx(0.06, 0.12, 0.2, ['#3a3a40', CZ, '#e86a9a'][j], 0.18 + j * 0.12, 0.8, -3.35); bq(0.3, -3.35, 0.42, 0.42);   // o carrinho das ferramentas
      letreiro('N', 3.0, 2.2, 1.4, 0.44, VD, BR, T(TX.salao));
      dc({ x: 2.85, y: 1.4, z: -4.463, w: 0.22, h: 1.0, ry: 0, ppm: 48, d: (g, w, h) => { pxl(g, '#f4f4f0', 0, 0, w, h); for (let q = 0; q < 8; q++) { pxl(g, q % 2 ? '#c8352b' : '#2a64b8', 0, q * h / 8, w, h / 16); } } });   // o poste listrado de barbeiro
      // ---- os lavatórios (oeste): a cuba na parede, a cadeira reclinada e a prateleira de toalhas
      for (const z of [-3.2, -1.8]) { bx(0.5, 0.85, 0.6, PR, -5.7, 0, z); bx(0.46, 0.12, 0.5, BR, -5.7, 0.85, z); bx(0.04, 0.18, 0.04, CZ, -5.85, 0.97, z); bx(0.6, 0.45, 0.6, '#1f5f5a', -5.05, 0, z); bx(0.42, 0.3, 0.6, '#1f5f5a', -5.4, 0.45, z); bx(0.2, 0.1, 0.4, '#3a3a40', -5.6, 0.72, z); bq(-5.35, z, 1.3, 0.62); }
      bx(0.3, 0.04, 1.6, BR, -5.85, 1.55, -2.5); for (let i = 0; i < 5; i++) k.prisma(B, -5.85, -3.15 + i * 0.32, 0.1, 1.59, 1.71, ['#8ad0cc', BR, '#e86a9a', BR, '#8ad0cc'][i], 6);
      // ---- a recepção (oeste, mais ao sul): o balcão, a atendente e a prateleira de produtos atrás
      bx(0.55, 1.0, 1.8, BR, -4.3, 0, 0.9); bx(0.62, 0.05, 1.9, VD, -4.3, 1.0, 0.9); bx(0.02, 0.3, 1.7, VD, -4.01, 0.5, 0.9); bx(0.3, 0.2, 0.26, '#3a3a40', -4.35, 1.05, 0.4); bx(0.14, 0.18, 0.14, '#e86a9a', -4.25, 1.05, 1.4); bq(-4.3, 0.9, 0.62, 1.9);
      bx(0.36, 1.9, 1.8, BR, -5.8, 0, 0.9); for (let n = 0; n < 3; n++) { bx(0.34, 0.03, 1.76, '#d8e4e4', -5.78, 0.5 + n * 0.5, 0.9); for (let i = 0; i < 6; i++) bx(0.1, 0.2 + (i % 2) * 0.06, 0.1, ['#3fb7b0', '#e86a9a', '#f2c230', '#7a4fb0', BR, '#e8742a'][(i + n) % 6], -5.75, 0.53 + n * 0.5, 0.2 + i * 0.28); } bq(-5.8, 0.9, 0.38, 1.82);
      atendente(B, 'mtSalao', { fem: true, x: -5.1, z: 0.9, yaw: LESTE, cores: [VD, '#2a2a2e', BR, PR], ax: -3.3, az: 0.9 });
      // ---- a mesa de manicure e o secador de capacete (leste)
      bx(1.0, 0.04, 0.55, BR, 2.8, 0.72, 0.4); for (const [dx, dz] of [[-0.45, -0.22], [0.45, -0.22], [-0.45, 0.22], [0.45, 0.22]]) bx(0.05, 0.72, 0.05, CZ, 2.8 + dx, 0, 0.4 + dz); for (let i = 0; i < 5; i++) bx(0.04, 0.08, 0.04, ['#c8352b', '#e86a9a', '#7a4fb0', '#f2c230', '#2a64b8'][i], 2.5 + i * 0.08, 0.76, 0.3); bx(0.2, 0.02, 0.14, '#f4ecd8', 2.95, 0.76, 0.45); bx(0.04, 0.4, 0.04, CZ, 3.2, 0.76, 0.25); bx(0.16, 0.06, 0.12, VD, 3.12, 1.14, 0.3); bq(2.8, 0.4, 1.02, 0.57);
      L.cadeira(2.8, 1.0, NORTE, VD, BR); L.cadeira(2.8, -0.2, SUL, VD, BR, false);
      bx(0.6, 0.45, 0.6, VD, 5.2, 0, -1.2); bx(0.12, 0.6, 0.6, VD, 5.45, 0.45, -1.2); bx(0.06, 1.6, 0.06, CZ, 5.6, 0, -1.6); bx(0.6, 0.06, 0.06, CZ, 5.35, 1.6, -1.6); bx(0.56, 0.36, 0.56, '#dfe8ec', 5.05, 1.3, -1.2); bx(0.46, 0.04, 0.46, '#c9d3db', 5.05, 1.3, -1.2); bq(5.25, -1.3, 0.8, 0.86); B.sentar(5.2, -1.2, -1, 0, 0.45);
      // ---- a espera (sudeste): o sofá, a mesinha com as revistas, os pôsteres de cortes e a planta
      const lug = k.sofa(B, { x: 5.4, z: 2.4, f: OESTE, len: 1.9, cor: VD, lugares: 2, almofadas: [{ b: 0.5, cor: '#e86a9a' }] }); B.sentar(lug[1].x, lug[1].z, -1, 0, 0.46);   // o outro lugar é de quem espera
      bx(0.5, 0.36, 0.8, '#e8eef0', 3.6, 0, 2.4); bx(0.3, 0.02, 0.22, '#e86a9a', 3.55, 0.36, 2.2); bx(0.26, 0.02, 0.2, '#3fb7b0', 3.63, 0.38, 2.55); bq(3.6, 2.4, 0.52, 0.82);
      for (const [c, cor] of [[1.4, '#6a4428'], [3.3, '#1c140f']]) k.quadro(B, 'L', c, 1.95, 0.7, 0.8, (g, w, h) => { pxl(g, '#dfe8ec', 0, 0, w, h); pxl(g, '#e0b090', w * 0.32, h * 0.3, w * 0.36, h * 0.42); pxl(g, cor, w * 0.26, h * 0.16, w * 0.48, h * 0.18); pxl(g, cor, w * 0.24, h * 0.2, w * 0.1, h * 0.36); pxl(g, VD, w * 0.2, h * 0.76, w * 0.6, h * 0.24); }, { moldura: VD, ppm: 40 });
      k.planta(B, 5.5, 3.95, 1.2); k.planta(B, -3.3, 2.2, 1.0);
      // ---- quem está lá: um cabeleireiro atrás da cadeira 1, uma cliente na cadeira 2 e alguém esperando no sofá
      figurante(B, 'mtCab', 961, { fem: false, x: -1.5, z: -3.0, yaw: LESTE, cores: ['#2a2a2e', '#2a2a2e', BR, VD], nome: T(TX.nCab) });
      figurante(B, 'mtCli0', 962, { fem: true, x: -0.8, z: -3.0, senta: 0.58, yaw: NORTE, cores: ['#e86a9a', '#3a3a40', BR, '#2a2a2e'], nome: T(TX.nCli) });
      figurante(B, 'mtCli1', 963, { fem: false, x: lug[0].x, z: lug[0].z, senta: 0.46, yaw: OESTE, cores: ['#2a64b8', '#3a3a40', BR, '#1c1c1f'], nome: T(TX.nCli) });
      k.luz(B, 0xf4fbff, 0.32, 11, -1.8, 2.7, -1.0); k.luz(B, 0xf4fbff, 0.26, 10, 3.0, 2.7, 1.2);
      return C.pronto(B);
    }

    // ================================================================ CONCESSIONÁRIA (16 x 11)
    function concessionaria(A) {
      const L = abrir(A, 'mtConc', { W: 16, D: 11, H: 3.6, dist: 9.6, baixo: '#b8c8d8', alto: '#e4e8ec', friso: '#2a64b8', piso: (nt) => C.PISO.lajota(nt('#c0c6cc'), nt('#a8b0b8')), cortes: [['NO', 2.8, 2.4], ['SE', 2.8, 2.2]] });
      const { k, B, bx, bq, dc, nt, letreiro, cadeira } = L, AZ = '#2a64b8', PR = '#2a2a2e', BR = '#f4f6f8', CZ = '#c9ced4', m = C.mt(), V = C.VEICULOS;
      // na vitrine: os dois carros mais caros que ele ainda não tem (se já tiver todos, os dois mais caros) e a moto mais cara que falta
      const caros = (tipo) => { const l = V.filter((v) => v.tipo === tipo).sort((a, b) => b.preco - a.preco), f = l.filter((v) => !m.veic[v.id]); return f.concat(l.filter((v) => m.veic[v.id])); };
      const cs = caros('carro'), c1 = cs[0], c2 = cs[1], mo = caros('moto')[0];
      // ---- as plataformas giratórias (o anel de luz) e os carros; a moto no pódio
      const plataforma = (x, z, r) => { k.prisma(B, x, z, r, 0, 0.12, '#3a4048', 20); k.prisma(B, x, z, r + 0.08, 0, 0.04, '#9ec7e8', 20); dc({ x, y: 0.125, z, w: r * 1.7, h: r * 1.7, ry: 0, plano: 'h', ppm: 10, d: (g, w, h) => { g.strokeStyle = '#56606c'; g.lineWidth = 2; for (let q = 1; q < 4; q++) { g.beginPath(); g.arc(w / 2, h / 2, q * w / 8, 0, 7); g.stroke(); } } }); };
      const veic = (Vx, x, z, ry, y) => { try { const md = C.modeloVeiculo(A, Vx, m.veic[Vx.id] || Vx.cor); md.malha.position.set(x, y, z); md.malha.rotation.y = ry; B.grupo.add(md.malha); } catch (e) { console.warn('[Lojas] veículo:', e); } };
      plataforma(-2.8, -0.4, 2.1); veic(c1, -2.8, -0.4, 0.45, 0.12); bq(-2.8, -0.4, 4.5, 3.6);
      plataforma(3.8, 0.8, 2.1); veic(c2, 3.8, 0.8, -0.45, 0.12); bq(3.8, 0.8, 4.5, 3.6);   // o carro girado passa da plataforma em x: o bloqueio acompanha o para-choque
      k.prisma(B, -5.8, 3.3, 1.15, 0, 0.3, '#3a4048', 12); k.prisma(B, -5.8, 3.3, 1.2, 0, 0.05, AZ, 12); veic(mo, -5.8, 3.3, 0.6, 0.3); bq(-5.8, 3.3, 2.1, 2.1);
      // ---- os totens de preço ao lado dos carros
      for (const [x, z] of [[-0.55, 1.9], [1.35, -1.0]]) { bx(0.3, 0.06, 0.3, '#3a4048', x, 0, z); bx(0.06, 1.0, 0.06, CZ, x, 0.06, z); bx(0.4, 0.5, 0.04, AZ, x, 1.06, z); bx(0.34, 0.12, 0.02, '#f2c230', x, 1.3, z + 0.03); bx(0.3, 0.04, 0.02, BR, x, 1.16, z + 0.03); bq(x, z, 0.3, 0.3); }
      // ---- as mesas de venda (norte): o computador, as cadeiras, o quadro das chaves e a TV de propaganda
      for (const dx of [0.4, 3.4]) {
        bx(1.4, 0.04, 0.7, BR, dx, 0.74, -4.3); bx(1.38, 0.7, 0.04, AZ, dx, 0.04, -4.0); for (const s of [-1, 1]) bx(0.04, 0.74, 0.66, CZ, dx + s * 0.66, 0, -4.3); bq(dx, -4.3, 1.42, 0.72);
        bx(0.5, 0.32, 0.04, PR, dx - 0.2, 0.92, -4.5); bx(0.1, 0.14, 0.06, PR, dx - 0.2, 0.78, -4.5); bx(0.36, 0.02, 0.14, '#3a3a40', dx - 0.2, 0.78, -4.25); bx(0.24, 0.02, 0.3, '#ffffff', dx + 0.35, 0.78, -4.3); bx(0.04, 0.12, 0.04, AZ, dx + 0.55, 0.78, -4.45);
        cadeira(dx, -4.95, SUL, PR, '#3a3a40', false); for (const s of [-1, 1]) cadeira(dx + s * 0.35, -3.55, NORTE, AZ, BR, dx < 2);   // na mesa do atendente as cadeiras não têm assento (roubariam o botão dele)
      }
      k.quadro(B, 'N', 5.4, 1.6, 0.8, 0.6, (g, w, h) => { pxl(g, '#6a4428', 0, 0, w, h); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { pxl(g, '#c9ced4', 4 + i * (w - 8) / 5, 4 + r * (h - 6) / 3, 2, 2); pxl(g, ['#c8352b', '#2a64b8', '#f2c230'][(i + r) % 3], 3 + i * (w - 8) / 5, 7 + r * (h - 6) / 3, 4, 3); } }, { moldura: '#3a2a1a', ppm: 44 });
      k.quadro(B, 'N', -3.6, 2.1, 2.4, 1.3, (g, w, h) => { pxl(g, '#14202e', 0, 0, w, h); pxl(g, '#2a64b8', 4, 4, w - 8, h * 0.55); pxl(g, '#3a4048', 4, h * 0.55, w - 8, h * 0.45 - 4); pxl(g, '#c8352b', w * 0.25, h * 0.42, w * 0.5, h * 0.18); pxl(g, '#c8352b', w * 0.35, h * 0.32, w * 0.28, h * 0.12); pxl(g, '#14202e', w * 0.3, h * 0.58, 8, 8); pxl(g, '#14202e', w * 0.64, h * 0.58, 8, 8); k.texto(g, T(TX.ofertas), w / 2, h * 0.2, Math.round(h * 0.1), '#f2c230'); }, { moldura: PR, ppm: 40 });
      letreiro('N', 2.0, 2.4, 4.0, 0.6, AZ, BR, T(TX.conc));
      // a parede leste: o painel de cores de pintura e a estante de peças (rodas, retrovisores, caixas)
      k.quadro(B, 'L', -3.0, 1.75, 1.6, 0.9, (g, w, h) => { pxl(g, '#f4f6f8', 0, 0, w, h); const cs = ['#c8202e', '#e8742a', '#f2c230', '#4f9a3f', '#3fb7b0', '#2a64b8', '#7a4fb0', '#e86a9a', '#f4f4f0', '#1c1c1f']; for (let i = 0; i < 10; i++) { pxl(g, cs[i], 6 + (i % 5) * (w - 12) / 5, 8 + Math.floor(i / 5) * (h - 14) / 2, (w - 12) / 5 - 4, (h - 14) / 2 - 6); } }, { moldura: PR, ppm: 40 });
      bx(0.04, 1.6, 1.8, '#3a4048', 7.96, 0, 0.9); for (let n = 0; n < 3; n++) { bx(0.4, 0.04, 1.8, '#56606c', 7.78, 0.35 + n * 0.5, 0.9); for (let i = 0; i < 3; i++) { if (n === 0) k.prisma(B, 7.75, 0.4 + i * 0.6, 0.18, 0.39, 0.47, '#1c1c1f', 8); else bx(0.26, 0.22, 0.34, n === 1 ? '#c9ced4' : '#2a64b8', 7.75, 0.39 + n * 0.5, 0.35 + i * 0.55); } } bq(7.78, 0.9, 0.44, 1.8);
      atendente(B, 'mtConc', { fem: false, x: 3.4, z: -4.95, senta: 0.5, yaw: SUL, cores: [AZ, '#2a2a2e', BR, PR], ax: 3.4, az: -2.9 });
      figurante(B, 'mtVend', 971, { fem: true, x: 0.4, z: -4.95, senta: 0.5, yaw: SUL, cores: [AZ, '#2a2a2e', BR, PR], nome: T(TX.nVend) });
      // ---- os pneus e os capacetes (oeste)
      for (let s = 0; s < 3; s++) for (let i = 0; i < 4; i++) { const z = -2.3 + s * 0.8; k.prisma(B, -7.5, z, 0.32, i * 0.22, i * 0.22 + 0.2, '#1c1c1f', 10); k.prisma(B, -7.5, z, 0.16, i * 0.22 + 0.2, i * 0.22 + 0.21, '#8c9199', 8); } bq(-7.5, -1.5, 0.66, 2.3);
      bx(0.36, 0.04, 1.4, BR, -7.8, 1.2, 1.2); for (let i = 0; i < 3; i++) { const z = 0.7 + i * 0.5, c = ['#c8352b', '#1c1c1f', '#f2c230'][i]; bx(0.3, 0.28, 0.3, c, -7.78, 1.24, z); bx(0.06, 0.12, 0.22, '#2a3a4a', -7.62, 1.32, z); }
      // ---- a espera (sul, a oeste da porta): o sofá, a mesinha e a planta; o café (sul, a leste)
      const lug = k.sofa(B, { x: -2.6, z: 4.85, f: NORTE, len: 2.0, cor: AZ, lugares: 2 }); for (const q of lug) B.sentar(q.x, q.z, 0, -1, 0.46);
      bx(0.9, 0.36, 0.5, BR, -2.6, 0, 3.0); bx(0.3, 0.02, 0.22, AZ, -2.75, 0.36, 3.0); bx(0.1, 0.1, 0.1, '#f2c230', -2.3, 0.36, 3.0); bq(-2.6, 3.0, 0.92, 0.52);
      bx(1.6, 0.95, 0.5, PR, 3.2, 0, 5.0); bx(1.66, 0.04, 0.56, BR, 3.2, 0.95, 5.0); bx(0.3, 0.4, 0.3, '#3a3a40', 2.75, 0.99, 5.0); bx(0.12, 0.06, 0.1, CZ, 2.75, 1.1, 4.82); for (let i = 0; i < 4; i++) bx(0.08, 0.1, 0.08, BR, 3.2 + i * 0.14, 0.99, 4.95); k.prisma(B, 3.85, 5.0, 0.14, 0.99, 1.4, '#7ab8e8', 8); bq(3.2, 5.0, 1.66, 0.56);
      k.planta(B, 7.4, -1.8, 1.3); k.planta(B, -7.4, 4.9, 1.1);   // nada no vão entre os pneus e o pódio (fecharia o canto de trás)
      figurante(B, 'mtCli0', 972, { fem: false, x: -0.4, z: -2.7, yaw: OESTE, cores: ['#f2c230', '#2a3a5a', BR, '#3a3a40'], nome: T(TX.nCli) });
      k.luz(B, 0xf4f8ff, 0.44, 16, -3.4, 3.2, -0.4); k.luz(B, 0xf4f8ff, 0.4, 15, 3.8, 3.2, 0.6);
      return C.pronto(B);
    }

    // ================================================================ IMOBILIÁRIA (12 x 9)
    function imobiliaria(A) {
      const L = abrir(A, 'mtImob', { W: 12, D: 9, H: 3.0, dist: 7.8, baixo: '#f2d890', alto: '#f8f4e8', friso: '#b88a10', piso: (nt) => C.PISO.madeira(nt('#b89068'), nt('#a47e58')), cortes: [['NE', 2.2, 1.8], ['SO', 2.2, 2.0]] });
      const { k, B, bx, bq, dc, nt, letreiro, cadeira } = L, OU = '#b88a10', MD = '#6a4428', BR = '#f8f4e8', PR = '#2a2a2e', CZ = '#c9ced4';
      // ---- as mesas dos corretores (norte): a da atendente no meio, a do corretor a oeste
      for (const dx of [0, -3.4]) {
        bx(1.5, 0.04, 0.75, '#8a5a2b', dx, 0.74, -3.0); bx(1.48, 0.7, 0.04, MD, dx, 0.04, -2.66); for (const s of [-1, 1]) bx(0.04, 0.74, 0.7, MD, dx + s * 0.72, 0, -3.0); bq(dx, -3.0, 1.52, 0.77);
        bx(0.5, 0.32, 0.04, PR, dx - 0.25, 0.92, -3.2); bx(0.1, 0.14, 0.06, PR, dx - 0.25, 0.78, -3.2); bx(0.36, 0.02, 0.14, '#3a3a40', dx - 0.25, 0.78, -2.95); for (let i = 0; i < 3; i++) bx(0.24, 0.02, 0.32, '#ffffff', dx + 0.38, 0.78 + i * 0.02, -3.0); bx(0.3, 0.06, 0.06, OU, dx + 0.1, 0.78, -2.72); bx(0.06, 0.12, 0.06, '#2a64b8', dx + 0.62, 0.78, -3.2);
        cadeira(dx, -3.75, SUL, PR, '#3a3a40', false); cadeira(dx - 0.4, -2.2, NORTE, OU, BR, false); cadeira(dx + 0.4, -2.2, NORTE, OU, BR, dx < 0);
      }
      k.quadro(B, 'N', 2.2, 1.55, 0.8, 0.7, (g, w, h) => { pxl(g, '#6a4428', 0, 0, w, h); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { pxl(g, '#c9ced4', 5 + i * (w - 10) / 5, 5 + r * (h - 6) / 3, 2, 2); pxl(g, '#f2c230', 4 + i * (w - 10) / 5, 8 + r * (h - 6) / 3, 4, 5); } }, { moldura: '#3a2a1a', ppm: 44 });   // o quadro das chaves
      k.quadro(B, 'N', -1.7, 2.3, 0.44, 0.44, (g, w, h) => { g.fillStyle = '#f8f4e8'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 1, 0, 7); g.fill(); g.strokeStyle = '#2a2a2e'; g.lineWidth = 2; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, h * 0.2); g.moveTo(w / 2, h / 2); g.lineTo(w * 0.72, h / 2); g.stroke(); }, { ppm: 48 });   // o relógio
      letreiro('N', 0.2, 2.2, 2.6, 0.48, OU, '#2a2a2e', T(TX.imob));
      atendente(B, 'mtImob', { fem: true, x: 0, z: -3.75, senta: 0.5, yaw: SUL, cores: [OU, '#2a2a2e', BR, PR], ax: 0, az: -1.55 });
      figurante(B, 'mtCorr', 981, { fem: false, x: -3.4, z: -3.75, senta: 0.5, yaw: SUL, cores: ['#2a3a5a', '#2a2a2e', BR, PR], nome: T(TX.nCorr) });
      figurante(B, 'mtCli0', 982, { fem: true, x: -3.8, z: -2.2, senta: 0.5, yaw: NORTE, cores: ['#7a4fb0', '#3a3a40', BR, '#3a3a40'], nome: T(TX.nCli) });
      // ---- o arquivo (noroeste) e as placas de venda e aluguel encostadas
      for (const z of [-4.1, -3.45]) { bx(0.55, 1.3, 0.6, '#8c9199', -5.7, 0, z); for (let i = 0; i < 3; i++) { bx(0.02, 0.36, 0.54, '#aeb4bc', -5.42, 0.08 + i * 0.42, z); bx(0.03, 0.04, 0.16, '#5a6068', -5.4, 0.3 + i * 0.42, z); } } bq(-5.7, -3.78, 0.57, 1.26);
      for (const [z, ch, cor] of [[-2.4, 'vende', '#c8352b'], [-1.95, 'aluga', '#2a64b8']]) { bx(0.04, 0.6, 0.5, BR, -5.92, 0.02, z); bq(-5.92, z, 0.08, 0.5); dc({ x: -5.895, y: 0.32, z, w: 0.46, h: 0.56, ry: Math.PI / 2, ppm: 64, d: (g, w, h) => { pxl(g, '#f8f4e8', 0, 0, w, h); pxl(g, cor, 0, 0, w, h * 0.4); k.texto(g, T(TX[ch]), w / 2, h * 0.2, Math.round(Math.min(h * 0.18, w / 6)), '#f8f4e8'); pxl(g, '#2a2a2e', 4, h * 0.55, w - 8, 2); pxl(g, '#2a2a2e', 4, h * 0.7, w * 0.6, 2); } }); }
      // ---- o mural de imóveis (leste): seis casas com o preço
      k.quadro(B, 'L', -0.2, 1.6, 3.8, 1.16, (g, w, h) => {
        pxl(g, '#e8dcc0', 0, 0, w, h);
        for (let i = 0; i < 6; i++) { const cw = (w - 16) / 3, ch = (h - 12) / 2, x = 4 + (i % 3) * (cw + 4), y = 4 + Math.floor(i / 2 / 1.5) * 0, yy = 4 + Math.floor(i / 3) * (ch + 4);
          pxl(g, '#f8f4e8', x, yy, cw, ch); pxl(g, '#8fc8ec', x + 2, yy + 2, cw - 4, ch * 0.5); pxl(g, '#5aa848', x + 2, yy + ch * 0.5, cw - 4, ch * 0.18); const cor = ['#f2e2c0', '#d8a080', '#c9b38c', '#e8e0d0', '#f2c230', '#c8d8e0'][i];
          pxl(g, cor, x + cw * 0.25, yy + ch * 0.28, cw * 0.5, ch * 0.34); pxl(g, ['#c8552b', '#5a6a7a', '#8a5a3a'][i % 3], x + cw * 0.2, yy + ch * 0.2, cw * 0.6, ch * 0.1); pxl(g, '#2a2a2e', x + cw * 0.45, yy + ch * 0.44, cw * 0.1, ch * 0.18);
          pxl(g, i % 2 ? '#2a64b8' : '#c8352b', x + 2, yy + ch * 0.74, cw - 4, ch * 0.2); pxl(g, '#f8f4e8', x + 6, yy + ch * 0.8, cw * 0.5, 2); }
      }, { moldura: OU, ppm: 40 });
      // ---- a maquete do prédio na redoma (no meio, a leste do corredor)
      bx(1.4, 0.8, 1.0, MD, 3.0, 0, 0.6); bx(1.44, 0.04, 1.04, OU, 3.0, 0.8, 0.6); bx(1.2, 0.03, 0.8, '#5aa848', 3.0, 0.84, 0.6); bq(3.0, 0.6, 1.44, 1.04);
      for (const [dx, dz, h, c] of [[-0.25, -0.1, 0.62, '#dfe6ec'], [0.15, -0.15, 0.42, '#c9b38c'], [0.3, 0.2, 0.26, '#e8e0d0'], [-0.3, 0.25, 0.2, '#d8a080']]) { bx(0.26, h, 0.26, c, 3.0 + dx, 0.87, 0.6 + dz); bx(0.28, 0.02, 0.28, '#5a6a7a', 3.0 + dx, 0.87 + h, 0.6 + dz); }
      for (const [dx, dz] of [[-0.48, -0.28], [0.48, 0.3], [0.48, -0.3]]) { bx(0.03, 0.06, 0.03, '#6a4428', 3.0 + dx, 0.87, 0.6 + dz); bx(0.09, 0.09, 0.09, '#3f8a3a', 3.0 + dx, 0.93, 0.6 + dz); }
      for (const s of [-1, 1]) { bx(0.02, 0.5, 0.82, '#cfe8f4', 3.0 + s * 0.61, 0.84, 0.6); bx(1.24, 0.5, 0.02, '#cfe8f4', 3.0, 0.84, 0.6 + s * 0.41); }   // a redoma é baixa e sem tampa (o vidro opaco esconderia a maquete)
      // ---- a espera (oeste): o sofá, a mesinha, o tapete e o mapa da cidade com os alfinetes
      k.tapete(B, -4.4, 0.9, 2.2, 1.8, (g, w, h) => { pxl(g, nt('#c8552b'), 0, 0, w, h); pxl(g, nt('#f2d890'), 3, 3, w - 6, h - 6); pxl(g, nt('#c8552b'), 6, 6, w - 12, h - 12); }, 20);
      const lug = k.sofa(B, { x: -5.35, z: 0.9, f: LESTE, len: 1.9, cor: '#8a5a2b', lugares: 2, almofadas: [{ b: -0.5, cor: OU }] }); for (const q of lug) B.sentar(q.x, q.z, 1, 0, 0.46);
      bx(0.5, 0.36, 0.8, MD, -3.5, 0, 0.9); bx(0.3, 0.02, 0.24, '#f8f4e8', -3.55, 0.36, 0.7); bx(0.14, 0.08, 0.14, '#3f8a3a', -3.45, 0.36, 1.1); bq(-3.5, 0.9, 0.52, 0.82);
      k.quadro(B, 'O', 0.9, 1.95, 2.4, 1.1, (g, w, h) => { pxl(g, '#e8e2c8', 0, 0, w, h); pxl(g, '#8fc8ec', 0, h * 0.72, w, h * 0.28); for (let i = 1; i < 6; i++) pxl(g, '#ffffff', i * w / 6, 0, 2, h * 0.72); for (let i = 1; i < 3; i++) pxl(g, '#ffffff', 0, i * h / 3.6, w, 2); for (const [px, py] of [[0.22, 0.3], [0.5, 0.18], [0.7, 0.5], [0.36, 0.6]]) { pxl(g, '#c8352b', px * w, py * h, 4, 4); pxl(g, '#2a2a2e', px * w + 1, py * h + 4, 1, 3); } pxl(g, '#5aa848', w * 0.56, h * 0.3, w * 0.1, h * 0.14); }, { moldura: OU, ppm: 40 });
      // ---- o cavalete do lançamento (no meio, a oeste do corredor): a foto do prédio novo com a faixa
      for (const [dx, dz] of [[-0.28, 0.12], [0.28, 0.12], [0, -0.18]]) bx(0.04, 1.5, 0.04, MD, -1.8 + dx, 0, 2.9 + dz); bx(0.8, 0.04, 0.1, MD, -1.8, 0.86, 3.0);   // a foto fica em z 3,07, à frente das pernas (no mesmo plano tremeluzia)
      dc({ x: -1.8, y: 1.25, z: 3.07, w: 0.72, h: 0.76, ry: 0, ppm: 64, d: (g, w, h) => { pxl(g, '#8fc8ec', 0, 0, w, h); pxl(g, '#dfe6ec', w * 0.3, h * 0.18, w * 0.4, h * 0.62); for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) pxl(g, '#5a6a7a', w * 0.34 + c * w * 0.11, h * 0.22 + r * h * 0.09, w * 0.07, h * 0.05); pxl(g, '#5aa848', 0, h * 0.8, w, h * 0.2); pxl(g, OU, 0, 0, w, h * 0.12); } });
      bq(-1.8, 2.95, 0.66, 0.4);
      // ---- o café e a água (sudeste) e as plantas
      bx(0.5, 0.9, 0.9, MD, 5.6, 0, 3.4); bx(0.54, 0.04, 0.94, OU, 5.6, 0.9, 3.4); bx(0.3, 0.36, 0.28, PR, 5.6, 0.94, 3.15); for (let i = 0; i < 3; i++) bx(0.08, 0.1, 0.08, '#f8f4e8', 5.55, 0.94, 3.55 + i * 0.1); bq(5.6, 3.4, 0.54, 0.94);
      bx(0.36, 0.9, 0.36, '#dfe6ec', 5.65, 0, 2.5); k.prisma(B, 5.65, 2.5, 0.15, 0.9, 1.25, '#7ab8e8', 8); bq(5.65, 2.5, 0.38, 0.38);
      k.planta(B, 1.9, 3.9, 1.1); k.planta(B, -3.4, 3.9, 1.1); k.planta(B, 5.5, -2.2, 1.0);
      k.luz(B, 0xfff0d8, 0.4, 12, -2.0, 2.7, -1.0); k.luz(B, 0xfff0d8, 0.34, 11, 3.0, 2.7, 1.2);
      return C.pronto(B);
    }

    const FAZ = { mtAcademia: academia, mtRest: restaurante, mtLoja: loja, mtSalao: salao, mtConc: concessionaria, mtImob: imobiliaria };
    return { tem: (nome) => !!FAZ[nome], construir: (A, nome) => (FAZ[nome] ? FAZ[nome](A) : null) };
  }

  window.FutebolJS.registrarFase({ id: 'lojasMetro', nome: 'Lojas da cidade grande', nucleoMinimo: '8.0.4', iniciar: async () => {}, criar, _tx: TX });
})();
