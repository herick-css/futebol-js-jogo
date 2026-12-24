/* =====================================================================
   FUTEBOL JS - fase "paisMetro" (paisMetro.js)   ->   mora em:  futebol-js/paisMetro.js
   (8.1.2, pedido do Herick: "muitas coisas não são reativas à mudança do país") OS LUGARES DA CIDADE GRANDE MUDAM COM O PAÍS DO CLUBE.
   ---------------------------------------------------------------------
   O QUE FAZ (sem recriar nenhuma sala: as plantas continuam no lojasMetro.js, academiaMetro.js, restaurantesMetro.js etc.):
     1. AS CORES. Cada país (e cada região do Brasil) tem um ESTILO: madeira, metal, parede, tecido, piso e quatro pares de cores fortes.
        Toda cor de uma sala passa por um ponto só (o Geo da obra e o desenho das placas, casas.js): ANCORAS diz qual cor original de cada
        lugar é a madeira, a marca, o tecido... e a cor sai trocada pela do estilo (os tons derivados acompanham). Nada por quadro.
     2. A ARRUMAÇÃO. No fim da obra (pronto(), metropole.js) a sala pode ser ESPELHADA (leste vira oeste) e pode ter grupos de móveis
        TROCADOS de lugar (MEXER). São 4 combinações por loja (a academia tem 3, sem espelho), escolhidas pelo clube: mudar de clube no
        mesmo país muda a arrumação e quem atende, mas o estilo do país fica.
     3. OS NOMES. Nomes das lojas, dos restaurantes e do cassino, próprios de cada país (MARCAS), e de quem atende (GENTE, GENTE_BR). A troca
        acontece no T() do metropole.js, então vale para placa, conversa, cartão e balão.
     4. A LÍNGUA. As placas ficam na língua do país (o alemão tem dicionário próprio, PLACAS_DE); o resto fica na língua do jogo. Quem
        atende cumprimenta na língua do lugar na primeira fala da visita (OI) e os clientes soltam frases dela (SOLTAS: 40 de cada país, 8.1.10; quem escolhe a hora é o falasSoltas.js).
     5. OS OBJETOS TÍPICOS (OBJETOS e CARTAZES): cada país tem 4 objetos 3D e 4 quadros. O lugar deles é procurado na hora, em parede e canto
        livres, com 0,9 m de passagem e sem fechar o caminho de ninguém (cabe()).
     6. O MAPA: as cores dos prédios, telhados, árvores e o monumento da praça (MAPA e MONUMENTO).
   QUEM CHAMA: metropole.js (sala, pronto, T, montarMapa, entrou, tick). M.pais é este módulo.
   O QUE SALVA: nada (tudo sai do país e do clube). Para testar: M.pais.forcar({ pais: 'AR', k: 'qualquer', arr: 0..3 }) e forcar(null).
   FICAM SÓ COM AS CORES, OS NOMES, AS PESSOAS E OS QUADROS (as cenas e os minijogos dependem da posição exata): hospital, cassino, boliche,
     cinema, quadra, campinho e marina. A casa do jogador e o CT não mudam aqui (a casa é dele; o CT já muda com o clube).
   DESEMPENHO: tudo acontece na construção da sala; o mesmo número de luzes e quase o mesmo de chamadas de desenho.
   ===================================================================== */
