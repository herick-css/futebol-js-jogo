/* =====================================================================================================================
   torneios.js — OS MINI TORNEIOS DA HISTÓRIA: o TORNEIO DO SINTÉTICO (no sintético Doutor Bryan) e o TORNEIO DE FUTSAL (na quadra).
   - Registrado com FutebolJS.registrarFase({ id: 'torneios' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     A cidade (cidade.js) baixa em segundo plano e chama criar(api) (api = apiTorneios() da cidade).
   - A ORDEM DA HISTÓRIA:
       1) duas semanas depois do 1º racha no sintético, o João manda mensagem: vai ter um torneio e ele quer o jogador no time dele
          (a frase depende de como o jogador foi nos rachas). A inscrição é automática.
       2) acabou o torneio do sintético: o Biel chama para o torneio de futsal (mesmas regras). Pessoalmente, se o jogador estava no
          último jogo do time; senão por mensagem.
       3) acabou o torneio de futsal: o Rafa (que joga no time do Biel) chama para o campeonato de várzea do Peladão FC (varzea.js),
          também com a inscrição automática.
       Quem não jogou nenhum jogo recebe os convites por mensagem ("o João me passou seu número").
   - O TORNEIO: 10 times, todos contra todos (9 rodadas), os 4 melhores vão para a semifinal (1º x 4º, 2º x 3º), os vencedores fazem a
     final e os perdedores, a disputa do 3º lugar. 3 jogos por semana (sexta no horário do futebol, que nunca cai no trabalho; sábado e
     domingo à tarde). O nosso time é 3 estrelas; os outros vão de 1 a 5 (relativas a cada torneio).
     Prêmio do campeão: 300 fakes para o jogador no sintético; 350 por jogador no futsal (só para quem jogou pelo menos um jogo).
   - DIA DE JOGO: a torcida chega de 2 h a 1 h antes e fica em volta da grade; uns 45 min antes os dois times chegam pelo portão e
     aquecem lá dentro. De 1 h antes até meia hora depois, o portão leva para o jogo: (8.0.37) a abertura em cortes no próprio campo
     (o juiz chega, o jogador entra, os times aquecendo, o apito e a fila, ímpar ou par, cara ou coroa com a moeda caindo no chão), a
     pré-partida (o confronto e a tabela) e a partida de 5 minutos (1 h no relógio da cidade). Depois, quem chamou comenta o jogo, a
     tabela e o próximo jogo.
   - (8.0.37) LEVE: a torcida (metade dos lugares de antes) e os times são ATORES LEVES, fora de S.npcs, com um cérebro só (tickLeves);
     quem está parado na grade vira uma malha (congelar da cidade) e só pula junto com os outros nos momentos do jogo. Longe do campo,
     ninguém é posado. Ver "O DIA DE JOGO NO SINTÉTICO (E NA QUADRA), LEVE" mais abaixo.
   - (8.0.37) ATRASADO DEMAIS (meia hora depois do horário): o portão tranca (cadeado, colisão, aviso) e o jogo rola lá dentro sem ele,
     com o placar já sorteado (g.pre, o mesmo da mensagem); acabou, a torcida vai saindo, depois os jogadores, por último os fanáticos.
   - QUEM NÃO VAI: o time joga sem ele (simulado) e quem chamou manda mensagem (uma de 10 broncas), com o placar e o próximo jogo. Quem
     não foi a nenhum jogo da primeira fase é cortado das eliminatórias (se o time passar); se o time não passar, ele avisa também.
   - Todo jogo do torneio é missão no dia (textoMissoes da cidade chama missao()).
   - Salvo em historia.cidade.torneios = { sin, fut } (o estado de cada torneio).
   ===================================================================================================================== */
