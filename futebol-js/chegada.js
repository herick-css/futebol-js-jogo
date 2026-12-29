/* =====================================================================
   FUTEBOL JS · chegada.js · (8.4.0, pedido do Herick) A CHEGADA DOS TIMES AO ESTÁDIO
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'chegada' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa: o livre.js
     (cenaOnibus, na abertura da partida), com cena(id, op); e tunel(op), os dois times lado a lado antes de entrar (cenaVestiario).
   - O PEDIDO: "entrada do ônibus, ela não é densificada, ela não é polida, sempre é igual (...) não tem uma informação nenhuma para a direita, tem uma
     linha aleatória no chão (...) para jogo fora, para jogo em casa, uma apresentação um pouquinho diferente desses ônibus chegando".
   - AS CHEGADAS. Em casa (CASA): 'corredor' a torcida abraça o ônibus e os jogadores passam entre os gradis · 'avenida' o comboio visto do alto, com os batedores ·
     'batuque' dentro do ônibus, a turma cantando · 'garagem' o pessoal do clube recebe o time · 'vaiado' o ADVERSÁRIO chega debaixo de vaia.
     Fora (FORA): 'hostil' o portão do rival · 'silencio' dentro do ônibus, só torcida contra lá fora · 'doca' a doca dos visitantes e a bagagem ·
     'cantinho' a torcida que viajou · 'donos' o mandante chega em festa. Campo neutro (NEUTRO): as que não têm dono da casa.
   - OS CENÁRIOS (3): a RUA do estádio (avenida, prédios, gradis, a fachada com o portão das delegações), a GARAGEM (o piso pintado para o ônibus, o caminho
     até a porta, os murais, os carrinhos de rouparia) e o ÔNIBUS POR DENTRO (com a rua passando nas janelas).
   - As pessoas de perto são os bonecos de sempre, com os atos do vestiario.js (ator: o pé não desliza); a multidão é do multidao.js (uma chamada).
   - O clima e a hora são os da partida (a rua fica em y = 0, onde a chuva do jogo cai). Desempenho: cada cenário é 1 malha + 1 folha de placas.
   - (9.5.0, pedido do Herick) Quem desce faz fila dentro do ônibus e sai pela porta (comitiva); ninguém some no meio do quadro.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const t = (k, ...a) => { let s = T(k); a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
  const suave = (k) => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
  const css = (h) => '#' + h.toString(16).padStart(6, '0'), lum = (h) => (((h >> 16) & 255) * 0.3 + ((h >> 8) & 255) * 0.59 + (h & 255) * 0.11) / 255;
  const escuro = (h, k) => new THREE.Color(h).multiplyScalar(k).getHex(), sobre = (h) => (lum(h) > 0.55 ? '#14181f' : '#ffffff');
  const pk = (l) => l[Math.floor(Math.random() * l.length)];
  const TX = {
    corredor: X('A torcida do {0} abraça o ônibus na chegada', 'The {0} fans surround the bus on arrival', 'La afición del {0} abraza el autobús a su llegada', 'I tifosi del {0} abbracciano il pullman all’arrivo', 'Les supporters du {0} entourent le bus à son arrivée'),
    avenida: X('O ônibus do {0} abre caminho na avenida', 'The {0} bus makes its way down the avenue', 'El autobús del {0} se abre paso en la avenida', 'Il pullman del {0} si fa strada nel viale', 'Le bus du {0} se fraie un chemin sur l’avenue'),
    batuque: X('Dentro do ônibus do {0}: batuque até o portão', 'Inside the {0} bus: drumming all the way to the gate', 'Dentro del autobús del {0}: percusión hasta el portón', 'Nel pullman del {0}: percussioni fino al cancello', 'Dans le bus du {0} : percussions jusqu’au portail'),
    garagem: X('Em casa: o pessoal do clube recebe o {0}', 'At home: the club staff welcome {0}', 'En casa: el personal del club recibe al {0}', 'In casa: lo staff del club accoglie il {0}', 'À la maison : le personnel du club accueille le {0}'),
    vaiado: X('O {0} chega debaixo de vaia', '{0} arrive to a chorus of boos', 'El {0} llega entre abucheos', 'Il {0} arriva tra i fischi', 'Le {0} arrive sous les sifflets'),
    hostil: X('Território do rival: o {0} chega sem baixar a cabeça', 'Rival territory: {0} arrive with their heads up', 'Territorio rival: el {0} llega con la cabeza en alto', 'Territorio nemico: il {0} arriva a testa alta', 'En terrain adverse : le {0} arrive la tête haute'),
    silencio: X('Silêncio no ônibus do {0}: lá fora, só torcida contra', 'Silence on the {0} bus: outside, only rival fans', 'Silencio en el autobús del {0}: afuera, solo rivales', 'Silenzio nel pullman del {0}: fuori, solo tifosi avversari', 'Silence dans le bus du {0} : dehors, que des adversaires'),
    doca: X('A doca dos visitantes: o {0} descarrega e estica as pernas', 'The visitors’ dock: {0} unload and stretch their legs', 'El muelle visitante: el {0} descarga y estira las piernas', 'L’ingresso ospiti: il {0} scarica e si sgranchisce le gambe', 'Le quai visiteurs : le {0} décharge et se dégourdit les jambes'),
    cantinho: X('Vieram de longe: a torcida do {0} espera no portão', 'They came a long way: the {0} fans wait at the gate', 'Vinieron de lejos: la afición del {0} espera en el portón', 'Sono venuti da lontano: i tifosi del {0} aspettano al cancello', 'Ils viennent de loin : les supporters du {0} attendent au portail'),
    donos: X('O dono da casa chegou: a festa é do {0}', 'The home side are here: it’s {0}’s party', 'Llegó el dueño de casa: la fiesta es del {0}', 'Ecco i padroni di casa: la festa è del {0}', 'Le maître des lieux est là : la fête est au {0}'),
    tunel: X('Lado a lado no túnel: ninguém quer olhar primeiro', 'Side by side in the tunnel: nobody wants to look first', 'Lado a lado en el túnel: nadie quiere mirar primero', 'Fianco a fianco nel tunnel: nessuno vuole guardare per primo', 'Côte à côte dans le tunnel : personne ne veut regarder en premier'), campo: X('CAMPO', 'PITCH', 'CAMPO', 'CAMPO', 'TERRAIN'), respeito: X('RESPEITO', 'RESPECT', 'RESPETO', 'RISPETTO', 'RESPECT'),
    deleg: X('DELEGAÇÕES', 'TEAMS', 'DELEGACIONES', 'SQUADRE', 'ÉQUIPES'), visit: X('VISITANTES', 'VISITORS', 'VISITANTES', 'OSPITI', 'VISITEURS'), vest: X('VESTIÁRIOS', 'DRESSING ROOMS', 'VESTUARIOS', 'SPOGLIATOI', 'VESTIAIRES'),
    onib: X('ÔNIBUS', 'COACH', 'AUTOBÚS', 'PULLMAN', 'BUS'), portao: X('PORTÃO {0}', 'GATE {0}', 'PUERTA {0}', 'CANCELLO {0}', 'PORTE {0}'), bem: X('BEM-VINDOS', 'WELCOME', 'BIENVENIDOS', 'BENVENUTI', 'BIENVENUE'), casa: X('AQUI É CASA', 'THIS IS HOME', 'ESTA ES CASA', 'QUESTA È CASA', 'ICI C’EST CHEZ NOUS'),
    imp: X('IMPRENSA', 'PRESS', 'PRENSA', 'STAMPA', 'PRESSE'), saida: X('SAÍDA', 'EXIT', 'SALIDA', 'USCITA', 'SORTIE'), roup: X('ROUPARIA', 'KIT ROOM', 'UTILERÍA', 'MAGAZZINO', 'LINGERIE'),
    f1: X('EU ACREDITO', 'I BELIEVE', 'YO CREO', 'IO CI CREDO', 'J’Y CROIS'), f2: X('JOGUEM POR NÓS', 'PLAY FOR US', 'JUEGUEN POR NOSOTROS', 'GIOCATE PER NOI', 'JOUEZ POUR NOUS'), f3: X('HOJE É DIA', 'TODAY’S THE DAY', 'HOY ES EL DÍA', 'OGGI È IL GIORNO', 'C’EST LE JOUR'), f4: X('FALTEI NO TRABALHO POR VOCÊS', 'I SKIPPED WORK FOR YOU', 'FALTÉ AL TRABAJO POR USTEDES', 'HO SALTATO IL LAVORO PER VOI', 'J’AI SÉCHÉ LE BOULOT POUR VOUS'),
    h1: X('PEGARAM TRÂNSITO?', 'BAD TRAFFIC?', '¿MUCHO TRÁFICO?', 'TROVATO TRAFFICO?', 'DES BOUCHONS ?'), h2: X('A VOLTA VAI SER LONGA', 'IT’LL BE A LONG RIDE HOME', 'LA VUELTA SERÁ LARGA', 'IL RITORNO SARÀ LUNGO', 'LE RETOUR SERA LONG'), h3: X('AQUI VOCÊS NÃO CANTAM', 'NO SINGING HERE', 'AQUÍ NO CANTAN', 'QUI NON SI CANTA', 'ICI ON NE CHANTE PAS'),
    l1: X('ONDE VOCÊ FOR, EU VOU', 'WHEREVER YOU GO, I GO', 'A DONDE VAYAS, VOY', 'OVUNQUE ANDRAI, CI SARÒ', 'OÙ TU VAS, J’Y VAIS'), l2: X('POUCOS, MAS BARULHENTOS', 'FEW BUT LOUD', 'POCOS PERO RUIDOSOS', 'POCHI MA RUMOROSI', 'PEU MAIS BRUYANTS'),
  };
  const CASA = ['corredor', 'avenida', 'batuque', 'garagem', 'vaiado'], FORA = ['hostil', 'silencio', 'doca', 'cantinho', 'donos'], NEUTRO = ['corredor', 'avenida', 'batuque', 'doca', 'cantinho'];
  const DOADV = { vaiado: 1, donos: 1 };                                // quem chega é o adversário

  let VS = null, MU = null;
  async function preparar() { VS = VS || await Fases.carregar('vestiario'); if (!MU) { await Fases.carregar('multidao'); MU = window.Multidao; } }

  // ================================================================== O PALCO (os bonecos, a multidão, a câmera e o descarte)
  function palco(op, em) {
    const g = new THREE.Group(); g.position.set(em[0], em[1], em[2]); const S = { g, op, atores: [], coisas: [], bon: [] };
    S.L = new Lote(); S.luz = new Lote(); S.B = (w, h, d, c, x, y, z, gi) => S.L.caixa(w, h, d, c, x, y, z, null, gi || null); S.P = MU.placas(1024);
    S.pessoa = (m, x, z, ang, o) => { if (m.etiqueta) m.etiqueta.visible = false; ATLETAS.delete(m); if (m.raiz.parent) m.raiz.parent.remove(m.raiz); g.add(m.raiz); if (!m.fundido) try { fundirAtleta(m); m.sombra.layers.set(0); } catch (e) { /* desenha em partes */ } S.bon.push(m); const a = VS.ator(m, x, z, ang, o); S.atores.push(a); a.grupo = S.atores; return a; };
    S.mais = (c) => { S.coisas.push(c); g.add(c.malha); return c; };      // o que veio do multidao.js
    S.pronto = () => { if (S.L.pos.length) g.add(S.L.malha(MAT_CORES)); if (S.luz.pos.length) g.add(S.luz.malha(new THREE.MeshBasicMaterial({ vertexColors: true }))); g.add(S.P.pronta()); };
    S.cam = (px, py, pz, tx, ty, tz) => { camera.position.set(em[0] + px, em[1] + py, em[2] + pz); camera.lookAt(em[0] + tx, em[1] + ty, em[2] + tz); };
    // planos: [[até quando, (k, tt) => a câmera], ...]
    S.planos = (L) => (tt) => { let i = 0; while (i < L.length - 1 && tt >= L[i][0]) i++; const a0 = i ? L[i - 1][0] : 0; S.cam(...L[i][1](lim((tt - a0) / (L[i][0] - a0), 0, 1), tt)); };
    S.anda = (tt, tm) => { for (const c of S.coisas) c.quadro(tt); const q = tm == null ? tt : tm; for (const a of S.atores) { if (a.some) { const v = a.some(q); a.m.raiz.visible = !v; if (v) continue; } if (a.alto) { const L = a.em(q).L; a.y0 = a.alto(L.x, L.z, q); } a.quadro(q); } };
    S.fechar = () => { if (g.parent) g.parent.remove(g); for (const c of S.coisas) c.fechar(); for (const m of S.bon) { try { descartarBoneco(m.raiz); if (m.raiz.parent) m.raiz.parent.remove(m.raiz); } catch (e) { /* já foi */ } } g.traverse((o) => { if (o.geometry && o.geometry !== SHADOW_GEO) o.geometry.dispose(); if (o.material && o.material !== MAT_CORES && o.material !== SHADOW_MAT) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); };
    return S;
  }
  // gente de serviço (segurança, polícia, rouparia, cozinha, limpeza): a roupa e o acessório
  const PELES = ['#f1c9a5', '#e0ac7e', '#bf8159', '#946042', '#6b4127', '#4a2c1b'], CABS = ['#1c140f', '#3a2a1c', '#6b4a2b', '#141414'];
  function servico(tipo, n) {
    const r = (k) => ((sin(n * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1, R = { seg: ['#1b1d22', '#1b1d22', '#23262d'], pol: ['#39424f', '#2a323d', '#252b35'], roup: ['#2f5f8f', '#24496e', '#23262d'], coz: ['#f4f4f0', '#dcdcd6', '#3a4048'], limpa: ['#2f8f6a', '#24705a', '#2f3a4f'], fiscal: ['#f0a52a', '#c8d42a', '#2f3a4f'], med: ['#f4f4f0', '#c8202e', '#2f3a4f'] }[tipo];
    const m = makeAthlete({ camisa: R[0], listra: R[1], gola: R[1], numero: '', calcao: R[2], meia: R[2], calca: R[2], meiao: 2, manga: tipo === 'fiscal' || tipo === 'coz' ? 0 : 1, sola: '#1d1f24', pele: PELES[Math.floor(r(1) * 6)], cabelo: CABS[Math.floor(r(2) * 4)], estilo: Math.floor(r(3) * 14), barba: tipo !== 'coz' && r(4) < 0.3 ? 1 : 0, nome: ' ', fundoNome: 'rgba(0,0,0,0)' });
    const H = new Lote(), k = tipo === 'pol' ? 0x2a323d : tipo === 'coz' ? 0xf4f4f0 : 0; if (k) { H.caixa(0.54, tipo === 'coz' ? 0.26 : 0.14, 0.58, k, -0.01, tipo === 'coz' ? 2.02 : 1.95, 0); if (tipo === 'pol') H.caixa(0.2, 0.04, 0.44, 0x151920, 0.32, 1.9, 0); }
    if (tipo === 'pol') { H.caixa(0.36, 0.42, 0.62, 0x1c222b, 0, 1.08, 0); H.caixa(0.37, 0.09, 0.4, 0xe8e8e2, 0, 1.14, 0); }
    if (H.pos.length) m.corpo.add(H.malha(MAT_CORES));
    return m;
  }

  // ================================================================== O ÔNIBUS (12 m; a frente em x+; a porta em x = 4,45, do lado z+)
  function onibus(o) {
    const [c1, c2] = o.cores.map(MU.hexDe), B = new Lote(), lz = new Lote(), g = new THREE.Group(), P = MU.placas(1024), esc = escuro(c1, 0.55), q = (w, h, d, c, x, y, z, gi) => B.caixa(w, h, d, c, x, y, z, null, gi || null);
    // a lataria: a saia, o corpo até a janela, as colunas, a faixa de cima, o teto arredondado em dois degraus e o ar-condicionado
    for (const s of [-1, 1]) {
      const z = s * 1.24, porta = s > 0;                                   // os painéis de lado deixam o vão da porta (3,9 a 5,0) no lado z+
      for (const [x0, x1] of porta ? [[-6, 3.9], [5.0, 6]] : [[-6, 6]]) { const w = x1 - x0, x = (x0 + x1) / 2; q(w, 0.62, 0.1, esc, x, 0.66, z); q(w, 0.78, 0.1, c1, x, 1.36, z); q(w, 0.5, 0.1, c1, x, 3.02, z); q(w, 0.07, 0.02, c2, x, 1.02, s * 1.295); }
      for (let i = 0; i <= 7; i++) { const x = -5.94 + i * 1.4; q(0.12, 1.05, 0.1, i % 7 ? 0x1b2430 : c1, x, 2.25, z); } q(0.14, 2.3, 0.1, c1, 5.93, 2.1, z);
      q(9.2, 0.16, 0.02, c2, -1.2, 1.7, s * 1.296);
      for (const x of [-1.9, 0.4]) { q(1.9, 0.5, 0.02, escuro(c1, 0.48), x, 0.68, s * 1.296); q(0.2, 0.05, 0.03, 0xb9bec6, x, 0.86, s * 1.3); }   // as tampas do bagageiro
      for (const x of [-4, 3.0]) { for (let k = 0; k < 7; k++) { const a = PI * k / 6; q(0.34, 0.12, 0.12, 0x101216, x + cos(a) * 0.66, 0.5 + sin(a) * 0.62, s * 1.27, [0, 0, a * 180 / PI + 90]); } q(1.16, 0.5, 0.1, 0x0b0c0e, x, 0.72, s * 1.262); }   // a caixa de roda
    }
    q(1.1, 0.5, 0.1, c1, 4.45, 3.02, 1.24); q(1.1, 0.14, 0.1, 0x1b1d22, 4.45, 0.42, 1.24);
    q(12, 0.12, 2.5, 0x2b2f36, 0, 0.42, 0); q(12, 0.1, 2.58, c1, 0, 3.3, 0); q(11.8, 0.1, 2.3, 0xe8eaec, 0, 3.4, 0); q(3.4, 0.26, 1.7, 0xc9ccd1, -2.4, 3.55, 0); q(2.9, 0.05, 1.3, 0x8f959d, -2.4, 3.7, 0); q(1.4, 0.16, 1.3, 0xc9ccd1, 2.6, 3.5, 0);
    // a frente: o para-brisa, a testeira do letreiro, a grade, os faróis e os limpadores; a traseira: o vidro, as lanternas e o motor
    q(0.1, 0.9, 2.5, c1, 6.0, 1.22, 0); q(0.12, 0.34, 2.56, 0x1b1d22, 6.06, 0.56, 0); q(0.1, 0.42, 2.5, 0x14181f, 6.0, 3.05, 0); q(0.06, 0.24, 1.3, 0x1b1d22, 6.05, 1.12, 0); for (let i = 0; i < 4; i++) q(0.07, 0.03, 1.2, 0x6b727a, 6.07, 1.03 + i * 0.06, 0); q(0.04, 0.07, 2.4, c2, 6.06, 1.56, 0);
    for (const s of [-1, 1]) { q(0.05, 0.04, 0.9, 0x15171b, 6.09, 1.84, s * 0.55, [8 * s, 0, 0]); q(0.4, 0.06, 0.06, 0x1b1d22, 6.2, 2.9, s * 1.3); q(0.1, 0.44, 0.24, 0x1b1d22, 6.4, 2.62, s * 1.44); lz.caixa(0.05, 0.2, 0.44, 0xfff3c4, 6.07, 1.2, s * 0.95); lz.caixa(0.05, 0.08, 0.3, 0xf2a53a, 6.07, 0.98, s * 1.0); lz.caixa(0.05, 0.34, 0.22, 0xc81e1e, -6.05, 1.3, s * 1.05); lz.caixa(0.05, 0.1, 0.22, 0xf2a53a, -6.05, 1.05, s * 1.05); }
    q(0.1, 1.5, 2.5, c1, -6.0, 1.2, 0); q(0.1, 0.5, 2.5, c1, -6.0, 3.05, 0); q(0.12, 0.34, 2.56, 0x1b1d22, -6.06, 0.56, 0); for (let i = 0; i < 6; i++) q(0.05, 0.05, 1.5, 0x15171b, -6.06, 0.95 + i * 0.1, 0);
    // por dentro: o piso, os bancos e quem está sentado (só a silhueta, atrás do vidro escuro); a luz do teto
    q(11.6, 0.06, 2.36, 0x23272e, 0, 0.95, 0); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const x = -5.1 + i * 1.3; if (s > 0 && x > 3.2) continue; q(0.14, 0.95, 0.9, 0x39424f, x - 0.25, 1.75, s * 0.66); q(0.5, 0.14, 0.9, 0x39424f, x, 1.36, s * 0.66); }
    lz.caixa(10.6, 0.03, 0.2, 0xfff0cc, -0.3, 3.2, 0); q(0.5, 0.16, 0.74, 0x3a4048, 4.45, 0.68, 0.86); q(0.4, 0.14, 0.74, 0x3a4048, 4.45, 0.86, 0.6);   // os degraus da porta
    g.add(B.malha(MAT_CORES)); g.add(lz.malha(new THREE.MeshBasicMaterial({ vertexColors: true })));
    // os passageiros (somem quando descem: S.vazio)
    const pas = new Lote(); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { if ((i * 7 + (s > 0 ? 3 : 1)) % 5 === 0) continue; const x = -5.05 + i * 1.3; pas.caixa(0.3, 0.55, 0.5, escuro(c1, 0.7), x, 1.72, s * 0.66); pas.caixa(0.36, 0.4, 0.38, [0xbf8159, 0x6b4127, 0xe0ac7e, 0x946042][(i + (s > 0 ? 2 : 0)) % 4], x + 0.03, 2.2, s * 0.66); pas.caixa(0.4, 0.12, 0.42, 0x1c140f, x + 0.02, 2.44, s * 0.66); }
    const mp = pas.malha(MAT_CORES); g.add(mp);
    // o vidro (uma malha transparente)
    const V = new Lote(); for (const s of [-1, 1]) V.caixa(s > 0 ? 9.8 : 11.9, 1.05, 0.03, 0x1a2632, s > 0 ? -1.05 : 0, 2.25, s * 1.25); V.caixa(0.04, 1.24, 2.4, 0x1a2632, 6.02, 2.24, 0); V.caixa(0.04, 0.86, 2.2, 0x1a2632, -6.03, 2.4, 0);
    const vid = V.malha(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.62, depthWrite: false })); vid.renderOrder = 1; g.add(vid);
    // as rodas (duas malhas, uma por eixo: giram com a distância) e as duas folhas da porta
    const rodas = [-4, 3.0].map((x) => { const L = new Lote(); for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) L.caixa(0.98, 0.5, 0.3, 0x16171a, 0, 0, s * 1.12, null, [0, 0, i * 30]); for (let i = 0; i < 3; i++) L.caixa(0.56, 0.31, 0.32, 0xaab0b8, 0, 0, s * 1.136, null, [0, 0, i * 60]); L.caixa(0.18, 0.18, 0.36, 0x55595f, 0, 0, s * 1.125, null, [0, 0, 45]); } const m = L.malha(MAT_CORES); m.position.set(x, 0.5, 0); g.add(m); return m; });
    const folhas = [-1, 1].map((s) => { const L = new Lote(); L.caixa(0.53, 2.2, 0.05, c1, 0, 0, 0); L.caixa(0.38, 1.3, 0.06, 0x1a2632, 0, 0.32, 0); L.caixa(0.04, 0.5, 0.09, 0xe8c547, -s * 0.2, -0.3, 0.02); const m = L.malha(MAT_CORES); m.position.set(4.45 + s * 0.275, 1.62, 1.27); g.add(m); return m; });
    const tampa = new THREE.Group(); { const L = new Lote(); L.caixa(1.9, 0.52, 0.05, c1, 0, -0.26, 0); const m = L.malha(MAT_CORES); tampa.add(m); tampa.position.set(0.4, 0.94, 1.31); tampa.visible = false; g.add(tampa); }
    // o nome, o escudo e o letreiro
    const nome = String(o.nome).toUpperCase(), fundo = css(esc), tx = P.texto(nome, null, sobre(esc), { larg: 0.96 });
    P.poe(6.4, 0.5, [-1.6, 0.0, 0], 0, () => {}, { px: 4 });
    P.poe(6.2, 0.56, [-1.0, 1.34, 1.3], 0, (g2, W, H) => { P.texto(nome, null, sobre(c1), { larg: 0.96, enche: 0.98 })(g2, W, H); }, { px: 84 }); P.repete(P.ultimo, [-1.0, 1.34, -1.3], PI);
    P.poe(1.05, 1.05, [-5.1, 1.62, 1.31], 0, (g2, W, H) => { try { desenharEmblema(g2, 0, 0, W, H, o.emblema); } catch (e) { /* sem escudo */ } }, { px: 90 }); P.repete(P.ultimo, [-5.1, 1.62, -1.31], PI);
    P.poe(1.9, 0.3, [6.06, 3.06, 0], PI / 2, P.texto(String(o.sigla || o.nome).toUpperCase(), '#0d0f12', '#ffb347'), { px: 80, luz: true });
    g.add(P.pronta());
    return { g, mp, tampa, porta: (k) => { k = suave(k); folhas.forEach((m, i) => { const s = i ? 1 : -1; m.position.x = 4.45 + s * (0.275 + 0.52 * k); m.position.z = 1.27 + 0.1 * Math.min(1, k * 4); }); }, anda: (x) => { g.position.x = x; for (const r of rodas) r.rotation.z = -x / 0.49; }, bagagem: (k) => { tampa.visible = k > 0; tampa.rotation.x = -PI * 0.55 * suave(k); } };
  }
  // a moto da escolta (com o policial em cima) e as luzes piscando
  function moto(S) {
    const g = new THREE.Group(), L = new Lote(), q = (w, h, d, c, x, y, z, gi) => L.caixa(w, h, d, c, x, y, z, null, gi || null); for (const x of [-0.72, 0.72]) for (let i = 0; i < 4; i++) q(0.62, 0.36, 0.14, 0x17181b, x, 0.34, 0, [0, 0, i * 45]);
    q(1.1, 0.3, 0.32, 0xf2f2ee, 0, 0.66, 0); q(0.5, 0.2, 0.34, 0x1f3f7a, 0.2, 0.84, 0); q(0.7, 0.12, 0.34, 0x1b1d22, -0.35, 0.86, 0); q(0.1, 0.5, 0.5, 0xf2f2ee, 0.72, 0.95, 0, [0, 0, 18]); q(0.06, 0.06, 0.8, 0x1b1d22, 0.55, 1.1, 0); q(0.4, 0.3, 0.7, 0xf2f2ee, -0.72, 0.72, 0);
    q(0.3, 0.58, 0.5, 0x39424f, -0.25, 1.26, 0, [0, 0, -8]); for (const s of [-1, 1]) { q(0.5, 0.16, 0.18, 0x252b35, 0.0, 0.94, s * 0.2); q(0.16, 0.5, 0.17, 0x252b35, 0.2, 0.66, s * 0.26); q(0.5, 0.13, 0.13, 0x39424f, 0.12, 1.24, s * 0.32, [0, 0, -14]); } q(0.42, 0.42, 0.42, 0xf2f2ee, -0.2, 1.78, 0); q(0.06, 0.16, 0.36, 0x1a2632, 0.02, 1.78, 0);
    g.add(L.malha(MAT_CORES)); const luz = [0xff3030, 0x3070ff].map((c, i) => { const K = new Lote(); K.caixa(0.12, 0.14, 0.14, c, -0.9, 1.05, i ? 0.24 : -0.24); K.caixa(0.05, 0.12, 0.2, 0xfff3c4, 0.8, 0.86, 0); const m = K.malha(new THREE.MeshBasicMaterial({ vertexColors: true })); g.add(m); return m; }); S.g.add(g);
    return { g, pisca: (tt) => { luz[0].visible = Math.floor(tt * 7) % 2 === 0; luz[1].visible = !luz[0].visible; } };
  }

  // ================================================================== A RUA DO ESTÁDIO (y = 0). O ônibus vem de x- pela pista (z = 0) e para em x = 0; o portão fica em x = 21, z = 2,6
  const GZ = 2.6;
  function rua(op, o) {
    const S = palco(op, [0, 0, 5200]), B = S.B, P = S.P, dono = op.dono, [d1, d2] = dono.cores.map(MU.hexDe), noite = op.horario === 'noite', acesa = (c) => (noite ? c : 0x7f93a3);
    B(170, 0.2, 90, 0x6f7269, -40, -0.13, 0); B(150, 0.1, 13.4, 0x3d4046, -52, -0.05, 0); B(150, 0.12, 6, 0x8b867c, -52, 0, 11.4); B(150, 0.12, 6, 0x8b867c, -52, 0, -9.7);   // o chão, a pista e as calçadas
    for (let x = -118; x < -14; x += 5) B(2.4, 0.012, 0.16, 0xe8c547, x, 0.006, -3.0);
    for (let i = 0; i < 9; i++) for (let k = 0; k < 7; k++) B(2.1, 0.02, 2.1, (i + k) % 2 ? 0xa39c8f : 0x978f82, 8.2 + i * 2.12 - (i > 6 ? 0 : 0), 0.004, -4.2 + k * 2.12);   // o largo do portão
    B(6.4, 0.02, 2.9, 0x2f343b, 1.2, 0.008, 0); for (const z of [-1.62, 1.62]) B(13.6, 0.014, 0.1, 0xf2f2ee, 0, 0.012, z); for (const x of [-6.75, 6.75]) B(0.1, 0.014, 3.3, 0xf2f2ee, x, 0.012, 0);   // a vaga do ônibus
    // os gradis (o corredor aperta perto do portão)
    const grade = (x0, z0, x1, z1) => { const w = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0), n = Math.max(1, Math.round(w / 2.4)); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k, l = w / n - 0.12, gy = [0, -a * 180 / PI, 0]; B(l, 0.06, 0.06, 0xc3c8cf, x, 1.08, z, gy); B(l, 0.05, 0.05, 0xc3c8cf, x, 0.22, z, gy); for (let q = 0; q <= 6; q++) { const u = (q / 6 - 0.5) * l; B(0.035, 0.86, 0.035, 0xaab0b8, x + cos(a) * u, 0.65, z + sin(a) * u); } for (const u of [-0.42 * l, 0.42 * l]) B(0.5, 0.05, 0.05, 0x8d949c, x + cos(a) * u, 0.05, z + sin(a) * u, [0, 90 - a * 180 / PI, 0]); } };
    grade(-46, -3.6, 7.6, -3.6); grade(7.8, -3.4, 7.8, 0.9); grade(8, 1.0, 20, 1.0); grade(-46, 5.8, 7.4, 5.8); grade(8, 4.2, 20, 4.2); grade(7.6, 5.6, 7.8, 4.4);
    // A FACHADA: a parede com as colunas, o portão das delegações, a marquise, as faixas do clube e a arquibancada subindo por trás
    const XF = 21.4; B(1.2, 15, 27, 0xc9c4b8, XF + 0.6, 7.5, -13.4 + 0.2); B(1.2, 15, 27, 0xc9c4b8, XF + 0.6, 7.5, 18.9); B(1.2, 10, 5.2, 0xc9c4b8, XF + 0.6, 10, GZ); B(1.3, 1.3, 60, escuro(d1, 0.9), XF + 0.55, 15.4, GZ); B(1.36, 0.3, 60, d2, XF + 0.5, 14.6, GZ);
    for (let i = 0; i < 12; i++) { const z = GZ + (i < 6 ? -4.4 - i * 4.4 : 4.4 + (i - 6) * 4.4); B(0.7, 14.6, 0.8, 0xb5afa2, XF - 0.2, 7.3, z); B(0.9, 0.6, 1.1, 0x9a9488, XF - 0.25, 0.3, z); if (i % 6 < 5) for (let y = 0; y < 3; y++) { const zc = z + (i < 6 ? -2.2 : 2.2); B(0.1, 1.9, 2.4, 0x2a3a48, XF - 0.02, 4.2 + y * 3.5, zc); S.luz.caixa(0.04, 1.6, 2.1, (i * 3 + y) % 4 ? acesa(0xffe2a0) : 0x3d5162, XF - 0.08, 4.2 + y * 3.5, zc); B(0.3, 0.14, 2.7, 0x9a9488, XF - 0.1, 3.15 + y * 3.5, zc); } }
    for (const s of [-1, 1]) B(0.9, 5, 0.5, d1, XF - 0.2, 2.5, GZ + s * 2.6); B(3.4, 0.4, 7.4, escuro(d1, 0.8), XF - 1.5, 5.3, GZ); B(3.5, 0.12, 7.5, d2, XF - 1.5, 5.55, GZ); S.luz.caixa(2.6, 0.05, 0.4, 0xfff6de, XF - 1.4, 5.08, GZ - 1.6); S.luz.caixa(2.6, 0.05, 0.4, 0xfff6de, XF - 1.4, 5.08, GZ + 1.6);
    B(8, 0.1, 5, 0x5b6068, XF + 4, -0.02, GZ); for (const s of [-1, 1]) B(8, 5, 0.2, 0xdedacd, XF + 4.6, 2.5, GZ + s * 2.5); for (const s of [-1, 1]) B(8, 1.0, 0.1, d1, XF + 4.6, 0.5, GZ + s * 2.36); B(8, 0.2, 5, 0x9a9fa5, XF + 4.6, 5, GZ); S.luz.caixa(0.1, 4.8, 4.9, 0xf4ead0, XF + 8.4, 2.4, GZ); S.luz.caixa(5.6, 0.05, 0.36, 0xffffff, XF + 4, 4.86, GZ);   // o corredor aceso
    for (let i = 0; i < 6; i++) B(5, 2.2, 66 - i * 2, i % 2 ? 0x8f9299 : 0x82858c, XF + 5 + i * 3.4, 15.6 + i * 2.2, GZ); for (const z of [-24, 28]) { B(1.0, 34, 1.0, 0x6b7078, XF + 9, 17, z); B(1.4, 4.6, 8, 0x3a3f46, XF + 8.6, 35, z); for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) S.luz.caixa(0.2, 1.0, 1.1, noite || op.horario === 'tarde' ? 0xfffbe6 : 0xcfd6dc, XF + 7.8, 33.6 + b * 1.4, z - 3 + a * 1.5); }
    P.poe(15, 1.5, [XF - 0.62, 13.1, GZ], -PI / 2, P.texto(String(op.nomeEst || '').toUpperCase(), css(escuro(d1, 0.7)), '#ffffff', { borda: css(d2) }), { px: 62, luz: noite });
    P.poe(3.6, 3.6, [XF - 0.64, 9.2, GZ], -PI / 2, (g, W, H) => { try { desenharEmblema(g, 0, 0, W, H, dono.emblema); } catch (e) { /* nada */ } }, { px: 34 });
    P.poe(5.6, 0.7, [XF - 3.22, 5.32, GZ], -PI / 2, P.texto(T(TX.deleg), '#12161d', '#f2c230'), { px: 60, luz: true }); for (const s of [-1, 1]) P.poe(2.2, 0.6, [XF - 0.62, 3.0, GZ + s * 6.6], -PI / 2, P.texto(t(TX.portao, s < 0 ? 3 : 5), css(d1), sobre(d1)), { px: 60 });
    P.poe(1.8, 5.6, [XF - 0.66, 7.4, GZ - 4.4], -PI / 2, (g, W, H) => { g.fillStyle = css(d1); g.fillRect(0, 0, W, H); g.fillStyle = css(d2); g.fillRect(0, 0, W, H * 0.05); g.fillRect(0, H * 0.95, W, H * 0.05); g.fillRect(W * 0.42, H * 0.38, W * 0.16, H * 0.52); try { desenharEmblema(g, W * 0.14, H * 0.1, W * 0.72, W * 0.72, dono.emblema); } catch (e) { /* nada */ } }, { px: 34 }); { const q = P.ultimo; P.repete(q, [XF - 0.66, 7.4, GZ + 4.4]); P.repete(q, [XF - 0.66, 7.4, GZ - 13.2]); P.repete(q, [XF - 0.66, 7.4, GZ + 13.2]); }
    // A CIDADE dos dois lados: prédios com janelas acesas, toldos, postes, árvores e as barracas
    const pal = [0xc9b79a, 0xb7a48a, 0xa8b0b4, 0xc7a08a, 0xd4c9b0, 0x9fa9a0, 0xb0907a]; let sem = 3; const rn = () => { sem = (sem * 1664525 + 1013904223) >>> 0; return sem / 4294967296; };
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const w = 9 + rn() * 3, h = 7 + rn() * 11 + (i % 3 === 0 ? 7 : 0), x = -14 - i * 12.4, z = s > 0 ? 21 : -19.5, c = pal[Math.floor(rn() * 7)], fr = z - s * 5.05; B(w, h, 10, c, x, h / 2, z); B(w + 0.4, 0.5, 10.4, escuro(c, 0.72), x, h + 0.2, z); B(w, 0.3, 0.3, escuro(c, 0.8), x, 3.4, fr); B(w - 1, 2.6, 0.14, 0x2a2f36, x, 1.4, fr); S.luz.caixa(w - 1.6, 1.9, 0.06, noite ? [0xffdf9a, 0xbfe6ff, 0xffc98a][i % 3] : 0x5e7484, x, 1.5, fr - s * 0.06); B(w - 0.6, 0.14, 1.5, [0xc8202e, 0x2f7a3a, 0x1f5bc4, 0xf2c230][Math.floor(rn() * 4)], x, 3.0, fr - s * 0.7, [s * 14, 0, 0]);
      for (let y = 4.9; y < h - 1; y += 2.9) for (let k = 0; k < 4; k++) { const wx = x - w / 2 + (k + 0.5) * w / 4; B(1.3, 1.5, 0.08, 0x4a4238, wx, y, fr); S.luz.caixa(1.06, 1.26, 0.05, rn() < (noite ? 0.55 : 0.1) ? 0xffe0a0 : 0x44586a, wx, y, fr - s * 0.04); if (rn() < 0.22) B(1.4, 0.7, 0.05, rn() < 0.7 ? d1 : d2, wx, y - 1.0, fr - s * 0.1); } }
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const x = -8 - i * 11.5, z = s > 0 ? 13.2 : -11.4; B(0.16, 6.4, 0.16, 0x4a5058, x, 3.2, z); B(0.12, 0.12, 2.0, 0x4a5058, x, 6.3, z - s * 0.9); S.luz.caixa(0.36, 0.1, 0.8, noite ? 0xfff0c0 : 0xd6dade, x, 6.2, z - s * 1.7); if (i % 2) { const xa = x - 5.6; B(0.34, 2.4, 0.34, 0x6b4a2b, xa, 1.2, z); for (const [a, b, c, e] of [[0, 3.3, 0, 2.5], [0.5, 4.2, 0.3, 1.8], [-0.6, 3.9, -0.4, 1.7]]) B(e, e * 0.8, e, [0x3f7a35, 0x4a8a3c, 0x356c2e][i % 3], xa + a, b, z + c); } }
    const barraca = (x, z, cor) => { B(2.2, 0.9, 1.1, 0xd9d3c3, x, 0.45, z); B(2.3, 0.08, 1.2, 0x8a5f33, x, 0.94, z); for (const a of [-1, 1]) for (const b of [-1, 1]) B(0.06, 2.5, 0.06, 0x9aa1a9, x + a * 1.2, 1.25, z + b * 0.8); for (let i = 0; i < 5; i++) B(0.54, 0.12, 2.0, i % 2 ? 0xf4f4f0 : cor, x - 1.08 + i * 0.54, 2.55, z); S.luz.caixa(0.3, 0.1, 0.3, 0xfff0c0, x, 2.4, z); for (let i = 0; i < 5; i++) B(0.22, 0.2, 0.22, [0xe0a03a, 0xc8202e, 0xf4f4f0][i % 3], x - 0.8 + i * 0.4, 1.08, z); };
    barraca(-3, 11.4, d1); barraca(-12, 11.8, 0xc8202e); barraca(3.4, -9.4, 0x2f7a3a); barraca(12.5, 11.2, 0xf2a53a);
    // o caminhão da TV e as cercas do outro lado
    B(6.6, 2.7, 2.4, 0xf2f2ee, 13, 1.85, -11.2); B(1.8, 2.1, 2.4, 0x2a3f66, 17.2, 1.5, -11.2); B(6.62, 0.5, 2.42, 0x2a72d6, 13, 1.5, -11.2); B(0.1, 1.4, 0.1, 0x9aa1a9, 11, 3.8, -11.2); B(1.6, 1.6, 0.2, 0xdfe3e6, 11, 4.7, -11.0, [-35, 20, 0]); for (const x of [10.8, 15, 17.4]) for (const s of [-1, 1]) B(0.8, 0.8, 0.3, 0x17181b, x, 0.4, -11.2 + s * 1.15);
    return S;
  }
  // a torcida da rua: nas calçadas (x de -46 a 7) e dos dois lados do corredor (8 a 20). modos: a lista de onde sai o que cada um faz
  function torcida(S, uni, modos, o) {
    o = o || {}; const L = [], r = (k) => ((sin(k * 127.1) * 43758.5453) % 1 + 1) % 1; let n = 0; const poe = (x, z, ang) => { n++; const u = r(n), v = r(n + 0.5); if (v < (o.vazio || 0) || (S.livre || []).some((q) => Math.hypot(q[0] - x - (u - 0.5) * 0.24, q[1] - z - (v - 0.5) * 0.24) < q[2])) return; L.push({ x: x + (u - 0.5) * 0.24, z: z + (v - 0.5) * 0.24, ang: ang + (u - 0.5) * 0.7, modo: modos[Math.floor(r(n * 1.7) * modos.length)], cam: MU.camisaDe(uni, r(n * 2.3)), ritmo: 1, esc: 0.93 + u * 0.14 - (r(n * 3.1) < 0.1 ? 0.26 : 0) }); };
    const x0 = o.x0 == null ? -46 : o.x0;
    if (!o.soCorredor) { for (let x = x0; x < 7.2; x += 0.88) for (let k = 0; k < (x < -22 ? 1 : 2); k++) { poe(x + k * 0.4, -4.2 - k * 0.85, PI / 2); poe(x + k * 0.4, 6.45 + k * 0.85, -PI / 2); } }
    for (let x = 8.5; x < 20; x += 0.86) for (let k = 0; k < 4; k++) { if (!o.semFrente || k || Math.abs(x - 13) > 4.4) { poe(x + (k % 2) * 0.4, 4.85 + k * 0.82, -PI / 2); poe(x + (k % 2) * 0.4, 0.35 - k * 0.82, PI / 2); } }
    return S.mais(MU.criar({ lista: L, semente: 7 }));
  }
  const bandeirasRua = (S, uni, emb, n, o) => { const L = [], r = (k) => ((sin(k * 91.7) * 43758.5453) % 1 + 1) % 1; for (let i = (o && o.so) || 0; i < n; i++) { const lado = i % 2 ? 1 : -1, x = i < 6 ? 9 + i * 1.9 : -4 - (i - 6) * 4.2, z = i < 6 ? (lado > 0 ? 5.6 + r(i) : -0.7 - r(i)) : (lado > 0 ? 7.6 : -5.4); L.push({ x, z, ang: -PI / 2 * lado + PI, w: 1.5 + r(i + 9) * 0.9, h: 1.0 + r(i + 9) * 0.6, alto: 3.0 + r(i + 4) * 1.1, cel: Math.floor(r(i + 2) * 3) }); L[L.length - 1].ang = i < 6 ? PI : 0; (S.livre = S.livre || []).push([x, z, 0.42]); } return S.mais(MU.bandeiras(L, MU.texBandeira(uni, emb), 3)); };

  // os que descem: o técnico na frente e os jogadores (você em primeiro, no modo história). Cada um: a porta, o corredor e o portão
  function comitiva(S, op, o) {
    // (9.5.0, pedido do Herick: ninguém aparece do nada) eles já estão em fila no corredor do ônibus, atrás do vidro escuro, desde que ele para (o.abre), e saem andando pela porta.
    //   Quem usa chama a.vai(caminho depois da porta, velocidade, direção, pose): a.t0 é a hora em que cada um chega à porta
    const A = [], px = 4.45 + (o.dx || 0), J = op.jogadores.slice(0, o.n || 8), poe = (m) => { const i = A.length, a = S.pessoa(m, px - i * 0.74, 0, 0); a.t0 = o.t0 + (i ? 0.45 + i * o.esp : 0); a.some = (q) => q < (o.abre || 0); a.alto = desce; a.preso = (q) => q < a.t0 + 0.5; a.vai = (pts, v, ang, pose) => { const s = Math.max((o.abre || 0) + 0.02 + i * 0.01, a.t0 - (i * 0.74 + 0.9) / v); return a.anda(s, [[px, 0], [px, 1.2]].concat(pts), v, ang, pose); }; A.push(a); return a; };
    const desce = (x, z) => (z < 0.45 && x < px + 0.8 ? 0.98 : z < 0.75 && x < px + 0.8 ? mix(0.98, 0.62, (z - 0.45) / 0.3) : z < 1.15 && x < px + 0.8 ? 0.62 : z < 1.6 && Math.abs(x - px) < 0.8 ? mix(0.62, 0, (z - 1.15) / 0.45) : 0);
    const tec = poe(op.tecnico(op.quem.k)); J.forEach((j, i) => poe(op.viajante(op.quem.k, j, i))); return { tec, J: A.slice(1), todos: A };
  }

  // ================================================================== AS CHEGADAS PELA RUA
  // o corredor: o ônibus no meio da torcida, a descida, o corredor de gradis e o momento de um jogador
  function corredor(op, humor) {
    const hostil = humor !== 'festa', q = op.quem, casaCor = hostil ? op.outro : q, S = rua(op, {}), bus = onibus(q); S.g.add(bus.g);
    S.livre = [[8.2, 5.4, 1.0], [9.3, 5.4, 1.0], [10.6, 5.6, 0.8], [15.4, -0.35, 0.8], [7.1, -1.2, 0.8], [7.2, -2.3, 0.8]]; bandeirasRua(S, casaCor.cores, casaCor.emblema, 14);
    torcida(S, casaCor.cores, hostil ? ['vaia', 'vaia', 'vaia', 'filma', 'canta', 'parado', 'vaia'] : ['canta', 'acena', 'palmas', 'pula', 'filma', 'cachecol', 'canta', 'pula'], { semFrente: true });
    S.mais(MU.fumaca({ cor: MU.hexDe(casaCor.cores[lum(MU.hexDe(casaCor.cores[0])) < 0.1 ? 1 : 0]), fontes: [[-6, 2, 8], [-16, 2, -5.6], [10, 1.8, 7.4], [16, 1.8, -2.4]], n: 22, tam: 3, op: hostil ? 0.34 : 0.42 }));
    // quem está de perto no gradil: bonecos de verdade, com cartazes
    const perto = []; for (let i = 0; i < 9; i++) { const ns = i % 2 === 0, x = ns ? [18.6, 10.1, 11.2, 16.2, 17.4][i / 2] : 9.4 + i * 0.98, a = S.pessoa(op.figurante(casaCor.k, 11 + i), x, ns ? 4.72 : 0.48, ns ? -PI / 2 : PI / 2); a.faz(-1, hostil ? ['vaia', 'filma', 'vaia', 'concha', 'vaia', 'cruzados'][i % 6] : ['estende', 'filma', 'estende', 'cachecol', 'estende', 'canta'][i % 6]); perto.push(a); }   // (9.5.0) ninguém colado na lente do primeiro plano
    const cart = hostil ? [TX.h1, TX.h2, TX.h3] : [TX.f1, TX.f2, TX.f4]; const iC = Math.floor(Math.random() * 3); [0, 1].forEach((k) => { const a = S.pessoa(op.figurante(casaCor.k, 31 + k), k ? 15.4 : 10.6, k ? -0.35 : 5.6, k ? PI / 2 : -PI / 2); a.faz(-1, 'cartaz'); placaNaMao(a, t(cart[(iC + k) % 3]), 1.3, 0.62); });
    const pol = []; if (hostil) for (let i = 0; i < 4; i++) { const a = S.pessoa(servico('pol', i + 2), 8.7 + i * 1.5, i % 2 && i < 3 ? 3.78 : 1.46, i % 2 && i < 3 ? PI / 2 : -PI / 2); a.faz(-1, i % 2 ? 'cruzados' : 'parado'); pol.push(a); } else { const a = S.pessoa(servico('seg', 3), 19.2, 1.7, PI).faz(-1, 'cruzados'), b = S.pessoa(servico('seg', 5), 19.2, 3.6, PI).faz(-1, 'aponta'); pol.push(a, b); }
    // a comitiva
    const C = comitiva(S, op, { t0: 3.7, esp: 0.78, n: 8, abre: 3.12 }), heroi = C.J[0], kid = S.pessoa(op.figurante(casaCor.k, 71), 12.7, 4.72, -PI / 2); kid.m.raiz.scale.setScalar(0.74); kid.faz(-1, hostil ? 'vaia' : 'estende');
    C.todos.forEach((a, i) => { const z = GZ + (i % 2 ? 0.34 : -0.34); if (a === heroi) { const c = a.vai([[4.45, 2.4], [6.2, z], [12.5, hostil ? 3.1 : 3.52]], 1.4, hostil ? 0 : PI / 2, hostil ? 'relogio' : 'toca'); if (hostil) { a.faz(c + 0.2, 'peito', 0.42); a.faz(c + 2.4, 'acena', 0.42); } else { a.faz(c + 1.1, 'escreve', PI / 2); a.faz(c + 3.4, 'peito', PI / 2); } heroi.c = c; } else a.vai([[4.45, 2.4], [6.2, z], [10.4, z], [12.4, 2.05], [16, 2.05], [27, GZ]], 1.4); });
    if (!hostil) { const cs = VS.camisaNaMao(kid, { camisa: q.cores[0], listra: q.cores[1], gola: q.cores[1] }, ''); cs.scale.setScalar(0.9); cs.visible = false; kid.cs = cs; kid.faz(heroi.c + 0.7, 'segura'); kid.faz(heroi.c + 3.0, 'vibra'); }
    if (op.imprensa !== false) [0, 1].forEach((k) => { const a = S.pessoa(op.figurante(casaCor.k, 44 + k, true), 7.1 + k * 0.1, -1.2 - k * 1.1, PI / 2 + 0.5); fotografo(a, S, 3.6 + k * 0.5); });
    S.pronto();
    const T1 = 3.2, T2 = 5.9, T3 = 8.8, FIM = 12.2, W = (tt) => (tt < T2 ? tt : tt < T3 ? tt + 2.7 : Math.max(tt + 2.7, heroi.c - 0.6 + (tt - T3))), xb = (tt) => -44 * Math.pow(1 - lim(tt / 3.4, 0, 1), 2.2);
    const cam = S.planos([[T1, (k) => [9.6 - k * 0.5, 1.25 + k * 0.5, 4.4 - k * 1.6, -6 + k * 5, 1.9, 0.8]], [T2, (k) => [8.3 - k * 0.3, 1.3 + k * 0.1, 3.7, 4.9 + k * 0.7, 1.35, 1.5 + k * 0.4]], [T3, (k) => [18.2 - k * 1.2, 1.95 - k * 0.15, 2.9, 9.4 + k * 0.6, 1.15, 2.6]], [FIM, (k) => (hostil ? [15.0 - k * 0.5, 1.55, 3.9 - k * 0.1, 12.2, 1.4, 3.0] : [15.0 - k * 0.7, 1.6, 4.05 - k * 0.05, 12.4, 1.24, 3.95])]]);
    return { S, dur: FIM, som: hostil ? 0.5 : 0.62, quadro: (tt) => { const w = W(tt); bus.anda(xb(tt)); bus.porta((w - 3.1) / 0.6); bus.mp.visible = w < 6; if (kid.cs) kid.cs.visible = w > heroi.c + 0.7; S.anda(tt, w); cam(tt); } };
  }
  function placaNaMao(a, txt, w, h, cores) {                              // o cartaz de cartolina que a pessoa segura (em cima da cabeça ou no peito): virado para a frente dela
    const P = MU.placas(512), c = cores || pk([['#f6f1dc', '#c8202e'], ['#ffe36a', '#1b1d22'], ['#f4f4f0', '#1f5bc4'], ['#ffd1dc', '#7a1f3d']]); P.poe(w, h, [0, 0, 0], PI / 2, (g, W, H) => { g.fillStyle = c[0]; g.fillRect(0, 0, W, H); const L = quebra(txt, 14); P.texto(L, null, c[1], { enche: 0.86, larg: 0.9 })(g, W, H); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(W / 2 - 1, 0, 2, H); }, { px: 150 });
    const g = P.pronta(), v = new Lote(); v.caixa(0.012, h + 0.02, w + 0.02, 0xcabf9a, -0.012, 0, 0); g.add(v.malha(MAT_CORES)); g.position.set(0.26, 1.72 + h / 2 - 0.06, 0); a.m.raiz.add(g); a.placa = g; return g;
  }
  function quebra(txt, n) { const W = String(txt).split(' '), L = ['']; for (const w of W) { if ((L[L.length - 1] + ' ' + w).trim().length > n && L[L.length - 1]) L.push(w); else L[L.length - 1] = (L[L.length - 1] + ' ' + w).trim(); } return L.join('\n'); }
  function fotografo(a, S, ini) { const fl = VS.malha((L) => L.caixa(0.3, 0.3, 0.3, 0xffffff, 0.45, 1.62, 0), new THREE.MeshBasicMaterial({ vertexColors: true })); fl.visible = false; a.m.corpo.add(fl); a.faz(-1, 'filma'); const q = a.depois; a.depois = (tt, P) => { if (q) q(tt, P); const u = (tt - ini + a.r * 0.8) % 0.9; fl.visible = tt > ini && u < 0.06; }; }

  // o comboio visto do alto: a avenida cheia, os batedores, e a câmera descendo até o portão
  function avenida(op) {
    const q = op.quem, S = rua(op, {}), bus = onibus(q); S.g.add(bus.g); S.livre = [-20.5, -21.8, -19.55, -18.5].map((x) => [x, 5.2, 0.7]); bandeirasRua(S, q.cores, q.emblema, 18, { so: 6 }); torcida(S, q.cores, ['canta', 'acena', 'pula', 'palmas', 'filma', 'cachecol', 'pula'], { x0: -58 });
    S.mais(MU.fumaca({ cor: MU.hexDe(q.cores[lum(MU.hexDe(q.cores[0])) < 0.1 ? 1 : 0]), fontes: [[-10, 2, 8], [-24, 2, -5.6], [-34, 2, 8], [2, 2, -5.4]], n: 24, tam: 3.4 })); const M = [0, 1, 2, 3].map(() => moto(S));
    const seg = [0, 1].map((k) => S.pessoa(servico('seg', 5 + k), 17.6, 1.7 + k * 1.9, PI).faz(-1, k ? 'aponta' : 'cruzados')), por = S.pessoa(op.figurante(q.k, 51), -20.5, 5.15, -PI / 2 - 0.6).faz(-1, 'cachecol'); [0, 1, 2].forEach((k) => S.pessoa(op.figurante(q.k, 52 + k), -21.8 + k * 1.05 + (k ? 1.2 : 0), 5.2 + (k % 2) * 0.2, -PI / 2).faz(-1, ['canta', 'filma', 'vibra'][k]));
    S.pronto(); const x = (tt) => mix(-92, -1.5, 1 - Math.pow(1 - lim(tt / 9.6, 0, 1), 1.55)), FIM = 10.4;
    const cam = S.planos([[4.3, (k, tt) => { const b = x(tt); return [b - 20 + k * 8, 14 - k * 6, 9.6 - k * 1.4, b + 9, 1.2, -0.5]; }], [6.9, (k, tt) => [-17.4 + k * 0.6, 1.5, 3.9, mix(-34, x(tt) + 1, suave(k * 1.4)), 1.7, 0.4]], [FIM, (k, tt) => [18.4 - k * 1.8, 4.6 - k * 2.2, 2.6 - k * 0.2, x(tt) + 3, 1.6, 0.6]]]);
    return { S, dur: FIM, som: 0.6, quadro: (tt) => { const b = x(tt); bus.anda(b); bus.porta(0); M.forEach((m, i) => { m.g.position.set(b + [10.5, 10.9, -9.4, -9.8][i] + sin(tt * 0.9 + i) * 0.25, abs0(tt, i), [-1.5, 1.5, -1.4, 1.5][i]); m.g.rotation.x = sin(tt * 1.6 + i * 2) * 0.04; m.pisca(tt + i * 0.13); if (m.g.position.x > 6.2 - i * 0.0) { m.g.position.x = Math.min(m.g.position.x, 7.0); } }); S.anda(tt); cam(tt); } };
  }
  const abs0 = (tt, i) => Math.abs(sin(tt * 9 + i)) * 0.012;
  // a torcida que viajou: pouca gente, uma faixa, um tambor, e o time que vai até o gradil
  function cantinho(op) {
    const q = op.quem, S = rua(op, {}), bus = onibus(q); S.g.add(bus.g); const L = [], r = (k) => ((sin(k * 37.7) * 43758.5) % 1 + 1) % 1; for (let i = 0; i < 26; i++) { const c = i % 9, l = Math.floor(i / 9); L.push({ x: 9.4 + c * 0.92 + r(i) * 0.3, z: 5.95 + l * 0.9 + r(i + 5) * 0.2, ang: -PI / 2 + (r(i) - 0.5) * 0.5, modo: ['canta', 'pula', 'palmas', 'cachecol', 'acena', 'canta'][i % 6], cam: MU.camisaDe(q.cores, r(i * 3)), ritmo: 1 }); }
    for (let i = 0; i < 16; i++) L.push({ x: -34 + i * 2.3 + r(i) * 1.4, z: i % 2 ? 9.6 : -8.2, ang: i % 3 ? 0 : PI, modo: 'anda', vel: 0.8 + r(i) * 0.4, alc: -14, cam: MU.camisaDe(op.outro.cores, r(i * 7)) }); S.mais(MU.criar({ lista: L, semente: 3 }));
    S.mais(MU.bandeiras([{ x: 9.2, z: 7.6, ang: PI, w: 2.2, h: 1.5, alto: 3.7, cel: 0 }, { x: 13.2, z: 8.0, ang: PI, w: 2.0, h: 1.4, alto: 3.9, cel: 1 }, { x: 17.4, z: 7.4, ang: PI, w: 2.0, h: 1.4, alto: 3.6, cel: 2 }], MU.texBandeira(q.cores, q.emblema), 3));
    { const c1 = MU.hexDe(q.cores[0]), P = MU.placas(1024), cv = document.createElement('canvas'); cv.width = 768; cv.height = 84; const g = cv.getContext('2d'); g.fillStyle = css(c1); g.fillRect(0, 0, 768, 84); g.fillStyle = css(MU.hexDe(q.cores[1])); g.fillRect(0, 0, 768, 7); g.fillRect(0, 77, 768, 7); try { g.imageSmoothingEnabled = false; desenharEmblema(g, 14, 12, 60, 60, q.emblema); desenharEmblema(g, 694, 12, 60, 60, q.emblema); } catch (e) { /* nada */ } g.save(); g.translate(86, 0); P.texto(t(pk([TX.l1, TX.l2])), null, sobre(c1), { larg: 0.96 })(g, 596, 84); g.restore(); const tx = new THREE.CanvasTexture(cv), f = S.mais(MU.pano({ w: 7.4, h: 0.8, tex: tx, amp: 0.05 })); f.malha.rotation.y = PI / 2; f.malha.position.set(13.2, 0.62, 4.12); }   // a faixa amarrada no gradil (de frente para quem chega)
    const F = []; for (let i = 0; i < 7; i++) { const a = S.pessoa(op.figurante(q.k, 81 + i), 9.8 + i * 1.12, i === 3 ? 5.12 : 4.76, -PI / 2); a.faz(-1, ['estende', 'canta', 'estende', 'tambor', 'cachecol', 'estende', 'filma'][i]); F.push(a); } tambor(F[3], MU.hexDe(q.cores[0]));
    [0, 1, 2].forEach((k) => S.pessoa(servico('pol', k + 7), [8.7, 18.8, 19.4][k], [1.7, 1.6, 3.7][k], [PI / 2, PI, PI][k]).faz(-1, k ? 'parado' : 'cruzados')); const C = comitiva(S, op, { t0: 0.9, esp: 0.66, n: 8 });
    C.todos.forEach((a, i) => { if (i === 0) { a.vai([[4.45, 2.4], [7, 2.2], [27, 2.0]], 1.4); return; } const xs = 9.7 + ((i * 3) % 8) * 1.02, c = a.vai([[4.45, 2.4], [6.4, 2.4], [xs - 0.8, 2.5], [xs, 3.62]], 1.75, PI / 2, i % 3 === 2 ? 'palmas' : 'toca'); a.faz(c + 2.4 + a.r, i % 2 ? 'acenaDois' : 'peito', PI / 2); });
    S.pronto(); bus.porta(1); const FIM = 10.6, cam = S.planos([[3.4, (k) => [17.6 - k * 1.8, 1.7, 1.5 + k * 0.2, 8.0, 1.25, 3.2]], [6.9, (k) => [9.6 + k * 2.6, 2.5 - k * 0.15, -0.5 + k * 0.2, 12.0 + k * 1.0, 1.12, 4.7]], [FIM, (k) => [15.6 - k * 0.7, 3.5 - k * 0.35, 8.9 - k * 0.3, 12.3 - k * 0.5, 1.0, 3.1]]]);
    return { S, dur: FIM, som: 0.3, quadro: (tt) => { bus.anda(0); bus.mp.visible = false; S.anda(tt, tt + 1.6); cam(tt); } };
  }
  function tambor(a, cor) { const m = VS.malha((L) => { for (let i = 0; i < 4; i++) L.caixa(0.42, 0.36, 0.42, i % 2 ? cor : 0xf4f4f0, 0.42, 0.86, 0, null, [0, i * 45, 0]); L.caixa(0.4, 0.02, 0.4, 0xf6f1e2, 0.42, 1.05, 0, null, [0, 22, 0]); L.caixa(0.03, 0.34, 0.05, 0x2b2f36, 0.2, 1.13, 0.14, null, [0, 0, 24]); }); a.m.corpo.add(m); for (const s of [-1, 1]) VS.naMao(a, s, VS.malha((L) => { L.caixa(0.3, 0.035, 0.035, 0xc89a5a, 0.1, 0, 0); L.caixa(0.07, 0.07, 0.07, 0xf4f4f0, 0.27, 0, 0); }), 0, -0.02, 0, 0, 0, -0.75); }

  // ================================================================== A GARAGEM (y = -80). O ônibus para em x = -3 (a frente em 3); a porta dos vestiários fica em x = 15, z = 2,6
  function garagem(op, o) {
    const S = palco(op, [0, -80, 0]), B = S.B, P = S.P, d = op.dono, [d1, d2] = d.cores.map(MU.hexDe), casa = o.casa, par = casa ? 0xdcd8cc : 0xa9aaa6, XP = 15;
    B(46, 0.2, 17, casa ? 0x5b6068 : 0x54585e, -8, -0.1, 2.5); B(46, 6, 0.4, par, -8, 3, -6.1); B(46, 6, 0.4, par, -8, 3, 11.1); B(0.4, 6, 6.8, par, XP + 0.2, 3, -2.6); B(0.4, 6, 6.8, par, XP + 0.2, 3, 7.7); B(0.4, 2.6, 3.4, par, XP + 0.2, 4.7, GZ); S.luz.caixa(46.4, 0.3, 17.4, casa ? 0x565b62 : 0x474c52, -8, 6.1, 2.5);
    for (const [z, y] of [[-5.84, 1], [10.84, 1]]) { B(46, 1.5, 0.06, casa ? d1 : 0x59616b, -8, 0.75, z); B(46, 0.12, 0.08, casa ? d2 : 0xe8c547, -8, 1.54, z); } for (const zc of [-2.6, 7.7]) { B(0.06, 1.5, 6.8, casa ? d1 : 0x59616b, XP - 0.03, 0.75, zc); B(0.08, 0.12, 6.8, casa ? d2 : 0xe8c547, XP - 0.03, 1.54, zc); }
    // o teto: as vigas, os canos, a bandeja de fios e as luminárias
    for (let x = -28; x < 15; x += 4.6) S.luz.caixa(0.34, 0.5, 17, casa ? 0x6d7279 : 0x5a6067, x, 5.7, 2.5); for (const [z, c, r] of [[-4.6, 0xb0392e, 0.18], [-4.1, 0x9aa1a9, 0.24], [9.6, 0x9aa1a9, 0.3], [9.1, 0x3a6fa8, 0.16]]) B(45, r, r, c, -8, 5.3, z); B(45, 0.08, 0.5, 0x8d949c, -8, 5.35, 6.2);
    for (let x = -26; x < 15; x += 4.6) for (const z of [-1.8, 5.2]) { B(2.6, 0.1, 0.5, 0x8d949c, x, 5.42, z); S.luz.caixa(2.4, 0.05, 0.34, casa ? 0xfffaf0 : 0xe6f0f4, x, 5.35, z); }
    // o piso: a vaga pintada do ônibus (com o nome), a zebra da área de descida e o CAMINHO até a porta
    for (const z of [-1.75, 1.75]) B(13.6, 0.012, 0.14, 0xf2f2ee, -3, 0.008, z); for (const x of [-9.75, 3.75]) B(0.14, 0.012, 3.64, 0xf2f2ee, x, 0.008, 0); P.poe(5.2, 1.4, [-5.4, 0.016, 0], 0, P.texto(T(TX.onib), null, '#e9e9e2'), { px: 40, rx: -PI / 2 });
    for (let i = 0; i < 9; i++) B(0.24, 0.012, 1.5, 0xe8c547, -1.1 + i * 0.62, 0.008, 2.62, [0, 32, 0]);
    if (casa) { B(10.4, 0.03, 2.0, d1, 9.6, 0.012, GZ); for (const s of [-1, 1]) B(10.4, 0.034, 0.12, d2, 9.6, 0.014, GZ + s * 1.0); P.poe(1.5, 1.5, [8.4, 0.034, GZ], -PI / 2, (g, W, H) => { try { desenharEmblema(g, 0, 0, W, H, d.emblema); } catch (e) { /* nada */ } }, { px: 60, rx: -PI / 2 }); }
    else for (const s of [-1, 1]) for (let x = 4.8; x < 14.6; x += 1.4) B(0.9, 0.012, 0.12, 0xe8c547, x, 0.008, GZ + s * 0.95);
    // a parede do fundo (x+): a porta dos vestiários com o corredor aceso, a placa, o mural
    for (const s of [-1, 1]) { B(0.5, 3.4, 0.22, casa ? d2 : 0x3a4048, XP, 1.7, GZ + s * 1.72); B(6, 3.4, 0.2, 0xdedacd, XP + 3.2, 1.7, GZ + s * 1.72); B(6, 1.0, 0.1, casa ? d1 : 0x59616b, XP + 3.2, 0.5, GZ + s * 1.6); } B(6, 0.1, 3.4, 0x6a7078, XP + 3.2, -0.04, GZ); B(6, 0.2, 3.6, 0xc9ccd0, XP + 3.2, 3.5, GZ); S.luz.caixa(4.6, 0.05, 0.4, 0xffffff, XP + 3, 3.38, GZ); S.luz.caixa(0.08, 3.2, 3.3, 0xeee6cf, XP + 6.1, 1.7, GZ);
    P.poe(4.6, 0.62, [XP - 0.05, 3.86, GZ], -PI / 2, P.texto(T(casa ? TX.vest : TX.visit), '#12161d', '#f2c230'), { px: 70, luz: true });
    if (casa) { P.poe(4.6, 2.9, [XP - 0.05, 3.3, 7.6], -PI / 2, (g, W, H) => { const f = g.createLinearGradient(0, 0, W, H); f.addColorStop(0, css(escuro(d1, 1))); f.addColorStop(1, css(escuro(d1, 0.45))); g.fillStyle = f; g.fillRect(0, 0, W, H); try { desenharEmblema(g, W * 0.05, H * 0.1, H * 0.62, H * 0.62, d.emblema); } catch (e) { /* nada */ } g.save(); g.translate(W * 0.44, H * 0.12); P.texto(quebra(T(TX.casa), 9), null, '#ffffff')(g, W * 0.54, H * 0.56); g.restore(); g.fillStyle = css(d2); g.fillRect(0, H * 0.8, W, H * 0.06); }, { px: 66 }); P.poe(3.4, 2.1, [XP - 0.05, 3.1, -2.4], -PI / 2, (g, W, H) => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#f4f4f0' : css(d1); g.fillRect(i * W / 6, 0, W / 6 + 1, H); } for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) if ((i + k) % 2) try { desenharEmblema(g, k * W / 6 + W * 0.03, H * (0.06 + i * 0.32), W * 0.1, W * 0.1, d.emblema); } catch (e) { /* nada */ } }, { px: 60 }); }
    else { P.poe(3.2, 0.9, [XP - 0.05, 3.0, 7.4], -PI / 2, P.texto(T(TX.bem), css(d1), sobre(d1), { borda: css(d2) }), { px: 60 }); P.poe(2.4, 2.4, [XP - 0.05, 3.2, -2.6], -PI / 2, (g, W, H) => { try { desenharEmblema(g, 0, 0, W, H, d.emblema); } catch (e) { /* nada */ } }, { px: 40 }); }
    // o portão por onde ele entrou (fundo, x-), com a rua clara do lado de fora
    B(0.4, 6, 6, par, -31, 3, -3.4); B(0.4, 6, 8, par, -31, 3, 7.2); B(0.5, 1.6, 4, 0x9aa1a9, -30.9, 5.2, 1.2); for (let i = 0; i < 5; i++) B(0.54, 0.05, 4, 0x7f868f, -30.88, 4.5 + i * 0.3, 1.2); S.luz.caixa(0.1, 4.6, 4.2, op.horario === 'noite' ? 0x24364c : op.horario === 'tarde' ? 0xf0b27e : 0xcfe6f6, -31.3, 2.3, 1.2);
    P.poe(1.9, 0.5, [-30.7, 3.9, -2.6], PI / 2, P.texto(T(TX.saida), '#14703a', '#ffffff'), { px: 50, luz: true });
    // os lados: pilares com a faixa de alerta, extintor, armários da rouparia, caixas, bancos, carrinho elétrico, cones e o quadro de avisos
    for (let x = -26; x < 13; x += 9.2) for (const z of [-5.5, 10.5]) { B(0.7, 6, 0.7, 0xb9b6ab, x, 3, z); for (let i = 0; i < 4; i++) B(0.74, 0.22, 0.74, i % 2 ? 0x1b1d22 : 0xe8c547, x, 0.3 + i * 0.22, z); }
    B(0.2, 0.55, 0.2, 0xc8202e, 11.6, 1.1, -5.7); P.poe(0.42, 0.42, [11.6, 1.75, -5.82], 0, P.texto('E', '#c8202e', '#ffffff'), { px: 60 });
    const bau = (x, z, c, ry) => { B(1.25, 0.72, 0.72, 0x23272e, x, 0.46, z, [0, ry || 0, 0]); B(1.29, 0.06, 0.76, c, x, 0.85, z, [0, ry || 0, 0]); for (const a of [-0.5, 0.5]) B(0.08, 0.74, 0.76, 0x9aa1a9, x + a * cos((ry || 0) * PI / 180), 0.47, z - a * sin((ry || 0) * PI / 180), [0, ry || 0, 0]); }; S.bau = bau;
    if (casa) {
      B(4.2, 2.2, 0.7, 0x59616b, 3.4, 1.1, -5.3); for (let i = 0; i < 6; i++) { B(0.64, 2.0, 0.04, i % 2 ? 0x6a737e : 0x737c88, 1.65 + i * 0.7, 1.1, -4.93); B(0.05, 0.2, 0.05, 0xe8c547, 1.9 + i * 0.7, 1.2, -4.9); } P.poe(2.4, 0.44, [3.4, 2.5, -4.94], 0, P.texto(T(TX.roup), css(d1), sobre(d1)), { px: 60 }); bau(7.4, -4.9, d1); bau(9.0, -4.8, d2, 8); bau(8.0, -4.86 + 0.0, d1); B(1.2, 0.68, 0.7, 0x2b2f36, 7.7, 1.22, -4.88);
      // o carrinho elétrico do clube e a bandeja das águas
      B(2.4, 0.3, 1.3, d1, 11.6, 0.5, 8.9); B(0.5, 0.9, 1.3, 0xf4f4f0, 12.6, 0.85, 8.9); B(0.9, 0.16, 1.2, 0x2b2f36, 11.4, 0.74, 8.9); B(0.14, 0.7, 1.2, 0x2b2f36, 10.95, 1.05, 8.9); for (const a of [-0.8, 0.8]) for (const s of [-1, 1]) B(0.46, 0.46, 0.18, 0x17181b, 11.6 + a, 0.24, 8.9 + s * 0.62); for (const a of [-1, 1]) for (const s of [-1, 1]) B(0.05, 1.3, 0.05, 0x9aa1a9, 11.7 + a, 1.5, 8.9 + s * 0.58); B(2.5, 0.08, 1.4, 0xf4f4f0, 11.7, 2.18, 8.9);
      B(1.8, 0.06, 0.8, 0xf4f4f0, 6.6, 0.86, 9.6); for (const a of [-0.8, 0.8]) B(0.06, 0.84, 0.7, 0x8d949c, 6.6 + a, 0.42, 9.6); for (let i = 0; i < 10; i++) B(0.1, 0.26, 0.1, i % 2 ? 0x8ec5e8 : 0xe8f2f8, 5.95 + (i % 5) * 0.32, 1.02, 9.45 + Math.floor(i / 5) * 0.26);
    } else {
      for (let i = 0; i < 3; i++) { bau(4.6 + i * 1.5, -4.7, 0xb9bec6, i * 6); } B(2.6, 0.44, 0.5, 0x6b7078, 11.8, 0.34, -5.2); B(0.9, 1.9, 0.7, 0x3a6fa8, 9.4, 0.95, 10.4); S.luz.caixa(0.7, 0.9, 0.03, 0x9fd0ea, 9.4, 1.3, 10.03); for (const [x, z] of [[5.4, 6.6], [7.6, 7.0], [9.9, 6.6]]) { B(0.4, 0.05, 0.4, 0xf0702a, x, 0.03, z); B(0.24, 0.3, 0.24, 0xf0702a, x, 0.2, z); B(0.18, 0.12, 0.18, 0xf4f4f0, x, 0.36, z); B(0.12, 0.24, 0.12, 0xf0702a, x, 0.5, z); }
      B(0.5, 0.8, 0.05, 0xf2c230, 12.8, 0.42, 5.4, [14, 20, 0]); B(0.5, 0.8, 0.05, 0xe0b020, 12.8, 0.42, 5.66, [-14, 20, 0]); B(1.6, 1.1, 0.06, 0x8a5f33, 6.4, 1.9, 10.82); for (let i = 0; i < 6; i++) B(0.3, 0.36, 0.03, [0xf4f4f0, 0xffe36a, 0xbfe6ff][i % 3], 5.85 + (i % 3) * 0.52, 2.12 - Math.floor(i / 3) * 0.46, 10.77);
    }
    return S;
  }
  // em casa: o pessoal do clube faz a fila, bate palma e a mão de cada um
  function garagemCasa(op) {
    const q = op.quem, S = garagem(op, { casa: true }), bus = onibus(q); S.g.add(bus.g); const xs = -3, por = xs + 4.45;
    const tipos = ['coz', 'limpa', 'roup', 'seg', 'med', 'roup'], fila = tipos.map((k, i) => { const n = i % 2 === 0, a = S.pessoa(servico(k, i + 3), 5.8 + Math.floor(i / 2) * 2.0, n ? 4.02 : 1.18, n ? -PI / 2 : PI / 2); a.faz(-1, i % 3 === 1 ? 'palmas' : 'toca'); return a; });
    const cri = [0, 1, 2].map((k) => { const a = S.pessoa(op.figurante(q.k, 91 + k), 12.4 + k * 0.72, 4.5 + (k % 2) * 0.3, -PI / 2 - 0.5); a.m.raiz.scale.setScalar(0.7 + k * 0.03); a.faz(-1, ['vibra', 'acenaDois', 'filma'][k]); return a; }); const fo = S.pessoa(op.figurante(q.k, 47, true), 12.9, 1.0, PI - 0.35); fotografo(fo, S, 3.4);
    const A = comitiva(S, op, { t0: 3.1, esp: 0.7, n: 8, dx: xs, abre: 2.72 }).todos;
    A.forEach((a, i) => { const z = GZ + (i % 2 ? 0.3 : -0.3); a.vai([[por, 2.3], [3.6, z], [11, z], [22, GZ]], 1.42); a.bate = 0; a.lado = i % 2 ? -1 : 1; });
    // a mão do jogador vai na mão de quem está na fila quando ele passa
    const bate = () => { for (const a of A) for (const f of fila) { const d = Math.abs(a.x - f.x); if (d > 0.5 || !a.m.raiz.visible) continue; const k = 1 - d / 0.5, lado = f.z > GZ ? 1 : -1; if ((lado > 0) !== (a.z > GZ - 0.01)) continue; const r = VS._t.ik(lado, [mix(0.06, 0.12, k), mix(0.8, 1.34, k), lado * mix(0.42, 0.68, k)], [-0.3, -0.8, lado * 0.8]), b = lado > 0 ? a.m.bracoD : a.m.bracoE; b.rotation.set(r[1], 0, r[0]); usarCotovelo(b, r[2] || 0.001, r[3] || 0.001); } };
    S.pronto(); const FIM = 11.4, xb = (tt) => xs - 24 * Math.pow(1 - lim(tt / 2.7, 0, 1), 2.4), cam = S.planos([[3.0, (k) => [8.8 - k * 1.0, 1.7, 8.0 - k * 1.2, -5 + k * 5, 1.5, 0.4]], [5.6, (k) => [4.9 - k * 0.3, 1.2 + k * 0.25, 5.2 - k * 0.2, por + 0.2 + k * 0.6, 1.45, 1.6]], [8.6, (k) => [13.9 - k * 0.9, 1.75, 2.75, 5.6, 1.15, 2.6]], [FIM, (k) => [4.4 + k * 1.8, 3.1 - k * 0.45, 8.6 - k * 0.7, 12.0, 1.25, 2.7]]]);
    return { S, dur: FIM, som: 0.2, quadro: (tt) => { bus.anda(xb(tt)); bus.porta((tt - 2.5) / 0.6); bus.mp.visible = tt < 5.6; S.anda(tt); bate(); cam(tt); } };
  }
  // fora: a doca dos visitantes, a bagagem saindo, as pernas esticando e o técnico olhando a hora
  function doca(op) {
    const q = op.quem, S = garagem(op, { casa: false }), bus = onibus(q); S.g.add(bus.g); bus.anda(-3); bus.porta(1); bus.bagagem(1); bus.mp.visible = false; const [c1] = q.cores.map(MU.hexDe);
    // o carrinho de carga perto do bagageiro (x = -2,6) e as caixas que passam de mão em mão
    { const L = new Lote(), k = (w, h, d, c, x, y, z) => L.caixa(w, h, d, c, x, y, z); k(2.0, 0.08, 1.0, 0x8d949c, 0, 0.26, 0); k(0.06, 0.9, 0.96, 0x8d949c, 1.0, 0.7, 0); for (const a of [-0.8, 0.8]) for (const s of [-1, 1]) k(0.2, 0.2, 0.08, 0x17181b, a, 0.1, s * 0.42); k(0.9, 0.56, 0.7, 0x23272e, 0.4, 0.58, 0); k(0.94, 0.05, 0.74, c1, 0.4, 0.88, 0); k(0.7, 0.4, 0.6, 0x23272e, 0.42, 1.1, 0); const m = L.malha(MAT_CORES); m.position.set(-1.1, 0, 4.0); m.rotation.y = 0.2; S.g.add(m); }
    const cx = VS.malha((L) => { L.caixa(0.56, 0.4, 0.62, 0x23272e, 0.42, 1.0, 0); L.caixa(0.6, 0.05, 0.66, c1, 0.42, 1.22, 0); }), r1 = S.pessoa(servico('roup', 4), -2.7, 2.5, -PI / 2), r2 = S.pessoa(servico('roup', 9), -1.35, 2.9, PI / 2); r1.m.corpo.add(cx); r1.faz(-1, 'cuida'); r1.faz(0.9, 'segura', PI / 2 - 0.5); r1.anda(1.5, [[-2.6, 2.95]], 1.0, PI / 2 - 0.3, 'segura'); r1.faz(3.6, 'cuida'); r2.faz(-1, 'cuida'); r2.faz(2.4, 'aponta', PI); r2.faz(4.4, 'palmas', PI);
    const fis = S.pessoa(servico('fiscal', 6), 12.6, 4.2, PI).faz(-1, 'aponta'); fis.faz(4.5, 'chama'); const seg = S.pessoa(servico('seg', 8), 14.2, 0.4, PI).faz(-1, 'cruzados'); seg.olho = { x: 5, z: 2.6 };
    const tec = S.pessoa(op.tecnico(q.k), 7.2, 3.6, 2.6).faz(-1, 'relogio'), ax = S.pessoa(servico('med', 12), 8.3, 4.3, PI - 0.3).faz(-1, 'prancheta'); tec.faz(2.2, 'fala', 0.55); tec.anda(6.2, [[10, 2.7], [20, 2.6]], 1.35); ax.olho = tec; ax.anda(6.7, [[10, 3.0], [20, 2.8]], 1.35);
    const J = op.jogadores.slice(0, 8).map((j, i) => { const L = [[4.0, 5.2, -0.6, 'alonga'], [5.6, 6.2, -1.9, 'coxa'], [2.4, 5.6, 0.5, 'quadril'], [6.2, 1.5, 0.4, 'mala'], [3.4, 3.5, 0.4, 'mala'], [0.9, 0, 0, 'parado'], [0.1, 0, 0, 'parado'], [8.8, 1.2, 1.2, 'solta']][i], a = S.pessoa(op.viajante(q.k, j, i), L[0], L[1], L[2]); a.faz(-1, L[3]);
      if (i === 3 || i === 4) { mala(a, i === 3 ? c1 : 0x2b2f36); a.anda(i === 3 ? 0.4 : 1.6, [[9, 2.2 + (i - 3) * 0.5], [21, 2.5]], 1.25); a.puxa = true; } else if (i === 5 || i === 6) { const t0 = 0.4 + (i - 5) * 1.3; a.alto = (x, z) => (z < 0.45 && x < 2.3 ? 0.98 : z < 0.75 && x < 2.3 ? mix(0.98, 0.62, (z - 0.45) / 0.3) : z < 1.15 && x < 2.3 ? 0.62 : z < 1.6 && Math.abs(x - 1.45) < 0.8 ? mix(0.62, 0, (z - 1.15) / 0.45) : 0); a.anda(t0, [[1.45, 0], [1.45, 2.6], [4.6 + (i - 5) * 0.7, 3.0 + (i - 5) * 1.0]], 1.2, i === 5 ? -0.3 : 0.6, i === 5 ? 'alonga' : 'cintura'); a.anda(6.65 - (i - 5) * 0.45, [[9.6, 2.6], [21, 2.6]], 1.4); } else a.anda({ 0: 7.6, 1: 7.2, 2: 7.9, 7: 6.4 }[i], [[9.6, 2.6], [21, 2.6]], 1.4); return a; });   // (9.5.0) entram em fila, um a cada 0,8 s (chegavam juntos na mesma linha e um cobria o outro)
    S.pronto(); const FIM = 11, cam = S.planos([[3.6, (k) => [0.9 + k * 0.9, 1.45 + k * 0.15, 6.9 - k * 0.5, -1.9 + k * 0.5, 1.15, 2.2]], [7.0, (k) => [9.7 - k * 0.8, 1.6, 7.7 - k * 0.6, 4.8, 1.1, 3.8]], [FIM, (k) => [3.4 + k * 1.4, 1.9, 1.1 + k * 0.2, 13.4, 1.35, 3.0]]]);
    return { S, dur: FIM, som: 0.08, quadro: (tt) => { S.anda(tt); for (const a of J) if (a.puxa) puxa(a); cam(tt); } };
  }
  function mala(a, cor) { const m = VS.malha((L) => { L.caixa(0.26, 0.56, 0.4, cor, 0, 0.38, 0); L.caixa(0.27, 0.05, 0.41, 0x1b1d22, 0, 0.5, 0); for (const s of [-1, 1]) { L.caixa(0.03, 0.5, 0.03, 0x9aa1a9, 0.08, 0.86, s * 0.12); L.caixa(0.1, 0.1, 0.05, 0x17181b, 0, 0.06, s * 0.16); } L.caixa(0.04, 0.04, 0.28, 0x1b1d22, 0.08, 1.1, 0); }); a.m.raiz.add(m); m.position.set(-0.42, 0, 0.4); m.rotation.z = 0.36; a.mala = m; }
  function puxa(a) { const r = VS._t.ik(1, [-0.24, 0.92, 0.41], [-0.9, 0.1, 0.5]); a.m.bracoD.rotation.set(r[1], 0, r[0]); usarCotovelo(a.m.bracoD, r[2] || 0.001, r[3] || 0.001); a.mala.position.y = -a.m.raiz.position.y; }

  // ================================================================== DENTRO DO ÔNIBUS (a rua passa nas janelas). O corredor vai de x = -5 (fundo) a 5 (o motorista); o piso em y = 0,7
  const PISO = 0.7;
  function dentro(op, festa) {
    const q = op.quem, S = palco(op, [0, 0, 5200]), B = S.B, P = S.P, [c1, c2] = q.cores.map(MU.hexDe), forro = 0xe9e6dc, LG = 1.7, noite = op.horario === 'noite', y0 = PISO;
    B(11.4, 0.12, LG * 2, 0x3a3f47, 0, y0 - 0.06, 0); B(11.4, 0.014, 0.86, escuro(c1, 0.85), 0, y0 + 0.004, 0); for (const s of [-1, 1]) { B(11.4, 0.013, 0.05, c2, 0, y0 + 0.006, s * 0.44); B(11.4, 0.86, 0.1, escuro(c1, 0.6), 0, y0 + 0.42, s * LG); B(11.4, 0.08, 0.16, forro, 0, y0 + 0.88, s * (LG - 0.03)); B(11.4, 0.46, 0.1, forro, 0, y0 + 2.02, s * LG); for (let i = 0; i <= 7; i++) B(0.12, 1.0, 0.1, 0x2b313a, -5.6 + i * 1.6, y0 + 1.36, s * LG); B(11, 0.26, 0.62, forro, -0.2, y0 + 2.12, s * (LG - 0.32)); B(11, 0.04, 0.04, 0xc3c8cf, -0.2, y0 + 1.95, s * (LG - 0.66)); S.luz.caixa(10.6, 0.03, 0.08, festa ? 0xffe2a8 : 0x9fc4ff, -0.2, y0 + 1.975, s * (LG - 0.12)); for (let i = 0; i < 6; i++) B(0.7, 0.24, 0.4, [0x23272e, c1, 0x4a5058][(i + (s > 0 ? 1 : 0)) % 3], -4.6 + i * 1.6, y0 + 2.16, s * (LG - 0.56)); }
    S.luz.caixa(11.4, 0.1, LG * 2, noite ? (festa ? 0xa79f8c : 0x6c7686) : 0xc9c5b8, 0, y0 + 2.36, 0); S.luz.caixa(9.6, 0.03, 0.26, noite ? (festa ? 0xffeccb : 0x7f9cc4) : 0xffffff, -0.3, y0 + 2.3, 0); B(0.1, 2.4, LG * 2, forro, -5.7, y0 + 1.15, 0); B(0.06, 0.9, 1.5, 0x2a3a48, -5.64, y0 + 1.35, 0);
    // os bancos: um de cada lado, de couro com a costura do clube e o apoio de cabeça com o escudo
    const FIL = [-4.5, -3.05, -1.6, -0.15, 1.3, 2.75], SZ = 1.12; for (const x of FIL) for (const s of [-1, 1]) { B(0.44, 0.17, 0.84, 0x2f343c, x - 0.07, y0 + 0.28, s * SZ); B(0.34, 0.2, 0.6, 0x23272e, x - 0.08, y0 + 0.1, s * SZ); B(0.17, 0.98, 0.84, 0x2f343c, x - 0.36, y0 + 0.78, s * SZ, [0, 0, 7]); B(0.19, 0.24, 0.5, c1, x - 0.41, y0 + 1.33, s * SZ, [0, 0, 7]); B(0.02, 0.6, 0.05, c2, x - 0.27, y0 + 0.74, s * SZ, [0, 0, 7]); for (const w of [-0.46, 0.46]) B(0.46, 0.07, 0.08, 0x454b54, x, y0 + 0.62, s * SZ + w); }
    P.poe(0.3, 0.3, [FIL[0] - 0.29, y0 + 1.34, SZ], PI / 2, (g, W, H) => { try { desenharEmblema(g, 0, 0, W, H, q.emblema); } catch (e) { /* nada */ } }, { px: 120 }); { const u = P.ultimo; for (const x of FIL) for (const s of [-1, 1]) if (x !== FIL[0] || s < 0) P.repete(u, [x - 0.29, y0 + 1.34, s * SZ]); }
    // a frente: o painel, o motorista, o volante, o para-brisa e a TV
    B(0.8, 0.9, 1.5, 0x23272e, 5.3, y0 + 0.2, -0.85); B(0.5, 0.12, LG * 2, 0x2b2f36, 5.4, y0 + 0.7, 0); for (let i = 0; i < 8; i++) B(0.06, 0.05, 0.3, 0x1b1d22, 4.82 + cos(i * PI / 4) * 0.02, y0 + 0.86 + sin(i * PI / 4) * 0.22, -0.95 + cos(i * PI / 4) * 0.22, [i * 45, 0, 0]); for (const s of [-1, 1]) B(0.12, 2.3, 0.14, 0x2b313a, 5.66, y0 + 1.2, s * (LG - 0.05)); B(0.12, 0.3, LG * 2, forro, 5.66, y0 + 2.2, 0); B(0.08, 0.42, 0.7, 0x14181f, 4.7, y0 + 2.02, 0.05); S.luz.caixa(0.02, 0.36, 0.62, 0x2a72d6, 4.65, y0 + 2.02, 0.05);
    const mot = S.pessoa(servico('seg', 14), 4.2, -0.95, 0, { y0: y0 - 0.02 }); mot.faz(-1, 'volante');
    // a rua: anda para trás; os prédios, os postes e a torcida (a mesma faixa repetida)
    const ext = new THREE.Group(), E = new Lote(), El = new Lote(), PER = 52; S.g.add(ext); let sm = 5; const rn = () => { sm = (sm * 1664525 + 1013904223) >>> 0; return sm / 4294967296; }; const pal = [0xc9b79a, 0xb7a48a, 0xa8b0b4, 0xc7a08a, 0xd4c9b0, 0x9fa9a0];
    const casas = []; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) casas.push([i * 10.4, s, 6 + rn() * 9, pal[Math.floor(rn() * 6)], rn()]);
    for (let rep = -1; rep <= 1; rep++) { for (const [x, s, h, c, k] of casas) { const X = x + rep * PER; E.caixa(9.4, h, 8, c, X, h / 2, s * 15); E.caixa(8.4, 2.4, 0.1, 0x2a2f36, X, 1.3, s * 10.96); El.caixa(7.8, 1.8, 0.06, noite ? [0xffdf9a, 0xbfe6ff][Math.floor(k * 2)] : 0x5e7484, X, 1.4, s * 10.9); for (let y = 4.4; y < h - 1; y += 2.8) for (let w = 0; w < 4; w++) El.caixa(1.1, 1.3, 0.05, ((w * 7 + y * 3 + x) | 0) % 3 ? 0x3d5162 : noite ? 0xffe0a0 : 0x6d8496, X - 3.4 + w * 2.3, y, s * 10.95); } for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const X = i * 13 + rep * PER; E.caixa(0.14, 6, 0.14, 0x4a5058, X, 3, s * 7.4); El.caixa(0.3, 0.1, 0.7, noite ? 0xfff0c0 : 0xd6dade, X, 6, s * 6.6); } } E.caixa(PER * 3, 0.1, 12, 0x3d4046, 0, -0.06, 0); for (const s of [-1, 1]) E.caixa(PER * 3, 0.14, 6, 0x8b867c, 0, -0.02, s * 9); E.caixa(PER * 3, 0.1, 80, 0x6f7269, 0, -0.16, 0);
    ext.add(E.malha(MAT_CORES)); ext.add(El.malha(new THREE.MeshBasicMaterial({ vertexColors: true })));
    const cor = festa ? q : op.outro, M = [], md = festa ? ['pula', 'acena', 'canta', 'pula', 'cachecol', 'filma'] : ['vaia', 'vaia', 'filma', 'vaia', 'canta']; for (let i = 0; i < 118; i++) { const s = i % 2 ? 1 : -1, u = ((sin(i * 91.7) * 4375.5) % 1 + 1) % 1; M.push({ x: ((i * 0.88) % PER) - PER / 2, y: 0.35, z: s * (3.4 + (i % 3) * 0.75), ang: s > 0 ? -PI / 2 : PI / 2, modo: md[i % md.length], cam: MU.camisaDe(cor.cores, u), ritmo: 1, esc: 1.02 + u * 0.12 }); } const mu = [-1, 0, 1].map((k) => { const m = MU.criar({ lista: M, semente: 9 }); ext.add(m.malha); m.malha.position.x = k * PER; S.coisas.push(m); return m; });
    const bd = []; for (let i = 0; i < 12; i++) bd.push({ x: i * 13 - 78, y: 0.3, z: i % 2 ? 5.0 : -5.0, ang: 0, w: 1.9, h: 1.3, alto: 3.2, cel: i % 3 }); const bb = MU.bandeiras(bd, MU.texBandeira(cor.cores, cor.emblema), 3); ext.add(bb.malha); S.coisas.push(bb);
    const vid = VS.malha((L) => { for (const s of [-1, 1]) L.caixa(11.3, 1.0, 0.02, 0x3c5468, 0, y0 + 1.36, s * (LG + 0.02)); }, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.16, depthWrite: false })); S.g.add(vid);
    // quem está no ônibus
    const J = op.jogadores, N = Math.min(10, J.length), A = []; const lug = (k) => [FIL[5 - Math.floor(k / 2)], (k % 2 ? 1 : -1) * SZ];
    for (let i = 0; i < N; i++) { const [x, z] = lug(i ? i + 1 : 0), a = S.pessoa(op.viajante(q.k, J[i], festa && i % 4 !== 1 ? 1 : i), x, z, 0, { y0 }); A.push(a); }
    const tec = S.pessoa(op.tecnico(q.k), ...lug(1), 0, { y0 });   // o técnico na primeira fila, do lado da porta
    if (festa) { const f = ['palmasS', 'batuque', 'palmasS', 'cantaS', 'palmasS', 'batuque', 'cantaS', 'palmasS', 'batuque', 'cantaS']; A.forEach((a, i) => { a.pal = 10.5; a.faz(-1, f[i]); });
      const p = A[3], d = A[6]; p.x = 0.55; p.z = 0; p.atos.length = 0; p.atos.push({ t0: -9, x: 0.55, z: 0.05, ang0: 0.2, ang: 0.2, pose: 'pandeiro' }); pandeiro(p); d.atos.length = 0; d.atos.push({ t0: -9, x: -1.3, z: -0.06, ang0: PI, ang: PI, pose: 'danca2' }); d.ritmo = 0.4; tec.faz(-1, 'joelhos'); tec.pal = 10.5; tec.faz(3.0, 'palmasS'); const w = A[0]; w.faz(3.1, 'filmaJan', -PI / 2 + 0.5); w.faz(6.6, 'palmasS', 0); }
    else { const f = ['janela', 'musica', 'foco', 'musica', 'joelhos', 'foco', 'maosRosto', 'musica', 'joelhos', 'foco']; A.forEach((a, i) => a.faz(-1, f[i])); const c = A[4]; c.faz(5.4, 'joelhos'); tec.faz(-1, 'foco'); tec.faz(6.9, 'joelhos'); const cap = A[5]; cap.atos.length = 0; cap.atos.push({ t0: -9, x: 1.0, z: 0.02, ang0: 0, ang: 0, pose: 'apoiado' }); cap.faz(6.5, 'fala'); for (const a of A) if (a !== cap && a !== A[0]) a.olho = (tt) => (tt > 6.8 ? cap : null); }
    // chove lá fora: os riscos passam do lado das janelas (a chuva do jogo cairia dentro do ônibus)
    if (op.clima === 'chuva' || op.clima === 'neve') {
      const n = 150, neve = op.clima === 'neve', pos = new Float32Array(n * 6), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: neve ? 0xffffff : 0xc0d0f0, transparent: true, opacity: 0.6, depthWrite: false })); m.frustumCulled = false; const u = (i, k) => ((sin(i * 12.9 + k * 7.7) * 43758.5) % 1 + 1) % 1;
      try { particulas.intens(0); } catch (e) { /* nada */ }
      S.mais({ malha: m, quadro: (tt) => { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, y = 4.2 * (1 - ((u(i, 1) + tt * (neve ? 0.35 : 2.6)) % 1)), x = ((u(i, 2) * 12 - tt * 4) % 12 + 12) % 12 - 6, z = s * (1.95 + u(i, 3) * 2.4), L = neve ? 0.05 : 0.42; pos.set([x, y, z, x - L * 0.35, y + L, z], i * 6); } geo.attributes.position.needsUpdate = true; }, fechar: () => { try { particulas.intens(1); } catch (e) { /* nada */ } geo.dispose(); m.material.dispose(); } });
    }
    S.pronto(); const v = festa ? 3.2 : 5.2, FIM = festa ? 10.2 : 10.4;
    const cam = S.planos(festa ? [[3.2, (k) => [4.62 - k * 0.5, y0 + 1.84, 0.3 - k * 0.2, -1.2, y0 + 0.86, -0.02]], [6.4, (k) => [3.95 - k * 0.2, y0 + 1.36, -0.1 + k * 0.14, 2.66, y0 + 1.12, -1.5]], [FIM, (k) => [-3.7 + k * 0.7, y0 + 1.72, 0.1, 4.6, y0 + 1.12, 0.0]]] : [[3.5, (k) => [3.95 - k * 0.14, y0 + 1.3 - k * 0.04, -0.2 + k * 0.12, 2.72, y0 + 1.16, -1.32]], [6.6, (k) => [-4.3 + k * 1.2, y0 + 1.66, 0.08, 4.8, y0 + 1.0, 0.1]], [FIM, (k) => [4.4 - k * 0.7, y0 + 1.78 - k * 0.1, 0.16 - k * 0.1, -0.6, y0 + 1.04, 0.02]]]);
    return { S, dur: FIM, som: festa ? 0.5 : 0.34, quadro: (tt) => { ext.position.x = -((tt * v) % PER); S.g.position.y = sin(tt * 7) * 0.006 + sin(tt * 2.7) * 0.01; S.anda(tt); cam(tt); } };
  }
  function pandeiro(p) { VS.naMao(p, -1, VS.malha((L2) => { for (let i = 0; i < 8; i++) { const an = i * PI / 4; L2.caixa(0.05, 0.05, 0.12, 0x9b6a3c, 0.03, cos(an) * 0.15, sin(an) * 0.15, null, [an * 180 / PI, 0, 0]); } L2.caixa(0.02, 0.27, 0.27, 0xf4efe0, 0.045, 0, 0); }), 0.1, -0.02, 0, 0, 0, 0.4); }
  const PO2 = () => { const PO = VS.PO, sent = PO.joelhos; Object.assign(PO, {
    volante: (c, a) => Object.assign({}, sent(c, a), { lean: -0.06, cab: sin(c * 0.6) * 0.03, mE: [0.46, 0.92 + sin(c * 1.1) * 0.03, -0.2], mD: [0.46, 0.92 - sin(c * 1.1) * 0.03, 0.2], pE: [-0.2, -0.8, -0.8], pD: [-0.2, -0.8, 0.8] }),
    cantaS: (c, a) => { const k = sin(c * 5.25 + a.r * 2); return Object.assign({}, sent(c, a), { lean: -0.05, roll: k * 0.06, cab: 0.14, mD: [0.24, 1.24 + k * 0.12, 0.42], pD: [-0.1, -0.4, 1] }); },
    filmaJan: (c, a) => Object.assign({}, sent(c, a), { lean: -0.1, mD: [0.38, 1.02, 0.12], mE: [0.36, 0.95, -0.06], pD: [-0.1, -1, 0.7], pE: [-0.1, -1, -0.7], lLz: 1.3, lRz: 1.3 }),
    janela: (c, a) => Object.assign({}, sent(c, a), { lean: -0.04, cab: 0.02 + sin(c * 0.7) * 0.03, vira: -0.32 + sin(c * 0.5) * 0.16, mD: [0.27, 0.6, 0.2], mE: [0.3, 0.6, -0.16], pE: [-0.5, -1, 0] }),
    apoiado: (c) => ({ roll: sin(c * 1.9) * 0.02, cab: 0.02, mD: [0.02, 1.76, 0.5], mE: [0.05, 0.9, -0.36], pD: [-0.4, 0, 1], pE: [-0.4, 0, -1] }),
  }); };

  // ================================================================== O TÚNEL (y = -120): os dois times lado a lado, esperando a hora de entrar. A saída para o campo fica em x+
  //   op.bonecos(time, i) devolve o jogador de uniforme (o mesmo da partida); op.quantos = [casa, fora]
  async function tunel(op) {
    await preparar(); const S = palco(op, [0, -120, 0]), B = S.B, P = S.P, d = op.casa || op.neutro ? op.a : op.b, [d1, d2] = d.cores.map(MU.hexDe), LG = 2.3, X0 = -11, X1 = 8.6;
    B(X1 - X0, 0.2, LG * 2 + 0.4, 0x5b6068, (X0 + X1) / 2, -0.1, 0); B(X1 - X0, 0.02, 1.5, escuro(d1, 0.9), (X0 + X1) / 2, 0.012, 0); for (const s of [-1, 1]) { B(X1 - X0, 0.022, 0.07, d2, (X0 + X1) / 2, 0.013, s * 0.78); B(X1 - X0, 3.2, 0.2, 0xdedacd, (X0 + X1) / 2, 1.6, s * (LG + 0.1)); B(X1 - X0, 1.1, 0.06, d1, (X0 + X1) / 2, 0.55, s * (LG - 0.02)); B(X1 - X0, 0.08, 0.08, d2, (X0 + X1) / 2, 1.13, s * (LG - 0.03)); for (let i = 0; i < 6; i++) { B(0.34, 3.2, 0.3, 0xc3bfb2, X0 + 1.6 + i * 3.4, 1.6, s * (LG - 0.05)); B(0.36, 0.22, 0.32, 0x3a4048, X0 + 1.6 + i * 3.4, 0.11, s * (LG - 0.05)); } }
    S.luz.caixa(X1 - X0, 0.16, LG * 2 + 0.4, 0x5d6269, (X0 + X1) / 2, 3.26, 0); for (let i = 0; i < 7; i++) { B(0.2, 0.2, LG * 2, 0x787d84, X0 + 1.4 + i * 2.9, 3.1, 0); S.luz.caixa(1.5, 0.05, 0.26, 0xfff8e6, X0 + 2.8 + i * 2.9, 3.14, 0); } B(X1 - X0, 0.14, 0.14, 0xb0392e, (X0 + X1) / 2, 2.98, -LG + 0.3);
    // a boca: a escada, a luz do campo, a grama e a arquibancada do outro lado
    for (const s of [-1, 1]) B(0.4, 3.5, 0.5, d2, X1, 1.75, s * (LG + 0.05)); B(0.4, 0.5, LG * 2 + 1, escuro(d1, 0.8), X1, 3.35, 0); B(26, 0.1, 40, 0x3f9a45, X1 + 13.2, -0.06, 0); for (let i = 0; i < 4; i++) B(3.2, 0.102, 40, 0x48a94f, X1 + 2 + i * 6.4, -0.058, 0); B(0.14, 0.104, 40, 0xf4f4f0, X1 + 1.6, -0.055, 0); S.luz.caixa(0.2, 11, 60, op.horario === 'noite' ? 0x132136 : op.horario === 'tarde' ? 0xe9a46e : 0x9fd0f0, X1 + 34, 16, 0); for (let f = 0; f < 9; f++) B(1.4, 0.8, 44, f % 2 ? 0x82868d : 0x8d9198, X1 + 24 + f * 1.2, 0.4 + f * 0.8, 0); { const L = [], u = (k) => ((sin(k * 71.7) * 43758.5) % 1 + 1) % 1; for (let f = 0; f < 9; f++) for (let i = 0; i < 26; i++) L.push({ x: X1 + 24 + f * 1.2, y: 0.8 + f * 0.8, z: -13 + i * 1.04, ang: PI, modo: ['canta', 'pula', 'palmas', 'acena'][(i + f) % 4], cam: MU.camisaDe(d.cores, u(f * 30 + i)), ritmo: 1 }); S.mais(MU.criar({ lista: L, semente: 4 })); }
    P.poe(3.0, 0.4, [X1 - 0.21, 3.36, 0], -PI / 2, P.texto(T(TX.campo), '#12161d', '#f2c230'), { px: 70, luz: true }); const esc = (e, x, s) => P.poe(1.15, 1.15, [x, 1.98, s * (LG - 0.06)], s > 0 ? PI : 0, (g, W, H) => { try { desenharEmblema(g, 0, 0, W, H, e); } catch (q) { /* nada */ } }, { px: 80 }); esc(op.a.emblema, X0 + 3.3, -1); { const u = P.ultimo; P.repete(u, [X0 + 10.1, 1.98, -LG + 0.06], 0); } esc(op.b.emblema, X0 + 6.7, 1); P.repete(P.ultimo, [X0 + 13.5, 1.98, LG - 0.06], PI);
    P.poe(2.6, 0.7, [X0 + 6.7, 2.0, -LG + 0.06], 0, P.texto(T(TX.respeito), css(escuro(d1, 0.7)), '#ffffff', { borda: css(d2) }), { px: 70 });
    // as duas filas (o seu time em z-), o quarto árbitro na frente e a bola no pedestal
    const F = [0, 1].map((k) => { const L = [], s = k ? 1 : -1; for (let i = 0; i < Math.min(8, op.quantos[k]); i++) { const a = S.pessoa(op.bonecos(k, i), 5.2 - i * 1.12 - k * 0.3, s * 0.98, 0); a.faz(-1, ['parado', 'solta', 'luvas', 'cintura', 'parado', 'alonga', 'parado', 'solta'][(i + k * 3) % 8]); L.push(a); } return L; }), [A, V] = F;
    const ar = S.pessoa(servico('fiscal', 31), 7.2, -1.55, PI).faz(-1, 'relogio'); ar.faz(6.2, 'chama', 2.7); const a0 = A[0], v0 = V[0]; if (a0 && v0) { a0.faz(0.4, 'parado', 0.25); a0.olho = (tt) => (tt > 0.6 && tt < 2.6 ? v0 : null); v0.olho = (tt) => (tt > 1.1 && tt < 2.6 ? a0 : null); a0.faz(2.6, 'sinal', 0); v0.faz(2.8, 'gola', 0); } if (A[3] && V[2]) { A[3].faz(3.2, 'aperto', PI / 2 - 0.2); V[2].faz(3.3, 'aperto', -PI / 2 - 0.0); A[3].atos[A[3].atos.length - 1].z = -0.5; V[2].atos[V[2].atos.length - 1].z = 0.44; V[2].atos[V[2].atos.length - 1].x = A[3].x + 0.06; A[3].faz(5.4, 'parado', 0); V[2].faz(5.4, 'parado', 0); }
    const T0 = 6.9; F.forEach((L, k) => L.forEach((a, i) => a.anda(T0 + i * 0.16 + k * 0.05, [[a.em(T0 + 1).L.x + 12, (k ? 1 : -1) * 0.92]], 1.5, 0)));
    S.pronto(); const FIM = 10.4, cam = S.planos([[2.9, (k) => [7.0 - k * 0.5, 1.6, 0.5 - k * 0.5, 4.2, 1.35, -0.05]], [5.9, (k) => [4.0 - k * 0.45, 1.55, 0.04, 1.84, 1.22, 0]], [FIM, (k) => [-6.4 + k * 1.8, 1.9 - k * 0.1, 0, 7, 1.35, 0]]]);
    return { g: S.g, S, dur: FIM, leg: t(TX.tunel), som: 0.3, quadro: (tt) => { S.anda(tt); cam(tt); }, fechar: S.fechar };
  }

  const CENAS = { corredor: (o) => corredor(o, 'festa'), donos: (o) => corredor(o, 'festa'), vaiado: (o) => corredor(o, 'vaia'), hostil: (o) => corredor(o, 'vaia'), avenida, cantinho, garagem: garagemCasa, doca, batuque: (o) => dentro(o, true), silencio: (o) => dentro(o, false) };
  // op: { a, b (os dois times: { k, nome, sigla, cores: [c1, c2], emblema }), casa (bool), nomeEst, horario, jogadores(k) -> lista, viajante(k, j, i), tecnico(k), figurante(k, n, foto) }
  //   O time de quem joga é o a. Devolve { g, dur, leg, som, quadro(t), fechar }.
  async function cena(id, op) {
    await preparar(); if (!VS.PO.volante) PO2(); const adv = !!DOADV[id], quem = adv ? op.b : op.a, outro = adv ? op.a : op.b, dono = op.neutro ? op.a : op.casa ? op.a : op.b;
    const C = CENAS[id](Object.assign({}, op, { quem, outro, dono, jogadores: op.jogadores(quem.k) }));
    return { g: C.S.g, S: C.S, dur: C.dur, leg: t(TX[id], quem.nome), som: C.som, quadro: C.quadro, fechar: C.S.fechar };
  }
  const lista = (op) => (op.neutro ? NEUTRO : op.casa ? CASA : FORA);
  window.FutebolJS.registrarFase({ id: 'chegada', nome: 'A chegada ao estádio', nucleoMinimo: '9.5.0', iniciar: async () => {}, cena, lista, preparar, onibus, palco, servico, placaNaMao, quebra, tambor, fotografo, tunel, CASA, FORA, NEUTRO, _t: { CENAS, rua, garagem, dentro } });
})();