(function () {
  'use strict';
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const semDe = (txt) => [...String(txt)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  // o hash simples deixa os números de clubes parecidos muito perto um do outro; esta mistura espalha
  const mexe = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822519) >>> 0; n = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0; return (n ^ (n >>> 16)) >>> 0; };
  const sem = (txt) => mexe(semDe(txt));
  const pxl = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };

  // ================================================================== 1. OS ESTILOS
  //   md madeira · me madeira escura · fr metal/friso · pa parede clara · cl claro · te tecido · pf piso fino · pm piso de madeira ·
  //   pop: [marca, segunda cor, parede, piso escuro, piso escuro 2] x 4 (cada loja pega uma; o clube gira a ordem) · doce (salão claro) · neon (tatuagem)
  const EST = {
    AR: { md: '#8f5834', me: '#43271b', fr: '#d8a83c', pa: '#f0e8d8', cl: '#f5efe3', te: '#6e1f36', pf: ['#e9e0cd', '#bfae90'], pm: ['#9c6b43', '#85583a'], jap: '#3a5a8a',
      pop: [['#5fa8dc', '#f2c84a', '#eef4f8', '#333c48', '#414c5a'], ['#2f5f9a', '#f4f4f0', '#e6eef4', '#2c3440', '#3a4452'], ['#a8642c', '#5fa8dc', '#f3e8d4', '#40342c', '#4e4036'], ['#7a2440', '#e8b84a', '#f0e4da', '#38303a', '#463c48']],
      doce: ['#7fb4d8', '#3f7fb0', '#a8cfe8', '#f4f8fa', '#d8b060'], neon: ['#5fc0f4', '#f2c84a', '#16202c', '#2a3848'] },
    CO: { md: '#a0623a', me: '#4c2c1c', fr: '#e8b428', pa: '#fbeecb', cl: '#fff6e0', te: '#b83a2c', pf: ['#f2dfb4', '#d0a870'], pm: ['#a86a3c', '#8e5830'], jap: '#2f7a4a',
      pop: [['#f0b41e', '#1f4fa0', '#fdf2d0', '#3a3a34', '#484840'], ['#1f55a8', '#f0b41e', '#e8eef6', '#2c3240', '#3a4250'], ['#2f8f5a', '#f0b41e', '#eaf4e2', '#2c3a32', '#3a4a40'], ['#d8482c', '#f0b41e', '#fbe6d0', '#3c302c', '#4a3c36']],
      doce: ['#e88a3a', '#d84a78', '#f8c890', '#fff6ea', '#3f9a5a'], neon: ['#ffc22a', '#2ab0e8', '#1c2030', '#2f3850'] },
    CL: { md: '#8a5c42', me: '#3c2a26', fr: '#c47a44', pa: '#e9ecef', cl: '#f4f6f8', te: '#701c2e', pf: ['#dde1e5', '#aab4bd'], pm: ['#8f6a50', '#785742'], jap: '#4a4a7a',
      pop: [['#c8302c', '#2a4c8c', '#eef0f2', '#363c44', '#444c56'], ['#2a4c8c', '#c8302c', '#e6ebf2', '#2a323e', '#38424e'], ['#5a7a8c', '#c47a44', '#e8eef0', '#343c42', '#424c52'], ['#7a2034', '#c9d2da', '#eee6e6', '#382e34', '#463a42']],
      doce: ['#8a9ac0', '#c04a5a', '#bcc8e0', '#f4f6fa', '#c47a44'], neon: ['#ff5a4a', '#8ad0ff', '#1a1e28', '#303846'] },
    BO: { md: '#96603a', me: '#4a2a22', fr: '#c8ccd2', pa: '#f6e4c4', cl: '#fbf1de', te: '#a8286a', pf: ['#ecd6b0', '#c89a6c'], pm: ['#a06a40', '#885634'], jap: '#6a3a9a',
      pop: [['#d8307a', '#f2a81e', '#f9e8d2', '#3c3038', '#4a3c46'], ['#2f9a55', '#f0701e', '#ecf4dc', '#2e3a30', '#3c4a3e'], ['#6a3a9a', '#28b0b0', '#efe6f4', '#322c3e', '#40384e'], ['#f0701e', '#6a3a9a', '#fbe6cc', '#3e322a', '#4c3e34']],
      doce: ['#28a8a8', '#d8307a', '#8ad8d4', '#f6fbf8', '#f2a81e'], neon: ['#ff4aa0', '#3ae0c8', '#221a2c', '#3a2c48'] },
    ES: { md: '#8c5230', me: '#40241a', fr: '#d8a030', pa: '#fbf5e8', cl: '#fffaf0', te: '#a81e28', pf: ['#e0a070', '#b8683c'], pm: ['#96603a', '#7e4e2e'], jap: '#2a62a0',
      pop: [['#c02a2c', '#f0b42a', '#fdf4e0', '#3c302e', '#4a3c38'], ['#e8a01e', '#a81e28', '#fff2d8', '#3e3428', '#4c4032'], ['#2a62b0', '#f0b42a', '#eef3fa', '#2c3442', '#3a4452'], ['#3f8a5a', '#f4f4f0', '#eff5ea', '#2e3a34', '#3c4a42']],
      doce: ['#e8a03a', '#c8303a', '#f8dca0', '#fffaf0', '#2a62b0'], neon: ['#ff3a3a', '#ffc02a', '#201414', '#3a2422'] },
    EN: { md: '#6a3c26', me: '#321c14', fr: '#bf9648', pa: '#ece2cc', cl: '#f4eee0', te: '#1f4636', pf: ['#d8d2c4', '#8f9a94'], pm: ['#7a4c30', '#643c26'], jap: '#1f4a5a',
      pop: [['#22365f', '#c8302c', '#e8ebf0', '#282e3a', '#363e4c'], ['#1f5a40', '#d8b45a', '#e8eee4', '#28342e', '#36443c'], ['#8c3a2c', '#e8dcc0', '#eee4d8', '#382e2a', '#463a36'], ['#4a4e5c', '#c8302c', '#e6e8ea', '#2c2e36', '#3a3e48']],
      doce: ['#8aa89a', '#b05a72', '#c4d8cc', '#f6f6ee', '#bf9648'], neon: ['#f0483c', '#e8e0c8', '#141c24', '#26323e'] },
    FR: { md: '#93694a', me: '#3e2c26', fr: '#cfae62', pa: '#f3eee2', cl: '#fbf8f0', te: '#6c2036', pf: ['#f0ebe0', '#8f949c'], pm: ['#a87e58', '#926a48'], jap: '#4a3a6a',
      pop: [['#2a4a8c', '#d8303a', '#eef1f6', '#2e323c', '#3c424e'], ['#8a7ab8', '#e8d8a0', '#f1eef6', '#343240', '#424050'], ['#2f6a6a', '#e8a08a', '#eaf2f0', '#2c3636', '#3a4646'], ['#a83240', '#2a4a8c', '#f6eaea', '#3a2e32', '#483a40']],
      doce: ['#b0a0d0', '#8a6ab0', '#d8ccea', '#faf8fc', '#cfae62'], neon: ['#ff6a8a', '#8ab0ff', '#1a1a2a', '#30304a'] },
    DE: { md: '#b58550', me: '#5a3c26', fr: '#d8a82c', pa: '#f2efe6', cl: '#f8f6ef', te: '#2f5a3e', pf: ['#dfe0dc', '#a2a8a6'], pm: ['#c09462', '#a87c4e'], jap: '#3a3c44',
      pop: [['#e0a81e', '#2a2c30', '#f6f1e0', '#303236', '#3e4046'], ['#3a80c8', '#f4f4f0', '#eaf1f8', '#2c343e', '#3a444e'], ['#2f6a44', '#e0a81e', '#eaf1e6', '#2a342e', '#38443c'], ['#b82c2c', '#2a2c30', '#f4eae4', '#36302e', '#443c3a']],
      doce: ['#7aa8d0', '#3a6aa0', '#b4d0e8', '#f6f9fc', '#d8a82c'], neon: ['#ffb81e', '#ff4a3a', '#16181c', '#2c3036'] },
    IT: { md: '#94603a', me: '#46291c', fr: '#cfa044', pa: '#f6ecd6', cl: '#fcf6e8', te: '#7c2030', pf: ['#eee6d8', '#c49a7c'], pm: ['#a06c44', '#8a5a38'], jap: '#2f6a5a',
      pop: [['#2f7a4c', '#d03a30', '#eff4e8', '#2c3830', '#3a483e'], ['#3a7ac4', '#f4f4f0', '#eaf1f8', '#2a3442', '#384452'], ['#cc6a40', '#2f7a4c', '#fbecdc', '#3e322c', '#4c3e36'], ['#c02c34', '#f0d8a0', '#f8e8e0', '#3a2e2e', '#483a3a']],
      doce: ['#7ac0a8', '#d06a5a', '#b4e0d0', '#f8fcf8', '#cfa044'], neon: ['#3ae08a', '#ff5a4a', '#14201a', '#283c30'] },
    // ---- o Brasil também varia (as regiões); São Paulo fica com as cores de sempre das lojas
    RJ: { md: '#b08256', me: '#5a4030', fr: '#d8c080', pa: '#f3f1e6', cl: '#fbfaf4', te: '#1f6a8a', pf: ['#ece8dc', '#3a3e44'], pm: ['#c09868', '#a88054'], jap: '#1f6a7a',
      pop: [['#1f8ab8', '#f2d06a', '#eaf4f8', '#2e3a40', '#3c4a50'], ['#f08a5a', '#1f8ab8', '#fdeee4', '#3e342e', '#4c4038'], ['#2fa08a', '#f6e0a0', '#e8f5f0', '#2c3a36', '#3a4a46'], ['#3a5aa8', '#f4f4f0', '#ebeff8', '#2c3240', '#3a4250']],
      doce: ['#5ab8c8', '#f08a6a', '#a8e0e4', '#f8fcfc', '#e0c070'], neon: ['#2ae0d0', '#ff8a5a', '#14202a', '#263a48'] },
    MG: { md: '#8e5a36', me: '#462a1c', fr: '#d0a24a', pa: '#f8f1de', cl: '#fdf8ea', te: '#2f5a9a', pf: ['#ead8b8', '#b88a62'], pm: ['#946038', '#7c4e2e'], jap: '#5a3a2a',
      pop: [['#2f62a8', '#f0c04a', '#edf2f8', '#2e3440', '#3c4450'], ['#c8923a', '#2f62a8', '#fbf0d8', '#3c342a', '#4a4034'], ['#4a7a4a', '#f0c04a', '#eef4e6', '#2e3830', '#3c483e'], ['#9a4a34', '#f0dcb0', '#f8e8dc', '#3a302c', '#483c36']],
      doce: ['#8ab0dc', '#d88a5a', '#c0d8f0', '#fafcfe', '#d0a24a'], neon: ['#f0b03a', '#5aa0ff', '#1c1c24', '#32323e'] },
    SU: { md: '#a0724a', me: '#4e3222', fr: '#b8a070', pa: '#ecebe2', cl: '#f6f5ee', te: '#2f5a3c', pf: ['#dcdcd4', '#9aa49c'], pm: ['#a87c52', '#926842'], jap: '#3a4a3a',
      pop: [['#2f6a48', '#c8322c', '#e9f0e6', '#2a3630', '#38463e'], ['#a02c30', '#e8c45a', '#f4e8e4', '#382e2e', '#463a3a'], ['#4a6a9a', '#e8dcc0', '#e9eef4', '#2c3440', '#3a4450'], ['#7a5230', '#2f6a48', '#f2e8da', '#38302a', '#463c34']],
      doce: ['#9ab890', '#b85a5a', '#cfe0c8', '#f8faf4', '#b8a070'], neon: ['#5ae07a', '#ff5a4a', '#161e1a', '#2a3830'] },
    NE: { md: '#b4723c', me: '#5e3620', fr: '#f0b83a', pa: '#fff3d6', cl: '#fffaec', te: '#d85a2c', pf: ['#f6e2b4', '#e0a45a'], pm: ['#c08a50', '#a87440'], jap: '#1f7a8a',
      pop: [['#f07a2a', '#1fa0b0', '#fff0d8', '#403430', '#4e403a'], ['#1fa0b0', '#f8c83a', '#e6f6f4', '#2c3a3e', '#3a4a4e'], ['#d83a5a', '#f8c83a', '#fde8e4', '#3e2e34', '#4c3a42'], ['#e8b01e', '#d83a5a', '#fff5d0', '#3e382a', '#4c4634']],
      doce: ['#f8a05a', '#1fa0b0', '#ffd8a8', '#fffaf0', '#f8c83a'], neon: ['#ff7a2a', '#2ae0e0', '#241a18', '#3e2e2a'] },
    NO: { md: '#8a5a34', me: '#3e2a1c', fr: '#c8a050', pa: '#eef0dc', cl: '#f8f9ec', te: '#2f6a3a', pf: ['#dcd8bc', '#a49a6c'], pm: ['#8c6038', '#74502e'], jap: '#2a5a3a',
      pop: [['#2f8a4a', '#f0a02a', '#ebf4e2', '#2a382e', '#38483c'], ['#1f7a7a', '#f0c84a', '#e6f2ef', '#283838', '#364848'], ['#b8562a', '#2f8a4a', '#f8eadc', '#3c302a', '#4a3e36'], ['#5a4a9a', '#8ac83a', '#eceaf6', '#302e40', '#3e3c50']],
      doce: ['#6ab87a', '#e87a4a', '#b8e0b8', '#f8fcf4', '#c8a050'], neon: ['#4aff8a', '#ffb02a', '#121e18', '#24382c'] },
    CW: { md: '#a86a40', me: '#583422', fr: '#d8b050', pa: '#f8f0e4', cl: '#fdf9f2', te: '#b05028', pf: ['#ece4d8', '#b8a898'], pm: ['#ac7448', '#94603a'], jap: '#6a4a2a',
      pop: [['#c8682a', '#3a8ab0', '#fbeee0', '#3c322c', '#4a3e38'], ['#3a8ab0', '#f0c050', '#e9f2f6', '#2c363c', '#3a464c'], ['#6a8a3a', '#e8a83a', '#f1f4e2', '#32382a', '#404836'], ['#8a4a7a', '#f0c050', '#f4eaf2', '#362e38', '#443a48']],
      doce: ['#e0a868', '#c86a4a', '#f4d8b0', '#fefaf4', '#d8b050'], neon: ['#ffa03a', '#5ac8ff', '#201a18', '#382e2a'] },
  };
  // a região de cada estado (São Paulo e Espírito Santo ficam com as lojas como sempre foram)
  const REGIAO = { RJ: 'RJ', MG: 'MG', RS: 'SU', SC: 'SU', PR: 'SU', BA: 'NE', PE: 'NE', CE: 'NE', RN: 'NE', PB: 'NE', AL: 'NE', SE: 'NE', PI: 'NE', MA: 'NE', AM: 'NO', PA: 'NO', AC: 'NO', RO: 'NO', RR: 'NO', AP: 'NO', TO: 'NO', DF: 'CW', GO: 'CW', MT: 'CW', MS: 'CW' };

  // as âncoras: a cor original de cada lugar e o papel dela no estilo. Papéis com '~' são o tom mais escuro (0,76) e '+' o mais claro
  const ANC = {
    mtAcademia: { n: 0, g: { '#e8742a': 'c1', '#b8521a': 'c1~', '#f2c230': 'c2', '#f0ece4': 'pw', '#8a5a2b': 'md' }, p: { '#34383e': 'd1', '#454a52': 'd2' } },
    'mtLoja/ger': { n: 2, g: { '#e86a9a': 'c1', '#c8507a': 'c1~', '#e8a0b8': 'c1+', '#f8f4f0': 'pw', '#f4ecd8': 'cl' }, p: { '#d0c9c2': 'pf1', '#b8b0a8': 'pf2' } },
    'mtLoja/alf': { g: { '#4a2e1c': 'me', '#6a4228': 'md', '#c9a043': 'fr', '#b88a3a': 'fr', '#24392f': 'te', '#efe6d4': 'pa', '#7a1c2a': 'te+' }, p: {} },
    'mtLoja/str': { n: 1, g: { '#f2c230': 'c1', '#d95fa0': 'c2', '#b8875a': 'md', '#d8d6d0': 'pw' }, p: { '#8a8c90': 'd2+', '#7c7e82': 'd1+', '#96989c': 'd2+', '#6e7074': 'd1' } },
    'mtSalao/bar': { g: { '#3a2418': 'me', '#5a3a22': 'md', '#c9a043': 'fr', '#7a1c1c': 'te', '#5a1414': 'te~', '#e2d6c4': 'pa' }, p: { '#ece6da': 'cl', '#1c1c1f': 'te~' } },
    'mtSalao/sal': { g: { '#c98a96': 'o1', '#d97a96': 'o2', '#b86a80': 'o2~', '#e86a9a': 'o2', '#e8b4c0': 'o3', '#faf3f1': 'o4', '#c9a07a': 'o5', '#d8c0a8': 'o5+' }, p: { '#f2ece8': 'o4', '#e2d8d4': 'o3+' } },
    mtConc: { n: 3, g: { '#2a64b8': 'c1', '#b8c8d8': 'c1+', '#e4e8ec': 'pw', '#9ec7e8': 'c1+' }, p: { '#c0c6cc': 'pf1', '#a8b0b8': 'pf2' } },
    mtImob: { n: 2, g: { '#b88a10': 'c1', '#6a4428': 'me', '#8a5a2b': 'md', '#f2d890': 'c1+', '#f8f4e8': 'pa', '#c8552b': 'te' }, p: { '#b89068': 'pm1', '#a47e58': 'pm2' } },
    mtTatu: { g: { '#e83a8a': 'n1', '#2ab8c8': 'n2', '#1c1c22': 'n3', '#33333e': 'n4', '#5a3a2a': 'md', '#3a1c2a': 'te~', '#4a2a3a': 'te' }, p: { '#4a4a52': 'n4+', '#55555e': 'n4+', '#3e3e46': 'n4', '#5c5c66': 'n4+' } },
    mtJoia: { g: { '#2a1e1a': 'me', '#c9a043': 'fr', '#5a1424': 'te', '#f4ede2': 'pa', '#1a2a4a': 'te~' }, p: { '#f4f0ea': 'cl', '#e4ddd4': 'pf1' } },
    mtEsporte: { n: 1, g: { '#f26a1e': 'c1', '#d8622a': 'c1', '#c9a678': 'md+', '#eef0f2': 'pw' }, p: {} },
    'mtRest/bra': { n: 3, g: { '#c8352b': 'c1', '#a82a22': 'c1~', '#f2c230': 'c2', '#f4ecd8': 'pw', '#8a5a3a': 'md' }, p: { '#ece6da': 'cl', '#c4bcae': 'pf2+' } },
    'mtRest/jap': { g: { '#b83a2e': 'ja', '#6a4428': 'md', '#3a2a22': 'me', '#efe6d2': 'pa' }, p: { '#7a5638': 'pm1', '#644630': 'pm2' } },
    'mtRest/ita': { g: { '#5a1a26': 'te', '#6e2230': 'te+', '#c9a43a': 'fr', '#f2ead8': 'pa', '#3a2418': 'me', '#1f3a2e': 'te~', '#6a4428': 'md' }, p: { '#e8dcc4': 'pf1', '#b8a888': 'pf2' } },
    mtHosp: { n: 2, g: { '#2f6f9a': 'c1', '#e8742a': 'c2' }, p: {} },
    mtLazer: { n: 0, g: { '#2a64b8': 'c1', '#f2c230': 'c2', '#f0ece4': 'pw' }, p: {} },
    mtBoliche: { g: { '#e83a8a': 'n1', '#1c2240': 'n3', '#262c52': 'n4' }, p: {} },
    mtCassino: { g: { '#4a1420': 'te~', '#6a1c2a': 'te', '#c9a043': 'fr', '#3a2414': 'me', '#5a3a1c': 'md', '#a01828': 'te+', '#8a1420': 'te' }, p: { '#5a1a26': 'te', '#4a141e': 'te~' } },
    mtPesca: { n: 1, g: { '#3f7ab0': 'c1', '#8a5a2b': 'md', '#6a4428': 'me', '#eef4f6': 'pw' }, p: { '#b89a70': 'pm1', '#9a8058': 'pm2' } },
  };
  const hexN = (c) => (typeof c === 'number' ? c : typeof c === 'string' && c[0] === '#' && c.length === 7 ? parseInt(c.slice(1), 16) : -1);
  const rgb = (c) => { const n = hexN(c); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const hx = (v) => '#' + v.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
  const mistura = (a, b, f) => { const p = rgb(a), q = rgb(b); return hx(p.map((v, i) => v + (q[i] - v) * f)); };
  function papel(E, n, r) {
    const m = r[r.length - 1], tom = m === '~' || m === '+' ? m : '', k = tom ? r.slice(0, -1) : r, P = E.pop[n % 4];
    const c = { c1: P[0], c2: P[1], pw: P[2], d1: P[3], d2: P[4], md: E.md, me: E.me, fr: E.fr, pa: E.pa, cl: E.cl, te: E.te, pf1: E.pf[0], pf2: E.pf[1], pm1: E.pm[0], pm2: E.pm[1], ja: E.jap, o1: E.doce[0], o2: E.doce[1], o3: E.doce[2], o4: E.doce[3], o5: E.doce[4], n1: E.neon[0], n2: E.neon[1], n3: E.neon[2], n4: E.neon[3] }[k];
    return tom === '~' ? mistura(c, '#000000', 0.24) : tom === '+' ? mistura(c, '#ffffff', 0.42) : c;
  }
  // a tinta: a cor igual a uma âncora vira a do estilo; a que está perto acompanha com a mesma diferença; o resto fica como está
  const FIXAS = ['#24563a', '#2a7a4a', '#4f9a3f', '#3f8a3a', '#3f9a52', '#46a65a'];   // o verde da saída, das plantas e do gramado não muda
  function criarTinta(E, n, tab) {
    const L = Object.keys(tab).map((o) => ({ o: rgb(o), d: rgb(papel(E, n, tab[o])) })), memo = new Map(), feitas = new Set(L.map((q) => hx(q.d)).concat(FIXAS));
    const f = (c) => {
      if (memo.has(c)) return memo.get(c); let r = c; const h = hexN(c);
      if (h >= 0 && !feitas.has(c)) {
        const v = rgb(c); let m = null, bd = 34; for (const q of L) { const d = Math.hypot(v[0] - q.o[0], v[1] - q.o[1], v[2] - q.o[2]); if (d < bd) { bd = d; m = q; } }
        if (m) { r = hx(v.map((x, i) => x + (m.d[i] - m.o[i]))); feitas.add(r); }
      }
      memo.set(c, r); return r;
    };
    f.feita = (c) => { feitas.add(c); return c; };                       // a cor que já saiu daqui e foi escurecida (a noite): não troca de novo
    return f;
  }

  // ================================================================== 2. OS NOMES E A LÍNGUA
  // como cada marca aparece nos textos do jogo (nas cinco línguas); a troca vale para a forma normal e para a de placa (maiúsculas)
  const ORIG = {
    acad: ['Academia Pulso', 'Pulse Gym', 'Gimnasio Pulso', 'Palestra Pulso', 'Salle Pulso'], pulso: ['Pulso', 'Pulse'],
    grife: ['Grife Brisa', 'Breeze Boutique', 'Boutique Brisa', 'Boutique Brezza', 'Boutique Brise'], alf: ['Alfaiataria Monteiro', 'Monteiro Tailors', 'Sastrería Monteiro', 'Sartoria Monteiro', 'Tailleur Monteiro'],
    str: ['Rua Nove', 'Ninth Street', 'Calle Nueve', 'Via Nove', 'Rue Neuf', 'Rua 9'], bar: ['Barbearia Navalha de Ouro', 'Golden Razor Barbershop', 'Barbería Navaja de Oro', 'Barberia Rasoio d’Oro', 'Barbier Rasoir d’Or', 'Navalha de Ouro', 'Golden Razor', 'Navaja de Oro', 'Rasoio d’Oro', 'Rasoir d’Or'],
    sal: ['Studio Camélia', 'Camellia Studio', 'Estudio Camelia', 'Studio Camelia'], conc: ['Motores do Porto', 'Harbor Motors', 'Motores del Puerto', 'Motori del Porto', 'Moteurs du Port'],
    imob: ['Chave Certa Imóveis', 'Right Key Realty', 'Inmobiliaria Llave Cierta', 'Immobiliare Chiave Giusta', 'Immobilier Bonne Clé'], tat: ['Tinta Viva', 'Living Ink', 'Inchiostro Vivo', 'Encre Vive'],
    joa: ['Brilho Raro', 'Rare Shine', 'Brillo Raro', 'Éclat Rare'], esp: ['Sagitário’s', 'Sagittarius', 'Sagitario’s', 'Sagittario’s', 'Sagittaire'], bra: ['Chapa 10'], ita: ['Stella d’Oro', "Stella d'Oro"], cas: ['Sorte Grande'],
  };
  const MARCAS = {
    AR: { acad: 'Gimnasio Potrero', pulso: 'Potrero', grife: 'Boutique Jacarandá', alf: 'Sastrería Del Plata', str: 'Barrio Nueve', bar: 'Barbería El Compadrito', sal: 'Peluquería Milonga', conc: 'Automotores La Pampa', imob: 'Propiedades La Esquina', tat: 'Tinta Porteña', joa: 'Rosa de Plata', esp: 'Canchero', bra: 'Parrilla Don Cacho', ita: 'Cuatro Vientos', cas: 'Gran Tanguero' },
    CO: { acad: 'Gimnasio Cumbre', pulso: 'Cumbre', grife: 'Boutique Orquídea', alf: 'Sastrería El Cóndor', str: 'El Parche', bar: 'Barbería El Parcero', sal: 'Peluquería Guacamaya', conc: 'Motores El Dorado', imob: 'Inmobiliaria La Ceiba', tat: 'Tinta Cafetera', joa: 'Esmeralda Viva', esp: 'Golazo', bra: 'Fonda La Arepa', ita: 'Casa Frailejón', cas: 'La Esmeralda' },
    CL: { acad: 'Gimnasio Cordillera', pulso: 'Cordillera', grife: 'Boutique Copihue', alf: 'Sastrería Los Andes', str: 'Calle Poniente', bar: 'Barbería El Huaso', sal: 'Peluquería Araucaria', conc: 'Automotora Del Sur', imob: 'Propiedades El Roble', tat: 'Tinta Austral', joa: 'Lapislázuli', esp: 'Cancha Sur', bra: 'Fuente El Completo', ita: 'Mar y Canelo', cas: 'Viento Sur' },
    BO: { acad: 'Gimnasio Altura', pulso: 'Altura', grife: 'Boutique Kantuta', alf: 'Sastrería El Cóndor', str: 'Barrio Alto', bar: 'Barbería El Charango', sal: 'Peluquería Quinua', conc: 'Motores del Altiplano', imob: 'Inmobiliaria El Balcón', tat: 'Tinta de Altura', joa: 'Plata de Cerro', esp: 'Puntapié', bra: 'Salteñería Doña Justa', ita: 'Casa Totora', cas: 'Gran Salar' },
    ES: { acad: 'Gimnasio Empuje', pulso: 'Empuje', grife: 'Boutique Azahar', alf: 'Sastrería Velarde', str: 'Barrio Trece', bar: 'Barbería El Abanico', sal: 'Peluquería Mantilla', conc: 'Motor Solera', imob: 'Inmobiliaria La Teja', tat: 'Tinta Brava', joa: 'Plata y Azahar', esp: 'Balonazo', bra: 'Taberna La Tapa', ita: 'El Olivar', cas: 'Gran Duende' },
    EN: { acad: 'Ironworks Gym', pulso: 'Ironworks', grife: 'Foxglove Boutique', alf: 'Pemberton Tailors', str: 'Back Alley', bar: 'The Proper Gent', sal: 'Primrose Hair', conc: 'Crown Road Motors', imob: 'Hearth and Key Homes', tat: 'Black Fog Tattoo', joa: 'Silver Thimble', esp: 'Touchline', bra: 'The Muddy Boot', ita: 'Ashdown House', cas: 'The Lucky Crown' },
    FR: { acad: 'Salle Élan', pulso: 'Élan', grife: 'Maison Lavande', alf: 'Tailleur Beaumont', str: 'Rue Basse', bar: 'Barbier Le Dandy', sal: 'Salon Mirabelle', conc: 'Garage des Lumières', imob: 'Agence Belle Porte', tat: 'Encre de Nuit', joa: 'Perle Rare', esp: 'Coup Franc', bra: 'Bistrot Chez Marcel', ita: 'La Table Dorée', cas: 'Le Grand Coup' },
    DE: { acad: 'Studio Eisenherz', pulso: 'Eisenherz', grife: 'Boutique Edelweiß', alf: 'Schneiderei Vogt', str: 'Hof Neun', bar: 'Barbier Zum Bart', sal: 'Salon Lindenblüte', conc: 'Autohaus Nordstern', imob: 'Immobilien Schlüsselbund', tat: 'Tintenwerk', joa: 'Goldfink', esp: 'Anpfiff', bra: 'Wirtshaus Zum Hirsch', ita: 'Haus Silberwald', cas: 'Glückspilz' },
    IT: { acad: 'Palestra Vigore', pulso: 'Vigore', grife: 'Boutique Ginestra', alf: 'Sartoria Bellandi', str: 'Vicolo Nove', bar: 'Barbiere Da Gino', sal: 'Salone Glicine', conc: 'Motori Vesuvio', imob: 'Immobiliare Il Cortile', tat: 'Inchiostro Nero', joa: 'Corallo', esp: 'Contropiede', bra: 'Trattoria Da Lina', ita: 'Villa Ginepro', cas: 'Fortuna Rossa' },
  };
  // quem trabalha nas lojas (o papel e como o nome original aparece nos textos)
  const PAPEIS = { f: [['Tainá'], ['Camila'], ['Valentina'], ['Nina'], ['Bia'], ['Helena'], ['Kátia']], m: [['Valdir'], ['Dante'], ['Téo', 'Theo', 'Teo', 'Théo'], ['Augusto'], ['Davi']] };
  const GENTE = {
    AR: { f: ['Malena', 'Lucía', 'Florencia', 'Rocío', 'Milagros', 'Graciela', 'Agustina', 'Jimena', 'Noelia', 'Paula'], m: ['Ernesto', 'Facundo', 'Bruno', 'Osvaldo', 'Lautaro', 'Gastón', 'Ramiro', 'Norberto'] },
    CO: { f: ['Yulieth', 'Catalina', 'Luz Marina', 'Daniela', 'Paola', 'Ximena', 'Marcela', 'Natalia', 'Adriana', 'Manuela'], m: ['Jairo', 'Esteban', 'Wilmar', 'Hernán', 'Camilo', 'Óscar', 'Yeison', 'Álvaro'] },
    CL: { f: ['Javiera', 'Constanza', 'Antonia', 'Francisca', 'Isidora', 'Verónica', 'Macarena', 'Catalina', 'Pía', 'Carolina'], m: ['Patricio', 'Ignacio', 'Cristóbal', 'Eduardo', 'Matías', 'Hernán', 'Benjamín', 'Raúl'] },
    BO: { f: ['Wara', 'Rosmery', 'Nayra', 'Beatriz', 'Lourdes', 'Miriam', 'Maribel', 'Soledad', 'Fabiola', 'Gladys'], m: ['Wálter', 'Amaru', 'Rómulo', 'Freddy', 'Ariel', 'Edwin', 'Grover', 'Limbert'] },
    ES: { f: ['Rocío', 'Macarena', 'Inés', 'Lola', 'Nuria', 'Pilar', 'Carmen', 'Alba', 'Marta', 'Begoña'], m: ['Paco', 'Íker', 'Álvaro', 'Manolo', 'Hugo', 'Curro', 'Gonzalo', 'Joaquín'] },
    EN: { f: ['Poppy', 'Harriet', 'Imogen', 'Tilly', 'Daisy', 'Margaret', 'Eleanor', 'Beth', 'Phoebe', 'Rosie'], m: ['Alfred', 'Callum', 'Archie', 'Nigel', 'Oliver', 'Winston', 'Reggie', 'Graham'] },
    FR: { f: ['Clémence', 'Manon', 'Élodie', 'Apolline', 'Margaux', 'Brigitte', 'Solène', 'Camille', 'Océane', 'Noémie'], m: ['Gérard', 'Bastien', 'Rémi', 'Fernand', 'Étienne', 'Thibault', 'Marcel', 'Loïc'] },
    DE: { f: ['Lena', 'Friederike', 'Greta', 'Annika', 'Heike', 'Ingrid', 'Svenja', 'Katrin', 'Lotte', 'Birgit'], m: ['Günter', 'Moritz', 'Till', 'Heinrich', 'Jonas', 'Uwe', 'Matthias', 'Rolf'] },
    IT: { f: ['Chiara', 'Ginevra', 'Lucrezia', 'Martina', 'Ilaria', 'Rosaria', 'Benedetta', 'Giada', 'Elisa', 'Serena'], m: ['Gennaro', 'Tommaso', 'Edoardo', 'Vittorio', 'Mattia', 'Salvatore', 'Rocco', 'Umberto'] },
    BR: { f: ['Tainá', 'Camila', 'Valentina', 'Nina', 'Bia', 'Helena', 'Kátia', 'Jussara', 'Lorena', 'Marlene', 'Thaís', 'Iracema'], m: ['Valdir', 'Dante', 'Téo', 'Augusto', 'Davi', 'Jurandir', 'Cauã', 'Everaldo', 'Otávio', 'Murilo'] },
  };
  const HONRA = { AR: ['Don', 'Doña'], CO: ['Don', 'Doña'], CL: ['Don', 'Doña'], BO: ['Don', 'Doña'], ES: ['Don', 'Doña'], EN: ['Mr.', 'Mrs.'], FR: ['Monsieur', 'Madame'], DE: ['Herr', 'Frau'], IT: ['Signor', 'Signora'] };   // (8.1.4)
  // (8.1.4) o que troca nas falas quando o clube é de fora, na língua do jogo: [o que está escrito, o que aparece]
  const DAQUI = {
    pt: [['açaí', 'sorvete'], ['água e guaraná', 'água e refrigerante'], ['Refri de guaraná', 'Refrigerante de limão']], en: [['açaí', 'ice cream'], ['guaraná', 'soda'], ['Guaraná soda', 'Lemon soda']],
    es: [['açaí', 'helado'], ['guaraná', 'gaseosa'], ['Gaseosa de guaraná', 'Gaseosa de limón']], it: [['l’açaí', 'il gelato'], ['açaí', 'gelato'], ['guaraná', 'aranciata'], ['Bibita al guaranà', 'Bibita al limone']], fr: [['l’açaí', 'la glace'], ['açaí', 'glace'], ['du guaraná', 'de la limonade'], ['guaraná', 'limonade'], ['Soda au guarana', 'Soda au citron']],
  };
  // o cumprimento de quem atende, na língua do lugar (a primeira fala da visita) e as frases soltas dos clientes
  const OI = {
    AR: ['¡Buenas! ', '¡Hola, che! ', '¿Todo bien? '], CO: ['¡Quiubo! ', '¡Buenas, parce! ', '¡Bienvenido, pues! |¡Bienvenida, pues! '], CL: ['¡Hola, po! ', '¡Buenas! ', '¿Cómo estái? '], BO: ['¡Buen día! ', '¡Hola, pues! ', '¡Pase, caserito! |¡Pase, caserita! '],
    ES: ['¡Hola, buenas! ', '¡Hombre, qué tal! |¡Mujer, qué tal! ', '¡Buenas, majo! |¡Buenas, maja! '], EN: ['Alright, mate? ', 'Hiya! ', 'Hello there! '], FR: ['Bonjour ! ', 'Salut ! ', 'Bienvenue ! '], DE: ['Guten Tag! ', 'Servus! ', 'Moin! '], IT: ['Buongiorno! ', 'Ciao! ', 'Salve! '],
  };
  // (8.1.10, pedido do Herick) 40 frases próprias de cada país, na língua do lugar: comida, clima, costumes e futebol dali. Neutras para quem fala.
  const SOLTAS = {
    BR: [
      'Bora tomar um cafezinho?', 'Tá um calor de rachar hoje.', 'Sextou, minha gente!', 'Vou ali rapidinho e já volto.',
      'Esse pão de queijo salva qualquer manhã.', 'Feijoada no sábado é lei.', 'Só mais cinco minutinhos e a gente sai.', 'Vai chover, viu? Minha avó sente no joelho.',
      'Tem Wi-Fi? Qual é a senha?', 'Aqui tudo acaba em pizza. Ainda bem.', 'Já guardei o dinheiro para o Carnaval.', 'Um pastel e um caldo de cana, por favor.',
      'No fim dá certo. Sempre dá.', 'Saudade de uma festa junina.', 'Quem não gosta de samba não me entende.', 'Brigadeiro de colher conta como sobremesa?',
      'Aceita Pix?', 'Cadê o farelo do meu açaí?', 'Coxinha de frente ou de costas? Eu como do jeito que vier.', 'Churrasco no domingo lá em casa. Traz o gelo.',
      'Meu tio jura que quase virou profissional.', 'A gente marca qualquer dia desses. Nunca marca.', 'Isso aí é gambiarra, mas funciona.', 'Chinelo é traje de gala no meu bairro.',
      'Que preguiça boa dá depois do almoço.', 'Deu a hora da novela, preciso ir.', 'Farofa combina com tudo, sim.', 'Arroz por cima ou por baixo do feijão?',
      'Põe na conta do meu primo!', 'Eita, que trânsito é esse?', 'Biscoito ou bolacha? Não começa.', 'Na Copa a rua toda fica verde e amarela.',
      'Fiado só amanhã.', 'Lá em casa sempre cabe mais um.', 'Com água de coco, qualquer dia vira férias.', 'Vou no mercado de chinelo e volto de sacola cheia.',
      'Que golaço! Até o cachorro latiu.', 'Meu time me mata do coração toda quarta.', 'Rapadura é doce, mas não é mole.', 'Ô, meu bem, passa a farinha!',
    ],
    AR: [
      '¿Cuánto sale esto?', 'Che, ¿viste el partido?', 'Un golazo, boludo.', 'Dale, vamos yendo.',
      '¡Qué frío hace afuera!', 'Después tomamos unos mates.', '¿Quién ceba hoy?', 'El domingo hay asado, no me falten.',
      'Una medialuna y un cortado, por favor.', '¿Tenés cargada la tarjeta del bondi?', 'El dulce de leche va con todo.', 'Qué quilombo el tránsito, por favor.',
      'Me quedé sin batería justo ahora, qué garrón.', 'Ese pibe la rompe toda.', 'Me voy a dormir la siesta, avisá.', 'Un tango y se me pasa la bronca.',
      '¡Aguante el fútbol del potrero!', 'La birome la tenía acá recién.', 'Fugazzeta o nada.', 'Mirá vos, no sabía.',
      'En la cancha se canta los noventa minutos.', 'Te juro que llego en diez. Son cuarenta.', '¿Chimichurri? Ponele nomás.', 'Todo bien, pero el fernet va con cola.',
      'Qué lindo está para ir a la plaza.', '¿Alfajor de chocolate o de maicena?', 'Subió todo otra vez, viste.', 'El colectivo venía hasta las manos.',
      'Mi abuela hace las mejores empanadas. No se discute.', 'Ahí nomás, a dos cuadras.', '¡Qué capo el arquero!', 'Estoy al horno con este laburo.',
      'Hoy ñoquis, que es veintinueve.', 'Me tomé el subte para el otro lado.', 'Esa milanesa no entra en el plato.', 'Bancame un toque.',
      'La yerba no se lava, se cuida.', 'Che, qué facha esa campera.', 'Truco. ¿Querés o no querés?', 'En el sur ya está nevando.',
    ],
    CO: [
      '¡Qué chévere!', '¿A cómo me lo deja?', 'Parce, qué partidazo.', 'Ahorita vengo.',
      'Me regala un tintico.', '¡Qué bacano!', 'Hágale, pues, sin miedo.', 'Una arepita con quesito y arranco el día.',
      '¿Una bandeja paisa para una sola persona? Valiente.', 'En Bogotá uno sale con paraguas y con gafas.', 'Qué pena con usted, ¿me da permiso?', 'Este fin de semana, a rumbear.',
      'La salsa se baila, no se explica.', 'Ese man juega como los dioses.', '¡Uy, qué frío tan berraco!', 'Un vallenato y se arregla la tarde.',
      '¿Quiere aguapanela con queso?', 'Me dio la pálida subiendo esa loma.', 'Deje así, después cuadramos.', 'El trancón está terrible.',
      '¿Quién pidió pandebono?', 'Hoy juega la selección: nadie trabaja.', 'Eso queda aquí mismito, a media hora.', 'Tenga juicio, pues.',
      '¡Ave María, qué golazo!', 'En la costa ya estarían bailando.', 'Un ajiaco con este clima, imagínese.', 'Me encarta esta bolsa, téngame ahí.',
      'No dé papaya con ese celular.', 'Tocó madrugar otra vez.', 'Qué cafecito tan bueno. Es de por aquí cerca.', '¿Entonces qué, parce? ¿Todo bien?',
      'Las flores de esta tierra no tienen igual.', 'Vamos en bici, que es domingo de ciclovía.', 'Eche, ¡qué calor!', 'Esa buseta va llena, esperemos la otra.',
      'Sumercé, siga, que hay puesto.', 'Ese trámite es un chicharrón.', '¿Tejo? Yo pongo la mecha.', 'Un jugo de lulo bien frío.',
    ],
    CL: [
      '¿Cuánto vale, oye?', '¡Qué bacán!', 'Ya, po, vamos.', 'Fome el partido ayer.',
      'Al tiro vuelvo.', '¿Cachái?', 'Un completo italiano, porfa.', 'La once en mi casa es sagrada.',
      '¿Tembló o fui yo?', 'Eso no fue temblor, fue un camión.', 'La marraqueta tiene que estar crujiente.', 'Qué taco más grande hay en la avenida.',
      'Mira la cordillera, está toda nevada.', 'Hace un frío que pela, po.', 'Se echó a perder la micro.', '¡Vamos, que se puede!',
      'Me quedé dormido en el metro.', 'Pastel de choclo como el de mi abuela, ninguno.', 'Ese cabro chico va a llegar lejos.', '¿Me convidái una papita?',
      'Tengo caña y son las once.', 'Mote con huesillo para la sed.', 'Para el Dieciocho nos vemos en la fonda.', 'Una sopaipilla con pebre y soy feliz.',
      'Dale, sí, en la tarde te llamo.', 'La palta está más cara que el arriendo.', 'Bajamos al puerto a ver los cerros.', '¡Buena, cabros!',
      'Está heavy la cosa.', 'En el norte no llueve nunca, en el sur no para.', 'Me tinca que ganamos el domingo.', 'Ese perrito anda solo y conoce a todo el barrio.',
      'Oye, qué amoroso el caballero.', 'Estoy chato de la pega.', 'La empanada de pino lleva aceituna, no se discute.', '¿Vamos a la playa? Lleva parka.',
      'Filo, después lo arreglo.', 'Un pololo así quiere mi hermana.', 'Te pasaste, gracias.', 'Este vino es de aquí del valle.',
    ],
    BO: [
      '¿En cuánto está, caserita?', 'Rebájame un poquito, pues.', 'Harto frío hace.', '¡Qué lindo está!',
      'Ya vuelvo, ya.', 'En la altura se siente el partido.', 'Una salteña antes de las once, por favor.', 'La salteña se come sin derramar el jugo.',
      'En teleférico se llega rapidito.', 'Un matecito de coca para la altura.', 'Camina despacio, que aquí falta el aire.', '¿Me da mi yapa, caserita?',
      'Mi mamá está preparando picante de pollo.', 'El minibús para donde uno le diga.', '¡Esquina, por favor!', 'En carnaval, todos a Oruro.',
      '¿Has visto cómo brilla el Illimani hoy?', 'Los de visita se cansan al minuto diez.', 'Con este frío, un api con pastel.', 'Mi abuelita teje esos aguayos.',
      'Hay feria hoy, todo está lleno.', 'Grave está el tráfico, ¿no ve?', 'Un sillpancho y siesta.', 'Harto ha crecido la ciudad.',
      'En el salar parece que caminas en el cielo.', '¡Dale, dale, que se puede!', 'Está rico, pero la llajua pica fuerte.', 'En Santa Cruz están en polera ahorita.',
      '¿Vas a bailar en la entrada este año?', 'Chuño con todo, así me criaron.', 'Mañanita hay que ir al mercado.', 'El sol quema y la sombra congela.',
      '¿Qué tal, pues? ¿Cómo has estado?', 'La papa de aquí tiene mil nombres.', 'Se suspendió la clase por el desfile.', 'Un partidito a tres mil seiscientos metros, ¿te animas?',
      'Anticucho a medianoche, no hay mejor.', 'Así nomás es, pues.', 'Mi compadre toca en una banda.', 'Abrígate, que baja el sol y hiela.',
    ],
    ES: [
      '¿Qué precio tiene?', '¡Vaya partidazo!', 'Venga, vámonos.', 'Me pones un cafelito.',
      '¡Qué chulo!', 'Vale, ahora vuelvo.', '¿Tortilla con cebolla o sin cebolla? Cuidado con lo que dices.', 'Quedamos a las nueve para cenar. Pronto, ¿no?',
      'Una de bravas y dos cañas.', 'La siesta es cultura.', '¡Hala, qué golazo!', 'Eso está a tomar viento.',
      'Hace un calor que se cae el mundo.', 'En agosto aquí no queda nadie.', '¿Bajamos al bar un rato?', 'Churros con chocolate, y luego ya veremos.',
      'No me digas. ¿En serio?', 'Mi pueblo tiene las mejores fiestas.', 'Ese chaval tiene un toque de balón finísimo.', '¡Madre mía, qué cola!',
      'La paella lleva lo que lleva. Punto.', 'Estoy hasta el gorro de los atascos.', 'Ponme un bocata de calamares.', '¿Quién se viene de tapas?',
      'Esto en mi abuela era un puchero.', 'Doce uvas y casi no llego a la sexta.', '¡Qué pasada de sitio!', 'Me piro, que cierran.',
      'No pasa nada, tranqui.', 'Jamón, pan y aceite. Lo demás sobra.', 'Te invito yo. No, yo. Que no, que yo.', 'Eso me lo cuentas con una caña.',
      'Mañana es puente, por fin.', 'Vaya tela con el alquiler.', 'Está el patio que echa humo.', 'A la sombra se está de lujo.',
      '¿Fútbol hoy? Pues como todos los días.', 'Qué arte tiene esa gente.', 'Mi abuela dice que me abrigue. Hace treinta grados.', 'Bueno, bueno, bueno. Me voy ya. Bueno.',
    ],
    EN: [
      'How much is this?', 'Lovely, cheers.', 'Bit of rain again.', 'Did you see the match?',
      'Fancy a cuppa?', 'Brilliant, that.', 'Mind the gap, love.', 'Sorry. No, sorry. After you.',
      'It’s not raining, it’s just wet.', 'Proper Sunday roast, that’s what I need.', 'Queue starts back there, mate.', 'I’m absolutely knackered.',
      'Two sugars, splash of milk.', 'Fish and chips on a Friday. It’s the law.', 'The train’s delayed. Leaves on the line.', 'Not bad. Not bad at all.',
      'Twenty degrees! Shorts on, everyone!', 'Popping down the pub, you coming?', 'That pass was pure class.', 'This is our year. I say it every year.',
      'Blimey, look at the price of that.', 'Milk before tea? I’m calling the police.', 'You all right? Yeah, you all right?', 'Bank holiday and it’s pouring. Classic.',
      'I’ll have a cheeky biscuit.', 'He couldn’t hit a barn door from there.', 'Gravy on chips. Trust me.', 'My nan makes the best apple crumble.',
      'Left my brolly on the bus again.', 'It’s a bit parky today, innit?', 'Pie at half-time, that’s football.', 'Ta very much.',
      'I’m not being funny, but that was a foul.', 'Beans on toast and an early night.', 'Right. I’d better be off. Right then.', 'Never cross a proper queue.',
      'That’ll do nicely.', 'The away fans were in good voice.', 'Four seasons before lunch, this weather.', 'Chin up, there’s always next season.',
    ],
    FR: [
      'C’est combien, ça ?', 'Oh là là, joli !', 'T’as vu le match ?', 'On y va ?',
      'Un petit café ?', 'Pas mal du tout.', 'Une baguette bien cuite, s’il vous plaît.', 'Le bout du pain, je l’ai mangé en route.',
      'Pain au chocolat ou chocolatine ? Attention à la réponse.', 'Il y a encore grève aujourd’hui ?', 'On prend l’apéro à quelle heure ?', 'Du coup, on fait quoi ?',
      'C’est pas faux.', 'Le fromage, c’est avant le dessert.', 'Il fait un froid de canard.', 'J’ai raté le dernier métro.',
      'Bof. J’ai vu mieux.', 'Ce petit a un sacré pied gauche !', 'Allez, une crêpe et ça repart.', 'En août, tout est fermé.',
      'On se fait la bise ? Deux ou trois ?', 'La terrasse est pleine, comme toujours.', 'Voilà, voilà.', 'Quel but ! J’en ai renversé mon café.',
      'Ma mamie fait un gratin, je te dis pas.', 'C’est la rentrée, tout le monde court.', 'Je dis ça, je dis rien.', 'Un croissant, ça ne se refuse pas.',
      'Faut pas pousser mamie dans les orties.', 'La galette des rois, j’ai jamais la fève.', 'Il pleut des cordes dehors.', 'On mange bien ici, hein ?',
      'Tu viens à la pétanque dimanche ?', 'C’est quoi, ce bazar ?', 'Le marché, c’est le samedi matin.', 'Ça va ? Ça va. Et toi, ça va ?',
      'Encore des travaux dans la rue.', 'Bon appétit, tout le monde !', 'On a gagné la Coupe, on en parle encore.', 'Je râle, donc je suis.',
    ],
    DE: [
      'Was kostet das?', 'Sehr schön!', 'Hast du das Spiel gesehen?', 'Na, dann los.',
      'Alles klar.', 'Ganz schön kalt heute.', 'Ein Brötchen mit Käse, bitte.', 'Der Zug hat Verspätung. Schon wieder.',
      'Pünktlich um acht. Also fünf vor.', 'Feierabend! Endlich.', 'Bei Rot bleibt man stehen.', 'Das Pfand nicht vergessen!',
      'Eine Currywurst mit Pommes, bitte.', 'Bezahlen Sie bar oder mit Karte?', 'Ordnung muss sein.', 'Heute wird gegrillt, egal wie das Wetter ist.',
      'Es gibt kein schlechtes Wetter, nur falsche Kleidung.', 'Was für ein Tor! Wahnsinn!', 'Sonntags hat alles zu.', 'Kaffee und Kuchen um drei?',
      'Erst mal lüften.', 'Der Müll wird getrennt, bitte.', 'Die Brezel ist noch warm.', 'Moment, ich schau in den Kalender.',
      'Das Spiel dauert neunzig Minuten.', 'Spargelzeit ist die beste Zeit.', 'Auf dem Weihnachtsmarkt ist es am schönsten.', 'Hier ist doch keine Autobahn!',
      'Na ja, passt schon.', 'Mein Opa hat noch auf Asche gespielt.', 'Haben Sie einen Termin?', 'Brot kann hier einfach jeder.',
      'Der Krimi läuft gleich, ich muss los.', 'Die Kurve war heute richtig laut.', 'Mahlzeit!', 'Ist hier noch frei?',
      'Ich drück dir die Daumen.', 'Eine Schorle, bitte. Groß.', 'Elfmeter können wir eigentlich.', 'Doch, doch. Das stimmt.',
    ],
    IT: [
      'Quanto costa?', 'Che bello!', 'Hai visto la partita?', 'Dai, andiamo.',
      'Un caffè al volo?', 'Mamma mia, che gol!', 'Il cappuccino dopo pranzo? Ma stiamo scherzando?', 'La pasta si butta quando bolle.',
      'La nonna dice che non mangio abbastanza.', 'Panna nella carbonara? Chiamo i carabinieri.', 'Domenica pranzo dai miei. Finisce alle sei.', 'Ma che vuoi?',
      'Andiamo a fare due passi in piazza.', 'Un gelato, pistacchio e nocciola.', 'Che traffico, non si respira.', 'Suona il clacson e poi saluta.',
      'Al dente, per favore.', 'Lo sciopero è di venerdì, come sempre.', 'Quel ragazzo ha i piedi buoni.', 'Il catenaccio è un’arte.',
      'Facciamo l’aperitivo?', 'La pizza si mangia con le mani.', 'Boh. Chi lo sa.', 'A Ferragosto tutti al mare.',
      'In bocca al lupo!', 'Mio zio fa l’olio in casa.', 'Il caffè è buono solo al bar.', 'Ho preso freddo alla cervicale.',
      'Metti la maglia di lana, che poi ti ammali.', 'Che bella giornata per un giro in motorino.', 'Ci vediamo alle otto. Cioè alle nove.', 'Il difensore lo ha mangiato vivo.',
      'Il parmigiano sul pesce? Mai.', 'Ma tu di che squadra sei?', 'Piano piano si arriva dappertutto.', 'Non si spezzano gli spaghetti!',
      'Sotto casa mia c’è il miglior forno.', 'Tutti in piedi per l’inno.', 'Fuori dallo stadio, panino con la porchetta.', 'Ammazza, quanto è buono!',
    ],
  };
  const LINGUA = { AR: 1, CO: 1, CL: 1, BO: 1, ES: 1, EN: 0, FR: 3, IT: 2 };   // o índice no I18N ([en, es, it, fr]); o alemão usa o dicionário abaixo
  const PLACAS_DE = { FOCO: 'FOKUS', 'FORÇA': 'KRAFT', PROVADOR: 'UMKLEIDE', NOVIDADES: 'NEUHEITEN', 'OFERTAS DA SEMANA': 'WOCHENANGEBOTE', 'VENDE-SE': 'ZU VERKAUFEN', 'ALUGA-SE': 'ZU VERMIETEN', BOLAS: 'BÄLLE', CHUTEIRAS: 'FUSSBALLSCHUHE', COMEMORE: 'JUBEL', TREINO: 'TRAINING',
    'SOB MEDIDA': 'MASSARBEIT', GALA: 'GALA', 'TÊNIS': 'SNEAKER', 'ÓCULOS': 'BRILLEN', 'RELÓGIOS': 'UHREN', 'PEÇA AQUI': 'HIER BESTELLEN', RETIRADA: 'ABHOLUNG', BANDEJAS: 'TABLETTS', ADEGA: 'WEINKELLER', 'SAÍDA': 'AUSGANG', BEBIDAS: 'GETRÄNKE', ENTRADA: 'EINGANG', CAIXA: 'KASSE', 'RECEPÇÃO': 'EMPFANG',
    HOSPITAL: 'KRANKENHAUS', 'FARMÁCIA': 'APOTHEKE', CANTINA: 'CAFETERIA', ENFERMARIA: 'STATION', BOLICHE: 'BOWLING', CINEMA: 'KINO', PLACAR: 'SPIELSTAND', BAR: 'BAR', CASSINO: 'CASINO', CAVALOS: 'PFERDE', 'SILÊNCIO': 'RUHE', 'CLÍNICA': 'KLINIK', 'EM BREVE': 'BALD', 'SINTÉTICO': 'KUNSTRASEN', 'VÁRZEA': 'BOLZPLATZ', BASQUETE: 'BASKETBALL', 'ALUGUEL DE SAPATOS': 'SCHUHVERLEIH', LANCHONETE: 'IMBISS', FLIPERAMA: 'SPIELHALLE' };
  // as placas que o jogo escreve direto (sem passar pela tradução) ou em pedaços: [espanhol, inglês, francês, italiano, alemão]
  const PLACAS_X = { CAIXA: ['CAJA', 'CASHIER', 'CAISSE', 'CASSA', 'KASSE'], 'À VENDA': ['EN VENTA', 'FOR SALE', 'À VENDRE', 'IN VENDITA', 'ZU VERKAUFEN'], HOSPITAL: ['HOSPITAL', 'HOSPITAL', 'HÔPITAL', 'OSPEDALE', 'KRANKENHAUS'], 'ATIVIDADES E': ['ACTIVIDADES Y', 'SPORTS AND', 'SPORTS ET', 'SPORT E', 'SPORT UND'], ENTRETENIMENTO: ['OCIO', 'LEISURE', 'LOISIRS', 'TEMPO LIBERO', 'FREIZEIT'],
    'ISCAS E VARAS': ['CEBOS Y CAÑAS', 'BAIT AND RODS', 'APPÂTS ET CANNES', 'ESCHE E CANNE', 'KÖDER UND RUTEN'], 'CARTA NÁUTICA': ['CARTA NÁUTICA', 'SEA CHART', 'CARTE MARINE', 'CARTA NAUTICA', 'SEEKARTE'], 'Catálogo do mar': ['Catálogo del mar', 'Sea catalogue', 'Catalogue de la mer', 'Catalogo del mare', 'Meereskatalog'], ISCAS: ['CEBOS', 'BAIT', 'APPÂTS', 'ESCHE', 'KÖDER'] };
  const LING_X = { EN: 1, FR: 2, IT: 3, DE: 4 }, PISTA = ['Pista', 'Lane', 'Piste', 'Pista', 'Bahn'];

  // ================================================================== 3. OS OBJETOS TÍPICOS
  //   cada objeto: { w (ao longo da parede), d (fundo), h, f(o, c) }: o(larg, alt, fundo, cor, b, y, a) = uma caixa; b = ao longo da parede,
  //   a = para a frente (o meio do objeto é 0,0). c(raio, y0, y1, cor, b, a, n) = um cilindro de n lados
  const VIO = (o, cor, b, a) => { o(0.34, 0.34, 0.1, cor, b, 0.1, a); o(0.26, 0.26, 0.1, cor, b, 0.42, a); o(0.12, 0.12, 0.02, '#2a1a12', b, 0.36, a + 0.06); o(0.07, 0.46, 0.05, '#3a2418', b, 0.66, a); o(0.11, 0.12, 0.05, '#2a1a12', b, 1.1, a); o(0.03, 0.72, 0.01, '#e8dcc0', b, 0.36, a + 0.075); };
  const MESINHA = (o, cor, tampo) => { o(0.62, 0.05, 0.46, tampo || cor, 0, 0.62, 0); for (const s of [-1, 1]) for (const q of [-1, 1]) o(0.05, 0.62, 0.05, cor, s * 0.26, 0, q * 0.18); };
  const BARRIL = (o, c, cor, aro) => { c(0.27, 0, 0.16, cor, 0, 0, 10); c(0.31, 0.16, 0.62, cor, 0, 0, 10); c(0.27, 0.62, 0.78, cor, 0, 0, 10); c(0.325, 0.2, 0.25, aro, 0, 0, 10); c(0.325, 0.53, 0.58, aro, 0, 0, 10); };
  const OBJETOS = {
    AR: [
      { w: 0.66, d: 0.5, h: 1.0, f: (o, c) => { MESINHA(o, '#6a4028', '#8f5834'); c(0.07, 0.67, 0.8, '#5a3420', -0.16, 0.04, 8); c(0.05, 0.8, 0.82, '#5a8a3a', -0.16, 0.04, 8); o(0.02, 0.16, 0.02, '#d8dce0', -0.13, 0.78, 0.04); c(0.06, 0.67, 0.98, '#5fa8dc', 0.08, -0.04, 8); c(0.045, 0.98, 1.03, '#2a2a2e', 0.08, -0.04, 8); for (let i = 0; i < 3; i++) c(0.05, 0.67 + i * 0.045, 0.71 + i * 0.045, i % 2 ? '#f4e8d0' : '#6a3a20', 0.23, 0.1, 8); } },   // o mate, a garrafa térmica e os alfajores
      { w: 0.6, d: 0.44, h: 0.86, f: (o, c) => { c(0.2, 0.4, 0.46, '#6e1f36', 0, 0, 10); for (const s of [-1, 1]) o(0.05, 0.4, 0.05, '#43271b', s * 0.12, 0, 0); for (let i = 0; i < 7; i++) o(0.045, 0.24, 0.24, i % 2 ? '#e8dcc0' : '#8a2030', -0.135 + i * 0.045, 0.48, 0); for (const s of [-1, 1]) { o(0.1, 0.28, 0.28, '#1c1c1f', s * 0.2, 0.46, 0); o(0.02, 0.18, 0.18, '#d8a83c', s * 0.255, 0.51, 0); } } },   // o bandoneón
      { w: 0.5, d: 0.5, h: 1.7, f: (o) => { o(0.46, 0.22, 0.46, '#c9c4b8', 0, 0, 0); o(0.24, 1.1, 0.24, '#f4f2ea', 0, 0.22, 0); o(0.2, 0.2, 0.2, '#f4f2ea', 0, 1.32, 0); o(0.1, 0.12, 0.1, '#e4e0d4', 0, 1.52, 0); o(0.05, 0.14, 0.02, '#2a3a4a', 0, 0.3, 0.125); } },   // o obelisco em miniatura
      { w: 0.7, d: 0.7, h: 1.0, f: (o, c) => { BARRIL(o, c, '#8a5a3a', '#3a3a40'); c(0.05, 0.78, 1.0, '#2a1a24', -0.08, 0, 8); c(0.02, 1.0, 1.1, '#2a1a24', -0.08, 0, 6); for (let i = 0; i < 5; i++) o(0.06, 0.06, 0.06, '#5a1f4a', 0.08 + (i % 2) * 0.06, 0.78 + (i >> 1) * 0.05, 0.02 * i); } },   // o barril de malbec
    ],
    CO: [
      { w: 0.9, d: 0.56, h: 0.8, f: (o, c) => { for (const [b, a, h] of [[-0.22, 0, 0.5], [0.22, 0, 0.56]]) { c(0.2, 0, h, '#c8a878', b, a, 8); c(0.15, h, h + 0.05, '#4a2a1a', b, a, 8); o(0.18, 0.12, 0.01, '#2f8f5a', b, h * 0.42, a + 0.2); } for (let i = 0; i < 6; i++) o(0.05, 0.03, 0.04, '#3a2014', -0.3 + i * 0.11, 0, 0.24); } },   // as sacas de café
      { w: 0.5, d: 0.5, h: 1.6, f: (o, c) => { c(0.2, 0, 0.05, '#4c2c1c', 0, 0, 8); o(0.05, 1.3, 0.05, '#a0623a', 0, 0.05, 0); o(0.46, 0.52, 0.14, '#b83a2c', 0, 0.72, 0); o(0.46, 0.06, 0.15, '#f0b41e', 0, 0.86, 0); o(0.46, 0.06, 0.15, '#1f55a8', 0, 1.0, 0); c(0.27, 1.32, 1.35, '#e8dcc0', 0, 0, 12); c(0.275, 1.335, 1.345, '#1c1c1f', 0, 0, 12); c(0.12, 1.35, 1.5, '#e8dcc0', 0, 0, 10); c(0.123, 1.38, 1.42, '#1c1c1f', 0, 0, 10); } },   // o chapéu vueltiao e a ruana
      { w: 0.8, d: 0.4, h: 1.3, f: (o) => { o(0.7, 0.9, 0.06, '#a0623a', 0, 0.1, -0.08); for (const s of [-1, 1]) o(0.05, 1.0, 0.1, '#4c2c1c', s * 0.33, 0, -0.08); const C = ['#f0b41e', '#d84a78', '#c8352b', '#f4f4f0', '#8a4ab0', '#e8742a']; for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) o(0.12, 0.14, 0.12, C[(i + r * 2) % 6], -0.29 + i * 0.116, 0.3 + r * 0.2 + (i % 2) * 0.05, 0.02); o(0.66, 0.1, 0.14, '#3f8a3a', 0, 0.2, 0.02); } },   // a silleta de flores
      { w: 0.7, d: 0.5, h: 1.1, f: (o) => { MESINHA(o, '#4c2c1c', '#a0623a'); o(0.5, 0.1, 0.2, '#c8352b', 0, 0.74, 0); o(0.5, 0.12, 0.2, '#f0b41e', 0, 0.84, 0); for (let i = 0; i < 4; i++) o(0.08, 0.09, 0.21, '#7ab8e8', -0.18 + i * 0.12, 0.855, 0); o(0.5, 0.05, 0.22, '#1f55a8', 0, 0.96, 0); o(0.3, 0.06, 0.14, '#3f8a3a', 0, 1.01, 0); for (const s of [-1, 1]) o(0.1, 0.1, 0.22, '#1c1c1f', s * 0.15, 0.67, 0); } },   // a chiva (o ônibus colorido)
    ],
    CL: [
      { w: 0.56, d: 0.5, h: 1.6, f: (o) => { o(0.54, 0.16, 0.46, '#6a7078', 0, 0, 0); o(0.36, 0.5, 0.28, '#8f9298', 0, 0.16, 0); o(0.34, 0.62, 0.3, '#9a9da4', 0, 0.66, 0); o(0.36, 0.1, 0.34, '#7c7f86', 0, 1.02, 0.02); o(0.08, 0.26, 0.1, '#a4a7ae', 0, 0.86, 0.19); o(0.16, 0.05, 0.06, '#6c6f76', 0, 0.78, 0.16); for (const s of [-1, 1]) { o(0.08, 0.06, 0.02, '#4a4d54', s * 0.1, 0.99, 0.155); o(0.05, 0.3, 0.12, '#84878e', s * 0.19, 0.8, 0); } o(0.3, 0.16, 0.26, '#8a4a3a', 0, 1.28, 0); } },   // o moai
      { w: 0.44, d: 0.44, h: 1.3, f: (o, c) => { c(0.17, 0, 0.36, '#c47a44', 0, 0, 8); for (const [b, a, h] of [[0, 0, 0.8], [-0.1, 0.05, 0.6], [0.11, -0.03, 0.66]]) { o(0.03, h, 0.03, '#3a7a3a', b, 0.36, a); o(0.16, 0.04, 0.1, '#4f9a3f', b + 0.05, 0.36 + h * 0.5, a); for (let i = 0; i < 3; i++) o(0.06, 0.12, 0.06, '#d8263a', b + (i - 1) * 0.07, 0.3 + h - i * 0.06, a + 0.04); } } },   // o copihue
      { w: 0.5, d: 0.36, h: 1.3, f: (o) => { o(0.44, 0.06, 0.3, '#3c2a26', 0, 0, 0); o(0.05, 0.7, 0.05, '#3c2a26', 0, 0.06, -0.08); VIO(o, '#c8823e', 0, 0.02); } },   // o violão de cueca
      { w: 0.7, d: 0.6, h: 1.4, f: (o) => { for (const [b, a] of [[-0.24, 0.16], [0.24, 0.16], [0, -0.22]]) o(0.04, 0.8, 0.04, '#8a5c42', b * 0.8, 0, a * 0.8); o(0.12, 0.1, 0.12, '#2a2a2e', 0, 0.8, 0); o(0.62, 0.13, 0.13, '#f4f4f0', 0, 0.95, 0); o(0.2, 0.17, 0.17, '#2a4c8c', 0.28, 0.93, 0); o(0.1, 0.09, 0.09, '#2a2a2e', -0.33, 0.97, 0); } },   // o telescópio do Atacama
    ],
    BO: [
      { w: 0.8, d: 0.4, h: 1.25, f: (o) => { for (const b of [-0.22, 0.2]) for (const a of [-0.09, 0.09]) o(0.08, 0.42, 0.08, '#f0e4cc', b, 0, a); o(0.62, 0.32, 0.3, '#f4ead4', 0, 0.4, 0); o(0.3, 0.05, 0.33, '#d8307a', -0.02, 0.7, 0); o(0.08, 0.055, 0.335, '#f2a81e', -0.02, 0.7, 0); o(0.05, 0.2, 0.32, '#6a3a9a', -0.14, 0.52, 0); o(0.05, 0.2, 0.32, '#2f9a55', 0.1, 0.52, 0); o(0.14, 0.46, 0.14, '#f4ead4', 0.28, 0.66, 0); o(0.24, 0.15, 0.15, '#f4ead4', 0.33, 1.02, 0); for (const s of [-1, 1]) { o(0.04, 0.12, 0.04, '#e0d0b0', 0.27, 1.16, s * 0.05); o(0.03, 0.06, 0.03, '#d8307a', 0.27, 1.14, s * 0.09); } o(0.03, 0.03, 0.155, '#2a2a2e', 0.4, 1.1, 0); } },   // a lhama com o aguayo
      { w: 0.7, d: 0.44, h: 0.8, f: (o, c) => { o(0.66, 0.36, 0.4, '#a06a40', 0, 0, 0); o(0.68, 0.04, 0.42, '#885634', 0, 0.18, 0); const C = ['#d8307a', '#f2a81e', '#2f9a55', '#6a3a9a', '#28b0b0', '#f0701e']; for (let i = 0; i < 6; i++) { c(0.07, 0.3, 0.72 + (i % 3) * 0.05, C[i], -0.22 + (i % 3) * 0.22, i < 3 ? 0.09 : -0.09, 8); c(0.073, 0.5, 0.55, C[(i + 2) % 6], -0.22 + (i % 3) * 0.22, i < 3 ? 0.09 : -0.09, 8); } } },   // os rolos de tecido aguayo
      { w: 0.6, d: 0.36, h: 1.1, f: (o) => { o(0.54, 0.5, 0.3, '#4a2a22', 0, 0, 0); o(0.56, 0.04, 0.32, '#c8ccd2', 0, 0.5, 0); o(0.18, 0.2, 0.08, '#b8783a', -0.14, 0.54, 0); o(0.14, 0.12, 0.08, '#b8783a', -0.14, 0.72, 0); o(0.05, 0.24, 0.04, '#4a2a22', -0.14, 0.84, 0); o(0.07, 0.07, 0.02, '#2a1a12', -0.14, 0.66, 0.045); for (let i = 0; i < 6; i++) o(0.035, 0.4 - i * 0.045, 0.035, i % 2 ? '#e8c880' : '#d8b468', 0.06 + i * 0.038, 0.54, 0); o(0.23, 0.03, 0.045, '#d8307a', 0.155, 0.66, 0); } },   // o charango e a zampoña
      { w: 0.8, d: 0.46, h: 1.1, f: (o) => { MESINHA(o, '#4a2a22', '#96603a'); o(0.44, 0.07, 0.14, '#e0c070', 0, 0.68, 0); for (const s of [-1, 1]) { o(0.12, 0.09, 0.12, '#d8b460', s * 0.24, 0.72, 0); o(0.06, 0.09, 0.1, '#d8b460', s * 0.3, 0.8, 0); o(0.02, 0.1, 0.145, '#8a5a2a', s * 0.12, 0.67, 0); } o(0.02, 0.32, 0.02, '#6a4020', 0, 0.75, 0); o(0.18, 0.2, 0.02, '#f4ead4', 0.02, 0.84, 0.02); } },   // o barco de totora
    ],
    ES: [
      { w: 0.56, d: 0.46, h: 1.3, f: (o) => { for (const s of [-1, 1]) for (const q of [-1, 1]) o(0.05, 0.44, 0.05, '#2a62b0', s * 0.19, 0, q * 0.17); o(0.44, 0.05, 0.4, '#e0c080', 0, 0.44, 0); o(0.44, 0.06, 0.05, '#2a62b0', 0, 0.9, -0.18); for (const s of [-1, 1]) o(0.05, 0.5, 0.05, '#2a62b0', s * 0.19, 0.44, -0.18); const v = (w, h, d, c, b, y, a) => o(w, h, d, c, b, y + 0.36, a); VIO(v, '#d89a48', 0, 0.0); } },   // o violão flamenco na cadeira azul
      { w: 0.7, d: 0.7, h: 1.05, f: (o, c) => { BARRIL(o, c, '#5a3424', '#2a2a2e'); c(0.045, 0.78, 1.0, '#7a3a14', -0.1, 0, 8); c(0.02, 1.0, 1.08, '#2a1a12', -0.1, 0, 6); for (const [b, a] of [[0.06, 0.06], [0.14, -0.06]]) { c(0.035, 0.84, 0.92, '#d8902a', b, a, 6); c(0.012, 0.78, 0.84, '#dfe8ec', b, a, 6); } } },   // o barril de xerez
      { w: 0.9, d: 0.34, h: 1.3, f: (o) => { o(0.4, 0.06, 0.28, '#40241a', 0, 0, 0); o(0.05, 0.56, 0.05, '#40241a', 0, 0.06, 0); for (let i = 0; i < 9; i++) { const a = Math.PI * (0.08 + i * 0.105); for (let q = 0; q < 5; q++) o(0.1, 0.09, 0.02, q === 4 ? '#f0b42a' : q === 2 ? '#1c1c1f' : i % 2 ? '#c02a2c' : '#a81e28', Math.cos(a) * (0.12 + q * 0.075), 0.58 + Math.sin(a) * (0.12 + q * 0.1), 0.0 + i * 0.004); } o(0.1, 0.1, 0.05, '#d8a030', 0, 0.55, 0); } },   // o leque gigante
      { w: 0.5, d: 0.5, h: 1.2, f: (o, c) => { c(0.12, 0, 0.1, '#b8683c', 0, 0, 10); c(0.22, 0.1, 0.44, '#c87848', 0, 0, 10); c(0.16, 0.44, 0.56, '#c87848', 0, 0, 10); c(0.19, 0.56, 0.6, '#b8683c', 0, 0, 10); o(0.38, 0.22, 0.38, '#3f8a3a', 0, 0.6, 0); for (let i = 0; i < 7; i++) o(0.09, 0.09, 0.09, i % 3 ? '#d8263a' : '#f07090', Math.cos(i * 0.9) * 0.17, 0.76 + (i % 2) * 0.08, Math.sin(i * 0.9) * 0.17); } },   // a talha com gerânios
    ],
    EN: [
      { w: 0.44, d: 0.44, h: 1.0, f: (o, c) => { c(0.17, 0, 0.5, '#22365f', 0, 0, 10); c(0.18, 0.46, 0.5, '#bf9648', 0, 0, 10); for (const [b, a, k] of [[-0.06, 0.03, '#1c1c1f'], [0.07, -0.02, '#c8302c'], [0.01, 0.08, '#1f5a40']]) { o(0.06, 0.62, 0.06, k, b, 0.2, a); o(0.02, 0.12, 0.02, '#6a3c26', b, 0.82, a); o(0.08, 0.03, 0.03, '#6a3c26', b + 0.03, 0.93, a); } } },   // o porta-guarda-chuvas
      { w: 0.5, d: 0.36, h: 2.0, f: (o) => { o(0.48, 0.3, 0.32, '#4e2a1c', 0, 0, 0); o(0.36, 1.0, 0.26, '#6a3c26', 0, 0.3, 0); o(0.24, 0.8, 0.02, '#bcd4e0', 0, 0.4, 0.135); o(0.03, 0.5, 0.02, '#bf9648', 0, 0.6, 0.15); o(0.12, 0.12, 0.02, '#e0b458', 0, 0.5, 0.155); o(0.46, 0.48, 0.32, '#4e2a1c', 0, 1.3, 0); o(0.32, 0.32, 0.02, '#f4eee0', 0, 1.38, 0.165); o(0.02, 0.13, 0.02, '#1c1c1f', 0, 1.53, 0.18); o(0.1, 0.02, 0.02, '#1c1c1f', 0.05, 1.53, 0.18); o(0.36, 0.1, 0.26, '#6a3c26', 0, 1.78, 0); o(0.08, 0.1, 0.08, '#bf9648', 0, 1.88, 0); } },   // o relógio de pêndulo
      { w: 0.5, d: 0.5, h: 1.45, f: (o, c) => { c(0.21, 0, 0.14, '#1c1c1f', 0, 0, 12); c(0.2, 0.14, 1.2, '#c8202a', 0, 0, 12); c(0.235, 1.2, 1.28, '#c8202a', 0, 0, 12); c(0.18, 1.28, 1.36, '#a81820', 0, 0, 12); o(0.2, 0.04, 0.03, '#1c1c1f', 0, 1.08, 0.19); o(0.14, 0.18, 0.02, '#f4eee0', 0, 0.8, 0.195); } },   // a caixa de correio vermelha
      { w: 0.66, d: 0.5, h: 0.95, f: (o, c) => { MESINHA(o, '#321c14', '#f4eee0'); c(0.09, 0.67, 0.8, '#7aa8c8', -0.12, 0, 8); c(0.05, 0.8, 0.84, '#f4f4f0', -0.12, 0, 8); o(0.1, 0.03, 0.03, '#7aa8c8', -0.24, 0.74, 0); for (const a of [-0.1, 0.1]) { c(0.06, 0.67, 0.685, '#f4f4f0', 0.12, a, 8); c(0.04, 0.685, 0.75, '#7aa8c8', 0.12, a, 8); c(0.03, 0.75, 0.752, '#8a4a1a', 0.12, a, 8); } for (let i = 0; i < 3; i++) o(0.07, 0.03, 0.05, '#d8a868', 0.24, 0.67 + i * 0.03, 0); } },   // o chá das cinco
    ],
    FR: [
      { w: 0.62, d: 0.62, h: 1.9, f: (o) => { const F = '#7a6a58', G = '#6a5a4a'; for (const s of [-1, 1]) for (const q of [-1, 1]) { o(0.12, 0.3, 0.12, F, s * 0.22, 0, q * 0.22); o(0.1, 0.26, 0.1, F, s * 0.17, 0.3, q * 0.17); o(0.07, 0.4, 0.07, F, s * 0.1, 0.62, q * 0.1); } o(0.5, 0.05, 0.5, G, 0, 0.56, 0); o(0.3, 0.04, 0.3, G, 0, 1.0, 0); o(0.14, 0.5, 0.14, F, 0, 1.04, 0); o(0.17, 0.04, 0.17, G, 0, 1.5, 0); o(0.06, 0.24, 0.06, F, 0, 1.54, 0); o(0.02, 0.12, 0.02, G, 0, 1.78, 0); } },   // a torre de ferro
      { w: 0.56, d: 0.44, h: 1.0, f: (o) => { o(0.5, 0.42, 0.36, '#c8a06a', 0, 0, 0); for (let i = 0; i < 4; i++) o(0.52, 0.03, 0.38, '#a87e4a', 0, 0.06 + i * 0.1, 0); for (const [b, a, h] of [[-0.14, 0.06, 0.46], [-0.02, -0.05, 0.56], [0.1, 0.06, 0.5], [0.17, -0.06, 0.42]]) { o(0.09, h, 0.09, '#d89a48', b, 0.36, a); for (let i = 0; i < 3; i++) o(0.095, 0.025, 0.02, '#f2d8a0', b, 0.46 + i * 0.12, a + 0.04); } } },   // o cesto de baguetes
      { w: 0.4, d: 0.4, h: 2.1, f: (o, c) => { c(0.16, 0, 0.12, '#24303a', 0, 0, 8); c(0.1, 0.12, 0.3, '#24303a', 0, 0, 8); o(0.06, 1.3, 0.06, '#24303a', 0, 0.3, 0); o(0.36, 0.04, 0.04, '#24303a', 0, 1.42, 0); o(0.2, 0.26, 0.2, '#fff2c0', 0, 1.62, 0); o(0.24, 0.05, 0.24, '#24303a', 0, 1.88, 0); o(0.12, 0.08, 0.12, '#24303a', 0, 1.93, 0); for (const s of [-1, 1]) o(0.02, 0.26, 0.22, '#24303a', s * 0.1, 1.62, 0); } },   // o lampião de rua
      { w: 0.7, d: 0.5, h: 1.55, f: (o) => { for (const s of [-1, 1]) o(0.05, 1.45, 0.05, '#93694a', s * 0.24, 0, 0.06); o(0.05, 1.3, 0.05, '#93694a', 0, 0, -0.16); o(0.6, 0.05, 0.1, '#93694a', 0, 0.6, 0.1); o(0.56, 0.66, 0.03, '#f4eee0', 0, 0.66, 0.09); o(0.5, 0.24, 0.01, '#8ab4d8', 0, 1.04, 0.11); o(0.5, 0.18, 0.01, '#8a7ab8', 0, 0.86, 0.11); o(0.5, 0.16, 0.01, '#6a9a4a', 0, 0.7, 0.11); o(0.1, 0.1, 0.012, '#f2c84a', 0.14, 1.14, 0.112); } },   // o cavalete com a lavanda
    ],
    DE: [
      { w: 0.5, d: 0.44, h: 1.6, f: (o) => { o(0.44, 0.12, 0.38, '#2f5a3c', 0, 0, 0); for (const s of [-1, 1]) { o(0.13, 0.42, 0.16, '#f4f4f0', s * 0.09, 0.2, 0); o(0.14, 0.1, 0.2, '#1c1c1f', s * 0.09, 0.12, 0.02); o(0.1, 0.42, 0.12, '#b82c2c', s * 0.23, 0.62, 0); o(0.1, 0.08, 0.12, '#e8b48a', s * 0.23, 0.56, 0); } o(0.36, 0.44, 0.22, '#b82c2c', 0, 0.62, 0); o(0.05, 0.44, 0.23, '#e0a81e', 0, 0.62, 0.005); o(0.26, 0.26, 0.22, '#e8b48a', 0, 1.06, 0); o(0.2, 0.09, 0.03, '#f4f4f0', 0, 1.08, 0.12); o(0.12, 0.04, 0.035, '#1c1c1f', 0, 1.14, 0.12); for (const s of [-1, 1]) o(0.04, 0.05, 0.02, '#1c1c1f', s * 0.07, 1.22, 0.115); o(0.28, 0.26, 0.24, '#1c1c1f', 0, 1.32, 0); o(0.29, 0.04, 0.25, '#e0a81e', 0, 1.32, 0); } },   // o quebra-nozes
      { w: 0.7, d: 0.7, h: 1.1, f: (o, c) => { BARRIL(o, c, '#b58550', '#3a3c44'); for (const [b, a] of [[-0.1, 0.04], [0.11, -0.05]]) { c(0.07, 0.78, 0.98, '#d8d2c2', b, a, 8); c(0.074, 0.84, 0.88, '#3a80c8', b, a, 8); c(0.075, 0.98, 1.04, '#fffaf0', b, a, 8); o(0.03, 0.12, 0.07, '#c4beae', b + 0.08, 0.82, a); } } },   // o barril e as canecas
      { w: 0.5, d: 0.5, h: 2.2, f: (o, c) => { c(0.2, 0, 0.1, '#5a3c26', 0, 0, 8); for (let i = 0; i < 8; i++) c(0.055, 0.1 + i * 0.24, 0.34 + i * 0.24, i % 2 ? '#f4f4f0' : '#3a80c8', 0, 0, 8); for (const [y, r] of [[1.25, 0.2], [1.72, 0.13]]) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; o(0.09, 0.08, 0.09, '#3f7a3a', Math.cos(a) * r, y, Math.sin(a) * r); o(0.03, 0.16, 0.03, i % 2 ? '#c8352b' : '#e0a81e', Math.cos(a) * r, y - 0.15, Math.sin(a) * r); } } },   // o mastro de maio
      { w: 0.56, d: 0.44, h: 1.3, f: (o) => { o(0.5, 0.12, 0.4, '#5a3c26', 0, 0, 0); for (const s of [-1, 1]) { o(0.15, 0.32, 0.18, '#8a5a34', s * 0.11, 0.12, 0); o(0.12, 0.38, 0.13, '#8a5a34', s * 0.24, 0.6, 0.03); o(0.09, 0.09, 0.06, '#8a5a34', s * 0.12, 1.2, 0); } o(0.4, 0.5, 0.28, '#9a683c', 0, 0.44, 0); o(0.24, 0.32, 0.02, '#c89a68', 0, 0.52, 0.145); o(0.32, 0.3, 0.28, '#9a683c', 0, 0.94, 0); o(0.16, 0.12, 0.1, '#c89a68', 0, 0.98, 0.17); o(0.06, 0.05, 0.02, '#1c1c1f', 0, 1.06, 0.225); for (const s of [-1, 1]) o(0.04, 0.05, 0.02, '#1c1c1f', s * 0.08, 1.12, 0.145); } },   // o urso de madeira
    ],
    IT: [
      { w: 0.5, d: 0.5, h: 1.4, f: (o, c) => { o(0.44, 0.4, 0.44, '#eee6d8', 0, 0, 0); o(0.48, 0.05, 0.48, '#d8ccb8', 0, 0.4, 0); c(0.08, 0.45, 0.52, '#b8623a', 0, 0, 10); c(0.19, 0.52, 0.88, '#cc7448', 0, 0, 10); c(0.195, 0.66, 0.72, '#2a1a14', 0, 0, 10); c(0.09, 0.88, 1.1, '#cc7448', 0, 0, 10); c(0.13, 1.1, 1.15, '#b8623a', 0, 0, 10); for (const s of [-1, 1]) { o(0.04, 0.26, 0.05, '#b8623a', s * 0.19, 0.84, 0); o(0.1, 0.04, 0.05, '#b8623a', s * 0.14, 1.06, 0); } } },   // a ânfora
      { w: 1.2, d: 0.5, h: 1.05, f: (o) => { const K = '#7ac0a8'; for (const s of [-1, 1]) { o(0.3, 0.3, 0.09, '#1c1c1f', s * 0.4, 0, 0); o(0.14, 0.14, 0.1, '#d8dce0', s * 0.4, 0.08, 0); } o(0.46, 0.34, 0.28, K, -0.32, 0.24, 0); o(0.4, 0.08, 0.24, K, 0.06, 0.2, 0); o(0.08, 0.6, 0.34, K, 0.3, 0.24, 0); o(0.22, 0.08, 0.16, K, 0.4, 0.3, 0); o(0.44, 0.1, 0.24, '#7a4a2c', -0.3, 0.58, 0); o(0.05, 0.16, 0.05, '#d8dce0', 0.3, 0.84, 0); o(0.05, 0.05, 0.5, '#2a2a2e', 0.29, 0.96, 0); o(0.07, 0.12, 0.12, '#fff2c0', 0.35, 0.84, 0); } },   // a lambreta
      { w: 0.5, d: 0.5, h: 1.6, f: (o, c) => { o(0.44, 0.1, 0.44, '#d8ccb8', 0, 0, 0); c(0.16, 0.1, 0.84, '#f0eadc', 0, 0, 10); o(0.4, 0.09, 0.4, '#d8ccb8', 0, 0.84, 0); o(0.34, 0.22, 0.2, '#f4f0e6', 0, 0.93, 0); o(0.1, 0.1, 0.1, '#f4f0e6', 0, 1.13, 0); o(0.19, 0.25, 0.2, '#f4f0e6', 0, 1.2, 0); o(0.05, 0.08, 0.05, '#e4ded0', 0, 1.28, 0.11); o(0.23, 0.05, 0.24, '#8a9a4a', 0, 1.38, 0); } },   // o busto com a coroa de louros
      { w: 0.66, d: 0.5, h: 1.0, f: (o, c) => { MESINHA(o, '#46291c', '#f6ecd6'); c(0.075, 0.67, 0.79, '#c9ced4', -0.1, 0, 8); c(0.055, 0.79, 0.82, '#8c9199', -0.1, 0, 8); c(0.075, 0.82, 0.95, '#c9ced4', -0.1, 0, 8); o(0.04, 0.05, 0.04, '#1c1c1f', -0.1, 0.95, 0); o(0.03, 0.14, 0.03, '#1c1c1f', -0.21, 0.8, 0); for (const a of [-0.1, 0.1]) { c(0.055, 0.67, 0.685, '#f4f4f0', 0.12, a, 8); c(0.035, 0.685, 0.74, '#d03a30', 0.12, a, 8); } } },   // a moka e as xícaras
    ],
    RJ: [
      { w: 0.5, d: 0.3, h: 2.0, f: (o) => { o(0.44, 0.08, 0.26, '#5a4030', 0, 0, 0); for (let i = 0; i < 9; i++) { const w = [0.16, 0.28, 0.36, 0.4, 0.4, 0.38, 0.34, 0.26, 0.12][i]; o(w, 0.2, 0.05, i % 4 === 3 ? '#f2d06a' : '#1f8ab8', 0, 0.08 + i * 0.2, 0); } o(0.03, 1.7, 0.06, '#f4f4f0', 0, 0.12, 0); } },   // a prancha
      { w: 0.8, d: 0.7, h: 1.9, f: (o, c) => { o(0.04, 1.6, 0.04, '#f4f4f0', -0.2, 0, -0.1); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; o(0.26, 0.05, 0.26, i % 2 ? '#f08a5a' : '#f4f4f0', -0.2 + Math.cos(a) * 0.24, 1.52, -0.1 + Math.sin(a) * 0.24); } o(0.3, 0.06, 0.3, '#f08a5a', -0.2, 1.58, -0.1); o(0.4, 0.05, 0.4, '#1f8ab8', 0.16, 0.24, 0.08); o(0.4, 0.4, 0.05, '#f4f4f0', 0.16, 0.28, -0.12); c(0.09, 0.0, 0.16, '#3f8a3a', -0.22, 0.22, 8); } },   // o guarda-sol, a cadeira e o coco
    ],
    MG: [
      { w: 0.66, d: 0.5, h: 0.95, f: (o, c) => { MESINHA(o, '#462a1c', '#8e5a36'); c(0.13, 0.67, 0.75, '#f0dc9a', -0.12, 0, 10); c(0.11, 0.75, 0.82, '#f6e6b0', -0.12, 0, 10); c(0.07, 0.67, 0.86, '#2f62a8', 0.14, -0.04, 8); o(0.1, 0.03, 0.03, '#2f62a8', 0.22, 0.8, -0.04); c(0.035, 0.67, 0.73, '#f4f4f0', 0.14, 0.12, 8); } },   // o queijo e o bule
      { w: 0.5, d: 0.34, h: 1.5, f: (o) => { o(0.46, 0.7, 0.3, '#8e5a36', 0, 0, 0); o(0.48, 0.05, 0.32, '#462a1c', 0, 0.7, 0); o(0.4, 0.5, 0.05, '#2f62a8', 0, 0.75, -0.1); for (const s of [-1, 1]) o(0.05, 0.52, 0.2, '#d0a24a', s * 0.2, 0.75, -0.02); o(0.46, 0.08, 0.22, '#d0a24a', 0, 1.27, -0.02); o(0.26, 0.1, 0.2, '#d0a24a', 0, 1.35, -0.02); o(0.08, 0.2, 0.06, '#f4e8d0', 0, 0.78, 0); for (const s of [-1, 1]) o(0.04, 0.14, 0.04, '#f8f4e8', s * 0.12, 0.75, 0.06); } },   // o oratório
    ],
    SU: [
      { w: 0.66, d: 0.5, h: 1.0, f: (o, c) => { MESINHA(o, '#4e3222', '#a0724a'); c(0.09, 0.67, 0.84, '#6a3a20', -0.12, 0.02, 8); c(0.07, 0.84, 0.88, '#4f9a3f', -0.12, 0.02, 8); o(0.02, 0.2, 0.02, '#d8dce0', -0.08, 0.82, 0.02); c(0.07, 0.67, 1.0, '#a02c30', 0.14, 0, 8); c(0.05, 1.0, 1.05, '#1c1c1f', 0.14, 0, 8); } },   // a cuia do chimarrão
      { w: 0.7, d: 0.7, h: 1.0, f: (o, c) => { BARRIL(o, c, '#a0724a', '#3a3a40'); c(0.05, 0.78, 1.0, '#1f3a2a', 0, 0, 8); c(0.02, 1.0, 1.1, '#a02c30', 0, 0, 6); } },   // a pipa de vinho da serra
      { w: 0.5, d: 0.5, h: 1.7, f: (o, c) => { c(0.18, 0, 0.32, '#4e3222', 0, 0, 8); o(0.07, 1.1, 0.07, '#7a5230', 0, 0.32, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; o(0.16, 0.08, 0.16, '#2f6a3a', Math.cos(a) * 0.17, 1.36, Math.sin(a) * 0.17); } o(0.3, 0.1, 0.3, '#3a7a44', 0, 1.42, 0); } },   // a araucária
    ],
    NE: [
      { w: 0.6, d: 0.42, h: 0.95, f: (o, c) => { c(0.2, 0.4, 0.46, '#d85a2c', 0, 0, 10); for (const s of [-1, 1]) o(0.05, 0.4, 0.05, '#5e3620', s * 0.12, 0, 0); for (let i = 0; i < 7; i++) o(0.045, 0.34, 0.2, i % 2 ? '#f4f4f0' : '#c8202e', -0.1 + i * 0.045, 0.47, 0); o(0.12, 0.4, 0.22, '#c8202e', -0.2, 0.46, 0); o(0.12, 0.4, 0.22, '#1c1c1f', 0.26, 0.46, 0); for (let i = 0; i < 6; i++) o(0.04, 0.05, 0.23, '#f4f4f0', -0.26, 0.48 + i * 0.06, 0); } },   // a sanfona
      { w: 0.5, d: 0.5, h: 1.5, f: (o, c) => { c(0.19, 0, 0.34, '#d85a2c', 0, 0, 8); c(0.2, 0.28, 0.34, '#f0b83a', 0, 0, 8); o(0.15, 1.0, 0.15, '#4a8a4a', 0, 0.34, 0); for (const [s, y] of [[-1, 0.66], [1, 0.84]]) { o(0.16, 0.1, 0.1, '#4a8a4a', s * 0.14, y, 0); o(0.1, 0.36, 0.1, '#4a8a4a', s * 0.2, y, 0); } o(0.09, 0.07, 0.09, '#e84a7a', 0, 1.34, 0); } },   // o mandacaru
      { w: 0.8, d: 0.46, h: 1.4, f: (o) => { MESINHA(o, '#5e3620', '#b4723c'); for (let i = 0; i < 4; i++) o(0.5, 0.05, 0.045, '#c89a68', 0, 0.68, -0.08 + i * 0.053); o(0.02, 0.5, 0.02, '#5e3620', 0.05, 0.73, 0); for (let i = 0; i < 6; i++) o(0.3 - i * 0.05, 0.07, 0.015, i % 2 ? '#f4f4f0' : '#f8c83a', 0.02 - i * 0.02, 0.78 + i * 0.07, 0.01); } },   // a jangada
    ],
    NO: [
      { w: 0.6, d: 0.5, h: 0.8, f: (o, c) => { c(0.24, 0, 0.42, '#b8804a', 0, 0, 10); for (let i = 0; i < 3; i++) c(0.245, 0.06 + i * 0.13, 0.11 + i * 0.13, i % 2 ? '#1c1c1f' : '#a83a24', 0, 0, 10); for (let i = 0; i < 6; i++) o(0.1, 0.1, 0.1, ['#6a2a6a', '#5a1f5a', '#e8742a'][i % 3], Math.cos(i) * 0.12, 0.4, Math.sin(i) * 0.12); o(0.04, 0.32, 0.06, '#8a5a34', 0.2, 0.36, 0.1); } },   // o cesto de açaí e tucumã
      { w: 0.4, d: 0.34, h: 1.9, f: (o) => { o(0.36, 0.08, 0.3, '#3e2a1c', 0, 0, 0); for (let i = 0; i < 8; i++) { const w = [0.12, 0.2, 0.27, 0.3, 0.3, 0.27, 0.2, 0.12][i]; o(w, 0.22, 0.12, '#8a5a34', 0, 0.08 + i * 0.22, 0); if (i > 0 && i < 7) o(w * 0.7, 0.22, 0.02, '#5a3820', 0, 0.08 + i * 0.22, 0.062); } } },   // a canoa em pé
      { w: 0.6, d: 0.6, h: 0.5, f: (o, c) => { c(0.27, 0, 0.24, '#6a7078', 0, 0, 12); c(0.24, 0.24, 0.25, '#2f7a9a', 0, 0, 12); c(0.12, 0.25, 0.28, '#3f9a4a', -0.08, 0.04, 10); c(0.08, 0.25, 0.28, '#4aa854', 0.12, -0.08, 10); o(0.08, 0.1, 0.08, '#f4a6c8', 0.08, 0.26, 0.12); } },   // a vitória-régia
    ],
    CW: [
      { w: 0.5, d: 0.5, h: 1.6, f: (o, c) => { c(0.19, 0, 0.34, '#b05028', 0, 0, 8); o(0.07, 0.6, 0.07, '#6a4a34', 0, 0.34, 0); for (let i = 0; i < 9; i++) o(0.2, 0.17, 0.2, i % 3 ? '#f2c230' : '#f8d84a', Math.cos(i * 0.8) * 0.17, 0.94 + (i % 3) * 0.14, Math.sin(i * 0.8) * 0.17); } },   // o ipê-amarelo
      { w: 0.8, d: 0.42, h: 1.2, f: (o) => { for (const s of [-1, 1]) for (const q of [-1, 1]) o(0.05, 0.7, 0.05, '#583422', s * 0.24, 0, q * 0.1); o(0.6, 0.12, 0.14, '#a86a40', 0, 0.68, 0); o(0.4, 0.1, 0.34, '#7a4426', 0, 0.76, 0); o(0.1, 0.16, 0.3, '#8a5030', -0.18, 0.84, 0); o(0.08, 0.14, 0.1, '#583422', 0.18, 0.84, 0); for (const s of [-1, 1]) { o(0.14, 0.34, 0.03, '#7a4426', 0, 0.42, s * 0.18); o(0.1, 0.04, 0.05, '#d8dce0', 0, 0.36, s * 0.18); } } },   // a sela
    ],
  };
  // os quadros da parede (36 x 28): r(cor, x, y, w, h) e d(cor, cx, cy, raio)
  const CARTAZES = {
    AR: [(r, d) => { r('#6ab4e4', 0, 0, 36, 28); r('#f4f6f8', 0, 9, 36, 10); d('#f2b82a', 18, 14, 3); }, (r) => { r('#2a1a3a', 0, 0, 36, 28); r('#e8a84a', 0, 18, 36, 10); r('#f4f2ea', 16, 5, 4, 17); r('#f4f2ea', 17, 2, 2, 3); for (let i = 0; i < 6; i++) r('#f2d860', 2 + i * 6, 14 + (i % 2) * 2, 2, 5); }, (r, d) => { r('#c8302c', 0, 0, 36, 28); r('#1c1c1f', 8, 6, 5, 16); r('#e8b48a', 9, 3, 3, 3); r('#d84a78', 17, 9, 5, 7); r('#d84a78', 15, 16, 9, 6); r('#e8b48a', 18, 5, 3, 4); r('#1c1c1f', 12, 9, 6, 2); r('#f0c84a', 0, 24, 36, 1); }, (r, d) => { r('#3f7a4a', 0, 0, 36, 28); d('#8a5a34', 18, 16, 8); d('#6a9a3a', 18, 10, 5); r('#d8dce0', 22, 2, 1, 10); r('#5a3420', 14, 22, 8, 3); }],
    CO: [(r) => { r('#f2c21e', 0, 0, 36, 14); r('#1f4fa0', 0, 14, 36, 7); r('#c8262e', 0, 21, 36, 7); }, (r, d) => { r('#8ad0f0', 0, 0, 36, 28); r('#3f8a4a', 0, 18, 36, 10); for (let i = 0; i < 4; i++) { r('#6a8a4a', 5 + i * 8, 6 + (i % 2) * 3, 1, 14); r('#2f7a3a', 3 + i * 8, 5 + (i % 2) * 3, 5, 2); } r('#f4e8d0', 22, 17, 8, 5); r('#c8452b', 21, 15, 10, 2); }, (r, d) => { r('#2f8f5a', 0, 0, 36, 28); d('#5a2f1a', 13, 14, 7); r('#c89a68', 12, 8, 2, 12); d('#c8262e', 26, 10, 3); d('#c8262e', 28, 17, 3); }, (r, d) => { const C = ['#1f55a8', '#c8262e', '#f0b41e', '#2f8f5a']; r('#fbeecb', 0, 0, 36, 28); d('#c8262e', 14, 12, 7); r('#1f55a8', 6, 14, 6, 9); r('#f0b41e', 10, 16, 5, 8); r('#2a2a2e', 19, 11, 6, 3); d('#1c1c1f', 15, 10, 1); void C; }],
    CL: [(r) => { r('#f4f6f8', 0, 0, 36, 14); r('#c8262e', 0, 14, 36, 14); r('#2a4c9c', 0, 0, 13, 14); r('#f4f6f8', 5, 6, 4, 2); r('#f4f6f8', 6, 4, 2, 6); }, (r) => { r('#9ac8e4', 0, 0, 36, 28); for (let i = 0; i < 12; i++) { r('#6a7a94', 6 - i / 2, 8 + i, i + 4, 1); r('#7a8aa4', 22 - i / 2, 5 + i, i + 5, 1); } r('#f4f8fa', 6, 7, 4, 3); r('#f4f8fa', 21, 4, 5, 4); r('#4a8ab0', 0, 20, 36, 4); r('#4a7a4a', 0, 24, 36, 4); }, (r) => { r('#1a1a34', 0, 0, 36, 28); for (let i = 0; i < 26; i++) r('#f4f4f0', (i * 13) % 35, (i * 7) % 18, 1, 1); r('#a86a44', 0, 20, 36, 8); r('#e8ecf0', 14, 14, 9, 6); r('#c9ced4', 12, 12, 4, 3); }, (r) => { r('#e8c890', 0, 0, 36, 28); for (const x of [5, 15, 25]) { r('#7a7e86', x, 7, 6, 15); r('#6a6e76', x - 1, 10, 8, 2); r('#8a8e96', x + 2, 12, 2, 4); } r('#8a9a4a', 0, 22, 36, 6); }],
    BO: [(r) => { r('#c8262e', 0, 0, 36, 9); r('#f2c21e', 0, 9, 36, 10); r('#1f8a4d', 0, 19, 36, 9); }, (r) => { const C = ['#d8307a', '#f2a81e', '#2f9a55', '#6a3a9a', '#28b0b0', '#f0701e', '#f4ead4']; for (let i = 0; i < 14; i++) r(C[(i * 3) % 7], 0, i * 2, 36, 2); for (let i = 0; i < 9; i++) { r('#f4ead4', 1 + i * 4, 12, 2, 2); r('#1c1c1f', 2 + i * 4, 14, 1, 1); } }, (r) => { r('#8ac8f0', 0, 0, 36, 28); r('#f8fafc', 0, 16, 36, 12); for (let i = 0; i < 6; i++) { r('#d8e4ec', i * 7, 18, 1, 10); r('#d8e4ec', 0, 18 + i * 3, 36, 1); } r('#6a7a94', 4, 12, 12, 4); r('#f4f8fa', 8, 10, 4, 3); r('#c8262e', 24, 15, 4, 3); }, (r, d) => { r('#f2a81e', 0, 0, 36, 28); d('#c8262e', 18, 14, 9); d('#f2c21e', 13, 11, 2); d('#f2c21e', 23, 11, 2); r('#f4f4f0', 13, 17, 10, 3); r('#2f9a55', 7, 2, 4, 6); r('#2f9a55', 25, 2, 4, 6); }],
    ES: [(r) => { r('#c0202c', 0, 0, 36, 7); r('#f2b82a', 0, 7, 36, 14); r('#c0202c', 0, 21, 36, 7); }, (r, d) => { r('#fbf5e8', 0, 0, 36, 28); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { d(i % 2 === j % 2 ? '#2a62b0' : '#e8a01e', 5 + i * 9, 5 + j * 9, 3); r('#fbf5e8', 4 + i * 9, 4 + j * 9, 2, 2); } }, (r) => { r('#e8a04a', 0, 0, 36, 28); r('#1c1c1f', 8, 10, 16, 8); r('#1c1c1f', 22, 7, 6, 6); r('#1c1c1f', 27, 4, 2, 4); r('#1c1c1f', 9, 18, 2, 6); r('#1c1c1f', 20, 18, 2, 6); r('#c8683a', 0, 24, 36, 4); }, (r) => { r('#3a1a2a', 0, 0, 36, 28); r('#e8b48a', 16, 3, 4, 4); r('#c02a2c', 15, 7, 6, 7); for (let i = 0; i < 4; i++) r(i % 2 ? '#1c1c1f' : '#c02a2c', 13 - i * 2, 14 + i * 3, 10 + i * 4, 3); r('#e8b48a', 10, 4, 5, 2); r('#e8b48a', 21, 2, 2, 6); }],
    EN: [(r) => { r('#f4f4f0', 0, 0, 36, 28); r('#c8202c', 15, 0, 6, 28); r('#c8202c', 0, 11, 36, 6); }, (r) => { r('#9aa8b4', 0, 0, 36, 28); r('#b09058', 15, 5, 6, 19); r('#6a5a3a', 14, 3, 8, 3); r('#6a5a3a', 17, 0, 2, 3); r('#f4eee0', 16, 7, 4, 4); r('#1c1c1f', 18, 7, 1, 2); r('#8a7448', 0, 16, 15, 8); r('#8a7448', 21, 17, 15, 7); r('#4a6a7a', 0, 24, 36, 4); }, (r) => { r('#3f7a4a', 0, 0, 36, 28); r('#c8202c', 6, 7, 24, 14); for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) r('#cfe8f4', 8 + i * 4, 9 + j * 6, 3, 3); r('#1c1c1f', 9, 20, 4, 4); r('#1c1c1f', 23, 20, 4, 4); }, (r, d) => { r('#1f3a2c', 0, 0, 36, 28); d('#1c1c1f', 18, 14, 12); d('#e8dcc0', 18, 14, 10); d('#c8302c', 18, 14, 8); d('#e8dcc0', 18, 14, 6); d('#1f5a40', 18, 14, 3); d('#c8302c', 18, 14, 1); }],
    FR: [(r) => { r('#2a4a9c', 0, 0, 12, 28); r('#f4f4f0', 12, 0, 12, 28); r('#c8262e', 24, 0, 12, 28); }, (r) => { r('#e8c8d8', 0, 0, 36, 28); for (let i = 0; i < 20; i++) r('#5a4a5a', 18 - i * 0.35, 3 + i, 1 + i * 0.7, 1); r('#5a4a5a', 9, 23, 5, 3); r('#5a4a5a', 22, 23, 5, 3); r('#e8c8d8', 15, 18, 6, 6); r('#8ab46a', 0, 25, 36, 3); }, (r) => { r('#b8d4ec', 0, 0, 36, 12); r('#6a9a4a', 0, 11, 36, 3); for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) r(j % 2 ? '#8a6ab0' : '#a88ad0', i * 3 + (j % 2), 14 + j * 3, 2, 2); r('#f4eee0', 24, 6, 7, 6); r('#c8683a', 23, 4, 9, 2); }, (r, d) => { r('#f4eee0', 0, 0, 36, 28); d('#f2d06a', 15, 16, 9); r('#f4eee0', 15, 7, 10, 9); d('#e8b848', 11, 18, 1); d('#e8b848', 16, 21, 1); r('#7c2038', 27, 6, 4, 9); r('#7c2038', 28, 15, 2, 7); r('#7c2038', 26, 22, 6, 1); }],
    DE: [(r) => { r('#1c1c1f', 0, 0, 36, 9); r('#c8262e', 0, 9, 36, 10); r('#f0b82a', 0, 19, 36, 9); }, (r) => { r('#8ac0e4', 0, 0, 36, 28); r('#5a7a94', 0, 14, 36, 4); r('#f4f2ea', 13, 9, 11, 11); for (const x of [12, 17, 23]) { r('#f4f2ea', x, 5, 3, 15); r('#3a5a8a', x, 2, 3, 3); } r('#2f5a3c', 0, 20, 36, 8); for (let i = 0; i < 6; i++) r('#24482f', 1 + i * 6, 16, 3, 7); }, (r) => { r('#f4f4f0', 0, 0, 36, 28); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) if ((i + j) % 2) { r('#3a80c8', i * 6 + 1, j * 7 + 1, 4, 5); r('#3a80c8', i * 6, j * 7 + 2, 6, 3); } }, (r) => { r('#e8d8b8', 0, 0, 36, 28); r('#8a5a34', 9, 9, 18, 14); r('#6a4024', 6, 7, 24, 3); r('#6a4024', 10, 4, 16, 3); r('#f4eee0', 14, 13, 8, 7); r('#1c1c1f', 18, 14, 1, 3); r('#1c1c1f', 16, 10, 4, 3); r('#d8a82c', 13, 23, 1, 5); r('#d8a82c', 22, 23, 1, 4); }],
    IT: [(r) => { r('#1f8a4d', 0, 0, 12, 28); r('#f4f4f0', 12, 0, 12, 28); r('#c8262e', 24, 0, 12, 28); }, (r) => { r('#f0c890', 0, 0, 36, 28); r('#c89a68', 5, 9, 26, 14); for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) r('#7a4e30', 7 + i * 4, 11 + j * 6, 2, 4); r('#c89a68', 5, 6, 14, 3); r('#8a9a4a', 0, 23, 36, 5); }, (r, d) => { r('#8ac0e4', 0, 0, 36, 28); r('#7a6a7a', 10, 12, 16, 3); r('#6a5a6a', 6, 15, 24, 4); r('#8a7a8a', 13, 9, 10, 3); d('#e4e4e8', 20, 5, 2); r('#2f6a9a', 0, 19, 36, 9); r('#f4f4f0', 6, 21, 5, 1); }, (r, d) => { r('#2f6a9a', 0, 0, 36, 28); d('#e0a848', 18, 14, 11); d('#c8382a', 18, 14, 9); for (const [x, y] of [[14, 11], [21, 10], [17, 17], [23, 16]]) d('#fbf4e4', x, y, 2); for (const [x, y] of [[18, 12], [13, 16], [21, 19]]) r('#3f8a3a', x, y, 2, 2); }],
    RJ: [(r) => { r('#8ad0f0', 0, 0, 36, 28); r('#4a7a5a', 20, 6, 8, 16); r('#5a8a6a', 13, 12, 8, 10); r('#2f8ab8', 0, 20, 36, 4); r('#f2e0b0', 0, 24, 36, 4); }, (r) => { for (let j = 0; j < 7; j++) for (let i = 0; i < 36; i++) r(Math.sin(i * 0.52 + j * 0.0) * 2 + j * 4 + 2 > 0 && Math.floor((j * 4 + Math.sin(i * 0.52) * 2) / 4) % 2 ? '#1c1c1f' : '#f4f4f0', i, j * 4, 1, 4); }],
    MG: [(r) => { r('#9ac8e8', 0, 0, 36, 28); r('#f8f4e8', 12, 9, 12, 13); r('#f8f4e8', 9, 6, 4, 16); r('#f8f4e8', 23, 6, 4, 16); r('#c8823a', 9, 4, 4, 2); r('#c8823a', 23, 4, 4, 2); r('#2f62a8', 16, 15, 4, 7); r('#7a9a5a', 0, 22, 36, 6); }, (r) => { r('#e8c890', 0, 0, 36, 28); r('#7a4e30', 0, 20, 36, 8); r('#c89a68', 8, 13, 20, 7); r('#3a2a20', 11, 10, 6, 3); r('#4a4a50', 20, 9, 6, 4); r('#e8742a', 13, 16, 4, 4); }],
    SU: [(r) => { r('#c8d8e4', 0, 0, 36, 28); for (const x of [6, 18, 28]) { r('#6a4a34', x, 9, 1, 13); r('#2f5a3c', x - 4, 7, 9, 2); r('#2f5a3c', x - 2, 5, 5, 2); } r('#e8eef2', 0, 21, 36, 7); }, (r) => { r('#e8b45a', 0, 0, 36, 28); r('#7a9a4a', 0, 18, 36, 10); r('#5a3a24', 13, 11, 11, 5); r('#5a3a24', 22, 8, 5, 4); r('#5a3a24', 14, 16, 2, 6); r('#5a3a24', 21, 16, 2, 6); r('#a02c30', 16, 5, 4, 6); r('#1c1c1f', 15, 3, 6, 2); }],
    NE: [(r) => { r('#ffd27a', 0, 0, 36, 28); r('#1fa0b0', 0, 17, 36, 6); r('#f6e2b4', 0, 23, 36, 5); r('#c89a68', 12, 17, 12, 2); for (let i = 0; i < 9; i++) r('#f4f4f0', 18 - i, 7 + i, i + 1, 1); }, (r, d) => { r('#1fa0b0', 0, 0, 36, 28); const C = ['#f07a2a', '#f8c83a', '#d83a5a', '#f4f4f0']; for (let i = 0; i < 7; i++) { r('#5e3620', i * 5 + 2, 4, 5, 1); r(C[i % 4], i * 5 + 2, 5, 3, 5); } d('#f8c83a', 18, 19, 5); r('#d83a5a', 16, 14, 4, 2); }],
    NO: [(r) => { r('#f0b060', 0, 0, 36, 28); r('#2f5a3a', 0, 10, 36, 6); r('#4a6a7a', 0, 16, 36, 12); r('#6a8a9a', 6, 19, 12, 1); r('#5a3820', 18, 19, 9, 2); r('#2a2a2e', 21, 15, 2, 4); }, (r) => { r('#2f7a4a', 0, 0, 36, 28); r('#c8262e', 12, 9, 8, 11); r('#2a62b0', 18, 13, 7, 8); r('#f2c21e', 16, 18, 5, 6); r('#f4f4f0', 13, 7, 5, 3); r('#1c1c1f', 10, 9, 3, 3); }],
    CW: [(r) => { r('#8ac8f0', 0, 0, 36, 28); r('#f4f4f0', 6, 16, 24, 2); for (const x of [8, 14, 20, 26]) r('#f4f4f0', x, 18, 1, 5); r('#dfe6ec', 16, 4, 2, 12); r('#dfe6ec', 19, 4, 2, 12); r('#c8682a', 0, 23, 36, 5); }, (r) => { r('#f0c890', 0, 0, 36, 28); r('#3a8ab0', 0, 19, 36, 9); r('#f4f4f0', 15, 7, 7, 8); r('#1c1c1f', 16, 3, 3, 5); r('#c8262e', 16, 7, 3, 2); r('#1c1c1f', 10, 4, 6, 1); r('#1c1c1f', 18, 15, 1, 8); }],
  };
  const FITAS = { AR: ['#6ab4e4', '#f4f6f8'], CO: ['#f2c21e', '#1f4fa0', '#c8262e'], CL: ['#f4f6f8', '#c8262e', '#2a4c9c'], BO: ['#c8262e', '#f2c21e', '#1f8a4d'], ES: ['#c0202c', '#f2b82a'], EN: ['#f4f4f0', '#c8202c'], FR: ['#2a4a9c', '#f4f4f0', '#c8262e'], DE: ['#1c1c1f', '#c8262e', '#f0b82a'], IT: ['#1f8a4d', '#f4f4f0', '#c8262e'], NE: ['#f07a2a', '#f8c83a', '#d83a5a', '#1fa0b0'], MG: ['#2f62a8', '#f0c04a'], CW: ['#f0c050', '#c8682a'] };

  // ================================================================== 4. AS ARRUMAÇÕES
  //   MEXER: por lugar, os grupos de móveis que trocam de lugar na 2ª arrumação: [x0, x1, z0, z1, dx, dz] (a caixa pega o móvel inteiro, os
  //   bloqueios, os assentos e os pontos de quem anda; as coordenadas são as da planta original). SO_COR: lugares em que a posição não muda.
  const MEXER = {
    'mtLoja/ger': [[[-3.5, -1.7, 1.7, 3.15, 5.15, -1.4], [1.45, 3.65, 0.2, 1.6, -5.1, 1.35], [1.4, 4.05, 2.9, 4.65, -5.6, 0], [-5.05, -3.4, 3.2, 4.65, 7.6, 0]]],   // a mesa de camisetas com a arara de vestidos; a vitrine do outro lado da porta
    'mtLoja/alf': [[[-5.45, -4.05, 2.15, 3.0, 6.9, -0.1], [1.4, 3.2, 1.85, 3.0, -6.6, 0]]],   // o busto de costura com a arara redonda
    'mtLoja/str': [[[-3.0, -1.0, 1.0, 2.3, 6.55, 0.05], [3.75, 5.25, 1.2, 2.7, -6.75, -0.05]]],   // os caixotes com a mesa de acessórios
    'mtSalao/bar': [[[-5.0, -3.8, 2.4, 3.95, 8.8, 0.2], [3.95, 5.1, 1.7, 2.3, -9.4, 1.2]]],   // o engraxate com o cabideiro dos chapéus
    'mtSalao/sal': [[[2.2, 3.45, -0.6, 1.35, -4.7, 0.1], [-3.65, -2.95, 1.85, 2.55, 6.2, -1.6]]],   // a mesa da manicure
    mtConc: [[[-0.36, 4.4, -5.3, -2.8, -4.2, 0], [-0.75, -0.05, -2.79, -2.4, 2.2, 0]]],   // as mesas de venda
    mtImob: [[[2.2, 3.8, 0.0, 1.8, -4.9, 2.0], [-2.3, -1.3, 2.6, 3.85, 4.8, -2.0]]],   // a maquete com o cavalete do lançamento
    mtTatu: [[[-5.5, -3.3, 2.35, 4.4, 6.6, 0], [-2.8, -2.0, 2.9, 4.05, -2.0, 0]]],   // a espera com o toca-discos
    mtJoia: [[[1.95, 3.25, -0.65, 1.05, -5.2, 0.2]]],                    // a ilha dos relógios
    mtEsporte: [[[-4.0, -1.8, -1.9, -0.1, -2.7, 3.5], [-6.7, -4.5, 1.6, 3.45, 2.7, -3.5]]],   // o pódio dos manequins com a mesa de camisas
    'mtRest/bra': [[[-4.95, -2.7, 5.6, 7.65, 0, -3.1], [2.7, 4.95, 5.6, 7.65, 0, -3.1]]],   // as mesas do meio sobem e a entrada fica aberta
    'mtRest/jap': [[[-0.8, 0.8, -1.2, 2.0, 0, 2.2]]],                    // o jardim seco mais perto da entrada
    'mtRest/ita': [[[-4.4, -2.0, 0.7, 2.7, 0, 3.6], [2.0, 4.4, 0.7, 2.7, 0, 3.6]]],   // duas mesas perto do maître, o meio aberto para o piano
    mtAcademia: [[[-8.3, -3.9, -3.2, -0.9, 9.6, 0.5], [1.0, 6.35, -2.42, -0.3, -9.4, -0.6]],   // os supinos com as gaiolas de agachamento
      [[-8.05, -2.2, -6.7, -4.4, 5.3, 0], [-1.25, 2.8, -5.6, -3.6, -6.4, 0], [-1.4, -0.6, -6.95, -6.1, -2.0, 0]]],   // as esteiras com as bicicletas
  };
  const SO_COR = { mtVet: 1, mtCela: 1, mtCrime: 1, mtHosp: 1, mtCassino: 1, mtBar: 1, mtNoite: 1, mtLazer: 1, mtBoliche: 1, mtPesca: 1, mtFisio: 1, mtMed: 1, mtVest: 1 };   // (8.9.1) mtVet: a cena da adoção tem lugar fixo; espelhada, a câmera olhava para o lado errado
  const SEM_ESPELHO = { mtAcademia: 1 };                                 // (a academia tem muitas cenas com posição fixa: 3 arrumações por troca de grupos)

  // ================================================================== 5. O MAPA: os prédios [parede, cornija], os telhados, o gramado e as árvores
  //   arv: 'redonda' (a de sempre), 'pinheiro', 'cipreste', 'palmeira', 'flor' (copa florida) · verdes: as cores da copa
  const MAPA = {
    AR: { pal: [['#e8dcc4', '#b8a484'], ['#d8d2c4', '#a09a8c'], ['#c8b494', '#96805e'], ['#f0e8d8', '#c4b698'], ['#a8bccc', '#7690a4'], ['#d8a888', '#a87858'], ['#f2d068', '#b89438'], ['#d86a5a', '#a04438']], telh: ['#4a5a6a', '#5a6a7a', '#8a5a3a', '#6a4a3a', '#b8482a'], gra: '#6aa84a', arv: ['redonda', 'flor'], verdes: ['#8a6ac0', '#a888d8', '#4f8a3a'] },
    CO: { pal: [['#f2c84a', '#c8901e'], ['#e86a4a', '#b04428'], ['#4aa0c8', '#2a7098'], ['#f4f0e4', '#c8b898'], ['#7ab85a', '#4a8a34'], ['#e88ab0', '#b85a80'], ['#f0a04a', '#c07020'], ['#c86a3a', '#8e4420']], telh: ['#c8552b', '#b8482a', '#d8683a', '#a8402a', '#c86a3a'], gra: '#4fa83e', arv: ['redonda', 'palmeira'], verdes: ['#2f8a3a', '#4aa83a', '#e8c83a'] },
    CL: { pal: [['#c8d2da', '#8a98a4'], ['#e8e4dc', '#b0aa9c'], ['#a8b4c0', '#76848f'], ['#d8a890', '#a4745a'], ['#88a8b8', '#5a7a8a'], ['#e8c878', '#b0924a'], ['#b8686a', '#844446'], ['#dfe6ea', '#a4b0b8']], telh: ['#5a6a7a', '#c8302c', '#4a5a6a', '#8a5a3a', '#7a8a94'], gra: '#7aa858', arv: ['pinheiro', 'redonda'], verdes: ['#3a6a4a', '#4a7a54', '#5a8a4a'] },
    BO: { pal: [['#c87a52', '#985432'], ['#b86a44', '#884828'], ['#d89a6a', '#a87044'], ['#e8c8a0', '#b89468'], ['#d8608a', '#a0385e'], ['#f0a83a', '#b87818'], ['#5ab0a8', '#328078'], ['#a87ac0', '#785090']], telh: ['#b8482a', '#a8402a', '#c86a3a', '#8a5a3a', '#d8a04a'], gra: '#a8a45a', arv: ['redonda', 'cacto'], verdes: ['#6a8a3a', '#7a9444', '#5a7a34'] },
    ES: { pal: [['#fbf6ea', '#d8c8a4'], ['#f8f0dc', '#d0b888'], ['#f2dca8', '#c8a860'], ['#f4c890', '#c4925a'], ['#e8a070', '#b8704a'], ['#fbf6ea', '#c8683a'], ['#f0e4c8', '#b89868'], ['#e8b8a0', '#b88068']], telh: ['#c8683a', '#b8552b', '#d87a48', '#a84a26', '#c06030'], gra: '#8aa84a', arv: ['cipreste', 'redonda'], verdes: ['#3a5a34', '#4a6a3a', '#7a8a4a'] },
    EN: { pal: [['#a85a44', '#7a3c2c'], ['#984a3a', '#6c3226'], ['#b87058', '#844a36'], ['#d8ccb4', '#a4967a'], ['#8a5244', '#5e342a'], ['#c8b898', '#94845f'], ['#e8e4da', '#b0a894'], ['#7a8490', '#525c68']], telh: ['#4a5058', '#5a6068', '#3e444c', '#6a4a40', '#525860'], gra: '#4a9a44', arv: ['redonda', 'redonda'], verdes: ['#2f6a34', '#3f7a3a', '#4a8a40'] },
    FR: { pal: [['#ece4d4', '#c0b498'], ['#e4d8c0', '#b4a684'], ['#f2ecdf', '#c8bca2'], ['#d8ccb8', '#a89a80'], ['#e8dcc8', '#b8aa8c'], ['#c8c0d0', '#968ca4'], ['#ece0c4', '#b8a67c'], ['#dcd4c8', '#aaa090']], telh: ['#5a6a7e', '#4e5e72', '#66768a', '#5a6a7e', '#8a5a4a'], gra: '#5ea650', arv: ['redonda', 'cipreste'], verdes: ['#4a8a44', '#5a9a4e', '#9a7ac0'] },
    DE: { pal: [['#f4eedc', '#8a5a34'], ['#f0e4c4', '#7a4a2a'], ['#e8c878', '#94682e'], ['#d8e0c8', '#7a8a5a'], ['#f4f0e6', '#6a4024'], ['#c8d8e4', '#6a8298'], ['#e8b48a', '#94603a'], ['#dcdcd6', '#8a8e92']], telh: ['#a8402a', '#b84a30', '#8a3424', '#c05a38', '#5a4438'], gra: '#4f9a42', arv: ['pinheiro', 'pinheiro'], verdes: ['#24542e', '#2f6438', '#3a7040'] },
    IT: { pal: [['#e8b070', '#b87e42'], ['#d88a5a', '#a45c34'], ['#f0d090', '#c09c54'], ['#e8a088', '#b46c54'], ['#f4e4c0', '#c4ac78'], ['#c8705a', '#94463a'], ['#e8c8a8', '#b49470'], ['#d8b880', '#a4844c']], telh: ['#b8582e', '#a84c26', '#c86a3c', '#984222', '#b8623a'], gra: '#7aa648', arv: ['cipreste', 'redonda'], verdes: ['#2f5230', '#3a6038', '#7a8a4a'] },
    RJ: { pal: [['#f4f2ea', '#b8c4c8'], ['#e8f0f2', '#8ab4c0'], ['#f0d8b8', '#c49e70'], ['#c8e0e4', '#88b0b8'], ['#f4c8a8', '#c08a64'], ['#dfe6ec', '#9ab0be'], ['#f2e4b0', '#c4ac64'], ['#a8c8b8', '#6e9684']], telh: ['#c8552b', '#d87a4a', '#8ab4c0', '#b8482a', '#c86a3a'], gra: '#3fa04a', arv: ['palmeira', 'redonda'], verdes: ['#1f7a3a', '#2f8a44', '#3f9a4a'] },
    MG: { pal: [['#fbf6ea', '#2f62a8'], ['#fbf6ea', '#c8923a'], ['#f4ecd8', '#4a7a4a'], ['#f8f0dc', '#9a4a34'], ['#e8d0a0', '#b08a4e'], ['#d8a880', '#a4704a'], ['#f4e8d0', '#b89868'], ['#e8dcc8', '#a8987c']], telh: ['#a84a28', '#b8542e', '#984020', '#b86238', '#a04a2a'], gra: '#6aa24a', arv: ['redonda', 'flor'], verdes: ['#3f7a34', '#4f8a3e', '#e8b83a'] },
    SU: { pal: [['#e8e0cc', '#7a5230'], ['#d8d8cc', '#8a9080'], ['#c89a72', '#906844'], ['#f0e8d4', '#5a7a5a'], ['#b8c4c4', '#7e8e90'], ['#e4c8a0', '#a8845a'], ['#a8b8a0', '#74866c'], ['#d8a08a', '#a06c56']], telh: ['#a8402a', '#6a4a3a', '#8a3a28', '#5a5a5a', '#b8502e'], gra: '#4a9a48', arv: ['araucaria', 'pinheiro'], verdes: ['#24563a', '#2f6440', '#3a6e42'] },
    NE: { pal: [['#ffc84a', '#d8902a'], ['#ff8a5a', '#d05a2e'], ['#4ac0c8', '#2a909a'], ['#ff9ab0', '#d06482'], ['#a8e08a', '#72b056'], ['#fff0c8', '#e0c07a'], ['#c89ae8', '#966ab8'], ['#5aa8e8', '#3278b8']], telh: ['#d8683a', '#c8552b', '#e08048', '#b84a24', '#d87042'], gra: '#9ab84a', arv: ['palmeira', 'cacto'], verdes: ['#3f8a3a', '#5a9a3a', '#4a8a44'] },
    NO: { pal: [['#d8c8a0', '#a08c5c'], ['#e8a088', '#b46a52'], ['#a8c8a0', '#729468'], ['#c89a6a', '#906640'], ['#e8dcc0', '#b0a078'], ['#8ab8a8', '#588674'], ['#e0b860', '#a8842e'], ['#c8d0c0', '#8e9a84']], telh: ['#b85a34', '#8a5a3a', '#7a8a5a', '#a84a2a', '#6a7a4a'], gra: '#2f8a3a', arv: ['redonda', 'palmeira'], verdes: ['#1a5a2a', '#246a32', '#2f7a3a'] },
    CW: { pal: [['#f8f4ec', '#c8c0b0'], ['#ecf0f2', '#b0bcc4'], ['#d89a70', '#a46c44'], ['#e8d0b0', '#b89a70'], ['#c8683a', '#944420'], ['#dce4e8', '#a0b0ba'], ['#f0d8a0', '#c0a058'], ['#c8b8a0', '#94846a']], telh: ['#c86a3a', '#e8ecee', '#b85a2c', '#c8ccd0', '#a84e28'], gra: '#a0a848', arv: ['redonda', 'flor'], verdes: ['#5a8a34', '#f2c83a', '#d878b8'] },
  };
  // a cor da fachada de cada ponto do mapa acompanha a da loja por dentro
  const ANC_PONTO = {
    academia: ['mtAcademia', { '#e8742a': 'c1', '#b8521a': 'c1~' }], loja: ['mtLoja/ger', { '#e86a9a': 'c1', '#b04870': 'c1~', '#f2c230': 'c2' }], salao: ['mtSalao/sal', { '#3fb7b0': 'o1', '#2a8a84': 'o2' }], conc: ['mtConc', { '#2a64b8': 'c1' }], imob: ['mtImob', { '#f2c230': 'c1+', '#b88a10': 'c1' }],
    rest: ['mtRest/bra', { '#c8202e': 'c1', '#f4ecd8': 'pw', '#b8986a': 'md' }], tatu: ['mtTatu', { '#e83a8a': 'n1', '#1c1c22': 'n3' }], joia: ['mtJoia', { '#2a1e1a': 'me', '#c9a043': 'fr' }], esporte: ['mtEsporte', { '#f26a1e': 'c1' }], cassino: ['mtCassino', { '#3a1018': 'te~', '#c9a043': 'fr' }], lazer: ['mtBoliche', { '#6a3fa0': 'n1' }],
  };
  // o monumento da praça central: b(larg, alt, fundo, cor, dx, y, dz) em volta do meio da praça (até 1,5 m de largura)
  const MONUMENTO = {
    AR: (b) => { b(0.7, 0.16, 0.7, '#c9c4b8', 0, 0.06, 0); b(0.3, 2.3, 0.3, '#f4f2ea', 0, 0.2, 0); b(0.2, 0.2, 0.2, '#e8e4d8', 0, 2.5, 0); },   // o obelisco
    CO: (b) => { b(1.1, 0.9, 0.8, '#e8a0a8', 0, 0.06, 0); for (const s of [-1, 1]) { b(0.3, 1.5, 0.3, '#f0b8bc', s * 0.42, 0.06, 0.28); b(0.2, 0.4, 0.2, '#f8f4ea', s * 0.42, 1.56, 0.28); b(0.08, 0.3, 0.08, '#e8b83a', s * 0.42, 1.96, 0.28); } b(0.24, 0.4, 0.03, '#6a3a24', 0, 0.06, 0.41); },   // a catedral cor-de-rosa
    CL: (b) => { for (const x of [-0.5, 0, 0.5]) { b(0.3, 0.6, 0.26, '#8a8e96', x, 0.12, 0); b(0.28, 0.6, 0.28, '#9a9ea6', x, 0.72, 0.02); b(0.08, 0.22, 0.1, '#7a7e86', x, 0.86, 0.18); b(0.3, 0.08, 0.3, '#74787f', x, 1.08, 0.04); } b(0.26, 0.18, 0.26, '#8a4a3a', 0, 1.32, 0); b(1.6, 0.1, 0.5, '#5a5e66', 0, 0.06, 0); },   // os moais
    BO: (b) => { for (const s of [-1, 1]) b(0.44, 1.1, 0.26, '#a87a54', s * 0.46, 0.06, 0); b(1.36, 0.5, 0.28, '#b88a60', 0, 1.16, 0); b(0.24, 0.24, 0.05, '#f0b83a', 0, 1.3, 0.15); for (let i = 0; i < 7; i++) b(0.08, 0.08, 0.04, '#8a5e3c', -0.55 + i * 0.18, 1.2, 0.15); },   // a porta do sol
    ES: (b) => { b(0.7, 1.2, 0.7, '#fbf6ea', 0, 0.06, 0); b(0.78, 0.1, 0.78, '#d8d0bc', 0, 1.26, 0); b(0.6, 0.36, 0.6, '#5a4a3a', 0, 1.36, 0); b(0.2, 0.36, 0.03, '#2a62b0', 0, 0.06, 0.36); for (const [w, h] of [[0.1, 1.5], [1.5, 0.1]]) b(w, h, 0.04, '#7a5a3a', 0, 1.46 - h / 2, 0.46); for (const [x, y] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) b(0.26, 0.26, 0.02, '#e8e0cc', x * 0.55, 1.33 + y * 0.55, 0.48); },   // o moinho
    EN: (b) => { b(0.7, 0.2, 0.7, '#a89468', 0, 0.06, 0); b(0.5, 2.0, 0.5, '#b8a06a', 0, 0.2, 0); b(0.6, 0.6, 0.6, '#a89058', 0, 2.2, 0); for (const [x, z] of [[0, 1], [1, 0], [-1, 0]]) b(x ? 0.03 : 0.42, 0.42, z ? 0.03 : 0.42, '#f8f4e6', x * 0.31, 2.29, z * 0.31); b(0.4, 0.3, 0.4, '#5a6a5a', 0, 2.8, 0); b(0.16, 0.4, 0.16, '#5a6a5a', 0, 3.1, 0); },   // a torre do relógio
    FR: (b) => { const F = '#7a6854'; for (const s of [-1, 1]) for (const q of [-1, 1]) { b(0.18, 0.5, 0.18, F, s * 0.42, 0.06, q * 0.42); b(0.16, 0.4, 0.16, F, s * 0.32, 0.56, q * 0.32); b(0.12, 0.6, 0.12, F, s * 0.18, 1.0, q * 0.18); } b(0.86, 0.08, 0.86, '#6a5844', 0, 0.92, 0); b(0.5, 0.06, 0.5, '#6a5844', 0, 1.6, 0); b(0.22, 1.1, 0.22, F, 0, 1.64, 0); b(0.08, 0.5, 0.08, F, 0, 2.74, 0); },   // a torre de ferro
    DE: (b) => { b(1.5, 0.1, 0.6, '#b8a888', 0, 0.06, 0); for (let i = 0; i < 6; i++) b(0.12, 1.0, 0.4, '#d8c8a4', -0.62 + i * 0.248, 0.16, 0); b(1.5, 0.34, 0.5, '#d0c09a', 0, 1.16, 0); b(0.8, 0.12, 0.4, '#c4b48c', 0, 1.5, 0); for (let i = 0; i < 4; i++) b(0.06, 0.2, 0.18, '#5a9a7a', -0.18 + i * 0.12, 1.62, 0.04); b(0.1, 0.34, 0.1, '#5a9a7a', 0, 1.62, -0.12); },   // o portão com a quadriga
    IT: (b) => { for (let i = 0; i < 7; i++) { b(0.6, 0.26, 0.6, i % 2 ? '#e8e2d2' : '#f8f4ea', i * 0.07, 0.06 + i * 0.3, 0); b(0.68, 0.05, 0.68, '#d8d0bc', i * 0.07, 0.32 + i * 0.3, 0); } b(0.4, 0.26, 0.4, '#f8f4ea', 0.5, 2.16, 0); },   // a torre inclinada
    RJ: (b) => { b(1.0, 0.8, 0.7, '#5a7a5a', -0.2, 0.06, 0); b(0.7, 0.8, 0.56, '#6a8a6a', -0.2, 0.86, 0); b(0.4, 0.5, 0.4, '#7a9a7a', -0.2, 1.66, 0); b(0.5, 0.6, 0.5, '#5a7a5a', 0.55, 0.06, 0.1); b(0.02, 0.02, 0.02, '#1c1c1f', 0.2, 1.8, 0.1); b(0.2, 0.14, 0.12, '#f2c230', 0.24, 1.4, 0.2); },   // o morro com o bondinho
    MG: (b) => { b(0.8, 1.0, 0.9, '#fbf6ea', 0, 0.06, 0); for (const s of [-1, 1]) { b(0.28, 1.4, 0.28, '#fbf6ea', s * 0.44, 0.06, 0.34); b(0.32, 0.06, 0.32, '#c8923a', s * 0.44, 1.46, 0.34); b(0.2, 0.24, 0.2, '#fbf6ea', s * 0.44, 1.52, 0.34); } b(0.5, 0.2, 0.06, '#c8923a', 0, 1.06, 0.44); b(0.22, 0.44, 0.03, '#2f62a8', 0, 0.06, 0.47); },   // a igreja colonial
    SU: (b) => { for (const s of [-1, 1]) { b(0.12, 1.7, 0.3, '#7a8a94', s * 0.44, 0.06, 0); b(0.3, 0.06, 0.32, '#7a8a94', s * 0.44, 1.76, 0); } b(1.7, 0.08, 0.36, '#5a6a74', 0, 0.6, 0); for (let i = 0; i < 9; i++) { const x = -0.8 + i * 0.2; b(0.02, Math.abs(x) < 0.44 ? 0.3 + Math.abs(x) * 1.6 : 1.0 - (Math.abs(x) - 0.44) * 2, 0.02, '#4a5a64', x, 0.68, 0.14); } },   // a ponte pênsil
    NE: (b) => { b(0.8, 0.24, 0.8, '#e8d8b0', 0, 0.06, 0); for (let i = 0; i < 6; i++) b(0.5 - i * 0.03, 0.34, 0.5 - i * 0.03, i % 2 ? '#f4f4f0' : '#1c1c1f', 0, 0.3 + i * 0.34, 0); b(0.5, 0.05, 0.5, '#c8352b', 0, 2.34, 0); b(0.28, 0.26, 0.28, '#ffe89a', 0, 2.39, 0); b(0.36, 0.1, 0.36, '#c8352b', 0, 2.65, 0); },   // o farol
    NO: (b) => { b(1.4, 0.7, 1.0, '#e8b0a8', 0, 0.06, 0); b(1.5, 0.08, 1.1, '#f8f0e4', 0, 0.76, 0); for (let i = 0; i < 5; i++) b(0.1, 0.6, 0.06, '#f8f0e4', -0.5 + i * 0.25, 0.1, 0.53); const D = ['#2f8a4a', '#f2c230', '#2a62b0', '#2f8a4a']; for (let i = 0; i < 4; i++) b(0.7 - i * 0.15, 0.16, 0.7 - i * 0.15, D[i], 0, 0.9 + i * 0.16, 0); },   // o teatro da cúpula colorida
    CW: (b) => { b(1.6, 0.14, 0.9, '#f4f6f8', 0, 0.06, 0); for (const s of [-1, 1]) b(0.14, 1.9, 0.3, '#eef2f4', s * 0.13, 0.2, -0.1); b(0.4, 0.05, 0.3, '#eef2f4', 0, 1.1, -0.1); b(0.4, 0.14, 0.4, '#ffffff', -0.55, 0.2, 0.1); b(0.24, 0.08, 0.24, '#ffffff', -0.55, 0.34, 0.1); b(0.3, 0.08, 0.3, '#ffffff', 0.55, 0.2, 0.1); b(0.46, 0.1, 0.46, '#ffffff', 0.55, 0.28, 0.1); },   // o congresso
  };

  // ================================================================== o módulo
  function criar(C) {
    const L = { forcado: null, lugar: '', tinta: null, tintaP: null, placas: null, falou: null, nObj: 0, nQd: 0 };
    let cache = null;                                                    // { chave, E, pais, fora, k, troca }
    // onde ele mora agora: o país do clube, a região (no Brasil) e o clube
    function onde() {
      if (L.forcado) return L.forcado; const I = C.info(); if (!I || !I.k) return null;
      const pais = I.pais || 'BR'; return { pais, uf: (I.lugar && I.lugar.uf) || '', k: String(I.k) };
    }
    function atual() {
      const o = onde(); if (!o) return null; const lg = typeof Idioma !== 'undefined' ? Idioma.atual : 'pt', chave = o.pais + '|' + o.uf + '|' + o.k + '|' + lg + '|' + (o.arr == null ? '' : o.arr);
      if (cache && cache.chave === chave) return cache;
      const fora = o.pais !== 'BR' && !!EST[o.pais], est = fora ? o.pais : REGIAO[o.uf] || '';
      cache = { chave, pais: o.pais, fora, est, E: EST[est] || null, k: o.k, arr: o.arr, sem: sem('pais|' + o.k), troca: null }; cache.troca = montarTroca(cache); return cache;
    }

    // ---------------------------------------------------------------- os nomes (uma expressão só, montada uma vez por clube)
    const embaralha = (l, s) => { l = l.slice(); let a = s >>> 0 || 1; for (let i = l.length - 1; i > 0; i--) { a = mexe(a + i * 977); const j = a % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
    function montarTroca(P) {
      const mapa = new Map(), MA = P.fora ? MARCAS[P.pais] : null, G = GENTE[P.fora ? P.pais : 'BR'];
      if (MA) for (const k of Object.keys(ORIG)) for (const s of ORIG[k]) { mapa.set(s, MA[k]); mapa.set(s.toUpperCase(), MA[k].toUpperCase()); }
      for (const s of ['f', 'm']) { const l = embaralha(G[s], P.sem + (s === 'f' ? 1 : 2)); PAPEIS[s].forEach((ns, i) => { for (const n of ns) mapa.set(n, l[i % l.length]); }); }
      if (P.fora) {                                                      // (8.1.4) o que só existe no Brasil e aparecia nas conversas de fora: o açaí da aposta, o guaraná e a Dona Cida dos eventos de rua
        const lg = typeof Idioma !== 'undefined' ? Idioma.atual : 'pt', D = DAQUI[lg] || DAQUI.pt; for (const [a, b] of D) mapa.set(a, b);
        const H = HONRA[P.pais], v = G.f[P.sem % G.f.length]; for (const s of ['Dona Cida', 'Mrs. Cida', 'Doña Cida', 'Signora Cida', 'Madame Cida', 'Mme Cida']) mapa.set(s, H[1] + ' ' + v);
      }
      const ks = [...mapa.keys()].sort((a, b) => b.length - a.length).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const re = new RegExp('(^|[^\\p{L}])(' + ks.join('|') + ')(?![\\p{L}])', 'gu'), memo = new Map();
      return (s) => { if (typeof s !== 'string' || s.length < 3) return s; let r = memo.get(s); if (r === undefined) { r = s.replace(re, (t, a, n) => a + mapa.get(n)); if (memo.size > 4000) memo.clear(); memo.set(s, r); } return r; };
    }
    const nomes = (s) => { try { const P = atual(); return P ? P.troca(s) : s; } catch (e) { return s; } };
    // (8.1.4) o nome de uma pessoa da rua ou da torcida no país do clube (sempre o mesmo para o mesmo nome): 'Seu Jair' vira 'Herr Uwe'
    function local(nome, fem) {
      const P = atual(); if (!P || !P.fora || !nome) return nome; const m = /^(Seu|Tio|Dona|Tia) (.+)$/.exec(nome), G = GENTE[P.pais], L = fem ? G.f : G.m, n = L[sem(P.k + '|' + nome) % L.length];
      return m ? HONRA[P.pais][fem ? 1 : 0] + ' ' + n : n;
    }
    const marca = (k) => { const P = atual(); return P && P.fora ? MARCAS[P.pais][k] : null; };

    // ---------------------------------------------------------------- as placas: o texto que saiu do T() volta para a língua do país
    function anotar(s, chave) { if (L.placas && typeof s === 'string') L.placas.set(s, chave); }
    function placa(s) {
      const P = atual(); if (!P || !P.fora || !L.placas) return s; const lx = LING_X[P.pais] || 0;
      if (PLACAS_X[s]) return PLACAS_X[s][lx]; if (/^Pista \d/.test(s)) return s.replace('Pista', PISTA[lx]);
      if (L.lugar === 'mtCassino' && (s === 'SORTE' || s === 'GRANDE')) { const w = MARCAS[P.pais].cas.toUpperCase().split(' '); return w.length < 2 ? (s === 'SORTE' ? w[0].slice(0, 6) : w[0].slice(6)) : s === 'GRANDE' ? w[w.length - 1] : w.slice(0, -1).join(' '); }   // o letreiro do cassino tem duas linhas
      if (L.lugar === 'mtLazer' && s === 'TÊNIS') return lx ? 'TENNIS' : 'TENIS';
      const chave = L.placas.get(s) || (PLACAS_DE[s] ? s : null); let r = s;
      if (chave) { if (P.pais === 'DE') r = PLACAS_DE[chave] || s; else { const q = typeof I18N !== 'undefined' ? I18N[chave] : null; r = (q && q[LINGUA[P.pais]]) || s; } }
      return P.troca(r);
    }

    // ---------------------------------------------------------------- a sala começa: a tinta do lugar e as placas anotadas
    const variante = (nome) => { const M = C.M; return nome === 'mtLoja' ? 'mtLoja/' + (M.lojaVar || 'ger') : nome === 'mtSalao' ? 'mtSalao/' + (M.salaoVar || 'sal') : nome === 'mtRest' ? 'mtRest/' + (C.varRest ? C.varRest() : 'bra') : nome; };
    function comecar(nome) {
      L.lugar = ''; L.tinta = L.tintaV = L.tintaP = L.placas = null; const P = atual(); if (!P || nome === 'mtMapa' || nome === 'mtCasa' || nome === 'mtCT') return;
      L.lugar = variante(nome); L.falou = {}; if (P.fora) L.placas = new Map();
      const A = ANC[L.lugar]; if (P.E && A) { const n = (A.n | 0) + (P.sem % 4); L.tinta = L.tintaV = criarTinta(P.E, n, A.g); L.tintaP = criarTinta(P.E, n, Object.assign({}, A.g, A.p)); }
    }
    function terminar() { L.tinta = L.tintaP = L.placas = null; }
    const cor = (c) => (L.tinta ? L.tinta(c) : c);
    const corV = (c) => (L.tintaV ? L.tintaV(c) : c);                    // (vale a visita inteira: a roupa de quem é criado depois da obra)
    const corNoite = (c) => (L.tintaP ? L.tintaP(c) : c);                // (o piso também: é a cor antes de escurecer com a noite)
    const feita = (c) => { if (L.tinta) { L.tinta.feita(c); L.tintaP.feita(c); } return c; };
    // o desenho de uma placa ou de um piso: toda cor passa pela tinta enquanto ele é pintado
    // a letra de uma placa: se a cor trocada ficou parecida demais com o fundo, ela vira clara ou escura (o fundo é o último retângulo grande pintado)
    const lum = (c) => { const v = rgb(c).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722; };
    function letra(g, c) {
      if (!L.tinta || !g._fundo || hexN(c) < 0 || hexN(g._fundo) < 0) return c; const f = lum(g._fundo), r = (x) => { const l = lum(x); return (Math.max(l, f) + 0.05) / (Math.min(l, f) + 0.05); };
      if (r(L.tinta(c)) >= 3) return c; return feita(r('#f6f2e8') > r('#16181c') ? '#f6f2e8' : '#16181c');
    }
    function pintar(g, fn, ehPiso, area) {
      const f0 = ehPiso ? L.tintaP : L.tinta; if (!f0) { fn(); return; }
      // o piso muito claro estourava com as luzes da sala (virava branco puro): ele para num tom de pedra clara
      const f = !ehPiso ? f0 : (c) => { const r = f0(c), v = hexN(r) < 0 ? null : rgb(r), l = v ? v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11 : 0; return l > 188 && (v[0] - v[2] < 90) ? hx(v.map((x) => x * 188 / l)) : r; };
      const troca = (n) => { const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, n); if (d && d.set) Object.defineProperty(g, n, { configurable: true, get() { return d.get.call(g); }, set(c) { d.set.call(g, typeof c === 'string' ? f(c) : c); } }); };
      const fr = CanvasRenderingContext2D.prototype.fillRect; g._fundo = null; if (area) g.fillRect = function (x, y, w, h) { if (w * h >= area * 0.35) g._fundo = g.fillStyle; fr.call(g, x, y, w, h); };
      try { troca('fillStyle'); troca('strokeStyle'); fn(); } finally { delete g.fillStyle; delete g.strokeStyle; delete g.fillRect; g._fundo = null; }
    }

    // ---------------------------------------------------------------- quem atende: outra pessoa por país e por clube (o papel e o gênero ficam)
    // a semente de quem é criado depois (o tatuador na maca, o garçom, a cabeleireira): a mesma pessoa a cada visita, outra a cada clube
    const semente = (s, id) => { const P = atual(); return P && L.lugar ? 1000 + (sem(P.k + '|' + L.lugar + '|' + id + '|' + (s | 0)) % 8000) : s; };
    function pessoa(o) {
      const P = atual(); if (!P || !L.lugar || !o || o.par || o.ap) return o;
      const q = Object.assign({}, o, { seed: semente(o.seed, o.id) });
      if (L.tinta && o.cores) q.cores = o.cores.map(cor); return q;
    }

    // ---------------------------------------------------------------- espelhar e mexer (no fim da obra)
    const NEG = { x: 1, ax: 1, px: 1, tx: 1, cx: 1, fx: 1, gx: 1 }, tri = (v) => typeof v === 'number';
    const pular = (v) => v.isObject3D || v.isMaterial || v.isTexture || v.isBufferGeometry || (typeof HTMLElement !== 'undefined' && v instanceof HTMLElement);
    function virar(v, vis) {
      if (!v || typeof v !== 'object' || vis.has(v) || pular(v)) return; vis.add(v);
      if (Array.isArray(v)) { if (v.length === 2 && tri(v[0]) && tri(v[1])) v[0] = -v[0]; else for (const q of v) virar(q, vis); return; }
      if (tri(v.x0) && tri(v.x1)) { const a = v.x0; v.x0 = -v.x1; v.x1 = -a; }
      for (const k of Object.keys(v)) { const q = v[k]; if (tri(q)) { if (NEG[k]) v[k] = -q; else if (k === 'yaw') v[k] = Math.PI - q; } else if (q && typeof q === 'object') virar(q, vis); }
    }
    function refletir(p, n, c) { for (let i = 0; i < p.length; i += 9) { for (const a of [p, n]) { for (let j = 0; j < 9; j += 3) a[i + j] = -a[i + j]; for (let j = 0; j < 3; j++) { const t = a[i + 3 + j]; a[i + 3 + j] = a[i + 6 + j]; a[i + 6 + j] = t; } } if (c) for (let j = 0; j < 3; j++) { const t = c[i + 3 + j]; c[i + 3 + j] = c[i + 6 + j]; c[i + 6 + j] = t; } } }
    const CAMPOS = ['col', 'colJog', 'pisos', 'assentos', 'mtAcoes', 'mtNpcs', 'mtRoupas', 'mtSalao', 'mtEst', 'mtEsp', 'mtFluxo', 'mtRestN', 'mtAcad'];
    // a frente e a direita da tela de uma câmera que olha para um ponto, e quanto o alvo dela foge desse ponto em cada direção
    const eixosCam = (c, p) => { const x = p.x - c.px, z = p.z - c.pz, n = Math.hypot(x, z) || 1; return { fx: x / n, fz: z / n, rx: -z / n, rz: x / n }; };
    const desvioCam = (c, p) => { const q = eixosCam(c, p), x = c.tx - p.x, z = c.tz - p.z; return [x * q.rx + z * q.rz, x * q.fx + z * q.fz]; };
    function espelhar(B) {
      const R = B.R, vis = new Set(); refletir(B.Gc.p, B.Gc.n, B.Gc.c);
      for (const o of B.atlas) { o.x = -o.x; o.ry = -(o.ry || 0); }
      // a câmera do provador não espelha, só anda junto: o painel da loja ocupa sempre o mesmo lado da tela e quem prova tem de aparecer do outro
      const ms = R.mtSalao, cs = ms && ms.cam && ms.cadeira ? desvioCam(ms.cam, ms.cadeira) : null, mr = R.mtRoupas, cr = mr && mr.cam && mr.mostra ? [mr.cam.px - mr.mostra.x, mr.cam.tx - mr.mostra.x] : null;
      for (const k of CAMPOS) if (R[k]) virar(R[k], vis);
      if (cs) { const q = eixosCam(ms.cam, ms.cadeira); ms.cam.tx = ms.cadeira.x + q.rx * cs[0] + q.fx * cs[1]; ms.cam.tz = ms.cadeira.z + q.rz * cs[0] + q.fz * cs[1]; }   // no salão, o alvo fica à direita de quem está na cadeira (a direita da tela), nos dois lados
      if (cr) { mr.cam.px = mr.mostra.x + cr[0]; mr.cam.tx = mr.mostra.x + cr[1]; }
      for (const o of R.ocl || []) if (o.b) { const a = o.b.x0; o.b.x0 = -o.b.x1; o.b.x1 = -a; }
      for (const m of B.grupo.children) {
        if (m.isMesh && m.geometry && m.geometry.type === 'PlaneGeometry') continue; m.position.x = -m.position.x; m.rotation.y = -m.rotation.y;
        m.traverse((q) => { if (!q.isMesh || !q.geometry || q.geometry.index || !q.geometry.attributes.normal) return; const g = B.guardar(q.geometry.clone()), at = g.attributes; refletir(at.position.array, at.normal.array, at.color ? at.color.array : null); if (at.uv) { const u = at.uv.array; for (let i = 0; i < u.length; i += 6) for (let j = 0; j < 2; j++) { const t = u[i + 2 + j]; u[i + 2 + j] = u[i + 4 + j]; u[i + 4 + j] = t; } } q.geometry = g; if (q !== m) { q.position.x = -q.position.x; q.rotation.y = -q.rotation.y; } });
      }
      R.espelho = true;
    }
    function mexer(B, lista) {
      const R = B.R, acha = (x, z) => { for (const q of lista) if (x >= q[0] && x <= q[1] && z >= q[2] && z <= q[3]) return q; return null; }, p = B.Gc.p;
      for (let i = 0; i < p.length; i += 9) { const q = acha(p[i], p[i + 2]); if (!q || acha(p[i + 3], p[i + 5]) !== q || acha(p[i + 6], p[i + 8]) !== q) continue; for (let j = 0; j < 9; j += 3) { p[i + j] += q[4]; p[i + j + 2] += q[5]; } }
      for (const o of B.atlas) { const q = acha(o.x, o.z); if (q) { o.x += q[4]; o.z += q[5]; } }
      const vis = new Set();
      const anda = (v) => {
        if (!v || typeof v !== 'object' || vis.has(v) || pular(v)) return; vis.add(v); let q = null;
        if (Array.isArray(v)) { if (v.length === 2 && tri(v[0]) && tri(v[1])) { q = acha(v[0], v[1]); if (q) { v[0] += q[4]; v[1] += q[5]; } } else v.forEach(anda); return; }
        if (tri(v.x0) && tri(v.x1) && tri(v.z0) && tri(v.z1)) { q = acha((v.x0 + v.x1) / 2, (v.z0 + v.z1) / 2); if (q) { v.x0 += q[4]; v.x1 += q[4]; v.z0 += q[5]; v.z1 += q[5]; } }
        if (tri(v.x) && tri(v.z)) { q = acha(v.x, v.z); if (q) { v.x += q[4]; v.z += q[5]; if (v.guidao) v.guidao.z += q[5]; } }
        if (tri(v.ax) && tri(v.az)) { const u = acha(v.ax, v.az); if (u) { v.ax += u[4]; v.az += u[5]; } }
        if (tri(v.tx) && tri(v.tz)) { const u = acha(v.tx, v.tz); if (u) { v.tx += u[4]; v.tz += u[5]; if (tri(v.px)) { v.px += u[4]; v.pz += u[5]; } } }
        for (const k of Object.keys(v)) if (k !== 'guidao' && v[k] && typeof v[k] === 'object') anda(v[k]);
      };
      for (const k of CAMPOS) if (R[k]) anda(R[k]);
      for (const m of B.grupo.children) { if (m.isLight || (m.isMesh && m.geometry && m.geometry.type === 'PlaneGeometry')) continue; const q = acha(m.position.x, m.position.z); if (q && (m.position.x || m.position.z)) { m.position.x += q[4]; m.position.z += q[5]; } }
    }

    // ---------------------------------------------------------------- os lugares livres (o quadro na parede e o objeto no canto)
    //   caixas: o que já foi construído, uma caixa por triângulo (só na construção da sala)
    function caixas(B) {
      const p = B.Gc.p, l = []; for (let i = 0; i < p.length; i += 9) { const b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; for (let j = i; j < i + 9; j += 3) { b[0] = Math.min(b[0], p[j]); b[1] = Math.max(b[1], p[j]); b[2] = Math.min(b[2], p[j + 1]); b[3] = Math.max(b[3], p[j + 1]); b[4] = Math.min(b[4], p[j + 2]); b[5] = Math.max(b[5], p[j + 2]); } l.push(b); } return l;
    }
    const bate = (l, x0, x1, y0, y1, z0, z1) => { for (const b of l) if (b[0] < x1 && b[1] > x0 && b[2] < y1 && b[3] > y0 && b[4] < z1 && b[5] > z0) return true; return false; };
    function paredeLivre(B, cx, w, h, usados, rnd) {
      const op = [], m = 0.1;
      for (const lado of ['N', 'O', 'L']) {
        const a = lado === 'N' ? B.x0 : B.z0, b = lado === 'N' ? B.x1 : B.z1 - 1.2;
        for (let c = a + w / 2 + 0.3; c <= b - w / 2 - 0.3; c += 0.2) for (const y of [1.75, 2.0, 2.3]) {
          if (y + h / 2 > B.H - 0.22) continue; const y0 = y - h / 2 - m, y1 = y + h / 2 + m, c0 = c - w / 2 - m, c1 = c + w / 2 + m, pr = 0.42;
          const v = lado === 'N' ? [c0, c1, y0, y1, B.z0 + 0.034, B.z0 + pr] : lado === 'O' ? [B.x0 + 0.034, B.x0 + pr, y0, y1, c0, c1] : [B.x1 - pr, B.x1 - 0.034, y0, y1, c0, c1];
          if (bate(cx, ...v)) continue; const px = lado === 'N' ? c : lado === 'O' ? B.x0 : B.x1, pz = lado === 'N' ? B.z0 : c;
          if (B.atlas.some((o) => o.plano !== 'h' && Math.abs(o.y - y) < (o.h + h) / 2 + m && (lado === 'N' ? Math.abs(o.z - B.z0) < 0.5 && Math.abs(o.x - c) < (o.w + w) / 2 + m : Math.abs(o.x - px) < 0.5 && Math.abs(o.z - c) < (o.w + w) / 2 + m))) continue;
          if (usados.some((u) => Math.hypot(u[0] - px, u[1] - pz) < 2.4)) continue; op.push([lado, c, y, px, pz]);
        }
      }
      return op.length ? op[Math.floor(rnd() * op.length)] : null;
    }
    // os pontos que precisam ficar livres: ações, gente, assentos, pontos dos clientes, a porta
    function pontosDe(R) {
      const l = [], vis = new Set(); const anda = (v) => { if (!v || typeof v !== 'object' || vis.has(v) || pular(v)) return; vis.add(v); if (Array.isArray(v)) { if (v.length === 2 && tri(v[0]) && tri(v[1])) l.push([v[0], v[1]]); else v.forEach(anda); return; } if (tri(v.x) && tri(v.z)) l.push([v.x, v.z]); if (tri(v.ax) && tri(v.az)) l.push([v.ax, v.az]); for (const k of Object.keys(v)) if (v[k] && typeof v[k] === 'object') anda(v[k]); };
      for (const k of ['assentos', 'mtAcoes', 'mtNpcs', 'mtRoupas', 'mtSalao', 'mtEst', 'mtEsp', 'mtFluxo', 'mtRestN', 'mtAcad', 'entrada', 'saida']) if (R[k]) anda(R[k]); return l;
    }
    function chaoLivre(B, cx, O, pts, usados, rnd) {
      const op = [], R = B.R;
      for (const lado of ['N', 'O', 'L']) {
        const w = lado === 'N' ? O.w : O.d, d = lado === 'N' ? O.d : O.w, a = lado === 'N' ? B.x0 + w / 2 + 0.12 : B.z0 + d / 2 + 0.12, b = lado === 'N' ? B.x1 - w / 2 - 0.12 : B.z1 - d / 2 - 0.5;
        for (let c = a; c <= b; c += 0.2) {
          const x = lado === 'N' ? c : lado === 'O' ? B.x0 + w / 2 + 0.08 : B.x1 - w / 2 - 0.08, z = lado === 'N' ? B.z0 + d / 2 + 0.08 : c, x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
          if (bate(cx, x0 - 0.02, x1 + 0.02, 0.05, O.h, Math.max(z0 - 0.02, B.z0 + 0.034), z1 + 0.02) && bate(cx, Math.max(x0, B.x0 + 0.034), Math.min(x1, B.x1 - 0.034), 0.11, O.h, Math.max(z0, B.z0 + 0.034), z1)) continue;
          let ruim = false; for (const q of R.col) { const gx = Math.max(q.x0 - x1, x0 - q.x1), gz = Math.max(q.z0 - z1, z0 - q.z1), g = gx > 0 && gz > 0 ? Math.hypot(gx, gz) : Math.max(gx, gz); if ((gx < 0 && gz < 0) || (g > (lado === 'N' ? (gx > 0 ? 0.3 : 0.02) : (gz > 0 ? 0.3 : 0.02)) && g < 0.95)) { ruim = true; break; } }
          if (ruim) continue; for (const [px, pz] of pts) if (px > x0 - 0.6 && px < x1 + 0.6 && pz > z0 - 0.6 && pz < z1 + 0.6) { ruim = true; break; } if (ruim) continue;
          if (B.atlas.some((o) => o.plano !== 'h' && o.y - o.h / 2 < O.h && (lado === 'N' ? Math.abs(o.z - B.z0) < 0.5 && Math.abs(o.x - x) < (o.w + w) / 2 : Math.abs(o.x - x) < 0.6 && Math.abs(o.z - z) < (o.w + d) / 2))) continue;
          if (usados.some((u) => Math.hypot(u[0] - x, u[1] - z) < 1.7)) continue; op.push([lado, x, z]);
        }
      }
      return op.length ? op[Math.floor(rnd() * op.length)] : null;
    }
    function decorar(B, P) {
      const l = OBJETOS[P.est], q = CARTAZES[P.est]; L.nObj = L.nQd = 0; if (!l && !q) return;
      let a = sem(P.k + '|dec|' + L.lugar) || 1; const rnd = () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; }, k = C.K(), so = !!SO_COR[L.lugar], G = B.Gc;
      const antes = G._cor; if (G._corPura) G._cor = G._corPura;           // o objeto típico tem as cores dele, não as do estilo
      try {
        const grande = B.W * B.D > 200, usados = []; let cx = caixas(B);
        if (q) for (const i of embaralha(q.map((_, j) => j), a).slice(0, grande ? 4 : 3)) { const v = paredeLivre(B, cx, 0.92, 0.72, usados, rnd); if (!v) break; usados.push([v[3], v[4]]); const f = q[i]; L.nQd++;
          k.quadro(B, v[0], v[1], v[2], 0.92, 0.72, (g, w, h) => { const ex = w / 36, ey = h / 28; const r = (c, x, y, lw, lh) => pxl(g, c, x * ex, y * ey, lw * ex, lh * ey), d = (c, x, y, ra) => { for (let yy = -ra; yy <= ra; yy++) { const m = Math.round(Math.sqrt(Math.max(0, ra * ra - yy * yy))); r(c, x - m, y + yy, m * 2 + 1, 1); } }; f(r, d); }, { moldura: P.E ? P.E.me : '#3a2a20', ppm: 44 }).puro = true; }
        if (l && !so) { const pts = pontosDe(B.R), us = []; let n = grande ? 4 : 3; for (const i of embaralha(l.map((_, j) => j), a + 7)) { if (!n) break; const O = l[i], v = chaoLivre(B, cx, O, pts, us, rnd); if (!v) continue; n--; L.nObj++; us.push([v[1], v[2]]);
          const [lado, x, z] = v, mp = lado === 'N' ? (b, p) => [x + b, z + p] : lado === 'O' ? (b, p) => [x + p, z - b] : (b, p) => [x - p, z + b];
          O.f((w, h, d, c, b, y, p) => { const [X, Z] = mp(b, p); if (lado === 'N') G.box(w, h, d, c, X, y, Z); else G.box(d, h, w, c, X, y, Z); }, (r, y0, y1, c, b, p, nl) => { const [X, Z] = mp(b, p); k.prisma(B, X, Z, r, y0, y1, c, nl || 8); });
          B.bloq(x, z, lado === 'N' ? O.w : O.d, lado === 'N' ? O.d : O.w); } }
        // as fitas de bandeirinhas no alto da parede do fundo (nos lugares mais populares)
        const F = FITAS[P.est]; if (F && /mtRest\/bra|mtLoja\/str|mtSalao\/bar|mtEsporte|mtAcademia/.test(L.lugar)) { const n = Math.floor((B.W - 1) / 0.42); for (let i = 0; i < n; i++) { const x = B.x0 + 0.6 + i * 0.42, y = B.H - 0.12 - Math.abs(Math.sin(i / 6 * Math.PI)) * 0.08; G.box(0.2, 0.17, 0.012, F[i % F.length], x, y - 0.17, B.z0 + 0.07); G.box(0.42, 0.012, 0.012, '#e8e2d2', x, y, B.z0 + 0.07); } }
      } finally { G._cor = antes; }
    }
    // a arrumação deste lugar para este clube: bit 0 = trocar os grupos, bit 1 = espelhar
    function arrumacao(P) { if (P.arr != null) return P.arr & 3; return sem('arr|' + P.k + '|' + L.lugar) % 4; }
    function fechar(B) {
      const P = atual(); if (!P || !L.lugar) return; const so = !!SO_COR[L.lugar];
      try {
        const n = so ? 0 : arrumacao(P), lista = MEXER[L.lugar];
        if (lista && SEM_ESPELHO[L.lugar]) { const q = lista[(P.arr != null ? P.arr : sem('arr|' + P.k + '|' + L.lugar)) % (lista.length + 1) - 1]; if (q) mexer(B, q); } else if (lista && (n & 1)) mexer(B, lista[0]);
        if (!B.semDecor) decorar(B, P); if (!so && !SEM_ESPELHO[L.lugar] && (n & 2)) espelhar(B);
      } catch (e) { console.warn('[País] arrumação:', L.lugar, e); }
    }

    // ---------------------------------------------------------------- o mapa (metropole.js: montarMapa)
    function mapa() {
      const P = atual(), Q = P && MAPA[P.est]; if (!Q) return null;
      return Object.assign({ est: P.est, monumento: MONUMENTO[P.est] || null, ponto: (k) => { const a = ANC_PONTO[k]; return a && P.E ? criarTinta(P.E, ((ANC[a[0]] || {}).n | 0) + (P.sem % 4), a[1]) : null; } }, Q);
    }
    // ---------------------------------------------------------------- a língua de quem atende e dos clientes
    const ATENDE = /^(mtAt|mtRecep|mtMed|mtEnf|mtFarm|mtCant|lzRecep|bolAt|bolLan|csBar|csGui|csCaixa|csCrup|csCart|rtEnt|rtSushi|acFer)$/;
    const fx = (s) => { if (s.indexOf('|') >= 0) { const q = s.split('|'); s = typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F' ? q[1] || q[0] : q[0]; } return s; };
    function falar(id, txt) {
      const P = atual(); if (!P || !P.fora || !L.falou || L.falou[id] || !ATENDE.test(id) || typeof txt !== 'string') return txt;
      L.falou[id] = 1; const l = OI[P.pais], FM = window.FutebolJS._festasMetro, oi = (FM && FM.oi()) || fx(l[sem(P.k + id) % l.length]); return txt.indexOf(oi.trim()) === 0 ? txt : oi + txt;
    }
    const soltas = () => { const P = atual(); return (P && SOLTAS[P.pais]) || null; };   // (8.1.10) as frases do país (o falasSoltas.js escolhe quem fala e quando)
    return { soltas, atual, nomes, local, marca, placa, anotar, comecar, terminar, sair: () => { L.falou = null; L.lugar = ''; }, cor, corV, corNoite, feita, letra, pintar, pessoa, semente, fechar, obra: { caixas, pontosDe, chaoLivre }, falar, mapa, forcar: (o) => { L.forcado = o; cache = null; }, gente: () => { const P = atual(); return GENTE[P && P.fora ? P.pais : 'BR']; }, _L: L, _dados: { EST, MARCAS, GENTE, OBJETOS, CARTAZES, MEXER, OI, SOLTAS, MONUMENTO, MAPA, ANC } };
  }

  window.FutebolJS.registrarFase({ id: 'paisMetro', nome: 'Os lugares de cada país', nucleoMinimo: '8.0.4', iniciar: async () => {}, criar });
})();