(() => {
  'use strict';
  const r1 = (v) => Math.round(v * 10) / 10;
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const rndDe = (sem) => (typeof sorteador === 'function' ? sorteador(sem) : (() => { let a = sem >>> 0 || 1; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })());
  const semDe = (txt) => (typeof sementeDe === 'function' ? sementeDe(txt) : [...String(txt)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261));
  const DIAS_SEM = 7, PRIMEIRO_CONVITE = 14;                               // o João manda a mensagem 2 semanas depois do 1º racha
  const VACILO = [                                                         // as broncas de quem chamou, quando o jogador falta
    'Pô, {0}, que vacilo! Você não apareceu no jogo...',
    'Ô {0}, cadê você? A gente te esperou até o último minuto!',
    'Vacilou, hein, {0}? O time inteiro perguntando de você.',
    'Sério, {0}? Sumiu bem no dia do jogo...',
    '{0}, isso não se faz! A gente contava com você hoje.',
    'Fala, {0}... ficou faltando você em campo. Vacilo!',
    'Poxa, {0}, nem um aviso? A gente jogou com um a menos.',
    '{0}, você deu um bolo no time inteiro! Que vacilo...',
    'Esperamos, esperamos... e nada de você, {0}. Vacilou feio.',
    'Ô {0}, compromisso é compromisso! Seu nome tá na lista do time.',
  ];

  // ============================================================================================ AS HABILIDADES (as mesmas contas da várzea)
  const HABS = ['defesa', 'desarme', 'forca', 'resistencia', 'recuperacao', 'velocidade', 'chute', 'efeito', 'passe', 'cruzamento', 'drible', 'dominio', 'cabeceio', 'finalizacao', 'goleiro'];
  const CONTA = {
    GK: { goleiro: 4, dominio: 1, passe: 1, forca: 1, defesa: 1, resistencia: 1 },
    DEF: { defesa: 2, desarme: 2, cabeceio: 1, forca: 1, velocidade: 1, resistencia: 1, passe: 1, dominio: 1 },
    MID: { passe: 2, drible: 1, dominio: 1, resistencia: 1, cruzamento: 1, defesa: 1, chute: 1, velocidade: 1 },
    FWD: { finalizacao: 2, chute: 1, velocidade: 1, drible: 1, dominio: 1, cabeceio: 1, efeito: 1, forca: 1 },
  };
  const VIES = {
    GK: { goleiro: 2, defesa: 0, drible: -2, finalizacao: -3, chute: -1, cabeceio: -1 },
    DEF: { defesa: 1, desarme: 1, cabeceio: 1, finalizacao: -1, drible: -1, goleiro: -5 },
    MID: { passe: 1, drible: 1, resistencia: 1, goleiro: -5 },
    FWD: { finalizacao: 1, chute: 1, velocidade: 1, defesa: -1, desarme: -1, goleiro: -5 },
  };
  function mediaPos(hab, pos) { const W = CONTA[pos] || CONTA.MID; let s = 0, n = 0; for (const k in W) { s += (hab[k] != null ? hab[k] : 5) * W[k]; n += W[k]; } return s / n; }
  function gerarHab(alvo, pos, sem, extra) {
    const r = rndDe(sem), V = VIES[pos] || {}, h = {};
    for (const n of HABS) h[n] = alvo + (V[n] || 0) * 0.8 + (r() - 0.5) * 2.2;
    if (extra) for (const n in extra) h[n] += extra[n];
    for (let it = 0; it < 3; it++) { const m = mediaPos(h, pos), dlt = alvo - m; for (const n of HABS) h[n] = clampN(h[n] + dlt, 1, 10); }
    for (const n of HABS) h[n] = r1(h[n]);
    return h;
  }
  // os lugares de cada formação com 5 na linha (o society e o futsal da história são 6 x 6), na ordem do motor
  const papeisDa = (formacao) => (typeof montarFormacao === 'function' ? montarFormacao(formacao, 5).map((s) => s.role) : ['GK', 'DEF', 'DEF', 'MID', 'MID', 'FWD']);
  const nomeFormacao = (formacao) => { const p = papeisDa(formacao).slice(1); return ['DEF', 'MID', 'FWD'].map((x) => p.filter((y) => y === x).length).filter(Boolean).join('-'); };

  // ============================================================================================ OS TIMES
  //   est: as estrelas (relativas a cada torneio; o nosso é 3). setores: a média de cada setor na régua da história (3 = 30, 6 = 60).
  //   elenco: os 6 titulares na ordem dos lugares da formação (o nosso time tem 5: o jogador entra no lugar da posição dele) e os reservas.
  //   ap: rosto fixo de quem já existe na cidade ('joao', 'caio', 'julia', 'biel' ou a semente do apFixa). 'Nome:F' = mulher.
  const U = (camisa, listra, gola, calcao, meia, sola, goleiro) => [camisa, listra, gola, calcao, meia, sola, goleiro];
  const DEF = {
    sin: {
      id: 'sin', campo: 'society', nome: 'Torneio do Sintético', titulo: 'TORNEIO DO SINTÉTICO', nosso: 'joao', premio: 300, porJogador: false, hFds: 16, quem: 'joao', nomeQuem: 'João',
      times: [
        { k: 'joao', nome: 'Time do João', sigla: 'JOÃ', tecnico: 'Caio', est: 3, setores: { gk: 4.4, def: 4.5, mid: 4.6, fwd: 4.5 }, formacao: '4-4-2', tatica: 'tikitaka',
          nota: 'A turma do racha: todo mundo se conhece e joga junto. Ninguém é craque, mas ninguém some no jogo.',
          uni: U('#f2c230', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#111111', '#2a72d6'), uni2: U('#3a64b8', '#f2f2ee', '#1f3a73', '#f2f2ee', '#3a64b8', '#f2f2ee', '#1f9e5c'),
          elenco: [{ n: 'Tiago', ap: 4141 }, { n: 'João', ap: 'joao' }, { n: 'Rafa', ap: 6161 }, { n: 'Carol:F', ap: 5151 }, { n: 'Bruno', ap: 4747 }, 'Pedrinho', 'Nina:F', 'Leandro', 'Gabi:F'] },
        { k: 'caio', nome: 'Time do Caio', sigla: 'CAI', tecnico: 'Seu Odair', est: 4, setores: { gk: 4.6, def: 4.8, mid: 5.0, fwd: 5.2 }, formacao: '4-3-3', tatica: 'tikitaka',
          nota: 'O time do outro lado do racha. A Júlia é a melhor jogadora do torneio e o Caio organiza tudo em campo.', forte: 'fwd',
          uni: U('#3a64b8', '#f2f2ee', '#1f3a73', '#f2f2ee', '#3a64b8', '#f2f2ee', '#1f9e5c'), uni2: U('#f2f2ee', '#3a64b8', '#3a64b8', '#3a64b8', '#f2f2ee', '#3a64b8', '#1f9e5c'),
          elenco: [{ n: 'Marcos', ap: 8181 }, { n: 'Caio', ap: 'caio' }, { n: 'Júlia:F', ap: 'julia' }, { n: 'Dani:F', ap: 9191 }, { n: 'Vitinho', ap: 3131 }, { n: 'Lia:F', ap: 9797 }, 'Dudu', 'Bela:F', 'Fabinho', 'Cris'] },
        { k: 'resenha', nome: 'Resenha FC', sigla: 'RES', tecnico: 'Tio Juvenal', est: 5, setores: { gk: 5.4, def: 5.6, mid: 5.9, fwd: 6.0 }, formacao: '4-3-3', tatica: 'falso9',
          nota: 'O favorito: ganhou os três últimos torneios do bairro. Toca rápido e finaliza de qualquer lugar.', forte: 'fwd',
          uni: U('#c8352b', '#f2c230', '#f2c230', '#1c1c1f', '#c8352b', '#111111', '#2a72d6'), uni2: U('#1c1c1f', '#c8352b', '#c8352b', '#1c1c1f', '#1c1c1f', '#c8352b', '#2a72d6'),
          elenco: ['Zeca', 'Lucão', 'Mineiro', 'Tetê:F', 'Baiano', 'Pirulito', 'Jajá', 'Nico', 'Tuca', 'Bia Lopes:F'] },
        { k: 'rolo', nome: 'Rolo Compressor', sigla: 'ROL', tecnico: 'Dona Matilde', est: 5, setores: { gk: 5.6, def: 6.0, mid: 5.2, fwd: 5.4 }, formacao: '5-3-2', tatica: 'retranca',
          nota: 'Marca em cima o jogo inteiro e quase não toma gol. Quem faz gol neles merece aplauso.', forte: 'def',
          uni: U('#3a3a40', '#e8742a', '#e8742a', '#3a3a40', '#3a3a40', '#e8742a', '#1f9e5c'), uni2: U('#e8742a', '#3a3a40', '#3a3a40', '#e8742a', '#e8742a', '#3a3a40', '#1f9e5c'),
          elenco: ['Trator', 'Pilão', 'Bigode', 'Rodo', 'Socó', 'Ranger', 'Pá', 'Marreta', 'Cinzel', 'Rosa:F'] },
        { k: 'posto', nome: 'Galera do Posto', sigla: 'GDP', tecnico: 'Seu Arlindo', est: 4, setores: { gk: 5.0, def: 5.2, mid: 4.8, fwd: 4.9 }, formacao: '4-4-2', tatica: 'contra',
          nota: 'Os frentistas do posto da avenida. Fecham bem atrás e saem rápido no contra-ataque.', forte: 'def',
          uni: U('#1f7a4d', '#f2c230', '#f2c230', '#1f7a4d', '#1f7a4d', '#f2c230', '#c8352b'), uni2: U('#f2c230', '#1f7a4d', '#1f7a4d', '#f2c230', '#f2c230', '#1f7a4d', '#c8352b'),
          elenco: ['Gasolina', 'Calibre', 'Bomba', 'Flanela', 'Óleo', 'Pneuzinho', 'Vela', 'Turbo', 'Escapamento', 'Filtro'] },
        { k: 'tabelinha', nome: 'Tabelinha EC', sigla: 'TAB', tecnico: 'Professor Ivo', est: 3, setores: { gk: 4.3, def: 4.3, mid: 4.9, fwd: 4.4 }, formacao: '3-5-2', tatica: 'tikitaka',
          nota: 'Gosta de tocar a bola de pé em pé. O meio-campo é bom; atrás, sofre com quem é rápido.', forte: 'mid', fraco: 'def',
          uni: U('#7a4fb0', '#f2f2ee', '#f2f2ee', '#f2f2ee', '#7a4fb0', '#f2f2ee', '#f2c230'), uni2: U('#f2f2ee', '#7a4fb0', '#7a4fb0', '#7a4fb0', '#f2f2ee', '#7a4fb0', '#f2c230'),
          elenco: ['Toquinho', 'Lençol', 'Tabela', 'Letinha:F', 'Passinho', 'Pivô', 'Chapéu', 'Rolinho', 'Grampo', 'Nanda:F'] },
        { k: 'quinta', nome: 'Pelada de Quinta', sigla: 'PDQ', tecnico: 'Seu Gervásio', est: 2, setores: { gk: 3.8, def: 3.9, mid: 4.0, fwd: 4.3 }, formacao: '4-4-2', tatica: 'aerea',
          nota: 'A pelada dos amigos que jogam toda quinta. Muita vontade, pouco fôlego no fim do jogo.', fraco: 'gk',
          uni: U('#f2f2ee', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#f2f2ee', '#1c1c1f', '#e8742a'), uni2: U('#1c1c1f', '#f2f2ee', '#f2f2ee', '#f2f2ee', '#1c1c1f', '#f2f2ee', '#e8742a'),
          elenco: ['Careca', 'Tonhão', 'Fofão', 'Zé Quinta', 'Barriga', 'Fôlego', 'Mochila', 'Cuca', 'Sardinha', 'Lila:F'] },
        { k: 'furada', nome: 'Chuteira Furada', sigla: 'CHF', tecnico: 'Tia Neide', est: 2, setores: { gk: 4.0, def: 3.7, mid: 3.9, fwd: 4.1 }, formacao: '4-3-3', tatica: 'contra',
          nota: 'Time novo, cheio de garotos. Corre muito, mas erra bastante passe e deixa espaço atrás.', fraco: 'def',
          uni: U('#3fa7d6', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#3fa7d6', '#1c1c1f', '#f2c230'), uni2: U('#1c1c1f', '#3fa7d6', '#3fa7d6', '#3fa7d6', '#1c1c1f', '#3fa7d6', '#f2c230'),
          elenco: ['Remendo', 'Cadarço', 'Trava', 'Sola', 'Linguinha', 'Biqueira', 'Meião', 'Palmilha', 'Fivela', 'Dora:F'] },
        { k: 'unidos', nome: 'Unidos do Bairro', sigla: 'UDB', tecnico: 'Seu Lauro', est: 1, setores: { gk: 3.6, def: 3.2, mid: 3.4, fwd: 3.3 }, formacao: '5-3-2', tatica: 'retranca',
          nota: 'Montado de última hora com quem apareceu. Fica todo mundo atrás e torce para o tempo passar.', fraco: 'fwd',
          uni: U('#8c9199', '#c8352b', '#c8352b', '#2a2e36', '#8c9199', '#c8352b', '#1f7a4d'), uni2: U('#c8352b', '#8c9199', '#8c9199', '#8c9199', '#c8352b', '#8c9199', '#1f7a4d'),
          elenco: ['Vizinho', 'Portão', 'Muro', 'Calçada', 'Esquina', 'Telhado', 'Varal', 'Quintal', 'Janela', 'Lurdinha:F'] },
        { k: 'cansados', nome: 'Os Cansados', sigla: 'CAN', tecnico: 'Seu Bené', est: 1, setores: { gk: 3.4, def: 3.3, mid: 3.2, fwd: 3.5 }, formacao: '4-4-2', tatica: 'retranca',
          nota: 'A turma mais velha do bairro. Experiência não falta; perna, sim.', fraco: 'mid',
          uni: U('#e8c27a', '#7a1f2b', '#7a1f2b', '#7a1f2b', '#e8c27a', '#7a1f2b', '#2a72d6'), uni2: U('#7a1f2b', '#e8c27a', '#e8c27a', '#e8c27a', '#7a1f2b', '#e8c27a', '#2a72d6'),
          elenco: ['Vovô', 'Joelho', 'Bengala', 'Coluna', 'Soneca', 'Pantufa', 'Chinelo', 'Rede', 'Cochilo', 'Dona Zica:F'] },
      ],
    },
    fut: {
      id: 'fut', campo: 'futsal', nome: 'Torneio de Futsal', titulo: 'TORNEIO DE FUTSAL', nosso: 'biel', premio: 350, porJogador: true, hFds: 15, quem: 'biel', nomeQuem: 'Biel',
      times: [
        { k: 'biel', nome: 'Time do Biel', sigla: 'BIE', tecnico: 'Biel', est: 3, setores: { gk: 4.5, def: 4.4, mid: 4.7, fwd: 4.5 }, formacao: '4-4-2', tatica: 'tikitaka',
          nota: 'A galera da quadra de terça e quinta. O Duda pega muito no gol e o Biel arma o jogo.',
          uni: U('#1f7a4d', '#f2f2ee', '#f2f2ee', '#1c1c1f', '#1f7a4d', '#111111', '#f2c230'), uni2: U('#f2f2ee', '#c8352b', '#c8352b', '#c8352b', '#f2f2ee', '#111111', '#2a72d6'),
          elenco: [{ n: 'Duda', ap: 2525 }, { n: 'Biel', ap: 'biel' }, { n: 'Léo', ap: 2121 }, { n: 'Bruna:F', ap: 2323 }, { n: 'Rafa', ap: 6161 }, { n: 'Kauã', ap: 2929 }, 'Paulinho', 'Ju:F', 'Breno'] },
        { k: 'quadra', nome: 'Galera da Quadra', sigla: 'QDR', tecnico: 'Dona Celeste', est: 3, setores: { gk: 4.4, def: 4.6, mid: 4.5, fwd: 4.3 }, formacao: '4-4-2', tatica: 'tikitaka',
          nota: 'Os rivais de sempre da quadra. Conhecem cada canto dela e marcam bem.', forte: 'def',
          uni: U('#f2f2ee', '#c8352b', '#c8352b', '#c8352b', '#f2f2ee', '#111111', '#2a72d6'), uni2: U('#c8352b', '#f2f2ee', '#f2f2ee', '#f2f2ee', '#c8352b', '#111111', '#2a72d6'),
          elenco: [{ n: 'Neto', ap: 3434 }, { n: 'Paty:F', ap: 3636 }, { n: 'Juninho', ap: 3838 }, { n: 'Rafinha', ap: 4040 }, { n: 'Gui', ap: 4242 }, { n: 'Mel:F', ap: 4646 }, 'Tico', 'Lalá:F', 'Beto', 'Caju'] },
        { k: 'salao', nome: 'Salão 10', sigla: 'S10', tecnico: 'Professor Wagner', est: 5, setores: { gk: 5.8, def: 5.5, mid: 5.9, fwd: 5.7 }, formacao: '4-3-3', tatica: 'tikitaka',
          nota: 'O time da escolinha de futsal: técnica de sobra e um goleiro que parece um paredão.', forte: 'gk',
          uni: U('#2a3f66', '#f2c230', '#f2c230', '#2a3f66', '#2a3f66', '#f2c230', '#e8742a'), uni2: U('#f2c230', '#2a3f66', '#2a3f66', '#f2c230', '#f2c230', '#2a3f66', '#e8742a'),
          elenco: ['Paredão', 'Falcãozinho', 'Ala', 'Fixo', 'Pivete', 'Riscado', 'Sola', 'Giro', 'Bico', 'Tati:F'] },
        { k: 'ginga', nome: 'Ginga Futsal', sigla: 'GIN', tecnico: 'Mestre Josué', est: 5, setores: { gk: 5.3, def: 5.4, mid: 6.0, fwd: 5.8 }, formacao: '3-5-2', tatica: 'falso9',
          nota: 'Drible, pedalada e caneta: joga bonito e não tem medo de arriscar.', forte: 'mid',
          uni: U('#e8742a', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#e8742a', '#1c1c1f', '#3fa7d6'), uni2: U('#1c1c1f', '#e8742a', '#e8742a', '#e8742a', '#1c1c1f', '#e8742a', '#3fa7d6'),
          elenco: ['Gingado', 'Pedalada', 'Caneta', 'Elástico', 'Firula', 'Lambreta', 'Rolinho', 'Chaleira', 'Malabar', 'Gigi:F'] },
        { k: 'pivo', nome: 'Pivô de Ouro', sigla: 'PVO', tecnico: 'Seu Aurélio', est: 4, setores: { gk: 4.8, def: 4.9, mid: 5.0, fwd: 5.4 }, formacao: '4-3-3', tatica: 'contra',
          nota: 'Joga para o pivô: bola nele, giro e chute. O ataque é o ponto forte.', forte: 'fwd',
          uni: U('#f2c230', '#7a4a2a', '#7a4a2a', '#7a4a2a', '#f2c230', '#7a4a2a', '#1f7a4d'), uni2: U('#7a4a2a', '#f2c230', '#f2c230', '#f2c230', '#7a4a2a', '#f2c230', '#1f7a4d'),
          elenco: ['Dourado', 'Pivozão', 'Ourinho', 'Medalha', 'Brilho', 'Quilate', 'Pepita', 'Garimpo', 'Lingote', 'Jade:F'] },
        { k: 'ligeiros', nome: 'Os Ligeiros', sigla: 'LIG', tecnico: 'Dona Fátima', est: 4, setores: { gk: 4.9, def: 5.1, mid: 5.2, fwd: 5.1 }, formacao: '4-4-2', tatica: 'contra', rapido: true,
          nota: 'Ninguém corre mais que eles. Se der espaço, é contra-ataque e gol.', forte: 'mid',
          uni: U('#3fa7d6', '#f2f2ee', '#f2f2ee', '#f2f2ee', '#3fa7d6', '#f2f2ee', '#c8352b'), uni2: U('#f2f2ee', '#3fa7d6', '#3fa7d6', '#3fa7d6', '#f2f2ee', '#3fa7d6', '#c8352b'),
          elenco: ['Foguete', 'Vento', 'Raio', 'Flecha', 'Corisco', 'Tufão', 'Pressa', 'Faísca', 'Bala', 'Lebre:F'] },
        { k: 'trave', nome: 'Trave Quadrada', sigla: 'TRQ', tecnico: 'Seu Nestor', est: 2, setores: { gk: 4.2, def: 4.0, mid: 3.8, fwd: 3.9 }, formacao: '5-3-2', tatica: 'retranca',
          nota: 'Joga fechado e aposta no goleiro. Quando sai para o ataque, quase não acerta o gol.', fraco: 'fwd',
          uni: U('#8e1f24', '#f2f2ee', '#f2f2ee', '#f2f2ee', '#8e1f24', '#f2f2ee', '#f2c230'), uni2: U('#f2f2ee', '#8e1f24', '#8e1f24', '#8e1f24', '#f2f2ee', '#8e1f24', '#f2c230'),
          elenco: ['Travessão', 'Esquadro', 'Baliza', 'Ângulo', 'Poste', 'Canto', 'Linha', 'Marca', 'Risco', 'Cida:F'] },
        { k: 'bolanope', nome: 'Bola no Pé', sigla: 'BNP', tecnico: 'Tio Rubens', est: 2, setores: { gk: 3.9, def: 3.8, mid: 4.1, fwd: 4.0 }, formacao: '4-4-2', tatica: 'tikitaka',
          nota: 'Time esforçado, sem ninguém que se destaque. Erra pouco, mas cria pouco também.',
          uni: U('#a6d13a', '#1c1c1f', '#1c1c1f', '#1c1c1f', '#a6d13a', '#1c1c1f', '#e8742a'), uni2: U('#1c1c1f', '#a6d13a', '#a6d13a', '#a6d13a', '#1c1c1f', '#a6d13a', '#e8742a'),
          elenco: ['Pezinho', 'Bolinha', 'Chute', 'Domínio', 'Passe', 'Toque', 'Peito', 'Coxa', 'Calcanhar', 'Luna:F'] },
        { k: 'rede', nome: 'Rede Furada', sigla: 'RDF', tecnico: 'Seu Vicente', est: 1, setores: { gk: 3.1, def: 3.4, mid: 3.6, fwd: 3.5 }, formacao: '4-3-3', tatica: 'aerea',
          nota: 'O goleiro é o ponto fraco: chute de longe neles costuma entrar.', fraco: 'gk',
          uni: U('#d95fa0', '#f2f2ee', '#f2f2ee', '#2a2e36', '#d95fa0', '#f2f2ee', '#1f7a4d'), uni2: U('#2a2e36', '#d95fa0', '#d95fa0', '#d95fa0', '#2a2e36', '#d95fa0', '#1f7a4d'),
          elenco: ['Peneira', 'Furinho', 'Buraco', 'Rasgo', 'Malha', 'Linha', 'Nó', 'Fio', 'Agulha', 'Tecelã:F'] },
        { k: 'chapeu', nome: 'Chapéu Seco', sigla: 'CHS', tecnico: 'Dona Aparecida', est: 1, setores: { gk: 3.3, def: 3.5, mid: 3.4, fwd: 3.2 }, formacao: '5-3-2', tatica: 'retranca',
          nota: 'Primeiro torneio deles. Muita disposição e pouca experiência de quadra.', fraco: 'fwd',
          uni: U('#c9d2e6', '#1c2340', '#1c2340', '#1c2340', '#c9d2e6', '#1c2340', '#c8352b'), uni2: U('#1c2340', '#c9d2e6', '#c9d2e6', '#c9d2e6', '#1c2340', '#c9d2e6', '#c8352b'),
          elenco: ['Aba', 'Boné', 'Palha', 'Cartola', 'Sombrero', 'Viseira', 'Touca', 'Gorro', 'Fita', 'Laurinha:F'] },
      ],
    },
  };
  for (const id in DEF) DEF[id].idx = Object.fromEntries(DEF[id].times.map((t, i) => [t.k, i]));
  const uniDe = (u) => ({ camisa: u[0], listra: u[1], gola: u[2], calcao: u[3], meia: u[4], sola: u[5], goleiro: u[6] });
  const coresDe = (u, gk) => [gk ? u[6] : u[0], u[3], u[1], u[4]];       // as cores da roupa de jogo dos bonecos da cidade (criarNPCFixo, roupa 7)

  // ============================================================================================ O MÓDULO NA CIDADE
  function criar(api) {
    const S = () => api.S();
    const M = { fila: [], tMsg: 4, lendo: false, cena: false, torc: { sin: [], fut: [] }, torcK: { sin: null, fut: null }, plano: { sin: null, fut: null }, aq: { sin: null, fut: null } };
    const dados = () => S().dados;
    const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
    const pk = (l) => l[Math.floor(Math.random() * l.length)];
    const fmt = (h) => api.fmtHora(h);
    const DIAS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
    const semanaDe = (dia) => ((dia - 1) % 7 + 7) % 7;
    const hAbs = (dia, h) => (dia - 1) * 24 + h;
    const agora = () => hAbs(dados().dia || 1, dados().hora || 0);
    const todos = () => { const d = dados(); return (d.torneios = d.torneios || {}); };
    const camp = (id) => { const T0 = todos(); return (T0[id] = T0[id] || { etapa: 'nada' }); };
    const posicaoJog = () => { const p = (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.posicaoHist) || 'FWD'; return ['GK', 'DEF', 'MID', 'FWD'].includes(p) ? p : 'FWD'; };
    const atribJog = () => { try { return api.atributosJogador(); } catch (e) { return {}; } };
    const mediaJog = () => r1(mediaPos(atribJog(), posicaoJog()));
    const nomeT = (D, i) => T(D.times[i].nome);
    const nossoI = (D) => D.idx[D.nosso];

    // ---------------------------------------------------------------- os elencos (com o rosto de quem já existe na cidade)
    const ELENCOS = {};
    function rostoDe(ap, nome, fem0) {
      try {
        if (ap === 'joao' && typeof HIST !== 'undefined') return Object.assign({}, HIST.joao, { barba: 0 });
        if (ap === 'caio') return Object.assign({}, api.AP_CAIO);
        if (ap === 'julia') return api.apJulia();
        if (ap === 'biel') return api.apBiel();
        if (typeof ap === 'number') return api.apFixa(ap, fem0 ? 'F' : 'M');
      } catch (e) { /* cai no gerador */ }
      return typeof gerarAparencia === 'function' ? gerarAparencia(semDe('tn|' + nome), fem0 ? 'F' : 'M') : {};
    }
    function elenco(D, t) {
      const ch = D.id + '|' + t.k; if (ELENCOS[ch]) return ELENCOS[ch];
      const pap = papeisDa(t.formacao), nosso = t.k === D.nosso, res = ['GK', 'DEF', 'MID', 'FWD'];
      let lista = pap;
      if (nosso) { const pos = posicaoJog(); let i = pap.indexOf(pos); if (i < 0) i = pap.indexOf('FWD'); lista = pap.filter((x, k) => k !== i); }
      lista = lista.concat(res);
      const r = rndDe(semDe('tn-time|' + D.id + '|' + t.k)), out = [], nTit = nosso ? 5 : 6;
      lista.forEach((pos, i) => {
        let e = t.elenco[i] || ('Jogador ' + (i + 1)); const txt = typeof e === 'string' ? e : e.n; let [nome, g] = txt.split(':');
        if (typeof MundoGenero !== 'undefined' && MundoGenero.fem() && g !== 'F') { nome = window.FemininoFJS.apelido(nome); g = 'F'; e = nome; }   // (8.23.0) os torneios femininos: quem chama monta o time e fica no banco
        const f = g === 'F';
        const set = pos === 'GK' ? t.setores.gk : pos === 'DEF' ? t.setores.def : pos === 'MID' ? t.setores.mid : t.setores.fwd;
        const titular = i < nTit, alvo = clampN(set + (r() - 0.5) * 0.8 - (titular ? 0 : 0.6), 1.5, 9.8);
        const sem = semDe('tn|' + D.id + '|' + t.k + '|' + nome);
        const j = Object.assign({ nome, genero: f ? 'F' : 'M', semente: sem, pos, titular, hab: gerarHab(alvo, pos, sem, t.rapido && pos !== 'GK' ? { velocidade: 1.5 } : null) }, rostoDe(typeof e === 'string' ? null : e.ap, nome, f));
        j.media = r1(mediaPos(j.hab, pos));
        if (typeof e !== 'string' && e.ap != null) j.rostoFixo = true;     // (8.1.5) quem já existe na cidade fica com o rosto dele
        out.push(typeof vestirVisual === 'function' ? vestirVisual(j) : j);
      });
      return (ELENCOS[ch] = out);
    }
    function titulares(D, t) {
      const pap = papeisDa(t.formacao), E = elenco(D, t);
      if (t.k !== D.nosso) return pap.map((pos, i) => ({ nome: E[i].nome, pos, media: E[i].media, ap: E[i] }));
      const pos = posicaoJog(); let iu = pap.indexOf(pos); if (iu < 0) iu = pap.indexOf('FWD');
      let k = 0; return pap.map((p, i) => (i === iu ? { nome: api.nomeJog(), pos: p, media: mediaJog(), voce: true } : { nome: E[k].nome, pos: p, media: E[k++].media, ap: E[k - 1] }));
    }
    function forcaTime(D, t) {
      const tt = titulares(D, t), m = tt.reduce((s, j) => s + j.media, 0) / tt.length;
      const set = (p) => { const l = tt.filter((j) => j.pos === p); return l.length ? l.reduce((s, j) => s + j.media, 0) / l.length : m; };
      return { media: r1(m), gk: r1(set('GK')), def: r1(set('DEF')), mid: r1(set('MID')), fwd: r1(set('FWD')) };
    }
    function timeMotor(D, t) {
      const fz = forcaTime(D, t), ap = typeof gerarAparencia === 'function' ? gerarAparencia(semDe('tn-tec|' + t.tecnico), /^(Dona|Tia) /.test(t.tecnico) ? 'F' : 'M') : {};
      if (t.tecnico === 'Caio' && typeof MundoGenero !== 'undefined' && MundoGenero.fem() && typeof HIST !== 'undefined') t = Object.assign({}, t, { tecnico: 'João' });   // (8.23.0) o João é quem comanda o time feminino dele
      const tecAp = t.tecnico === 'João' ? Object.assign({}, HIST.joao, { barba: 0 }) : t.tecnico === 'Biel' ? api.apBiel() : t.tecnico === 'Caio' ? api.AP_CAIO : ap;
      return {
        id: 'tn_' + D.id + '_' + t.k, nome: T(t.nome), sigla: t.sigla, forca: Math.round(fz.media * 10), popularidade: 0.2, formacao: t.formacao, tatica: t.tatica,
        uniforme: uniDe(t.uni), uniforme2: uniDe(t.uni2), tecnicoFixo: true,
        emblema: { forma: t.k === D.nosso ? 'escudo' : 'circulo', cor1: t.uni[0], cor2: t.uni[1], letras: t.sigla.slice(0, 2) },
        tecnico: { nome: t.tecnico, aparencia: { pele: tecAp.pele, cabelo: tecAp.cabelo, estilo: tecAp.estilo, roupa: t.uni[3] } },
        elenco: elenco(D, t).map((j) => Object.assign({}, j)),
      };
    }

    // ---------------------------------------------------------------- a tabela, as rodadas e a simulação
    function tabelaDeJogos(D) {
      const n = D.times.length, arr = D.times.map((t, i) => i), jogos = [];
      for (let r = 0; r < n - 1; r++) {
        for (let i = 0; i < n / 2; i++) { const a = arr[i], b = arr[n - 1 - i], casaA = (r + i) % 2 === 0; jogos.push({ r, c: casaA ? a : b, f: casaA ? b : a, gc: 0, gf: 0, feito: false }); }
        arr.splice(1, 0, arr.pop());
      }
      return jogos;
    }
    // sexta, sábado e domingo de cada semana; sexta no horário do futebol de quem trabalha (fora do turno), sábado e domingo à tarde
    //   (9.6.2) C.rem = { rodada: { dia, hora, de } }: a rodada de futsal que a chuva adiou (de = o dia em que choveu). As rodadas da fase de grupos podem sair da ordem; a semifinal e a final, nunca
    const diaDa = (C, k) => (C.rem && C.rem[k] ? C.rem[k].dia : C.d0 + Math.floor(k / 3) * 7 + (k % 3));
    const horaDa = (C, k, D) => (C.rem && C.rem[k] ? C.rem[k].hora : k % 3 === 0 ? api.horaDoFutebol() : D.hFds);
    function classificacao(D, C) {
      const L = D.times.map((t, i) => ({ i, k: t.k, j: 0, p: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }));
      for (const g of C.jogos) {
        if (!g.feito || g.r > 8) continue;
        const A = L[g.c], B = L[g.f]; A.j++; B.j++; A.gp += g.gc; A.gc += g.gf; B.gp += g.gf; B.gc += g.gc;
        if (g.gc > g.gf) { A.v++; A.p += 3; B.d++; } else if (g.gc < g.gf) { B.v++; B.p += 3; A.d++; } else { A.e++; B.e++; A.p++; B.p++; }
      }
      return L.sort((a, b) => b.p - a.p || b.v - a.v || (b.gp - b.gc) - (a.gp - a.gc) || b.gp - a.gp || a.i - b.i);
    }
    const posicaoNa = (D, C, i) => classificacao(D, C).findIndex((x) => x.i === i) + 1;
    function poder(D, t, semJogador) {
      const s = t.setores, at = s.fwd * 0.6 + s.mid * 0.4, df = s.def * 0.55 + s.gk * 0.45, k = semJogador ? 0.94 : 1;
      return { at: at * k, df: df * k };
    }
    function poisson(l, r) { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= r(); } while (p > L && k < 12); return k - 1; }
    function simularPlacar(D, C, g) {
      if (g.pre) { g.gc = g.pre.gc; g.gf = g.pre.gf; if (g.pre.pen) g.pen = g.pre.pen.slice(); delete g.pre; g.feito = true; return; }   // (8.0.37) o jogo de fundo (portão trancado) já sorteou: é o mesmo placar
      const r = Math.random, A = D.times[g.c], B = D.times[g.f], ni = nossoI(D);
      const pa = poder(D, A, g.c === ni), pb = poder(D, B, g.f === ni);
      const lam = (at, df, casa) => clampN(1.35 * Math.pow(at / df, 1.8) + (casa ? 0.12 : 0), 0.15, 5.5);
      g.gc = poisson(lam(pa.at, pb.df, true), r); g.gf = poisson(lam(pb.at, pa.df, false), r);
      if (g.r > 8 && g.gc === g.gf) {                                       // mata-mata: pênaltis
        const ganhaA = r() < 0.5 + (A.setores.gk - B.setores.gk) * 0.05, base = 3 + Math.floor(r() * 3);
        g.pen = ganhaA ? [base, base - 1 - Math.floor(r() * 2)] : [base - 1 - Math.floor(r() * 2), base];
      }
      g.feito = true;
    }
    const vencedor = (g) => (g.pen ? (g.pen[0] > g.pen[1] ? g.c : g.f) : g.gc > g.gf ? g.c : g.gc < g.gf ? g.f : g.c);
    const perdedor = (g) => (vencedor(g) === g.c ? g.f : g.c);
    function montarMataMata(D, C) {
      const cl = classificacao(D, C).map((x) => x.i);
      C.jogos.push({ r: 9, c: cl[0], f: cl[3], gc: 0, gf: 0, feito: false, semi: 1 }, { r: 9, c: cl[1], f: cl[2], gc: 0, gf: 0, feito: false, semi: 2 });
      C.semis = cl.slice(0, 4);
    }
    function montarFinal(D, C) {
      const S2 = C.jogos.filter((g) => g.r === 9), a = vencedor(S2[0]), b = vencedor(S2[1]), pa = C.semis.indexOf(a), pb = C.semis.indexOf(b);
      const la = perdedor(S2[0]), lb = perdedor(S2[1]), qa = C.semis.indexOf(la), qb = C.semis.indexOf(lb);
      C.jogos.push({ r: 10, c: pa <= pb ? a : b, f: pa <= pb ? b : a, gc: 0, gf: 0, feito: false, final: true },
        { r: 10, c: qa <= qb ? la : lb, f: qa <= qb ? lb : la, gc: 0, gf: 0, feito: false, terceiro: true });
    }
    const ehNosso = (D, g) => g.c === nossoI(D) || g.f === nossoI(D);
    const adversario = (D, g) => (g.c === nossoI(D) ? g.f : g.c);
    const faseNome = (g) => (g.r === 10 ? (g.terceiro ? T('Disputa do 3º lugar') : T('Final')) : g.r === 9 ? T('Semifinal') : Tf('Rodada {0} de 9', g.r + 1));
    const proxNosso = (D, C) => { let m = null, q = 0; for (const g of C.jogos || []) if (!g.feito && ehNosso(D, g) && g.r >= (C.feitas | 0)) { const h = hAbs(diaDa(C, g.r), horaDa(C, g.r, D)); if (!m || h < q) { m = g; q = h; } } return m; };   // (9.6.2) o próximo pela data: a rodada adiada pode vir depois da seguinte
    // o placar do ponto de vista do nosso time
    function placarNosso(D, g) { const casa = g.c === nossoI(D); return { nos: casa ? g.gc : g.gf, eles: casa ? g.gf : g.gc, pen: g.pen ? (casa ? g.pen.slice() : [g.pen[1], g.pen[0]]) : null }; }

    // ---------------------------------------------------------------- o começo de cada torneio (a inscrição é automática)
    function iniciar(id, como) {
      const D = DEF[id], C = camp(id), d = dados();
      let d0 = (d.dia || 1) + 2; while (semanaDe(d0) !== 4) d0++;              // a primeira sexta com pelo menos 2 dias de antecedência
      Object.assign(C, { etapa: 'ativo', inicio: d.dia, como: como || 'msg', d0, jogos: tabelaDeJogos(D), feitas: 0, jogou: 0, faltas: 0, avisos: {}, me: { j: 0, g: 0, a: 0, nota: 0 }, cortado: false, rem: null });
      void D;
    }
    function jogoDeHoje(id) {
      const D = DEF[id], C = camp(id); if (C.etapa !== 'ativo') return null;
      const g = proxNosso(D, C); if (!g) return null;
      if (g.r > 8 && C.cortado) return null;
      return diaDa(C, g.r) === (dados().dia || 1) ? g : null;
    }
    // (7.6.0) a hora do nosso jogo num dia (a cidade usa para acordar a tempo depois de uma noite de trabalho)
    function horaNoDia(dia) {
      let h = null;
      for (const id of Object.keys(DEF)) {
        const D = DEF[id], C = camp(id); if (C.etapa !== 'ativo') continue;
        const g = (C.jogos || []).find((x) => !x.feito && ehNosso(D, x) && x.r >= (C.feitas | 0) && diaDa(C, x.r) === dia && !(x.r > 8 && C.cortado));
        if (g) { const hh = horaDa(C, g.r, D); if (h == null || hh < h) h = hh; }
      }
      return h;
    }
    function fecharRodadas(id) {
      const D = DEF[id], C = camp(id); if (C.etapa !== 'ativo' || M.cena) return;
      for (let guarda = 0; guarda < 12 && C.etapa === 'ativo'; guarda++) {   // (9.6.2) a mais antiga primeiro, pela data (com uma rodada adiada, a ordem muda)
        let k = -1, q = 0; for (let r = C.feitas; r <= 10; r++) { if (r > 8 && C.feitas < r) break; if (!C.jogos.some((g) => g.r === r && !g.feito)) continue; const h = hAbs(diaDa(C, r), horaDa(C, r, D)); if (k < 0 || h < q) { k = r; q = h; } }
        if (k < 0 || agora() < q + 2) break;
        if (id === 'fut' && diaDa(C, k) === (dados().dia || 1) && !(M.dia[id] && M.dia[id].bgJogo) && !C.jogos.some((g) => g.r === k && g.pre) && chove() && adiarRodada(id, k)) continue;   // passou o tempo de uma vez (esperando, dormindo) e está chovendo: não houve jogo
        fecharRodada(id, k, true);
      }
    }
    // (9.6.2, pedido do Herick) CHOVEU: a rodada do futsal (a quadra é aberta) muda de dia, para um horário que não bate com nada da agenda dele (quadraChuva.js). A fase de grupos termina antes da
    //   semifinal e a semifinal antes da final: sem vaga antes, a fase seguinte anda junto
    const chove = () => { const Q = S().quadraChuva; return !!Q && Q.chovendo(); };
    function adiarRodada(id, k) {
      const D = DEF[id], C = camp(id), Q = S().quadraChuva, hoje = dados().dia || 1; if (!Q) return false; C.rem = C.rem || {};
      const falta = (r) => r > 8 || C.jogos.some((g) => g.r === r && !g.feito), usados = (ate) => { const e = {}; for (let r = C.feitas; r <= ate; r++) if (r !== k && falta(r)) e[diaDa(C, r)] = 1; return e; };   // um jogo do torneio por dia
      const N = (k < 10 && Q.escolher({ torneio: true, ate: diaDa(C, k < 9 ? 9 : 10), evita: usados(10) })) || Q.escolher({ torneio: true, evita: usados(k < 9 ? 8 : k) }); if (!N) return false;
      C.rem[k] = { dia: N.dia, hora: N.hora, de: hoje }; let ult = N.dia; if (k < 9) for (let r = C.feitas; r < 9; r++) if (falta(r)) ult = Math.max(ult, diaDa(C, r));
      for (let r = Math.max(9, k + 1); r <= 10; r++) { if (diaDa(C, r) <= ult) { const P = Q.escolher({ torneio: true, desde: ult + 1 }) || { dia: ult + 1, hora: D.hFds }; C.rem[r] = { dia: P.dia, hora: P.hora }; } ult = diaDa(C, r); }
      const g = C.jogos.find((x) => x.r === k && ehNosso(D, x)); if (g && !(k > 8 && C.cortado)) M.fila.push({ id, tipo: 'chuva', g, N: C.rem[k] });
      try { if (!S().missao && S().modo === 'livre') { api.definirMarca(null); api.recolherMissao(); } } catch (e) { /* nada */ } api.gravar(dados().ponto || 'chegada'); return true;
    }
    function tickChuva() {                                                   // de uma hora e meia antes até meia hora depois do horário, com a rodada ainda sem começar
      const id = 'fut', C = camp(id); if (C.etapa !== 'ativo' || M.cena || !chove()) return; const g = jogoDoDia(id), Dd = M.dia[id]; if (!g || g.feito || g.pre || (Dd && (Dd.bgJogo || Dd.tranca))) return;
      const h = dados().hora, H = horaDa(C, g.r, DEF[id]); if (h >= H - 1.5 && h < H + 0.5) adiarRodada(id, g.r);
    }
    const adiadaHoje = (id) => { const C = camp(id), hoje = dados().dia || 1; if (C.etapa !== 'ativo' || !C.rem) return null; for (const k in C.rem) if (C.rem[k].de === hoje) return C.rem[k]; return null; };
    // a hora de qualquer jogo do torneio (nosso ou não) nesse dia
    const horaDoCampo = (id, dia) => { const C = camp(id); if (C.etapa !== 'ativo') return null; const g = (C.jogos || []).find((x) => !x.feito && x.r >= (C.feitas | 0) && diaDa(C, x.r) === dia); if (g) return horaDa(C, g.r, DEF[id]); for (const r of [9, 10]) if ((C.feitas | 0) <= r && diaDa(C, r) === dia) return horaDa(C, r, DEF[id]); return null; };
    function fecharRodada(id, k, avisar) {
      const D = DEF[id], C = camp(id), ni = nossoI(D);
      for (const g of C.jogos.filter((x) => x.r === k && !x.feito)) {
        simularPlacar(D, C, g);
        if (ehNosso(D, g) && avisar && !(g.r > 8 && C.cortado)) { C.faltas = (C.faltas | 0) + 1; M.fila.push({ id, tipo: 'faltou', g }); }
      }
      if (k > 8) C.feitas = k + 1; else while (C.feitas < 9 && !C.jogos.some((g) => g.r === C.feitas && !g.feito)) C.feitas++;   // (9.6.2) uma rodada adiada segura a conta: a semifinal só sai com as nove prontas
      if (k <= 8 && C.feitas === 9 && !C.jogos.some((g) => g.r === 9)) {
        montarMataMata(D, C);
        const passou = C.semis.includes(ni);
        if (passou && !(C.jogou | 0)) { C.cortado = true; M.fila.push({ id, tipo: 'cortado' }); }
        else if (!passou && avisar) M.fila.push({ id, tipo: 'fora' });
      } else if (k === 9) montarFinal(D, C);
      else if (k === 10) encerrar(id, avisar);
    }
    function encerrar(id, avisar) {
      const D = DEF[id], C = camp(id), F = C.jogos.find((g) => g.r === 10 && g.final), T3 = C.jogos.find((g) => g.r === 10 && g.terceiro);
      C.campeao = vencedor(F); C.vice = perdedor(F); C.terceiro = vencedor(T3); C.quarto = perdedor(T3); C.etapa = 'fim'; C.fimDia = dados().dia;
      const ni = nossoI(D);
      if (C.campeao === ni && (C.jogou | 0) > 0 && !C.pago) { C.pago = true; const d = dados(); d.fakes = (d.fakes | 0) + D.premio; C.premioPago = D.premio; }
      try { const K = api.carreira()[D.id === 'sin' ? 'sintetico' : 'futsal']; K.torneios = (K.torneios | 0) + 1; if (C.campeao === ni && C.jogou) K.titulos = (K.titulos | 0) + 1; } catch (e) { /* nada */ }
      // o convite para o próximo: pessoalmente na cena do último jogo (quem estava lá) ou por mensagem
      C.proxPendente = true;
      if (avisar) M.fila.push({ id, tipo: 'fim' });
    }
    const colocacao = (C, i) => (C.campeao === i ? 1 : C.vice === i ? 2 : C.terceiro === i ? 3 : C.quarto === i ? 4 : 0);

    // ---------------------------------------------------------------- as mensagens no celular (uma de cada vez, com o jogador livre)
    function textoProximo(D, C) {
      const g = proxNosso(D, C); if (!g || (g.r > 8 && C.cortado)) return '';
      return Tf('O próximo é {0}, dia {1}, às {2}, contra {3}.', T(DIAS[semanaDe(diaDa(C, g.r))]), diaDa(C, g.r), fmt(horaDa(C, g.r, D)), nomeT(D, adversario(D, g)));
    }
    function textoPlacar(D, g) {
      const p = placarNosso(D, g), adv = nomeT(D, adversario(D, g));
      return Tf('Deu {0} x {1} contra {2}.', p.nos, p.eles, adv) + (p.pen ? ' ' + Tf('Nos pênaltis: {0} x {1}.', p.pen[0], p.pen[1]) : '');
    }
    async function tickMensagens(dt) {
      const s = S(); if (!M.fila.length || s.modo !== 'livre' || M.lendo || M.cena || s.ligando) return;
      if ((M.tMsg -= dt) > 0) return;
      M.lendo = true; const it = M.fila.shift(), D = it.id ? DEF[it.id] : null, C = it.id ? camp(it.id) : null, nome = api.nomeJog();
      try {
        if (it.tipo === 'faltou') {
          const prox = textoProximo(D, C);
          await api.mensagemCelular(D.nomeQuem, Tgf(VACILO[(C.faltas - 1 + (D.id === 'fut' ? 3 : 0)) % VACILO.length], nome),
            textoPlacar(D, it.g) + ' ' + (prox ? prox + ' ' + Tg('Você já tá inscrito no time: aparece!') : T('Fica pra próxima, então.')));
        } else if (it.tipo === 'cortado') await api.mensagemCelular(D.nomeQuem, T('O time passou pras semifinais!'), T('Mas como você não veio em nenhum jogo, a gente teve que te cortar das eliminatórias.'));
        else if (it.tipo === 'fora') await api.mensagemCelular(D.nomeQuem, T('Não deu: o time ficou fora das semifinais.'), (C.jogou | 0) ? T('Valeu por jogar com a gente!') : T('E você nem apareceu nos jogos...'));
        else if (it.tipo === 'fim') await mensagemFim(it.id);
        else if (it.tipo === 'chuva') { const q = S().quadraChuva.textoTorneio(nomeT(D, adversario(D, it.g)), it.N); await api.mensagemCelular(D.nomeQuem, q[0], q[1]); }   // (9.6.2)
        else if (it.tipo === 'convite') await conviteMensagem(it.id);
        else if (it.tipo === 'joao') await mensagemJoao();
        else if (it.tipo === 'hoje') await api.mensagemCelular(D.nomeQuem, Tf('Hoje tem jogo! {0} contra {1}, às {2}.', faseNome(it.g), nomeT(D, adversario(D, it.g)), fmt(horaDa(C, it.g.r, D))), D.id === 'sin' ? T('Chega um pouco antes, no portão do sintético.') : T('Chega um pouco antes, no portão da quadra.'));
      } catch (e) { console.warn('[Torneios] mensagem:', e); }
      M.lendo = false; M.tMsg = 2.5; api.gravar(dados().ponto || 'chegada');
    }
    async function mensagemFim(id) {
      const D = DEF[id], C = camp(id), ni = nossoI(D), pos = colocacao(C, ni), nomeC = nomeT(D, C.campeao);
      const txt = pos === 1 ? T('SOMOS CAMPEÕES DO TORNEIO!') : pos === 2 ? Tf('Acabou o torneio: a gente foi vice. Quem levou foi {0}.', nomeC) : pos === 3 ? Tf('Acabou o torneio: ficamos em 3º lugar. Quem levou foi {0}.', nomeC)
        : pos === 4 ? Tf('Acabou o torneio: ficamos em 4º lugar. Quem levou foi {0}.', nomeC) : Tf('Acabou o torneio. Quem levou foi {0}.', nomeC);
      await api.mensagemCelular(D.nomeQuem, txt, C.premioPago ? Tf('O prêmio de {0} fakes já tá na sua conta!', C.premioPago) : (C.jogou | 0) ? T('Valeu por jogar com a gente!') : '');
      if (C.premioPago) try { api.somDinheiro(); api.mostrarDinheiro(); } catch (e) { /* nada */ }
    }

    // ---------------------------------------------------------------- os convites
    //   1) o João (duas semanas depois do 1º racha), por mensagem, com a frase do desempenho nos rachas
    function desempenhoRachas() {
      let C = null; try { C = api.carreira().sintetico; } catch (e) { C = null; }
      if (!C || !C.j) return 'ok';
      const media = C.nota / C.j, ga = ((C.g | 0) + (C.a | 0)) / C.j;
      if (media >= 8 || ga >= 1.2) return 'craque';
      if (media >= 6.8 || ga >= 0.5) return 'bem';
      return 'mal';
    }
    async function mensagemJoao() {
      const C = camp('sin'), nome = api.nomeJog(), D = DEF.sin, d0 = diaDa(C, 0), ev = desempenhoRachas();
      const abre = ev === 'craque' ? Tf('{0}, vai ter um torneio no sintético e eu quero você no meu time! Você foi muito craque nos rachas, não tem como ficar de fora.', nome)
        : ev === 'bem' ? Tf('{0}, vai ter um torneio no sintético e eu quero você no meu time! Você mandou bem nos rachas.', nome)
        : Tf('{0}, vai ter um torneio no sintético e eu quero você no meu time! Mesmo os rachas não tendo sido os melhores, eu confio em você.', nome);
      await api.mensagemCelular(T('João'), abre, Tf('Já te coloquei na lista! Dez times, três jogos por semana. O primeiro é sexta, dia {0}, às {1}, contra {2}.', d0, fmt(horaDa(C, 0, D)), nomeT(D, adversario(D, proxNosso(D, C)))));
      try { api.aviso(Tgf('Você entrou no {0}!', T(D.nome))); setTimeout(() => { try { api.aviso(''); } catch (e) { /* nada */ } }, 3500); } catch (e) { /* nada */ }
    }
    //   2) e 3) quem chama para o próximo torneio, por mensagem (quem não estava no último jogo)
    async function conviteMensagem(id) {
      const C = camp(id), nome = api.nomeJog(), conhece = (C.jogou | 0) > 0;
      if (id === 'sin') {                                                 // o Biel chama para o futsal
        iniciar('fut', 'msg'); const D = DEF.fut, F = camp('fut');
        await api.mensagemCelular('Biel', conhece ? Tf('Fala, {0}! Aqui é o Biel. Vai ter um torneio de futsal lá na quadra e você tá no meu time!', nome) : Tf('Oi, {0}! Aqui é o Biel, da quadra de futsal. O João me passou seu número: vai ter um torneio de futsal e você tá no meu time!', nome),
          Tf('Mesmas regras do torneio do sintético. O campeão leva {0} fakes por jogador. O primeiro jogo é sexta, dia {1}, às {2}, contra {3}.', D.premio, diaDa(F, 0), fmt(horaDa(F, 0, D)), nomeT(D, adversario(D, proxNosso(D, F)))));
        try { const f = api.fsal(); f.conheceu = true; } catch (e) { /* nada */ }
      } else {                                                            // o Rafa chama para a várzea
        inscreverVarzea();
        await api.mensagemCelular('Rafa', conhece ? Tf('{0}, é o Rafa! Vai ter o campeonato de várzea no campo e eu te coloquei no time do Peladão FC!', nome) : Tf('Oi, {0}! Aqui é o Rafa. O João me passou seu número: vai ter o campeonato de várzea e eu te coloquei no time do Peladão FC!', nome),
          textoVarzea());
      }
      C.proxFeito = true;
    }
    function inscreverVarzea() {
      const s = S(); try { if (s.varzea && s.varzea._fns && s.varzea._fns.camp().etapa !== 'ativo') { s.varzea._fns.iniciarCampeonato(); const V = s.varzea._fns.camp(); V.convite = 'futsal'; } } catch (e) { console.warn('[Torneios] várzea:', e); }
    }
    function textoVarzea() {
      const s = S(); let V = null; try { V = s.varzea._fns.camp(); } catch (e) { V = null; }
      const d0 = V && V.d0 ? V.d0 : (dados().dia || 1) + 1;
      return Tf('O primeiro jogo é no sábado, dia {0}, às {1}. Chega uma hora antes: o vestiário fica embaixo do campo, o Seu Damião vai estar te esperando.', d0, fmt(14));
    }

    // ---------------------------------------------------------------- o campo de cada torneio: um sistema de coordenadas "de pé"
    //   u: ao longo do campo (de gol a gol; o nosso time aquece no lado u < 0), v: atravessado (a câmera da entrada fica no lado v < 0).
    function geo(id) {
      const s = S();
      if (id === 'sin') {
        const F = s.societys && s.societys[1]; if (!F) return null;
        const r = F.r, cx = F.cx, cz = F.cz;
        return { id, r, cx, cz, U: 13.5, V: 9, w: (u, v) => [cx + v, cz + u], l: (x, z) => [z - cz, x - cx], yawV: Math.PI, out: { x: F.gate.out.x, z: F.gate.out.z }, dentro: { x: F.gate.in.x, z: F.gate.in.z } };
      }
      const r = api.FUTSAL, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
      return { id, r, cx, cz, U: 11, V: 6.5, w: (u, v) => [cx + u, cz + v], l: (x, z) => [x - cx, z - cz], yawV: Math.PI / 2, out: { x: -39, z: r.z0 - 1.0 }, dentro: { x: -39, z: r.z0 + 1.2 } };
    }
    const yawPara = (ax, az, bx, bz) => Math.atan2(-(bz - az), bx - ax);
    // os lugares da torcida em volta da grade (e por onde cada um chega)
    function vagas(id) {
      const out = [], N = Math.PI / 2, Sx = -Math.PI / 2, L = 0, O = Math.PI;
      if (id === 'sin') {
        const sai = { x: 113.25, z: 27.4 }, saiL = { x: 124.4, z: 47.5 };
        for (const x of [93.5, 96, 98.5, 101, 103.5, 106, 108.5]) out.push({ sai, rota: [[x, 30.25]], x, z: 30.25, yaw: Sx });
        for (const z of [36, 41, 46, 51, 56, 61]) out.push({ sai, rota: [[91, 29.7], [91, z]], x: 91, z, yaw: L });
        for (const z of [44, 50, 56, 62]) out.push({ sai: saiL, rota: [[118.35, z]], x: 118.35, z, yaw: O });
        for (const x of [95, 99, 106, 110]) out.push({ sai, rota: [[91, 29.7], [91, 66.85], [x, 66.85]], x, z: 66.85, yaw: N });
      } else {
        const oe = { x: -54.6, z: 10.9 }, le = { x: -23.6, z: 10.95 };
        for (const x of [-51, -48, -45]) out.push({ sai: oe, rota: [[x, 11.05]], x, z: 11.05, yaw: Sx });
        for (const x of [-33, -30, -27]) out.push({ sai: le, rota: [[x, 11.05]], x, z: 11.05, yaw: Sx });
        for (const z of [15, 19, 23, 27]) out.push({ sai: oe, rota: [[-54.1, 11.4], [-54.1, z]], x: -54.1, z, yaw: L });
        for (const x of [-50, -46, -42, -38, -34, -29]) out.push({ sai: oe, rota: [[-54.1, 11.4], [-54.1, 30.75], [x, 30.75]], x, z: 30.75, yaw: N });
        for (const z of [21, 25, 28]) out.push({ sai: le, rota: [[-24.3, 12], [-24.3, z]], x: -24.3, z, yaw: O });
      }
      return out;
    }

    // ================================================================= (8.0.37) O DIA DE JOGO NO SINTÉTICO (E NA QUADRA), LEVE
    //   Pedido do Herick: a torcida e os times travavam a cidade (cada boneco era um NPC completo: rotina, desvio de todo mundo contra
    //   todo mundo, a pose cheia a cada quadro). Agora:
    //   - ATORES LEVES (um cérebro só): os bonecos do dia de jogo NÃO entram em S.npcs. tickLeves move todos em linha reta pelas rotas,
    //     com o mesmo ciclo de passo (a mesma conta da partida) e poses curtas; o jogador e as pessoas da cidade desviam deles pela lista
    //     S.atoresExtra (uma conta por boneco, não uma por par).
    //   - A TORCIDA: metade dos lugares de antes (11 no sintético, 10 na quadra). Chega da rua (só nasce fora da vista ou longe do
    //     jogador), para no lugar e vira UMA malha (o congelar da cidade). Depois disso só o corpo inteiro sobe e desce, todo mundo junto
    //     (o mesmo pulo, com um atraso pequeno de cada um), nos momentos do jogo: os times entrando, o apito, os gols, o fim.
    //   - O CAMPO: os dois times chegam andando pela rua e pelo portão e aquecem. Se o jogador não aparece até meia hora depois do
    //     horário, o portão é TRANCADO (portão com cadeado, colisão e o aviso "o jogo já está rolando") e o jogo acontece lá dentro, de
    //     mentira mas com o placar de verdade: o resultado é sorteado na hora de trancar (g.pre) e é o mesmo da mensagem depois. A bola
    //     vai de pé em pé, quem está perto corre atrás, o goleiro acompanha, os gols saem nos minutos sorteados e a torcida pula.
    //     Acabou: o apito, o portão abre, a torcida vai saindo, os jogadores saem pelo portão e os três mais fanáticos saem por último.
    //   - LONGE (mais de 75 m do campo): o jogo continua na conta, mas os jogadores e a bola não são desenhados nem posados.
    const RAIO_LONGE = 75;
    const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4(), _v3 = new THREE.Vector3();
    let _frQ = -1;
    function naVista(x, z) {
      try { if (typeof camera === 'undefined') return true; if (_frQ !== M.quadro) { _frQ = M.quadro; _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm); } return _fr.containsPoint(_v3.set(x, 1, z)); } catch (e) { return true; }   // (o frustum é calculado uma vez por quadro)
    }
    const longeDoJog = (x, z, d) => { const J = S().jog; return Math.hypot(J.x - x, J.z - z) > d; };
    const podeAparecer = (x, z) => longeDoJog(x, z, 32) || !naVista(x, z);   // ninguém nasce nem some na frente do jogador
    M.leves = new Set(); M.dia = { sin: null, fut: null };
    // ---- os atores leves
    function leve(A, colide) {
      const s = S(), i = s.npcs.indexOf(A); if (i >= 0) s.npcs.splice(i, 1);
      Object.assign(A, { leve: true, ph: Math.random() * 6.28, mov: null, poseL: null, dy: 0, vAtual: 0, corre: false, tipo: 'cena' });
      M.leves.add(A);
      if (colide) { s.atoresExtra = s.atoresExtra || []; s.atoresExtra.push(A); A.colide = true; }
      return A;
    }
    function soltar(A) {
      if (!A || A.solto) return; A.solto = true; M.leves.delete(A); const s = S();
      if (A.colide && s.atoresExtra) { const i = s.atoresExtra.indexOf(A); if (i >= 0) s.atoresExtra.splice(i, 1); }
      try { api.descartarPessoa(A); } catch (e) { /* nada */ }
    }
    const pessoaLeve = (fem, colide) => leve(api.criarPessoa(S().f2, Math.random, fem), colide);
    const jogadorLeve = (j, colide) => leve(api.criarNPCFixo(j.ap, j.fem, 7, coresDe(j.uni, j.gk)), colide);
    function por(A, x, z, yaw) { A.x = x; A.z = z; A.y = api.altura(x, z); if (yaw != null) A.yaw = A.yawAlvo = yaw; }
    // anda (ou trota) pela rota em linha reta; a promessa resolve na chegada (pulando a cena: chega na hora)
    function ir(A, rota, vel, corre) {
      if (A.congelado) try { api.descongelarAtor(A); } catch (e) { /* nada */ }
      return new Promise((ok) => { A.mov = { rota: rota.map((p) => [p[0], p[1]]), i: 0, vel, ok }; A.corre = !!corre; });
    }
    function passoLeve(A, dt) {
      const q = A.mov; if (!q) return;
      if (typeof Cena !== 'undefined' && Cena.pulando && M.cena) { const [tx, tz] = q.rota[q.rota.length - 1]; const ant = q.rota.length > 1 ? q.rota[q.rota.length - 2] : [A.x, A.z]; por(A, tx, tz); if (Math.hypot(tx - ant[0], tz - ant[1]) > 0.01) A.yaw = A.yawAlvo = Math.atan2(-(tz - ant[1]), tx - ant[0]); A.mov = null; A.vAtual = 0; q.ok(); return; }
      let v = q.vel * dt;
      while (v > 0 && A.mov) {
        const [tx, tz] = q.rota[q.i], dx = tx - A.x, dz = tz - A.z, d = Math.hypot(dx, dz);
        if (d > 0.01) A.yaw = A.yawAlvo = Math.atan2(-dz, dx);
        if (d <= v) { A.x = tx; A.z = tz; v -= d; q.i++; if (q.i >= q.rota.length) { A.mov = null; A.vAtual = 0; q.ok(); } }
        else { A.x += dx / d * v; A.z += dz / d * v; v = 0; }
      }
      A.y = api.altura(A.x, A.z); if (A.mov) A.vAtual = q.vel;
    }
    // a pose de quem está de pé (a mesma conta de passo da partida: pernas e braços opostos); A.poseL vem por cima (apito, aceno...)
    function poseLeve(A, dt) {
      const m = A.m, r = m.raiz, v = A.vAtual || 0;
      usarJoelhos(m, 0, 0); usarCotovelo(m.bracoE, 0, 0); usarCotovelo(m.bracoD, 0, 0); r.rotation.x = 0; r.rotation.z = 0; m.corpo.rotation.z = 0;
      if (m.cabecaLigada) usarCabeca(m, 0);
      let bob = 0;
      if (v > 0.15) {
        const corre = A.corre || v > 2.4; A.ph += dt * v * (corre ? 2.8 : 4.8);
        const amp = corre ? 0.95 : 0.55, bal = Math.sin(A.ph) * amp;
        m.pernaE.rotation.z = bal; m.pernaD.rotation.z = -bal; m.bracoE.rotation.z = -bal * 0.8; m.bracoD.rotation.z = bal * 0.8;
        m.bracoE.rotation.x = 0.08; m.bracoD.rotation.x = -0.08;
        if (corre) { usarCotovelo(m.bracoE, 0, 1.25); usarCotovelo(m.bracoD, 0, 1.25); usarJoelhos(m, -0.25 - Math.max(0, -Math.sin(A.ph)) * 0.9, -0.25 - Math.max(0, Math.sin(A.ph)) * 0.9); m.corpo.rotation.z = -0.16; }
        bob = Math.abs(Math.sin(A.ph)) * (corre ? 0.08 : 0.05);
      } else { m.pernaE.rotation.z = m.pernaD.rotation.z = 0; m.bracoE.rotation.z = m.bracoD.rotation.z = 0.05; m.bracoE.rotation.x = 0.08; m.bracoD.rotation.x = -0.08; }
      r.position.set(A.x, A.y + bob + (A.dy || 0), A.z); r.rotation.y = A.yaw;
      if (A.poseL) A.poseL(A, m, r, dt);
      if (A.blob) A.blob.position.set(A.x, A.y + 0.02, A.z);
    }
    // as poses curtas (por cima do passo): o juiz, os capitães, a comemoração
    const braco = (b, z, x, c) => { b.rotation.z = z; b.rotation.x = x; usarCotovelo(b, 0, c || 0); };
    const POSE = {
      apito: (A, m) => { braco(m.bracoD, 2.95, -0.1, 0.5); braco(m.bracoE, 1.55, 0.1, 0); },   // (o mesmo apito do juiz da partida)
      boca: (A, m) => { braco(m.bracoD, 2.0, 0.45, 2.0); },                                   // o apito na boca
      relogio: (A, m) => { braco(m.bracoE, 1.0, -0.35, 1.7); braco(m.bracoD, 0.75, 0.2, 1.2); if (m.cabecaLigada) usarCabeca(m, -0.35); },
      fila: (A, m) => { braco(m.bracoE, 0.02, -0.04, 0.1); braco(m.bracoD, 0.02, 0.04, 0.1); },   // perfilado: braços colados ao corpo
      cintura: (A, m) => { braco(m.bracoE, 0.35, 0.75, 1.7); braco(m.bracoD, 0.35, -0.75, 1.7); },
      apontaD: (A, m) => { braco(m.bracoD, 2.95, -0.55, 0); braco(m.bracoE, 0.05, 0.08, 0); },   // (o braço para cima, aberto para o lado de quem ganhou: passa por cima do capitão)
      apontaE: (A, m) => { braco(m.bracoE, 2.95, 0.55, 0); braco(m.bracoD, 0.05, -0.08, 0); },
      chama: (A, m, r, dt) => { A.tP = (A.tP || 0) + dt; braco(m.bracoD, 1.55, -0.05, 0.6 + Math.max(0, Math.sin(A.tP * 9)) * 0.9); },   // "vem cá"
      aceno: (A, m, r, dt) => { A.tP = (A.tP || 0) + dt; braco(m.bracoD, 2.75 + Math.sin(A.tP * 9) * 0.22, -0.3, 0.3); },
      mao: (A, m, r, dt) => { A.tP = (A.tP || 0) + dt; const k = A.tP < 1.4 ? Math.abs(Math.sin(A.tP * 7)) * 0.4 : 0; braco(m.bracoD, 1.05 + k, 0.12, A.tP < 1.4 ? 0.3 : 0.05); },   // (a mão para a frente, na altura da cintura, na direção do outro capitão)   // ímpar ou par: um, dois, três... já!
      moeda: (A, m, r, dt) => { A.tP = (A.tP || 0) + dt; const k = Math.min(1, A.tP / 0.18); braco(m.bracoD, 1.05 + k * 1.25, 0.15, 1.4 - k * 1.3); },
      festa: (A, m, r, dt) => { A.tP = (A.tP || 0) + dt; const v = Math.sin(A.tP * 8) * 0.15; braco(m.bracoE, 2.75 + v, 0.35, 0); braco(m.bracoD, 2.75 - v, -0.35, 0); },
      alonga: (A, m, r, dt) => { A.tP = (A.tP || 0) + dt; const k = (Math.sin(A.tP * 1.3) + 1) / 2; braco(m.bracoE, 2.9 - k * 0.3, 0.2 + k * 0.5, 0); braco(m.bracoD, 2.9 - k * 0.3, -0.2 - k * 0.5, 0); m.corpo.rotation.z = -0.25 * k; },
    };
    // ---- o cérebro: um laço só para todos os atores leves (e a pose só de quem está perto)
    function tickLeves(dt) {
      if (S().dentro) return;                                                // (a rua não está sendo desenhada)
      M.quadro = (M.quadro | 0) + 1; const J = S().jog;
      for (const A of M.leves) {
        passoLeve(A, dt);
        const perto = Math.hypot(A.x - J.x, A.z - J.z) < RAIO_LONGE + 10 || M.cena;
        const vis = !A.escondido && (perto || !!A.congelado); A.m.longe = !vis;   // (o laço dos ATLETAS da cidade põe raiz.visible = !longe: é por aqui que se esconde)
        if (A.blob && A.blob.visible !== vis) A.blob.visible = vis;
        if (A.congelado) { const y = A.y + (A.dy || 0); if (A.m.raiz.position.y !== y) A.m.raiz.position.y = y; continue; }
        if (perto) poseLeve(A, dt);
      }
    }

    // ---- o jogo do dia no campo: o nosso (mesmo já jogado) ou, sem o nosso, o primeiro da rodada
    function jogoDoDia(id) {
      const D = DEF[id], C = camp(id), dia = dados().dia || 1; if (!C.jogos || (C.etapa !== 'ativo' && !(C.etapa === 'fim' && C.fimDia === dia))) return null;
      const L = C.jogos.filter((x) => diaDa(C, x.r) === dia); if (!L.length) return null;
      return L.find((x) => ehNosso(D, x) && !(x.r > 8 && C.cortado)) || L[0];
    }
    // os jogadores de cada lado do jogo (o nosso time primeiro quando é o nosso jogo; o jogador de fora: ele vem pelo portão)
    function ladosDoJogo(D, g) {
      const ni = nossoI(D), ids = ehNosso(D, g) ? [ni, adversario(D, g)] : [g.c, g.f];
      return ids.map((ti) => { const t = D.times[ti]; return titulares(D, t).filter((x) => !x.voce).map((x) => ({ nome: x.nome, ap: x.ap, gk: x.pos === 'GK', fem: !!(x.ap && x.ap.genero === 'F'), uni: t.uni, ti })); });
    }
    function diaDoCampo(id) {
      const g = jogoDoDia(id); if (!g) return null;
      const D = DEF[id], C = camp(id), H = horaDa(C, g.r, D), dia = dados().dia || 1;
      let Dd = M.dia[id];
      if (!Dd || Dd.dia !== dia || Dd.g !== g) {
        limparDia(id);
        const pl = vagas(id).filter((v, i) => i % 2 === 0);              // metade dos lugares: a torcida mais leve
        Dd = M.dia[id] = { dia, g, H: hAbs(dia, H), hh: H, torc: pl.map((v, i) => ({ v, cheg: hAbs(dia, H) - 2 + ((i * 7919) % 97) / 97, fiel: i % 4 === 1, fem: Math.random() < 0.45, A: null, fase: 'fora', sai: null })), campo: null, tranca: null, festa: null, fim: null };
      }
      return Dd;
    }
    function limparDia(id) {
      const Dd = M.dia[id]; if (!Dd) return;
      for (const p of Dd.torc) if (p.A) { soltar(p.A); p.A = null; }
      tirarCampo(id); destrancar(id); M.dia[id] = null;
    }
    // a festa da torcida: todos pulam juntos (cada um com um atraso pequeno)
    function festa(Dd, dur, alto) { const t = performance.now() / 1000; Dd.festa = { t0: t, dur: dur || 2.4, alto: alto || 0.16 }; }
    function tickFesta(Dd) {
      const F = Dd.festa, t = performance.now() / 1000;
      for (const p of Dd.torc) {
        if (!p.A || p.fase !== 'la') continue;
        let dy = 0;
        if (F && t < F.t0 + F.dur + 0.4) { const k = t - F.t0 - (p.v.x * 13.1 + p.v.z * 7.3) % 0.35; if (k > 0 && k < F.dur) dy = Math.max(0, Math.sin(k * 9.5)) * F.alto * (1 - k / F.dur * 0.5); }
        p.A.dy = dy;
      }
      if (F && t > F.t0 + F.dur + 0.5) Dd.festa = null;
    }

    // ---- A TORCIDA
    function tickTorcida(id, Dd, dt) {
      const t = agora();
      Dd.tNasce = (Dd.tNasce || 0) - dt;
      for (const p of Dd.torc) {
        if (p.fase === 'fora') {
          if (t < p.cheg || (p.sai != null && t >= p.sai) || Dd.tNasce > 0) continue;
          const chegou = t > p.cheg + 0.25;                                 // a hora de chegar já passou faz tempo: aparece no lugar (se ninguém vê)
          if (chegou && podeAparecer(p.v.x, p.v.z)) { p.A = pessoaLeve(p.fem, false); noLugar(p); Dd.tNasce = 0.12; Dd.colT = null; continue; }   // (um de cada vez: sem engasgo)
          if (!podeAparecer(p.v.sai.x, p.v.sai.z)) continue;
          Dd.tNasce = 0.7;
          const A = p.A = pessoaLeve(p.fem, false); Dd.colT = null; por(A, p.v.sai.x, p.v.sai.z); p.fase = 'indo';
          ir(A, p.v.rota, 1.25).then(() => { if (p.A === A && p.fase === 'indo') noLugar(p); });
        } else if (p.fase === 'la') {
          if (p.cong > 0 && --p.cong === 0) try { api.congelarAtor(p.A); } catch (e) { /* fica sem congelar */ }
          if (p.sai != null && t >= p.sai) {                                // vai embora: volta pela rota até a rua
            const A = p.A; p.fase = 'saindo'; A.dy = 0;
            const volta = p.v.rota.slice(0, -1).reverse().concat([[p.v.sai.x, p.v.sai.z]]);
            ir(A, volta, 1.3).then(() => { p.fase = 'sumindo'; p.tSome = 0; });
          }
        } else if (p.fase === 'sumindo') {                                  // na rua: some quando ninguém está vendo; vendo, segue pelas calçadas até longe
          p.tSome += dt;
          if (podeAparecer(p.A.x, p.A.z) || p.tSome > 60) { soltar(p.A); p.A = null; p.fase = 'foi'; } else if (!p.longeIdo && !p.A.mov) { p.longeIdo = true; irLonge(p.A); }
        }
      }
    }
    // segue pela rede de calçadas da cidade até um ponto a mais de 45 m do jogador (lá some sem ninguém ver)
    function irLonge(A) {
      const s = S(), J = s.jog, N = s.rede || []; let b = null, bd = 1e9;
      for (const n of N) { if (Math.hypot(n.x - J.x, n.z - J.z) < 45) continue; const d = Math.hypot(n.x - A.x, n.z - A.z); if (d < bd) { bd = d; b = n; } }
      if (!b) return; let cam = null; try { cam = api.caminhoRede(A.x, A.z, b.x, b.z); } catch (e) { cam = null; }
      if (cam && cam.length) ir(A, cam.map((q) => [q.x, q.z]), 1.3);
    }
    function noLugar(p) { const A = p.A, v = p.v; A.mov = null; A.vAtual = 0; por(A, v.x, v.z, v.yaw); poseLeve(A, 0.016); p.fase = 'la'; p.cong = 2; }
    // a hora de ir embora de cada um (a maioria em ~20 min; os fanáticos depois dos jogadores)
    function marcarSaida(Dd, t0) {
      if (Dd.fim != null) return; Dd.fim = t0;
      Dd.torc.forEach((p, i) => { p.sai = p.fiel ? t0 + 0.55 + (i % 3) * 0.04 : t0 + 0.04 + ((i * 37) % 11) / 11 * 0.32; });
    }

    // ---- O CAMPO: os times chegam, aquecem; sem o jogador, o portão tranca e o jogo acontece lá dentro
    const PONTOS_AQ = [[-0.86, -0.45], [-0.62, 0.42], [-0.4, -0.1], [-0.25, 0.55], [-0.7, 0.05], [-0.33, -0.6]];
    const CASAS = [[-0.62, -0.45], [-0.62, 0.45], [-0.3, 0], [0.0, -0.55], [0.0, 0.55], [0.22, 0], [-0.45, 0]];   // as posições no jogo (fração do campo; o goleiro à parte)
    const golU = (id) => (id === 'sin' ? 15 : 11.8);
    // os jogadores do campo: a ficha de cada um entra numa fila e o boneco nasce aos poucos (no máximo 2 por quadro: sem engasgo);
    //   na cena (tela preta) nascem todos de uma vez
    function criarCampo(id, Dd, chegando, deUmaVez) {
      const D = DEF[id], G = geo(id), L = ladosDoJogo(D, Dd.g), fila = [];
      L.forEach((lista, lado) => { let k = 0; lista.forEach((j, i) => { const c = j.gk ? [-0.93, 0] : CASAS[k++ % CASAS.length]; fila.push({ j, lado, i, n: lista.length, c }); }); });
      Dd.campo = { atores: [], fila, chegando, fase: chegando ? 'chegando' : 'aquece', bola: null };
      if (deUmaVez) while (fila.length) nascerJogador(id, Dd.campo, fila.shift());
      if (chegando) festa(Dd, 1.6, 0.1);
    }
    function nascerJogador(id, Q, f) {
      const G = geo(id), sai = vagas(id)[0].sai, { j, lado, i, c } = f, [pu, pv] = PONTOS_AQ[i % PONTOS_AQ.length], s0 = lado ? -1 : 1;
      const A = jogadorLeve(j, false);                                       // (o desvio liga só com o jogador perto: colisaoPerto)
      Object.assign(A, { lado, j, aq: { u: s0 * pu * G.U, v: s0 * pv * G.V, ang: Math.random() * 6.28, raio: 0.8 + (i % 3) * 0.35, vel: 0.9 + Math.random() * 0.5 }, casa: [s0 * c[0] * (golU(id) - 0.3), s0 * c[1] * G.V], gk: j.gk });
      const [x0, z0] = G.w(A.aq.u, A.aq.v);
      if (Q.chegando) { por(A, sai.x, sai.z); A.escondido = true; A.espera = (lado * f.n + i) * 0.55; A.rotaChega = [[G.out.x, G.out.z], [G.dentro.x, G.dentro.z], [x0, z0]]; }
      else por(A, x0, z0, yawPara(x0, z0, G.cx, G.cz));
      Q.atores.push(A); Q.colide = null;                                     // (a colisão é refeita com o novo)
      return A;
    }
    function tirarCampo(id) {
      const Dd = M.dia[id]; if (!Dd || !Dd.campo) return;
      for (const A of Dd.campo.atores) soltar(A);
      if (Dd.campo.juiz) soltar(Dd.campo.juiz);
      if (Dd.campo.bola) { const b = Dd.campo.bola.m; if (b.parent) b.parent.remove(b); }
      Dd.campo = null;
    }
    // o aquecimento: cada um trotando em volta do seu ponto (o goleiro se alongando); vale também durante a cena da abertura
    function aquecer(id, Q, dt) {
      const G = geo(id);
      for (const A of Q.atores) {                                // trotando em volta do ponto (o goleiro se alongando)
        if (A.mov || A.rotaChega || A.vindo) continue;
        const q = A.aq;
        if (A.gk) { const [x, z] = G.w(q.u, q.v); por(A, x, z, yawPara(x, z, G.cx, G.cz)); A.vAtual = 0; A.poseL = POSE.alonga; continue; }
        if (A.esperaJog) continue;
        q.ang += dt * q.vel / q.raio;
        const [x, z] = G.w(q.u + Math.cos(q.ang) * q.raio, q.v + Math.sin(q.ang) * q.raio), [x2, z2] = G.w(q.u + Math.cos(q.ang + 0.1) * q.raio, q.v + Math.sin(q.ang + 0.1) * q.raio);
        A.x = x; A.z = z; A.y = api.altura(x, z); A.yaw = A.yawAlvo = yawPara(x, z, x2, z2); A.vAtual = q.vel; A.corre = false;
      }
    }
    // o jogador (e as pessoas da cidade) só precisam desviar dos bonecos do dia de jogo quando ele está perto do campo: fora disso ninguém
    //   entra na conta de desvio (S.atoresExtra, que cada pessoa da cidade e cada carro percorre a cada passo)
    function colisaoPerto(id, lista, chave, Dd) {
      const s = S(), G = geo(id), r = G.r, J = s.jog, perto = !s.dentro && J.x > r.x0 - 9 && J.x < r.x1 + 9 && J.z > r.z0 - 9 && J.z < r.z1 + 9;
      if (Dd[chave] === perto && !lista.some((A) => !!A.colide !== perto)) return; Dd[chave] = perto; s.atoresExtra = s.atoresExtra || [];
      for (const A of lista) { if (!A || A.solto) continue; const i = s.atoresExtra.indexOf(A); if (perto && i < 0) { s.atoresExtra.push(A); A.colide = true; } else if (!perto && i >= 0) { s.atoresExtra.splice(i, 1); A.colide = false; } }
    }
    function tickCampo(id, Dd, dt) {
      const G = geo(id), t = agora(), Q = Dd.campo, g = Dd.g, D = DEF[id];
      if (Q) { for (let k = 0; k < 2 && Q.fila && Q.fila.length; k++) nascerJogador(id, Q, Q.fila.shift()); Dd.tColC = (Dd.tColC || 0) - dt; if (Dd.tColC <= 0 || Q.colide === null) { Dd.tColC = 0.5; Q.colide = false; colisaoPerto(id, Q.juiz ? Q.atores.concat([Q.juiz]) : Q.atores, 'colC', Dd); } }   // (2 vezes por segundo, ou quando alguém nasce)
      if (!Q) {
        if (g.feito && !Dd.bgJogo) return;                                   // o jogador jogou (ou o jogo já foi): o campo fica vazio
        const ninguemVe = longeDoJog(G.cx, G.cz, RAIO_LONGE) || !naVista(G.cx, G.cz);
        if (t >= Dd.H - 0.75 && t < Dd.H + 0.5) criarCampo(id, Dd, !ninguemVe);
        else if ((t >= Dd.H + 0.5 && t < Dd.H + 1.5 && !g.feito || Dd.bgJogo && t < Dd.H + 1.5) && ninguemVe) { criarCampo(id, Dd, false, true); comecarJogo(id, Dd); }
        return;
      }
      if (Q.fase === 'chegando') {
        let todos = true;
        for (const A of Q.atores) {
          if (A.rotaChega) { A.espera -= dt; todos = false; if (A.espera <= 0 && podeAparecer(A.x, A.z)) { const r = A.rotaChega; A.rotaChega = null; A.escondido = false; A.vindo = true; ir(A, r, 3.0, true).then(() => { A.vindo = false; }); } }
          else if (A.vindo) todos = false;
        }
        if (todos && !(Q.fila && Q.fila.length)) Q.fase = 'aquece';
      }
      if (Q.fase === 'chegando' || Q.fase === 'aquece') {
        aquecer(id, Q, dt);
        if (g.feito && !Dd.bgJogo) { Q.fase = 'fim'; marcarSaida(Dd, t); return; }   // (o jogo já foi: ninguém fica aquecendo à toa)
        // passou do horário: o capitão do nosso time fica perto do portão, olhando para fora, esperando o jogador
        if (t >= Dd.H && ehNosso(D, g) && !Q.esperando) {
          const cap = Q.atores.find((A) => A.lado === 0 && !A.gk); if (cap) { Q.esperando = cap; cap.esperaJog = true; const [gu, gv] = G.l(G.dentro.x, G.dentro.z), [x, z] = G.w(gu * 0.82, gv * 0.82); ir(cap, [[x, z]], 1.4).then(() => { cap.yaw = cap.yawAlvo = yawPara(cap.x, cap.z, G.out.x, G.out.z); cap.poseL = POSE.cintura; }); }
        }
        if (t >= Dd.H + 0.5 && !g.feito && !M.cena) comecarJogo(id, Dd);
        return;
      }
      if (Q.fase === 'jogo') {
        if (t >= Dd.H + 1.5) { acabarJogo(id, Dd); return; }
        if (longeDoJog(G.cx, G.cz, RAIO_LONGE)) { Q.acum = (Q.acum || 0) + dt; if (Q.acum < 0.2) return; dt = Q.acum; }   // longe: a conta a 5 vezes por segundo
        Q.acum = 0; jogoDeFundo(id, Dd, Math.min(dt, 0.25)); return;
      }
      if (Q.fase === 'fim') {
        if (t >= Dd.fim + 0.25 && !Q.saindo) {                               // os jogadores vão embora pelo portão, um atrás do outro
          Q.saindo = true; const sai = vagas(id)[0].sai;
          Q.atores.forEach((A, i) => { A.poseL = null; setTimeout(() => { if (!M.leves.has(A)) return; ir(A, [[G.dentro.x, G.dentro.z], [G.out.x, G.out.z], [sai.x, sai.z]], 1.35).then(() => { A.foi = true; A.tSome = 0; }); }, i * 700); });   // (0,9 m entre um e outro)
        }
        if (Q.saindo) {
          for (let k = Q.atores.length - 1; k >= 0; k--) { const A = Q.atores[k]; if (!A.foi) continue; A.tSome += dt; if (podeAparecer(A.x, A.z) || A.tSome > 60) { soltar(A); Q.atores.splice(k, 1); } else if (!A.longeIdo && !A.mov) { A.longeIdo = true; irLonge(A); } }
          if (!Q.atores.length) tirarCampo(id);
        }
      }
    }
    // ---- o portão trancado (colisão, o portão com cadeado e o aviso)
    function trancar(id) {
      const Dd = M.dia[id]; if (!Dd || Dd.tranca) return;
      const s = S(), G = geo(id), gx = (G.out.x + G.dentro.x) / 2, gz = (G.out.z + G.dentro.z) / 2, larg = id === 'sin' ? 3.5 : 4.0;
      const col = { x0: gx - larg / 2 - 0.2, x1: gx + larg / 2 + 0.2, z0: gz - 0.15, z1: gz + 0.15 }, arr = s.col; arr.push(col);   // (arr: a lista da rua; dentro de um prédio a S.col é outra)
      const g3 = new api.Geo(), y0 = api.altura(gx, gz);
      g3.box(larg, 0.06, 0.06, '#5a6066', gx, y0 + 0.1, gz); g3.box(larg, 0.06, 0.06, '#5a6066', gx, y0 + 1.95, gz); g3.box(0.06, 1.85, 0.06, '#5a6066', gx, y0 + 0.16, gz);
      for (let i = 0; i <= 8; i++) g3.box(0.025, 1.85, 0.025, '#8a9096', gx - larg / 2 + i * larg / 8, y0 + 0.16, gz);   // a tela do portão
      g3.box(0.32, 0.04, 0.08, '#9a9aa0', gx, y0 + 1.06, gz); g3.box(0.1, 0.12, 0.05, '#d8b43a', gx, y0 + 0.96, gz - 0.05);   // a corrente e o cadeado
      const m = g3.malha(api.MAT); s.grupo.add(m);
      Dd.tranca = { col, m, arr };
      const J = S().jog, r = G.r;
      if (J.x > r.x0 && J.x < r.x1 && J.z > r.z0 && J.z < r.z1) api.preto(true, 250).then(() => { J.x = G.out.x; J.z = G.out.z - 0.5; J.y = api.altura(J.x, J.z); J.rota = null; return api.preto(false, 350); }).catch(() => {});   // ficou lá dentro sem ir jogar: sai pelo portão (com tela preta)
    }
    function destrancar(id) {
      const Dd = M.dia[id]; if (!Dd || !Dd.tranca) return; const s = S(), T0 = Dd.tranca; Dd.tranca = null;
      const L0 = T0.arr || s.col, i = L0.indexOf(T0.col); if (i >= 0) L0.splice(i, 1); void s;
      if (T0.m.parent) T0.m.parent.remove(T0.m); T0.m.geometry.dispose();
    }

    // ---- O JOGO DE FUNDO: uma bola e um cérebro (quem tem a bola conduz e toca; o mais perto de cada time corre nela; o resto acompanha a
    //   jogada da sua posição; o goleiro anda na linha). Os gols saem nos minutos sorteados do placar de verdade.
    function preSimular(id, g) {
      if (g.pre) return g.pre;
      const D = DEF[id], C = camp(id), cl = Object.assign({}, g); delete cl.pre; simularPlacar(D, C, cl);
      g.pre = { gc: cl.gc, gf: cl.gf, pen: cl.pen || null }; return g.pre;
    }
    function comecarJogo(id, Dd) {
      const D = DEF[id], g = Dd.g, Q = Dd.campo, G = geo(id); if (!Q) return;
      const P = preSimular(id, g), ladoC = ehNosso(D, g) ? (g.c === nossoI(D) ? 0 : 1) : 0;
      const gols = []; for (let i = 0; i < P.gc; i++) gols.push(ladoC); for (let i = 0; i < P.gf; i++) gols.push(1 - ladoC);
      const n = gols.length; for (let i = n - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [gols[i], gols[k]] = [gols[k], gols[i]]; }
      Q.gols = gols.map((lado, i) => ({ lado, t: Dd.H + 0.55 + (i + 0.3 + Math.random() * 0.4) / Math.max(1, n) * 0.85 }));
      Q.fase = 'jogo'; Q.placar = [0, 0]; Q.pausa = 0; Dd.bgJogo = true; Q.esperando = null;
      for (const A of Q.atores) { A.esperaJog = false; A.poseL = null; A.mov = null; A.vindo = false; A.rotaChega = null; A.escondido = false; [A.u, A.v] = G.l(A.x, A.z); }
      // os gols que já deviam ter saído (voltou de dentro de um lugar no meio do jogo)
      const t = agora(); while (Q.gols.length && Q.gols[0].t < t - 0.02) { Q.placar[Q.gols.shift().lado]++; }
      const bm = new THREE.Mesh(BOLA_GEO(), BOLA_MAT()); S().grupo.add(bm);
      if (!Q.juiz) { const R = Q.juiz = leve(api.criarNPCFixo(api.apFixa(5353, 'M'), false, 7, ['#1c1c1f', '#1c1c1f', '#f2c230', '#1c1c1f']), false); const [x, z] = G.w(0, -3); por(R, x, z, yawPara(x, z, G.cx, G.cz)); [R.u, R.v] = [0, -3]; }   // o juiz também (acompanha a bola de longe)
      Q.bola = { m: bm, u: 0, v: 0, h: 0, voo: null, dono: null };
      const saida = Math.random() < 0.5 ? 0 : 1, ja = longeDoJog(G.cx, G.cz, RAIO_LONGE) || !naVista(G.cx, G.cz);   // ninguém vendo: já na posição; senão eles vão andando até ela
      reposicionar(id, Dd, saida, ja); if (!ja) { Q.pausa = 3.2; Q.volta = true; Q.saidaProx = saida; }
      trancar(id); festa(Dd, 1.8, 0.12);
      if (!longeDoJog(G.cx, G.cz, 40)) try { Som.apito(0.5); } catch (e) { /* nada */ }
    }
    let _bg = null, _bmat = null;
    const BOLA_GEO = () => _bg || (_bg = new THREE.SphereGeometry(0.11, 10, 7));
    const BOLA_MAT = () => _bmat || (_bmat = new THREE.MeshLambertMaterial({ color: 0xf4f4f0 }));
    // todo mundo na sua posição; a bola no meio com quem dá a saída
    function reposicionar(id, Dd, saida, ja) {
      const Q = Dd.campo, G = geo(id);
      for (const A of Q.atores) {
        const [u, v] = A.casa, uu = A.gk ? u : A.lado ? Math.max(u, 1.2) : Math.min(u, -1.2);   // na saída, cada time no seu campo
        A.u = ja ? uu : A.u; A.v = ja ? v : A.v; A.alvoU = uu; A.alvoV = v;
        if (ja) { const [x, z] = G.w(uu, v); por(A, x, z, yawPara(x, z, G.cx, G.cz)); }
      }
      const b = Q.bola; b.u = 0; b.v = 0; b.h = 0; b.voo = null;
      const L = Q.atores.filter((A) => A.lado === saida && !A.gk); b.dono = L.sort((a, c) => Math.abs(a.casa[0]) - Math.abs(c.casa[0]))[0] || null;
      if (b.dono) { b.dono.u = saida ? 0.35 : -0.35; b.dono.v = 0; }
      Q.tPosse = 1.2;
    }
    function jogoDeFundo(id, Dd, dt) {
      const Q = Dd.campo, G = geo(id), b = Q.bola, GU = golU(id), UL = GU - 0.3, VL = G.V, t = agora(), longe = longeDoJog(G.cx, G.cz, RAIO_LONGE);
      if (Q.pausa > 0) {                                                     // depois do gol: festa e todos voltando para a saída
        Q.pausa -= dt;
        if (Q.pausa < 1.6 && !Q.volta) { Q.volta = true; for (const A of Q.atores) A.poseL = null; reposicionar(id, Dd, Q.saidaProx, false); }
        if (Q.volta) moverTodos(id, Dd, dt, 2.6); else for (const A of Q.atores) A.vAtual = 0;
        desenharBola(id, Dd, longe); return;
      }
      Q.volta = false;
      const devido = Q.gols.length && t >= Q.gols[0].t ? Q.gols[0] : null;
      if (b.voo) {
        const V = b.voo; V.k += dt / V.dur; const k = Math.min(1, V.k);
        b.u = V.u0 + (V.u1 - V.u0) * k; b.v = V.v0 + (V.v1 - V.v0) * k; b.h = Math.sin(k * Math.PI) * V.alto;
        if (k >= 1) {
          b.voo = null; b.h = 0;
          if (V.gol) { const lado = V.lado; Q.placar[lado]++; if (Q.gols.length && Q.gols[0].lado === lado) Q.gols.shift(); Q.pausa = 4.2; Q.saidaProx = 1 - lado; festa(Dd, 2.6, 0.18); if (V.quem) { V.quem.poseL = POSE.festa; V.quem.tP = 0; } b.dono = null; if (!longe) try { Som.apito(0.35); } catch (e) { /* nada */ } }
          else if (V.para) { b.dono = V.para; Q.tPosse = 0.8 + Math.random() * 1.6; }
          else { const gk = Q.atores.find((A) => A.gk && A.lado !== V.lado); b.dono = gk || null; Q.tPosse = 1.2; }
        }
      } else if (b.dono) {
        const A = b.dono, ataca = A.lado ? -1 : 1;
        b.u = A.u + ataca * 0.32; b.v = A.v;
        Q.tPosse -= dt;
        const naArea = Math.abs(ataca * GU - A.u) < 7.5;
        if (devido && devido.lado !== A.lado) Q.tPosse = Math.min(Q.tPosse, 0.15);
        if (devido && devido.lado === A.lado && t > devido.t + 0.05) Q.tPosse = Math.min(Q.tPosse, 0.3);
        const roubo = !devido || devido.lado !== A.lado ? Q.atores.find((B) => B.lado !== A.lado && !B.gk && Math.hypot(B.u - A.u, B.v - A.v) < 0.7) : null;
        if (roubo && Math.random() < dt * 0.9) { b.dono = roubo; Q.tPosse = 0.6 + Math.random(); }
        else if (Q.tPosse <= 0) {
          if (A.gk) passar(Q, A, GU);
          else if (devido && devido.lado === A.lado && (naArea || t > devido.t + 0.05)) chutar(Q, A, GU, VL, true);   // (atrasado: chuta de onde estiver)
          else if (naArea && Math.random() < 0.35 && !devido) chutar(Q, A, GU, VL, false);
          else passar(Q, A, GU);
        }
      } else {                                                               // bola solta: o mais perto pega
        let m = null, dm = 1e9; for (const A of Q.atores) { const d = Math.hypot(A.u - b.u, A.v - b.v); if (d < dm) { dm = d; m = A; } }
        if (m && dm < 0.5) { b.dono = m; Q.tPosse = 0.8; }
      }
      if (devido && b.dono && b.dono.lado !== devido.lado && !b.voo) {     // um gol tem que sair agora: a bola vai para quem faz
        const L = Q.atores.filter((A) => A.lado === devido.lado && !A.gk); if (L.length) { const B = L[Math.floor(Math.random() * L.length)]; b.dono = B; Q.tPosse = 1.4; }
      }
      // os alvos de cada um
      const bu = b.voo ? b.voo.u1 : b.u, bv = b.voo ? b.voo.v1 : b.v;
      const perto = [0, 1].map((lado) => { if (b.dono && b.dono.lado === lado) return null; let m = null, dm = 1e9; for (const A of Q.atores) {   // (só quem marca vai na bola; o time com a bola guarda posição)
 if (A.lado !== lado || A.gk || A === b.dono) continue; const d = Math.hypot(A.u - bu, A.v - bv); if (d < dm) { dm = d; m = A; } } return m; });
      for (const A of Q.atores) {
        const ataca = A.lado ? -1 : 1;
        if (A.gk) { A.alvoU = -ataca * (GU - 0.7); A.alvoV = Math.max(-1.4, Math.min(1.4, bv * 0.35)); A.vMax = 2.2; continue; }
        if (A === b.dono) { A.alvoU = A.u + ataca * 1.2; A.alvoV = A.v + Math.sin(t * 40 + A.ph) * 0.6 - A.v * 0.15; A.vMax = 3.0; continue; }
        if (A === perto[0] || A === perto[1]) { const du = A.u - bu, dv = A.v - bv, d = Math.hypot(du, dv) || 1, enc = b.dono ? 0.9 : 0; A.alvoU = bu + du / d * enc; A.alvoV = bv + dv / d * enc; A.vMax = 3.6; continue; }   // (quem marca para a 0,9 m de quem tem a bola: encosta, não entra nele)
        A.alvoU = Math.max(-UL, Math.min(UL, A.casa[0] + bu * 0.45)); A.alvoV = Math.max(-VL + 0.4, Math.min(VL - 0.4, A.casa[1] * 0.8 + bv * 0.3)); A.vMax = 2.4;
      }
      moverTodos(id, Dd, dt, 0); desenharBola(id, Dd, longe);
    }
    function passar(Q, A, GU) {
      const ataca = A.lado ? -1 : 1, L = Q.atores.filter((B) => B.lado === A.lado && B !== A && !B.gk);
      if (!L.length) return; L.sort((a, c) => (c.u - a.u) * ataca - (Math.random() - 0.3) * 6);
      const B = L[0], d = Math.hypot(B.u - Q.bola.u, B.v - Q.bola.v);
      Q.bola.voo = { u0: Q.bola.u, v0: Q.bola.v, u1: B.u + ataca * 0.4, v1: B.v, k: 0, dur: Math.max(0.35, d / 11), alto: d > 8 ? 0.9 : 0.12, para: B, lado: A.lado };
      Q.bola.dono = null; void GU;
    }
    function chutar(Q, A, GU, VL, gol) {
      const ataca = A.lado ? -1 : 1, alvoV = gol ? (Math.random() - 0.5) * 3.2 : (Math.random() < 0.5 ? -1 : 1) * (2.6 + Math.random() * 1.5);
      const d = Math.hypot(ataca * (GU + 0.6) - Q.bola.u, alvoV - Q.bola.v);
      Q.bola.voo = { u0: Q.bola.u, v0: Q.bola.v, u1: ataca * (GU + (gol ? 0.6 : 1.2)), v1: alvoV, k: 0, dur: Math.max(0.3, d / 17), alto: gol ? 0.6 : 1.1, gol, lado: A.lado, quem: A };
      Q.bola.dono = null; void VL;
    }
    function moverTodos(id, Dd, dt, vRepos) {
      const Q = Dd.campo, G = geo(id);
      for (const A of Q.atores) {
        if (A.mov) continue;
        const du = A.alvoU - A.u, dv = A.alvoV - A.v, d = Math.hypot(du, dv), vmax = vRepos || A.vMax || 2.4;
        let v = 0; if (d > 0.15) { v = Math.min(vmax, d * 2.2); const p = Math.min(d, v * dt); A.u += du / d * p; A.v += dv / d * p; }
        const [x, z] = G.w(A.u, A.v);
        if (d > 0.15) { const [x2, z2] = G.w(A.u + du, A.v + dv); A.yaw = A.yawAlvo = yawPara(x, z, x2, z2); }
        else if (Q.bola) { const [bx, bz] = G.w(Q.bola.u, Q.bola.v); A.yaw = A.yawAlvo = yawPara(x, z, bx, bz); }
        A.x = x; A.z = z; A.y = api.altura(x, z); A.vAtual = v; A.corre = v > 2.4;
      }
      const R = Q.juiz;                                                      // o juiz: uns 3 m de lado da bola, sem entrar na jogada
      if (R && Q.bola) {
        const VL0 = geo(id).V - 0.6, tu = Math.max(-golU(id) + 2, Math.min(golU(id) - 2, Q.bola.u - 1.5)), tv = Math.max(-VL0, Math.min(VL0, Q.bola.v > 0 ? Q.bola.v - 5 : Q.bola.v + 5)), du = tu - R.u, dv = tv - R.v, d = Math.hypot(du, dv);
        let v = 0; if (d > 0.4) { v = Math.min(3.4, d * 1.6); const p = Math.min(d, v * dt); R.u += du / d * p; R.v += dv / d * p; }
        for (const A of Q.atores) { const eu = R.u - A.u, ev = R.v - A.v, d2 = Math.hypot(eu, ev); if (d2 < 1.8 && d2 > 1e-4) { R.u += eu / d2 * (1.8 - d2); R.v += ev / d2 * (1.8 - d2); } }   // (o juiz se afasta de quem chega perto)
        const [x, z] = G.w(R.u, R.v), [bx, bz] = G.w(Q.bola.u, Q.bola.v); R.x = x; R.z = z; R.y = api.altura(x, z); R.yaw = R.yawAlvo = yawPara(x, z, bx, bz); R.vAtual = v; R.corre = v > 2.4;
      }
      const L = Q.atores;                                                    // ninguém dentro de ninguém: quem chega a menos de 1 m é empurrado (12 jogadores: 66 contas, duas vezes)
      for (let it = 0; it < 2; it++) for (let i = 0; i < L.length; i++) for (let k = i + 1; k < L.length; k++) {   // (duas passadas: quem empurra um não fica dentro de outro)
        const A = L[i], B = L[k], du = B.u - A.u, dv = B.v - A.v, d = Math.hypot(du, dv);
        if (d < 1.0 && d > 1e-4) { const e = (1.0 - d) / 2, nu = du / d, nv = dv / d; A.u -= nu * e; A.v -= nv * e; B.u += nu * e; B.v += nv * e; for (const C of [A, B]) { const [x, z] = G.w(C.u, C.v); C.x = x; C.z = z; } }
      }
    }
    function desenharBola(id, Dd, longe) {
      const b = Dd.campo.bola; if (!b) return; b.m.visible = !longe; if (longe) return;
      const G = geo(id), [x, z] = G.w(b.u, b.v); b.m.position.set(x, api.altura(x, z) + 0.11 + b.h, z);
    }
    function acabarJogo(id, Dd) {
      const Q = Dd.campo, G = geo(id);
      Q.fase = 'fim'; Dd.bgJogo = false; destrancar(id);
      while (Q.gols && Q.gols.length) Q.placar[Q.gols.shift().lado]++;   // (gol que não deu tempo de sair também conta: é o placar de verdade)
      if (Q.juiz) { Q.juiz.vAtual = 0; Q.juiz.poseL = POSE.apito; Q.atores.push(Q.juiz); Q.juiz = null; }   // (o juiz sai junto com os jogadores)
      if (Q.bola) { const bm = Q.bola.m; if (bm.parent) bm.parent.remove(bm); Q.bola = null; }
      for (const A of Q.atores) { if (A.lado == null) continue; A.vAtual = 0; A.mov = null; const ganhou = Q.placar[A.lado] > Q.placar[1 - A.lado]; A.poseL = ganhou ? POSE.festa : null; A.tP = 0; }
      marcarSaida(Dd, agora()); festa(Dd, 2.2, 0.12);
      if (!longeDoJog(G.cx, G.cz, 40)) try { Som.apitoFinal(); } catch (e) { /* nada */ }
    }

    // a bola solta do racha (a roda da cidade) sai do campo enquanto o torneio usa o campo
    function bolaDaRoda(id, vis) {
      const R = (S().rodas || []).find((q) => q.nome === (id === 'sin' ? 'sintetico' : 'quadra')); if (!R || !R.bola || !R.bola.mesh) return;
      if (R.bola.mesh.visible !== vis) { R.bola.mesh.visible = vis; if (R.bola.sombra) R.bola.sombra.visible = vis; }
    }
    // ---- o tique do dia: a torcida, o campo e a festa (um por campo)
    function tickDia(id, dt) {
      const s = S(); { const Dd0 = M.dia[id]; bolaDaRoda(id, !(M.cena && M.cenaId === id) && !(Dd0 && Dd0.campo)); }
      if (s.dentro) { const Dd0 = M.dia[id]; if (Dd0) { colisaoPerto(id, Dd0.torc.map((p) => p.A).filter(Boolean), 'colT', Dd0); if (Dd0.campo) colisaoPerto(id, Dd0.campo.atores, 'colC', Dd0); } return; }   // dentro de um prédio: tudo fica parado onde está (a rua não é desenhada) e ninguém entra na conta de desvio; na volta continua de onde parou, sem recriar ninguém
      if (M.cena) { const Dd = M.dia[id]; if (Dd) { if (Dd.cenaAq && Dd.campo) aquecer(id, Dd.campo, dt); tickFesta(Dd); } return; }   // a cena do dia de jogo cuida de quem está nela (o aquecimento e a festa continuam)
      const Dd = diaDoCampo(id);
      if (!Dd) { if (M.dia[id]) dispersarDia(id, dt); return; }
      const t = agora();
      if (Dd.g.feito && Dd.fim == null && !Dd.bgJogo) marcarSaida(Dd, t);   // o jogo acabou (com o jogador, ou simulado): a torcida vai saindo
      if (t >= Dd.H + 2.6 && Dd.fim == null) marcarSaida(Dd, t);
      if (t >= Dd.H + 1.5 && Dd.fim == null && !Dd.bgJogo && !Dd.campo) marcarSaida(Dd, Dd.H + 1.5);   // voltou de algum lugar depois do jogo: ninguém chega mais
      tickTorcida(id, Dd, dt); tickCampo(id, Dd, dt); tickFesta(Dd);
      Dd.tCol = (Dd.tCol || 0) - dt; if (Dd.tCol <= 0 || Dd.colT === null) { Dd.tCol = 0.5; colisaoPerto(id, Dd.torc.map((p) => p.A).filter(Boolean), 'colT', Dd); }   // (a torcida no desvio só com o jogador perto; conferido 2 vezes por segundo)
    }
    function dispersarDia(id, dt) {                                         // o dia virou (ou o torneio acabou): quem ainda está lá vai embora andando
      const Dd = M.dia[id]; if (!Dd) return;
      if (Dd.fim == null) marcarSaida(Dd, agora() - 0.6);
      const Q = Dd.campo; if (Q && Q.fase === 'jogo') acabarJogo(id, Dd); else if (Q && Q.fase !== 'fim') { Q.fase = 'fim'; Q.fila = []; destrancar(id); }
      tickTorcida(id, Dd, dt); if (Dd.campo) tickCampo(id, Dd, dt);
      if (Dd.torc.every((p) => !p.A) && !Dd.campo) limparDia(id);
    }

    // ---------------------------------------------------------------- as missões do dia (todo jogo do torneio é missão)
    function missao() {
      const out = [];
      for (const id of ['sin', 'fut']) {
        const g = jogoDeHoje(id); if (!g) continue;
        const D = DEF[id], C = camp(id), H = horaDa(C, g.r, D); if (dados().hora > H + 0.5) continue;
        out.push(Tf('Missão: {0} ({1}): {2} x {3} às {4}, {5}.', T(D.nome), faseNome(g), nomeT(D, g.c), nomeT(D, g.f), fmt(H), id === 'sin' ? T('no sintético Doutor Bryan') : T('na quadra de futsal')));
      }
      return out.join('\n');
    }
    // (8.9.0) os mesmos jogos em partes, para as linhas do celular (celularCidade.js): [{ id, nome, fase, c, f, h }]
    function jogosHoje() {
      const L = []; for (const id of ['sin', 'fut']) { const g = jogoDeHoje(id); if (!g) continue; const D = DEF[id], h = horaDa(camp(id), g.r, D); if (dados().hora <= h + 0.5) L.push({ id, nome: T(D.nome), fase: faseNome(g), c: nomeT(D, g.c), f: nomeT(D, g.f), h }); }
      return L;
    }
    function avisoDoDia(id) {
      const s = S(), C = camp(id), g = jogoDeHoje(id), d = dados(); if (!g || s.modo !== 'livre' || M.cena) return;
      const D = DEF[id], H = horaDa(C, g.r, D), ch = 'd' + d.dia;
      if (d.hora >= 7 && d.hora < H + 0.5 && !C.avisos[ch]) {
        C.avisos[ch] = true; M.fila.push({ id, tipo: 'hoje', g });
        try { api.mostrarMissao(); } catch (e) { /* nada */ }
        const G = geo(id); if (G && !s.dentro && !s.marca) api.definirMarca(G.out.x, G.out.z);
      }
    }

    // ---------------------------------------------------------------- tick e alvos
    let tLento = 0;
    function tick(dt) {
      const s = S(); if (!s || !s.dados) return;
      if ((tLento -= dt) <= 0) {
        tLento = 0.5;
        if (!M.cena) { tickChuva(); fecharRodadas('sin'); fecharRodadas('fut'); }
        checarConvites();
        avisoDoDia('sin'); avisoDoDia('fut');
      }
      for (const id of ['sin', 'fut']) { try { tickDia(id, dt); } catch (e) { if (!M.erro) { M.erro = true; console.warn('[Torneios]', e); } } }   // (8.0.37) a torcida e o campo, leves
      try { tickLeves(dt); } catch (e) { if (!M.erroL) { M.erroL = true; console.warn('[Torneios] atores leves:', e); } }
      tickMensagens(dt);
    }
    // quando cada convite acontece
    function checarConvites() {
      const s = S(), d = dados(), f = api.fut(), C1 = camp('sin'), C2 = camp('fut');
      if (s.modo !== 'livre' || M.cena) return;
      let V = null; try { V = s.varzea && s.varzea._fns ? s.varzea._fns.camp() : null; } catch (e) { V = null; }
      const varzeaComecou = !!(V && V.etapa !== 'nada' && V.etapa !== 'recusou') || !!(d.pro && d.pro.clube);
      // 1) o João: duas semanas depois do 1º racha (saves antigos: a conta começa agora)
      if (C1.etapa === 'nada' && (f.jogos | 0) > 0 && !varzeaComecou) {
        if (!f.primeiroDia) f.primeiroDia = d.dia;
        if ((d.dia || 1) >= f.primeiroDia + PRIMEIRO_CONVITE && d.hora >= 8 && d.hora < 21) { iniciar('sin', 'msg'); M.fila.push({ tipo: 'joao' }); api.gravar(d.ponto || 'chegada'); }
      }
      // 2) e 3) o próximo torneio: quem não estava no último jogo recebe por mensagem
      for (const [id, C] of [['sin', C1], ['fut', C2]]) {
        if (C.etapa === 'fim' && C.proxPendente && !C.proxFeito && !M.fila.some((x) => x.tipo === 'convite' && x.id === id)) {
          if (id === 'fut' && varzeaComecou) { C.proxFeito = true; continue; }
          if (id === 'sin' && C2.etapa !== 'nada') { C.proxFeito = true; continue; }
          M.fila.push({ id, tipo: 'convite' });
        }
      }
    }
    function alvos(v) {
      const s = S(); if (s.dentro || M.cena) return;
      for (const id of ['sin', 'fut']) {
        const g = jogoDeHoje(id); if (!g) continue;
        const D = DEF[id], C = camp(id), H = horaDa(C, g.r, D), h = dados().hora, G = geo(id); if (!G) continue;
        if (h >= H - 3 && h < H - 1) v.push({ x: G.out.x, z: G.out.z, r: 2.2, txt: Tf('{0}: jogo às {1}', T(D.nome), fmt(H)), fn: async () => {}, y: 2.6 });
        else if (h >= H - 1 && h < H + 0.5) v.push({ x: G.out.x, z: G.out.z, r: 2.4, txt: Tf('Jogar o torneio ({0} x {1})', D.times[g.c].sigla, D.times[g.f].sigla), fn: () => diaDeJogo(id, g), y: 2.6, pri: true });
      }
      for (const id of ['sin', 'fut']) {                                   // (8.0.37) passou da hora: o portão está trancado e o jogo rola lá dentro
        const Dd = M.dia[id], G = geo(id); if (!Dd || !Dd.tranca || !G) continue;
        v.push({ x: G.out.x, z: G.out.z, r: 2.4, txt: T('O jogo já está rolando'), fn: async () => { try { api.aviso(T('O portão está trancado: o jogo já começou. Dá pra assistir da grade.')); } catch (e) { /* nada */ } }, y: 2.6 });
      }
    }
    // a cidade pergunta antes de começar outro jogo (racha, futsal) no mesmo horário
    const ocupado = () => M.cena;
    // a roda de bola da cidade no campo (cidade.js, rodaAberta): no dia de jogo, de 2 h e meia antes até 2 h e meia depois, o campo é do torneio
    function campoOcupado(nomeRoda) {
      const id = nomeRoda === 'sintetico' ? 'sin' : nomeRoda === 'quadra' ? 'fut' : null; if (!id) return false;
      if (M.cena) return true;
      const C = camp(id); if (C.etapa !== 'ativo') return false;
      const D = DEF[id], dia = dados().dia || 1, g = (C.jogos || []).find((x) => !x.feito && x.r >= (C.feitas | 0) && diaDa(C, x.r) === dia);
      return !!g && Math.abs(dados().hora - horaDa(C, g.r, D)) < 2.5;
    }

    // ---------------------------------------------------------------- O DIA DE JOGO: a abertura em cortes, a pré-partida, a partida e a conversa depois
    //   (8.0.37, pedido do Herick) a abertura é uma sequência de cortes no próprio campo, com quem já estava lá (ninguém nasce na frente
    //   da câmera: os times já estão aquecendo; o juiz e o jogador vêm da rua): 1) o juiz entra pelo portão e olha o relógio; 2) o
    //   jogador entra e o capitão dele chama; 3) os dois times aquecendo, cada um do seu lado (a torcida comemora a chegada); 4) o apito:
    //   todo mundo corre para o meio e se perfila; 5) os capitães: ímpar ou par (quem ganha escolhe cara ou coroa); 6) a moeda sobe
    //   girando, cai no chão, quica e para com o lado sorteado para cima (a câmera desce até ela); o juiz aponta para quem ganhou.
    //   "Pular cena" leva direto às escolhas (quem anda chega na hora).
    async function diaDeJogo(id, g) {
      const s = S(), J = s.jog, d = dados(), D = DEF[id], C = camp(id), G = geo(id), H = horaDa(C, g.r, D); if (!G) return;
      M.cena = true; M.cenaId = id; C.jogandoK = g.r; const atores = [];
      const trava = setInterval(() => { if (s.modo === 'livre') s.modo = 'cena'; try { const UI = api.UI(); if (UI && UI.ctl && !UI.ctl.hidden) UI.ctl.hidden = true; if (UI && UI.hud && !UI.hud.hidden) UI.hud.hidden = true; if (UI && UI.esq && !UI.esq.hidden) UI.esq.hidden = true; api.recolherMissao(); } catch (e) { /* nada */ } }, 120);   // (os botões da esquerda também)   // sem controle, relógio, missões nem ligação no meio da cena
      try { api.recolherMissao(); api.definirMarca(null); } catch (e) { /* nada */ }
      let r = null, moeda = null;
      const Dd = diaDoCampo(id);
      destrancar(id); if (Dd) Dd.bgJogo = false; delete g.pre;   // (8.0.37) chegou no limite: o jogo de fundo não começa
      try {
        await api.preto(true, 500);
        const ni = nossoI(D), adv = adversario(D, g), tA = D.times[adv], tN = D.times[ni];
        // os times: os do aquecimento (se ainda não chegaram, já estão lá aquecendo quando a tela abre)
        if (Dd.campo && Dd.campo.fase !== 'chegando' && Dd.campo.fase !== 'aquece') tirarCampo(id);
        if (!Dd.campo) criarCampo(id, Dd, false, true);
        while (Dd.campo.fila && Dd.campo.fila.length) nascerJogador(id, Dd.campo, Dd.campo.fila.shift());   // (tela preta: quem faltava nascer nasce agora)
        const Q = Dd.campo;
        for (const A of Q.atores) { A.mov = null; A.rotaChega = null; A.vindo = false; A.escondido = false; A.esperaJog = false; A.poseL = null; const [x, z] = G.w(A.aq.u + Math.cos(A.aq.ang) * A.aq.raio, A.aq.v + Math.sin(A.aq.ang) * A.aq.raio); por(A, x, z); }
        Q.fase = 'aquece'; Q.esperando = null; Dd.cenaAq = true;
        const nossos = Q.atores.filter((A) => A.lado === 0), deles = Q.atores.filter((A) => A.lado === 1);
        const cap0 = nossos.find((A) => !A.gk) || nossos[0], cap = deles.find((A) => !A.gk) || deles[0];
        // o juiz e o jogador, os dois na rua, do lado de fora do portão
        const ax = G.dentro.x - G.out.x, az = G.dentro.z - G.out.z, al = Math.hypot(ax, az) || 1, ux = ax / al, uz = az / al;
        const fora = (k, l) => [G.out.x - ux * k - uz * (l || 0), G.out.z - uz * k + ux * (l || 0)], dentro = (k) => [G.dentro.x + ux * k, G.dentro.z + uz * k];
        const ref = leve(api.criarNPCFixo(api.apFixa(5353, 'M'), false, 7, ['#1c1c1f', '#1c1c1f', '#f2c230', '#1c1c1f']), false); atores.push(ref);
        const U0 = leve(api.criarNPCFixo(api.aparenciaNaPartida(), fem(), 7, coresDe(tN.uni, posicaoJog() === 'GK')), false); atores.push(U0);
        por(ref, ...fora(3.2), yawPara(...fora(3.2), G.dentro.x, G.dentro.z)); por(U0, ...fora(4.2), yawPara(...fora(4.2), G.dentro.x, G.dentro.z)); U0.escondido = true;   // (o jogador só aparece no corte 2)
        s.falantesExtra = s.falantesExtra || {};
        s.falantesExtra.arbitro = { A: ref, nome: T('Juiz'), voz: 1 };
        s.falantesExtra.jog = { A: U0, nome: api.nomeJog(), voz: typeof PERSONAGEM.voz === 'number' ? PERSONAGEM.voz : 2 };
        if (cap0) s.falantesExtra.cap0 = { A: cap0, nome: cap0.j.nome, voz: cap0.j.fem ? 0 : 3 };
        if (cap) s.falantesExtra.capitao = { A: cap, nome: cap.j.nome, voz: cap.j.fem ? 0 : 1 };
        s.meus.delete(J.m); J.m.raiz.visible = false; if (J.anel) J.anel.visible = false;
        const cam = (x, y, z, tx, ty, tz) => api.camCena({ px: x, py: y, pz: z, tx, ty, tz });
        await Cena.rodar(async () => {
          // 1) o juiz chegando: a câmera de dentro do campo, olhando o portão (os times aquecendo atrás)
          const [c1x, c1z] = dentro(6.5), lado1 = [-uz * 1.8, ux * 1.8];
          cam(c1x + lado1[0], 1.75, c1z + lado1[1], G.out.x, 1.15, G.out.z);
          const pRef = dentro(2.2);
          const chegaRef = ir(ref, [[G.out.x, G.out.z], [G.dentro.x, G.dentro.z], pRef], 1.45);
          await api.preto(false, 450);
          await Promise.race([chegaRef, api.esperar(7000)]); ref.yaw = ref.yawAlvo = yawPara(ref.x, ref.z, G.cx, G.cz); ref.poseL = POSE.relogio;
          await api.esperar(700);
          await api.fala('arbitro', T('Fala, pessoal! Mais cinco minutinhos e a gente começa.')); Dialogo.esconder();
          ref.poseL = null;
          // 2) o jogador entrando: a câmera na rua, atrás dele; o capitão do time chama com a mão
          const lado2 = [-uz, ux], [d2x, d2z] = dentro(7.5), [t2x, t2z] = fora(1.0);
          cam(d2x - lado2[0] * 2.4, 1.6, d2z - lado2[1] * 2.4, t2x, 1.05, t2z);   // (de dentro do campo, de lado: o jogador vem de frente pelo portão)
          U0.escondido = false;
          const [mu, mv] = [nossos.length ? nossos[0].aq.u * 0.6 : -4, 0], [mx, mz] = G.w(mu, mv);
          U0.aq = { u: mu - 0.9, v: mv, ang: 0, raio: 0.9, vel: 1.1 }; U0.lado = 0; U0.gk = false; U0.j = { nome: api.nomeJog() };   // (no ângulo 0 ele está exatamente onde parou: entra no trote sem pulo)
          const [p0x, p0z] = dentro(3.4), pare = [p0x + lado2[0] * 1.3, p0z + lado2[1] * 1.3];   // (para a 1 m do capitão, fora da reta dele)
          const entra = ir(U0, [[G.out.x, G.out.z], [G.dentro.x, G.dentro.z], pare], 2.6, true).then(() => { if (cap0) U0.yaw = U0.yawAlvo = yawPara(U0.x, U0.z, cap0.x, cap0.z); });
          if (cap0) { const [px, pz] = dentro(3.4); cap0.esperaJog = true; cap0.mov = null; cap0.vAtual = 0; por(cap0, px + lado2[0] * 2.4, pz + lado2[1] * 2.4); cap0.yaw = cap0.yawAlvo = yawPara(cap0.x, cap0.z, G.out.x, G.out.z); cap0.poseL = POSE.aceno; cap0.tP = 0; }   // (no corte: o capitão já está perto do portão, acenando)
          ref.poseL = POSE.cintura; ref.yaw = ref.yawAlvo = yawPara(ref.x, ref.z, G.cx, G.cz);   // (o juiz espera perto do portão, fora do caminho da câmera)
          await api.esperar(1600);
          if (cap0) { await Promise.race([entra, api.esperar(5000)]); cap0.poseL = null; await api.fala('cap0', pk([T('Chegou! Bora, aquece aí que já vai começar!'), T('Até que enfim! Vem, vem, que o juiz já chegou!')])); Dialogo.esconder(); }
          await Promise.race([entra, api.esperar(8000)]); await api.esperar(500);
          await Promise.race([ir(U0, [[mx, mz]], 3.0, true), api.esperar(6000)]); Q.atores.push(U0); if (cap0) { cap0.poseL = null; cap0.esperaJog = false; }
          festa(Dd, 1.6, 0.12);
          ref.poseL = null; ir(ref, [G.w(0, 0)], 1.3).then(() => { ref.yaw = ref.yawAlvo = G.yawV; ref.poseL = POSE.cintura; });   // o juiz vai para o meio (no corte do aquecimento)
          // 3) os dois times aquecendo: a câmera alta, do canto
          const [c3x, c3z] = G.w(-(golU(id) - 1.5), -(G.V + 2.2));   // (o canto do outro lado do portão: o juiz anda longe da câmera)
          cam(c3x, 4.6, c3z, G.cx, 0.6, G.cz);
          await api.esperar(2600);
          // 4) o apito: todo mundo no meio, perfilado de frente para a câmera (o jogador do lado do juiz)
          Dd.cenaAq = false; ref.poseL = POSE.apito; try { Som.apito(0.55); } catch (e) { /* nada */ }
          await api.fala('arbitro', T('Vamos lá, pessoal! Todo mundo no meio!')); Dialogo.esconder();
          ref.poseL = null;
          const ESP = id === 'sin' ? 1.3 : 1.2, lugarDe = (lado, i) => G.w(lado ? 1.0 + i * ESP : -1.0 - i * ESP, 0);   // (ombro com ombro sem encostar)
          const filaN = [U0].concat(nossos.filter((A) => !A.gk), nossos.filter((A) => A.gk)), filaD = deles.filter((A) => !A.gk).concat(deles.filter((A) => A.gk));
          const [c4x, c4z] = G.w(0, -7.6), [t4x, t4z] = G.w(0, 0);
          cam(c4x, 3.2, c4z, t4x, 0.9, t4z);
          const chegadas = [];
          const ordenar = (L) => { const fixo = L[0] === U0 ? [L[0]] : [], gks = L.filter((A) => A.gk && A !== U0), resto = L.filter((A) => !A.gk && A !== U0); resto.sort((a, b) => Math.abs(G.l(a.x, a.z)[0]) - Math.abs(G.l(b.x, b.z)[0])); return fixo.concat(resto, gks); };   // (quem está mais perto do meio fica mais perto do juiz: os caminhos não se cruzam)
          for (const [L, lado] of [[ordenar(filaN), 0], [ordenar(filaD), 1]]) L.forEach((A, i) => { A.poseL = null; A.esperaJog = true; const [x, z] = lugarDe(lado, i); chegadas.push(api.esperar(i * 160).then(() => ir(A, [[x, z]], 3.4, true)).then(() => { A.yaw = A.yawAlvo = G.yawV; A.poseL = POSE.fila; })); });
          await Promise.race([Promise.all(chegadas), api.esperar(9000)]); festa(Dd, 1.4, 0.1);   // (nunca trava a cena)
          await api.esperar(600);
          // 5) os capitães: ímpar ou par
          const pr = G.w(0, -1.35), pu = G.w(-0.62, -2.4), pc = G.w(0.62, -2.4);   // (os capitães de frente um para o outro, 1 m à frente do juiz)
          await api.fala('arbitro', T('Capitães, aqui na frente! Primeiro, ímpar ou par.')); Dialogo.esconder();
          await Promise.race([Promise.all([ir(ref, [pr], 1.3), ir(U0, [pu], 1.3), cap ? ir(cap, [pc], 1.3) : Promise.resolve()]), api.esperar(6000)]);
          ref.yaw = ref.yawAlvo = G.yawV; U0.yaw = U0.yawAlvo = yawPara(U0.x, U0.z, pc[0], pc[1]); if (cap) cap.yaw = cap.yawAlvo = yawPara(cap.x, cap.z, pu[0], pu[1]); U0.poseL = cap ? null : null;
          const [c5x, c5z] = G.w(0, -6.5), [t5x, t5z] = G.w(0, -1.6);
          cam(c5x, 1.55, c5z, t5x, 0.85, t5z);   // (os capitães na metade de cima da tela: a caixa da fala fica embaixo)
          const eImpar = await Escolha.mostrar(T('Ímpar ou par?'), [T('Ímpar!'), T('Par!')]) === 0;
          await api.fala('jog', eImpar ? T('Ímpar!') : T('Par!')); Dialogo.esconder();
          U0.poseL = POSE.mao; U0.tP = 0; if (cap) { cap.poseL = POSE.mao; cap.tP = 0; }
          await api.fala('arbitro', T('Um, dois, três... já!')); Dialogo.esconder();
          const a = Math.floor(Math.random() * 6), b = Math.floor(Math.random() * 6), soma = a + b, ganhou1 = (soma % 2 === 1) === eImpar;
          await api.fala('arbitro', Tf(soma % 2 ? '{0} e {1}, deu {2}: ímpar!' : '{0} e {1}, deu {2}: par!', a, b, soma)); Dialogo.esconder();
          U0.poseL = null; if (cap) cap.poseL = null;
          // quem ganhou o ímpar ou par escolhe cara ou coroa
          let minha;
          if (ganhou1) {
            await api.fala('arbitro', T('Você escolhe: cara ou coroa?'));
            minha = await Escolha.mostrar(T('Cara ou coroa?'), [T('Cara!'), T('Coroa!')]);
            await api.fala('jog', minha === 0 ? T('Cara!') : T('Coroa!')); Dialogo.esconder();
          } else {
            const dele = Math.random() < 0.5 ? 0 : 1;
            await api.fala('arbitro', Tf('{0}, você escolhe: cara ou coroa?', cap ? cap.j.nome : T(tA.nome)));
            if (cap) await api.fala('capitao', dele === 0 ? T('Cara!') : T('Coroa!'));
            await api.fala('arbitro', dele === 0 ? T('Então você fica com coroa.') : T('Então você fica com cara.')); Dialogo.esconder();
            minha = 1 - dele;
          }
          // 6) a moeda
          const deu = Math.random() < 0.5 ? 0 : 1;
          moeda = await jogarMoeda(ref, G.w(0, -1.95), deu, (x, z) => { const dx = c5x - x, dz = c5z - z, dl = Math.hypot(dx, dz) || 1, y = api.altura(x, z); cam(x + dx / dl * 0.42, y + 0.6, z + dz / dl * 0.42, x, y, z); });   // (caiu, 0,6 m à frente do juiz: a câmera a 0,6 m de altura, olhando para baixo)
          await api.esperar(1500);
          cam(c5x, 1.55, c5z, t5x, 0.85, t5z);
          const ganhou = deu === minha, alvo = ganhou ? U0 : cap || U0;
          ref.yaw = ref.yawAlvo = G.yawV; ref.poseL = alvo === U0 ? POSE.apontaD : POSE.apontaE;   // (o braço em diagonal, para cima e para o lado de quem ganhou, por cima dos capitães)
          await api.esperar(900);   // (aponta antes de falar: enquanto fala, a fala mexe nos braços de quem fala)
          await api.fala('arbitro', (deu === 0 ? T('Deu cara!') : T('Deu coroa!')) + ' ' + (ganhou ? Tf('A saída é de {0}.', T(tN.nome)) : Tf('A escolha do lado fica com {0}.', T(tA.nome))));
          if (ganhou) await api.fala('jog', pk([T('Boa! Vamos pra cima!'), T('Começou bem!')]));
          else if (cap) await api.fala('capitao', T('A gente fica com a saída.'));
          Dialogo.esconder();
          await api.esperar(300);
        });
        await api.preto(true, 400);
        if (moeda) { moeda.fim(); moeda = null; }
        tirarCampo(id); Dd.cenaAq = false;
        for (const A of atores) soltar(A);
        atores.length = 0; delete s.falantesExtra.arbitro; delete s.falantesExtra.jog; delete s.falantesExtra.cap0; delete s.falantesExtra.capitao;
        s.meus.add(J.m); J.m.raiz.visible = true;
        // a pré-partida e a partida (5 minutos; 1 h no relógio da cidade, a partir do horário marcado)
        await telaPrePartida(id, g);
        if (d.hora < H) api.tickHorario((H - d.hora) / api.H_POR_S);
        r = await jogarPartida(id, g);
        api.tickHorario(1 / api.H_POR_S);
        const res = registrarJogo(id, g, r);
        await depoisDoJogo(id, g, res);
      } catch (e) {
        console.error('[Torneios] dia de jogo:', e);
      } finally {
        if (moeda) moeda.fim();
        for (const A of atores) soltar(A);
        if (Dd) { Dd.cenaAq = false; if (Dd.campo && g.feito) tirarCampo(id); else if (Dd.campo) Dd.campo.atores = Dd.campo.atores.filter((A) => !A.solto); }   // (deu erro no meio: ninguém descartado fica na lista)
        if (s.falantesExtra) { delete s.falantesExtra.arbitro; delete s.falantesExtra.jog; delete s.falantesExtra.cap0; delete s.falantesExtra.capitao; delete s.falantesExtra[D.quem]; delete s.falantesExtra.rafa; }
        s.meus.add(J.m); J.m.raiz.visible = true;
        clearInterval(trava); s.camCena = null; M.cena = false; C.jogandoK = null; try { const UI = api.UI(); if (UI && UI.hud) UI.hud.hidden = false; if (UI && UI.esq) UI.esq.hidden = false; } catch (e) { /* nada */ }
        try { Dialogo.esconder(); } catch (e) { /* nada */ }
        await api.preto(false, 500);
        if (s.ativo && s.modo === 'cena') api.liberar();
        api.gravar('chegada');
      }
    }
    // (8.0.37) a moeda: sai da mão do juiz girando, sobe, cai NO CHÃO, quica uma vez e rola um pouco até parar com o lado sorteado para
    //   cima (cara: o rosto; coroa: a coroa). aoCair: a câmera desce até ela. Devolve { fim } (tira a moeda da cena).
    let _texMoeda = null;
    function texturasMoeda() {
      if (_texMoeda) return _texMoeda;
      const faz = (desenha) => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#d8b04a'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#a8822a'; g.beginPath(); g.arc(16, 16, 14, 0, 6.2832); g.fill(); g.fillStyle = '#e8c45a'; g.beginPath(); g.arc(16, 16, 12, 0, 6.2832); g.fill(); g.fillStyle = '#8a6a1e'; desenha(g); const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; return t; };
      const giro = (t) => { t.center.set(0.5, 0.5); t.rotation = Math.PI; return t; };   // (a tampa de baixo do cilindro vira a imagem)
      const cara = faz((g) => { g.beginPath(); g.arc(15, 13, 5.5, 0, 6.2832); g.fill(); g.fillRect(12, 17, 6, 4); g.fillRect(9, 21, 13, 4); g.fillRect(19, 12, 3, 2); g.fillStyle = '#e8c45a'; g.fillRect(17, 11, 1, 1); });   // um rosto de perfil (busto)
      const coroa = faz((g) => { g.fillStyle = '#5a3a0a'; g.fillRect(8, 20, 16, 4); g.beginPath(); g.moveTo(8, 20); g.lineTo(8, 10); g.lineTo(12, 15); g.lineTo(16, 7); g.lineTo(20, 15); g.lineTo(24, 10); g.lineTo(24, 20); g.closePath(); g.fill(); g.fillStyle = '#e8c45a'; g.fillRect(7, 9, 2, 2); g.fillRect(15, 6, 2, 2); g.fillRect(23, 9, 2, 2); g.fillRect(11, 21, 2, 2); g.fillRect(15, 21, 2, 2); g.fillRect(19, 21, 2, 2); });   // a coroa: três pontas, as bolinhas e a faixa com pedras
      _texMoeda = { cara, coroa: giro(coroa) }; return _texMoeda;
    }
    async function jogarMoeda(ref, onde, deu, aoCair) {
      const s = S(), TX = texturasMoeda();
      const geo = new THREE.CylinderGeometry(0.1, 0.1, 0.018, 18), lado = new THREE.MeshLambertMaterial({ color: 0xc8a040, emissive: 0x2a1e06 });
      const mats = [lado, new THREE.MeshLambertMaterial({ map: TX.cara, emissive: 0x1a1404 }), new THREE.MeshLambertMaterial({ map: TX.coroa, emissive: 0x1a1404 })];
      const m = new THREE.Mesh(geo, mats);
      const fim = () => { if (m.parent) m.parent.remove(m); geo.dispose(); mats.forEach((x) => x.dispose()); };
      const x0 = ref.x + Math.cos(ref.yaw) * 0.32, z0 = ref.z - Math.sin(ref.yaw) * 0.32, y0 = ref.y + 1.32, [x1, z1] = onde, yc = api.altura(x1, z1) + 0.009;
      m.position.set(x0, y0, z0); s.grupo.add(m);
      ref.poseL = POSE.moeda; ref.tP = 0;
      const T1 = 1.05, vy = (yc - y0 + 4.9 * T1 * T1) / T1, fx = 0.08, fz = 0.05;
      const finalX = deu === 0 ? 0 : Math.PI;                                // cara para cima: a tampa de cima (rotation.x = 0); coroa: virada
      let tt = 0, ang = 0, caiu = false;
      await new Promise((ok) => {
        let ant = performance.now();
        const passo = () => {
          const agoraT = performance.now(), dt = Math.min(0.05, (agoraT - ant) / 1000); ant = agoraT; tt += dt;
          if (typeof Cena !== 'undefined' && Cena.pulando) tt = 9;
          if (tt < T1) {                                                    // no ar, girando
            const k = tt / T1; m.position.set(x0 + (x1 - x0) * k, y0 + vy * tt - 4.9 * tt * tt, z0 + (z1 - z0) * k); ang += dt * 30; m.rotation.set(ang, 0, 0.25);
          } else if (tt < T1 + 0.32) {                                      // bateu no chão: um quique baixinho, girando mais devagar
            if (!caiu) { caiu = true; ref.poseL = null; if (aoCair) aoCair(x1 + fx, z1 + fz); }
            const k = (tt - T1) / 0.32; m.position.set(x1 + fx * k, yc + Math.sin(k * Math.PI) * 0.07, z1 + fz * k); ang += dt * 14 * (1 - k); m.rotation.set(ang, 0, 0.2 * (1 - k));
          } else if (tt < T1 + 1.0) {                                       // rolando em volta de si e deitando com o lado sorteado para cima
            const k = (tt - T1 - 0.32) / 0.68, e = 1 - Math.pow(1 - k, 3), base = finalX + 2 * Math.PI * Math.round((ang - finalX) / (2 * Math.PI));
            m.position.set(x1 + fx, yc, z1 + fz); m.rotation.set(ang + (base - ang) * e, 0, Math.sin(k * 18) * 0.12 * (1 - k));
          } else { m.rotation.set(finalX, 0, 0); m.position.set(x1 + fx, yc, z1 + fz); if (!caiu && aoCair) aoCair(x1 + fx, z1 + fz); ok(); return; }
          requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
      });
      ref.poseL = null;
      return { fim };
    }
    function cfgPartida(id, g) {
      const D = DEF[id], s = S(), ni = nossoI(D), adv = adversario(D, g), casa = g.c === ni;
      const eu = { nome: (typeof PERSONAGEM !== 'undefined' && (PERSONAGEM.apelido || PERSONAGEM.nome)) || T('Você'), posicao: posicaoJog(), numero: PERSONAGEM.numero, aparencia: api.aparenciaNaPartida() };
      const h = dados().hora, horario = h >= 6 && h < 15.5 ? 'dia' : h >= 15.5 && h < 18.4 ? 'tarde' : 'noite';
      const clima = s.clima && (s.clima.estado === 'chuva' || s.clima.chuva > 0.35) ? 'chuva' : 'seco', mm = g.r > 8;
      return { campo: D.campo, arredor: 'vila', times: [timeMotor(D, D.times[ni]), timeMotor(D, D.times[adv])], mandante: casa ? 0 : 1,
        competicao: { tipo: mm ? 'copa' : 'amistoso', nome: T(D.nome), rodada: mm ? 0 : g.r + 1, fase: mm ? (g.r === 10 ? (g.terceiro ? '3º lugar' : 'Final') : 'Semifinal') : '', mataMata: mm, jogo: 'unico', placarIda: null },
        dificuldade: 'normal', clima, gramado: 'baixo', horario, duracao: 300, usuario: eu, atributos: api.atributosJogador(), taticas: [null, null], formacoes: [null, null] };
    }
    async function jogarPartida(id, g) {
      const D = DEF[id], cfg = cfgPartida(id, g);
      api.sairParaPartida();
      let r = null;
      try { r = await Historia.partida({ cfg, aviso: Tf('{0}: {1} x {2}', faseNome(g), nomeT(D, g.c), nomeT(D, g.f)), aoPronto: () => api.preto(false, 800) }); }
      catch (e) { console.error(e); try { Historia.abortar(); } catch (e2) { /* nada */ } }
      await api.preto(true, 900);
      api.voltarDaPartida();
      try { Historia.confirmarResultado(); } catch (e) { /* nada */ }
      return r;
    }
    function registrarJogo(id, g, r) {
      const D = DEF[id], C = camp(id), d = dados(), ni = nossoI(D), casa = g.c === ni;
      if (!r || !r.placar) { simularPlacar(D, C, g); fecharRodada(id, g.r, false); return { semJogo: true }; }
      const [nos, eles] = r.placar; g.gc = casa ? nos : eles; g.gf = casa ? eles : nos;
      if (r.penaltis) g.pen = casa ? r.penaltis.slice() : [r.penaltis[1], r.penaltis[0]];
      g.feito = true; g.comVoce = true;
      C.jogou = (C.jogou | 0) + 1;
      const st = r.estatisticas || {}; C.me.j++; C.me.g += r.gols | 0; C.me.a += st.assist | 0; C.me.nota = r1(C.me.nota + (+r.nota || 0));
      d.partidas = (d.partidas || []).slice(-29);
      d.partidas.push({ local: id === 'sin' ? 'sintetico' : 'futsal', torneio: id, dia: d.dia, hora: Math.round(d.hora * 100) / 100, placar: r.placar, gols: r.gols | 0, nota: r.nota || 0, bom: !!r.bom, venceu: !!r.venceu, chutes: st.chutes | 0, noAlvo: st.noAlvo | 0, passesOk: st.passesOk | 0 });
      try { api.carreira(); api.registrarCarreira(id === 'sin' ? 'sintetico' : 'futsal', r); } catch (e) { console.warn('[Torneios] carreira:', e); }
      d.precisaBanho = true;
      fecharRodada(id, g.r, false);
      return { r, nos, eles, av: api.avaliarJogo(r) };
    }
    // na saída: quem chamou (o João no sintético, o Biel no futsal) comenta o jogo, a tabela e o próximo jogo; no último jogo do time
    //   vem o fim do torneio e o convite para o próximo (o Biel no fim do sintético; o Rafa, que joga no time do Biel, no fim do futsal)
    async function depoisDoJogo(id, g, R) {
      const s = S(), J = s.jog, D = DEF[id], C = camp(id), G = geo(id), atores = [];
      J.sentado = false; J.rota = null; J.x = G.out.x; J.z = G.out.z - (id === 'sin' ? 0.6 : 0.7); J.y = api.altura(J.x, J.z);
      const quemAp = id === 'sin' ? (typeof HIST !== 'undefined' ? Object.assign({}, HIST.joao, { barba: 0 }) : api.apFixa(1, 'M')) : api.apBiel();
      const Q = (typeof MundoGenero !== 'undefined' && MundoGenero.fem() ? api.criarNPCFixo(quemAp, false, 0, id === 'sin' ? ['#c8352b', '#2a3f66', '#f2f2ee', '#1c1c1f'] : ['#1f7a4d', '#1c1c1f', '#f2f2ee', '#f2f2ee']) : api.criarNPCFixo(quemAp, false, 7, coresDe(D.times[nossoI(D)].uni, false))); Q.tipo = 'cena'; atores.push(Q);
      Q.x = J.x + 1.35; Q.z = J.z - 0.2; Q.y = api.altura(Q.x, Q.z); Q.yaw = Q.yawAlvo = yawPara(Q.x, Q.z, J.x, J.z);
      J.yaw = J.yawAlvo = yawPara(J.x, J.z, Q.x, Q.z);
      s.falantesExtra = s.falantesExtra || {}; s.falantesExtra[D.quem] = { A: Q, nome: D.nomeQuem, voz: id === 'sin' ? 3 : 2 };
      let conv = null;                                                      // quem faz o convite para o próximo, na mesma cena
      if (C.etapa === 'fim' && !C.proxFeito) {
        if (id === 'sin' && camp('fut').etapa === 'nada') { conv = api.criarNPCFixo(api.apBiel(), false, 0, ['#1f7a4d', '#1c1c1f', '#f2f2ee', '#f2f2ee']); conv.chave = 'biel'; conv.nome = 'Biel'; }
        else if (id === 'fut') { conv = typeof MundoGenero !== 'undefined' && MundoGenero.fem() ? api.criarNPCFixo(api.apFixa(6161, 'M'), false, 0, ['#e8742a', '#1f2a44', '#1f2a44', '#e8742a']) : api.criarNPCFixo(api.apFixa(6161, 'M'), false, 7, coresDe(D.times[nossoI(D)].uni, false)); conv.chave = 'rafa'; conv.nome = 'Rafa'; }
        if (conv) { conv.tipo = 'cena'; atores.push(conv); conv.x = J.x - 1.3; conv.z = J.z - 0.3; conv.y = api.altura(conv.x, conv.z); conv.yaw = conv.yawAlvo = yawPara(conv.x, conv.z, J.x, J.z); s.falantesExtra[conv.chave] = { A: conv, nome: conv.nome, voz: conv.chave === 'biel' ? 2 : 3 }; }
      }
      const [px, pz] = [J.x + 0.2, J.z - 4.6];
      api.camCena({ px, py: 1.9, pz, tx: J.x + 0.1, ty: 0.95, tz: J.z + 0.3 });
      try { if (typeof Musica !== 'undefined') Musica.tocar('jazz'); } catch (e) { /* nada */ }
      await api.preto(false, 700);
      const fq = (t) => api.fala(D.quem, t), nome = api.nomeJog();
      try {
        if (R.semJogo) { await fq(T('O jogo acabou sem você... a gente segurou como deu.')); return; }
        const { nos, eles, av } = R, adv = nomeT(D, adversario(D, g)), ganhou = g.pen ? vencedor(g) === nossoI(D) : nos > eles, empate = !g.pen && nos === eles;
        if (g.pen) await fq(ganhou ? Tf('Nos pênaltis! {0} a {1} no tempo normal e a gente passou!', nos, eles) : Tf('{0} a {1} e a gente perdeu nos pênaltis... que pena.', nos, eles));
        else if (ganhou) await fq(pk([Tf('{0} a {1} contra {2}! Que vitória!', nos, eles, adv), Tf('Ganhamos! {0} a {1}!', nos, eles)]));
        else if (empate) await fq(Tf('{0} a {1}. Empate: dava pra mais, mas tá valendo.', nos, eles));
        else await fq(Tf('{0} a {1} pra eles... bola pra frente.', nos, eles));
        await fq(av === 'craque' ? Tgf('E você, {0}? Jogou demais! Foi o melhor em campo.', nome) : av === 'bem' ? T('Você mandou muito bem hoje!') : av === 'ok' ? T('Você jogou direitinho. Dá pra crescer mais.') : T('Hoje não foi o seu dia, mas o time precisa de você no próximo.'));
        if (g.r <= 8) {
          const pos = posicaoNa(D, C, nossoI(D)), cl = classificacao(D, C).find((x) => x.i === nossoI(D));
          if (g.r === 8) await fq((C.semis || []).includes(nossoI(D)) ? Tf('Terminamos a primeira fase em {0}º: estamos na SEMIFINAL!', pos) : Tf('Terminamos em {0}º... ficamos fora da semifinal.', pos));
          else { const prox = textoProximo(D, C); await fq(Tf('Estamos em {0}º lugar, com {1} pontos.', pos, cl.p) + (prox ? ' ' + prox : '')); }
        } else if (g.r === 9) await fq(ganhou ? T('ESTAMOS NA FINAL!') + ' ' + textoProximo(D, C) : T('Perdemos a semifinal... mas ainda dá pra ficar com o 3º lugar.') + ' ' + textoProximo(D, C));
        else if (g.terceiro) await fq(ganhou ? T('Terceiro lugar! Saímos com medalha!') : T('Quarto lugar. Não foi dessa vez, mas que campanha!'));
        else if (ganhou) {
          await fq(T('CAMPEÕES! O torneio é nosso!'));
          if (C.premioPago) { await fq(D.porJogador ? Tf('O prêmio é de {0} fakes pra cada um. A sua parte já tá na conta!', C.premioPago) : Tf('O prêmio de {0} fakes é seu!', C.premioPago)); try { api.somDinheiro(); api.ganhoNaTela(C.premioPago); api.mostrarDinheiro(); } catch (e) { /* nada */ } }
        } else await fq(T('Vice-campeão... chegamos na final, e isso ninguém tira da gente.'));
        Dialogo.esconder();
        if (C.etapa === 'fim') await painelFinal(id);
        if (conv) await conviteNaCena(id, conv, J);
      } finally {
        Dialogo.esconder();
        for (const A of atores) try { api.descartarPessoa(A); } catch (e) { /* nada */ }
        delete s.falantesExtra[D.quem]; delete s.falantesExtra.biel; delete s.falantesExtra.rafa;
      }
    }
    async function conviteNaCena(id, A, J) {
      const C = camp(id), nome = api.nomeJog(); A.yawAlvo = yawPara(A.x, A.z, J.x, J.z); J.yawAlvo = yawPara(J.x, J.z, A.x, A.z);
      if (id === 'sin') {
        iniciar('fut', 'cena'); const D = DEF.fut, F = camp('fut');
        await api.fala('biel', Tf('Ei, {0}! Assisti o torneio inteiro. Que jogo!', nome));
        await api.fala('biel', T('Escuta: vai ter um torneio de futsal lá na quadra, com as mesmas regras. Dez times, todo mundo contra todo mundo, semifinal e final.'));
        await api.fala('biel', Tf('O campeão leva {0} fakes por jogador. E você já tá no meu time, nem precisa responder!', D.premio));
        await api.fala('biel', Tf('O primeiro jogo é sexta, dia {0}, às {1}, contra {2}.', diaDa(F, 0), fmt(horaDa(F, 0, D)), nomeT(D, adversario(D, proxNosso(D, F)))));
        await api.fala('jog', T('Fechado, Biel! Pode contar comigo.'));
        try { api.fsal().conheceu = true; } catch (e) { /* nada */ }
      } else {
        inscreverVarzea();
        await api.fala('rafa', Tf('{0}, valeu pelo torneio! Você joga muito.', nome));
        await api.fala('rafa', T('Eu também jogo no Peladão FC, o time da várzea. Vai começar o campeonato de várzea e eu já te coloquei no time!'));
        await api.fala('rafa', T('São dez times, todo mundo contra todo mundo; os quatro melhores vão pra semifinal e depois tem a final.'));
        await api.fala('rafa', textoVarzea());
        await api.fala('jog', T('Fechado, Rafa! Tô dentro.'));
      }
      Dialogo.esconder();
      C.proxFeito = true; api.gravar('chegada');
      try { if (api.mariposa) api.mariposa('historia'); } catch (e) { /* nada */ }
    }

    // ---------------------------------------------------------------- A PRÉ-PARTIDA e o painel do fim
    function css() {
      if (document.getElementById('tnCss')) return;
      const st = document.createElement('style'); st.id = 'tnCss';
      st.textContent = `
.tnPre{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;background:#14100c;color:#f4efe2;font:600 12px/1.3 var(--font-body,monospace);user-select:none}
.tnTopo{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:calc(6px + env(safe-area-inset-top,0px)) max(14px,env(safe-area-inset-right,0px)) 6px max(14px,env(safe-area-inset-left,0px));background:#2a1206;border-bottom:3px solid #f2c230}
.tnTopo b{font:700 13px/1 var(--font-display,monospace);letter-spacing:.06em;color:#f2c230}.tnTopo span{opacity:.85;font-size:11px;text-align:right}
.tnCorpo{flex:1;overflow:auto;display:grid;grid-template-columns:1.25fr 1fr;gap:10px;padding:10px max(14px,env(safe-area-inset-right,0px)) 8px max(14px,env(safe-area-inset-left,0px))}
.tnConf{display:flex;align-items:center;justify-content:space-around;gap:6px;background:linear-gradient(105deg,var(--c1) 0 49.5%,#14100c 49.5% 50.5%,var(--c2) 50.5% 100%);border:3px solid #4a3622;padding:10px 6px;position:relative}
.tnConf:after{content:"";position:absolute;inset:0;background:rgba(0,0,0,.35);pointer-events:none}
.tnLado{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;text-shadow:0 2px 0 #000;width:38%;min-width:0}
.tnEmb{width:54px;height:54px;border:4px solid #14100c;display:flex;align-items:center;justify-content:center;font:700 16px/1 var(--font-display,monospace);color:#14100c;box-shadow:0 3px 0 rgba(0,0,0,.6)}
.tnEmb.circ{border-radius:50%}.tnLado b{font:700 12px/1.1 var(--font-display,monospace)}.tnEst{color:#f2c230;letter-spacing:1px;font-size:13px}
.tnX{position:relative;z-index:1;white-space:nowrap;flex-shrink:0;font:700 15px/1 var(--font-display,monospace);background:#2a1206;border:3px solid #f2c230;padding:5px 8px;color:#f2c230}
.tnCard{background:#241b12;border:3px solid #4a3622;padding:8px 10px;display:flex;flex-direction:column;gap:5px;min-width:0}
.tnCard h3{margin:0;font:700 12px/1.1 var(--font-display,monospace);color:#f2c230}.tnCard p{margin:0;font-size:11px;opacity:.92}
.tnTab{width:100%;border-collapse:collapse;font-size:11px}.tnTab td{padding:2px 4px;border-bottom:1px solid #3a2c1e;text-align:right}.tnTab td:nth-child(2){text-align:left}
.tnTab tr.nos td{color:#f2c230;font-weight:700}.tnTab tr.cl td:first-child{color:#8fd16a}
.tnRodape{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:6px max(14px,env(safe-area-inset-right,0px)) calc(6px + env(safe-area-inset-bottom,0px)) max(14px,env(safe-area-inset-left,0px));background:#2a1206;border-top:3px solid #4a3622}
.tnRodape span{flex:1;font-size:11px;opacity:.85}
.tnJogar{font:700 13px/1 var(--font-display,monospace);padding:9px 14px;background:#f2c230;color:#2a1206;border:3px solid #000;box-shadow:0 3px 0 #000}
.tnFim{position:fixed;inset:0;z-index:41;background:rgba(10,8,6,.92);display:flex;align-items:center;justify-content:center;color:#f4efe2;font:600 12px/1.35 var(--font-body,monospace)}
.tnFim .caixa{background:#241b12;border:4px solid #f2c230;padding:12px 16px;width:min(520px,calc(100% - 32px));max-height:calc(100% - 24px);overflow:auto;display:flex;flex-direction:column;gap:8px;align-items:center;text-align:center}
.tnFim h2{margin:0;font:700 16px/1.1 var(--font-display,monospace);color:#f2c230}
.tnFim ul{list-style:none;margin:0;padding:0;width:100%;display:flex;flex-direction:column;gap:4px}.tnFim li{display:flex;justify-content:space-between;gap:8px;background:#2f2418;border:2px solid #4a3622;padding:5px 8px}
.tnFim li.nos{border-color:#f2c230}
@media (orientation:portrait){.tnCorpo{grid-template-columns:1fr}}
`;
      document.head.appendChild(st);
    }
    const escH = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const estrelasTxt = (n) => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
    const emb = (t, nosso) => '<div class="tnEmb' + (nosso ? '' : ' circ') + '" style="background:' + t.uni[0] + ';color:' + t.uni[1] + '">' + escH(t.sigla.slice(0, 2)) + '</div>';
    function tabelaHtml(D, C) {
      const ni = nossoI(D);
      return '<table class="tnTab"><tr><td>#</td><td>' + escH(T('Time')) + '</td><td>' + escH(T('J')) + '</td><td>' + escH(T('Pts')) + '</td><td>' + escH(T('SG')) + '</td></tr>'
        + classificacao(D, C).map((x, k) => '<tr class="' + (x.i === ni ? 'nos ' : '') + (k < 4 ? 'cl' : '') + '"><td>' + (k + 1) + '</td><td>' + escH(T(D.times[x.i].nome)) + '</td><td>' + x.j + '</td><td>' + x.p + '</td><td>' + (x.gp - x.gc) + '</td></tr>').join('') + '</table>';
    }
    function telaPrePartida(id, g) {
      css();
      const D = DEF[id], C = camp(id), casa = D.times[g.c], fora = D.times[g.f], ni = nossoI(D), A = D.times[adversario(D, g)], d = dados();
      const el = document.createElement('div'); el.className = 'tnPre';
      el.innerHTML = '<div class="tnTopo"><b>' + escH(T(D.titulo)) + '</b><span>' + escH(faseNome(g) + ' · ' + T(DIAS[semanaDe(d.dia)]) + ', ' + fmt(horaDa(C, g.r, D))) + '</span></div>'
        + '<div class="tnCorpo"><div style="display:flex;flex-direction:column;gap:10px">'
        + '<div class="tnConf" style="--c1:' + casa.uni[0] + ';--c2:' + fora.uni[0] + '">'
        + '<div class="tnLado">' + emb(casa, g.c === ni) + '<b>' + escH(T(casa.nome)) + '</b><span class="tnEst">' + estrelasTxt(casa.est) + '</span></div><div class="tnX">' + escH(casa.sigla + ' × ' + fora.sigla) + '</div>'
        + '<div class="tnLado">' + emb(fora, g.f === ni) + '<b>' + escH(T(fora.nome)) + '</b><span class="tnEst">' + estrelasTxt(fora.est) + '</span></div></div>'
        + '<div class="tnCard"><h3>' + escH(Tf('O adversário: {0}', T(A.nome))) + '</h3><p>' + escH(Tf('Técnico: {0}', A.tecnico)) + ' · ' + escH(Tf('Esquema: {0}', nomeFormacao(A.formacao))) + '</p><p>' + escH(T(A.nota)) + '</p></div>'
        + '<div class="tnCard"><h3>' + escH(T('A partida')) + '</h3><p>' + escH(T('5 minutos de jogo (1 hora no relógio da cidade).')) + '</p><p>' + escH(g.r > 8 ? T('Mata-mata: se empatar, a vaga sai nos pênaltis.') : T('Vitória vale 3 pontos e empate, 1.')) + '</p>'
        + '<p>' + escH(D.porJogador ? Tf('Prêmio do campeão: {0} fakes por jogador.', D.premio) : Tf('Prêmio do campeão: {0} fakes.', D.premio)) + '</p></div>'
        + '</div><div class="tnCard"><h3>' + escH(T('Classificação')) + '</h3>' + tabelaHtml(D, C) + '<p>' + escH(T('Os 4 primeiros vão para a semifinal.')) + '</p></div></div>'
        + '<div class="tnRodape"><span>' + escH(T(D.nome)) + '</span><button type="button" class="tnJogar">' + escH(T('COMEÇAR PARTIDA')) + '</button></div>';
      (document.getElementById('raizJogo') || document.body).appendChild(el);
      return new Promise((ok) => { el.querySelector('.tnJogar').onclick = () => { try { if (typeof somClique === 'function') somClique(); } catch (e) { /* nada */ } el.remove(); ok(); }; });
    }
    function painelFinal(id) {
      css();
      const D = DEF[id], C = camp(id), ni = nossoI(D), el = document.createElement('div'); el.className = 'tnFim';
      const li = (rot, i) => '<li class="' + (i === ni ? 'nos' : '') + '"><span>' + escH(rot) + '</span><b>' + escH(T(D.times[i].nome)) + '</b></li>';
      el.innerHTML = '<div class="caixa"><h2>' + escH(Tf('CAMPEÃO: {0}', T(D.times[C.campeao].nome).toUpperCase())) + '</h2>'
        + '<ul>' + li(T('Campeão'), C.campeao) + li(T('Vice-campeão'), C.vice) + li(T('3º lugar'), C.terceiro) + li(T('4º lugar'), C.quarto) + '</ul>'
        + (C.premioPago ? '<p>' + escH(Tf('Seu prêmio: {0} fakes.', C.premioPago)) + '</p>' : '')
        + '<button type="button" class="tnJogar">' + escH(T('Fechar')) + '</button></div>';
      (document.getElementById('raizJogo') || document.body).appendChild(el);
      return new Promise((ok) => { el.querySelector('button').onclick = () => { el.remove(); ok(); }; });
    }

    // (7.6.14) a hora do jogo do NOSSO time num torneio ('sin' | 'fut') nesse dia (o joao.js tira o João da rotina na hora do jogo)
    function horaDe(id, dia) {
      const D = DEF[id], C = D && camp(id); if (!C || C.etapa !== 'ativo') return null;
      const g = (C.jogos || []).find((x) => !x.feito && ehNosso(D, x) && x.r >= (C.feitas | 0) && diaDa(C, x.r) === dia && !(x.r > 8 && C.cortado));
      return g ? horaDa(C, g.r, D) : null;
    }
    return { tick, alvos, missao, jogosHoje, ocupado, campoOcupado, horaNoDia, horaDe, horaDoCampo, adiadaHoje, _M: M,
      _fns: { adiarRodada, textoProximo: (id) => textoProximo(DEF[id], camp(id)), camp, iniciar, jogoDeHoje, fecharRodadas, fecharRodada, encerrar, classificacao, diaDeJogo, telaPrePartida, painelFinal, depoisDoJogo, registrarJogo, cfgPartida, timeMotor, titulares, elenco, geo, vagas, tickTorcida, tickDia, jogoDoDia, comecarJogo, trancar, checarConvites, desempenhoRachas, mensagemJoao, conviteMensagem, conviteNaCena, jogarMoeda, diaDa, horaDa, simularPlacar, DEF } };   // (8.0.59) textoProximo: o João do modo carreira conta o primeiro jogo
  }

  // ============================================================================================ TRADUÇÕES (en, es, it, fr)
  const TRAD = {
    'Disputa do 3º lugar': ['3rd-place match', 'Partido por el 3.er puesto', 'Finale per il 3º posto', 'Match pour la 3e place'],
    'O próximo é {0}, dia {1}, às {2}, contra {3}.': ['The next one is on {0}, day {1}, at {2}, against {3}.', 'El próximo es el {0}, día {1}, a las {2}, contra {3}.', 'La prossima è {0}, giorno {1}, alle {2}, contro {3}.', 'Le prochain, c’est {0}, jour {1}, à {2}, contre {3}.'],
    'Deu {0} x {1} contra {2}.': ['It ended {0}-{1} against {2}.', 'Quedó {0} a {1} contra {2}.', 'È finita {0} a {1} contro {2}.', 'Ça a fini {0} à {1} contre {2}.'],
    'Nos pênaltis: {0} x {1}.': ['On penalties: {0}-{1}.', 'En los penales: {0} a {1}.', 'Ai rigori: {0} a {1}.', 'Aux tirs au but : {0} à {1}.'],
    'Você já tá inscrito no time: aparece!': ['You’re already signed up for the team: show up!', 'Ya estás inscrito en el equipo: ¡ven!', 'Sei già iscritto in squadra: vieni!', 'Tu es déjà inscrit dans l’équipe : viens !'],
    'Você já tá inscrita no time: aparece!': ['You’re already signed up for the team: show up!', 'Ya estás inscrita en el equipo: ¡ven!', 'Sei già iscritta in squadra: vieni!', 'Tu es déjà inscrite dans l’équipe : viens !'],
    'Fica pra próxima, então.': ['Next time, then.', 'Será la próxima, entonces.', 'Sarà per la prossima, allora.', 'Ce sera pour la prochaine, alors.'],
    'O time passou pras semifinais!': ['The team made it to the semifinals!', '¡El equipo pasó a las semifinales!', 'La squadra è passata in semifinale!', 'L’équipe est en demi-finale !'],
    'Mas como você não veio em nenhum jogo, a gente teve que te cortar das eliminatórias.': ['But since you didn’t play a single game, we had to drop you for the knockouts.', 'Pero como no jugaste ningún partido, tuvimos que sacarte de las eliminatorias.', 'Ma visto che non hai giocato nessuna partita, abbiamo dovuto toglierti dalla fase a eliminazione.', 'Mais comme tu n’as joué aucun match, on a dû te retirer pour la phase finale.'],
    'Não deu: o time ficou fora das semifinais.': ['No luck: the team missed the semifinals.', 'No se pudo: el equipo quedó fuera de las semifinales.', 'Niente da fare: la squadra è rimasta fuori dalle semifinali.', 'Raté : l’équipe n’est pas en demi-finale.'],
    'Valeu por jogar com a gente!': ['Thanks for playing with us!', '¡Gracias por jugar con nosotros!', 'Grazie per aver giocato con noi!', 'Merci d’avoir joué avec nous !'],
    'E você nem apareceu nos jogos...': ['And you never showed up for the games...', 'Y ni apareciste en los partidos...', 'E alle partite non ti abbiamo mai visto in faccia...', 'Et on ne t’a vu à aucun match...'],
    'Hoje tem jogo! {0} contra {1}, às {2}.': ['Game day today! {0} against {1}, at {2}.', '¡Hoy hay partido! {0} contra {1}, a las {2}.', 'Oggi si gioca! {0} contro {1}, alle {2}.', 'Aujourd’hui, il y a match ! {0} contre {1}, à {2}.'],
    'Chega um pouco antes, no portão do sintético.': ['Get there a bit early, at the turf field gate.', 'Llega un poco antes, a la puerta de la cancha sintética.', 'Arriva un po’ prima, al cancello del campo sintetico.', 'Arrive un peu avant, au portail du terrain synthétique.'],
    'Chega um pouco antes, no portão da quadra.': ['Get there a bit early, at the court gate.', 'Llega un poco antes, a la puerta de la cancha.', 'Arriva un po’ prima, al cancello del campetto.', 'Arrive un peu avant, au portail du terrain.'],
    'SOMOS CAMPEÕES DO TORNEIO!': ['WE WON THE TOURNAMENT!', '¡SOMOS CAMPEONES DEL TORNEO!', 'SIAMO CAMPIONI DEL TORNEO!', 'ON A GAGNÉ LE TOURNOI !'],
    'Acabou o torneio: a gente foi vice. Quem levou foi {0}.': ['The tournament is over: we were runners-up. {0} took the title.', 'Se acabó el torneo: fuimos subcampeones. Ganó {0}.', 'Il torneo è finito: siamo arrivati secondi. Ha vinto {0}.', 'Le tournoi est fini : on est vice-champions. C’est {0} qui l’a emporté.'],
    'Acabou o torneio: ficamos em 3º lugar. Quem levou foi {0}.': ['The tournament is over: we finished 3rd. {0} took the title.', 'Se acabó el torneo: quedamos en 3.er lugar. Ganó {0}.', 'Il torneo è finito: siamo arrivati terzi. Ha vinto {0}.', 'Le tournoi est fini : on a fini 3e. C’est {0} qui l’a emporté.'],
    'Acabou o torneio: ficamos em 4º lugar. Quem levou foi {0}.': ['The tournament is over: we finished 4th. {0} took the title.', 'Se acabó el torneo: quedamos en 4.º lugar. Ganó {0}.', 'Il torneo è finito: siamo arrivati quarti. Ha vinto {0}.', 'Le tournoi est fini : on a fini 4e. C’est {0} qui l’a emporté.'],
    'Acabou o torneio. Quem levou foi {0}.': ['The tournament is over. {0} took the title.', 'Se acabó el torneo. Ganó {0}.', 'Il torneo è finito. Ha vinto {0}.', 'Le tournoi est fini. C’est {0} qui l’a emporté.'],
    'O prêmio de {0} fakes já tá na sua conta!': ['The {0} fakes prize is already in your account!', '¡El premio de {0} fakes ya está en tu cuenta!', 'Il premio di {0} fakes è già sul tuo conto!', 'Le prix de {0} fakes est déjà sur ton compte !'],
    '{0}, vai ter um torneio no sintético e eu quero você no meu time! Você foi muito craque nos rachas, não tem como ficar de fora.': ['{0}, there’s going to be a tournament at the turf field and I want you on my team! You were a real star in the pickup games, no way you’re missing this.', '{0}, va a haber un torneo en la cancha sintética y te quiero en mi equipo. ¡Fuiste un crack en los picaditos, no te puedes quedar afuera!', '{0}, ci sarà un torneo al campo sintetico e ti voglio nella mia squadra! Nelle partitelle sei stato un fenomeno, non puoi mancare.', '{0}, il va y avoir un tournoi sur le synthétique et je te veux dans mon équipe ! Tu as été un vrai crack aux matchs entre potes, impossible que tu le rates.'],
    '{0}, vai ter um torneio no sintético e eu quero você no meu time! Você mandou bem nos rachas.': ['{0}, there’s going to be a tournament at the turf field and I want you on my team! You did well in the pickup games.', '{0}, va a haber un torneo en la cancha sintética y te quiero en mi equipo. ¡Jugaste bien en los picaditos!', '{0}, ci sarà un torneo al campo sintetico e ti voglio nella mia squadra! Nelle partitelle hai giocato bene.', '{0}, il va y avoir un tournoi sur le synthétique et je te veux dans mon équipe ! Tu as bien joué aux matchs entre potes.'],
    '{0}, vai ter um torneio no sintético e eu quero você no meu time! Mesmo os rachas não tendo sido os melhores, eu confio em você.': ['{0}, there’s going to be a tournament at the turf field and I want you on my team! Even if the pickup games weren’t your best, I trust you.', '{0}, va a haber un torneo en la cancha sintética y te quiero en mi equipo. Aunque los picaditos no fueron los mejores, confío en ti.', '{0}, ci sarà un torneo al campo sintetico e ti voglio nella mia squadra! Anche se le partitelle non sono andate benissimo, io mi fido di te.', '{0}, il va y avoir un tournoi sur le synthétique et je te veux dans mon équipe ! Même si les matchs entre potes n’ont pas été terribles, j’ai confiance en toi.'],
    'Já te coloquei na lista! Dez times, três jogos por semana. O primeiro é sexta, dia {0}, às {1}, contra {2}.': ['I already put you on the list! Ten teams, three games a week. The first one is Friday, day {0}, at {1}, against {2}.', '¡Ya te anoté en la lista! Diez equipos, tres partidos por semana. El primero es el viernes, día {0}, a las {1}, contra {2}.', 'Ti ho già messo in lista! Dieci squadre, tre partite a settimana. La prima è venerdì, giorno {0}, alle {1}, contro {2}.', 'Je t’ai déjà mis sur la liste ! Dix équipes, trois matchs par semaine. Le premier, c’est vendredi, jour {0}, à {1}, contre {2}.'],
    'Você entrou no {0}!': ['You joined the {0}!', '¡Entraste en el {0}!', 'Sei entrato nel {0}!', 'Tu participes au {0} !'],
    'Fala, {0}! Aqui é o Biel. Vai ter um torneio de futsal lá na quadra e você tá no meu time!': ['Hey, {0}! It’s Biel. There’s going to be a futsal tournament at the court and you’re on my team!', '¡Hola, {0}! Soy Biel. Va a haber un torneo de futsal en la cancha ¡y estás en mi equipo!', 'Ehi, {0}! Sono Biel. Ci sarà un torneo di calcetto al campetto e sei nella mia squadra!', 'Salut, {0} ! C’est Biel. Il va y avoir un tournoi de futsal au terrain et tu es dans mon équipe !'],
    'Oi, {0}! Aqui é o Biel, da quadra de futsal. O João me passou seu número: vai ter um torneio de futsal e você tá no meu time!': ['Hi, {0}! It’s Biel, from the futsal court. João gave me your number: there’s going to be a futsal tournament and you’re on my team!', '¡Hola, {0}! Soy Biel, de la cancha de futsal. João me pasó tu número: va a haber un torneo de futsal ¡y estás en mi equipo!', 'Ciao, {0}! Sono Biel, del campetto di calcetto. João mi ha dato il tuo numero: ci sarà un torneo di calcetto e sei nella mia squadra!', 'Salut, {0} ! C’est Biel, du terrain de futsal. João m’a passé ton numéro : il va y avoir un tournoi de futsal et tu es dans mon équipe !'],
    'Mesmas regras do torneio do sintético. O campeão leva {0} fakes por jogador. O primeiro jogo é sexta, dia {1}, às {2}, contra {3}.': ['Same rules as the turf tournament. The champion gets {0} fakes per player. The first game is Friday, day {1}, at {2}, against {3}.', 'Las mismas reglas que el torneo de la sintética. El campeón se lleva {0} fakes por jugador. El primer partido es el viernes, día {1}, a las {2}, contra {3}.', 'Stesse regole del torneo al sintetico. Il campione vince {0} fakes a giocatore. La prima partita è venerdì, giorno {1}, alle {2}, contro {3}.', 'Mêmes règles que le tournoi du synthétique. Le champion gagne {0} fakes par joueur. Le premier match, c’est vendredi, jour {1}, à {2}, contre {3}.'],
    '{0}, é o Rafa! Vai ter o campeonato de várzea no campo e eu te coloquei no time do Peladão FC!': ['{0}, it’s Rafa! The amateur league is starting at the field and I put you on the Peladão FC team!', '{0}, ¡soy Rafa! Va a haber el campeonato de barrio en la cancha y te puse en el equipo del Peladão FC.', '{0}, sono Rafa! Al campo comincia il campionato amatoriale e ti ho messo nella squadra del Peladão FC!', '{0}, c’est Rafa ! Le championnat amateur commence au terrain et je t’ai mis dans l’équipe du Peladão FC !'],
    'Oi, {0}! Aqui é o Rafa. O João me passou seu número: vai ter o campeonato de várzea e eu te coloquei no time do Peladão FC!': ['Hi, {0}! It’s Rafa. João gave me your number: the amateur league is starting and I put you on the Peladão FC team!', '¡Hola, {0}! Soy Rafa. João me pasó tu número: va a haber el campeonato de barrio y te puse en el equipo del Peladão FC.', 'Ciao, {0}! Sono Rafa. João mi ha dato il tuo numero: comincia il campionato amatoriale e ti ho messo nella squadra del Peladão FC!', 'Salut, {0} ! C’est Rafa. João m’a passé ton numéro : le championnat amateur commence et je t’ai mis dans l’équipe du Peladão FC !'],
    'O primeiro jogo é no sábado, dia {0}, às {1}. Chega uma hora antes: o vestiário fica embaixo do campo, o Seu Damião vai estar te esperando.': ['The first game is on Saturday, day {0}, at {1}. Get there an hour early: the locker room is under the field, and Mr. Damião will be waiting for you.', 'El primer partido es el sábado, día {0}, a las {1}. Llega una hora antes: el vestuario está debajo de la cancha, don Damião te va a estar esperando.', 'La prima partita è sabato, giorno {0}, alle {1}. Arriva un’ora prima: lo spogliatoio è sotto il campo, il signor Damião ti aspetterà.', 'Le premier match, c’est samedi, jour {0}, à {1}. Arrive une heure avant : le vestiaire est sous le terrain, M. Damião t’attendra.'],
    'Missão: {0} ({1}): {2} x {3} às {4}, {5}.': ['Mission: {0} ({1}): {2} vs {3} at {4}, {5}.', 'Misión: {0} ({1}): {2} vs {3} a las {4}, {5}.', 'Missione: {0} ({1}): {2} - {3} alle {4}, {5}.', 'Mission : {0} ({1}) : {2} contre {3} à {4}, {5}.'],
    'no sintético Doutor Bryan': ['at the Doutor Bryan turf field', 'en la cancha sintética Doutor Bryan', 'al campo sintetico Doutor Bryan', 'au terrain synthétique Doutor Bryan'],
    'na quadra de futsal': ['at the futsal court', 'en la cancha de futsal', 'al campetto di calcetto', 'au terrain de futsal'],
    '{0}: jogo às {1}': ['{0}: game at {1}', '{0}: partido a las {1}', '{0}: partita alle {1}', '{0} : match à {1}'],
    'Jogar o torneio ({0} x {1})': ['Play the tournament ({0} vs {1})', 'Jugar el torneo ({0} vs {1})', 'Gioca il torneo ({0} - {1})', 'Jouer le tournoi ({0} contre {1})'],
    'Juiz': ['Referee', 'Árbitro', 'Arbitro', 'Arbitre'],
    'Capitães, aqui na frente! Vamos tirar no cara ou coroa.': ['Captains, up front! We’ll toss a coin.', '¡Capitanes, aquí adelante! Vamos a tirar la moneda.', 'Capitani, qui davanti! Facciamo testa o croce.', 'Capitaines, devant moi ! On tire à pile ou face.'],
    'Cara ou coroa?': ['Heads or tails?', '¿Cara o cruz?', 'Testa o croce?', 'Pile ou face ?'],
    'Cara!': ['Heads!', '¡Cara!', 'Testa!', 'Face !'],
    'Coroa!': ['Tails!', '¡Cruz!', 'Croce!', 'Pile !'],
    'Deu cara!': ['It’s heads!', '¡Salió cara!', 'È uscita testa!', 'C’est face !'],
    'Deu coroa!': ['It’s tails!', '¡Salió cruz!', 'È uscita croce!', 'C’est pile !'],
    'A saída é nossa!': ['We kick off!', '¡El saque es nuestro!', 'Il calcio d’inizio è nostro!', 'On donne le coup d’envoi !'],
    'A escolha do lado fica com {0}.': ['{0} gets to choose the side.', '{0} elige el lado.', 'La scelta del campo va a {0}.', '{0} choisit le côté.'],
    'Boa! Vamos pra cima!': ['Nice! Let’s go get them!', '¡Bien! ¡Vamos con todo!', 'Grande! Andiamo all’attacco!', 'Super ! On y va !'],
    'Começou bem!': ['Off to a good start!', '¡Empezamos bien!', 'Si comincia bene!', 'Ça commence bien !'],
    'Nos pênaltis! {0} a {1} no tempo normal e a gente passou!': ['On penalties! {0}-{1} in regular time and we went through!', '¡En los penales! {0} a {1} en el tiempo normal ¡y pasamos!', 'Ai rigori! {0} a {1} nei tempi regolamentari e siamo passati!', 'Aux tirs au but ! {0} à {1} dans le temps réglementaire et on est passés !'],
    '{0} a {1} e a gente perdeu nos pênaltis... que pena.': ['{0}-{1} and we lost on penalties... what a shame.', '{0} a {1} y perdimos en los penales... qué pena.', '{0} a {1} e abbiamo perso ai rigori... peccato.', '{0} à {1} et on a perdu aux tirs au but... dommage.'],
    '{0} a {1} contra {2}! Que vitória!': ['{0}-{1} against {2}! What a win!', '¡{0} a {1} contra {2}! ¡Qué victoria!', '{0} a {1} contro {2}! Che vittoria!', '{0} à {1} contre {2} ! Quelle victoire !'],
    'Ganhamos! {0} a {1}!': ['We won! {0}-{1}!', '¡Ganamos! ¡{0} a {1}!', 'Abbiamo vinto! {0} a {1}!', 'On a gagné ! {0} à {1} !'],
    '{0} a {1}. Empate: dava pra mais, mas tá valendo.': ['{0}-{1}. A draw: we could have done more, but it counts.', '{0} a {1}. Empate: daba para más, pero vale.', '{0} a {1}. Pareggio: si poteva fare di più, ma va bene.', '{0} à {1}. Match nul : on pouvait faire mieux, mais ça compte.'],
    '{0} a {1} pra eles... bola pra frente.': ['{0}-{1} to them... let’s move on.', '{0} a {1} para ellos... a seguir adelante.', '{0} a {1} per loro... andiamo avanti.', '{0} à {1} pour eux... on passe à la suite.'],
    'E você, {0}? Jogou demais! Foi o melhor em campo.': ['And you, {0}? You were amazing! Best player on the field.', '¿Y tú, {0}? ¡Jugaste muchísimo! Fuiste el mejor de la cancha.', 'E tu, {0}? Hai giocato alla grande! Il migliore in campo.', 'Et toi, {0} ? Tu as été énorme ! Le meilleur sur le terrain.'],
    'E você, {0}? Jogou demais! Foi a melhor em campo.': ['And you, {0}? You were amazing! Best player on the field.', '¿Y tú, {0}? ¡Jugaste muchísimo! Fuiste la mejor de la cancha.', 'E tu, {0}? Hai giocato alla grande! La migliore in campo.', 'Et toi, {0} ? Tu as été énorme ! La meilleure sur le terrain.'],
    'Você mandou muito bem hoje!': ['You did really well today!', '¡Hoy jugaste muy bien!', 'Oggi hai giocato benissimo!', 'Tu as super bien joué aujourd’hui !'],
    'Você jogou direitinho. Dá pra crescer mais.': ['You played decently. There’s room to grow.', 'Jugaste bien. Todavía puedes crecer más.', 'Hai giocato discretamente. Puoi crescere ancora.', 'Tu as bien joué. Tu peux encore progresser.'],
    'Hoje não foi o seu dia, mas o time precisa de você no próximo.': ['Today wasn’t your day, but the team needs you in the next one.', 'Hoy no fue tu día, pero el equipo te necesita en el próximo.', 'Oggi non era la tua giornata, ma la squadra ha bisogno di te nella prossima.', 'Ce n’était pas ton jour, mais l’équipe a besoin de toi au prochain.'],
    'Terminamos a primeira fase em {0}º: estamos na SEMIFINAL!': ['We finished the first stage in {0}th place: we’re in the SEMIFINAL!', 'Terminamos la primera fase en el {0}.º puesto: ¡estamos en la SEMIFINAL!', 'Abbiamo chiuso la prima fase al {0}º posto: siamo in SEMIFINALE!', 'On a fini la première phase à la {0}e place : on est en DEMI-FINALE !'],
    'Terminamos em {0}º... ficamos fora da semifinal.': ['We finished {0}th... we missed the semifinal.', 'Terminamos en el {0}.º puesto... quedamos fuera de la semifinal.', 'Abbiamo chiuso al {0}º posto... siamo fuori dalla semifinale.', 'On a fini {0}e... pas de demi-finale pour nous.'],
    'Estamos em {0}º lugar, com {1} pontos.': ['We’re in {0}th place, with {1} points.', 'Estamos en el {0}.º lugar, con {1} puntos.', 'Siamo al {0}º posto, con {1} punti.', 'On est à la {0}e place, avec {1} points.'],
    'ESTAMOS NA FINAL!': ['WE’RE IN THE FINAL!', '¡ESTAMOS EN LA FINAL!', 'SIAMO IN FINALE!', 'ON EST EN FINALE !'],
    'Perdemos a semifinal... mas ainda dá pra ficar com o 3º lugar.': ['We lost the semifinal... but we can still take 3rd place.', 'Perdimos la semifinal... pero todavía podemos quedarnos con el 3.er lugar.', 'Abbiamo perso la semifinale... ma possiamo ancora prenderci il 3º posto.', 'On a perdu la demi-finale... mais on peut encore prendre la 3e place.'],
    'Terceiro lugar! Saímos com medalha!': ['Third place! We’re leaving with a medal!', '¡Tercer lugar! ¡Nos vamos con medalla!', 'Terzo posto! Usciamo con una medaglia!', 'Troisième place ! On repart avec une médaille !'],
    'Quarto lugar. Não foi dessa vez, mas que campanha!': ['Fourth place. Not this time, but what a run!', 'Cuarto lugar. No fue esta vez, ¡pero qué campaña!', 'Quarto posto. Non è stata la volta buona, ma che cammino!', 'Quatrième place. Ce n’était pas pour cette fois, mais quel parcours !'],
    'CAMPEÕES! O torneio é nosso!': ['CHAMPIONS! The tournament is ours!', '¡CAMPEONES! ¡El torneo es nuestro!', 'CAMPIONI! Il torneo è nostro!', 'CHAMPIONS ! Le tournoi est à nous !'],
    'O prêmio é de {0} fakes pra cada um. A sua parte já tá na conta!': ['The prize is {0} fakes each. Your share is already in your account!', 'El premio es de {0} fakes para cada uno. ¡Tu parte ya está en la cuenta!', 'Il premio è di {0} fakes a testa. La tua parte è già sul conto!', 'Le prix, c’est {0} fakes chacun. Ta part est déjà sur ton compte !'],
    'O prêmio de {0} fakes é seu!': ['The {0} fakes prize is yours!', '¡El premio de {0} fakes es tuyo!', 'Il premio di {0} fakes è tuo!', 'Le prix de {0} fakes est à toi !'],
    'Ei, {0}! Assisti o torneio inteiro. Que jogo!': ['Hey, {0}! I watched the whole tournament. What a game!', '¡Ey, {0}! Vi todo el torneo. ¡Qué partido!', 'Ehi, {0}! Ho visto tutto il torneo. Che partita!', 'Hé, {0} ! J’ai regardé tout le tournoi. Quel match !'],
    'Escuta: vai ter um torneio de futsal lá na quadra, com as mesmas regras. Dez times, todo mundo contra todo mundo, semifinal e final.': ['Listen: there’s going to be a futsal tournament at the court, with the same rules. Ten teams, everyone plays everyone, semifinal and final.', 'Escucha: va a haber un torneo de futsal en la cancha, con las mismas reglas. Diez equipos, todos contra todos, semifinal y final.', 'Senti: ci sarà un torneo di calcetto al campetto, con le stesse regole. Dieci squadre, tutti contro tutti, semifinale e finale.', 'Écoute : il va y avoir un tournoi de futsal au terrain, avec les mêmes règles. Dix équipes, tout le monde contre tout le monde, demi-finale et finale.'],
    'O campeão leva {0} fakes por jogador. E você já tá no meu time, nem precisa responder!': ['The champion gets {0} fakes per player. And you’re already on my team, no need to answer!', 'El campeón se lleva {0} fakes por jugador. Y ya estás en mi equipo, ¡ni hace falta que respondas!', 'Il campione vince {0} fakes a giocatore. E tu sei già nella mia squadra, non serve nemmeno rispondere!', 'Le champion gagne {0} fakes par joueur. Et tu es déjà dans mon équipe, pas besoin de répondre !'],
    'O primeiro jogo é sexta, dia {0}, às {1}, contra {2}.': ['The first game is Friday, day {0}, at {1}, against {2}.', 'El primer partido es el viernes, día {0}, a las {1}, contra {2}.', 'La prima partita è venerdì, giorno {0}, alle {1}, contro {2}.', 'Le premier match, c’est vendredi, jour {0}, à {1}, contre {2}.'],
    'Fechado, Biel! Pode contar comigo.': ['Deal, Biel! You can count on me.', '¡Trato hecho, Biel! Puedes contar conmigo.', 'Affare fatto, Biel! Puoi contare su di me.', 'Marché conclu, Biel ! Tu peux compter sur moi.'],
    '{0}, valeu pelo torneio! Você joga muito.': ['{0}, thanks for the tournament! You’re really good.', '{0}, ¡gracias por el torneo! Juegas muchísimo.', '{0}, grazie per il torneo! Giochi benissimo.', '{0}, merci pour le tournoi ! Tu joues super bien.'],
    'Eu também jogo no Peladão FC, o time da várzea. Vai começar o campeonato de várzea e eu já te coloquei no time!': ['I also play for Peladão FC, the amateur league team. The amateur league is about to start and I already put you on the team!', 'También juego en el Peladão FC, el equipo de barrio. Va a empezar el campeonato de barrio ¡y ya te puse en el equipo!', 'Gioco anche nel Peladão FC, la squadra amatoriale. Sta per cominciare il campionato amatoriale e ti ho già messo in squadra!', 'Je joue aussi au Peladão FC, l’équipe amateur. Le championnat amateur va commencer et je t’ai déjà mis dans l’équipe !'],
    'São dez times, todo mundo contra todo mundo; os quatro melhores vão pra semifinal e depois tem a final.': ['Ten teams, everyone plays everyone; the top four go to the semifinal and then there’s the final.', 'Son diez equipos, todos contra todos; los cuatro mejores van a la semifinal y después viene la final.', 'Sono dieci squadre, tutti contro tutti; le quattro migliori vanno in semifinale e poi c’è la finale.', 'Dix équipes, tout le monde contre tout le monde ; les quatre meilleures vont en demi-finale, puis il y a la finale.'],
    'Fechado, Rafa! Tô dentro.': ['Deal, Rafa! I’m in.', '¡Trato hecho, Rafa! Me apunto.', 'Affare fatto, Rafa! Ci sto.', 'Marché conclu, Rafa ! Je suis partant.'],
    'J': ['P', 'PJ', 'G', 'J'],
    'Pts': ['Pts', 'Pts', 'Pt', 'Pts'],
    'O adversário: {0}': ['The opponent: {0}', 'El rival: {0}', 'L’avversario: {0}', 'L’adversaire : {0}'],
    '5 minutos de jogo (1 hora no relógio da cidade).': ['5 minutes of play (1 hour on the town clock).', '5 minutos de juego (1 hora en el reloj de la ciudad).', '5 minuti di gioco (1 ora sull’orologio della città).', '5 minutes de jeu (1 heure à l’horloge de la ville).'],
    'Prêmio do campeão: {0} fakes por jogador.': ['Champion’s prize: {0} fakes per player.', 'Premio del campeón: {0} fakes por jugador.', 'Premio del campione: {0} fakes a giocatore.', 'Prix du champion : {0} fakes par joueur.'],
    'Prêmio do campeão: {0} fakes.': ['Champion’s prize: {0} fakes.', 'Premio del campeón: {0} fakes.', 'Premio del campione: {0} fakes.', 'Prix du champion : {0} fakes.'],
    'Os 4 primeiros vão para a semifinal.': ['The top 4 go to the semifinal.', 'Los 4 primeros van a la semifinal.', 'Le prime 4 vanno in semifinale.', 'Les 4 premiers vont en demi-finale.'],
    'CAMPEÃO: {0}': ['CHAMPION: {0}', 'CAMPEÓN: {0}', 'CAMPIONE: {0}', 'CHAMPION : {0}'],
    'Campeão': ['Champion', 'Campeón', 'Campione', 'Champion'],
    'Vice-campeão': ['Runner-up', 'Subcampeón', 'Secondo posto', 'Vice-champion'],
    '3º lugar': ['3rd place', '3.er lugar', '3º posto', '3e place'],
    '4º lugar': ['4th place', '4.º lugar', '4º posto', '4e place'],
    'Seu prêmio: {0} fakes.': ['Your prize: {0} fakes.', 'Tu premio: {0} fakes.', 'Il tuo premio: {0} fakes.', 'Ton prix : {0} fakes.'],
    'Pô, {0}, que vacilo! Você não apareceu no jogo...': ['Man, {0}, not cool! You didn’t show up for the game...', 'Uf, {0}, ¡qué metida de pata! No apareciste en el partido...', 'Dai, {0}, che figuraccia! Non ti sei presentato alla partita...', 'Franchement, {0}, pas cool ! Tu n’es pas venu au match...'],
    'Ô {0}, cadê você? A gente te esperou até o último minuto!': ['Hey {0}, where were you? We waited for you until the last minute!', 'Oye {0}, ¿dónde estabas? ¡Te esperamos hasta el último minuto!', 'Ehi {0}, dov’eri? Ti abbiamo aspettato fino all’ultimo minuto!', 'Hé {0}, t’étais où ? On t’a attendu jusqu’à la dernière minute !'],
    'Vacilou, hein, {0}? O time inteiro perguntando de você.': ['You blew it, huh, {0}? The whole team was asking about you.', 'Fallaste, ¿eh, {0}? Todo el equipo preguntando por ti.', 'Hai fatto cilecca, eh, {0}? Tutta la squadra chiedeva di te.', 'Tu nous as fait faux bond, hein, {0} ? Toute l’équipe demandait après toi.'],
    'Sério, {0}? Sumiu bem no dia do jogo...': ['Seriously, {0}? You vanished right on game day...', '¿En serio, {0}? Desapareciste justo el día del partido...', 'Sul serio, {0}? Sparire proprio il giorno della partita...', 'Sérieux, {0} ? Disparaître pile le jour du match...'],
    '{0}, isso não se faz! A gente contava com você hoje.': ['{0}, that’s not okay! We were counting on you today.', '{0}, ¡eso no se hace! Contábamos contigo hoy.', '{0}, non si fa così! Oggi contavamo su di te.', '{0}, ça ne se fait pas ! On comptait sur toi aujourd’hui.'],
    'Fala, {0}... ficou faltando você em campo. Vacilo!': ['Hey, {0}... we were missing you out there. Not cool!', 'Oye, {0}... faltaste tú en la cancha. ¡Qué fallo!', 'Ehi, {0}... in campo mancavi tu. Che figuraccia!', 'Salut, {0}... tu nous as manqué sur le terrain. Pas cool !'],
    'Poxa, {0}, nem um aviso? A gente jogou com um a menos.': ['Come on, {0}, not even a heads-up? We played one short.', 'Vaya, {0}, ¿ni un aviso? Jugamos con uno menos.', 'Dai, {0}, neanche un avviso? Abbiamo giocato con uno in meno.', 'Allez, {0}, même pas un message ? On a joué à un de moins.'],
    '{0}, você deu um bolo no time inteiro! Que vacilo...': ['{0}, you stood up the whole team! Not cool...', '{0}, ¡dejaste plantado a todo el equipo! Qué fallo...', '{0}, hai dato buca a tutta la squadra! Che figuraccia...', '{0}, tu as posé un lapin à toute l’équipe ! Pas cool...'],
    'Esperamos, esperamos... e nada de você, {0}. Vacilou feio.': ['We waited and waited... and no sign of you, {0}. You really blew it.', 'Esperamos, esperamos... y nada de ti, {0}. Fallaste feo.', 'Abbiamo aspettato, aspettato... e di te nessuna traccia, {0}. Brutta figura.', 'On a attendu, attendu... et toujours pas de toi, {0}. Vraiment pas cool.'],
    'Ô {0}, compromisso é compromisso! Seu nome tá na lista do time.': ['Hey {0}, a commitment is a commitment! Your name is on the team list.', 'Oye {0}, ¡un compromiso es un compromiso! Tu nombre está en la lista del equipo.', 'Ehi {0}, un impegno è un impegno! Il tuo nome è nella lista della squadra.', 'Hé {0}, un engagement, c’est un engagement ! Ton nom est sur la liste de l’équipe.'],
    'Torneio do Sintético': ['Turf Tournament', 'Torneo de la Sintética', 'Torneo del Sintetico', 'Tournoi du Synthétique'],
    'Torneio de Futsal': ['Futsal Tournament', 'Torneo de Futsal', 'Torneo di Calcetto', 'Tournoi de Futsal'],
    'TORNEIO DO SINTÉTICO': ['TURF TOURNAMENT', 'TORNEO DE LA SINTÉTICA', 'TORNEO DEL SINTETICO', 'TOURNOI DU SYNTHÉTIQUE'],
    'TORNEIO DE FUTSAL': ['FUTSAL TOURNAMENT', 'TORNEO DE FUTSAL', 'TORNEO DI CALCETTO', 'TOURNOI DE FUTSAL'],
    'Time do João': ['João’s Team', 'Equipo de João', 'Squadra di João', 'Équipe de João'],
    'Time do Caio': ['Caio’s Team', 'Equipo de Caio', 'Squadra di Caio', 'Équipe de Caio'],
    'Time do Biel': ['Biel’s Team', 'Equipo de Biel', 'Squadra di Biel', 'Équipe de Biel'],
    'A turma do racha: todo mundo se conhece e joga junto. Ninguém é craque, mas ninguém some no jogo.': ['The pickup-game crew: everyone knows each other and plays together. No stars, but nobody disappears in a game.', 'El grupo del picadito: todos se conocen y juegan juntos. Nadie es un crack, pero nadie desaparece en el partido.', 'Il gruppo della partitella: si conoscono tutti e giocano insieme. Nessun fenomeno, ma nessuno sparisce in partita.', 'La bande des matchs entre potes : tout le monde se connaît et joue ensemble. Pas de crack, mais personne ne disparaît pendant le match.'],
    'O time do outro lado do racha. A Júlia é a melhor jogadora do torneio e o Caio organiza tudo em campo.': ['The team from the other side of the pickup game. Júlia is the best player in the tournament and Caio runs everything on the field.', 'El equipo del otro lado del picadito. Júlia es la mejor jugadora del torneo y Caio organiza todo en la cancha.', 'La squadra dall’altra parte della partitella. Júlia è la migliore giocatrice del torneo e Caio organizza tutto in campo.', 'L’équipe de l’autre côté du match entre potes. Júlia est la meilleure joueuse du tournoi et Caio organise tout sur le terrain.'],
    'O favorito: ganhou os três últimos torneios do bairro. Toca rápido e finaliza de qualquer lugar.': ['The favorite: won the last three neighborhood tournaments. Quick passing, and they shoot from anywhere.', 'El favorito: ganó los tres últimos torneos del barrio. Toca rápido y remata desde cualquier lugar.', 'La favorita: ha vinto gli ultimi tre tornei del quartiere. Passaggi rapidi e tiri da ogni posizione.', 'Le favori : il a gagné les trois derniers tournois du quartier. Ça passe vite et ça frappe de partout.'],
    'Marca em cima o jogo inteiro e quase não toma gol. Quem faz gol neles merece aplauso.': ['They press the whole game and hardly concede. Anyone who scores on them deserves applause.', 'Presiona todo el partido y casi no le hacen goles. Quien les marca merece un aplauso.', 'Pressa per tutta la partita e non prende quasi mai gol. Chi segna contro di loro merita un applauso.', 'Ils pressent tout le match et n’encaissent presque rien. Celui qui leur marque un but mérite des applaudissements.'],
    'Os frentistas do posto da avenida. Fecham bem atrás e saem rápido no contra-ataque.': ['The attendants from the gas station on the avenue. Solid at the back and quick on the counterattack.', 'Los playeros de la gasolinera de la avenida. Cierran bien atrás y salen rápido al contraataque.', 'I benzinai della stazione di servizio sul viale. Chiudono bene dietro e ripartono veloci in contropiede.', 'Les pompistes de la station de l’avenue. Bien fermés derrière et rapides en contre-attaque.'],
    'Gosta de tocar a bola de pé em pé. O meio-campo é bom; atrás, sofre com quem é rápido.': ['They like to pass it around. Good midfield; at the back, they struggle against fast players.', 'Le gusta tocar la pelota de pie en pie. El mediocampo es bueno; atrás sufre con los rápidos.', 'Ama far girare la palla. Il centrocampo è buono; dietro soffre chi è veloce.', 'Ils aiment faire tourner le ballon. Le milieu est bon ; derrière, ils souffrent contre les joueurs rapides.'],
    'A pelada dos amigos que jogam toda quinta. Muita vontade, pouco fôlego no fim do jogo.': ['The friends who play every Thursday. Plenty of will, little breath at the end of the game.', 'El picadito de los amigos que juegan todos los jueves. Muchas ganas, poco aire al final del partido.', 'La partitella degli amici che giocano ogni giovedì. Tanta voglia, poco fiato a fine partita.', 'Le match des copains qui jouent tous les jeudis. Beaucoup d’envie, peu de souffle en fin de match.'],
    'Time novo, cheio de garotos. Corre muito, mas erra bastante passe e deixa espaço atrás.': ['A new team full of kids. They run a lot, but misplace plenty of passes and leave space at the back.', 'Equipo nuevo, lleno de chicos. Corre mucho, pero erra bastantes pases y deja espacio atrás.', 'Squadra nuova, piena di ragazzini. Corrono tanto, ma sbagliano parecchi passaggi e lasciano spazio dietro.', 'Équipe toute neuve, pleine de gamins. Ils courent beaucoup, mais ratent pas mal de passes et laissent de l’espace derrière.'],
    'Montado de última hora com quem apareceu. Fica todo mundo atrás e torce para o tempo passar.': ['Put together at the last minute with whoever showed up. Everyone stays back and hopes the clock runs out.', 'Armado a último momento con quien apareció. Todos se quedan atrás y rezan para que pase el tiempo.', 'Messa insieme all’ultimo minuto con chi si è presentato. Stanno tutti dietro e sperano che il tempo passi.', 'Montée à la dernière minute avec ceux qui sont venus. Tout le monde reste derrière en espérant que le temps passe.'],
    'A turma mais velha do bairro. Experiência não falta; perna, sim.': ['The oldest crew in the neighborhood. Plenty of experience; not so much legs.', 'El grupo más veterano del barrio. Experiencia no les falta; piernas, sí.', 'Il gruppo più anziano del quartiere. L’esperienza non manca; le gambe sì.', 'La bande la plus âgée du quartier. L’expérience ne manque pas ; les jambes, si.'],
    'A galera da quadra de terça e quinta. O Duda pega muito no gol e o Biel arma o jogo.': ['The Tuesday and Thursday court crew. Duda is great in goal and Biel runs the play.', 'La banda de la cancha de los martes y jueves. Duda ataja muchísimo y Biel arma el juego.', 'Il gruppo del campetto del martedì e giovedì. Duda para tutto in porta e Biel imposta il gioco.', 'La bande du terrain du mardi et du jeudi. Duda arrête tout dans les buts et Biel organise le jeu.'],
    'Os rivais de sempre da quadra. Conhecem cada canto dela e marcam bem.': ['The court’s usual rivals. They know every corner of it and defend well.', 'Los rivales de siempre de la cancha. Conocen cada rincón y marcan bien.', 'I rivali di sempre del campetto. Ne conoscono ogni angolo e marcano bene.', 'Les rivaux de toujours du terrain. Ils en connaissent chaque recoin et défendent bien.'],
    'O time da escolinha de futsal: técnica de sobra e um goleiro que parece um paredão.': ['The futsal school team: technique to spare and a goalkeeper like a brick wall.', 'El equipo de la escuelita de futsal: técnica de sobra y un arquero que parece una pared.', 'La squadra della scuola di calcetto: tecnica da vendere e un portiere che sembra un muro.', 'L’équipe de l’école de futsal : de la technique à revendre et un gardien qui fait figure de mur.'],
    'Drible, pedalada e caneta: joga bonito e não tem medo de arriscar.': ['Dribbles, step-overs and nutmegs: they play pretty and aren’t afraid to take risks.', 'Gambeta, bicicleta y caño: juega lindo y no tiene miedo de arriesgar.', 'Dribbling, doppi passi e tunnel: giocano bene e non hanno paura di rischiare.', 'Dribbles, passements de jambes et petits ponts : ils jouent beau et n’ont pas peur de tenter.'],
    'Joga para o pivô: bola nele, giro e chute. O ataque é o ponto forte.': ['They play through the pivot: ball to him, turn and shoot. Attack is their strength.', 'Juega para el pívot: pelota a él, giro y remate. El ataque es su punto fuerte.', 'Giocano per il pivot: palla a lui, giro e tiro. L’attacco è il punto forte.', 'Ils jouent pour le pivot : ballon sur lui, pivot et frappe. L’attaque est leur point fort.'],
    'Ninguém corre mais que eles. Se der espaço, é contra-ataque e gol.': ['Nobody runs faster than them. Give them space and it’s a counterattack and a goal.', 'Nadie corre más que ellos. Si les das espacio, es contraataque y gol.', 'Nessuno corre più di loro. Se lasci spazio, è contropiede e gol.', 'Personne ne court plus vite qu’eux. Si tu leur laisses de l’espace, c’est contre-attaque et but.'],
    'Joga fechado e aposta no goleiro. Quando sai para o ataque, quase não acerta o gol.': ['They sit deep and rely on the goalkeeper. When they go forward, they rarely hit the target.', 'Juega cerrado y confía en el arquero. Cuando sale al ataque, casi no acierta al arco.', 'Giocano chiusi e puntano sul portiere. Quando attaccano, quasi non centrano la porta.', 'Ils jouent bas et misent sur le gardien. Quand ils attaquent, ils cadrent rarement.'],
    'Time esforçado, sem ninguém que se destaque. Erra pouco, mas cria pouco também.': ['A hard-working team with no standout player. Few mistakes, but few chances too.', 'Equipo esforzado, sin nadie que se destaque. Erra poco, pero también crea poco.', 'Squadra volenterosa, senza nessuno che spicchi. Sbaglia poco, ma crea anche poco.', 'Équipe appliquée, sans personne qui sorte du lot. Peu d’erreurs, mais peu d’occasions aussi.'],
    'O goleiro é o ponto fraco: chute de longe neles costuma entrar.': ['The goalkeeper is their weak spot: long shots against them tend to go in.', 'El arquero es el punto débil: los remates de lejos suelen entrar.', 'Il portiere è il punto debole: i tiri da lontano di solito entrano.', 'Le gardien est leur point faible : les frappes de loin rentrent souvent.'],
    'Primeiro torneio deles. Muita disposição e pouca experiência de quadra.': ['Their first tournament. Lots of energy and little court experience.', 'Su primer torneo. Muchas ganas y poca experiencia en la cancha.', 'Il loro primo torneo. Tanta voglia e poca esperienza di campetto.', 'Leur premier tournoi. Beaucoup d’énergie et peu d’expérience du terrain.'],
  };
  Object.assign(TRAD, {   // (8.0.37) a abertura em cortes e o portão trancado
    'Fala, pessoal! Mais cinco minutinhos e a gente começa.': ["Hey, everyone! Five more minutes and we kick off.", "¡Hola, gente! Cinco minutitos más y empezamos.", "Ciao a tutti! Ancora cinque minuti e si comincia.", "Salut tout le monde ! Encore cinq petites minutes et on commence."],
    'Chegou! Bora, aquece aí que já vai começar!': ["You made it! Come on, warm up, we’re about to start!", "¡Llegaste! Dale, calentá que ya empieza.", "Sei arrivato! Dai, scaldati che si comincia!", "Te voilà ! Allez, échauffe-toi, ça va commencer !"],
    'Até que enfim! Vem, vem, que o juiz já chegou!': ["Finally! Come on, the ref is already here!", "¡Por fin! Vení, vení, que el árbitro ya llegó.", "Finalmente! Vieni, vieni, l’arbitro è già qui!", "Enfin ! Viens, viens, l’arbitre est déjà là !"],
    'Vamos lá, pessoal! Todo mundo no meio!': ["Let’s go, everyone! Everybody to the middle!", "¡Vamos, gente! ¡Todos al medio!", "Forza, ragazzi! Tutti a centrocampo!", "Allez, tout le monde ! Au milieu !"],
    'Capitães, aqui na frente! Primeiro, ímpar ou par.': ["Captains, up front! First, odds or evens.", "¡Capitanes, acá adelante! Primero, pares o nones.", "Capitani, qui davanti! Prima, pari o dispari.", "Capitaines, ici devant ! D’abord, pair ou impair."],
    'Ímpar ou par?': ["Odds or evens?", "¿Pares o nones?", "Pari o dispari?", "Pair ou impair ?"],
    'Ímpar!': ["Odds!", "¡Nones!", "Dispari!", "Impair !"],
    'Par!': ["Evens!", "¡Pares!", "Pari!", "Pair !"],
    'Um, dois, três... já!': ["One, two, three... shoot!", "Uno, dos, tres... ¡ya!", "Uno, due, tre... via!", "Un, deux, trois... maintenant !"],
    '{0} e {1}, deu {2}: ímpar!': ["{0} and {1}, that’s {2}: odds!", "{0} y {1}, da {2}: ¡nones!", "{0} e {1}, fa {2}: dispari!", "{0} et {1}, ça fait {2} : impair !"],
    '{0} e {1}, deu {2}: par!': ["{0} and {1}, that’s {2}: evens!", "{0} y {1}, da {2}: ¡pares!", "{0} e {1}, fa {2}: pari!", "{0} et {1}, ça fait {2} : pair !"],
    'Você escolhe: cara ou coroa?': ["Your call: heads or tails?", "Elegís vos: ¿cara o cruz?", "Scegli tu: testa o croce?", "À toi de choisir : pile ou face ?"],
    '{0}, você escolhe: cara ou coroa?': ["{0}, your call: heads or tails?", "{0}, elegís vos: ¿cara o cruz?", "{0}, scegli tu: testa o croce?", "{0}, à toi de choisir : pile ou face ?"],
    'Então você fica com coroa.': ["Then you get tails.", "Entonces a vos te toca cruz.", "Allora a te tocca croce.", "Alors tu as pile."],
    'Então você fica com cara.': ["Then you get heads.", "Entonces a vos te toca cara.", "Allora a te tocca testa.", "Alors tu as face."],
    'A saída é de {0}.': ["{0} kick off.", "El saque es de {0}.", "Il calcio d’inizio è di {0}.", "Le coup d’envoi est pour {0}."],
    'A gente fica com a saída.': ["We’ll take the kickoff.", "Nos quedamos con el saque.", "Prendiamo noi il calcio d’inizio.", "On prend le coup d’envoi."],
    'O jogo já está rolando': ["The game is already on", "El partido ya está en juego", "La partita è già in corso", "Le match a déjà commencé"],
    'O portão está trancado: o jogo já começou. Dá pra assistir da grade.': ["The gate is locked: the game has already started. You can watch from the fence.", "El portón está cerrado: el partido ya empezó. Se puede mirar desde el alambrado.", "Il cancello è chiuso: la partita è già iniziata. Si può guardare dalla rete.", "Le portail est fermé : le match a déjà commencé. On peut regarder depuis le grillage."],
  });
  if (typeof I18N !== 'undefined') for (const k of Object.keys(TRAD)) if (!I18N[k]) I18N[k] = TRAD[k];
  // iguais em português nos dois gêneros, mas que mudam no feminino em outro idioma (presentata, venue, entrata...)
  if (typeof FEM_TRAD !== 'undefined') Object.assign(FEM_TRAD, {
    'Pô, {0}, que vacilo! Você não apareceu no jogo...': [null, null, 'Dai, {0}, che figuraccia! Non ti sei presentata alla partita...', 'Franchement, {0}, pas cool ! Tu n’es pas venue au match...'],
    'Ô {0}, cadê você? A gente te esperou até o último minuto!': [null, null, null, 'Hé {0}, t’étais où ? On t’a attendue jusqu’à la dernière minute !'],
    'Você entrou no {0}!': [null, null, 'Sei entrata nel {0}!', null],
  });
  if (typeof FEM_PT !== 'undefined') Object.assign(FEM_PT, { 'Você já tá inscrito no time: aparece!': 'Você já tá inscrita no time: aparece!', 'E você, {0}? Jogou demais! Foi o melhor em campo.': 'E você, {0}? Jogou demais! Foi a melhor em campo.' });

  window.FutebolJS.registrarFase({ id: 'torneios', nome: 'Torneios do sintético e do futsal', nucleoMinimo: '7.5.11', iniciar: async () => {}, criar, dados: { DEF } });
})();
