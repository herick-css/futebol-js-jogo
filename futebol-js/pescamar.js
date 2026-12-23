// =====================================================================================================================
//  PESCA NO MAR (8.0.1) · a marina da cidade grande
//  ---------------------------------------------------------------------------------------------------------------------
//  Quem chama é o metropole.js (o ponto "Marina" do mapa). A matemática da briga, o pintor dos peixes (pixel art 80×48) e o
//  peixe 3D são os MESMOS da pesca da cidadezinha (pesca.js): este arquivo só troca as tabelas (comConjunto) e cuida do mar.
//
//  O QUE TEM
//   · 60 peixes de mar: 10 incomuns, 15 raros, 15 épicos e 20 lendários (não há comuns).
//   · 5 varas e 8 iscas novas (mais caras que as do lago), vendidas na lojinha do píer, que também compra os peixes.
//   · Catálogo (os dados aparecem depois da primeira pescada) e caixa de 50 peixes.
//   · No PÍER a água é rasa: só mordem os incomuns.
//   · De BARCO: a câmera sobe e mostra o barquinho de longe; o jogador dirige pela água (pedras, farol, boias, banco de areia).
//     Quanto mais longe da praia, mais fundo: raros na água média, épicos na funda, lendários no mar aberto.
//     De vez em quando aparece um CARDUME (peixinhos pulando e a placa): pescar ali faz morder bem mais rápido.
//     "Pescar aqui" corta para o jogador em pé no barco, de vara na mão; "Voltar ao leme" devolve o controle do barco.
//   · Vara e isca melhores = briga mais fácil (a mesma conta do lago: dificuldade()).
//
//  (8.0.5) O MAR FICOU DE VERDADE:
//   · Peixe de mar é BEM mais difícil (maisDificil / DIF_MAR): a marca da tensão treme e dá TRANCOS (ele tentando fugir), a faixa boa
//     anda mais e é mais estreita; e vale o DOBRO do lago (PRECO_RAR).
//   · VIRAR: arrastar a tela (A/D, setas) antes de lançar, no píer e no barco; a MIRA (pontinhos e anel) mostra onde a isca vai cair.
//   · A ÁGUA (ondeCai): isca na areia, no píer, na pedra ou no barco volta; o peixe na briga não atravessa nada disso.
//   · A CENA DA FISGADA (raro, épico, lendário) e a REAÇÃO ao pescar (o jogador mostra o peixe e comenta), como no lago.
//   · A MÚSICA (MusicaMar): a bossa da marina e uma música de briga por raridade, com o arremate quando pega.
//   · A lojinha: o Seu Dito fala (sem corações) e clientes entram, olham e saem. Os menus cabem na tela e rolam.
//   · A montanha (as ilhas do horizonte) não some mais: dentro dos lugares a câmera ficava com o "fim" da rua.
//
//  O SAVE fica em dados.metro.mar = { varas, vara, iscas, isca, caixa: [{ p: id, kg, c }], cat: { id: { n, rec, cl } } }
// =====================================================================================================================
// (8.1.15, pedido do Herick: "dá para ver um bloco gigante onde a água acaba") o mar vai até 760 m e some na névoa da cor do céu; o raso acompanha a praia inteira;
//   ilhas, serra ao fundo e nuvens que só têm a frente.
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const suave = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const SUL = -Math.PI / 2;
  const ESC_B = 1.45;                                                  // (8.0.7) 15% maior · (8.0.12) 45% maior (comprimento e largura: 5,2 x 2,0 m): os dois cabem em pé, um de cada lado
  const RB = ESC_B / 1.15;                                            // (8.0.12) as folgas de batida (pedras, píer, banco) medidas para o barco de 1,15
  const ESC_NPC = 1.15;                                                // os barcos dos outros pescadores (o piloto faz parte da malha: não pode alargar)
  const CAIXA_MAX = 50, PRECO_BARCO = 18000, H_BARCO = 19, MIN_LANCE = 20;
  // (8.0.7) a dificuldade do mar (maisDificil): tr = tremor do traço, de/da = o quanto a faixa verde anda, zo = largura da faixa por raridade,
  //   fu = força das fugas por raridade, pux = quanto da fuga ainda vai para o traço (o resto vai para a faixa), dash = velocidade da faixa na fuga
  // (8.0.12) pedido do Herick: a faixa verde volta a andar SUAVE como no lago (sem arrancadas nem a deriva grande da 8.0.7) e o mar fica
  //   difícil pela RESISTÊNCIA: o peixe tem 2,4x o fôlego e 1,25x a força, e a faixa só vai alargando aos poucos conforme ele cansa
  //   (B.cresce). sim_mar6.js com vara 2 / isca 4, jogador médio: épico 47% em ~59 s (lago 54% em ~37 s; a 8.0.11 dava 39% em ~37 s). sim_mar7.js liga o B.cresce.
  const DIF_MAR_K = { tr: 1, de: 1, da: 0, zo: [1, 1, 1, 1, 1], fo: 1.25, fl: 2.4, fu: [0, 0, 0, 0, 0], up: 0.55, pux: 0.25, dash: 0 };
  // (8.0.15) pedido do Herick: a FAIXA VERDE do mar fica bem menor e só cresce com a VARA; a isca não mexe nela. A isca só melhora a raridade
  //   (sortear), o peso (pesoMar) e a velocidade da mordida (espera, beliscadas e janela de fisgar). A briga (força, fôlego, firmeza, tranco,
  //   deriva) usa uma isca de referência fixa (ISCA_REF), para a isca não facilitar a briga. ZONA_MAR = a largura por raridade (0 a 4).
  const ZONA_MAR = [0.3, 0.26, 0.22, 0.18, 0.15], ISCA_REF = 4;
  function ajustarMar(d, dRef, r, classe, vara) {
    d.zona = clamp(ZONA_MAR[r] * [1.1, 1, 0.88][classe] * (0.86 + 0.1 * vara) * (1 - 0.14 * d.falta), 0.08, 0.34);
    for (const k of ['forca', 'folego', 'firmeza', 'tranco', 'deriva', 'tremor']) d[k] = dRef[k];
    return d;
  }
  // (8.0.15) a isca puxa o peso para cima: o sorteio do peso (t = u ^ e) recebe u ^ (1 - 0,06 x isca), então isca melhor dá peixe mais pesado
  function pesoMar(L, i, vara, isca, q) { const a = 1 - 0.06 * clamp(isca || 0, 0, 7); return L.sortearPeso(i, vara, () => Math.pow(Math.random(), a), q); }
  // as FUGAS: de tempos em tempos o peixe tenta escapar. A faixa verde dispara para um lado (a fase da onda dela corre por 0,4 s) e o traço
  //   leva só um tranquinho. Devolve true quando começa uma fuga (para o respingo). Usada também pelo simulador (sim_mar6.js).
  function fugas(F, B, d, dt, K) {
    const fg = d.fuga || 0; if (!fg) return false; let novo = false;
    if (F.tFuga == null) F.tFuga = rnd(0.4, 0.9);
    if ((F.tFuga -= dt) <= 0) { const cans = B.folego <= 0, lado = Math.random() < K.up ? 1 : -1; F.tFuga = rnd(0.6, 1.3) * (cans ? 1.8 : 1);
      F.puxao = { resto: 0.16, taxa: lado * fg * K.pux * (B.corre ? 1.35 : 0.85) * (cans ? 0.5 : 1) / 0.16 }; F.dash = { resto: 0.4, v: (Math.random() < 0.5 ? 1 : -1) * K.dash * (0.7 + fg * 2.5) * (cans ? 0.5 : 1) }; novo = true; }
    if (F.puxao && F.puxao.resto > 0) { const k = Math.min(dt, F.puxao.resto); F.puxao.resto -= k; B.tensao = clamp(B.tensao + F.puxao.taxa * k, 0, 1); }
    if (F.dash && F.dash.resto > 0) { const k = Math.min(dt, F.dash.resto); F.dash.resto -= k; B.fase += F.dash.v * k; }   // (a faixa é refeita no próximo passoBriga, já no lugar novo)
    return novo;
  }

  // ------------------------------------------------------------------ as tabelas do mar
  const PRECO_RAR = [30, 50, 100, 160, 300];                           // (8.0.5) o DOBRO do lago (15, 25, 50, 80, 150) por raridade (magro = metade, pesado = o dobro)
  const ISCAS = [
    { id: 'sardinha', nome: X('Isca de sardinha', 'Sardine bait', 'Carnada de sardina', 'Esca di sardina', 'Appât de sardine'), preco: 6, cor: '#8aa0b0' },
    { id: 'lula', nome: X('Lula', 'Squid', 'Calamar', 'Calamaro', 'Calmar'), preco: 9, cor: '#f0d8e0' },
    { id: 'camaraovivo', nome: X('Camarão vivo', 'Live shrimp', 'Camarón vivo', 'Gambero vivo', 'Crevette vivante'), preco: 13, cor: '#f0a080' },
    { id: 'caranguejo', nome: X('Caranguejinho', 'Little crab', 'Cangrejito', 'Granchietto', 'Petit crabe'), preco: 18, cor: '#d85a3a' },
    { id: 'penas', nome: X('Isca de penas', 'Feather lure', 'Señuelo de plumas', 'Esca di piume', 'Leurre à plumes'), preco: 24, cor: '#f2d040' },
    { id: 'colher', nome: X('Colher prateada', 'Silver spoon lure', 'Cucharilla plateada', 'Cucchiaino argentato', 'Cuiller argentée'), preco: 31, cor: '#c8d0d8' },
    { id: 'borracha', nome: X('Peixinho de borracha', 'Rubber minnow', 'Pececito de goma', 'Pesciolino di gomma', 'Petit poisson souple'), preco: 39, cor: '#4fb7f0' },
    { id: 'luminosa', nome: X('Isca luminosa', 'Glow lure', 'Señuelo luminoso', 'Esca luminosa', 'Leurre lumineux'), preco: 48, cor: '#7af0a0' },
  ];
  const VARAS = [
    { id: 'praia', nome: X('Vara de praia', 'Surf rod', 'Caña de playa', 'Canna da spiaggia', 'Canne de plage'), preco: 1500, alc: 18, res: 1.05, rec: 1.7, L: 2.4, cores: ['#d8c9a0', '#2a64b8', '#f4f4f0'] },
    { id: 'costao', nome: X('Vara de costão', 'Rock rod', 'Caña de roca', 'Canna da scogliera', 'Canne de roche'), preco: 4000, alc: 20, res: 1.2, rec: 1.95, L: 2.5, cores: ['#3a7a5a', '#1c1c1f', '#f2c230'] },
    { id: 'oceanica', nome: X('Vara oceânica', 'Ocean rod', 'Caña oceánica', 'Canna oceanica', 'Canne océanique'), preco: 9000, alc: 22, res: 1.35, rec: 2.2, L: 2.5, cores: ['#1f5a8a', '#f4f4f0', '#c8352b'], molinete: true },
    { id: 'corrico', nome: X('Vara de corrico', 'Trolling rod', 'Caña de curricán', 'Canna da traina', 'Canne de traîne'), preco: 18000, alc: 24, res: 1.5, rec: 2.5, L: 2.4, cores: ['#2a2a2e', '#d8b030', '#c8352b'], molinete: true },
    { id: 'capitao', nome: X('Vara do capitão', 'Captain’s rod', 'Caña del capitán', 'Canna del capitano', 'Canne du capitaine'), preco: 35000, alc: 26, res: 1.7, rec: 2.9, L: 2.6, cores: ['#f4f4f0', '#d8b030', '#1f3a6a'], molinete: true },
  ];
  // chance de cada raridade (%) com cada vara (comum, incomum, raro, épico, lendário): no mar não tem comum
  const RAR_VARA = [[0, 78, 19, 3, 0], [0, 60, 28, 10, 2], [0, 46, 32, 17, 5], [0, 36, 32, 23, 9], [0, 27, 31, 27, 15]];
  const ORIGENS = { pr: X('Praia e píer', 'Beach and pier', 'Playa y muelle', 'Spiaggia e molo', 'Plage et jetée'), co: X('Costão de pedra', 'Rocky shore', 'Costa rocosa', 'Scogliera', 'Côte rocheuse'), rc: X('Recife', 'Reef', 'Arrecife', 'Barriera', 'Récif'), ab: X('Mar aberto', 'Open sea', 'Mar abierto', 'Mare aperto', 'Haute mer'), fu: X('Fundo do mar', 'Sea floor', 'Fondo del mar', 'Fondale', 'Fond marin') };
  // forma: as mesmas letras do lago (pesca.js) e as do mar: U tubarão, V vela, D dorsal longa, J dorsal dupla, A atum, E espada, F rabo em foice, q rabo redondo
  const P_ = (id, nome, tr, r, kg0, kg1, h, isca, vara, o, f) => { f.mar = 1; if (typeof I18N !== 'undefined' && !I18N[nome]) I18N[nome] = tr; return { id, nome, tr, r, kg0, kg1, h, isca, vara, o, f }; };
  const PEIXES = [
    // ---- INCOMUNS (10): os do píer
    P_('sardinha', 'Sardinha', ['Sardine', 'Sardina', 'Sardina', 'Sardine'], 1, 0.05, 0.2, 'mten', 0, 0, 'pr', { t: 'p', c: '#3a6a9a', b: '#e8eef2', n: '#8aa0b0', p: 3, pc: '#2a4a7a', x: 'f' }),
    P_('manjuba', 'Manjuba', ['Anchovy', 'Anchoíta', 'Acciuga', 'Anchois'], 1, 0.01, 0.05, 'mt', 0, 0, 'pr', { t: 'p', c: '#9ab0b8', b: '#f0f4f4', n: '#c8d4d8', p: 3, pc: '#e8f0f4', x: 'f' }),
    P_('parati', 'Parati', ['White mullet', 'Lisa blanca', 'Cefalo bianco', 'Mulet blanc'], 1, 0.2, 0.8, 'mte', 1, 0, 'pr', { t: 'l', c: '#7a8a94', b: '#e8ecec', n: '#6a7a84', p: 0, x: 'g' }),
    P_('carapicu', 'Carapicu', ['Mojarra', 'Mojarra', 'Mojarra', 'Blanche'], 1, 0.08, 0.3, 'mt', 2, 0, 'pr', { t: 'a', c: '#c8d0d4', b: '#f4f6f6', n: '#e8d880', p: 0, x: '' }),
    P_('baiacu', 'Baiacu', ['Pufferfish', 'Pez globo', 'Pesce palla', 'Poisson-globe'], 1, 0.1, 0.9, 'mten', 2, 0, 'co', { t: 'a', c: '#8a8a4a', b: '#f4f0d8', n: '#8a8a5a', p: 2, pc: '#3a3a20', x: 'gq' }),
    P_('sargentinho', 'Sargentinho', ['Sergeant major', 'Sargento mayor', 'Sergente maggiore', 'Sergent-major'], 1, 0.05, 0.25, 'mt', 0, 0, 'co', { t: 'a', c: '#e8d850', b: '#eef2f4', n: '#3a3a40', p: 1, pc: '#1c1c24', x: 'D' }),
    P_('corcoroca', 'Corcoroca', ['Grunt', 'Ronco', 'Grugnitore', 'Gorette'], 1, 0.1, 0.6, 'ten', 2, 0, 'co', { t: 'p', c: '#8a9aa8', b: '#eef0e8', n: '#e8c840', p: 3, pc: '#e8c840', x: 'D' }),
    P_('betara', 'Betara', ['Kingcroaker', 'Lambe', 'Ombrina reale', 'Bourrugue'], 1, 0.2, 1.0, 'en', 2, 0, 'pr', { t: 'p', c: '#9a948a', b: '#f0ece4', n: '#a89878', p: 0, x: 'JB' }),
    P_('agulha', 'Agulha', ['Needlefish', 'Pez aguja', 'Aguglia', 'Orphie'], 1, 0.1, 0.7, 'mt', 0, 0, 'pr', { t: 'l', c: '#4a9a8a', b: '#e8f4f0', n: '#6ab0a0', p: 0, x: 'fS' }),
    P_('bagrebandeira', 'Bagre-bandeira', ['Gafftopsail catfish', 'Bagre bandera', 'Pesce gatto vela', 'Poisson-chat voile'], 1, 0.3, 2.0, 'n', 1, 0, 'pr', { t: 'b', c: '#6a7a8a', b: '#e8ecf0', n: '#5a6a7a', p: 0, x: 'L' }),
    // ---- RAROS (15): a água média
    P_('tainha', 'Tainha', ['Mullet', 'Lisa', 'Cefalo', 'Mulet'], 2, 0.8, 4.0, 'me', 1, 0, 'pr', { t: 'l', c: '#5a6a78', b: '#e8ecec', n: '#4a5a68', p: 3, pc: '#3a4a58', x: 'g' }),
    P_('robalopeva', 'Robalo-peva', ['Fat snook', 'Róbalo chucumite', 'Snook grasso', 'Brochet de mer'], 2, 0.8, 5.0, 'en', 2, 1, 'co', { t: 'p', c: '#8a9488', b: '#f0f0e4', n: '#c8b040', p: 3, pc: '#1c1c1c', x: 'J' }),
    P_('pampo', 'Pampo', ['Pompano', 'Pámpano', 'Leccia stella', 'Pompaneau'], 2, 0.5, 4.0, 'mt', 3, 1, 'pr', { t: 'a', c: '#a8b4bc', b: '#f4f2e0', n: '#e8c840', p: 0, x: 'F' }),
    P_('xareu', 'Xaréu', ['Crevalle jack', 'Jurel común', 'Carango cavallo', 'Carangue crevalle'], 2, 1.0, 8.0, 'mt', 0, 1, 'co', { t: 'a', c: '#7a8a70', b: '#f0e8c0', n: '#d8c040', p: 0, x: 'Fk' }),
    P_('corvina', 'Corvina', ['Whitemouth croaker', 'Corvina rubia', 'Ombrina bocca bianca', 'Tambour rayé'], 2, 0.5, 4.0, 'ten', 2, 0, 'pr', { t: 'p', c: '#a89a80', b: '#f0ece0', n: '#c8a860', p: 1, pc: '#7a6a50', x: 'J' }),
    P_('pescadaamarela', 'Pescada-amarela', ['Acoupa weakfish', 'Corvina amarilla', 'Ombrina gialla', 'Acoupa rouge'], 2, 2.0, 12.0, 'en', 2, 2, 'fu', { t: 'l', c: '#b0a070', b: '#f4e8b0', n: '#e8c030', p: 0, x: 'gJ' }),
    P_('anchova', 'Anchova', ['Bluefish', 'Anchoa de banco', 'Pesce serra', 'Tassergal'], 2, 1.0, 7.0, 'me', 0, 1, 'co', { t: 'p', c: '#4a6a7a', b: '#e4ecec', n: '#5a7a8a', p: 0, x: 'dJ' }),
    P_('sororoca', 'Sororoca', ['Spanish mackerel', 'Sierra', 'Sgombro maculato', 'Thazard'], 2, 1.0, 5.0, 'mt', 4, 1, 'ab', { t: 'l', c: '#4a7a8a', b: '#eef2f2', n: '#3a5a6a', p: 2, pc: '#c8a030', x: 'AF' }),
    P_('peixeespada', 'Peixe-espada', ['Cutlassfish', 'Pez sable', 'Pesce sciabola', 'Poisson-sabre'], 2, 0.5, 3.5, 'n', 0, 1, 'fu', { t: 'e', c: '#c8d0d8', b: '#f4f6f8', n: '#a8b4c0', p: 0, x: 'd' }),
    P_('cioba', 'Cioba', ['Mutton snapper', 'Pargo criollo', 'Lutiano montone', 'Vivaneau sorbe'], 2, 1.0, 9.0, 'en', 3, 2, 'rc', { t: 'p', c: '#c86a5a', b: '#f4d0c0', n: '#d84838', p: 0, x: 'Dk' }),
    P_('budiaoazul', 'Budião-azul', ['Blue parrotfish', 'Loro azul', 'Pesce pappagallo blu', 'Perroquet bleu'], 2, 1.0, 8.0, 'mt', 3, 2, 'rc', { t: 'p', c: '#2a7ac8', b: '#6ab8e8', n: '#1a5aa8', p: 0, x: 'Dqg' }),
    P_('moreiapintada', 'Moreia-pintada', ['Spotted moray', 'Morena manchada', 'Murena maculata', 'Murène tachetée'], 2, 0.5, 2.5, 'n', 1, 1, 'rc', { t: 'e', c: '#e8dcb0', b: '#f4ecd0', n: '#c8b880', p: 2, pc: '#3a2a1a' }),
    P_('cacaofrango', 'Cação-frango', ['Sharpnose shark', 'Cazón picudo', 'Squalo musoaguzzo', 'Requin aiguille'], 2, 1.5, 7.0, 'en', 0, 2, 'ab', { t: 'l', c: '#8a8a88', b: '#f0f0ec', n: '#7a7a78', p: 7, pc: '#e8e8e0', x: 'UFg' }),
    P_('raiamanteiga', 'Raia-manteiga', ['Southern stingray', 'Raya látigo', 'Trigone americano', 'Pastenague américaine'], 2, 2.0, 15.0, 'en', 2, 2, 'fu', { t: 'r', c: '#8a7a5a', b: '#f0ece0', n: '#6a5a40', p: 0 }),
    P_('peixeborboleta', 'Peixe-borboleta', ['Butterflyfish', 'Pez mariposa', 'Pesce farfalla', 'Poisson-papillon'], 2, 0.05, 0.3, 'mt', 5, 0, 'rc', { t: 'd', c: '#f4e8a0', b: '#f8f4e0', n: '#e8b820', p: 1, pc: '#1c1c1c', x: 'qk' }),
    // ---- ÉPICOS (15): a água funda
    P_('garoupa', 'Garoupa-verdadeira', ['Dusky grouper', 'Mero moreno', 'Cernia bruna', 'Mérou brun'], 3, 3.0, 25.0, 'en', 3, 2, 'rc', { t: 'p', c: '#6a4a32', b: '#c8a070', n: '#4a3222', p: 7, pc: '#e8d8a0', x: 'gDqH' }),
    P_('badejo', 'Badejo-quadrado', ['Black grouper', 'Cuna bonací', 'Cernia nera', 'Badèche bonaci'], 3, 3.0, 30.0, 'ten', 4, 2, 'rc', { t: 'p', c: '#4a4a42', b: '#a8a490', n: '#2a2a26', p: 2, pc: '#1c1c18', x: 'gDH' }),
    P_('olhodeboi', 'Olho-de-boi', ['Greater amberjack', 'Medregal coronado', 'Ricciola', 'Sériole couronnée'], 3, 5.0, 40.0, 'mt', 5, 3, 'ab', { t: 'p', c: '#6a7a6a', b: '#f0ece0', n: '#c8b040', p: 3, pc: '#d8b830', x: 'F' }),
    P_('douradodomar', 'Dourado-do-mar', ['Mahi-mahi', 'Dorado', 'Lampuga', 'Coryphène'], 3, 3.0, 20.0, 'mt', 6, 2, 'ab', { t: 'l', c: '#2a8a6a', b: '#f2d040', n: '#2a6ac8', p: 7, pc: '#3ab0e8', x: 'DFH' }),
    P_('cavala', 'Cavala-wahoo', ['Wahoo', 'Peto', 'Wahoo', 'Thazard-bâtard'], 3, 5.0, 35.0, 'mt', 5, 3, 'ab', { t: 'l', c: '#2a4a7a', b: '#e4ecf0', n: '#2a3a5a', p: 1, pc: '#1a2a5a', x: 'AFS' }),
    P_('barracuda', 'Barracuda', ['Barracuda', 'Barracuda', 'Barracuda', 'Barracuda'], 3, 3.0, 22.0, 'mte', 0, 2, 'rc', { t: 'l', c: '#7a8a90', b: '#eef0f0', n: '#4a5a60', p: 2, pc: '#2a2a2e', x: 'dSf' }),
    P_('bonito', 'Bonito-listrado', ['Skipjack tuna', 'Bonito listado', 'Tonnetto striato', 'Bonite à ventre rayé'], 3, 2.0, 15.0, 'mt', 4, 2, 'ab', { t: 'p', c: '#2a3a6a', b: '#e8ecf0', n: '#3a4a6a', p: 3, pc: '#2a2a4a', x: 'AFg' }),
    P_('albacorabranca', 'Albacora-branca', ['Albacore', 'Atún blanco', 'Tonno alalunga', 'Germon'], 3, 5.0, 35.0, 'mt', 5, 3, 'ab', { t: 'p', c: '#2a3a5a', b: '#eef0f2', n: '#3a4a5a', p: 0, x: 'AFg' }),
    P_('peixegalo', 'Peixe-galo', ['Lookdown', 'Jorobado', 'Pesce luna argentato', 'Musso panache'], 3, 0.3, 2.2, 'en', 3, 1, 'pr', { t: 'd', c: '#d0d8e0', b: '#f4f8f8', n: '#b8c4d0', p: 0, x: 'k' }),
    P_('pargorosa', 'Pargo-rosa', ['Red porgy', 'Besugo', 'Pagro', 'Pagre rouge'], 3, 0.8, 7.0, 'ten', 3, 2, 'fu', { t: 'a', c: '#e88a8a', b: '#f8e0d8', n: '#e86a6a', p: 7, pc: '#6ab8e8', x: 'D' }),
    P_('namorado', 'Namorado', ['Sandperch', 'Namorado', 'Pesce namorado', 'Pinguipède'], 3, 2.0, 18.0, 'tn', 1, 3, 'fu', { t: 'l', c: '#7a5a8a', b: '#e8d8e8', n: '#5a3a6a', p: 7, pc: '#f4f4f0', x: 'gD' }),
    P_('cherne', 'Cherne', ['Snowy grouper', 'Cherna pintada', 'Cernia nevosa', 'Mérou neigeux'], 3, 5.0, 45.0, 'n', 1, 3, 'fu', { t: 'p', c: '#5a3a3a', b: '#9a7a70', n: '#3a2424', p: 7, pc: '#f0ece0', x: 'gDH' }),
    P_('moreiaverde', 'Moreia-verde', ['Green moray', 'Morena verde', 'Murena verde', 'Murène verte'], 3, 3.0, 25.0, 'n', 1, 2, 'rc', { t: 'e', c: '#5a8a3a', b: '#8ab050', n: '#4a7a2a', p: 0 }),
    P_('raiachita', 'Raia-chita', ['Spotted eagle ray', 'Raya águila', 'Aquila di mare maculata', 'Raie-léopard'], 3, 10.0, 90.0, 'mt', 2, 3, 'ab', { t: 'r', c: '#3a3a4a', b: '#f0f0f0', n: '#2a2a36', p: 7, pc: '#f0f0f0' }),
    P_('congrorosa', 'Congro-rosa', ['Pink cusk-eel', 'Congrio rosado', 'Abadeco rosa', 'Abadèche rose'], 3, 2.0, 20.0, 'n', 1, 2, 'fu', { t: 'e', c: '#e89a8a', b: '#f4c8b8', n: '#d87a6a', p: 2, pc: '#b85a4a' }),
    // ---- LENDÁRIOS (20): o mar aberto
    P_('atumazul', 'Atum-azul', ['Bluefin tuna', 'Atún rojo', 'Tonno rosso', 'Thon rouge'], 4, 80, 400, 'mt', 7, 4, 'ab', { t: 'p', c: '#1a2a5a', b: '#d8e0e8', n: '#e8c830', p: 0, x: 'AFg' }),
    P_('albacoralaje', 'Albacora-laje', ['Yellowfin tuna', 'Rabil', 'Tonno pinna gialla', 'Thon jaune'], 4, 20, 150, 'mt', 6, 3, 'ab', { t: 'p', c: '#22345a', b: '#f0ecd0', n: '#f2c820', p: 3, pc: '#f2c820', x: 'AFg' }),
    P_('marlimazul', 'Marlim-azul', ['Blue marlin', 'Marlín azul', 'Marlin azzurro', 'Marlin bleu'], 4, 90, 500, 'mt', 7, 4, 'ab', { t: 'l', c: '#1a3a8a', b: '#e4ecf4', n: '#1a2a6a', p: 1, pc: '#6aa8e8', x: 'EFgJ' }),
    P_('marlimbranco', 'Marlim-branco', ['White marlin', 'Marlín blanco', 'Marlin bianco', 'Marlin blanc'], 4, 25, 80, 'mt', 6, 3, 'ab', { t: 'l', c: '#3a5a8a', b: '#f4f6f8', n: '#2a4a7a', p: 0, x: 'EFJ' }),
    P_('agulhaovela', 'Agulhão-vela', ['Sailfish', 'Pez vela', 'Pesce vela', 'Voilier'], 4, 20, 90, 'mt', 6, 3, 'ab', { t: 'l', c: '#2a3a7a', b: '#e8ecf0', n: '#2a2a8a', p: 1, pc: '#8ab8f0', x: 'EFV' }),
    P_('espadarte', 'Espadarte', ['Swordfish', 'Pez espada', 'Pesce spada', 'Espadon'], 4, 60, 450, 'n', 1, 4, 'ab', { t: 'l', c: '#3a3a4a', b: '#d8d8dc', n: '#2a2a36', p: 0, x: 'EFg' }),
    P_('mero', 'Mero', ['Goliath grouper', 'Mero guasa', 'Cernia gigante', 'Mérou géant'], 4, 80, 360, 'ten', 3, 4, 'rc', { t: 'p', c: '#7a6a3a', b: '#c8b880', n: '#5a4a2a', p: 2, pc: '#2a2414', x: 'gDqH' }),
    P_('tubaraoazul', 'Tubarão-azul', ['Blue shark', 'Tiburón azul', 'Verdesca', 'Requin bleu'], 4, 40, 200, 'tn', 0, 3, 'ab', { t: 'l', c: '#2a4a9a', b: '#f0f4f8', n: '#22408a', p: 0, x: 'UF' }),
    P_('mako', 'Tubarão-mako', ['Mako shark', 'Marrajo', 'Squalo mako', 'Requin mako'], 4, 60, 400, 'mt', 4, 4, 'ab', { t: 'l', c: '#3a4a7a', b: '#f4f4f4', n: '#2a3a6a', p: 0, x: 'UFgd' }),
    P_('tubaraotigre', 'Tubarão-tigre', ['Tiger shark', 'Tiburón tigre', 'Squalo tigre', 'Requin-tigre'], 4, 150, 600, 'n', 0, 4, 'ab', { t: 'l', c: '#6a7a7a', b: '#f0f0e8', n: '#5a6a6a', p: 1, pc: '#3a4444', x: 'UFgH' }),
    P_('tubaraobaleia', 'Tubarão-baleia', ['Whale shark', 'Tiburón ballena', 'Squalo balena', 'Requin-baleine'], 4, 400, 900, 'mt', 2, 4, 'ab', { t: 'l', c: '#3a5a7a', b: '#e8ecf0', n: '#2a4a6a', p: 7, pc: '#f4f4f0', x: 'UFgH' }),
    P_('tubaraobranco', 'Tubarão-branco', ['Great white shark', 'Tiburón blanco', 'Squalo bianco', 'Grand requin blanc'], 4, 300, 900, 'me', 4, 4, 'ab', { t: 'l', c: '#7a8088', b: '#f8f8f8', n: '#6a7078', p: 0, x: 'UFgd' }),
    P_('raiamanta', 'Raia-manta', ['Manta ray', 'Mantarraya', 'Manta', 'Raie manta'], 4, 200, 800, 'mt', 2, 4, 'ab', { t: 'r', c: '#3c4258', b: '#f0f0f0', n: '#262a3a', p: 0 }),
    P_('peixelua', 'Peixe-lua', ['Ocean sunfish', 'Pez luna', 'Pesce luna', 'Poisson-lune'], 4, 150, 700, 'mt', 1, 4, 'ab', { t: 'd', c: '#8a8a94', b: '#d8d8dc', n: '#6a6a74', p: 7, pc: '#e8e8ec', x: 'q' }),
    P_('peixeremo', 'Peixe-remo', ['Oarfish', 'Pez remo', 'Re di aringhe', 'Régalec'], 4, 30, 200, 'n', 7, 4, 'fu', { t: 'e', c: '#c8d0d8', b: '#eef0f4', n: '#e83a3a', p: 2, pc: '#3a3a4a' }),
    P_('camurupim', 'Camurupim', ['Tarpon', 'Sábalo', 'Tarpone', 'Tarpon'], 4, 20, 120, 'en', 5, 3, 'co', { t: 'l', c: '#8a9aa8', b: '#f4f6f8', n: '#6a7a88', p: 0, x: 'gF' }),
    P_('caranha', 'Caranha', ['Cubera snapper', 'Pargo cubera', 'Lutiano cubera', 'Vivaneau cubéra'], 4, 10, 55, 'n', 3, 3, 'rc', { t: 'p', c: '#8a3a2a', b: '#d88a70', n: '#6a2a1e', p: 0, x: 'gDd' }),
    P_('bijupira', 'Bijupirá', ['Cobia', 'Cobia', 'Cobia', 'Cobia'], 4, 10, 60, 'mt', 4, 3, 'ab', { t: 'l', c: '#4a3a2a', b: '#e8e0d0', n: '#3a2a1e', p: 3, pc: '#e8e0d0', x: 'gHF' }),
    P_('xareugigante', 'Xaréu-gigante', ['Giant trevally', 'Jurel gigante', 'Carango gigante', 'Carangue grosse tête'], 4, 15, 70, 'me', 6, 3, 'rc', { t: 'a', c: '#6a7078', b: '#d8dce0', n: '#3a3a40', p: 0, x: 'Fg' }),
    P_('robaloflecha', 'Robalo-flecha', ['Common snook', 'Róbalo blanco', 'Snook comune', 'Brochet de mer commun'], 4, 5, 24, 'en', 5, 2, 'co', { t: 'l', c: '#8a9488', b: '#f4f4e8', n: '#d8c040', p: 3, pc: '#1c1c1c', x: 'gJ' }),
  ];
  const IDX = {}; PEIXES.forEach((p, i) => { IDX[p.id] = i; });
  const CONJ = { PEIXES, VARAS, RAR_VARA, PRECO_RAR, nIsca: ISCAS.length - 1, cacheArte: new Map(), cacheIcone: new Map() };
  // a profundidade que cada raridade pede (q = 0 na praia, 1 no mar aberto)
  const FUNDO_MIN = [0, 0, 0.22, 0.45, 0.68];
  // qual peixe morde: raridade pela vara e pela profundidade; espécie pela hora e pela isca. soRaso = o píer (só incomuns)
  function sortear(bloco, vara, isca, q, soRaso, cardume, rndF) {
    rndF = rndF || Math.random; q = clamp(q, 0, 1);
    const dm = [0, 1.25 - 0.75 * q, 0.6 + 0.7 * q, 0.3 + 1.2 * q, 0.15 + 1.6 * q], pesos = []; let tot = 0;
    for (let r = 1; r <= 4; r++) {
      if (soRaso && r > 1) break; if (q < FUNDO_MIN[r]) continue;
      const L = []; PEIXES.forEach((p, i) => { if (p.r === r && p.h.indexOf(bloco) >= 0) L.push(i); }); if (!L.length) continue;
      const base = RAR_VARA[vara][r] * dm[r] * (cardume && r > 1 ? 1.25 : 1); if (base <= 0) continue;
      for (const i of L) { const p = PEIXES[i], w = base / L.length * (p.isca === isca ? (r === 4 ? 2 : 3) : 1) * (p.vara > vara ? 0.5 : 1) * (1 + 0.05 * (isca || 0) * (r - 1)); pesos.push([i, w]); tot += w; }   // (8.0.15) isca melhor: mais raros
    }
    if (!pesos.length) return IDX.sardinha;
    let x = rndF() * tot; for (const [i, w] of pesos) { x -= w; if (x <= 0) return i; } return pesos[pesos.length - 1][0];
  }
  const DADOS = { PEIXES, VARAS, ISCAS, RAR_VARA, PRECO_RAR, ORIGENS, CAIXA_MAX, PRECO_BARCO, FUNDO_MIN, CONJ };

  // ------------------------------------------------------------------ textos (pt é a chave; en, es, it, fr)
  const RAR = [X('Comum', 'Common', 'Común', 'Comune', 'Commun'), X('Incomum', 'Uncommon', 'Poco común', 'Non comune', 'Peu commun'), X('Raro', 'Rare', 'Raro', 'Raro', 'Rare'), X('Épico', 'Epic', 'Épico', 'Epico', 'Épique'), X('Lendário', 'Legendary', 'Legendario', 'Leggendario', 'Légendaire')];
  const COR_RAR = ['#d8d4c8', '#7ad35a', '#4fb7f0', '#c97af0', '#f2c230'];
  const CLASSE = [X('magro', 'thin', 'flaco', 'magro', 'maigre'), X('comum', 'regular', 'normal', 'normale', 'normal'), X('pesado', 'heavy', 'pesado', 'pesante', 'lourd')];
  const HORA = { m: X('manhã', 'morning', 'mañana', 'mattina', 'matin'), t: X('tarde', 'afternoon', 'tarde', 'pomeriggio', 'après-midi'), e: X('entardecer', 'dusk', 'atardecer', 'tramonto', 'crépuscule'), n: X('noite', 'night', 'noche', 'notte', 'nuit') };
  const FUNDO = [X('Água rasa', 'Shallow water', 'Agua baja', 'Acqua bassa', 'Eau peu profonde'), X('Água média', 'Mid water', 'Agua media', 'Acqua media', 'Eau moyenne'), X('Água funda', 'Deep water', 'Agua profunda', 'Acqua profonda', 'Eau profonde'), X('Mar aberto', 'Open sea', 'Mar abierto', 'Mare aperto', 'Haute mer')];
  const TX = {
    marina: X('Marina', 'Marina', 'Marina', 'Marina', 'Marina'), hubTxt: X('O píer, a lojinha e o mar. O que vai ser?', 'The pier, the little shop and the sea. What will it be?', 'El muelle, la tiendita y el mar. ¿Qué va a ser?', 'Il molo, il negozietto e il mare. Che si fa?', 'La jetée, la petite boutique et la mer. On fait quoi ?'),
    oLoja: X('Lojinha do píer', 'Pier shop', 'Tiendita del muelle', 'Negozietto del molo', 'Boutique de la jetée'), oLojaS: X('varas, iscas e venda', 'rods, bait and selling', 'cañas, carnada y venta', 'canne, esche e vendita', 'cannes, appâts et vente'),
    oPier: X('Pescar no píer', 'Fish from the pier', 'Pescar en el muelle', 'Pescare dal molo', 'Pêcher sur la jetée'), oPierS: X('água rasa: só incomuns', 'shallow: uncommon only', 'agua baja: solo poco comunes', 'acqua bassa: solo non comuni', 'peu profond : peu communs'),
    oBarco: X('Sair de barco', 'Take the boat out', 'Salir en bote', 'Uscire in barca', 'Sortir en bateau'), oBarcoS: X('águas fundas', 'deep waters', 'aguas profundas', 'acque profonde', 'eaux profondes'), oMapa: X('Voltar ao mapa', 'Back to the map', 'Volver al mapa', 'Torna alla mappa', 'Retour à la carte'),
    semVara: X('Você precisa de uma vara de mar. A lojinha do píer vende.', 'You need a sea rod. The pier shop sells them.', 'Necesitas una caña de mar. La tiendita del muelle las vende.', 'Ti serve una canna da mare. Il negozietto del molo le vende.', 'Il te faut une canne de mer. La boutique de la jetée en vend.'),
    semIsca: X('Você está sem isca. A lojinha do píer vende.', 'You are out of bait. The pier shop sells it.', 'No tienes carnada. La tiendita del muelle vende.', 'Sei senza esca. Il negozietto del molo la vende.', 'Tu n’as plus d’appât. La boutique de la jetée en vend.'),
    semBarco: X('Para sair para o mar você precisa de um barco. A lojinha do píer vende um por {0} fakes.', 'To head out to sea you need a boat. The pier shop sells one for {0} fakes.', 'Para salir al mar necesitas un bote. La tiendita del muelle vende uno por {0} fakes.', 'Per uscire in mare ti serve una barca. Il negozietto del molo ne vende una per {0} fakes.', 'Pour sortir en mer il te faut un bateau. La boutique de la jetée en vend un pour {0} fakes.'),
    caixaCheia: X('A caixa está cheia ({0} peixes). Venda na lojinha do píer.', 'The box is full ({0} fish). Sell at the pier shop.', 'La caja está llena ({0} peces). Vende en la tiendita del muelle.', 'La cassa è piena ({0} pesci). Vendi al negozietto del molo.', 'La caisse est pleine ({0} poissons). Vends à la boutique de la jetée.'),
    tardeBarco: X('Já está escurecendo: os barcos só saem até as 19h.', 'It is getting dark: boats only leave until 7 pm.', 'Ya oscurece: los botes solo salen hasta las 19 h.', 'Si fa buio: le barche escono solo fino alle 19.', 'La nuit tombe : les bateaux ne sortent que jusqu’à 19 h.'),
    escureceu: X('Está escurecendo: hora de voltar para a marina.', 'It is getting dark: time to head back to the marina.', 'Está oscureciendo: hora de volver a la marina.', 'Si fa buio: è ora di tornare alla marina.', 'La nuit tombe : il faut rentrer à la marina.'),
    tardePier: X('Já é tarde. O píer fecha às 22h30.', 'It is late. The pier closes at 10:30 pm.', 'Ya es tarde. El muelle cierra a las 22:30.', 'È tardi. Il molo chiude alle 22:30.', 'Il est tard. La jetée ferme à 22 h 30.'),
    bLancar: X('LANÇAR', 'CAST', 'LANZAR', 'LANCIA', 'LANCER'), bFisgar: X('FISGAR', 'HOOK', 'CLAVAR', 'FERRA', 'FERRER'), bPuxar: X('PUXAR', 'REEL', 'TIRAR', 'TIRA', 'TIRER'), bRecolher: X('RECOLHER', 'REEL IN', 'RECOGER', 'RECUPERA', 'RAMENER'),
    bIsca: X('Isca', 'Bait', 'Carnada', 'Esca', 'Appât'), bVara: X('Vara', 'Rod', 'Caña', 'Canna', 'Canne'), bParar: X('Parar', 'Stop', 'Parar', 'Smetti', 'Arrêter'), bLeme: X('Voltar ao leme', 'Back to the helm', 'Volver al timón', 'Torna al timone', 'Retour à la barre'), bPescar: X('Pescar aqui', 'Fish here', 'Pescar aquí', 'Pesca qui', 'Pêcher ici'), bMarina: X('Voltar à marina', 'Back to the marina', 'Volver a la marina', 'Torna alla marina', 'Retour à la marina'),
    rSegure: X('Segure para dar força e solte para lançar.', 'Hold to build power and release to cast.', 'Mantén para dar fuerza y suelta para lanzar.', 'Tieni premuto per la forza e rilascia per lanciare.', 'Maintiens pour la force et relâche pour lancer.'),
    rEspera: X('Esperando morder...', 'Waiting for a bite...', 'Esperando que pique...', 'In attesa che abbocchi...', 'En attente d’une touche...'), rBeliscou: X('Beliscou...', 'A nibble...', 'Picoteó...', 'Ha toccato...', 'Une touche légère...'), rFisga: X('FISGA!', 'HOOK IT!', '¡CLAVA!', 'FERRA!', 'FERRE !'), rFisgou: X('Fisgou!', 'Hooked!', '¡Clavado!', 'Ferrato!', 'Ferré !'),
    rCedo: X('Puxou cedo! O peixe se assustou.', 'Too early! The fish got scared.', '¡Muy pronto! El pez se asustó.', 'Troppo presto! Il pesce si è spaventato.', 'Trop tôt ! Le poisson a pris peur.'), rFugiu: X('O peixe levou a isca e foi embora.', 'The fish took the bait and left.', 'El pez se llevó la carnada y se fue.', 'Il pesce ha preso l’esca ed è scappato.', 'Le poisson a pris l’appât et s’est sauvé.'),
    rArrebentou: X('A linha arrebentou!', 'The line snapped!', '¡Se rompió la línea!', 'La lenza si è spezzata!', 'La ligne a cassé !'), rSoltou: X('O anzol soltou...', 'The hook came loose...', 'El anzuelo se soltó...', 'L’amo si è staccato...', 'L’hameçon s’est décroché...'), rLinha: X('Acabou a linha!', 'Out of line!', '¡Se acabó la línea!', 'Lenza finita!', 'Plus de fil !'),
    rPedra: X('A isca bateu na pedra.', 'The bait hit the rock.', 'La carnada dio en la roca.', 'L’esca ha colpito lo scoglio.', 'L’appât a touché le rocher.'), rCardume: X('Cardume! Aqui morde mais rápido.', 'A shoal! They bite faster here.', '¡Cardumen! Aquí pican más rápido.', 'Un banco! Qui abboccano più in fretta.', 'Un banc ! Ici ça mord plus vite.'),
    cardume: X('CARDUME', 'SHOAL', 'CARDUMEN', 'BANCO', 'BANC'), pier: X('Píer', 'Pier', 'Muelle', 'Molo', 'Jetée'), hCaixa: X('Caixa {0}/{1}', 'Box {0}/{1}', 'Caja {0}/{1}', 'Cassa {0}/{1}', 'Caisse {0}/{1}'),
    dicaLeme: X('Arraste o controle para dirigir. Quanto mais longe da praia, mais fundo.', 'Drag the stick to steer. The farther from the beach, the deeper.', 'Arrastra el control para dirigir. Cuanto más lejos de la playa, más profundo.', 'Trascina il comando per guidare. Più lontano dalla spiaggia, più profondo.', 'Fais glisser le manche pour diriger. Plus loin de la plage, plus profond.'),
    novo: X('Novo no catálogo!', 'New in the catalogue!', '¡Nuevo en el catálogo!', 'Nuovo nel catalogo!', 'Nouveau au catalogue !'), recorde: X('Recorde!', 'Record!', '¡Récord!', 'Record!', 'Record !'),
    pegouTxt: X('{0} · {1}\n{2}\nVale {3} fakes na lojinha do píer.', '{0} · {1}\n{2}\nWorth {3} fakes at the pier shop.', '{0} · {1}\n{2}\nVale {3} fakes en la tiendita del muelle.', '{0} · {1}\n{2}\nVale {3} fakes al negozietto del molo.', '{0} · {1}\n{2}\nVaut {3} fakes à la boutique de la jetée.'),
    continuar: X('Continuar', 'Continue', 'Continuar', 'Continua', 'Continuer'), fechar: X('Fechar', 'Close', 'Cerrar', 'Chiudi', 'Fermer'), voce: X('Você tem {0} fakes', 'You have {0} fakes', 'Tienes {0} fakes', 'Hai {0} fakes', 'Tu as {0} fakes'),
    aVaras: X('Varas', 'Rods', 'Cañas', 'Canne', 'Cannes'), aIscas: X('Iscas', 'Bait', 'Carnadas', 'Esche', 'Appâts'), aVender: X('Vender', 'Sell', 'Vender', 'Vendi', 'Vendre'), aBarco: X('Barco', 'Boat', 'Bote', 'Barca', 'Bateau'),
    comprar: X('Comprar', 'Buy', 'Comprar', 'Compra', 'Acheter'), emUso: X('Em uso', 'In use', 'En uso', 'In uso', 'Utilisée'), usar: X('Usar', 'Use', 'Usar', 'Usa', 'Utiliser'), jaTem: X('Já é seu', 'Already yours', 'Ya es tuyo', 'È già tuo', 'Déjà à toi'),
    varaSub: X('Alcance {0} m · aguenta {1} · recolhe {2}', 'Reach {0} m · strength {1} · reel {2}', 'Alcance {0} m · aguanta {1} · recoge {2}', 'Gittata {0} m · tenuta {1} · recupero {2}', 'Portée {0} m · tenue {1} · moulinet {2}'),
    iscaSub: X('Nível {0} · você tem {1}', 'Level {0} · you have {1}', 'Nivel {0} · tienes {1}', 'Livello {0} · ne hai {1}', 'Niveau {0} · tu en as {1}'),
    vTudo: X('Vender tudo ({0} peixes)', 'Sell all ({0} fish)', 'Vender todo ({0} peces)', 'Vendi tutto ({0} pesci)', 'Tout vendre ({0} poissons)'), vVazia: X('A caixa está vazia. Vá pescar!', 'The box is empty. Go fish!', 'La caja está vacía. ¡A pescar!', 'La cassa è vuota. Vai a pescare!', 'La caisse est vide. Va pêcher !'),
    vOk: X('Vendido por {0} fakes.', 'Sold for {0} fakes.', 'Vendido por {0} fakes.', 'Venduto per {0} fakes.', 'Vendu pour {0} fakes.'),
    barcoNome: X('Barco a motor', 'Motorboat', 'Bote a motor', 'Barca a motore', 'Bateau à moteur'), barcoSub: X('Leva você até as águas fundas, onde ficam os peixes raros.', 'Takes you to the deep waters, where the rare fish live.', 'Te lleva a las aguas profundas, donde viven los peces raros.', 'Ti porta nelle acque profonde, dove vivono i pesci rari.', 'T’emmène en eaux profondes, là où vivent les poissons rares.'),
    barcoOk: X('O barco é seu! Ele fica amarrado no píer.', 'The boat is yours! It stays tied to the pier.', '¡El bote es tuyo! Queda amarrado en el muelle.', 'La barca è tua! Resta ormeggiata al molo.', 'Le bateau est à toi ! Il reste amarré à la jetée.'),
    catTit: X('Catálogo do mar', 'Sea catalogue', 'Catálogo del mar', 'Catalogo del mare', 'Catalogue de la mer'), catN: X('{0} de {1} peixes descobertos', '{0} of {1} fish discovered', '{0} de {1} peces descubiertos', '{0} di {1} pesci scoperti', '{0} poissons découverts sur {1}'),
    catToque: X('Toque num peixe para ver os dados.', 'Tap a fish to see its details.', 'Toca un pez para ver sus datos.', 'Tocca un pesce per vedere i dati.', 'Touche un poisson pour voir ses données.'), catNao: X('Ainda não pescado', 'Not caught yet', 'Aún no pescado', 'Non ancora pescato', 'Pas encore pêché'),
    catDica: X('Mora em: {0} · {1}', 'Lives in: {0} · {1}', 'Vive en: {0} · {1}', 'Vive in: {0} · {1}', 'Vit en : {0} · {1}'),
    catOnde: X('Onde: {0} · {1}', 'Where: {0} · {1}', 'Dónde: {0} · {1}', 'Dove: {0} · {1}', 'Où : {0} · {1}'), catHora: X('Quando: {0}', 'When: {0}', 'Cuándo: {0}', 'Quando: {0}', 'Quand : {0}'), diaTodo: X('o dia todo', 'all day', 'todo el día', 'tutto il giorno', 'toute la journée'),
    catIsca: X('Isca preferida: {0}', 'Favourite bait: {0}', 'Carnada preferida: {0}', 'Esca preferita: {0}', 'Appât préféré : {0}'), catVara: X('Vara indicada: {0}', 'Suggested rod: {0}', 'Caña indicada: {0}', 'Canna consigliata: {0}', 'Canne conseillée : {0}'),
    catPeso: X('Peso: {0} a {1}', 'Weight: {0} to {1}', 'Peso: {0} a {1}', 'Peso: da {0} a {1}', 'Poids : {0} à {1}'), catRec: X('Maior: {0} · pescados: {1}', 'Biggest: {0} · caught: {1}', 'Mayor: {0} · pescados: {1}', 'Più grande: {0} · pescati: {1}', 'Plus gros : {0} · pêchés : {1}'),
    catValor: X('Vale {0} / {1} / {2} fakes', 'Worth {0} / {1} / {2} fakes', 'Vale {0} / {1} / {2} fakes', 'Vale {0} / {1} / {2} fakes', 'Vaut {0} / {1} / {2} fakes'),
    cxTit: X('Caixa de peixes', 'Fish box', 'Caja de peces', 'Cassa dei pesci', 'Caisse à poissons'), cxN: X('{0} de {1} peixes · valem {2} fakes', '{0} of {1} fish · worth {2} fakes', '{0} de {1} peces · valen {2} fakes', '{0} di {1} pesci · valgono {2} fakes', '{0} poissons sur {1} · valent {2} fakes'),
    cxDica: X('A lojinha do píer compra os peixes.', 'The pier shop buys the fish.', 'La tiendita del muelle compra los peces.', 'Il negozietto del molo compra i pesci.', 'La boutique de la jetée achète les poissons.'),
    escIsca: X('Qual isca?', 'Which bait?', '¿Qué carnada?', 'Quale esca?', 'Quel appât ?'), escVara: X('Qual vara?', 'Which rod?', '¿Qué caña?', 'Quale canna?', 'Quelle canne ?'), xN: X('{0} unidades', '{0} left', '{0} unidades', '{0} pezzi', '{0} unités'),
    letreiro: X('ISCAS E VARAS', 'BAIT & RODS', 'CARNADAS Y CAÑAS', 'ESCHE E CANNE', 'APPÂTS ET CANNES'), verCat: X('Ver o catálogo do mar', 'See the sea catalogue', 'Ver el catálogo del mar', 'Vedi il catalogo del mare', 'Voir le catalogue de la mer'), verCaixa: X('Abrir a caixa de peixes', 'Open the fish box', 'Abrir la caja de peces', 'Apri la cassa dei pesci', 'Ouvrir la caisse à poissons'),
    carta: X('CARTA NÁUTICA', 'NAUTICAL CHART', 'CARTA NÁUTICA', 'CARTA NAUTICA', 'CARTE MARINE'), aVenda: X('À VENDA', 'FOR SALE', 'EN VENTA', 'IN VENDITA', 'À VENDRE'), vendido: X('VENDIDO', 'SOLD', 'VENDIDO', 'VENDUTO', 'VENDU'),
    verVaras: X('Ver as varas', 'See the rods', 'Ver las cañas', 'Vedi le canne', 'Voir les cannes'), verIscas: X('Ver as iscas', 'See the bait', 'Ver las carnadas', 'Vedi le esche', 'Voir les appâts'),
    hotel: X('HOTEL MARÉ ALTA', 'HIGH TIDE HOTEL', 'HOTEL MAREA ALTA', 'HOTEL ALTA MAREA', 'HÔTEL MARÉE HAUTE'),
    todos: X('Todos', 'All', 'Todos', 'Tutti', 'Tous'),
    // (8.0.5) a água, a mira e a cena da fisgada
    rAreia: X('A isca caiu na areia.', 'The bait landed on the sand.', 'La carnada cayó en la arena.', 'L’esca è finita sulla sabbia.', 'L’appât est tombé sur le sable.'), rPier: X('A isca caiu no píer.', 'The bait landed on the pier.', 'La carnada cayó en el muelle.', 'L’esca è finita sul molo.', 'L’appât est tombé sur la jetée.'), rBarco: X('A isca caiu no barco.', 'The bait landed in the boat.', 'La carnada cayó en el bote.', 'L’esca è finita nella barca.', 'L’appât est tombé dans le bateau.'),
    dicaMira: X('Arraste a tela para virar. Segure LANÇAR e solte quando a mira estiver na água.', 'Drag the screen to turn. Hold CAST and release when the aim is on the water.', 'Arrastra la pantalla para girar. Mantén LANZAR y suelta cuando la mira esté en el agua.', 'Trascina lo schermo per girarti. Tieni premuto LANCIA e rilascia quando il mirino è sull’acqua.', 'Fais glisser l’écran pour tourner. Maintiens LANCER et relâche quand la visée est sur l’eau.'),
    fgRaro: X('RARO FISGADO!', 'RARE ON THE HOOK!', '¡RARO ENGANCHADO!', 'RARO ALL’AMO!', 'RARE FERRÉ !'), fgEpico: X('ÉPICO FISGADO!', 'EPIC ON THE HOOK!', '¡ÉPICO ENGANCHADO!', 'EPICO ALL’AMO!', 'ÉPIQUE FERRÉ !'), fgLend: X('LENDÁRIO FISGADO!', 'LEGENDARY ON THE HOOK!', '¡LEGENDARIO ENGANCHADO!', 'LEGGENDARIO ALL’AMO!', 'LÉGENDAIRE FERRÉ !'),
    pular: X('Toque para pular', 'Tap to skip', 'Toca para saltar', 'Tocca per saltare', 'Touche pour passer'),
    rPrimeiro: X('Primeira vez que eu pego esse! Vai direto para o catálogo.', 'First time I’ve caught this one! Straight into the catalogue.', '¡Primera vez que pesco este! Directo al catálogo.', 'La prima volta che prendo questo! Dritto nel catalogo.', 'Première fois que j’attrape celui-là ! Direct au catalogue.'),
    // o vendedor da lojinha do píer
    vendNome: X('Seu Dito', 'Mr. Dito', 'Don Dito', 'Sor Dito', 'Monsieur Dito'),
    vManha: X('Bom dia! Mar calmo de manhã é bom para treinar o lançamento.', 'Good morning! A calm morning sea is great for practising your cast.', '¡Buenos días! El mar tranquilo de la mañana es bueno para practicar el lanzamiento.', 'Buongiorno! Il mare calmo del mattino è perfetto per allenare il lancio.', 'Bonjour ! La mer calme du matin, c’est parfait pour s’entraîner à lancer.'),
    falarDito: X('Falar com o Seu Dito', 'Talk to Mr. Dito', 'Hablar con Don Dito', 'Parla con Sor Dito', 'Parler à Monsieur Dito'),
    vTarde: X('Boa tarde! Com esse sol, os peixes grandes descem para o fundo.', 'Good afternoon! With this sun, the big fish go down deep.', '¡Buenas tardes! Con este sol, los peces grandes bajan al fondo.', 'Buon pomeriggio! Con questo sole, i pesci grossi scendono sul fondo.', 'Bon après-midi ! Avec ce soleil, les gros poissons descendent au fond.'),
    vNoite: X('Boa noite! À noite os peixes do fundo sobem para comer.', 'Good evening! At night the deep fish come up to feed.', '¡Buenas noches! De noche los peces del fondo suben a comer.', 'Buonasera! Di notte i pesci del fondo salgono a mangiare.', 'Bonsoir ! La nuit, les poissons du fond remontent pour manger.'),
    vSemBarco: X('Sem barco você fica no raso. Lá fora é que estão os peixes grandes.', 'Without a boat you stay in the shallows. The big fish are out there.', 'Sin bote te quedas en lo bajo. Los peces grandes están allá afuera.', 'Senza barca resti nell’acqua bassa. I pesci grossi sono là fuori.', 'Sans bateau, tu restes dans le peu profond. Les gros poissons sont au large.'),
    vComBarco: X('Cuidado com as pedras perto do farol. O barco não é de borracha!', 'Watch the rocks near the lighthouse. The boat isn’t made of rubber!', 'Cuidado con las rocas cerca del faro. ¡El bote no es de goma!', 'Attento agli scogli vicino al faro. La barca non è di gomma!', 'Attention aux rochers près du phare. Le bateau n’est pas en caoutchouc !'),
    vCat: X('{0} de 60 peixes no seu catálogo. Cada peixe novo é uma história.', '{0} of 60 fish in your catalogue. Every new fish is a story.', '{0} de 60 peces en tu catálogo. Cada pez nuevo es una historia.', '{0} pesci su 60 nel tuo catalogo. Ogni pesce nuovo è una storia.', '{0} poissons sur 60 dans ton catalogue. Chaque nouveau poisson est une histoire.'),
    vIsca: X('Isca boa faz o peixe morder mais rápido. E a vara certa aguenta a briga.', 'Good bait makes the fish bite faster. And the right rod can take the fight.', 'Buena carnada hace que el pez pique más rápido. Y la caña correcta aguanta la pelea.', 'Un’esca buona fa abboccare prima. E la canna giusta regge la lotta.', 'Un bon appât fait mordre plus vite. Et la bonne canne tient le combat.'),
    vBriga: X('Peixe de mar briga muito mais que peixe de lago. Segure firme e não deixe a linha frouxa.', 'Sea fish fight much harder than lake fish. Hold firm and don’t let the line go slack.', 'El pez de mar pelea mucho más que el de lago. Agarra firme y no dejes la línea floja.', 'I pesci di mare lottano molto più di quelli di lago. Tieni duro e non lasciare la lenza molle.', 'Les poissons de mer se battent bien plus que ceux du lac. Tiens bon et ne laisse pas la ligne molle.'),
    vCardume: X('Viu cardume pulando? Jogue a isca ali que morde rapidinho.', 'See a shoal jumping? Cast right there and they bite in no time.', '¿Viste un cardumen saltando? Lanza ahí y pican enseguida.', 'Hai visto un banco che salta? Lancia lì e abboccano subito.', 'Tu vois un banc qui saute ? Lance là et ça mord tout de suite.'),
    vFundo: X('Quanto mais longe da praia, mais fundo. E quanto mais fundo, mais raro.', 'The farther from the beach, the deeper. And the deeper, the rarer.', 'Cuanto más lejos de la playa, más hondo. Y cuanto más hondo, más raro.', 'Più lontano dalla spiaggia, più profondo. E più profondo, più raro.', 'Plus loin de la plage, plus c’est profond. Et plus c’est profond, plus c’est rare.'),
    vPeso: X('Peixe pesado vale o dobro. O magrinho vale a metade.', 'A heavy fish is worth double. A thin one, half.', 'El pez pesado vale el doble. El flaquito, la mitad.', 'Il pesce pesante vale il doppio. Quello magro, la metà.', 'Un poisson lourd vaut le double. Un maigre, la moitié.'),
    vCheia: X('Essa caixa está cheia! Quer vender os peixes?', 'That box is full! Want to sell the fish?', '¡Esa caja está llena! ¿Quieres vender los peces?', 'Quella cassa è piena! Vuoi vendere i pesci?', 'Cette caisse est pleine ! Tu veux vendre les poissons ?'),
    vLend: X('Um peixe lendário pescado aqui na nossa marina! Eu contei para todo mundo.', 'A legendary fish caught right here at our marina! I told everyone.', '¡Un pez legendario pescado aquí en nuestra marina! Se lo conté a todos.', 'Un pesce leggendario pescato qui alla nostra marina! L’ho raccontato a tutti.', 'Un poisson légendaire pêché ici, à notre marina ! Je l’ai raconté à tout le monde.'),
    vAvo: X('Meu avô dizia: no mar, quem tem pressa volta sem peixe.', 'My grandfather used to say: at sea, whoever rushes comes back empty-handed.', 'Mi abuelo decía: en el mar, el que tiene prisa vuelve sin peces.', 'Mio nonno diceva: in mare, chi ha fretta torna senza pesci.', 'Mon grand-père disait : en mer, qui se presse rentre sans poisson.'),
    // (8.0.7) guardar ou soltar o peixe; o que gritam os outros barqueiros (e o do jet ski) quando o jogador bate neles
    guardar: X('Guardar na caixa', 'Keep it in the box', 'Guardar en la caja', 'Metti nella cassa', 'Garder dans la caisse'), soltar: X('Soltar no mar', 'Let it go', 'Soltarlo al mar', 'Liberalo in mare', 'Le relâcher'),
    soltouRec: X('Voltou para o mar.', 'Back to the sea.', 'Volvió al mar.', 'Tornato in mare.', 'Retour à la mer.'),
    gritos: [X('Ô, olha por onde anda!', 'Hey, watch where you’re going!', '¡Eh, mira por dónde vas!', 'Ehi, guarda dove vai!', 'Hé, regarde où tu vas !'),
      X('Ei! O mar é grande, rapaz!|Ei! O mar é grande, moça!', 'Hey! The sea is big, pal!|Hey! The sea is big, miss!', '¡Eh! ¡El mar es grande, muchacho!|¡Eh! ¡El mar es grande, muchacha!', 'Ehi! Il mare è grande, ragazzo!|Ehi! Il mare è grande, ragazza!', 'Hé ! La mer est grande, hein !|Hé ! La mer est grande, hein !'),
      X('Meu barco novinho!', 'My brand-new boat!', '¡Mi bote nuevito!', 'La mia barca nuova!', 'Mon bateau tout neuf !'), X('Tira a carta de arrais primeiro!', 'Go get a boating license first!', '¡Saca la licencia de patrón primero!', 'Prendi prima la patente nautica!', 'Passe d’abord ton permis bateau !')],
    jetGrito: X('Opa! Quase me derruba do jet ski!', 'Whoa! You almost knocked me off the jet ski!', '¡Epa! ¡Casi me tiras de la moto de agua!', 'Ehi! Per poco non mi butti giù dalla moto d’acqua!', 'Oh ! Tu as failli me faire tomber du jet-ski !'),
    vVenda: X('A caixa está boa! Dá uns {0} fakes se quiser vender.', 'Nice box! It comes to about {0} fakes if you want to sell.', '¡Buena caja! Son unos {0} fakes si quieres vender.', 'Bella cassa! Fanno circa {0} fakes se vuoi vendere.', 'Belle caisse ! Ça fait environ {0} fakes si tu veux vendre.'),
  };
  // (8.0.5) o que o jogador diz ao mostrar o peixe ([raridade][classe]; {0} = o nome do peixe). Sem artigo antes do nome (o gênero varia).
  const REACAO = [
    [],
    [X('{0}! Pequeno, mas já é peixe de mar!', '{0}! Small, but it’s a sea fish!', '¡{0}! Pequeño, ¡pero ya es pez de mar!', '{0}! Piccolo, ma è già un pesce di mare!', '{0} ! Petit, mais c’est déjà un poisson de mer !'),
      X('{0}! Esse não aparece no lago!', '{0}! You don’t get this one in the lake!', '¡{0}! ¡Este no aparece en el lago!', '{0}! Questo nel lago non c’è!', '{0} ! Celui-là, on ne le voit pas au lac !'),
      X('{0}! E veio pesado, hein!', '{0}! And it’s a heavy one!', '¡{0}! ¡Y vino pesado, eh!', '{0}! Ed è pure pesante!', '{0} ! Et il est lourd, celui-là !')],
    [X('{0}! Magrinho, mas é raro!', '{0}! Skinny, but it’s rare!', '¡{0}! ¡Flaquito, pero es raro!', '{0}! Magrolino, ma è raro!', '{0} ! Maigrichon, mais il est rare !'),
      X('{0}! Um peixe raro do mar!', '{0}! A rare sea fish!', '¡{0}! ¡Un pez raro del mar!', '{0}! Un pesce raro di mare!', '{0} ! Un poisson de mer rare !'),
      X('{0}! Raro e enorme! Que briga!', '{0}! Rare and huge! What a fight!', '¡{0}! ¡Raro y enorme! ¡Qué pelea!', '{0}! Raro ed enorme! Che lotta!', '{0} ! Rare et énorme ! Quel combat !')],
    [X('{0}! Está magro, mas é épico!', '{0}! It’s thin, but it’s epic!', '¡{0}! Está flaco, ¡pero es épico!', '{0}! È magro, ma è epico!', '{0} ! Il est maigre, mais il est épique !'),
      X('UAU! {0}! Isso é um peixe épico!', 'WOW! {0}! That’s an epic fish!', '¡GUAU! ¡{0}! ¡Esto es un pez épico!', 'WOW! {0}! Questo è un pesce epico!', 'WAOUH ! {0} ! C’est un poisson épique !'),
      X('{0} gigante! Épico de verdade!', 'A giant {0}! Truly epic!', '¡{0} gigante! ¡Épico de verdad!', '{0} gigante! Epico davvero!', '{0} géant ! Vraiment épique !')],
    [X('{0}... LENDÁRIO! Mesmo magrinho, é lendário!', '{0}... LEGENDARY! Even skinny, it’s legendary!', '{0}... ¡LEGENDARIO! ¡Aunque flaquito, es legendario!', '{0}... LEGGENDARIO! Anche se magro, è leggendario!', '{0}... LÉGENDAIRE ! Même maigre, c’est légendaire !'),
      X('{0}! UM PEIXE LENDÁRIO DO MAR!', '{0}! A LEGENDARY SEA FISH!', '¡{0}! ¡UN PEZ LEGENDARIO DEL MAR!', '{0}! UN PESCE LEGGENDARIO DI MARE!', '{0} ! UN POISSON DE MER LÉGENDAIRE !'),
      X('{0} GIGANTE! Ninguém vai acreditar nisso!', 'A GIANT {0}! Nobody’s going to believe this!', '¡{0} GIGANTE! ¡Nadie va a creer esto!', '{0} GIGANTE! Nessuno ci crederà!', '{0} GÉANT ! Personne ne va me croire !')],
  ];


  // ------------------------------------------------------------------ (8.0.5) A MÚSICA DO MAR (WebAudio sintetizado, como as trilhas da pesca do lago)
  //   ambiente(): a bossa da marina (violão de náilon, pad, ganzá e as ondas quebrando), baixinha, enquanto se está na marina e na lojinha.
  //   briga(r): uma música por raridade, cada vez mais intensa, no lugar do ambiente: 1 Incomum reggae de praia (96 bpm) · 2 Raro surf
  //   rock com a guitarra em trêmolo (150 bpm) · 3 Épico canção de marinheiro em 6/8 com a sanfona (120 bpm) · 4 Lendário a tempestade
  //   (metais graves, cordas em trêmolo e tambores, 160 bpm). nivel(2): entra a melodia · nivel(3): o peixe cansou, a banda "abre".
  //   pegou(r): o arremate do estilo e, uns segundos depois, o ambiente volta · perdeu(): a briga some e o ambiente volta · parar().
  const MusicaMar = (() => {
    let R = null, tVolta = 0, ambOn = false, RB = null;
    const audio = () => { try { if (typeof Som === 'undefined' || !Som.audio || Som.mudo) return null; return Som.audio; } catch (e) { return null; } };
    const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
    function osc(r, tipo, f, t, dur, vol, dest, ate, ataque) {
      const o = r.c.createOscillator(), g = r.c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
      if (ataque) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); } else g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.03);
    }
    // o RUÍDO (pratos, chimbal, caixa, ondas): uma fonte só em loop por música e um filtro por timbre; cada batida cria só o ganho dela
    //   (revisor de desempenho: antes eram 3 nós por batida, até 176 nós por segundo no lendário)
    function ruido(r, t, dur, vol, tipoF, freq, dest, q, ataque) {
      const ch = tipoF + freq + '|' + (q || 0); let f = r.filtros.get(ch); if (!f) { f = r.c.createBiquadFilter(); f.type = tipoF; f.frequency.value = freq; if (q) f.Q.value = q; r.fonte.connect(f); r.filtros.set(ch, f); }
      const g = r.c.createGain(); g.gain.setValueAtTime(0, r.c.currentTime);   // a fonte está sempre tocando: o ganho começa em zero (o padrão é 1) até a hora da batida
      if (ataque) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); } else { g.gain.setValueAtTime(0.0001, Math.max(r.c.currentTime, t - 0.005)); g.gain.setValueAtTime(vol, t); }
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur); f.connect(g); g.connect(dest);
      setTimeout(() => { try { f.disconnect(g); g.disconnect(); } catch (e) { /* já saiu */ } }, (t - r.c.currentTime + dur + 0.2) * 1000);
    }
    const bumbo = (r, t, v) => { osc(r, 'sine', 140, t, 0.18, 0.85 * v, r.bat, 44); osc(r, 'triangle', 90, t, 0.04, 0.3 * v, r.bat, 50); };
    const caixa = (r, t, v) => { ruido(r, t, 0.16, 0.42 * v, 'bandpass', 1800, r.bat, 0.8); osc(r, 'triangle', 200, t, 0.07, 0.25 * v, r.bat, 160); };
    const aro = (r, t, v) => { ruido(r, t, 0.05, 0.28 * v, 'bandpass', 2700, r.bat, 3); osc(r, 'triangle', 830, t, 0.03, 0.1 * v, r.bat); };
    const chimbal = (r, t, v, aberto) => ruido(r, t, aberto ? 0.22 : 0.04, 0.15 * v, 'highpass', 7400, r.bat);
    const ganza = (r, t, v) => ruido(r, t, 0.07, 0.07 * v, 'highpass', 5200, r.bat);
    const prato = (r, t, v) => ruido(r, t, 1.5, 0.24 * (v || 1), 'highpass', 4800, r.bat);
    const palma = (r, t, v) => { for (const d of [0, 0.011, 0.023]) ruido(r, t + d, 0.07, 0.2 * v, 'bandpass', 1300, r.bat, 1.1); };
    const tambor = (r, t, v, f) => { osc(r, 'sine', f || 110, t, 0.32, 0.7 * v, r.bat, (f || 110) * 0.55); ruido(r, t, 0.1, 0.12 * v, 'lowpass', 900, r.bat); };
    const onda = (r, t, dur, v) => { ruido(r, t, dur, 0.09 * v, 'lowpass', 700, r.amb, 0.4, dur * 0.45); ruido(r, t + dur * 0.35, dur * 0.7, 0.05 * v, 'highpass', 2600, r.amb, 0, dur * 0.2); };   // a onda: cresce, quebra e espuma
    const violao = (r, n, t, dur, v) => { osc(r, 'triangle', hz(n), t, dur, 0.07 * v, r.gt, 0, 0.004); osc(r, 'sine', hz(n + 12), t, dur * 0.45, 0.016 * v, r.gt); };
    const pad = (r, ns, t, dur, v) => { for (const n of ns) { osc(r, 'sine', hz(n), t, dur, 0.022 * v, r.amb, 0, dur * 0.3); osc(r, 'triangle', hz(n) * 1.004, t, dur, 0.012 * v, r.amb, 0, dur * 0.3); } };
    const sanfona = (r, n, t, dur, v, simples) => { osc(r, 'square', hz(n) * 0.997, t, dur, (simples ? 0.05 : 0.04) * v, r.gt, 0, 0.03); if (!simples) osc(r, 'sawtooth', hz(n) * 1.004, t, dur, 0.035 * v, r.gt, 0, 0.03); };   // simples: o acorde de acompanhamento (1 oscilador por nota)
    // o TRÊMOLO (a guitarra de surf, as cordas da tempestade): 1 oscilador por nota e o "palhetar" em degraus no volume
    function tremolo(r, tipo, f, t, dur, vol, dest, passo) {
      const o = r.c.createOscillator(), g = r.c.createGain(), k = Math.max(1, Math.round(dur / passo)); o.type = tipo; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0.0001, t);
      for (let i = 0; i < k; i++) { const ti = t + i * dur / k; g.gain.setValueAtTime(vol * (i ? 0.75 : 1), ti); g.gain.setValueAtTime(vol * 0.12, ti + dur / k * 0.6); }
      g.gain.setValueAtTime(0.0001, t + dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
    }
    const surf = (r, n, t, dur, v) => tremolo(r, 'square', hz(n), t, dur, 0.05 * v, r.gt, 0.055);   // a palhetada em trêmolo
    const metal = (r, n, t, dur, v) => osc(r, 'sawtooth', hz(n), t, dur, 0.12 * v, r.ld, 0, 0.06);
    const corda = (r, n, t, dur, v) => tremolo(r, 'sawtooth', hz(n), t, dur, 0.022 * v, r.gt, 0.07);
    const baixo = (r, n, t, dur, v, tipo) => osc(r, tipo || 'triangle', hz(n), t, dur, 0.22 * (v || 1), r.bx);
    function lead(r, n, t, dur, v, tipo) {
      const c = r.c, o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(); o.type = tipo || 'sine'; o.frequency.setValueAtTime(hz(n), t);
      lfo.frequency.value = 5.4; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(hz(n) * 0.012, t + Math.min(dur, 0.3)); lfo.connect(lg); lg.connect(o.frequency);
      const vol = 0.09 * (v || 1); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.setValueAtTime(vol * 0.85, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(r.ld); o.start(t); lfo.start(t); o.stop(t + dur + 0.03); lfo.stop(t + dur + 0.03);
    }
    // a melodia escrita em passos (n passos por compasso): toca a nota e segura até a próxima
    function frase(r, M, ps, n, t, passo, v, tipo, inst) { const nota = M[ps]; if (!nota) return; let d = 1; while (ps + d < n && !M[ps + d]) d++; (inst || lead)(r, nota, t, passo * d * 0.95, v, tipo); }
    const ACO = { M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], D7: [0, 4, 7, 10], m: [0, 3, 7], M: [0, 4, 7] };
    const ESTILOS = {
      // a bossa da marina: violão de náilon (baixo no 1 e no "3 e", acorde sincopado), pad, ganzá e as ondas a cada dois compassos
      amb: { bpm: 80, sub: 2, n: 8, vol: 0.2, corte: 2800, prog: [[41, 'M7'], [40, 'm7'], [38, 'm7'], [43, 'D7']],
        mel: [[0, 0, 76, 0, 77, 76, 74, 0], [76, 0, 0, 74, 72, 0, 0, 0], [74, 0, 72, 74, 0, 77, 76, 0], [74, 0, 0, 0, 71, 0, 0, 0]],
        passo(r, p, t, P_) { const ps = p % 8, cp = Math.floor(p / 8) % 4, [rz, tp] = this.prog[cp], ac = ACO[tp];
          if (ps === 0) { baixo(r, rz - 12, t, P_ * 2.8, 0.8); pad(r, ac.map((d) => rz + 12 + d), t, P_ * 8.2, 1); } if (ps === 3) baixo(r, rz - 5, t, P_ * 1.6, 0.6); if (ps === 4) baixo(r, rz - 12, t, P_ * 2, 0.7);
          if (ps === 1 || ps === 3 || ps === 6) for (const [k, d] of ac.slice(1).entries()) violao(r, rz + 12 + d, t + k * 0.012, P_ * 1.6, ps === 3 ? 1 : 0.8);
          ganza(r, t, ps % 2 ? 0.5 : 0.9); if (ps === 2 || ps === 6) aro(r, t, 0.35);
          if (p % 16 === 0) onda(r, t, 4.2, 1);
          if (p >= 32 && Math.floor(p / 32) % 2 === 1) frase(r, this.mel[cp], ps, 8, t, P_, 0.55, 'sine');
        },
        final() {} },
      // 1 Incomum: reggae de praia (a "guitarrinha" no contratempo, o baixo melódico, a batida "one drop")
      1: { bpm: 96, sub: 2, n: 8, vol: 0.26, corte: 3200, prog: [[45, 'm'], [43, 'M'], [41, 'M'], [43, 'M']],
        mel: [[76, 0, 76, 79, 0, 76, 74, 0], [74, 0, 71, 0, 74, 0, 71, 0], [72, 0, 72, 74, 76, 0, 72, 0], [74, 0, 0, 0, 79, 0, 0, 0]],
        passo(r, p, t, P_) { const ps = p % 8, cp = Math.floor(p / 8) % 4, [rz, tp] = this.prog[cp], ac = ACO[tp];
          if (ps === 4) { bumbo(r, t, 0.8); aro(r, t, 0.9); } if (r.nivel >= 3 && ps === 0) bumbo(r, t, 0.6);
          chimbal(r, t, ps % 2 ? 0.45 : 0.7, ps === 7);
          if (ps === 2 || ps === 6) for (const d of ac) osc(r, 'square', hz(rz + 12 + d), t, P_ * 0.5, 0.035, r.gt);
          const lb = [0, 0, 7, 0, 12, 0, 10, 7][ps]; if (ps !== 1 && ps !== 5) baixo(r, rz - 12 + lb, t, P_ * 0.9, 1, 'sine');
          if (r.nivel >= 2 && p >= 16) frase(r, this.mel[cp], ps, 8, t, P_, 0.7, 'square');
        },
        final(r, t) { const [rz] = this.prog[0]; for (const [k, d] of [0, 3, 7, 12, 15].entries()) osc(r, 'square', hz(rz + 12 + d), t + k * 0.07, 1.6, 0.04, r.gt); baixo(r, rz - 12, t, 1.8, 1, 'sine'); aro(r, t, 1); lead(r, 84, t + 0.3, 1.4, 0.7, 'square'); } },
      // 2 Raro: surf rock (a guitarra em trêmolo descendo a escala, o "galope" da bateria, eco)
      2: { bpm: 150, sub: 2, n: 8, vol: 0.27, corte: 3600, prog: [[52, 'm'], [50, 'M'], [48, 'M'], [47, 'M']],
        riff: [12, 11, 9, 7, 9, 7, 5, 4],
        mel: [[88, 0, 86, 84, 83, 0, 81, 0], [86, 0, 84, 83, 81, 0, 79, 0], [84, 0, 83, 81, 79, 0, 81, 83], [83, 0, 0, 0, 80, 0, 0, 0]],
        passo(r, p, t, P_) { const ps = p % 8, cp = Math.floor(p / 8) % 4, [rz] = this.prog[cp];
          if (ps === 0 || ps === 3 || ps === 4) bumbo(r, t, 0.9); if (ps === 2 || ps === 6) caixa(r, t, 0.9);
          chimbal(r, t, ps % 2 ? 0.6 : 0.9); if (r.nivel >= 3) chimbal(r, t + P_ / 2, 0.4); if (p % 32 === 0 || (r.nivel >= 3 && ps === 0)) prato(r, t, 0.7);
          surf(r, rz + this.riff[ps], t, P_, 0.9);
          baixo(r, rz - 12 + (ps % 4 === 3 ? 7 : 0), t, P_ * 0.9, 1, 'sawtooth');
          if (r.nivel >= 2 && p >= 16) frase(r, this.mel[cp], ps, 8, t, P_, 0.75, 'sawtooth');
        },
        final(r, t) { const [rz] = this.prog[0]; bumbo(r, t, 1.1); prato(r, t); for (let k = 0; k < 6; k++) surf(r, rz + 12 - k * 2, t + k * 0.09, 0.09, 1); surf(r, rz, t + 0.6, 1.4, 1.1); baixo(r, rz - 12, t + 0.6, 1.6, 1, 'sawtooth'); } },
      // 3 Épico: canção de marinheiro em 6/8 (a sanfona, o "pé" batendo no 1 e no 4, as palmas, o baixo "oom-pa")
      3: { bpm: 120, sub: 3, n: 6, vol: 0.28, corte: 3000, prog: [[50, 'm'], [48, 'M'], [46, 'M'], [45, 'M']],
        mel: [[74, 0, 77, 81, 0, 79], [76, 0, 72, 76, 0, 79], [77, 0, 74, 70, 0, 74], [73, 0, 76, 81, 0, 0]],
        passo(r, p, t, P_) { const ps = p % 6, cp = Math.floor(p / 6) % 4, [rz, tp] = this.prog[cp], ac = ACO[tp];
          if (ps === 0 || ps === 3) { bumbo(r, t, ps ? 0.7 : 1); tambor(r, t, 0.5, ps ? 130 : 98); } if (ps === 3 || (r.nivel >= 3 && ps === 5)) palma(r, t, 1);
          if (ps === 0) baixo(r, rz - 12, t, P_ * 1.8, 1); if (ps === 3) baixo(r, rz - 5, t, P_ * 1.8, 0.85);
          if (ps === 1 || ps === 2 || ps === 4 || ps === 5) for (const d of ac) sanfona(r, rz + 12 + d, t, P_ * 0.8, 0.6, true);
          if (r.nivel >= 3 && ps === 0 && cp === 0) prato(r, t, 0.6);
          if (r.nivel >= 2 && p >= 12) frase(r, this.mel[cp], ps, 6, t, P_, 1.1, null, sanfona);
        },
        final(r, t) { const [rz, tp] = this.prog[0]; bumbo(r, t, 1.2); tambor(r, t, 0.9, 90); prato(r, t); for (const d of ACO[tp].concat([12])) sanfona(r, rz + 12 + d, t, 2.4, 1); baixo(r, rz - 12, t, 2.4, 1); for (const [k, n] of [74, 77, 81, 86].entries()) sanfona(r, n, t + k * 0.12, 0.5, 1.1); } },
      // 4 Lendário: a tempestade (metais graves em ostinato, cordas em trêmolo, tambores e a melodia heroica)
      4: { bpm: 160, sub: 4, n: 16, vol: 0.3, corte: 2600, prog: [[38, 'm'], [34, 'M'], [36, 'M'], [33, 'M']],
        mel: [[74, 0, 0, 0, 0, 0, 77, 0, 81, 0, 0, 0, 79, 0, 77, 0], [79, 0, 0, 0, 0, 0, 77, 0, 74, 0, 0, 0, 0, 0, 72, 0], [72, 0, 0, 0, 76, 0, 79, 0, 84, 0, 0, 0, 82, 0, 81, 0], [81, 0, 0, 0, 0, 0, 0, 0, 85, 0, 0, 0, 0, 0, 0, 0]],
        passo(r, p, t, P_) { const ps = p % 16, cp = Math.floor(p / 16) % 4, [rz, tp] = this.prog[cp], ac = ACO[tp];
          if (ps === 0 || ps === 6 || ps === 8 || ps === 14) bumbo(r, t, 1); if (ps === 4 || ps === 12) caixa(r, t, 1); if (ps === 10 || ps === 11) tambor(r, t, 0.7, ps === 10 ? 130 : 105);
          if (ps % 2 === 0) chimbal(r, t, 0.55); if (ps === 0) prato(r, t, cp % 2 ? 0.6 : 0.95);
          if (ps % 2 === 0) metal(r, rz + [0, 0, 7, 0, 12, 0, 10, 7][ps / 2], t, P_ * 1.7, 0.85);
          if (ps % 4 === 0) for (const d of ac) corda(r, rz + 24 + d, t, P_ * 4, 0.8);
          if (ps % 2 === 0) baixo(r, rz - 12, t, P_ * 1.8, 1.1, 'sawtooth');
          if (r.nivel >= 2 && p >= 32) frase(r, this.mel[cp], ps, 16, t, P_, 1.1, null, metal);
          if (r.nivel >= 3 && ps === 8) prato(r, t, 0.6);
        },
        final(r, t) { const [rz, tp] = this.prog[0]; for (let k = 0; k < 6; k++) tambor(r, t + k * 0.07, 1.1 - k * 0.1, 140 - k * 10); prato(r, t); for (const d of ACO[tp]) { metal(r, rz + 12 + d, t + 0.45, 2.6, 1); corda(r, rz + 24 + d, t + 0.45, 2.6, 1); } baixo(r, rz - 12, t + 0.45, 2.6, 1.2, 'sawtooth'); metal(r, 86, t + 0.45, 2.4, 1.2); } },
    };
    function agenda() { const r = R; if (!r) return; const now = r.c.currentTime; if (r.prox < now - 0.03) { const n = Math.ceil((now - r.prox) / r.PASSO); r.prox += n * r.PASSO; r.p += n; } const ate = now + 0.3; while (r.prox < ate) { try { r.E.passo(r, r.p, r.prox, r.PASSO); } catch (e) { /* uma nota a menos */ } r.prox += r.PASSO; r.p++; } }
    function montar(A, k) {
      const c = A.ctx, E = ESTILOS[k], r = { c, E, k, nivel: 1, p: 0, PASSO: 60 / E.bpm / E.sub, filtros: new Map() };
      if (!RB || RB.ctx !== c) { const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; RB = { ctx: c, b }; }   // o ruído é feito uma vez só
      r.fonte = c.createBufferSource(); r.fonte.buffer = RB.b; r.fonte.loop = true; r.fonte.start();
      r.saida = c.createGain(); r.saida.gain.setValueAtTime(0.0001, c.currentTime); r.saida.gain.exponentialRampToValueAtTime(E.vol, c.currentTime + (k === 'amb' ? 2.0 : 0.5)); r.saida.connect(A.musica || A.mestre);
      r.bat = c.createGain(); r.bat.gain.value = 0.85; r.bat.connect(r.saida); r.amb = c.createGain(); r.amb.gain.value = 1; r.amb.connect(r.saida);
      const lp = (corte, ganho) => { const ent = c.createGain(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.frequency.value = corte; g.gain.value = ganho; ent.connect(f); f.connect(g); g.connect(r.saida); return ent; };
      r.gt = lp(E.corte, 1); r.bx = lp(700, 1);
      r.ld = c.createGain(); { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3400; const eco = c.createDelay(1); eco.delayTime.value = r.PASSO * 3; const fb = c.createGain(); fb.gain.value = k === 2 ? 0.38 : 0.22; r.ld.connect(f); f.connect(r.saida); f.connect(eco); eco.connect(fb); fb.connect(eco); fb.connect(r.saida); }
      r.prox = c.currentTime + 0.08; return r;
    }
    function soltar(r, seg) { setTimeout(() => { try { r.fonte.stop(); r.fonte.disconnect(); for (const f of r.filtros.values()) f.disconnect(); r.saida.disconnect(); } catch (e) { /* já foi */ } }, seg * 1000); }
    function some(corte) { const r = R; if (!r) return; R = null; clearInterval(r.tm); try { const t = r.c.currentTime; r.saida.gain.cancelScheduledValues(t); r.saida.gain.setValueAtTime(Math.max(0.0001, r.saida.gain.value), t); r.saida.gain.exponentialRampToValueAtTime(0.0001, t + (corte ? 0.06 : 1.2)); } catch (e) { /* sem som */ } soltar(r, corte ? 0.4 : 1.8); }
    function tocar(k) { const A = audio(); if (R && R.k === k) return; if (R) some(false); if (!A) return; try { R = montar(A, k); R.tm = setInterval(agenda, 25); agenda(); } catch (e) { R = null; } }
    return {
      ambiente(on) { ambOn = !!on; clearTimeout(tVolta); if (on) { if (!R || R.k === 'amb') tocar('amb'); } else if (R && R.k === 'amb') some(false); },
      briga(r) { clearTimeout(tVolta); tocar(clamp(r | 0, 1, 4)); },
      nivel(n) { if (R && R.k !== 'amb' && n > R.nivel) R.nivel = n; },
      pegou() { clearTimeout(tVolta); const r = R; if (r && r.k !== 'amb') { R = null; clearInterval(r.tm); try { const t = Math.max(r.c.currentTime + 0.02, r.prox); r.E.final(r, t); r.saida.gain.setValueAtTime(r.E.vol, t + 2.6); r.saida.gain.exponentialRampToValueAtTime(0.0001, t + 3.6); } catch (e) { /* sem som */ } soltar(r, 4.2); } if (ambOn) tVolta = setTimeout(() => { if (ambOn && !R) tocar('amb'); }, 4800); },
      perdeu() { clearTimeout(tVolta); if (R && R.k !== 'amb') some(false); if (ambOn) tVolta = setTimeout(() => { if (ambOn && !R) tocar('amb'); }, 2200); },
      parar() { ambOn = false; clearTimeout(tVolta); some(true); },
      tocando: () => (R ? R.k : null),
      _estilos: ESTILOS,
    };
  })();

  // ------------------------------------------------------------------ (8.0.1) os ÍCONES das varas, das iscas e do barco (16×16, do mesmo jeito dos do lago)
  const cacheIco = new Map();
  function telaIco(ch, fn) {
    if (cacheIco.has(ch)) return cacheIco.get(ch);
    const cv = document.createElement('canvas'); cv.width = 16; cv.height = 16; const g = cv.getContext('2d');
    fn((x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }); cacheIco.set(ch, cv); return cv;
  }
  function iconeIsca(k) {
    return telaIco('i' + k, (px) => {
      if (k === 0) {                                                    // o pedaço de sardinha (o corte vermelho na ponta)
        px(3, 6, 9, 1, '#2a4a7a'); px(2, 7, 10, 1, '#3a6a9a'); px(1, 8, 11, 1, '#a8b8c8'); px(2, 9, 10, 1, '#e8eef2'); px(3, 10, 8, 1, '#c8d4dc');
        px(3, 7, 1, 1, '#101010'); px(2, 8, 1, 1, '#7a8a98'); px(6, 7, 1, 1, '#c8d8e8'); px(9, 7, 1, 1, '#c8d8e8'); px(5, 9, 4, 1, '#f8fafa');
        px(12, 6, 2, 5, '#c8404a'); px(12, 7, 1, 3, '#e87a80'); px(13, 8, 1, 1, '#f0b0b0');
      } else if (k === 1) {                                             // a lula (o manto em pé, os olhos e os tentáculos)
        px(7, 1, 2, 1, '#f0d8e0'); px(6, 2, 4, 1, '#f0d8e0'); px(5, 3, 6, 6, '#f0d8e0'); px(3, 2, 2, 3, '#f8e8ee'); px(11, 2, 2, 3, '#f8e8ee');
        px(6, 4, 1, 1, '#d890b0'); px(9, 3, 1, 1, '#d890b0'); px(8, 6, 1, 1, '#d890b0'); px(6, 7, 1, 1, '#d890b0'); px(7, 2, 1, 1, '#ffffff');
        px(6, 8, 1, 1, '#101010'); px(9, 8, 1, 1, '#101010');
        for (const [x, y0, y1, dx] of [[5, 9, 12, -1], [7, 9, 14, 0], [8, 9, 13, 0], [10, 9, 12, 1]]) { px(x, y0, 1, y1 - y0, '#e8b8cc'); px(x + dx, y1, 1, 2, '#e8b8cc'); }
        px(6, 9, 1, 6, '#d8a0b8'); px(9, 9, 1, 6, '#d8a0b8');
      } else if (k === 2) {                                             // o camarão vivo (curvado, com as antenas)
        for (const [x, y, c] of [[10, 4, '#f0a080'], [11, 6, '#e8906a'], [11, 8, '#f0a080'], [10, 10, '#e8906a'], [8, 11, '#f0a080'], [6, 11, '#e8906a'], [4, 10, '#f0a080']]) px(x, y, 2, 2, c);
        px(9, 3, 3, 2, '#f0a080'); px(10, 3, 1, 1, '#101010'); px(2, 8, 2, 4, '#d86a50'); px(1, 9, 1, 2, '#d86a50');
        for (let i = 0; i < 4; i++) px(12 + i, 2 - (i >> 1), 1, 1, '#c86040'); for (let i = 0; i < 4; i++) px(12 + i, 4 + (i >> 1), 1, 1, '#c86040');
        for (const x of [6, 8, 10]) px(x, 13, 1, 1, '#c86040'); px(11, 7, 1, 1, '#f8d0b8'); px(9, 11, 1, 1, '#f8d0b8');
      } else if (k === 3) {                                             // o caranguejinho
        px(5, 6, 6, 1, '#f08060'); px(4, 7, 8, 3, '#d85a3a'); px(5, 10, 6, 1, '#b8482e'); px(6, 7, 1, 1, '#f8a080'); px(9, 7, 1, 1, '#f8a080');
        px(6, 4, 1, 2, '#a83a2a'); px(9, 4, 1, 2, '#a83a2a'); px(6, 3, 1, 1, '#101010'); px(9, 3, 1, 1, '#101010');
        px(3, 7, 1, 1, '#d85a3a'); px(2, 6, 1, 1, '#d85a3a'); px(0, 3, 3, 3, '#d85a3a'); px(1, 3, 1, 1, '#f08060');
        px(12, 7, 1, 1, '#d85a3a'); px(13, 6, 1, 1, '#d85a3a'); px(13, 3, 3, 3, '#d85a3a'); px(14, 3, 1, 1, '#f08060');
        for (const [x, y] of [[3, 11], [5, 11], [10, 11], [12, 11], [2, 12], [4, 12], [11, 12], [13, 12]]) px(x, y, 1, 1, '#a83a2a');
      } else if (k === 4) {                                             // a isca de penas (cabeça de chumbo e as penas amarelas)
        px(11, 4, 3, 4, '#c8c8c8'); px(12, 4, 1, 1, '#f4f4f4'); px(12, 5, 1, 1, '#c8202e'); px(13, 5, 1, 1, '#101010');
        px(3, 5, 8, 5, '#f2d040'); px(2, 6, 1, 3, '#f2d040'); px(4, 6, 6, 1, '#e85030'); px(3, 8, 7, 1, '#e85030'); px(1, 7, 1, 1, '#f8e070'); px(2, 10, 3, 1, '#f2d040'); px(1, 4, 2, 1, '#f8e070');
        px(12, 8, 1, 4, '#8a8a90'); px(11, 12, 1, 1, '#8a8a90'); px(10, 11, 1, 1, '#8a8a90'); px(10, 10, 1, 1, '#c8c8c8');
      } else if (k === 5) {                                             // a colher prateada (com a argola e a garatéia)
        for (const [y, a, b] of [[4, 8, 9], [5, 7, 10], [6, 6, 10], [7, 5, 10], [8, 5, 10], [9, 5, 9], [10, 5, 8], [11, 6, 7]]) px(a, y, b - a + 1, 1, '#c8d0d8');
        px(7, 6, 2, 1, '#f4f8fa'); px(6, 7, 1, 2, '#f4f8fa'); px(9, 8, 1, 2, '#8a96a2'); px(8, 10, 1, 1, '#8a96a2'); px(6, 9, 2, 1, '#c8352b');
        px(10, 2, 2, 1, '#8a8a90'); px(10, 3, 1, 1, '#8a8a90'); px(11, 1, 1, 1, '#8a8a90');
        px(6, 12, 1, 2, '#8a8a90'); px(5, 14, 1, 1, '#8a8a90'); px(7, 14, 1, 1, '#8a8a90'); px(4, 13, 1, 1, '#8a8a90'); px(8, 13, 1, 1, '#8a8a90');
      } else if (k === 6) {                                             // o peixinho de borracha (rabo de pá)
        px(4, 6, 8, 1, '#2a7ab0'); px(3, 7, 10, 1, '#4fb7f0'); px(3, 8, 10, 1, '#8ad0f4'); px(4, 9, 8, 1, '#e8f4f8'); px(13, 7, 1, 2, '#4fb7f0');
        px(11, 7, 1, 1, '#101010'); px(11, 6, 1, 1, '#f4f4f4'); px(1, 4, 2, 8, '#2a7ab0'); px(2, 5, 1, 6, '#4fb7f0'); px(3, 7, 1, 2, '#2a7ab0');
        for (const x of [5, 7, 9]) px(x, 7, 1, 1, '#d8f0fc'); px(10, 5, 1, 1, '#8a8a90'); px(10, 4, 2, 1, '#8a8a90');
      } else {                                                          // a isca luminosa (brilha no escuro)
        for (const [x, y] of [[3, 4], [12, 4], [2, 8], [13, 9], [4, 12], [11, 12], [7, 3], [8, 13]]) px(x, y, 1, 1, '#3a8a5a');
        px(3, 5, 10, 6, '#2a6a4a'); px(4, 6, 8, 4, '#7af0a0'); px(6, 7, 4, 2, '#d8ffe0'); px(2, 7, 2, 2, '#4ab87a'); px(1, 6, 1, 4, '#4ab87a');
        px(10, 7, 1, 1, '#14202e'); for (const [x, y] of [[2, 2], [13, 2], [14, 12], [1, 13]]) px(x, y, 1, 1, '#c8ffe0');
      }
    });
  }
  function iconeVara(v) {
    return telaIco('v' + v, (px) => {
      const V = VARAS[v], ouro = v === 4;
      for (let k = 0; k < 13; k++) { const c = k < 4 ? V.cores[1] : V.cores[0]; px(1 + k, 14 - k, 2, 1, c); if (k < 3) px(1 + k, 13 - k, 1, 1, V.cores[1]); }
      px(0, 15, 2, 1, '#2a2a2e'); px(5, 10, 2, 1, V.cores[1]);                                          // a ponta do cabo e o segundo punho
      for (const k of [6, 9, 11]) px(3 + k, 14 - k, 1, 1, ouro ? '#d8b030' : '#d8d8d8');               // os passadores
      if (V.molinete) { const r = v >= 3 ? 4 : 3; px(4, 12, r, r, V.cores[2]); px(5, 13, r - 2, r - 2, '#d8d8d8'); px(4 + r, 13, 1, 2, '#8a8a90'); if (v >= 3) px(4 + r, 15, 2, 1, '#1c1c1f'); }
      else px(3, 13, 2, 2, '#8a8a90');                                                                  // a vara de praia: só o carretel simples
      px(14, 1, 1, 9, '#e8e8e0'); px(13, 10, 3, 1, '#c8352b');
    });
  }
  function iconeBarco() {
    return telaIco('barco', (px) => {
      px(1, 9, 13, 1, '#c8352b'); px(1, 10, 13, 2, '#f4f4f0'); px(2, 12, 11, 1, '#1f3a6a'); px(3, 13, 9, 1, '#7a2a24'); px(14, 8, 1, 2, '#f4f4f0'); px(13, 9, 2, 1, '#c8352b');
      px(6, 5, 3, 4, '#f4f4f0'); px(6, 5, 3, 1, '#6a8aa8'); px(9, 4, 1, 5, '#c8c8c8'); px(0, 6, 2, 5, '#2a2a30'); px(0, 7, 2, 1, '#c8352b'); px(1, 11, 1, 4, '#2a2a30');
      for (let x = 0; x < 16; x += 3) px(x, 14, 2, 1, '#4fb7f0'); px(11, 7, 1, 2, '#1c1c1f');
    });
  }

  // ------------------------------------------------------------------ (8.0.1) o BARCO (a frente aponta para +x; o convés fica em y = 0, a água em −0,35)
  //   Casco em V feito de faces (não de caixas): faixa vermelha na borda, costado branco, friso azul na linha d'água e o fundo escuro. Por
  //   dentro: borda de cima, parede interna, convés antiderrapante e a proa mais alta. O console lateral (para-brisa, volante e painel),
  //   o banco, o motor de popa, o guarda-mancebo da proa, as luzes de navegação, os cunhos, o porta-varas com duas varas e o isopor.
  //   Uns 700 triângulos.
  // um quadro dos dois lados (cabos, tubos e fitas finas: o material só pinta a frente)
  function dupla(g, a, b, c, d, cor) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; g.quad(a, b, c, d, cor, n); g.quad(a, b, c, d, cor, [-n[0], -n[1], -n[2]]); }
  function geoBarco(A, nt) {
    const b = new A.Geo(), BR = nt('#f4f4f0'), VM = nt('#c8352b'), AZ = nt('#1f3a6a'), FU = nt('#6a2a24'), CI = nt('#d8d2c4'), BO = nt('#e8e4dc'), IN = nt('#ece8e0'), IN2 = nt('#ccc6b8'), INOX = nt('#c8ccd0'), ESC = nt('#2a2a30');
    // as estações do casco: [x, meia-largura em cima, y em cima, meia-largura embaixo, y embaixo]
    const E = [[-1.45, 0.66, 0.40, 0.40, -0.40], [-0.7, 0.70, 0.40, 0.36, -0.46], [0.3, 0.70, 0.42, 0.26, -0.50], [1.1, 0.60, 0.46, 0.14, -0.46], [1.7, 0.40, 0.52, 0.05, -0.36], [2.15, 0.03, 0.58, 0.0, -0.10]];
    const pt = (e, t, s) => [e[0], lerp(e[2], e[4], t), s * lerp(e[1], e[3], t)];
    const tW = (e) => clamp((e[2] + 0.31) / (e[2] - e[4]), 0.3, 0.95);
    const dY = (e) => (e[0] >= 1.1 ? 0.2 : 0), mi = (e) => Math.max(0.01, e[1] - 0.07), mc = (e, y) => Math.max(0.01, lerp(e[1], e[3], (e[2] - y) / (e[2] - e[4])) - 0.02);   // mc: a meia-largura de dentro do casco na altura y
    for (let i = 0; i < E.length - 1; i++) {
      const a = E[i], c = E[i + 1], ta = tW(a), tc = tW(c);
      for (const s of [-1, 1]) {
        for (const [u0a, u0c, u1a, u1c, cor] of [[0, 0, 0.14, 0.14, VM], [0.14, 0.14, ta - 0.05, tc - 0.05, BR], [ta - 0.05, tc - 0.05, ta + 0.02, tc + 0.02, AZ], [ta + 0.02, tc + 0.02, 1, 1, FU]])
          b.quad(pt(a, u0a, s), pt(c, u0c, s), pt(c, u1c, s), pt(a, u1a, s), cor, [i === E.length - 2 ? 0.6 : 0, 0, s]);
        b.quad(pt(a, 0, s), pt(c, 0, s), [c[0], c[2], s * mi(c)], [a[0], a[2], s * mi(a)], BO, [0, 1, 0]);                            // a borda de cima
        b.quad([a[0], a[2], s * mi(a)], [c[0], c[2], s * mi(c)], [c[0], dY(c), s * mc(c, dY(c))], [a[0], dY(a), s * mc(a, dY(a))], IN, [0, 0, -s]);   // a parede de dentro
      }
      b.quad(pt(a, 1, -1), pt(c, 1, -1), pt(c, 1, 1), pt(a, 1, 1), FU, [0, -1, 0]);
      const ya = dY(a), yc = dY(c); if (ya === yc) b.quad([a[0], ya, -mc(a, ya)], [c[0], yc, -mc(c, yc)], [c[0], yc, mc(c, yc)], [a[0], ya, mc(a, ya)], i < 3 ? CI : BO, [0, 1, 0]);   // o convés
    }
    { const e = E[3], f = E[2]; b.quad([e[0], 0, -mc(e, 0)], [e[0], 0, mc(e, 0)], [e[0], 0.2, mc(e, 0.2)], [e[0], 0.2, -mc(e, 0.2)], IN2, [-1, 0, 0]); b.quad([f[0], 0, -mc(f, 0)], [e[0], 0, -mc(e, 0)], [e[0], 0, mc(e, 0)], [f[0], 0, mc(f, 0)], CI, [0, 1, 0]); }   /* o convés entre o meio e a proa alta */
    // o espelho de popa (por fora e por dentro)
    { const e = E[0], t = tW(e); for (const [u0, u1, cor] of [[0, 0.14, VM], [0.14, t - 0.05, BR], [t - 0.05, t + 0.02, AZ], [t + 0.02, 1, FU]]) b.quad(pt(e, u0, -1), pt(e, u0, 1), pt(e, u1, 1), pt(e, u1, -1), cor, [-1, 0, 0]);
      b.quad([-1.38, 0, -mc(e, 0)], [-1.38, 0, mc(e, 0)], [-1.38, e[2], mi(e)], [-1.38, e[2], -mi(e)], IN, [1, 0, 0]); b.quad([-1.45, e[2], -e[1]], [-1.45, e[2], e[1]], [-1.38, e[2], mi(e)], [-1.38, e[2], -mi(e)], BO, [0, 1, 0]); }
    // o antiderrapante do convés (quadradinhos mais escuros)
    for (let x = -1.2; x < 0.6; x += 0.36) for (const z of [-0.36, 0, 0.36]) b.quad([x, 0.004, z - 0.1], [x + 0.2, 0.004, z - 0.1], [x + 0.2, 0.004, z + 0.1], [x, 0.004, z + 0.1], IN2, [0, 1, 0]);
    // a tampa do paiol da âncora na proa e o isopor
    b.box(0.34, 0.012, 0.3, IN2, 1.62, 0.2, 0); b.box(0.04, 0.02, 0.08, ESC, 1.48, 0.21, 0);
    b.box(0.5, 0.3, 0.34, BR, 1.28, 0.2, 0); b.box(0.52, 0.05, 0.36, nt('#2a64b8'), 1.28, 0.5, 0); b.box(0.16, 0.03, 0.04, BR, 1.28, 0.55, 0);
    // o console lateral (bombordo, −z), o para-brisa, o volante, o painel e o banco (o piloto fica em pé atrás do volante: PILOTO)
    { const cx = -0.5, cz = -0.3;
      b.box(0.56, 0.74, 0.34, BR, cx, 0, cz); b.box(0.6, 0.06, 0.38, nt('#d8d4c8'), cx, 0.74, cz); b.box(0.04, 0.6, 0.3, IN2, cx - 0.29, 0.1, cz);
      dupla(b, [cx + 0.22, 0.8, cz - 0.17], [cx + 0.22, 0.8, cz + 0.17], [cx + 0.06, 1.1, cz + 0.17], [cx + 0.06, 1.1, cz - 0.17], nt('#6a8aa8'));
      b.box(0.03, 0.03, 0.36, INOX, cx + 0.06, 1.09, cz); for (const s of [-1, 1]) b.box(0.03, 0.32, 0.03, INOX, cx + 0.14, 0.78, cz + s * 0.17);
      b.box(0.14, 0.08, 0.14, nt('#1c1c1f'), cx - 0.12, 0.8, cz + 0.07); b.box(0.12, 0.05, 0.1, nt('#3a8ac8'), cx - 0.12, 0.84, cz + 0.07);   // a tela do sonar
      b.box(0.1, 0.06, 0.1, nt('#e8e0c0'), cx - 0.02, 0.8, cz - 0.09);                                                                               // a bússola
      b.box(0.03, 0.26, 0.26, nt('#1c1c1f'), cx - 0.31, 0.44, cz); b.box(0.05, 0.08, 0.08, nt('#8a8a90'), cx - 0.3, 0.53, cz);                       // o volante (mais baixo: as mãos do piloto alcançam)
      b.box(0.08, 0.16, 0.04, nt('#1c1c1f'), cx - 0.18, 0.78, cz + 0.13); b.box(0.06, 0.06, 0.06, VM, cx - 0.18, 0.92, cz + 0.13);                   // o acelerador
      b.box(0.16, 0.5, 0.26, IN2, -1.28, 0, cz); b.box(0.2, 0.12, 0.32, nt('#e8dcc0'), -1.28, 0.62, cz); b.box(0.06, 0.3, 0.32, nt('#e8dcc0'), -1.34, 0.74, cz); }
    // o motor de popa: suporte, capô com a faixa, a perna e o pé (o pé fica embaixo d'água)
    b.box(0.12, 0.3, 0.26, ESC, -1.52, 0.16, 0); b.box(0.46, 0.44, 0.38, ESC, -1.78, 0.42, 0); b.box(0.4, 0.08, 0.32, nt('#3a3a42'), -1.78, 0.86, 0); b.box(0.47, 0.07, 0.39, VM, -1.78, 0.6, 0); b.box(0.06, 0.12, 0.2, nt('#4a4a52'), -2.02, 0.7, 0);
    b.box(0.28, 0.26, 0.22, ESC, -1.74, 0.16, 0); b.box(0.13, 0.78, 0.11, ESC, -1.72, -0.62, 0); b.box(0.38, 0.03, 0.22, nt('#3a3a42'), -1.72, -0.3, 0); b.box(0.34, 0.14, 0.14, ESC, -1.74, -0.72, 0);
    b.box(0.3, 0.06, 0.06, nt('#8a8a90'), -1.66, 0.62, -0.2); b.box(0.06, 0.04, 0.3, nt('#1c1c1f'), -1.5, 0.62, -0.2);                                     // a cana do leme
    // o guarda-mancebo da proa (tubos de inox entre os balaústres)
    const tubo = (p, q, r, cor) => { dupla(b, [p[0], p[1] - r, p[2]], [q[0], q[1] - r, q[2]], [q[0], q[1] + r, q[2]], [p[0], p[1] + r, p[2]], cor); dupla(b, [p[0] - r, p[1], p[2] - r], [q[0] - r, q[1], q[2] - r], [q[0] + r, q[1], q[2] + r], [p[0] + r, p[1], p[2] + r], cor); };
    const BAL = [[1.15, 0.46, 0.55], [1.55, 0.5, 0.42], [1.9, 0.55, 0.22], [2.08, 0.57, 0]];
    for (const s of [-1, 1]) { for (const [x, y, z] of BAL) b.box(0.03, 0.34, 0.03, INOX, x, y, s * z); for (let i = 0; i < BAL.length - 1; i++) tubo([BAL[i][0], BAL[i][1] + 0.34, s * BAL[i][2]], [BAL[i + 1][0], BAL[i + 1][1] + 0.34, s * BAL[i + 1][2]], 0.016, INOX); }
    // as luzes de navegação (bombordo vermelha, boreste verde), a luz de popa, os cunhos e o porta-varas com duas varas
    b.box(0.08, 0.07, 0.05, '#e83a2a', 1.62, 0.5, -0.44); b.box(0.08, 0.07, 0.05, '#3ac85a', 1.62, 0.5, 0.44);   /* as luzes não escurecem à noite */
    b.box(0.03, 0.9, 0.03, INOX, -1.38, 0.4, 0.5); b.box(0.07, 0.07, 0.07, '#f4f0d8', -1.38, 1.3, 0.5);
    for (const [x, z] of [[1.45, 0.48], [1.45, -0.48], [-1.25, 0.62], [-1.25, -0.62]]) b.box(0.14, 0.04, 0.04, INOX, x, 0.43, z);
    for (const [y, c1, c2] of [[0.26, '#1c1c1f', '#f2c230'], [0.34, '#2a64b8', '#f4f4f0']]) { b.box(1.2, 0.035, 0.035, nt(c1), -0.55, y, 0.55); b.box(0.36, 0.022, 0.022, nt(c2), 0.23, y, 0.55); b.box(0.08, 0.08, 0.06, nt('#8a8a90'), -0.85, y + 0.05, 0.52); }   /* as varas guardadas deitadas na parede de dentro (boreste): não tapam a câmera */
    for (const x of [-0.9, 0.1]) b.box(0.05, 0.2, 0.05, IN2, x, 0.18, 0.55);
    return b;
  }
  // as defensas e os cabos do barco amarrado no píer (só aparece na vista do píer). (bx, bz) = onde o barco fica; o píer está a −x
  function geoAtraque(A, nt, bx, bz) {
    const g = new A.Geo(), C = nt('#d8c8a0');
    for (const dz of [-1.0, 0.46]) { g.box(0.16, 0.36, 0.16, nt('#f4f4f0'), bx - 0.74 * ESC_B, 0.02, bz + dz); g.box(0.02, 0.3, 0.02, C, bx - 0.72 * ESC_B, 0.38, bz + dz); }
    const cabo = (p, q) => { const n = 6; for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, s = (u) => -Math.sin(u * Math.PI) * 0.16; const a = [lerp(p[0], q[0], u0), lerp(p[1], q[1], u0) + s(u0), lerp(p[2], q[2], u0)], c = [lerp(p[0], q[0], u1), lerp(p[1], q[1], u1) + s(u1), lerp(p[2], q[2], u1)]; dupla(g, [a[0], a[1] - 0.02, a[2]], [c[0], c[1] - 0.02, c[2]], [c[0], c[1] + 0.02, c[2]], [a[0], a[1] + 0.02, a[2]], C); dupla(g, [a[0] - 0.02, a[1], a[2]], [c[0] - 0.02, c[1], c[2]], [c[0] + 0.02, c[1], c[2]], [a[0] + 0.02, a[1], a[2]], C); } };
    cabo([bx - 0.48 * ESC_B, 0.46, bz + 1.45 * ESC_B], [1.15, 0.8, -28.9]); cabo([bx - 0.62 * ESC_B, 0.43, bz - 1.25 * ESC_B], [1.15, 0.8, -31.8]);
    return g;
  }

  // ================================================================== o módulo (criado pelo metropole.js)
  //   C = o que vem da cidade grande: { api, M, mt, dd, t, card, avisoCard, pagar, receber, passar, gravar, esconderJog, emPe, fundoCena, raiz, OFF }
  //   PF = a fase 'pesca' (pesca.js): _logica (a briga) e _arte (o pintor e o peixe 3D)
  function criar(C, PF) {
    const api = C.api, S = api.S, t = C.t, L = PF._logica, AR = PF._arte;
    const com = (fn) => AR.comConjunto(CONJ, fn);
    const X0 = C.OFF + 300, Y_AGUA = -0.35;
    const P = { set: null, t: 0, modo: null, hud: null, F: null, N: null, fx: [], geos: new Map(), cam: null, card: null, tCard: 8, teclas: {}, css: false, painel: null };
    const sv = () => {
      const m = C.mt(), s = m.mar || (m.mar = {});
      if (!Array.isArray(s.varas)) s.varas = []; if (!s.iscas || typeof s.iscas !== 'object') s.iscas = {}; if (!Array.isArray(s.caixa)) s.caixa = []; if (!s.cat || typeof s.cat !== 'object') s.cat = {};
      if (s.caixa.some((f) => !f || IDX[f.p] == null)) s.caixa = s.caixa.filter((f) => f && IDX[f.p] != null); s.varas = s.varas.filter((v) => v >= 0 && v < VARAS.length && v === (v | 0));
      if (s.vara == null || s.varas.indexOf(s.vara) < 0) s.vara = s.varas.length ? Math.max.apply(null, s.varas) : null;
      if (!(s.isca >= 0 && s.isca < ISCAS.length)) s.isca = 0;
      return s;
    };
    const nIsca = (k) => sv().iscas[ISCAS[k].id] | 0;
    const totalIscas = () => ISCAS.reduce((n, _, k) => n + nIsca(k), 0);
    const preco = (i, c) => com(() => L.precoPeixe(i, c));
    const valorCaixa = () => sv().caixa.reduce((n, f) => n + preco(IDX[f.p], f.c), 0);
    const icone = (i, sil) => com(() => AR.iconePeixe(i, sil));
    const virg = () => !(typeof Idioma !== 'undefined' && Idioma.atual === 'en');
    const fmtKg = (kg) => { if (kg < 1) return Math.round(kg * 1000) + ' g'; const s = (kg >= 20 ? Math.round(kg) : Math.round(kg * 10) / 10).toFixed(kg >= 20 ? 0 : 1); return (virg() ? s.replace('.', ',') : s) + ' kg'; };
    const som = () => { try { api.som(); } catch (e) { /* sem som */ } };
    const horasTxt = (h) => (h.length >= 4 ? T(TX.diaTodo) : h.split('').map((k) => T(HORA[k])).join(', '));
    const fundoDe = (q) => T(FUNDO[q >= FUNDO_MIN[4] ? 3 : q >= FUNDO_MIN[3] ? 2 : q >= FUNDO_MIN[2] ? 1 : 0]);
    const fundoMinTxt = (r) => T(FUNDO[r - 1]);
    const ondeTxt = (k, pe) => { const a = T(ORIGENS[pe.o]), b = fundoMinTxt(pe.r); return t(k, a, b).replace(a === b ? ' · ' + b : '\u0000', ''); };

    // ---------------------------------------------------------------- o mar: fundura, pedras e limites (metros, com o píer em x = 0)
    const ROCHAS = [[-14, -16, 2.2], [10, -6, 1.8], [-30, 4, 2.8], [21, 14, 2.4], [-6, 24, 3.0], [35, 28, 2.2], [-24, 42, 2.6], [9, 46, 2.0], [14, 31, 2.0]];   // x, z, raio (a última é o naufrágio)
    const BANCO = { x: 27, z: -11, r: 5.5 }, POCOS = [[-36, 30, 11], [30, 46, 10]], LIM = { x0: -47, x1: 47, z0: -36, z1: 53 }, PIER_Z = -28.6;
    function prof(x, z) {
      let p = Math.pow(clamp((z + 38) / 84, 0, 1), 0.85);
      for (const [rx, rz, rr] of ROCHAS) { const d = Math.hypot(x - rx, z - rz); p -= 0.2 * Math.exp(-(d * d) / ((rr + 5) * (rr + 5))); }
      { const d = Math.hypot(x - BANCO.x, z - BANCO.z); p -= 0.5 * Math.exp(-(d * d) / (BANCO.r * BANCO.r * 2.4)); }
      for (const [px, pz, pr] of POCOS) { const d = Math.hypot(x - px, z - pz); p += 0.22 * Math.exp(-(d * d) / (pr * pr)); }
      return clamp(p, 0, 1);
    }
    const naPedra = (x, z, folga) => { for (const [rx, rz, rr] of ROCHAS) if (Math.hypot(x - rx, z - rz) < rr + folga) return true; return Math.hypot(x - BANCO.x, z - BANCO.z) < BANCO.r + folga; };
    // (8.0.5) onde a coisa cai: '' (água) | 'areia' | 'pier' | 'pedra' (pedras, banco de areia, a rampa) | 'barco' (o barco do jogador, amarrado ou não)
    function ondeCai(x, z) {
      if (z < -39.5) return 'areia';
      if (Math.abs(x) < 1.32 && z < -27.95) return 'pier';
      if (naPedra(x, z, 0)) return 'pedra';
      for (const [rx, rz, rr] of OBST) if (Math.hypot(x - rx, z - rz) < rr) return 'pedra';
      const b = P.barco; if (b && b.visible && b.userData.x != null) { const u = b.userData, dx = x - u.x, dz = z - u.z, c = Math.cos(u.yaw), sn = Math.sin(u.yaw), lx = dx * c - dz * sn, lz = dx * sn + dz * c; if (lx > -1.65 * ESC_B && lx < 2.3 * ESC_B && Math.abs(lz) < 0.85 * ESC_B) return 'barco'; }
      return '';
    }
    const naAgua = (x, z) => !ondeCai(x, z);
    const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const hexDe = (c) => '#' + c.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
    const mis = (a, b, k) => { const A = hx(a), B = hx(b); return hexDe([lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2], B[2], k)]); };


    // ---------------------------------------------------------------- (8.0.1) A CIDADE ao fundo
    //   Do mar para dentro: a areia (quiosques, posto de salva-vidas, rede de vôlei, gente), o calçadão de ondas com os postes, a avenida
    //   de mão dupla com o canteiro de palmeiras (os carros andam no "vivo"), a calçada e três fileiras de prédios: a da orla (lojas no
    //   térreo, varandas, caixas d'água), a do meio (mais altas, algumas de vidro) e a do fundo (somem no azul da distância). Atrás, os
    //   morros com casinhas e a torre de rádio e as serras. Só as faces que alguma câmera vê (frente, topo e lados): nada de fundo nem
    //   de costas. À noite as janelas acendem (umas sim, outras não).
    function cidade(g, rs, nt, noite, luz, set) {
      const CEU = noite ? '#0c1a2c' : '#a8d4ec', hz = (c, k) => (noite ? mis(c, '#0a1020', 0.74 + k * 0.18) : mis(c, CEU, k));
      const pkR = (l) => l[Math.floor(rs() * l.length)];
      // caixa sem fundo e sem costas: frente (+z), topo e os dois lados
      const pr = (w, h, d, c, x, y, z, ct, semFrente) => { const a = x - w / 2, b = x + w / 2, f = z + d / 2, t = z - d / 2, y1 = y + h;
        if (!semFrente) g.quad([a, y, f], [b, y, f], [b, y1, f], [a, y1, f], c, [0, 0, 1]); g.quad([a, y1, t], [a, y1, f], [b, y1, f], [b, y1, t], ct || c, [0, 1, 0]);
        g.quad([b, y, f], [b, y, t], [b, y1, t], [b, y1, f], c, [1, 0, 0]); g.quad([a, y, t], [a, y, f], [a, y1, f], [a, y1, t], c, [-1, 0, 0]); };
      const chao = (x0, x1, z0, z1, y, c) => g.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c, [0, 1, 0]);
      const frente = (x0, x1, y0, y1, z, c) => g.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], c, [0, 0, 1]);
      // ---- o calçadão (faixa clara com as ondas pretas), o meio-fio, a avenida, o canteiro e a calçada
      chao(-320, 320, -57, -54, 0.15, nt('#ece8de')); frente(-320, 320, 0.05, 0.15, -54, nt('#c8c4bc'));
      for (let x = -96; x < 96; x += 1.5) for (const [zc, amp] of [[-55.5, 0.55]]) { const z0 = zc + Math.sin(x * 0.42) * amp, z1 = zc + Math.sin((x + 1.5) * 0.42) * amp; g.quad([x, 0.152, z0 + 0.28], [x + 1.5, 0.152, z1 + 0.28], [x + 1.5, 0.152, z1 - 0.28], [x, 0.152, z0 - 0.28], nt('#2a2a2e'), [0, 1, 0]); }
      chao(-320, 320, -63, -57, 0.1, nt('#4a4a52')); chao(-320, 320, -65, -63, 0.15, nt('#c8c2b4')); frente(-320, 320, 0.1, 0.15, -63, nt('#a8a49c'));
      chao(-320, 320, -60.35, -59.65, 0.2, nt('#5a8a4a')); frente(-320, 320, 0.1, 0.2, -59.65, nt('#b8b4ac'));
      for (let x = -90; x < 90; x += 6) { if (Math.abs(x + 1.3) < 9.5) continue; for (const z of [-58.3, -61.7]) chao(x, x + 2.6, z - 0.07, z + 0.07, 0.104, nt('#e8e4d0')); }
      for (let x = -8; x <= 8; x += 1.4) { chao(x - 0.35, x + 0.35, -59.5, -57.1, 0.106, nt('#f4f4f0')); chao(x - 0.35, x + 0.35, -62.9, -60.5, 0.106, nt('#f4f4f0')); }                                       // a faixa de pedestres em frente ao píer
      // as palmeiras do canteiro (leves: tronco e quatro folhas) e os postes do calçadão (acendem à noite)
      const palmaL = (x, z, h) => { pr(0.24, h, 0.24, nt('#8a6a44'), x, 0.2, z); const y = h + 0.2, F = nt('#3f8a3a'), F2 = nt('#4f9a3f');
        for (const [dx, dz, c] of [[1.4, 0, F], [-1.4, 0, F2], [0, 1.4, F2], [0, -1.4, F]]) g.quad([x, y + 0.15, z], [x + dx + dz * 0.3, y - 0.45, z + dz - dx * 0.3], [x + dx * 1.05, y - 0.6, z + dz * 1.05], [x + dx - dz * 0.3, y - 0.45, z + dz + dx * 0.3], c, [0, 1, 0]); };
      for (let x = -112; x <= 112; x += 14) palmaL(x + 7, -60, 4.6 + (Math.abs(x) % 3) * 0.4);
      for (let x = -100; x <= 100; x += 10) { if (Math.abs(x) < 4) continue; pr(0.12, 4.2, 0.12, nt('#3a3a40'), x, 0.15, -56.6); pr(0.08, 0.08, 0.9, nt('#3a3a40'), x, 4.3, -56.9); pr(0.34, 0.14, 0.44, luz('#f8ecb0'), x, 4.2, -57.3, luz('#f8ecb0')); }
      // o ponto de ônibus (cobertura de vidro e o banco) e um painel colorido sem letras
      pr(3.2, 0.08, 1.4, nt('#9ab8d0'), 18, 2.6, -63.9); for (const dx of [-1.5, 1.5]) pr(0.08, 2.5, 0.08, nt('#3a3a40'), 18 + dx, 0.15, -64.4); pr(2.4, 0.08, 0.4, nt('#8a5a2b'), 18, 0.55, -64.4); pr(1.0, 2.0, 0.06, nt('#f2c230'), 19.1, 0.4, -64.6);
      pr(0.2, 3.4, 0.2, nt('#3a3a40'), -22, 0.15, -64.2); pr(4.2, 2.2, 0.12, nt('#1c3a6a'), -22, 3.5, -64.2); frente(-23.9, -20.1, 3.7, 5.5, -64.13, nt('#f2c230')); frente(-23.5, -21.2, 4.0, 5.2, -64.12, nt('#c8352b')); frente(-21.0, -20.4, 4.2, 5.0, -64.12, nt('#3fa0e0'));
      // ---- a areia: quiosques, o posto de salva-vidas, a rede de vôlei e gente
      const quiosque = (x, z, cor) => { pr(2.8, 1.1, 2.2, nt('#f4f0e4'), x, 0.05, z); frente(x - 1.3, x + 1.3, 0.15, 0.9, z + 1.11, nt(cor)); pr(3.0, 0.08, 2.4, nt('#c8a46a'), x, 1.15, z); pr(0.1, 1.3, 0.1, nt('#8a6a44'), x - 1.2, 1.2, z + 1); pr(0.1, 1.3, 0.1, nt('#8a6a44'), x + 1.2, 1.2, z + 1);
        const T = nt('#c8a860'), y0 = 2.5, y1 = 3.6; g.tri([x - 1.8, y0, z + 1.5], [x + 1.8, y0, z + 1.5], [x, y1, z], T, [0, 0.6, 1]); g.tri([x + 1.8, y0, z + 1.5], [x + 1.8, y0, z - 1.5], [x, y1, z], mis(T, '#000000', 0.12), [1, 0.6, 0]); g.tri([x - 1.8, y0, z - 1.5], [x - 1.8, y0, z + 1.5], [x, y1, z], mis(T, '#000000', 0.12), [-1, 0.6, 0]);
        for (const dx of [-2.6, 2.6]) { pr(0.7, 0.72, 0.7, nt('#f4f4f0'), x + dx, 0.05, z + 2.2); pr(0.05, 1.8, 0.05, nt('#f4f4f0'), x + dx, 0.77, z + 2.2); pr(1.8, 0.1, 1.8, nt(cor), x + dx, 2.5, z + 2.2); } };
      quiosque(-32, -50.5, '#3f9a5a'); quiosque(13, -50.8, '#e8742a'); quiosque(45, -50.5, '#2a64b8');
      { const x = 27, z = -49.5; for (const [dx, dz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) pr(0.1, 2.2, 0.1, nt('#f4f4f0'), x + dx, 0.05, z + dz); pr(1.8, 1.2, 1.8, nt('#f4f4f0'), x, 2.25, z); frente(x - 0.9, x + 0.9, 2.6, 3.1, z + 0.91, nt('#2a3a4a')); pr(2.0, 0.1, 2.0, nt('#c8352b'), x, 3.45, z);
        pr(0.05, 1.8, 0.05, nt('#c8c8c8'), x + 0.8, 3.55, z + 0.8); g.quad([x + 0.82, 4.9, z + 0.8], [x + 1.82, 4.9, z + 0.8], [x + 1.82, 5.35, z + 0.8], [x + 0.82, 5.35, z + 0.8], nt('#e8c030'), [0, 0, 1]); g.quad([x + 0.82, 5.35, z + 0.8], [x + 1.82, 5.35, z + 0.8], [x + 1.82, 4.9, z + 0.8], [x + 0.82, 4.9, z + 0.8], nt('#c8352b'), [0, 0, -1]);
        for (let k = 0; k < 6; k++) pr(1.0, 0.08, 0.3, nt('#e8e4dc'), x, 0.1 + k * 0.36, z + 1.1 + k * 0.08); }
      { const x = -22, z = -50; for (const dx of [-4, 4]) pr(0.1, 2.4, 0.1, nt('#f4f4f0'), x + dx, 0.05, z); frente(x - 4, x + 4, 1.6, 2.4, z, nt('#f4f4f0')); g.quad([x + 4, 1.6, z], [x - 4, 1.6, z], [x - 4, 2.4, z], [x + 4, 2.4, z], nt('#d8d8d0'), [0, 0, -1]); frente(x - 4, x + 4, 2.3, 2.4, z + 0.01, nt('#2a64b8')); }
      const PELE = ['#f2d0b0', '#e0b890', '#c89070', '#8a5a3a', '#6a4028'], ROUPA = ['#c8352b', '#2a64b8', '#f2c230', '#3f9a5a', '#e86a9a', '#f4f4f0', '#7a4fb0', '#e8742a'];
      const gente = (x, z, deitado) => { const p = nt(pkR(PELE)), r = nt(pkR(ROUPA));
        if (deitado) { chao(x - 0.9, x + 0.9, z - 0.4, z + 0.4, 0.07, nt(pkR(ROUPA))); pr(1.1, 0.2, 0.34, p, x, 0.08, z, p); pr(0.5, 0.21, 0.36, r, x + 0.1, 0.08, z, r); pr(0.26, 0.22, 0.26, p, x + 0.72, 0.08, z); return; }
        pr(0.34, 0.6, 0.22, p, x, 0.05, z); pr(0.4, 0.55, 0.26, r, x, 0.62, z); pr(0.25, 0.27, 0.25, p, x, 1.17, z); pr(0.27, 0.08, 0.27, nt(pkR(['#2a1a10', '#4a3020', '#1c1c1f', '#c8a060'])), x, 1.42, z); };
      for (let i = 0; i < 26; i++) { const x = -60 + rs() * 120, z = -52.5 + rs() * 11; if (x > -10 && x < 4 && z > -47) continue; if (Math.abs(x + 22) < 4.5 && Math.abs(z + 50) < 1) continue; gente(x, z, rs() < 0.4); }
      for (let i = 0; i < 8; i++) { const x = -28 + rs() * 14, z = -38.3 + rs() * 2.9; if (Math.hypot(x - OBST[0][0], z - OBST[0][1]) < 1.9) continue; pr(0.26, 0.2, 0.26, nt(pkR(PELE)), x, Y_AGUA - 0.02, z); pr(0.3, 0.06, 0.3, nt('#9ad8e8'), x, Y_AGUA - 0.04, z); }   // quem está nadando (só a cabeça)
      // ---- os prédios
      const glass = ['#5a88b0', '#4a7898', '#6a9ab8', '#3a6a90', '#5a90a0'], muro = ['#f4f4f0', '#f2c8b0', '#a8d8c8', '#f4e0a0', '#c8d8f0', '#e8a888', '#d8c8e8', '#f0e8d8', '#b8e0e8', '#e8d0b8', '#f8d8d0', '#c8e8b8'];
      // (8.0.1) as FACHADAS: cada parede é UM quadro com a textura do estilo repetida (as janelas estão na textura, não na geometria): a
      //   cor do prédio vem da cor do vértice. Cinco estilos (grade, faixa, varanda, vidro e o "longe", de pouco contraste), um material
      //   cada (5 chamadas de desenho para a cidade inteira). À noite a mesma textura ganha um mapa de luz: umas janelas acesas, outras não.
      const FX = {}, U_M = 12.8, V_M = 12;
      const fq = (est, A, B2, C2, D, ua, ub, uc, ud, cor, nn) => { const F = FX[est] || (FX[est] = { p: [], n: [], c: [], uv: [] }), k = hx(cor).map((v) => v / 255);
        for (const [v, t] of [[A, ua], [B2, ub], [C2, uc], [A, ua], [C2, uc], [D, ud]]) { F.p.push(v[0], v[1], v[2]); F.n.push(nn[0], nn[1], nn[2]); F.c.push(k[0], k[1], k[2]); F.uv.push(t[0], t[1]); } };
      const fachada = (est, a0, a1, y0, y1, z0, z1, cor, lados) => { const u = (x) => (x - a0) / U_M, v = (y) => (y - 0.12) / V_M, w2 = (z) => (z - z0) / U_M;
        fq(est, [a0, y0, z1], [a1, y0, z1], [a1, y1, z1], [a0, y1, z1], [u(a0), v(y0)], [u(a1), v(y0)], [u(a1), v(y1)], [u(a0), v(y1)], cor, [0, 0, 1]);
        if (lados) { fq(est, [a1, y0, z1], [a1, y0, z0], [a1, y1, z0], [a1, y1, z1], [w2(z1), v(y0)], [w2(z0), v(y0)], [w2(z0), v(y1)], [w2(z1), v(y1)], cor, [1, 0, 0]);
          fq(est, [a0, y0, z0], [a0, y0, z1], [a0, y1, z1], [a0, y1, z0], [w2(z0), v(y0)], [w2(z1), v(y0)], [w2(z1), v(y1)], [w2(z0), v(y1)], cor, [-1, 0, 0]); } };
      let maisAlto = null;
      function predio(cx, cz, w, h, d, fila, k, hotel) {
        const r0 = rs(), estilo = fila === 3 ? (r0 < 0.4 ? 'vidro' : 'longe') : hotel ? 'varanda' : r0 < (fila === 1 ? 0.12 : 0.4) ? 'vidro' : r0 < 0.45 ? 'faixa' : r0 < (fila === 1 ? 0.8 : 0.6) ? 'varanda' : 'grade';
        const vidro = estilo === 'vidro', base = hotel ? '#f4f4f0' : vidro ? pkR(glass) : pkR(muro), cor = (c) => hz(c, k), c = cor(base), cT = cor(mis(base, '#6a6a64', 0.3)), cPlat = cor(mis(base, '#2a2a2a', 0.25));
        const recuo = h > 28 && rs() < 0.5 && fila < 3, h1 = recuo ? Math.round(h * 0.68) : h, a0 = cx - w / 2, a1 = cx + w / 2, zf = cz + d / 2, zt = cz - d / 2;
        if (!maisAlto || h > maisAlto.h) maisAlto = { cx, cz, w, h, d, k };
        const y0 = fila === 1 ? 2.7 : 0.12;
        fachada(estilo, a0, a1, y0, h1 - 0.5, zt, zf, c, true); frente(a0, a1, h1 - 0.5, h1 + 0.12, zf, cPlat); chao(a0, a1, zt, zf, h1 + 0.12, cT);
        for (const [xx, s2] of [[a1, 1], [a0, -1]]) g.quad([xx, h1 - 0.5, zf], [xx, h1 - 0.5, zt], [xx, h1 + 0.12, zt], [xx, h1 + 0.12, zf], cPlat, [s2, 0, 0]);
        if (recuo) { const w2 = w * 0.62, cx2 = cx + (rs() - 0.5) * w * 0.2, d2 = d * 0.7, cz2 = cz - d * 0.1; fachada(estilo, cx2 - w2 / 2, cx2 + w2 / 2, h1 + 0.12, h + 0.12, cz2 - d2 / 2, cz2 + d2 / 2, c, true); chao(cx2 - w2 / 2, cx2 + w2 / 2, cz2 - d2 / 2, cz2 + d2 / 2, h + 0.12, cT); }
        if (fila === 1) { frente(a0, a1, 0.12, 2.7, zf, c); frente(a0 + 0.3, a1 - 0.3, 0.15, 2.5, zf + 0.01, noite ? nt('#f2d8a0') : nt('#2a3440')); pr(w - 0.2, 0.12, 1.2, nt(pkR(['#c8352b', '#2a64b8', '#3f9a5a', '#f2c230', '#e86a9a', '#f2742a'])), cx, 2.8, zf + 0.6);
          for (const [xx, s2] of [[a1, 1], [a0, -1]]) g.quad([xx, 0.12, zf], [xx, 0.12, zt], [xx, 2.7, zt], [xx, 2.7, zf], c, [s2, 0, 0]); }
        // o telhado: caixa d'água, ares-condicionados e a antena com a luz vermelha nos mais altos
        const tc = cor('#8a8a90'), topo = h + 0.12;
        pr(Math.min(2.4, w * 0.3), 1.4, 1.8, cor('#b8b4ac'), cx - w * 0.2, topo, recuo ? cz - d * 0.1 : cz);
        if (fila < 3) for (let i = 0; i < 2; i++) pr(0.7, 0.45, 0.6, tc, cx + w * 0.15 + i * 0.9, h1 + 0.12, cz + d * 0.25);
        if (h > 30) { pr(0.12, 5, 0.12, tc, cx + w * 0.22, topo, cz - d * 0.2); pr(0.3, 0.3, 0.3, noite ? '#ff3a2a' : nt('#c8352b'), cx + w * 0.22, topo + 5, cz - d * 0.2); }
      }
      // as texturas das fachadas (128 × 128: 8 colunas de janela × 4 andares; um módulo = 16 × 32 px = 1,6 m × 3 m)
      function telaFachada(est, luzes) {
        const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const q = cv.getContext('2d'), px = (x, y, w2, h2, c2) => { q.fillStyle = c2; q.fillRect(x, y, w2, h2); };
        const ACES = ['#f2d860', '#f8e8b0', '#f8c070', '#c8e0ff'], vd = noite ? '#141c2a' : '#2a3a50', rr = (() => { let a2 = est.length * 977 + 13; return () => { a2 = (a2 * 1664525 + 1013904223) >>> 0; return a2 / 4294967296; }; })();
        px(0, 0, 128, 128, luzes ? '#000000' : est === 'vidro' ? '#e0e8f0' : '#ffffff');
        for (let r = 0; r < 4; r++) for (let c2 = 0; c2 < 8; c2++) { const x0 = c2 * 16, y0 = r * 32, acesa = luzes && rr() < (est === 'longe' ? 0.2 : 0.3), L = acesa ? (est === 'longe' ? mis(ACES[Math.floor(rr() * 4)], '#000000', 0.45) : ACES[Math.floor(rr() * 4)]) : null;
          if (est === 'grade') { if (luzes) { if (L) px(x0 + 3, y0 + 8, 10, 15, L); continue; } px(x0 + 2, y0 + 7, 12, 17, '#d8d8d4'); px(x0 + 3, y0 + 8, 10, 15, vd); px(x0 + 4, y0 + 9, 2, 6, noite ? '#1c2636' : '#4a5a70'); px(x0 + 2, y0 + 24, 12, 2, '#eeeeea'); px(x0 + 8, y0 + 8, 1, 15, '#8a9098'); }
          else if (est === 'faixa') { if (luzes) { if (L) px(x0 + 1, y0 + 8, 15, 16, L); continue; } px(x0, y0 + 7, 16, 18, vd); px(x0, y0 + 7, 1, 18, '#c8c8c4'); px(x0 + 3, y0 + 9, 3, 4, noite ? '#1c2636' : '#4a5a70'); px(x0, y0 + 25, 16, 1, '#b8b8b4'); }
          else if (est === 'varanda') { if (luzes) { if (L) px(x0 + 2, y0 + 4, 12, 14, L); continue; } px(x0 + 2, y0 + 4, 12, 14, vd); px(x0 + 8, y0 + 4, 1, 14, '#8a9098'); px(x0, y0 + 18, 16, 9, noite ? '#3a4a5a' : '#9ac0d4'); px(x0, y0 + 18, 16, 1, '#f4f4f0'); px(x0, y0 + 27, 16, 3, '#ffffff'); px(x0, y0 + 30, 16, 2, '#b4b4b0'); }
          else if (est === 'vidro') { if (luzes) { if (L && c2 % 2 === 0) px(x0 + 1, y0 + 2, 30, 22, L); continue; } px(x0, y0 + 25, 16, 4, '#98a8b8'); px(x0, y0 + 29, 16, 1, '#ffffff'); px(x0, y0, 1, 32, '#f8f8f8'); if ((c2 + r) % 3 === 0) px(x0 + 2, y0 + 3, 4, 20, '#f4f8fc'); }
          else { if (luzes) { if (L) px(x0 + 2, y0 + 10, 12, 12, L); continue; } px(x0 + 2, y0 + 10, 12, 12, noite ? '#5a6070' : '#9aa2b0'); }
        }
        return cv;
      }
      // a textura do estilo; à noite: o desenho do dia escurecido e as janelas acesas somadas por cima (um mapa só, material sem luz)
      function texFachada(est, modo) {
        let cv = telaFachada(est, false);
        if (modo === 'noite') { const q = cv.getContext('2d'); q.fillStyle = 'rgba(8,12,24,0.78)'; q.fillRect(0, 0, 128, 128); q.globalCompositeOperation = 'lighter'; q.drawImage(telaFachada(est, true), 0, 0); q.globalCompositeOperation = 'source-over'; }
        const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; return t;
      }
      function fecharFachadas() {
        for (const est of Object.keys(FX)) { const F = FX[est], geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.Float32BufferAttribute(F.p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(F.n, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(F.c, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(F.uv, 2)); geo.computeBoundingSphere();
          if (noite) { const cs = F.c; for (let i = 0; i < cs.length; i++) cs[i] = (0.55 + cs[i] * 0.45) * (F.n[i] !== undefined && Math.abs(F.n[i - (i % 3)]) > 0.5 ? 0.72 : 1);   /* os lados (normal em x) mais escuros que a frente */ geo.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); }   /* à noite a cor do vértice só tinge: o escuro e as janelas acesas vêm do mapa */
          set.add(new THREE.Mesh(geo, noite ? new THREE.MeshBasicMaterial({ map: texFachada(est, 'noite'), vertexColors: true }) : new THREE.MeshLambertMaterial({ map: texFachada(est, false), vertexColors: true }))); }
      }
      let x = -150; while (x < 150) { if (x > -41 && x < -22) { predio(-30, -70.1, 14, 33, 9, 1, 0, true); x = -21.6; continue; } const w = 6 + rs() * 5, h = 9 + Math.floor(rs() * 5) * 3, d = 9; predio(x + w / 2, -65.6 - d / 2 - rs() * 1.2, w, h, d, 1, 0); x += w + 0.7 + rs() * 2.4; }
      x = -170; while (x < 170) { const w = 8 + rs() * 7, h = 21 + Math.floor(rs() * 7) * 3, d = 12; predio(x + w / 2, -80 - d / 2 - rs() * 4, w, h, d, 2, 0.08); x += w + 1 + rs() * 3; }
      x = -210; while (x < 210) { const w = 10 + rs() * 9, h = 32 + Math.floor(rs() * 14) * 3, d = 14; predio(x + w / 2, -104 - d / 2 - rs() * 22, w, h, d, 3, 0.42); x += w + 6 + rs() * 8; }   /* a fileira do fundo mais espaçada: quase toda ficava atrás da do meio */
      // o chão da cidade (entre os prédios), os morros com casinhas, a torre de rádio e as serras do horizonte
      chao(-320, 320, -170, -65, 0.12, nt('#9a988e'));
      const morro = (x0, x1, z0, n, hMax, casas) => { for (let i = 0; i < n; i++) { const f = i / n, w = (x1 - x0) * (1 - f * 0.75), cx = (x0 + x1) / 2 + (rs() - 0.5) * 6, h = hMax * (0.25 + f * 0.75); pr(w, h - (i ? hMax * (0.25 + (i - 1) / n * 0.75) : 0), 10, hz(i % 2 ? '#4f8a3f' : '#5a9a48', 0.25), cx, i ? hMax * (0.25 + (i - 1) / n * 0.75) : 0.1, z0 - i * 5);
          if (casas) for (let c = 0; c < w / 3.2; c++) if (rs() < 0.75) { const hx = cx - w / 2 + 1.4 + c * 3.2, hy = i ? hMax * (0.25 + (i - 1) / n * 0.75) : 0.1, cor = hz(pkR(['#e8a07a', '#f2d890', '#c8e0e8', '#f4f4f0', '#e87a6a', '#a8d0a0', '#d8b0e0']), 0.25); pr(2.3, 2.0 + rs() * 1.6, 2.4, cor, hx, hy + h * 0.02, z0 - i * 5 + 3.6, hz('#a85a3a', 0.25)); if (noite && rs() < 0.5) frente(hx - 0.4, hx + 0.3, hy + 0.9, hy + 1.6, z0 - i * 5 + 4.81, '#f2d860'); } } };
      morro(-260, -150, -92, 6, 46, true); morro(150, 250, -96, 5, 38, false);
      { const tx = 200, tz = -112, th = 26, base = 38 * 0.95; for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pr(0.25, th, 0.25, hz('#c8c8cc', 0.25), tx + dx * (1.2 - 0.03), base, tz + dz * 1.2); for (let y = 2; y < th; y += 4) pr(2.6, 0.2, 2.6, hz('#c8352b', 0.25), tx, base + y, tz); pr(0.5, 0.5, 0.5, noite ? '#ff3a2a' : hz('#c8352b', 0.2), tx, base + th, tz); }
      for (let i = 0; i < 14; i++) { const xa = -330 + i * 48, xb = xa + 60 + (i % 3) * 14, hp = 34 + ((i * 37) % 5) * 9, c = noite ? '#141e34' : mis('#7a98b8', CEU, 0.35 + (i % 2) * 0.1); g.tri([xa, 0, -230], [xb, 0, -230], [(xa + xb) / 2 + (i % 2 ? 8 : -6), hp, -232], c, [0, 0, 1]); }
      fecharFachadas();
      // o letreiro do hotel da orla (no alto da fachada)
      try { const tx = api.texLetreiro(T(TX.hotel), '#1f3a6a', '#f2c230', 7, 1.1), pl = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.1), new THREE.MeshBasicMaterial({ map: tx, color: noite ? 0xffffff : 0xe8e8e8 })); pl.position.set(-30, 33.9, -65.5); set.add(pl); for (const dx of [-2.6, 2.6]) pr(0.16, 1.4, 0.16, nt('#3a3a40'), -30 + dx, 33.1, -65.8); } catch (e) { /* sem letreiro */ }
      return maisAlto;
    }

    // ---------------------------------------------------------------- (8.0.1) A ÁGUA
    //   Perto (−56 a 56, −40 a 56): quadradinhos de 2 m cuja cor anda em degraus pela fundura, com um ruído leve (os vizinhos de mesma cor
    //   viram um quadro só); mais longe, de 8 m; em volta, o mar aberto. Por cima, o que se vê do fundo através da água (corais e algas em
    //   volta das pedras, o capim-marinho, as ondinhas de areia na beira) e a beira molhada da praia com a espuma parada.
    const NIV = 22;
    const ruidoAgua = (x, z) => Math.sin(x * 0.31 + z * 0.17) * 0.5 + Math.sin(x * 0.13 - z * 0.23 + 1.7) * 0.35 + Math.sin(x * 0.57 + z * 0.41 + 0.6) * 0.15;
    function agua(g, nt) {
      const CA = ['#6ad8d0', '#3aa0d4', '#2468b0', '#123a74'], cache = new Map();
      const corN = (n) => { if (cache.has(n)) return cache.get(n); const p = n / NIV, c = nt(p < 0.25 ? mis(CA[0], CA[1], p / 0.25) : p < 0.55 ? mis(CA[1], CA[2], (p - 0.25) / 0.3) : mis(CA[2], CA[3], (p - 0.55) / 0.45)); cache.set(n, c); return c; };
      const nivel = (x, z) => clamp(Math.round(prof(x, z) * NIV + ruidoAgua(x, z) * 0.9), 0, NIV);
      // (8.1.15, pedido do Herick: "eu consigo saber onde tu adicionou água a mais") o mar inteiro usa a mesma conta de cor. Antes, a partir de 104 m o mar
      //   em volta era um azul-escuro só, e a emenda aparecia do lado da praia, onde a água ainda é clara. Agora a fundura continua mandando na cor até a
      //   borda (o raso acompanha a praia até o fim) e, por cima dela, a água vai escurecendo aos poucos com a distância (longe: 0 a 10 degraus).
      const FUNDO_LONGE = nt('#0b2a5a'), cacheL = new Map(), longe = (x, z) => clamp(Math.round((Math.hypot(x, z) - 62) / 24), 0, 10);
      const corL = (n, d) => { if (!d) return corN(n); const k = n * 16 + d; if (!cacheL.has(k)) cacheL.set(k, mis(corN(n), FUNDO_LONGE, d * 0.062)); return cacheL.get(k); };
      const faixa = (x0, x1, z0, z1, Q, QZ) => { const H = QZ || Q; for (let z = z0; z < z1; z += H) { let x = x0; const zb = Math.min(z + H, z1); while (x < x1) { const mx = x + Q / 2, mz = (z + zb) / 2, n = nivel(mx, mz), d = longe(mx, mz); let x2 = x + Q; while (x2 < x1 && nivel(x2 + Q / 2, mz) === n && longe(x2 + Q / 2, mz) === d) x2 += Q; x2 = Math.min(x2, x1); g.quad([x, Y_AGUA, z], [x2, Y_AGUA, z], [x2, Y_AGUA, zb], [x, Y_AGUA, zb], corL(n, d), [0, 1, 0]); x = x2; } } };
      g.gt = 2;                                                        // (8.1.11) água (os modos Bonito e O melhor desenham as ondas por cima destas cores de fundura)
      faixa(-56, 56, -40, 56, 2);
      for (const [xa, xb, Q] of [[-104, -56, 8], [56, 104, 8], [-320, -104, 12], [104, 320, 12], [-760, -320, 20], [320, 760, 20]]) { faixa(xa, xb, -40, 8, Q, 2); faixa(xa, xb, 8, 56, Q, 4); faixa(xa, xb, 56, 104, Q, 8); if (Q > 8) faixa(xa, xb, 104, 330, Q, 12); }   // os lados: tiras finas perto da praia, onde a fundura muda depressa (com 8 m cada degrau de cor aparecia como uma linha). (8.1.15) o raso acompanha a praia inteira
      faixa(-56, 56, 56, 104, 8);
      faixa(-104, 104, 104, 330, 13, 12);
      faixa(-760, 760, 330, 498, 40, 24); g.quad([-760, Y_AGUA, 498], [760, Y_AGUA, 498], [760, Y_AGUA, 760], [-760, Y_AGUA, 760], corL(NIV, 10), [0, 1, 0]);   // (8.1.16) as duas 8.1.15 juntas: o mar vai até 760 m, onde a névoa da cor do céu come o fim dele (antes era um corte reto a 330 m), com a mesma conta de cor até lá
      g.gt = 0;
      const sob = (x, z, w, d, c, k) => { const y = Y_AGUA + 0.004; g.quad([x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2], mis(c, corN(nivel(x, z)), k), [0, 1, 0]); };
      // corais e algas em volta das pedras
      const CORAL = [nt('#e86a8a'), nt('#f2a040'), nt('#5a9a3a'), nt('#9a6ac8'), nt('#e8d860')];
      ROCHAS.forEach(([rx, rz, rr], i) => { for (let k = 0; k < 14; k++) { const a = k * 2.39996 + i, r = rr + 0.8 + ((k * 37 + i * 11) % 10) / 10 * 3.2, s = 0.5 + ((k * 13 + i) % 7) / 7 * 0.9; sob(rx + Math.cos(a) * r, rz + Math.sin(a) * r, s * 0.55, s * 0.45, CORAL[(k + i) % CORAL.length], 0.72); } });
      // o capim-marinho (manchas escuras na água média) e as ondinhas de areia na beira
      for (const [cx, cz, n] of [[-30, 6, 9], [24, 4, 8], [-12, 30, 7], [34, 26, 8], [-40, -10, 6]]) for (let k = 0; k < n; k++) sob(cx + Math.cos(k * 2.1) * (1 + k * 0.6), cz + Math.sin(k * 2.1) * (1 + k * 0.5), 1.2, 0.7, nt('#1f5a4a'), 0.72);
      for (let z = -38.2; z < -33; z += 1.6) for (let x = -56; x < 56; x += 3) { if (Math.abs(x) < 3) continue; const dz = Math.sin(x * 0.4 + z) * 0.25; sob(x + 1.5, z + dz, 2.4, 0.16, nt('#f4ecc8'), 0.55); }
      // a beira da praia: a areia molhada descendo até a água e a espuma parada
      g.quad([-700, 0.05, -40], [700, 0.05, -40], [700, Y_AGUA + 0.01, -38.6], [-700, Y_AGUA + 0.01, -38.6], nt('#c8b480'), [0, 1, 0.3]);
      for (let x = -120; x < 120; x += 2.5) { const z = -38.55 + Math.sin(x * 0.7) * 0.12; g.quad([x, Y_AGUA + 0.015, z], [x + 2.3, Y_AGUA + 0.015, z], [x + 2.3, Y_AGUA + 0.015, z + 0.22], [x, Y_AGUA + 0.015, z + 0.22], nt('#eef6f8'), [0, 1, 0]); }
    }

    // ---------------------------------------------------------------- (8.0.1) AS COISAS DO MAR (paradas, na malha grande)
    //   O pesqueiro ancorado (fora da área do barco), os botes na beira, a plataforma de nadar com a escada, a linha de boias da área de
    //   banho, as boias de armadilha (laranja com bandeirinha), as gaivotas pousadas nas pedras, a faixa de algas nas pedras.
    const OBST = [[-22, -36.6, 1.9]];                                     // o que o barco não atravessa além das pedras (x, z, raio)
    function coisasDoMar(g, nt, luz) {
      // o pesqueiro ancorado (casco azul, casa de comando, os mastros e as redes) a oeste, fora da área do barco
      { const x = -60, z = 30, Y = Y_AGUA; g.box(9, 1.4, 3.2, nt('#2a4a7a'), x, Y - 0.6, z); g.box(9.1, 0.2, 3.3, nt('#c8352b'), x, Y + 0.6, z); g.box(1.6, 1.0, 2.4, nt('#2a4a7a'), x + 4.6, Y - 0.4, z); g.box(8.6, 0.08, 2.8, nt('#c8b48a'), x, Y + 0.8, z);
        g.box(2.6, 1.8, 2.4, nt('#f4f4f0'), x + 2.2, Y + 0.85, z); g.box(2.4, 0.5, 0.05, nt('#3a5a7a'), x + 2.2, Y + 2.0, z + 1.21); g.box(2.8, 0.14, 2.6, nt('#c8352b'), x + 2.2, Y + 2.65, z);
        g.box(0.18, 5.5, 0.18, nt('#f4f4f0'), x - 1.2, Y + 0.85, z); g.box(0.12, 0.12, 6.4, nt('#f4f4f0'), x - 1.2, Y + 4.4, z); g.box(0.1, 3.4, 0.1, nt('#f4f4f0'), x + 2.8, Y + 2.8, z);
        g.box(2.6, 0.6, 2.0, nt('#4a6a5a'), x - 3.0, Y + 0.88, z); for (const dz of [-3.1, 3.1]) g.box(0.05, 3.6, 0.05, nt('#8a8a8a'), x - 1.2, Y + 0.9, z + dz); g.box(0.3, 0.2, 0.3, luz('#f8ec9a'), x - 1.2, Y + 6.35, z); }
      // os botes na beira (oeste do píer) e a plataforma de nadar
      for (const [x, z, c] of [[-36, -37.6, '#f2c230'], [-40, -37.3, '#3f9a5a']]) { g.box(2.4, 0.35, 0.9, nt(c), x, Y_AGUA - 0.08, z); g.box(2.2, 0.05, 0.7, nt('#c8a878'), x, Y_AGUA + 0.2, z); g.box(0.25, 0.12, 0.7, nt('#8a5a2b'), x - 0.2, Y_AGUA + 0.22, z); g.box(0.06, 0.06, 1.6, nt('#8a5a2b'), x + 0.5, Y_AGUA + 0.3, z); }
      { const [x, z] = OBST[0]; g.box(2.6, 0.24, 2.6, nt('#b89a70'), x, Y_AGUA + 0.02, z); for (let k = -1; k <= 1; k++) g.box(2.6, 0.01, 0.06, nt('#8a6e4a'), x, Y_AGUA + 0.26, z + k * 0.7); for (const dx of [-1.1, 1.1]) for (const dz of [-1.1, 1.1]) g.box(0.4, 0.3, 0.4, nt('#f4f4f0'), x + dx, Y_AGUA - 0.08, z + dz);
        for (const dx of [-0.3, 0.3]) g.box(0.05, 0.9, 0.05, nt('#c8ccd0'), x + dx, Y_AGUA + 0.26, z + 1.3); for (let k = 0; k < 3; k++) g.box(0.6, 0.04, 0.05, nt('#c8ccd0'), x, Y_AGUA + 0.05 + k * 0.28, z + 1.32); }
      // a linha de boias da área de banho (de −30 a −12, em z −35) e as boias de armadilha
      for (let x = -30; x <= -12; x += 1.5) { g.box(0.3, 0.26, 0.3, nt('#f2c230'), x, Y_AGUA - 0.08, -35); if (x < -12) g.box(1.2, 0.03, 0.03, nt('#f4f4f0'), x + 0.75, Y_AGUA + 0.02, -35); }
      // (8.0.12) as boias de armadilha foram para a malha das boias (montarBoias): o barco passa por elas e elas balançam
      // as gaivotas pousadas nas pedras e a faixa de algas na linha d'água das pedras
      ROCHAS.forEach(([x, z, r], i) => { if (i === ROCHAS.length - 1) return; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + i * 0.7; g.box(r * 0.7, 0.14, r * 0.5, nt('#4a6a3a'), x + Math.cos(a) * r * 0.55, Y_AGUA - 0.05, z + Math.sin(a) * r * 0.55); }
        if (i % 2 === 0) for (let k = 0; k < 2; k++) { const gx = x - 0.4 + k * 0.6, gz = z + 0.2 - k * 0.3, gy = Y_AGUA + 0.85 + (i % 3) * 0.5; g.box(0.28, 0.16, 0.14, nt('#f4f4f0'), gx, gy, gz); g.box(0.24, 0.06, 0.15, nt('#9aa4ac'), gx - 0.02, gy + 0.14, gz); g.box(0.1, 0.1, 0.1, nt('#f4f4f0'), gx + 0.16, gy + 0.18, gz); g.box(0.06, 0.03, 0.03, nt('#f2c230'), gx + 0.24, gy + 0.2, gz); } });
    }
    // o navio cargueiro no horizonte (anda devagar de um lado para o outro): malha própria
    function navio(A, nt) {
      const v = new A.Geo(), Y = Y_AGUA; v.box(46, 3.6, 7, nt('#5a2a2a'), 0, Y - 1.2, 0); v.box(46.2, 0.5, 7.1, nt('#2a2a2e'), 0, Y + 2.2, 0); v.box(4, 2.6, 6, nt('#5a2a2a'), 23.5, Y - 0.6, 0);
      const CC = ['#c8352b', '#2a64b8', '#3f9a5a', '#f2a020', '#8a8a90', '#e8e4dc'];
      for (let i = 0; i < 9; i++) for (let k = 0; k < (i % 3 === 1 ? 3 : 2); k++) v.box(3.8, 1.2, 6.2, nt(CC[(i * 3 + k) % CC.length]), 14 - i * 4.0, Y + 2.7 + k * 1.24, 0);
      v.box(5, 6, 6.4, nt('#f4f4f0'), -19, Y + 2.7, 0); v.box(5.4, 0.8, 7.2, nt('#f4f4f0'), -19, Y + 7.6, 0); v.box(4.6, 0.6, 0.1, nt('#2a3a4a'), -19, Y + 7.7, 3.62); v.box(1.2, 3, 1.2, nt('#c8352b'), -21.5, Y + 8.4, 0);
      return v.malha(A.MAT);
    }

    // ---------------------------------------------------------------- (8.0.1) O VIVO: uma malha só, reescrita a cada quadro
    //   (MeshBasic com cor por vértice, os dois lados, sem sombra): os brilhos do sol na água, as ondas que quebram na praia, a espuma que
    //   respira em volta das pedras, as gaivotas, os golfinhos, os carros e ônibus da avenida e o jet ski com o rastro. Uns 900 triângulos.
    const VMAX = 2400;
    function criarVivo(set, nt, noite) {
      const pos = new Float32Array(VMAX * 9), col = new Float32Array(VMAX * 9), geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage)); geo.setDrawRange(0, 0);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.frustumCulled = false; set.add(m);
      const rgb = (h) => { const c = hx(nt(h)); return [c[0] / 255, c[1] / 255, c[2] / 255]; }, esc = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
      const K = { brilho: noite ? rgb('#c8d8ff') : [1, 1, 1], espuma: noite ? rgb('#e8f0f4') : [0.96, 0.99, 1], gaivota: rgb('#f4f4f0'), asa: rgb('#c8ccd0'), ponta: rgb('#2a2a2e'), bico: rgb('#f2c230'),
        golf: rgb('#4a5a6e'), golfB: rgb('#a8b4c0'), vidro: rgb('#2a3440'), farol: [1, 0.95, 0.7], lanterna: [0.95, 0.15, 0.1], pele: rgb('#c89070'), colete: rgb('#f2742a'), jet: rgb('#f4f4f0'), jet2: rgb('#2a64b8'), esc };
      const CARROS = ['#c8352b', '#f4f4f0', '#2a2a2e', '#2a64b8', '#c8c8cc', '#3f7a4f', '#e8c030', '#8a8a90', '#6a2a4a'];
      const carros = []; for (let i = 0; i < 14; i++) { const bus = i % 7 === 3, ida = i % 2 === 0; carros.push({ x: -150 + i * 23 + (i * 7 % 5) * 2, z: ida ? -58.3 : -61.7, v: ida ? 9 : -10, bus, c: bus ? rgb(i % 2 ? '#f2c230' : '#2a64b8') : rgb(CARROS[i % CARROS.length]) }); }
      const gaivotas = []; for (let i = 0; i < 8; i++) gaivotas.push({ cx: [-6, 14, -24, 30, 0, -36, 20, -12][i], cz: [-20, -8, 4, 22, 34, -14, 44, 14][i], R: 5 + (i % 3) * 3, h: 5 + (i % 4) * 1.4, w: (i % 2 ? 1 : -1) * (0.28 + (i % 3) * 0.06), ph: i * 1.7 });
      P.vivo = { pos, col, geo, m, n: 0, K, carros, gaivotas, brilhos: [], ondas: [], golf: null, tGolf: 12, jet: { t: 0, rastro: [], tR: 0 }, noite };
      for (let i = 0; i < (noite ? 18 : 40); i++) P.vivo.brilhos.push({ t: Math.random() * 3, dur: 1, x: 0, z: 0, L: 1 });
      for (let i = 0; i < 9; i++) P.vivo.ondas.push({ x: -64 + i * 16 + (i % 2) * 3, f: i * 0.61 });
    }
    function vt(a, b, c, k) { const V = P.vivo; if (V.n >= VMAX) return; const o = V.n * 9, p = V.pos, q = V.col; p[o] = a[0]; p[o + 1] = a[1]; p[o + 2] = a[2]; p[o + 3] = b[0]; p[o + 4] = b[1]; p[o + 5] = b[2]; p[o + 6] = c[0]; p[o + 7] = c[1]; p[o + 8] = c[2]; for (let j = 0; j < 9; j += 3) { q[o + j] = k[0]; q[o + j + 1] = k[1]; q[o + j + 2] = k[2]; } V.n++; }
    const vq = (a, b, c, d, k) => { vt(a, b, c, k); vt(a, c, d, k); };
    // um retângulo deitado: centro, meio-comprimento ao longo do ângulo, meia-largura de lado
    function vPlano(x, y, z, hl, hw, ang, k) { const cx = Math.cos(ang), cz = -Math.sin(ang), lx = -cz, lz = cx; vq([x - cx * hl - lx * hw, y, z - cz * hl - lz * hw], [x + cx * hl - lx * hw, y, z + cz * hl - lz * hw], [x + cx * hl + lx * hw, y, z + cz * hl + lz * hw], [x - cx * hl + lx * hw, y, z - cz * hl + lz * hw], k); }
    // uma caixa sem fundo, girada (comprimento ao longo do ângulo); as laterais um pouco mais escuras
    function vCaixa(x, y, z, comp, alt, larg, ang, k) { const cx = Math.cos(ang), cz = -Math.sin(ang), lx = -cz, lz = cx, hl = comp / 2, hw = larg / 2, y1 = y + alt;
      const p = (s, t, yy) => [x + cx * hl * s + lx * hw * t, yy, z + cz * hl * s + lz * hw * t], ks = P.vivo.K.esc(k, 0.78), kf = P.vivo.K.esc(k, 0.9);
      vq(p(-1, -1, y1), p(1, -1, y1), p(1, 1, y1), p(-1, 1, y1), k); vq(p(1, -1, y), p(1, 1, y), p(1, 1, y1), p(1, -1, y1), kf); vq(p(-1, -1, y), p(-1, 1, y), p(-1, 1, y1), p(-1, -1, y1), kf);
      vq(p(-1, -1, y), p(1, -1, y), p(1, -1, y1), p(-1, -1, y1), ks); vq(p(-1, 1, y), p(1, 1, y), p(1, 1, y1), p(-1, 1, y1), ks); }
    function tickVivo(dt) {
      const V = P.vivo; if (!V) return; V.n = 0; const K = V.K, t = P.t, c = P.cam, cx = c ? c.tx - X0 : 0, cz = c ? c.tz : 0;
      // os brilhos na água, em volta de onde a câmera olha
      for (const b of V.brilhos) { b.t += dt; if (b.t >= b.dur) { b.t = 0; b.dur = 0.8 + Math.random() * 1.6; b.L = 0.35 + Math.random() * 0.7; b.x = cx + (Math.random() - 0.5) * 70; b.z = cz + (Math.random() - 0.5) * 56; b.ok = b.z > -38 && !naPedra(b.x, b.z, 0.5) && Math.hypot(b.x - (P.barco ? P.barco.position.x : 99), b.z - (P.barco ? P.barco.position.z : 99)) > 2.4; }
        if (!b.ok) continue; const u = Math.sin(Math.PI * b.t / b.dur); vPlano(b.x, Y_AGUA + 0.02, b.z, b.L * u, 0.05 + 0.03 * u, 0.15, K.brilho); }
      // as ondas que chegam na praia: a linha anda até a beira, abre em espuma e some
      for (const o of V.ondas) { const u = ((t * 0.2 + o.f) % 1); const z = lerp(-34.2, -38.35, Math.pow(u, 0.8)), lg = (5 + u * 4) * (u > 0.85 ? (1 - u) / 0.15 : 1), w = u < 0.7 ? 0.12 + u * 0.15 : 0.22 + (u - 0.7) * 1.4; if (lg > 0.2) vPlano(o.x + Math.sin(t * 0.3 + o.f * 5) * 2, Y_AGUA + 0.022, z, lg, w, 0, K.espuma); }
      // a espuma que respira em volta das pedras e do banco de areia
      ROCHAS.forEach(([x, z, r], i) => { for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 + i + t * 0.04, rr = r + 0.45 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.2 + k * 1.7 + i)); vPlano(x + Math.cos(a) * rr, Y_AGUA + 0.018, z + Math.sin(a) * rr, 0.42, 0.07 + 0.05 * Math.sin(t * 2 + k), -a + Math.PI / 2, K.espuma); } });
      for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283 + t * 0.03, rr = BANCO.r * 1.05 + 0.3 * Math.sin(t * 1.1 + k); vPlano(BANCO.x + Math.cos(a) * rr * 1.1, Y_AGUA + 0.018, BANCO.z + Math.sin(a) * rr, 0.6, 0.08, -a + Math.PI / 2, K.espuma); }
      // as gaivotas (voam em roda, batem as asas e planam)
      for (const gv of V.gaivotas) { const a = t * gv.w + gv.ph, x = gv.cx + Math.cos(a) * gv.R, z = gv.cz + Math.sin(a) * gv.R, y = gv.h + Math.sin(t * 0.7 + gv.ph) * 0.6, ang = -(a + Math.sign(gv.w) * Math.PI / 2), fl = Math.sin(t * 0.5 + gv.ph) > 0 ? Math.sin(t * 10 + gv.ph) * 0.4 : 0.06;
        const fx = Math.cos(ang), fz = -Math.sin(ang), lx = -fz, lz = fx, S = 1.25;
        vt([x + fx * 0.4 * S, y, z + fz * 0.4 * S], [x - fx * 0.35 * S + lx * 0.09, y, z - fz * 0.35 * S + lz * 0.09], [x - fx * 0.35 * S - lx * 0.09, y, z - fz * 0.35 * S - lz * 0.09], K.gaivota);
        vt([x + fx * 0.46 * S, y, z + fz * 0.46 * S], [x + fx * 0.36 * S + lx * 0.03, y, z + fz * 0.36 * S + lz * 0.03], [x + fx * 0.36 * S - lx * 0.03, y, z + fz * 0.36 * S - lz * 0.03], K.bico);
        for (const s of [-1, 1]) { const r0 = [x + fx * 0.12 * S, y, z + fz * 0.12 * S], r1 = [x - fx * 0.12 * S, y, z - fz * 0.12 * S], m = [x + lx * s * 0.5 * S, y + fl * 0.5, z + lz * s * 0.5 * S], p = [x - fx * 0.1 * S + lx * s * 0.95 * S, y + fl, z - fz * 0.1 * S + lz * s * 0.95 * S];
          vq(r0, m, [m[0] - fx * 0.2 * S, m[1], m[2] - fz * 0.2 * S], r1, K.asa); vt(m, p, [m[0] - fx * 0.2 * S, m[1], m[2] - fz * 0.2 * S], K.ponta); } }
      // os golfinhos: de vez em quando três saltam juntos, em água funda, perto de onde a câmera olha
      if (!V.golf) { if ((V.tGolf -= dt) <= 0) { for (let k = 0; k < 10; k++) { const x = cx + (Math.random() - 0.5) * 50, z = cz + (Math.random() - 0.3) * 40; const fa = Math.random() * 6.283, fxx = x + Math.cos(fa) * 10.5, fzz = z - Math.sin(fa) * 10.5; if (prof(x, z) < 0.5 || naPedra(x, z, 6) || naPedra(fxx, fzz, 4) || prof(fxx, fzz) < 0.4 || z > LIM.z1 + 20 || (P.barco && Math.hypot(x - P.barco.position.x, z - P.barco.position.z) < 16)) continue; V.golf = { x, z, ang: fa, t: 0, sp: [] }; break; } V.tGolf = V.golf ? 0 : 3; } }
      else { const G = V.golf; G.t += dt; let vivo = false; const fx = Math.cos(G.ang), fz = -Math.sin(G.ang), lx = -fz, lz = fx;
        for (let j = 0; j < 3; j++) { for (let s = 0; s < 2; s++) { const u = (G.t - j * 0.45 - s * 2.4) / 1.3; if (u < 0 || u > 1) continue; vivo = true; const id = j * 2 + s;
            if (!G.sp[id] && u > 0.02) { G.sp[id] = 1; respingo(G.x + fx * (s * 6) + lx * (j - 1) * 1.3, G.z + fz * (s * 6) + lz * (j - 1) * 1.3, 3, 0.6); }
            if (G.sp[id] === 1 && u > 0.9) { G.sp[id] = 2; respingo(G.x + fx * (s * 6 + 4.5) + lx * (j - 1) * 1.3, G.z + fz * (s * 6 + 4.5) + lz * (j - 1) * 1.3, 4, 0.7); }
            const bx = G.x + fx * (s * 6 + u * 4.5) + lx * (j - 1) * 1.3, bz = G.z + fz * (s * 6 + u * 4.5) + lz * (j - 1) * 1.3, by = Y_AGUA - 0.25 + Math.sin(Math.PI * u) * 1.9, pit = Math.atan2(Math.cos(Math.PI * u) * 1.9 * Math.PI, 4.5);
            const cp = Math.cos(pit), sp = Math.sin(pit), W = (s0, h) => [bx + fx * (s0 * cp - h * sp), by + s0 * sp + h * cp, bz + fz * (s0 * cp - h * sp)], Wl = (s0, h, l) => { const q = W(s0, h); return [q[0] + lx * l, q[1], q[2] + lz * l]; };
            vt(W(1.0, 0), W(0.2, 0.28), W(0.1, -0.25), K.golfB); vt(W(0.2, 0.28), W(-0.9, 0.05), W(0.1, -0.25), K.golf); vt(W(0.1, 0.25), W(-0.25, 0.25), W(-0.2, 0.58), K.golf);
            vt(W(-0.9, 0.05), W(-1.25, 0.12), W(-1.15, -0.05), K.golf); vt(Wl(-1.15, 0.05, 0), Wl(-1.3, 0.05, 0.35), Wl(-1.3, 0.05, -0.35), K.golf); vq(Wl(0.9, 0.04, -0.14), Wl(0.2, 0.27, -0.16), Wl(0.2, 0.27, 0.16), Wl(0.9, 0.04, 0.14), K.golf); vq(Wl(0.2, 0.27, -0.16), Wl(-0.9, 0.06, -0.08), Wl(-0.9, 0.06, 0.08), Wl(0.2, 0.27, 0.16), K.golf); } }
        if (!vivo && G.t > 2) { V.golf = null; V.tGolf = 18 + Math.random() * 16; } }
      // os carros e os ônibus da avenida (à noite: faróis e lanternas acesas e a luz do farol no asfalto)
      for (const k of V.carros) { k.x += k.v * dt; if (k.x > 160) k.x -= 320; if (k.x < -160) k.x += 320; const ang = k.v > 0 ? 0 : Math.PI, d = Math.sign(k.v);
        if (k.bus) { vCaixa(k.x, 0.32, k.z, 10, 1.2, 2.4, ang, k.c); vCaixa(k.x, 1.52, k.z, 9.8, 0.9, 2.36, ang, K.vidro); vCaixa(k.x, 2.42, k.z, 10, 0.3, 2.4, ang, K.gaivota); }
        else { vCaixa(k.x, 0.3, k.z, 3.9, 0.62, 1.7, ang, k.c); vCaixa(k.x - d * 0.25, 0.92, k.z, 2.0, 0.5, 1.5, ang, K.vidro); vCaixa(k.x - d * 0.25, 1.42, k.z, 1.8, 0.05, 1.4, ang, k.c); }
        if (V.noite) { const L = k.bus ? 5 : 1.97; for (const s of [-0.55, 0.55]) { vPlano(k.x + d * L, 0.6, k.z + s, 0.02, 0.15, 0, K.farol); vPlano(k.x - d * L, 0.6, k.z + s, 0.02, 0.15, 0, K.lanterna); } vPlano(k.x + d * (L + 3), 0.108, k.z, 3, 0.9, 0, [0.5, 0.48, 0.36]); } }
      // o jet ski (um oito a leste do píer) e o rastro de espuma
      { const J = V.jet; J.t += dt; const w = 0.22, x = 24 + 9 * Math.sin(w * J.t), z = -24 + 5 * Math.sin(2 * w * J.t), dx = 9 * w * Math.cos(w * J.t), dz = 10 * w * Math.cos(2 * w * J.t), ang = Math.atan2(-dz, dx); J.x = x; J.z = z; if (J.pulo > 0) J.pulo = Math.max(0, J.pulo - dt * 1.3);
        if ((J.tR -= dt) <= 0) { J.tR = 0.1; J.rastro.unshift([x, z, ang]); if (J.rastro.length > 12) J.rastro.pop(); }
        J.rastro.forEach(([rx, rz, ra], i) => vPlano(rx, Y_AGUA + 0.02, rz, 0.5, 0.18 + i * 0.05, ra, K.espuma));
        const by = Y_AGUA + 0.02 + Math.sin(J.t * 6) * 0.03 + (J.pulo > 0 ? Math.sin((1 - J.pulo) * Math.PI) * 0.8 : 0), fx = Math.cos(ang), fz = -Math.sin(ang);
        vCaixa(x, by, z, 2.0, 0.32, 0.72, ang, K.jet); vCaixa(x + fx * 0.75, by + 0.1, z + fz * 0.75, 0.5, 0.3, 0.5, ang, K.jet2); vCaixa(x - fx * 0.2, by + 0.32, z - fz * 0.2, 0.8, 0.12, 0.36, ang, K.vidro);
        vCaixa(x - fx * 0.25, by + 0.44, z - fz * 0.25, 0.3, 0.55, 0.36, ang, K.colete); vCaixa(x - fx * 0.22, by + 0.99, z - fz * 0.22, 0.22, 0.24, 0.22, ang, K.pele); vCaixa(x + fx * 0.2, by + 0.7, z + fz * 0.2, 0.5, 0.08, 0.5, ang, K.pele); }
      V.geo.setDrawRange(0, V.n * 3); for (const at of [V.geo.attributes.position, V.geo.attributes.color]) { if (at.updateRange) { at.updateRange.offset = 0; at.updateRange.count = V.n * 9; } at.needsUpdate = true; }   /* só sobe para a placa a parte usada */
    }

    // ---------------------------------------------------------------- (8.0.1) A LOJINHA DO PÍER POR DENTRO
    //   Chamada pelo metropole.js (construirLoja) com a sala vazia (10 × 6,6 m). Ao fundo: o balcão com a vitrine de iscas, a balança, a
    //   caixa registradora e o sino; atrás do balcão, as prateleiras com os potes de isca (as cores das 8 iscas), os carretéis e as caixas
    //   de anzol, o marlim empalhado na placa e as boias penduradas no cabo. À esquerda do fundo, a carta náutica (a fundura do mar de
    //   verdade, com as pedras e o farol); à direita, o pôster do catálogo (os peixes já pescados coloridos, os outros em sombra). Na
    //   parede oeste, o suporte com as 5 varas à venda, a boia salva-vidas e a rede com as boias de cortiça; perto da porta, os isopores
    //   (a caixa de peixes). Na parede leste, a janela para o mar, o freezer de iscas, o aquário com peixinhos que nadam e o atum na
    //   parede. No meio, o barco à venda na carreta com a plaquinha do preço (ou "vendido"), os barris, o rolo de cabo e a âncora.
    //   Devolve as ações: [{ x, z, r, txt (função), fn }].
    function decorarLoja(B, k) {
      const { x0, x1, z0, z1 } = B, pxl = k.pxl, texto = k.texto, s = sv(), m = C.mt(), MAT = B.A.MAT, BR = '#f4f4f0', MA = '#8a5a2b', MA2 = '#6a4428', AZ = '#3f7ab0';
      P.loja = { peixes: [], t: 0, cli: [], tCli: rnd(2, 5), ocup: {} };
      try { if (typeof Musica !== 'undefined' && Musica.tocando) { P.musAntes = Musica.estilo || P.musAntes; Musica.parar(); } } catch (e) { /* sem música */ } MusicaMar.ambiente(true);
      // ---- o balcão (madeira com painel azul) e a vitrine de iscas em cima
      const zb = z0 + 1.4;
      B.box(2.8, 0.92, 0.56, MA, 0, 0, zb); B.box(2.6, 0.62, 0.02, AZ, 0, 0.16, zb + 0.29); B.box(2.9, 0.06, 0.66, '#c9a878', 0, 0.92, zb); B.box(2.8, 0.1, 0.02, BR, 0, 0.82, zb + 0.29); B.bloq(0, zb, 2.9, 0.66);
      B.decal({ x: 0, y: 0.47, z: zb + 0.305, w: 1.6, h: 0.3, ry: 0, ppm: 80, d: (g, w, h) => { pxl(g, '#1f3a6a', 0, 0, w, h); pxl(g, '#f2c230', 2, 2, w - 4, 1); pxl(g, '#f2c230', 2, h - 3, w - 4, 1); texto(g, T(TX.letreiro), w / 2, h / 2, 13, '#f4f4f0'); } });
      B.box(1.1, 0.28, 0.5, '#2a4a6a', -0.7, 0.98, zb); for (const [dx, dz, w2, d2] of [[0, -0.25, 1.12, 0.03], [0, 0.25, 1.12, 0.03], [-0.55, 0, 0.03, 0.52], [0.55, 0, 0.03, 0.52]]) B.box(w2, 0.04, d2, '#c8ccd0', -0.7 + dx, 1.26, zb + dz);   /* a moldura da vitrine (o vidro é o decalque com as iscas) */
      B.decal({ x: -0.7, y: 1.3, z: zb, w: 1.04, h: 0.44, ry: 0, plano: 'h', ppm: 60, d: (g, w, h) => { pxl(g, '#9ad0e8', 0, 0, w, h); ISCAS.forEach((I, q) => { const xx = 3 + (q % 4) * Math.floor((w - 6) / 4), yy = 3 + Math.floor(q / 4) * Math.floor(h / 2); g.imageSmoothingEnabled = false; g.drawImage(iconeIsca(q), xx, yy, Math.floor((w - 6) / 4) - 2, Math.floor(h / 2) - 4); }); pxl(g, 'rgba(255,255,255,0.35)', 2, 1, w - 4, 2); } });
      B.box(0.36, 0.2, 0.3, '#3a3a40', 0.85, 0.98, zb - 0.05); B.box(0.3, 0.08, 0.14, '#1c1c1f', 0.85, 1.18, zb - 0.1); B.box(0.24, 0.06, 0.2, '#c8c8cc', 0.85, 1.0, zb + 0.14);                               // a caixa registradora
      B.box(0.3, 0.14, 0.26, '#e8e4dc', 0.25, 0.98, zb + 0.02); B.box(0.16, 0.1, 0.02, '#f4f0d8', 0.25, 1.0, zb + 0.15); B.box(0.02, 0.06, 0.01, '#c8352b', 0.25, 1.02, zb + 0.161); B.box(0.36, 0.02, 0.3, '#c8ccd0', 0.25, 1.12, zb + 0.02); for (const dx of [-0.17, 0.17]) B.box(0.02, 0.04, 0.3, '#c8ccd0', 0.25 + dx, 1.12, zb + 0.02);              // a balança
      k.prisma(B, 1.25, zb + 0.12, 0.08, 0.98, 1.0, '#6a4428', 10); for (const [r2, y0, y1] of [[0.065, 1.0, 1.04], [0.05, 1.04, 1.07], [0.03, 1.07, 1.09]]) k.prisma(B, 1.25, zb + 0.12, r2, y0, y1, '#d8b030', 10); B.box(0.015, 0.03, 0.015, '#3a3a40', 1.25, 1.09, zb + 0.12);                                                                                                                                  // o sino
      // ---- atrás do balcão: as prateleiras, os potes de isca, carretéis e caixas de anzol
      const zp = z0 + 0.2; B.bloq(0, zp, 3.2, 0.4);
      for (const xx of [-1.55, 1.55]) B.box(0.05, 1.9, 0.32, MA2, xx, 0, zp);
      for (const y of [0.55, 1.05, 1.55]) B.box(3.1, 0.04, 0.32, MA, 0, y, zp);
      ISCAS.forEach((I, q) => { for (let r = 0; r < 2; r++) { const xx = -1.35 + q * 0.37 + r * 0.14; k.prisma(B, xx, zp + 0.02 - r * 0.05, 0.055, 1.59, 1.77, I.cor, 6); k.prisma(B, xx, zp + 0.02 - r * 0.05, 0.058, 1.77, 1.8, '#f4f4f0', 6); } });
      for (let q = 0; q < 7; q++) { const xx = -1.3 + q * 0.42; k.prisma(B, xx, zp, 0.09, 1.09, 1.13, ['#2a2a2e', '#c8352b', '#2a64b8'][q % 3], 8); k.prisma(B, xx, zp, 0.045, 1.13, 1.2, '#c8ccd0', 8); }
      for (let q = 0; q < 9; q++) B.box(0.26, 0.1 + (q % 3) * 0.04, 0.2, ['#f2c230', '#3f9a5a', '#e8742a', '#4fb7f0', '#e86a9a'][q % 5], -1.32 + q * 0.33, 0.59, zp);
      for (let q = 0; q < 3; q++) B.box(0.8, 0.4, 0.28, '#c8b48a', -1.0 + q * 1.0, 0.04, zp);                                                                                                       // caixas de papelão embaixo
      // ---- o marlim empalhado na placa (o mesmo pintor dos peixes: a arte vira 3D) e as boias penduradas no cabo
      B.box(2.5, 0.62, 0.04, MA2, 0, 1.98, z0 + 0.02); B.box(2.3, 0.5, 0.02, '#a8865a', 0, 2.04, z0 + 0.05);
      try { const im = IDX.marlimazul, gm = B.guardar(AR.geoDeArte(arteMeia(com(() => AR.artePeixe(im))))), mm = new THREE.Mesh(gm, MAT); mm.scale.setScalar(1.85); mm.position.set(-0.2, 2.27, z0 + 0.16); B.grupo.add(mm); } catch (e) { /* sem o marlim */ }
      B.box(x1 - x0 - 0.2, 0.025, 0.025, '#d8c8a0', 0, 2.64, z0 + 0.1);
      for (let q = 0; q < 11; q++) { const xx = x0 + 0.6 + q * 0.82; if (Math.abs(xx) < 1.4) continue; k.prisma(B, xx, z0 + 0.14, 0.1, 2.36, 2.58, ['#c8352b', '#f2c230', '#f4f4f0', '#f2742a'][q % 4], 8); B.box(0.02, 0.06, 0.02, '#d8c8a0', xx, 2.58, z0 + 0.14); }
      // ---- a carta náutica (fundo, à esquerda): o mapa de verdade do mar da marina
      k.quadro(B, 'N', -3.2, 1.55, 2.0, 1.25, (g, w, h) => {
        pxl(g, '#f4ecd0', 0, 0, w, h); const mx = 6, my = 14, mw = w - 12, mh = h - 20, X2 = (x) => mx + (x - LIM.x0) / (LIM.x1 - LIM.x0) * mw, Z2 = (z) => my + (z + 40) / (LIM.z1 + 40) * mh;
        for (let py = 0; py < mh; py += 3) for (let px = 0; px < mw; px += 3) { const x = LIM.x0 + px / mw * (LIM.x1 - LIM.x0), z = -40 + py / mh * (LIM.z1 + 40), q = prof(x, z); pxl(g, q < 0.22 ? '#bfe4ea' : q < 0.45 ? '#8ac4e0' : q < 0.68 ? '#5a96c8' : '#3a6aa8', mx + px, my + py, 3, 3); }
        pxl(g, '#e8d8a8', mx, my, mw, 3); pxl(g, '#8a5a2b', X2(-1.2), Z2(-41), 3, Z2(-28) - Z2(-41));
        for (const [x, z, r] of ROCHAS) pxl(g, '#4a4a50', X2(x) - 2, Z2(z) - 2, Math.max(3, r), Math.max(3, r));
        pxl(g, '#c8352b', X2(ROCHAS[2][0]) - 1, Z2(ROCHAS[2][1]) - 5, 3, 4); pxl(g, '#e8d8a8', X2(BANCO.x) - 4, Z2(BANCO.z) - 3, 8, 6);
        pxl(g, '#1f3a6a', 0, 0, w, 11); texto(g, T(TX.carta), w / 2, 6, 8, '#f4f4f0'); pxl(g, '#8a5a2b', 0, h - 2, w, 2);
        g.strokeStyle = '#c8352b'; g.lineWidth = 1; g.beginPath(); g.arc(w - 14, h - 14, 6, 0, 6.3); g.stroke(); pxl(g, '#c8352b', w - 15, h - 22, 2, 5);
      }, { moldura: MA2, ppm: 64 });
      // ---- o pôster do catálogo (fundo, à direita): 60 quadradinhos com os peixes (sombra para os que faltam)
      k.quadro(B, 'N', 2.75, 1.6, 2.0, 1.3, (g, w, h) => {
        pxl(g, '#14202e', 0, 0, w, h); pxl(g, '#f2c230', 0, 0, w, 12); texto(g, T(TX.catTit), w / 2, 6.5, 9, '#14202e'); g.imageSmoothingEnabled = false;
        const cw = Math.floor((w - 6) / 10), ch = Math.floor((h - 18) / 6);
        PEIXES.forEach((pe, i) => { const xx = 3 + (i % 10) * cw, yy = 15 + Math.floor(i / 10) * ch, tem = !!s.cat[pe.id]; pxl(g, tem ? '#22364c' : '#1b2a3a', xx, yy, cw - 1, ch - 1); pxl(g, COR_RAR[pe.r], xx, yy + ch - 2, cw - 1, 1); g.drawImage(icone(i, !tem), xx + 1, yy + 1, cw - 3, ch - 4); });
      }, { moldura: '#f2c230', ppm: 110 });
      // ---- parede oeste: o suporte com as 5 varas à venda, a boia salva-vidas e a rede de pesca com boias de cortiça
      const xr = x0 + 0.16;
      B.box(0.12, 0.08, 2.6, MA2, xr, 0.35, -1.0); B.box(0.12, 0.08, 2.6, MA2, xr, 1.35, -1.0); B.box(0.3, 0.06, 2.7, MA, xr + 0.08, 0, -1.0);
      VARAS.forEach((V, v) => { const zz = -2.0 + v * 0.5; B.box(0.04, 0.45, 0.04, V.cores[1], xr + 0.12, 0.06, zz); B.box(0.032, 1.25, 0.032, V.cores[0], xr + 0.12, 0.5, zz); B.box(0.02, 0.6, 0.02, V.cores[0], xr + 0.12, 1.75, zz); B.box(0.04, 0.03, 0.04, V.cores[2], xr + 0.12, 1.2, zz);
        if (V.molinete) { B.box(0.1, 0.1, 0.12, V.cores[2], xr + 0.2, 0.42, zz); B.box(0.06, 0.04, 0.04, '#d8d8d8', xr + 0.27, 0.46, zz); } else B.box(0.06, 0.08, 0.08, '#8a8a90', xr + 0.18, 0.44, zz); });
      B.bloq(xr + 0.12, -1.0, 0.4, 2.7);
      k.quadro(B, 'O', 1.2, 1.75, 0.62, 0.62, (g, w, h) => { const c = w / 2, R = w / 2 - 1, r = R * 0.55; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x + 0.5 - c, y + 0.5 - c); if (d > R || d < r) continue; const a = Math.atan2(y - c, x - c); pxl(g, Math.floor((a + Math.PI) / (Math.PI / 2)) % 2 ? '#f4f4f0' : '#e83a2a', x, y, 1, 1); } }, { ppm: 56 });
      k.quadro(B, 'O', -1.0, 2.25, 2.8, 0.55, (g, w, h) => { pxl(g, '#eef4f6', 0, 0, w, h); g.strokeStyle = '#8a7a5a'; g.lineWidth = 1; for (let x = -h; x < w; x += 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); g.beginPath(); g.moveTo(x + h, 0); g.lineTo(x, h); g.stroke(); } for (let x = 6; x < w; x += 16) pxl(g, '#c8a060', x, 2 + (x % 3), 6, 4); }, { ppm: 40 });
      // ---- perto da porta, a oeste: os isopores (a caixa de peixes) e o caixote de gelo
      const xc = x0 + 0.6, zc = 2.0;
      B.box(0.7, 0.44, 0.5, BR, xc, 0, zc - 0.35); B.box(0.72, 0.06, 0.52, '#2a64b8', xc, 0.44, zc - 0.35); B.box(0.6, 0.4, 0.46, BR, xc, 0.5, zc - 0.35); B.box(0.62, 0.05, 0.48, '#c8352b', xc, 0.9, zc - 0.35);
      B.box(0.7, 0.36, 0.56, '#a8865a', xc, 0, zc + 0.35); B.box(0.62, 0.02, 0.48, '#e8f4f8', xc, 0.34, zc + 0.35); for (let q = 0; q < 4; q++) B.box(0.3, 0.05, 0.1, ['#8aa0b0', '#c86a5a', '#a8b4bc', '#d8c040'][q], xc - 0.12 + (q % 2) * 0.22, 0.36, zc + 0.2 + Math.floor(q / 2) * 0.2);
      B.bloq(xc, zc, 0.74, 1.3);
      // ---- parede leste: a janela, o freezer de iscas, o aquário com os peixinhos e o atum empalhado
      k.janela(B, 'L', -1.9, 1.2, { vista: (g, W, H, dia_) => { pxl(g, dia_ ? '#3f8ac8' : '#16304a', 0, H * 0.55, W, H * 0.45); pxl(g, dia_ ? '#f4f4f0' : '#8a94a4', W * 0.25, H * 0.48, 10, 3); pxl(g, '#c8352b', W * 0.27, H * 0.51, 7, 2); pxl(g, '#c8352b', W * 0.7, H * 0.3, 3, 10); pxl(g, '#f4f4f0', W * 0.7, H * 0.36, 3, 3); }, h: 0.95 });
      const xf = x1 - 0.45;
      const zf = 2.45; B.box(0.6, 0.82, 1.0, BR, xf, 0, zf); B.box(0.62, 0.05, 1.02, '#2a64b8', xf, 0.82, zf); B.box(0.02, 0.1, 0.3, '#c8ccd0', xf - 0.31, 0.62, zf); B.bloq(xf, zf, 0.62, 1.02);
      B.decal({ x: xf - 0.305, y: 0.42, z: zf, w: 0.8, h: 0.34, ry: -Math.PI / 2, ppm: 80, d: (g, w, h) => { pxl(g, '#2a64b8', 0, 0, w, h); texto(g, T(TX.aIscas).toUpperCase(), w / 2, h / 2, 13, '#f4f4f0'); } });
      const za = 0.6, xa = x1 - 0.32;
      B.box(0.5, 0.75, 1.4, MA2, xa - 0.05, 0, za); B.bloq(xa - 0.05, za, 0.52, 1.42);
      B.box(0.42, 0.06, 1.32, '#e8d8a8', xa, 0.75, za); B.box(0.44, 0.04, 1.34, '#2a2a2e', xa, 1.36, za);
      for (const [dz, c] of [[-0.45, '#3f9a5a'], [-0.2, '#2a7a4a'], [0.4, '#4fa86a']]) B.box(0.06, 0.28 + (dz + 0.5) * 0.12, 0.06, c, xa + 0.06, 0.81, za + dz); B.box(0.16, 0.1, 0.14, '#8a8a90', xa, 0.81, za + 0.15);
      B.decal({ x: x1 - 0.012, y: 1.06, z: za, w: 1.3, h: 0.6, ry: -Math.PI / 2, ppm: 60, d: (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5ab8e0'); gr.addColorStop(1, '#1f5a8a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) pxl(g, 'rgba(255,255,255,0.35)', 6 + i * 9, 4 + (i * 7) % 30, 1, 1); } });
      const vid = new THREE.Mesh(B.guardar(new THREE.BoxGeometry(0.42, 0.58, 1.32)), B.guardar(new THREE.MeshLambertMaterial({ color: 0xbfe6f4, transparent: true, opacity: 0.3, depthWrite: false }))); vid.position.set(xa, 1.07, za); B.grupo.add(vid); const agua2 = new THREE.Mesh(B.guardar(new THREE.BoxGeometry(0.38, 0.5, 1.28)), B.guardar(new THREE.MeshBasicMaterial({ color: 0x3a9ad0, transparent: true, opacity: 0.28, depthWrite: false }))); agua2.position.set(xa, 1.04, za); agua2.renderOrder = 1; vid.renderOrder = 2; B.grupo.add(agua2);
      { const gp = new B.A.Geo(); gp.box(0.12, 0.06, 0.02, '#f2742a', 0, -0.03, 0); gp.box(0.05, 0.07, 0.02, '#f2742a', -0.08, -0.035, 0); gp.box(0.03, 0.03, 0.025, '#f4f4f0', 0.02, -0.015, 0); const geoP = B.guardar(gp.malha(MAT).geometry);
        const gp2 = new B.A.Geo(); gp2.box(0.1, 0.07, 0.02, '#f2d040', 0, -0.035, 0); gp2.box(0.04, 0.06, 0.02, '#2a64b8', -0.07, -0.03, 0); const geoP2 = B.guardar(gp2.malha(MAT).geometry);
        for (let q = 0; q < 5; q++) { const mm = new THREE.Mesh(q % 2 ? geoP2 : geoP, MAT); mm.rotation.y = Math.PI / 2; B.grupo.add(mm); P.loja.peixes.push({ m: mm, x: xa - 0.02 - (q % 3) * 0.06, y: 0.92 + q * 0.08, z0: za, a: 0.5 - q * 0.04, f: q * 1.3, v: 0.5 + q * 0.13 }); } }
      B.box(0.04, 0.62, 1.3, MA2, x1 - 0.02, 1.82, za); B.decal({ x: x1 - 0.045, y: 2.13, z: za, w: 1.2, h: 0.72, ry: -Math.PI / 2, ppm: 66, d: (g, w, h) => { g.imageSmoothingEnabled = false; g.drawImage(icone(IDX.albacoralaje), 0, 0, w, h); } });   /* o atum na placa: a pixel art em decalque (2 triângulos; o marlim do fundo é o 3D) */
      // ---- no meio: o barco à venda na carreta, a plaquinha (preço ou vendido), os barris, o rolo de cabo e a âncora
      { const gb = geoBarco(B.A, (c) => c), mb = new THREE.Mesh(B.guardar(gb.malha(MAT).geometry), MAT), xb = 1.9, zbt = 0.25; B.guardar(mb.geometry); mb.scale.setScalar(0.6); mb.position.set(xb, 0.5, zbt); mb.rotation.y = -0.25; B.grupo.add(mb);
        B.box(2.0, 0.08, 0.12, '#3a3a40', xb, 0.2, zbt - 0.3); B.box(2.0, 0.08, 0.12, '#3a3a40', xb, 0.2, zbt + 0.3); B.box(0.6, 0.06, 0.7, '#3a3a40', xb + 1.2, 0.2, zbt);
        for (const dz of [-0.48, 0.48]) { B.box(0.4, 0.4, 0.12, '#1c1c1f', xb - 0.3, 0, zbt + dz); B.box(0.2, 0.2, 0.13, '#8a8a90', xb - 0.3, 0.1, zbt + dz); B.box(0.5, 0.04, 0.16, '#3a3a40', xb - 0.3, 0.42, zbt + dz); }   /* as rodas em pé e o para-lama */
        for (const dx of [-0.6, 0.6]) B.box(0.1, 0.32, 0.1, '#3a3a40', xb + dx, 0, zbt); B.bloq(xb, zbt, 2.6, 1.1);
        B.box(0.04, 1.0, 0.04, '#3a3a40', xb - 1.25, 0, zbt + 0.6);
        { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 40; const g = cv.getContext('2d'), tex = B.guardar(new THREE.CanvasTexture(cv)); tex.magFilter = THREE.NearestFilter;
          const pinta = () => { const w = 64, h = 40, vend = !!C.mt().barco; g.clearRect(0, 0, w, h); pxl(g, vend ? '#3f9a5a' : '#f2c230', 0, 0, w, h); pxl(g, '#14202e', 2, 2, w - 4, 1); texto(g, vend ? T(TX.vendido) : T(TX.aVenda), w / 2, h * 0.34, 10, '#14202e'); if (!vend) texto(g, mil(PRECO_BARCO), w / 2, h * 0.72, 11, '#14202e'); tex.needsUpdate = true; };
          const pl = new THREE.Mesh(B.guardar(new THREE.PlaneGeometry(0.56, 0.35)), B.guardar(new THREE.MeshLambertMaterial({ map: tex }))); pl.position.set(xb - 1.25, 1.12, zbt + 0.63); B.grupo.add(pl); pinta(); P.loja.placa = pinta; } }   /* a plaquinha: malha própria, redesenhada quando o barco é comprado aqui dentro */
      for (const [bx2, bz2, c] of [[-2.4, -0.6, '#2a64b8'], [-2.95, -0.25, '#c8352b']]) { k.prisma(B, bx2, bz2, 0.28, 0, 0.82, c, 10); k.prisma(B, bx2, bz2, 0.29, 0.2, 0.25, '#3a3a40', 10); k.prisma(B, bx2, bz2, 0.29, 0.6, 0.65, '#3a3a40', 10); B.bloq(bx2, bz2, 0.58, 0.58); }
      k.prisma(B, -2.4, -0.6, 0.22, 0.82, 0.96, '#c8b48a', 12); k.prisma(B, -2.4, -0.6, 0.1, 0.82, 0.97, '#8a7a5a', 12);                                                                                     // o rolo de cabo em cima do barril
      { const ax = x0 + 0.75, az = z0 + 0.3, AC = '#4a4a52';   /* encostada na parede norte, no canto, embaixo da carta (fora do caminho para as varas) */ B.box(0.07, 0.78, 0.07, AC, ax, 0.12, az); B.box(0.46, 0.06, 0.07, AC, ax, 0.72, az); B.box(0.16, 0.05, 0.05, AC, ax, 0.96, az); for (const s2 of [-1, 1]) { B.box(0.05, 0.12, 0.05, AC, ax + s2 * 0.09, 0.9, az); for (let i = 0; i < 4; i++) B.box(0.08, 0.07, 0.07, AC, ax + s2 * (0.06 + i * 0.07), 0.08 + i * i * 0.025, az); B.box(0.1, 0.16, 0.08, AC, ax + s2 * 0.3, 0.32, az); } B.box(0.2, 0.06, 0.08, AC, ax, 0.06, az); B.bloq(ax, az, 0.75, 0.3); }   /* a âncora: haste, cepo, argola e os braços em arco */   // a âncora
      k.planta(B, 1.95, z0 + 0.45, 1.2); k.luz(B, 0xfff0d8, 0.5, 10, 0, 2.4, 0.2); k.luz(B, 0xd8ecff, 0.25, 6, x1 - 0.6, 1.4, za);
      // as ações: o pôster é o catálogo, os isopores são a caixa, o suporte mostra as varas, o freezer mostra as iscas
      return [{ x: 2.75, z: z0 + 1.0, r: 1.2, txt: () => T(TX.verCat), fn: () => abrirCatalogo() }, { x: xc + 0.6, z: zc, r: 1.2, txt: () => T(TX.verCaixa), fn: () => abrirCaixa() },
        { x: x0 + 0.9, z: -1.0, r: 1.1, txt: () => T(TX.verVaras), fn: () => abrirLoja(0) }, { x: xf - 0.75, z: zf, r: 1.0, txt: () => T(TX.verIscas), fn: () => abrirLoja(1) }];
    }
    // os peixinhos do aquário nadam de um lado para o outro (o metropole chama enquanto o jogador está na lojinha)
    function sairLoja() { const L = P.loja; P.loja = null; if (L) for (const c of L.cli) tirarCliente(c); if (!P.set) { MusicaMar.parar(); voltarMusica(); } }
    // ---- (8.0.5) o SEU DITO, o vendedor: uma fala (pela hora, pelo barco, pela caixa, pelo catálogo ou uma dica; sem repetir a anterior) e a loja
    function nomeVendedor() { return T(TX.vendNome); }
    const txtVendedor = TX.falarDito;
    async function atenderLoja() {
      const s = sv(), m = C.mt(), h = C.dd().hora, nCat = Object.keys(s.cat).filter((k) => IDX[k] != null).length, temLend = Object.keys(s.cat).some((k) => IDX[k] != null && PEIXES[IDX[k]].r === 4);
      const L = [];
      if (s.caixa.length >= CAIXA_MAX) L.push(T(TX.vCheia)); else if (s.caixa.length >= 6) L.push(t(TX.vVenda, mil(valorCaixa()))); else L.push('');   // L[0]: a fala da caixa (ou vazio)
      L.push(T(h < 12 ? TX.vManha : h < 18 ? TX.vTarde : TX.vNoite)); L.push(T(m.barco ? TX.vComBarco : TX.vSemBarco));
      if (nCat > 0) L.push(t(TX.vCat, nCat)); if (temLend) L.push(T(TX.vLend));
      for (const k of ['vIsca', 'vBriga', 'vCardume', 'vFundo', 'vPeso', 'vAvo']) L.push(T(TX[k])); if (!L[0]) L.shift();
      const caixa = s.caixa.length >= CAIXA_MAX || (s.caixa.length >= 6 && Math.random() < 0.5), ops = L.filter((x) => x !== P.falaV), fala = caixa ? L[0] : ops[Math.floor(Math.random() * ops.length)] || L[0]; P.falaV = fala;
      try { await api.fala('mtAt', fala); } catch (e) { /* sem fala */ } try { Dialogo.esconder(); } catch (e) { /* nada */ }
      await abrirLoja(caixa && s.caixa.length ? 2 : 0);
    }
    // ---- (8.0.5) os CLIENTES da lojinha: entram pela porta, olham uma ou duas coisas (as varas, o aquário, o barco à venda, o pôster,
    //   o freezer de iscas) ou compram no balcão, e saem. No máximo 2 ao mesmo tempo; os caminhos desviam dos móveis (pontos à mão).
    const NORTE = Math.PI / 2, LESTE = 0, OESTE = Math.PI;
    const PONTOS_LOJA = {
      balcaoE: { via: [[-0.3, -0.5]], x: -0.85, z: -1.1, yaw: NORTE, seg: [5, 8] }, balcaoD: { via: [[0.3, -0.5]], x: 0.85, z: -1.1, yaw: NORTE, seg: [5, 8] },
      varas: { via: [[-1.6, 1.0], [-3.3, 0.6]], x: -3.65, z: -1.85, yaw: OESTE, seg: [4, 7] }, aquario: { via: [[2.2, 1.45], [3.75, 1.3]], x: 3.75, z: 0.55, yaw: LESTE, seg: [4, 7] },
      barco: { via: [[1.2, 1.5]], x: 1.7, z: 1.45, yaw: NORTE, seg: [3, 6] }, cartaz: { via: [[0.2, -0.95]], x: 2.55, z: -1.3, yaw: NORTE, seg: [3, 6] }, freezer: { via: [[2.2, 1.6]], x: 3.65, z: 1.8, yaw: LESTE, seg: [3, 5] },
    };
    const CORES_CLI = [['#3fb7b0', '#2a3a5a'], ['#f2c230', '#3a3a40'], ['#e86a9a', '#2a2a2e'], ['#4f9a3f', '#8a6a4a'], ['#c8352b', '#2a3a5a'], ['#f4f4f0', '#3f7ab0'], ['#7a4fb0', '#3a3a40']];
    function novoCliente() {
      const Lj = P.loja; if (!Lj) return; const livres = Object.keys(PONTOS_LOJA).filter((k) => !Lj.ocup[k]); if (!livres.length) return;
      const seed = 600 + Math.floor(Math.random() * 300), fem = Math.random() < 0.45, cs = CORES_CLI[Math.floor(Math.random() * CORES_CLI.length)];
      let A = null; try { A = api.criarNPCFixo(api.apFixa(seed, fem ? 'F' : 'M'), fem, 1, [cs[0], cs[1], '#f4f4f0', '#3a3a40']); } catch (e) { console.warn('[Pesca no mar] cliente:', e); return; }
      A.tipo = 'cena'; A.x = 0; A.z = 3.05; A.y = 0; A.yaw = A.yawAlvo = NORTE; A.vel = 1.05;
      const pega = () => { const l = Object.keys(PONTOS_LOJA).filter((k) => !Lj.ocup[k]); return l.length ? l[Math.floor(Math.random() * l.length)] : null; };
      const c = { A, vez: 1 + (Math.random() < 0.45 ? 1 : 0), ponto: null, e: 'vai', t: 0 }; Lj.cli.push(c); irPara(c, pega());
    }
    function irPara(c, k) {
      const Lj = P.loja; if (!Lj) return; const ant = c.ponto ? PONTOS_LOJA[c.ponto] : null; if (c.ponto) Lj.ocup[c.ponto] = false; c.ponto = k; const A = c.A, porta = [0, 2.55], meio = [0, 1.3];
      const volta = ant ? ant.via.slice().reverse() : [];                  // sai do ponto pelo mesmo caminho por onde chegou (não corta pelo barco nem pela plaquinha)
      if (!k) { c.e = 'sai'; rota(A, volta.concat([meio, porta, [0, 3.15]]), () => { c.e = 'fim'; }); return; }
      Lj.ocup[k] = true; const Pt = PONTOS_LOJA[k]; c.e = 'vai'; rota(A, (A.z > 2 ? [porta, meio] : volta.concat([meio])).concat(Pt.via, [[Pt.x, Pt.z]]), () => { c.e = 'olha'; c.t = rnd(Pt.seg[0], Pt.seg[1]); A.yawAlvo = Pt.yaw; A.tipo = 'senta'; A.tQuieto = 0; });   // parado olhando: um tipo que a cidade congela (vira 1 malha; A.sentado continua falso, então fica em pé)
    }
    function rota(A, pts, fim) { A.tipo = 'cena'; A.vel = 1.05; A.rota = pts.map((q) => ({ x: q[0], z: q[1] })); A.rotaRes = fim; A.andando = true; }
    function tirarCliente(c) { const Lj = P.loja; if (Lj && c.ponto) Lj.ocup[c.ponto] = false; c.e = 'fim'; try { api.descartarPessoa(c.A); } catch (e) { /* já saiu */ } }
    function tickClientes(dt) {
      const Lj = P.loja; if (!Lj) return; const h = C.dd().hora, max = h >= 21 || h < 7 ? 1 : 2;
      if (Lj.cli.length < max && (Lj.tCli -= dt) <= 0) { Lj.tCli = rnd(9, 22); novoCliente(); }
      for (const c of Lj.cli) {
        if (c.e === 'olha') { if ((c.t -= dt) <= 0) { c.vez--; irPara(c, c.vez > 0 ? (() => { const l = Object.keys(PONTOS_LOJA).filter((k) => !Lj.ocup[k] && k !== c.ponto); return l.length ? l[Math.floor(Math.random() * l.length)] : null; })() : null); } }
        else if (c.e === 'fim') { tirarCliente(c); c.saiu = true; }
      }
      if (Lj.cli.some((c) => c.saiu)) Lj.cli = Lj.cli.filter((c) => !c.saiu);
    }
    // (8.0.1) a pixel art com metade da resolução (blocos de 2 × 2): o peixe 3D da parede fica com uns 4 vezes menos triângulos
    function arteMeia(A) {
      const W = A.w >> 1, H = A.h >> 1, cor = new Array(W * H).fill(null), tipo = new Uint8Array(W * H), esp = new Float32Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let ki = -1; for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const k2 = (y * 2 + dy) * A.w + x * 2 + dx; if (A.cor[k2] && (ki < 0 || (A.tipo[k2] === 1 && A.tipo[ki] !== 1))) ki = k2; } if (ki >= 0) { const o = y * W + x; cor[o] = A.cor[ki]; tipo[o] = A.tipo[ki]; esp[o] = A.esp[ki]; } }
      return Object.assign({}, A, { w: W, h: H, cor, tipo, esp, K: A.K / 2, cx: A.cx / 2, cy: A.cy / 2 });
    }
    function tickLoja(dt) { const L = P.loja; if (!L) return; L.t += dt; tickClientes(dt); for (const f of L.peixes) { const u = Math.sin(L.t * f.v + f.f); f.m.position.set(f.x, f.y + Math.sin(L.t * 1.3 + f.f) * 0.03, f.z0 + u * f.a); f.m.rotation.y = Math.cos(L.t * f.v + f.f) > 0 ? -Math.PI / 2 : Math.PI / 2; } }

    // ---------------------------------------------------------------- a cena (um grupo só, longe da maquete do mapa)
    function montar() {
      desmontar();
      const A = C.M.apiInt, set = new THREE.Group(), d = C.dd(), noite = d.hora >= 18.6 || d.hora < 5.6, g = new A.Geo(), rs = (() => { let a = 77; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })();
      const nt = (c) => (noite ? mis(c, '#0c1424', 0.62) : c), luz = (c) => (noite ? c : mis(c, '#8a8a80', 0.5));
      set.position.set(X0, 0, 0); C.M.mapa.grupoPai.add(set); C.M.mapa.raiz.visible = false; P.set = set; P.noite = noite; P.A = A;
      C.fundoCena(noite ? '#0c1a2c' : '#8fd0f0');
      agua(g, nt);
      // a costa (ao norte): a areia, o calçadão, as palmeiras e os prédios da cidade lá atrás
      g.box(1400, 0.5, 14, nt('#ecdca8'), 0, -0.45, -47); cidade(g, rs, nt, noite, luz, set);
      const palma = (x, z, h) => { g.box(0.22, h, 0.22, nt('#8a6a44'), x, 0, z); for (const [dx, dz] of [[0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]]) g.box(dx ? 1.3 : 0.4, 0.1, dz ? 1.3 : 0.4, nt('#3f8a3a'), x + dx, h - 0.05 - 0.12, z + dz); g.box(0.5, 0.2, 0.5, nt('#4f9a3f'), x, h, z); };
      for (const [x, z, h] of [[-16, -45, 3.4], [-11, -49, 3.0], [9, -47, 3.6], [15, -44.5, 3.0], [24, -48, 3.3], [-27, -47, 3.2], [36, -46, 3.0], [-40, -48, 3.5]]) palma(x, z, h);
      for (const [x, c] of [[-20, '#c8352b'], [19, '#2a64b8'], [30, '#f2c230']]) { g.box(0.08, 1.9, 0.08, nt('#f4f4f0'), x, 0.05, -45.5); g.box(2.2, 0.12, 2.2, nt(c), x, 1.9, -45.5); g.box(1.6, 0.06, 0.7, nt('#f4f4f0'), x + 0.2, 0.06, -44.6); }   // guarda-sóis e toalhas
      // a LOJINHA do píer: casinha azul e branca, toldo listrado, balcão para fora, caixotes de peixe e o letreiro
      { const x = -6.2, z = -44.6; g.box(3.6, 0.9, 2.8, nt('#3f7ab0'), x, 0.05, z); g.box(3.6, 1.5, 2.8, nt('#eef4f6'), x, 0.95, z); g.box(4.2, 0.22, 3.4, nt('#2a5a8a'), x, 2.45, z); g.box(3.0, 0.5, 2.2, nt('#3f7ab0'), x, 2.67, z);
        g.box(1.7, 0.9, 0.06, noite ? '#f2d860' : '#2a3a4a', x - 0.5, 1.15, z + 1.41); g.box(1.9, 0.1, 0.4, nt('#8a5a2b'), x - 0.5, 1.05, z + 1.55); g.box(0.8, 1.7, 0.06, nt('#8a5a2b'), x + 1.1, 0.05, z + 1.41);
        for (let i = 0; i < 6; i++) g.box(0.6, 0.06, 0.9, nt(i % 2 ? '#f4f4f0' : '#c8352b'), x - 1.5 + i * 0.6, 2.3 - 0.0, z + 1.8);
        g.box(0.7, 0.4, 0.5, nt('#b89a70'), x - 2.4, 0.05, z + 1.9); g.box(0.6, 0.1, 0.4, nt('#8ab8d0'), x - 2.4, 0.45, z + 1.9); g.box(0.6, 0.5, 0.6, nt('#f4f4f0'), x + 2.4, 0.05, z + 1.8); g.box(0.62, 0.08, 0.62, nt('#2a64b8'), x + 2.4, 0.55, z + 1.8);
        for (let i = 0; i < 3; i++) g.box(0.04, 1.7, 0.04, nt(['#c8352b', '#f2c230', '#3a7a5a'][i]), x + 1.85 + i * 0.16, 0.05, z + 1.5);
        try { const tx = api.texLetreiro(T(TX.letreiro), '#1f3a6a', '#f4f4f0', 3.2, 0.5), pl = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.5), new THREE.MeshBasicMaterial({ map: tx })); pl.position.set(x, 2.95, z + 1.12); set.add(pl); } catch (e) { /* sem letreiro */ } }
      // o PÍER: tabuado, estacas, o poste de luz na ponta e o isopor
      g.box(2.4, 0.14, 13.4, nt('#b89a70'), 0, -0.14, -34.7); for (let z = -41; z < -28.2; z += 0.7) g.box(2.4, 0.012, 0.05, nt('#8a6e4a'), 0, 0, z);
      for (let z = -40; z <= -28.4; z += 2.9) for (const sx of [-1.12, 1.12]) g.box(0.22, 1.5, 0.22, nt('#6a4428'), sx, -1.2, z);
      g.box(0.1, 2.4, 0.1, nt('#3a3a40'), 1.08, 0, -31.6); g.box(0.36, 0.2, 0.36, luz('#f2e8a0'), 1.08, 2.4, -31.6); g.box(0.5, 0.34, 0.36, nt('#f4f4f0'), -0.8, 0, -30.4); g.box(0.52, 0.07, 0.38, nt('#c8352b'), -0.8, 0.34, -30.4);
      for (const sx of [-1.15, 1.15]) for (let z = -40.5; z < -29; z += 2.9) { g.box(0.06, 0.8, 0.06, nt('#6a4428'), sx, 0, z); } for (const sx of [-1.15, 1.15]) g.box(0.05, 0.05, 11.6, nt('#d8d0c0'), sx, 0.78, -34.7);
      // as pedras (com espuma em volta), o farol, o banco de areia, as boias e o naufrágio
      ROCHAS.forEach(([x, z, r], i) => { if (i === ROCHAS.length - 1) return; const n = 4 + (i % 2); for (let k = 0; k < n; k++) { const a = k / n * 6.283 + i, rr = r * (0.45 + rs() * 0.35), h = 0.5 + rs() * (i % 3 === 0 ? 1.9 : 1.1), px = x + Math.cos(a) * r * 0.45, pz = z + Math.sin(a) * r * 0.45; g.box(rr * 1.5, h + 0.5, rr * 1.4, nt(['#6a6e74', '#7a7e84', '#5a5e66'][k % 3]), px, Y_AGUA - 0.5, pz); g.box(rr * 1.1, 0.12, rr * 1.0, nt('#8e9298'), px, Y_AGUA + h, pz); }
        if (i % 3 === 1) { g.box(0.26, 0.16, 0.14, nt('#f4f4f0'), x, Y_AGUA + 1.75, z); g.box(0.08, 0.08, 0.1, nt('#f2a020'), x + 0.16, Y_AGUA + 1.84, z); } });
      { const [x, z] = ROCHAS[2]; for (let k = 0; k < 5; k++) g.box(1.3 - k * 0.1, 1.0, 1.3 - k * 0.1, nt(k % 2 ? '#c8352b' : '#f4f4f0'), x, 1.4 + k, z); g.box(1.5, 0.14, 1.5, nt('#3a3a40'), x, 6.4, z); g.box(0.8, 0.7, 0.8, luz('#f8ec9a'), x, 6.54, z); g.box(1.1, 0.3, 1.1, nt('#c8352b'), x, 7.24, z); }
      { const { x, z, r } = BANCO; g.box(r * 1.5, 0.3, r * 1.1, nt('#ecdca8'), x, Y_AGUA - 0.14, z); g.box(r * 1.0, 0.32, r * 1.6, nt('#e4d49c'), x, Y_AGUA - 0.14, z); g.box(r * 0.9, 0.12, r * 0.8, nt('#f2e4b4'), x, Y_AGUA + 0.16, z); palma(x - 0.6, z + 0.3, 3.2); g.box(0.9, 0.3, 0.5, nt('#8a5a2b'), x + 1.6, Y_AGUA + 0.26, z - 0.8); g.box(0.3, 0.06, 0.3, nt('#e86a4a'), x - 1.8, Y_AGUA + 0.28, z - 1.2); }
      { const [x, z] = ROCHAS[ROCHAS.length - 1]; g.box(3.2, 0.9, 1.1, nt('#5a3e28'), x, Y_AGUA - 0.5, z); g.box(1.2, 0.7, 0.9, nt('#6a4a30'), x + 1.3, Y_AGUA + 0.1, z); g.box(0.14, 3.0, 0.14, nt('#4a3220'), x - 0.4, Y_AGUA + 0.2, z); g.box(1.4, 0.1, 0.1, nt('#4a3220'), x - 0.4, Y_AGUA + 2.4, z); g.box(0.9, 0.7, 0.03, nt('#d8d0c0'), x - 0.4, Y_AGUA + 1.6, z + 0.05); }
      coisasDoMar(g, nt, luz); P.boias = montarBoias(A, nt, luz, set);   // (8.0.12) as boias de sinalização e de armadilha: malha própria (balançam quando o barco passa)
      // longe: as ilhas, o resto da costa e as nuvens.
      // (8.1.15, pedido do Herick: "na pesca na marina dá para ver um bloco gigante onde a água acaba") as ilhas eram três caixas verdes de até 60 m
      //   paradas no fim da água, e a praia acabava num risco reto. Agora são ilhas de verdade (a praia, a mata em degraus tortos, o pico de pedra, os
      //   coqueiros e, em duas, casinhas), mais longe; a costa segue com morros até sumir; e o mar vira céu na névoa, sem corte
      const nv = (c, k) => mis(nt(c), noite ? '#0c1a2c' : '#8fd0f0', k);   // a cor já meio lavada pela distância
      const ilha = (cx, cz, R, H, sem, casas) => { let q = sem; const r = () => { q = (q * 1664525 + 1013904223) >>> 0; return q / 4294967296; }, VD = ['#4f8a4a', '#5a9a52', '#457d44', '#68a45a'];
        const mancha = (rx, rz, y, h, c, n) => { for (let k = 0; k < n; k++) { const f = (k + 0.5) / n * 2 - 1, larg = Math.sqrt(1 - f * f) * (0.86 + r() * 0.22); g.box(rx * 2 / n + 0.4, h * (0.8 + r() * 0.35), rz * 2 * larg, nv(c, 0.12), cx + f * rx, y, cz + (r() - 0.5) * rz * 0.14); } };   // (um degrau em fatias: a borda fica torta, nunca uma caixa)
        mancha(R * 1.12, R * 0.6, Y_AGUA - 0.3, 0.9, '#ecdca8', 11);
        const N = 5; for (let i = 0; i < N; i++) { const f = 1 - i / N; mancha(R * f * 0.98, R * 0.5 * f, Y_AGUA + 0.3 + H * 0.78 * i / N, H * 0.78 / N + 0.3, VD[i % 4], Math.max(3, 9 - i)); }
        for (let i = 0; i < 4; i++) g.box(R * (0.24 - i * 0.05), H * 0.12, R * (0.2 - i * 0.04), nv(i % 2 ? '#8a8e86' : '#7a7e78', 0.14), cx + (r() - 0.5) * R * 0.06, Y_AGUA + 0.3 + H * (0.74 + i * 0.09), cz + (r() - 0.5) * R * 0.05);   // o pico de pedra
        for (let i = 0; i < 16; i++) { const a = r() * 6.283, k = 0.3 + r() * 0.6, x = cx + Math.cos(a) * R * k, z = cz + Math.sin(a) * R * 0.48 * k, y = Y_AGUA + 0.3 + H * 0.78 * (1 - k) * 0.95, t = 1.6 + r() * 2.2; g.box(t, t * 0.8, t, nv(VD[(i + 1) % 4], 0.1), x, y, z); g.box(t * 0.6, t * 0.5, t * 0.6, nv('#74b062', 0.1), x, y + t * 0.8, z); }   // as copas
        for (let i = 0; i < 6; i++) { const a = i * 1.05 + r(), x = cx + Math.cos(a) * R * 1.0, z = cz + Math.sin(a) * R * 0.54, h = 4 + r() * 2.4; g.box(0.4, h, 0.4, nv('#8a6a44', 0.1), x, 0, z); g.box(3.2, 0.3, 0.8, nv('#3f8a3a', 0.1), x, h, z); g.box(0.8, 0.3, 3.2, nv('#3f8a3a', 0.1), x, h, z); }   // os coqueiros
        if (casas) for (let i = 0; i < 9; i++) { const x = cx + (i - 4) * R * 0.17, z = cz + (cz > 0 ? -1 : 1) * R * (0.42 + r() * 0.08), y = Y_AGUA + 0.4 + r() * H * 0.12; g.box(2.6, 2.2, 2.4, nv(['#f4f4f0', '#f2d890', '#e8a07a', '#c8e0e8'][i % 4], 0.12), x, y, z); g.box(3.0, 0.5, 2.8, nv('#b0583a', 0.12), x, y + 2.2, z); if (noite && i % 2) g.box(0.7, 0.8, 0.1, '#f2d860', x, y + 0.7, z + (cz > 0 ? -1.25 : 1.25)); }
      };
      ilha(-150, 232, 34, 17, 11, true); ilha(118, 262, 25, 12, 29, false); ilha(255, 96, 28, 15, 47, true); ilha(-262, 74, 24, 11, 83, false); ilha(20, 330, 19, 8, 61, false); ilha(196, 236, 9, 5, 97, false);
      for (const sx of [-1, 1]) { let q = sx > 0 ? 515 : 303; const r = () => { q = (q * 1664525 + 1013904223) >>> 0; return q / 4294967296; };   // a costa depois da cidade: mata baixa e morros encostados uns nos outros, cada vez mais lavados
        for (let x = 196; x < 640; x += 9 + r() * 7) { const k = Math.min(0.7, (x - 196) / 500 + 0.12), h = 5 + r() * 9 + (Math.sin(x * 0.021 + sx) + 1) * 11, w = 20 + r() * 12; for (let i = 0; i < 4; i++) g.box(w * (1 - i * 0.2), h * 0.3, 16 - i * 2, nv(['#457d44', '#4f8a4a', '#5a9a52', '#68a45a'][i], k), sx * x + (r() - 0.5) * 4, 0.05 + i * h * 0.27, -64 - r() * 5 - i * 3); }
        for (let x = 175; x < 420; x += 7 + r() * 6) { const h = 4 + r() * 2, k = Math.min(0.6, (x - 150) / 480); g.box(0.4, h, 0.4, nv('#8a6a44', k), sx * x, 0, -47 - r() * 5); g.box(3, 0.3, 0.8, nv('#3f8a3a', k), sx * x, h, -49); g.box(0.8, 0.3, 3, nv('#3f8a3a', k), sx * x, h, -49); } }
      const gNv = new A.Geo();
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + 0.3, R = 380, cw = 34 + (i * 7 % 5) * 9, cx = Math.sin(a) * R, cz = Math.cos(a) * R, cy = 44 + (i % 4) * 17, ux = Math.cos(a), uz = -Math.sin(a), cc = noite ? '#1c2a40' : '#f6fafd', cs = noite ? '#17243a' : '#dfeaf2';   // (8.1.15) as nuvens: camadas redondas de frente para o mar (só a face da frente: vista de baixo a caixa virava uma tábua cinza)
        const pl = (o, y, w, h, c, e) => { const f = 1 - e * 0.004, x = cx * f, z = cz * f, q = [[x + ux * (o - w / 2), y, z + uz * (o - w / 2)], [x + ux * (o + w / 2), y, z + uz * (o + w / 2)], [x + ux * (o + w / 2), y + h, z + uz * (o + w / 2)], [x + ux * (o - w / 2), y + h, z + uz * (o - w / 2)]]; gNv.quad(q[0], q[1], q[2], q[3], c, [-cx / R, 0.0, -cz / R]); };
        pl(0, cy, cw, 4, cs, 0); pl(cw * 0.04, cy + 3, cw * 0.78, 5, cc, 1); pl(-cw * 0.16, cy + 7, cw * 0.36, 5, cc, 2); pl(cw * 0.17, cy + 7, cw * 0.26, 3.4, cc, 2); }
      set.add(new THREE.Mesh(gNv.malha(null).geometry, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })));   // (sem luz: a nuvem é branca de qualquer lado)
      set.add(g.malha(A.MAT));
      // o veleiro lá longe (anda devagar)
      { const v = new A.Geo(); v.box(3.2, 0.5, 1.0, nt('#f4f4f0'), 0, Y_AGUA - 0.1, 0); v.box(0.1, 3.6, 0.1, nt('#6a4428'), 0.2, Y_AGUA + 0.4, 0); v.box(1.5, 2.6, 0.04, nt('#f4ecd8'), -0.6, Y_AGUA + 1.0, 0); v.box(0.9, 1.8, 0.04, nt('#e86a4a'), 0.8, Y_AGUA + 1.0, 0); const m = v.malha(A.MAT); m.position.set(-60, 0, 78); set.add(m); P.veleiro = m; }
      // o BARCO do jogador (8.0.1: o modelo detalhado, geoBarco) e, quando ele está amarrado no píer, as defensas e os cabos
      { const m = geoBarco(A, nt).malha(A.MAT), grp = new THREE.Group(); grp.rotation.order = 'YXZ'; m.scale.set(ESC_B, 1, ESC_B); grp.add(m); set.add(grp); P.barco = grp; grp.visible = !!C.mt().barco; posBarco(DOCA.x, DOCA.z, SUL);
        const at = geoAtraque(A, nt, DOCA.x, DOCA.z).malha(A.MAT); at.visible = grp.visible; set.add(at); P.atraque = at; }
      criarBarcosNpc(set, A, nt);                                          // (8.0.7) os dois barquinhos dos outros pescadores
      // o navio cargueiro no horizonte e, à noite, o facho do farol girando
      { const nv = navio(A, nt); nv.position.set(-120, 0, 150); set.add(nv); P.navio = nv; }
      if (noite) { const [fx, fz] = ROCHAS[2], gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 34, -2.5, -3, 34, -2.5, 3, 0, 0, 0, -34, -2.5, 3, -34, -2.5, -3], 3)); const fa = new THREE.Mesh(gf, new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); fa.position.set(fx, 6.9, fz); set.add(fa); P.facho = fa; }
      criarVivo(set, nt, noite);
      // os efeitos que se repetem (poucos objetos, reaproveitados): anéis, gotas e a esteira do barco
      const matB = (op) => new THREE.MeshBasicMaterial({ color: noite ? 0x9ab0c8 : 0xffffff, transparent: true, opacity: op, depthWrite: false });
      P.geoAnel = new THREE.RingGeometry(0.82, 1, 18); P.geoGota = new THREE.BoxGeometry(0.08, 0.08, 0.08); P.geoEst = new THREE.PlaneGeometry(1, 1);
      P.aneis = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(P.geoAnel, matB(0)); m.rotation.x = -Math.PI / 2; m.visible = false; set.add(m); P.aneis.push({ m, t: 9, dur: 1, tam: 1 }); }
      P.gotas = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(P.geoGota, matB(0.9)); m.visible = false; set.add(m); P.gotas.push({ m, t: 9 }); }
      P.esteira = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(P.geoEst, matB(0)); m.rotation.x = -Math.PI / 2; m.visible = false; set.add(m); P.esteira.push({ m, t: 9 }); }
      // o cardume: os peixinhos que pulam e a placa
      { const grp = new THREE.Group(), gp = new A.Geo(); gp.box(0.34, 0.12, 0.05, '#c8d4dc', 0, -0.06, 0); gp.box(0.12, 0.16, 0.04, '#8aa0b0', -0.2, -0.08, 0); gp.box(0.05, 0.05, 0.06, '#1c1c1f', 0.1, 0, 0); P.geoPx = gp.malha(A.MAT).geometry;
        const px = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(P.geoPx, A.MAT); m.scale.setScalar(1.8); grp.add(m); px.push({ m, f: i * 0.9, a: i * 0.9, r: 0.6 + (i % 3) * 0.7 }); }
        let placa = null; try { const tx = api.texLetreiro(T(TX.cardume), '#f2c230', '#14202e', 4.4, 0.9); placa = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false, transparent: true })); placa.renderOrder = 5; grp.add(placa); } catch (e) { /* sem placa */ }
        grp.visible = false; set.add(grp); P.cardume = { grp, px, placa, vivo: false, x: 0, z: 0, t: 0 }; }
      // a boia e a linha
      { const bo = new A.Geo(); bo.box(0.12, 0.1, 0.12, '#c8352b', 0, 0, 0); bo.box(0.12, 0.08, 0.12, '#f4f4f0', 0, -0.08, 0); bo.box(0.03, 0.14, 0.03, '#1c1c1f', 0, 0.1, 0); const m = bo.malha(A.MAT); m.scale.setScalar(2.2); m.visible = false; set.add(m); P.boia = m;
        const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(10 * 3), 3)); const ln = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: noite ? 0x8a94a4 : 0xf4f4f0 })); ln.frustumCulled = false; ln.visible = false; set.add(ln); P.linha = ln; }
      // (8.0.5) a MIRA: pontinhos na água até onde a isca vai cair e o anel do alvo (amarelo na água, vermelho fora dela)
      { const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.BufferAttribute(new Float32Array(10 * 6 * 3), 3));   // os 10 pontinhos numa malha só (1 chamada de desenho)
        const pts = new THREE.Mesh(gp, new THREE.MeshBasicMaterial({ color: 0xf2c230, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide })); pts.frustumCulled = false; pts.visible = false; pts.renderOrder = 3; set.add(pts);
        const ra = new THREE.Mesh(new THREE.RingGeometry(0.6, 1, 24), new THREE.MeshBasicMaterial({ color: 0xf2c230, transparent: true, opacity: 0.9, depthWrite: false, depthTest: false, side: THREE.DoubleSide })); ra.rotation.x = -Math.PI / 2; ra.visible = false; ra.renderOrder = 3; set.add(ra);
        P.mira = { pts, ra }; }
      P.cam = { px: X0, py: 3, pz: -20, tx: X0, ty: 0.5, tz: 0 }; api.camCena(P.cam);
      // (8.0.5) a câmera e a névoa de longe: dentro dos lugares a cidade não mexe no "fim" da câmera, que ficava com o valor da rua
      //   (às vezes 90 m) e cortava os morros e as serras do fundo conforme o ângulo. Aqui vale 760 m e a névoa só bem longe, na cor do céu.
      try { if (typeof camera !== 'undefined' && camera) { P.far0 = camera.far; camera.far = 760; camera.updateProjectionMatrix(); } if (typeof scene !== 'undefined' && scene.fog) { P.fog0 = { c: scene.fog.color.getHex(), n: scene.fog.near, f: scene.fog.far }; scene.fog.color.set(noite ? '#0c1a2c' : '#8fd0f0'); scene.fog.near = 170;   /* (8.1.15) a mesma cor do céu, e mais perto: o mar vira céu sem um risco no fim */ scene.fog.far = 900; } } catch (e) { /* sem câmera */ }
      // (8.0.5) a música: a da cidade pausa e entra a bossa da marina
      try { if (typeof Musica !== 'undefined' && Musica.tocando) { P.musAntes = Musica.estilo || P.musAntes; Musica.parar(); } } catch (e) { /* sem música */ }
      MusicaMar.ambiente(true);
    }
    const DOCA = { x: 2.55, z: -30.2 };                                   // (8.0.7) um pouco mais longe do píer: o casco ficou mais largo · (8.0.12) mais ainda (o costado a uns 20 cm do píer)
    const PILOTO = { x: -0.98 * ESC_B, z: -0.26 * ESC_B };                               // onde o jogador fica no leme (local do barco: atrás do volante)
    const poseLeme = (A2, m2) => { if (!m2 || !m2.bracoD) return; m2.bracoD.rotation.z = 0.62; m2.bracoD.rotation.x = 0.2; usarCotovelo(m2.bracoD, 0, 0.85); m2.bracoE.rotation.z = 0.62; m2.bracoE.rotation.x = -0.2; usarCotovelo(m2.bracoE, 0, 0.85); };
    function voltarMusica() { const m = P.musAntes; P.musAntes = null; try { if (m && typeof Musica !== 'undefined' && S() && S().ativo !== false) Musica.tocar(m); } catch (e) { /* sem música */ } }
    function posBarco(x, z, yaw) { const b = P.barco; if (!b) return; b.userData.x = x; b.userData.z = z; b.userData.yaw = yaw; b.position.set(x, 0, z); b.rotation.y = yaw; }
    function desmontar() {
      tirarParMar(); fecharHud(); tirarTrofeu(); tirarSolta(); const set = P.set; P.F = null; P.N = null; P.modo = null; P.boias = null; if (!set) return; P.set = null;
      tirarVara(); const J = S().jog; if (J) { J.poseFn = null; J.y = 0; }
      const MAT = P.A && P.A.MAT;
      set.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== MAT && o.material.dispose) { if (o.material.map) o.material.map.dispose(); if (o.material.emissiveMap) o.material.emissiveMap.dispose(); o.material.dispose(); } });
      if (set.parent) set.parent.remove(set); for (const gq of P.geos.values()) gq.dispose(); P.geos.clear();
      C.fundoCena(null); try { api.camCena(null); } catch (e) { S().camCena = null; }
      try { if (P.far0 != null && typeof camera !== 'undefined') { camera.far = P.far0; camera.updateProjectionMatrix(); } if (P.fog0 && typeof scene !== 'undefined' && scene.fog) { scene.fog.color.setHex(P.fog0.c); scene.fog.near = P.fog0.n; scene.fog.far = P.fog0.f; } } catch (e) { /* sem câmera */ } P.far0 = null; P.fog0 = null;
      if (!P.indoLoja) { MusicaMar.parar(); voltarMusica(); }
      P.barco = P.boia = P.linha = P.cardume = P.veleiro = P.trofeu = P.vivo = P.navio = P.facho = P.atraque = P.mira = P.npcB = null; P.aneis = P.gotas = P.esteira = []; P.bate = 0; P.tBate = 0;
    }
    // ---- efeitos
    function anel(x, z, tam, dur) { let a = P.aneis[0]; for (const q of P.aneis) if (q.t > a.t) a = q; if (!a) return; a.t = 0; a.dur = dur || 1; a.tam = tam || 0.6; a.m.position.set(x, Y_AGUA + 0.02, z); a.m.visible = true; }
    function respingo(x, z, n, forca) { let k = 0; for (const q of P.gotas) { if (k >= n) break; if (q.t < 0.7) continue; q.t = 0; q.x = x; q.z = z; q.y = Y_AGUA; const a = Math.random() * 6.283, v = (0.6 + Math.random()) * (forca || 1); q.vx = Math.cos(a) * v; q.vz = Math.sin(a) * v; q.vy = 2 + Math.random() * 2 * (forca || 1); q.m.visible = true; k++; } anel(x, z, 0.5 + 0.3 * (forca || 1), 0.9); }
    function tickFx(dt) {
      for (const a of P.aneis) { if (!a.m.visible) continue; a.t += dt; const u = a.t / a.dur; if (u >= 1) { a.m.visible = false; a.t = 9; continue; } const s = a.tam * (0.4 + u * 1.6); a.m.scale.set(s, s, s); a.m.material.opacity = 0.7 * (1 - u); }
      for (const q of P.gotas) { if (!q.m.visible) continue; q.t += dt; q.vy -= 9 * dt; q.x += q.vx * dt; q.z += q.vz * dt; q.y += q.vy * dt; if (q.y < Y_AGUA - 0.05) { q.m.visible = false; q.t = 9; continue; } q.m.position.set(q.x, q.y, q.z); }
      for (const e of P.esteira) { if (!e.m.visible) continue; e.t += dt; const u = e.t / 1.6; if (u >= 1) { e.m.visible = false; continue; } const s = 0.5 + u * 1.3; e.m.scale.set(s, s, s); e.m.material.opacity = 0.55 * (1 - u); }
      if (P.veleiro) { P.veleiro.position.x += dt * 0.5; if (P.veleiro.position.x > 80) P.veleiro.position.x = -80; P.veleiro.position.y = Math.sin(P.t * 0.9) * 0.05; }
      if (P.barco) { const v = P.N ? P.N.v : 0; P.barco.position.y = Math.sin(P.t * 1.7) * 0.025; P.barco.rotation.x = Math.sin(P.t * 1.3) * 0.025; P.barco.rotation.z = Math.sin(P.t * 1.7 + 0.8) * 0.015 + v * 0.008 + Math.sin(P.t * 19) * 0.09 * (P.bate || 0); P.barco.rotation.x += Math.sin(P.t * 23) * 0.05 * (P.bate || 0); }   /* balança de lado, e a proa sobe um pouco com velocidade */
      if (P.navio) { P.navio.position.x += dt * 1.1; if (P.navio.position.x > 160) P.navio.position.x = -160; }
      if (P.facho) P.facho.rotation.y += dt * 0.7;
      tickSolta(dt);
    }
    // ---- o cardume (só de barco): nasce a uns 15 a 30 m, fica uns 22 s; enquanto se pesca nele, não some
    function tickCardume(dt) {
      const c = P.cardume, N = P.N; if (!c || !N) return;
      const pescandoNele = !!P.F && Math.hypot(P.F.ox - c.x, P.F.oz - c.z) < 9; if (pescandoNele) c.tP += dt;
      if (!c.vivo) { if (P.F || C.dd().hora >= H_BARCO) return; if ((P.tCard -= dt) > 0) return;
        for (let k = 0; k < 12; k++) { const a = Math.random() * 6.283, r = 14 + Math.random() * 15, x = clamp(N.x + Math.cos(a) * r, LIM.x0 + 4, LIM.x1 - 4), z = clamp(N.z + Math.sin(a) * r, -20, LIM.z1 - 4); if (naPedra(x, z, 7) || prof(x, z) < 0.24) continue; c.vivo = true; c.x = x; c.z = z; c.t = 0; c.tP = 0; c.grp.position.set(x, 0, z); c.grp.visible = true; recado(T(TX.rCardume), 3); try { api.som(); } catch (e) { /* sem som */ } break; }
        if (!c.vivo) P.tCard = 3; return; }
      if (!pescandoNele) c.t += dt; else if (c.tP > 45) c.t = Math.max(c.t, 20) + dt; if (c.t > 22) { c.vivo = false; c.grp.visible = false; P.tCard = rnd(16, 30); return; }
      const some = c.t > 20 ? 1 - (c.t - 20) / 2 : Math.min(1, c.t / 0.6);
      for (const p of c.px) { const u = ((P.t * 0.9 + p.f) % 1.6) / 0.8; if (u > 1) { p.m.visible = false; if (!p.novo) { p.novo = true; p.a = Math.random() * 6.283; p.r = 0.5 + Math.random() * 2.2; } continue; }
        if (p.novo) { p.novo = false; anel(c.x + Math.cos(p.a) * p.r, c.z + Math.sin(p.a) * p.r, 0.35, 0.8); }
        const dx = Math.cos(p.a + 1.2), dz = Math.sin(p.a + 1.2); p.m.visible = some > 0.3; p.m.position.set(Math.cos(p.a) * p.r + dx * (u - 0.5) * 1.1, Y_AGUA + Math.sin(u * Math.PI) * 1.3, Math.sin(p.a) * p.r + dz * (u - 0.5) * 1.1); p.m.rotation.set(0, -Math.atan2(dz, dx), (0.5 - u) * 2.2); }
      if (c.placa) { const u = c.t / 6; c.placa.visible = P.modo === 'leme' && u < 1; c.placa.position.set(0, 1.5 + suave(u * 2.5) * 2.4 + u * 1.2, 0); c.placa.material.opacity = u > 0.7 ? (1 - u) / 0.3 : 1; const s = (1 + 0.08 * Math.sin(P.t * 6)) * Math.min(1, c.t / 0.4) * 1.7;   /* a placa sobe e some; os peixinhos continuam pulando */ c.placa.scale.set(4.4 * s, 0.9 * s, 1); }
    }
    const noCardume = (x, z) => { const c = P.cardume; return !!(c && c.vivo && Math.hypot(x - c.x, z - c.z) < 7.5); };

    // ---------------------------------------------------------------- a vara (o mesmo desenho do lago, com as cores do mar), na mão direita
    function criarVara(v) {
      const V = VARAS[v], A = P.A, raiz = new THREE.Group(), segs = [], Ls = (V.L - 0.45) / 3; let pai = raiz;
      for (let k = 0; k < 4; k++) {
        const g = new THREE.Group(), G = new A.Geo();
        if (k === 0) { G.box(0.05, 0.45, 0.05, V.cores[1], 0, -0.2, 0); G.box(0.032, Ls, 0.032, V.cores[0], 0, 0.25, 0); if (V.molinete) { G.box(0.03, 0.08, 0.03, '#8a8a90', 0.05, -0.02, 0); G.box(0.07, 0.07, 0.09, V.cores[2], 0.1, -0.05, 0); G.box(0.02, 0.05, 0.05, '#d8d8d8', 0.1, -0.03, 0.06); } }
        else G.box([0.032, 0.025, 0.018][k - 1], Ls, [0.032, 0.025, 0.018][k - 1], V.cores[0], 0, 0, 0);
        G.box(0.02, 0.02, 0.035, V.cores[2], 0, (k === 0 ? 0.25 : 0) + Ls * 0.5, 0);
        g.add(G.malha(A.MAT)); g.position.y = k === 0 ? 0 : (k === 1 ? 0.25 + Ls : Ls); pai.add(g); segs.push(g); pai = g;
      }
      const ponta = new THREE.Object3D(); ponta.position.y = Ls; pai.add(ponta); return { raiz, segs, ponta, v };
    }
    function porVara() { tirarVara(); const s = sv(), J = S().jog; if (s.vara == null || !J || !J.m || !J.m.bracoD || !J.m.bracoD.cotovelo) return; const Vr = criarVara(s.vara); Vr.raiz.position.set(0, -0.27, 0); Vr.raiz.rotation.set(0, 0, -2.47); J.m.bracoD.cotovelo.add(Vr.raiz); P.vara = Vr; }
    function tirarVara() { const Vr = P.vara; P.vara = null; if (!Vr) return; if (Vr.raiz.parent) Vr.raiz.parent.remove(Vr.raiz); Vr.raiz.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    const V3 = new THREE.Vector3();
    function pontaVara() { const Vr = P.vara, F = P.F; if (!Vr || !P.set) return { x: F ? F.ox : 0, y: 2, z: F ? F.oz : 0 }; Vr.ponta.updateWorldMatrix(true, false); Vr.ponta.getWorldPosition(V3); P.set.worldToLocal(V3); return { x: V3.x, y: V3.y, z: V3.z }; }
    function malhaPeixe(i, kg) { let g = P.geos.get(i); if (!g) { g = AR.geoDeArte(com(() => AR.artePeixe(i))); P.geos.set(i, g); } const m = new THREE.Mesh(g, P.A.MAT), Lr = com(() => AR.comprimentoDe(i, kg)); m.scale.setScalar(clamp(Lr, 0.8, 1.3)); m.userData.deCima = PEIXES[i].f.t === 'r'; return m; }

    // ---------------------------------------------------------------- a tela: o painel (loja, catálogo, caixa) e os controles da pescaria
    function css() {
      if (P.css || document.getElementById('pmCss')) { P.css = true; return; } P.css = true;
      const st = document.createElement('style'); st.id = 'pmCss';
      st.textContent = '#pmP{position:fixed;inset:0;z-index:18;display:flex;flex-direction:column;background:rgba(8,10,16,.66);padding:calc(8px + env(safe-area-inset-top,0px)) max(10px,env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(10px,env(safe-area-inset-left,0px));box-sizing:border-box;font:600 13px/1.35 var(--font-body,sans-serif);color:#f4f4ec}'
        + '#pmP .cx{margin:auto;background:#14202e;border:3px solid #f2c230;width:min(640px,100%);max-height:100%;min-height:0;display:flex;flex-direction:column;box-sizing:border-box;box-shadow:0 6px 0 rgba(0,0,0,.45)}'
        + '#pmP .tp{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:2px solid #2c4460}#pmP h3{margin:0;flex:1;min-width:0;font:700 15px/1.2 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;color:#f2c230}'
        + '#pmP .gr{font:700 12px/1.2 var(--font-display,monospace);color:#f4f4ec;white-space:nowrap}#pmP button{font:700 13px/1.2 var(--font-display,monospace);min-height:44px;padding:6px 10px;background:#22364c;color:#f4f4ec;border:2px solid #3c5a7c;cursor:pointer}#pmP button.pri{background:#f2c230;color:#14202e;border-color:#b88a10}#pmP button:disabled{opacity:.45;cursor:default}'
        + '#pmP .abas{display:flex;gap:4px;padding:6px 10px 0}#pmP .abas button{flex:1;min-width:0;padding:6px 4px}#pmP .abas button.on{background:#f2c230;color:#14202e;border-color:#b88a10}'
        + '#pmP .tp,#pmP .abas,#pmP .msg{flex:none}#pmP .corpo{flex:1 1 auto;min-height:60px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:8px 10px;display:flex;flex-direction:column;gap:6px}#pmP .corpo>*{flex:none}#pmP .msg{min-height:18px;padding:0 10px 8px;color:#f2c230}#pmP .msg:empty{min-height:0;padding:0}#pmP .corpo{scrollbar-width:thin;scrollbar-color:#3c5a7c transparent}'
        + '#pmP .ln{display:flex;align-items:center;gap:8px;background:#1b2c40;border:2px solid #2c4460;padding:6px 8px}#pmP .ln .ic{flex:none;width:34px;height:34px;border:2px solid #0c1420;box-sizing:border-box}#pmP .ln canvas{flex:none;width:80px;height:48px;image-rendering:pixelated;background:#22364c}'
        + '#pmP .ln canvas.ic{width:34px;height:34px;background:#22364c;border:2px solid #0c1420;box-sizing:border-box}#pmP .ln .tx{flex:1;min-width:0}#pmP .ln b{display:block;font:700 13px/1.2 var(--font-display,monospace)}#pmP .ln small{display:block;font:600 12px/1.3 var(--font-body,sans-serif);color:#d8dee6}#pmP .ln .bs{display:flex;gap:4px;flex:none}'
        + '#pmP .grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(54px,1fr));gap:4px}#pmP .cel{padding:2px;min-height:44px;background:#1b2c40;border:2px solid #2c4460;display:grid;place-items:center}#pmP .cel canvas{width:50px;height:30px;image-rendering:pixelated}#pmP .cel.on{border-color:#f2c230;background:#2a4058}'
        + '#pmP .det{background:#1b2c40;border:2px solid #2c4460;padding:8px;display:flex;gap:10px;align-items:center}#pmP .det canvas{flex:none;width:120px;height:72px;image-rendering:pixelated;background:#22364c}#pmP .det p{margin:0;white-space:pre-line}'
        + '#pmHud{position:fixed;inset:0;z-index:13;pointer-events:none;font:700 13px/1.25 var(--font-display,monospace);color:#f4f4ec;user-select:none;-webkit-user-select:none;touch-action:none}#pmHud>*{pointer-events:auto;position:absolute}'
        + '#pmHud .arr{left:0;top:0;right:0;bottom:0;cursor:grab}#pmHud .fg{left:50%;top:calc(18% + env(safe-area-inset-top,0px));transform:translateX(-50%) scale(.6);opacity:0;font:700 30px/1.1 var(--font-display,monospace);letter-spacing:.06em;text-align:center;white-space:nowrap;-webkit-text-stroke:2px #0c1420;paint-order:stroke fill;text-shadow:0 3px 0 #0c1420,3px 0 0 #0c1420,-3px 0 0 #0c1420,0 -2px 0 #0c1420,0 0 12px rgba(0,0,0,.55);pointer-events:none;transition:transform .25s,opacity .25s}#pmHud .fg.on{opacity:1;transform:translateX(-50%) scale(1)}#pmHud .fg.sai{opacity:0;transform:translateX(-50%) scale(1.25)}#pmHud .pl{left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);font:600 13px/1 var(--font-body,sans-serif);color:#f4f4ec;background:rgba(12,20,32,.72);padding:5px 10px;pointer-events:none}#pmHud .pl:empty{display:none}'
        + '#pmHud .inf{left:max(8px,env(safe-area-inset-left,0px));top:calc(8px + env(safe-area-inset-top,0px));background:rgba(12,20,32,.86);border:2px solid #3c5a7c;padding:5px 8px;max-width:46vw;pointer-events:none}#pmHud .inf b{display:block;color:#f2c230}#pmHud .inf span{display:block;font:600 12px/1.3 var(--font-body,sans-serif);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
        + '#pmHud .rec{left:50%;top:calc(52px + env(safe-area-inset-top,0px));transform:translateX(-50%);background:rgba(12,20,32,.9);border:2px solid #f2c230;padding:6px 12px;max-width:min(86vw,460px);text-align:center;pointer-events:none}#pmHud .rec:empty{display:none}#pmHud .rec.forte{font-size:20px;background:#f2c230;color:#14202e;border-color:#14202e}'
        + '#pmHud .ten{left:50%;top:calc(104px + env(safe-area-inset-top,0px));transform:translateX(-50%);width:min(78vw,340px);pointer-events:none}#pmHud .ten .b{position:relative;height:22px;background:#0c1420;border:2px solid #f4f4ec;overflow:hidden}#pmHud .ten .z{position:absolute;top:0;bottom:0;background:#4fb04a}#pmHud .ten .m{position:absolute;top:-2px;bottom:-2px;width:5px;margin-left:-2px;background:#f4f4ec;border:1px solid #0c1420}'
        + '#pmHud .ten .d{display:flex;gap:6px;margin-top:4px;align-items:center}#pmHud .ten .d i{flex:1;height:8px;background:#0c1420;border:1px solid #f4f4ec;position:relative;display:block}#pmHud .ten .d i u{position:absolute;left:0;top:0;bottom:0;display:block}#pmHud .ten .d span{font:700 12px/1 var(--font-display,monospace);min-width:44px;text-align:center;text-shadow:0 1px 0 #0c1420}'
        + '#pmHud .frc{right:calc(max(14px,env(safe-area-inset-right,0px)) + 104px);bottom:calc(20px + env(safe-area-inset-bottom,0px));width:18px;height:96px;background:#0c1420;border:2px solid #f4f4ec;pointer-events:none}#pmHud .frc u{position:absolute;left:0;right:0;bottom:0;background:#f2c230;display:block}'
        + '#pmHud button{font:700 13px/1.15 var(--font-display,monospace);min-height:44px;min-width:44px;padding:6px 10px;background:rgba(20,32,46,.92);color:#f4f4ec;border:2px solid #3c5a7c;cursor:pointer}'
        + '#pmHud .bts button{display:flex;align-items:center;gap:6px}#pmHud .bts button canvas{width:24px;height:24px;image-rendering:pixelated;flex:none}#pmHud .pr{right:max(14px,env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));width:96px;height:96px;border-radius:50%;background:#f2c230;color:#14202e;border:4px solid #14202e;font-size:14px;padding:0;box-sizing:border-box;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1;letter-spacing:0;white-space:nowrap;overflow:hidden}#pmHud .pr.lg{font-size:11px}#pmHud .pr.pisca{animation:pmPisca .28s infinite alternate}@keyframes pmPisca{from{background:#f2c230}to{background:#fff}}'
        + '#pmHud .bts{left:max(10px,env(safe-area-inset-left,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:6px;align-items:flex-start}#pmHud .bts.dir{left:auto;right:max(10px,env(safe-area-inset-right,0px));align-items:flex-end}#pmHud .bts button.pri{background:#f2c230;color:#14202e;border-color:#14202e}'
        + '#pmHud .joy{left:max(18px,env(safe-area-inset-left,0px));bottom:calc(18px + env(safe-area-inset-bottom,0px));width:128px;height:128px;border-radius:50%;background:rgba(12,20,32,.55);border:3px solid rgba(244,244,236,.8);box-sizing:border-box}#pmHud .joy i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:#f2c230;border:3px solid #14202e;box-sizing:border-box;display:block;pointer-events:none}'
        + '@media (max-width:1000px){#pmHud .rec{top:calc(74px + env(safe-area-inset-top,0px))}#pmHud .ten{top:calc(122px + env(safe-area-inset-top,0px))}}@media (max-width:700px){#pmHud .fg{font-size:22px}#pmHud .rec{top:calc(74px + env(safe-area-inset-top,0px))}#pmHud .ten{top:calc(122px + env(safe-area-inset-top,0px))}#pmHud .inf{max-width:70vw}}'
        + '@media (max-height:420px){#pmHud .bts{flex-direction:row;align-items:flex-end}#pmHud .pr{width:84px;height:84px}#pmHud .frc{height:80px;right:calc(max(14px,env(safe-area-inset-right,0px)) + 92px)}#pmHud .joy{width:108px;height:108px}}';
      document.head.appendChild(st);
    }
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
    const bt = (txt, fn, cls) => { const b = el('button', cls, txt); b.type = 'button'; b.onclick = () => { som(); fn(b); }; return b; };
    // o painel: devolve uma promessa que fecha no X (ou no fechar())
    function painel(tit, monta) {
      css(); if (P.painel) P.painel.fechar();
      return new Promise((ok) => {
        const raiz = el('div'); raiz.id = 'pmP'; const cx = el('div', 'cx'), tp = el('div', 'tp'), h = el('h3', null, tit), gr = el('span', 'gr'), abas = el('div', 'abas'), corpo = el('div', 'corpo'), msg = el('div', 'msg');
        const Pn = { raiz, corpo, abas, msg, grana: () => { gr.textContent = t(TX.voce, C.dd().fakes | 0).replace(/\d{5,}/g, (n) => n.replace(/\B(?=(\d{3})+$)/g, ' ')); }, fechar: () => { if (P.painel === Pn) P.painel = null; raiz.remove(); ok(); } };
        tp.appendChild(h); tp.appendChild(gr); tp.appendChild(bt(T(TX.fechar), () => Pn.fechar())); cx.appendChild(tp); cx.appendChild(abas); cx.appendChild(corpo); cx.appendChild(msg); raiz.appendChild(cx);
        P.painel = Pn; Pn.grana(); monta(Pn); C.raiz().appendChild(raiz);
      });
    }
    function linha(ico, nome, sub, cor) { const l = el('div', 'ln'); if (ico) l.appendChild(ico); const tx = el('div', 'tx'), b = el('b', null, nome); if (cor) b.style.color = cor; tx.appendChild(b); if (sub) tx.appendChild(el('small', null, sub)); l.appendChild(tx); const bs = el('div', 'bs'); l.appendChild(bs); l.bs = bs; return l; }
    const quad = (cor) => { const i = el('span', 'ic'); i.style.background = cor; return i; };
    const icoEl = (cv) => { const c = copia(cv); c.className = 'ic'; return c; };
    const copia = (cv) => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c; };
    const mil = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ' ');
    // ---- a LOJINHA: varas, iscas, a venda dos peixes e o barco
    function abrirLoja(aba0) {
      return painel(T(TX.oLoja), (Pn) => {
        let aba = aba0 || 0; const NOMES = [TX.aVaras, TX.aIscas, TX.aVender, TX.aBarco];
        const desenha = () => {
          const s = sv(), m = C.mt(), d = C.dd(), Cp = Pn.corpo; Cp.innerHTML = ''; Pn.abas.innerHTML = ''; Pn.grana();
          NOMES.forEach((n, k) => Pn.abas.appendChild(bt(T(n), () => { aba = k; Pn.msg.textContent = ''; desenha(); }, k === aba ? 'on' : '')));
          const compra = (v, feito) => { if (!C.pagar(v)) { Pn.msg.textContent = T(X('Você não tem fakes suficientes.', 'You don’t have enough fakes.', 'No tienes suficientes fakes.', 'Non hai abbastanza fakes.', 'Tu n’as pas assez de fakes.')); return; } feito(); C.gravar(); Pn.msg.textContent = ''; desenha(); };
          if (aba === 0) VARAS.forEach((V, v) => { const tem = s.varas.indexOf(v) >= 0, l = linha(icoEl(iconeVara(v)), T(V.nome), t(TX.varaSub, V.alc, String(V.res).replace('.', virg() ? ',' : '.'), String(V.rec).replace('.', virg() ? ',' : '.')));
            if (!tem) l.bs.appendChild(bt(T(TX.comprar) + ' · ' + mil(V.preco), () => compra(V.preco, () => { s.varas.push(v); s.vara = v; }), 'pri')); else if (s.vara === v) l.bs.appendChild(el('small', null, T(TX.emUso))); else l.bs.appendChild(bt(T(TX.usar), () => { s.vara = v; C.gravar(); desenha(); }));
            Cp.appendChild(l); });
          if (aba === 1) ISCAS.forEach((I, k) => { const l = linha(icoEl(iconeIsca(k)), T(I.nome), t(TX.iscaSub, k + 1, nIsca(k)));
            for (const n of [1, 10]) l.bs.appendChild(bt('+' + n + ' · ' + mil(I.preco * n), () => compra(I.preco * n, () => { s.iscas[I.id] = nIsca(k) + n; if (!nIsca(s.isca)) s.isca = k; }), n === 10 ? 'pri' : ''));
            Cp.appendChild(l); });
          if (aba === 2) {
            if (!s.caixa.length) Cp.appendChild(el('div', null, T(TX.vVazia)));
            else { const tot = valorCaixa(), l = linha(null, t(TX.vTudo, s.caixa.length), ''); l.bs.appendChild(bt(T(TX.aVender) + ' · ' + mil(tot), () => { s.caixa = []; C.mt().mar.caixa = s.caixa; C.receber(tot); C.gravar(); Pn.msg.textContent = t(TX.vOk, mil(tot)); desenha(); }, 'pri')); Cp.appendChild(l);
              s.caixa.forEach((f, q) => { const i = IDX[f.p], pe = PEIXES[i], v = preco(i, f.c), ln = linha(copia(icone(i)), T(pe.nome), T(RAR[pe.r]) + ' · ' + fmtKg(f.kg) + ' · ' + T(CLASSE[f.c]), COR_RAR[pe.r]); ln.bs.appendChild(bt(T(TX.aVender) + ' · ' + mil(v), () => { const k = sv().caixa.indexOf(f); if (k < 0) { desenha(); return; } sv().caixa.splice(k, 1); C.receber(v); C.gravar(); Pn.msg.textContent = t(TX.vOk, mil(v)); desenha(); })); Cp.appendChild(ln); }); }
          }
          if (aba === 3) { const l = linha(icoEl(iconeBarco()), T(TX.barcoNome), T(TX.barcoSub)); if (m.barco) l.bs.appendChild(el('small', null, T(TX.jaTem))); else l.bs.appendChild(bt(T(TX.comprar) + ' · ' + mil(PRECO_BARCO), () => compra(PRECO_BARCO, () => { m.barco = true; Pn.msg.textContent = T(TX.barcoOk); if (P.barco) P.barco.visible = true; if (P.atraque && !P.N) P.atraque.visible = true; if (P.loja && P.loja.placa) P.loja.placa(); }), 'pri')); Cp.appendChild(l); if (m.barco) Pn.msg.textContent = Pn.msg.textContent || ''; }
          void d;
        };
        desenha();
      });
    }
    // ---- o CATÁLOGO: os 60, com a sombra de quem ainda não foi pescado (os dados aparecem depois da primeira pescada)
    function abrirCatalogo() {
      return painel(T(TX.catTit), (Pn) => {
        let filtro = 0, sel = -1;
        const desenha = () => {
          const s = sv(), Cp = Pn.corpo; Cp.innerHTML = ''; Pn.abas.innerHTML = '';
          [TX.todos, RAR[1], RAR[2], RAR[3], RAR[4]].forEach((n, k) => Pn.abas.appendChild(bt(T(n), () => { filtro = k; desenha(); }, k === filtro ? 'on' : '')));
          const det = el('div', 'det');
          if (sel < 0) det.appendChild(el('p', null, t(TX.catN, Object.keys(s.cat).filter((k) => IDX[k] != null).length, PEIXES.length) + '\n' + T(TX.catToque)));
          else { const pe = PEIXES[sel], c = s.cat[pe.id]; det.appendChild(copia(icone(sel, !c))); const p = el('p');
            const cab = el('b', null, c ? T(pe.nome) : '???'); cab.style.color = COR_RAR[pe.r]; cab.style.display = 'block'; p.appendChild(cab);
            p.appendChild(document.createTextNode(c ? T(RAR[pe.r]) + '\n' + ondeTxt(TX.catOnde, pe) + '\n' + t(TX.catHora, horasTxt(pe.h)) + '\n' + t(TX.catIsca, T(ISCAS[pe.isca].nome)) + '\n' + t(TX.catVara, T(VARAS[pe.vara].nome)) + '\n' + t(TX.catPeso, fmtKg(pe.kg0), fmtKg(pe.kg1)) + '\n' + t(TX.catValor, preco(sel, 0), preco(sel, 1), preco(sel, 2)) + '\n' + t(TX.catRec, fmtKg(c.rec), c.n)
              : T(RAR[pe.r]) + ' · ' + T(TX.catNao) + '\n' + ondeTxt(TX.catDica, pe))); det.appendChild(p); }
          Cp.appendChild(det);
          const gr = el('div', 'grade'); PEIXES.forEach((pe, i) => { if (filtro && pe.r !== filtro) return; const tem = !!s.cat[pe.id], b = el('button', 'cel' + (i === sel ? ' on' : '')); b.type = 'button'; b.setAttribute('aria-label', tem ? T(pe.nome) : '???'); b.style.borderBottomColor = COR_RAR[pe.r]; b.appendChild(copia(icone(i, !tem))); b.onclick = () => { som(); sel = i; desenha(); Pn.corpo.scrollTop = 0; }; gr.appendChild(b); });
          Cp.appendChild(gr);
        };
        desenha();
      });
    }
    // ---- a CAIXA (só para ver: quem compra é a lojinha)
    function abrirCaixa() {
      return painel(T(TX.cxTit), (Pn) => {
        const s = sv(), Cp = Pn.corpo; Cp.appendChild(el('div', null, t(TX.cxN, s.caixa.length, CAIXA_MAX, mil(valorCaixa())) + '\n' + T(TX.cxDica))).style.whiteSpace = 'pre-line';
        s.caixa.forEach((f) => { const i = IDX[f.p], pe = PEIXES[i]; Cp.appendChild(linha(copia(icone(i)), T(pe.nome), T(RAR[pe.r]) + ' · ' + fmtKg(f.kg) + ' · ' + T(CLASSE[f.c]) + ' · ' + t(C.TXfakes, mil(preco(i, f.c))), COR_RAR[pe.r])); });
      });
    }
    async function escolherIsca() { const s = sv(), L2 = []; ISCAS.forEach((I, k) => { if (nIsca(k) > 0) L2.push(k); }); if (!L2.length) { await C.avisoCard(T(TX.semIsca), T(TX.marina)); return; } const r = await C.card({ tit: T(TX.escIsca), ops: L2.map((k) => ({ t: T(ISCAS[k].nome), sub: t(TX.xN, nIsca(k)), pri: k === s.isca })) }); if (r >= 0 && r < L2.length) { s.isca = L2[r]; C.gravar(); } }
    async function escolherVara() { const s = sv(), L2 = s.varas.slice().sort((a, b) => a - b); if (!L2.length) { await C.avisoCard(T(TX.semVara), T(TX.marina)); return; } const r = await C.card({ tit: T(TX.escVara), ops: L2.map((v) => ({ t: T(VARAS[v].nome), pri: v === s.vara })) }); if (r >= 0 && r < L2.length) { s.vara = L2[r]; C.gravar(); if (P.F) porVara(); } }

    // ---- os controles (um só bloco; cada modo mostra a parte dele)
    function abrirHud() {
      css(); fecharHud();
      const h = el('div'); h.id = 'pmHud';
      const arr = el('div', 'arr'), fg = el('div', 'fg'), pl = el('div', 'pl'), inf = el('div', 'inf'), rec = el('div', 'rec'), ten = el('div', 'ten'), frc = el('div', 'frc'), pr = el('button', 'pr'), bts = el('div', 'bts'), btsD = el('div', 'bts dir'), joy = el('div', 'joy');
      inf.innerHTML = '<b></b><span></span><span></span>'; ten.innerHTML = '<div class="b"><div class="z"></div><div class="m"></div></div><div class="d"><i><u style="background:#4f9ae8"></u></i><span></span><i><u style="background:#e84f3a"></u></i></div>'; frc.innerHTML = '<u></u>'; joy.innerHTML = '<i></i>'; pr.type = 'button';
      const U = { h, arr, fg, pl, inf, rec, ten, frc, pr, bts, btsD, joy, z: ten.querySelector('.z'), m: ten.querySelector('.m'), fr: ten.querySelectorAll('u')[0], es: ten.querySelectorAll('u')[1], dist: ten.querySelector('span'), fu: frc.firstChild, knob: joy.firstChild };
      const seg = (on) => (e) => { e.preventDefault(); apertar(on); };
      pr.addEventListener('pointerdown', (e) => { try { pr.setPointerCapture(e.pointerId); } catch (er) { /* ok */ } seg(true)(e); }); pr.addEventListener('pointerup', seg(false)); pr.addEventListener('pointercancel', seg(false)); pr.addEventListener('contextmenu', (e) => e.preventDefault());
      U.bIsca = bt('', () => { if (livreParaMenu()) escolherIsca().then(pintarInfo); }); U.bVara = bt('', () => { if (livreParaMenu()) escolherVara().then(pintarInfo); }); U.bParar = bt('', () => pararPesca());
      bts.appendChild(U.bIsca); bts.appendChild(U.bVara); bts.appendChild(U.bParar);
      U.bPescar = bt(T(TX.bPescar), () => pescarAqui(), 'pri'); U.bMarina = bt(T(TX.bMarina), () => fimNavegar()); btsD.appendChild(U.bPescar); btsD.appendChild(U.bMarina);
      const mover = (e) => { const r = joy.getBoundingClientRect(), R = r.width / 2; let dx = (e.clientX - r.left - R) / R, dy = (e.clientY - r.top - R) / R; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } if (P.N) { P.N.jx = dx; P.N.jz = dy; } U.knob.style.transform = 'translate(' + dx * R * 0.6 + 'px,' + dy * R * 0.6 + 'px)'; };
      const solta = () => { if (P.N) P.N.jx = P.N.jz = 0; U.knob.style.transform = ''; U.joyId = null; };
      joy.addEventListener('pointerdown', (e) => { e.preventDefault(); U.joyId = e.pointerId; try { joy.setPointerCapture(e.pointerId); } catch (er) { /* ok */ } mover(e); }); joy.addEventListener('pointermove', (e) => { if (U.joyId === e.pointerId) mover(e); }); joy.addEventListener('pointerup', solta); joy.addEventListener('pointercancel', solta);
      // (8.0.5) VIRAR: arrastar o dedo na tela (fora dos botões) gira o jogador e a câmera, como mirar no lago; na cena da fisgada, tocar pula
      const ar = { id: null, x: 0 };
      arr.addEventListener('pointerdown', (e) => { const F = P.F; if (F && F.e === 'fisgada' && F.fg) { F.fg.pular = true; return; } if (ar.id != null) return; ar.id = e.pointerId; ar.x = e.clientX; try { arr.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } });
      arr.addEventListener('pointermove', (e) => { if (e.pointerId !== ar.id) return; const dx = e.clientX - ar.x; ar.x = e.clientX; girar(-dx * 0.0075); });
      const soltaAr = (e) => { if (e.pointerId === ar.id) ar.id = null; }; arr.addEventListener('pointerup', soltaAr); arr.addEventListener('pointercancel', soltaAr);
      for (const x of [arr, fg, pl, inf, rec, ten, frc, pr, bts, btsD, joy]) h.appendChild(x);
      C.raiz().appendChild(h); P.hud = U;
      P.kd = (e) => { if (P.painel || document.getElementById('mtCard')) return; const k = e.key; if (k === ' ' || k === 'Enter') { if (!e.repeat) { if (P.modo === 'leme') pescarAqui(); else apertar(true); } e.preventDefault(); return; } if (k === 'Escape') { if (P.modo === 'pesca') pararPesca(); else if (P.modo === 'leme') fimNavegar(); return; } P.teclas[k.toLowerCase()] = true; };
      P.ku = (e) => { const k = e.key; if (k === ' ' || k === 'Enter') { if (P.modo === 'pesca') apertar(false); return; } P.teclas[k.toLowerCase()] = false; };
      window.addEventListener('keydown', P.kd); window.addEventListener('keyup', P.ku);
      modoHud();
    }
    function fecharHud() { const U = P.hud; P.hud = null; if (U) U.h.remove(); if (P.kd) { window.removeEventListener('keydown', P.kd); window.removeEventListener('keyup', P.ku); P.kd = P.ku = null; } P.teclas = {}; if (P.painel) P.painel.fechar(); }
    function modoHud() {
      const U = P.hud; if (!U) return; const pesca = P.modo === 'pesca', leme = P.modo === 'leme', F = P.F;
      const cena = !!(F && (F.e === 'fisgada' || F.e === 'trofeu' || F.e === 'mostra' || F.e === 'card'));
      U.arr.hidden = !pesca; U.pr.hidden = !pesca || cena; U.bts.hidden = !pesca || cena; U.btsD.hidden = !leme; U.joy.hidden = !leme; U.ten.hidden = !(pesca && F && F.e === 'briga'); U.frc.hidden = !(pesca && F && F.e === 'forca'); U.inf.hidden = cena;
      U.pl.textContent = F && F.e === 'fisgada' ? T(TX.pular) : '';
      for (const k of ['arr', 'pr', 'bts', 'btsD', 'joy', 'ten', 'frc', 'inf']) U[k].style.display = U[k].hidden ? 'none' : '';
      if (pesca && F) { const s2 = sv(), rot = (b, cv, txt) => { b.textContent = ''; if (cv) b.appendChild(copia(cv)); b.appendChild(el('span', null, txt)); }; rot(U.bIsca, nIsca(s2.isca) > 0 ? iconeIsca(s2.isca) : null, T(TX.bIsca)); rot(U.bVara, s2.vara != null ? iconeVara(s2.vara) : null, T(TX.bVara)); U.bParar.textContent = T(F.modo === 'barco' ? TX.bLeme : TX.bParar); const livre = F.e === 'pronto'; U.bIsca.disabled = U.bVara.disabled = !livre; U.bParar.disabled = !(livre || F.e === 'espera');
        { const rot = T(F.e === 'mordida' ? TX.bFisgar : F.e === 'briga' ? TX.bPuxar : F.e === 'espera' ? TX.bRecolher : TX.bLancar); if (U.pr.textContent !== rot) { U.pr.textContent = rot; U.pr.classList.toggle('lg', rot.length > 7); } } U.pr.classList.toggle('pisca', F.e === 'mordida'); U.pr.disabled = !(F.e === 'pronto' || F.e === 'forca' || F.e === 'espera' || F.e === 'mordida' || F.e === 'briga'); }   // (8.0.15) o texto no meio do círculo; palavra longa (RECOLHER, RAMENER) com letra menor
      pintarInfo();
    }
    function pintarInfo() {
      const U = P.hud; if (!U) return; const s = sv(), F = P.F, N = P.N, [a, b, c] = U.inf.children;
      const q = F ? F.q0 : N ? prof(N.x, N.z) : 0; a.textContent = F && F.modo === 'pier' ? T(TX.pier) + ' · ' + T(FUNDO[0]) : fundoDe(q);
      b.textContent = t(TX.hCaixa, s.caixa.length, CAIXA_MAX) + ' · ' + api.fmtHora(C.dd().hora);
      c.textContent = (s.vara != null ? T(VARAS[s.vara].nome) : '—') + ' · ' + (nIsca(s.isca) > 0 ? T(ISCAS[s.isca].nome) + ' ×' + nIsca(s.isca) : '—'); c.style.display = P.modo === 'pesca' ? '' : 'none';
    }
    function recado(txt, seg, forte) { const U = P.hud; if (!U) return; U.rec.textContent = txt || ''; U.rec.classList.toggle('forte', !!forte); P.tRec = txt ? (seg || 2.5) : 0; }
    const livreParaMenu = () => P.F && P.F.e === 'pronto' && !P.painel && !P.voltaForcada && !document.getElementById('mtCard');

    // ---------------------------------------------------------------- A PESCARIA (no píer ou em cima do barco): lançar, esperar, fisgar, brigar
    const dirDe = (yaw) => ({ x: Math.cos(yaw), z: -Math.sin(yaw) });
    function podePescar(modo) {
      const s = sv(), d = C.dd();
      if (s.vara == null) return T(TX.semVara); if (!totalIscas()) return T(TX.semIsca); if (s.caixa.length >= CAIXA_MAX) return t(TX.caixaCheia, CAIXA_MAX);
      if (modo === 'barco' && d.hora >= H_BARCO) return T(TX.escureceu); if (modo === 'pier' && d.hora >= 22.5) return T(TX.tardePier);
      return '';
    }
    function pescaria(modo, x, z, yaw) {
      return new Promise((ok) => {
        const J = S().jog, s = sv(); if (!nIsca(s.isca)) { const k = ISCAS.findIndex((_, q) => nIsca(q) > 0); if (k >= 0) s.isca = k; }
        P.voltaForcada = false;                                             // (8.0.7) cada pescaria tem a sua volta forçada (antes ficava presa depois da primeira)
        const F = { modo, lado: 1, alto: false, ox: x, oz: z, yaw, yaw0: yaw, e: 'pronto', t: 0, forca: 0, fk: 0, seg: false, q0: modo === 'pier' ? 0 : prof(x, z), fim: ok, boia: { x, y: 1, z }, cardume: false };
        escolherLado(F); P.F = F; P.modo = 'pesca'; C.esconderJog(false); C.emPe(J, X0 + x, z, yaw); J.poseFn = pose; porVara();
        if (P.hud) { modoHud(); recado(T(TX.dicaMira), 5); } camPesca(true);
      });
    }
    // (8.0.5) virar (arrastando a tela ou com A/D e as setas): só antes de lançar; a câmera vem atrás e o lado dela é refeito a cada giro
    function girar(da) { const F = P.F; if (!F || !(F.e === 'pronto' || F.e === 'forca') || P.painel || document.getElementById('mtCard')) return; let y = F.yaw + da; while (y > Math.PI) y -= 2 * Math.PI; while (y < -Math.PI) y += 2 * Math.PI; F.yaw = y; escolherLado(F); }
    // a câmera atrás do ombro vai para o lado em que nada fica entre ela e o jogador (pedras; no píer, o poste de luz e o isopor); se os dois
    //   lados estão tampados, ela sobe (F.alto)
    const OBJ_PIER = [[1.08, -31.6, 0.5], [-0.8, -30.4, 0.5]];
    function camLivre(F, sl) {
      const d = dirDe(F.yaw), tras = F.modo === 'barco' ? 3.1 : 3.7, cx = F.ox - d.x * tras - d.z * 1.25 * sl, cz = F.oz - d.z * tras + d.x * 1.25 * sl, bate = (x, z, f) => { if (naPedra(x, z, f)) return true; if (F.modo === 'pier') for (const [ox, oz, r] of OBJ_PIER) if (Math.hypot(x - ox, z - oz) < r) return true; return false; };
      if (bate(cx, cz, 1.2)) return false; for (let k = 1; k <= 4; k++) { const u = k / 5; if (bate(lerp(cx, F.ox, u), lerp(cz, F.oz, u), 0.6)) return false; } return true;
    }
    function escolherLado(F) { const l = camLivre(F, F.lado || 1) ? (F.lado || 1) : camLivre(F, -(F.lado || 1)) ? -(F.lado || 1) : 0; F.lado = l || 1; F.alto = l === 0; }
    // a distância do lance para uma força (0–1) com a vara da vez
    const distLance = (f) => { const V = VARAS[sv().vara] || VARAS[0]; return 3 + clamp(f, 0.08, 1) * (V.alc - 3); };
    const alturaEm = (onde) => (onde === 'pier' ? 0.06 : onde === 'areia' ? 0.1 : onde === 'barco' ? 0.55 : onde === 'pedra' ? Y_AGUA + 0.5 : Y_AGUA + 0.06);
    function camPesca(corte) {
      const F = P.F, c = P.cam; if (!F || !c) return; const J = S().jog;
      let alvo;
      if (F.e === 'fisgada' && F.fg) alvo = camFisgada(F);
      else if ((F.e === 'mostra' || F.e === 'card' || F.e === 'trofeu') && (F.ab || P.trofeu)) { const L = F.ab ? F.ab.L : P.trofeu.scale.x, dT = dirDe(F.yaw - 0.45 * (F.lado || 1)), k = 2.6 + Math.min(2.2, L * 0.9), yJ = J.y || 0;   // de frente: o jogador e o peixe na metade de cima (a fala fica embaixo)
        alvo = { px: J.x + dT.x * k, py: yJ + 1.75 + Math.min(0.8, L * 0.25), pz: J.z + dT.z * k, tx: J.x, ty: yJ + 0.85, tz: J.z }; }
      else { const d = dirDe(F.yaw), sl = F.lado, tras = F.alto ? 2.4 : F.modo === 'barco' ? 3.1 : 3.7;
        alvo = { px: X0 + F.ox - d.x * tras - d.z * 1.25 * sl, py: F.alto ? 4.6 : F.modo === 'barco' ? 2.75 : 2.35, pz: F.oz - d.z * tras + d.x * 1.25 * sl, tx: X0 + F.ox + d.x * 6, ty: 0.35, tz: F.oz + d.z * 6 };
        if (F.e === 'briga' || F.e === 'espera' || F.e === 'mordida') { const b = F.boia; alvo.tx = lerp(alvo.tx, X0 + b.x, 0.5); alvo.tz = lerp(alvo.tz, b.z, 0.5); } }
      const k = corte ? 1 : F.e === 'fisgada' ? 1 : (F.e === 'pronto' || F.e === 'forca') ? 0.16 : 0.06; for (const q in alvo) c[q] = lerp(c[q], alvo[q], k);
    }
    function pararPesca() { const F = P.F; if (!F || !(F.e === 'pronto' || F.e === 'espera')) return; fimPesca(); }
    function tirarTrofeu() { const tm = P.trofeu; P.trofeu = null; if (tm && tm.parent) tm.parent.remove(tm); }
    function fimPesca() { const F = P.F; if (!F) return; P.F = null; tirarVara(); const J = S().jog; J.poseFn = null; if (P.boia) P.boia.visible = false; if (P.linha) P.linha.visible = false; tirarTrofeu(); if (F.fg && F.fg.m && F.fg.m.parent) F.fg.m.parent.remove(F.fg.m); esconderMira(); if (F.e === 'briga' || F.e === 'fisgada') MusicaMar.perdeu(); if (P.hud) { P.hud.fg.className = 'fg'; P.hud.fg.textContent = ''; } recado(''); F.fim(); }
    function apertar(on) {
      const F = P.F; if (!F || P.painel || document.getElementById('mtCard')) return;
      if (on) {
        if (F.e === 'pronto') { const m = podePescar(F.modo); if (m) { recado(m, 3.5); return; } const s = sv(); if (!nIsca(s.isca)) { const k = ISCAS.findIndex((_, q) => nIsca(q) > 0); s.isca = k; pintarInfo(); } F.e = 'forca'; F.t = 0; F.fk = 0; F.forca = 0; modoHud(); recado(''); }
        else if (F.e === 'espera') { if (F.beliscando) { recado(T(TX.rCedo), 2.2); recolher(true); } else recolher(false); }
        else if (F.e === 'mordida') fisgar();
        else if (F.e === 'briga') F.seg = true;
      } else {
        if (F.e === 'forca') lancar(); else if (F.e === 'briga') F.seg = false;
      }
    }
    function lancar() {
      const F = P.F, d = dirDe(F.yaw), dist = distLance(F.forca);
      const ax = clamp(F.ox + d.x * dist, LIM.x0 - 3, LIM.x1 + 3), az = clamp(F.oz + d.z * dist, -46, LIM.z1 + 6), onde = ondeCai(ax, az);
      F.dist = Math.hypot(ax - F.ox, az - F.oz); F.alvo = { x: ax, z: az, y: alturaEm(onde), onde }; F.de = pontaVara(); F.e = 'voo'; F.t = 0; F.dur = 0.45 + F.dist / 30; F.forcaUsada = F.forca; P.boia.visible = true; P.linha.visible = true; esconderMira(); modoHud();
    }
    // (8.0.5) o peixe de mar é BEM mais difícil que o do lago: a marca da tensão treme mais e dá TRANCOS (ele tentando fugir), a faixa boa
    //   anda mais e é mais estreita (bem mais nos incomuns e raros, que no lago eram fáceis), ele puxa mais forte e cansa mais devagar, e a
    //   hora de fisgar é mais curta. Simulado com jogadores-robô (sim_mar.js, 120 brigas por raridade): com a vara e a isca médias, o épico
    //   cai de 50–80% no lago para 15–30% no mar; com a melhor vara, o lendário cai de 75–100% para 3–26% (veja 11-cidade-grande.md).
    //   (8.0.7) pedido do Herick: quem foge é a FAIXA VERDE, não o traço. O traço treme BEM menos (tremor 2,2 caiu para 0,7 e os trancos
    //   na tensão ficaram com 25% da força) e a faixa anda muito mais: deriva maior e as "fugas" (de tempos em tempos a faixa dispara
    //   para um lado por uns 0,4 s: fugas()). Rebalanceado com o sim_mar6.js.
    const DIF_MAR = DIF_MAR_K;
    function maisDificil(d, r) {
      const K = DIF_MAR; d.tremor *= K.tr; d.deriva = d.deriva * K.de + K.da; d.zona = clamp(d.zona * K.zo[r], 0.08, 0.5); d.forca = Math.min(1.35, d.forca * K.fo); d.folego *= K.fl; d.janela *= 0.85;
      d.fuga = K.fu[r] * (1 - 0.3 * d.er); return d;
    }
    function pousou() {
      const F = P.F, s = sv(), a = F.alvo; F.boia = { x: a.x, y: a.y, z: a.z };
      if (a.onde) { recado(T(a.onde === 'areia' ? TX.rAreia : a.onde === 'pier' ? TX.rPier : a.onde === 'barco' ? TX.rBarco : TX.rPedra), 2.4); recolher(false); return; }   // (8.0.5) não é água: a isca volta
      respingo(a.x, a.z, 5, 0.8);
      const q = F.modo === 'pier' ? Math.min(0.2, prof(a.x, a.z)) : prof(a.x, a.z), raso = F.modo === 'pier'; F.q = q; F.cardume = !raso && (noCardume(a.x, a.z) || noCardume(F.ox, F.oz));
      const i = sortear(L.blocoHora(C.dd().hora), s.vara, s.isca, q, raso, F.cardume), pw = com(() => pesoMar(L, i, s.vara, s.isca, q)), d = maisDificil(ajustarMar(com(() => L.dificuldade(i, pw.classe, s.vara, s.isca)), com(() => L.dificuldade(i, pw.classe, s.vara, ISCA_REF)), PEIXES[i].r, pw.classe, s.vara), PEIXES[i].r);
      const W = rnd(d.espera[0], d.espera[1]) * 0.85 * (1.3 - 0.55 * q) * (F.cardume ? 0.3 : 1), bel = [], nb = F.cardume ? Math.min(1, d.beliscadas) : d.beliscadas;
      for (let k = 0; k < nb; k++) { const tb = rnd(1.2, Math.max(1.6, W - 1.2)); if (tb < W - 0.9 && bel.every((x) => Math.abs(x - tb) > 1.2)) bel.push(tb); } bel.sort((x, y) => x - y);
      F.bite = { i, kg: pw.kg, classe: pw.classe, d, W, bel, isca: s.isca }; F.e = 'espera'; F.t = 0; F.belAtiva = -1; F.beliscando = false; modoHud(); recado(F.cardume ? T(TX.rCardume) : T(TX.rEspera), 2.5);
    }
    function recolher(susto) { const F = P.F; F.e = 'recolhe'; F.t = 0; F.bite = null; F.B = null; F.seg = false; F.susto = !!susto; F.puxao = null; F.tFuga = null; modoHud(); }
    function fisgar() {
      const F = P.F, b = F.bite, s = sv(), bonus = F.t < b.d.janela * 0.45 ? 0.08 : -0.05, r = PEIXES[b.i].r;
      F.B = com(() => L.novaBriga(Math.max(2.5, F.dist), b.d, s.vara)); F.B.cresce = true; F.B.firmeza = clamp(F.B.firmeza + bonus, 0.3, 0.98); F.t = 0; F.seg = true; F.px = F.boia.x; F.pz = F.boia.z;
      respingo(F.boia.x, F.boia.z, 7, 1.2); try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) { /* sem vibrar */ }
      if (r >= 2) { comecarFisgada(); return; }                             // (8.0.5) raro, épico e lendário: a cena da fisgada (como no lago)
      F.e = 'briga'; recado(T(TX.rFisgou), 1.4); modoHud(); MusicaMar.briga(r);
    }
    // ---- (8.0.5) A CENA DA FISGADA (raro, épico e lendário), a mesma do lago: a câmera desce até a água, o peixe PULA com a linha na boca,
    //   o tempo quase para lá no alto (câmera lenta) com "RARO / ÉPICO / LENDÁRIO FISGADO!" em cima e ele cai de volta; aí entra a briga
    //   com a música da raridade. Tocar na tela pula. tau = o "tempo de cena" do pulo (0–1): 100% até 0,3, 14% até 0,64, 100% na descida.
    const FG_ZOOM = 0.75, FG_LENTO = [0.3, 0.64], FG_VEL = 0.14;
    function comecarFisgada() {
      const F = P.F, b = F.bite, pe = PEIXES[b.i], f = { x: F.boia.x, z: F.boia.z }, peixe = malhaPeixe(b.i, b.kg), L = peixe.scale.x;
      const a = Math.atan2(-(f.z - F.oz), f.x - F.ox), d = dirDe(a), Dc = 1.7 + L * 1.05;
      const pos = (k) => ({ x: f.x - d.z * k * Dc * 0.9 + d.x * Dc * 0.42, z: f.z + d.x * k * Dc * 0.9 + d.z * Dc * 0.42 }); let sl = Math.random() < 0.5 ? 1 : -1;
      { const q = pos(sl), q2 = pos(-sl); if (!naAgua(q.x, q.z) && naAgua(q2.x, q2.z)) sl = -sl; }   // a câmera em cima da água (nunca dentro do píer, do barco ou da pedra)
      peixe.visible = false; P.set.add(peixe);
      F.fg = { t: 0, tau: 0, m: peixe, L, f, cam: pos(sl), alto: Math.min(2.4, 1.0 + L * 0.7), r: pe.r, saiu: false, txt: false, caiu: false, tFim: 0, cam0: Object.assign({}, P.cam), lado: Math.random() < 0.5 ? 1 : -1, pular: false };
      F.e = 'fisgada'; F.t = 0; F.seg = false; recado(''); modoHud();
      const U = P.hud; if (U) { U.fg.textContent = T(pe.r >= 4 ? TX.fgLend : pe.r >= 3 ? TX.fgEpico : TX.fgRaro); U.fg.style.color = COR_RAR[pe.r]; U.fg.className = 'fg'; }
      try { if (navigator.vibrate) navigator.vibrate([40, 30, 40, 30, 160]); } catch (e) { /* ok */ }
    }
    function tickFisgada(dt) {
      const F = P.F, G = F.fg, f = G.f; G.t += dt;
      if (G.pular) { fimFisgada(); return; }
      if (G.t < FG_ZOOM) { if (Math.random() < dt * 14) anel(f.x + rnd(-0.5, 0.5), f.z + rnd(-0.5, 0.5), 0.3 + Math.random() * 0.3, 0.6); return; }   // a água fervendo em volta da boia
      const tau0 = G.tau, lento = G.tau >= FG_LENTO[0] && G.tau < FG_LENTO[1];
      const vel = lento ? FG_VEL : G.tau >= FG_LENTO[1] && G.tau < FG_LENTO[1] + 0.05 ? lerp(FG_VEL, 1, (G.tau - FG_LENTO[1]) / 0.05) : 1;
      if (!G.caiu) G.tau = Math.min(1, G.tau + dt * vel);
      if (!G.saiu) { G.saiu = true; G.m.visible = true; respingo(f.x, f.z, 14, Math.min(1.3, 0.6 + G.L * 0.4)); anel(f.x, f.z, 1.6 + G.L * 0.5, 0.9); som(); }
      const U = P.hud;
      if (!G.txt && G.tau >= FG_LENTO[0]) { G.txt = true; if (U) U.fg.className = 'fg on'; try { if (navigator.vibrate) navigator.vibrate([30, 40, 30, 40, 120]); } catch (e) { /* ok */ } }
      if (G.txt && !G.saiTxt && G.tau >= FG_LENTO[1]) { G.saiTxt = true; if (U) U.fg.className = 'fg on sai'; }
      const u = G.tau, y = Y_AGUA - 0.15 + Math.sin(u * Math.PI) * (G.alto + 0.15), J = S().jog, yawJ = Math.atan2(-((J.z) - f.z), (J.x - X0) - f.x);
      G.m.position.set(f.x, y, f.z);
      G.m.rotation.set(0, yawJ + Math.sin(u * 9) * 0.18 * G.lado, 1.05 - u * 2.1 + Math.sin(u * 13) * 0.08);   // a boca para o lado da vara; sobe de nariz para cima e desce de nariz para baixo, se contorcendo
      if (Math.random() < dt * vel * 22 && y > Y_AGUA + 0.1) respingo(f.x + rnd(-0.15, 0.15), f.z + rnd(-0.15, 0.15), 1, 0.05);
      if (!G.caiu && u >= 1 && tau0 < 1) { G.caiu = true; G.m.visible = false; respingo(f.x, f.z, 16, Math.min(1.3, 0.7 + G.L * 0.4)); anel(f.x, f.z, 2 + G.L * 0.5, 1); }
      if (G.caiu && (G.tFim += dt) > 0.7) fimFisgada();
    }
    function fimFisgada() {
      const F = P.F, G = F && F.fg; if (!G) return;
      if (G.m.parent) G.m.parent.remove(G.m); F.fg = null; const U = P.hud; if (U) { U.fg.className = 'fg'; U.fg.textContent = ''; }
      F.e = 'briga'; F.t = 0; F.seg = false; modoHud(); recado(T(TX.rFisgou), 1.4);
      MusicaMar.briga(G.r); MusicaMar.nivel(2);                                // a melodia já entra junto (é um peixe dos bons)
    }
    function camFisgada(F) {
      const G = F.fg, f = G.f, k = (1.7 + G.L * 1.05) * 0.2;
      const perto = { px: X0 + G.cam.x, py: Y_AGUA + 0.42 + G.alto * 0.28, pz: G.cam.z, tx: X0 + f.x, ty: Y_AGUA + k * 0.6, tz: f.z };
      if (G.t < FG_ZOOM) { const u = suave(G.t / FG_ZOOM), c0 = G.cam0 || perto, c = {}; for (const q in perto) c[q] = lerp(c0[q], perto[q], u); return c; }
      const yP = G.m.visible ? G.m.position.y : Y_AGUA; perto.ty = Math.max(Y_AGUA + k * 0.6, yP + k); return perto;   // mira ACIMA do peixe: ele fica embaixo do meio da tela e o texto em cima
    }
    function perdeu(txt) { recado(txt, 2.6); if (Math.random() < 0.7) parDiz('escapou', null, 0.9); const F = P.F; respingo(F.boia.x, F.boia.z, 4, 0.8); recolher(false); F.gastou = true; MusicaMar.perdeu(); }
    function pegou() {
      const F = P.F, b = F.bite, s = sv(), m = C.mt(), pe = PEIXES[b.i], c = s.cat[pe.id] || (s.cat[pe.id] = { n: 0, rec: 0, cl: [0, 0, 0] }); if (!Array.isArray(c.cl)) c.cl = [0, 0, 0];
      F.novo = !c.n; F.recorde = !F.novo && b.kg > c.rec; c.n++; c.cl[b.classe] = (c.cl[b.classe] | 0) + 1; if (b.kg > c.rec) c.rec = b.kg;
      s.caixa.push({ p: pe.id, kg: b.kg, c: b.classe }); m.pescas = (m.pescas | 0) + 1; if (b.kg > (m.maiorPeixe || 0)) m.maiorPeixe = b.kg;
      try { if (pe.r >= 3) Espectros.mover('confiante', 1, 'peixe grande'); else if (m.pescas % 4 === 0) Espectros.mover('tranquilo', 1, 'pescou'); } catch (e) { /* ok */ }
      C.gravar(); respingo(F.boia.x, F.boia.z, 9, 1.5); MusicaMar.pegou(pe.r);
      const tm = malhaPeixe(b.i, b.kg), L = clamp(com(() => AR.comprimentoDe(b.i, b.kg)), 0.3, 1.3); tm.scale.setScalar(L); tm.geometry.computeBoundingBox();   // o troféu no tamanho real (o piso de 0,3 do lago)
      const bb = tm.geometry.boundingBox, ab = poseTrofeu(L, (bb.max.y - bb.min.y) * L); ab.yP = ab.y + 0.05 - bb.min.y * L; F.ab = ab;
      P.set.add(tm); P.trofeu = tm; P.boia.visible = false; F.e = 'trofeu'; F.t = 0; F.B = null; F.seg = false; F.puxao = null; F.tFuga = null; if (P.vara) P.vara.raiz.visible = false; modoHud(); recado('');
    }
    // (8.0.5) MOSTRANDO O PEIXE (como no lago): ele voa da água para as mãos; o jogador estica os braços com o peixe deitado de lado em
    //   cima das mãos, a câmera vem para a frente dele e ele comenta o peixe (a raridade e o tamanho); depois o cartão com os dados
    //   h = a altura do peixe: peixe alto (carapicu, garoupa, peixe-lua) vai mais baixo, como o grande, para o topo não passar do queixo (1,30 m)
    function poseTrofeu(L, h) { const g = clamp(Math.max((L - 0.4) / 1.0, ((h || 0) - 0.09) / 0.26), 0, 1); return { L, rz: lerp(1.35, 0.85, g), rx: lerp(0.5, 0.1, g), cz: 0.02, x: lerp(0.49, 0.43, g), y: lerp(1.16, 0.9, g) }; }
    async function mostrarPeixe() {
      const F = P.F, b = F.bite, pe = PEIXES[b.i], J = S().jog, tm = P.trofeu, ab = F.ab; if (!tm || !ab || !J || !J.m || !J.m.corpo) { F.e = 'card'; await cartaoPeixe(); return; }
      if (tm.parent) tm.parent.remove(tm); tm.position.set(ab.x + 0.03, ab.yP, 0); tm.rotation.set(0, Math.PI / 2, 0); J.m.corpo.add(tm);   // deitado de lado nas mãos (a raia, arte vista de cima, fica de frente como um quadro)
      F.e = 'mostra'; F.t = 0; modoHud();
      await new Promise((ok) => setTimeout(ok, 700)); if (P.F !== F) return;
      try { await api.fala('jog', t(REACAO[pe.r][b.classe], T(pe.nome))); if (P.F !== F) return; if (F.novo) await api.fala('jog', T(TX.rPrimeiro)); if (P.F !== F) return;
        if (P.par) { const ev = pe.r >= 4 ? 'f_lendario' : pe.r === 3 ? 'f_epico' : b.classe === 0 ? 'f_magro' : b.classe === 2 ? 'f_pesado' : pe.r === 2 ? 'f_raro' : 'f_comum', ln = P.par.cp.linha(ev, T(pe.nome)); if (ln) await api.fala(P.par.cp.fid, ln); }   // (8.0.7) quem veio junto comenta o peixe
      } catch (e) { console.warn('[Pesca no mar] fala:', e); }
      try { Dialogo.esconder(); } catch (e) { /* nada */ }
      if (P.F !== F) return; F.e = 'card'; await cartaoPeixe();
    }
    async function cartaoPeixe() {
      const F = P.F, b = F.bite, pe = PEIXES[b.i], cv = document.createElement('canvas'), ic = icone(b.i); let r = 0; cv.width = 144; cv.height = 96; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#22364c'; g.fillRect(0, 0, 144, 96); g.strokeStyle = COR_RAR[pe.r]; g.lineWidth = 4; g.strokeRect(2, 2, 140, 92); g.drawImage(ic, 12, 12, 120, 72);
      r = await C.card({ tit: T(pe.nome) + (F.novo ? ' · ' + T(TX.novo) : F.recorde ? ' · ' + T(TX.recorde) : ''), tela: cv, txt: t(TX.pegouTxt, T(RAR[pe.r]), T(CLASSE[b.classe]), fmtKg(b.kg), mil(preco(b.i, b.classe))), ops: [{ t: T(TX.guardar), pri: true }, { t: T(TX.soltar) }] });
      if (P.F !== F) return;
      if (r === 1) { await soltarPeixe(F, b); if (P.F !== F) return; } else parDiz('guardou', null, 0.4);
      tirarTrofeu(); F.ab = null; if (P.vara) P.vara.raiz.visible = true; else porVara();
      F.bite = null; F.e = 'pronto'; F.t = 0; passaTempo(); camPesca(true);
    }
    // cada lançamento que mordeu custa uns minutos do dia; de barco, quando escurece, volta para a marina
    function passaTempo() { const F = P.F; modoHud();   /* (8.0.7) o tempo anda sozinho (relogio): o lance não pula mais 20 min */ const m = F ? podePescar(F.modo) : ''; if (m) { recado(m, 3.5); if (F && F.modo === 'barco' && C.dd().hora >= H_BARCO) { P.voltaForcada = true; setTimeout(() => { if (P.F === F) fimPesca(); }, 1600); } } }
    function pose(A, m) {
      const F = P.F; if (!F || !m || !m.bracoD) return; const tt = P.t; let dz = 0.55, dx = 0.12, cz = 1.05, ez = 0.72, ex = -0.42, ecz = 0.95, lean = 0, joelho = 0;
      if ((F.e === 'mostra' || F.e === 'card') && F.ab) { const a = F.ab, bal = Math.sin(tt * 1.6) * 0.02; m.bracoE.rotation.z = m.bracoD.rotation.z = a.rz + bal; m.bracoE.rotation.x = -a.rx; m.bracoD.rotation.x = a.rx; usarCotovelo(m.bracoE, 0.001, a.cz); usarCotovelo(m.bracoD, 0.001, a.cz); if (m.corpo) m.corpo.rotation.z = -0.04; return; }
      if (F.e === 'trofeu' || F.e === 'solta') { m.bracoE.rotation.z = m.bracoD.rotation.z = 1.25 + Math.sin(tt * 1.6) * 0.02; m.bracoE.rotation.x = -0.22; m.bracoD.rotation.x = 0.22; usarCotovelo(m.bracoE, 0.001, 0.5); usarCotovelo(m.bracoD, 0.001, 0.5); if (m.corpo) m.corpo.rotation.z = -0.04; return; }
      switch (F.e) {
        case 'pronto': dz += Math.sin(tt * 1.3) * 0.02; break;
        case 'forca': { const k = F.forca; dz = 0.55 + 1.15 * k; dx = 0.12 - 0.5 * k; cz = 1.05 - 0.2 * k; ez = 0.72 + 0.28 * k; lean = 0.12 * k; break; }   /* a vara passa ao lado da cabeça (não na frente do rosto) */
        case 'voo': { const u = clamp(F.t / 0.24, 0, 1), k = F.forcaUsada || 0.5; dz = lerp(0.55 + 1.15 * k, 0.32, suave(u)); dx = lerp(0.12 - 0.5 * k, 0.12, u); cz = lerp(1.05 - 0.2 * k, 0.88, u); ez = lerp(0.72 + 0.28 * k, 0.6, suave(u)); lean = lerp(0.12 * k, -0.07, u); break; }
        case 'espera': case 'mordida': dz = 0.5 + Math.sin(tt * 1.1) * 0.02; break;
        case 'fisgada': dz = 1.15; dx = 0.15; cz = 0.85; ez = 0.95; ex = -0.5; lean = 0.2; joelho = 0.25; break;
        case 'briga': { const B = F.B, te = B ? B.tensao : 0.3; dz = 0.95 + te * 0.25 + (B && B.corre ? Math.sin(tt * 30) * 0.03 : 0); dx = 0.15; cz = 0.85; ez = 0.95; ex = -0.5; ecz = 1.05 + (F.seg ? Math.sin(tt * 16) * 0.28 : 0); lean = 0.15 + te * 0.12; joelho = 0.22 + te * 0.15; break; }
        case 'recolhe': dz = 0.75; ecz = 1.05 + Math.sin(tt * 16) * 0.28; break;
        default: break;
      }
      m.bracoD.rotation.z = dz; m.bracoD.rotation.x = dx; usarCotovelo(m.bracoD, 0, cz); m.bracoE.rotation.z = ez; m.bracoE.rotation.x = ex; usarCotovelo(m.bracoE, 0, ecz);
      if (m.corpo) m.corpo.rotation.z = lean; if (joelho && typeof usarJoelhos === 'function') usarJoelhos(m, -joelho, -joelho);
    }
    // ---- (8.0.5) a mira: pontinhos até onde a isca vai cair (só por cima da água) e o anel do alvo (vermelho quando não é água)
    function esconderMira() { const M = P.mira; if (!M) return; M.pts.visible = false; M.ra.visible = false; }
    function tickMira(F) {
      const M = P.mira; if (!M) return; const on = F.e === 'pronto' || F.e === 'forca'; if (!on) { esconderMira(); return; }
      const d = dirDe(F.yaw), Dm = distLance(F.e === 'forca' ? F.forca : 0.5);
      { const a = M.pts.geometry.attributes.position, y = Y_AGUA + 0.04, h = 0.13; for (let k = 0; k < 10; k++) { const dd = 1.6 + (Dm - 1.6) * (k + 1) / 11, x = F.ox + d.x * dd, z = F.oz + d.z * dd, w = naAgua(x, z) ? h : 0, o = k * 6;
          a.setXYZ(o, x - w, y, z - w); a.setXYZ(o + 1, x + w, y, z - w); a.setXYZ(o + 2, x + w, y, z + w); a.setXYZ(o + 3, x - w, y, z - w); a.setXYZ(o + 4, x + w, y, z + w); a.setXYZ(o + 5, x - w, y, z + w); }   // fora da água o quadradinho vira um ponto (some)
        a.needsUpdate = true; M.pts.visible = true; }
      const ax = clamp(F.ox + d.x * Dm, LIM.x0 - 3, LIM.x1 + 3), az = clamp(F.oz + d.z * Dm, -46, LIM.z1 + 6), onde = ondeCai(ax, az);
      M.ra.visible = true; M.ra.position.set(ax, onde ? alturaEm(onde) + 0.02 : Y_AGUA + 0.05, az); M.ra.scale.setScalar((0.75 + Dm * 0.045) * (1 + 0.06 * Math.sin(P.t * 6))); M.ra.material.color.setHex(onde ? 0xd8402a : 0xf2c230);
    }
    function tickPesca(dt) {
      const F = P.F, U = P.hud, J = S().jog; F.t += dt; J.x = X0 + F.ox; J.z = F.oz; J.yaw = J.yawAlvo = F.yaw; J.andando = false;
      { const K = P.teclas; if (K.a || K.arrowleft) girar(1.3 * dt); if (K.d || K.arrowright) girar(-1.3 * dt); }
      const tip = pontaVara(), d = dirDe(F.yaw); let verga = 0;
      switch (F.e) {
        case 'forca': F.fk += dt * 1.15; F.forca = 1 - Math.abs(1 - (F.fk % 2)); if (U) U.fu.style.height = Math.round(F.forca * 100) + '%'; break;
        case 'voo': { const u = clamp(F.t / F.dur, 0, 1), a = F.alvo; F.boia = { x: lerp(F.de.x, a.x, u), y: lerp(F.de.y, a.y, u) + Math.sin(u * Math.PI) * (1.2 + F.dist * 0.12), z: lerp(F.de.z, a.z, u) }; if (u >= 1) pousou(); break; }
        case 'espera': { const b = F.bite; let ativa = -1; for (let k = 0; k < b.bel.length; k++) if (F.t >= b.bel[k] && F.t < b.bel[k] + 0.4) ativa = k;
          if (ativa >= 0 && F.belAtiva !== ativa) { F.belAtiva = ativa; anel(F.boia.x, F.boia.z, 0.35, 0.7); recado(T(TX.rBeliscou), 0.9); }
          F.beliscando = ativa >= 0 || (F.belAtiva >= 0 && F.t < b.bel[F.belAtiva] + 0.55); F.boia.y = Y_AGUA + 0.06 + Math.sin(P.t * 2.2) * 0.015 - (ativa >= 0 ? 0.07 : 0);
          if (F.t >= b.W) { const s = sv(), id = ISCAS[b.isca].id; s.iscas[id] = Math.max(0, (s.iscas[id] | 0) - 1); C.gravar(); F.e = 'mordida'; F.t = 0; respingo(F.boia.x, F.boia.z, 4, 0.7); recado(T(TX.rFisga), 1.2, true); modoHud(); try { if (navigator.vibrate) navigator.vibrate([90, 40, 170]); } catch (e) { /* ok */ } }
          break; }
        case 'mordida': F.boia.y = Y_AGUA - 0.12 + Math.sin(P.t * 30) * 0.03; verga = 0.4; if (F.t > F.bite.d.janela) perdeu(T(TX.rFugiu)); break;
        case 'fisgada': tickFisgada(dt); verga = 0.75; break;
        case 'briga': { const B = F.B, r = com(() => L.passoBriga(B, F.seg, dt)), lx = -d.z, lz = d.x, fg = F.bite.d.fuga || 0;
          // (8.0.5) os TRANCOS: de tempos em tempos o peixe dá um puxão (ou afrouxa de repente) e a marca da tensão pula; cansado, menos
          if (fg && fugas(F, B, F.bite.d, dt, DIF_MAR)) respingo(F.px, F.pz, 2, 0.6);
          // (8.0.5) o peixe não passa pela areia, pelo píer, pelas pedras nem pelo barco: se o lugar novo não é água, ele desvia ou fica onde estava
          const posDe = () => ({ x: F.ox + d.x * B.dist + lx * B.lado * B.dist * 0.6, z: F.oz + d.z * B.dist + lz * B.lado * B.dist * 0.6 });
          let np = posDe(); if (B.dist > 1.6 && !naAgua(np.x, np.z)) { B.lado *= 0.8; B.ladoAlvo = -B.ladoAlvo * 0.5; np = posDe(); if (!naAgua(np.x, np.z)) np = { x: F.px, z: F.pz }; }
          F.px = np.x; F.pz = np.z; F.boia = { x: F.px, y: Y_AGUA - 0.02, z: F.pz }; verga = 0.3 + B.tensao * 0.55;
          if (B.corre) MusicaMar.nivel(2); if (B.folego <= 0) MusicaMar.nivel(3);
          if ((F.tResp = (F.tResp || 0) - dt) <= 0) { F.tResp = B.corre ? 0.22 : 0.6; if (B.corre) respingo(F.px, F.pz, 2, 0.7); else anel(F.px, F.pz, 0.4, 0.8); }
          if (U) { U.z.style.left = B.lo * 100 + '%'; U.z.style.width = (B.hi - B.lo) * 100 + '%'; U.m.style.left = B.tensao * 100 + '%'; U.fr.style.width = clamp(B.frouxo, 0, 1) * 100 + '%'; U.es.style.width = clamp(B.estica, 0, 1) * 100 + '%'; U.dist.textContent = Math.max(0, Math.round(B.dist)) + ' m'; }
          if (r === 'pegou') pegou(); else if (r === 'arrebentou') perdeu(T(TX.rArrebentou)); else if (r === 'soltou') perdeu(T(TX.rSoltou)); else if (r === 'linha') perdeu(T(TX.rLinha)); break; }
        case 'recolhe': { const u = clamp(F.t / 0.6, 0, 1); F.boia = { x: lerp(F.boia.x, tip.x, u * 0.2), y: lerp(F.boia.y, tip.y - 0.4, u * 0.2), z: lerp(F.boia.z, tip.z, u * 0.2) }; if (u >= 1) { const gastou = F.gastou; F.gastou = false; F.e = 'pronto'; F.t = 0; P.boia.visible = false; P.linha.visible = false; modoHud(); if (gastou) passaTempo(); } break; }
        case 'trofeu': { const tm = P.trofeu, u = suave(F.t / 0.7), ab = F.ab; if (tm && ab) { const fx = F.ox + d.x * (ab.x + 0.03), fz = F.oz + d.z * (ab.x + 0.03), fy = (J.y || 0) + ab.yP;   // termina EXATAMENTE onde fica nas mãos, de lado (sem salto, nunca de ponta para o rosto)
            tm.position.set(lerp(F.boia.x, fx, u), lerp(Y_AGUA, fy, u) + Math.sin(u * Math.PI) * 0.9, lerp(F.boia.z, fz, u)); tm.rotation.set(0, F.yaw + Math.PI / 2 + (1 - u) * 2 * Math.PI, 0); } if (F.t > 0.72) { F.e = 'mostra'; mostrarPeixe(); } break; }
        default: break;
      }
      if (P.vara) for (let k = 1; k < 4; k++) P.vara.segs[k].rotation.z = verga * [0, 0.22, 0.32, 0.42][k];
      const fio = F.e !== 'pronto' && F.e !== 'forca' && F.e !== 'card' && F.e !== 'trofeu' && F.e !== 'mostra' && F.e !== 'solta'; P.linha.visible = fio && !!P.vara; P.boia.visible = fio && F.e !== 'briga' && F.e !== 'fisgada';
      if (fio && P.vara) { P.boia.position.set(F.boia.x, F.boia.y, F.boia.z); const a = P.linha.geometry.attributes.position, G = F.fg, fim = G && G.m.visible ? { x: G.m.position.x, y: G.m.position.y, z: G.m.position.z } : F.boia, sag = F.e === 'briga' || F.e === 'fisgada' ? 0.05 : F.e === 'voo' ? 0.3 : 0.9; for (let k = 0; k < 10; k++) { const u = k / 9; a.setXYZ(k, lerp(tip.x, fim.x, u), lerp(tip.y, fim.y, u) - Math.sin(u * Math.PI) * sag * Math.min(1, (F.dist || 4) / 8), lerp(tip.z, fim.z, u)); } a.needsUpdate = true; }
      tickMira(F); camPesca(false);
    }

    // ---------------------------------------------------------------- O BARCO: a câmera sobe e mostra de longe (como na TV); o jogador dirige
    function navegar() {
      return new Promise((ok) => {
        const J = S().jog, b = P.barco; P.N = { x: 3.6, z: -25.9, yaw: SUL, v: 0, jx: 0, jz: 0, fim: ok, tEst: 0, tInf: 0 }; P.modo = 'leme'; P.voltaForcada = false; P.tCard = 7;
        b.visible = true; if (P.atraque) P.atraque.visible = false; C.esconderJog(false); J.poseFn = null; C.emPe(J, X0 + P.N.x, P.N.z, SUL); tickLeme(0); camLeme(true); modoHud(); recado(T(TX.dicaLeme), 5); parDiz('barco', null, 2);
      });
    }
    function camLeme(corte) { const N = P.N, c = P.cam; if (!N || !c) return; const alvo = { px: X0 + N.x * 0.9, py: 20, pz: N.z + 22, tx: X0 + N.x, ty: 0, tz: N.z - 3 }, k = corte ? 1 : 0.05; for (const q in alvo) c[q] = lerp(c[q], alvo[q], k); }
    function tickLeme(dt) {
      const N = P.N, J = S().jog, K = P.teclas; let jx = N.jx, jz = N.jz;
      if (K.arrowleft || K.a) jx -= 1; if (K.arrowright || K.d) jx += 1; if (K.arrowup || K.w) jz -= 1; if (K.arrowdown || K.s) jz += 1;
      const mag = Math.min(1, Math.hypot(jx, jz));
      if (mag > 0.12) { const alvo = Math.atan2(-jz, jx); let da = alvo - N.yaw; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; N.yaw += clamp(da, -2.4 * dt, 2.4 * dt); }
      N.v = lerp(N.v, mag > 0.12 ? 7.5 * mag : 0, Math.min(1, dt * (mag > 0.12 ? 1.6 : 1.1)));
      const d = dirDe(N.yaw); let x = N.x + d.x * N.v * dt, z = N.z + d.z * N.v * dt;
      for (const [rx, rz, rr] of ROCHAS) { const q = Math.hypot(x - rx, z - rz), m = rr + 2.2 * RB; if (q < m) { x = rx + (x - rx) / (q || 1) * m; z = rz + (z - rz) / (q || 1) * m; N.v *= 0.9; } }
      for (const [rx, rz, rr] of OBST) { const q = Math.hypot(x - rx, z - rz), m = rr + 1.6 * RB; if (q < m) { x = rx + (x - rx) / (q || 1) * m; z = rz + (z - rz) / (q || 1) * m; N.v *= 0.85; } }
      { const q = Math.hypot(x - BANCO.x, z - BANCO.z), m = BANCO.r + 1.6 * RB; if (q < m) { x = BANCO.x + (x - BANCO.x) / (q || 1) * m; z = BANCO.z + (z - BANCO.z) / (q || 1) * m; N.v *= 0.9; } }
      if (z < PIER_Z + 2.5 * RB && Math.abs(x) < 1.2 + 1.75 * RB) { if (N.z >= PIER_Z + 2.5 * RB) z = PIER_Z + 2.5 * RB; else x = (x >= 0 ? 1 : -1) * (1.2 + 1.75 * RB); N.v *= 0.8; }   // o píer (RB: o barco maior precisa de mais folga)
      N.x = clamp(x, LIM.x0, LIM.x1); N.z = clamp(z, LIM.z0, LIM.z1);
      posBarco(N.x, N.z, N.yaw); const sy = Math.sin(N.yaw), cy = Math.cos(N.yaw); J.x = X0 + N.x + cy * PILOTO.x + sy * PILOTO.z; J.z = N.z - sy * PILOTO.x + cy * PILOTO.z; J.yaw = J.yawAlvo = N.yaw; J.andando = false; J.poseFn = poseLeme;
      if (N.v > 1.2 && (N.tEst -= dt) <= 0) { N.tEst = 0.16; let e = P.esteira[0]; for (const q of P.esteira) if (!q.m.visible) { e = q; break; } else if (q.t > e.t) e = q; e.t = 0; e.m.visible = true; e.m.position.set(N.x - d.x * 1.6 * RB, Y_AGUA + 0.015, N.z - d.z * 1.6 * RB); e.m.rotation.z = N.yaw; }
      if ((N.tInf -= dt) <= 0) { N.tInf = 0.4; pintarInfo(); if (C.dd().hora >= H_BARCO && !P.voltaForcada) { P.voltaForcada = true; recado(T(TX.escureceu), 3); setTimeout(() => fimNavegar(), 1800); } }
      camLeme(false);
    }
    async function pescarAqui() {
      const N = P.N; if (!N || P.modo !== 'leme' || P.troca) return; const m = podePescar('barco'); if (m) { recado(m, 3.5); return; }
      P.troca = true; N.v = 0; N.jx = N.jz = 0;
      try { await api.preto(true, 220); const pj = noBarco(PESCA_JOG.x, PESCA_JOG.z), pr = pescaria('barco', pj.x, pj.z, N.yaw); await api.preto(false, 220); P.troca = false; await pr;   // (8.0.12) PESCA_JOG: a boreste (quem veio junto pesca a bombordo)
        if (!P.set || P.N !== N) return; P.troca = true; await api.preto(true, 220); P.modo = 'leme'; camLeme(true); modoHud(); await api.preto(false, 220); }
      finally { P.troca = false; }
      if (P.voltaForcada && P.N === N) fimNavegar();
    }
    function fimNavegar() { const N = P.N; if (!N || P.modo !== 'leme' || P.troca) return; P.N = null; P.modo = null; if (P.cardume) { P.cardume.vivo = false; P.cardume.grp.visible = false; } N.fim(); }

    // ---------------------------------------------------------------- a MARINA: a cena do píer com o menu (loja, píer, barco, mapa)
    function vistaPier() { const J = S().jog; C.esconderJog(false); J.poseFn = null; C.emPe(J, X0 + 0.2, -31.4, SUL); posBarco(DOCA.x, DOCA.z, SUL); if (P.barco) P.barco.visible = !!C.mt().barco; if (P.atraque) P.atraque.visible = !!C.mt().barco && !P.N; Object.assign(P.cam, { px: X0 + 7.4, py: 3.1, pz: -22.5, tx: X0 - 2.6, ty: 0.9, tz: -40 }); }
    // chamada com a tela preta; devolve 'loja' (o metropole leva para a lojinha) ou 'mapa'
    async function hub() {
      P.voltaForcada = false; montar(); vistaPier(); criarParMar(); tickPar(0); await api.preto(false, 350);
      if (P.par) { const ln = P.par.cp.linha('marina'); if (ln) { try { await api.fala(P.par.cp.fid, ln); Dialogo.esconder(); } catch (e) { /* sem fala */ } } }
      for (;;) {
        const m = C.mt(), s = sv();
        const r = await C.card({ tit: T(TX.marina), txt: T(TX.hubTxt) + '\n' + t(TX.hCaixa, s.caixa.length, CAIXA_MAX), ops: [{ t: T(TX.oLoja), sub: T(TX.oLojaS), pri: true }, { t: T(TX.oPier), sub: T(TX.oPierS) }, { t: T(TX.oBarco), sub: m.barco ? T(TX.oBarcoS) : t(C.TXfakes, mil(PRECO_BARCO)) }, { t: T(TX.verCat) }, { t: T(TX.verCaixa) }, { t: T(TX.oMapa) }] });
        if (r === 0) { await api.preto(true, 300); P.indoLoja = true; desmontar(); P.indoLoja = false; return 'loja'; }   // (a bossa continua na lojinha)
        if (r === 3) { await abrirCatalogo(); continue; }
        if (r === 4) { await abrirCaixa(); continue; }
        if (r === 1 || r === 2) {
          if (r === 2 && !m.barco) { await C.avisoCard(t(TX.semBarco, mil(PRECO_BARCO)), T(TX.marina)); continue; }
          if (r === 2 && C.dd().hora >= H_BARCO) { await C.avisoCard(T(TX.tardeBarco), T(TX.marina)); continue; }
          const msg = podePescar(r === 1 ? 'pier' : 'barco'); if (msg) { await C.avisoCard(msg, T(TX.marina)); continue; }
          await api.preto(true, 300); abrirHud();
          if (r === 1) { const pr = pescaria('pier', 0, PIER_Z - 0.75, SUL); await api.preto(false, 300); parDiz('pier', null, 1.6); await pr; }
          else { const pr = navegar(); await api.preto(false, 300); await pr; }
          if (!P.set) return 'fim';
          await api.preto(true, 300); fecharHud(); P.F = null; P.N = null; P.modo = null; vistaPier(); C.gravar(); await api.preto(false, 300); continue;
        }
        await api.preto(true, 300); desmontar(); return 'mapa';
      }
    }
    // ---------------------------------------------------------------- (8.0.7) SOLTAR O PEIXE: sai da caixa e volta para o mar (voa das mãos e mergulha)
    async function soltarPeixe(F, b) {
      const s = sv(), k = s.caixa.length - 1, pe = PEIXES[b.i]; if (k >= 0 && s.caixa[k].p === pe.id && s.caixa[k].kg === b.kg) { s.caixa.splice(k, 1); C.gravar(); }
      try { Espectros.mover('tranquilo', 1, 'soltou o peixe'); } catch (e) { /* ok */ }
      const tm = P.trofeu; P.trofeu = null; F.e = 'solta'; F.t = 0;
      if (tm && P.set) { tm.updateWorldMatrix(true, false); tm.getWorldPosition(V3); P.set.worldToLocal(V3); const q = new THREE.Quaternion(); tm.getWorldQuaternion(q); if (tm.parent) tm.parent.remove(tm); P.set.add(tm); tm.position.copy(V3); tm.quaternion.copy(q);   // (o set só é deslocado, não girado)
        const d = dirDe(F.yaw); let ax = F.ox + d.x * 1.8, az = F.oz + d.z * 1.8; if (!naAgua(ax, az)) { ax = F.ox + d.x * 3.2; az = F.oz + d.z * 3.2; }
        tirarSolta(); P.solta = { m: tm, de: { x: V3.x, y: V3.y, z: V3.z }, ax, az, t: 0 }; }
      recado(T(TX.soltouRec), 2); parDiz('soltou', null, 0.5);
      await new Promise((ok) => setTimeout(ok, 950));
    }
    function tickSolta(dt) { const L2 = P.solta; if (!L2) return; L2.t += dt; const u = clamp(L2.t / 0.75, 0, 1), m = L2.m; m.position.set(lerp(L2.de.x, L2.ax, u), lerp(L2.de.y, Y_AGUA - 0.1, u) + Math.sin(u * Math.PI) * 0.7, lerp(L2.de.z, L2.az, u)); m.rotation.z = -u * 2.4; if (u >= 1) { respingo(L2.ax, L2.az, 7, 1.0); anel(L2.ax, L2.az, 0.7, 1.1); tirarSolta(); } }
    function tirarSolta() { const L2 = P.solta; P.solta = null; if (L2 && L2.m.parent) L2.m.parent.remove(L2.m); }

    // ---------------------------------------------------------------- (8.0.12) AS BOIAS que o barco atravessa (pedido do Herick): as de
    //   sinalização (com a luzinha) e as de armadilha (com a bandeirinha). O barco não bate nelas: passa, e a boia afunda, volta subindo e
    //   balança tombando para o lado de fora (uns 2,4 s), com respingo e anel na água. Todas numa malha só (1 chamada de desenho); só os
    //   vértices da boia que está balançando são refeitos, e só enquanto ela balança (parada, nada é enviado à placa de vídeo).
    const BOIAS_SIN = [[-7, -22, '#c8352b'], [7, -22, '#3a9a4a'], [-41, 18, '#f2c230'], [41, -2, '#c8352b'], [0, 36, '#f2c230'], [-18, 6, '#3a9a4a']];
    const BOIAS_ARM = [[-38, -2], [16, 20], [-24, 26], [40, 12], [-8, 44], [28, 50], [-44, 40], [6, 8]];
    const DUR_BOIA = 2.4;
    function montarBoias(A, nt, luz, set) {
      const g = new A.Geo(), L = [], uma = (x, z, fn) => { const i0 = g.p.length / 3; fn(); L.push({ x, z, i0, i1: g.p.length / 3, t: DUR_BOIA, ax: 1, az: 0 }); };
      for (const [x, z, c] of BOIAS_SIN) uma(x, z, () => { g.box(0.5, 0.5, 0.5, nt(c), x, Y_AGUA - 0.12, z); g.box(0.08, 0.9, 0.08, nt('#f4f4f0'), x, Y_AGUA + 0.38, z); g.box(0.2, 0.16, 0.2, luz('#f8ec9a'), x, Y_AGUA + 1.28, z); });
      for (const [x, z] of BOIAS_ARM) uma(x, z, () => { g.box(0.36, 0.3, 0.36, nt('#f2742a'), x, Y_AGUA - 0.1, z); g.box(0.04, 0.9, 0.04, nt('#3a3a40'), x, Y_AGUA + 0.2, z); g.box(0.28, 0.18, 0.02, nt('#c8352b'), x + 0.15, Y_AGUA + 0.9, z); });
      const m = g.malha(A.MAT); set.add(m);
      const pos = m.geometry.attributes.position, nor = m.geometry.attributes.normal;
      return { m, L, pos, nor, p0: Float32Array.from(pos.array), n0: Float32Array.from(nor.array) };
    }
    function girarV(src, dst, i, ox, oy, oz, dy, ux, uz, ca, sa) {   // Rodrigues de um vértice em volta do eixo horizontal (ux, 0, uz), pivô em (ox, oy, oz)
      const vx = src[i] - ox, vy = src[i + 1] - oy, vz = src[i + 2] - oz;
      const dot = ux * vx + uz * vz, cx = -uz * vy, cy = uz * vx - ux * vz, cz = ux * vy;   // u · v e u × v (u = (ux, 0, uz))
      dst[i] = vx * ca + cx * sa + ux * dot * (1 - ca) + ox;
      dst[i + 1] = vy * ca + cy * sa + oy + dy;
      dst[i + 2] = vz * ca + cz * sa + uz * dot * (1 - ca) + oz;
    }
    function tickBoias(dt) {
      const Bo = P.boias; if (!Bo) return;
      const b = P.barco, N = P.N, bu = b && b.visible && P.modo === 'leme' && N && b.userData.x != null ? b.userData : null;
      const c = bu ? Math.cos(bu.yaw) : 1, sn = bu ? Math.sin(bu.yaw) : 0, vel = N ? Math.abs(N.v) : 0;
      let mudou = false;
      for (const q of Bo.L) {
        if (bu && q.t > 1.2 && vel > 0.3) {                              // o casco passando por cima (a mesma caixa do ondeCai, com folga)
          const dx = q.x - bu.x, dz = q.z - bu.z, lx = dx * c - dz * sn, lz = dx * sn + dz * c;
          if (lx > -1.65 * ESC_B - 0.25 && lx < 2.3 * ESC_B + 0.25 && Math.abs(lz) < 0.85 * ESC_B + 0.25) {
            const d = Math.hypot(dx, dz) || 1; q.ax = dz / d; q.az = -dx / d; q.t = 0; q.k = clamp(0.6 + vel / 7, 0.6, 1.4);   // tomba para o lado de fora do barco
            respingo(q.x, q.z, 4, 0.8); anel(q.x, q.z, 0.7, 1.1);
          }
        }
        if (q.t < DUR_BOIA) {
          q.t = Math.min(DUR_BOIA, q.t + dt); const t = q.t, fim = t >= DUR_BOIA, k = q.k || 1;
          const dy = fim ? 0 : -0.34 * k * Math.exp(-1.7 * t) * Math.sin(5.0 * t), ang = fim ? 0 : 0.5 * k * Math.exp(-1.9 * t) * Math.sin(6.4 * t + 0.3);
          const ca = Math.cos(ang), sa = Math.sin(ang), ux = q.ax, uz = q.az, P0 = Bo.p0, N0 = Bo.n0, pa = Bo.pos.array, na = Bo.nor.array;
          for (let i = q.i0 * 3; i < q.i1 * 3; i += 3) {
            // Rodrigues em volta do eixo horizontal (ux, 0, uz), com o pivô na linha d'água da boia
            girarV(P0, pa, i, q.x, Y_AGUA, q.z, dy, ux, uz, ca, sa); girarV(N0, na, i, 0, 0, 0, 0, ux, uz, ca, sa);   // a posição (com pivô) e a normal (sem pivô), sem criar arrays por vértice
          }
          mudou = true;
        }
      }
      if (mudou) { Bo.pos.needsUpdate = true; Bo.nor.needsUpdate = true; }
    }

    // ---------------------------------------------------------------- (8.0.7) OS DOIS BARQUINHOS dos outros pescadores e as BATIDAS
    //   Cada um dá voltas num circuito longe das pedras (um a oeste, outro ao norte), desvia das pedras, do banco de areia e do barco do
    //   jogador (perto dele, vai devagar). Se o jogador bate num deles (ou no jet ski): os dois barcos balançam, o de fora gira, a água
    //   espirra, a câmera treme, o piloto reclama e quem veio junto comenta. 2,5 s até valer outra batida. Cada barco = 1 malha (o mesmo
    //   modelo, com outras cores, e o piloto de caixas dentro): 2 chamadas de desenho a mais.
    const ROTAS_NPC = [[[-20, -26], [-38, -14], [-42, 16], [-20, 16], [-24, -4]], [[0, 8], [16, 2], [40, 6], [44, 40], [24, 40], [2, 36]]];
    const CORES_NPC = [['#2a8a5a', '#f4d04a', '#3a6aa8'], ['#e8862a', '#f4f4f0', '#7a3a8a']];   // casco, camisa e boné do piloto
    function criarBarcosNpc(set, A, nt) {
      P.npcB = ROTAS_NPC.map((rota, i) => {
        const [cc, cam, bon] = CORES_NPC[i], nt2 = (c) => nt(c === '#c8352b' ? cc : c === '#1f3a6a' ? mis(cc, '#000000', 0.4) : c), g = geoBarco(A, nt2), px = -0.98, pz = -0.26;
        g.box(0.2, 0.74, 0.3, nt('#2a3a4a'), px, 0, pz); g.box(0.24, 0.52, 0.4, nt(cam), px, 0.74, pz); g.box(0.2, 0.22, 0.2, nt('#c89070'), px + 0.02, 1.27, pz); g.box(0.24, 0.07, 0.24, nt(bon), px + 0.03, 1.48, pz); g.box(0.12, 0.03, 0.22, nt(bon), px + 0.18, 1.48, pz);
        for (const sg of [-1, 1]) g.box(0.34, 0.09, 0.09, nt(cam), px + 0.2, 0.96, pz + sg * 0.15);
        const m = g.malha(A.MAT), grp = new THREE.Group(); grp.rotation.order = 'YXZ'; m.scale.set(ESC_NPC, 1, ESC_NPC); grp.add(m); set.add(grp);
        const [x, z] = rota[0], [x2, z2] = rota[1];
        return { grp, rota, k: 1, x, z, yaw: Math.atan2(-(z2 - z), x2 - x), v: 3.5, giro: 0, tGiro: 0, bate: 0, f: i * 1.7, tEst: 0 };
      });
    }
    function tickBarcosNpc(dt) {
      const L2 = P.npcB; if (!L2) return; const N = P.N, leme = !!(N && P.modo === 'leme'), bu = P.barco && P.barco.visible ? P.barco.userData : null;
      if (P.tBate > 0) P.tBate -= dt; if (P.bate > 0) { P.bate = Math.max(0, P.bate - dt * 1.5); const c = P.cam; if (c && leme) { c.py += (Math.random() - 0.5) * 0.5 * P.bate; c.px += (Math.random() - 0.5) * 0.35 * P.bate; } }
      for (const B of L2) {
        const [wx, wz] = B.rota[B.k]; if (Math.hypot(wx - B.x, wz - B.z) < 3) B.k = (B.k + 1) % B.rota.length;
        let ax = wx - B.x, az = wz - B.z; const la = Math.hypot(ax, az) || 1; ax /= la; az /= la;
        for (const [rx, rz, rr] of ROCHAS) { const dx = B.x - rx, dz = B.z - rz, q = Math.hypot(dx, dz) || 1, m = rr + 4.5; if (q < m) { const k = (m - q) / m * 2.2; ax += dx / q * k; az += dz / q * k; } }
        { const dx = B.x - BANCO.x, dz = B.z - BANCO.z, q = Math.hypot(dx, dz) || 1, m = BANCO.r + 4; if (q < m) { const k = (m - q) / m * 2.2; ax += dx / q * k; az += dz / q * k; } }
        let vAlvo = 4.2; const dJ = bu ? Math.hypot(B.x - bu.x, B.z - bu.z) : 99;
        if (dJ < 10) { const k = (10 - dJ) / 10; ax += (B.x - bu.x) / (dJ || 1) * k * 1.6; az += (B.z - bu.z) / (dJ || 1) * k * 1.6; vAlvo = lerp(4.2, 1.5, k); }
        if (B.tGiro > 0) { B.tGiro -= dt; B.yaw += B.giro * dt; B.giro *= Math.pow(0.3, dt); vAlvo = 0; }
        else { const alvo = Math.atan2(-az, ax); let da = alvo - B.yaw; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; B.yaw += clamp(da, -1.1 * dt, 1.1 * dt); }
        B.v = lerp(B.v, vAlvo, Math.min(1, dt * 1.2));
        const d = dirDe(B.yaw); B.x = clamp(B.x + d.x * B.v * dt, LIM.x0 + 2, LIM.x1 - 2); B.z = clamp(B.z + d.z * B.v * dt, -24, LIM.z1 - 2);
        if (bu && dJ < 3.3) {                                              // encostou no barco do jogador: separa os dois
          const nx = (B.x - bu.x) / (dJ || 1), nz = (B.z - bu.z) / (dJ || 1), sobra = 3.3 - dJ;
          if (leme) { N.x = clamp(N.x - nx * sobra * 0.5, LIM.x0, LIM.x1); N.z = clamp(N.z - nz * sobra * 0.5, Math.max(LIM.z0, PIER_Z + 2.5 * RB), LIM.z1); posBarco(N.x, N.z, N.yaw); B.x += nx * sobra * 0.5; B.z += nz * sobra * 0.5; if (!(P.tBate > 0)) bater(B, bu.x + nx * 1.65, bu.z + nz * 1.65, Math.max(Math.abs(N.v), B.v), null); }
          else { B.x += nx * sobra; B.z += nz * sobra; }
        }
        B.bate = Math.max(0, B.bate - dt * 1.3);
        const g = B.grp; g.position.set(B.x, Math.sin(P.t * 1.6 + B.f) * 0.03, B.z); g.rotation.y = B.yaw; g.rotation.x = Math.sin(P.t * 1.2 + B.f) * 0.03 + Math.sin(P.t * 22) * 0.1 * B.bate; g.rotation.z = Math.sin(P.t * 1.6 + B.f + 0.8) * 0.02 + Math.sin(P.t * 17) * 0.07 * B.bate;
        if (B.v > 2.5 && (B.tEst -= dt) <= 0) { B.tEst = 0.8; anel(B.x - d.x * 2.2, B.z - d.z * 2.2, 0.5, 1.0); }   // a marola atrás
      }
      const J = P.vivo && P.vivo.jet; if (leme && bu && J && J.x != null && !(P.tBate > 0) && Math.hypot(J.x - bu.x, J.z - bu.z) < 2.4) bater(null, (J.x + bu.x) / 2, (J.z + bu.z) / 2, Math.abs(N.v), J);
    }
    function bater(B, x, z, forca, jet) {
      P.tBate = 2.5; P.bate = 1; const N = P.N, k = clamp(0.6 + forca / 6, 0.7, 1.6);
      if (N) { N.v = -Math.max(1.4, Math.abs(N.v) * 0.45); N.jx = N.jz = 0; }
      if (B) { B.giro = (Math.random() < 0.5 ? -1 : 1) * (2.2 + k); B.tGiro = 1.1; B.bate = 1; B.v = 0; }
      if (jet) jet.pulo = 1;
      respingo(x, z, 16, k * 1.35); anel(x, z, 1.5, 1.3); som(); try { if (navigator.vibrate) navigator.vibrate([60, 30, 110]); } catch (e) { /* ok */ }
      recado(jet ? T(TX.jetGrito) : t(TX.gritos[Math.floor(Math.random() * TX.gritos.length)]), 2.6, true);
      parDiz('colisao', null, 0.9);
    }

    // ---------------------------------------------------------------- (8.0.7) QUEM VEIO JUNTO (companhia.js). No píer: em pé do lado do
    //   jogador, olhando para ele. Navegando: sentado no isopor, de frente para o piloto. Quando o jogador pesca, pesca junto (no barco
    //   em pé a bombordo, um pouco à frente; no píer, do outro lado: fora do caminho das câmeras), com a vara, a linha e a boia dele(a): olha, lança, espera, puxa e pega
    //   (60%) ou perde um peixinho. Fala do peixe do jogador (antes do cartão), do dele(a), de guardar ou soltar, da batida e quando escapa.
    //   Enquanto o jogador está com peixe na mão, o relógio dele(a) também para (só olha). Os peixes dele(a) não vão para a caixa.
    const CP = () => { try { return C.comp ? C.comp() : null; } catch (e) { return null; } };
    const PESCA_JOG = { x: 0.15 * ESC_B, z: 0.26 * ESC_B };                // (8.0.12) onde o jogador pesca no barco (local: um pouco à frente do meio, a boreste)
    const PAR_ISOPOR = { x: 1.28 * ESC_B, z: 0 }, PAR_BB = { x: 0.68 * ESC_B, z: -0.4 * ESC_B }, PAR_PIER = { x: -0.5, z: -32.3 }, PAR_PIER_PESCA = { x: 1.0, z: PIER_Z - 0.42 };   // pescando: um pouco à frente e do lado oposto ao das câmeras (que ficam atrás, a boreste / a oeste)
    function parDiz(ev, args, atraso) { const Q = P.par; if (!Q) return; const f = () => { if (P.par === Q) Q.cp.dizer(ev, args, Q.A); }; if (atraso) setTimeout(f, atraso * 1000); else f(); }
    function criarParMar() {
      tirarParMar(); const cp = CP(); if (!cp || !cp.ativo() || !P.set) return; const A = cp.criarAtor(); if (!A) return;
      A.poseFn = posePar; const Q = { A, cp, t: 0, ps: null, vara: null, peixe: null, ab: null }; P.par = Q;
      const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(8 * 3), 3)); Q.linha = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: P.noite ? 0x8a94a4 : 0xf4f4f0 })); Q.linha.frustumCulled = false; Q.linha.visible = false; P.set.add(Q.linha);
      Q.boia = new THREE.Mesh(P.boia.geometry, P.A.MAT); Q.boia.scale.setScalar(1.8); Q.boia.visible = false; P.set.add(Q.boia);
    }
    function tirarParMar() { const Q = P.par; P.par = null; if (!Q) return; varaPar(Q, false); tirarPeixePar(Q); for (const o of [Q.linha, Q.boia]) if (o && o.parent) o.parent.remove(o); if (Q.linha) { Q.linha.geometry.dispose(); Q.linha.material.dispose(); } Q.A.poseFn = null; try { Q.cp.soltarAtor(Q.A); } catch (e) { /* já saiu */ } }
    function varaPar(Q, sim) {
      if (!sim) { const Vr = Q.vara; Q.vara = null; if (Vr) { if (Vr.raiz.parent) Vr.raiz.parent.remove(Vr.raiz); Vr.raiz.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); } return; }
      const m = Q.A.m; if (Q.vara || !m || !m.bracoD || !m.bracoD.cotovelo) return; const Vr = criarVara(Q.cp.quem() === 'cadu' ? 3 : 1); Vr.raiz.position.set(0, -0.27, 0); Vr.raiz.rotation.set(0, 0, -2.47); m.bracoD.cotovelo.add(Vr.raiz); Q.vara = Vr;
    }
    function tirarPeixePar(Q) { const tm = Q.peixe; Q.peixe = null; Q.ab = null; if (tm && tm.parent) tm.parent.remove(tm); }
    function noBarco(lx, lz) { const u = P.barco.userData, sy = Math.sin(u.yaw), cy = Math.cos(u.yaw); return { x: u.x + cy * lx + sy * lz, z: u.z - sy * lx + cy * lz }; }
    function poe(A, x, z, yaw, assento) { A.x = X0 + x; A.z = z; A.yaw = A.yawAlvo = yaw; A.andando = false; A.y = 0; A.sentado = !!assento; if (assento) A.assento = assento; }
    function tickPar(dt) {
      const Q = P.par; if (!Q) return; const A = Q.A, F = P.F; Q.t += dt; let pesca = false;
      if (P.modo === 'leme' && P.N && P.barco) { const p = noBarco(PAR_ISOPOR.x, PAR_ISOPOR.z); poe(A, p.x, p.z, P.N.yaw + Math.PI, 0.56); }
      else if (P.modo === 'pesca' && F) { pesca = true; if (F.modo === 'barco' && P.barco) { const p = noBarco(PAR_BB.x, PAR_BB.z); poe(A, p.x, p.z, P.barco.userData.yaw + Math.PI / 2, 0); }   /* em pé a bombordo, pescando para esse lado */ else poe(A, PAR_PIER_PESCA.x, PAR_PIER_PESCA.z, SUL, 0); }
      else { const J = S().jog, jx = J ? J.x - X0 : 0, jz = J ? J.z : -31.4; poe(A, PAR_PIER.x, PAR_PIER.z, Math.atan2(-(jz - PAR_PIER.z), jx - PAR_PIER.x), 0); }
      if (pesca) tickPescaPar(Q, dt); else if (Q.ps || Q.vara) { Q.ps = null; varaPar(Q, false); tirarPeixePar(Q); Q.linha.visible = Q.boia.visible = false; }
    }
    function pontaDe(Vr) { Vr.ponta.updateWorldMatrix(true, false); Vr.ponta.getWorldPosition(V3); P.set.worldToLocal(V3); return { x: V3.x, y: V3.y, z: V3.z }; }
    function tickPescaPar(Q, dt) {
      const F = P.F, A = Q.A; if (!Q.vara) varaPar(Q, true); if (!Q.vara) return;
      const quieto = F && (F.e === 'fisgada' || F.e === 'mostra' || F.e === 'card' || F.e === 'trofeu' || F.e === 'solta');   // o jogador com peixe na mão: só olha
      let s = Q.ps; if (!s) s = Q.ps = { e: 'olha', t: 0, dur: rnd(1.5, 4) }; if (!quieto) s.t += dt;
      Q.quieto = quieto; Q.vara.raiz.visible = !quieto && s.e !== 'pega';
      if (quieto) {                                                        // larga a vara um instante e vira para ver o peixe do jogador (não entra na frente da câmera)
        if (s.e === 'pega') { tirarPeixePar(Q); s.e = 'olha'; s.t = 0; s.dur = rnd(2, 4); }
        const J = S().jog; if (J) A.yaw = A.yawAlvo = Math.atan2(-(J.z - A.z), J.x - A.x); Q.linha.visible = Q.boia.visible = false; return;
      }
      const tip = pontaDe(Q.vara);
      switch (s.e) {
        case 'olha': if (s.t > s.dur) { const dd = dirDe(A.yaw + (F && F.modo === 'pier' ? 0.28 : 0)); let alvo = null; for (let k = 0, dist = rnd(4, 6.5); k < 4 && !alvo; k++, dist *= 0.75) { const x = A.x - X0 + dd.x * dist, z = A.z + dd.z * dist; if (naAgua(x, z)) alvo = { x, z }; } if (alvo) { s.e = 'lanca'; s.t = 0; s.alvo = alvo; s.de = null; s.b = null; } else s.t = 0; } break;
        case 'lanca': { const u = clamp(s.t / 0.95, 0, 1); if (u >= 0.42) { if (!s.de) s.de = { x: tip.x, y: tip.y, z: tip.z }; const v = clamp((u - 0.42) / 0.58, 0, 1); s.b = { x: lerp(s.de.x, s.alvo.x, v), y: lerp(s.de.y, Y_AGUA + 0.05, v) + Math.sin(v * Math.PI) * 1.2, z: lerp(s.de.z, s.alvo.z, v) }; }
          if (u >= 1) { s.e = 'espera'; s.t = 0; s.dur = rnd(8, 20); anel(s.alvo.x, s.alvo.z, 0.3, 0.7); } break; }
        case 'espera': s.b = { x: s.alvo.x, y: Y_AGUA + 0.05 + Math.sin(P.t * 2.1 + 1) * 0.015, z: s.alvo.z }; if (s.t > s.dur && !quieto) { s.e = 'puxa'; s.t = 0; s.dur = rnd(2.2, 3.8); s.pega = Math.random() < 0.6; s.tR = 0; respingo(s.alvo.x, s.alvo.z, 3, 0.6); } break;
        case 'puxa': { const u = clamp(s.t / s.dur, 0, 1); s.b = { x: lerp(s.alvo.x, tip.x, u * 0.55) + Math.sin(P.t * 9) * 0.15, y: Y_AGUA - 0.02, z: lerp(s.alvo.z, tip.z, u * 0.55) + Math.cos(P.t * 7) * 0.15 }; if ((s.tR -= dt) <= 0) { s.tR = 0.4; respingo(s.b.x, s.b.z, 2, 0.6); }
          if (u >= 1) { if (s.pega) { s.e = 'pega'; s.t = 0; peixePar(Q, s.b, F && F.modo === 'barco'); } else { s.e = 'escapa'; s.t = 0; respingo(s.b.x, s.b.z, 4, 0.8); parDiz('elaPerdeu'); } } break; }
        case 'pega': if (s.t > 3.4) { tirarPeixePar(Q); s.e = 'olha'; s.t = 0; s.dur = rnd(2, 4); } break;
        case 'escapa': if (s.t > 1.4) { s.e = 'olha'; s.t = 0; s.dur = rnd(2, 4); } break;
        default: break;
      }
      const fio = (s.e === 'lanca' && !!s.b) || s.e === 'espera' || s.e === 'puxa'; Q.linha.visible = fio; Q.boia.visible = fio && s.e !== 'puxa';
      if (fio) { const b = s.b, a = Q.linha.geometry.attributes.position, sag = s.e === 'espera' ? 0.6 : 0.08; Q.boia.position.set(b.x, b.y, b.z); for (let k = 0; k < 8; k++) { const u = k / 7; a.setXYZ(k, lerp(tip.x, b.x, u), lerp(tip.y, b.y, u) - Math.sin(u * Math.PI) * sag, lerp(tip.z, b.z, u)); } a.needsUpdate = true; }
      const verga = s.e === 'puxa' ? 0.7 : 0; for (let k = 1; k < 4; k++) Q.vara.segs[k].rotation.z = verga * [0, 0.22, 0.32, 0.42][k];
    }
    // o peixinho dele(a): um incomum (às vezes um raro, de barco), deitado de lado nas mãos, como o do jogador
    function peixePar(Q, b, barco) {
      const lst = []; PEIXES.forEach((p, i) => { if (p.r === 1 || (barco && p.r === 2 && Math.random() < 0.25)) lst.push(i); }); const i = lst[Math.floor(Math.random() * lst.length)], pe = PEIXES[i], kg = lerp(pe.kg0, pe.kg1, Math.random() * 0.7);
      respingo(b.x, b.z, 6, 1.1); parDiz('elaPegou', [T(pe.nome)]); const m = Q.A.m; if (!m || !m.corpo) return;
      const tm = malhaPeixe(i, kg), L = clamp(com(() => AR.comprimentoDe(i, kg)), 0.3, 0.9); tm.scale.setScalar(L); tm.geometry.computeBoundingBox(); const bb = tm.geometry.boundingBox, ab = poseTrofeu(L, (bb.max.y - bb.min.y) * L); ab.yP = ab.y + 0.05 - bb.min.y * L;
      tm.position.set(ab.x + 0.03, ab.yP, 0); tm.rotation.set(0, Math.PI / 2, 0); m.corpo.add(tm); Q.peixe = tm; Q.ab = ab;
    }
    // a pose dele(a) pescando (por cima da pose normal; sentado no isopor ou sem vara: a pose normal manda)
    function posePar(A, m) {
      const Q = P.par, s = Q && Q.ps; if (!s || !Q.vara || Q.quieto || !m || !m.bracoD) return; const tt = P.t + 1.3; let dz = 0.5, dx = 0.12, cz = 1.05, ez = 0.72, ex = -0.42, ecz = 0.95, lean = 0;
      if (s.e === 'pega' && Q.ab) { const a = Q.ab, bal = Math.sin(tt * 1.6) * 0.02; m.bracoE.rotation.z = m.bracoD.rotation.z = a.rz + bal; m.bracoE.rotation.x = -a.rx; m.bracoD.rotation.x = a.rx; usarCotovelo(m.bracoE, 0.001, a.cz); usarCotovelo(m.bracoD, 0.001, a.cz); if (m.corpo) m.corpo.rotation.z = -0.04; return; }
      switch (s.e) {
        case 'lanca': { const u = clamp(s.t / 0.95, 0, 1); if (u < 0.4) { const k = suave(u / 0.4); dz = lerp(0.5, 1.6, k); dx = lerp(0.12, -0.3, k); cz = lerp(1.05, 0.85, k); lean = 0.1 * k; } else { const k = suave(clamp((u - 0.4) / 0.25, 0, 1)); dz = lerp(1.6, 0.35, k); dx = lerp(-0.3, 0.12, k); cz = 0.88; lean = lerp(0.1, -0.06, k); } break; }
        case 'espera': dz = 0.5 + Math.sin(tt * 1.1) * 0.02; break;
        case 'puxa': dz = 1.0 + Math.sin(tt * 18) * 0.05; cz = 0.85; ez = 0.95; ex = -0.5; ecz = 1.05 + Math.sin(tt * 14) * 0.25; lean = 0.15; break;
        case 'escapa': dz = 0.7; lean = -0.05; break;
        default: dz = 0.55 + Math.sin(tt * 1.3) * 0.02; break;
      }
      m.bracoD.rotation.z = dz; m.bracoD.rotation.x = dx; usarCotovelo(m.bracoD, 0, cz); m.bracoE.rotation.z = ez; m.bracoE.rotation.x = ex; usarCotovelo(m.bracoE, 0, ecz); if (m.corpo) m.corpo.rotation.z = lean;
    }
    function tick(dt) {
      if (!P.set) return; P.t += dt; if (P.tRec > 0 && (P.tRec -= dt) <= 0) recado('');
      tickFx(dt); tickVivo(dt); if (P.modo === 'leme' && P.N) tickLeme(dt); else if (P.modo === 'pesca' && P.F) tickPesca(dt); tickCardume(dt); relogio(dt);
      tickBarcosNpc(dt); tickPar(dt); tickBoias(dt);
    }
    // (8.0.7) O RELÓGIO ANDA pescando e navegando, como na pesca do lago (antes só cada lance que mordia custava 20 min). Para nos menus,
    //   no cartão, na cena da fisgada e mostrando o peixe. Escureceu (barco) ou o píer fechou: volta para a marina.
    function relogio(dt) {
      const F = P.F, N = P.N; if (!F && !N) return;
      if ((P.tPausa = (P.tPausa || 0) - dt) <= 0) { P.tPausa = 0.25; P.pausa = !!(P.painel || document.getElementById('mtCard') || P.troca || (typeof Dialogo !== 'undefined' && Dialogo.aberto && Dialogo.aberto())); }
      if (P.pausa || (F && (F.e === 'fisgada' || F.e === 'mostra' || F.e === 'card' || F.e === 'trofeu' || F.e === 'solta'))) return;
      try { api.tickHorario(dt); } catch (e) { return; }
      if ((P.tRel = (P.tRel || 0) - dt) > 0) return; P.tRel = 1; pintarInfo();
      if (F && !P.voltaForcada && (F.e === 'pronto' || F.e === 'espera' || F.e === 'forca')) { const m = podePescar(F.modo); if (m && (C.dd().hora >= (F.modo === 'barco' ? H_BARCO : 22.5))) { P.voltaForcada = true; recado(m, 3.5); setTimeout(() => { if (P.F === F) fimPesca(); }, 1600); } }
    }
    function limpar() { try { if (P.F) { const F = P.F; P.F = null; F.fim(); } if (P.N) { const N = P.N; P.N = null; N.fim(); } desmontar(); } catch (e) { /* já saiu */ } P.loja = null; MusicaMar.parar(); P.musAntes = null; }   // (8.0.5) saiu do jogo: a música do mar para também na lojinha
    return { hub, tick, limpar, abrirLoja, abrirCatalogo, abrirCaixa, sv, decorarLoja, tickLoja, sairLoja, atenderLoja, nomeVendedor, txtVendedor, geoBarco, musica: MusicaMar, icones: { iconeVara, iconeIsca, iconeBarco }, _P: P, _logica: L, com, _f: { montar, desmontar, prof, navegar, pescaria, pescarAqui, fimNavegar, apertar, pararPesca, abrirHud, vistaPier, icone, preco, sortear, pegou, malhaPeixe, ondeCai, naAgua, girar, maisDificil, comecarFisgada, novoCliente, PONTOS_LOJA }, _dados: DADOS };
  }

  window.FutebolJS.registrarFase({ id: 'pescamar', nome: 'Pesca no mar', nucleoMinimo: '8.0.0', iniciar: async () => {}, criar, _dados: DADOS, _sortear: sortear, _dif: DIF_MAR_K, _fugas: fugas, _ajustarMar: ajustarMar, _pesoMar: pesoMar, ISCA_REF });
})();
