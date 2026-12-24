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
       · (8.0.9) LOJA DE ROUPAS: são TRÊS (C.varLoja(): a ALFAIATARIA 14 x 10, a RUA NOVE 13 x 10 e a GRIFE BRISA, a de antes), cada uma
         exporta R.mtRoupas para o roupasMetro.js (o espelho, a câmera, os pontos dos clientes e o provador). A Grife Brisa (13 x 10):
         caixa com as sacolas, parede de tênis com o pufe, parede de roupas dobradas, dois provadores com
         cortina, araras, mesa de camisetas, vitrine com manequins, parede de bonés e o expositor de óculos.
       · SALÃO (12 x 9): três bancadas com espelho e cadeira, dois lavatórios, recepção com a prateleira de produtos, mesa de manicure,
         secador de capacete e a sala de espera com sofá.
       · CONCESSIONÁRIA (16 x 11): dois carros em plataformas giratórias e uma moto no pódio, mesas de venda, pneus e capacetes,
         a TV de propaganda, o canto do café e o sofá de espera, os totens de preço.
       · IMOBILIÁRIA (12 x 9): mesas dos corretores, o mural de imóveis, a maquete de prédio na redoma, o mapa da cidade, o arquivo,
         as placas de venda e aluguel, o sofá de espera e o café.
       · (8.0.32) ESTÚDIO DE TATUAGEM TINTA VIVA (12 x 9, preto e rosa neon): duas estações com maca e divisória, o mural de desenhos
         (flash), o arquivo, a recepção com o expositor de piercing, o sofá encostado na parede sul, a mesinha dos álbuns, o toca-discos e
         a tatuadora trabalhando num cliente. LOJA DE ACESSÓRIOS BRILHO RARO (12 x 9, madeira escura, creme e dourado): três vitrines
         (relógios, colares, brincos), a parede de óculos, a ilha de relógios, o espelho de prova com o tapete, o balcão, as poltronas e os
         lustres. Os dois exportam R.mtEst para o estiloMetro.js (a venda, a prova e a sessão) e os clientes andam com o roupasMetro.js.
       · (8.0.49) SAGITÁRIO'S (18 x 12, grafite, madeira clara e laranja): a loja de esportes, a maior e a mais vazia no meio (corredores
         de 1,6 a 3 m): a raia no chão da porta ao caixa, a parede de bolas e o pedestal giratório, a parede de 20 chuteiras com o banco
         de prova, o gramado de teste das comemorações com o telão, o pódio dos manequins, a mesa de camisas e o sofá. Exporta R.mtEsp
         para o esporteMetro.js e R.mtFluxo para os clientes (roupasMetro.js).
     Os NPCs são poucos de propósito (cada boneco custa umas 5 chamadas de desenho): o atendente (a ação de compra de sempre) e um ou
     dois clientes ou funcionários parados, em pé ou sentados.
   - Coordenadas da sala: x de oeste (-) a leste (+), z de norte (-) a sul (+); a porta é no sul, no meio (x = 0); a câmera olha do sul.
     Nada alto encostado na parede sul (aparece "para fora" na câmera). O corredor da porta (x de -0,8 a 0,8) fica livre até o atendente.
   - C (o que vem do metropole.js): { K, sala, pronto, pxl, PISO, T, dd, mt, VEICULOS, modeloVeiculo, FN, PT, TXatend, semDe }.
   - (8.1.10) O estúdio de tatuagem com folga: a mesinha longe do sofá, a planta fora da passagem e quase 1 m entre os tatuadores e a maca.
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
    conc: X('MOTORES DO PORTO', 'HARBOR MOTORS', 'MOTORES DEL PUERTO', 'MOTORI DEL PORTO', 'MOTEURS DU PORT'), concV: X('Ver os veículos', 'See the vehicles', 'Ver los vehículos', 'Guarda i veicoli', 'Voir les véhicules'), concP: X('Pintar o meu veículo', 'Paint my vehicle', 'Pintar mi vehículo', 'Vernicia il mio veicolo', 'Repeindre mon véhicule'),
    ofertas: X('OFERTAS DA SEMANA', 'DEALS OF THE WEEK', 'OFERTAS DE LA SEMANA', 'OFFERTE DELLA SETTIMANA', 'OFFRES DE LA SEMAINE'),
    imob: X('CHAVE CERTA IMÓVEIS', 'RIGHT KEY REALTY', 'INMOBILIARIA LLAVE CIERTA', 'IMMOBILIARE CHIAVE GIUSTA', 'IMMOBILIER BONNE CLÉ'), vende: X('VENDE-SE', 'FOR SALE', 'SE VENDE', 'VENDESI', 'À VENDRE'), aluga: X('ALUGA-SE', 'FOR RENT', 'SE ALQUILA', 'AFFITTASI', 'À LOUER'),
    nChef: X('Cozinheiro', 'Cook', 'Cocinero', 'Cuoco', 'Cuisinier'), nCli: X('Cliente', 'Customer', 'Cliente', 'Cliente', 'Client'), nCab: X('Cabeleireiro', 'Hairdresser', 'Peluquero', 'Parrucchiere', 'Coiffeur'),
    nVend: X('Vendedor', 'Salesperson', 'Vendedor', 'Venditore', 'Vendeur'), nCorr: X('Corretor', 'Real estate agent', 'Agente inmobiliario', 'Agente immobiliare', 'Agent immobilier'), nAluno: X('Aluno da academia', 'Gym member', 'Socio del gimnasio', 'Iscritto alla palestra', 'Membre de la salle'),
  };

  // (8.0.49) a Sagitário's (a loja de esportes): o nome é paródia das redes de artigos esportivos
  const TXSP = {
    nome: X('SAGITÁRIO’S', 'SAGITTARIUS', 'SAGITARIO’S', 'SAGITTARIO’S', 'SAGITTAIRE'), bolas: X('BOLAS', 'BALLS', 'BALONES', 'PALLONI', 'BALLONS'), chut: X('CHUTEIRAS', 'BOOTS', 'BOTINES', 'SCARPINI', 'CRAMPONS'),
    celeb: X('COMEMORE', 'CELEBRATE', 'CELEBRA', 'ESULTA', 'CÉLÈBRE'), camisas: X('TREINO', 'TRAINING', 'ENTRENO', 'ALLENAMENTO', 'TRAINING'), nVend: X('Téo', 'Theo', 'Teo', 'Teo', 'Théo'),
    verBolas: X('Ver as bolas', 'See the balls', 'Ver los balones', 'Vedi i palloni', 'Voir les ballons'), verChut: X('Ver as chuteiras', 'See the boots', 'Ver los botines', 'Vedi gli scarpini', 'Voir les crampons'), verCel: X('Ver as comemorações', 'See the celebrations', 'Ver las celebraciones', 'Vedi le esultanze', 'Voir les célébrations'),
  };

  function criar(C) {
    const T = C.T, pxl = C.pxl;
    // ---------------------------------------------------------------- o que toda loja usa
    function abrir(A, nome, o) {
      const k = C.K(), d = C.dd(), noite = d.hora >= 18.6 || d.hora < 5.6, PS = window.FutebolJS._pais, nt = (c, f) => (noite ? (PS ? PS.feita(k.mistura(PS.corNoite(c), '#0a1020', f == null ? 0.26 : f)) : k.mistura(c, '#0a1020', f == null ? 0.26 : f)) : c);   // (8.1.2) à noite a cor do país entra antes de escurecer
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
      void recorte;   // (8.0.45, pedido do Herick: "deixe o layout retangular mesmo, tire isso da loja") as lojas voltaram a ser retangulares: os cantos recortados (o.cortes) não são mais construídos; o canto que sobra entra no piso da loja
      // cadeira com assento (f = para onde olha); letreiro na parede; luminária pendurada; tapete; o boneco de vitrine
      const cadeira = (x, z, f, cor, cor2, senta) => { k.cadeira(B, x, z, f, cor, cor2); if (senta !== false) B.sentar(x, z, Math.cos(f), -Math.sin(f), 0.5); };
      const letreiro = (lado, c, y, w, h, fundo, cor, txt, mold) => k.quadro(B, lado, c, y, w, h, (g, W, Hh) => { pxl(g, fundo, 0, 0, W, Hh); pxl(g, cor, 0, 0, W, 2); pxl(g, cor, 0, Hh - 2, W, 2); k.texto(g, txt, W / 2, Hh / 2 + 1, Math.round(Math.min(Hh * 0.56, W / Math.max(4, txt.length) * 1.5)), cor); }, { moldura: mold, ppm: 56 });
      const pendente = (x, z, cor) => { bx(0.02, B.H - 2.25, 0.02, '#2a2a2e', x, 2.25, z); bx(0.38, 0.16, 0.38, cor, x, 2.1, z); bx(0.24, 0.02, 0.24, '#fff4c8', x, 2.09, z); };
      return { k, B, bx, bq, dc, nt, noite, x0, x1, z0, z1, cadeira, letreiro, pendente };
    }
    const atendente = (B, nome, o) => B.npc(Object.assign({ congela: true, id: 'mtAt', seed: C.semDe(nome) % 900 + 50, voz: 0, txt: C.TXatend, fn: C.FN[nome], nome: T(C.PT[{ mtAcademia: 'academia', mtRest: 'rest', mtLoja: 'loja', mtSalao: 'salao', mtConc: 'conc', mtImob: 'imob', mtTatu: 'tatu', mtJoia: 'joia', mtEsporte: 'esporte' }[nome]] || '') }, o));   // (8.0.32) o estúdio e a loja de acessórios
    const figurante = (B, id, seed, o) => B.npc(Object.assign({ id, seed, voz: 1, congela: true }, o));   // congela: sentado e parado vira 1 malha (de 5 a 7 chamadas a menos por boneco)   // sem ação: só gente no lugar

    // ================================================================ ACADEMIA (14 x 10)
    function academia(A) {
      // (8.0.14) a Academia Pulso nova (academiaMetro.js: 18 x 13, recepção, catracas, seis treinos); esta planta fica de reserva
      { const am = C.acad && C.acad(); if (am && am.construir) { try { const R = am.construir(A, { abrir }); if (R) return R; } catch (e) { console.warn('[Lojas] academia nova:', e); } } }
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
      // (8.0.16) os três restaurantes novos (restaurantesMetro.js: Chapa 10, Sakura Sushi, Stella d’Oro); esta planta fica de reserva
      { const rm = C.rest && C.rest(); if (rm && rm.construir) { try { const R = rm.construir(A, { abrir }); if (R) return R; } catch (e) { console.warn('[Lojas] restaurantes novos:', e); } } }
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
        for (const sd of [-1, 1]) cadeira(mx + sd * 0.74, mz, sd > 0 ? OESTE : LESTE, '#6a3a22', VH, !(mx < 0 && mz > 0 && sd < 0) && !(mx > 0 && mz < 0 && sd < 0)); pendente(mx, mz, VH);   // sem assento: o do cliente e o que fica perto do botão do caixa   (8.1.4: este comando estava dentro do comentário)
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

    // ================================================================ (8.0.9) AS TRÊS LOJAS DE ROUPA
    //   O ponto 'loja' do mapa pergunta qual das três (C.varLoja(): 'alf' | 'str' | 'ger'). Cada uma exporta em R.mtRoupas o que o
    //   roupasMetro.js usa: mostra (onde quem prova fica, virado para a câmera), cam (de frente, o corpo à esquerda do painel), olha (onde o
    //   jogador espera vendo o par provar), porta, pontos (onde os clientes param: olhar, caixa, espelho, sentar) e o provador (a ação).
    const TXR = {
      alf: X('ALFAIATARIA MONTEIRO', 'MONTEIRO TAILORS', 'SASTRERÍA MONTEIRO', 'SARTORIA MONTEIRO', 'TAILLEUR MONTEIRO'), str: X('RUA NOVE', 'NINTH STREET', 'CALLE NUEVE', 'VIA NOVE', 'RUE NEUF'),
      sobMedida: X('SOB MEDIDA', 'MADE TO MEASURE', 'A MEDIDA', 'SU MISURA', 'SUR MESURE'), gala: X('GALA', 'BLACK TIE', 'GALA', 'GALA', 'GALA'), tenis: X('TÊNIS', 'SNEAKERS', 'ZAPATILLAS', 'SNEAKERS', 'BASKETS'),
      provar: X('Provador', 'Fitting room', 'Probador', 'Camerino', 'Cabine d’essayage'), nAlf: X('Augusto (alfaiate)', 'Augusto (tailor)', 'Augusto (sastre)', 'Augusto (sarto)', 'Augusto (tailleur)'),
      nStr: X('Nina (vendedora)', 'Nina (salesperson)', 'Nina (vendedora)', 'Nina (commessa)', 'Nina (vendeuse)'), nGer: X('Bia (vendedora)', 'Bia (salesperson)', 'Bia (vendedora)', 'Bia (commessa)', 'Bia (vendeuse)'),
      nCost: X('Costureira', 'Seamstress', 'Costurera', 'Sarta', 'Couturière'),
    };
    // o que a loja manda para o roupasMetro.js e a ação do provador (trocar entre as roupas que já são dele)
    function exportarRoupas(B, o) { B.R.mtRoupas = o; if (C.FNprov && o.provador) B.ac(o.provador.x, o.provador.z, 1.1, TXR.provar, C.FNprov); }
    // o manequim de caixas (barato: entra no atlas da sala), virado para o sul; o = { top, calca, dentro, gravata, capuz, saia, vestido }
    function manequim(bx, bq, x, z, o) {
      const PELE = '#e8e0d8', CZ = '#c9ced4';
      bx(0.3, 0.04, 0.3, '#3a3a40', x, 0, z); bx(0.05, 0.36, 0.05, CZ, x, 0.04, z);
      if (o.vestido) { bx(0.5, 0.82, 0.3, o.vestido, x, 0.4, z); bx(0.44, 0.5, 0.22, o.vestido, x, 1.08, z); }
      else { bx(0.34, 0.6, 0.18, o.calca, x, 0.4, z); if (o.saia) bx(0.46, 0.34, 0.28, o.saia, x, 0.72, z); bx(0.46, 0.56, 0.24, o.top, x, 1.0, z); }
      if (o.dentro) { bx(0.12, 0.26, 0.012, o.dentro, x, 1.3, z + 0.122); for (const s of [-1, 1]) bx(0.05, 0.3, 0.014, o.lapela || o.top, x + s * 0.08, 1.26, z + 0.124); }
      if (o.gravata) bx(0.04, 0.22, 0.016, o.gravata, x, 1.32, z + 0.128);
      if (o.borboleta) bx(0.12, 0.04, 0.016, o.borboleta, x, 1.52, z + 0.128);
      if (o.capuz) bx(0.36, 0.22, 0.12, o.capuz, x, 1.4, z - 0.16);
      bx(0.08, 0.1, 0.08, PELE, x, 1.56, z); bx(0.2, 0.24, 0.2, PELE, x, 1.66, z); bq(x, z, 0.34, 0.34);
    }

    // ---------------------------------------------------------------- A LOJA GERAL (13 x 10): a de antes (Grife Brisa), mais cheia
    function lojaGeral(A) {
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
      bx(1.42, 0.9, 0.06, PT_, 5.78, 0, -3.5); bx(1.44, 0.04, 0.08, RS, 5.78, 0.9, -3.5); bq(5.78, -3.5, 1.44, 0.08);   // (8.0.9) a portinhola: atrás do caixa só a vendedora
      atendente(B, 'mtLoja', { fem: true, x: 3.8, z: -4.3, yaw: SUL, cores: [PT_, '#2a2a2e', RS, PT_], ax: 3.8, az: -2.6, nome: T(TXR.nGer), seed: 412 });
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
      { const ax = -3.2; for (const z of [-1.6, 0.4]) { bx(0.05, 1.55, 0.05, CZ, ax, 0, z); bx(0.4, 0.04, 0.05, CZ, ax, 0, z); } bx(0.04, 0.04, 2.06, CZ, ax, 1.55, -0.6); for (let i = 0; i < 8; i++) { bx(0.5, 0.68, 0.06, CORES[i % 10], ax, 0.82, -1.45 + i * 0.24); bx(0.02, 0.1, 0.02, CZ, ax, 1.5, -1.45 + i * 0.24); } bq(ax, -0.6, 0.52, 2.1); }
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
      k.planta(B, -0.5, -3.3, 1.0); k.planta(B, 5.6, -3.9, 1.0);
      // (8.0.9) mais coisa: a arara redonda de vestidos e a cesta de lenços (sudoeste), a mesa de jeans dobrados (leste), o cavalete da
      //   promoção e o banco da vitrine. Os clientes agora entram, olham e saem (roupasMetro.js): os dois parados de antes saíram.
      { const cx = -4.4, cz = 3.9; k.prisma(B, cx, cz, 0.3, 0, 0.05, '#3a3a40', 8); bx(0.05, 1.5, 0.05, CZ, cx, 0.05, cz); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; bx(0.2, 0.025, 0.025, CZ, cx + Math.cos(a) * 0.4, 1.5, cz + Math.sin(a) * 0.4); } for (const a of [0, Math.PI / 2]) bx(Math.abs(Math.cos(a)) * 0.8 + 0.025, 0.025, Math.abs(Math.sin(a)) * 0.8 + 0.025, CZ, cx, 1.5, cz);
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, c = ['#e86a9a', '#f2c230', '#3fb7b0', '#f4f4f0', '#7a4fb0', '#c8352b', '#9bd1f0', '#4f9a3f'][i]; bx(0.2, 0.86, 0.2, c, cx + Math.cos(a) * 0.36, 0.6, cz + Math.sin(a) * 0.36); bx(0.26, 0.2, 0.26, c, cx + Math.cos(a) * 0.36, 0.46, cz + Math.sin(a) * 0.36); }
        bq(cx, cz, 1.0, 1.0); }
      bx(0.6, 0.36, 0.44, '#c9a06a', -5.75, 0, 4.4); for (let i = 0; i < 5; i++) bx(0.12, 0.06, 0.34, CORES[(i * 3 + 1) % 10], -5.95 + i * 0.1, 0.36, 4.4); bq(-5.75, 4.4, 0.62, 0.46);
      bx(1.2, 0.04, 0.8, '#f4ecd8', 3.6, 0.76, -1.2); for (const [dx, dz] of [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]]) bx(0.05, 0.76, 0.05, '#c9b8a0', 3.6 + dx, 0, -1.2 + dz); bq(3.6, -1.2, 1.22, 0.82);
      for (let i = 0; i < 4; i++) dobrada(3.25 + (i % 2) * 0.62, 0.8, -1.4 + Math.floor(i / 2) * 0.4, ['#2a3f66', '#4a6fa5', i % 2 ? '#2a3f66' : '#1c1c1f'], 0.42, 0.3);
      for (const s2 of [-1, 1]) bx(0.05, 1.1, 0.05, '#1c1c1f', -1.1 + s2 * 0.26, 0, 3.5); bx(0.62, 0.8, 0.04, '#1c1c1f', -1.1, 0.28, 3.52); bx(0.04, 1.0, 0.04, '#1c1c1f', -1.1, 0, 3.25); bq(-1.1, 3.42, 0.64, 0.4);   // o cavalete da promoção (a oeste da porta, virado para o sul)
      bx(0.06, 0.9, 1.1, PT_, 2.45, 0, -4.4); bq(2.45, -4.4, 0.08, 1.1);   // a portinhola do lado oeste do caixa
      dc({ x: -1.1, y: 0.7, z: 3.545, w: 0.54, h: 0.7, ry: 0, ppm: 40, d: (g, w, h) => { pxl(g, RS, 0, 0, w, h); k.texto(g, '%', w / 2, h / 2 + 1, Math.round(h * 0.7), '#f4f4f0'); } });
      exportarRoupas(B, { vit: 'ger', mostra: { x: -1.72, z: -2.75 }, cam: { px: -1.37, py: 2.3, pz: 2.4, tx: -0.62, ty: 0.9, tz: -2.75 }, olha: { x: -3.35, z: -2.6 }, porta: { x: 0, z: 4.3 }, provador: { x: -2.45, z: -2.95 },
        pontos: { dobradas: { x: -5.5, z: 0.3, yaw: OESTE }, tenis: { x: 5.6, z: 1.6, yaw: LESTE }, arara1: { x: -2.55, z: -0.6, yaw: OESTE }, arara2: { x: 2.5, z: 1.35, yaw: NORTE }, mesa: { x: -2.6, z: 3.05, yaw: NORTE },
          bones: { x: 0.8, z: -4.2, yaw: NORTE }, oculos: { x: 1.9, z: -2.82, yaw: NORTE }, vitrine: { x: 2.7, z: 3.05, yaw: SUL }, espelho: { x: -5.75, z: 3.25, yaw: OESTE }, jeans: { x: 3.6, z: -0.4, yaw: NORTE },
          vestidos: { x: -3.6, z: 3.4, yaw: OESTE }, caixa: { x: 4.6, z: -2.7, yaw: NORTE, caixa: 1 }, pufe: { x: 5.0, z: 0.55, yaw: LESTE, senta: 0.48 } } });
      k.luz(B, 0xfff4ec, 0.42, 13, -2.2, 2.8, 0); k.luz(B, 0xfff4ec, 0.38, 12, 3.2, 2.8, 0);
      return C.pronto(B);
    }

    // ---------------------------------------------------------------- A ALFAIATARIA (14 x 10): a mais cara. Madeira escura, verde e latão,
    //   piso de mármore. A parede de ternos (norte), o balcão com as camisas atrás, o provador de veludo (oeste), o espelho triplo do
    //   alfaiate (onde quem prova se mostra), os tecidos em rolo, a mesa de gravatas, a sapateira, a mesa de corte com a costureira, o sofá
    //   de couro da espera e a vitrine com três manequins de terno e smoking.
    function lojaAlf(A) {
      const MARM = (nt) => ({ m: 1.4, d: (g, w, h) => { pxl(g, nt('#e6e1d8'), 0, 0, w, h); pxl(g, nt('#d2ccc0'), 0, 0, w, 1); pxl(g, nt('#d2ccc0'), 0, 0, 1, h); for (let i = 0; i < 9; i++) pxl(g, nt('#cfc8bc'), (i * 11) % 30 + 1, (i * 7) % 30 + 1, 3, 1); pxl(g, nt('#c9c1b2'), 6, 18, 9, 1); pxl(g, nt('#c9c1b2'), 14, 19, 6, 1); } });
      const L = abrir(A, 'mtLoja', { W: 14, D: 10, H: 3.3, dist: 8.6, baixo: '#24392f', alto: '#efe6d4', friso: '#b88a3a', piso: MARM, cortes: [['NE', 2.6, 2.2], ['SO', 2.4, 2.0]] });
      const { k, B, bx, bq, dc, nt, letreiro, pendente } = L, MAD = '#4a2e1c', MAD2 = '#6a4228', LAT = '#c9a043', VD = '#24392f', CR = '#efe6d4', BR = '#f4f4f0', PT_ = '#1c1c1f';
      const TERNOS = ['#1c1c1f', '#1f2a44', '#4a4d52', '#2a2d33', '#5a1a26', '#d8c39a', '#3a3f47', '#141c34', '#6a1424', '#5b5f66'];
      // o paletó no cabide, de frente para o sul (z+): o corpo, a lapela aberta com a camisa e a gravata, a calça dobrada no cabide de baixo
      const paletoCabide = (x, y, z, c, gr) => { bx(0.44, 0.62, 0.05, c, x, y, z); bx(0.1, 0.26, 0.012, BR, x, y + 0.34, z + 0.03); bx(0.03, 0.2, 0.014, gr, x, y + 0.36, z + 0.036); for (const s of [-1, 1]) bx(0.05, 0.28, 0.014, k.escuro(c), x + s * 0.075, y + 0.32, z + 0.034); bx(0.02, 0.08, 0.02, LAT, x, y + 0.62, z); };
      // ---- a parede de ternos (norte, a oeste do balcão): estante aberta com fundo, duas barras de latão, paletós em cima e calças embaixo
      bx(6.4, 2.3, 0.04, MAD, -3.6, 0, -4.96); for (const xx of [-6.78, -0.42]) bx(0.08, 2.3, 0.5, MAD2, xx, 0, -4.75); bx(6.4, 0.08, 0.5, MAD2, -3.6, 2.3, -4.75); bx(6.4, 0.12, 0.5, MAD2, -3.6, 0, -4.75); bq(-3.6, -4.75, 6.44, 0.52);
      for (const yy of [1.98, 1.02]) bx(6.2, 0.03, 0.03, LAT, -3.6, yy, -4.72);
      for (let i = 0; i < 11; i++) { const x = -6.35 + i * 0.57, c = TERNOS[i % 10]; paletoCabide(x, 1.32, -4.68, c, ['#a3162a', '#1f3a73', '#c9a043', '#1c1c1f'][i % 4]); bx(0.4, 0.5, 0.04, c, x, 0.42, -4.68); bx(0.42, 0.04, 0.05, LAT, x, 0.94, -4.68); }
      k.quadro(B, 'N', -3.6, 2.7, 2.4, 0.36, (g, w, h) => { pxl(g, VD, 0, 0, w, h); pxl(g, LAT, 0, 0, w, 1); pxl(g, LAT, 0, h - 1, w, 1); k.texto(g, T(TXR.sobMedida), w / 2, h / 2 + 1, Math.round(h * 0.6), LAT); }, { ppm: 48 });
      // ---- o balcão (nordeste, ao lado do recorte): madeira com tampo de mármore, a máquina, a caixa de presente, o livro de medidas;
      //   atrás, a prateleira aberta com as camisas dobradas em caixas
      bx(2.4, 1.0, 0.62, MAD, 2.4, 0, -3.4); bx(2.5, 0.05, 0.72, '#e6e1d8', 2.4, 1.0, -3.4); bx(2.42, 0.06, 0.02, LAT, 2.4, 0.86, -3.08); bq(2.4, -3.4, 2.5, 0.72);
      bx(0.34, 0.2, 0.28, '#2a2a2e', 1.6, 1.05, -3.45); bx(0.38, 0.14, 0.28, PT_, 3.1, 1.05, -3.42); bx(0.4, 0.02, 0.04, LAT, 3.1, 1.13, -3.42); bx(0.04, 0.15, 0.3, LAT, 3.1, 1.05, -3.42); bx(0.28, 0.04, 0.36, '#7a1c2a', 2.4, 1.05, -3.45);
      bx(2.6, 2.1, 0.04, MAD, 2.4, 0, -4.96); for (const xx of [1.12, 3.68]) bx(0.06, 2.1, 0.4, MAD2, xx, 0, -4.78); bq(2.4, -4.78, 2.64, 0.42);
      for (let n = 0; n < 3; n++) { const y = 0.5 + n * 0.55; bx(2.5, 0.03, 0.38, MAD2, 2.4, y, -4.78); for (let i = 0; i < 6; i++) { const c = [BR, '#9bd1f0', BR, '#f4a6c0', '#e8e2d6', '#c9d8ec'][(i + n) % 6]; bx(0.32, 0.08, 0.28, c, 1.4 + i * 0.4, y + 0.03, -4.75); bx(0.32, 0.08, 0.28, c, 1.4 + i * 0.4, y + 0.11, -4.75); bx(0.06, 0.06, 0.01, c === BR ? '#1f3a73' : '#7a1c2a', 1.4 + i * 0.4, y + 0.14, -4.6); } }
      letreiro('N', 2.4, 2.3, 2.6, 0.42, VD, LAT, T(TXR.alf));
      bx(1.5, 0.9, 0.06, MAD, 0.42, 0, -3.6); bx(1.52, 0.04, 0.08, LAT, 0.42, 0.9, -3.6); bq(0.42, -3.6, 1.52, 0.08); bx(0.06, 0.9, 0.9, MAD, -0.4, 0, -4.05); bq(-0.4, -4.05, 0.08, 0.9); bx(0.8, 0.9, 0.06, MAD, 4.0, 0, -3.4); bx(0.82, 0.04, 0.08, LAT, 4.0, 0.9, -3.4); bq(4.0, -3.4, 0.82, 0.08);   // as portinholas: atrás do balcão só o alfaiate
      atendente(B, 'mtLoja', { fem: false, x: 2.4, z: -4.25, yaw: SUL, cores: ['#1c1c1f', '#1c1c1f', BR, '#7a1c2a'], ax: 2.2, az: -2.45, nome: T(TXR.nAlf), seed: 233 });
      // ---- o provador (oeste, ao norte): duas cabines com cortina de veludo verde abertas para o leste, poltroninha e cabide dentro
      for (const zz of [-3.55, -2.0, -0.45]) { bx(1.4, 2.25, 0.08, MAD, -6.3, 0, zz); bq(-6.3, zz, 1.4, 0.1); }
      for (const cz of [-2.78, -1.22]) { bx(0.04, 0.04, 1.5, LAT, -5.58, 2.15, cz); bx(0.04, 1.95, 1.0, VD, -5.56, 0.18, cz - 0.24); for (let i = 0; i < 4; i++) bx(0.05, 1.95, 0.02, '#1a2a22', -5.55, 0.18, cz - 0.66 + i * 0.28); bx(0.36, 0.42, 0.36, '#7a1c2a', -6.75, 0, cz + 0.3); bx(0.04, 0.6, 0.46, TERNOS[(cz * 7 | 0) & 7], -6.94, 1.0, cz - 0.3); bq(-5.58, cz - 0.24, 0.1, 1.02); }
      k.quadro(B, 'O', -1.2, 2.55, 2.4, 0.36, (g, w, h) => { pxl(g, VD, 0, 0, w, h); k.texto(g, T(TX.provador), w / 2, h / 2 + 1, Math.round(h * 0.56), LAT); }, { ppm: 48 });
      // ---- o espelho triplo do alfaiate (onde quem prova se mostra): três folhas com moldura de latão atrás do tapete redondo
      for (const [dx, ry] of [[-0.9, 0.35], [0, 0], [0.9, -0.35]]) { const x = -3.4 + dx, z = -1.95 + Math.abs(dx) * 0.18; bx(0.86, 2.0, 0.06, LAT, x, 0.06, z); bx(0.76, 1.86, 0.02, '#bcd4e0', x, 0.13, z + 0.035); bx(0.1, 1.84, 0.012, '#e4f0f6', x - 0.2, 0.14, z + 0.048); bx(0.9, 0.06, 0.3, MAD, x, 0, z); bq(x, z, 0.9, 0.3); void ry; }
      dc({ x: -3.4, y: 0.009, z: -0.75, w: 1.8, h: 1.8, ry: 0, plano: 'h', ppm: 14, d: (g, w, h) => { g.fillStyle = nt('#7a1c2a'); g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 1, 0, 7); g.fill(); g.fillStyle = nt(LAT); g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 3, 0, 7); g.fill(); g.fillStyle = nt('#7a1c2a'); g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, 7); g.fill(); } });
      // ---- os tecidos em rolo (oeste, ao sul do provador): estante aberta com os rolos deitados e a fita métrica pendurada
      bx(0.04, 2.0, 2.4, MAD, -6.96, 0, 1.6); for (const zz of [0.42, 2.78]) bx(0.5, 2.0, 0.06, MAD2, -6.73, 0, zz); bx(0.5, 0.06, 2.4, MAD2, -6.73, 2.0, 1.6); bq(-6.73, 1.6, 0.52, 2.42);
      for (let n = 0; n < 4; n++) { const y = 0.12 + n * 0.46; bx(0.48, 0.03, 2.3, MAD2, -6.72, y, 1.6); for (let i = 0; i < 4; i++) { const c = TERNOS[(i * 3 + n) % 10], xr = i % 2 ? -6.62 : -6.82, zr = i < 2 ? 1.05 : 2.15; bx(0.16, 0.16, 0.9, c, xr, y + 0.03, zr); bx(0.17, 0.02, 0.06, k.escuro(c), xr, y + 0.1, zr + 0.3); } }
      bx(0.02, 1.0, 0.03, '#f2c230', -6.44, 1.0, 0.5);
      // ---- a mesa de gravatas (no meio): vitrine baixa e aberta, gravatas enroladas em fileiras, a caixa de abotoaduras e as gravatas-borboleta
      bx(1.8, 0.82, 0.9, MAD, 2.2, 0, 0.4); bx(1.84, 0.04, 0.94, LAT, 2.2, 0.82, 0.4); bx(1.7, 0.02, 0.8, '#efe6d4', 2.2, 0.86, 0.4); bq(2.2, 0.4, 1.86, 0.96);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const c = ['#a3162a', '#1f3a73', '#c9a043', '#1c1c1f', '#4a6fa5', '#7a1c2a', '#556b2f'][(i + r * 2) % 7]; bx(0.16, 0.06, 0.16, c, 1.6 + i * 0.2, 0.88, 0.12 + r * 0.26); bx(0.06, 0.02, 0.06, k.escuro(c), 1.6 + i * 0.2, 0.94, 0.12 + r * 0.26); }
      // ---- a sapateira (leste, ao sul do recorte): estante aberta de couro preto e marrom
      bx(0.04, 2.0, 2.6, MAD, 6.96, 0, -1.3); for (const zz of [-2.58, -0.02]) bx(0.46, 2.0, 0.06, MAD2, 6.75, 0, zz); bx(0.46, 0.06, 2.6, MAD2, 6.75, 2.0, -1.3); bq(6.75, -1.3, 0.48, 2.62);
      for (let n = 0; n < 4; n++) { const y = 0.25 + n * 0.45; bx(0.44, 0.03, 2.5, MAD2, 6.74, y, -1.3); for (let i = 0; i < 5; i++) { const z = -2.3 + i * 0.5, c = ['#1c1c1f', '#5a3a22', '#2a1a12', '#7a4a2a'][(i + n) % 4]; for (const dz of [-0.07, 0.07]) { bx(0.3, 0.07, 0.1, c, 6.7, y + 0.03, z + dz); bx(0.12, 0.04, 0.09, k.escuro(c), 6.8, y + 0.1, z + dz); } } }
      // ---- a mesa de corte da costureira (leste): o tecido aberto, a tesoura, o giz, a máquina de costura e a cadeira
      bx(1.6, 0.04, 0.9, MAD2, 4.7, 0.86, -1.5); for (const [dx, dz] of [[-0.74, -0.4], [0.74, -0.4], [-0.74, 0.4], [0.74, 0.4]]) bx(0.07, 0.86, 0.07, MAD, 4.7 + dx, 0, -1.5 + dz); bq(4.7, -1.5, 1.62, 0.92);
      bx(1.0, 0.012, 0.6, '#3a3f47', 4.5, 0.9, -1.5); bx(0.22, 0.02, 0.05, '#c9ced4', 4.9, 0.91, -1.3); bx(0.36, 0.22, 0.18, '#2a2a2e', 5.2, 0.9, -1.7); bx(0.08, 0.14, 0.08, '#c9ced4', 5.05, 1.06, -1.7);
      k.cadeira(B, 4.7, -0.78, NORTE, MAD, '#7a1c2a');
      figurante(B, 'mtCost', 734, { fem: true, x: 4.7, z: -0.82, senta: 0.5, yaw: NORTE, cores: ['#efe6d4', '#1c1c1f', '#c9a043', '#1c1c1f'], nome: T(TXR.nCost) });
      // ---- a espera (leste): o sofá de couro, a mesinha com as revistas
      const lug = k.sofa(B, { x: 6.5, z: 1.7, f: OESTE, len: 1.9, cor: '#5a3a22', lugares: 2 }); for (const q of lug) B.sentar(q.x, q.z, -1, 0, 0.46);
      bx(0.6, 0.4, 1.0, MAD, 4.95, 0, 1.7); bx(0.64, 0.03, 1.04, '#e6e1d8', 4.95, 0.4, 1.7); bx(0.24, 0.02, 0.3, '#c8352b', 4.95, 0.43, 1.5); bx(0.24, 0.02, 0.3, '#1f3a73', 4.97, 0.45, 1.9); bq(4.95, 1.7, 0.64, 1.04);
      dc({ x: 5.6, y: 0.008, z: 1.7, w: 2.4, h: 2.4, ry: 0, plano: 'h', ppm: 12, d: (g, w, h) => { pxl(g, nt('#7a1c2a'), 0, 0, w, h); pxl(g, nt(LAT), 2, 2, w - 4, h - 4); pxl(g, nt('#7a1c2a'), 3, 3, w - 6, h - 6); } });
      // ---- o busto de costura no tripé (sudoeste), com a fita métrica no pescoço e o banquinho do alfaiate
      { const x = -5.0, z = 2.55; for (const [dx, dz] of [[0.18, 0], [-0.09, 0.16], [-0.09, -0.16]]) bx(0.04, 0.5, 0.04, MAD, x + dx, 0, z + dz); bx(0.04, 0.55, 0.04, LAT, x, 0.5, z);
        bx(0.34, 0.5, 0.24, '#e8e2d6', x, 1.02, z); bx(0.26, 0.12, 0.2, '#e8e2d6', x, 0.92, z); bx(0.08, 0.1, 0.08, MAD, x, 1.52, z); bx(0.36, 0.02, 0.26, '#f2c230', x, 1.42, z); bx(0.03, 0.3, 0.02, '#f2c230', x + 0.08, 1.12, z + 0.13); bq(x, z, 0.44, 0.44);
        k.prisma(B, x + 0.62, z - 0.1, 0.16, 0, 0.46, MAD2, 8); }
      // ---- a vitrine (sudeste, na porta): tablado com três manequins (smoking, terno com colete, vestido de gala)
      bx(2.8, 0.15, 1.0, MAD, 3.4, 0, 4.0); bx(2.82, 0.03, 1.02, LAT, 3.4, 0.15, 4.0); bq(3.4, 4.0, 2.82, 1.02);
      manequim(bx, bq, 2.5, 4.0, { top: '#141416', calca: '#141416', dentro: BR, borboleta: '#141416', lapela: '#2a2a2e' });
      manequim(bx, bq, 3.4, 4.0, { top: '#3a3f47', calca: '#3a3f47', dentro: '#2a2d33', gravata: '#c9a043' });
      manequim(bx, bq, 4.3, 4.0, { vestido: '#a3162a' });
      // ---- a arara redonda de camisas (sul do meio) e as plantas, os pendentes de latão
      { const cx = 2.0, cz = 2.45; k.prisma(B, cx, cz, 0.3, 0, 0.05, '#3a3a40', 8); bx(0.05, 1.5, 0.05, LAT, cx, 0.05, cz); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; bx(0.2, 0.025, 0.025, LAT, cx + Math.cos(a) * 0.4, 1.5, cz + Math.sin(a) * 0.4); } for (const a of [0, Math.PI / 2]) bx(Math.abs(Math.cos(a)) * 0.8 + 0.025, 0.025, Math.abs(Math.sin(a)) * 0.8 + 0.025, LAT, cx, 1.5, cz);
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, c = [BR, '#9bd1f0', '#f4a6c0', BR, '#e8e2d6', '#c9d8ec', BR, '#f2e6c8'][i]; bx(0.2, 0.8, 0.2, c, cx + Math.cos(a) * 0.36, 0.66, cz + Math.sin(a) * 0.36); } bq(cx, cz, 1.0, 1.0); }
      k.planta(B, -4.2, 4.4, 1.2); k.planta(B, -0.2, -4.4, 1.0); k.planta(B, 6.3, 4.4, 1.1, '#3a3a40');
      for (const [x, z] of [[2.2, 0.4], [4.95, 1.7], [4.7, -1.5]]) { bx(0.03, 3.3 - 2.24, 0.03, '#2a2a2e', x, 2.24, z); k.prisma(B, x, z, 0.2, 2.0, 2.12, LAT, 8); k.prisma(B, x, z, 0.09, 2.12, 2.25, LAT, 8); bx(0.22, 0.02, 0.22, '#fff4c8', x, 1.99, z); }
      k.luz(B, 0xfff0d8, 0.44, 13, -2.6, 2.9, -0.4); k.luz(B, 0xfff0d8, 0.4, 12, 3.4, 2.9, 0.6);
      exportarRoupas(B, { vit: 'alf', mostra: { x: -3.4, z: -0.75 }, cam: { px: -3.05, py: 2.3, pz: 4.4, tx: -2.3, ty: 0.9, tz: -0.75 }, olha: { x: -4.85, z: 0.05 }, porta: { x: 0, z: 4.3 }, provador: { x: -5.0, z: -2.0 },
        pontos: { ternos1: { x: -5.2, z: -3.85, yaw: NORTE }, ternos2: { x: -3.2, z: -3.85, yaw: NORTE }, ternos3: { x: -1.3, z: -3.85, yaw: NORTE }, gravatas: { x: 2.2, z: 1.35, yaw: NORTE },
          sapatos: { x: 6.0, z: -1.3, yaw: LESTE }, tecidos: { x: -5.95, z: 1.6, yaw: OESTE }, busto: { x: -4.35, z: 2.55, yaw: OESTE }, camisas: { x: 3.0, z: 2.45, yaw: OESTE }, vitrine: { x: 3.4, z: 3.1, yaw: SUL },
          espelho: { x: -3.4, z: -0.95, yaw: NORTE }, caixa: { x: 3.3, z: -2.55, yaw: NORTE, caixa: 1 }, sofa0: { x: lug[0].x, z: lug[0].z, yaw: OESTE, senta: 0.46 }, sofa1: { x: lug[1].x, z: lug[1].z, yaw: OESTE, senta: 0.46 } } });
      return C.pronto(B);
    }

    // ---------------------------------------------------------------- A RUA NOVE (13 x 10): streetwear. Piso de cimento, grafite na parede,
    //   preto e amarelo. A parede de tênis iluminada (norte), o balcão com a parede de bonés, os cabides de cano com moletons e jaquetas,
    //   os caixotes com as camisetas, o banco para provar tênis, o espelho com moldura neon (onde quem prova se mostra), o provador de
    //   cortina listrada (leste), a cesta de basquete, a mesa de som e a vitrine com dois manequins.
    function lojaStr(A) {
      const CIM = (nt) => ({ m: 1.6, d: (g, w, h) => { pxl(g, nt('#8a8c90'), 0, 0, w, h); for (let i = 0; i < 22; i++) pxl(g, nt(i % 2 ? '#7c7e82' : '#96989c'), (i * 13) % 31, (i * 7) % 31, 1 + (i % 3), 1); pxl(g, nt('#6e7074'), 0, 0, w, 1); pxl(g, nt('#6e7074'), 0, 0, 1, h); } });
      const L = abrir(A, 'mtLoja', { W: 13, D: 10, H: 3.4, dist: 8.5, baixo: '#1c1c1f', alto: '#d8d6d0', friso: '#f2c230', piso: CIM, cortes: [['NO', 2.0, 2.6], ['SE', 2.8, 1.8]] });
      const { k, B, bx, bq, dc, nt, letreiro } = L, AM = '#f2c230', PT_ = '#1c1c1f', CZ = '#9aa0a6', CANO = '#3a3a40', BR = '#f4f4f0', MAD = '#b8875a';
      const CORES = ['#e8742a', '#3fb7b0', '#d95fa0', '#f2c230', '#1c1c1f', '#f4f4f0', '#7a4fb0', '#c8352b', '#556b2f', '#4a6fa5'];
      // ---- a parede de tênis (norte): estante aberta iluminada, cinco prateleiras com os pares
      bx(6.2, 2.4, 0.04, '#2a2a2e', -0.8, 0, -4.96); for (const xx of [-3.88, 2.28]) bx(0.08, 2.4, 0.46, PT_, xx, 0, -4.76); bx(6.2, 0.08, 0.46, PT_, -0.8, 2.4, -4.76); bq(-0.8, -4.76, 6.24, 0.48);
      for (let n = 0; n < 5; n++) { const y = 0.22 + n * 0.44; bx(6.1, 0.03, 0.44, '#f4f4f0', -0.8, y, -4.75); bx(6.1, 0.012, 0.02, AM, -0.8, y + 0.03, -4.53);
        for (let i = 0; i < 9; i++) { const x = -3.5 + i * 0.68, c = CORES[(i + n * 3) % 10]; for (const dx of [-0.08, 0.08]) { bx(0.12, 0.05, 0.28, BR, x + dx, y + 0.03, -4.72); bx(0.11, 0.09, 0.24, c, x + dx, y + 0.08, -4.74); bx(0.12, 0.02, 0.06, k.escuro(c), x + dx, y + 0.08, -4.6); } } }
      letreiro('N', 4.5, 2.32, 2.6, 0.4, PT_, AM, T(TXR.str));
      // ---- o banco de provar tênis (madeira e cano), na frente da parede
      bx(1.8, 0.06, 0.42, MAD, 0.0, 0.42, -3.0); for (const dx of [-0.8, 0.8]) bx(0.06, 0.42, 0.36, CANO, dx, 0, -3.0); bq(0.0, -3.0, 1.82, 0.44);
      B.sentar(-0.45, -3.0, 0, 1, 0.46); B.sentar(0.45, -3.0, 0, 1, 0.46);
      // ---- o balcão (nordeste): caixas de tênis empilhadas na frente, a máquina, o adesivo; atrás, a parede de bonés
      bx(2.6, 1.0, 0.6, PT_, 4.5, 0, -3.4); bx(2.7, 0.05, 0.7, AM, 4.5, 1.0, -3.4); for (let i = 0; i < 5; i++) bx(0.46, 0.18, 0.04, ['#e8742a', '#f4f4f0', '#3fb7b0', '#d95fa0', '#f2c230'][i], 3.5 + i * 0.5, 0.3 + (i % 2) * 0.22, -3.08); bq(4.5, -3.4, 2.7, 0.7);
      bx(0.34, 0.22, 0.3, '#3a3a40', 5.4, 1.05, -3.45); for (let i = 0; i < 3; i++) bx(0.36, 0.14, 0.24, ['#e8742a', BR, PT_][i], 3.6, 1.05 + i * 0.14, -3.45);
      bx(3.0, 1.2, 0.04, '#2a2a2e', 4.5, 1.0, -4.97); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = 3.25 + i * 0.5, y = 1.12 + r * 0.38, c = CORES[(i * 2 + r) % 10]; bx(0.03, 0.03, 0.1, CZ, x, y + 0.12, -4.9); bx(0.3, 0.13, 0.24, c, x, y, -4.82); bx(0.28, 0.03, 0.14, c, x, y, -4.64); }
      bx(0.83, 0.9, 0.06, PT_, 2.74, 0, -3.4); bq(2.74, -3.4, 0.85, 0.08); bx(0.65, 0.9, 0.06, PT_, 6.17, 0, -3.4); bq(6.17, -3.4, 0.67, 0.08);   // as portinholas do balcão
      atendente(B, 'mtLoja', { fem: true, x: 4.5, z: -4.25, yaw: SUL, cores: [AM, PT_, PT_, AM], ax: 4.3, az: -2.5, nome: T(TXR.nStr), seed: 377 });
      // ---- o grafite (parede oeste): o mural grande, e na frente o cabide de cano com os moletons
      k.quadro(B, 'O', 0.6, 1.55, 4.8, 2.2, (g, w, h) => {
        pxl(g, '#2a2a2e', 0, 0, w, h); const cs = ['#f2c230', '#3fb7b0', '#d95fa0', '#e8742a', '#7a4fb0'];
        for (let i = 0; i < 14; i++) { g.fillStyle = cs[i % 5]; g.beginPath(); g.arc((i * 37) % w, 10 + (i * 23) % (h - 20), 6 + (i % 4) * 3, 0, 7); g.fill(); }
        k.texto(g, 'RUA 9', w / 2, h / 2, Math.round(h * 0.42), '#f4f4f0'); g.fillStyle = '#1c1c1f'; for (let i = 0; i < 9; i++) pxl(g, '#f4f4f0', 8 + i * 22, h - 10 + (i % 3), 2, 6 + (i % 4));
      }, { ppm: 24 });
      { const xx = -5.25; for (const z of [-1.2, 1.2]) { bx(0.05, 1.7, 0.05, CANO, xx, 0, z); bx(0.4, 0.05, 0.05, CANO, xx, 0, z); } bx(0.04, 0.04, 2.45, CANO, xx, 1.7, 0);
        for (let i = 0; i < 8; i++) { const z = -1.05 + i * 0.3, c = CORES[(i * 3) % 10]; bx(0.52, 0.72, 0.08, c, xx, 0.9, z); bx(0.34, 0.16, 0.09, k.escuro(c), xx, 1.46, z); bx(0.02, 0.1, 0.02, CZ, xx, 1.62, z); } bq(xx, 0, 0.56, 2.5); }
      // ---- o segundo cabide de cano (jaquetas), ao sul do banco
      { const zz = -1.6; for (const x of [-3.6, -1.7]) { bx(0.05, 1.6, 0.05, CANO, x, 0, zz); bx(0.05, 0.05, 0.4, CANO, x, 0, zz); } bx(1.95, 0.04, 0.04, CANO, -2.65, 1.6, zz);
        for (let i = 0; i < 6; i++) { const c = ['#556b2f', '#e8742a', '#1c1c1f', '#7a4fb0', '#f2c230', '#4a6fa5'][i]; bx(0.08, 0.7, 0.5, c, -3.35 + i * 0.28, 0.84, zz); bx(0.09, 0.08, 0.5, k.escuro(c), -3.35 + i * 0.28, 1.46, zz); } bq(-2.65, zz, 2.0, 0.52); }
      // ---- os caixotes de feira com as camisetas dobradas (centro-oeste)
      for (const [x, z, h] of [[-2.6, 1.4, 0.44], [-1.9, 1.4, 0.66], [-2.25, 2.0, 0.44]]) { bx(0.62, h, 0.5, MAD, x, 0, z); for (let i = 0; i < 3; i++) bx(0.64, 0.03, 0.52, k.escuro(MAD), x, 0.1 + i * h / 3, z); for (let i = 0; i < 2; i++) bx(0.4, 0.06, 0.3, CORES[(x * 10 + i * 4 | 0) & 7 ], x, h + i * 0.065, z); }
      bq(-2.25, 1.65, 1.36, 1.16);
      // ---- o espelho com moldura neon (onde quem prova se mostra), em pé, virado para o sul
      bx(1.5, 2.1, 0.08, PT_, 2.6, 0.05, -2.45); bx(1.34, 1.94, 0.02, '#bcd4e0', 2.6, 0.13, -2.4); bx(0.12, 1.9, 0.012, '#e4f0f6', 2.25, 0.15, -2.385); for (const s of [-1, 1]) bx(0.04, 2.1, 0.04, '#d95fa0', 2.6 + s * 0.73, 0.05, -2.39); bx(1.5, 0.04, 0.04, '#d95fa0', 2.6, 2.13, -2.39); bx(1.6, 0.05, 0.4, PT_, 2.6, 0, -2.45); bq(2.6, -2.45, 1.6, 0.42);
      dc({ x: 2.6, y: 0.009, z: -1.4, w: 1.4, h: 1.4, ry: 0, plano: 'h', ppm: 14, d: (g, w, h) => { pxl(g, nt(AM), 0, 0, w, h); pxl(g, nt(PT_), 2, 2, w - 4, h - 4); for (let i = 0; i < w; i += 4) pxl(g, nt(AM), i, 2, 2, 1); } });
      // ---- o provador (leste): duas cabines com cortina listrada abertas para o oeste
      for (const zz of [-2.2, -0.7, 0.8]) { bx(1.0, 2.2, 0.08, PT_, 6.0, 0, zz); bq(6.0, zz, 1.0, 0.1); }
      for (const cz of [-1.45, 0.05]) { bx(0.04, 0.04, 1.4, CZ, 5.5, 2.1, cz); bx(0.04, 1.9, 1.0, AM, 5.52, 0.18, cz - 0.2); for (let i = 0; i < 4; i++) bx(0.05, 1.9, 0.08, PT_, 5.51, 0.18, cz - 0.62 + i * 0.28); bx(0.34, 0.4, 0.34, MAD, 6.25, 0, cz + 0.3); bq(5.52, cz - 0.2, 0.1, 1.02); }
      k.quadro(B, 'L', -0.7, 2.55, 2.2, 0.36, (g, w, h) => { pxl(g, PT_, 0, 0, w, h); k.texto(g, T(TX.provador), w / 2, h / 2 + 1, Math.round(h * 0.56), AM); }, { ppm: 48 });
      // ---- a cesta de basquete (parede leste, ao sul do provador) com a bola embaixo
      bx(0.06, 0.8, 1.1, BR, 6.46, 2.1, 2.1); bx(0.07, 0.3, 0.4, '#c8352b', 6.44, 2.2, 2.1); bx(0.36, 0.03, 0.36, '#e8742a', 6.24, 2.2, 2.1); bx(0.3, 0.3, 0.012, '#f4f4f0', 6.24, 1.9, 2.1);
      k.prisma(B, 6.2, 2.95, 0.13, 0, 0.26, '#e8742a', 8); bq(6.2, 2.95, 0.3, 0.3);
      bx(0.06, 0.9, 1.05, PT_, 2.35, 0, -3.98); bq(2.35, -3.98, 0.08, 1.05);   // fecha o vão entre a parede de tênis e a portinhola
      // ---- o pedestal de lançamento (um par de tênis no cubo iluminado)
      bx(0.6, 0.7, 0.6, PT_, -1.2, 0, -0.3); bx(0.62, 0.03, 0.62, AM, -1.2, 0.7, -0.3); for (const dx of [-0.08, 0.08]) { bx(0.12, 0.05, 0.28, BR, -1.2 + dx, 0.73, -0.3); bx(0.11, 0.09, 0.24, '#e8742a', -1.2 + dx, 0.78, -0.32); } bq(-1.2, -0.3, 0.62, 0.62);
      // ---- a mesa de som (sudoeste): as caixas, os pratos e o cabo (decoração)
      bx(1.2, 0.9, 0.6, PT_, -5.5, 0, 3.4); bx(1.24, 0.04, 0.64, AM, -5.5, 0.9, 3.4); for (const dx of [-0.3, 0.3]) { k.prisma(B, -5.5 + dx, 3.35, 0.2, 0.94, 0.97, '#2a2a2e', 10); bx(0.04, 0.04, 0.04, '#d95fa0', -5.5 + dx, 0.97, 3.35); } bq(-5.5, 3.4, 1.24, 0.64);
      for (const z of [2.6, 4.3]) { bx(0.5, 1.1, 0.5, '#2a2a2e', -6.1, 0, z); k.prisma(B, -6.1, z + 0.26, 0.15, 0.6, 0.62, '#3a3a40', 8); bq(-6.1, z, 0.52, 0.52); }
      // ---- o cilindro de bonés (oeste do meio)
      k.prisma(B, -3.5, 2.45, 0.22, 0, 0.05, CANO, 8); bx(0.05, 1.5, 0.05, CZ, -3.5, 0.05, 2.45); for (let r = 0; r < 3; r++) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = CORES[(dx + 2 * dz + 3 + r * 3) % 10]; bx(0.2, 0.12, 0.2, c, -3.5 + dx * 0.16, 0.7 + r * 0.32, 2.45 + dz * 0.16); bx(dx ? 0.14 : 0.2, 0.03, dz ? 0.14 : 0.2, c, -3.5 + dx * 0.32, 0.7 + r * 0.32, 2.45 + dz * 0.32); } bq(-3.5, 2.45, 0.6, 0.6);
      // ---- a mesa baixa de acessórios (leste): meias, gorros, pochetes e o mostruário de óculos
      bx(1.3, 0.62, 0.8, PT_, 4.5, 0, 1.7); bx(1.34, 0.04, 0.84, AM, 4.5, 0.62, 1.7); bq(4.5, 1.7, 1.34, 0.84); for (let i = 0; i < 6; i++) bx(0.16, 0.08 + (i % 3) * 0.04, 0.24, CORES[(i * 3 + 2) % 10], 4.0 + i * 0.2, 0.66, 1.55); for (let i = 0; i < 3; i++) { bx(0.3, 0.12, 0.14, CORES[(i * 4 + 1) % 10], 4.15 + i * 0.36, 0.66, 1.92); bx(0.32, 0.02, 0.02, '#1c1c1f', 4.15 + i * 0.36, 0.8, 1.86); }
      // ---- a vitrine (sul, a oeste da porta): o tablado com dois manequins (moletom com capuz e jaqueta college)
      bx(1.9, 0.15, 0.9, PT_, -2.4, 0, 4.25); bx(1.92, 0.03, 0.92, AM, -2.4, 0.15, 4.25); bq(-2.4, 4.25, 1.92, 0.92);
      manequim(bx, bq, -2.9, 4.25, { top: '#e8742a', calca: '#1c1c1f', capuz: '#c85a1a' });
      manequim(bx, bq, -1.9, 4.25, { top: '#1f3a73', calca: '#5b5f66', dentro: '#f4f4f0', lapela: '#f2c230' });
      k.planta(B, 1.4, 4.4, 1.0, '#3a3a40'); k.planta(B, 3.2, -4.35, 0.9, '#3a3a40');
      dc({ x: 0.0, y: 0.007, z: 2.9, w: 1.4, h: 2.2, ry: 0, plano: 'h', ppm: 12, d: (g, w, h) => { pxl(g, nt(AM), 0, 0, w, h); pxl(g, nt('#2a2a2e'), 1, 1, w - 2, h - 2); k.texto(g, 'RUA 9', w / 2, h / 2, Math.round(w * 0.28), nt(AM)); } });
      k.luz(B, 0xf4f0ff, 0.46, 13, -1.8, 3.0, -1.0); k.luz(B, 0xfff0d8, 0.4, 12, 3.4, 3.0, 0.4);
      exportarRoupas(B, { vit: 'str', mostra: { x: 2.6, z: -1.4 }, cam: { px: 2.95, py: 2.3, pz: 3.75, tx: 3.7, ty: 0.9, tz: -1.4 }, olha: { x: 1.3, z: -1.95 }, porta: { x: 0, z: 4.3 }, provador: { x: 4.8, z: -0.7 },
        pontos: { tenis1: { x: -3.0, z: -4.0, yaw: NORTE }, tenis2: { x: -1.6, z: -4.0, yaw: NORTE }, tenis3: { x: 1.3, z: -4.0, yaw: NORTE }, moletons: { x: -4.55, z: 0.1, yaw: OESTE },
          jaquetas: { x: -2.65, z: -0.95, yaw: NORTE }, caixotes: { x: -1.2, z: 1.6, yaw: OESTE }, bones: { x: -3.5, z: 3.15, yaw: NORTE }, acessorios: { x: 4.5, z: 2.55, yaw: NORTE }, espelho: { x: 2.6, z: -1.6, yaw: NORTE },
          vitrine: { x: -2.4, z: 3.4, yaw: SUL }, cesta: { x: 5.6, z: 2.4, yaw: LESTE }, caixa: { x: 3.4, z: -2.5, yaw: NORTE, caixa: 1 },
          banco0: { x: -0.45, z: -3.0, yaw: SUL, senta: 0.46 }, banco1: { x: 0.45, z: -3.0, yaw: SUL, senta: 0.46 }, pedestal: { x: -1.2, z: 0.45, yaw: NORTE } } });
      return C.pronto(B);
    }
    // qual das três (o metropole guarda a escolha do mapa em M.lojaVar)
    function loja(A) { const v = C.varLoja ? C.varLoja() : 'ger'; return v === 'alf' ? lojaAlf(A) : v === 'str' ? lojaStr(A) : lojaGeral(A); }

    // ================================================================ (8.0.10) OS DOIS SALÕES (12 x 9): a BARBEARIA NAVALHA DE OURO ('bar',
    //   os 30 cortes masculinos) e o STUDIO CAMÉLIA ('sal', os 30 femininos). O ponto 'salao' do mapa pergunta qual (C.varSalao()).
    //   Cada um exporta R.mtSalao para o salaoMetro.js: a cadeira dele (a da ponta leste, virada para o espelho), a câmera "do espelho"
    //   (de frente para o rosto, ele à esquerda do painel), onde o profissional fica atrás da cadeira, a porta e os pontos dos clientes
    //   (os clientes andam com o motor do roupasMetro.js). A cadeira da ponta oeste tem sempre alguém cortando (figurantes).
    const TXS = {
      bar: X('NAVALHA DE OURO', 'GOLDEN RAZOR', 'NAVAJA DE ORO', 'RASOIO D’ORO', 'RASOIR D’OR'), sal: X('STUDIO CAMÉLIA', 'CAMELLIA STUDIO', 'ESTUDIO CAMELIA', 'STUDIO CAMELIA', 'STUDIO CAMÉLIA'),
      nBar: X('Seu Valdir (barbeiro)', 'Mr. Valdir (barber)', 'Don Valdir (barbero)', 'Signor Valdir (barbiere)', 'M. Valdir (barbier)'), nSal: X('Camila (cabeleireira)', 'Camila (hairdresser)', 'Camila (peluquera)', 'Camila (parrucchiera)', 'Camila (coiffeuse)'),
      nBarb: X('Barbeiro', 'Barber', 'Barbero', 'Barbiere', 'Barbier'), nCab2: X('Cabeleireira', 'Hairdresser', 'Peluquera', 'Parrucchiera', 'Coiffeuse'),
    };
    // a cadeira de corte (assento de couro, base cromada); o encosto fica no lado sul (de costas para a sala, de frente para o espelho)
    function cadeiraCorte(bx, bq, k, B, x, z, cor) { k.prisma(B, x, z, 0.28, 0, 0.08, '#8c9199', 8); bx(0.1, 0.38, 0.1, '#c9ced4', x, 0.08, z); bx(0.6, 0.12, 0.6, cor, x, 0.46, z); bx(0.6, 0.72, 0.1, cor, x, 0.58, z + 0.28);
      for (const s2 of [-1, 1]) bx(0.08, 0.06, 0.5, cor, x + s2 * 0.3, 0.72, z - 0.02); bx(0.4, 0.04, 0.2, '#c9ced4', x, 0.2, z - 0.42); bx(0.2, 0.16, 0.08, cor, x, 1.18, z + 0.31); bq(x, z, 0.66, 0.72); }   // o apoio de cabeça baixo: não aparece acima da cabeça na câmera do espelho
    function exportarSalao(B, o) { B.R.mtSalao = o; }

    // ---------------------------------------------------------------- A BARBEARIA NAVALHA DE OURO: madeira escura, creme e dourado, piso xadrez
    function salaoBar(A) {
      const XAD = (nt) => ({ m: 0.9, d: (g, w, h) => { pxl(g, nt('#ece6da'), 0, 0, w, h); pxl(g, nt('#1c1c1f'), 0, 0, w / 2, h / 2); pxl(g, nt('#1c1c1f'), w / 2, h / 2, w / 2, h / 2); } });
      const L = abrir(A, 'mtSalao', { W: 12, D: 9, H: 3.1, dist: 7.8, baixo: '#3a2418', alto: '#e2d6c4', friso: '#c9a043', piso: XAD, cortes: [['NO', 2.2, 2.0], ['SE', 2.4, 2.0]] });
      const { k, B, bx, bq, dc, nt, letreiro } = L, MAD = '#3a2418', MAD2 = '#5a3a22', OU = '#c9a043', CR = '#ece6da', CO = '#7a1c1c', PT_ = '#1c1c1f', CZ = '#c9ced4';
      // ---- as três bancadas (norte): madeira com tampo de mármore, o espelho de moldura dourada, os potes e as navalhas
      for (const [i, x] of [[0, -2.6], [1, -0.4], [2, 1.8]]) {
        bx(1.2, 0.85, 0.45, MAD, x, 0, -4.25); bx(1.24, 0.04, 0.5, '#e6e1d8', x, 0.85, -4.25); bx(1.22, 0.05, 0.02, OU, x, 0.7, -4.02); for (let j = 0; j < 3; j++) bx(0.09, 0.12 + j * 0.03, 0.09, ['#2a64b8', '#c8352b', OU][j], x - 0.4 + j * 0.14, 0.89, -4.3);
        bx(0.26, 0.04, 0.06, CZ, x + 0.32, 0.89, -4.2); bx(0.2, 0.1, 0.14, PT_, x + 0.36, 0.89, -4.36); bq(x, -4.25, 1.24, 0.5);
        k.quadro(B, 'N', x, 1.72, 1.0, 1.05, (g, w, h) => { pxl(g, OU, 0, 0, w, h); pxl(g, '#8a6a20', 2, 2, w - 4, h - 4); pxl(g, '#bcd4e0', 5, 5, w - 10, h - 10); pxl(g, '#e4f0f6', 9, 8, 3, h - 16); }, { ppm: 40 });
        cadeiraCorte(bx, bq, k, B, x, -2.7, i === 2 ? CO : '#5a1414');
        dc({ x, y: 0.01, z: -2.7, w: 1.1, h: 1.0, ry: 0, plano: 'h', ppm: 16, d: (g, w, h) => { for (let q = 0; q < 22; q++) pxl(g, nt(['#3a2a1a', '#6a4428', '#1c140f'][q % 3]), (q * 7 + i * 5) % (w - 2), (q * 11 + i * 3) % (h - 2), 2, 1); } });
        bx(0.03, 3.1 - 2.24, 0.03, '#2a2a2e', x, 2.24, -3.2); k.prisma(B, x, -3.2, 0.2, 2.0, 2.12, OU, 8); k.prisma(B, x, -3.2, 0.09, 2.12, 2.25, OU, 8); bx(0.22, 0.02, 0.22, '#fff4c8', x, 1.99, -3.2);
      }
      // ---- a estante dos produtos (nordeste, parede norte): pomadas, óleos de barba e tônicos numa estante aberta; o letreiro em cima
      bx(2.4, 1.9, 0.04, MAD, 4.4, 0, -4.47); for (const xx of [3.22, 5.58]) bx(0.06, 1.9, 0.36, MAD2, xx, 0, -4.3); bx(2.4, 0.06, 0.36, MAD2, 4.4, 1.9, -4.3); bq(4.4, -4.3, 2.44, 0.38);
      for (let n = 0; n < 4; n++) { const y = 0.25 + n * 0.42; bx(2.32, 0.03, 0.34, MAD2, 4.4, y, -4.3); for (let i = 0; i < 9; i++) { const c = [OU, PT_, '#7a4a2a', CR, '#2a64b8', '#3f8a2a'][(i + n * 2) % 6]; if (i % 2) bx(0.14, 0.09, 0.14, c, 3.5 + i * 0.25, y + 0.03, -4.28); else { bx(0.08, 0.2, 0.08, c, 3.5 + i * 0.25, y + 0.03, -4.28); bx(0.04, 0.05, 0.04, OU, 3.5 + i * 0.25, y + 0.23, -4.28); } } }
      letreiro('N', 4.4, 2.3, 2.4, 0.4, PT_, OU, T(TXS.bar));
      // ---- o poste de barbeiro (parede leste) com as listras e as pontas douradas
      bx(0.16, 0.08, 0.16, OU, 5.86, 1.0, -2.0); for (let q = 0; q < 6; q++) bx(0.14, 0.14, 0.14, ['#c8352b', '#f4f4f0', '#2a64b8'][q % 3], 5.86, 1.08 + q * 0.14, -2.0); bx(0.16, 0.08, 0.16, OU, 5.86, 1.92, -2.0); bx(0.1, 0.1, 0.1, OU, 5.86, 2.0, -2.0);
      // ---- o caixa (leste): balcão de madeira, a máquina, a caixa de charutos vazia (enfeite) e o cabideiro com chapéus
      bx(0.6, 1.0, 1.8, MAD, 4.8, 0, 0); bx(0.68, 0.05, 1.9, '#e6e1d8', 4.8, 1.0, 0); bx(0.02, 0.06, 1.8, OU, 4.49, 0.8, 0); bx(0.3, 0.2, 0.26, PT_, 4.85, 1.05, -0.4); bx(0.24, 0.08, 0.18, '#7a4a2a', 4.8, 1.05, 0.5); bq(4.8, 0, 0.68, 1.9);
      bx(0.06, 0.9, 1.0, MAD, 5.4, 0, 1.4); bq(5.4, 1.4, 0.08, 1.0);   // a portinhola: atrás do balcão só o caixa
      bx(0.36, 1.6, 0.6, MAD, 5.8, 0, -0.4); for (let n = 0; n < 2; n++) for (let i = 0; i < 3; i++) bx(0.12, 0.16, 0.12, [OU, CR, '#7a4a2a'][(i + n) % 3], 5.75, 0.7 + n * 0.5, -0.6 + i * 0.2); bq(5.8, -0.4, 0.38, 0.62);
      atendente(B, 'mtSalao', { fem: false, x: 5.35, z: 0, yaw: OESTE, cores: [PT_, PT_, CR, OU], ax: 3.85, az: 0, nome: T(TXS.nBar), seed: 517 });
      { const x = 4.8, z = 2.0; bx(0.4, 0.04, 0.4, MAD, x, 0, z); bx(0.05, 1.75, 0.05, MAD2, x, 0.04, z); for (const [dx, dz, c] of [[0.16, 0, PT_], [-0.16, 0, '#7a4a2a'], [0, 0.16, '#3a3f47']]) { bx(0.06, 0.04, 0.06, OU, x + dx * 0.6, 1.62, z + dz * 0.6); bx(0.22, 0.1, 0.22, c, x + dx, 1.66, z + dz); bx(0.3, 0.02, 0.3, c, x + dx, 1.66, z + dz); } bq(x, z, 0.5, 0.5); }
      // ---- a espera (oeste): o sofá de couro Chesterfield, a mesinha com as revistas, a TV com o jogo e o lavatório
      const lug = k.sofa(B, { x: -4.2, z: 0.4, f: OESTE, len: 2.0, cor: '#5a1414', lugares: 2 }); for (const q of lug) B.sentar(q.x, q.z, -1, 0, 0.46);   // de frente para a TV da parede oeste
      bx(0.5, 0.4, 1.0, MAD, -5.2, 0, 0.4); bx(0.54, 0.03, 1.04, '#e6e1d8', -5.2, 0.4, 0.4); bx(0.24, 0.02, 0.3, '#c8352b', -5.2, 0.43, 0.2); bx(0.22, 0.02, 0.28, '#2a64b8', -5.17, 0.45, 0.6); bq(-5.2, 0.4, 0.54, 1.04);
      k.quadro(B, 'O', 0.4, 1.95, 1.3, 0.76, (g, w, h) => { pxl(g, PT_, 0, 0, w, h); pxl(g, '#3f8a2a', 3, 3, w - 6, h - 6); pxl(g, '#f4f4f0', w / 2, 3, 1, h - 6); g.strokeStyle = '#f4f4f0'; g.lineWidth = 1; g.strokeRect(3.5, h / 2 - 6, 8, 12); g.strokeRect(w - 11.5, h / 2 - 6, 8, 12);
        pxl(g, '#f2c230', w * 0.3, h * 0.4, 2, 3); pxl(g, '#c8352b', w * 0.62, h * 0.55, 2, 3); pxl(g, '#f4f4f0', w * 0.5, h * 0.48, 2, 2); pxl(g, PT_, 3, h - 8, 26, 5); k.texto(g, '1x0', 16, h - 5, 5, '#f4f4f0'); }, { ppm: 40 });
      bx(0.5, 0.85, 0.6, PT_, -5.7, 0, -1.9); bx(0.46, 0.12, 0.5, CR, -5.7, 0.85, -1.9); bx(0.04, 0.18, 0.04, CZ, -5.85, 0.97, -1.9); bx(0.6, 0.45, 0.6, '#5a1414', -5.05, 0, -1.9); bx(0.42, 0.3, 0.6, '#5a1414', -5.4, 0.45, -1.9); bq(-5.35, -1.9, 1.3, 0.62);
      // ---- o engraxate (sudoeste): o tablado com a cadeira alta e os apoios dos pés (enfeite)
      bx(1.0, 0.3, 0.8, MAD, -4.4, 0, 3.4); bx(1.02, 0.03, 0.82, OU, -4.4, 0.3, 3.4); bx(0.6, 0.12, 0.5, CO, -4.4, 0.72, 3.5); bx(0.6, 0.6, 0.1, CO, -4.4, 0.84, 3.76); bx(0.08, 0.42, 0.08, CZ, -4.4, 0.3, 3.5); for (const s2 of [-1, 1]) bx(0.1, 0.24, 0.12, CZ, -4.4 + s2 * 0.16, 0.3, 3.05); bq(-4.4, 3.4, 1.02, 0.82);
      // ---- o tapete com a borda dourada, as plantas, o quadro com os cortes da casa e a luz
      dc({ x: 0.4, y: 0.008, z: 0.6, w: 3.0, h: 2.2, ry: 0, plano: 'h', ppm: 12, d: (g, w, h) => { pxl(g, nt('#5a1414'), 0, 0, w, h); pxl(g, nt(OU), 1, 1, w - 2, h - 2); pxl(g, nt('#5a1414'), 2, 2, w - 4, h - 4); } });
      k.planta(B, -3.0, 4.05, 1.1); k.planta(B, 2.9, 4.05, 1.0, '#3a3a40');
      k.quadro(B, 'L', -3.1, 1.9, 0.9, 0.9, (g, w, h) => { pxl(g, OU, 0, 0, w, h); pxl(g, CR, 2, 2, w - 4, h - 4); for (let q = 0; q < 4; q++) { const cx = 6 + (q % 2) * 16, cy = 6 + Math.floor(q / 2) * 16; pxl(g, '#c99a77', cx, cy + 3, 9, 8); pxl(g, ['#1c140f', '#3b2416', '#6b4423', '#15100d'][q], cx - 1, cy, 11, 4 + q % 2 * 2); } }, { ppm: 40 });
      figurante(B, 'mtBarb', 1201, { fem: false, x: -2.6, z: -2.1, yaw: NORTE, cores: [PT_, PT_, CR, OU], nome: T(TXS.nBarb) });
      figurante(B, 'mtCliC', 1202, { fem: false, x: -2.6, z: -2.7, senta: 0.58, yaw: NORTE, cores: ['#2a64b8', '#3a3a40', CR, PT_], nome: T(TX.nCli) });
      k.luz(B, 0xfff0d8, 0.42, 12, -1.0, 2.8, -1.2); k.luz(B, 0xfff0d8, 0.36, 11, 2.6, 2.8, 1.2);
      exportarSalao(B, { vit: 'bar', cadeira: { x: 1.8, z: -2.7, h: 0.58 }, cam: { px: 0.1, py: 1.75, pz: -4.4, tx: 1.6, ty: 1.3, tz: -2.4 }, estilista: { x: 2.05, z: -2.1 }, porta: { x: 0, z: 3.8 },
        pontos: { sofa0: { x: lug[0].x, z: lug[0].z, yaw: OESTE, senta: 0.46 }, sofa1: { x: lug[1].x, z: lug[1].z, yaw: OESTE, senta: 0.46 }, produtos: { x: 4.4, z: -3.55, yaw: NORTE }, tv: { x: -3.3, z: 1.95, yaw: OESTE },
          chapeus: { x: 4.05, z: 1.95, yaw: LESTE }, engraxate: { x: -4.4, z: 2.55, yaw: SUL }, quadro: { x: 5.0, z: -3.1, yaw: LESTE }, caixa: { x: 3.85, z: 0.7, yaw: LESTE, caixa: 1 } } });
      return C.pronto(B);
    }

    // ---------------------------------------------------------------- O STUDIO CAMÉLIA: rosa, branco e ouro rosé, piso de mármore claro
    function salaoSal(A) {
      const L = abrir(A, 'mtSalao', { W: 12, D: 9, H: 3.0, dist: 7.8, baixo: '#e8b4c0', alto: '#faf3f1', friso: '#c9a07a', piso: (nt) => C.PISO.lajota(nt('#f2ece8'), nt('#e2d8d4')), cortes: [['NE', 2.2, 2.0], ['SO', 2.4, 2.0]] });
      const { k, B, bx, bq, dc, nt, letreiro } = L, VD = '#c98a96', PR = '#d97a96', BR = '#f4f4f0', CZ = '#d8c0a8', RG = '#c9a07a';
      // ---- as três bancadas (norte): o espelho com as lâmpadas, a bancada com os produtos, a cadeira e o cabelo no chão
      for (const [i, x] of [[0, -3.0], [1, -0.8], [2, 1.4]]) {
        bx(1.2, 0.85, 0.45, BR, x, 0, -4.25); bx(1.24, 0.04, 0.5, VD, x, 0.85, -4.25); for (let j = 0; j < 3; j++) bx(0.08, 0.18 + j * 0.04, 0.08, ['#e86a9a', '#3fb7b0', '#f2c230'][j], x - 0.4 + j * 0.14, 0.89, -4.3); bx(0.3, 0.14, 0.2, '#3a3a40', x + 0.35, 0.89, -4.3); bq(x, -4.25, 1.24, 0.5);
        k.quadro(B, 'N', x, 1.75, 1.0, 1.1, (g, w, h) => { pxl(g, '#2a2a2e', 0, 0, w, h); pxl(g, '#bcd4e0', 5, 5, w - 10, h - 10); pxl(g, '#e4f0f6', 9, 8, 3, h - 16); for (let q = 0; q < 4; q++) { pxl(g, '#fff4c8', 1, 6 + q * (h - 12) / 3, 3, 3); pxl(g, '#fff4c8', w - 4, 6 + q * (h - 12) / 3, 3, 3); } }, { ppm: 40 });
        cadeiraCorte(bx, bq, k, B, x, -2.7, PR);
        dc({ x, y: 0.01, z: -2.7, w: 1.2, h: 1.1, ry: 0, plano: 'h', ppm: 16, d: (g, w, h) => { for (let q = 0; q < 26; q++) pxl(g, nt(['#3a2a1a', '#6a4428', '#1c140f'][q % 3]), (q * 7 + i * 5) % (w - 2), (q * 11 + i * 3) % (h - 2), 2, 1); } });
      }
      bx(0.4, 0.8, 0.4, BR, 0.3, 0, -4.25); bx(0.42, 0.03, 0.42, VD, 0.3, 0.45, -4.25); for (let j = 0; j < 3; j++) bx(0.06, 0.12, 0.2, ['#3a3a40', CZ, '#e86a9a'][j], 0.18 + j * 0.12, 0.8, -4.25); bq(0.3, -4.25, 0.42, 0.42);   // o carrinho das ferramentas (no vão entre as bancadas)
      letreiro('N', 3.0, 2.25, 1.5, 0.4, VD, BR, T(TXS.sal));
      for (const x of [-3.0, -0.8, 1.4]) { bx(0.03, 3.0 - 2.24, 0.03, '#2a2a2e', x, 2.24, -3.2); k.prisma(B, x, -3.2, 0.2, 2.0, 2.12, RG, 8); k.prisma(B, x, -3.2, 0.09, 2.12, 2.25, RG, 8); bx(0.22, 0.02, 0.22, '#fff4c8', x, 1.99, -3.2); }   // os pendentes em ouro rosé
      // ---- os lavatórios (oeste): a cuba na parede, a cadeira reclinada e a prateleira de toalhas
      for (const z of [-3.2, -1.8]) { bx(0.5, 0.85, 0.6, PR, -5.7, 0, z); bx(0.46, 0.12, 0.5, BR, -5.7, 0.85, z); bx(0.04, 0.18, 0.04, CZ, -5.85, 0.97, z); bx(0.6, 0.45, 0.6, '#b86a80', -5.05, 0, z); bx(0.42, 0.3, 0.6, '#b86a80', -5.4, 0.45, z); bx(0.2, 0.1, 0.4, '#3a3a40', -5.6, 0.72, z); bq(-5.35, z, 1.3, 0.62); }
      bx(0.3, 0.04, 1.6, BR, -5.85, 1.55, -2.5); for (let i = 0; i < 5; i++) k.prisma(B, -5.85, -3.15 + i * 0.32, 0.1, 1.59, 1.71, ['#f4a6c0', BR, '#e86a9a', BR, '#f4a6c0'][i], 6);
      // ---- a recepção (oeste, mais ao sul): o balcão, a atendente e a prateleira de produtos atrás
      bx(0.55, 1.0, 1.8, BR, -4.3, 0, 0.9); bx(0.62, 0.05, 1.9, VD, -4.3, 1.0, 0.9); bx(0.02, 0.3, 1.7, VD, -4.01, 0.5, 0.9); bx(0.3, 0.2, 0.26, '#3a3a40', -4.35, 1.05, 0.4); bx(0.14, 0.18, 0.14, '#e86a9a', -4.25, 1.05, 1.4); bq(-4.3, 0.9, 0.62, 1.9);
      bx(0.36, 1.9, 1.8, BR, -5.8, 0, 0.9); for (let n = 0; n < 3; n++) { bx(0.34, 0.03, 1.76, '#f2e6e8', -5.78, 0.5 + n * 0.5, 0.9); for (let i = 0; i < 6; i++) bx(0.1, 0.2 + (i % 2) * 0.06, 0.1, ['#3fb7b0', '#e86a9a', '#f2c230', '#7a4fb0', BR, '#e8742a'][(i + n) % 6], -5.75, 0.53 + n * 0.5, 0.2 + i * 0.28); } bq(-5.8, 0.9, 0.38, 1.82);
      atendente(B, 'mtSalao', { fem: true, x: -5.1, z: 0.9, yaw: LESTE, cores: [VD, '#2a2a2e', BR, PR], ax: -3.3, az: 0.9, nome: T(TXS.nSal), seed: 529 });
      // ---- a mesa de manicure e o secador de capacete (leste)
      bx(1.0, 0.04, 0.55, BR, 2.8, 0.72, 0.4); for (const [dx, dz] of [[-0.45, -0.22], [0.45, -0.22], [-0.45, 0.22], [0.45, 0.22]]) bx(0.05, 0.72, 0.05, CZ, 2.8 + dx, 0, 0.4 + dz); for (let i = 0; i < 5; i++) bx(0.04, 0.08, 0.04, ['#c8352b', '#e86a9a', '#7a4fb0', '#f2c230', '#2a64b8'][i], 2.5 + i * 0.08, 0.76, 0.3); bx(0.2, 0.02, 0.14, '#f4ecd8', 2.95, 0.76, 0.45); bx(0.04, 0.4, 0.04, CZ, 3.2, 0.76, 0.25); bx(0.16, 0.06, 0.12, VD, 3.12, 1.14, 0.3); bq(2.8, 0.4, 1.02, 0.57);
      L.cadeira(2.8, 1.0, NORTE, VD, BR); L.cadeira(2.8, -0.2, SUL, VD, BR, false);
      bx(0.6, 0.45, 0.6, VD, 5.2, 0, -1.2); bx(0.12, 0.6, 0.6, VD, 5.45, 0.45, -1.2); bx(0.06, 1.6, 0.06, CZ, 5.6, 0, -1.6); bx(0.6, 0.06, 0.06, CZ, 5.35, 1.6, -1.6); bx(0.56, 0.36, 0.56, '#dfe8ec', 5.05, 1.3, -1.2); bx(0.46, 0.04, 0.46, '#c9d3db', 5.05, 1.3, -1.2); bq(5.25, -1.3, 0.8, 0.86); B.sentar(5.2, -1.2, -1, 0, 0.45);
      // ---- a espera (sudeste): o sofá, a mesinha com as revistas, os pôsteres de cortes e a planta
      const lug = k.sofa(B, { x: 5.4, z: 2.4, f: OESTE, len: 1.9, cor: '#e86a9a', lugares: 2, almofadas: [{ b: 0.5, cor: '#f4f4f0' }] }); B.sentar(lug[0].x, lug[0].z, -1, 0, 0.46);   // um lugar é do jogador, o outro dos clientes
      bx(0.5, 0.36, 0.8, '#e8eef0', 3.6, 0, 2.4); bx(0.3, 0.02, 0.22, '#e86a9a', 3.55, 0.36, 2.2); bx(0.26, 0.02, 0.2, '#3fb7b0', 3.63, 0.38, 2.55); bq(3.6, 2.4, 0.52, 0.82);
      k.quadro(B, 'L', 2.4, 1.85, 2.2, 1.0, (g, w, h) => { pxl(g, '#4f8a4a', 0, 0, w, h); for (let q = 0; q < 40; q++) { const x = (q * 37) % (w - 6) + 3, y = (q * 23) % (h - 6) + 3; g.fillStyle = ['#f4a6c0', '#f4f4f0', '#e86a9a', '#f2d0dc', '#c98a96'][q % 5]; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); pxl(g, '#f2c230', x, y, 1, 1); } }, { ppm: 24 });   // a parede de flores
      k.planta(B, 5.5, 3.95, 1.2); k.planta(B, -3.3, 2.2, 1.0);
      // ---- quem está lá: a cabeleireira cortando o cabelo da cliente na cadeira oeste (os outros clientes andam: roupasMetro.js)
      figurante(B, 'mtCab', 961, { fem: true, x: -3.0, z: -2.1, yaw: NORTE, cores: [VD, '#2a2a2e', BR, PR], nome: T(TXS.nCab2) });
      figurante(B, 'mtCli0', 962, { fem: true, x: -3.0, z: -2.7, senta: 0.58, yaw: NORTE, cores: ['#e86a9a', '#3a3a40', BR, '#2a2a2e'], nome: T(TX.nCli) });
      // ---- o espelho de corpo inteiro com a luz em anel (encostado na meia parede do recorte sudoeste, virado para o leste)
      bx(0.06, 1.8, 0.7, RG, -3.5, 0.05, 3.4); bx(0.02, 1.66, 0.58, '#bcd4e0', -3.46, 0.12, 3.4); bx(0.3, 0.05, 0.5, RG, -3.42, 0, 3.4); bq(-3.45, 3.4, 0.3, 0.72);
      for (let q = 0; q < 10; q++) { const a = q / 10 * Math.PI * 2; bx(0.04, 0.06, 0.06, '#fff4c8', -3.44, 2.0 + Math.sin(a) * 0.16, 3.4 + Math.cos(a) * 0.16); }
      k.luz(B, 0xfff4f0, 0.34, 11, -1.8, 2.7, -1.0); k.luz(B, 0xfff4f0, 0.28, 10, 3.0, 2.7, 1.2);
      exportarSalao(B, { vit: 'sal', cadeira: { x: 1.4, z: -2.7, h: 0.58 }, cam: { px: -0.3, py: 1.75, pz: -4.4, tx: 1.2, ty: 1.3, tz: -2.4 }, estilista: { x: 1.65, z: -2.1 }, porta: { x: 0, z: 3.8 },
        pontos: { sofa: { x: lug[1].x, z: lug[1].z, yaw: OESTE, senta: 0.46 }, revistas: { x: 3.6, z: 3.15, yaw: NORTE }, manicure: { x: 2.8, z: 1.0, yaw: NORTE, senta: 0.5 }, secador: { x: 5.2, z: -1.2, yaw: OESTE, senta: 0.45 },
          flores: { x: 4.6, z: 1.5, yaw: LESTE }, espelho: { x: -2.8, z: 3.4, yaw: OESTE }, caixa: { x: -3.5, z: 1.55, yaw: OESTE, caixa: 1 } } });
      return C.pronto(B);
    }

    // qual dos dois (o metropole guarda a escolha do mapa em M.salaoVar)
    function salao(A) { return (C.varSalao ? C.varSalao() : 'sal') === 'bar' ? salaoBar(A) : salaoSal(A); }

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
      // (8.0.44) pedido do Herick: o vaivém dos clientes (o motor é o do roupasMetro.js): olham os carros, a moto, os pneus, as cores, sentam com a vendedora ou no sofá, tomam um café
      // (8.10.0, pedido do Herick) cada veículo exposto abre o salão nele, e o painel das cores abre na pintura (concessionaria.js)
      if (C.FN.mtConc) { B.ac(-2.8, 1.95, 1.35, TX.concV, () => C.FN.mtConc({ id: c1.id })); B.ac(3.8, 3.15, 1.35, TX.concV, () => C.FN.mtConc({ id: c2.id })); B.ac(-4.3, 3.3, 1.1, TX.concV, () => C.FN.mtConc({ id: mo.id })); B.ac(7.0, -3.0, 1.2, () => (Object.keys(m.veic).length ? TX.concP : TX.concV), () => C.FN.mtConc({ pintura: true })); }
      B.R.mtFluxo = { vit: 'conc', porta: { x: 0, z: 4.9 }, semSacola: true, pontos: { carro1: { x: -2.2, z: 2.0, yaw: NORTE }, carro2: { x: 3.8, z: 3.15, yaw: NORTE }, moto: { x: -4.15, z: 3.3, yaw: OESTE }, pneus: { x: -6.6, z: -1.5, yaw: OESTE }, cores: { x: 7.1, z: -3.0, yaw: LESTE },
        mesa: { x: 0.75, z: -3.55, yaw: NORTE, senta: 0.5 }, sofa0: { x: lug[0].x, z: lug[0].z, yaw: NORTE, senta: 0.46 }, sofa1: { x: lug[1].x, z: lug[1].z, yaw: NORTE, senta: 0.46 }, cafe: { x: 3.2, z: 4.3, yaw: SUL } } };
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
      // (8.0.44) o vaivém dos clientes (roupasMetro.js): o mural dos imóveis, a maquete, o cavalete do lançamento, o café, o sofá e a mesa do corretor
      B.R.mtFluxo = { vit: 'imob', porta: { x: 0, z: 3.9 }, semSacola: true, lot: (h) => (h >= 9 && h < 18 ? 2 : 1), pontos: { mural: { x: 5.15, z: -0.4, yaw: LESTE }, maquete: { x: 3.0, z: 1.7, yaw: NORTE }, cavalete: { x: -1.8, z: 3.75, yaw: NORTE }, cafe: { x: 4.85, z: 3.4, yaw: LESTE },
        sofa0: { x: lug[0].x, z: lug[0].z, yaw: LESTE, senta: 0.46 }, sofa1: { x: lug[1].x, z: lug[1].z, yaw: LESTE, senta: 0.46 }, corretor: { x: -3.0, z: -2.2, yaw: NORTE, senta: 0.5 } } };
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

    // ================================================================ (8.0.32, pedido do Herick) O ESTÚDIO DE TATUAGEM E A LOJA DE ACESSÓRIOS
    //   Os dois exportam R.mtEst para o estiloMetro.js: vit ('tat' ou 'joa'), a porta, os pontos dos clientes (andam com o motor do
    //   roupasMetro.js), onde o jogador se mostra (mostra) com a câmera de prova (cam) e, no estúdio, a maca dele (cadeira) e onde o
    //   tatuador fica (prof). Os dois cantos recortados, como nas outras lojas; nada alto na parede sul.
    const TXE = {
      tat: X('TINTA VIVA', 'LIVING INK', 'TINTA VIVA', 'INCHIOSTRO VIVO', 'ENCRE VIVE'), joa: X('BRILHO RARO', 'RARE SHINE', 'BRILLO RARO', 'BRILLO RARO', 'ÉCLAT RARE'),
      nTat: X('Dante (tatuador)', 'Dante (tattoo artist)', 'Dante (tatuador)', 'Dante (tatuatore)', 'Dante (tatoueur)'), nJoa: X('Valentina (consultora)', 'Valentina (consultant)', 'Valentina (asesora)', 'Valentina (consulente)', 'Valentina (conseillère)'),
      nTat2: X('Tatuadora', 'Tattoo artist', 'Tatuadora', 'Tatuatrice', 'Tatoueuse'), oculos: X('ÓCULOS', 'EYEWEAR', 'GAFAS', 'OCCHIALI', 'LUNETTES'), relogios: X('RELÓGIOS', 'WATCHES', 'RELOJES', 'OROLOGI', 'MONTRES'),
    };
    // a folha de desenhos da parede (os flashes): 6 tatuagens da casa, cada uma no seu quadradinho, num só quadro (1 textura)
    function folhaFlash(g, w, h) {
      pxl(g, '#f2ead8', 0, 0, w, h); const L = (typeof TATUAGENS !== 'undefined' ? TATUAGENS.filter((t) => t.metro && !t.faixa && !t.fechada) : []).slice(0, 6), cw = w / 3, ch = h / 2;
      L.forEach((t, i) => { try { const cv = desenhoTatuagem(t.k); if (!cv) return; const x = (i % 3) * cw, y = Math.floor(i / 3) * ch, e = Math.min((cw - 6) / cv.width, (ch - 6) / cv.height); g.drawImage(cv, x + (cw - cv.width * e) / 2, y + (ch - cv.height * e) / 2, cv.width * e, cv.height * e); pxl(g, '#8a7a5a', x, y, cw, 1); pxl(g, '#8a7a5a', x, y, 1, ch); } catch (e) { /* sem desenho */ } });
    }
    // a maca de tatuagem (o encosto inclinado para a cabeça no norte), o banquinho com rodas, o braço da luminária e a bandeja de tintas
    function maca(bx, bq, k, B, x, z, cor) {
      bx(0.56, 0.1, 1.5, '#8a9098', x, 0.42, z); bx(0.1, 0.42, 0.1, '#c9ced4', x, 0, z); bx(0.5, 0.04, 0.5, '#8a9098', x, 0, z);
      bx(0.6, 0.12, 1.0, cor, x, 0.52, z + 0.25); bx(0.6, 0.12, 0.6, cor, x, 0.62, z - 0.5); bx(0.6, 0.08, 0.22, cor, x, 0.74, z - 0.82); bq(x, z, 0.66, 1.6);
      for (const s2 of [-1, 1]) bx(0.08, 0.06, 0.6, cor, x + s2 * 0.32, 0.64, z + 0.1);
    }
    function estacao(bx, bq, k, B, x, z, lado, corTinta) {   // a bandeja das tintas e a luminária (lado: +1 a leste da maca, -1 a oeste)
      const tx = x + lado * 0.75; bx(0.06, 0.82, 0.06, '#c9ced4', tx, 0, z - 0.2); bx(0.5, 0.03, 0.36, '#c9ced4', tx, 0.82, z - 0.2);
      for (let i = 0; i < 6; i++) bx(0.05, 0.08, 0.05, corTinta[i % corTinta.length], tx - 0.18 + i * 0.07, 0.85, z - 0.3); bx(0.12, 0.04, 0.06, '#2a2a2e', tx + 0.12, 0.85, z - 0.1); bx(0.08, 0.1, 0.08, '#f4f4f0', tx - 0.14, 0.85, z - 0.08);   // as tintas, a máquina e as luvas
      bq(tx, z - 0.2, 0.52, 0.4); bx(0.04, 1.7, 0.04, '#2a2a2e', x + lado * 1.45, 0, z + 0.3); bx(1.3, 0.04, 0.04, '#2a2a2e', x + lado * 0.8, 1.7, z + 0.3); bx(0.22, 0.12, 0.22, '#2a2a2e', x + lado * 0.15, 1.6, z + 0.3); bx(0.16, 0.02, 0.16, '#fff8e0', x + lado * 0.15, 1.59, z + 0.3);
      bq(x + lado * 1.45, z + 0.3, 0.1, 0.1);   // (8.0.45, pedido do Herick: margem de respiro) o pé da luminária saiu de onde o tatuador fica (o braço dela ficou mais comprido): ele trabalha a quase 1 m do cliente, sem encostar
      k.prisma(B, x - lado * 0.7, z + 0.5, 0.2, 0, 0.06, '#2a2a2e', 6); bx(0.06, 0.4, 0.06, '#c9ced4', x - lado * 0.7, 0.06, z + 0.5); bx(0.36, 0.08, 0.36, '#1c1c22', x - lado * 0.7, 0.46, z + 0.5); bq(x - lado * 0.7, z + 0.5, 0.4, 0.4);   // o banquinho
    }
    function tatuagem(A) {
      const CON = (nt) => ({ m: 1.2, d: (g, w, h) => { pxl(g, nt('#4a4a52'), 0, 0, w, h); for (let q = 0; q < 30; q++) pxl(g, nt(['#55555e', '#3e3e46', '#5c5c66'][q % 3]), (q * 13) % w, (q * 7) % h, 3, 2); } });
      const L = abrir(A, 'mtTatu', { W: 12, D: 9, H: 3.1, dist: 7.8, baixo: '#1c1c22', alto: '#33333e', friso: '#e83a8a', piso: CON, cortes: [['NO', 2.0, 1.8], ['SE', 2.2, 1.8]] });
      const { k, B, bx, bq, dc, nt, letreiro } = L, PT_ = '#1c1c22', NE = '#e83a8a', CI = '#2ab8c8', MD = '#5a3a2a', BR = '#f4f4f0', CZ = '#c9ced4';
      // ---- as duas estações (norte): a maca, a bandeja das tintas, a luminária, o banquinho; a da oeste com alguém tatuando
      maca(bx, bq, k, B, -1.7, -3.0, '#2a2a30'); estacao(bx, bq, k, B, -1.7, -3.0, -1, ['#c0301a', '#2a6ab8', '#f5d44a', '#1c1c22', '#2a8a4a', '#e83a8a']);
      maca(bx, bq, k, B, 2.0, -3.0, '#3a1c2a'); estacao(bx, bq, k, B, 2.0, -3.0, 1, ['#1c1c22', '#e8741a', '#9a4ae8', '#2ab8c8', '#f4f4f0', '#c0301a']);
      bx(0.04, 1.6, 2.4, '#2a2a30', 0.15, 0, -3.3); bq(0.15, -3.3, 0.08, 2.4);   // a divisória baixa entre as estações
      k.quadro(B, 'N', -1.7, 1.9, 1.5, 1.0, (g, w, h) => folhaFlash(g, w, h), { moldura: PT_, ppm: 48 });
      k.quadro(B, 'N', 2.0, 1.9, 1.5, 1.0, (g, w, h) => { pxl(g, PT_, 0, 0, w, h); for (let i = 0; i < 5; i++) pxl(g, ['#e83a8a', '#2ab8c8', '#f5d44a', '#9a4ae8', '#e8741a'][i], 6 + i * (w - 12) / 5, 8, (w - 20) / 5, h - 16); k.texto(g, 'INK', w / 2, h / 2 + 2, 10, BR); }, { moldura: NE, ppm: 48 });
      // ---- a parede dos desenhos (oeste): a folha grande, o espelho de corpo inteiro e o arquivo de pastas
      k.quadro(B, 'O', -0.6, 1.7, 2.2, 1.3, (g, w, h) => folhaFlash(g, w, h), { moldura: MD, ppm: 48 });
      bx(0.5, 1.0, 1.1, MD, -5.7, 0, 1.6); for (let i = 0; i < 3; i++) bx(0.52, 0.02, 1.0, '#3a2418', -5.7, 0.3 + i * 0.3, 1.6); bx(0.3, 0.06, 0.4, '#e83a8a', -5.65, 1.0, 1.4); bq(-5.7, 1.6, 0.52, 1.12);   // o arquivo (e o álbum em cima)
      // ---- a recepção (leste, perto da porta): o balcão com o neon, a vitrine dos piercings, o caixa
      bx(0.6, 1.0, 2.0, PT_, 4.6, 0, 0.6); bx(0.68, 0.05, 2.1, '#3a3a44', 4.6, 1.0, 0.6); bx(0.02, 0.06, 2.0, NE, 4.29, 0.82, 0.6); bx(0.3, 0.22, 0.26, '#2a2a2e', 4.65, 1.05, 0.2); bq(4.6, 0.6, 0.68, 2.1);
      bx(0.4, 0.14, 0.6, '#9ad0e8', 4.62, 1.05, 1.15); for (let i = 0; i < 6; i++) bx(0.03, 0.03, 0.03, [CZ, '#d9aa2b', NE][i % 3], 4.55 + (i % 2) * 0.1, 1.2, 0.95 + i * 0.07);   // a vitrine dos piercings
      atendente(B, 'mtTatu', { fem: false, x: 5.3, z: 0.6, yaw: OESTE, cores: [PT_, PT_, NE, PT_], ax: 3.75, az: 0.6, nome: T(TXE.nTat), seed: 731 });
      letreiro('L', -1.6, 2.2, 2.2, 0.5, PT_, NE, T(TXE.tat));
      // ---- a espera (sudoeste): o sofá de couro, a mesinha com os álbuns, o toca-discos, a caveira e o neon da caveira
      const lug = k.sofa(B, { x: -4.4, z: 3.85, f: NORTE, len: 2.0, cor: '#3a1c2a', cor2: '#4a2a3a', lugares: 2 }); for (const q of lug) B.sentar(q.x, q.z, 0, -1, 0.46);
      bx(1.0, 0.36, 0.5, MD, -4.4, 0, 2.2); bx(0.36, 0.04, 0.4, '#e83a8a', -4.6, 0.36, 2.2); bx(0.36, 0.05, 0.4, '#2ab8c8', -4.15, 0.36, 2.18); bq(-4.4, 2.2, 1.02, 0.52);   /* (8.1.10) quase 1 m entre a mesinha e o sofá: dava 34 cm e quem ia sentar atravessava os dois */   // (8.0.32) o sofá encostado na parede: ninguém passa por trás dele
      bx(0.6, 0.8, 0.5, MD, -2.4, 0, 3.7); bx(0.5, 0.06, 0.42, PT_, -2.4, 0.8, 3.7); k.prisma(B, -2.4, 3.7, 0.18, 0.86, 0.88, '#1c1c1f', 12); bq(-2.4, 3.7, 0.62, 0.52);   // o toca-discos
      bx(0.22, 0.2, 0.22, BR, -5.75, 1.15, 0.9); bx(0.06, 0.05, 0.02, PT_, -5.65, 1.25, 0.84); bx(0.06, 0.05, 0.02, PT_, -5.65, 1.25, 0.96);   // a caveira de enfeite
      dc({ x: -1.6, y: 0.008, z: 1.0, w: 3.0, h: 2.0, ry: 0, plano: 'h', ppm: 12, d: (g, w, h) => { pxl(g, nt('#2a1c2a'), 0, 0, w, h); pxl(g, nt(NE), 2, 2, w - 4, 1); pxl(g, nt(NE), 2, h - 3, w - 4, 1); for (let q = 0; q < 8; q++) pxl(g, nt(CI), 6 + q * (w - 12) / 8, h / 2, 2, 2); } });
      k.planta(B, 5.4, 3.9, 1.1, '#2a2a30'); k.planta(B, -5.45, -3.95, 1.0, '#2a2a30');   /* (8.1.10) aparecia colada no braço dele na prova */
      // ---- o neon na parede leste (a mariposa da casa) e as luzes
      k.quadro(B, 'L', 2.6, 2.0, 1.0, 0.8, (g, w, h) => { pxl(g, PT_, 0, 0, w, h); g.strokeStyle = NE; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w / 2, h - 6); g.stroke(); g.strokeStyle = CI; g.beginPath(); g.ellipse(w / 2 - 9, h / 2, 9, 12, 0.3, 0, Math.PI * 2); g.ellipse(w / 2 + 9, h / 2, 9, 12, -0.3, 0, Math.PI * 2); g.stroke(); }, { ppm: 40 });
      figurante(B, 'mtTat2', 1301, { fem: true, x: -2.72, z: -2.3, yaw: LESTE + 0.53, cores: [PT_, PT_, NE, PT_], nome: T(TXE.nTat2) });   // (8.0.45) a tatuadora da outra maca também ficou a quase 1 m do cliente dela (os dois corpos se encostavam)
      figurante(B, 'mtTatC', 1302, { fem: false, x: -1.7, z: -2.9, senta: 0.62, yaw: SUL, cores: ['#2a64b8', '#3a3a40', BR, PT_], nome: T(TX.nCli) });
      k.luz(B, 0xffe8f0, 0.4, 12, -1.0, 2.8, -1.4); k.luz(B, 0xf0f8ff, 0.36, 11, 2.6, 2.8, 1.4);
      B.R.mtEst = { vit: 'tat', porta: { x: 0, z: 3.8 }, cadeira: { x: 2.0, z: -2.95, h: 0.62 }, prof: { x: 3.02, z: -2.35 }, mostra: { x: -4.2, z: 0.2, yaw: LESTE }, reserva: ['flash', 'arquivo'],
        pontos: { sofa0: { x: lug[0].x, z: lug[0].z, yaw: NORTE, senta: 0.46 }, sofa1: { x: lug[1].x, z: lug[1].z, yaw: NORTE, senta: 0.46 }, flash: { x: -4.9, z: -0.7, yaw: OESTE }, arquivo: { x: -5.0, z: 1.4, yaw: OESTE },
          piercing: { x: 3.9, z: 1.4, yaw: LESTE }, neon: { x: 5.2, z: 2.6, yaw: LESTE }, discos: { x: -2.4, z: 3.0, yaw: SUL }, caixa: { x: 3.85, z: 0.3, yaw: LESTE, caixa: 1 } } };
      return C.pronto(B);
    }
    function joalheria(A) {
      const MAR = (nt) => C.PISO.lajota(nt('#f4f0ea'), nt('#e4ddd4'));
      const L = abrir(A, 'mtJoia', { W: 12, D: 9, H: 3.2, dist: 7.8, baixo: '#2a1e1a', alto: '#f4ede2', friso: '#c9a043', piso: MAR, cortes: [['NE', 2.0, 1.8], ['SO', 2.2, 1.8]] });
      const { k, B, bx, bq, dc, nt, letreiro } = L, MD = '#2a1e1a', OU = '#c9a043', VE = '#5a1424', CR = '#f4ede2', VI = '#cfe4ee', AZ = '#1a2a4a';
      // ---- as vitrines do norte (madeira escura, veludo, o vidro em cima): relógios, colares nos bustos, brincos e anéis
      for (const [x, tipo] of [[-3.4, 'rel'], [-0.9, 'col'], [1.6, 'bri']]) {
        bx(2.0, 0.9, 0.6, MD, x, 0, -4.1); bx(2.02, 0.03, 0.62, OU, x, 0.9, -4.1); bx(1.9, 0.02, 0.5, VE, x, 0.93, -4.1); bq(x, -4.1, 2.04, 0.64);
        for (const s2 of [-1, 1]) bx(0.03, 0.3, 0.52, VI, x + s2 * 0.98, 0.93, -4.1); bx(2.0, 0.03, 0.03, VI, x, 1.23, -3.82);
        for (let i = 0; i < 5; i++) { const ix = x - 0.76 + i * 0.38;
          if (tipo === 'rel') { bx(0.08, 0.04, 0.12, ['#3a2618', '#c9ced4', '#1c1c20', '#d9aa2b', '#1a3a7a'][i], ix, 0.95, -4.1); bx(0.07, 0.02, 0.07, ['#f2ead8', '#1a3a7a', '#16181c', '#d9aa2b', '#c9ced4'][i], ix, 0.99, -4.1); }
          else if (tipo === 'col') { bx(0.12, 0.2, 0.08, '#e8e0d4', ix, 0.95, -4.15); bx(0.16, 0.06, 0.1, '#e8e0d4', ix, 1.15, -4.15); bx(0.02, 0.1, 0.02, ['#d9aa2b', '#c9ced4', '#f4f0e6', '#d99a86', '#d9aa2b'][i], ix, 1.02, -4.1); }
          else { bx(0.1, 0.06, 0.1, '#e8e0d4', ix, 0.95, -4.1); bx(0.03, 0.03, 0.03, ['#e8f4ff', '#2a9a5a', '#d9aa2b', '#b3202a', '#2a6ab8'][i], ix, 1.01, -4.1); }
        }
      }
      k.quadro(B, 'N', -0.9, 2.0, 2.2, 0.9, (g, w, h) => { pxl(g, MD, 0, 0, w, h); pxl(g, OU, 0, 0, w, 2); pxl(g, OU, 0, h - 2, w, 2); k.texto(g, T(TXE.joa), w / 2, h / 2 + 2, Math.round(h * 0.42), OU); }, { ppm: 40 });
      // ---- a parede dos óculos (oeste): três prateleiras de vidro com os óculos em fila e o espelho pequeno
      bx(0.3, 2.0, 2.6, MD, -5.85, 0, -0.6); bq(-5.85, -0.6, 0.32, 2.62);
      for (let n = 0; n < 4; n++) { const y = 0.6 + n * 0.4; bx(0.3, 0.02, 2.5, VI, -5.7, y, -0.6); for (let i = 0; i < 7; i++) { const cz = -1.7 + i * 0.36, c = ['#141414', '#d9aa2b', '#2a7ac8', '#6a3a1a', '#c9ced4', '#4a2a3a', '#24443a'][(i + n) % 7]; bx(0.02, 0.05, 0.22, c, -5.6, y + 0.04, cz); bx(0.03, 0.06, 0.09, '#1c2a3a', -5.59, y + 0.03, cz - 0.05); bx(0.03, 0.06, 0.09, '#1c2a3a', -5.59, y + 0.03, cz + 0.05); } }
      letreiro('O', -0.6, 2.35, 1.6, 0.36, MD, OU, T(TXE.oculos));
      // ---- a ilha dos relógios (no meio, a leste do corredor): o pedestal com a redoma e os três relógios girando no expositor
      bx(1.1, 0.95, 1.1, MD, 2.6, 0, 0.0); bx(1.14, 0.03, 1.14, OU, 2.6, 0.95, 0.0); bq(2.6, 0.0, 1.16, 1.16);
      for (const [dx, dz, c] of [[-0.25, -0.2, '#d9aa2b'], [0.25, -0.2, '#c9ced4'], [0, 0.25, '#1c1c20']]) { bx(0.12, 0.2, 0.12, CR, 2.6 + dx, 0.98, dz); bx(0.14, 0.06, 0.04, c, 2.6 + dx, 1.12, dz + 0.07); bx(0.09, 0.09, 0.01, c === '#1c1c20' ? '#2a3a5a' : '#f2ead8', 2.6 + dx, 1.12, dz + 0.095); }
      for (const s2 of [-1, 1]) { bx(0.02, 0.5, 1.0, VI, 2.6 + s2 * 0.5, 0.98, 0.0); bx(1.0, 0.5, 0.02, VI, 2.6, 0.98, s2 * 0.5); }
      letreiro('L', 0.8, 2.3, 1.6, 0.36, MD, OU, T(TXE.relogios));
      // ---- o espelho de prova (leste): o espelho de pé com moldura dourada, o banquinho de veludo e o tapete
      bx(0.12, 1.9, 0.9, OU, 5.85, 0, -2.2); bx(0.06, 1.7, 0.74, '#bcd4e0', 5.78, 0.1, -2.2); bx(0.02, 1.5, 0.08, '#e4f0f6', 5.75, 0.2, -2.4); bq(5.85, -2.2, 0.14, 0.92);
      k.tapete(B, 4.7, -2.2, 1.6, 1.4, (g, w, h) => { pxl(g, nt(VE), 0, 0, w, h); pxl(g, nt(OU), 2, 2, w - 4, h - 4); pxl(g, nt(VE), 3, 3, w - 6, h - 6); }, 20);
      // ---- o caixa perto da porta (leste): o balcão de mármore com a máquina e as caixinhas de presente
      bx(1.8, 1.0, 0.6, MD, 3.4, 0, 2.8); bx(1.9, 0.05, 0.7, '#ece6da', 3.4, 1.0, 2.8); bx(1.8, 0.06, 0.02, OU, 3.4, 0.8, 2.49); bx(0.3, 0.2, 0.26, '#2a2a2e', 3.0, 1.05, 2.8); for (let i = 0; i < 3; i++) bx(0.16, 0.1, 0.16, [VE, AZ, OU][i], 3.6 + i * 0.22, 1.05, 2.8); bq(3.4, 2.8, 1.9, 0.7);
      atendente(B, 'mtJoia', { fem: true, x: 3.4, z: 3.35, yaw: NORTE, cores: [AZ, AZ, CR, OU], ax: 3.4, az: 2.0, nome: T(TXE.nJoa), seed: 742 });
      // ---- a espera (sudoeste): as duas poltronas de veludo, a mesinha com o espumante e as flores, o lustre
      for (const x of [-4.6, -3.2]) k.cadeira(B, x, 3.0, NORTE, VE, OU), B.sentar(x, 3.0, 0, -1, 0.5);
      bx(0.6, 0.5, 0.6, MD, -3.9, 0, 2.2); bx(0.62, 0.03, 0.62, OU, -3.9, 0.5, 2.2); bx(0.06, 0.24, 0.06, '#2a5a2a', -4.0, 0.53, 2.2); bx(0.1, 0.1, 0.1, '#f2a0b8', -4.0, 0.77, 2.2); bx(0.06, 0.16, 0.06, '#f4e8c0', -3.75, 0.53, 2.25); bq(-3.9, 2.2, 0.62, 0.62);
      for (const [x, z] of [[0, -1.2], [-3.0, -1.8]]) { bx(0.03, 3.2 - 2.4, 0.03, OU, x, 2.4, z); k.prisma(B, x, z, 0.4, 2.2, 2.3, OU, 10); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; bx(0.04, 0.12, 0.04, '#f4f8ff', x + Math.cos(a) * 0.32, 2.08, z + Math.sin(a) * 0.32); } bx(0.3, 0.02, 0.3, '#fff4c8', x, 2.19, z); }   // os lustres
      k.planta(B, -5.4, 3.9, 1.2); k.planta(B, 1.5, 3.9, 1.1, '#2a1e1a'); k.planta(B, 5.4, 0.9, 1.0, '#2a1e1a');
      dc({ x: -0.4, y: 0.008, z: 0.4, w: 3.0, h: 2.2, ry: 0, plano: 'h', ppm: 12, d: (g, w, h) => { pxl(g, nt(VE), 0, 0, w, h); pxl(g, nt(OU), 1, 1, w - 2, h - 2); pxl(g, nt(VE), 2, 2, w - 4, h - 4); } });
      figurante(B, 'mtJoiC', 1311, { fem: true, x: -4.6, z: 3.0, senta: 0.5, yaw: NORTE, cores: ['#e86a9a', '#2a2a2e', CR, OU], nome: T(TX.nCli) });
      k.luz(B, 0xfff0d8, 0.42, 12, -1.0, 2.8, -1.2); k.luz(B, 0xfff4e0, 0.36, 11, 3.0, 2.8, 0.8);
      B.R.mtEst = { vit: 'joa', porta: { x: 0, z: 3.8 }, mostra: { x: 5.1, z: -2.2, yaw: OESTE },
        pontos: { vit0: { x: -3.4, z: -3.45, yaw: NORTE }, vit1: { x: -0.9, z: -3.45, yaw: NORTE }, vit2: { x: 1.6, z: -3.45, yaw: NORTE }, oculos: { x: -5.0, z: -0.9, yaw: OESTE }, ilha: { x: 2.6, z: 0.95, yaw: NORTE },
          pol: { x: -3.2, z: 3.0, yaw: NORTE, senta: 0.5 }, caixa: { x: 3.0, z: 2.05, yaw: SUL, caixa: 1 } } };
      return C.pronto(B);
    }

    // ---------------------------------------------------------------- (8.0.49, pedido do Herick) A SAGITÁRIO'S (18 x 12): a loja de esportes da cidade grande
    //   A maior loja da cidade, e de propósito a mais VAZIA no meio: o Herick pediu "espaços para respirar". Tudo que é alto fica encostado
    //   nas paredes norte, leste e oeste; o miolo tem só a raia laranja no chão (da porta ao caixa), o pedestal da bola e o pódio dos
    //   manequins. Os corredores têm de 1,6 a 3 m. Decoração de loja de marca (painéis de atleta, trilho de luz, madeira clara e grafite),
    //   sem trave nem rede. Seções: BOLAS (noroeste: a parede de bolas e o pedestal giratório), CHUTEIRAS (leste: a parede de 20 pares e
    //   o banco de prova), COMEMORAÇÕES (sudeste: o gramado de teste com o telão), camisas e espera (sudoeste), o caixa (norte).
    //   Exporta R.mtEsp para o esporteMetro.js (a venda, a prova, o teste no gramado, as bolas de verdade nas prateleiras) e R.mtFluxo
    //   para o roupasMetro.js (os clientes entram, olham as seções, passam no caixa e saem com a sacola).
    function esporte(A) {
      const L = abrir(A, 'mtEsporte', { W: 18, D: 12, H: 3.4, dist: 9.8, baixo: '#2a2e36', alto: '#eef0f2', friso: '#f26a1e', piso: (nt) => C.PISO.lajota(nt('#d9dcdf'), nt('#c8ccd0')) });
      const { k, B, bx, bq, dc, nt, letreiro } = L, GR = '#2a2e36', LA = '#f26a1e', MD = '#c9a678', BR = '#f4f4f0', CZ = '#aeb4bc', PR = '#16181c', VD = '#3f9a52';
      // ---- a raia de atletismo no chão, da porta até o caixa (o caminho do cliente), com os números das raias
      dc({ x: 0, y: 0.008, z: 1.15, w: 2.2, h: 8.6, ry: 0, plano: 'h', ppm: 10, d: (g, w, h) => { pxl(g, nt('#d8622a'), 0, 0, w, h); for (const x of [0, Math.round(w / 2) - 1, w - 1]) pxl(g, nt('#f4f4f0'), x, 0, 1, h); pxl(g, nt('#f4f4f0'), 0, h - 3, w, 1); k.texto(g, '1', Math.round(w * 0.25), h - 9, 7, nt('#f4f4f0')); k.texto(g, '2', Math.round(w * 0.75), h - 9, 7, nt('#f4f4f0')); } });
      // ---- o caixa (norte, no fim da raia): o balcão de madeira clara com a frente grafite, a máquina, as sacolas e as caixas atrás
      bx(3.6, 1.0, 0.7, GR, 0, 0, -4.55); bx(3.7, 0.05, 0.8, MD, 0, 1.0, -4.55); bx(3.6, 0.06, 0.02, LA, 0, 0.78, -4.19); bq(0, -4.55, 3.7, 0.8);
      bx(0.32, 0.22, 0.28, PR, -0.9, 1.05, -4.6); bx(0.2, 0.14, 0.02, '#7ad0e8', -0.9, 1.12, -4.45); for (let i = 0; i < 3; i++) bx(0.2, 0.28, 0.1, [LA, BR, GR][i], 0.7 + i * 0.26, 1.05, -4.6);
      bx(3.6, 1.5, 0.34, GR, 0, 0, -5.8); for (let n = 0; n < 3; n++) for (let i = 0; i < 9; i++) bx(0.34, 0.2, 0.3, [LA, BR, '#3a66c8', PR, BR, LA, '#d8262e', BR, GR][(i + n * 2) % 9], -1.52 + i * 0.38, 1.5 + n * 0.21, -5.8);
      k.quadro(B, 'N', 0, 2.85, 5.4, 0.9, (g, w, h) => { pxl(g, GR, 0, 0, w, h); pxl(g, LA, 0, h - 2, w, 2); const cx = 10, cy = Math.round(h / 2);
        for (let i = -6; i <= 6; i++) pxl(g, LA, cx + 4 - Math.round(Math.abs(i) * Math.abs(i) / 9), cy + i, 1, 1); pxl(g, BR, cx - 4, cy, 12, 1); pxl(g, BR, cx + 7, cy - 1, 1, 3); pxl(g, BR, cx + 8, cy, 1, 1);   // o arco e a flecha
        k.texto(g, T(TXSP.nome), w / 2 + 8, cy + 1, Math.round(h * 0.5), BR); }, { ppm: 28 });
      atendente(B, 'mtEsporte', { fem: false, x: 0, z: -5.15, yaw: SUL, cores: [LA, GR, BR, PR], ax: 0, az: -3.6, nome: T(TXSP.nVend), seed: 913 });
      // ---- BOLAS (noroeste): o painel ripado com duas prateleiras (as bolas de verdade entram no esporteMetro.js) e a faixa do letreiro
      bx(5.8, 2.3, 0.1, GR, -5.7, 0.35, -5.92); for (let i = 0; i < 12; i++) bx(0.03, 2.3, 0.02, '#3a4048', -8.45 + i * 0.5, 0.35, -5.86);
      for (const y of [0.78, 1.5]) { bx(5.8, 0.05, 0.46, MD, -5.7, y, -5.7); bx(5.8, 0.03, 0.02, LA, -5.7, y - 0.02, -5.47); }
      bx(5.8, 0.36, 0.5, GR, -5.7, 0, -5.7); bq(-5.7, -5.72, 5.9, 0.56);
      letreiro('N', -5.7, 2.95, 2.4, 0.42, GR, LA, T(TXSP.bolas));
      // o pedestal giratório (a bola em destaque fica em cima, girando devagar) com o anel de luz no chão
      k.prisma(B, -5.4, -2.3, 0.62, 0, 0.02, nt('#f4d8b0'), 14); k.prisma(B, -5.4, -2.3, 0.42, 0.02, 0.16, GR, 12); k.prisma(B, -5.4, -2.3, 0.3, 0.16, 0.95, MD, 10); k.prisma(B, -5.4, -2.3, 0.36, 0.95, 0.99, LA, 12); bq(-5.4, -2.3, 0.86, 0.86);
      // os dois cestos de arame (oeste) com as bolas de treino
      for (const z of [-2.9, -1.3]) { for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(0.03, 0.8, 0.03, CZ, -8.45 + dx * 0.38, 0, z + dz * 0.38); bx(0.82, 0.03, 0.82, CZ, -8.45, 0.8, z); bx(0.82, 0.03, 0.82, CZ, -8.45, 0.25, z);
        for (const [dx, dz, y] of [[-0.18, -0.18, 0.5], [0.18, -0.16, 0.5], [0.0, 0.2, 0.5], [0.02, -0.02, 0.84]]) k.bola(B, -8.45 + dx, y, z + dz, 0.17); bq(-8.45, z, 0.86, 0.86); }
      // o painel do atleta (oeste): a silhueta em faixas, sem rosto e sem clube
      k.quadro(B, 'O', 1.2, 2.3, 2.6, 1.7, (g, w, h) => { pxl(g, GR, 0, 0, w, h); for (let i = 0; i < 9; i++) pxl(g, i % 2 ? LA : '#f28a4a', 0, 4 + i * 5, Math.round(w * (0.3 + 0.6 * Math.abs(Math.sin(i * 1.1)))), 3); pxl(g, BR, w - 16, h - 9, 12, 2); pxl(g, BR, w - 16, h - 5, 8, 2); }, { ppm: 22, moldura: PR });
      // ---- CHUTEIRAS (leste): a parede com os 20 pares (as cores de cada uma), o banco de prova com o tapete e o espelho de pé
      bx(0.1, 2.5, 5.8, GR, 8.93, 0.3, -2.9); bx(0.5, 0.3, 5.8, GR, 8.72, 0, -2.9); bq(8.7, -2.9, 0.56, 5.9);
      const CHM = (typeof CHUTEIRAS !== 'undefined' ? CHUTEIRAS : []).filter((c) => c.metro);
      for (let n = 0; n < 4; n++) { const y = 0.62 + n * 0.5; bx(0.42, 0.04, 5.8, MD, 8.72, y, -2.9); bx(0.02, 0.03, 5.8, LA, 8.5, y - 0.02, -2.9);
        for (let i = 0; i < 5; i++) { const c = CHM[n * 5 + i] || { base: BR, det: LA, sola: PR }, z = -5.3 + i * 1.2; for (const dz of [-0.11, 0.11]) { bx(0.3, 0.05, 0.12, nt(c.sola || PR), 8.72, y + 0.04, z + dz); bx(0.28, 0.1, 0.11, nt(c.base), 8.72, y + 0.09, z + dz); bx(0.1, 0.07, 0.11, nt(c.cano || c.base), 8.81, y + 0.19, z + dz); bx(0.1, 0.03, 0.115, nt(c.det), 8.66, y + 0.13, z + dz); } } }
      letreiro('L', -2.9, 3.05, 2.6, 0.42, GR, LA, T(TXSP.chut));
      bx(0.5, 0.42, 1.9, MD, 6.3, 0, -2.9); bx(0.54, 0.05, 1.94, GR, 6.3, 0.42, -2.9); bq(6.3, -2.9, 0.56, 1.96); for (const z of [-3.45, -2.35]) B.sentar(6.3, z, 1, 0, 0.47);
      k.tapete(B, 7.35, -2.9, 1.3, 2.6, (g, w, h) => { pxl(g, nt(GR), 0, 0, w, h); pxl(g, nt(LA), 1, 1, w - 2, 1); pxl(g, nt(LA), 1, h - 2, w - 2, 1); }, 14);
      bx(0.7, 0.5, 0.06, '#bcd4e0', 7.4, 0.0, -0.95); bx(0.78, 0.04, 0.1, GR, 7.4, 0.5, -0.95); bx(0.78, 0.04, 0.16, GR, 7.4, 0, -0.95); bq(7.4, -0.95, 0.8, 0.2);   // o espelho baixo, inclinado para os pés
      // ---- COMEMORAÇÕES (sudeste): o gramado de teste (só chão: dá para andar por cima), o telão na parede e a mureta de LED
      dc({ x: 5.3, y: 0.009, z: 2.75, w: 6.6, h: 4.3, ry: 0, plano: 'h', ppm: 8, d: (g, w, h) => { for (let x = 0; x < w; x++) pxl(g, nt((x >> 3) % 2 ? '#3f9a52' : '#46a65a'), x, 0, 1, h); pxl(g, nt(BR), 0, 0, w, 1); pxl(g, nt(BR), 0, h - 1, w, 1); pxl(g, nt(BR), 0, 0, 1, h); pxl(g, nt(BR), w - 1, 0, 1, h); pxl(g, nt(BR), Math.round(w / 2), 0, 1, h);
        const cx = Math.round(w / 2), cy = Math.round(h / 2); for (let a = 0; a < 40; a++) pxl(g, nt(BR), cx + Math.round(Math.cos(a / 40 * 6.283) * 7), cy + Math.round(Math.sin(a / 40 * 6.283) * 7), 1, 1); } });
      k.quadro(B, 'L', 2.75, 2.35, 3.2, 1.3, (g, w, h) => { pxl(g, PR, 0, 0, w, h); pxl(g, '#12301c', 2, 2, w - 4, h - 4); for (let i = 0; i < 5; i++) pxl(g, i % 2 ? '#1a4a2a' : '#12301c', 2 + i * Math.round((w - 4) / 5), 2, Math.round((w - 4) / 5), h - 4);
        const x = Math.round(w / 2), y = h - 6; pxl(g, LA, x - 2, y - 12, 4, 6); pxl(g, '#e8b48a', x - 1, y - 16, 3, 3); pxl(g, LA, x - 6, y - 16, 2, 6); pxl(g, LA, x + 4, y - 16, 2, 6); pxl(g, BR, x - 2, y - 6, 2, 5); pxl(g, BR, x, y - 6, 2, 5);   // o boneco de braços para cima
        k.texto(g, T(TXSP.celeb), w / 2, 7, 6, BR); }, { ppm: 20, moldura: PR });
      bx(0.14, 0.5, 3.6, PR, 8.9, 0, 2.75); bx(0.02, 0.36, 3.5, LA, 8.82, 0.07, 2.75);
      // ---- o pódio dos manequins (a oeste da raia): os dois uniformes de treino
      bx(1.9, 0.14, 0.9, GR, -2.9, 0, -1.3); bx(1.94, 0.02, 0.94, LA, -2.9, 0.14, -1.3); bq(-2.9, -1.3, 1.96, 0.96);
      manequim((w, h, d, c, x, y, z) => bx(w, h, d, c, x, y + 0.16, z), () => {}, -3.35, -1.3, { calca: PR, top: LA }); manequim((w, h, d, c, x, y, z) => bx(w, h, d, c, x, y + 0.16, z), () => {}, -2.45, -1.3, { calca: '#3a66c8', top: BR, capuz: BR });
      // ---- as camisas e a espera (sudoeste): a mesa baixa com as pilhas dobradas, o banco e as plantas
      bx(1.9, 0.5, 1.0, MD, -5.6, 0, 2.2); bx(1.94, 0.04, 1.04, GR, -5.6, 0.5, 2.2); bq(-5.6, 2.2, 1.96, 1.06);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) k.pilha(B, -6.3 + i * 0.47, 0.54, 1.95 + j * 0.5, [[LA, BR, GR], [BR, '#3a66c8', BR], ['#d8262e', PR, BR], [VD, BR, '#f2c230']][(i + j) % 4], 0.34, 0.36);
      letreiro('O', 2.9, 2.8, 2.0, 0.4, GR, LA, T(TXSP.camisas));
      const lug = k.sofa(B, { x: -5.6, z: 5.35, f: NORTE, len: 2.2, cor: GR, cor2: LA, lugares: 2 }); for (const q of lug) B.sentar(q.x, q.z, 0, -1, 0.46);
      k.planta(B, -8.4, 5.3, 1.3, GR); k.planta(B, -8.4, 0.3, 1.2, GR); k.planta(B, 2.6, -5.5, 1.1, GR); k.planta(B, 8.45, 0.35, 1.1, GR);
      // ---- as luminárias penduradas em cima do que está à mostra (o trilho comprido no teto riscava a tela inteira e saiu)
      for (const [x, z] of [[-2.9, -1.3], [6.3, -2.9], [-5.6, 2.2]]) L.pendente(x, z, LA);
      k.luz(B, 0xfff4e4, 0.42, 18, -5.0, 3.0, -2.0); k.luz(B, 0xfff4e4, 0.42, 18, 5.0, 3.0, -2.0); k.luz(B, 0xf4fff0, 0.36, 16, 4.5, 3.0, 2.8);
      const PRAT = []; for (const y of [0.83, 1.55]) for (let i = 0; i < 9; i++) PRAT.push({ x: -8.2 + i * 0.625, y: y + 0.21, z: -5.66 });
      B.R.mtEsp = { porta: { x: 0, z: 5.0 }, pedestal: { x: -5.4, y: 1.3, z: -2.3 }, prateleiras: PRAT,
        bolas: { x: -5.4, z: -0.95, yaw: NORTE }, chut: { x: 7.45, z: -2.9, yaw: OESTE }, campo: { x0: 3.0, x1: 7.9, z: 2.75, z0: 1.0, z1: 4.5 } };
      B.ac(-5.4, -1.0, 1.25, TXSP.verBolas, () => C.FNesp('bolas')); B.ac(7.5, -2.9, 1.25, TXSP.verChut, () => C.FNesp('chut')); B.ac(4.2, 2.75, 1.5, TXSP.verCel, () => C.FNesp('cel'));
      B.R.mtFluxo = { vit: 'esp', porta: { x: 0, z: 5.0 }, lot: (h) => (h >= 17 && h < 21 ? 4 : h >= 10 ? 3 : 2), reserva: ['pedestal', 'banco0', 'banco1'],
        pontos: { bolasA: { x: -7.3, z: -4.85, yaw: NORTE }, bolasB: { x: -4.3, z: -4.85, yaw: NORTE }, pedestal: { x: -6.55, z: -2.3, yaw: LESTE }, cestos: { x: -7.45, z: -2.1, yaw: OESTE }, manequins: { x: -2.9, z: -0.25, yaw: NORTE },
          chutA: { x: 7.95, z: -4.9, yaw: LESTE }, chutB: { x: 7.95, z: -1.0, yaw: LESTE }, banco0: { x: 6.3, z: -3.45, yaw: LESTE, senta: 0.47 }, banco1: { x: 6.3, z: -2.35, yaw: LESTE, senta: 0.47 }, gramado: { x: 4.2, z: 0.15, yaw: SUL },
          camisas: { x: -5.6, z: 3.35, yaw: NORTE }, sofa0: { x: lug[0].x, z: lug[0].z, yaw: NORTE, senta: 0.46 }, sofa1: { x: lug[1].x, z: lug[1].z, yaw: NORTE, senta: 0.46 }, telao: { x: 7.6, z: 0.3, yaw: LESTE }, caixa: { x: 1.1, z: -3.65, yaw: NORTE, caixa: 1 } } };
      return C.pronto(B);
    }

    const FAZ = { mtAcademia: academia, mtRest: restaurante, mtLoja: loja, mtSalao: salao, mtConc: concessionaria, mtImob: imobiliaria, mtTatu: tatuagem, mtJoia: joalheria, mtEsporte: esporte };   // (8.0.49) a Sagitário's   // (8.0.32) o estúdio de tatuagem e a loja de acessórios
    return { tem: (nome) => !!FAZ[nome], construir: (A, nome) => (FAZ[nome] ? FAZ[nome](A) : null) };
  }

  window.FutebolJS.registrarFase({ id: 'lojasMetro', nome: 'Lojas da cidade grande', nucleoMinimo: '8.0.4', iniciar: async () => {}, criar, _tx: TX });
})();
